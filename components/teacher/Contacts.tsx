"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { ArrangementId } from "@/lib/mobilise";
import type { Need } from "@/lib/opportunities";
import { useJourney } from "../JourneyState";
import type { FormValues } from "@/lib/form";
import { usePlan } from "../usePlan";
import ConnectPanel from "./ConnectPanel";

/** Possible organisations for one way of working together, with an enquiry to copy. */
export default function Contacts({ lang, need, mode, classInfo }: { lang: Lang; need: Need; mode: ArrangementId; classInfo: Pick<FormValues, "form"> | null }) {
  const t = PLAN_TEXT[lang].connect;
  const plan = usePlan(lang);
  const { setMobilise } = useJourney();
  const [opportunity, setOpportunity] = useState<string | null>(null);
  return (
    <div data-contacts>
      <p className="mb-3 font-semibold text-ochre">{t.candidatesNote}</p>
      <ConnectPanel
        mode={mode}
        lang={lang}
        need={need}
        classInfo={classInfo}
        organisation={plan.choices.picks.organisation}
        opportunity={opportunity}
        onOrganisation={(o) => {
          plan.pick({ organisation: o.id });
          setOpportunity(null);
          // Invented profiles are the ones the rest of the synthetic journey knows.
          setMobilise({ partnerId: o.partnerId });
        }}
        onOpportunity={(x) => setOpportunity(x.id)}
      />
    </div>
  );
}
