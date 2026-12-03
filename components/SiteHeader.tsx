import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import LanguageSwitch from "./LanguageSwitch";

export default function SiteHeader({ lang, path, t }: { lang: Lang; path: string; t: Dictionary["common"] }) {
  return (
    <header className="border-b border-line print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href={lang === "en" ? "/?lang=en" : "/"} className="font-semibold text-brand">
          {t.brand} <span className="hidden font-normal text-muted sm:inline">· {t.tagline}</span>
        </Link>
        <LanguageSwitch lang={lang} path={path} label={t.languageSwitch} />
      </div>
    </header>
  );
}

export function SiteFooter({ t }: { t: Dictionary["common"] }) {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto max-w-5xl px-6 py-4 text-sm text-muted">
        {t.footer} · {t.sampleNote}
      </div>
    </footer>
  );
}
