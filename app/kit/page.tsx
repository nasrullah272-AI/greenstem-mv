import type { Metadata } from "next";
import Mobilise from "@/components/Mobilise";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// Mobilise and Connect (T17). It replaces the T12 kit-loan demonstration. A real service waits
// for PDPA and data-governance sign-off (SPEC 16, item 15), so this page sends and stores nothing.

export const metadata: Metadata = { title: "Gerakkan sumber dan LocalConnect · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function KitPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/kit" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <Mobilise lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
