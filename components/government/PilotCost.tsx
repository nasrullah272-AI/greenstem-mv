"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { costPerPupil, perLoan, PILOT, PILOT_BASE, PLANNED_SERVICE, rm } from "@/lib/value";
import { useJourney } from "../JourneyState";
import Play from "./Play";
import { Assumptions, quiet, Reading, Slider } from "./ui";

const FEWEST = 30, LOWEST = 30000, HIGHEST = 60000, TOP = 1600, TICK = 400;

/** Fewer students, fewer completed schools or different spending, and what each does to the unit costs. */
export default function PilotCost({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].cost;
  const w = WORKSPACE_TEXT[lang].whatif;
  const { journey, setValue } = useJourney();
  const { participants, spend } = journey.pilot;
  const [loans, setLoans] = useState<number>(PILOT.schools);
  const people = participants !== PILOT.pupils || loans !== PILOT.schools;
  const money = spend !== PILOT.planned;
  const or = (n: number | null, sen = true) => (n === null ? t.none : rm(n, sen));
  const set = (pilot: Partial<typeof PILOT_BASE>) => setValue({ pilot: { ...journey.pilot, ...pilot } });
  const facts: [string, string, string, string][] = [
    ["student", t.perStudent, or(costPerPupil({ participants, spend })), `${rm(spend)} ÷ ${participants}`],
    ["loan", t.perLoan, or(perLoan(spend, loans)), loans ? `${rm(spend)} ÷ ${loans}` : ""],
    ["service", t.perService, or(perLoan(PLANNED_SERVICE, loans)), loans ? format(t.perServiceNote, { n: loans }) : ""],
  ];
  const change = (now: number | null, plan: number) => (now === null || Math.abs(now - plan) < 0.005 ? null : `${now > plan ? "+" : ""}${rm(now - plan, true)}`);
  const student = change(costPerPupil({ participants, spend }), PILOT.planned / PILOT.pupils), loan = change(perLoan(spend, loans), PILOT.planned / PILOT.schools);
  const result = [student && format(t.change.student, { n: student }), loan && format(t.change.loan, { n: loan })].filter(Boolean).join(" ") || t.change.none;
  const W = 680, H = 300, L = 78, R = 20, T = 20, B = 38;
  const x = (v: number) => L + ((v - FEWEST) / (PILOT.pupils - FEWEST)) * (W - L - R);
  const y = (v: number) => T + (1 - v / TOP) * (H - T - B);
  const line = Array.from({ length: 76 }, (_, i) => FEWEST + i * 2).map((n) => `${x(n)},${y(Math.min(TOP, spend / n))}`).join(" ");
  const cost = spend / participants;
  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0" data-pilot-cost>
      <div>
        <p className="mb-3 text-muted">{t.intro}</p>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-3" aria-live="polite">
          {facts.map(([id, k, v, how]) => <div key={id} className="border-t-4 border-teal pt-2" data-unit={id}><dt className="font-semibold leading-snug">{k}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{v}</dd><dd className="text-sm text-muted">{how}</dd></div>)}
        </dl>
        <figure className="m-0 mt-5">
          <figcaption className="font-bold">{t.y}</figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t.y}: ${rm(cost, true)}. ${t.plan}: ${rm(PILOT.planned / PILOT.pupils)}`} className="mt-1 w-full">
            {Array.from({ length: TOP / TICK + 1 }, (_, i) => i * TICK).map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" /><text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize="15" fill="#465a66">{rm(v)}</text></g>)}
            {[30, 60, 90, 120, 150, 180].map((v) => <text key={v} x={x(v)} y={H - 12} textAnchor="middle" fontSize="15" fill="#465a66">{v}</text>)}
            <polyline points={line} fill="none" stroke="#087f8c" strokeWidth="4" />
            <line x1={x(participants)} x2={x(participants)} y1={T} y2={H - B} stroke="#087f8c" strokeWidth="1.5" />
            <circle cx={x(participants)} cy={y(Math.min(TOP, cost))} r="8" fill="#087f8c" stroke="#f5f7fa" strokeWidth="2" data-marker />
          </svg>
        </figure>
        <div className="mt-2 grid gap-x-8 sm:grid-cols-3">
          <Slider id="cost-students" label={t.students} value={participants} min={FEWEST} max={PILOT.pupils} step={5} text={String(participants)} onChange={(n) => set({ participants: n })} />
          <Slider id="cost-loans" label={t.loans} value={loans} min={0} max={PILOT.schools} step={1} text={`${loans}/${PILOT.schools}`} onChange={setLoans} />
          <Slider id="cost-spend" label={t.spend} value={spend} min={LOWEST} max={HIGHEST} step={1000} text={rm(spend)} onChange={(n) => set({ spend: n })} />
        </div>
        <Play lang={lang} from={PILOT.pupils} to={FEWEST} step={5} onChange={(n) => set({ participants: n })} />
        {(people || money) && <button type="button" onClick={() => { set(PILOT_BASE); setLoans(PILOT.schools); }} className={quiet} data-reset-cost>{w.reset}</button>}
        <Assumptions lang={lang} items={t.assume} />
      </div>
      <Reading rows={[
        [w.heads.changed, people && money ? t.reading.both : people ? t.reading.people : money ? t.reading.money : t.reading.same],
        [w.heads.result, result],
        [w.heads.threshold, t.threshold],
        [w.heads.action, people ? t.action.less : t.action.plan],
      ]} />
    </div>
  );
}
