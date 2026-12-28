import { CONFIRMED, GATES } from "@/lib/governance";
import { format, type Lang } from "@/lib/i18n";
import { WORKSPACE_TEXT, type View } from "@/lib/i18n/workspace";
import { HORIZON_IDS, INDICATORS } from "@/lib/performance";
import { AREAS, areaShare, HUBS, KITS, MET, QUARTERS, SCHOOLS, SLOTS, STUDENTS, YEAR_ONE } from "@/lib/scenario";
import { rm } from "@/lib/value";
import { outline, quiet } from "./ui";

const n = (x: number) => x.toLocaleString("en-US");
const TARGET = INDICATORS.fulfilment.target;

/** What a decision-maker needs first: where the programme stands, what needs attention, and the defensible decision. */
export default function Overview({ lang, sim, onSim, onView }: { lang: Lang; sim: boolean; onSim: () => void; onView: (v: View) => void }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.overview;
  return (
    <div className="flex flex-col gap-10" data-overview={sim ? "simulation" : "actual"}>
      {sim ? <Simulation lang={lang} /> : (
        <section aria-labelledby="real-title" className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 id="real-title" className="text-3xl">{w.real.title}</h2>
            <p className="mt-1 text-lg text-muted">{w.real.text}</p>
            <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-4" data-actual>
              {w.real.facts.map(([value, name]) => (
                <div key={name} className="flex flex-col-reverse">
                  <dt className="text-muted">{name}</dt>
                  <dd className="text-4xl font-bold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <button type="button" onClick={onSim} className={outline} data-open-simulation>{w.sim.open}</button>
        </section>
      )}
      <section aria-labelledby="decision-title" className="on-dark bg-brand p-6 text-white sm:p-8" data-decision>
        <h2 id="decision-title" className="font-sans text-base font-bold text-sun">{sim ? t.simDecision : t.decision}</h2>
        <p className="mt-1 max-w-4xl font-display text-3xl font-semibold leading-tight">{sim ? t.simDecisionText : t.decisionText}</p>
        {sim ? <ul className="mt-3 max-w-4xl list-disc space-y-1 pl-5 text-[#e4ece9]">{t.simWhy.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-3 max-w-4xl text-[#e4ece9]">{t.ask}</p>}
      </section>
      {!sim && (
        <section aria-labelledby="attention-title">
          <h2 id="attention-title" className="mb-3 text-2xl">{t.attention}</h2>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-3" data-attention>
            {t.items.map((x) => (
              <li key={x.title} className="flex flex-col border-t-4 border-teal pt-3">
                <h3 className="font-sans text-lg font-bold leading-snug">{x.title}</h3>
                <p className="mt-1">{x.text}</p>
                <button type="button" onClick={() => onView(x.view)} className={`${quiet} mt-auto w-fit pt-1`}>{x.open}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="horizon-title">
        <h2 id="horizon-title" className="mb-3 text-2xl">{t.horizons}</h2>
        <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" data-horizons>
          {HORIZON_IDS.map((h) => (
            <li key={h} className="border-t-2 border-ink pt-2.5">
              <p className="text-lg font-bold">{w.horizons[h].when}</p>
              <p className="font-semibold text-leaf">{w.horizons[h].name}</p>
              <p className="mt-1">{w.horizons[h].text}</p>
            </li>
          ))}
        </ol>
      </section>
      <p className="sr-only" data-gates>{format(w.gov.count, { n: CONFIRMED.length, all: GATES.length })}</p>
    </div>
  );
}

function Simulation({ lang }: { lang: Lang }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.overview;
  const k = t.kpis;
  const facts: [string, string, string][] = [
    [n(SCHOOLS), k.schools, format(k.schoolsText, { students: n(STUDENTS), hubs: HUBS, kits: KITS })],
    [`${((MET / SCHOOLS) * 100).toFixed(0)}%`, k.met, format(k.metText, { met: n(MET), all: n(SCHOOLS) })],
    [`${((MET / SLOTS) * 100).toFixed(1)}%`, k.use, format(k.useText, { met: n(MET), slots: n(SLOTS) })],
    [`RM${(YEAR_ONE / 1e6).toFixed(2)}m`, k.cost, format(k.costText, { each: rm(YEAR_ONE / MET) })],
  ];
  return (
    <div className="flex flex-col gap-8">
      <p className="text-muted">{w.sim.text}</p>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" data-simulated-facts>
        {facts.map(([value, name, more]) => (
          <div key={name}>
            <dd className="text-4xl font-bold tabular-nums">{value}</dd>
            <dt className="font-bold">{name}</dt>
            <dd className="text-sm text-muted">{more}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">
        <section aria-labelledby="areas-title" data-areas>
          <h2 id="areas-title" className="text-2xl">{t.areas}</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {AREAS.map((a) => {
              const share = areaShare(a);
              return (
                <li key={a.id} data-area={a.id}>
                  <p className="flex items-baseline justify-between gap-4"><span><strong>{t.areaNames[a.id]}</strong> · <span className="text-sm text-muted">{format(t.areaText, { schools: a.schools })}</span></span><strong className="text-xl tabular-nums">{share.toFixed(1)}%</strong></p>
                  <div aria-hidden="true" className="relative mt-1 h-5 bg-brand-soft">
                    <div className={`h-full ${share < TARGET ? "bg-ochre" : "bg-teal"}`} style={{ width: `${share}%` }} />
                    <div className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${TARGET}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-right text-sm font-semibold">{format(t.target, { n: TARGET })}</p>
        </section>
        <Trend lang={lang} />
      </div>
    </div>
  );
}

/** Two lines on one percentage scale, each named at its end. */
function Trend({ lang }: { lang: Lang }) {
  const t = WORKSPACE_TEXT[lang].overview;
  const W = 520, H = 230, L = 38, R = 12, T = 22, B = 30;
  const x = (i: number) => L + 14 + (i * (W - L - R - 40)) / 3;
  const y = (v: number) => T + ((100 - v) / 60) * (H - T - B);
  return (
    <section aria-labelledby="trend-title" data-trend>
      <h2 id="trend-title" className="text-2xl">{t.trend}</h2>
      <p className="text-sm text-muted">{t.trendText}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={(["met", "use"] as const).map((k) => `${t.series[k]}: ${QUARTERS[k].map((v, i) => `${format(t.quarter, { n: i + 1 })} ${v.toFixed(0)}%`).join(", ")}`).join(". ")} className="mt-2 w-full">
        {[40, 60, 80, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" />
            <text x={L - 6} y={y(v) + 5} textAnchor="end" fontSize="14" fill="#465a66">{v}</text>
          </g>
        ))}
        {QUARTERS.met.map((_, i) => <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="15" fill="#465a66">{format(t.quarter, { n: i + 1 })}</text>)}
        {([["met", "#087f8c"], ["use", "#7f5a16"]] as const).map(([k, colour]) => (
          <g key={k}>
            <polyline points={QUARTERS[k].map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={colour} strokeWidth="3" />
            {QUARTERS[k].map((v, i) => (
              <g key={i}>
                <circle cx={x(i)} cy={y(v)} r="5" fill={colour} stroke="#f5f7fa" strokeWidth="2" />
                {(i === 0 || i === 3) && <text x={x(i)} y={y(v) - 11} textAnchor="middle" fontSize="15" fontWeight="700" fill="#172b36">{v.toFixed(0)}</text>}
              </g>
            ))}
            <text x={x(1.5)} y={y((QUARTERS[k][1] + QUARTERS[k][2]) / 2) + 26} textAnchor="middle" fontSize="15" fontWeight="600" fill="#172b36">{t.series[k]}</text>
          </g>
        ))}
      </svg>
    </section>
  );
}
