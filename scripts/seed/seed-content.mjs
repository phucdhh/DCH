// Seed nội dung từ khoá Tây Nguyên (scripts/seed/tay-nguyen-content.json).
// Chạy TRÊN SERVER (cần DATABASE_URL + quyền ghi MEDIA_DIR):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && MEDIA_DIR=/var/dch/media node scripts/seed/seed-content.mjs
// Idempotent: slug nào đã tồn tại thì bỏ qua (log "skip").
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

const manifestPath = process.argv[2] || new URL("./tay-nguyen-content.json", import.meta.url).pathname;
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const prisma = new PrismaClient();

async function api(params) {
  const qs = new URLSearchParams({ format: "json", ...params });
  const res = await fetch(`${COMMONS_API}?${qs}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`commons ${res.status}`);
  return res.json();
}

async function resolveThumb(fileTitle) {
  const d = await api({ action: "query", titles: fileTitle, prop: "imageinfo", iiprop: "url", iiurlwidth: "1600" });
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

async function createMedia(item) {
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

const counts = { provinces: 0, ethnicGroups: 0, places: 0, artifacts: 0, updated: 0, skipped: 0 };

// 1. Provinces + EthnicGroups (reference data)
for (const p of manifest.provinces) {
  const ex = await prisma.province.findUnique({ where: { slug: p.slug } });
  if (ex) { counts.skipped++; continue; }
  await prisma.province.create({ data: { slug: p.slug, name: p.name } });
  counts.provinces++;
}
for (const g of manifest.ethnicGroups) {
  const ex = await prisma.ethnicGroup.findUnique({ where: { slug: g.slug } });
  if (ex) { counts.skipped++; continue; }
  await prisma.ethnicGroup.create({ data: { slug: g.slug, name: g.name } });
  counts.ethnicGroups++;
}

const provinceBySlug = Object.fromEntries(
  (await prisma.province.findMany()).map((p) => [p.slug, p.id]),
);
const ethnicBySlug = Object.fromEntries(
  (await prisma.ethnicGroup.findMany()).map((g) => [g.slug, g.id]),
);

async function upsertTranslation(entityType, entityId, field, value) {
  await prisma.translation.upsert({
    where: { entityType_entityId_locale_field: { entityType, entityId, locale: "vi", field } },
    create: { entityType, entityId, locale: "vi", field, value },
    update: { value },
  });
}

// 2. Places
const placeIdBySlug = {};
for (const item of manifest.places) {
  const ex = await prisma.place.findUnique({ where: { slug: item.slug } });
  if (ex) {
    placeIdBySlug[item.slug] = ex.id;
    // Backfill toạ độ cho place đã tồn tại (manifest được cập nhật thêm lat/lng)
    if (item.lat != null && (ex.lat !== item.lat || ex.lng !== item.lng)) {
      await prisma.place.update({
        where: { id: ex.id },
        data: { lat: item.lat, lng: item.lng },
      });
      counts.updated++;
      console.log(`place ~ coords ${item.slug}`);
    } else {
      counts.skipped++;
    }
    continue;
  }
  const media = await createMedia(item);
  const place = await prisma.place.create({
    data: {
      slug: item.slug,
      category: item.category,
      lat: item.lat ?? null,
      lng: item.lng ?? null,
      status: "published",
      provinceId: item.province ? provinceBySlug[item.province] ?? null : null,
      coverMediaId: media.id,
    },
  });
  placeIdBySlug[item.slug] = place.id;
  await upsertTranslation("place", place.id, "name", item.name);
  await upsertTranslation("place", place.id, "description", item.desc);
  counts.places++;
  console.log(`place + ${item.slug}`);
  await new Promise((r) => setTimeout(r, 300)); // né rate-limit Commons
}

// 3. Artifacts
for (const item of manifest.artifacts) {
  const ex = await prisma.artifact.findUnique({ where: { slug: item.slug } });
  if (ex) { counts.skipped++; continue; }
  const media = await createMedia(item);
  const artifact = await prisma.artifact.create({
    data: {
      slug: item.slug,
      status: "published",
      ethnicGroupId: item.ethnic ? ethnicBySlug[item.ethnic] ?? null : null,
      placeId: item.place ? placeIdBySlug[item.place] ?? null : null,
      coverMediaId: media.id,
    },
  });
  await upsertTranslation("artifact", artifact.id, "name", item.name);
  await upsertTranslation("artifact", artifact.id, "description", item.desc);
  counts.artifacts++;
  console.log(`artifact + ${item.slug}`);
  await new Promise((r) => setTimeout(r, 300)); // né rate-limit Commons
}

console.log("DONE", JSON.stringify(counts));
await prisma.$disconnect();