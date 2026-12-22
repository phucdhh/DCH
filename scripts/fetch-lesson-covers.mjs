// Tải ảnh bìa bài học từ Wikimedia Commons (manifest scripts/lesson-covers-resolved.json)
// và xử lý thành webp 1600px -> out/covers/<slug>.webp
import { mkdir, writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const resolved = JSON.parse(
  await readFile(path.join(ROOT, "scripts/lesson-covers-resolved.json"), "utf8"),
);
const srcDir = path.join(ROOT, "out/covers-src");
const outDir = path.join(ROOT, "out/covers");
await mkdir(srcDir, { recursive: true });
await mkdir(outDir, { recursive: true });

const UA = "DCH-EduProject/1.0 (student project; contact phucdhh)";

for (const [title, meta] of Object.entries(resolved)) {
  const { slug, url } = meta;
  if (!slug || !url) {
    console.log("skip", title);
    continue;
  }
  const ext = path.extname(new URL(url).pathname) || ".jpg";
  const srcPath = path.join(srcDir, slug + ext);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    console.log("FAIL", slug, res.status);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(srcPath, buf);
  const img = sharp(buf).resize({ width: 1600, withoutEnlargement: true });
  const outPath = path.join(outDir, slug + ".webp");
  const info = await img.webp({ quality: 78 }).toFile(outPath);
  console.log("ok", slug, `${info.size}B`, `${info.width}x${info.height}`);
}