import type { Metadata } from "next";
import ResultsView from "@/components/results/ResultsView";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import StepHeader from "@/components/StepHeader";
import { dictionary, parseLang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Rancangan pengajaran · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ResultsPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/results" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <StepHeader current={3} t={t.steps} />
          <ResultsView lang={lang} />
        </div>
      </main>
      <SiteFooter t={t.common} />
    </div>
  );
}
