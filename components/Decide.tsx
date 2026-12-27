"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { beforeOf, DIMENSIONS, indicators, RISKS, type Indicator } from "@/lib/command";
import { format, type Lang } from "@/lib/i18n";
import { AREAS, GOVERNMENT_TEXT, type Area } from "@/lib/i18n/government";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { COOL_SCHOOL_JOURNEY, type Journey } from "@/lib/journey";
import { impactInputs, type ImpactInputs } from "@/lib/measures";
import { PARTNERS } from "@/lib/mobilise";
import { ORGANISATIONS } from "@/lib/opportunities";
import { BASELINE, capacityOf, costOf, DECISIONS, KINDS, PILOT, rm, TARGETS, type Kind } from "@/lib/value";
import { SYNTHETIC_RECORDS, summarise } from "@/lib/gsca";
import { signed } from "./DotRow";
import { useJourney } from "./JourneyState";
import ContractView from "./ContractView";
import KindBadge from "./KindBadge";
import PilotView from "./PilotView";
import { Card, List } from "./results/ui";
import Simulator from "./Simulator";

const TABS = ["centre", "pilot", "simulator", "contract"] as const;
type Tab = (typeof TABS)[number];

/** Stages 1 and 8 (T16): the need, what is known, and the decision. Nothing is sent, stored or approved here. */
export default function Decide({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang];
  const w = GOVERNMENT_TEXT[lang];
  const { journey, start } = useJourney();
  const [tab, setTab] = useState<Tab>("centre");
  const buttons = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const go = (next: Tab) => {
    setTab(next);
    buttons.current[next]?.focus();
  };
  // The Identify and Improve links in the journey bar lead to the first tab, also from another tab.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('nav[data-journey] a[href*="/decide"]') : null;
      if (link) setTab("centre");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-4xl font-bold">{w.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{w.intro}</p>
      </div>
      <p role="note" className="flex items-start gap-3 rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink">
        <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-xs font-bold text-ink">{t.label}</span>
        <span className="font-semibold">{t.note}</span>
      </p>
      <div role="tablist" aria-label={t.title} className="flex flex-wrap gap-x-7 border-b border-line print:hidden">
        {TABS.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              buttons.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls="decide-panel"
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(TABS[(i + 1) % TABS.length]!);
              if (e.key === "ArrowLeft") go(TABS[(i + TABS.length - 1) % TABS.length]!);
            }}
            className={`-mb-px min-h-12 border-b-4 px-1 py-2 text-lg ${tab === id ? "border-teal font-bold text-ink" : "border-transparent font-semibold text-muted hover:text-ink"}`}
          >
            {id === "contract" ? w.tab : t.tabs[id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="decide-panel" aria-labelledby={`tab-${tab}`} data-tab={tab}>
        {tab === "centre" ? <Centre lang={lang} journey={journey} onLoad={() => start(COOL_SCHOOL_JOURNEY)} onTab={setTab} /> : tab === "pilot" ? <PilotView lang={lang} /> : tab === "simulator" ? <Simulator lang={lang} /> : <ContractView lang={lang} />}
      </div>
    </div>
  );
}

/** Where each area's detail lives: another tab, another page, or a part of the full evidence below. */
const GO: Record<Area, { tab?: Tab; anchor?: string; page?: string }> = {
  pilot: { tab: "pilot" }, resources: { tab: "pilot" }, finance: { tab: "simulator" }, partners: { page: "/connect" },
  outcomes: { anchor: "dimension-policy" }, equity: { anchor: "dimension-equity" }, value: { anchor: "dimensions-title" }, governance: { anchor: "conditions" },
};
const AREA_KIND: Record<Area, Kind> = { pilot: "assumption", outcomes: "synthetic", resources: "assumption", partners: "notMeasured", equity: "notMeasured", finance: "assumption", value: "notMeasured", governance: "notMeasured" };

