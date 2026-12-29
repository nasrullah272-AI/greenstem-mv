"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { weekAdds, type Picks } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { OPEN_PATH, READY_WEEK, WEEKS, type OpenId, type WeekId } from "@/lib/project";
import { DEMO_LESSON } from "@/lib/showcase";
import { useLessonState } from "../LessonState";
import Photo from "../Photo";
import { Line, List } from "../results/ui";
import { usePlan } from "../usePlan";
import { usePreparedLesson } from "../usePreparedLesson";
import PlanReview from "./PlanReview";

const list = "mt-1 list-disc space-y-1 pl-5";

/** The flagship project: one week at a time, with the guidance that week needs and nothing more. */
export default function ProjectRoadmap({ lang }: { lang: Lang }) {
  const t = PROJECT_TEXT[lang];
  const { cycle } = STRATEGY_TEXT[lang];
  const [at, setAt] = useState<WeekId>("discover");
  const prepared = usePreparedLesson(lang);
  const router = useRouter();
  const { setPlan } = useLessonState();
  const plan = usePlan(lang);
  const pt = PLAN_TEXT[lang];
  // Opening this page makes the project the plan that ACCESS, CONNECT and MEASURE work for.
  useEffect(() => setPlan("project"), [setPlan]);
  const active = plan.kind === "project";
  const applied = active ? plan.choices.applied : null;
  const adds = weekAdds(applied, at, lang);
  const decided = active && plan.decided;
  const n = WEEKS.findIndex((w) => w.id === at);
  const week = WEEKS[n]!;
  const w = t.weeks[at];
  const open = (id: OpenId) => {
    // Week 2 is the 120-minute lesson, opened as part of this project.
    if (id === "lesson") return void prepared.open(DEMO_LESSON, "project");
    router.push(lang === "en" ? `${OPEN_PATH[id]}?lang=en` : OPEN_PATH[id]);
  };
  return (
    <>
    <div className="print:hidden" data-project data-plan-state={applied ? "adapted" : decided ? "kept" : "original"}>
      {active && <PlanReview lang={lang} />}
      <p className="font-bold text-leaf">{decided ? pt.final.badge : pt.final.original}</p>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className="text-4xl">{t.title}</h1>
        {!(active && plan.pending) && (
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {decided && <button type="button" onClick={() => window.print()} className="min-h-11 font-semibold text-leaf underline" data-print-project>{pt.final.print}</button>}
            <Link href={plan.to("/kit")} className={decided ? "inline-flex min-h-11 items-center font-semibold text-leaf underline" : "inline-flex min-h-14 items-center bg-teal px-7 text-lg font-bold text-white no-underline hover:bg-teal-deep"} {...(decided ? { "data-change-plan": true } : { "data-primary": true, "data-check-preparation": true })}>{decided ? pt.ubah : pt.semak}</Link>
            {decided && <button type="button" onClick={() => open("lesson")} className="min-h-14 bg-teal px-7 text-lg font-bold text-white hover:bg-teal-deep" data-primary data-teach-project>{pt.laksana}</button>}
          </p>
        )}
      </div>
      {applied?.connect === "schoolToExpert" && <p className="mt-2 font-semibold text-ochre" data-extra-time>{pt.final.extraTime}</p>}
      <div className="on-dark mt-4 bg-brand px-6 py-5 text-white">
        <p className="font-bold text-sun">{t.questionTitle}</p>
        <p className="mt-1 max-w-4xl font-display text-2xl font-semibold leading-snug">{t.question}</p>
      </div>
      <h2 className="mt-8 font-sans text-xl font-bold">{t.weeksTitle}</h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" data-weeks>
        {WEEKS.map((x, i) => (
          <li key={x.id}>
            <button type="button" aria-pressed={x.id === at} onClick={() => setAt(x.id)} className={`flex h-full w-full flex-col border-t-[6px] px-4 py-3 text-left ${x.id === at ? "border-teal bg-white" : "border-edge hover:border-teal"}`} data-week={x.id}>
              <span className="text-sm font-bold text-leaf">
                {format(t.week, { n: i + 1 })} · {format(t.minutes, { n: x.minutes })}
              </span>
              <span className="text-xl font-bold">{t.weeks[x.id].name}</span>
              <span className="text-muted">{t.weeks[x.id].line}</span>
              <span className={`mt-1 text-sm font-semibold ${x.kit === "here" ? "text-ink" : "text-muted"}`} data-kit-week={x.kit}>{x.kit === "here" ? "■" : "□"} {t.kit[x.kit]}</span>
              {Object.values(weekAdds(applied, x.id, lang)).some((a) => a.length > 0) && <span className="text-sm font-bold text-leaf" data-week-adapted>✓ {pt.review.adapted}</span>}
              <span className={`mt-auto pt-2 text-sm font-semibold ${x.id === READY_WEEK ? "text-leaf" : "text-ochre"}`}>{x.id === READY_WEEK ? t.isReady : t.isPart}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted" data-kit-note>{t.kitNote}</p>
      <section aria-label={`${format(t.week, { n: n + 1 })}: ${w.name}`} aria-live="polite" className="mt-3 bg-white p-6" data-week-detail={at}>
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h3 className="text-lg font-bold">{t.guide}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-lg">
              {[...w.guide, ...adds.teacher].map((x) => (
                <li key={x}><Line text={x} /></li>
              ))}
            </ol>
            {adds.students.length > 0 && (
              <div className="mt-5" data-week-adds>
                <h3 className="text-lg font-bold">{pt.final.thisWeek}</h3>
                <List items={[...w.students, ...adds.students]} className="mt-1 text-lg" />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold">{t.ready}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {week.open.map((id, i) => (
                <button key={id} type="button" onClick={() => open(id)} className={`min-h-12 px-5 font-bold ${i === 0 ? "bg-teal text-white hover:bg-teal-deep" : "border border-brand text-brand hover:bg-brand-soft"}`} data-open={id}>
                  {t.open[id]}
                </button>
              ))}
            </div>
            {adds.connect.length > 0 && <List items={adds.connect} className="mt-4" />}
            {prepared.failed && <p role="alert" className="mt-2 font-semibold text-red-800">{t.unavailable}</p>}
          </div>
        </div>
        {at === "communicate" && (
          <div className="mt-5 border-t border-line pt-4" data-answers>
            <h3 className="text-lg font-bold">{cycle.title}</h3>
            <p>{cycle.text}</p>
            <dl className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-3">{cycle.answers.map(([k, v]) => <div key={k} className="border-t-4 border-teal pt-1.5"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
            <p className="mt-2 text-sm text-muted">{cycle.note}</p>
          </div>
        )}
        <details key={at} className="mt-5 border-t border-line pt-1" data-more>
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.moreWeek}</summary>
          <div className="grid gap-x-10 gap-y-6 pt-2 lg:grid-cols-[1.25fr_1fr]">
            <div className="flex flex-col gap-5">
              {adds.students.length === 0 && (
                <div>
                  <h3 className="text-lg font-bold">{t.students}</h3>
                  <List items={w.students} className="mt-1" />
                </div>
              )}
              <div data-ready-list>
                <h3 className="text-lg font-bold">{t.materials}</h3>
                <ul className={list}>{w.ready.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
              <p>
                <strong className="block text-lg">{t.choice}</strong>
                {w.choice}
              </p>
              <Photo key={week.scene} lang={lang} id={week.scene} sizes="(min-width: 64rem) 36rem, 100vw" className="max-w-xl" />
            </div>
            <div className="flex flex-col gap-5">
              {w.proposed.length > 0 && (
                <div className="border-l-[6px] border-gold bg-sun-soft px-4 py-3 text-sun-ink" data-proposed>
                  <h3 className="font-bold">{t.proposed}</h3>
                  <p>{w.proposed.join(" · ")}</p>
                </div>
              )}
              <dl className="grid gap-3">
                {([[t.equipment, w.equipment, adds.equipment], [t.connect, w.connect, adds.connect], [t.evidence, w.evidence, adds.evidence]] as const).map(([k, v, more]) => (
                  <div key={k}>
                    <dt className="font-bold">{k}</dt>
                    {/* An accepted expert or visit replaces "not needed". */}
                    <dd>{k === t.connect && more.length ? null : v}<List items={[...more]} /></dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </details>
      </section>
      <details className="mt-4 border-t border-line pt-1" data-more data-about>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.aboutTitle}</summary>
      <dl className="mb-4 grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4" data-project-facts>
        {t.facts.map((f) => (
          <div key={f.label}>
            <dt className="text-sm text-muted">{f.label}</dt>
            <dd className="border-b-2 border-ink pb-1 font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>
        <p className="font-semibold">{t.approach}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">
          <li>{t.example}</li>
          {t.about.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </div>
    <ProjectPrint lang={lang} applied={applied} />
    </>
  );
}

/** All four weeks on paper, with the accepted choices inside each week. */
function ProjectPrint({ lang, applied }: { lang: Lang; applied: Picks | null }) {
  const t = PROJECT_TEXT[lang];
  const pt = PLAN_TEXT[lang];
  return (
    <div className="hidden print:block" data-print-plan>
      <h1 className="text-2xl font-bold">{t.title}: {pt.final.weeks}</h1>
      <p className="mt-1">{t.question}</p>
      {applied?.connect === "schoolToExpert" && <p className="mt-1 font-semibold">{pt.final.extraTime}</p>}
      {WEEKS.map((x, i) => {
        const w = t.weeks[x.id];
        const a = weekAdds(applied, x.id, lang);
        return (
          <section key={x.id} className="mt-4 text-sm print:break-inside-avoid">
            <h2 className="text-lg font-bold">{format(t.week, { n: i + 1 })} · {w.name} · {format(t.minutes, { n: x.minutes })} · {x.id === READY_WEEK ? t.isReady : t.isPart}</h2>
            <div className="grid grid-cols-2 gap-x-6">
              <div><h3 className="font-bold">{t.guide}</h3><List items={[...w.guide, ...a.teacher]} /></div>
              <div><h3 className="font-bold">{t.students}</h3><List items={[...w.students, ...a.students]} /></div>
              <div><h3 className="font-bold">{t.equipment}</h3><List items={[w.equipment, ...a.equipment]} /></div>
              <div><h3 className="font-bold">{t.evidence}</h3><List items={[w.evidence, ...a.evidence]} /></div>
            </div>
            <h3 className="font-bold">{t.connect}</h3><List items={a.connect.length ? a.connect : [w.connect]} />
          </section>
        );
      })}
      <p className="mt-4 text-xs">{t.about[0]}</p>
    </div>
  );
}
