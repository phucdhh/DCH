// Seed bài viết/lễ hội (scripts/seed/tay-nguyen-articles.json).
// Mỗi bài: upsert Article theo slug + Translation vi/en (title/summary/body).
// coverFile (tuỳ chọn): tải từ Commons qua thumb 1600, resize webp như seed-artifacts, tạo Media row.
// Chạy TRÊN SERVER (cần DATABASE_URL + quyền ghi MEDIA_DIR):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && MEDIA_DIR=/var/dch/media node scripts/seed/seed-articles.mjs
// Idempotent: article theo slug; translation upsert theo (entityType, entityId, locale, field).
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
  process.argv[2] || new URL("./tay-nguyen-articles.json", import.meta.url).pathname;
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
  if (!ii?.thumburl) throw new Error(`no thumb for ${fileTitle}`);
  const meta = ii.extmetadata || {};
  const credit =
    (meta.Credit?.value || meta.Artist?.value || "Wikimedia Commons").replace(/<[^>]*>/g, "").trim() ||
    "Wikimedia Commons";
  const license = (meta.LicenseShortName?.value || "CC BY-SA").trim();
  return { thumburl: ii.thumburl, credit, license };
}

async function downloadAndProcess(url) {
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
  return primary;
}

async function ensureImageMedia(fileTitle, credit, license) {
  const source = `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/^File:/, ""))}`;
  const existing = await prisma.media.findFirst({ where: { source } });
  if (existing) return existing;
  const { thumburl, credit: c2, license: l2 } = await resolveThumb(fileTitle);
  const proc = await downloadAndProcess(thumburl);
  return prisma.media.create({
    data: {
      kind: "image",
      path: proc.path,
      mime: "image/webp",
      width: proc.width,
      height: proc.height,
      bytes: proc.bytes,
      credit: credit || c2,
      license: license || l2,
      source,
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

const counts = { articles: 0, images: 0, skipped: 0 };

for (const item of manifest.articles) {
  // Ảnh bìa (tuỳ chọn, nếu có coverFile trên Commons)
  let coverMediaId = null;
  if (item.coverFile) {
    try {
      const media = await ensureImageMedia(item.coverFile, item.credit, item.license);
      coverMediaId = media.id;
      counts.images++;
    } catch (e) {
      console.log(`  ảnh bìa ${item.coverFile}: lỗi (${e.message}) — tiếp tục không ảnh`);
    }
  }

  const data = {
    kind: item.kind,
    status: "published",
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
    sourceUrl: item.sourceUrl ?? null,
    coverMediaId,
  };
  const article = await prisma.article.upsert({
    where: { slug: item.slug },
    create: { slug: item.slug, ...data },
    update: data,
  });

  await upsertTranslation("article", article.id, "vi", "title", item.titleVi);
  await upsertTranslation("article", article.id, "en", "title", item.titleEn);
  await upsertTranslation("article", article.id, "vi", "summary", item.summaryVi);
  await upsertTranslation("article", article.id, "en", "summary", item.summaryEn);
  await upsertTranslation("article", article.id, "vi", "body", item.bodyVi);
  await upsertTranslation("article", article.id, "en", "body", item.bodyEn);
  counts.articles++;
  console.log(`✓ ${item.slug} (${item.kind})`);
}

console.log("Kết quả:", counts);
await prisma.$disconnect();