"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import { useAdapted, usePlan } from "@/components/usePlan";
import { usePreparedLesson } from "@/components/usePreparedLesson";
import { useJourney } from "@/components/JourneyState";
import PlanEnd from "@/components/teacher/PlanEnd";
import { COOL_SCHOOL, programmeName } from "@/lib/bridge";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import SavePanel from "@/components/offline/SavePanel";
import { useOffline } from "@/components/offline/useOffline";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { lessonLabelText } from "@/lib/labels";
import { totalMinutes } from "@/lib/results";
import { TAB_SECTIONS } from "@/lib/sections";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import AssessmentTab from "./AssessmentTab";
import CompleteLesson from "./CompleteLesson";
import PlanHead from "./PlanHead";
import DecisionWorksheetTab from "./DecisionWorksheetTab";
import GuideTab from "./GuideTab";
import { PrintArea, PrintPanel, usePrint } from "./PrintCenter";
import SlideMode from "./SlideMode";
import { buildSlides } from "@/lib/slides";
import SectionTools, { type Conflict } from "./SectionTools";
import { topicRule } from "@/lib/readiness";
import { ProgrammeCycle } from "./ProgrammeCard";
import SummaryTab from "./SummaryTab";

const TABS = ["summary", "guide", "decision", "assessment"] as const;
type Tab = (typeof TABS)[number];

