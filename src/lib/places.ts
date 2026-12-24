import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

// Truy vấn công khai cho địa điểm:
// chỉ status = published được hiển thị; tên lấy từ bảng Translation.

export type PlaceListItem = {
  slug: string;
  name: string;
  category: string | null;
  provinceName: string | null;
  coverPath: string | null;
  lat: number | null;
  lng: number | null;
  has360: boolean;
};

export type PlaceDetail = PlaceListItem & {
  lat: number | null;
  lng: number | null;
  description: string | null;
  cover: {
    path: string;
    altKey: string | null;
    credit: string;
    license: string;
    source: string | null;
  } | null;
  rich: PlaceRichDetail | null;
  gallery: PlaceGalleryItem[];
  artifacts: PlaceArtifactItem[];
  performances: PlacePerformanceItem[];
};

export type PlaceGalleryItem = {
  path: string;
  position: number;
  sphere: boolean;
};

// Hiện vật gắn với địa điểm (hiển thị kèm trang chi tiết place).
export type PlaceArtifactItem = {
  slug: string;
  name: string;
  coverPath: string | null;
  era: string | null;
  material: string | null;
};

// Trình diễn/âm thanh gắn với địa điểm (kèm track audio để phát tại chỗ).
export type PlacePerformanceItem = {
  slug: string;
  type: string | null;
  coverPath: string | null;
  tracks: Array<{ path: string; duration: number | null }>;
};

// Khối nội dung chi tiết (bảng PlaceDetail) đã chọn ngôn ngữ + rơi sang ngôn ngữkia.
export type PlaceRichDetail = {
  summary: string | null;
  info: string | null;
  story: string | null;
  location: string | null;
  period: string | null;
  type: string | null;
  community: string | null;
  keywords: string[];
  minutes: number | null;
  credit: string | null;
  sources: string | null;
  statusNote: string | null;
  speak: string[];
  grammarTitle: string | null;
  grammarNote: string | null;
  vgTitle: string | null;
  vgNote: string | null;
  writePrompt: string | null;
  deepTeaser: string | null;
  camp: { tiles: boolean; match: boolean; memory: boolean } | null;
  hasFilm: boolean;
};

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

