import Link from "next/link";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import { getPublishedArticles } from "@/lib/articles";

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, articles] = await Promise.all([
    getDictionary(locale),
    getPublishedArticles(locale),
  ]);
  const p = dict.pages.articles;

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <section className="mx-auto max-w-6xl px-4 py-10">
        {articles.length === 0 ? (
          <p className="text-sm text-stone-500">{p.empty}</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.slug}
                href={`/${locale}/articles/${a.slug}`}
                className="group overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="h-40 w-full overflow-hidden bg-forest-800">
                  {a.coverPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/media/${a.coverPath}`}
                      alt=""
                      className="h-40 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center text-3xl">
                      🎶
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                    {p.kinds[a.kind]}
                  </span>
                  <h3 className="text-base font-bold text-forest-900 group-hover:underline">
                    {a.title}
                  </h3>
                  {a.summary ? (
                    <p className="line-clamp-3 text-sm leading-relaxed text-stone-600">
                      {a.summary}
                    </p>
                  ) : null}
                  {a.publishedAt ? (
                    <p className="text-xs text-stone-400">
                      {new Intl.DateTimeFormat(
                        locale === "vi" ? "vi-VN" : "en-GB",
                        { dateStyle: "long" },
                      ).format(a.publishedAt)}
                    </p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}