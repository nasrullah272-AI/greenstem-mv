"use client";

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
import { useLessonState } from "../LessonState";
import { usePlan } from "../usePlan";
import NextBar from "./NextBar";
import Pathways from "./Pathways";
import ServiceHead from "./ServiceHead";
import Suggestions, { suggestionsFor } from "./Suggestion";

const EXPERT_OF_NEED = { cooling: "building", energy: "energy", water: "water" } as const;
const NEED_OF_THEME: Record<string, Need | undefined> = { energy: "energy", water: "water" };

/**
 * CONNECT: three photographs, a short list for the one that is chosen, and on to the updated plan. It contacts nobody.
 */
export default function ConnectWorkspace({ lang }: { lang: Lang }) {
  const t = CONNECT_TEXT[lang];
  const p = PLAN_TEXT[lang].connect;
  const plan = usePlan(lang);
  const { connect } = plan.picks;
  const { journey } = useJourney();
  const { current } = useLessonState();
  const [asked, setAsked] = useState<Need>("cooling");
  // With a plan, its topic decides. Without one, the teacher says what the class is working on.
  const need = plan.kind ? (needOf(plan.topicId) ?? NEED_OF_THEME[plan.theme] ?? null) : asked;
  const expertise = ADAPT_TEXT[lang].expertise[plan.kind ? expertiseFor(plan.theme, plan.topicId) : EXPERT_OF_NEED[asked]].name;
  const form = plan.kind === "lesson" ? current!.input.form : plan.kind === "project" ? 2 : (journey.classInfo?.form ?? null);
  const choose = (mode: ArrangementId | null) => plan.pick({ connect: mode, organisation: mode && (suggestionsFor(need, mode)[0]?.o.id ?? null) });
  return (
    <div className="flex flex-col gap-6">
      <ServiceHead lang={lang} pillar="connect" brand="LocalConnect" />
      {!plan.kind && (
        <fieldset>
          <legend className="mb-2 text-lg font-bold">{t.needTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <label key={n} className="cursor-pointer">
                <input type="radio" name="need" value={n} checked={asked === n} onChange={() => { setAsked(n); plan.pick({ organisation: null }); }} className="peer sr-only" />
                <span className={chipClass}>{t.needs[n]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className="text-lg" data-expertise>{p.suggested}: <strong>{expertise}</strong></p>
      <Pathways lang={lang} value={connect} onChange={choose} />
      {connect && <Suggestions lang={lang} need={need} mode={connect} value={plan.picks.organisation} onChange={(organisation) => plan.pick({ organisation })} expertise={expertise} classInfo={form ? { form } : null} />}
      {plan.kind
        ? <NextBar href={plan.href} label={p.next} onNext={plan.settle} skip={{ href: plan.href, label: p.skip, onClick: () => { choose(null); plan.settle(); } }} />
        : <NextBar href={plan.to("/plan")} label={p.planFirst} />}
    </div>
  );
}
