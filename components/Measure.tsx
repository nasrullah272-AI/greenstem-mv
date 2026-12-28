import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { List } from "./results/ui";
import Answers from "./toolkit/Answers";
import Downloads from "./toolkit/Downloads";
import IntegratedRubric from "./toolkit/IntegratedRubric";

/**
 * MEASURE (SPEC 18.26): sustainability evidence inside the PBD a teacher already does. Three guides to download, and
 * the integrated guide to look at. There is no field, score, total or upload.
 */
export default function Measure({ lang }: { lang: Lang }) {
  const t = PBD_TEXT[lang];
  const fold = "min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline";
  return (
    <div className="flex flex-col gap-9">
      <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h1 className="text-4xl">{TEACHER_TEXT[lang].actions.measure.name}</h1>
          <p className="mt-2 text-lg font-bold text-leaf" data-message>{t.message}</p>
          <p className="mb-5 mt-1 text-lg text-muted">{t.intro}</p>
          <Downloads lang={lang} />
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
