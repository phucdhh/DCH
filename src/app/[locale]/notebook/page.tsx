import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import ComingSoon from "@/components/ComingSoon";

export default async function NotebookPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.notebook;

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <ComingSoon
        icon="📒"
        title={p.title}
        note={dict.common.comingSoon}
        homeHref={`/${locale}`}
        homeLabel={dict.common.backHome}
      />
    </>
  );
}
