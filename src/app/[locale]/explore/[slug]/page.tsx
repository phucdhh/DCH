import Link from "next/link";
import type { Metadata } from "next";
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { getPublishedPlace } from "@/lib/places";
import { getPublishedArtifact } from "@/lib/artifacts";
import { getPublishedLesson } from "@/lib/lessons";
import QuizBlock from "@/components/QuizBlock";
import PlaceMap from "@/components/PlaceMap";
import AudioPlayer from "@/components/AudioPlayer";

// Một slug dùng chung cho cả địa điểm và hiện vật (slug duy nhất trong từng
// bảng); nếu trùng, địa điểm được ưu tiên.
async function findItem(locale: Locale, slug: string) {
  const place = await getPublishedPlace(locale, slug);
  if (place) return { kind: "place" as const, place };
  const artifact = await getPublishedArtifact(locale, slug);
  if (artifact) return { kind: "artifact" as const, artifact };
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const item = await findItem(locale, slug);
  if (!item) return {};
  const dict = await getDictionary(locale);
  const name = item.kind === "place" ? item.place.name : item.artifact.name;
  const description =
    item.kind === "place"
      ? (item.place.description ?? dict.pages.explore.desc)
      : (item.artifact.description ?? dict.pages.explore.desc);
  return {
    title: name,
    description,
    alternates: {
      canonical: `/${locale}/explore/${slug}`,
      languages: {
        vi: `/vi/explore/${slug}`,
        en: `/en/explore/${slug}`,
        "x-default": `/vi/explore/${slug}`,
      },
    },
  };
}

