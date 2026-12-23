import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

// Truy vấn công khai cho hiện vật:
// chỉ status = published; tên/mô tả lấy từ bảng Translation.

export type ArtifactListItem = {
  slug: string;
  name: string;
  ethnicGroupName: string | null;
  era: string | null;
  material: string | null;
  coverPath: string | null;
};

export type ArtifactGalleryItem = {
  path: string;
  credit?: string;
  license?: string;
  captionVi?: string;
  captionEn?: string;
};

export type ArtifactDetail = ArtifactListItem & {
  description: string | null;
  placeSlug: string | null;
  placeName: string | null;
  gallery: ArtifactGalleryItem[];
};

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

async function artifactNames(
  entityIds: number[],
  locale: Locale,
): Promise<Map<number, string>> {
  const result = new Map<number, string>();
  if (entityIds.length === 0) return result;
  const rows = await prisma.translation.findMany({
    where: {
      entityType: "artifact",
      field: "name",
      entityId: { in: entityIds },
      locale: { in: [locale, otherLocale(locale)] },
    },
  });
  const byId = new Map<number, Map<string, string>>();
  for (const row of rows) {
    const inner = byId.get(row.entityId) ?? new Map<string, string>();
    inner.set(row.locale, row.value);
    byId.set(row.entityId, inner);
  }
  for (const id of entityIds) {
    const inner = byId.get(id);
    const value = inner?.get(locale) ?? inner?.get(otherLocale(locale));
    if (value) result.set(id, value);
  }
  return result;
}

export async function listPublishedArtifacts(
  locale: Locale,
): Promise<ArtifactListItem[]> {
  const artifacts = await prisma.artifact.findMany({
    where: { status: "published" },
    orderBy: { id: "desc" },
    include: {
      ethnicGroup: { select: { name: true } },
      coverMedia: { select: { path: true } },
    },
  });
  const names = await artifactNames(
    artifacts.map((a) => a.id),
    locale,
  );
  return artifacts.map((a) => ({
    slug: a.slug,
    name: names.get(a.id) ?? a.slug,
    ethnicGroupName: a.ethnicGroup?.name ?? null,
    era: a.era,
    material: a.material,
    coverPath: a.coverMedia?.path ?? null,
  }));
}

export async function getPublishedArtifact(
  locale: Locale,
  slug: string,
): Promise<ArtifactDetail | null> {
  const artifact = await prisma.artifact.findFirst({
    where: { slug, status: "published" },
    include: {
      ethnicGroup: { select: { name: true } },
      place: { select: { slug: true } },
      coverMedia: { select: { path: true } },
    },
  });
  if (!artifact) return null;
  const rows = await prisma.translation.findMany({
    where: {
      entityType: "artifact",
      entityId: artifact.id,
      field: { in: ["name", "description"] },
      locale: { in: [locale, otherLocale(locale)] },
    },
  });
  const pick = (field: string): string | null => {
    const match = rows.find(
      (r) => r.field === field && r.locale === locale,
    );
    if (match) return match.value;
    const fallback = rows.find(
      (r) => r.field === field && r.locale === otherLocale(locale),
    );
    return fallback?.value ?? null;
  };
  const names = await artifactNames([artifact.id], locale);
  // Tên địa điểm gắn kèm (nếu có) — ưu tiên ngôn ngữ đang xem, fallback ngôn ngữ kia.
  let placeName: string | null = null;
  if (artifact.place) {
    const placeRow = await prisma.place.findUnique({
      where: { slug: artifact.place.slug },
      select: { id: true },
    });
    if (placeRow) {
      const rows2 = await prisma.translation.findMany({
        where: {
          entityType: "place",
          field: "name",
          entityId: placeRow.id,
          locale: { in: [locale, otherLocale(locale)] },
        },
      });
      placeName =
        rows2.find((r) => r.locale === locale)?.value ??
        rows2.find((r) => r.locale === otherLocale(locale))?.value ??
        null;
    }
  }
  const gallery = Array.isArray(artifact.gallery)
    ? (artifact.gallery as ArtifactGalleryItem[])
    : [];
  return {
    slug: artifact.slug,
    name: names.get(artifact.id) ?? artifact.slug,
    ethnicGroupName: artifact.ethnicGroup?.name ?? null,
    coverPath: artifact.coverMedia?.path ?? null,
    era: artifact.era,
    material: artifact.material,
    description: pick("description"),
    placeSlug: artifact.place?.slug ?? null,
    placeName,
    gallery,
  };
}