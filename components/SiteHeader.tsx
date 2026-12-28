import Link from "next/link";
import type { Dictionary, Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { IDENTITY } from "@/lib/identity";
import { ACTIONS } from "@/lib/teacher";
import JourneyBar from "./JourneyBar";
import LanguageSwitch from "./LanguageSwitch";
import StatusBar from "./offline/StatusBar";
import StageBar from "./teacher/StageBar";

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

/** Pages that belong to a step of a teacher's work, so that the menu shows where they are. */
const UNDER: Record<string, string> = Object.fromEntries(["/project", "/programme", "/create", "/readiness", "/results"].map((p) => [p, ACTIONS[0].path]));

/**
 * One header for both workspaces (V3.1). A teacher sees the four pillars and the four stages of teaching. The eight-stage journey is
 * shown only in the Government Workspace.
 */
export default function SiteHeader({ lang, path, t }: { lang: Lang; path: string; t: Dictionary["common"] }) {
  const w = TEACHER_TEXT[lang];
  const government = path === "/decide";
  const to = (p: string) => (lang === "en" ? `${p}?lang=en` : p);
  const here = UNDER[path] ?? path;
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
          <nav aria-label={w.nav} className="order-last text-[0.94rem] sm:text-base w-full lg:order-none lg:w-auto lg:flex-1" data-workspace-nav>
            <ul className="flex justify-between gap-x-3 lg:justify-start lg:gap-x-6">
              {ACTIONS.map((a) => ({ path: a.path, word: w.actions[a.id].word, tab: w.actions[a.id].tab })).map((a) => (
                <li key={a.path}>
                  <Link
                    href={to(a.path)}
                    aria-current={here === a.path ? "page" : undefined}
                    className={`flex min-h-12 flex-col justify-center border-b-[3px] leading-tight no-underline ${here === a.path ? "border-teal" : "border-transparent hover:border-line"}`}
                  >
                    <span className={`font-bold tracking-wide ${here === a.path ? "text-leaf" : "text-ink"}`}>{a.word}</span>
                    <span className="text-xs font-medium text-muted">{a.tab}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="ml-auto lg:order-last">
          <LanguageSwitch lang={lang} path={path} label={t.languageSwitch} />
        </div>
        <div className="w-full lg:w-auto">
          <StatusBar lang={lang} />
        </div>
      </div>
      {government ? <JourneyBar lang={lang} path={path} /> : <StageBar lang={lang} path={path} />}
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
