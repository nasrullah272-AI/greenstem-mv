import type { Lang } from "@/lib/i18n";
import { DETECTIVES } from "@/lib/i18n/detectives";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { InstrumentPhoto } from "./Photo";
import ThermalPicture from "./ThermalPicture";

/** Thermal Detectives: one optional card that ties the specialist kit to the lesson and to sustainability competencies. Prints on its own when open. */
export default function ActivityCard({ lang }: { lang: Lang }) {
  const c = DETECTIVES[lang];
  return (
    <details id="activity" className="scroll-mt-4 rounded-lg border-[1.5px] border-[#7fb5b9] bg-white print:border-0" data-activity>
      <summary className="flex min-h-16 cursor-pointer flex-wrap items-center gap-4 p-4 print:list-none">
        <InstrumentPhoto lang={lang} name="camera" className="w-20" />
        <span className="flex-1">
          <span className="block text-sm font-bold text-leaf">{c.kind}</span>
          <span className="block text-xl font-bold">{c.title}</span>
        </span>
        <span className="font-semibold text-leaf underline print:hidden">{c.open}</span>
      </summary>
      <div className="flex flex-col gap-5 border-t border-line p-5 text-sm print:p-0 print:pt-3">
        <p role="note" className="rounded-lg bg-sun-soft p-3 text-sun-ink">
          {c.draft}
        </p>
        <div>
          <h3 className="font-sans text-sm font-bold text-leaf">{c.questionTitle}</h3>
          <p className="text-lg font-bold">{c.question}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {c.parts.map((p, i) => {
            const Tag = i === 1 ? "ol" : "ul";
            return (
              <div key={p.title} className={`print:break-inside-avoid ${i === 1 ? "md:row-span-2" : ""}`}>
                <h3 className="mb-1 font-sans text-sm font-bold text-leaf">{p.title}</h3>
                <Tag className={`flex flex-col gap-1 pl-5 ${i === 1 ? "list-decimal" : "list-disc"}`}>
                  {p.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </Tag>
              </div>
            );
          })}
          <div className="print:break-inside-avoid">
            <h3 className="mb-1 font-sans text-sm font-bold text-leaf">{c.esdTitle}</h3>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {c.esd.map((g) => (
                <li key={g.competency}>
                  <strong>{PBD_TEXT[lang].competencies[g.competency]}:</strong> {g.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ThermalPicture p={c.picture} />
        <div className="print:break-before-page">
          <h3 className="mb-2 font-sans text-sm font-bold text-leaf">{c.recordTitle}</h3>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={c.recordTitle}>
            <table className="w-full min-w-[40rem] border-collapse print:min-w-0">
              <thead>
                <tr>
                  {c.columns.map((x) => (
                    <th key={x} scope="col" className="border border-edge p-2 text-left">
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Four surfaces, measured at two times. */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
                  <tr key={r}>
                    {c.columns.map((x) => (
                      <td key={x} className="h-10 border border-edge print:h-7" />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-1 text-muted">{c.recordNote}</p>
        </div>
        <div className="print:break-inside-avoid">
          <h3 className="mb-2 font-sans text-sm font-bold text-leaf">{c.answersTitle}</h3>
          {c.answers.map((x) => (
            <div key={x} className="mb-3">
              <p className="font-semibold">{x}</p>
              <div aria-hidden="true" className="h-8 border-b border-edge print:h-7" />
              <div aria-hidden="true" className="h-8 border-b border-edge print:h-7" />
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
