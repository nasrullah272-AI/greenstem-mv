import { DOMAINS, EVIDENCE, OCCASIONS, resultOf, SCORES, stateOf, type Evidence, type StudentRecord } from "@/lib/gsca";
import type { Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";
import { TOOLKIT_TEXT } from "@/lib/i18n/toolkit";

const cell = "border border-[#8fa3ad] px-1.5 py-1 align-middle";

/** The printed student form. The page, the PDF and the showcase draw the same one; a record fills it in like a pen. */
export default function PaperForm({ lang, record, notes = true }: { lang: Lang; record?: StudentRecord; notes?: boolean }) {
  const t = TOOLKIT_TEXT[lang].form;
  const g = GSCA_TEXT[lang];
  const pen = "font-bold text-[#1d4ed8]";
  return (
    <div className="bg-white text-[0.78rem] leading-snug text-ink" data-paper-form={record?.id ?? "blank"}>
      <p className="font-display text-xl font-semibold">{t.title}</p>
      <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2">
        {([[`${t.code} (${t.codeNote})`, record?.id], [t.className, null], [t.lesson, record ? "Cool School" : null], [t.date, null]] as const).map(([k, v]) => (
          <div key={k} className="flex items-end gap-2">
            <dt>{k}</dt>
            <dd className={`min-h-5 flex-1 border-b border-ink ${pen}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-3 w-full border-collapse">
        <thead>
          <tr className="bg-[#eef3f2] text-left">
            <th scope="col" className={`${cell} w-[21%]`}>{t.domain}</th>
            <th scope="col" className={cell}>{t.when}</th>
            <th scope="col" className={`${cell} w-[31%]`}>{t.score}</th>
            <th scope="col" className={cell}>{t.evidence}</th>
          </tr>
        </thead>
        <tbody>
          {DOMAINS.map((d) =>
            OCCASIONS.map((o) => {
              const m = record?.[o][d];
              const gap = m ? stateOf(m) === "noEvidence" : false;
              return (
                <tr key={d + o} className={gap ? "bg-sun-soft" : undefined} data-row={`${d}-${o}`} data-gap={gap || undefined}>
                  {o === "pre" && <th scope="rowgroup" rowSpan={2} className={`${cell} bg-white text-left`}>{g.domains[d].short}</th>}
                  <th scope="row" className={`${cell} text-left font-normal`}>{g.occasions[o]}</th>
                  <td className={cell}>
                    <span className="flex justify-between gap-0.5">
                      {[...SCORES, null].map((s) => (
                        <span key={String(s)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${m && m.score === s ? `border-2 border-[#1d4ed8] ${pen}` : "border border-transparent"}`}>{s ?? "–"}</span>
                      ))}
                    </span>
                  </td>
                  <td className={cell}>
                    <span className="flex flex-wrap gap-x-3">
                      {(EVIDENCE[d] as readonly Evidence[]).map((e) => (
                        <span key={e} className="flex items-center gap-1">
                          <span className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-ink ${pen}`}>{m?.evidence.includes(e) ? "✓" : ""}</span>
                          {g.evidence[e]}
                        </span>
                      ))}
                    </span>
                  </td>
                </tr>
              );
            }),
          )}
        </tbody>
      </table>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-8 gap-y-1">
        <strong>{t.total}</strong>
        {OCCASIONS.map((o) => (
          <span key={o} className="flex items-end gap-2" data-paper-total={o}>
            {g.occasions[o]}
            <span className={`inline-block min-h-5 w-14 border-b border-ink text-center text-base ${pen}`}>{record ? resultOf(record[o]).total : null}</span>
          </span>
        ))}
      </div>
      <p className="mt-1.5 font-semibold">{t.rule}</p>
      {notes && (
        <>
          <p>{t.zero} {t.dash}</p>
          {[t.notes, t.focus].map((x, i) => (
            <div key={x} className="mt-3">
              <p className="font-semibold">{x}</p>
              {Array.from({ length: i ? 1 : 3 }, (_, n) => <div key={n} className="h-7 border-b border-[#8fa3ad]" />)}
            </div>
          ))}
        </>
      )}
      <p className="mt-3 text-[0.68rem] text-muted">{t.foot}</p>
    </div>
  );
}
