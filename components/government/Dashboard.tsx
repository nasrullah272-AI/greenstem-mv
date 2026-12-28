"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { DASHBOARD_TEXT } from "@/lib/i18n/dashboard";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { oneDecimal, SELECTED, signed } from "@/lib/pbd";
import { INDICATORS, PILOT_CAPACITY, type Learning, type Results } from "@/lib/performance";
import { AREAS, areaShare, ASSUMPTIONS, TRENDS, YEAR_ONE } from "@/lib/scenario";
import { costOf, PILOT, rm } from "@/lib/value";
import { Bars, Gauge, Pairs, Panel, Pie, TrendLine, type Slice } from "./charts";

export type Shown = { kind: "none" | "trial" | "simulation"; results: Results; learning: Learning | null; prep: { before: number; after: number } | null };
const GAUGES = ["fulfilment", "utilisation", "access", "onTime", "functional", "inventory"] as const;
type GaugeId = (typeof GAUGES)[number];
const B = PILOT.budget;

function Face({ lang, id, value }: { lang: Lang; id: GaugeId; value: number | null }) {
  const t = DASHBOARD_TEXT[lang];
  const { target } = INDICATORS[id];
  const { name } = WORKSPACE_TEXT[lang].indicators[id];
  const text = value === null ? "–" : `${oneDecimal(value)}%`;
  const goal = target === null ? t.noTarget : format(t.targetShort, { n: target });
  return (
    <>
      <Gauge value={value} target={target} text={text} label={`${name}: ${value === null ? t.empty : text}. ${goal}`} />
      <span className="mt-2 block text-center font-bold leading-tight">{name}</span>
      <span className="mt-0.5 block text-center text-sm text-muted">{goal}</span>
    </>
  );
}
/** The equipment service in detail, for the pilot. Empty rings until something is measured. */
export function ServiceGauges({ lang, results }: { lang: Lang; results: Results }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">{GAUGES.map((i) => <div key={i} data-gauge={i}><Face lang={lang} id={i} value={results[i] ?? null} /></div>)}</div>
      <p className="mt-4 text-sm text-muted">{DASHBOARD_TEXT[lang].below}</p>
    </div>
  );
}

