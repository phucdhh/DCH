-- CreateTable: nội dung chi tiết di sản + thư viện ảnh (lưu trữ tu-lieu)
CREATE TABLE "PlaceDetail" (
    "id" SERIAL NOT NULL,
    "placeId" INTEGER NOT NULL,
    "summaryVi" TEXT,
    "summaryEn" TEXT,
    "infoVi" TEXT,
    "infoEn" TEXT,
    "storyVi" TEXT,
    "storyEn" TEXT,
    "locationVi" TEXT,
    "locationEn" TEXT,
    "periodVi" TEXT,
    "periodEn" TEXT,
    "typeVi" TEXT,
    "typeEn" TEXT,
    "community" TEXT,
    "keywords" TEXT,
    "minutes" INTEGER,
    "credit" TEXT,
    "sources" TEXT,
    "statusNote" TEXT,
    "speakPractices" JSONB,
    "grammarTitle" TEXT,
    "grammarNote" TEXT,
    "vgTitle" TEXT,
    "vgNote" TEXT,
    "writePrompt" TEXT,
    "deepTeaser" TEXT,
    "campSettings" JSONB,
    "hasFilm" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlaceDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlaceGallery" (
    "id" SERIAL NOT NULL,
    "placeId" INTEGER NOT NULL,
    "mediaId" INTEGER NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "sphere" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "PlaceGallery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PlaceDetail_placeId_key" ON "PlaceDetail"("placeId");

-- CreateIndex
CREATE UNIQUE INDEX "PlaceGallery_placeId_mediaId_key" ON "PlaceGallery"("placeId", "mediaId");

-- AddForeignKey
ALTER TABLE "PlaceDetail" ADD CONSTRAINT "PlaceDetail_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaceGallery" ADD CONSTRAINT "PlaceGallery_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaceGallery" ADD CONSTRAINT "PlaceGallery_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;