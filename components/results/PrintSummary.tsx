import type { Dictionary, Lang } from "@/lib/i18n";
import { competencyName } from "@/lib/esd";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { labelLine, type LessonLabel } from "@/lib/labels";
import { optionStatus, stageName, totalMinutes } from "@/lib/results";
import type { Lesson, LessonInput } from "@/lib/schema";

/**
 * The one-page A4 teacher summary (SPEC 5, F04): compact, two columns, derived
 * from the same lesson object as the Ringkasan tab.
 */
export default function PrintSummary({
  lesson,
  input,
  lang,
  t,
  label,
  labels,
}: {
  lesson: Lesson;
  input: LessonInput;
  lang: Lang;
  t: Dictionary["results"];
  label: LessonLabel;
  labels: { theme: string; ability: string; language: string };
}) {
  const c = lesson.curriculum;
  const h = "mb-1 text-[8.5pt] font-bold uppercase tracking-wide text-brand";
  return (
    <div className="text-[9pt] leading-snug text-ink">
      <header className="mb-2 border-b border-line pb-2">
        <p className="text-[8pt] text-muted">
          GreenSTEM · {labelLine(label, lesson, t)}
        </p>
        <h1 className="text-[15pt] font-bold leading-tight">{lesson.title}</h1>
        <p className="text-[8.5pt]">
          {t.form} {input.form} · {input.durationMinutes} {t.minutes} · {t.theme}: {labels.theme} · {t.ability}:{" "}
          {labels.ability} · {labels.language}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-x-5 gap-y-2">
        <section>
          <h2 className={h}>{t.curriculum}</h2>
          <p>
            <strong>{c.contentStandardCode}</strong> {c.contentStandardText}
          </p>
          <p>
            <strong>{c.learningStandardCode}</strong> {c.learningStandardText}
          </p>
          <h2 className={`mt-2 ${h}`}>{t.decisionTask}</h2>
          <p className="font-semibold">{lesson.decisionMaking.question}</p>
          <p>
            {lesson.decisionMaking.options
              .map((o) => `${o.name}${optionStatus(lesson, o) === "not_tested" ? ` (${t.challenge.status.not_tested})` : ""}`)
              .join(" · ")}
          </p>
          {!lesson.adapted && <p className="text-[8.5pt] text-muted">
            {t.dimensions.environmental} · {t.dimensions.social} · {t.dimensions.economic}
          </p>}
        </section>

        <section>
          <h2 className={h}>{t.objectives}</h2>
          <ul className="list-disc pl-4">
            {lesson.objectives.map((o, oIndex) => (
              <li key={oIndex}>{o}</li>
            ))}
          </ul>
        </section>

        {/* An adapted lesson has more to prepare: that and safety stay on this page; these stay on screen and in the copied text. */}
        {!lesson.adapted && <p className="col-span-2 italic">{lesson.successCriteria.join(" ")}</p>}

        <section className="col-span-2">
          <h2 className={h}>
            {t.sequence} · {totalMinutes(lesson)} {t.minutes}
          </h2>
          <table className="w-full border-collapse">
            <tbody>
              {lesson.teachingSequence.map((s) => (
                <tr key={s.id} className="align-top">
                  <th scope="row" className="w-24 border-b border-line py-0.5 pr-2 text-left">
                    {s.name} · {s.minutes}′
                  </th>
                  <td className="border-b border-line py-0.5">{s.studentActions[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {lesson.adapted && lesson.adapted.length > 0 && <p className="mt-1" data-adapted-print><strong>{PLAN_TEXT[lang].final.added}:</strong> {lesson.adapted.join(" ")}</p>}
        </section>

        <section className="col-span-2">
          <h2 className={h}>{t.esd}</h2>
          <p>
            {[
              ...lesson.esdCompetencies.map((e) => `${competencyName(e.id, lang)} (${stageName(lesson, e.stageId)})`),
              ...lesson.esdSdgAlignment.sdgs.map((x) => `SDG ${x.target}`),
            ].join(" · ")}
          </p>
          {!lesson.adapted && <p className="italic">{lesson.scienceBridge}</p>}
        </section>

        <section className="col-span-2">
          <h2 className={h}>{t.materials}</h2>
          <ul className="list-disc columns-2 gap-x-5 pl-4">
            {lesson.materialsPreparation.materials.map((m, mIndex) => (
              <li key={mIndex}>{m}</li>
            ))}
          </ul>
        </section>

        <section className="col-span-2">
          <h2 className={h}>{t.assessmentOverview}</h2>
          <p>{lesson.formativeAssessment.map((f) => `${stageName(lesson, f.stageId)}: ${f.method}`).join(" · ")}</p>
          <p>
            {t.rubric}: {lesson.rubric.criteria.map((c) => c.criterion).join(" · ")}. {t.prepTime}: {lesson.estimatedPreparationMinutes} {t.minutes} ({t.estimate})
          </p>
        </section>

        <section className="col-span-2">
          <h2 className={h}>{t.safety}</h2>
          <p>{lesson.materialsPreparation.safety.join(" ")}</p>
        </section>
      </div>
    </div>
  );
}
