// Nâng chất lượng Language Hub:
//  1. Tiêu đề bài học vi/en (thay slug) từ tay-nguyen-lesson-titles.json.
//  2. Thừa hưởng ảnh bìa từ place/artifact liên kết khi lesson chưa có cover.
// Chạy: node scripts/seed/seed-lesson-quality.mjs  (cần DATABASE_URL)
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const titles = JSON.parse(
  readFileSync(new URL("./tay-nguyen-lesson-titles.json", import.meta.url)),
);

let titleRows = 0;
let covers = 0;

const lessons = await prisma.lesson.findMany();
// Lesson liên kết place/artifact qua relatedEntityType/relatedEntityId (không có FK).
const placeRows = await prisma.place.findMany({
  where: {
    id: {
      in: lessons
        .filter((l) => l.relatedEntityType === "place")
        .map((l) => l.relatedEntityId),
    },
  },
  select: { id: true, coverMediaId: true },
});
const artifactRows = await prisma.artifact.findMany({
  where: {
    id: {
      in: lessons
        .filter((l) => l.relatedEntityType === "artifact")
        .map((l) => l.relatedEntityId),
    },
  },
  select: { id: true, coverMediaId: true },
});
const placeCover = new Map(placeRows.map((p) => [p.id, p.coverMediaId]));
const artifactCover = new Map(
  artifactRows.map((a) => [a.id, a.coverMediaId]),
);

for (const lesson of lessons) {
  const t = titles[lesson.slug];
  if (t) {
    for (const locale of ["vi", "en"]) {
      const value = t[locale];
      if (!value) continue;
      await prisma.translation.upsert({
        where: {
          entityType_entityId_locale_field: {
            entityType: "lesson",
            entityId: lesson.id,
            locale,
            field: "name",
          },
        },
        create: { entityType: "lesson", entityId: lesson.id, field: "name", locale, value },
        update: { value },
      });
      titleRows++;
    }
  }
  // Ảnh bìa: place/artifact liên kết đang có cover, lesson chưa có.
  if (lesson.coverMediaId == null && lesson.relatedEntityId != null) {
    const relatedCover =
      lesson.relatedEntityType === "place"
        ? placeCover.get(lesson.relatedEntityId)
        : lesson.relatedEntityType === "artifact"
          ? artifactCover.get(lesson.relatedEntityId)
          : null;
    if (relatedCover) {
      await prisma.lesson.update({
        where: { id: lesson.id },
        data: { coverMediaId: relatedCover },
      });
      covers++;
    }
  }
}

console.log(`titles upserted: ${titleRows}; covers inherited: ${covers}`);
await prisma.$disconnect();
