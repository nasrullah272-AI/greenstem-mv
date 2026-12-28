import { Fragment } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { oneDecimal, signed } from "@/lib/pbd";
import { DETAIL, INDICATORS, learningOf, MAIN, PILOT_CAPACITY, reached, resultsOf, type IndicatorId, type Learning, type PilotData, type Results } from "@/lib/performance";
import { LEARNING, PREP, RESULTS } from "@/lib/scenario";
import { rm } from "@/lib/value";
import { List } from "../results/ui";
import Explorer from "./Explorer";
import { Fold, outline } from "./ui";

type Shown = { kind: "none" | "trial" | "simulation"; results: Results; learning: Learning | null; prepBefore: number | null };

/** Every indicator with its baseline, proposed target, result, source, reporter and horizon. Empty until something is measured. */
export default function Performance({ lang, sim, data, onData }: { lang: Lang; sim: boolean; data: PilotData | null; onData: () => void }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.perf;
  const shown: Shown = sim ? { kind: "simulation", results: RESULTS, learning: LEARNING, prepBefore: PREP.before } : data ? { kind: "trial", results: resultsOf(data), learning: learningOf(data), prepBefore: data.prepBefore } : { kind: "none", results: {}, learning: null, prepBefore: null };
  return (
    <div className="flex flex-col gap-9" data-performance={shown.kind}>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="max-w-3xl">
          <h2 className="text-3xl">{t.title}</h2>
          <p className="mt-1 text-lg text-muted">{t.intro}</p>
          <p className="mt-1 font-semibold">{t.targets}</p>
        </div>
        {!sim && <button type="button" onClick={onData} className={outline} data-update-data>{w.data.open}</button>}
      </div>
      {shown.kind === "trial" && <p role="status" className="border-l-8 border-gold bg-sun-soft px-5 py-3 text-lg font-bold text-sun-ink" data-trial>{t.trialLabel}</p>}
      {sim ? <><Explorer lang={lang} /><Fold title={SCALE_TEXT[lang].explore.all} name="all"><Table lang={lang} ids={MAIN} shown={shown} /></Fold></> : <Table lang={lang} ids={MAIN} shown={shown} />}
      <section aria-labelledby="learning-title" data-learning>
        <h3 id="learning-title" className="font-display text-2xl font-semibold">{t.learning}</h3>
        <p className="mt-1">{t.learningText}</p>
        {!shown.learning ? <p className="mt-2 text-lg font-bold text-muted">{t.actualNone}</p> : shown.learning.hidden ? <p className="mt-2 font-bold" data-hidden>{t.hidden}</p> : (
          <>
            <table className="mt-3 w-full max-w-3xl border-collapse">
              <thead><tr className="border-b-2 border-ink text-left">{t.learningHead.map((h, i) => <th key={h} scope="col" className={`py-2 ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
              <tbody>
                {shown.learning.rows.map((r) => (
                  <tr key={r.competency} className="border-b border-line tabular-nums" data-competency={r.competency}>
                    <th scope="row" className="py-2 text-left">{PBD_TEXT[lang].competencies[r.competency]}</th>
                    <td className="py-2 text-right">{oneDecimal(r.before)}%</td>
                    <td className="py-2 text-right">{oneDecimal(r.after)}%</td>
                    <td className="py-2 text-right font-bold">{signed(r.points)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-sm text-muted">{format(t.matched, { n: shown.learning.matched })}{shown.learning.complete !== null && `, ${format(t.complete, { n: oneDecimal(shown.learning.complete) })}`}. {t.learningHead[3]}: {t.points}. {t.noCause}</p>
          </>
        )}
        <p className="mt-2 font-semibold">{t.approach}</p>
      </section>
      {!sim && <Usage lang={lang} />}
      <Fold title={t.detail} name="resources"><Table lang={lang} ids={DETAIL} shown={shown} /></Fold>
    </div>
  );
}

function Table({ lang, ids, shown }: { lang: Lang; ids: readonly IndicatorId[]; shown: Shown }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.perf;
  const now = shown.kind === "none" ? t.head.actual : t.head[shown.kind];
  const value = (id: IndicatorId, v: number): string => {
    if (id === "prepTime") return format(t.less, { n: oneDecimal(v) });
    if (id === "spend" || id === "maintenance" || id === "costPerUse") return rm(v);
    if (id === "idle") return format(t.days, { n: v });
    if (id === "schoolsPerKit") return format(t.perKit, { n: oneDecimal(v) });
    return `${oneDecimal(v)}%`;
  };
  return (
    <ul className="border-t-2 border-ink" data-indicators>
      <li aria-hidden="true" className="hidden gap-x-6 border-b border-line py-2 text-sm font-bold text-muted lg:grid lg:grid-cols-[1.5fr_1fr_1.4fr_1.2fr]">
        {[t.head.indicator, t.head.baseline, t.head.target, now].map((h) => <span key={h}>{h}</span>)}
      </li>
      {ids.map((id) => {
        const rule = INDICATORS[id];
        const x = w.indicators[id];
        const v = shown.results[id];
        const learned = id === "competency" && shown.learning && !shown.learning.hidden;
        const at = v === undefined ? null : reached(id, v);
        const facts: [string, string][] = [[t.head.source, x.source], [t.head.reporter, w.reporters[rule.reporter]], [t.head.horizon, w.horizons[rule.horizon].when]];
        const small = "text-sm font-semibold text-muted lg:hidden";
        return (
          <li key={id} className="grid gap-x-6 gap-y-1 border-b border-line py-3 lg:grid-cols-[1.5fr_1fr_1.4fr_1.2fr]" data-indicator={id} data-measured={v !== undefined || Boolean(learned)}>
            <div>
              <h4 className="font-sans text-lg font-bold leading-snug">{x.name}</h4>
              <p className="text-sm text-leaf">{w.dimensions[rule.dimension]}</p>
            </div>
            <p><span className={small}>{t.head.baseline}: </span>{id === "prepTime" && shown.prepBefore ? format(t.minutes, { n: shown.prepBefore }) : learned ? shown.learning!.rows.map((r) => `${oneDecimal(r.before)}%`).join(" · ") : t.baselineNone}</p>
            <p><span className={small}>{t.head.target}: </span>{x.target ? format(x.target, { n: rule.target ?? "" }) : t.noTarget}</p>
            <div>
              <span className={small}>{now}: </span>
              {learned ? <strong>{shown.learning!.rows.map((r) => signed(r.points)).join(" · ")} <span className="font-normal">{t.points}</span></strong> : v === undefined ? <span className="text-muted">{shown.kind === "simulation" && id === "spend" ? t.notHere : t.actualNone}</span> : <strong className="text-xl tabular-nums">{value(id, v)}</strong>}
              {at !== null && <span className="block text-sm">{at ? t.at : t.notYet}</span>}
            </div>
            <p className="text-sm text-muted lg:col-span-4">{facts.map(([k, y], i) => <Fragment key={k}>{i > 0 && " · "}{k}: {y}</Fragment>)}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Use and fulfilment, side by side, for the two-kit pilot. */
function Usage({ lang }: { lang: Lang }) {
  const t = WORKSPACE_TEXT[lang].perf.usage;
  const c = PILOT_CAPACITY;
  const facts: [string, string][] = [[String(c.slots), t.slots], [String(c.needed), t.loans], [`${c.utilisation.toFixed(1)}%`, t.use], [`${((c.met / c.needed) * 100).toFixed(0)}%`, t.met]];
  return (
    <section aria-labelledby="usage-title" className="border-y-2 border-ink py-6" data-usage>
      <h3 id="usage-title" className="font-display text-2xl font-semibold">{t.title}</h3>
      <dl className="mt-3 flex flex-wrap gap-x-12 gap-y-4">
        {facts.map(([v, k]) => <div key={k} className="flex flex-col-reverse"><dt className="max-w-44">{k}</dt><dd className="text-3xl font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <div className="mt-4 grid gap-x-12 gap-y-4 lg:grid-cols-2">
        <p>{t.text} {t.separate}</p>
        <div>
          <h4 className="font-sans font-bold">{t.do}</h4>
          <List items={t.doItems} />
          <p className="mt-2 font-bold">{t.never}</p>
        </div>
      </div>
    </section>
  );
}
