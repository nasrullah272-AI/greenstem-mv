"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import ReadinessCarry from "@/components/ReadinessCarry";
import { BridgeCarry } from "@/components/teacher/PlanBridge";
import { useLessonState } from "@/components/LessonState";
import { useAdapted, usePlan } from "@/components/usePlan";
import PlanReview from "@/components/teacher/PlanReview";
import { usePreparedLesson } from "@/components/usePreparedLesson";
import { COOL_SCHOOL } from "@/lib/bridge";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import SavePanel from "@/components/offline/SavePanel";
import { useOffline } from "@/components/offline/useOffline";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { lessonLabelText } from "@/lib/labels";
import { totalMinutes } from "@/lib/results";
import { TAB_SECTIONS } from "@/lib/sections";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import AdaptedCard from "./AdaptedCard";
import AssessmentTab from "./AssessmentTab";
import DecisionWorksheetTab from "./DecisionWorksheetTab";
import GuideTab from "./GuideTab";
import { PrintArea, PrintPanel, usePrint } from "./PrintCenter";
import SlideMode from "./SlideMode";
import { buildSlides } from "@/lib/slides";
import SectionTools, { type Conflict } from "./SectionTools";
import { topicRule } from "@/lib/readiness";
import { ProgrammeCycle } from "./ProgrammeCard";
import SummaryTab from "./SummaryTab";
import { Badge } from "./ui";

const TABS = ["summary", "guide", "decision", "assessment"] as const;
type Tab = (typeof TABS)[number];

