import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { LOCALE_COOKIE, defaultLocale, isLocale, type Locale } from "@/i18n/config";

export const metadata: Metadata = {
  title: "Digital Central Highlands – Tây Nguyên số",
  description:
    "Nền tảng web giúp mọi người khám phá, trải nghiệm và học hỏi di sản văn hoá Tây Nguyên (Việt Nam) theo cách trực quan và tương tác.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Ưu tiên locale của URL (middleware gắn header), rồi cookie, mặc định vi
  const headerStore = await headers();
  const cookieStore = await cookies();
  const headerLocale = headerStore.get("x-dch-locale");
  const cookieValue = cookieStore.get(LOCALE_COOKIE)?.value;
  let locale: Locale = defaultLocale;
  if (isLocale(headerLocale)) {
    locale = headerLocale;
  } else if (isLocale(cookieValue)) {
    locale = cookieValue;
  }

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col bg-cream text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
