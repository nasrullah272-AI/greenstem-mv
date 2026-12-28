"use client";

import { useState } from "react";
import { GROWTH, growthPath } from "@/lib/growth";
import { format, type Lang } from "@/lib/i18n";
import { GROWTH_TEXT } from "@/lib/i18n/growth";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { rm } from "@/lib/value";
import { quiet } from "./ui";

const commas = (n: number) => n.toLocaleString("en-US");
const money = (n: number) => (n >= 1e6 ? `RM${(n / 1e6).toFixed(2)}m` : rm(n));
/** A round step that gives about four grid lines. */
function stepFor(max: number) {
  const rough = max / 4;
  const unit = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= rough)!;
}

/** From the pilot to a number of schools the visitor chooses, with what it would cost each year. */
export default function Growth({ lang }: { lang: Lang }) {
  const t = GROWTH_TEXT[lang];
  const w = WORKSPACE_TEXT[lang].whatif;
  const [target, setTarget] = useState<number>(GROWTH.start);
  const path = growthPath(target);
  const end = path.at(-1)!;
  const gap = end.totalShared - end.totalOwn;
  const side = Math.abs(gap) < 0.005 ? "equal" : gap < 0 ? "bLower" : "aLower";
  const reading: [string, string][] = [
    [w.heads.changed, format(t.changed, { x: commas(target) })],
    [w.heads.result, format(t.result[side], { b: money(end.totalShared), gap: money(Math.abs(gap)) })],
    [w.heads.threshold, format(t.threshold, { year5: money(end.costShared) })],
    [w.heads.action, t.action],
  ];
  const W = 680, H = 380, L = 84, R = 16, T = 26, B = 58;
  const step = stepFor(Math.max(end.totalOwn, end.totalShared));
  const lines = Math.ceil(Math.max(end.totalOwn, end.totalShared) / step);
  const x = (i: number) => L + 44 + (i * (W - L - R - 88)) / 4;
  const y = (v: number) => T + (1 - v / (step * lines)) * (H - T - B);
  const axis = (v: number) => (v >= 1e6 ? `RM${v / 1e6}m` : v >= 1e4 ? `RM${v / 1000}k` : rm(v));
  const upper = gap > 0 ? "totalShared" : "totalOwn";
  return (
    <div className="flex flex-col gap-8" data-growth={side}>
      <p className="w-fit bg-sun-soft px-4 py-2 font-semibold text-sun-ink">{t.label}</p>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
        <div>
          <p className="font-bold">{t.y}</p>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t.y}. ${path.map((p) => `${format(t.year, { n: p.year })}, ${format(t.schools, { n: commas(p.schools) })}: A ${money(p.totalOwn)}, B ${money(p.totalShared)}`).join(". ")}`} className="mt-1 w-full">
            {Array.from({ length: lines + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" /><text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize="15" fill="#465a66">{axis(v)}</text></g>)}
            <polyline points={path.map((p, i) => `${x(i)},${y(p.totalOwn)}`).join(" ")} fill="none" stroke="#172b36" strokeWidth="3" strokeDasharray="10 6" />
            <polyline points={path.map((p, i) => `${x(i)},${y(p.totalShared)}`).join(" ")} fill="none" stroke="#087f8c" strokeWidth="4" />
            {path.map((p, i) => (
              <g key={p.year}>
                <circle cx={x(i)} cy={y(p.totalOwn)} r="5" fill="#172b36" stroke="#f5f7fa" strokeWidth="2" />
                <circle cx={x(i)} cy={y(p.totalShared)} r="7" fill="#087f8c" stroke="#f5f7fa" strokeWidth="2" data-year-point />
                <text x={x(i)} y={H - 32} textAnchor="middle" fontSize="15" fill="#465a66">{format(t.year, { n: p.year })}</text>
                <text x={x(i)} y={H - 11} textAnchor="middle" fontSize="16" fontWeight="700" fill="#172b36">{format(t.schools, { n: commas(p.schools) })}</text>
              </g>
            ))}
            {([["totalOwn", t.own], ["totalShared", t.shared]] as const).map(([k, name]) => <text key={k} x={k === upper ? x(4) - 14 : x(3) + 14} y={k === upper ? y(end[k]) - 6 : y(path[3]![k]) + 24} textAnchor={k === upper ? "end" : "start"} fontSize="16" fontWeight="700" fill="#172b36" stroke="#f5f7fa" strokeWidth="6" paintOrder="stroke">{name}</text>)}
          </svg>
          <label htmlFor="growth-range" className="mt-3 flex flex-wrap items-baseline justify-between gap-2 font-semibold"><span>{t.axis}</span><output htmlFor="growth-range" className="text-3xl font-bold tabular-nums" data-value>{commas(target)}</output></label>
          <input id="growth-range" type="range" min={GROWTH.min} max={GROWTH.max} step={GROWTH.step} value={target} aria-valuetext={format(t.schools, { n: commas(target) })} onChange={(e) => setTarget(Number(e.target.value))} className="mt-2 h-11 w-full accent-teal" />
          {target !== GROWTH.start ? <button type="button" onClick={() => setTarget(GROWTH.start)} className={quiet}>{w.reset}</button> : <p className="flex min-h-11 items-center text-muted">{format(t.now, { x: commas(GROWTH.start) })}</p>}
        </div>
        <dl className="flex flex-col" aria-live="polite" data-growth-reading>
          {reading.map(([k, v]) => <div key={k} className="border-t border-line py-3 first:border-t-2 first:border-ink"><dt className="font-bold text-leaf">{k}</dt><dd className="text-lg leading-snug">{v}</dd></div>)}
        </dl>
      </div>
      <section aria-label={t.table}>
        <h3 className="font-display text-2xl font-semibold">{t.table}</h3>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.table}>
          <table className="mt-2 w-full min-w-[44rem] border-collapse tabular-nums" data-growth-table>
            <thead><tr className="border-b-2 border-ink">{t.head.map((h, i) => <th key={h} scope="col" className={`px-2 py-2 text-sm ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
            <tbody>
              {path.map((p) => (
                <tr key={p.year} className="border-b border-line">
                  <th scope="row" className="px-2 py-2 text-left">{p.year}</th>
                  {[commas(p.schools), commas(p.hubs), commas(p.kits), rm(p.costShared), rm(p.totalOwn), rm(p.totalShared)].map((c, i) => <td key={i} className="px-2 py-2 text-right">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">{t.note}</p>
      </section>
    </div>
  );
}
