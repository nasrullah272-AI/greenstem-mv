import Link from "next/link";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// Layout and wording follow mockups/home.html, with the owner's revisions (heading, button).
// Rule: no unmeasured claims. Time saving is described as being tested, not proven.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Home({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const h = t.home;

  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/" t={t.common} />

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <section className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="flex flex-col gap-5">
            <p className="text-sm font-medium text-brand">{h.eyebrow}</p>
            <h1 className="text-3xl font-semibold leading-tight md:text-4xl">{h.heading}</h1>
            <p className="text-muted">{h.intro}</p>
            <div className="flex flex-col gap-2">
              <Link
                href={lang === "en" ? "/create?lang=en" : "/create"}
                className="w-fit rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:opacity-90"
              >
                {h.cta}
              </Link>
              <p className="text-sm text-muted">{h.privacy}</p>
            </div>
          </div>

          <aside className="rounded-2xl border border-line bg-paper p-5" aria-labelledby="chain-heading">
            <h2 id="chain-heading" className="mb-3 font-semibold">
              {h.chainHeading}
            </h2>
            <ol className="flex flex-col gap-2">
              {h.chain.map((item, i) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-white">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              <strong className="text-ink">{h.exampleTitle}</strong> {h.exampleText}
            </p>
          </aside>
        </section>

        <section className="mt-12" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="mb-4 text-xl font-semibold">
            {h.stepsHeading}
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {h.steps.map((s) => (
              <li key={s.label} className="rounded-2xl border border-line p-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand">{s.label}</p>
                <p className="mt-2 font-medium">{s.title}</p>
                <p className="mt-2 text-sm text-muted">{s.note}</p>
              </li>
            ))}
          </ol>
        </section>

        <ul className="mt-10 flex flex-col gap-2 text-sm text-muted md:flex-row md:gap-6">
          {h.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </main>

      <SiteFooter t={t.common} />
    </div>
  );
}
