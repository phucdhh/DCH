"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import type { NavItem } from "@/i18n/nav";

function itemClass(active: boolean) {
  return active
    ? "rounded-full border border-forest-700 px-3 py-1.5 font-semibold text-forest-800"
    : "rounded-full px-3 py-1.5 text-stone-600 hover:text-forest-800";
}

export default function SiteHeader({ locale, nav }: { locale: Locale; nav: NavItem[] }) {
  const pathname = usePathname() ?? `/${locale}`;
  const suffix = pathname.startsWith(`/${locale}`) ? pathname.slice(locale.length + 1) : "";

  return (
    <header className="sticky top-0 z-40 border-b border-sage-200/70 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link href={`/${locale}`} className="-ml-2 flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/dch_logo.svg" alt="" className="h-12 w-12" />
          {/* Wordmark 3 hàng, mỗi hàng một màu trong logo */}
          <span className="flex flex-col text-[10px] leading-[1.2] font-extrabold tracking-wider">
            <span className="text-gold-400">Digital</span>
            <span className="text-forest-600">Central</span>
            <span className="text-forest-900">Highlands</span>
          </span>
        </Link>

        <nav className="ml-2 hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={itemClass(item.href === pathname)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 text-[11px] font-bold">
          <span className="sr-only">Language / Ngôn ngữ</span>
          {locales.map((l, i) => (
            <span key={l} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-stone-300">/</span>}
              <Link
                href={`/${l}${suffix}`}
                aria-current={l === locale ? "page" : undefined}
                className={l === locale ? "text-forest-900" : "text-stone-400 hover:text-forest-700"}
              >
                {l.toUpperCase()}
              </Link>
            </span>
          ))}
        </div>
      </div>

      {/* Thanh menu ngang cuộn trên màn hình hẹp */}
      <nav
        className="flex gap-1 overflow-x-auto border-t border-sage-100 px-4 py-1.5 lg:hidden"
        aria-label="Main mobile"
      >
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 text-xs ${itemClass(item.href === pathname)}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
