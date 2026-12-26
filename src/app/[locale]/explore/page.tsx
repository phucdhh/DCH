import Link from "next/link";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import {
  listPublishedCategories,
  listPublishedPlaces,
} from "@/lib/places";
import { listPublishedArtifacts } from "@/lib/artifacts";
import { listHeritageModels } from "@/lib/heritage-models";
import HeritageMapPicker from "@/components/HeritageMapPicker";

const gradients = [
  "from-forest-700 to-forest-900",
  "from-sage-200 to-sage-50",
  "from-gold-300 to-taynguyen-600",
];
const icons = ["🎶", "", "🧵"];

export default async function ExplorePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  const [{ locale }, { cat }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.explore;
  const showingModels = cat === p.modelCategory;
  const [places, categories, artifacts, models] = await Promise.all([
    showingModels ? Promise.resolve([]) : listPublishedPlaces(locale, cat ?? undefined),
    listPublishedCategories(),
    listPublishedArtifacts(locale),
    showingModels ? listHeritageModels(locale) : Promise.resolve([]),
  ]);
  const pickerPlaces = places.map((pl) => ({
    slug: pl.slug,
    name: pl.name,
    category: pl.category,
    lat: pl.lat,
    lng: pl.lng,
    has360: pl.has360,
  }));

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${locale}/explore`}
            className={
              cat
                ? "rounded-full border border-sage-200 bg-white px-3 py-1.5 text-xs text-stone-600"
                : "rounded-full bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white"
            }
          >
            {p.filters[0]}
          </Link>
          {[...categories, ...(categories.includes(p.modelCategory) ? [] : [p.modelCategory])].map(
            (c) => (
              <Link
                key={c}
                href={`/${locale}/explore?cat=${encodeURIComponent(c)}`}
                className={
                  cat === c
                    ? "rounded-full bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white"
                    : "rounded-full border border-sage-200 bg-white px-3 py-1.5 text-xs text-stone-600"
                }
              >
                {c}
              </Link>
            ),
          )}
        </div>
        {!showingModels && pickerPlaces.length > 0 ? (
          <div className="mt-6">
            <h2 className="mb-3 text-lg font-semibold text-forest-900">
              {p.mapTitle}
            </h2>
            <HeritageMapPicker
              places={pickerPlaces}
              locale={locale}
              labels={{
                listTitle: p.mapListTitle,
                search: p.mapSearch,
                noResults: p.mapNoResults,
                noCoords: p.mapNoCoords,
                note360: p.map360Note,
                view360: p.map360Link,
                detailsLabel: dict.common.details,
              }}
            />
          </div>
        ) : null}
        {showingModels ? (
          models.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-sage-200 bg-white px-4 py-6 text-sm text-stone-500">
              {p.modelsEmpty}
            </p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {models.map((model, i) => (
                <Link
                  key={model.slug}
                  href={`/${locale}/experience#model-${model.slug}`}
                  className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {model.thumbnail ? (
                    <img src={model.thumbnail} alt="" className="h-36 w-full bg-sage-50 object-contain" loading="lazy" />
                  ) : (
                    <div
                      aria-hidden
                      className={`flex h-36 items-center justify-center bg-gradient-to-br text-4xl ${gradients[i % gradients.length]}`}
                    >
                      🗿
                    </div>
                  )}
                  <div className="p-4">
                    <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
                      {p.modelCategory}
                    </span>
                    <h2 className="mt-2 font-semibold text-forest-900">{model.name}</h2>
                    <p className="mt-2 text-sm text-stone-600">{model.description}</p>
                    <span className="mt-3 inline-block rounded-full border border-sage-200 px-3 py-1.5 text-xs text-stone-500">
                      {p.modelExperienceLink}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : places.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-sage-200 bg-white px-4 py-6 text-sm text-stone-500">
            {p.empty}
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place, i) => (
              <Link
                key={place.slug}
                href={`/${locale}/explore/${place.slug}`}
                className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {place.coverPath ? (
                  <img
                    src={`/api/media/${place.coverPath}`}
                    alt=""
                    className="h-36 w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    aria-hidden
                    className={`flex h-36 items-center justify-center bg-gradient-to-br text-4xl ${gradients[i % gradients.length]}`}
                  >
                    {icons[i % icons.length]}
                  </div>
                )}
                <div className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {place.category ? (
                      <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
                        {place.category}
                      </span>
                    ) : null}
                    {place.provinceName ? (
                      <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
                        {place.provinceName}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-2 font-semibold text-forest-900">
                    {place.name}
                  </h2>
                  <span className="mt-3 inline-block rounded-full border border-sage-200 px-3 py-1.5 text-xs text-stone-500">
                    {dict.common.details}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!showingModels ? (
          <>
            <h2 className="mt-12 text-lg font-semibold text-forest-900">
              {p.artifactsTitle}
            </h2>
            {artifacts.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-sage-200 bg-white px-4 py-6 text-sm text-stone-500">
                {p.artifactsEmpty}
              </p>
            ) : (
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {artifacts.map((artifact, i) => (
                  <Link
                    key={artifact.slug}
                    href={`/${locale}/explore/${artifact.slug}`}
                    className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    {artifact.coverPath ? (
                      <img
                        src={`/api/media/${artifact.coverPath}`}
                        alt=""
                        className="h-36 w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        aria-hidden
                        className={`flex h-36 items-center justify-center bg-gradient-to-br text-4xl ${gradients[(i + 1) % gradients.length]}`}
                      >
                        {icons[(i + 1) % icons.length]}
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {artifact.ethnicGroupName ? (
                          <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
                            {artifact.ethnicGroupName}
                          </span>
                        ) : null}
                        {artifact.era ? (
                          <span className="inline-block rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
                            {artifact.era}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2 font-semibold text-forest-900">
                        {artifact.name}
                      </h3>
                      <span className="mt-3 inline-block rounded-full border border-sage-200 px-3 py-1.5 text-xs text-stone-500">
                        {dict.common.details}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        ) : null}
      </section>
    </>
  );
}