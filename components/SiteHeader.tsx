import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import { IDENTITY } from "@/lib/identity";
import DemoBar, { DemoStart } from "./DemoBar";
import JourneyBar from "./JourneyBar";
import LanguageSwitch from "./LanguageSwitch";
import StatusBar from "./offline/StatusBar";

/** Leaf mark: decorative, the brand name beside it is the accessible label. */
function LeafMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true" className="shrink-0">
      <rect width="34" height="34" rx="9" fill="#0f4d2e" />
      <path d="M10 23c0-8 5-13 14-13 0 9-5 14-13 14" fill="none" stroke="#f5b83d" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 23l7-7" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function SiteHeader({ lang, path, t }: { lang: Lang; path: string; t: Dictionary["common"] }) {
  return (
    <header className="print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        {t.skip}
      </a>
      {/* Thin identity strip (SPEC 6, Round 2). Text only, no logo. */}
      <div className="bg-brand-deep text-xs text-[#cfe6d4]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-4 gap-y-1 px-6 py-1.5">
          <span>{IDENTITY.status}</span>
          <span>{IDENTITY.philosophy}</span>
        </div>
      </div>
      <div className="border-b border-line bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href={lang === "en" ? "/?lang=en" : "/"} className="flex items-center gap-2.5 text-ink no-underline">
            <LeafMark />
            <span className="font-display text-xl font-bold tracking-tight">{IDENTITY.brand}</span>
            <span className="hidden border-l border-line pl-2.5 text-sm leading-tight text-muted sm:block">
              <span className="block font-semibold text-ink">{IDENTITY.strapline}</span>
              {IDENTITY.system}
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <DemoStart lang={lang} path={path} />
            <LanguageSwitch lang={lang} path={path} label={t.languageSwitch} />
          </div>
        </div>
      </div>
      <StatusBar lang={lang} />
      <JourneyBar lang={lang} path={path} />
      <DemoBar lang={lang} path={path} />
    </header>
  );
}

export function SiteFooter({ t }: { t: Dictionary["common"] }) {
  return (
    <footer className="border-t border-line bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-5 text-sm text-muted">
        <p className="font-semibold text-ink">{IDENTITY.promise}</p>
        <p>
          {IDENTITY.status} · {t.sampleNote}
        </p>
      </div>
    </footer>
  );
}
