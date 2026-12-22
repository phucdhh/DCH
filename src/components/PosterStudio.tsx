"use client";

import { useEffect, useRef, useState } from "react";

export type PosterTheme = {
  slug: string;
  name: string;
  coverPath: string | null;
};

export type PosterLabels = {
  hint: string;
  themeLabel: string;
  paletteLabel: string;
  paletteForest: string;
  paletteTextile: string;
  paletteDawn: string;
  sloganLabel: string;
  messageLabel: string;
  authorLabel: string;
  downloadLabel: string;
  shareLabel: string;
  shareSoon: string;
  previewCaption: string;
};

type PaletteKey = "forest" | "textile" | "dawn";

const PALETTES: Record<
  PaletteKey,
  { bg: string; ink: string; sub: string; accent: string; dot: string }
> = {
  forest: {
    bg: "#16351f",
    ink: "#f4efe3",
    sub: "rgba(244,239,227,0.82)",
    accent: "#d9b45a",
    dot: "#2e6b46",
  },
  textile: {
    bg: "#6e1a1a",
    ink: "#f6e7c9",
    sub: "rgba(246,231,201,0.85)",
    accent: "#e4b64c",
    dot: "#b3541e",
  },
  dawn: {
    bg: "#23262e",
    ink: "#f2ede4",
    sub: "rgba(242,237,228,0.8)",
    accent: "#c98d4b",
    dot: "#5a6273",
  },
};

const W = 1080;
const H = 1350;

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Xưởng sáng tạo văn hóa: trình thiết kế poster canvas.
// Vẽ poster 1080×1350 trên <canvas>, xuất PNG tại máy người dùng.
export default function PosterStudio({
  themes,
  labels,
}: {
  themes: PosterTheme[];
  labels: PosterLabels;
}) {
  const [themeSlug, setThemeSlug] = useState(themes[0]?.slug ?? "");
  const [palette, setPalette] = useState<PaletteKey>("forest");
  const [slogan, setSlogan] = useState("KEEP THE HERITAGE ALIVE");
  const [message, setMessage] = useState(
    "Discover the resonant gongs, matrilineal longhouses, and living stories of Vietnam's Central Highlands.",
  );
  const [author, setAuthor] = useState("");
  const [imgTick, setImgTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Nạp ảnh bìa của chủ đề đang chọn (cùng nguồn → canvas không bị tainted).
  useEffect(() => {
    const theme = themes.find((t) => t.slug === themeSlug);
    if (!theme?.coverPath) {
      imgRef.current = null;
      setImgTick((n) => n + 1);
      return;
    }
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgTick((n) => n + 1);
    };
    img.onerror = () => {
      imgRef.current = null;
      setImgTick((n) => n + 1);
    };
    img.src = `/api/media/${theme.coverPath}`;
  }, [themeSlug, themes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pal = PALETTES[palette];

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Ảnh bìa phủ phần trên, mờ dần xuống nền
    const img = imgRef.current;
    if (img) {
      const targetH = 780;
      const scale = Math.max(W / img.width, targetH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (W - dw) / 2, (targetH - dh) / 2, dw, dh);
      const fade = ctx.createLinearGradient(0, 380, 0, 860);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, pal.bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 380, W, 480);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 860, W, H - 860);
    }

    // Khung viền vàng mảnh
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    const maybeSpacing = (value: string) => {
      // SAFETY: ctx.letterSpacing is a Chromium-only canvas extension absent from
      // the TS DOM lib; the feature check above guarantees the property exists
      // before assignment, so the cast only silences the missing type.
      const c = ctx as unknown as { letterSpacing?: string };
      if (typeof c.letterSpacing === "string") c.letterSpacing = value;
    };

    // Eyebrow
    maybeSpacing("6px");
    ctx.fillStyle = pal.accent;
    ctx.font = "600 26px system-ui, sans-serif";
    if (img) {
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 10;
    }
    ctx.fillText("DIGITAL CENTRAL HIGHLANDS · TÂY NGUYÊN SỐ", W / 2, 168);
    ctx.shadowBlur = 0;
    maybeSpacing("0px");

    // Tiêu đề (serif đậm, xuống dòng)
    ctx.fillStyle = pal.ink;
    ctx.font = "700 78px Georgia, 'Times New Roman', serif";
    const titleLines = wrapText(ctx, slogan.trim() || "—", 880);
    const titleStart = img ? 900 : 560;
    titleLines.forEach((line, i) => {
      ctx.fillText(line, W / 2, titleStart + i * 96);
    });

    // Thông điệp
    ctx.font = "30px system-ui, sans-serif";
    ctx.fillStyle = pal.sub;
    const msgLines = wrapText(ctx, message.trim() || "—", 840);
    const msgStart = titleStart + titleLines.length * 96 + 40;
    msgLines.forEach((line, i) => {
      ctx.fillText(line, W / 2, msgStart + i * 46);
    });

    // Chân poster: tác giả + nhãn dự án
    maybeSpacing("3px");
    ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillStyle = pal.accent;
    ctx.textAlign = "left";
    ctx.fillText(`BY ${(author.trim() || "—").toUpperCase()}`, 96, H - 108);
    ctx.textAlign = "right";
    ctx.fillText("TÂY NGUYÊN SỐ · 2026", W - 96, H - 108);
    maybeSpacing("0px");
  }, [palette, slogan, message, author, imgTick]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `poster-${themeSlug || "dch"}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  const paletteOptions: { key: PaletteKey; label: string }[] = [
    { key: "forest", label: labels.paletteForest },
    { key: "textile", label: labels.paletteTextile },
    { key: "dawn", label: labels.paletteDawn },
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[380px_1fr]">
      <form
        className="flex flex-col gap-5 self-start rounded-2xl border border-sage-200 bg-white p-6 shadow-sm"
        onSubmit={(e) => e.preventDefault()}
      >
        <p className="text-xs leading-relaxed text-stone-600">{labels.hint}</p>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
          {labels.themeLabel}
          <select
            value={themeSlug}
            onChange={(e) => setThemeSlug(e.target.value)}
            className="rounded-lg border border-sage-200 bg-white px-3 py-2 text-sm font-normal text-stone-800"
          >
            {themes.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-forest-900">{labels.paletteLabel}</span>
          <div className="flex flex-wrap gap-2">
            {paletteOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPalette(opt.key)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  palette === opt.key
                    ? "border-forest-800 bg-forest-800 text-cream-50"
                    : "border-sage-200 bg-white text-stone-700"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: PALETTES[opt.key].dot }}
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
          {labels.sloganLabel}
          <input
            value={slogan}
            onChange={(e) => setSlogan(e.target.value)}
            maxLength={80}
            className="rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
          {labels.messageLabel}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={220}
            className="resize-none rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-forest-900">
          {labels.authorLabel}
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={40}
            className="rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal text-stone-800"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={download}
            className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-900"
          >
            {labels.downloadLabel}
          </button>
          <button
            type="button"
            disabled
            title={labels.shareSoon}
            className="cursor-not-allowed rounded-full border border-sage-200 px-4 py-2 text-sm font-semibold text-stone-400"
          >
            {labels.shareLabel}
          </button>
        </div>
      </form>

      <div className="flex flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full max-w-[560px] rounded-xl shadow-lg"
        />
        <p className="text-xs text-stone-500">{labels.previewCaption}</p>
      </div>
    </div>
  );
}