"use client";

import { useState } from "react";
import type { LessonQuizItem } from "@/lib/lessons";

type Labels = {
  check: string;
  restart: string;
  done: string;
  correct: string;
  wrong: string;
  explain: string;
  listening: string;
};

// Quiz trắc nghiệm cục bộ: đáp án đúng (correct) được nhập sẵn từ tu-lieu,
// nên chấm điểm hoàn toàn phía client, không gọi API ngoài khi người dùng chơi.
export default function QuizBlock({
  items,
  locale,
  labels,
}: {
  items: LessonQuizItem[];
  locale: "vi" | "en";
  labels: Labels;
}) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [graded, setGraded] = useState(false);

  if (items.length === 0) return null;

  // correct lưu dạng chữ ("B") hoặc chỉ số ("1") → quy về key chỉ số của opts
  const correctKeyOf = (q: LessonQuizItem): string | null =>
    q.correct
      ? /^[0-9]$/.test(q.correct)
        ? q.correct
        : String(q.correct.charCodeAt(0) - 65)
      : null;

  const score = items.filter((q) => {
    const ck = correctKeyOf(q);
    return ck !== null && picked[q.id] === ck;
  }).length;
  const allAnswered = items.every((q) => picked[q.id]);

  const optionText = (q: LessonQuizItem, key: string): string => {
    if (locale === "en" && q.optsEn && q.optsEn[key]) return q.optsEn[key];
    return q.opts[key] ?? key;
  };
  const questionText = (q: LessonQuizItem): string =>
    locale === "en" && q.qEn ? q.qEn : q.q;
  const explainText = (q: LessonQuizItem): string | null =>
    locale === "en" && q.explainEn ? q.explainEn : q.explain;

  return (
    <div className="space-y-6">
      {items.map((q, index) => {
    const chosen = picked[q.id];
    const correctKey = correctKeyOf(q);
    const isCorrect = graded && correctKey !== null && chosen === correctKey;
    const isWrong =
      graded && correctKey !== null && chosen && chosen !== correctKey;
    const explain = graded ? explainText(q) : null;
    const optionClass = (key: string): string => {
      if (graded && correctKey === key) {
        return "border-forest-700 bg-forest-50 text-forest-900";
      }
      if (chosen === key) {
        if (isWrong) return "border-red-400 bg-red-50 text-red-800";
        return "border-forest-700 bg-forest-50 text-forest-900";
      }
      return "border-stone-200 bg-stone-50 text-stone-700 hover:border-forest-700/40";
    };
        return (
          <div key={q.id} className="rounded-2xl border border-forest-900/10 bg-white p-5">
            <p className="text-sm font-semibold text-forest-900">
              {index + 1}. {questionText(q)}
            </p>
            {q.track ? (
              <div className="mt-3 rounded-xl border border-forest-900/10 bg-forest-50/70 p-3">
                <p className="text-[10px] font-bold tracking-wide text-forest-700 uppercase">
                  {labels.listening}
                </p>
                <audio
                  controls
                  preload="none"
                  className="mt-2 w-full"
                  src={`/api/media/${q.track}`}
                >
                  {/* Phụ đề (transcript) sinh kèm file opus bởi gen-lesson-audio.mjs */}
                  <track
                    kind="captions"
                    srcLang="en"
                    label="Listening transcript"
                    src={`/api/media/${q.track.replace(/\.opus$/, ".vtt")}`}
                  />
                </audio>
              </div>
            ) : null}
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {Object.entries(q.opts).map(([key], oi) => (
                <button
                  key={key}
                  type="button"
                  disabled={graded}
                  onClick={() => setPicked((prev) => ({ ...prev, [q.id]: key }))}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${optionClass(key)} ${
                    graded ? "cursor-default" : ""
                  }`}
                >
                  {String.fromCharCode(65 + oi)}. {optionText(q, key)}
                </button>
              ))}
            </div>
            {graded && q.passage ? (
              <p className="mt-3 rounded-xl bg-stone-50 p-3 text-xs leading-5 whitespace-pre-line text-stone-500">
                {q.passage}
              </p>
            ) : null}
            {isCorrect ? (
              <p className="mt-3 text-sm font-medium text-forest-800">
                ✓ {labels.correct}
              </p>
            ) : null}
            {isWrong ? (
              <p className="mt-3 text-sm font-medium text-red-700">
                ✗ {labels.wrong}
              </p>
            ) : null}
            {explain ? (
              <p className="mt-2 rounded-xl bg-cream-50 px-3 py-2 text-xs leading-relaxed text-stone-600">
                <span className="font-semibold">{labels.explain}:</span> {explain}
              </p>
            ) : null}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        {graded ? (
          <>
            <span className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-cream-50">
              {labels.done} {score}/{items.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setPicked({});
                setGraded(false);
              }}
              className="rounded-full border border-forest-800/30 px-5 py-2 text-sm font-semibold text-forest-800 transition hover:bg-forest-50"
            >
              {labels.restart}
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={() => setGraded(true)}
            className="rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-cream-50 transition hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {labels.check}
          </button>
        )}
      </div>
    </div>
  );
}