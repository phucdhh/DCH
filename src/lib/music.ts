import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

// Truy vấn công khai cho nhạc cụ + diễn xướng.
// Tên/hướng dẫn chơi lấy từ bảng Translation (vi/en, rơi sang ngôn ngữ kia).

export type AudioTrackInfo = {
  path: string;
  durationSeconds: number | null;
  credit: string;
  license: string;
};

export type InstrumentCard = {
  slug: string;
  name: string;
  category: string | null;
  groupSlug: string | null;
  groupName: string | null;
  howToPlay: string | null;
  coverPath: string | null;
  audio: AudioTrackInfo | null;
};

export type PerformanceCard = {
  slug: string;
  name: string;
  type: string | null;
  groupName: string | null;
  howToPlay: string | null;
  coverPath: string | null;
  audio: AudioTrackInfo | null;
};

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

async function translationsFor(
  entityType: string,
  ids: number[],
  locale: Locale,
  fields: string[],
): Promise<Map<number, Map<string, string>>> {
  const result = new Map<number, Map<string, string>>();
  if (ids.length === 0) return result;
  const rows = await prisma.translation.findMany({
    where: {
      entityType,
      field: { in: fields },
      entityId: { in: ids },
      locale: { in: [locale, otherLocale(locale)] },
    },
  });
  const byId = new Map<number, Map<string, string>>();
  for (const row of rows) {
    const inner = byId.get(row.entityId) ?? new Map<string, string>();
    // ngôn ngữ đang xem thắng; giá trị khác không ghi đè
    if (!inner.has(`${row.locale}:${row.field}`)) {
      inner.set(`${row.locale}:${row.field}`, row.value);
    }
    byId.set(row.entityId, inner);
  }
  return byId;
}

function pick(
  map: Map<string, string> | undefined,
  field: string,
  locale: Locale,
): string | null {
  if (!map) return null;
  return map.get(`${locale}:${field}`) ?? null;
}

export async function listInstruments(locale: Locale): Promise<InstrumentCard[]> {
  const instruments = await prisma.instrument.findMany({
    orderBy: { id: "asc" },
    include: {
      ethnicGroup: { select: { slug: true, name: true } },
      coverMedia: { select: { path: true } },
      audioTracks: {
        select: {
          durationSeconds: true,
          media: { select: { path: true, credit: true, license: true } },
        },
      },
    },
  });
  const tr = await translationsFor(
    "instrument",
    instruments.map((i) => i.id),
    locale,
    ["name", "howToPlay"],
  );
  return instruments.map((i) => {
    const track = i.audioTracks[0] ?? null;
    const map = tr.get(i.id);
    return {
      slug: i.slug,
      name: pick(map, "name", locale) ?? i.slug,
      category: i.category,
      groupSlug: i.ethnicGroup?.slug ?? null,
      groupName: i.ethnicGroup?.name ?? null,
      howToPlay: pick(map, "howToPlay", locale),
      coverPath: i.coverMedia?.path ?? null,
      audio: track
        ? {
            path: track.media.path,
            durationSeconds: track.durationSeconds,
            credit: track.media.credit,
            license: track.media.license,
          }
        : null,
    };
  });
}

export async function listPerformances(locale: Locale): Promise<PerformanceCard[]> {
  const performances = await prisma.performance.findMany({
    orderBy: { id: "asc" },
    include: {
      ethnicGroup: { select: { slug: true, name: true } },
      coverMedia: { select: { path: true } },
      audioTracks: {
        select: {
          durationSeconds: true,
          media: { select: { path: true, credit: true, license: true } },
        },
      },
    },
  });
  const tr = await translationsFor(
    "performance",
    performances.map((p) => p.id),
    locale,
    ["name", "howToPlay"],
  );
  return performances.map((p) => {
    const track = p.audioTracks[0] ?? null;
    const map = tr.get(p.id);
    return {
      slug: p.slug,
      name: pick(map, "name", locale) ?? p.slug,
      type: p.type,
      groupName: p.ethnicGroup?.name ?? null,
      howToPlay: pick(map, "howToPlay", locale),
      coverPath: p.coverMedia?.path ?? null,
      audio: track
        ? {
            path: track.media.path,
            durationSeconds: track.durationSeconds,
            credit: track.media.credit,
            license: track.media.license,
          }
        : null,
    };
  });
}