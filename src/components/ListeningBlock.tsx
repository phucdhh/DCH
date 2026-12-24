"use client";

import { useEffect, useRef, useState } from "react";

export type ListeningItem = {
  id: string;
  en: string;
  vi: string | null;
  audioPath: string | null;
};

type Labels = {
  title: string;
  repeat: string;
  play: string;
  slow: string;
  showVi: string;
  hideVi: string;
  quizTitle: string;
  quizHint: string;
  correct: string;
  wrong: string;
  unsupported: string;
  audioError: string;
};

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    null
  );
}

export default function ListeningBlock({
  items,
  labels,
}: {
  items: ListeningItem[];
  labels: Labels;
}) {
  const [supported, setSupported] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showVi, setShowVi] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [audioError, setAudioError] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setSupported(false);
      return () => {
        audioRef.current?.pause();
      };
    }
    const load = () => {
      voiceRef.current = pickVoice();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
      audioRef.current?.pause();
    };
  }, []);

  const speak = (id: string, item: ListeningItem, rate: number) => {
    setAudioError(false);
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    if (item.audioPath) {
      const audio = new Audio(`/api/media/${item.audioPath}`);
      audioRef.current = audio;
      audio.playbackRate = rate;
      audio.onended = () => setPlayingId((cur) => (cur === id ? null : cur));
      audio.onerror = () => {
        if (audioRef.current !== audio) return;
        setPlayingId(null);
        setAudioError(true);
      };
      setPlayingId(id);
      void audio.play().catch(() => {
        if (audioRef.current !== audio) return;
        setPlayingId(null);
        setAudioError(true);
      });
      return;
    }

    if (!supported) return;
    const u = new SpeechSynthesisUtterance(item.en);
    u.lang = "en-US";
    u.rate = rate;
    if (voiceRef.current) u.voice = voiceRef.current;
    u.onend = () => setPlayingId((cur) => (cur === id ? null : cur));
    setPlayingId(id);
    window.speechSynthesis.speak(u);
  };

  // Options cho quiz nghe: câu đúng + 3 nhiễu lấy từ các câu khác (ổn định theo id).
  const optionsFor = (item: ListeningItem): string[] => {
    const others = items.filter((i) => i.id !== item.id).map((i) => i.en);
    const distractors = others.slice(0, 3);
    const pool = [item.en, ...distractors];
    // xáo trộn tất định theo hash id để SSR/khách hàng hiển thị giống nhau
    let h = 0;
    for (const ch of item.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = pool.length - 1; i > 0; i--) {
      h = Math.imul(h, 48271) >>> 0;
      const j = h % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  };

  if ((!supported && items.every((item) => !item.audioPath)) || items.length === 0) {
    if (items.length === 0) return null;
    return (
      <p className="mt-3 rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 text-xs text-stone-500">
        {labels.unsupported}
      </p>
    );
  }

  const quizItems = items.slice(0, 5);

  return (
    <section className="mt-8 rounded-2xl border border-sage-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-forest-900">{labels.title}</h2>
      <p className="mt-1 text-xs text-stone-500">{labels.repeat}</p>
      {audioError ? (
        <p role="alert" className="mt-2 text-xs text-red-700">{labels.audioError}</p>
      ) : null}
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-sage-100 bg-cream-50 px-3 py-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speak(item.id, item, 1)}
                disabled={!item.audioPath && !supported}
                className="rounded-full bg-forest-800 px-3 py-1 text-[11px] font-semibold text-cream-50 hover:bg-forest-700"
              >
                {playingId === item.id ? "🔊 " : "▶ "}
                {labels.play}
              </button>
              <button
                type="button"
                onClick={() => speak(`${item.id}-slow`, item, 0.6)}
                disabled={!item.audioPath && !supported}
                className="rounded-full border border-sage-200 px-3 py-1 text-[11px] text-stone-600 hover:bg-sage-50"
              >
                🐢 {labels.slow}
              </button>
              {item.vi ? (
                <button
                  type="button"
                  onClick={() =>
                    setShowVi((s) => ({ ...s, [item.id]: !s[item.id] }))
                  }
                  className="rounded-full border border-sage-200 px-3 py-1 text-[11px] text-stone-600 hover:bg-sage-50"
                >
                  {showVi[item.id] ? labels.hideVi : labels.showVi}
                </button>
              ) : null}
            </div>
            <p className="mt-2 text-sm leading-6 text-stone-700">{item.en}</p>
            {showVi[item.id] && item.vi ? (
              <p className="mt-1 text-xs text-stone-500">{item.vi}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-sm font-bold text-forest-900">
        {labels.quizTitle}
      </h3>
      <p className="mt-1 text-xs text-stone-500">{labels.quizHint}</p>
      <div className="mt-3 space-y-4">
        {quizItems.map((item) => {
          const picked = answers[item.id];
          return (
            <div
              key={item.id}
              className="rounded-xl border border-sage-100 bg-cream-50 px-3 py-3"
            >
              <button
                type="button"
                onClick={() => speak(`${item.id}-quiz`, item, 1)}
                disabled={!item.audioPath && !supported}
                className="rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold text-forest-900 hover:bg-gold-400"
              >
                🔊 {labels.play}
              </button>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {optionsFor(item).map((opt) => {
                  const isPicked = picked === opt;
                  const isCorrect = opt === item.en;
                  const state = !isPicked
                    ? ""
                    : isCorrect
                      ? "border-forest-600 bg-forest-50 text-forest-900"
                      : "border-red-300 bg-red-50 text-red-700";
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((a) => ({ ...a, [item.id]: opt }))
                      }
                      className={`rounded-lg border px-3 py-1.5 text-left text-xs ${
                        state || "border-sage-200 bg-white text-stone-700 hover:bg-sage-50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked ? (
                <p
                  className={`mt-1.5 text-[11px] font-semibold ${
                    picked === item.en ? "text-forest-700" : "text-red-600"
                  }`}
                >
                  {picked === item.en ? labels.correct : labels.wrong}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
