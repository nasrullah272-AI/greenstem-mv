import type { Dictionary } from "@/lib/i18n";
import { optionStatus, studentWorksheet } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import StudentWorksheet from "./StudentWorksheet";
import { Badge, Card, List } from "./ui";

// Follows mockups/decision-worksheet.html. Teacher answers are NOT shown on this tab.
export default function DecisionWorksheetTab({
  lesson,
  t,
  formLabel,
}: {
  lesson: Lesson;
  t: Dictionary["results"];
  formLabel: string;
}) {
  const d = lesson.decisionMaking;
  return (
    <div className="flex flex-col gap-4">
      <Card title={t.decisionTask}>
        <p className="text-lg font-semibold">{d.question}</p>
        <p className="mt-2 text-sm">{d.context}</p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="mb-2 text-left text-xs font-semibold text-muted">{t.options}</caption>
            <thead>
              <tr className="text-left">
                <th scope="col" className="border-b border-line p-2">{t.option}</th>
                <th scope="col" className="border-b border-line p-2">{t.dimensions.environmental}</th>
                <th scope="col" className="border-b border-line p-2">{t.dimensions.social}</th>
                <th scope="col" className="border-b border-line p-2">{t.dimensions.economic}</th>
              </tr>
            </thead>
            <tbody>
              {d.options.map((o, oIndex) => {
                const status = optionStatus(lesson, o);
                return (
                <tr key={oIndex} className="align-top">
                  <th scope="row" className="border-b border-line p-2 text-left font-semibold">
                    {o.name}
                    {status && (
                      <span className="mt-1 block font-normal">
                        <Badge tone={status === "model_test" ? "brand" : "sample"}>{t.challenge.status[status]}</Badge>
                      </span>
                    )}
                  </th>
                  <td className="border-b border-line p-2">{o.environmental}</td>
                  <td className="border-b border-line p-2">{o.social}</td>
                  <td className="border-b border-line p-2">{o.economic}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {lesson.challenge && <p className="mt-2 text-sm text-muted">{t.challenge.evidenceNote}</p>}

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-muted">{t.evidence}</p>
            <List items={d.evidenceRequired} className="text-sm" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">{t.systemsQuestion}</p>
            <p className="text-sm">{d.systemsOrFutureQuestion}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">{t.actionReflection}</p>
            <p className="text-sm">{d.actionOrReflection}</p>
          </div>
        </div>

        <p className="mt-4 rounded-lg bg-brand-soft p-3 text-sm">
          <strong>{t.scienceFirst}</strong> {lesson.scienceBridge}
        </p>
        <p className="mt-2 rounded-lg bg-paper p-3 text-sm">
          <strong>{t.teacherNoteTitle}</strong> {t.teacherNote}
        </p>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand">{t.worksheet}</h2>
        <Badge>{t.studentView}</Badge>
      </div>
      <StudentWorksheet sheet={studentWorksheet(lesson)} t={t} formLabel={formLabel} />
    </div>
  );
}
