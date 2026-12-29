"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { ASSESS_TEXT } from "@/lib/i18n/assess";
import { saveRecord, summarise, toCsv, type PbdRecord } from "@/lib/pbd-record";
import { change, setOpen } from "./store";
import TpChart from "./TpChart";

/** The student performance report: on screen as it prints. It is a classroom record, not an official form. */
export default function Report({ lang, record: r, saved, onBack }: { lang: Lang; record: PbdRecord; saved: boolean; onBack: () => void }) {
  const t = ASSESS_TEXT[lang];
  const [failed, setFailed] = useState(false);
  const s = summarise(r.students);
  const date = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ms-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(r.date));
  const facts: [string, string][] = [[t.school, r.school || "–"], [t.className, r.className || "–"], [t.subject, r.subject], [t.topic, r.topic], [t.date, date]];
  const save = () => {
    const ok = saveRecord(r);
    setFailed(!ok);
    if (ok) setOpen({ record: r, saved: true });
  };
  const exportCsv = () => {
    const text = toCsv(r, { head: [t.no, t.name, "TP", t.note], facts: [...(r.example ? [[t.exampleLabel, ""] as [string, string]] : []), ...facts, ...(r.remarks ? [[t.remarks, r.remarks] as [string, string]] : [])] });
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${t.file}-${(r.className || "kelas").replace(/[^\p{L}\p{N}]+/gu, "-")}-${r.date}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  const second = "min-h-12 border-2 border-brand bg-white px-5 font-bold text-brand hover:bg-brand-soft";
  return (
    <div data-report>
      <button type="button" onClick={onBack} className="mb-3 min-h-11 font-semibold text-leaf underline print:hidden" data-back-to-assess>← {t.back}</button>
      <article className="bg-white p-6 sm:p-9 print:p-0 print:text-[10.5pt]" data-report-page>
        <header className="border-b-4 border-teal pb-3">
          <p className="font-bold text-leaf">GreenSTEM · PBD–ESD</p>
          <h1 className="text-3xl print:text-2xl">{t.report}</h1>
          {r.example && <p className="mt-1 font-bold text-ochre" data-example-label>{t.exampleLabel}</p>}
        </header>
        <div className="mt-4 grid gap-x-12 gap-y-5 md:grid-cols-2 print:grid-cols-2">
          <dl>
            {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[10rem_1fr] gap-3 border-b border-line py-1.5 print:grid-cols-[8rem_1fr] print:py-1"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>)}
          </dl>
          <div>
            <p className="font-bold" data-assessed>{format(t.assessed, { n: s.assessed, total: s.total })}</p>
            <p className="text-sm text-muted">{t.chart}</p>
            <TpChart lang={lang} students={r.students} />
          </div>
        </div>
        <h2 className="mt-6 font-sans text-lg font-bold print:mt-4">{t.records}</h2>
        <div className="mt-1 gap-x-10 md:columns-2 print:columns-2">
          <ol className="border-t border-line">
            {r.students.map((x, i) => (
              <li key={i} className="grid break-inside-avoid grid-cols-[2rem_1fr_auto] items-baseline gap-x-2 border-b border-line py-1 print:py-[1.5pt]" data-report-student>
                <span className="text-muted">{i + 1}</span>
                <span>{x.name}{x.note && <span className="block text-sm text-muted">{x.note}</span>}</span>
                <strong className={x.tp ? "" : "font-normal text-muted"}>{x.tp ? `TP${x.tp}` : t.unassessed}</strong>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 break-inside-avoid print:mt-4">
          <label htmlFor="remarks" className={`font-bold ${r.remarks ? "" : "print:hidden"}`}>{t.remarks}</label>
          <textarea id="remarks" rows={2} maxLength={600} value={r.remarks} placeholder={t.remarksHint} onChange={(e) => change({ remarks: e.target.value })} className="mt-1 block w-full border-[1.5px] border-edge p-3 print:hidden" />
          <p className="hidden whitespace-pre-line print:block">{r.remarks}</p>
        </div>
        <p className="mt-5 border-t border-line pt-2 text-sm text-muted print:mt-3" data-report-foot>{t.foot}</p>
      </article>
      <div className="sticky bottom-0 z-10 -mx-6 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-2 border-ink bg-white px-6 py-3 print:hidden">
        <button type="button" onClick={() => window.print()} className="min-h-14 bg-teal px-7 text-lg font-bold text-white hover:bg-teal-deep max-sm:w-full" data-primary data-print-report>{t.print}</button>
        <button type="button" onClick={save} className={second} data-save-record>{t.save}</button>
        <button type="button" onClick={exportCsv} className={second} data-export-record>{t.export}</button>
        <span role="status" className={`font-semibold ${saved ? "text-leaf" : "text-muted"}`} data-saved={saved}>{saved ? `✓ ${t.savedNow}` : t.notSaved}</span>
        {failed && <p role="alert" className="w-full font-semibold text-red-800">{t.failed}</p>}
      </div>
    </div>
  );
}
