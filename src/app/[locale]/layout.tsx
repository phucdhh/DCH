import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { buildNav } from "@/i18n/nav";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: {
      default: dict.meta.title,
      template: `%s · ${dict.meta.siteName}`,
    },
    description: dict.meta.description,
    // hreflang cho SEO
    alternates: {
      languages: { vi: "/vi", en: "/en", "x-default": "/vi" },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Params & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const nav = buildNav(locale, dict);

  return (
    <>
      <SiteHeader locale={locale} nav={nav} />
      <main className="flex-1">{children}</main>
      <SiteFooter dict={dict} nav={nav} locale={locale} />
    </>
  );
}
