import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import CommunityForm from "@/components/CommunityForm";
import CommunityFeed from "@/components/CommunityFeed";
import { listCommunityPosts, listLeaderboard } from "@/lib/community";

// Cộng đồng: thử challenge + đăng bài + xếp hạng.
export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const p = dict.pages.community;
  const [posts, board] = await Promise.all([
    listCommunityPosts(locale),
    listLeaderboard(5),
  ]);
  const feedPosts = posts.map((post) => ({
    id: post.id,
    authorName: post.authorName,
    kind: post.kind,
    title: post.title,
    body: post.body,
    bodyEn: post.bodyEn,
    points: post.points,
    createdAt: post.createdAt.toISOString(),
  }));

  return (
    <>
      <PageBanner eyebrow={p.eyebrow} title={p.title} desc={p.desc} />

      {/* Dải thử challenge (mockup trang 8) */}
      <section className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-4 rounded-2xl bg-forest-900 p-6 text-cream-50 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
              {p.challengeEyebrow}
            </p>
            <h2 className="text-lg font-bold text-cream-50">{p.challengeTitle}</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-cream-100/90">
              {p.challengeDesc}
            </p>
          </div>
          <a
            href="#share"
            className="shrink-0 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-forest-950 hover:bg-gold-300"
          >
            {p.challengeCta}
          </a>
        </div>
      </section>

      <section id="share" className="mx-auto w-full max-w-6xl px-4 pb-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            <CommunityForm
              labels={{
                formTitle: p.formTitle,
                kindLabel: p.kindLabel,
                kindStory: p.kindStory,
                kindPoster: p.kindPoster,
                kindLesson: p.kindLesson,
                authorLabel: p.authorLabel,
                titleLabel: p.titleLabel,
                bodyLabel: p.bodyLabel,
                submitLabel: p.submitLabel,
                okLabel: p.okLabel,
                errLabel: p.errLabel,
              }}
            />
            <CommunityFeed
              posts={feedPosts}
              locale={locale}
              labels={{
                filterAll: p.filterAll,
                kindStory: p.kindStory,
                kindPoster: p.kindPoster,
                kindLesson: p.kindLesson,
                pointsSuffix: p.pointsSuffix,
                feedEmpty: p.feedEmpty,
              }}
            />
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-2xl border border-sage-200 bg-sage-50 p-5">
              <h3 className="text-base font-bold text-forest-900">{p.circleTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">{p.circleDesc}</p>
              <p className="mt-3 text-sm leading-relaxed text-forest-800">{p.circleNext}</p>
              <button
                type="button"
                disabled
                title={p.circleSoon}
                className="mt-4 w-full rounded-full border border-forest-800 px-4 py-2 text-sm font-semibold text-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {p.circleCta}
              </button>
            </div>

            <div className="rounded-2xl border border-sage-200 bg-white p-5">
              <h3 className="text-base font-bold text-forest-900">{p.boardTitle}</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{p.boardDesc}</p>
              <ol className="mt-3 flex flex-col gap-2">
                {board.map((row, i) => (
                  <li
                    key={row.name}
                    className="flex items-center gap-3 rounded-lg bg-cream-50 px-3 py-2"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-800 text-[11px] font-bold text-cream-50">
                      {i + 1}
                    </span>
                    <span className="truncate text-sm font-semibold text-forest-900">
                      {row.name}
                    </span>
                    <span className="ml-auto text-sm font-bold text-gold-600">
                      {row.points}
                      {p.pointsSuffix}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}