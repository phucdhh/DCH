"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type LessonGridItem = {
  slug: string;
  name: string;
  minutes: number | null;
  level: string | null;
  coverPath: string | null;
  vocabCount: number;
  kind: string | null;
};

type Labels = {
  search: string;
  allLevels: string;
  words: string;
  minutes: string;
  readMore: string;
  empty: string;
  kindPlace: string;
  kindArtifact: string;
};

// Lưới bài học có bộ lọc phía client: tìm theo tên + lọc theo trình độ.
export default function LessonGrid({
  lessons,
  locale,
  labels,
}: {
  lessons: LessonGridItem[];
  locale: string;
  labels: Labels;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");

  const levels = useMemo(() => {
    const set = new Set<string>();
    for (const l of lessons) if (l.level) set.add(l.level);
    return Array.from(set).sort();
  }, [lessons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons.filter((l) => {
      if (level !== "all" && l.level !== level) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) || l.slug.toLowerCase().includes(q)
      );
    });
  }, [lessons, query, level]);

  if (lessons.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-forest-900/20 bg-white px-6 py-10 text-center text-sm text-stone-600">
        {labels.empty}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.search}
          className="w-full rounded-full border border-sage-200 bg-white px-4 py-2 text-sm text-stone-700 outline-none focus:border-forest-600 sm:w-64"
        />
        <button
          type="button"
          onClick={() => setLevel("all")}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            level === "all"
              ? "bg-forest-800 text-cream-50"
              : "border border-sage-200 text-stone-600 hover:bg-sage-50"
          }`}
        >
          {labels.allLevels}
        </button>
        {levels.map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevel(lv)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              level === lv
                ? "bg-forest-800 text-cream-50"
                : "border border-sage-200 text-stone-600 hover:bg-sage-50"
            }`}
          >
            {lv}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-forest-900/20 bg-white px-6 py-10 text-center text-sm text-stone-600">
          {labels.empty}
        </p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((l) => (
            <Link
              key={l.slug}
              href={`/${locale}/language/${l.slug}`}
              className="group overflow-hidden rounded-2xl border border-forest-900/10 bg-white shadow-sm transition hover:shadow-md"
            >
              {l.coverPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${l.coverPath}`}
                  alt={l.name}
                  loading="lazy"
                  className="h-40 w-full object-cover"
                />
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-forest-800 via-forest-700 to-sage-600">
                  <span className="px-6 text-center text-lg font-bold text-cream-50/90">
                    {l.name}
                  </span>
                </div>
              )}
              <div className="space-y-2 p-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {l.level ? (
                    <span className="rounded-full bg-forest-800 px-2 py-0.5 text-[10px] font-bold text-cream-50">
                      {l.level}
                    </span>
                  ) : null}
                  {l.kind === "place" ? (
                    <span className="rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
                      {labels.kindPlace}
                    </span>
                  ) : l.kind === "artifact" ? (
                    <span className="rounded-full border border-sage-200 px-2 py-0.5 text-[10px] text-stone-500">
                      {labels.kindArtifact}
                    </span>
                  ) : null}
                </div>
                <h2 className="text-base font-bold text-forest-900 group-hover:underline">
                  {l.name}
                </h2>
                <p className="text-xs text-stone-500">
                  {l.minutes ? `${l.minutes} ${labels.minutes}` : ""}
                  {l.vocabCount > 0
                    ? ` · ${l.vocabCount} ${labels.words}`
                    : ""}
                </p>
                <span className="inline-block text-sm font-semibold text-forest-800 group-hover:underline">
                  {labels.readMore} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
