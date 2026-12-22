import Link from "next/link";

export default function ComingSoon({
  icon,
  title,
  note,
  homeHref,
  homeLabel,
}: {
  icon: string;
  title: string;
  note: string;
  homeHref: string;
  homeLabel: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto max-w-xl rounded-2xl border border-sage-200 bg-white p-8 text-center shadow-sm">
        <div className="text-3xl" aria-hidden>
          {icon}
        </div>
        <h2 className="mt-3 text-lg font-semibold text-forest-900">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{note}</p>
        <Link
          href={homeHref}
          className="mt-6 inline-block rounded-full border border-forest-700 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-sage-50"
        >
          {homeLabel}
        </Link>
      </div>
    </section>
  );
}
