// Seed 19 di sản CỤ THỂ có toạ độ (scripts/seed/tay-nguyen-heritage20.json) — nguồn: danh sách điểm built-in
// của trang tư liệu đối tác (đã gỡ công khai), trích 2026-12-24.
// Kèm: province Đắk Nông; chuyển 2 place thành phố (buon-ma-thuot, da-lat) sang draft;
// gộp 2 hiện vật cà phê về Bảo tàng Thế giới Cà phê.
// Chạy TRÊN SERVER:
//   cd /opt/dch && set -a && . /etc/dch/db-secrets && set +a \
//     && node scripts/seed/seed-heritage20.mjs
// Idempotent: upsert theo slug; Translation ghi đè theo (entityType, entityId, locale, field).
import { PrismaClient } from "@prisma/client";
import fs from "fs/promises";

const manifestPath =
  process.argv[2] || new URL("./tay-nguyen-heritage20.json", import.meta.url).pathname;
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const prisma = new PrismaClient();

const CITY_SLUGS = ["buon-ma-thuot", "da-lat"];

async function upsertTranslation(entityType, entityId, locale, field, value) {
  await prisma.translation.upsert({
    where: {
      entityType_entityId_locale_field: { entityType, entityId, locale, field },
    },
    create: { entityType, entityId, locale, field, value },
    update: { value },
  });
}

async function main() {
  // 1. Province Đắk Nông (thiếu trong manifest cũ).
  for (const p of manifest.provinces || []) {
    await prisma.province.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, name: p.name },
      update: { name: p.name },
    });
  }

  // 2. Place + tên/mô tả song ngữ + PlaceDetail.summary.
  let created = 0;
  let updated = 0;
  for (const pl of manifest.places) {
    const province = pl.province
      ? await prisma.province.findUnique({ where: { slug: pl.province } })
      : null;
    const existing = await prisma.place.findUnique({ where: { slug: pl.slug } });
    const place = existing
      ? await prisma.place.update({
          where: { id: existing.id },
          data: {
            lat: pl.lat,
            lng: pl.lng,
            category: pl.category,
            provinceId: province?.id ?? existing.provinceId,
            status: "published",
          },
        })
      : await prisma.place.create({
          data: {
            slug: pl.slug,
            lat: pl.lat,
            lng: pl.lng,
            category: pl.category,
            provinceId: province?.id ?? null,
            status: "published",
          },
        });
    if (existing) updated++;
    else created++;

    await upsertTranslation("place", place.id, "vi", "name", pl.nameVi);
    await upsertTranslation("place", place.id, "en", "name", pl.nameEn.trim());
    await upsertTranslation("place", place.id, "vi", "description", pl.descVi);
    await upsertTranslation("place", place.id, "en", "description", pl.descEn);

    await prisma.placeDetail.upsert({
      where: { placeId: place.id },
      create: { placeId: place.id, summaryVi: pl.descVi, summaryEn: pl.descEn },
      update: { summaryVi: pl.descVi, summaryEn: pl.descEn },
    });
  }

  // 3. Hiện vật cà phê của Buôn Ma Thuột → Bảo tàng Thế giới Cà phê.
  const coffeeMuseum = await prisma.place.findUnique({
    where: { slug: "bao-tang-the-gi-ca-phe" },
  });
  const city = await prisma.place.findUnique({ where: { slug: "buon-ma-thuot" } });
  if (coffeeMuseum && city) {
    const moved = await prisma.artifact.updateMany({
      where: { placeId: city.id },
      data: { placeId: coffeeMuseum.id },
    });
    console.log(`moved ${moved.count} artifact(s) → bao-tang-the-gi-ca-phe`);
  }

  // 4. Thành phố không phải di sản cụ thể → draft (ẩn khỏi danh sách/bản đồ công khai).
  for (const slug of CITY_SLUGS) {
    const r = await prisma.place.updateMany({ where: { slug }, data: { status: "draft" } });
    if (r.count) console.log(`draft: ${slug}`);
  }

  const counts = {
    places: await prisma.place.count({ where: { status: "published" } }),
    withCoords: await prisma.place.count({
      where: { status: "published", lat: { not: null } },
    }),
    created,
    updated,
  };
  console.log("heritage20 seed done:", JSON.stringify(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());