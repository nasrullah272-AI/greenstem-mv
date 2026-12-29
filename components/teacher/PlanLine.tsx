"use client";

import { adaptLesson, chosen, evidenceOf, NO_PICKS, weekAdds, type Picks } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { WEEKS } from "@/lib/project";
import { useLessonState } from "../LessonState";
import { usePlan } from "../usePlan";

type Step = { id: string; name: string; time: string; line: string; added: string[] };

/** One choice on its own, to find the step it changes most. */
const only = (p: Picks, id: string): Picks => (id in p.kits ? { ...NO_PICKS, kits: { [id]: p.kits[id as keyof Picks["kits"]] } } : { ...NO_PICKS, connect: p.connect });

/** The whole plan in one row: what happens, for how long, and where each choice goes. */
export default function PlanLine({ lang, picks }: { lang: Lang; picks: Picks | null }) {
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const p = PROJECT_TEXT[lang];
  const ids = picks && plan.supported ? chosen(picks) : [];
  const name = Object.fromEntries(evidenceOf(picks, lang).map((e) => [e.id, e.name]));
  let steps: Step[];
  let extra: string | null = null;
  if (plan.kind === "project") {
    const at = (id: string) => WEEKS.map((w) => weekAdds(only(picks!, id), w.id, lang).students.length);
    const best = Object.fromEntries(ids.map((id) => [id, at(id).indexOf(Math.max(...at(id)))]));
    steps = WEEKS.map((w, i) => ({ id: w.id, name: p.weeks[w.id].name, time: format(p.week, { n: i + 1 }), line: p.weeks[w.id].line, added: ids.filter((id) => best[id] === i).map((id) => name[id]!) }));
  } else {
    const { lesson, reference } = current!;
    const at = (id: string) => adaptLesson(lesson, reference, only(picks!, id)).teachingSequence.map((s, i) => s.studentActions.length - lesson.teachingSequence[i]!.studentActions.length);
    const inside = ids.filter((id) => id !== "schoolToExpert");
    const best = Object.fromEntries(inside.map((id) => [id, at(id).indexOf(Math.max(...at(id)))]));
    steps = lesson.teachingSequence.map((s, i) => ({ id: s.id, name: s.name, time: `${s.minutes}′`, line: s.studentActions[0] ?? "", added: inside.filter((id) => best[id] === i).map((id) => name[id]!) }));
    if (ids.includes("schoolToExpert")) extra = `${name.schoolToExpert} · ${PLAN_TEXT[lang].final.enrichment}`;
  }
  return (
    <div data-plan-line>
      <ol className={`grid gap-2 ${steps.length === 4 ? "md:grid-cols-4" : "md:grid-cols-5"}`}>
        {steps.map((s) => (
          <li key={s.id} className="grid grid-cols-[6.5rem_1fr] content-start gap-x-3 bg-white p-3 text-ink md:block" data-step-of-plan={s.id}>
            <p><strong className="block text-lg leading-tight">{s.name}</strong><span className="font-semibold text-leaf">{s.time}</span></p>
            <div>
              <p className="text-sm md:mt-1.5">{s.line}</p>
              {s.added.map((x) => <p key={x} className="mt-1.5 bg-sun px-2 py-1 font-bold" data-added-chip>+ {x}</p>)}
            </div>
          </li>
        ))}
      </ol>
      {extra && <p className="mt-2 w-fit bg-sun px-3 py-1.5 font-bold text-ink" data-added-chip>+ {extra}</p>}
    </div>
  );
}
