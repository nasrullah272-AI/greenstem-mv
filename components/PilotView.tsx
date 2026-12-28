import { format, type Lang } from "@/lib/i18n";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { PILOT_CAPACITY } from "@/lib/performance";
import { BUDGET_LINES, PILOT, rm } from "@/lib/value";
import KindBadge from "./KindBadge";
import { Card, List } from "./results/ui";

/** The proposed three-month pilot: what students do, what it can and cannot answer, its budget and its capacity. */
export default function PilotView({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang].pilot;
  const q = PILOT_TEXT[lang];
  const { cycle } = STRATEGY_TEXT[lang];
  const c = PILOT_CAPACITY;
  const facts: [string, string][] = [
    [String(PILOT.schools), t.facts.schools],
    [String(PILOT.pupils), t.facts.pupils],
    [String(PILOT.months), t.facts.months],
    [rm(PILOT.planned), t.facts.ceiling],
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
      <section data-cycle-answers>
        <h3 className="text-xl font-bold">{cycle.title}</h3>
        <p>{cycle.text}</p>
        <dl className="mt-2 grid gap-4 sm:grid-cols-3">{cycle.answers.map(([k, v]) => <div key={k} className="border-t-2 border-ink pt-2"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="mt-2 text-sm text-muted">{cycle.note}</p>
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
              {([[t.reserve, PILOT.reserve], [t.most, PILOT.ceiling]] as const).map(([k, v]) => <tr key={k}><th scope="row" colSpan={2} className="border-t border-line py-2 text-left font-normal">{k}</th><td className="border-t border-line py-2 text-right" data-budget-extra>{rm(v)}</td></tr>)}
            </tbody>
          </table>
          <p className="mt-3 text-sm">{t.operatorNote}</p>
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
