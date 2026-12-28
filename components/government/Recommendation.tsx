import { format, type Lang } from "@/lib/i18n";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { oneDecimal } from "@/lib/pbd";
import { INDICATORS } from "@/lib/performance";
import { AREAS, areaShare, COSTS, LEARNING, PREP, REMOTE_START, RESULTS, TRENDS } from "@/lib/scenario";
import { SETUPS } from "@/lib/whatif";
import { rm } from "@/lib/value";

const million = (n: number) => `RM${(n / 1e6).toFixed(2)}m`;

/** What the invented scenario would lead a programme owner to do, and what is really being asked for. */
export default function Recommendation({ lang }: { lang: Lang }) {
  const t = SCALE_TEXT[lang].rec;
  const five = COSTS.find((c) => c.years === 5)!.totals;
  const pc = (n: number) => `${oneDecimal(n)}%`;
  const verdict = (n: number, target: number) => format(n >= target ? t.yes : t.no, { t: `${target}%` });
  const remote = areaShare(AREAS.find((a) => a.id === "remote")!);
  const met = INDICATORS.fulfilment.target;
  const learning = LEARNING.rows[0]!;
  const rows: [string, string, string, string][] = [
    [t.rows.competency, pc(learning.before), pc(learning.after), t.noTarget],
    [t.rows.prep, format(t.minutes, { n: PREP.before }), format(t.minutes, { n: PREP.after }), format(t.yes, { t: `−${INDICATORS.prepTime.target}%` })],
    [t.rows.use, pc(TRENDS.utilisation[0]!), pc(RESULTS.utilisation!), verdict(RESULTS.utilisation!, INDICATORS.utilisation.target)],
    [t.rows.met, pc(TRENDS.fulfilment[0]!), pc(RESULTS.fulfilment!), verdict(RESULTS.fulfilment!, met)],
    [t.rows.remote, pc(REMOTE_START), pc(remote), verdict(remote, met)],
  ];
  return (
    <div className="flex flex-col gap-8" data-recommendation>
      <h2 className="text-3xl">{t.title}</h2>
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.15fr] [&>*]:min-w-0">
        <section aria-labelledby="three-title">
          <h3 id="three-title" className="mb-2 font-display text-2xl font-semibold">{t.threeTitle}</h3>
          <ol>
            {t.three.map(([name, text], i) => (
              <li key={name} className="grid grid-cols-[2.25rem_1fr] border-t border-line py-3">
                <span aria-hidden="true" className="text-2xl font-bold text-leaf">{i + 1}</span>
                <span><strong className="block text-lg">{name}</strong>{format(text, { own: million(five[0]!), shared: million(five[1]!) })}</span>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="change-title">
          <h3 id="change-title" className="font-display text-2xl font-semibold">{t.changeTitle}</h3>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.changeTitle}>
            <table className="w-full min-w-[30rem] border-collapse tabular-nums" data-change-table>
              <thead><tr className="border-b-2 border-ink text-left">{t.head.map((h, i) => (i ? <th key={h} scope="col" className="py-2 pr-3 text-sm">{h}</th> : <td key="first" />))}</tr></thead>
              <tbody>{rows.map(([k, ...cells]) => <tr key={k} className="border-b border-line"><th scope="row" className="py-2 pr-3 text-left">{k}</th>{cells.map((c, i) => <td key={i} className={`py-2 pr-3 ${i === 1 ? "font-bold" : ""}`}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3">{format(t.holds, { limit: rm(SETUPS.hubService.threshold!) })}</p>
        </section>
      </div>
      <div className="on-dark bg-brand p-6 text-white sm:p-8">
        <p className="font-bold text-sun">{t.askTitle}</p>
        <p className="mt-1 max-w-4xl font-display text-2xl font-semibold leading-snug">{t.ask}</p>
        <p className="mt-2 text-[#e4ece9]">{t.askText}</p>
      </div>
      <p className="border-t-2 border-ink pt-4 text-lg font-bold text-leaf">{t.below}</p>
    </div>
  );
}
