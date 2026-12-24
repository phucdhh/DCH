// Sinh audio nghe-hiểu bằng HeyTTS (Kokoro) + phụ đề VTT cho mỗi câu listening.
// Chạy từ máy dev (cần SSH tunnel tới server HeyTTS):
//   ssh -f -N -L 18787:127.0.0.1:8787 m2pro@m2pro.pedu.vn
//   HEYTTS_API_KEY=*** node scripts/gen-lesson-audio.mjs
// Đầu vào: scripts/audio-tasks.json — [{ id, slug, track, text }]
// Thêm --examples để sinh câu mẫu từ seed/tay-nguyen-lesson-enrichment.json.
// Đầu ra: out/audio/<track…>.opus + <…>.vtt  (rsync out/audio/ sang /var/dch/media/)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const TTS_URL = process.env.HEYTTS_URL ?? "http://127.0.0.1:18787/v1/tts";
const KEY = process.env.HEYTTS_API_KEY;
const OUT = join(ROOT, "..", "out", "audio");
if (!KEY) {
  console.error("Thiếu HEYTTS_API_KEY");
  process.exit(1);
}

// Giọng đọc thân thiện, luân phiên: Anh-nữ ấm, Mỹ-nữ tươi, Anh-nam trầm.
const VOICES = ["bf_emma", "af_sky", "bm_daniel"];
const SPEED = 0.95;

const { readFileSync } = await import("node:fs");
const examplesMode = process.argv.includes("--examples");
const tasks = examplesMode
  ? Object.entries(
      JSON.parse(
        readFileSync(join(ROOT, "seed/tay-nguyen-lesson-enrichment.json"), "utf8"),
      ).listeningExamples,
    ).flatMap(([slug, examples]) =>
      Object.values(examples).map((text, index) => ({
        track: `lesson-audio/examples-v1/${slug}/${index + 1}.opus`,
        text,
      })),
    )
  : JSON.parse(readFileSync(join(ROOT, "audio-tasks.json"), "utf8"));

const fmt = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = (sec % 60).toFixed(3).padStart(6, "0");
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s}`;
};

let done = 0;
for (const [i, task] of tasks.entries()) {
  const opusPath = join(OUT, task.track);
  mkdirSync(dirname(opusPath), { recursive: true });
  const voice = VOICES[i % VOICES.length];
  const res = await fetch(TTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": KEY },
    body: JSON.stringify({
      segments: [{ text: task.text, voice, speed: SPEED }],
      gap_ms: 180,
    }),
  });
  if (!res.ok) {
    console.error(`✗ ${task.track}: HTTP ${res.status} ${await res.text()}`);
    process.exitCode = 1;
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(opusPath, buf);
  if (examplesMode) {
    execFileSync("ffmpeg", [
      "-v", "error", "-y", "-i", opusPath,
      "-codec:a", "libmp3lame", "-b:a", "64k",
      opusPath.replace(/\.opus$/, ".mp3"),
    ]);
  }
  // Phụ đề một cue phủ toàn bộ thời lượng audio.
  const dur = Number(
    execFileSync("ffprobe", [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      opusPath,
    ]).toString().trim(),
  );
  writeFileSync(
    opusPath.replace(/\.opus$/, ".vtt"),
    `WEBVTT\n\n00:00:00.000 --> ${fmt(dur)}\n${task.text}\n`,
  );
  done += 1;
  console.log(`✓ ${task.track} (${voice}, ${dur.toFixed(1)}s, ${buf.length} bytes)`);
}
console.log(`Hoàn tất ${done}/${tasks.length} câu nghe.`);