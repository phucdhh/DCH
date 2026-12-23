// Seed batch 2 (2026-12-24):
//  - 4 place mới nghiên cứu (scripts/seed/tay-nguyen-heritage4.json)
//  - Bài học tiếng Anh cho 25 place + 2 bài lễ hội (scripts/seed/tay-nguyen-place-lessons.json)
// Chạy TRÊN SERVER:
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && node scripts/seed/seed-place-batch2.mjs
// Idempotent: place theo slug; lesson theo slug; vocab/quiz ghi đè theo lesson (xoá rồi tạo lại).
import { PrismaClient } from "@prisma/client";
import fs from "fs/promises";

const prisma = new PrismaClient();
const readJson = (name) =>
  fs
    .readFile(new URL(`./${name}`, import.meta.url).pathname, "utf8")
    .then((t) => JSON.parse(t));

async function upsertTranslation(entityType, entityId, locale, field, value) {
  await prisma.translation.upsert({
    where: {
      entityType_entityId_locale_field: { entityType, entityId, locale, field },
    },
    create: { entityType, entityId, locale, field, value },
    update: { value },
  });
}

const OPT_KEYS = ["a", "b", "c", "d"];

async function main() {
  // 1. Place mới.
  const h4 = await readJson("tay-nguyen-heritage4.json");
  for (const pl of h4.places) {
    const province = pl.province
      ? await prisma.province.findUnique({ where: { slug: pl.province } })
      : null;
    const place = await prisma.place.upsert({
      where: { slug: pl.slug },
      create: {
        slug: pl.slug,
        lat: pl.lat,
        lng: pl.lng,
        category: pl.category,
        provinceId: province?.id ?? null,
        status: "published",
      },
      update: {
        lat: pl.lat,
        lng: pl.lng,
        category: pl.category,
        provinceId: province?.id ?? null,
        status: "published",
      },
    });
    await upsertTranslation("place", place.id, "vi", "name", pl.nameVi);
    await upsertTranslation("place", place.id, "en", "name", pl.nameEn);
    await upsertTranslation("place", place.id, "vi", "description", pl.descVi);
    await upsertTranslation("place", place.id, "en", "description", pl.descEn);
    await prisma.placeDetail.upsert({
      where: { placeId: place.id },
      create: { placeId: place.id, summaryVi: pl.descVi, summaryEn: pl.descEn },
      update: { summaryVi: pl.descVi, summaryEn: pl.descEn },
    });
  }

  // 2. Lesson + vocab + quiz.
  const data = await readJson("tay-nguyen-place-lessons.json");
  let lessons = 0;
  let vocab = 0;
  let quiz = 0;
  for (const l of data.lessons) {
    const place = await prisma.place.findUnique({ where: { slug: l.slug } });
    const lesson = await prisma.lesson.upsert({
      where: { slug: l.slug },
      create: {
        slug: l.slug,
        level: l.level,
        minutes: l.minutes,
        relatedEntityType: place ? "place" : null,
        relatedEntityId: place?.id ?? null,
        status: "published",
      },
      update: {
        level: l.level,
        minutes: l.minutes,
        relatedEntityType: place ? "place" : null,
        relatedEntityId: place?.id ?? null,
        status: "published",
      },
    });
    lessons++;

    await prisma.vocabItem.deleteMany({ where: { lessonId: lesson.id } });
    for (const v of l.vocab) {
      await prisma.vocabItem.create({
        data: {
          lessonId: lesson.id,
          termEn: v.en,
          termVi: v.vi,
          pos: v.pos,
          defEn: v.def,
          exampleVi: v.exVi,
          topic: v.topic,
        },
      });
      vocab++;
    }

    await prisma.quizQuestion.deleteMany({ where: { lessonId: lesson.id } });
    for (const q of l.quiz) {
      const correctIdx = OPT_KEYS.indexOf(q.correct.toLowerCase());
      await prisma.quizQuestion.create({
        data: {
          lessonId: lesson.id,
          q: q.q,
          qEn: q.qEn,
          opts: q.optsVi,
          optsEn: q.optsEn,
          correct: OPT_KEYS[correctIdx]?.toUpperCase() ?? "A",
          explain: q.exVi,
          explainEn: q.exEn,
          status: "published",
        },
      });
      quiz++;
    }
  }

  const counts = {
    lessons,
    vocab,
    quiz,
    places: await prisma.place.count({ where: { status: "published" } }),
    lessonsTotal: await prisma.lesson.count(),
  };
  console.log("place-batch2 seed done:", JSON.stringify(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());