import type { Metadata } from "next";
import ConnectWorkspace from "@/components/teacher/ConnectWorkspace";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// LocalConnect (V3.1). It contacts, books and locates nobody, and stores nothing.

export const metadata: Metadata = { title: "LocalConnect · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ConnectPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/connect" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <ConnectWorkspace lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
