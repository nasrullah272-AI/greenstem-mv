import type { Dictionary } from "@/lib/i18n";
import type { StudentWorksheet as Sheet } from "@/lib/results";
import { GivenRecords } from "./ProgrammeCard";
import AnswerSpace from "./AnswerSpace";
import Visual from "./Visual";

/**
 * The student worksheet. It receives only studentWorksheet(lesson), which is
 * built from the worksheet field alone, so answers cannot appear here (SPEC 5).
 */
export default function StudentWorksheet({
  sheet,
  t,
  formLabel,
}: {
  sheet: Sheet;
  t: Dictionary["results"];
  formLabel: string;
}) {
  return (
    <article className="rounded-md border border-line bg-white p-8 shadow-[0_1px_2px_rgb(14_42_28/0.08),0_8px_24px_-12px_rgb(14_42_28/0.2)] print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <h3 className="text-xl font-semibold">{sheet.title}</h3>
      <p className="text-sm text-muted">
        {formLabel} {sheet.subtitle.form} · {sheet.subtitle.topic}
      </p>
      <p className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <span>
          {t.name}: <span className="inline-block w-48 border-b border-ink" />
        </span>
        <span>
          {t.className}: <span className="inline-block w-32 border-b border-ink" />
        </span>
      </p>
      <ul className="mt-4 list-disc pl-5 text-sm">
        {sheet.instructions.map((x, xIndex) => (
          <li key={xIndex}>{x}</li>
        ))}
      </ul>
      {sheet.sections.map((s, sIndex) => (
        <section key={sIndex} className={`mt-5 ${s.space ? "print:break-inside-avoid" : ""}`}>
          <h4 className="font-semibold print:break-after-avoid">{s.heading}</h4>
          <GivenRecords records={s.records} />
          {s.picture && <Visual name={s.picture} t={t} look="print" className="mt-2 max-w-md" />}
          {s.prompts.map((p, pIndex) => (
            <div key={pIndex} className="mt-2">
              <p className="text-sm">{p}</p>
              {!s.space && (
                <div aria-hidden="true" className="mt-1 flex flex-col">
                  {Array.from({ length: Math.min(s.responseLines, 8) }, (_, i) => (
                    <span key={i} className="h-7 border-b border-line" />
                  ))}
                </div>
              )}
            </div>
          ))}
          {s.space && <AnswerSpace space={s.space} t={t} />}
        </section>
      ))}
    </article>
  );
}
