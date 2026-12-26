import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import HeritageMapPicker from "@/components/HeritageMapPicker";
import AudioPlayer from "@/components/AudioPlayer";
import HeritageGame from "@/components/HeritageGame";
import ModelViewer from "@/components/ModelViewer";
import HeritageModelViewer from "@/components/HeritageModelViewer";
import { listPublishedPlaces } from "@/lib/places";
import { listInstruments, listPerformances } from "@/lib/music";
import { listGameQuestions } from "@/lib/lessons";
import { listHeritageModels } from "@/lib/heritage-models";

// Không gian trải nghiệm số: bản đồ di sản,
// phòng âm thanh di sản (nhạc cụ) và diễn xướng.
export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.experience;
  const [places, instruments, performances, gameQuestions, models] = await Promise.all([
    listPublishedPlaces(locale),
    listInstruments(locale),
    listPerformances(locale),
    listGameQuestions(locale, 10),
    listHeritageModels(locale),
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

      <section id="3d" className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-lg font-bold text-forest-900">{p.modelTitle}</h2>
        <p className="mt-1 max-w-3xl text-sm text-stone-600">{p.modelDesc}</p>
        {models.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((model) => (
              <article
                id={`model-${model.slug}`}
                key={model.slug}
                className="scroll-mt-24 rounded-2xl border border-sage-200 bg-white p-4 shadow-sm"
              >
                <h3 className="text-base font-bold text-forest-900">{model.name}</h3>
                <p className="mt-2 text-sm text-stone-600">{model.description}</p>
                <HeritageModelViewer
                  src={model.src}
                  alt={model.name}
                  thumbnail={model.thumbnail}
                  loadLabel={p.loadModel}
                  loadingLabel={p.loadingModel}
                  errorLabel={p.modelError}
                  retryLabel={p.retryModel}
                  closeLabel={p.closeModel}
                />
              </article>
            ))}
          </div>
        ) : null}
        <article className="mt-6 max-w-3xl rounded-2xl border border-sage-200 bg-white p-4 shadow-sm">
          <h3 className="text-base font-bold text-forest-900">{p.coffeeModelTitle}</h3>
          <p className="mt-2 text-sm text-stone-600">{p.coffeeModelDesc}</p>
          <ModelViewer
            src="/models/coffee-sack.glb"
            alt={p.coffeeModelTitle}
            loadLabel={p.loadModel}
            loadingLabel={p.loadingModel}
            errorLabel={p.modelError}
            retryLabel={p.retryModel}
          />
          <p className="mt-3 text-xs text-stone-500">
            {p.creditLabel}{" "}
            <a className="underline" href="https://3dassets.dev/assets/coffee-roastery-and-cupping-room-coffee-roastery-and-c-013240da" target="_blank" rel="noopener noreferrer">
              3DAssets.dev
            </a>{" · "}
            <a className="underline" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">
              CC0 1.0
            </a>
          </p>
        </article>
      </section>

      {pickerPlaces.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-lg font-bold text-forest-900">{p.mapTitle}</h2>
          <div className="mt-4">
            <HeritageMapPicker
              places={pickerPlaces}
              locale={locale}
              labels={{
                listTitle: dict.pages.explore.mapListTitle,
                search: dict.pages.explore.mapSearch,
                noResults: dict.pages.explore.mapNoResults,
                noCoords: dict.pages.explore.mapNoCoords,
                note360: dict.pages.explore.map360Note,
                view360: dict.pages.explore.map360Link,
                detailsLabel: dict.common.details,
              }}
            />
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-lg font-bold text-forest-900">{p.soundTitle}</h2>
        <p className="mt-1 max-w-3xl text-sm text-stone-600">{p.soundDesc}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {instruments.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm"
            >
              {item.coverPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${item.coverPath}`}
                  alt={item.name}
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />
              ) : null}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex flex-wrap gap-1.5">
                  {item.category ? (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                      {item.category}
                    </span>
                  ) : null}
                  {item.groupName ? (
                    <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      {item.groupName}
                    </span>
                  ) : null}
                </div>
                <h3 className="text-base font-bold text-forest-900">{item.name}</h3>
                {item.howToPlay ? (
                  <p className="text-xs leading-relaxed text-stone-600">{item.howToPlay}</p>
                ) : null}
                <div className="mt-auto pt-2">
                  <AudioPlayer
                    src={item.audio ? `/api/media/${item.audio.path}` : null}
                    duration={item.audio?.durationSeconds ?? null}
                    playLabel={p.playLabel}
                    pauseLabel={p.pauseLabel}
                    soonLabel={p.soonLabel}
                  />
                  {item.audio ? (
                    <p className="mt-1.5 text-[10px] text-stone-400">
                      {p.creditLabel} {item.audio.credit} · {item.audio.license}
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-lg font-bold text-forest-900">{p.performTitle}</h2>
        <p className="mt-1 max-w-3xl text-sm text-stone-600">{p.performDesc}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {performances.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm sm:flex-row"
            >
              {item.coverPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${item.coverPath}`}
                  alt={item.name}
                  className="h-40 w-full object-cover sm:h-auto sm:w-48"
                  loading="lazy"
                />
              ) : null}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex flex-wrap gap-1.5">
                  {item.type ? (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                      {item.type}
                    </span>
                  ) : null}
                  {item.groupName ? (
                    <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      {item.groupName}
                    </span>
                  ) : null}
                </div>
                <h3 className="text-base font-bold text-forest-900">{item.name}</h3>
                {item.howToPlay ? (
                  <p className="text-xs leading-relaxed text-stone-600">{item.howToPlay}</p>
                ) : null}
                <div className="mt-auto pt-2">
                  <AudioPlayer
                    src={item.audio ? `/api/media/${item.audio.path}` : null}
                    duration={item.audio?.durationSeconds ?? null}
                    playLabel={p.playLabel}
                    pauseLabel={p.pauseLabel}
                    soonLabel={p.soonLabel}
                  />
                  {item.audio ? (
                    <p className="mt-1.5 text-[10px] text-stone-400">
                      {p.creditLabel} {item.audio.credit} · {item.audio.license}
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <HeritageGame
          items={gameQuestions}
          locale={locale}
          labels={{
            title: p.gameTitle,
            desc: p.gameDesc,
            qOf: p.qOf,
            next: p.next,
            restart: p.restart,
            score: p.score,
            best: p.best,
            correct: p.correct,
            wrong: p.wrong,
            explain: p.explain,
            done: p.done,
            playAgain: p.playAgain,
            noQuestions: p.noQuestions,
          }}
        />
      </section>
    </>
  );
}