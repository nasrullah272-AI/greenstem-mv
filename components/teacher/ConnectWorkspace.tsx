"use client";

import { useState } from "react";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import type { Lang } from "@/lib/i18n";
import { NEEDS, needOf, type Need } from "@/lib/opportunities";
import { chipClass } from "../fields";
import { useJourney } from "../JourneyState";
import LocalConnect from "../LocalConnect";
import type { ArrangementId } from "@/lib/mobilise";
import ConnectPanel from "./ConnectPanel";
import Pathways from "./Pathways";

/** Stage 5 (V3.1): from what the class investigates to who can help and how to ask. */
export default function ConnectWorkspace({ lang }: { lang: Lang }) {
  const t = CONNECT_TEXT[lang];
  const { journey, setMobilise } = useJourney();
  const topicId = journey.classInfo?.topicId;
  const suggested = needOf(topicId);
  const [chosen, setChosen] = useState<Need | null>(null);
  const need = chosen ?? suggested;
  const [organisation, setOrganisation] = useState<string | null>(null);
  const [opportunity, setOpportunity] = useState<string | null>(null);
  const [mode, setMode] = useState<ArrangementId | null>(null);
  const reset = () => {
    setOrganisation(null);
    setOpportunity(null);
  };
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-4xl">{t.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{t.intro}</p>
      </div>
      <fieldset>
        <legend className="mb-2 text-lg font-bold">{t.needTitle}</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="need" value={n} checked={need === n} onChange={() => { setChosen(n); reset(); }} className="peer sr-only" />
              <span className={chipClass}>{t.needs[n]}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{need === null ? t.pickNeed : chosen === null ? t.fromClass : null}</p>
      </fieldset>
      <Pathways lang={lang} value={mode} onChange={(m) => { setMode(m); reset(); }} />
      {need && (
        <ConnectPanel
          mode={mode}
          lang={lang}
          need={need}
          classInfo={journey.classInfo}
          organisation={organisation}
          opportunity={opportunity}
          onOrganisation={(o) => {
            setOrganisation(o.id);
            setOpportunity(null);
            // Invented profiles are the ones the rest of the synthetic journey knows.
            setMobilise({ partnerId: o.partnerId });
          }}
          onOpportunity={(p) => setOpportunity(p.id)}
        />
      )}
      <p className="border-l-[6px] border-gold bg-sun-soft px-4 py-3 font-semibold text-sun-ink">{t.notPartner}</p>
      <details className="border-t border-line pt-2" data-more>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.rules}</summary>
        <div className="pt-3">
          <LocalConnect lang={lang} topicId={topicId ?? ""} />
        </div>
      </details>
    </div>
  );
}
