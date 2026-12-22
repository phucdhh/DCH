-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "campConfig" JSONB,
ADD COLUMN     "coverMediaId" INTEGER,
ADD COLUMN     "credit" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deepConfig" JSONB,
ADD COLUMN     "film" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "gallery" JSONB,
ADD COLUMN     "grammarNote" TEXT,
ADD COLUMN     "grammarTitle" TEXT,
ADD COLUMN     "minutes" INTEGER,
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "sources" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "speakPrompts" JSONB,
ADD COLUMN     "status" "ContentStatus" NOT NULL DEFAULT 'draft',
ADD COLUMN     "tourMode" TEXT,
ADD COLUMN     "wpId" INTEGER,
ADD COLUMN     "writePrompt" TEXT,
ADD COLUMN     "zone" TEXT;

-- AlterTable
ALTER TABLE "VocabItem" ADD COLUMN     "defEn" TEXT,
ADD COLUMN     "exampleVi" TEXT,
ADD COLUMN     "pos" TEXT,
ADD COLUMN     "pron" TEXT,
ADD COLUMN     "topic" TEXT,
ADD COLUMN     "wpId" INTEGER;

-- CreateTable
CREATE TABLE "QuizQuestion" (
    "id" SERIAL NOT NULL,
    "wpId" INTEGER,
    "lessonId" INTEGER NOT NULL,
    "q" TEXT NOT NULL,
    "qEn" TEXT,
    "opts" JSONB NOT NULL,
    "optsEn" JSONB,
    "qtype" TEXT NOT NULL DEFAULT 'mcq',
    "passage" TEXT,
    "topic" TEXT,
    "track" TEXT,
    "correct" TEXT,
    "explain" TEXT,
    "explainEn" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'published',

    CONSTRAINT "QuizQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "QuizQuestion_wpId_key" ON "QuizQuestion"("wpId");

-- CreateIndex
CREATE INDEX "QuizQuestion_lessonId_idx" ON "QuizQuestion"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_wpId_key" ON "Lesson"("wpId");

-- CreateIndex
CREATE UNIQUE INDEX "VocabItem_wpId_key" ON "VocabItem"("wpId");

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizQuestion" ADD CONSTRAINT "QuizQuestion_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

