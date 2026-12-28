"use client";

import { format, type Lang } from "@/lib/i18n";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { PILOT_CAPACITY } from "@/lib/performance";
import { BUDGET_LINES, costPerPupil, PILOT, PILOT_BASE, rm } from "@/lib/value";
import { useJourney } from "./JourneyState";
import KindBadge from "./KindBadge";
import NumberField from "./NumberField";
import { Card, List } from "./results/ui";

const MAX_SPEND = 500000;

/** The proposed three-month pilot: what students do, what it can and cannot answer, its budget and its capacity. */
export default function PilotView({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang].pilot;
  const q = PILOT_TEXT[lang];
  const { journey, setValue } = useJourney();
  const p = journey.pilot;
  const okay = Number.isInteger(p.participants) && p.participants >= 1 && p.participants <= PILOT.pupils && Number.isInteger(p.spend) && p.spend >= 0 && p.spend <= MAX_SPEND;
  const cost = okay ? costPerPupil(p) : null;
  const c = PILOT_CAPACITY;
  const facts: [string, string][] = [
    [String(PILOT.schools), t.facts.schools],
    [String(PILOT.pupils), t.facts.pupils],
    [String(PILOT.months), t.facts.months],
    [rm(PILOT.ceiling), t.facts.ceiling],
  ];
  return (
    <div className="flex flex-col gap-5" data-pilot>
      <div>
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <p className="mt-1">
          {t.intro} <KindBadge lang={lang} kind="assumption" />
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map(([n, name]) => (
          <div key={name} className="flex flex-col-reverse rounded-lg border border-line bg-white p-4">
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="text-3xl font-bold tabular-nums">{n}</dd>
          </div>
        ))}
      </dl>
      <section data-pilot-story>
        <h3 className="mb-2 text-xl font-bold">{q.story}</h3>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{q.steps.map(([k, v], i) => <li key={k} className="border-t-4 border-teal pt-2"><strong className="block text-lg">{i + 1}. {k}</strong>{v}</li>)}</ol>
      </section>
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-2" data-pilot-questions>
        {([[q.answers, q.answerItems], [q.cannot, q.cannotItems]] as const).map(([k, v]) => <section key={k}><h3 className="mb-1 text-xl font-bold">{k}</h3><List items={v} /></section>)}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title={t.budget}>
          <table className="w-full border-collapse text-sm tabular-nums" data-budget>
            <tbody>
              {BUDGET_LINES.map((l) => (
                <tr key={l}>
                  <th scope="row" className="border-b border-line py-2 pr-3 text-left font-normal">
                    {t.lines[l]}
                  </th>
                  <td aria-hidden="true" className="w-1/3 border-b border-line py-2">
                    <div className="h-2.5 rounded-r bg-teal" style={{ width: `${(PILOT.budget[l] / PILOT.budget.kitShare) * 100}%` }} />
                  </td>
                  <td className="border-b border-line py-2 pl-3 text-right font-semibold">{rm(PILOT.budget[l])}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <th scope="row" colSpan={2} className="py-2 text-left">
                  {t.total}
                </th>
                <td className="py-2 text-right" data-budget-total>
                  {rm(BUDGET_LINES.reduce((n, l) => n + PILOT.budget[l], 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </Card>
        <Card title={t.explore}>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField id="pilot-participants" label={t.participants} value={p.participants} min={1} max={PILOT.pupils} step={10} hint={`1–${PILOT.pupils}`} onChange={(participants) => setValue({ pilot: { ...p, participants } })} />
            <NumberField id="pilot-spend" label={t.spend} value={p.spend} min={0} max={MAX_SPEND} step={1000} hint={`0–${MAX_SPEND.toLocaleString("en-US")}`} onChange={(spend) => setValue({ pilot: { ...p, spend } })} />
          </div>
          <div role="status" className="mt-4">
            {cost === null ? (
              <p className="font-semibold text-red-800">{t.invalid}</p>
            ) : (
              <>
                <p className="text-4xl font-bold tabular-nums" data-cost-per-pupil>
                  {rm(cost, true)}
                </p>
                <p className="font-semibold">{t.result}</p>
              </>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{format(t.planned, { cost: rm(costPerPupil(PILOT_BASE)!, true) })}</p>
          <p className="mt-3 text-sm">{t.exploreText}</p>
        </Card>
        <Card title={t.capacity}>
          <p className="text-lg font-bold" data-capacity>{format(t.capacityOk, { slots: c.slots, needed: c.needed, percent: c.utilisation.toFixed(0) })}</p>
          <p className="mt-1 text-sm">{format(t.capacityText, { weeks: PILOT.weeks, cycle: PILOT.loanWeeks, downtime: PILOT.downtime })}</p>
          <p className="mt-3 text-sm font-semibold">{t.notTimetable}</p>
          <p className="mt-2 text-sm">{t.separate}</p>
        </Card>
      </div>
    </div>
  );
}
