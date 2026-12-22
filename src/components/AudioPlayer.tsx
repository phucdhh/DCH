"use client";

import { useEffect, useRef, useState } from "react";

// Trình phát âm mẫu tối giản cho "Phòng âm thanh di sản":
// nút play/pause + thanh tiến độ + thời lượng; không phụ thuộc thư viện ngoài.
function fmt(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function AudioPlayer({
  src,
  duration,
  playLabel,
  pauseLabel,
  soonLabel,
}: {
  src: string | null;
  duration: number | null;
  playLabel: string;
  pauseLabel: string;
  soonLabel: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // giây hiện tại

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => setProgress(el.currentTime);
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
    };
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onEnd);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("ended", onEnd);
    };
  }, [src]);

  if (!src) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-cream-50 px-3 py-1.5 text-xs font-medium text-stone-500">
        <span aria-hidden>⏳</span>
        {soonLabel}
      </span>
    );
  }

  const total = duration && duration > 0 ? duration : 0;
  const pct = total > 0 ? Math.min(100, (progress / total) * 100) : 0;

  return (
    <span className="inline-flex items-center gap-2">
      <audio ref={audioRef} src={src} preload="none" />
      <button
        type="button"
        onClick={() => {
          const el = audioRef.current;
          if (!el) return;
          if (playing) {
            el.pause();
            setPlaying(false);
          } else {
            void el.play();
            setPlaying(true);
          }
        }}
        aria-label={playing ? pauseLabel : playLabel}
        className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1.5 text-xs font-semibold text-cream-50 transition hover:bg-forest-700"
      >
        <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
        {playing ? pauseLabel : playLabel}
      </button>
      {total > 0 ? (
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-sage-200">
            <span className="block h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
          </span>
          <span className="text-[10px] tabular-nums text-stone-500">
            {fmt(progress)}/{fmt(total)}
          </span>
        </span>
      ) : null}
    </span>
  );
}