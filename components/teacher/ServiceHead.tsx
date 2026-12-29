"use client";

import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import type { ActionId } from "@/lib/teacher";
import { usePlan } from "../usePlan";

/** The top of ACCESS, CONNECT and MEASURE: the service's name, what it is for, and the plan it serves. */
export default function ServiceHead({ lang, pillar, brand, title }: { lang: Lang; pillar: ActionId; brand: string; title?: string }) {
  const plan = usePlan(lang);
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 print:hidden" data-service={pillar}>
      <div>
        <p className="text-lg font-bold tracking-wide text-muted" data-word={pillar}>{TEACHER_TEXT[lang].actions[pillar].word}</p>
        <h1 className="font-display text-4xl font-semibold leading-none text-leaf md:text-5xl" data-brand>{brand}</h1>
        <p className="mt-2 text-xl font-bold">{title ?? TEACHER_TEXT[lang].actions[pillar].name}</p>
      </div>
      {plan.kind && <p className="font-semibold text-muted" data-plan-context={plan.kind}>{plan.title}</p>}
    </div>
  );
}
