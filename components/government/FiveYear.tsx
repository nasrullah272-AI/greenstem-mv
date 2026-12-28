import { AUDIT, sumOf } from "@/lib/growth";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { rm } from "@/lib/value";

const n = (x: number) => x.toLocaleString("en-US");
const COSTS = ["equipment", "service", "maintenance", "basic", "consumables", "replacement"] as const;

/** Shows where RM5.46 million comes from, line by line and year by year. */
export default function FiveYear({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].five;
  const row = (k: string, v: number, strong = false) => <div key={k} className={`flex justify-between gap-6 border-b border-line py-2 ${strong ? "font-bold" : ""}`}><dt>{k}</dt><dd className="tabular-nums">{rm(v)}</dd></div>;
  return (
    <div className="flex flex-col gap-5" data-five-year>
      <p className="w-fit bg-sun-soft px-4 py-2 font-semibold text-sun-ink">{t.label}</p>
      <p className="max-w-4xl">{t.intro}</p>
      <dl className="max-w-2xl border-t-2 border-ink" data-reconcile>
        {row(t.parts.equipment, sumOf("equipment"))}{row(t.parts.service, sumOf("service"))}
        {row(t.simple, sumOf("equipment") + sumOf("service"), true)}
        {(["maintenance", "basic", "consumables", "replacement"] as const).map((k) => row(t.parts[k], sumOf(k)))}
        {row(t.sum, sumOf("total"), true)}
      </dl>
      <p className="-mb-3 font-bold">{t.years}</p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.title}>
        <table className="w-full min-w-[60rem] border-collapse text-sm tabular-nums" data-audit>
          <thead><tr className="border-b-2 border-ink">{t.head.map((h, i) => <th key={h} scope="col" className={`px-1.5 py-2 align-bottom ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
          <tbody>
            {AUDIT.map((y) => <tr key={y.year} className="border-b border-line"><th scope="row" className="px-1.5 py-2 text-left">{y.year}</th>{[n(y.schools), n(y.added), y.hubs, y.kitsBefore, y.kitsAdded, ...COSTS.map((k) => n(y[k])), n(y.total), n(y.running)].map((c, i) => <td key={i} className="px-1.5 py-2 text-right">{c}</td>)}</tr>)}
            <tr className="font-bold"><th scope="row" className="px-1.5 py-2 text-left">{t.total}</th><td colSpan={5} />{COSTS.map((k) => <td key={k} className="px-1.5 py-2 text-right">{n(sumOf(k))}</td>)}<td className="px-1.5 py-2 text-right">{n(sumOf("total"))}</td><td /></tr>
          </tbody>
        </table>
      </div>
      <p className="max-w-4xl">{format(t.compare, { own: rm(sumOf("own")) })} {t.excluded}</p>
      <p className="max-w-4xl font-semibold">{t.pilot}</p>
    </div>
  );
}
