// Seed nhạc cụ + diễn xướng (scripts/seed/tay-nguyen-music.json) — giai đoạn 3.
// Chạy TRÊN SERVER (cần DATABASE_URL + quyền ghi MEDIA_DIR):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && MEDIA_DIR=/var/dch/media node scripts/seed/seed-music.mjs
// Idempotent: slug đã tồn tại thì bỏ qua (log "skip").
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const MEDIA_DIR = process.env.MEDIA_DIR || path.join(process.cwd(), "media");
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const UA = "DCH-seed/0.1 (contact: phucdhh)";
const SIZE_VARIANTS = [
  { suffix: "orig", width: 2000, format: "webp", quality: 82 },
  { suffix: "1600", width: 1600, format: "webp", quality: 78 },
  { suffix: "800", width: 800, format: "webp", quality: 78 },
  { suffix: "400", width: 400, format: "webp", quality: 75 },
  { suffix: "800", format: "avif", quality: 50 },
];

const manifestPath =
  process.argv[2] || new URL("./tay-nguyen-music.json", import.meta.url).pathname;
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const prisma = new PrismaClient();

async function api(params) {
  const qs = new URLSearchParams({ format: "json", ...params });
  const res = await fetch(`${COMMONS_API}?${qs}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`commons ${res.status}`);
  return res.json();
}

async function resolveThumb(fileTitle) {
  const d = await api({
    action: "query",
    titles: fileTitle,
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "1600",
  });
  const pages = (d.query || {}).pages || {};
  const page = Object.values(pages)[0];
  const ii = (page || {}).imageinfo?.[0];
  if (!ii?.thumburl) throw new Error(`no thumb for ${fileTitle}`);
  return ii.thumburl;
}

async function downloadAndProcess(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  const id = randomUUID();
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(MEDIA_DIR, folder);
  await fs.mkdir(dir, { recursive: true });
  let primary = null;
  for (const v of SIZE_VARIANTS) {
    let img = sharp(buf).resize({ width: v.width, withoutEnlargement: true });
    img = v.format === "webp" ? img.webp({ quality: v.quality }) : img.avif({ quality: v.quality });
    const out = await img.toBuffer();
    const outMeta = await sharp(out).metadata();
    await fs.writeFile(path.join(dir, `${id}-${v.suffix}.${v.format}`), out);
    if (v.suffix === "orig") {
      primary = {
        path: `${folder}/${id}-orig.webp`,
        width: outMeta.width ?? meta.width,
        height: outMeta.height ?? meta.height,
        bytes: out.length,
      };
    }
  }
  return primary;
}

async function createImageMedia(item) {
  const thumb = await resolveThumb(item.image.file);
  const proc = await downloadAndProcess(thumb);
  return prisma.media.create({
    data: {
      kind: "image",
      path: proc.path,
      mime: "image/webp",
      width: proc.width,
      height: proc.height,
      bytes: proc.bytes,
      credit: item.image.credit,
      license: item.image.credit.split(",").pop().trim(),
      source: `https://commons.wikimedia.org/wiki/${encodeURIComponent(item.image.file.replace(/^File:/, ""))}`,
    },
  });
}

// Âm mẫu: file đã tách sẵn bằng ffmpeg trên máy dev (scripts/seed/audio-src/)
const AUDIO_MIME = { ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/opus", ".wav": "audio/wav" };
async function createAudioMedia(audioItem) {
  const src = path.resolve(path.dirname(manifestPath), audioItem.localFile);
  const buf = await fs.readFile(src);
  const ext = path.extname(audioItem.localFile).toLowerCase();
  const id = randomUUID();
  const dir = path.join(MEDIA_DIR, "audio");
  await fs.mkdir(dir, { recursive: true });
  const rel = `audio/${id}${ext}`;
  await fs.writeFile(path.join(MEDIA_DIR, rel), buf);
  return prisma.media.create({
    data: {
      kind: "audio",
      path: rel,
      mime: AUDIO_MIME[ext] || "application/octet-stream",
      bytes: buf.length,
      credit: audioItem.credit,
      license: audioItem.license,
      source: "tách từ tư liệu Commons (xem credit)",
    },
  });
}

async function upsertTranslation(entityType, entityId, locale, field, value) {
  await prisma.translation.upsert({
    where: { entityType_entityId_locale_field: { entityType, entityId, locale, field } },
    create: { entityType, entityId, locale, field, value },
    update: { value },
  });
}

const counts = { instruments: 0, performances: 0, audioTracks: 0, skipped: 0 };

const groups = await prisma.ethnicGroup.findMany();
const groupBySlug = Object.fromEntries(groups.map((g) => [g.slug, g.id]));

async function seedEntity(item, kind) {
  const ex = await prisma[kind === "instrument" ? "instrument" : "performance"].findUnique({
    where: { slug: item.slug },
  });
  if (ex) {
    counts.skipped++;
    console.log(`${kind} ~ skip ${item.slug}`);
    return ex.id;
  }
  const media = item.image ? await createImageMedia(item) : null;
  const shared = {
    ethnicGroupId: item.ethnicGroup ? groupBySlug[item.ethnicGroup] ?? null : null,
    coverMediaId: media?.id ?? null,
  };
  let id;
  if (kind === "instrument") {
    const row = await prisma.instrument.create({
      data: { slug: item.slug, category: item.category ?? null, ...shared },
    });
    id = row.id;
  } else {
    const row = await prisma.performance.create({
      data: { slug: item.slug, type: item.type ?? null, ...shared },
    });
    id = row.id;
  }
  for (const locale of ["vi", "en"]) {
    const name = locale === "vi" ? item.nameVi : item.nameEn;
    const how = locale === "vi" ? item.howToPlayVi : item.howToPlayEn;
    await upsertTranslation(kind, id, locale, "name", name);
    if (how) await upsertTranslation(kind, id, locale, "howToPlay", how);
  }
  if (item.audio) {
    const audioMedia = await createAudioMedia(item.audio);
    await prisma.audioTrack.create({
      data: {
        mediaId: audioMedia.id,
        durationSeconds: item.audio.durationSeconds ?? null,
        ...(kind === "instrument" ? { instrumentId: id } : { performanceId: id }),
      },
    });
    counts.audioTracks++;
  }
  counts[kind === "instrument" ? "instruments" : "performances"]++;
  console.log(`${kind} + ${item.slug}`);
  await new Promise((r) => setTimeout(r, 300)); // né rate-limit Commons
  return id;
}

for (const item of manifest.instruments) await seedEntity(item, "instrument");
for (const item of manifest.performances) await seedEntity(item, "performance");

console.log("DONE", JSON.stringify(counts));
await prisma.$disconnect();