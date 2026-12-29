"use client";

import { evidenceOf } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { PLAN_TEXT } from "@/lib/i18n/plan";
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
  const evidence = !plan.kind ? [] : evidenceOf(plan.choices.applied, lang);
  const fold = "min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline";
  return (
    <div className="flex flex-col gap-9">
      <ServiceHead lang={lang} pillar="measure" brand="PBD–ESD Toolkit" />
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
        </section>
      )}
      <div className="max-w-3xl"><Downloads lang={lang} /></div>
      <div>
        <details className="border-t border-line" data-example-work>
          <summary className={fold}>{t.tools.evidence.text}</summary>
          <div className="max-w-3xl pb-4"><Answers lang={lang} /></div>
        </details>
        <details className="border-y border-line" data-guide-table>
          <summary className={fold}>{t.rubric.title}</summary>
          <p className="mb-3 font-semibold text-ochre" data-status>{t.rubric.status}</p>
          <div className="overflow-x-auto pb-4" tabIndex={0} role="region" aria-label={t.rubric.title}><IntegratedRubric lang={lang} /></div>
        </details>
      </div>
    </div>
  );
}
