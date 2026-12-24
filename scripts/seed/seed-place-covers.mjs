// Gán ảnh bìa cho place từ scripts/seed/tay-nguyen-place-covers.json.
// Mỗi entry: file (File: trên Commons) hoặc directUrl (ảnh wiki local, kèm credit/license).
// Chỉ gán khi place CHƯA có coverMediaId (idempotent, không ghi đè ảnh đã có).
// Chạy TRÊN SERVER (cần DATABASE_URL + quyền ghi MEDIA_DIR):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && MEDIA_DIR=/var/dch/media node scripts/seed/seed-place-covers.mjs
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const MEDIA_DIR = process.env.MEDIA_DIR || path.join(process.cwd(), "media");
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const UA = "DCH-seed/0.2 (contact: phucdhh)";
const SIZE_VARIANTS = [
  { suffix: "orig", width: 2000, format: "webp", quality: 82 },
  { suffix: "1600", width: 1600, format: "webp", quality: 78 },
  { suffix: "800", width: 800, format: "webp", quality: 78 },
  { suffix: "400", width: 400, format: "webp", quality: 75 },
];

const manifestPath =
  process.argv[2] || new URL("./tay-nguyen-place-covers.json", import.meta.url).pathname;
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
    iiprop: "url|extmetadata",
    iiurlwidth: "1600",
  });
  const pages = (d.query || {}).pages || {};
  const page = Object.values(pages)[0];
  const ii = (page || {}).imageinfo?.[0];
  if (!ii?.thumburl && !ii?.url) throw new Error(`no thumb for ${fileTitle}`);
  const meta = ii.extmetadata || {};
  const credit =
    (meta.Credit?.value || meta.Artist?.value || "Wikimedia Commons").replace(/<[^>]*>/g, "").trim() ||
    "Wikimedia Commons";
  const license = (meta.LicenseShortName?.value || "CC BY-SA").trim();
  // Một số file không có thumb ở width yêu cầu → dùng URL gốc.
  return { thumburl: ii.thumburl || ii.url, credit, license };
}

async function downloadAndProcess(url, credit, license, source) {
  let res = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok || (res.status !== 429 && res.status !== 403)) break;
    const wait = (attempt + 1) * 20;
    console.log(`  (429/403, chờ ${wait}s)...`);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const id = randomUUID();
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(MEDIA_DIR, folder);
  await fs.mkdir(dir, { recursive: true });
  let primary = null;
  for (const v of SIZE_VARIANTS) {
    const img = sharp(buf).resize({ width: v.width, withoutEnlargement: true });
    const out = await img.webp({ quality: v.quality }).toBuffer();
    const outMeta = await sharp(out).metadata();
    await fs.writeFile(path.join(dir, `${id}-${v.suffix}.${v.format}`), out);
    if (v.suffix === "orig") {
      primary = {
        path: `${folder}/${id}-orig.webp`,
        width: outMeta.width,
        height: outMeta.height,
        bytes: out.length,
      };
    }
  }
  return prisma.media.create({
    data: {
      kind: "image",
      path: primary.path,
      mime: "image/webp",
      width: primary.width,
      height: primary.height,
      bytes: primary.bytes,
      credit: credit || "Wikimedia Commons",
      license: license || "CC BY-SA",
      source: source || url,
    },
  });
}

const counts = { assigned: 0, skippedHasCover: 0, skippedNoPlace: 0, failed: 0 };

for (const item of manifest.covers) {
  const place = await prisma.place.findUnique({ where: { slug: item.slug } });
  if (!place) {
    counts.skippedNoPlace++;
    console.log(`skip ${item.slug}: không có trong DB`);
    continue;
  }
  if (place.coverMediaId) {
    counts.skippedHasCover++;
    console.log(`skip ${item.slug}: đã có ảnh bìa`);
    continue;
  }
  try {
    let media;
    if (item.file) {
      const { thumburl, credit, license } = await resolveThumb(item.file);
      const source = `https://commons.wikimedia.org/wiki/${encodeURIComponent(item.file.replace(/^File:/, ""))}`;
      media = await downloadAndProcess(thumburl, credit, license, source);
    } else if (item.directUrl) {
      media = await downloadAndProcess(
        item.directUrl,
        item.credit,
        item.license,
        item.source || item.directUrl,
      );
    } else {
      throw new Error("entry thiếu file/directUrl");
    }
    await prisma.place.update({ where: { id: place.id }, data: { coverMediaId: media.id } });
    counts.assigned++;
    console.log(`✓ ${item.slug} ← ${item.file ?? item.directUrl}`);
  } catch (e) {
    counts.failed++;
    console.log(`✗ ${item.slug}: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 1500));
}

console.log("Kết quả:", counts);
await prisma.$disconnect();