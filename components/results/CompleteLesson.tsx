import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Picks } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { ORGANISATIONS } from "@/lib/opportunities";
import { stageName } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import { EnrichmentCard } from "./AdaptedCard";
import { Line, List } from "./ui";

export const planButton = "min-h-12 border-2 border-brand bg-white px-5 font-bold text-brand hover:bg-brand-soft";

/** One part of the complete plan. The plan is read from top to bottom; nothing here opens another page of the plan. */
export function Part({ title, id, change, action, children }: { title: string; id: string; action?: ReactNode; change?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section aria-labelledby={`part-${id}`} className={`bg-white p-5 sm:p-7 print:p-0 ${id === "materials" ? "print:hidden" : ""}`} data-plan-part={id}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id={`part-${id}`} className="text-2xl">{title}</h2>
        {action}
        {change && <Link href={change.href} className="inline-flex min-h-11 items-center font-semibold text-leaf underline print:hidden" data-change={id}>{change.label}<span className="sr-only">: {title}</span></Link>}
      </div>
      {children}
    </section>
  );
}

/** The plan shows what students do. The teacher's notes are one press away, and always printed. */
export function NotesButton({ lang, on, onChange }: { lang: Lang; on: boolean; onChange: (on: boolean) => void }) {
  const t = PLAN_TEXT[lang].complete;
  return <button type="button" aria-pressed={on} onClick={() => onChange(!on)} className="min-h-11 font-semibold text-leaf underline print:hidden" data-notes>{on ? t.noNotes : t.notes}</button>;
}

/** Safety is never folded away. */
export const Safety = ({ title, items }: { title: string; items: string[] }) => (
  <div className="mt-5 border-l-[6px] border-gold bg-sun-soft px-4 py-3 text-sun-ink print:break-inside-avoid" data-safety>
    <h3 className="font-bold">{title}</h3>
    <List items={items} />
  </div>
);

export type Materials = { slides: () => void; print: (part: "worksheet" | "guide" | "rubric") => void };
export function MaterialsPart({ lang, on, note }: { lang: Lang; on: Materials; note?: string }) {
  const t = PLAN_TEXT[lang].complete;
  return (
    <Part title={t.materials} id="materials">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={on.slides} className={planButton} data-start-teaching>{t.slides}</button>
        <button type="button" onClick={() => on.print("worksheet")} className={planButton} data-print="worksheet">{t.worksheet}</button>
        <button type="button" onClick={() => on.print("guide")} className={planButton} data-print="guide">{t.guide}</button>
        <button type="button" onClick={() => on.print("rubric")} className={planButton} data-print="rubric">{t.rubric}</button>
      </div>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
    </Part>
  );
}

/** Who was chosen, and how to reach them. What the expert does with students is in the activities, not repeated here. */
export function Expert({ lang, mode, organisation }: { lang: Lang; mode: Picks["connect"]; organisation: string | null }) {
  const t = PLAN_TEXT[lang];
  if (!mode) return <p data-expert="none">{t.complete.noExpert}</p>;
  const o = ORGANISATIONS.find((x) => x.id === organisation);
  const c = o && (o.opportunities.find((x) => x.mode === mode)?.contact ?? o.contact);
  return (
    <div data-expert={mode}>
      <p className="text-lg font-bold">{t.connect.modes[mode][0]}</p>
      {o && <p>{o.name[lang]}{c && ` · ${[c.phone, c.email].filter(Boolean).join(" · ")}`}. <span className="font-semibold text-ochre">{o.kind === "real" ? t.connect.real : t.connect.invented}</span></p>}
    </div>
  );
}

/** The Daily Lesson Plan on one page: objectives, activities by time, equipment, expert, materials, assessment. */
export default function CompleteLesson({ lesson, lang, to, materials, picks, ready }: { lesson: Lesson; lang: Lang; to: (path: string) => string; materials: Materials; picks: Picks; ready: boolean }) {
  const p = PLAN_TEXT[lang];
  const t = p.complete;
  const c = lesson.curriculum;
  const m = lesson.materialsPreparation;
  const [notes, setNotes] = useState(false);
  return (
    <>
      <Part title={t.objectives} id="objectives">
        <List items={lesson.objectives} className="text-lg" />
        <p className="mt-4 border-t border-line pt-3"><strong>{t.curriculum}:</strong> {c.learningStandardCode} {c.learningStandardText}{c.validationStatus === "sample" && <span className="text-muted"> ({t.sample})</span>}</p>
      </Part>
      <Part title={t.activities} id="activities" action={<NotesButton lang={lang} on={notes} onChange={setNotes} />}>
        <ol>
          {lesson.teachingSequence.map((s) => (
            <li key={s.id} className={`grid gap-x-8 gap-y-3 border-t border-line py-4 first:border-t-0 first:pt-0 ${notes ? "md:grid-cols-[8rem_1.2fr_1fr]" : "md:grid-cols-[8rem_1fr] print:grid-cols-[8rem_1.2fr_1fr]"}`} data-stage={s.id}>
              <p><strong className="block font-display text-2xl font-semibold text-leaf">{s.name}</strong><span className="font-bold">{s.minutes}′</span></p>
              {([[t.students, s.studentActions], [t.teacher, s.teacherActions]] as const).map(([k, xs]) => (
                <div key={k} className={k === t.teacher && !notes ? "hidden print:block" : ""}>
                  <h3 className={`font-sans text-sm font-bold text-muted ${notes ? "" : "hidden print:block"}`}>{k}</h3>
                  <Lines items={xs} />
                </div>
              ))}
            </li>
          ))}
        </ol>
      </Part>
      <Part title={t.equipment} id="equipment" change={ready ? { href: to("/kit"), label: t.change } : undefined}>
        <Lines items={m.materials} className="gap-x-10 md:columns-2" />
        <Safety title={t.safety} items={m.safety} />
        <details className="mt-3">
          <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-leaf underline">{t.prepare}</summary>
          <Lines items={m.preparation} />
        </details>
      </Part>
      {ready && <Part title={t.experts} id="experts" change={{ href: to("/connect"), label: t.change }}>
        <Expert lang={lang} mode={picks.connect} organisation={picks.organisation} />
        {lesson.enrichment && <div className="mt-3"><EnrichmentCard x={lesson.enrichment} lang={lang} /></div>}
        {lesson.manual && <div className="mt-3" data-manual><h3 className="font-bold">{p.final.manual}</h3><Lines items={lesson.manual} /></div>}
      </Part>}
      <MaterialsPart lang={lang} on={materials} note={lang !== lesson.language && lesson.language === "ms" ? t.bm : undefined} />
      <Part title={t.assess} id="assessment">
        <dl className="grid gap-x-8 gap-y-3 md:grid-cols-2">
          {lesson.formativeAssessment.map((f, i) => (
            <div key={i} className="border-t border-line pt-2"><dt className="font-bold"><Line text={f.method} /> <span className="font-normal text-muted">· {stageName(lesson, f.stageId)}</span></dt><dd>{f.lookFor}</dd></div>
          ))}
        </dl>
      </Part>
    </>
  );
}

/** Lines the teacher's choices or the school's programme brought in stand out. */
export function Lines({ items, className = "" }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={`list-disc space-y-1.5 pl-5 ${className}`}>
      {items.map((x, i) => <li key={i} className={/^(KitDirect|KitShare|LocalConnect|Program sekolah|School programme): /.test(x) ? "break-inside-avoid bg-brand-soft px-2 py-1" : "break-inside-avoid"}><Line text={x} /></li>)}
    </ul>
  );
}
