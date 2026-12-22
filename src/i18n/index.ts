import type { Locale } from "./config";

// Từ điển giao diện: mỗi ngôn ngữ một file JSON.
// Nội dung động (bài viết, địa điểm...) sẽ nằm trong bảng translations của DB.
const dictionaries = {
  vi: () => import("./dictionaries/vi.json").then((m) => m.default),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
} as const;

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["vi"]>>;

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
