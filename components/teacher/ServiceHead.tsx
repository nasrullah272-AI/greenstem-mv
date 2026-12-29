"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import type { ActionId } from "@/lib/teacher";
import { usePlan } from "../usePlan";

/** The top of ACCESS, CONNECT and MEASURE: the service's own name first, then the plan it is working for. */
export default function ServiceHead({ lang, pillar, brand, name, note, free }: { lang: Lang; pillar: ActionId; brand: string; name?: string; note: string; free: string }) {
  const t = PLAN_TEXT[lang];
  const a = TEACHER_TEXT[lang].actions[pillar];
  const plan = usePlan(lang);
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 print:hidden" data-service={pillar}>
      <div>
        <p className="text-lg font-bold tracking-wide text-muted">{a.word}</p>
        <h1 className="font-display text-5xl font-semibold leading-none text-leaf md:text-6xl" data-brand>{brand}</h1>
        <p className="mt-2 text-xl font-bold">{name ?? a.name}</p>
        <p className="mt-0.5 text-muted">{plan.free ? free : note}</p>
      </div>
      {plan.kind && (
        <div className="border-l-[6px] border-teal pl-4" data-plan-context={plan.free ? "exploring" : plan.kind}>
          <p className="text-sm text-muted">{plan.free ? t.exploring : t.current}</p>
          <p className="max-w-sm text-lg font-bold leading-snug">{plan.title}</p>
          {plan.subtitle && <p className="text-sm">{plan.subtitle}</p>}
          <p className="flex flex-wrap gap-x-5">
            <Link href={plan.href} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-back-to-plan>{t.back}</Link>
            <button type="button" onClick={() => plan.setExploring(!plan.free)} className="min-h-11 text-muted underline" data-explore>{plan.free ? t.useWithPlan : t.explore}</button>
          </p>
        </div>
      )}
    </div>
  );
}

/** On the planning pages: a plan is already open, so nobody has to start again. */
export function PlanStrip({ lang }: { lang: Lang }): ReactNode {
  const plan = usePlan(lang);
  if (!plan.kind) return null;
  const t = PLAN_TEXT[lang];
  return (
    <p className="border-t border-line bg-brand-soft" data-plan-strip={plan.kind}>
      <span className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-6">
        <span className="text-sm text-muted">{t.current}</span> <strong>{plan.title}</strong>
        <Link href={plan.href} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-back-to-plan>{t.back}</Link>
      </span>
    </p>
  );
}
