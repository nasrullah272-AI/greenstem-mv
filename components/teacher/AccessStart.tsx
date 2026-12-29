"use client";

import Link from "next/link";
import { useState } from "react";
import { directItems, KITS, RECOMMENDED, type Having, type Kit } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { useLessonState } from "../LessonState";
import { InstrumentPhoto } from "../Photo";
import { usePlan } from "../usePlan";
import LoanRequest from "./LoanRequest";
import ServiceHead from "./ServiceHead";

const brand = "font-display text-3xl font-semibold text-leaf";

/**
 * ACCESS asks two questions: are the basics at school, and would a specialist instrument help? The plan's activities
 * decide what to suggest. Doing nothing is a complete answer. Nothing here is booked.
 */
export default function AccessStart({ lang }: { lang: Lang }) {
  const t = PLAN_TEXT[lang];
  const a = t.access;
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { picks } = plan.choices;
  // With no plan, and for the prepared investigation, the list is the short one with a purpose for each item.
  const items = directItems(!plan.kind || plan.supported ? null : current!.lesson, lang);
  const heat = !plan.kind || plan.topicId === "f2-haba-suhu";
  const [listed, setListed] = useState(false);
  const missing = Object.keys(picks.direct).length > 0;
  const open = listed || missing;
  const setDirect = (key: string, how: Having) => {
    const next = { ...picks.direct };
    if (how === "have") delete next[key];
    else next[key] = how;
    plan.pick({ direct: next });
  };
  const setKit = (k: Kit, how: "borrow" | "own" | null) => {
    const next = { ...picks.kits };
    if (how) next[k] = how;
    else delete next[k];
    plan.pick({ kits: next });
  };
  // A plan sees what its activity needs. Anything else can be explored when no plan is open.
  const kits = plan.kind ? KITS.filter((k) => (heat && RECOMMENDED.includes(k)) || picks.kits[k]) : KITS;
  const looseReady = plan.kind !== null && (Object.keys(plan.loose.picks.kits).length > 0 || plan.loose.picks.connect !== null) && Object.keys(picks.kits).length === 0 && picks.connect === null;
  return (
    <div className="flex flex-col gap-8" data-access>
      <ServiceHead lang={lang} pillar="access" brand="KitDirect & KitShare" />
      {looseReady && <button type="button" onClick={plan.carry} className="min-h-12 w-fit border-2 border-brand px-5 font-bold text-brand hover:bg-brand-soft" data-carry-picks>{t.carry}</button>}
      <section aria-labelledby="kitdirect" data-kitdirect>
        <h2 id="kitdirect" className={brand}>KitDirect</h2>
        <p className="text-xl font-bold">{a.basics}</p>
        {!open && <p className="mt-1 max-w-4xl" data-basics>{items.map((x) => x.name).join(" · ")}</p>}
        <div role="group" aria-label={a.basics} className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!open} onClick={() => { setListed(false); plan.pick({ direct: {} }); }} className={toggle(!open)} data-all-here>{!open && "✓ "}{a.all}</button>
          <button type="button" aria-pressed={open} onClick={() => setListed(true)} className={toggle(open)} data-some-missing>{open && "✓ "}{a.some}</button>
        </div>
        {open && (
          <ul className="mt-4 grid gap-x-12 border-t-2 border-ink lg:grid-cols-2">
            {items.map((x) => {
              const how = picks.direct[x.key] ?? "have";
              const options: Having[] = ["have", "need", ...(x.instead ? ["instead" as const] : []), ...(x.essential ? [] : ["skip" as const])];
              return (
                <li key={x.key} className="grid grid-cols-[1fr_9.5rem] items-center gap-x-4 border-b border-line py-2" data-own={x.key} data-having={how}>
                  <span>
                    <strong className="block leading-snug">{x.name}</strong>
                    {how === "instead" && <span className="block font-semibold text-ochre" data-instead>{x.instead}</span>}
                  </span>
                  <select aria-label={`${a.status}: ${x.name}`} value={how} onChange={(e) => setDirect(x.key, e.target.value as Having)} className={`min-h-11 w-full border-[1.5px] bg-white px-2 font-semibold ${how === "have" ? "border-edge" : "border-ochre text-ochre"}`}>
                    {options.map((o) => <option key={o} value={o}>{a.have[o]}</option>)}
                  </select>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section aria-labelledby="kitshare" data-kitshare>
        <h2 id="kitshare" className={brand}>KitShare</h2>
        {kits.length === 0 ? <p className="mt-2 border-l-[6px] border-line bg-white px-4 py-3" data-no-kit>{a.none}</p> : (
          <>
            <p className="text-xl font-bold">{a.special}</p>
            <ul className={`mt-3 grid gap-4 ${kits.length > 2 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>{kits.map((k) => <KitCard key={k} lang={lang} kit={k} how={picks.kits[k] ?? null} onChange={(h) => setKit(k, h)} />)}</ul>
          </>
        )}
        {!plan.kind && <LoanRequest lang={lang} />}
      </section>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-ink pt-5">
        <Link href={plan.to("/connect")} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-next-stage>{a.next}</Link>
        <Link href={plan.kind ? plan.href : plan.to("/plan")} className="inline-flex min-h-12 items-center text-lg font-semibold text-leaf underline" data-skip-connect>{plan.kind ? a.skip : t.connect.planFirst}</Link>
      </div>
    </div>
  );
}

const toggle = (on: boolean) => `min-h-12 border-2 px-5 text-lg font-bold ${on ? "border-brand bg-brand text-white" : "border-edge bg-white hover:border-brand"}`;

/** One press to use an instrument, one to put it back. */
function KitCard({ lang, kit, how, onChange }: { lang: Lang; kit: Kit; how: "borrow" | "own" | null; onChange: (how: "borrow" | "own" | null) => void }) {
  const a = PLAN_TEXT[lang].access;
  const k = ADAPT_TEXT[lang].kits[kit];
  const name = MOBILISE_TEXT[lang].needs.items[kit];
  return (
    <li className={`flex flex-col border-t-[6px] ${how ? "border-teal bg-brand-soft" : "border-edge bg-white"}`} data-kit={kit} data-chosen={how ?? "no"}>
      <button type="button" aria-pressed={how !== null} onClick={() => onChange(how ? null : "borrow")} className="flex flex-1 items-center gap-4 p-4 text-left" data-kit-toggle>
        <InstrumentPhoto lang={lang} name={kit} className="w-28 shrink-0" />
        <span>
          <span className="block text-lg font-bold leading-snug">{name}</span>
          <span className="block text-sm">{k.purpose}</span>
          <span className={`mt-1 block font-bold ${how ? "text-leaf" : "text-muted"}`}>{how ? `✓ ${how === "own" ? a.useOwn : a.borrowed}` : a.borrow}</span>
        </span>
      </button>
      {how && <button type="button" onClick={() => onChange(how === "own" ? "borrow" : "own")} className="min-h-11 px-4 pb-2 text-left font-semibold text-leaf underline" data-kit-own>{how === "own" ? a.toBorrow : a.toOwn}</button>}
    </li>
  );
}
