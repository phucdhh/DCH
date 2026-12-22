"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type CommunityFormLabels = {
  formTitle: string;
  kindLabel: string;
  kindStory: string;
  kindPoster: string;
  kindLesson: string;
  authorLabel: string;
  titleLabel: string;
  bodyLabel: string;
  submitLabel: string;
  okLabel: string;
  errLabel: string;
};

// Form đăng bài cộng đồng MVP (không đăng nhập): gọi POST /api/community rồi
// router.refresh() để feed server-side hiển thị bài mới.
export default function CommunityForm({ labels }: { labels: CommunityFormLabels }) {
  const router = useRouter();
  const [kind, setKind] = useState("story");
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "ok" | "err">("idle");

  async function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "busy") return;
    setStatus("busy");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: author, kind, title, body }),
      });
      if (!res.ok) {
        setStatus("err");
        return;
      }
      setStatus("ok");
      setAuthor("");
      setTitle("");
      setBody("");
      router.refresh();
    } catch {
      setStatus("err");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-2xl border border-sage-200 bg-white p-6 shadow-sm"
    >
      <h3 className="text-base font-bold text-forest-900">{labels.formTitle}</h3>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
        {labels.kindLabel}
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="rounded-lg border border-sage-200 bg-white px-3 py-2 text-sm font-normal text-stone-800"
        >
          <option value="story">{labels.kindStory}</option>
          <option value="poster">{labels.kindPoster}</option>
          <option value="lesson">{labels.kindLesson}</option>
        </select>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
        {labels.authorLabel}
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={40}
          required
          className="rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
        {labels.titleLabel}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          className="rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
        {labels.bodyLabel}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          maxLength={2000}
          required
          className="resize-none rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === "busy"}
          className="rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-900 disabled:opacity-50"
        >
          {labels.submitLabel}
        </button>
        {status === "ok" ? (
          <p className="text-sm font-medium text-forest-800">{labels.okLabel}</p>
        ) : null}
        {status === "err" ? (
          <p className="text-sm font-medium text-red-700">{labels.errLabel}</p>
        ) : null}
      </div>
    </form>
  );
}