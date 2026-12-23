import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import LessonGrid from "@/components/LessonGrid";
import { getPublishedLesson, listPublishedLessons } from "@/lib/lessons";

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.language;
  const lessons = await listPublishedLessons(locale);
  const featured = lessons[0]
    ? await getPublishedLesson(locale, lessons[0].slug)
    : null;

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      {featured ? (
        <section className="mx-auto max-w-6xl px-4 pt-12">
          <div className="overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-sm lg:grid lg:grid-cols-5">
            <div className="relative h-56 lg:col-span-2 lg:h-auto">
              {featured.cover ? (
                <img
                  src={`/api/media/${featured.cover.path}`}
                  alt={featured.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-forest-800 to-forest-600" />
              )}
            </div>
            <div className="space-y-4 p-6 lg:col-span-3 lg:p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                {p.featuredEyebrow}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {featured.level ? (
                  <span className="rounded-full bg-forest-800 px-3 py-1 text-xs font-bold text-cream-50">
                    {featured.level}
                  </span>
                ) : null}
                {featured.minutes ? (
                  <span className="text-xs text-stone-500">
                    {featured.minutes} {p.minutes}
                  </span>
                ) : null}
                <span className="text-xs text-stone-500">
                  {featured.vocab.length} {p.words}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-forest-900">{featured.name}</h2>
              {featured.short ? (
                <p className="text-sm text-stone-600">{featured.short}</p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {featured.vocab.slice(0, 5).map((v) => (
                  <span
                    key={v.termEn}
                    className="rounded-full bg-sage-50 px-3 py-1 text-xs text-forest-800"
                  >
                    {v.termEn}
                    {v.termVi ? ` · ${v.termVi}` : ""}
                  </span>
                ))}
              </div>
              <Link
                href={`/${locale}/language/${featured.slug}`}
                className="inline-block rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-700"
              >
                {p.readMore} →
              </Link>
            </div>
          </div>
        </section>
      ) : null}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <LessonGrid
          lessons={lessons}
          locale={locale}
          labels={{
            search: p.filterSearch,
            allLevels: p.filterAllLevels,
            words: p.words,
            minutes: p.minutes,
            readMore: p.readMore,
            empty: p.empty,
            kindPlace: p.kindPlace,
            kindArtifact: p.kindArtifact,
          }}
        />
      </section>
    </>
  );
}