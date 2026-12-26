import type { Dictionary } from "@/lib/i18n";
import { stageName } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import { Badge, Card } from "./ui";

// Follows mockups/assessment.html. Teacher answers live here only, never on the worksheet.
export function RubricCard({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  const isSample = lesson.curriculum.validationStatus === "sample";
  return (
    <Card title={t.rubric} long>
      <p className="text-sm text-muted">{t.pbdNote}</p>
      {isSample && (
        <p className="mt-2">
          <Badge tone="sample">{t.sampleDescriptors}</Badge>
        </p>
      )}
      {lesson.rubric.criteria.map((c, cIndex) => (
        <div key={cIndex} className="mt-4 overflow-x-auto print:break-inside-avoid print:overflow-visible">
          <table className="w-full border-collapse text-sm">
            <caption className="mb-2 text-left font-semibold">{c.criterion}</caption>
            <thead>
              <tr className="text-left">
                <th scope="col" className="w-20 border-b border-line p-2">{t.level}</th>
                <th scope="col" className="border-b border-line p-2">{t.lookFor}</th>
              </tr>
            </thead>
            <tbody>
              {c.levels.map((l, lIndex) => (
                <tr key={lIndex} className="align-top">
                  <th scope="row" className="border-b border-line p-2 text-left">{l.level}</th>
                  <td className="border-b border-line p-2">{l.descriptor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </Card>
  );
}

export function FormativeCard({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  return (
    <Card title={t.formative}>
      <ul className="flex flex-col gap-2 text-sm">
        {lesson.formativeAssessment.map((f, fIndex) => (
          <li key={fIndex}>
            <strong>{stageName(lesson, f.stageId)}</strong> · {f.method}. {t.lookFor}: {f.lookFor}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Teacher answers. Shown on the Assessment tab and printed on their own, never with the worksheet. */
export function AnswersCard({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  return (
    <Card
      title={
        <span className="flex flex-wrap items-center gap-2">
          {t.answers} <Badge tone="sample">{t.teacherOnly}</Badge>
        </span>
      }
    >
      <ol className="flex flex-col gap-3 text-sm">
        {lesson.teacherAnswers.map((a, i) => (
          <li key={a.prompt + i} className="rounded-lg bg-paper p-3 print:break-inside-avoid">
            <p className="font-medium">
              {i + 1}. {a.prompt}
            </p>
            <p className="mt-1">
              <strong>{t.answer}:</strong> {a.answer}
            </p>
            <p className="mt-1 text-muted">
              <strong className="text-ink">{t.reasoning}:</strong> {a.reasoning}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export default function AssessmentTab({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  return (
    <div className="flex flex-col gap-4">
      <RubricCard lesson={lesson} t={t} />
      <FormativeCard lesson={lesson} t={t} />
      <AnswersCard lesson={lesson} t={t} />
    </div>
  );
}
