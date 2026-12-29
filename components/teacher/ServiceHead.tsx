"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import type { ActionId } from "@/lib/teacher";
import { usePlan } from "../usePlan";

/** The top of ACCESS, CONNECT and MEASURE: the service's name, what it is for, and the way back to the plan. */
export default function ServiceHead({ lang, pillar, brand }: { lang: Lang; pillar: ActionId; brand: string }) {
  const plan = usePlan(lang);
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 print:hidden" data-service={pillar}>
      <div>
        <h1 className="font-display text-4xl font-semibold leading-none text-leaf md:text-5xl" data-brand>{brand}</h1>
        <p className="mt-2 text-xl font-bold">{TEACHER_TEXT[lang].actions[pillar].name}</p>
      </div>
      {plan.kind && <Link href={plan.href} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-plan-context={plan.kind} data-back-to-plan>← {plan.title}</Link>}
    </div>
  );
}
