import type { Locale } from "./config";
import type { Dictionary } from "./index";

export type NavItem = { href: string; label: string };

// Thứ tự menu khớp với 7 mockup trong bản biến tập (ẢNH 1–7)
const routes = [
  { key: "home", path: "" },
  { key: "explore", path: "/explore" },
  { key: "language", path: "/language" },
  { key: "notebook", path: "/notebook" },
  { key: "experience", path: "/experience" },
  { key: "studio", path: "/studio" },
  { key: "community", path: "/community" },
] as const;

export function buildNav(locale: Locale, dict: Dictionary): NavItem[] {
  return routes.map((r) => ({
    href: `/${locale}${r.path}`,
    label: dict.nav[r.key],
  }));
}
