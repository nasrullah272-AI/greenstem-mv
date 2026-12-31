"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { oneDecimal } from "@/lib/pbd";
import { ASSUMPTIONS } from "@/lib/scenario";
import { costOf, HORIZONS, MODELS, rm } from "@/lib/value";
import { SCALE_QUESTIONS, SETUPS, sideOf, type Question } from "@/lib/whatif";
import Play from "./Play";
import Capacity from "./Capacity";
import FiveYear from "./FiveYear";
import PilotCost from "./PilotCost";
import PilotSchedule from "./PilotSchedule";
import { Assumptions, Fold, quiet } from "./ui";

const textOf = (lang: Lang, q: Question) => SCALE_TEXT[lang].whatif.questions[q];
type Choice = "cost" | "delay" | "capacity" | Question;
const commas = (n: number) => Math.round(n).toLocaleString("en-US");
const money = (n: number) => (Math.abs(n) >= 1e6 ? `RM${(n / 1e6).toFixed(2)}m` : rm(n));
const showX = (q: Question, v: number) => {
  const u = SETUPS[q].unitX;
  return u === "rm" ? rm(v) : Number.isInteger(v) ? commas(v) : oneDecimal(v);
};
const showY = (q: Question, v: number) => (SETUPS[q].unitY === "rm" ? money(v) : commas(v));

const PILL = "flex min-h-14 w-full flex-col justify-center border-2 border-line bg-white px-4 py-2 text-lg font-bold peer-checked:border-teal peer-checked:bg-brand-soft peer-focus-visible:outline-3 peer-focus-visible:outline-teal";

/**
 * One question, one graph, one reading. The actual view asks five planning questions, from the pilot outwards; the
 * scenario asks six at 1,500 schools. Pilot money, a larger service and lifecycle cost are kept apart.
 */
