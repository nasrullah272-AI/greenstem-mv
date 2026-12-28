import type { Metadata } from "next";
import PlanBridge from "@/components/teacher/PlanBridge";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { CONFIG } from "@/lib/config";
import { dictionary, parseLang } from "@/lib/i18n";

// The first way into CREATE (SPEC 18.24): from a curriculum topic. Nothing is saved or sent.

export const metadata: Metadata = { title: "Rancang PdP · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PlanPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/plan" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <PlanBridge start="curriculum" lang={lang} limits={{ min: CONFIG.durationMinutes.min, max: CONFIG.durationMinutes.max, defaultMinutes: CONFIG.durationMinutes.default }} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
