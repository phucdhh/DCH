import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import { listPublishedLessons } from "@/lib/lessons";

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

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {lessons.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-forest-900/20 bg-white px-6 py-10 text-center text-sm text-stone-600">
            {p.empty}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((l) => (
              <Link
                key={l.slug}
                href={`/${locale}/language/${l.slug}`}
                className="group overflow-hidden rounded-2xl border border-forest-900/10 bg-white shadow-sm transition hover:shadow-md"
              >
                {l.coverPath ? (
                  <img
                    src={`/api/media/${l.coverPath}`}
                    alt={l.name}
                    loading="lazy"
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="h-40 w-full bg-gradient-to-br from-forest-800 to-forest-600" />
                )}
                <div className="space-y-2 p-5">
                  <h2 className="text-base font-bold text-forest-900 group-hover:underline">
                    {l.name}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {l.minutes ? `${l.minutes} ${p.minutes}` : ""}
                    {l.vocabCount > 0
                      ? ` · ${l.vocabCount} ${p.words}`
                      : ""}
                  </p>
                  <span className="inline-block text-sm font-semibold text-forest-800 group-hover:underline">
                    {p.readMore} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}