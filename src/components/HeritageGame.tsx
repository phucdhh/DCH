"use client";

import { useEffect, useState } from "react";
import type { LessonQuizItem } from "@/lib/lessons";

export type GameLabels = {
  title: string;
  desc: string;
  qOf: string;
  next: string;
  restart: string;
  score: string;
  best: string;
  correct: string;
  wrong: string;
  explain: string;
  done: string;
  playAgain: string;
  noQuestions: string;
};

const BEST_KEY = "***";

function optionText(q: LessonQuizItem, key: string, locale: "vi" | "en"): string {
  if (locale === "en" && q.optsEn && q.optsEn[key]) return q.optsEn[key];
  return q.opts[key] ?? key;
}
function questionText(q: LessonQuizItem, locale: "vi" | "en"): string {
  return locale === "en" && q.qEn ? q.qEn : q.q;
}
function explainText(q: LessonQuizItem, locale: "vi" | "en"): string | null {
  return locale === "en" && q.explainEn ? q.explainEn : q.explain;
}

// Trò chơi di sản: trắc nghiệm từng câu, chấm ngay,
// chuỗi đúng liên tiếp và kỷ lục lưu localStorage — không cần backend.
export default function HeritageGame({
  items,
  locale,
  labels,
}: {
  items: LessonQuizItem[];
  locale: "vi" | "en";
  labels: GameLabels;
}) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [done, setDone] = useState(false);

  // Kỷ lục chỉ đọc sau mount để tránh lệch hydration SSR.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BEST_KEY);
      if (raw) setBest(Number(raw) || 0);
    } catch {
      // localStorage bị chặn (private mode) — bỏ qua kỷ lục.
    }
  }, []);

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-sage-200 bg-white p-6 text-sm text-stone-600">
        {labels.noQuestions}
      </p>
    );
  }

  const q = items[Math.min(idx, items.length - 1)];
  const progress = done ? 100 : Math.round((idx / items.length) * 100);

  function choose(key: string) {
    if (picked !== null || done) return;
    setPicked(key);
    const isCorrect = q.correct != null && key === q.correct;
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  }

  function next() {
    if (idx + 1 >= items.length) {
      setDone(true);
      setScore((s) => {
        const finalScore = s;
        setBest((prevBest) => {
          if (finalScore > prevBest) {
            try {
              window.localStorage.setItem(BEST_KEY, String(finalScore));
            } catch {
              // bỏ qua khi localStorage bị chặn
            }
            return finalScore;
          }
          return prevBest;
        });
        return finalScore;
      });
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
  }

  function restart() {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setDone(false);
  }

  return (
    <div className="rounded-2xl border border-sage-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-forest-900">{labels.title}</h3>
        <div className="flex gap-2 text-xs font-semibold">
          <span className="rounded-full bg-cream-100 px-3 py-1 text-stone-700">
            {labels.score}: {score}
          </span>
          <span className="rounded-full bg-sage-100 px-3 py-1 text-forest-800">
            {labels.best}: {best}
          </span>
        </div>
      </div>
      <p className="mt-1 text-xs text-stone-600">{labels.desc}</p>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-forest-700 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {done ? (
        <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
          <p className="text-3xl font-bold text-forest-900">
            {score}/{items.length}
          </p>
          <p className="text-sm text-stone-600">{labels.done}</p>
          <button
            type="button"
            onClick={restart}
            className="rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-900"
          >
            {labels.playAgain}
          </button>
        </div>
      ) : (
        <div className="mt-5">
          <p className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">
            {labels.qOf.replace("{i}", String(idx + 1)).replace("{n}", String(items.length))}
            {streak >= 2 ? ` · 🔥 ${streak}` : ""}
          </p>
          <p className="mt-2 text-sm font-semibold text-forest-900">
            {questionText(q, locale)}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {Object.entries(q.opts).map(([key]) => {
              const revealed = picked !== null;
              const isRight = revealed && q.correct === key;
              const isWrongPick = revealed && picked === key && q.correct !== key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={revealed}
                  onClick={() => choose(key)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    isRight
                      ? "border-forest-700 bg-forest-50 text-forest-900"
                      : isWrongPick
                        ? "border-red-400 bg-red-50 text-red-800"
                        : revealed
                          ? "border-stone-200 bg-stone-50 text-stone-400"
                          : "border-stone-200 bg-stone-50 text-stone-700 hover:border-forest-700/40"
                  } ${revealed ? "cursor-default" : ""}`}
                >
                  {key.toUpperCase()}. {optionText(q, key, locale)}
                </button>
              );
            })}
          </div>
          {picked !== null ? (
            <>
              <p
                className={`mt-3 text-sm font-medium ${
                  picked === q.correct ? "text-forest-800" : "text-red-700"
                }`}
              >
                {picked === q.correct ? `✓ ${labels.correct}` : `✗ ${labels.wrong}`}
              </p>
              {explainText(q, locale) ? (
                <p className="mt-2 rounded-xl bg-cream-50 px-3 py-2 text-xs leading-relaxed text-stone-600">
                  <span className="font-semibold">{labels.explain}:</span>{" "}
                  {explainText(q, locale)}
                </p>
              ) : null}
              <button
                type="button"
                onClick={next}
                className="mt-4 rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-900"
              >
                {labels.next} →
              </button>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}