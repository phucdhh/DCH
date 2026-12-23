import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import { getPublishedArticle } from "@/lib/articles";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, article] = await Promise.all([
    getDictionary(locale),
    getPublishedArticle(decodeURIComponent(slug), locale),
  ]);
  if (!article) notFound();
  const p = dict.pages.articles;

  return (
    <>
      <PageBanner eyebrow={p.kinds[article.kind]} title={article.title} desc={article.summary ?? undefined} />
      <section className="mx-auto max-w-3xl px-4 py-10">
        {article.coverPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/media/${article.coverPath}`}
            alt=""
            className="mb-8 h-72 w-full rounded-2xl object-cover"
          />
        ) : null}
        <div className="space-y-5">
          {article.body.map((para, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-stone-700">
              {para}
            </p>
          ))}
        </div>
        {article.sourceUrl ? (
          <p className="mt-10 border-t border-sage-200 pt-4 text-xs text-stone-500">
            {p.source}:{" "}
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-forest-700 underline"
            >
              {article.sourceUrl}
            </a>
          </p>
        ) : null}
      </section>
    </>
  );
}