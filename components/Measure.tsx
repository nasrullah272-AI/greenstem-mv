"use client";

import Link from "next/link";
import { evidenceOf } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { List } from "./results/ui";
import Answers from "./toolkit/Answers";
import Downloads from "./toolkit/Downloads";
import IntegratedRubric from "./toolkit/IntegratedRubric";
import ServiceHead from "./teacher/ServiceHead";
import { usePlan } from "./usePlan";

/**
 * MEASURE (SPEC 18.26): sustainability evidence inside the PBD a teacher already does. Three guides to download, and
 * the integrated guide to look at. There is no field, score, total or upload.
 */
export default function Measure({ lang }: { lang: Lang }) {
  const t = PBD_TEXT[lang];
  const p = PLAN_TEXT[lang];
  const plan = usePlan(lang);
  const evidence = plan.free ? [] : evidenceOf(plan.choices.applied, lang);
  const fold = "min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline";
  return (
    <div className="flex flex-col gap-9">
      <ServiceHead lang={lang} pillar="measure" brand="PBD–ESD Toolkit" note={t.intro} free={t.intro} />
      {evidence.length > 0 && (
        <section aria-labelledby="plan-evidence" className="border-l-[6px] border-teal bg-white px-5 py-4" data-plan-evidence>
          <h2 id="plan-evidence" className="text-2xl">{p.measure.title}</h2>
          <dl className="mt-2">
            {evidence.map((e) => (
              <div key={e.id} className="grid gap-x-6 border-t border-line py-2 md:grid-cols-[12rem_1fr_14rem]" data-evidence-for={e.id}>
                <dt className="font-bold">{e.name}</dt><dd>{e.look}</dd><dd className="font-semibold text-leaf">{t.competencies[e.competency]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-1 text-sm font-semibold text-ochre">{p.measure.note}</p>
        </section>
      )}
      <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="text-lg font-bold text-leaf" data-message>{t.message}</p>
          <div className="mt-4"><Downloads lang={lang} /></div>
          {plan.kind && <Link href={plan.href} className="mt-3 inline-flex min-h-11 items-center font-semibold text-leaf underline" data-measure-back>{p.measure.back}</Link>}
        </div>
        <section aria-labelledby="example-title">
          <h2 id="example-title" className="mb-3 text-2xl">{t.tools.evidence.text}</h2>
          <Answers lang={lang} />
          <ul className="mt-4 text-sm">
            {t.evidence.whyItems.map(([k, v]) => <li key={k} className="border-t border-line py-1.5"><strong>{k}:</strong> {v}</li>)}
          </ul>
        </section>
      </div>
      <section aria-labelledby="rubric-title">
        <h2 id="rubric-title" className="text-2xl">{t.rubric.title}</h2>
        <p className="mb-3 mt-1 font-semibold text-ochre" data-status>{t.rubric.status}</p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.rubric.title}>
          <IntegratedRubric lang={lang} />
        </div>
        <p className="mt-3 max-w-4xl">{t.rubric.read}</p>
      </section>
      <details className="border-y border-line pt-1" data-roles>
        <summary className={fold}>{t.roles.title}</summary>
        <div className="grid gap-x-10 gap-y-5 pb-4 pt-2 md:grid-cols-2">
          {([[t.roles.teacher, t.roles.teacherItems], [t.roles.evaluator, t.roles.evaluatorItems]] as const).map(([k, v]) => (
            <div key={k}>
              <h3 className="mb-1 font-sans text-lg font-bold">{k}</h3>
              <List items={v} />
            </div>
          ))}
          <p className="font-semibold md:col-span-2">{t.roles.note} {t.noExtra}</p>
        </div>
      </details>
    </div>
  );
}
