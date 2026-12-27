import type { Metadata } from "next";
import ReadinessForm from "@/components/ReadinessForm";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import PlanSteps from "@/components/teacher/PlanSteps";
import { CONFIG, hasCurriculum } from "@/lib/curriculum";
import { dictionary, parseLang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";

// Classroom Readiness (T15b): stage 2 of the journey. Fixed rules in lib/readiness.ts.

export const metadata: Metadata = { title: "Kesediaan Bilik Darjah · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ReadinessPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const j = JOURNEY_TEXT[lang];
  const { min, max, default: defaultMinutes } = CONFIG.durationMinutes;
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/readiness" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <PlanSteps lang={lang} current={0} />
          <h1 className="mt-6 text-4xl font-bold">{j.title}</h1>
          <p className="mt-2 max-w-3xl text-lg text-muted">{j.intro}</p>
          <ReadinessForm lang={lang} limits={{ min, max, defaultMinutes }} curriculumAvailable={([1, 2, 3] as const).some((f) => hasCurriculum(f))} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
