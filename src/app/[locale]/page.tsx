import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/prisma";

// Ảnh nhà dài Ê Đê (tư liệu tu-lieu, lật ngang) làm nền hero;
// chỉ vùng chứa chữ bên trái được làm mờ, bên phải giữ ảnh rõ.
const HERO_BG = "/api/media/tu-lieu/260-nha-dai-flip.webp";

const spaceKeys = ["explore", "language", "notebook", "experience", "studio", "community"] as const;
const spaceIcons: Record<(typeof spaceKeys)[number], string> = {
  explore: "🗺️",
  language: "🇬",
  notebook: "📒",
  experience: "🎮",
  studio: "🎨",
  community: "🤝",
};
const cardGradients = [
  "from-forest-700 to-forest-900",
  "from-sage-200 to-sage-50",
  "from-gold-300 to-taynguyen-600",
];
const cardIcons = ["🎶", "🏠", ""];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const t = dict.home;

  // Số liệu trang chủ đếm trực tiếp từ DB: di sản, bài học tiếng Anh, hiện vật;
  // thành viên cộng đồng giữ theo từ điển.
  const [heritageCount, lessonCount, artifactCount] = await Promise.all([
    prisma.place.count({ where: { status: "published" } }),
    prisma.lesson.count({ where: { status: "published" } }),
    prisma.artifact.count({ where: { status: "published" } }),
  ]);
  const liveCounts = [heritageCount, lessonCount, artifactCount];
  const stats = t.stats.map((s, i) => ({
    ...s,
    value: i < liveCounts.length ? String(liveCounts[i]).padStart(2, "0") : s.value,
  }));

  return (
    <>
      {/* Hero theo mockup ẢNH 1 */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        {/* Ảnh nhà dài Ê Đê làm nền hero */}
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_BG})` }}
        />
        {/* Phủ tối: nửa phải trong suốt hoàn toàn, từ giữa tăng dần lên 68% ở mép trái */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(20,51,39,0.68) 0%, rgba(20,51,39,0) 50%, rgba(20,51,39,0) 100%)",
          }}
        />
        {/* Làm mờ có mask: chỉ vùng chữ bên trái mờ, bên phải giữ ảnh sắc nét */}
        <div
          aria-hidden
          className="absolute inset-0 backdrop-blur-[3px]"
          style={{
            maskImage: "linear-gradient(to right, black 38%, transparent 68%)",
            WebkitMaskImage: "linear-gradient(to right, black 38%, transparent 68%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-24">
          <p className="text-[11px] font-bold tracking-[0.3em] text-gold-300 uppercase">
            {t.heroEyebrow}
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {t.heroTitle1}
            <span className="block text-gold-400">{t.heroTitle2}</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-sage-100/90 sm:text-base">
            {t.heroDesc.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/explore`}
              className="rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-gold-300"
            >
              {t.heroCta1} →
            </Link>
            <Link
              href={`/${locale}/experience`}
              className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              {t.heroCta2}
            </Link>
          </div>
          {/* Số liệu canh lề trái, các cột mảnh màu trắng ngăn cách */}
          <div className="mt-14 grid w-fit grid-cols-2 gap-6 sm:flex sm:gap-0 sm:divide-x sm:divide-white/30">
            {stats.map((s) => (
              <div key={s.label} className="sm:px-6 sm:first:pl-0">
                <p className="text-2xl font-bold text-gold-300">{s.value}</p>
                <p className="mt-1 text-xs text-sage-100/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mỗi di sản là một câu chuyện */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.25em] text-forest-700 uppercase">
              {t.journeyEyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
              {t.journeyTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
              {t.journeyDesc}
            </p>
          </div>
          <Link
            href={`/${locale}/explore`}
            className="text-sm font-semibold text-forest-700 hover:text-forest-900"
          >
            {t.journeyAll} →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.journeyCards.map((card, i) => (
            <Link
              key={card.title}
              href={`/${locale}/explore/${card.slug}`}
              className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-sm transition hover:border-forest-700 hover:shadow-md"
            >
              <div
                aria-hidden
                className={`flex h-36 items-center justify-center bg-gradient-to-br text-4xl ${cardGradients[i]}`}
              >
                {cardIcons[i]}
              </div>
              <div className="p-4">
                <span className="inline-block rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-forest-800">
                  {card.chip}
                </span>
                <p className="mt-2 text-[10px] tracking-wide text-stone-400">{card.caption}</p>
                <h3 className="mt-1 font-semibold text-forest-900">{card.title}</h3>
                <span className="mt-3 inline-block text-xs font-semibold text-forest-700">
                  {dict.common.details} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bảy không gian */}
      <section className="border-y border-sage-100 bg-sage-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-[11px] font-bold tracking-[0.25em] text-forest-700 uppercase">
            {t.spacesEyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
            {t.spacesTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            {t.spacesDesc}
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {spaceKeys.map((key) => (
              <Link
                key={key}
                href={`/${locale}/${key}`}
                className="rounded-2xl border border-sage-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-2xl" aria-hidden>
                  {spaceIcons[key]}
                </span>
                <h3 className="mt-2 font-semibold text-forest-900">{dict.pages[key].title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  {dict.pages[key].desc}
                </p>
                <span className="mt-3 inline-block text-xs font-semibold text-forest-700">
                  {dict.common.details} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
