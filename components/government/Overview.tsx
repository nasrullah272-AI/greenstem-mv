import { CONFIRMED, GATES } from "@/lib/governance";
import { format, type Lang } from "@/lib/i18n";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT, type View } from "@/lib/i18n/workspace";
import { oneDecimal } from "@/lib/pbd";
import { HORIZON_IDS, INDICATORS } from "@/lib/performance";
import { AREAS, areaShare, HUBS, KITS, MET, RESULTS, SCHOOLS, SLOTS, STUDENTS, TRENDS, YEAR_ONE } from "@/lib/scenario";
import { schedule } from "@/lib/schedule";
import { rm } from "@/lib/value";
import Finance from "./Finance";
import Headlines from "./Headlines";
import Timetable from "./Timetable";
import { primary, quiet } from "./ui";

const n = (x: number) => x.toLocaleString("en-US");

/** What a decision-maker needs first: where the pilot stands, five headline indicators, the timetable, the money and the one thing to do next. */
export default function Overview({ lang, sim, onSim, onView }: { lang: Lang; sim: boolean; onSim: () => void; onView: (v: View) => void }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.overview;
  const s = STRATEGY_TEXT[lang];
  return (
    <div className="flex flex-col gap-10" data-overview={sim ? "simulation" : "actual"}>
      {sim ? <Simulation lang={lang} /> : (
        <section aria-labelledby="real-title" className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 id="real-title" className="text-3xl" data-pilot-status>{w.real.title}</h2>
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
          <button type="button" onClick={onSim} className={primary} data-open-simulation>{w.sim.open}</button>
        </section>
      )}
      <section aria-labelledby="decision-title" className="on-dark bg-brand p-6 text-white sm:p-8" data-decision>
        <h2 id="decision-title" className="font-sans text-base font-bold text-sun">{sim ? t.simDecision : s.priority.title}</h2>
        <p className="mt-1 max-w-4xl font-display text-3xl font-semibold leading-tight">{sim ? t.simDecisionText : s.priority.text}</p>
        {sim ? <ul className="mt-3 max-w-4xl list-disc space-y-1 pl-5 text-[#e4ece9]">{t.simWhy.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 max-w-4xl text-[#e4ece9]">{s.priority.why}</p>}
        <button type="button" onClick={() => onView("governance")} className="mt-4 min-h-12 bg-white px-5 text-lg font-bold text-brand hover:bg-brand-soft" data-to-governance>{sim ? SCALE_TEXT[lang].rec.threeTitle : s.priority.open} →</button>
      </section>
      {!sim && (
        <>
          <div><Headlines lang={lang} data={null} /><button type="button" onClick={() => onView("performance")} className={`${quiet} mt-2`}>{s.headlines.more}</button></div>
          <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
            <section aria-labelledby="rotation-title" data-rotation>
              <h2 id="rotation-title" className="text-2xl">{s.rotation.title}</h2>
              <p className="mb-3 text-muted">{s.rotation.text}</p>
              <Timetable lang={lang} loans={schedule(0).loans} />
              <p className="mt-3 text-sm">{s.rotation.downtime}</p>
              <button type="button" onClick={() => onView("whatif")} className={quiet}>{t.testDelay}</button>
            </section>
            <Finance lang={lang} />
          </div>
        </>
      )}
      <section aria-labelledby="horizon-title">
        <h2 id="horizon-title" className="mb-3 text-2xl">{t.horizons}</h2>
        <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5" data-horizons>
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
      <div><h2 className="max-w-4xl text-3xl">{SCALE_TEXT[lang].headline}</h2><p className="mt-2 text-muted">{w.sim.text}</p></div>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" data-simulated-facts>
        {facts.map(([value, name, more]) => (
          <div key={name}>
            <dd className="text-4xl font-bold tabular-nums">{value}</dd>
            <dt className="font-bold">{name}</dt>
            <dd className="text-sm text-muted">{more}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[1.25fr_1fr] [&>*]:min-w-0">
        <Hubs lang={lang} />
        <Against lang={lang} />
      </div>
    </div>
  );
}

/** One dot for each hub. Filled and hollow, so that colour is never the only sign. */
function Hubs({ lang }: { lang: Lang }) {
  const t = WORKSPACE_TEXT[lang].overview;
  const h = SCALE_TEXT[lang].hubs;
  const dot = (at: boolean) => `inline-block h-4 w-4 rounded-full ${at ? "bg-teal" : "border-[3px] border-ochre bg-white"}`;
  return (
    <section aria-labelledby="areas-title" data-areas>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 id="areas-title" className="text-2xl">{h.title}</h2><p className="text-sm text-muted">{h.each}</p></div>
      <ul className="mt-2">
        {AREAS.map((a) => (
          <li key={a.id} className="grid items-center gap-x-5 gap-y-2 border-t border-line py-4 sm:grid-cols-[9.5rem_1fr_auto]" data-area={a.id}>
            <p><strong className="block text-lg">{t.areaNames[a.id]}</strong><span className="text-sm text-muted">{format(t.areaText, { schools: a.schools })}</span></p>
            <div>
              <span aria-hidden="true" className="flex flex-wrap gap-1.5">{Array.from({ length: a.hubs }, (_, i) => <span key={i} className={dot(i < a.onTarget)} />)}</span>
              <span className="mt-1 block text-sm">{format(h.count, { n: a.onTarget, all: a.hubs })}: {h.at}</span>
            </div>
            <strong className="text-2xl tabular-nums">{areaShare(a).toFixed(1)}%</strong>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-3 text-sm">{([[true, h.at], [false, h.below]] as const).map(([at, name]) => <span key={name} className="flex items-center gap-2"><span aria-hidden="true" className={dot(at)} />{name}</span>)}</p>
    </section>
  );
}

const SHOWN = ["prepTime", "fulfilment", "access", "onTime", "functional"] as const;
function Against({ lang }: { lang: Lang }) {
  const w = WORKSPACE_TEXT[lang];
  const t = SCALE_TEXT[lang];
  return (
    <section aria-labelledby="against-title" data-against>
      <h2 id="against-title" className="text-2xl">{t.against}</h2>
      <ul className="mt-2">
        {SHOWN.map((id) => {
          const v = RESULTS[id]!;
          const target = INDICATORS[id].target;
          const scale = id === "prepTime" ? 50 : 100;
          return (
            <li key={id} className="border-t border-line py-2.5">
              <p className="flex items-baseline justify-between gap-3"><strong>{w.indicators[id].name}</strong><strong className="text-xl tabular-nums">{id === "prepTime" ? "−" : ""}{oneDecimal(v)}%</strong></p>
              <div aria-hidden="true" className="relative mt-1.5 h-2.5 bg-brand-soft"><div className="h-full bg-teal" style={{ width: `${(v / scale) * 100}%` }} /><div className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(target / scale) * 100}%` }} /></div>
              <p className="mt-1 text-sm text-muted">{format(t.from, { n: TRENDS[id][0]! })}. {format(t.proposedTarget, { n: target })}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
