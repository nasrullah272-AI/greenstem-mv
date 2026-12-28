"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { FLAGS, PILOT_GROUPS, problemsIn, TRIAL, type PilotData, type PilotField } from "@/lib/performance";
import { outline, primary, quiet } from "./ui";

const FIELDS = PILOT_GROUPS.flatMap((g) => [...g.fields]) as PilotField[];
const EMPTY = Object.fromEntries(FIELDS.map((f) => [f, ""])) as Record<PilotField, string>;
const texts = (d: PilotData) => Object.fromEntries(FIELDS.map((f) => [f, d[f] === undefined ? "" : String(d[f])])) as Record<PilotField, string>;

/**
 * The one way in for programme evidence, tried out with invented totals. It holds counts for the whole programme only,
 * in this tab's memory, and it never touches the simulator's assumptions.
 */
export default function PilotDataForm({ lang, data, onApply, onClose }: { lang: Lang; data: PilotData | null; onApply: (d: PilotData | null) => void; onClose: () => void }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.data;
  const [values, setValues] = useState(data ? texts(data) : EMPTY);
  const [checked, setChecked] = useState(false);
  const parsed = Object.fromEntries(FIELDS.map((f) => [f, values[f] === "" ? undefined : /^-?\d+$/.test(values[f]) ? Number(values[f]) : NaN])) as PilotData;
  const problems = problemsIn(parsed);
  const apply = () => {
    setChecked(true);
    const first = FIELDS.every((f) => values[f] === "") ? FIELDS[0] : FIELDS.find((f) => problems[f]);
    if (first) document.getElementById(`pilot-${first}`)?.focus();
    else onApply(parsed);
  };
  return (
    <section aria-labelledby="data-title" className="flex flex-col gap-6" data-pilot-form>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h2 id="data-title" className="text-3xl">{t.title}</h2>
          <p className="mt-1 text-lg text-muted">{t.intro}</p>
        </div>
        <button type="button" onClick={onClose} className={quiet} data-close-form>{t.close}</button>
      </div>
      <p className="border-l-8 border-gold bg-sun-soft px-5 py-3 font-semibold text-sun-ink">{w.perf.trialLabel} {t.privacy}</p>
      <p className="font-semibold">{t.blank}</p>
      {checked && FIELDS.every((f) => values[f] === "") && <p role="alert" className="font-semibold text-red-800" data-form-empty>{t.empty}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setValues(texts(TRIAL))} className={outline} data-fill>{t.fill}</button>
        {data && <button type="button" onClick={() => onApply(null)} className={quiet} data-clear>{t.clear}</button>}
      </div>
      {PILOT_GROUPS.map((g) => (
        <fieldset key={g.id} className="border-t-2 border-ink pt-3" data-group={g.id}>
          <legend className="float-left w-full text-xl font-bold">{t.groups[g.id]}</legend>
          <p className="clear-both text-sm text-muted">{w.perf.head.reporter}: {w.reporters[g.reporter]}</p>
          <div className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {g.fields.map((f) => {
              const p = problems[f];
              const show = Boolean(p) && (checked || values[f] !== "");
              return (
                <div key={f} className="flex flex-col">
                  <label htmlFor={`pilot-${f}`} className="mb-1 text-sm font-semibold">{t.fields[f]}</label>
                  {FLAGS.includes(f) ? (
                    <select id={`pilot-${f}`} value={values[f]} onChange={(e) => setValues({ ...values, [f]: e.target.value })} className="mt-auto min-h-11 border-[1.5px] border-edge bg-white px-3">
                      <option value="">{t.unreported}</option><option value="1">{t.yes}</option><option value="0">{t.no}</option>
                    </select>
                  ) : <input id={`pilot-${f}`} inputMode="numeric" autoComplete="off" value={values[f]} aria-invalid={show || undefined} aria-describedby={show ? `pilot-${f}-problem` : undefined} onChange={(e) => setValues({ ...values, [f]: e.target.value.trim() })} className="mt-auto min-h-11 border-[1.5px] border-edge bg-white px-3 tabular-nums aria-[invalid=true]:border-red-700" />}
                  {show && <p id={`pilot-${f}-problem`} className="mt-0.5 text-sm font-semibold text-red-800">{p === "number" ? t.whole : format(t.over, { field: t.fields[p as PilotField] })}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <button type="button" onClick={apply} className={`${primary} w-fit`} data-apply>{t.apply}</button>
    </section>
  );
}
