import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import PosterStudio from "@/components/PosterStudio";
import { listPublishedPlaces } from "@/lib/places";

// Xưởng sáng tạo văn hóa: trình thiết kế poster canvas.
export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.studio;
  const places = await listPublishedPlaces(locale);
  const themes = places.map((pl) => ({
    slug: pl.slug,
    name: pl.name,
    coverPath: pl.coverPath,
  }));

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />
      <PosterStudio
        themes={themes}
        labels={{
          hint: p.hint,
          themeLabel: p.themeLabel,
          paletteLabel: p.paletteLabel,
          paletteForest: p.paletteForest,
          paletteTextile: p.paletteTextile,
          paletteDawn: p.paletteDawn,
          sloganLabel: p.sloganLabel,
          messageLabel: p.messageLabel,
          authorLabel: p.authorLabel,
          downloadLabel: p.downloadLabel,
          shareLabel: p.shareLabel,
          shareSoon: p.shareSoon,
          previewCaption: p.previewCaption,
        }}
      />
    </>
  );
}