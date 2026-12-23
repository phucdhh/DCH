export default function PageBanner({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <section className="border-b border-sage-200/60 bg-sage-100">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-[11px] font-bold tracking-[0.25em] text-forest-700 uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-forest-900 sm:text-4xl">
          {title}
        </h1>
        {desc ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {desc}
          </p>
        ) : null}
      </div>
    </section>
  );
}
