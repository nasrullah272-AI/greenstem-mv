import { beforeOf, CONFIRMED, GATES, RISKS, ROLES } from "@/lib/governance";
import { format, type Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import ContractView from "../ContractView";
import PilotView from "../PilotView";
import Simulator from "../Simulator";
import { List } from "../results/ui";
import DecisionRules from "./DecisionRules";
import Readiness from "./Readiness";
import Recommendation from "./Recommendation";
import Stages from "./Stages";
import { Fold } from "./ui";

/** Who owns, who runs, and what must be true before money is spent. No organisation is named or implied. */
export default function Governance({ lang, sim, need }: { lang: Lang; sim: boolean; need: boolean }) {
  const w = WORKSPACE_TEXT[lang].gov;
  const v = VALUE_TEXT[lang];
  const m = MOBILISE_TEXT[lang].connect;
  const h3 = "mb-2 font-display text-2xl font-semibold";
  return (
    <div className="flex flex-col gap-10" data-governance>
      {sim && <Recommendation lang={lang} />}
      <div>
        <h2 className="text-3xl">{w.title}</h2>
        <p className="mt-2 max-w-4xl border-l-8 border-teal pl-5 font-display text-2xl leading-snug" data-principle>{w.principle}</p>
      </div>
      {!sim && <><Readiness lang={lang} /><DecisionRules lang={lang} /><Stages lang={lang} /></>}
      <section aria-labelledby="gate-title" data-gate>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h3 id="gate-title" className="font-display text-2xl font-semibold">{w.gate}</h3>
          <p className="text-lg font-bold" data-gate-count>{format(w.count, { n: CONFIRMED.length, all: GATES.length })}</p>
        </div>
        <p>{w.gateText}</p>
        <ol className="mt-3 grid gap-x-12 border-t-2 border-ink md:grid-cols-2">
          {GATES.map((g, i) => <li key={g} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5"><span className="font-semibold">{i + 1}. {w.gates[g]}</span><span className="shrink-0 text-sm text-muted">{w.open}</span></li>)}
        </ol>
        <div className="mt-4 grid gap-x-12 gap-y-3 md:grid-cols-2">
          <div><h4 className="font-sans font-bold">{w.fallback}</h4><List items={w.steps} /></div>
          <p>{w.fund}</p>
        </div>
      </section>
      <p className="on-dark bg-brand px-6 py-5 font-display text-2xl font-semibold leading-snug text-white" data-rule>{w.rule}</p>
      <section aria-labelledby="roles-title" data-roles>
        <h3 id="roles-title" className={h3}>{w.roles}</h3>
        <dl className="border-t-2 border-ink">
          {ROLES.map((r) => <div key={r} className="grid gap-x-8 border-b border-line py-2.5 sm:grid-cols-[17rem_1fr]"><dt className="font-bold">{w.roleItems[r].name}</dt><dd>{w.roleItems[r].text}</dd></div>)}
        </dl>
        <p className="mt-2 font-semibold">{w.roleNote}</p>
      </section>
      <div>
        <Fold title={w.models} name="models"><div className="flex flex-col gap-8">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
        <section aria-labelledby="kits-title">
          <h3 id="kits-title" className={h3}>{w.kits}</h3>
          <dl>{w.kitItems.map(([k, x]) => <div key={k} className="border-t border-line py-2"><dt className="text-lg font-bold">{k}</dt><dd>{x}</dd></div>)}</dl>
        </section>
        <section aria-labelledby="places-title">
          <h3 id="places-title" className={h3}>{w.places}</h3>
          <dl>{w.placeItems.map(([k, x]) => <div key={k} className="border-t border-line py-2"><dt className="font-bold">{k}</dt><dd>{x}</dd></div>)}</dl>
          <p className="mt-1 text-sm">{w.placeNote}</p>
        </section>
      </div>
      <section aria-labelledby="models-title" data-models>
        <h3 id="models-title" className={h3}>{w.models}</h3>
        <ul className="grid gap-x-8 gap-y-5 md:grid-cols-3">{w.modelItems.map(([k, name, x]) => <li key={k} className="border-t-4 border-teal pt-2"><p className="text-lg font-bold">{k}. {name}</p><p>{x}</p></li>)}</ul>
        <p className="mt-3 font-semibold">{w.modelNote}</p>
      </section>
        </div></Fold>
        <div id="need" className="scroll-mt-4">
          <Fold key={String(need)} title={w.need} name="need" open={need}>
            <p className="max-w-4xl font-semibold">{v.need.text}</p>
            <List items={v.need.items} className="mt-2" />
            <p className="mt-2 text-sm text-muted">{v.need.evidence}</p>
          </Fold>
        </div>
        <Fold title={`LocalConnect: ${m.guardTitle}`} name="localconnect">
          <div className="grid gap-x-12 gap-y-4 md:grid-cols-2">
            <List items={m.guard} />
            <div><h4 className="mb-1 font-sans font-bold">{m.costTitle}</h4><List items={m.costs} /></div>
          </div>
        </Fold>
        <Fold title={w.conditions} name="conditions">
          <div className="grid gap-x-12 gap-y-4 md:grid-cols-2">
            {(["pilot", "scale"] as const).map((b) => <div key={b} data-risks={b}><h4 className="mb-1 font-sans font-bold">{v.risksBefore[b]}</h4><List items={RISKS.filter((r) => beforeOf(r) === b).map((r) => v.risks[r])} /></div>)}
          </div>
        </Fold>
        <Fold title={w.budget} name="budget"><PilotView lang={lang} /></Fold>
        <Fold title={PILOT_TEXT[lang].legacy} name="legacy">
          <p className="mb-5 w-fit bg-sun-soft px-4 py-2 font-semibold text-sun-ink">{PILOT_TEXT[lang].legacyNote}</p>
          <div className="flex flex-col gap-12"><Simulator lang={lang} /><ContractView lang={lang} /></div>
        </Fold>
      </div>
    </div>
  );
}
