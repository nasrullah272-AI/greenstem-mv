import Image from "next/image";
import Link from "next/link";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// Round 2 design (SPEC 6, T06d). Rule kept from Round 1: no unmeasured claims.
// Time saving is described as being tested, not proven. Photos are AI-generated
// illustrations and say so, in their alt text and on the page.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// One file per caption in dictionary().home.photos, in the same order (both lists have three items).
const PHOTOS = ["/images/murid-ukur-suhu.jpg", "/images/perbincangan-kumpulan.jpg", "/images/kit-urusetia.jpg"] as const;

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f5b83d" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

export default async function Home({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const h = t.home;
  const createHref = lang === "en" ? "/create?lang=en" : "/create";

  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/" t={t.common} />

      <main id="main" tabIndex={-1} className="flex-1">
        {/* Hero: photo with a dark green fade on the left so the text keeps its contrast. */}
        <section className="on-dark relative flex min-h-[600px] items-center overflow-hidden bg-brand-deep text-white">
          <Image
            src="/images/hero-aktiviti-sains.jpg"
            alt={h.heroAlt}
            fill
            priority
            sizes="100vw"
            className="anim-zoom object-cover object-[70%_center]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_46_28/0.94)_0%,rgb(11_46_28/0.82)_40%,rgb(11_46_28/0.25)_72%,rgb(11_46_28/0)_100%)] max-md:bg-[rgb(11_46_28/0.82)]"
          />
          <div className="relative mx-auto w-full max-w-6xl px-6 py-16">
            <div className="anim-rise flex max-w-xl flex-col gap-5">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-brand">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-leaf" />
                {h.eyebrow}
              </span>
              <h1 className="text-4xl font-bold leading-tight md:text-5xl">{h.heading}</h1>
              <p className="text-lg leading-relaxed text-[#e3f1e6]">{h.intro}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={createHref}
                  className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-sun px-6 py-3 text-base font-bold text-ink hover:bg-[#ffcb5c]"
                >
                  {h.cta}
                  <span aria-hidden="true">→</span>
                </Link>
                <a
                  href="#cara"
                  className="inline-flex min-h-12 items-center rounded-lg border border-white/45 px-5 py-3 font-semibold text-white hover:bg-white/10"
                >
                  {h.secondaryCta}
                </a>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#e3f1e6]">
                {h.privacy.split(" · ").map((p) => (
                  <li key={p} className="flex items-center gap-1.5">
                    <Check />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="page-bg">
          <div className="mx-auto w-full max-w-6xl px-6 py-14">
            <section id="cara" aria-labelledby="chain-heading" className="scroll-mt-6">
              <h2 id="chain-heading" className="text-3xl font-bold">
                {h.chainHeading}
              </h2>
              <p className="mt-2 text-lg text-muted">{h.chainIntro}</p>
              <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {h.chain.map((item, i) => {
                  const last = i === h.chain.length - 1;
                  return (
                    <li
                      key={item}
                      style={{ animationDelay: `${i * 0.12}s` }}
                      className={`anim-rise flex flex-col gap-3 rounded-lg p-5 ${last ? "bg-brand text-white" : "border border-line bg-white"}`}
                    >
                      <span className={`font-display text-xl font-bold ${last ? "text-sun" : "text-leaf"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold">{item}</span>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-4 text-sm text-muted">
                <strong className="text-ink">{h.exampleTitle}</strong> {h.exampleText}
              </p>
            </section>

            <section aria-labelledby="photos-heading" className="mt-14">
              <h2 id="photos-heading" className="text-3xl font-bold">
                {h.photosHeading}
              </h2>
              <p className="mt-2 text-lg text-muted">
                {h.photosIntro} <span className="text-sm">({h.photosNote})</span>
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {h.photos.map((p, i) => (
                  <figure key={p.caption} className="group relative m-0 aspect-[4/3] overflow-hidden rounded-lg bg-brand-soft">
                    <Image
                      src={PHOTOS[i] ?? PHOTOS[0]}
                      alt={p.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgb(11_46_28/0.88),rgb(11_46_28/0))] px-4 pb-3.5 pt-10 font-semibold text-white">
                      {p.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>

            <section aria-labelledby="steps-heading" className="mt-14">
              <h2 id="steps-heading" className="text-3xl font-bold">
                {h.stepsHeading}
              </h2>
              <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {h.steps.map((s) => (
                  <li key={s.label} className="flex flex-col gap-3 rounded-lg border border-line bg-white p-6">
                    <p className="text-sm font-bold uppercase tracking-wide text-leaf">{s.label}</p>
                    <p className="text-lg font-bold leading-snug">{s.title}</p>
                    <p className="text-muted">{s.note}</p>
                  </li>
                ))}
              </ol>
            </section>

            <ul className="mt-14 grid gap-6 rounded-lg bg-brand p-8 text-white md:grid-cols-3">
              {h.facts.map((f) => {
                const [title, ...rest] = f.split(" · ");
                return (
                  <li key={f}>
                    <p className="font-display text-2xl font-bold text-sun">{title}</p>
                    <p className="mt-1 text-sm text-[#cfe6d4]">{rest.join(" · ")}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </main>

      <SiteFooter t={t.common} />
    </div>
  );
}