export default async function ExploreDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, item] = await Promise.all([
    getDictionary(locale),
    findItem(locale, slug),
  ]);
  if (!item) notFound();
  const p = dict.pages.explore;
  const backLink = (
    <Link
      href={`/${locale}/explore`}
      className="mt-8 inline-block rounded-full border border-sage-200 px-4 py-2 text-xs text-stone-600"
    >
      {p.back}
    </Link>
  );

  if (item.kind === "place") {
    const place = item.place;
    const d = place.rich;
    const lesson = await getPublishedLesson(locale, place.slug);
    const Card = ({ title, body }: { title: string; body: string }) => (
      <div className="rounded-2xl border border-sage-200 bg-cream-50 px-4 py-4">
        <h3 className="text-sm font-semibold text-forest-900">{title}</h3>
        <p className="mt-2 whitespace-pre-line text-xs leading-5 text-stone-600">
          {body}
        </p>
      </div>
    );
    const facts: Array<[string, string | null]> = [
      [p.locationLabel, d?.location ?? null],
      [p.periodLabel, d?.period ?? null],
      [p.typeLabel, d?.type ?? null],
      [p.communityLabel, d?.community ?? null],
    ];
    const shownFacts = facts.filter(([, value]) => value);
    return (
      <section className="mx-auto max-w-4xl px-4 py-12">
        <div className="flex flex-wrap gap-1">
          {place.category ? (
            <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
              {place.category}
            </span>
          ) : null}
          {d?.type ? (
            <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
              {d.type}
            </span>
          ) : null}
          {place.provinceName ? (
            <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
              {place.provinceName}
            </span>
          ) : null}
          {d?.minutes ? (
            <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
              {d.minutes} {p.minutesLabel}
            </span>
          ) : null}
          {d?.hasFilm ? (
            <span className="inline-block rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-semibold text-forest-900">
              {p.filmBadge}
            </span>
          ) : null}
          {place.has360 ? (
            <span className="inline-block rounded-full bg-forest-900 px-2 py-0.5 text-[10px] font-bold text-cream-50">
              {p.sphereBadge}
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 text-3xl font-semibold text-forest-900">
          {place.name}
        </h1>
        {place.cover ? (
          // Ảnh bìa dạng hero: phủ gradient nhẹ để giữ tiêu đề phụ đọc rõ.
          <div className="relative mt-6 overflow-hidden rounded-3xl border border-sage-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/media/${place.cover.path}`}
              alt={place.cover.altKey ?? place.name}
              loading="lazy"
              className="h-56 w-full object-cover sm:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-900/70 via-transparent to-transparent" />
            {place.cover.credit ? (
              <p className="absolute right-3 bottom-2 rounded-full bg-forest-900/60 px-2 py-0.5 text-[9px] text-cream-50">
                {place.cover.credit}
                {place.cover.license ? ` · ${place.cover.license}` : ""}
              </p>
            ) : null}
          </div>
        ) : null}
        {place.cover?.source && /^https?:\/\//i.test(place.cover.source) ? (
          <p className="mt-2 text-xs text-stone-500">
            <a href={place.cover.source} target="_blank" rel="noopener noreferrer" className="underline">
              {locale === "vi" ? "Nguồn ảnh" : "Image source"}
            </a>
            {place.cover.license === "CC BY-SA 4.0" || place.cover.license === "CC BY 4.0" ? (
              <>
                {" · "}
                <a href={place.cover.license === "CC BY 4.0" ? "https://creativecommons.org/licenses/by/4.0/" : "https://creativecommons.org/licenses/by-sa/4.0/"} target="_blank" rel="noopener noreferrer" className="underline">
                  {place.cover.license}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
        {d?.summary ? (
          <p className="mt-4 text-sm leading-6 text-stone-600 sm:text-base">
            {d.summary}
          </p>
        ) : null}
        {d?.info ? (
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-stone-600">
            {d.info}
          </p>
        ) : null}
        {shownFacts.length > 0 ? (
          <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shownFacts.map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-sage-200 bg-sage-50 px-4 py-3"
              >
                <dt className="text-[10px] font-bold tracking-[0.18em] text-forest-700 uppercase">
                  {label}
                </dt>
                <dd className="mt-1 text-sm text-stone-700">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {d && d.keywords.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-bold tracking-[0.18em] text-stone-400 uppercase">
              {p.keywordsLabel}
            </span>
            {d.keywords.map((k) => (
              <span
                key={k}
                className="rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500"
              >
                {k}
              </span>
            ))}
          </div>
        ) : null}
        {place.lat !== null && place.lng !== null ? (
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-forest-900">
              {p.mapTitle}
            </h2>
            <div className="mt-3 overflow-hidden rounded-2xl">
              <PlaceMap
                places={[
                  {
                    slug: place.slug,
                    name: place.name,
                    lat: place.lat,
                    lng: place.lng,
                    category: place.category,
                  },
                ]}
                locale={locale}
                detailsLabel={p.back}
                focus={{ slug: place.slug, lat: place.lat, lng: place.lng }}
              />
            </div>
          </div>
        ) : null}
        {place.artifacts.length > 0 ? (
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-forest-900">
              {p.artifactsTitle}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {place.artifacts.map((a) => (
                <Link
                  key={a.slug}
                  href={`/${locale}/explore/${a.slug}`}
                  className="group overflow-hidden rounded-2xl border border-sage-200 bg-white"
                >
                  {a.coverPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/media/${a.coverPath}`}
                      alt={a.name}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-[4/3] w-full bg-gradient-to-br from-sage-100 to-forest-50" />
                  )}
                  <div className="px-3 py-2">
                    <p className="text-xs font-semibold text-forest-900 group-hover:underline">
                      {a.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-stone-500">
                      {[a.era, a.material].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
        {place.performances.length > 0 ? (
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-forest-900">
              {dict.pages.experience.performTitle}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {place.performances.map((perf) => (
                <div
                  key={perf.slug}
                  className="rounded-2xl border border-sage-200 bg-white p-4"
                >
                  <p className="text-xs font-semibold text-forest-900">
                    {perf.type ?? perf.slug}
                  </p>
                  {perf.tracks.length > 0 ? (
                    perf.tracks.map((t, i) => (
                      <div key={t.path} className={i > 0 ? "mt-2" : "mt-2"}>
                        <AudioPlayer
                          src={`/api/media/${t.path}`}
                          duration={t.duration}
                          playLabel={dict.pages.experience.playLabel}
                          pauseLabel={dict.pages.experience.pauseLabel}
                          soonLabel={dict.pages.experience.soonLabel}
                        />
                      </div>
                    ))
                  ) : (
                    <p className="mt-2 text-[10px] text-stone-400">
                      {dict.pages.experience.soonLabel}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {place.gallery.length > 0 ? (
          <div>
            <h2
              id="gallery"
              className="mt-10 text-lg font-semibold text-forest-900"
            >
              {p.galleryTitle}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {place.gallery.map((g) => (
                <div
                  key={g.path}
                  className="relative overflow-hidden rounded-xl border border-sage-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/media/${g.path}`}
                    alt={place.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {g.sphere ? (
                    <span className="absolute top-1 left-1 rounded-full bg-forest-900/80 px-2 py-0.5 text-[9px] font-bold text-cream-50">
                      {p.sphereBadge}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {d?.story ? (
          <div>
            <h2 className="mt-10 text-lg font-semibold text-forest-900">
              {p.storyTitle}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-600">
              {d.story}
            </p>
          </div>
        ) : null}
        {d && d.speak.length > 0 ? (
          <div>
            <h2 className="mt-10 text-lg font-semibold text-forest-900">
              {p.speakTitle}
            </h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-stone-600">
              {d.speak.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        ) : null}
        {d &&
        (d.grammarTitle ||
          d.grammarNote ||
          d.vgTitle ||
          d.vgNote ||
          d.writePrompt ||
          d.deepTeaser ||
          d.camp) ? (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {d.grammarTitle || d.grammarNote ? (
              <Card title={d.grammarTitle ?? ""} body={d.grammarNote ?? ""} />
            ) : null}
            {d.vgTitle || d.vgNote ? (
              <Card title={d.vgTitle ?? ""} body={d.vgNote ?? ""} />
            ) : null}
            {d.writePrompt ? (
              <Card title={p.writeTitle} body={d.writePrompt} />
            ) : null}
            {d.deepTeaser ? (
              <Card title={p.deepTitle} body={d.deepTeaser} />
            ) : null}
            {d.camp ? (
              <div className="rounded-2xl border border-sage-200 bg-cream-50 px-4 py-4">
                <h3 className="text-sm font-semibold text-forest-900">
                  {p.campTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1">
                  {d.camp.tiles ? (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
                      {p.campTiles}
                    </span>
                  ) : null}
                  {d.camp.match ? (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
                      {p.campMatch}
                    </span>
                  ) : null}
                  {d.camp.memory ? (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
                      {p.campMemory}
                    </span>
                  ) : null}
                </div>
                <Link
                  href={`/${locale}/experience`}
                  className="mt-3 inline-block text-xs text-forest-700 underline"
                >
                  {p.campCta}
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}
        {lesson ? (
          <section className="mt-10 rounded-2xl border border-sage-200 bg-white p-5 sm:p-6">
            <p className="text-[11px] font-bold tracking-[0.25em] text-forest-700 uppercase">
              {p.lessonTitle}
            </p>
            <h2 className="mt-2 text-xl font-bold text-forest-900">{lesson.name}</h2>
            <p className="mt-1 text-xs text-stone-500">
              {lesson.minutes ? `${lesson.minutes} ${dict.pages.language.minutes}` : null}
              {lesson.level ? ` · ${lesson.level}` : null}
            </p>
            {lesson.short ? (
              <p className="mt-3 text-sm leading-6 text-stone-600">{lesson.short}</p>
            ) : null}
            {lesson.vocab.length > 0 ? (
              <div className="mt-4">
                <p className="text-xs font-semibold tracking-wide text-forest-800 uppercase">
                  {p.lessonVocab}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {lesson.vocab.map((v) => (
                    <span
                      key={v.termEn}
                      className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] text-forest-800"
                    >
                      {v.termEn} — {v.termVi}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {lesson.quizzes.length > 0 ? (
              <div className="mt-4">
                <QuizBlock
                  items={lesson.quizzes}
                  locale={locale}
                  labels={{
                    check: dict.pages.language.quizCheck,
                    restart: dict.pages.language.quizRestart,
                    done: dict.pages.language.quizDone,
                    correct: dict.pages.language.quizCorrect,
                    wrong: dict.pages.language.quizWrong,
                    explain: dict.pages.language.quizExplain,
                    listening: dict.pages.language.quizListening,
                  }}
                />
              </div>
            ) : null}
            <Link
              href={`/${locale}/language/${lesson.slug}`}
              className="mt-4 inline-block rounded-full bg-forest-900 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-forest-800"
            >
              {p.lessonCta}
            </Link>
          </section>
        ) : null}
        {d && (d.credit || d.sources || d.statusNote) ? (
          <div className="mt-10 rounded-2xl border border-sage-200 bg-sage-50 px-4 py-4 text-xs text-stone-500">
            {d.credit ? (
              <p>
                <span className="font-semibold text-forest-800">
                  {p.creditLabel}: 
                </span>
                {d.credit}
              </p>
            ) : null}
            {d.sources ? (
              <p className="mt-1 whitespace-pre-line">
                <span className="font-semibold text-forest-800">
                  {p.sourcesLabel}: 
                </span>
                {d.sources}
              </p>
            ) : null}
            {d.statusNote ? (
              <p className="mt-1 italic">
                {p.statusLabel}: {d.statusNote}
              </p>
            ) : null}
          </div>
        ) : null}
        {place.lat !== null && place.lng !== null ? (
          <p className="mt-4 text-xs text-stone-400">
            {p.coordinates}: {place.lat}, {place.lng}
          </p>
        ) : null}
        {backLink}
      </section>
    );
  }

  const artifact = item.artifact;
  // Bài học tiếng Anh kèm hiện vật (slug quy ước: hienvat-<slug>), nếu có.
  const lesson = await getPublishedLesson(
    locale,
    `hienvat-${artifact.slug}`,
  );
  const lp = dict.pages.language;
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-wrap gap-1">
        {artifact.ethnicGroupName ? (
          <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
            {artifact.ethnicGroupName}
          </span>
        ) : null}
        {artifact.era ? (
          <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
            {p.era}: {artifact.era}
          </span>
        ) : null}
        {artifact.material ? (
          <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
            {p.material}: {artifact.material}
          </span>
        ) : null}
      </div>
      <h1 className="mt-3 text-3xl font-semibold text-forest-900">
        {artifact.name}
      </h1>
      {artifact.description ? (
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-stone-600">
          {artifact.description}
        </p>
      ) : null}
      {artifact.placeSlug ? (
        <p className="mt-4 text-xs">
          <span className="text-stone-400">{p.relatedPlace}: </span>
          <Link
            href={`/${locale}/explore/${artifact.placeSlug}`}
            className="text-forest-700 underline"
          >
            {artifact.placeName ?? artifact.placeSlug}
          </Link>
        </p>
      ) : null}

      {artifact.gallery.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold text-forest-900">
            {p.galleryTitle}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {artifact.gallery.map((g, i) => (
              <figure key={g.path + i}>
                <img
                  src={`/api/media/${g.path}`}
                  alt={locale === "vi" ? (g.captionVi ?? artifact.name) : (g.captionEn ?? artifact.name)}
                  loading="lazy"
                  className="h-32 w-full rounded-xl object-cover"
                />
                <figcaption className="mt-1 text-[10px] leading-4 text-stone-500">
                  {locale === "vi" ? g.captionVi : g.captionEn}
                  {g.credit ? (
                    <span className="block text-stone-400">
                      {g.credit}
                      {g.license ? ` · ${g.license}` : ""}
                    </span>
                  ) : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {lesson ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold text-forest-900">
            {p.lessonTitle}
          </h2>
          <p className="text-xs text-stone-500">{p.lessonIntro}</p>
          {lesson.vocab.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl border border-forest-900/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-forest-50 text-xs uppercase tracking-wide text-forest-800">
                  <tr>
                    <th className="px-4 py-2">Word</th>
                    <th className="px-4 py-2">
                      {locale === "vi" ? "Nghĩa" : "Meaning"}
                    </th>
                    <th className="px-4 py-2">
                      {locale === "vi" ? "Ví dụ" : "Example"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {lesson.vocab.map((v) => (
                    <tr key={v.termEn}>
                      <td className="px-4 py-2 font-semibold text-forest-900">
                        {v.termEn}
                      </td>
                      <td className="px-4 py-2">
                        {locale === "vi" ? (v.termVi ?? v.defEn) : (v.defEn ?? v.termVi)}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {locale === "vi" ? (v.exampleVi ?? v.example) : (v.example ?? v.exampleVi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {lesson.quizzes.length > 0 ? (
            <QuizBlock
              items={lesson.quizzes}
              locale={locale}
              labels={{
                check: lp.quizCheck,
                restart: lp.quizRestart,
                done: lp.quizDone,
                correct: lp.quizCorrect,
                wrong: lp.quizWrong,
                explain: lp.quizExplain,
                listening: lp.quizListening,
              }}
            />
          ) : null}
          <Link
            href={`/${locale}/language/${lesson.slug}`}
            className="inline-block rounded-full bg-forest-900 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-forest-800"
          >
            {p.lessonCta}
          </Link>
        </section>
      ) : null}

      {backLink}
    </section>
  );
}