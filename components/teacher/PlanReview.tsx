"use client";

import Link from "next/link";
import { useState } from "react";
import { adaptLesson, isEmpty, manualGuide, weekAdds } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { WEEKS } from "@/lib/project";
import { useLessonState } from "../LessonState";
import { List } from "../results/ui";
import { usePlan } from "../usePlan";
import PlanLine from "./PlanLine";

/** The one decision after ACCESS and CONNECT: use the adapted plan, or keep the original. Sits on the plan itself, not on a page of its own. */
export default function PlanReview({ lang }: { lang: Lang }) {
  const t = PLAN_TEXT[lang];
  const r = t.review;
  const plan = usePlan(lang);
  if (!plan.pending) return null;
  const { picks } = plan.choices;
  const empty = isEmpty(picks);
  const manual = plan.supported ? [] : manualGuide(picks, lang);
  const link = "inline-flex min-h-11 items-center font-semibold text-white underline";
  return (
    <section aria-labelledby="review-title" className="on-dark mb-6 bg-brand p-6 text-white sm:p-8 print:hidden" data-review={plan.supported ? "template" : "manual"}>
      <p className="text-lg text-sun">{plan.title}</p>
      <h2 id="review-title" className="mb-5 text-3xl font-semibold">{manual.length ? r.manualTitle : empty ? r.undone : r.title}</h2>
      {manual.length === 0 && <PlanLine lang={lang} picks={picks} />}
      {manual.length > 0 && (
        <div className="mt-5" data-manual-preview>
          <p>{r.manualText}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{manual.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" onClick={plan.accept} className="min-h-14 w-full bg-sun px-7 text-lg font-bold text-ink hover:bg-[#efd7a6] sm:w-auto" data-primary data-use-plan>{plan.supported || manual.length === 0 ? r.use : r.manualUse}</button>
        <button type="button" onClick={plan.keepOriginal} className={link} data-keep-original>{r.keep}</button>
        <Link href={plan.to("/kit")} className={link} data-change-choices>{r.change}</Link>
      </div>
      {plan.supported && !empty && <Compare lang={lang} />}
    </section>
  );
}

/** Original and adapted, side by side, only where they differ. */
function Compare({ lang }: { lang: Lang }) {
  const r = PLAN_TEXT[lang].review;
  const [open, setOpen] = useState(false);
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { picks } = plan.choices;
  const rows: { name: string; before: string[]; after: string[] }[] = [];
  if (open && plan.kind === "project") {
    const p = PROJECT_TEXT[lang];
    WEEKS.forEach((w, i) => {
      const x = weekAdds(picks, w.id, lang);
      const added = [...x.teacher, ...x.students, ...x.equipment, ...x.connect];
      if (added.length) rows.push({ name: `${format(p.week, { n: i + 1 })} · ${p.weeks[w.id].name}`, before: p.weeks[w.id].students, after: [...p.weeks[w.id].students, ...added] });
    });
  } else if (open && current) {
    const next = adaptLesson(current.lesson, current.reference, picks);
    current.lesson.teachingSequence.forEach((s, i) => {
      const n = next.teachingSequence[i]!;
      if (n.studentActions.length !== s.studentActions.length || n.teacherActions.length !== s.teacherActions.length) rows.push({ name: `${s.name} · ${s.minutes}′`, before: s.studentActions, after: n.studentActions });
    });
    const m = [current.lesson.materialsPreparation.materials, next.materialsPreparation.materials] as const;
    if (m[0].join() !== m[1].join()) rows.push({ name: PROJECT_TEXT[lang].equipment, before: m[0], after: m[1] });
    if (next.enrichment) rows.push({ name: next.enrichment.title, before: [], after: [...next.enrichment.before, ...next.enrichment.during, ...next.enrichment.after] });
  }
  return (
    <details className="mt-4 border-t border-white/40" onToggle={(e) => setOpen(e.currentTarget.open)} data-compare>
      <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold underline">{r.compare}</summary>
      <div className="flex flex-col gap-4 bg-white p-5 text-ink">
        {rows.map((x) => (
          <div key={x.name} data-compare-row>
            <h4 className="font-sans text-lg font-bold">{x.name}</h4>
            <div className="mt-1 grid gap-x-8 gap-y-3 md:grid-cols-2">
              <div><p className="text-sm font-bold text-muted">{r.original}</p>{x.before.length ? <List items={x.before} className="text-sm" /> : <p>–</p>}</div>
              <div><p className="text-sm font-bold text-leaf">{r.adapted}</p><List items={x.after} className="text-sm" /></div>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
