"use client";

import { useState } from "react";
import type { CommunityPostKind } from "@/lib/community";

export type CommunityFeedPost = {
  id: number;
  authorName: string;
  kind: CommunityPostKind;
  title: string | null;
  body: string;
  bodyEn: string | null;
  points: number;
  createdAt: string;
};

export type CommunityFeedLabels = {
  filterAll: string;
  kindStory: string;
  kindPoster: string;
  kindLesson: string;
  pointsSuffix: string;
  feedEmpty: string;
};

const KIND_LABELS: Record<CommunityPostKind, (l: CommunityFeedLabels) => string> = {
  story: (l) => l.kindStory,
  poster: (l) => l.kindPoster,
  lesson: (l) => l.kindLesson,
};

// Feed cộng đồng: lọc theo loại bài ngay phía client (dữ liệu đã tải sẵn).
export default function CommunityFeed({
  posts,
  locale,
  labels,
}: {
  posts: CommunityFeedPost[];
  locale: "vi" | "en";
  labels: CommunityFeedLabels;
}) {
  const [filter, setFilter] = useState<"all" | CommunityPostKind>("all");
  const shown = filter === "all" ? posts : posts.filter((p) => p.kind === filter);

  const chips: { key: "all" | CommunityPostKind; label: string }[] = [
    { key: "all", label: labels.filterAll },
    { key: "story", label: labels.kindStory },
    { key: "poster", label: labels.kindPoster },
    { key: "lesson", label: labels.kindLesson },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setFilter(chip.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${
              filter === chip.key
                ? "border-forest-800 bg-forest-800 text-cream-50"
                : "border-sage-200 bg-white text-stone-700 hover:border-forest-700/40"
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-sage-200 bg-white p-6 text-sm text-stone-600">
          {labels.feedEmpty}
        </p>
      ) : (
        shown.map((post) => {
          const date = new Date(post.createdAt).toLocaleDateString(
            locale === "vi" ? "vi-VN" : "en-GB",
            { day: "2-digit", month: "2-digit", year: "numeric" },
          );
          return (
            <article
              key={post.id}
              className="rounded-2xl border border-sage-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-cream-50">
                  {post.authorName.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-sm font-semibold text-forest-900">
                  {post.authorName}
                </span>
                <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  {post.points}
                  {labels.pointsSuffix}
                </span>
                <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                  {KIND_LABELS[post.kind](labels)}
                </span>
                <span className="ml-auto text-[11px] text-stone-500">{date}</span>
              </div>
              {post.title ? (
                <h4 className="mt-3 text-sm font-bold text-forest-900">{post.title}</h4>
              ) : null}
              <p className="mt-2 text-sm leading-relaxed text-stone-700">{post.body}</p>
              {post.bodyEn ? (
                <p className="mt-2 text-xs italic leading-relaxed text-stone-500">
                  {post.bodyEn}
                </p>
              ) : null}
            </article>
          );
        })
      )}
    </div>
  );
}