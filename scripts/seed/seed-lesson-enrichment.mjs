// Add sourced lesson context and English listening examples without replacing
// existing vocabulary or quiz records.
// Run on the server after lesson data exists:
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && node scripts/seed/seed-lesson-enrichment.mjs
import { readFile } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const content = JSON.parse(
  await readFile(new URL("./tay-nguyen-lesson-enrichment.json", import.meta.url), "utf8"),
);

let lessonsUpdated = 0;
let examplesUpdated = 0;

try {
  const slugs = [
    ...new Set([
      ...Object.keys(content.editorial),
      ...Object.keys(content.listeningExamples),
    ]),
  ];
  const lessons = await prisma.lesson.findMany({
    where: { slug: { in: slugs } },
    include: { vocab: true },
  });
  const lessonsBySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));
  const missingLessons = slugs.filter((slug) => !lessonsBySlug.has(slug));
  if (missingLessons.length > 0) {
    throw new Error(`Lessons not found: ${missingLessons.join(", ")}`);
  }

  for (const [slug, examples] of Object.entries(content.listeningExamples)) {
    const lesson = lessonsBySlug.get(slug);
    const vocabTerms = new Set(lesson.vocab.map((item) => item.termEn));
    const missingTerms = Object.keys(examples).filter((term) => !vocabTerms.has(term));
    if (missingTerms.length > 0) {
      throw new Error(`Vocabulary not found for ${slug}: ${missingTerms.join(", ")}`);
    }
  }

  const operations = [];
  for (const [slug, editorial] of Object.entries(content.editorial)) {
    const lesson = lessonsBySlug.get(slug);
    operations.push(
      prisma.lesson.update({
        where: { id: lesson.id },
        data: { sourceUrl: editorial.sourceUrl },
      }),
      prisma.translation.upsert({
        where: {
          entityType_entityId_locale_field: {
            entityType: "lesson",
            entityId: lesson.id,
            locale: "vi",
            field: "info",
          },
        },
        create: {
          entityType: "lesson",
          entityId: lesson.id,
          locale: "vi",
          field: "info",
          value: editorial.infoVi,
        },
        update: { value: editorial.infoVi },
      }),
      prisma.translation.upsert({
        where: {
          entityType_entityId_locale_field: {
            entityType: "lesson",
            entityId: lesson.id,
            locale: "en",
            field: "info",
          },
        },
        create: {
          entityType: "lesson",
          entityId: lesson.id,
          locale: "en",
          field: "info",
          value: editorial.infoEn,
        },
        update: { value: editorial.infoEn },
      }),
    );
    lessonsUpdated += 1;
  }

  for (const [slug, examples] of Object.entries(content.listeningExamples)) {
    const lesson = lessonsBySlug.get(slug);
    const vocabByTerm = new Map(lesson.vocab.map((item) => [item.termEn, item]));
    operations.push(
      ...Object.entries(examples).map(([term, example]) =>
        prisma.vocabItem.update({
          where: { id: vocabByTerm.get(term).id },
          data: { example },
        }),
      ),
    );
    examplesUpdated += Object.keys(examples).length;
  }

  await prisma.$transaction(operations);
  console.log(
    `Lesson enrichment complete: ${lessonsUpdated} sourced lessons, ${examplesUpdated} listening examples.`,
  );
} finally {
  await prisma.$disconnect();
}
