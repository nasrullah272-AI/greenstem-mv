import type { Metadata } from "next";
import OfflineCentre from "@/components/offline/OfflineCentre";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";

export const metadata: Metadata = { title: "Luar talian · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function OfflinePage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const o = OFFLINE_TEXT[lang];
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/offline" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <h1 className="text-4xl font-bold">{o.title}</h1>
          <p className="mt-2 max-w-3xl text-lg text-muted">{o.intro}</p>
          <OfflineCentre lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
