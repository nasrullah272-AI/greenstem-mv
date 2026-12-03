import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import LanguageSwitch from "./LanguageSwitch";

export default function SiteHeader({ lang, path, t }: { lang: Lang; path: string; t: Dictionary["common"] }) {
  return (
    <header className="border-b border-line">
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
    <footer className="border-t border-line">
      <div className="mx-auto max-w-5xl px-6 py-4 text-sm text-muted">
        {t.footer} · {t.sampleNote}
      </div>
    </footer>
  );
}
