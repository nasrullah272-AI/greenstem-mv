import type { Metadata } from "next";
import LessonForm from "@/components/LessonForm";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import ModeChoice from "@/components/teacher/ModeChoice";
import PlanSteps from "@/components/teacher/PlanSteps";
import { CONFIG, hasCurriculum } from "@/lib/curriculum";
import { dictionary, parseLang } from "@/lib/i18n";

// Follows mockups/create.html and create-mobile.html (MVP parts only; no "Konteks tempatan").
// Owner decision, 4 Dec 2026: no materials input. The lesson lists what to prepare for the topic.

export const metadata: Metadata = { title: "Cipta Rancangan Pengajaran · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CreatePage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const c = t.create;

  // Decided on the server: production shows validated curriculum only (SPEC 8.3).
  const curriculumAvailable = ([1, 2, 3] as const).some((f) => hasCurriculum(f));

  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/create" t={t.common} />

      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
        <ModeChoice lang={lang} current="lesson" />
        <PlanSteps lang={lang} current={1} />
        <h1 className="mt-6 text-4xl font-bold">{c.title}</h1>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <LessonForm
            lang={lang}
            curriculumAvailable={curriculumAvailable}
            limits={{
              min: CONFIG.durationMinutes.min,
              max: CONFIG.durationMinutes.max,
              defaultMinutes: CONFIG.durationMinutes.default,
            }}
          />

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
            <details className="border border-line bg-white p-5" data-more>
              <summary className="cursor-pointer text-lg font-bold text-leaf underline">{c.receiveHeading}</summary>
              <ul className="mt-4 flex flex-col gap-2.5">
                {c.receive.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="font-bold text-leaf">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </details>
            <p className="rounded-lg border border-line bg-white p-5 text-sm text-muted">
              <strong className="text-ink">{c.privacyHeading}</strong> {c.privacy}
            </p>
          </aside>
        </div>
        </div>
      </main>

      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
