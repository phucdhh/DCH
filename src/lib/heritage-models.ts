import { type Dirent } from "node:fs";
import { access, readdir } from "node:fs/promises";
import path from "node:path";
import type { Locale } from "@/i18n/config";
import { MEDIA_DIR } from "@/lib/media";

const MODEL_DIRECTORY = path.join(MEDIA_DIR, "3D_models");
const SUPPORTED_EXTENSIONS = new Set([".glb", ".gltf", ".dae", ".stl"]);

const modelNames: Record<string, { vi: string; en: string }> = {
  "chieng_go.glb": { vi: "Chiêng", en: "Gong" },
  "coffeebean.stl": { vi: "Hạt cà phê", en: "Coffee bean" },
  "drum_tay_nguyen.glb": {
    vi: "Trống Tây Nguyên",
    en: "Central Highlands drum",
  },
  "Horn_trumpet_Highlands/model.dae": {
    vi: "Kèn sừng Tây Nguyên",
    en: "Central Highlands horn trumpet",
  },
  "nha-rong/source/thatched+hut+3d+model.glb": {
    vi: "Nhà rông Tây Nguyên",
    en: "Central Highlands communal house",
  },
};

export type HeritageModel = {
  slug: string;
  name: string;
  description: string;
  src: string;
  thumbnail: string | null;
};

async function findModelFiles(directory: string): Promise<string[]> {
  let entries: Dirent[];
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const nested = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) return findModelFiles(absolutePath);
      if (entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        return [absolutePath];
      }
      return [];
    }),
  );
  return nested.flat();
}

function humanizeFileName(relativePath: string): string {
  return path
    .basename(relativePath, path.extname(relativePath))
    .replace(/[+_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function listHeritageModels(locale: Locale): Promise<HeritageModel[]> {
  const files = await findModelFiles(MODEL_DIRECTORY);
  const models = await Promise.all(
    files.map(async (file) => {
      const relativePath = path.relative(MODEL_DIRECTORY, file).split(path.sep).join("/");
      const name = modelNames[relativePath]?.[locale] ?? humanizeFileName(relativePath);
      const slug = relativePath
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const thumbnailPath = `${file}.webp`;
      let thumbnail: string | null = null;
      try {
        await access(thumbnailPath);
        const relativeThumbnail = `${relativePath}.webp`;
        thumbnail = `/api/media/${["3D_models", ...relativeThumbnail.split("/")].map(encodeURIComponent).join("/")}`;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }

      return {
        slug,
        name,
        description:
          locale === "vi"
            ? "Mô hình 3D về di sản và đời sống Tây Nguyên."
            : "A 3D model of Central Highlands heritage and everyday life.",
        src: `/api/media/${["3D_models", ...relativePath.split("/")].map(encodeURIComponent).join("/")}`,
        thumbnail,
      };
    }),
  );
  return models.sort((a, b) => a.name.localeCompare(b.name, locale));
}
