"use client";

import Link from "next/link";
import { useState } from "react";
import { expertiseFor } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { NEEDS, needOf, type Need } from "@/lib/opportunities";
import { chipClass } from "../fields";
import { useJourney } from "../JourneyState";
import { useLessonState } from "../LessonState";
import LocalConnect from "../LocalConnect";
import { usePlan } from "../usePlan";
import ConnectPanel from "./ConnectPanel";
import Pathways from "./Pathways";
import ServiceHead from "./ServiceHead";

const NEED_OF_THEME: Record<string, Need | null> = { energy: "energy", water: "water" };
const EXPERT_OF_NEED = { cooling: "building", energy: "energy", water: "water" } as const;

/** CONNECT: a kind of expert that fits the plan, three ways to work together, or none. It contacts nobody. */
export default function ConnectWorkspace({ lang }: { lang: Lang }) {
  const t = CONNECT_TEXT[lang];
  const p = PLAN_TEXT[lang];
  const plan = usePlan(lang);
  const { picks } = plan.choices;
  const { current } = useLessonState();
  const { journey, setMobilise } = useJourney();
  const [asked, setAsked] = useState<Need | null>(null);
  const [opportunity, setOpportunity] = useState<string | null>(null);
  const need = plan.free ? (asked ?? needOf(journey.classInfo?.topicId)) : (needOf(plan.topicId) ?? NEED_OF_THEME[plan.theme] ?? null);
  const kind = plan.free ? (need ? EXPERT_OF_NEED[need] : null) : expertiseFor(plan.theme, plan.topicId);
  const expert = kind && ADAPT_TEXT[lang].expertise[kind];
  return (
    <div className="flex flex-col gap-8">
      <ServiceHead lang={lang} pillar="connect" brand="LocalConnect" note={p.connect.note} free={plan.kind ? p.exploring : p.connect.free} />
      {plan.free && (
        <fieldset>
          <legend className="mb-2 text-lg font-bold">{t.needTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label key={n} className="cursor-pointer">
                <input type="radio" name="need" value={n} checked={need === n} onChange={() => { setAsked(n); setOpportunity(null); plan.pick({ organisation: null }); }} className="peer sr-only" />
                <span className={chipClass}>{t.needs[n]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {expert && (
        <section aria-labelledby="expert-title" data-expertise={kind}>
          <h2 id="expert-title" className="text-sm font-bold text-leaf">{p.connect.suggested}</h2>
          <p className="font-display text-2xl font-semibold leading-snug">{expert.name}</p>
          <p className="mt-1">{expert.help.join(" · ")}</p>
        </section>
      )}
      <Pathways lang={lang} value={picks.connect} onChange={(connect) => { plan.pick({ connect, organisation: null }); setOpportunity(null); }} />
      {picks.connect && (
        <details className="border-y border-line" data-candidates>
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{p.connect.candidates}</summary>
          <p className="mb-3 font-semibold text-ochre">{p.connect.candidatesNote}</p>
          {need ? (
            <ConnectPanel
              mode={picks.connect}
              lang={lang}
              need={need}
              classInfo={plan.kind === "lesson" && current ? { form: current.input.form } : journey.classInfo}
              organisation={picks.organisation}
              opportunity={opportunity}
              onOrganisation={(o) => {
                plan.pick({ organisation: o.id });
                setOpportunity(null);
                // Invented profiles are the ones the rest of the synthetic journey knows.
                setMobilise({ partnerId: o.partnerId });
              }}
              onOpportunity={(x) => setOpportunity(x.id)}
            />
          ) : <p data-no-candidates>{p.connect.noCandidates}</p>}
          <p className="my-4 border-l-[6px] border-gold bg-sun-soft px-4 py-3 font-semibold text-sun-ink">{t.notPartner}</p>
        </details>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-ink pt-5" data-connect-actions>
        {plan.kind ? (
          <>
            {picks.connect && <Link href={plan.href} onClick={() => plan.free && plan.setExploring(false)} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-adapt>{p.connect.adapt}</Link>}
            <Link href={plan.href} onClick={() => !plan.free && plan.pick({ connect: null, organisation: null })} className={picks.connect ? "inline-flex min-h-12 items-center text-lg font-semibold text-leaf underline" : "inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto"} data-skip {...(picks.connect ? {} : { "data-primary": true })}>{p.connect.skip}</Link>
          </>
        ) : (
          <>
            <Link href={plan.to("/plan")} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-plan-first>{p.connect.planFirst}</Link>
            <Link href={plan.to("/kit")} className="inline-flex min-h-12 items-center text-lg font-semibold text-leaf underline">KitDirect & KitShare</Link>
          </>
        )}
      </div>
      <details className="border-t border-line pt-1" data-more>
        <summary className="min-h-12 cursor-pointer py-3 font-semibold text-leaf underline">{t.rules}</summary>
        <div className="pt-3">
          <LocalConnect lang={lang} topicId={plan.topicId || (journey.classInfo?.topicId ?? "")} />
        </div>
      </details>
    </div>
  );
}
