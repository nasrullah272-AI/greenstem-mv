"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import { dictionary, type Lang } from "@/lib/i18n";
import AssessmentTab from "./AssessmentTab";
import DecisionWorksheetTab from "./DecisionWorksheetTab";
import GuideTab from "./GuideTab";
import { PrintArea, PrintPanel, usePrint } from "./PrintCenter";
import SlideMode from "./SlideMode";
import { buildSlides } from "@/lib/slides";
import SummaryTab from "./SummaryTab";
import { Badge } from "./ui";

const TABS = ["summary", "guide", "decision", "assessment"] as const;
type Tab = (typeof TABS)[number];

/** Results: four tabs from the mockups, built from the one lesson held in memory. */
export default function ResultsView({ lang }: { lang: Lang }) {
  const { current } = useLessonState();
  const [tab, setTab] = useState<Tab>("summary");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const { part: printPart, print } = usePrint();
  const [slidesOpen, setSlidesOpen] = useState(false);
  const t = dictionary(lang);
  const r = t.results;
  const createHref = lang === "en" ? "/create?lang=en" : "/create";

  if (!current) {
    return (
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-paper p-6">
        <h1 className="text-2xl font-semibold">{r.emptyTitle}</h1>
        <p className="text-muted">{r.emptyText}</p>
        <Link href={createHref} className="w-fit rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:opacity-90">
          {t.create.title}
        </Link>
      </div>
    );
  }

  const { lesson, input } = current;

  const select = (next: Tab, focus = false) => {
    setTab(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  // Arrow keys move between tabs, as screen-reader users expect from a tab list.
  const onKeyDown = (e: KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step) {
      e.preventDefault();
      select(TABS[(i + step + TABS.length) % TABS.length]!, true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(e.key === "Home" ? TABS[0] : TABS[TABS.length - 1]!, true);
    }
  };

  return (
    <>
    <div className="mt-6 flex flex-col gap-5 print:hidden">
      <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        {r.aiDraft}
      </p>

      <header>
        <h1 className="text-3xl font-semibold">{lesson.title}</h1>
        <p className="mt-2 flex flex-wrap gap-2">
          <Badge>
            {r.form} {input.form}
          </Badge>
          <Badge>
            {input.durationMinutes} {r.minutes}
          </Badge>
          <Badge>
            {r.theme}: {t.create.themeOptions[input.theme]}
          </Badge>
          <Badge>
            {r.ability}: {t.create.proficiencyOptions[input.proficiency]}
          </Badge>
          <Badge>{t.create.languageOptions[input.language]}</Badge>
          {lesson.curriculum.validationStatus === "sample" && <Badge tone="sample">{t.create.sampleLabel}</Badge>}
        </p>
        <p className="mt-3">
          <button
            type="button"
            onClick={() => setSlidesOpen(true)}
            className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:opacity-90"
          >
            {r.slides.open}
          </button>
        </p>
        {lesson.warnings.length > 0 && (
          <ul className="mt-3 text-sm text-muted">
            {lesson.warnings.map((w) => (
              <li key={w}>
                {r.warnings}: {w}
              </li>
            ))}
          </ul>
        )}
      </header>

      <div
        role="tablist"
        aria-label={r.tabsLabel}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]"
      >
        {TABS.map((id) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => select(id)}
            className={
              tab === id
                ? "-mb-px shrink-0 border-b-2 border-brand px-4 py-2 font-semibold text-brand"
                : "shrink-0 px-4 py-2 text-muted hover:text-ink"
            }
          >
            {r.tabs[id]}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}>
        {tab === "summary" && (
          <SummaryTab
            lesson={lesson}
            lang={lang}
            t={r}
            sampleLabel={t.create.sampleLabel}
            onOpenDecision={() => select("decision", true)}
          />
        )}
        {tab === "guide" && <GuideTab lesson={lesson} t={r} />}
        {tab === "decision" && <DecisionWorksheetTab lesson={lesson} t={r} formLabel={r.form} />}
        {tab === "assessment" && <AssessmentTab lesson={lesson} t={r} />}
      </div>

      <PrintPanel lesson={lesson} input={input} lang={lang} t={t} onPrint={print} />

      <Link href={createHref} className="w-fit text-sm font-semibold text-brand underline">
        {r.newLesson}
      </Link>
    </div>
    {slidesOpen && (
      <SlideMode
        slides={buildSlides(lesson, input, t)}
        t={r.slides}
        onClose={() => setSlidesOpen(false)}
        onPrint={() => print("slides")}
      />
    )}
    <PrintArea lesson={lesson} input={input} lang={lang} t={t} part={printPart} />
    </>
  );
}
