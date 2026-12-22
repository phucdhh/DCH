// Gắn ảnh bìa (Wikimedia Commons) cho 13 bài học Language Hub.
// Chạy trên server:  set -a; . /etc/dch/db-secrets; set +a; \
//   DATABASE_URL="${DATABASE_URL%%\?*}" node scripts/seed-lesson-covers.mjs
// Idempotent: upsert Media theo path, rồi cập nhật Lesson.coverMediaId.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const meta = JSON.parse(
  await readFile(path.join(import.meta.dirname, "lesson-covers-meta.json"), "utf8"),
);

for (const [slug, m] of Object.entries(meta)) {
  const existing = await prisma.media.findFirst({ where: { path: m.path } });
  const row = existing
    ? await prisma.media.update({
        where: { id: existing.id },
        data: {
          kind: "image",
          mime: m.mime,
          width: m.w,
          height: m.h,
          bytes: m.bytes,
          credit: m.credit,
          license: m.license,
          source: m.source,
        },
      })
    : await prisma.media.create({
        data: {
          kind: "image",
          path: m.path,
          mime: m.mime,
          width: m.w,
          height: m.h,
          bytes: m.bytes,
          credit: m.credit,
          license: m.license,
          source: m.source,
        },
      });
  const lesson = await prisma.lesson.findUnique({ where: { slug } });
  if (!lesson) {
    console.log("no lesson", slug);
    continue;
  }
  await prisma.lesson.update({
    where: { id: lesson.id },
    data: { coverMediaId: row.id },
  });
  console.log("ok", slug, "media", row.id);
}