/** The Daily Lesson Plan, and one fold for editing, saving and downloading it. */
export default function ResultsView({ lang }: { lang: Lang }) {
  const { current } = useLessonState();
  const adapted = useAdapted();
  const plan = usePlan(lang);
  const prepared = usePreparedLesson(lang);
  const pt = PLAN_TEXT[lang];
  const ct = pt.complete;
  const { bridge } = useJourney();
  const [tab, setTab] = useState<Tab>("summary");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const { part: printPart, print } = usePrint();
  const [slidesOpen, setSlidesOpen] = useState(false);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const t = dictionary(lang);
  const offline = useOffline().connection === "offline";
  const o = OFFLINE_TEXT[lang];
  const wouldLose = current?.unsaved === true;
  // Unsaved work lives only in this tab's memory: warn before a refresh, closing the tab
  // or leaving the site loses it (SPEC 6). Moving between GreenSTEM pages keeps it.
  useEffect(() => {
    if (!wouldLose) return;
    const beforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ""; // older browsers need this to show their own warning
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [wouldLose]);
  const r = t.results;

  if (!current || !adapted) {
    const other = "inline-flex min-h-12 items-center border-2 border-brand px-5 font-bold text-brand no-underline hover:bg-brand-soft";
    return (
      <div className="mt-6 flex flex-col items-start gap-4 bg-white p-8" data-no-plan>
        <h1 className="text-3xl">{pt.empty.title}</h1>
        <p className="max-w-3xl text-muted">{pt.empty.text}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={plan.to("/plan")} className="inline-flex min-h-12 items-center bg-teal px-5 font-bold text-white no-underline hover:bg-teal-deep" data-primary>{pt.empty.plan}</Link>
          <button type="button" onClick={() => void prepared.open(COOL_SCHOOL.plain)} className={other} data-open-prepared>{pt.empty.lesson}</button>
          <Link href={plan.to("/project")} className={other}>{pt.empty.project}</Link>
        </div>
        {prepared.failed && <p role="alert" className="font-semibold text-red-800">{TEACHER_TEXT[lang].unavailable}</p>}
        <Link href={plan.to("/offline")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">{pt.empty.saved}</Link>
      </div>
    );
  }

  const { input, label } = current;
  const { lesson } = adapted;
  const labelText = lessonLabelText(label, r);
  const total = totalMinutes(lesson);
  const minutesClash = total !== input.durationMinutes;
  const kitHref = topicRule(input.topicId) ? (lang === "en" ? "/kit?lang=en" : "/kit") : null;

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
    <div className="flex flex-col gap-5 print:hidden">
      <PlanHead
        kind={ct.lesson}
        title={lesson.title}
        meta={`${r.form} ${input.form} · ${input.durationMinutes} ${r.minutes}`}
        programme={programmeName(bridge, input.topicId, lang) ?? lesson.programme?.name ?? null}
        note={lesson.manual || lesson.adapted ? ct.updated : null}
        state={lesson.manual ? "manual" : lesson.adapted ? "adapted" : "original"}
      />
      <CompleteLesson
        lesson={lesson}
        lang={lang}
        to={plan.to}
        picks={plan.picks}
        ready={plan.ready}
        materials={{ slides: () => setSlidesOpen(true), print }}
      />
      <details className="border-y border-line" data-full>
        <summary className="min-h-14 cursor-pointer py-4 text-lg font-bold text-leaf underline">{ct.edit}</summary>
        <div className="flex flex-col gap-5 pb-4 pt-2">
      <ProgrammeCycle lesson={lesson} lang={lang} />

      <p role="note" className="flex items-start gap-3 rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7f5a16" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
          <path d="M12 3l10 18H2zM12 10v5M12 18v.5" />
        </svg>
        <span><strong className="block">{labelText.badge} · {r.records[lesson.curriculum.validationStatus].badge}</strong>{labelText.notice}{lesson.warnings.map((x) => <span key={x} className="block">{x}</span>)}</span>
      </p>

      <SavePanel lang={lang} />

      {(minutesClash || conflicts.length > 0) && (
        <section role="alert" className="rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sm text-sun-ink">
          <h2 className="font-semibold">{r.conflicts.title}</h2>
          <ul className="mt-1 list-disc pl-5">
            {minutesClash && <li>{format(r.conflicts.minutes, { total, duration: input.durationMinutes })}</li>}
            {conflicts.map((c, cIndex) => (
              <li key={cIndex}>{r.conflicts[c]}</li>
            ))}
          </ul>
          {conflicts.length > 0 && (
            <button type="button" onClick={() => setConflicts([])} className="mt-2 font-semibold underline">
              {r.conflicts.dismiss}
            </button>
          )}
        </section>
      )}

      <div
        role="tablist"
        data-lesson-tabs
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
                ? "-mb-px min-h-12 shrink-0 border-b-[3px] border-teal px-4 py-3 font-semibold text-brand"
                : "-mb-px min-h-12 shrink-0 border-b-[3px] border-transparent px-4 py-3 font-semibold text-muted hover:text-ink"
            }
          >
            {r.tabs[id]}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}>
        {lesson.adapted && !lesson.manual && <p className="mb-2 text-sm text-muted" data-edit-note>{pt.final.editNote}</p>}
        <SectionTools key={tab} sections={TAB_SECTIONS[tab].filter((id) => id !== "challenge" || lesson.challenge)} lang={lang} t={r} onConflicts={setConflicts} />
        {tab === "summary" && (
          <SummaryTab
            lesson={lesson}
            lang={lang}
            t={r}
            sampleLabel={t.create.sampleLabel}
            onOpenDecision={() => select("decision", true)}
            kitHref={kitHref}
          />
        )}
        {tab === "guide" && <GuideTab lesson={lesson} t={r} videosNeedInternet={offline ? o.videosOffline : undefined} />}
        {tab === "decision" && <DecisionWorksheetTab lesson={lesson} t={r} formLabel={r.form} />}
        {tab === "assessment" && <AssessmentTab lesson={lesson} t={r} />}
      </div>

      <PrintPanel lesson={lesson} input={input} lang={lang} t={t} label={label} onPrint={print} />

        </div>
      </details>
      <p><Link href={plan.to(bridge?.start === "programme" ? "/programme" : "/plan")} className="inline-flex min-h-11 items-center font-semibold text-muted underline" data-change-approach>{ct.other}</Link></p>
      {plan.ready
        ? <PlanEnd href={plan.to("/measure")} label={ct.next} />
        : <PlanEnd href={plan.to("/kit")} label={ct.toKit}><Link href={plan.to("/measure")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-skip>{ct.skipKit}</Link></PlanEnd>}
    </div>
    {slidesOpen && (
      <SlideMode
        slides={buildSlides(lesson, input, t, label)}
        results={r}
        onClose={() => setSlidesOpen(false)}
        onPrint={() => print("slides")}
      />
    )}
    <PrintArea lesson={lesson} input={input} lang={lang} t={t} label={label} part={printPart} />
    </>
  );
}