/** Results: four tabs from the mockups, built from the one lesson held in memory. */
export default function ResultsView({ lang }: { lang: Lang }) {
  const { current } = useLessonState();
  const adapted = useAdapted();
  const plan = usePlan(lang);
  const prepared = usePreparedLesson(lang);
  const pt = PLAN_TEXT[lang];
  const [tab, setTab] = useState<Tab>("summary");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const { part: printPart, print } = usePrint();
  const [slidesOpen, setSlidesOpen] = useState(false);
  /** True once the slides have been opened: the next action is then to finish. Kept on this screen only. */
  const [taught, setTaught] = useState(false);
  const w = TEACHER_TEXT[lang].teach;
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
  const createHref = lang === "en" ? "/create?lang=en" : "/create";

  if (!current || !adapted) {
    return (
      <div className="mt-6 flex flex-col items-start gap-3 bg-white p-8" data-no-plan>
        <h1 className="text-3xl">{pt.empty.title}</h1>
        <p className="max-w-3xl text-muted">{pt.empty.text}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void prepared.open(COOL_SCHOOL.plain)} className="min-h-12 bg-teal px-5 font-bold text-white hover:bg-teal-deep" data-primary data-open-prepared>{pt.empty.lesson}</button>
          <button type="button" onClick={() => void prepared.open(COOL_SCHOOL.programme)} className="min-h-12 border-2 border-brand px-5 font-bold text-brand hover:bg-brand-soft">{pt.empty.eco}</button>
          <Link href={plan.to("/project")} className="inline-flex min-h-12 items-center border-2 border-brand px-5 font-bold text-brand no-underline hover:bg-brand-soft">{pt.empty.project}</Link>
        </div>
        {prepared.failed && <p role="alert" className="font-semibold text-red-800">{TEACHER_TEXT[lang].unavailable}</p>}
        <p className="flex flex-wrap gap-x-6">
          <Link href={plan.to("/offline")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">{pt.empty.saved}</Link>
          <Link href={plan.to("/plan")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">{pt.empty.plan}</Link>
        </p>
      </div>
    );
  }

  const { input, label } = current;
  const { lesson } = adapted;
  const inProject = plan.kind === "project";
  const labelText = lessonLabelText(label, r);
  /** Nothing chosen and nothing decided: the first thing to do is to look at what the lesson needs. */
  const first = !inProject && !plan.pending && !plan.decided;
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
      {!inProject && <PlanReview lang={lang} />}
      {/* Round 2 lesson banner: title, choices and the main actions. */}
      <header className="on-dark flex flex-col gap-4 rounded-lg bg-brand p-6 text-white sm:p-8" data-lesson-banner>
        <p className="flex flex-wrap gap-2">
          <Badge tone="onDark">
            {r.form} {input.form}
          </Badge>
          <Badge tone="onDark">
            {input.durationMinutes} {r.minutes}
          </Badge>
          <Badge tone="onDark">
            {r.theme}: {t.create.themeOptions[input.theme]}
          </Badge>
          <Badge tone="onDark">
            {r.ability}: {t.create.proficiencyOptions[input.proficiency]}
          </Badge>
          <Badge tone="onDark">{t.create.languageOptions[input.language]}</Badge>
          <Badge tone="sample">{labelText.badge}</Badge>
          <Badge tone="sample">{r.records[lesson.curriculum.validationStatus].badge}</Badge>
        </p>
        <div>
          <p className="font-bold text-sun" data-plan-state={inProject ? "project" : lesson.manual ? "manual" : lesson.adapted ? "adapted" : plan.decided ? "kept" : "original"}>{inProject ? `${pt.project} · ${PROJECT_TEXT[lang].weeks.investigate.name}` : lesson.manual ? pt.final.withGuide : plan.decided ? pt.final.badge : pt.final.original}</p>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">{lesson.title}</h1>
          {(lesson.adapted || plan.decided) && <p className="mt-1">{lesson.manual ? pt.final.manual : lesson.adapted ? pt.final.ready : pt.final.keptNote}</p>}
        </div>
        {taught && (
          <div data-teaching>
            <p className="text-lg font-bold text-sun">{w.running}</p>
            <ol className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
              {lesson.teachingSequence.map((s) => (
                <li key={s.id}>
                  <strong>{s.name}</strong> {format(w.minutes, { n: s.minutes })}
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {taught && (
            <Link href={plan.to("/measure")} className="inline-flex min-h-14 items-center bg-sun px-6 text-lg font-bold text-ink no-underline hover:bg-[#efd7a6]" data-primary data-finish>
              {w.finish}
            </Link>
          )}
          {!taught && first && (
            <Link href={plan.to("/kit")} className="inline-flex min-h-14 items-center bg-sun px-6 text-lg font-bold text-ink no-underline hover:bg-[#efd7a6]" data-primary data-check-preparation>
              {pt.semak}
            </Link>
          )}
          <button
            type="button"
            data-start-teaching
            data-primary={taught || first || plan.pending ? undefined : true}
            onClick={() => {
              setTaught(true);
              setSlidesOpen(true);
            }}
            className={taught || first || plan.pending ? "inline-flex min-h-12 items-center font-semibold text-white underline" : "inline-flex min-h-14 items-center bg-sun px-6 text-lg font-bold text-ink hover:bg-[#efd7a6]"}
          >
            {taught ? w.again : first || plan.pending ? pt.bahan : pt.laksana}
          </button>
          {!taught && !first && !inProject && <Link href={plan.to("/kit")} className="inline-flex min-h-12 items-center font-semibold text-white underline" data-change-plan>{pt.ubah}</Link>}
          {inProject && <Link href={plan.to("/project")} className="inline-flex min-h-12 items-center font-semibold text-white underline" data-back-to-project>{pt.back}: {pt.project}</Link>}
        </div>
        {lesson.warnings.length > 0 && (
          <ul className="text-sm text-[#c9d8d3]">
            {lesson.warnings.map((w, wIndex) => (
              <li key={wIndex}>
                {r.warnings}: {w}
              </li>
            ))}
          </ul>
        )}
      </header>

      <AdaptedCard lesson={lesson} lang={lang} />
      <ProgrammeCycle lesson={lesson} lang={lang} />
      <BridgeCarry lang={lang} topicId={input.topicId} />
      <ReadinessCarry lang={lang} topicId={input.topicId} where="lesson" />

      <p role="note" className="flex items-start gap-3 rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7f5a16" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
          <path d="M12 3l10 18H2zM12 10v5M12 18v.5" />
        </svg>
        <span>{labelText.notice}</span>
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

      <Link href={createHref} className="w-fit text-muted underline">
        {r.newLesson}
      </Link>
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
