import { Fragment } from "react";
import { format, type Lang } from "@/lib/i18n";
import { DASHBOARD_TEXT } from "@/lib/i18n/dashboard";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { oneDecimal, signed } from "@/lib/pbd";
import { DETAIL, INDICATORS, learningOf, MAIN, PILOT_CAPACITY, reached, resultsOf, type IndicatorId, type PilotData } from "@/lib/performance";
import { LEARNING, PREP, RESULTS } from "@/lib/scenario";
import { PILOT, rm } from "@/lib/value";
import { List } from "../results/ui";
import Dashboard, { ServiceGauges, type Shown } from "./Dashboard";
import { Verdict } from "./DecisionRules";
import Headlines from "./Headlines";
import { Fold, outline } from "./ui";

/**
 * Performance as a dashboard. The pictures come first; baselines, sources, reporters and the reasons behind the figures
 * fold away below, so nothing is lost and little has to be read.
 */
export default function Performance({ lang, sim, data, onData }: { lang: Lang; sim: boolean; data: PilotData | null; onData: () => void }) {
  const w = WORKSPACE_TEXT[lang];
  const t = w.perf;
  const d = DASHBOARD_TEXT[lang];
  const shown: Shown = sim ? { kind: "simulation", results: RESULTS, learning: LEARNING, prep: PREP } : data ? { kind: "trial", results: resultsOf(data), learning: learningOf(data), prep: data.prepBefore && data.prepAfter !== undefined ? { before: data.prepBefore, after: data.prepAfter } : null } : { kind: "none", results: {}, learning: null, prep: null };
  return (
    <div className="flex flex-col gap-6" data-performance={shown.kind}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className="text-3xl">{t.title}</h2>
          <p className="mt-1 text-muted">{t.targets}</p>
        </div>
        {!sim && <button type="button" onClick={onData} className={outline} data-update-data>{w.data.open}</button>}
      </div>
      {shown.kind === "trial" && <p role="status" className="border-l-8 border-gold bg-sun-soft px-5 py-3 text-lg font-bold text-sun-ink" data-trial>{t.trialLabel}</p>}
      {!sim && <Headlines lang={lang} data={data} />}
      {!sim && data && <Verdict lang={lang} data={data} />}
      <Dashboard lang={lang} shown={shown} />
      <div>
        {!sim && <Fold title={d.gauges} name="gauges"><ServiceGauges lang={lang} results={shown.results} /></Fold>}
        {!sim && <Fold title={STRATEGY_TEXT[lang].method.title} name="method"><Method lang={lang} /></Fold>}
        <Fold title={d.details} name="all">
          <Table lang={lang} ids={MAIN} shown={shown} />
          <p className="mt-4">{t.approach} {t.noCause}</p>
        </Fold>
        {!sim && <Fold title={d.usage} name="usage"><Usage lang={lang} /></Fold>}
        <Fold title={t.detail} name="resources"><Table lang={lang} ids={DETAIL} shown={shown} /></Fold>
      </div>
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
    if (id === "completion" || id === "voice") return `${v}/${PILOT.schools}`;
    if (id === "competency") return `${v}/3`;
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
            <p><span className={small}>{t.head.baseline}: </span>{id === "prepTime" && shown.prep ? format(t.minutes, { n: shown.prep.before }) : learned ? shown.learning!.rows.map((r) => `${oneDecimal(r.before)}%`).join(" · ") : t.baselineNone}</p>
            <p><span className={small}>{t.head.target}: </span>{x.target ? format(x.target, { n: rule.target ?? "" }) : t.noTarget}</p>
            <div>
              <span className={small}>{now}: </span>
              {learned ? <strong>{shown.learning!.rows.map((r) => signed(r.points)).join(" · ")} <span className="font-normal">{t.points}</span></strong> : v === undefined ? <span className="text-muted">{shown.kind === "simulation" && (id === "spend" || id === "completion" || id === "voice") ? t.notHere : t.actualNone}</span> : <strong className="text-xl tabular-nums">{value(id, v)}</strong>}
              {at !== null && <span className="block text-sm">{at ? t.at : t.notYet}</span>}
            </div>
            <p className="text-sm text-muted lg:col-span-4">{facts.map(([k, y], i) => <Fragment key={k}>{i > 0 && " · "}{k}: {y}</Fragment>)}</p>
            {shown.kind === "simulation" && id in SCALE_TEXT[lang].actions && <p className="text-sm lg:col-span-4"><strong className="text-leaf">{DASHBOARD_TEXT[lang].action}:</strong> {SCALE_TEXT[lang].actions[id as keyof (typeof SCALE_TEXT)["en"]["actions"]]}</p>}
          </li>
        );
      })}
    </ul>
  );
}

/** How learning would be judged, and what such a small pilot cannot say. */
function Method({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].method;
  return <div className="grid gap-x-12 gap-y-4 lg:grid-cols-2" data-method><List items={t.items} /><div><h4 className="font-sans font-bold">{t.limits}</h4><List items={t.limitItems} /></div></div>;
}

/** Use and fulfilment, side by side, for the two-kit pilot. */
function Usage({ lang }: { lang: Lang }) {
  const t = WORKSPACE_TEXT[lang].perf.usage;
  const c = PILOT_CAPACITY;
  const facts: [string, string][] = [[String(c.slots), t.slots], [String(c.needed), t.loans], [`${c.utilisation.toFixed(0)}%`, t.use], [`${((c.met / c.needed) * 100).toFixed(0)}%`, t.met]];
  return (
    <section aria-label={t.title} data-usage>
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
