"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { ASSESS_TEXT } from "@/lib/i18n/assess";
import { deleteRecord, exampleStudents, loadRecords, readNames, type PbdRecord, type Student } from "@/lib/pbd-record";
import { setOpen } from "./store";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Three ways to begin: the invented class, names typed or pasted, or a CSV file read on this device. */
export default function ClassStart({ lang, topic, form }: { lang: Lang; topic: string; form: number | null }) {
  const t = ASSESS_TEXT[lang];
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [records, setRecords] = useState<PbdRecord[]>([]);
  // Read after the first drawing: the server cannot see this device.
  useEffect(() => { const timer = setTimeout(() => setRecords(loadRecords())); return () => clearTimeout(timer); }, []);
  const begin = (students: Student[], example: boolean, cut = 0) =>
    setOpen({ record: { id: crypto.randomUUID(), example, school: example ? "SMK Contoh GreenSTEM" : "", className: example ? "2 Amanah" : "", subject: `${t.science}${form ? `, ${lang === "ms" ? "Tingkatan" : "Form"} ${form}` : ""}`, topic, date: today(), remarks: "", students }, saved: false, cut });
  const take = (source: string) => {
    const { names, cut } = readNames(source);
    if (!names.length) return setProblem(t.none);
    begin(names.map((name) => ({ name, tp: null, note: "" })), false, cut);
  };
  const box = "border-t-[6px] bg-white p-5";
  return (
    <section aria-labelledby="class-title" data-class-start>
      <h2 id="class-title" className="text-3xl">{t.startTitle}</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className={`${box} border-teal`}>
          <p className="text-lg">{t.exampleText}</p>
          <button type="button" onClick={() => begin(exampleStudents(), true)} className="mt-4 min-h-14 w-full bg-teal px-6 text-lg font-bold text-white hover:bg-teal-deep" data-primary data-example-class>{t.example}</button>
        </div>
        <div className={`${box} border-edge`}>
          <label htmlFor="names" className="font-bold">{t.paste}</label>
          <textarea id="names" rows={4} value={text} onChange={(e) => { setText(e.target.value); setProblem(null); }} placeholder={t.pasteHint} autoComplete="off" spellCheck={false} className="mt-1.5 block w-full border-[1.5px] border-edge bg-white p-3" aria-describedby="names-privacy" />
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={() => take(text)} className="min-h-12 border-2 border-brand px-5 font-bold text-brand hover:bg-brand-soft" data-use-names>{t.use}</button>
            <label className="inline-flex min-h-12 cursor-pointer items-center font-semibold text-leaf underline focus-within:outline focus-within:outline-3 focus-within:outline-leaf">
              {t.csv}
              <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" data-csv onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) take(f.size > 200_000 ? "" : await f.text()); }} />
            </label>
            <span className="text-sm text-muted">{t.csvText}</span>
          </div>
          {problem && <p role="alert" className="mt-2 font-semibold text-red-800">{problem}</p>}
        </div>
      </div>
      <p id="names-privacy" className="mt-3 text-muted" data-privacy>{t.privacy}</p>
      {records.length > 0 && (
        <div className="mt-6" data-records>
          <h3 className="font-sans text-lg font-bold">{t.saved}</h3>
          <ul className="mt-1 border-t border-line">
            {records.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-6 border-b border-line py-1.5">
                <span className="min-w-52 flex-1"><strong>{r.className || "–"}</strong> · {r.topic} · {r.date} · {r.students.length} {t.students}</span>
                <button type="button" onClick={() => setOpen({ record: r, saved: true })} className="min-h-11 font-bold text-leaf underline" data-open-record>{t.open}</button>
                <button type="button" onClick={() => { deleteRecord(r.id); setRecords(loadRecords()); }} className="min-h-11 font-semibold text-red-800 underline" data-delete-record>{t.remove}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
