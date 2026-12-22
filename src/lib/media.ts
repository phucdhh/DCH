import { randomUUID } from "crypto";
import path from "path";
import fs from "fs/promises";
import sharp from "sharp";

// Pipeline media: ảnh tải lên lưu vào MEDIA_DIR
// (dev: ./media, prod: /var/dch/media qua biến môi trường của systemd),
// tự tạo nhiều kích thước WebP + một bản AVIF; Media.path trỏ tới bản "orig".

export const MEDIA_DIR =
  process.env.MEDIA_DIR || path.join(process.cwd(), "media");

const MAX_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const SIZE_VARIANTS = [
  { suffix: "orig", width: 2000, format: "webp", quality: 82 },
  { suffix: "1600", width: 1600, format: "webp", quality: 78 },
  { suffix: "800", width: 800, format: "webp", quality: 78 },
  { suffix: "400", width: 400, format: "webp", quality: 75 },
  { suffix: "800", width: 800, format: "avif", quality: 50 },
] as const;

export class MediaError extends Error {
  code: "type" | "size";

  constructor(code: "type" | "size") {
    super(code);
    this.code = code;
  }
}

export type ProcessedUpload = {
  // Đường dẫn tương đối trong MEDIA_DIR, vd: 2026/12/<uuid>-orig.webp
  path: string;
  width: number;
  height: number;
  bytes: number;
};

function variantName(id: string, suffix: string, format: string): string {
  return `${id}-${suffix}.${format}`;
}

export async function processUpload(file: File): Promise<ProcessedUpload> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new MediaError("type");
  }
  const input = Buffer.from(await file.arrayBuffer());
  if (input.length === 0 || input.length > MAX_BYTES) {
    throw new MediaError("size");
  }

  const id = randomUUID();
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(MEDIA_DIR, folder);
  await fs.mkdir(dir, { recursive: true });

  let primary: ProcessedUpload | null = null;
  for (const variant of SIZE_VARIANTS) {
    const pipeline = sharp(input)
      .rotate()
      .resize({ width: variant.width, withoutEnlargement: true });
    const encoded =
      variant.format === "avif"
        ? await pipeline
            .avif({ quality: variant.quality })
            .toBuffer({ resolveWithObject: true })
        : await pipeline
            .webp({ quality: variant.quality })
            .toBuffer({ resolveWithObject: true });
    await fs.writeFile(
      path.join(dir, variantName(id, variant.suffix, variant.format)),
      encoded.data,
    );
    if (variant.suffix === "orig") {
      primary = {
        path: `${folder}/${variantName(id, variant.suffix, variant.format)}`,
        width: encoded.info.width,
        height: encoded.info.height,
        bytes: encoded.data.length,
      };
    }
  }
  if (!primary) {
    // Không xảy ra vì SIZE_VARIANTS luôn có biến thể "orig".
    throw new MediaError("type");
  }
  return primary;
}

// Chống path traversal: chỉ cho phục vụ file nằm trong MEDIA_DIR.
export function mediaAbsPath(relativePath: string): string | null {
  const root = path.resolve(MEDIA_DIR);
  const abs = path.resolve(root, relativePath);
  if (abs !== root && !abs.startsWith(root + path.sep)) return null;
  return abs;
}

// Xoá toàn bộ biến thể cùng ảnh (orig/1600/800/400 + avif) theo đường dẫn
// bản "orig" đã lưu trong Media.path.
export async function deleteMediaFiles(primaryPath: string): Promise<void> {
  const dir = path.dirname(primaryPath);
  const base = path.basename(primaryPath, path.extname(primaryPath));
  const id = base.replace(/-orig$/, "");
  for (const variant of SIZE_VARIANTS) {
    const abs = mediaAbsPath(
      path.join(dir, variantName(id, variant.suffix, variant.format)),
    );
    if (!abs) continue;
    await fs.rm(abs, { force: true });
  }
}