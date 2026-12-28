"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { oneDecimal, signed } from "@/lib/pbd";
import { INDICATORS, MAIN, reached } from "@/lib/performance";
import { LEARNING, RESULTS, TRENDS, YEAR_ONE, type TrendId } from "@/lib/scenario";
import { rm } from "@/lib/value";

type Id = keyof (typeof SCALE_TEXT)["en"]["actions"];
const IDS = MAIN as readonly Id[];
const hasTrend = (id: Id): id is Id & TrendId => id in TRENDS;

/** Nine indicators; press one to see how it moved through the invented year and what a programme owner would do. */
export default function Explorer({ lang }: { lang: Lang }) {
  const w = WORKSPACE_TEXT[lang];
  const t = SCALE_TEXT[lang];
  const [id, setId] = useState<Id>("fulfilment");
  /** The pilot's spending line has no meaning at this scale, so it is named for what it is here. */
  const nameOf = (i: Id) => (i === "spend" ? w.overview.kpis.cost.charAt(0).toUpperCase() + w.overview.kpis.cost.slice(1) : w.indicators[i].name);
  const now = (i: Id) => (i === "competency" ? LEARNING.rows.map((r) => signed(r.points)).join(" · ") : i === "spend" ? `RM${(YEAR_ONE / 1e6).toFixed(2)}m` : i === "prepTime" ? `−${oneDecimal(RESULTS[i]!)}%` : `${oneDecimal(RESULTS[i]!)}%`);
  const state = (i: Id) => {
    const v = RESULTS[i];
    const at = v === undefined ? null : reached(i, v);
    return at === null ? "" : at ? w.perf.at : w.perf.notYet;
  };
  return (
    <section aria-labelledby="explore-title" data-explorer={id}>
      <h3 id="explore-title" className="mb-3 font-display text-2xl font-semibold">{t.explore.title}</h3>
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.25fr] [&>*]:min-w-0">
        <fieldset>
          <legend className="sr-only">{t.explore.pick}</legend>
          {IDS.map((i) => (
            <label key={i} className="block cursor-pointer" data-explore={i}>
              <input type="radio" name="indicator" checked={id === i} onChange={() => setId(i)} className="peer sr-only" />
              <span className="flex min-h-14 items-center justify-between gap-4 border-b border-l-4 border-b-line border-l-transparent px-3 py-2 peer-checked:border-l-teal peer-checked:bg-brand-soft peer-focus-visible:outline-3 peer-focus-visible:outline-teal">
                <span><strong className="block leading-snug">{nameOf(i)}</strong><span className="text-sm text-muted">{state(i)}</span></span>
                <strong className="shrink-0 text-lg tabular-nums">{now(i)}</strong>
              </span>
            </label>
          ))}
        </fieldset>
        <div aria-live="polite" className="lg:sticky lg:top-28 lg:self-start">
          <h4 className="font-display text-2xl font-semibold leading-tight">{nameOf(id)}</h4>
          {id === "competency" ? (
            <>
              <p className="mt-1 text-sm text-muted">{t.explore.competency}</p>
              <ul className="mt-3 flex flex-col gap-3" data-pairs>
                {LEARNING.rows.map((r) => (
                  <li key={r.competency}>
                    <p className="flex justify-between gap-3"><strong>{PBD_TEXT[lang].competencies[r.competency]}</strong><span className="tabular-nums">{oneDecimal(r.before)}% → <strong>{oneDecimal(r.after)}%</strong></span></p>
                    <div aria-hidden="true" className="relative mt-1 h-5 bg-brand-soft"><div className="h-full bg-teal" style={{ width: `${r.after}%` }} /><div className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${r.before}%` }} /></div>
                  </li>
                ))}
              </ul>
            </>
          ) : hasTrend(id) ? <Trend lang={lang} id={id} name={w.indicators[id].name} /> : <p className="mt-3 text-lg">{format(t.explore.spend, { total: rm(YEAR_ONE) })}</p>}
          <p className="mt-4 border-l-8 border-teal bg-white px-5 py-3"><strong className="block text-leaf">{t.explore.do}</strong><span className="text-lg" data-action>{t.actions[id]}</span></p>
        </div>
      </div>
    </section>
  );
}

function Trend({ lang, id, name }: { lang: Lang; id: TrendId; name: string }) {
  const t = SCALE_TEXT[lang].explore;
  const values = TRENDS[id];
  const target = INDICATORS[id].target;
  const W = 560, H = 270, L = 42, R = 18, T = 24, B = 34;
  const low = Math.max(0, Math.floor((Math.min(...values, target) - 8) / 10) * 10);
  const high = id === "prepTime" ? 40 : 100;
  const x = (i: number) => L + 34 + (i * (W - L - R - 68)) / 3;
  const y = (v: number) => T + ((high - v) / (high - low)) * (H - T - B);
  const ticks = [low, (low + high) / 2, high];
  const caption = format(t.trend, { name });
  return (
    <figure className="m-0 mt-1" data-trend={id}>
      <figcaption className="text-sm text-muted">{caption}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${caption}: ${values.map((v, i) => `${format(t.quarter, { n: i + 1 })} ${oneDecimal(v)}%`).join(", ")}. ${format(t.target, { n: target })}.`} className="mt-1 w-full">
        {ticks.map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" /><text x={L - 7} y={y(v) + 5} textAnchor="end" fontSize="15" fill="#465a66">{v}</text></g>)}
        <line x1={L} x2={W - R} y1={y(target)} y2={y(target)} stroke="#7f5a16" strokeWidth="2" strokeDasharray="7 5" />
        <text x={L + 4} y={y(target) - 7} fontSize="15" fontWeight="700" fill="#7f5a16">{format(t.target, { n: target })}</text>
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="#087f8c" strokeWidth="4" />
        {values.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="6" fill="#087f8c" stroke="#f5f7fa" strokeWidth="2" />
            <text x={x(i)} y={y(v) + 26} textAnchor="middle" fontSize="16" fontWeight="700" fill="#172b36">{oneDecimal(v)}</text>
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="15" fill="#465a66">{format(t.quarter, { n: i + 1 })}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
