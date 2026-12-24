import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import QuizBlock from "@/components/QuizBlock";
import ListeningBlock from "@/components/ListeningBlock";
import { getPublishedLesson } from "@/lib/lessons";
import { exampleAudioPath } from "@/lib/listening-audio";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const lesson = await getPublishedLesson(locale, slug);
  if (!lesson) return {};
  return { title: `${lesson.name} · Language Hub`, description: lesson.short ?? undefined };
}

export default async function LessonDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.language;
  const lesson = await getPublishedLesson(locale, slug);
  if (!lesson) notFound();

  const text = (v: string | null) => (v ? v : null);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href={`/${locale}/language`}
        className="text-sm font-semibold text-forest-800 hover:underline"
      >
        ← {p.backList}
      </Link>

      <header className="mt-4 space-y-3">
        {lesson.cover ? (
          <img
            src={`/api/media/${lesson.cover.path}`}
            alt={lesson.name}
            className="h-64 w-full rounded-2xl object-cover"
          />
        ) : null}
        <h1 className="text-3xl font-black text-forest-900">{lesson.name}</h1>
        {text(lesson.short) ? (
          <p className="text-base leading-relaxed text-stone-600">{lesson.short}</p>
        ) : null}
        <p className="text-xs text-stone-500">
          {lesson.minutes ? `${lesson.minutes} ${p.minutes}` : ""}
          {lesson.vocab.length > 0 ? ` · ${lesson.vocab.length} ${p.words}` : ""}
        </p>
      </header>

      {text(lesson.story) ? (
        <section className="mt-8 space-y-2">
          <h2 className="text-lg font-bold text-forest-900">{p.story}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
            {lesson.story}
          </p>
        </section>
      ) : null}

      {text(lesson.info) ? (
        <section className="mt-8 space-y-2">
          <h2 className="text-lg font-bold text-forest-900">{p.info}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
            {lesson.info}
          </p>
        </section>
      ) : null}

      {lesson.grammarTitle || lesson.grammarNote ? (
        <section className="mt-8 rounded-2xl bg-forest-50 p-5">
          <h2 className="text-lg font-bold text-forest-900">{p.grammar}</h2>
          {lesson.grammarTitle ? (
            <p className="mt-1 text-sm font-semibold text-forest-800">{lesson.grammarTitle}</p>
          ) : null}
          {lesson.grammarNote ? (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
              {lesson.grammarNote}
            </p>
          ) : null}
        </section>
      ) : null}

      {lesson.speakPrompts.length > 0 ? (
        <section className="mt-8 space-y-2">
          <h2 className="text-lg font-bold text-forest-900">{p.speak}</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-stone-700">
            {lesson.speakPrompts.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {text(lesson.writePrompt) ? (
        <section className="mt-8 rounded-2xl border border-gold-500/40 bg-cream-50 p-5">
          <h2 className="text-lg font-bold text-forest-900">{p.write}</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-700">{lesson.writePrompt}</p>
        </section>
      ) : null}

      {lesson.vocab.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold text-forest-900">{p.vocabTitle}</h2>
          <div className="overflow-x-auto rounded-2xl border border-forest-900/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-forest-50 text-xs uppercase tracking-wide text-forest-800">
                <tr>
                  <th className="px-4 py-2">Word</th>
                  <th className="px-4 py-2"> /pron/</th>
                  <th className="px-4 py-2">{locale === "vi" ? "Nghĩa" : "Meaning"}</th>
                  <th className="px-4 py-2">{locale === "vi" ? "Ví dụ" : "Example"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {lesson.vocab.map((v) => (
                  <tr key={v.termEn}>
                    <td className="px-4 py-2 font-semibold text-forest-900">
                      {v.termEn}
                      {v.pos ? <span className="ml-1 text-xs font-normal text-stone-500">({v.pos})</span> : null}
                    </td>
                    <td className="px-4 py-2 text-xs text-stone-500">{v.pron}</td>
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
        </section>
      ) : null}

      {lesson.quizzes.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold text-forest-900">{p.quizTitle}</h2>
          <QuizBlock
            items={lesson.quizzes}
            locale={locale}
            labels={{
              check: p.quizCheck,
              restart: p.quizRestart,
              done: p.quizDone,
              correct: p.quizCorrect,
              wrong: p.quizWrong,
              explain: p.quizExplain,
              listening: p.quizListening,
            }}
          />
        </section>
      ) : null}

      <ListeningBlock
        items={lesson.vocab
          .flatMap((v, i) => {
            if (!v.example) return [];
            const audioPath = exampleAudioPath(lesson.slug, v.termEn, v.example);
            return [{
              id: `v${i}`,
              en: v.example,
              vi: audioPath ? null : v.exampleVi,
              audioPath,
            }];
          })}
        labels={{
          title: p.listeningTitle,
          repeat: p.listeningRepeat,
          play: p.listeningPlay,
          slow: p.listeningSlow,
          showVi: p.listeningShowVi,
          hideVi: p.listeningHideVi,
          quizTitle: p.listeningQuizTitle,
          quizHint: p.listeningQuizHint,
          correct: p.quizCorrect,
          wrong: p.quizWrong,
          unsupported: p.listeningUnsupported,
          audioError: p.listeningAudioError,
        }}
      />

      {lesson.gallery.length > 0 ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-bold text-forest-900">{p.galleryTitle}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {lesson.gallery.map((g, i) => (
              <a key={g.url + i} href={g.url} target="_blank" rel="noreferrer">
                <img
                  src={g.thumb || g.url}
                  alt={lesson.name}
                  loading="lazy"
                  className="h-32 w-full rounded-xl object-cover"
                />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="mt-10 rounded-2xl bg-stone-100 p-5 text-xs leading-relaxed text-stone-600">
        <h2 className="text-sm font-bold text-forest-900">{p.sourcesTitle}</h2>
        {lesson.credit ? <p className="mt-1">{lesson.credit}</p> : null}
        {lesson.sources ? <p className="mt-1">{lesson.sources}</p> : null}
        {lesson.sourceUrl ? (
          <p className="mt-1">
            <a
              href={lesson.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-forest-800 hover:underline"
            >
              {lesson.sourceUrl}
            </a>
          </p>
        ) : null}
      </footer>
    </article>
  );
}