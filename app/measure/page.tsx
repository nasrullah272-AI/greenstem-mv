import type { Metadata } from "next";
import Measure from "@/components/Measure";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// Measure (SPEC 18.26): the PBD–ESD Toolkit. It takes in no score, and sends and stores nothing.
export const metadata: Metadata = { title: "Taksir Pembelajaran Murid · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function MeasurePage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/measure" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <Measure lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
