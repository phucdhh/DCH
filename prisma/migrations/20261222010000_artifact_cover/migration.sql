-- AlterTable
ALTER TABLE "Artifact" ADD COLUMN     "coverMediaId" INTEGER;

-- AddForeignKey
ALTER TABLE "Artifact" ADD CONSTRAINT "Artifact_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;