export default function WhatIf({ lang, sim }: { lang: Lang; sim: boolean }) {
  const w = WORKSPACE_TEXT[lang].whatif;
  const big = SCALE_TEXT[lang].whatif;
  const s = STRATEGY_TEXT[lang];
  const actual: [Choice, string, string][] = [["cost", s.cost.name, w.scopes.pilot], ["delay", PILOT_TEXT[lang].name, w.scopes.pilot], ["capacity", s.capacity.name, w.scopes.expansion], ["perHub", s.life, w.scopes.lifecycle], ["hubUses", s.use, w.scopes.lifecycle]];
  const choices = sim ? SCALE_QUESTIONS.map((id): [Choice, string, string] => [id, big.questions[id].name, ""]) : actual;
  const [choice, setChoice] = useState<Choice>(choices[0]![0]);
  return (
    <div className="flex flex-col gap-9" data-whatif={choice}>
      <div>
        <h2 className="text-3xl">{w.title}</h2>
        <p className="mt-1 text-lg text-muted">{sim ? big.intro : w.intro}</p>
      </div>
      <fieldset>
        <legend className="mb-2 font-bold">{w.pick}</legend>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {choices.map(([id, name, scope]) => (
            <label key={id} className="flex cursor-pointer" data-question={id}>
              <input type="radio" name="question" checked={choice === id} onChange={() => setChoice(id)} className="peer sr-only" />
              <span className={PILL}>{scope && <span className="text-sm font-semibold text-leaf">{scope}</span>}{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {choice === "cost" ? <PilotCost lang={lang} /> : choice === "delay" ? <PilotSchedule lang={lang} /> : choice === "capacity" ? <Capacity lang={lang} /> : <Scale key={choice} lang={lang} q={choice} sim={sim} />}
      <div>
        {!sim && <Fold title={s.five.title} name="five"><FiveYear lang={lang} /></Fold>}
        <p className="border-t border-line pt-4 text-muted" data-audit-note>{w.audit}</p>
      </div>
    </div>
  );
}

function Scale({ lang, q, sim }: { lang: Lang; q: Question; sim: boolean }) {
  const w = WORKSPACE_TEXT[lang].whatif;
  const big = SCALE_TEXT[lang].whatif;
  const [moved, setMoved] = useState<Partial<Record<Question, number>>>({});
  const s = SETUPS[q];
  const t = textOf(lang, q);
  const x = moved[q] ?? s.start;
  const p = s.at(x);
  const side = sideOf(q, x);
  const show = (v: number) => showX(q, v);
  const r = t.reading;
  const reading: [string, string][] = [
    [w.heads.changed, format(r.changed, { x: show(x) })],
    [w.heads.result, format(r.result[side], { gap: showY(q, Math.abs(p.b - (p.a ?? s.at(s.start).b))), a: p.a === null ? "" : showY(q, p.a), b: showY(q, p.b) })],
    [w.heads.threshold, format(r.threshold, { t: s.threshold === null ? "" : show(s.threshold) })],
    [w.heads.action, r.action[side]],
  ];
  return (
    <div className="flex flex-col gap-9">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
        <div>
          <Graph q={q} x={x} lang={lang} />
          <div className="mt-3">
            <label htmlFor="whatif-range" className="flex flex-wrap items-baseline justify-between gap-2 font-semibold"><span>{t.axis}</span><output htmlFor="whatif-range" className="text-3xl font-bold tabular-nums" data-value>{show(x)}</output></label>
            <input id="whatif-range" type="range" min={s.min} max={s.max} step={s.step} value={x} aria-valuetext={show(x)} onChange={(e) => setMoved({ ...moved, [q]: Number(e.target.value) })} className="mt-2 h-11 w-full accent-teal" />
            <Play key={q} lang={lang} from={s.min} to={s.max} step={s.step} onChange={(n) => setMoved((m) => ({ ...m, [q]: n }))} />
            {x !== s.start ? <button type="button" onClick={() => setMoved({ ...moved, [q]: s.start })} className={quiet} data-reset-whatif>{w.reset}</button> : <p className="inline-flex min-h-11 items-center text-muted">{format(t.now, { x: show(s.start) })}</p>}
          </div>
        </div>
        <dl className="flex flex-col" aria-live="polite" data-reading={side}>
          {reading.map(([k, v]) => <div key={k} className="border-t border-line py-3 first:border-t-2 first:border-ink"><dt className="font-bold text-leaf">{k}</dt><dd className="text-lg leading-snug">{v}</dd></div>)}
        </dl>
      </div>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
        {sim ? <section aria-labelledby="costs-title" className="min-w-0">
          <h3 id="costs-title" className="font-display text-2xl font-semibold">{big.costs}</h3>
          <p className="text-sm text-muted">{big.costsText}</p>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={big.costs}>
            <table className="mt-2 w-full border-collapse tabular-nums" data-costs>
              <thead><tr className="border-b-2 border-ink"><th /><>{MODELS.map((m) => <th key={m} scope="col" className="px-2 py-2 text-right align-bottom text-sm">{VALUE_TEXT[lang].sim.models[m].name}</th>)}</></tr></thead>
              <tbody>
                {HORIZONS.map((y) => (
                  <tr key={y} className="border-b border-line" data-years={y}>
                    <th scope="row" className="whitespace-nowrap py-2 text-left">{format(VALUE_TEXT[lang].sim.years, { n: y }).replace(/^1 years/, "1 year")}</th>
                    {MODELS.map((m) => <td key={m} className="px-2 py-2 text-right">{rm(costOf(m, ASSUMPTIONS, y).total)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section> : <Assumptions lang={lang} items={STRATEGY_TEXT[lang].lifeAssume} />}
        <section aria-labelledby="differ-title" data-differ>
          <h3 id="differ-title" className="font-display text-2xl font-semibold">{w.differ}</h3>
          <dl className="mt-2">{w.differItems.map(([k, v]) => <div key={k} className="border-t border-line py-1.5"><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl>
        </section>
      </div>
    </div>
  );
}

/** The two lines along the assumption. A is dashed and B solid, both named on the graph, so colour is never the only sign. */
function Graph({ q, x, lang }: { q: Question; x: number; lang: Lang }) {
  const w = WORKSPACE_TEXT[lang].whatif;
  const t = textOf(lang, q);
  const s = SETUPS[q];
  const W = 680, H = 360, L = 78, R = 16, T = 34, B = 40;
  const points = Array.from({ length: 121 }, (_, i) => s.at(s.min + ((s.max - s.min) * i) / 120));
  const px = (v: number) => L + ((v - s.min) / (s.max - s.min)) * (W - L - R);
  const py = (v: number) => T + (1 - v / s.top) * (H - T - B);
  const here = s.at(x);
  const single = here.a === null;
  const line = (k: "a" | "b") => points.map((p) => `${px(p.x)},${py(p[k]!)}`).join(" ");
  const text = { fontSize: 15, fill: "#465a66" };
  const end = points.at(-1)!;
  const upper = end.a === null || end.b > end.a ? "b" : "a";
  const axis = (v: number) => (s.unitY === "count" ? commas(v) : v >= 1e6 ? `RM${v / 1e6}m` : v >= 10000 ? `RM${v / 1000}k` : rm(v));
  const label = (k: "a" | "b") => py(end[k]!) + (k === upper && !single ? -12 : 25);
  const lines = (single ? [[t.b, here.b]] : [[t.a, here.a!], [t.b, here.b]]) as [string, number][];
  return (
    <figure className="m-0" data-graph>
      <figcaption className="font-bold">{t.y}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t.y}. ${lines.map(([k, v]) => `${k}: ${showY(q, v)}`).join(". ")}.${s.threshold === null ? "" : ` ${w.threshold}: ${showX(q, s.threshold)}.`}`} className="mt-1 w-full">
        {Array.from({ length: s.top / s.tick + 1 }, (_, i) => i * s.tick).map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke="#d5dde2" />
            <text x={L - 8} y={py(v) + 5} textAnchor="end" {...text}>{axis(v)}</text>
          </g>
        ))}
        {s.ticks.map((v) => <text key={v} x={px(v)} y={H - 12} textAnchor={v === s.max ? "end" : v === s.min ? "start" : "middle"} {...text}>{s.unitX === "rm" ? `RM${v / 1000}k` : showX(q, v)}</text>)}
        {s.threshold !== null && (
          <>
            <line x1={px(s.threshold)} x2={px(s.threshold)} y1={T - 8} y2={H - B} stroke="#7f5a16" strokeWidth="2" strokeDasharray="3 4" />
            <text x={px(s.threshold)} y={T - 14} textAnchor="middle" fontSize="15" fontWeight="700" fill="#7f5a16">{w.threshold}: {showX(q, s.threshold)}</text>
          </>
        )}
        {!single && <polyline points={line("a")} fill="none" stroke="#172b36" strokeWidth="3" strokeDasharray="10 6" />}
        <polyline points={line("b")} fill="none" stroke="#087f8c" strokeWidth="4" />
        <line x1={px(x)} x2={px(x)} y1={T} y2={H - B} stroke="#087f8c" strokeWidth="1.5" />
        {!single && <circle cx={px(x)} cy={py(here.a!)} r="6" fill="#172b36" stroke="#f5f7fa" strokeWidth="2" />}
        <circle cx={px(x)} cy={py(here.b)} r="8" fill="#087f8c" stroke="#f5f7fa" strokeWidth="2" data-marker />
        {!single && <text x={W - R} y={label("a")} textAnchor="end" fontSize="16" fontWeight="700" fill="#172b36" stroke="#f5f7fa" strokeWidth="6" paintOrder="stroke">{t.a}</text>}
        <text x={W - R} y={label("b")} textAnchor="end" fontSize="16" fontWeight="700" fill="#172b36" stroke="#f5f7fa" strokeWidth="6" paintOrder="stroke">{t.b}</text>
      </svg>
      <dl className="flex flex-wrap gap-x-10 gap-y-1 text-lg tabular-nums" data-now>
        {lines.map(([k, v]) => <div key={k} className="flex gap-2"><dt>{k}:</dt><dd className="font-bold">{showY(q, v)}</dd></div>)}
      </dl>
    </figure>
  );
}