/** The performance view as pictures. With nothing measured, the gauges stay empty and only planned figures are drawn. */
export default function Dashboard({ lang, shown }: { lang: Lang; shown: Shown }) {
  const w = WORKSPACE_TEXT[lang];
  const t = DASHBOARD_TEXT[lang];
  const sim = shown.kind === "simulation";
  const [id, setId] = useState<GaugeId>("fulfilment");
  const goal = INDICATORS.prepTime.target;
  const slices: Slice[] = sim
    ? (["service", "equipment", "basic", "consumables", "maintenance"] as const).map((k) => ({ name: t.parts[k], value: costOf("pool", ASSUMPTIONS, 1)[k], text: rm(costOf("pool", ASSUMPTIONS, 1)[k]) }))
    : ([["equipment", B.kitShare + B.kitDirect], ["operations", B.operator + B.maintenance], ["training", B.training + B.platform], ["evaluation", B.evaluation], ["reserve", B.consumables + B.contingency]] as const).map(([k, value]) => ({ name: t.budget[k], value, text: rm(value) }));
  const c = PILOT_CAPACITY;
  return (
    <div className="grid gap-4 lg:grid-cols-12" data-dashboard={shown.kind}>
      {sim && (
        <Panel name="gauges" title={t.gauges} className="lg:col-span-12" note={t.pick}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
            {GAUGES.map((i) => (
              <label key={i} className="flex cursor-pointer" data-explore={i}>
                <input type="radio" name="gauge" checked={id === i} onChange={() => setId(i)} className="peer sr-only" />
                <span className="block w-full border-b-4 border-transparent px-1 pb-3 pt-2 peer-checked:border-teal peer-checked:bg-brand-soft peer-focus-visible:outline-3 peer-focus-visible:outline-teal"><Face lang={lang} id={i} value={shown.results[i] ?? null} /></span>
              </label>
            ))}
          </div>
        </Panel>
      )}
      {sim && (
        <Panel name="trend" title={`${w.indicators[id].name} · ${t.trend}`} className="lg:col-span-7" note={<><strong className="text-leaf">{t.action}:</strong> <span data-action>{SCALE_TEXT[lang].actions[id]}</span></>}>
          <div data-trend={id}><TrendLine values={TRENDS[id]} target={INDICATORS[id].target} targetName={INDICATORS[id].target === null ? "" : format(t.targetShort, { n: INDICATORS[id].target })} quarters={[1, 2, 3, 4].map((n) => format(t.quarter, { n }))} label={`${w.indicators[id].name}. ${TRENDS[id].map((v, i) => `${format(t.quarter, { n: i + 1 })}: ${oneDecimal(v)}%`).join(", ")}`} /></div>
        </Panel>
      )}
      <Panel name="learning" title={t.learning} className={sim ? "lg:col-span-5" : "lg:col-span-6"} note={shown.learning ? (shown.learning.hidden ? <span data-hidden>{w.perf.hidden}</span> : format(w.perf.matched, { n: shown.learning.matched })) : t.empty}>
        <Pairs names={{ before: t.before, after: t.after }} rows={SELECTED.map((k) => {
          const r = shown.learning?.rows.find((x) => x.competency === k);
          return { id: k, name: PBD_TEXT[lang].competencies[k], before: r?.before ?? null, after: r?.after ?? null, change: r ? signed(r.points) : "" };
        })} />
      </Panel>
      <Panel name="cost" title={t.cost[shown.kind]} className="lg:col-span-6" note={shown.kind === "trial" ? format(t.spent, { n: rm(shown.results.spend ?? 0) }) : undefined}>
        <Pie slices={slices} centre={sim ? `RM${(YEAR_ONE / 1e6).toFixed(2)}m` : rm(PILOT.planned)} caption={t.total} label={t.cost[shown.kind]} />
      </Panel>
      {sim ? (
        <Panel name="areas" title={t.areas} className="lg:col-span-3">
          <Bars max={100} target={INDICATORS.fulfilment.target} targetName={format(t.targetShort, { n: INDICATORS.fulfilment.target })} rows={AREAS.map((a) => ({ name: w.overview.areaNames[a.id], value: areaShare(a), text: `${areaShare(a).toFixed(1)}%` }))} />
        </Panel>
      ) : (
        <Panel name="capacity" title={t.capacity} className="lg:col-span-6" note={t.capacityNote}>
          <div className="grid grid-cols-2 gap-4">
            {([[t.used, c.utilisation, `${c.met}/${c.slots}`, INDICATORS.utilisation.target], [t.met, (c.met / c.needed) * 100, `${c.met}/${c.needed}`, INDICATORS.fulfilment.target]] as const).map(([name, v, of, target]) => (
              <div key={name}>
                <Gauge plain value={v} target={target} text={`${oneDecimal(v)}%`} label={`${name}: ${oneDecimal(v)}% (${of})`} />
                <p className="mt-1 text-center font-bold">{name}</p>
                <p className="text-center text-sm text-muted">{of}</p>
              </div>
            ))}
          </div>
        </Panel>
      )}
      <Panel name="prep" title={t.prep} className={sim ? "lg:col-span-3" : "lg:col-span-6"} note={shown.prep ? undefined : t.empty}>
        <Bars max={shown.prep ? Math.max(shown.prep.before, shown.prep.after) : 100} target={shown.prep ? shown.prep.before * (1 - goal / 100) : null} targetName={`${t.prepGoal}: −${goal}%`} rows={[{ name: t.before, value: shown.prep?.before ?? null, text: shown.prep ? format(t.minutes, { n: shown.prep.before }) : "–", pale: true }, { name: t.after, value: shown.prep?.after ?? null, text: shown.prep ? format(t.minutes, { n: shown.prep.after }) : "–" }]} />
      </Panel>
    </div>
  );
}
