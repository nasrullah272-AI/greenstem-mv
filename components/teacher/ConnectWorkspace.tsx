"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { expertiseFor } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { ArrangementId } from "@/lib/mobilise";
import { NEEDS, needOf, type Need } from "@/lib/opportunities";
import { chipClass } from "../fields";
import { useJourney } from "../JourneyState";
import { usePlan } from "../usePlan";
import Contacts from "./Contacts";
import Pathways from "./Pathways";
import ServiceHead from "./ServiceHead";

const EXPERT_OF_NEED = { cooling: "building", energy: "energy", water: "water" } as const;

/**
 * CONNECT asks one question: who will question the students' ideas? With a plan open, the answer goes straight into the
 * plan. Whom to contact comes later, beside the finished plan. It contacts nobody.
 */
export default function ConnectWorkspace({ lang }: { lang: Lang }) {
  const t = CONNECT_TEXT[lang];
  const p = PLAN_TEXT[lang];
  const plan = usePlan(lang);
  const router = useRouter();
  const { picks } = plan.choices;
  const { journey } = useJourney();
  const [asked, setAsked] = useState<Need | null>(null);
  const need = asked ?? needOf(journey.classInfo?.topicId);
  const kind = plan.kind ? expertiseFor(plan.theme, plan.topicId) : need && EXPERT_OF_NEED[need];
  const choose = (connect: ArrangementId | null) => {
    plan.pick({ connect, organisation: null });
    // Nothing chosen anywhere: the original is the answer, and teaching is the next step.
    if (connect === null && !plan.choices.applied && Object.keys({ ...picks.kits, ...picks.direct }).length === 0) plan.keepOriginal();
    if (plan.kind) router.push(plan.href);
  };
  return (
    <div className="flex flex-col gap-7">
      <ServiceHead lang={lang} pillar="connect" brand="LocalConnect" />
      {!plan.kind && (
        <fieldset>
          <legend className="mb-2 text-lg font-bold">{t.needTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label key={n} className="cursor-pointer">
                <input type="radio" name="need" value={n} checked={need === n} onChange={() => { setAsked(n); plan.pick({ organisation: null }); }} className="peer sr-only" />
                <span className={chipClass}>{t.needs[n]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {(plan.kind || need) && (
        <>
          <div>
            <h2 className="text-3xl">{p.connect.question}</h2>
            {kind && <p className="mt-1 text-lg" data-expertise={kind}>{p.connect.suggested}: <strong>{ADAPT_TEXT[lang].expertise[kind].name}</strong></p>}
          </div>
          <Pathways lang={lang} value={picks.connect} onChange={choose} />
          {!plan.kind && picks.connect && need && <Contacts key={need} lang={lang} need={need} mode={picks.connect} classInfo={journey.classInfo} />}
        </>
      )}
    </div>
  );
}
