// Add sourced stories and exercises without replacing existing editorial data.
// Run with DATABASE_URL set; pass --dry-run to roll back after validation.
// Use --file=path to apply a different manifest.
import { readFile } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const manifestPath = process.argv.find((arg) => arg.startsWith("--file="))?.slice(7);
const { places } = JSON.parse(
  await readFile(manifestPath || new URL("./tay-nguyen-explore-enrichment.json", import.meta.url), "utf8"),
);
const dryRun = process.argv.includes("--dry-run");
const rollback = new Error("Dry run complete");

try {
  const slugs = places.map((place) => place.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate place slug");

  await prisma.$transaction(async (tx) => {
    let stories = 0;
    let questions = 0;
    for (const entry of places) {
      if (!entry.storyVi || !entry.storyEn || !entry.source || !Array.isArray(entry.quiz)) {
        throw new Error(`Incomplete content: ${entry.slug}`);
      }
      const place = await tx.place.findUnique({
        where: { slug: entry.slug },
        include: { details: true },
      });
      const lesson = await tx.lesson.findUnique({ where: { slug: entry.slug } });
      if (!place || place.status !== "published" || !lesson || lesson.status !== "published") {
        throw new Error(`Published place or lesson not found: ${entry.slug}`);
      }

      const detail = place.details;
      const missingVi = !detail?.storyVi?.trim();
      const missingEn = !detail?.storyEn?.trim();
      const sources = detail?.sources?.trim();
      const addSource = (missingVi || missingEn) && !sources?.includes(entry.source);
      if (missingVi || missingEn) {
        await tx.placeDetail.upsert({
          where: { placeId: place.id },
          create: {
            placeId: place.id,
            storyVi: entry.storyVi,
            storyEn: entry.storyEn,
            sources: entry.source,
          },
          update: {
            ...(missingVi ? { storyVi: entry.storyVi } : {}),
            ...(missingEn ? { storyEn: entry.storyEn } : {}),
            ...(addSource ? { sources: [sources, entry.source].filter(Boolean).join("\n") } : {}),
          },
        });
        stories++;
      }

      for (const question of entry.quiz) {
        if (
          !question.q || !question.qEn ||
          !Array.isArray(question.opts) || question.opts.length !== 4 ||
          !Array.isArray(question.optsEn) || question.optsEn.length !== 4 ||
          !question.opts.every((option) => typeof option === "string" && option.trim()) ||
          !question.optsEn.every((option) => typeof option === "string" && option.trim()) ||
          !["A", "B", "C", "D"].includes(question.correct) ||
          !question.explain || !question.explainEn
        ) {
          throw new Error(`Invalid question for ${entry.slug}`);
        }
        const existing = await tx.quizQuestion.findFirst({
          where: { lessonId: lesson.id, q: question.q },
        });
        if (!existing) {
          await tx.quizQuestion.create({
            data: {
              lessonId: lesson.id,
              ...question,
              status: "published",
            },
          });
          questions++;
        }
      }
    }
    console.log(`${dryRun ? "Dry run" : "Completed"}: ${stories} stories, ${questions} questions.`);
    if (dryRun) throw rollback;
  }, { timeout: 20000 });
} catch (error) {
  if (error !== rollback) throw error;
} finally {
  await prisma.$disconnect();
}
