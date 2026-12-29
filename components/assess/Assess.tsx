"use client";

import { useState } from "react";
import { evidenceOf, type Picks } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { ASSESS_TEXT } from "@/lib/i18n/assess";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { TPS } from "@/lib/pbd";
import { NAME_MAX, summarise, type PbdRecord, type Student, type Tp } from "@/lib/pbd-record";
import IntegratedRubric from "../toolkit/IntegratedRubric";
import { change, setOpen } from "./store";
import TpChart from "./TpChart";

const field = "mt-1 min-h-11 w-full border-[1.5px] border-edge bg-white px-3 font-semibold";

/** One table: a student, six TP buttons, an optional note. The rubric for the TP just read or chosen stays beside it. */
export default function Assess({ lang, record: r, cut, picks, onReport }: { lang: Lang; record: PbdRecord; cut: number; picks: Picks; onReport: () => void }) {
  const t = ASSESS_TEXT[lang];
  const [reading, setReading] = useState<Tp>(4);
  const s = summarise(r.students);
  const set = (i: number, value: Partial<Student>) => change({ students: r.students.map((x, n) => (n === i ? { ...x, ...value } : x)) });
  const rubric = PBD_TEXT[lang].rubric;
  const evidence = evidenceOf(picks, lang);
  return (
    <div data-assess>
      {r.example && <p className="mb-4 w-fit bg-sun-soft px-3 py-1.5 font-bold text-sun-ink" data-example-label>{t.exampleLabel}</p>}
      {cut > 0 && <p role="alert" className="mb-4 font-semibold text-red-800" data-cut>{format(t.cut, { n: cut })}</p>}
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <label className="font-bold">{t.school}<input className={field} value={r.school} maxLength={120} onChange={(e) => change({ school: e.target.value })} data-school /></label>
        <label className="font-bold">{t.className}<input className={field} value={r.className} maxLength={60} onChange={(e) => change({ className: e.target.value })} data-class-name /></label>
        <label className="font-bold">{t.date}<input type="date" className={field} value={r.date} onChange={(e) => e.target.value && change({ date: e.target.value })} data-date /></label>
      </div>
      <div className="mt-6 grid items-start gap-7 lg:grid-cols-[1fr_21rem]">
        <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1" aria-label={t.rubric}>
          <div className="border-t-[6px] border-teal bg-white p-4" data-rubric-side>
            <h2 className="text-xl">{t.rubric}</h2>
            <div role="group" aria-label={t.pick} className="mt-2 grid grid-cols-6 gap-1">
              {TPS.map((n) => <button key={n} type="button" aria-pressed={reading === n} onClick={() => setReading(n)} className={`min-h-11 font-bold ${reading === n ? "bg-brand text-white" : "bg-paper hover:bg-brand-soft"}`} data-read={n}>TP{n}</button>)}
            </div>
            <div aria-live="polite" data-reading={reading}>
              <p className="mt-3 text-sm font-bold text-muted">{t.mastery}</p>
              <p>{rubric.rows[reading][0]}</p>
              <p className="mt-2.5 text-sm font-bold text-leaf">{t.esd}</p>
              <p>{rubric.rows[reading][1]}</p>
            </div>
            <p className="mt-3 border-t border-line pt-2 text-sm text-muted">{t.judgement}</p>
          </div>
          <div className="mt-4 bg-white p-4" data-summary>
            <h2 className="text-xl">{t.summary}</h2>
            <p className="font-semibold" role="status" data-assessed>{format(t.assessed, { n: s.assessed, total: s.total })}</p>
            <TpChart lang={lang} students={r.students} />
          </div>
        </aside>
        <div className="lg:col-start-1 lg:row-start-1">
          <table className="w-full border-collapse bg-white max-sm:block" data-class-table>
            <thead className="max-sm:sr-only">
              <tr className="bg-brand text-left text-white"><th scope="col" className="px-3 py-2.5">{t.name}</th><th scope="col" className="px-2 py-2.5">{t.tp}</th><th scope="col" className="px-3 py-2.5">{t.note}</th></tr>
            </thead>
            <tbody className="max-sm:block">
              {r.students.map((x, i) => (
                <tr key={i} className="border-b border-line max-sm:grid max-sm:gap-1.5 max-sm:p-3" data-student={i} data-tp={x.tp ?? ""}>
                  <th scope="row" className="w-full px-3 py-1.5 text-left font-semibold max-sm:p-0"><span className="mr-2 inline-block w-5 text-sm font-normal text-muted">{i + 1}</span>{x.name.slice(0, NAME_MAX)}</th>
                  <td className="whitespace-nowrap px-2 py-1.5 max-sm:p-0">
                    <div role="group" aria-label={`${t.tp}: ${x.name}`} className="grid w-max grid-cols-[repeat(6,2.7rem)] gap-1 max-sm:w-full max-sm:grid-cols-6">
                      {TPS.map((n) => (
                        <button key={n} type="button" aria-pressed={x.tp === n} aria-label={format(t.set, { n, name: x.name })} onClick={() => { set(i, { tp: x.tp === n ? null : n }); setReading(n); }} className={`min-h-11 font-bold ${x.tp === n ? "bg-teal text-white" : "border border-line bg-white text-muted hover:border-teal hover:text-ink"}`} data-set={n}>{x.tp === n ? `TP${n}` : n}</button>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-1.5 max-sm:p-0"><input aria-label={`${t.note}: ${x.name}`} value={x.note} maxLength={160} placeholder={t.note.split(" ")[0]} onChange={(e) => set(i, { note: e.target.value })} className="min-h-11 w-36 max-sm:w-full border-b border-line bg-transparent px-1 focus:border-teal" /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={() => setOpen(null)} className="mt-3 min-h-11 font-semibold text-muted underline" data-change-class>{t.change}</button>
          {evidence.length > 0 && (
            <details className="border-t border-line" data-plan-evidence>
              <summary className="min-h-12 cursor-pointer py-3 font-bold text-leaf underline">{t.evidence}</summary>
              <dl className="pb-3">{evidence.map((e) => <div key={e.id} className="border-t border-line py-2" data-evidence-for={e.id}><dt className="font-bold">{e.name}</dt><dd>{e.look}</dd></div>)}</dl>
            </details>
          )}
          <details className="border-y border-line" data-guide-table>
            <summary className="min-h-12 cursor-pointer py-3 font-bold text-leaf underline">{t.rubricFull}</summary>
            <div className="overflow-x-auto pb-4" tabIndex={0} role="region" aria-label={rubric.title}><IntegratedRubric lang={lang} /></div>
          </details>
        </div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-6 mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 border-t-2 border-ink bg-white px-6 py-3">
        <button type="button" onClick={onReport} className="min-h-14 bg-teal px-8 text-lg font-bold text-white hover:bg-teal-deep max-sm:w-full" data-primary data-next>{t.next}</button>
        <span className="font-semibold text-muted max-sm:hidden">{format(t.assessed, { n: s.assessed, total: s.total })}</span>
      </div>
    </div>
  );
}
