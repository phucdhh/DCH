import Link from "next/link";
import type { Dictionary } from "@/i18n";
import type { NavItem } from "@/i18n/nav";

export default function SiteFooter({ dict, nav, locale }: { dict: Dictionary; nav: NavItem[]; locale: string }) {
  return (
    <footer className="bg-forest-900 text-sage-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/dch_logo.svg" alt="" className="h-9 w-9" />
            <span className="flex flex-col leading-tight">
              <span className="text-[12px] font-extrabold tracking-[0.16em] text-white">
                DIGITAL CENTRAL HIGHLANDS
              </span>
              <span className="text-[9px] font-semibold tracking-[0.28em] text-gold-300">
                TÂY NGUYÊN SỐ
              </span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sage-100/80">
            {dict.footer.about}
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-[11px] font-bold tracking-[0.22em] text-gold-300 uppercase">
            {dict.footer.exploreTitle}
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sage-100/85 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={`/${locale}/articles`}
                className="text-sage-100/85 hover:text-white"
              >
                {dict.footer.articles}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-[11px] font-bold tracking-[0.22em] text-gold-300 uppercase">
            {dict.footer.projectTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-sage-100/80">{dict.footer.project}</p>
          <p className="mt-2 text-sm leading-relaxed text-sage-100/80">{dict.footer.license}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-sage-100/70">
        {dict.footer.rights}
      </div>
    </footer>
  );
}
