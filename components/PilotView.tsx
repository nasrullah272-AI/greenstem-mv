"use client";

import { format, type Lang } from "@/lib/i18n";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { BUDGET_LINES, capacityOf, costPerPupil, invalidFields, judgements, PILOT, PILOT_BASE, rm, SAMPLE, TARGETS } from "@/lib/value";
import { useJourney } from "./JourneyState";
import KindBadge from "./KindBadge";
import NumberField from "./NumberField";
import { Card } from "./results/ui";

const MAX_SPEND = 500000;

/** The illustrative twelve-month pilot: its budget, what changes with participation, capacity, and a lighter way to assess. */
export default function PilotView({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang].pilot;
  const { journey, setValue } = useJourney();
  const p = journey.pilot;
  const okay = Number.isInteger(p.participants) && p.participants >= 1 && p.participants <= PILOT.pupils && Number.isInteger(p.spend) && p.spend >= 0 && p.spend <= MAX_SPEND;
  const cost = okay ? costPerPupil(p) : null;
  // Loan rules come from the simulator. If one is not valid there, no figure is shown here.
  const rules = journey.value;
  const known = !invalidFields(rules).some((f) => f === "weeks" || f === "cycle" || f === "downtime");
  const c = capacityOf(PILOT.kits, PILOT.schools, rules);
  const bunched = capacityOf(PILOT.kits, PILOT.schools, { ...rules, weeks: 4 });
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
                    <div className="h-2.5 rounded-r bg-leaf" style={{ width: `${(PILOT.budget[l] / PILOT.budget.kitShare) * 100}%` }} />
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
          {!known ? (
            <p className="font-semibold text-red-800" data-capacity-invalid>
              {t.capacityInvalid}
            </p>
          ) : (
            <>
              <p className="text-lg font-bold" data-capacity>
                {format(c.short ? t.capacityShort : t.capacityOk, { slots: c.slots, needed: c.needed, short: c.short, percent: c.utilisation.toFixed(1) })} {!c.short && (c.utilisation < TARGETS.utilisation ? t.belowTarget : t.onTarget)}
              </p>
              <p className="mt-1 text-sm">{format(t.capacityText, { weeks: rules.weeks, cycle: rules.cycle, downtime: rules.downtime })}</p>
              {bunched.short > 0 && <p className="mt-3 rounded-lg bg-sun-soft p-3 text-sm font-semibold text-sun-ink">{format(t.capacityWarn, { slots: bunched.slots })}</p>}
            </>
          )}
          <p className="mt-3 text-sm font-semibold">{t.notTimetable}</p>
          <p className="mt-2 text-sm text-muted">{t.separate}</p>
        </Card>
        <Card title={t.sample} className="min-w-0">
          <p className="mb-3 text-sm">{t.sampleText}</p>
          <table className="w-full border-collapse text-sm" data-sample>
            <thead>
              <tr className="text-left">
                {t.sampleHead.map((h) => (
                  <th key={h} scope="col" className="border-b border-line p-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  [t.sampleAll, SAMPLE.classSize, judgements(SAMPLE.classSize)],
                  [format(t.samplePart, { moderated: SAMPLE.moderated }), SAMPLE.students, judgements(SAMPLE.students, SAMPLE.moderated)],
                ] as const
              ).map(([name, n, j]) => (
                <tr key={name}>
                  <th scope="row" className="border-b border-line p-2 text-left font-semibold">
                    {name}
                  </th>
                  <td className="border-b border-line p-2 tabular-nums">{n}</td>
                  <td className="border-b border-line p-2 font-bold tabular-nums">{j}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm">{t.sampleRule}</p>
        </Card>
      </div>
    </div>
  );
}
