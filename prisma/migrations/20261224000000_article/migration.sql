-- Bài viết / tin lễ hội (song ngữ qua Translation).
CREATE TYPE "ArticleKind" AS ENUM ('festival', 'story', 'news');

CREATE TABLE "Article" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "ArticleKind" NOT NULL DEFAULT 'story',
    "coverMediaId" INTEGER,
    "status" "ContentStatus" NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "sourceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Article_slug_key" ON "Article"("slug");
CREATE INDEX "Article_status_idx" ON "Article"("status");
CREATE INDEX "Article_kind_idx" ON "Article"("kind");

ALTER TABLE "Article"
  ADD CONSTRAINT "Article_coverMediaId_fkey"
  FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;