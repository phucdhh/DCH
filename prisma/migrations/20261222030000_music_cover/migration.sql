-- AlterTable
ALTER TABLE "Instrument" ADD COLUMN     "coverMediaId" INTEGER;
ALTER TABLE "Performance" ADD COLUMN     "coverMediaId" INTEGER;

-- AddForeignKey
ALTER TABLE "Instrument" ADD CONSTRAINT "Instrument_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Performance" ADD CONSTRAINT "Performance_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;