// Bài viết / tin lễ hội song ngữ.
// Truy vấn công khai: chỉ status = published; text lấy từ bảng Translation.
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

// Truy vấn công khai cho bài viết / tin lễ hội:
// chỉ status = published; tiêu đề/tóm tắt/thân bài lấy từ bảng Translation.

export type ArticleKind = "festival" | "story" | "news";

export type ArticleListItem = {
  slug: string;
  kind: ArticleKind;
  title: string;
  summary: string | null;
  coverPath: string | null;
  publishedAt: Date | null;
};

export type ArticleDetail = ArticleListItem & {
  body: string[];
  sourceUrl: string | null;
};

function otherLocale(locale: Locale): Locale {
  return locale === "vi" ? "en" : "vi";
}

type Tr = {
  entityType: string;
  entityId: number;
  locale: string;
  field: string;
  value: string;
};

async function trMap(
  ids: number[],
  locale: Locale,
  fields: string[],
): Promise<Map<number, Record<string, string>>> {
  const result = new Map<number, Record<string, string>>();
  if (ids.length === 0) return result;
  const rows: Tr[] = await prisma.translation.findMany({
    where: { entityType: "article", entityId: { in: ids }, locale, field: { in: fields } },
  });
  for (const r of rows) {
    const cur = result.get(r.entityId) ?? {};
    cur[r.field] = r.value;
    result.set(r.entityId, cur);
  }
  return result;
}

// Tiêu đề/tóm tắt: ưu tiên locale hiện tại, fallback locale kia.
async function withTranslations(
  articles: {
    id: number;
    slug: string;
    kind: ArticleKind;
    coverMedia: { path: string } | null;
    publishedAt: Date | null;
    sourceUrl: string | null;
  }[],
  locale: Locale,
) {
  const ids = articles.map((a) => a.id);
  const primary = await trMap(ids, locale, ["title", "summary"]);
  const fallback = await trMap(ids, otherLocale(locale), ["title", "summary"]);
  return articles.map((a) => {
    const p = primary.get(a.id) ?? {};
    const f = fallback.get(a.id) ?? {};
    return {
      slug: a.slug,
      kind: a.kind,
      title: p.title ?? f.title ?? a.slug,
      summary: p.summary ?? f.summary ?? null,
      coverPath: a.coverMedia?.path ?? null,
      publishedAt: a.publishedAt,
      sourceUrl: a.sourceUrl,
    };
  });
}

export async function getPublishedArticles(locale: Locale): Promise<ArticleListItem[]> {
  // pi-lens-ignore typescript(2339) — tsserver cache cũ; generated client có article, tsc sạch.
  const rows = await prisma.article.findMany({
    where: { status: "published" },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    include: { coverMedia: { select: { path: true } } },
  });
  return withTranslations(rows, locale);
}

export async function getPublishedArticle(
  slug: string,
  locale: Locale,
): Promise<ArticleDetail | null> {
  // pi-lens-ignore typescript(2339) — tsserver cache cũ; generated client có article, tsc sạch.
  const row = await prisma.article.findFirst({
    where: { slug, status: "published" },
    include: { coverMedia: { select: { path: true } } },
  });
  if (!row) return null;
  const [item] = await withTranslations([row], locale);
  const bodyRows: Tr[] = await prisma.translation.findMany({
    where: {
      entityType: "article",
      entityId: row.id,
      locale: { in: [locale, otherLocale(locale)] },
      field: "body",
    },
    orderBy: { locale: "desc" },
  });
  const body = bodyRows[0]?.value ?? "";
  return {
    ...item,
    body: body.split(/\n\n+/).filter((p) => p.trim().length > 0),
  };
}