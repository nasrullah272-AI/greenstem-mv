"use client";

import { useState } from "react";
import { changeOf, DOMAINS, EVIDENCE, nextFocus, OCCASIONS, resultOf, SCORES, stateOf, withMark, type Evidence, type Mark, type Occasion, type StudentRecord } from "@/lib/gsca";
import { format, type Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import DotRow, { Legend, signed } from "./DotRow";
import { chipClass } from "./fields";
import { Badge, Card } from "./results/ui";

/** One invented student: the profile, then the rubric for each domain with the evidence behind the score. */
export default function StudentAssessment({ lang, record, records, onChange }: { lang: Lang; record: StudentRecord; records: StudentRecord[]; onChange: (r: StudentRecord[]) => void }) {
  const g = GSCA_TEXT[lang];
  const t = g.student;
  const [occasion, setOccasion] = useState<Occasion>("post");
  const a = record[occasion];
  const result = resultOf(a);
  const change = changeOf(record);
  const w = TEACHER_TEXT[lang];
  const focus = nextFocus(record.post);
  const set = (d: (typeof DOMAINS)[number], value: Mark) => onChange(withMark(records, record.id, occasion, d, value));
  return (
    <div className="flex min-w-0 flex-col gap-4" data-assessment={record.id}>
      <Card title={`${format(t.title, { id: record.id })} · ${t.profile}`}>
        <Legend lang={lang} />
        <div className="flex flex-col gap-3">
          {DOMAINS.map((d) => {
            const v = (o: Occasion) => (stateOf(record[o][d]) === "assessed" ? record[o][d].score : null);
            return <DotRow key={d} name={g.domains[d].short} pre={v("pre")} post={v("post")} text={g.occasions} missing={g.states.missing.toLowerCase()} />;
          })}
        </div>
        <p className="mt-4 text-lg font-bold" role="status" data-student-change>
          {change === null ? t.noChange : format(t.changeText, { change: signed(change) })}
        </p>
        <div className="mt-3 border-t border-line pt-3" data-next-focus>
          <p className="text-sm font-semibold text-muted">{w.focus}</p>
          <p className="text-lg font-bold">{!resultOf(record.post).complete ? w.focusNone : focus.length ? focus.map((d) => g.domains[d].short).join(", ") : w.focusTop}</p>
          <p className="text-sm text-muted">{w.focusNote}</p>
        </div>
      </Card>

      <Card title={t.occasion}>
        <div className="flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label={t.occasion} className="flex gap-2">
            {OCCASIONS.map((o) => (
              <label key={o} className="cursor-pointer">
                <input type="radio" name="occasion" value={o} checked={occasion === o} onChange={() => setOccasion(o)} className="peer sr-only" />
                <span className={chipClass}>{g.occasions[o]}</span>
              </label>
            ))}
          </div>
          <p className="font-semibold" role="status" data-total>
            {result.complete
              ? format(t.total, { total: result.total!, percent: Math.round(result.percent!) })
              : `${t.noTotal}. ${format(t.missing, { domains: result.open.map((d) => g.domains[d].short).join(", ") })}`}
          </p>
        </div>
        <p className="mt-3 text-sm text-muted">{t.zero}</p>
        <div className="mt-4 flex flex-col gap-3">
          {DOMAINS.map((d, i) => {
            const w = g.domains[d];
            const m = a[d];
            const state = stateOf(m);
            return (
              <details key={d} open={i === 0} className="rounded-lg border border-line" data-domain={d} data-state={state}>
                <summary className="flex min-h-12 cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-2 font-bold">
                  <span>
                    {i + 1}. {w.name}
                  </span>
                  <Badge tone={state === "assessed" ? "brand" : "sample"}>{state === "assessed" ? `${m.score} / 4` : g.states[state]}</Badge>
                </summary>
                <div className="border-t border-line p-4 text-sm">
                  <p className="mb-2">{w.task}</p>
                  <fieldset>
                    <legend className="mb-1 font-semibold">{t.score}</legend>
                    {SCORES.map((s) => (
                      <label key={s} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1 ${m.score === s ? "bg-brand-soft" : ""}`}>
                        <input type="radio" name={`${d}-score`} value={s} checked={m.score === s} onChange={() => set(d, { ...m, score: s })} className="h-4 w-4 shrink-0 accent-brand" />
                        <strong className="w-3">{s}</strong>
                        <span>{w.levels[s]}</span>
                      </label>
                    ))}
                    <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1 ${m.score === null ? "bg-sun-soft" : ""}`}>
                      <input type="radio" name={`${d}-score`} value="none" checked={m.score === null} onChange={() => set(d, { score: null, evidence: [] })} className="h-4 w-4 shrink-0 accent-brand" />
                      <strong className="w-3">–</strong>
                      <span>{t.notAssessed}</span>
                    </label>
                  </fieldset>
                  <fieldset className="mt-3" disabled={m.score === null}>
                    <legend className="mb-1 font-semibold">{t.evidence}</legend>
                    <div className="flex flex-wrap gap-x-5">
                      {(EVIDENCE[d] as readonly Evidence[]).map((e) => (
                        <label key={e} className="flex min-h-11 cursor-pointer items-center gap-2">
                          <input type="checkbox" value={e} checked={m.evidence.includes(e)} onChange={() => set(d, { ...m, evidence: m.evidence.includes(e) ? m.evidence.filter((x) => x !== e) : [...m.evidence, e] })} className="h-4 w-4 accent-brand" />
                          {g.evidence[e]}
                        </label>
                      ))}
                    </div>
                    {state === "noEvidence" && <p className="rounded-lg bg-sun-soft p-2 font-semibold text-sun-ink">{t.needEvidence}</p>}
                  </fieldset>
                </div>
              </details>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
