import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { IDENTITY } from "@/lib/identity";
import JourneyBar from "./JourneyBar";
import LanguageSwitch from "./LanguageSwitch";
import StatusBar from "./offline/StatusBar";
import WorkspaceNav from "./teacher/WorkspaceNav";

/** Leaf mark: decorative, the brand name beside it is the accessible label. */
export function LeafMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden="true" className="shrink-0">
      <rect width="34" height="34" fill="#103e34" />
      <path d="M10 23c0-8 5-13 14-13 0 9-5 14-13 14" fill="none" stroke="#e3c384" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 23l7-7" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * One header for both workspaces (V3.1). A teacher sees one menu: the four pillars. The eight-stage journey is
 * shown only in the KPM Workspace.
 */
export default function SiteHeader({ lang, path, t }: { lang: Lang; path: string; t: Dictionary["common"] }) {
  const w = TEACHER_TEXT[lang];
  const government = path === "/decide";
  const to = (p: string) => (lang === "en" ? `${p}?lang=en` : p);
  return (
    <header className="border-b border-line bg-white print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-7 gap-y-1 px-6 pt-2 lg:py-2.5">
        <Link href={to("/")} className="flex items-center gap-2.5 text-ink no-underline">
          <LeafMark />
          <span className="leading-tight">
            <span className="block text-xl font-bold tracking-tight">{IDENTITY.brand}</span>
            <span className="block text-xs text-muted">{government ? w.government : w.nav}</span>
          </span>
        </Link>
        {government ? (
          <p className="flex-1">
            <Link href={to("/")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
              {w.back}
            </Link>
          </p>
        ) : (
          <WorkspaceNav lang={lang} path={path} />
        )}
        <div className="ml-auto lg:order-last">
          <LanguageSwitch lang={lang} path={path} label={t.languageSwitch} />
        </div>
        <div className="w-full lg:w-auto">
          <StatusBar lang={lang} />
        </div>
      </div>
      {government && <JourneyBar lang={lang} path={path} />}
    </header>
  );
}

export function SiteFooter({ t, lang }: { t: Dictionary["common"]; lang: Lang }) {
  const w = TEACHER_TEXT[lang];
  const to = (p: string) => (lang === "en" ? `${p}?lang=en` : p);
  return (
    <footer className="border-t border-line bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-x-10 gap-y-3 px-6 py-5 text-sm text-muted">
        <div className="max-w-2xl">
          <p className="font-semibold text-ink">{IDENTITY.promise}</p>
          <p>
            {IDENTITY.status} · {t.sampleNote}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <Link href={to("/showcase")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-to-showcase>
              {w.showcase}
            </Link>
          </li>
          <li>
            <Link href={to("/decide")} className="inline-flex min-h-11 items-center text-muted underline" data-to-government>
              {w.government}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
