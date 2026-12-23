// Seed nội dung cho hiện vật đã publish (scripts/seed/tay-nguyen-artifacts.json) — giai đoạn 4.
// Mỗi hiện vật: mô tả vi/en, thời kỳ, vật liệu, ảnh minh hoạ Commons (Media rows + Artifact.gallery),
// và một bài học tiếng Anh (Lesson slug "hienvat-<slug>" + VocabItem + QuizQuestion).
// Chạy TRÊN SERVER (cần DATABASE_URL + quyền ghi MEDIA_DIR):
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && MEDIA_DIR=/var/dch/media node scripts/seed/seed-artifacts.mjs
// Idempotent: Media theo source Commons; lesson/vocab/quiz được ghi đè theo slug.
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
  process.argv[2] || new URL("./tay-nguyen-artifacts.json", import.meta.url).pathname;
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
  // upload.wikimedia.org cũng rate-limit: retry có backoff.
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

const counts = { artifacts: 0, images: 0, lessons: 0, vocab: 0, quiz: 0, skipped: 0 };

for (const item of manifest.artifacts) {
  const artifact = await prisma.artifact.findUnique({ where: { slug: item.slug } });
  if (!artifact) {
    counts.skipped++;
    console.log(`skip ${item.slug}: chưa có trong DB`);
    continue;
  }

  // 1) Thời kỳ + vật liệu
  await prisma.artifact.update({
    where: { id: artifact.id },
    data: {
      era: item.era ?? null,
      material: item.material ?? null,
    },
  });

  // 2) Dịch: vi.description, en.name, en.description
  await upsertTranslation("artifact", artifact.id, "vi", "description", item.vi.description);
  if (item.en.name) await upsertTranslation("artifact", artifact.id, "en", "name", item.en.name);
  await upsertTranslation("artifact", artifact.id, "en", "description", item.en.description);

  // 3) Thư viện ảnh: Media row (idempotent theo source) + Artifact.gallery Json
  const gallery = [];
  for (const g of item.gallery) {
    const media = await ensureImageMedia(g.title, null, null);
    gallery.push({
      path: media.path,
      credit: media.credit,
      license: media.license,
      captionVi: g.captionVi,
      captionEn: g.captionEn,
    });
    counts.images++;
    await new Promise((r) => setTimeout(r, 1500)); // né rate-limit Commons
  }
  await prisma.artifact.update({
    where: { id: artifact.id },
    data: { gallery },
  });

  // 4) Bài học tiếng Anh kèm hiện vật
  const lessonSlug = `hienvat-${item.slug}`;
  const lesson = await prisma.lesson.upsert({
    where: { slug: lessonSlug },
    create: {
      slug: lessonSlug,
      status: "published",
      level: item.lesson.level ?? null,
      minutes: item.lesson.minutes ?? null,
      relatedEntityType: "artifact",
      relatedEntityId: artifact.id,
      credit: "Ảnh: Wikimedia Commons (credit ghi kèm từng ảnh).",
      sources: "Tự biên soạn theo tư liệu công khai về Tây Nguyên.",
    },
    update: {
      status: "published",
      level: item.lesson.level ?? null,
      minutes: item.lesson.minutes ?? null,
      relatedEntityType: "artifact",
      relatedEntityId: artifact.id,
    },
  });
  await upsertTranslation("lesson", lesson.id, "vi", "name", `Bài học: ${artifact.slug}`);
  await upsertTranslation("lesson", lesson.id, "en", "name", `Lesson: ${item.en.name}`);

  // vocab + quiz: ghi đè hoàn toàn theo lesson (script giữ vai trò nguồn chân lý)
  await prisma.vocabItem.deleteMany({ where: { lessonId: lesson.id } });
  await prisma.quizQuestion.deleteMany({ where: { lessonId: lesson.id } });
  for (const v of item.lesson.vocab) {
    await prisma.vocabItem.create({
      data: {
        lessonId: lesson.id,
        termEn: v.termEn,
        termVi: v.termVi ?? null,
        defEn: v.defEn ?? null,
        exampleVi: v.exampleVi ?? null,
      },
    });
    counts.vocab++;
  }
  for (const q of item.lesson.quiz) {
    await prisma.quizQuestion.create({
      data: {
        lessonId: lesson.id,
        q: q.q,
        qEn: q.qEn ?? null,
        opts: q.opts,
        optsEn: q.optsEn ?? null,
        correct: q.correct ?? null,
        explain: q.explain ?? null,
        status: "published",
      },
    });
    counts.quiz++;
  }

  counts.lessons++;
  counts.artifacts++;
  console.log(`ok ${item.slug} (gallery=${gallery.length})`);
}

console.log("DONE", JSON.stringify(counts));
await prisma.$disconnect();