// Ưu tiên ngôn ngữ đang xem, thiếu thì rơi sang ngôn ngữ kia, cuối cùng là slug.
async function placeNames(
  entityIds: number[],
  locale: Locale,
): Promise<Map<number, string>> {
  const result = new Map<number, string>();
  if (entityIds.length === 0) return result;
  const rows = await prisma.translation.findMany({
    where: {
      entityType: "place",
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

export async function listPublishedPlaces(
  locale: Locale,
  category?: string,
): Promise<PlaceListItem[]> {
  const places = await prisma.place.findMany({
    where: {
      status: "published",
      ...(category ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      province: { select: { name: true } },
      coverMedia: { select: { path: true } },
      _count: { select: { tours360: true } },
      galleries: { where: { sphere: true }, select: { id: true } },
    },
  });
  const names = await placeNames(
    places.map((p) => p.id),
    locale,
  );
  return places.map((p) => ({
    slug: p.slug,
    name: names.get(p.id) ?? p.slug,
    category: p.category,
    provinceName: p.province?.name ?? null,
    coverPath: p.coverMedia?.path ?? null,
    lat: p.lat,
    lng: p.lng,
    has360: p._count.tours360 > 0 || p.galleries.length > 0,
  }));
}

export async function listPublishedCategories(): Promise<string[]> {
  const rows = await prisma.place.findMany({
    where: { status: "published", category: { not: null } },
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
  return rows.map((r) => r.category as string);
}

export async function getPublishedPlace(
  locale: Locale,
  slug: string,
): Promise<PlaceDetail | null> {
  const place = await prisma.place.findFirst({
    where: { slug, status: "published" },
    include: {
      province: { select: { name: true } },
      coverMedia: {
        select: { path: true, altKey: true, credit: true, license: true, source: true },
      },
      details: true,
      _count: { select: { tours360: true } },
      galleries: {
        orderBy: { position: "asc" },
        include: { media: { select: { path: true } } },
      },
      artifacts: {
        where: { status: "published" },
        orderBy: { id: "asc" },
        include: { coverMedia: { select: { path: true } } },
      },
      performances: {
        orderBy: { id: "asc" },
        include: {
          coverMedia: { select: { path: true } },
          audioTracks: {
            orderBy: { id: "asc" },
            include: { media: { select: { path: true } } },
          },
        },
      },
    },
  });
  if (!place) return null;
  const rows = await prisma.translation.findMany({
    where: {
      entityType: "place",
      entityId: place.id,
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
  const names = await placeNames([place.id], locale);
  // Tên hiện vật theo ngôn ngữ (fallback sang ngôn ngữ kia nếu thiếu).
  const artifactRows =
    place.artifacts.length > 0
      ? await prisma.translation.findMany({
          where: {
            entityType: "artifact",
            entityId: { in: place.artifacts.map((a) => a.id) },
            field: "name",
            locale: { in: [locale, otherLocale(locale)] },
          },
        })
      : [];
  const artifactNames = new Map<number, string>();
  for (const r of artifactRows) {
    if (r.locale === locale || !artifactNames.has(r.entityId)) {
      artifactNames.set(r.entityId, r.value);
    }
  }
  const pickCol = (vi: string | null, en: string | null): string | null =>
    locale === "vi" ? (vi ?? en ?? null) : (en ?? vi ?? null);
  const d = place.details;
  const campRaw = d?.campSettings as
    | { tiles?: boolean; match?: boolean; memory?: boolean }
    | null
    | undefined;
  return {
    slug: place.slug,
    name: names.get(place.id) ?? place.slug,
    category: place.category,
    provinceName: place.province?.name ?? null,
    coverPath: place.coverMedia?.path ?? null,
    lat: place.lat,
    lng: place.lng,
    has360: place._count.tours360 > 0 || place.galleries.some((g) => g.sphere),
    description: pick("description"),
    cover: place.coverMedia
      ? {
          path: place.coverMedia.path,
          altKey: place.coverMedia.altKey,
          credit: place.coverMedia.credit,
          license: place.coverMedia.license,
          source: place.coverMedia.source,
        }
      : null,
    rich: d
      ? {
          summary: pickCol(d.summaryVi, d.summaryEn),
          info: pickCol(d.infoVi, d.infoEn),
          story: pickCol(d.storyVi, d.storyEn),
          location: pickCol(d.locationVi, d.locationEn),
          period: pickCol(d.periodVi, d.periodEn),
          type: pickCol(d.typeVi, d.typeEn),
          community: d.community,
          keywords: (d.keywords ?? "")
            .split(";")
            .map((s) => s.trim())
            .filter(Boolean),
          minutes: d.minutes,
          credit: d.credit,
          sources: d.sources,
          statusNote: d.statusNote,
          speak: Array.isArray(d.speakPractices)
            ? (d.speakPractices as string[])
            : [],
          grammarTitle: d.grammarTitle,
          grammarNote: d.grammarNote,
          vgTitle: d.vgTitle,
          vgNote: d.vgNote,
          writePrompt: d.writePrompt,
          deepTeaser: d.deepTeaser,
          camp: campRaw
            ? {
                tiles: Boolean(campRaw.tiles),
                match: Boolean(campRaw.match),
                memory: Boolean(campRaw.memory),
              }
            : null,
          hasFilm: d.hasFilm,
        }
      : null,
    artifacts: place.artifacts.map((a) => ({
      slug: a.slug,
      name: artifactNames.get(a.id) ?? a.slug,
      coverPath: a.coverMedia?.path ?? null,
      era: a.era,
      material: a.material,
    })),
    performances: place.performances.map((perf) => ({
      slug: perf.slug,
      type: perf.type,
      coverPath: perf.coverMedia?.path ?? null,
      tracks: perf.audioTracks.map((t) => ({
        path: t.media.path,
        duration: t.durationSeconds,
      })),
    })),
    gallery: place.galleries.map((g) => ({
      path: g.media.path,
      position: g.position,
      sphere: g.sphere,
    })),
  };
}