-- AlterTable: thư viện ảnh hiện vật (Json: [{path, captionVi, captionEn}])
ALTER TABLE "Artifact" ADD COLUMN "gallery" JSONB;