/** One line for each area a programme owner asks about, worked out from the same rules as the detail. */
function Areas({ lang, onTab }: { lang: Lang; onTab: (t: Tab) => void }) {
  const w = GOVERNMENT_TEXT[lang];
  const s = summarise(SYNTHETIC_RECORDS);
  const cap = capacityOf(PILOT.kits, PILOT.schools, BASELINE);
  const own = costOf("own", BASELINE, 5).total;
  const values: Record<Area, Record<string, string | number>> = {
    pilot: { schools: PILOT.schools, pupils: PILOT.pupils },
    outcomes: { change: signed(s.change!), n: s.matched },
    resources: { needed: cap.needed, slots: cap.slots, percent: cap.utilisation.toFixed(1) },
    partners: { n: ORGANISATIONS.filter((o) => o.kind === "real").length },
    equity: { target: TARGETS.access },
    finance: { pool: rm(costOf("pool", BASELINE, 5).total - own), provider: rm(costOf("provider", BASELINE, 5).total - own) },
    value: {},
    governance: { n: RISKS.filter((r) => beforeOf(r) === "pilot").length },
  };
  const link = "mt-auto inline-flex min-h-11 w-fit items-center pt-1 font-semibold text-leaf underline";
  const show = (anchor: string) => {
    const el = document.getElementById(anchor);
    el?.closest("details")?.setAttribute("open", "");
    el?.scrollIntoView({ block: "start" });
  };
  return (
    <section aria-labelledby="areas-title">
      <h2 id="areas-title" className="text-2xl">
        {w.areasTitle}
      </h2>
      <p className="mt-1">{w.noOutcome}</p>
      <ul className="mt-4 grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" data-areas>
        {AREAS.map((a) => {
          const { tab, anchor, page } = GO[a];
          return (
            <li key={a} className="flex flex-col gap-1 border-t-2 border-ink pt-3" data-area={a}>
              <h3 className="text-lg font-bold leading-snug">{w.areas[a].name}</h3>
              {/* A count of public web pages is not a measurement of the programme, so it carries no measurement label. */}
              {a !== "partners" && <p><KindBadge lang={lang} kind={AREA_KIND[a]} /></p>}
              <p className="text-sm">{format(w.areas[a].now, values[a])}</p>
              {page ? (
                <Link href={lang === "en" ? `${page}?lang=en` : page} className={link}>{w.areas[a].open}</Link>
              ) : (
                <button type="button" onClick={() => (tab ? onTab(tab) : show(anchor!))} className={link}>{w.areas[a].open}</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Centre({ lang, journey, onLoad, onTab }: { lang: Lang; journey: Journey; onLoad: () => void; onTab: (t: Tab) => void }) {
  const t = VALUE_TEXT[lang];
  const x = impactInputs(journey);
  const rows = indicators(journey);
  return (
    <div className="flex flex-col gap-6">
      <Decision lang={lang} />
      <Areas lang={lang} onTab={onTab} />
      <section id="need" className="scroll-mt-4">
        <Card title={t.need.title}>
          <p className="max-w-4xl font-semibold">{t.need.text}</p>
          <List items={t.need.items} className="mt-2 text-sm" />
          <p className="mt-3 text-sm text-muted">{t.need.evidence}</p>
        </Card>
      </section>
      <details className="border-t-2 border-ink pt-1" data-evidence>
        <summary className="min-h-12 cursor-pointer py-3 text-xl font-bold text-leaf underline">{GOVERNMENT_TEXT[lang].allTitle}</summary>
        <div className="flex flex-col gap-6 pt-3">
      <Card title={t.kindsTitle}>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-legend>
          {KINDS.map((k) => (
            <div key={k}>
              <dt>
                <KindBadge lang={lang} kind={k} />
              </dt>
              <dd className="mt-1 text-sm">{t.kinds[k].text}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Context lang={lang} x={x} onLoad={onLoad} />
      <section aria-labelledby="dimensions-title" className="flex flex-col gap-3">
        <h2 id="dimensions-title" className="scroll-mt-4 text-2xl font-bold">
          {t.dimensionsTitle}
        </h2>
        <p>{t.noScore}</p>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {DIMENSIONS.map((d, i) => (
            <section key={d} id={`dimension-${d}`} className={`scroll-mt-4 rounded-lg border border-line bg-white p-5 ${i === 0 ? "lg:col-span-2" : ""}`} data-dimension={d}>
              <h3 className="text-lg font-bold">
                {i + 1}. {t.dimensions[d].name}
              </h3>
              <p className="mb-2 text-sm text-muted">{t.dimensions[d].question}</p>
              <ul className={i === 0 ? "grid gap-x-8 lg:grid-cols-2" : ""}>
                {rows.filter((r) => r.dimension === d).map((r) => (
                  <Row key={r.id} lang={lang} r={r} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {x.gsca && x.students !== null && <Groups lang={lang} x={x} />}
        <div id="conditions" className="scroll-mt-4"><Card title={t.risksTitle}>
          {(["pilot", "scale"] as const).map((b) => (
            <div key={b} className="mb-3" data-risks={b}>
              <h3 className="mb-1 font-sans text-sm font-bold">{t.risksBefore[b]}</h3>
              <List items={RISKS.filter((r) => beforeOf(r) === b).map((r) => t.risks[r])} className="text-sm" />
            </div>
          ))}
        </Card></div>
      </div>
        </div>
      </details>
    </div>
  );
}

function Decision({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang].decision;
  return (
    <section aria-labelledby="decision-title" className="on-dark rounded-lg bg-brand p-6 text-white" data-decision>
      <h2 id="decision-title" className="font-sans text-sm font-bold uppercase tracking-wide text-sun">
        {t.title}
      </h2>
      <p className="mt-1 text-3xl font-bold leading-tight">{t.recommendation}</p>
      <p className="mt-2 max-w-4xl text-[#e4ece9]">{t.because}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {DECISIONS.map((d) => (
          <li key={d} className={`rounded-md p-3 text-sm ${d === "continue" ? "bg-white text-ink" : "bg-white/10"}`} data-option={d}>
            <p className="text-base font-bold">{t.options[d].name}</p>
            {d === "continue" && <p className="text-xs font-bold text-leaf">✓ {t.now}</p>}
            {d === "scale" && <p className="text-xs font-bold text-sun">✕ {t.notYet}</p>}
            <p className="mt-1">{t.options[d].when}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-[#c9d8d3]">{t.human}</p>
    </section>
  );
}

function Context({ lang, x, onLoad }: { lang: Lang; x: ImpactInputs; onLoad: () => void }) {
  const t = VALUE_TEXT[lang].context;
  const partner = PARTNERS.find((p) => p.id === x.partnerId);
  const names = MOBILISE_TEXT[lang].needs.items;
  if (x.students === null)
    return (
      <Card title={t.title}>
        <p>{t.none}</p>
        <button type="button" onClick={onLoad} className="mt-3 min-h-12 rounded-lg bg-teal px-5 py-2.5 font-bold text-white hover:bg-teal-deep" data-example>
          {t.load}
        </button>
      </Card>
    );
  const items: [string, string][] = [
    [t.students, String(x.students)],
    [t.pathway, JOURNEY_TEXT[lang].recommendations.pathway.options[x.pathway!]!],
    [t.equipment, x.specialistWanted.map((i) => names[i]).join(", ") || t.notChosen],
    [t.partner, partner?.name[lang] ?? t.notChosen],
  ];
  return (
    <Card
      title={
        <>
          {t.title} <KindBadge lang={lang} kind="synthetic" />
        </>
      }
    >
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4" data-context>
        {items.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Numbers become text here, once, so the same value always reads the same. */
function valueText(lang: Lang, r: Indicator): string {
  const w = VALUE_TEXT[lang].indicators[r.id].value;
  if (!r.value || !w) return VALUE_TEXT[lang].none;
  const v: Record<string, string | number> = { ...r.value };
  if (r.id === "gscaChange") v.change = signed(v.change as number);
  if (r.id === "pilotCost") v.total = rm(v.total as number);
  if (r.id === "costPerPupil") v.cost = rm(v.cost as number, true);
  if (r.id === "costPerAccess") Object.assign(v, { own: rm(v.own as number), pool: rm(v.pool as number), percent: signed(v.percent as number) });
  if (r.id === "partner") v.partner = PARTNERS.find((p) => p.id === v.partner)!.name[lang];
  return format(w, v);
}

function Row({ lang, r }: { lang: Lang; r: Indicator }) {
  const w = VALUE_TEXT[lang].indicators[r.id];
  return (
    <li className="border-t border-line py-2.5 text-sm" data-indicator={r.id} data-kind-of={r.kind}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <span className="font-semibold">{w.name}</span>
        <KindBadge lang={lang} kind={r.kind} />
      </div>
      {r.invalid && (
        <p className="font-semibold text-red-800" data-invalid>
          {VALUE_TEXT[lang].invalid}
        </p>
      )}
      {r.value && <p className="font-bold">{valueText(lang, r)}</p>}
      {r.target !== null && w.target && (
        <p className="mt-1 flex flex-wrap items-center gap-2 text-muted">
          <KindBadge lang={lang} kind="target" /> {format(w.target, { target: r.target })}
        </p>
      )}
    </li>
  );
}

function Groups({ lang, x }: { lang: Lang; x: ImpactInputs }) {
  const t = VALUE_TEXT[lang].groups;
  const { summary, criterion } = x.gsca!;
  const rows: [string, number][] = [
    [t.rows.classroom, x.students!],
    [t.rows.sampled, summary.students],
    [t.rows.matched, summary.matched],
    [format(t.rows.competent, { assessed: criterion.assessed }), criterion.reached],
  ];
  return (
    <Card title={t.title}>
      <p className="mb-3 text-sm">
        {t.intro} <KindBadge lang={lang} kind="synthetic" />
      </p>
      <ul className="flex flex-col gap-2" data-groups>
        {rows.map(([name, n]) => (
          <li key={name} className="flex items-center justify-between gap-4 border-b border-line pb-2 text-sm last:border-0">
            <span>{name}</span>
            <strong className="text-xl tabular-nums">{n}</strong>
          </li>
        ))}
      </ul>
      <p className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">{t.rule}</p>
    </Card>
  );
}
