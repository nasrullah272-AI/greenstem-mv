import { format, type Lang } from "@/lib/i18n";
import { GOVERNMENT_TEXT } from "@/lib/i18n/government";
import { BASELINE, breakEven, costOf, PILOT, rm } from "@/lib/value";
import KindBadge from "./KindBadge";

const YEARS = 5;
const SOURCE = "https://sites.google.com/moe.gov.my/dashboard/senarai-projek-sewaan-kpm/pdp-fasa-3-aceteam";

/** The five-year view of Model C (V3.1). Every amount comes from the simulator's own functions and original assumptions. */
export default function ContractView({ lang }: { lang: Lang }) {
  const t = GOVERNMENT_TEXT[lang].contract;
  const n = BASELINE.schools;
  const c = costOf("provider", BASELINE, YEARS);
  const gap = c.total - costOf("own", BASELINE, YEARS).total;
  const equal = breakEven("provider", BASELINE, YEARS);
  const rows: [string, string][] = [
    [t.now, rm(BASELINE.providerFee / 12, true)],
    [t.equal, equal === null ? t.noEqual : rm(equal / 12, true)],
    [t.difference, format(gap >= 0 ? t.more : t.less, { amount: rm(Math.abs(gap)) })],
  ];
  const big = "text-4xl font-bold tabular-nums leading-tight";
  return (
    <div className="flex flex-col gap-8" data-contract>
      <div>
        <h2 className="text-3xl">{t.title}</h2>
        <p className="mt-2 max-w-3xl text-lg text-muted">{t.intro}</p>
        <p className="mt-3 max-w-3xl text-sm">
          <KindBadge lang={lang} kind="assumption" /> {t.base}
        </p>
      </div>
      <dl className="grid border-t-4 border-brand md:grid-cols-3">
        <div className="bg-white p-5">
          <dt className="font-semibold">{format(t.yearly, { n })}</dt>
          <dd>
            <p className={big} data-yearly>{rm(c.service / YEARS)}</p>
            <p className="text-sm text-muted">{format(t.yearlyText, { fee: rm(BASELINE.providerFee), month: rm(BASELINE.providerFee / 12, true) })}</p>
          </dd>
        </div>
        <div className="bg-brand p-5 text-white">
          <dt className="font-semibold text-sun">{t.committed}</dt>
          <dd>
            <p className={big} data-committed>{rm(c.service)}</p>
            <p className="text-sm text-[#e4ece9]">{format(t.committedText, { n })}</p>
          </dd>
        </div>
        <div className="bg-white p-5">
          <dt className="font-semibold">{format(t.total, { n })}</dt>
          <dd>
            <p className={big} data-total>{rm(c.total)}</p>
            <p className="text-sm text-muted">{format(t.totalText, { basic: rm(c.basic), consumables: rm(c.consumables) })}</p>
          </dd>
        </div>
      </dl>
      <section>
        <h3 className="mb-3 text-xl font-bold">{t.lineTitle}</h3>
        <ol className="grid gap-4 lg:grid-cols-[11rem_9rem_1fr_11rem]">
          <li>
            <p className="bg-teal px-3 py-3 text-center font-bold text-white">{t.pilot}</p>
            <p className="mt-1.5 text-sm">{format(t.pilotText, { ceiling: rm(PILOT.ceiling) })}</p>
          </li>
          <li className="flex items-start">
            <p className="w-full border-2 border-ink bg-white px-3 py-3 text-center text-sm font-bold">{t.decide}</p>
          </li>
          <li>
            <ul className="grid grid-cols-5 border-2 border-dashed border-edge bg-white">
              {[1, 2, 3, 4, 5].map((y) => (
                <li key={y} className="border-r border-dashed border-edge py-3 text-center text-sm last:border-0">
                  {format(t.year, { n: y })}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-sm font-semibold">{t.term}</p>
          </li>
          <li>
            <p className="border-2 border-ink bg-white px-3 py-3 text-center text-sm font-bold">{t.after}</p>
            <p className="mt-1.5 text-sm">{t.afterText}</p>
          </li>
        </ol>
      </section>
      <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-2">
        <section>
          <h3 className="mb-2 text-xl font-bold">{t.compareTitle}</h3>
          <table className="w-full border-collapse border-t-2 border-ink tabular-nums" data-compare>
            <tbody>
              {rows.map(([k, v], i) => (
                <tr key={k} className={i === 2 ? "font-bold" : ""}>
                  <th scope="row" className={`border-b border-line py-2.5 text-left ${i === 2 ? "" : "font-normal"}`}>
                    {k}
                  </th>
                  <td className="border-b border-line py-2.5 text-right font-semibold">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm">{t.early}</p>
        </section>
        <section>
          <h3 className="mb-2 text-xl font-bold">{t.dutiesTitle}</h3>
          <ul className="list-disc border-t-2 border-ink pl-5 pt-3">
            {t.duties.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">{t.dutiesNote}</p>
        </section>
      </div>
      <aside className="border-l-[6px] border-gold bg-white p-5">
        <h3 className="font-bold">{t.precedentTitle}</h3>
        <p className="mt-1">
          {t.precedent}{" "}
          <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="font-semibold text-leaf underline">
            {t.source}
          </a>
          , {t.read}.
        </p>
      </aside>
    </div>
  );
}
