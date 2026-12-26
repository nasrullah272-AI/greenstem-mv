import type { Metadata } from "next";
import KitDemo from "@/components/KitDemo";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// T12 DEMO (owner decision, 10 Dec 2026): shows the kit-loan flow to the capstone panel.
// The real flow waits for PDPA and data-governance sign-off (SPEC 16, item 15), so this
// page sends nothing and stores nothing. See components/KitDemo.tsx.

export const metadata: Metadata = { title: "Pinjaman kit · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function KitPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/kit" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <KitDemo lang={lang} />
        </div>
      </main>
      <SiteFooter t={t.common} />
    </div>
  );
}
