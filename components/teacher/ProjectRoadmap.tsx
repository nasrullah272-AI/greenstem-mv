"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { weekAdds } from "@/lib/adapt";
import { programmeLines, programmeName, WEEK_OF, type Stage } from "@/lib/bridge";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { BRIDGE_TEXT } from "@/lib/i18n/bridge";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { WEEKS } from "@/lib/project";
import { DEMO_LESSON } from "@/lib/showcase";
import { buildSlides } from "@/lib/slides";
import { useJourney } from "../JourneyState";
import { useLessonState, type CurrentLesson } from "../LessonState";
import { Expert, Lines, MaterialsPart, NotesButton, Part, planButton, Safety } from "../results/CompleteLesson";
import PlanHead from "../results/PlanHead";
import { PrintArea, usePrint } from "../results/PrintCenter";
import SlideMode from "../results/SlideMode";
import { PROJECT_TOPIC, projectLesson, usePlan } from "../usePlan";
import { usePreparedLesson } from "../usePreparedLesson";
import PlanEnd from "./PlanEnd";

/**
 * The complete project plan on one page: the question, four weeks, equipment, expert, materials, assessment. It never
 * opens the ordinary lesson. Week 2's slides and worksheet are used from here.
 */
export default function ProjectRoadmap({ lang }: { lang: Lang }) {
  const t = PROJECT_TEXT[lang];
  const p = PLAN_TEXT[lang];
  const c = p.complete;
  const d = dictionary(lang);
  const { setPlan } = useLessonState();
  const { bridge } = useJourney();
  const plan = usePlan(lang);
  const { find } = usePreparedLesson(lang);
  const [source, setSource] = useState<CurrentLesson | null>(null);
  const [slides, setSlides] = useState(false);
  const [notes, setNotes] = useState(false);
  const { part, print } = usePrint();
  // Opening this page makes the project the plan that ACCESS, CONNECT and MEASURE work for.
  useEffect(() => setPlan("project"), [setPlan]);
  // The teaching materials are read quietly. The plan can be used before they arrive.
  useEffect(() => {
    let here = true;
    void find(DEMO_LESSON).then((x) => here && setSource(x));
    return () => { here = false; };
  }, [find]);
  const { picks } = plan;
  const visit = picks.connect === "schoolToExpert";
  const context = BRIDGE_TEXT[lang].contexts.energy;
  const lines = programmeLines(bridge, PROJECT_TOPIC, lang);
  const weeks = WEEKS.map((x, i) => {
    const w = t.weeks[x.id];
    const a = weekAdds(picks, x.id, lang);
    const programme = (Object.keys(lines) as Stage[]).filter((s) => WEEK_OF[s] === x.id).flatMap((s) => lines[s]!);
    return { ...x, n: i + 1, w, teacher: [...w.guide, ...a.teacher], students: [...w.students, ...programme, ...a.students], equipment: [w.equipment, ...a.equipment], evidence: [w.evidence, ...a.evidence] };
  });
  const lesson = source && projectLesson(source.lesson, source.reference, picks);
  const title = (w: (typeof weeks)[number]) => `${format(t.week, { n: w.n })} · ${w.w.name}`;
  return (
    <>
      <div className={`flex flex-col gap-5 ${part ? "print:hidden" : ""}`} data-project>
        <PlanHead
          kind={c.project}
          title={t.title}
          meta={t.facts.slice(0, 3).map((f) => f.value).join(" · ")}
          programme={programmeName(bridge, PROJECT_TOPIC, lang)}
          note={picks.connect || Object.keys(picks.kits).length ? c.updated : null}
          state={picks.connect || Object.keys(picks.kits).length ? "adapted" : "original"}
        >
          <p className="mt-5 border-t border-white/40 pt-4 font-bold text-sun print:border-line print:text-leaf">{t.questionTitle}</p>
          <p className="mt-1 max-w-4xl font-display text-2xl font-semibold leading-snug" data-question>{t.question}</p>
        </PlanHead>
        <Part title={c.objectives} id="objectives"><Lines items={[c.science, ...context.objectives]} className="text-lg" /></Part>
        <Part title={c.weeks} id="activities" action={<NotesButton lang={lang} on={notes} onChange={setNotes} />}>
          {visit && <p className="mb-3 font-semibold text-ochre" data-extra-time>{p.final.extraTime}</p>}
          <ol>
            {weeks.map((w) => (
              <li key={w.id} className={`grid gap-x-8 gap-y-3 border-t border-line py-5 first:border-t-0 first:pt-0 ${notes ? "md:grid-cols-[9rem_1.2fr_1fr]" : "md:grid-cols-[9rem_1fr]"} print:break-inside-avoid print:grid-cols-[6.5rem_1.2fr_1fr] print:gap-x-5 print:py-3`} data-week={w.id}>
                <div>
                  <p className="font-bold text-leaf">{format(t.week, { n: w.n })}</p>
                  <h3 className="font-display text-2xl font-semibold leading-tight">{w.w.name}</h3>
                  <p className="text-muted">{format(t.minutes, { n: w.minutes })}</p>
                </div>
                <div>
                  <h4 className={`font-sans text-sm font-bold text-muted ${notes ? "" : "hidden print:block"}`}>{c.students}</h4>
                  <Lines items={w.students} />
                  <p className="mt-3 border-l-4 border-teal pl-3"><strong>{c.deliverable}:</strong> {w.w.evidence}</p>
                </div>
                <div className={notes ? "" : "hidden print:block"}>
                  <h4 className="font-sans text-sm font-bold text-muted">{c.teacher}</h4>
                  <Lines items={w.teacher} />
                </div>
              </li>
            ))}
          </ol>
        </Part>
        <Part title={c.equipment} id="equipment" change={plan.ready ? { href: plan.to("/kit"), label: c.change } : undefined}>
          <dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {weeks.map((w) => <div key={w.id}><dt className="font-bold">{title(w)}</dt><dd><Lines items={w.equipment} /></dd></div>)}
          </dl>
          {lesson && <Safety title={c.safety} items={lesson.materialsPreparation.safety} />}
        </Part>
        {plan.ready && <Part title={c.experts} id="experts" change={{ href: plan.to("/connect"), label: c.change }}>
          <Expert lang={lang} mode={picks.connect} organisation={picks.organisation} />
        </Part>}
        {source && <MaterialsPart lang={lang} on={{ slides: () => setSlides(true), print }} note={lang === "en" ? c.bm : undefined} />}
        <Part title={c.assess} id="assessment">
          <dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {weeks.map((w) => <div key={w.id} className="border-t border-line pt-2"><dt className="font-bold">{title(w)}</dt><dd><Lines items={w.evidence} /></dd></div>)}
          </dl>
        </Part>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 print:hidden">
          <button type="button" onClick={() => window.print()} className={planButton} data-print-project>{c.print}</button>
          <Link href={plan.to(bridge?.start === "programme" ? "/programme" : "/plan")} className="inline-flex min-h-11 items-center font-semibold text-muted underline" data-change-approach>{c.other}</Link>
        </div>
        {plan.ready
        ? <PlanEnd href={plan.to("/measure")} label={c.next} />
        : <PlanEnd href={plan.to("/kit")} label={c.toKit}><Link href={plan.to("/measure")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-skip>{c.skipKit}</Link></PlanEnd>}
      </div>
      {source && lesson && (
        <>
          {slides && <SlideMode slides={buildSlides(lesson, source.input, d, source.label)} results={d.results} onClose={() => setSlides(false)} onPrint={() => print("slides")} />}
          <PrintArea lesson={lesson} input={source.input} lang={lang} t={d} label={source.label} part={part} />
        </>
      )}
    </>
  );
}
