"use client";

import { useState } from "react";
import { KITS } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { useJourney } from "../JourneyState";
import { useLessonState } from "../LessonState";
import { usePlan } from "../usePlan";
import { copyText } from "./ConnectPanel";

/** A loan request to copy. Only for what is borrowed, not for what the school owns. */
export default function LoanRequest({ lang }: { lang: Lang }) {
  const b = BORROW_TEXT[lang];
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { journey } = useJourney();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const kits = KITS.filter((k) => (plan.choices.applied ?? plan.choices.picks).kits[k] === "borrow");
  if (!kits.length) return null;
  const names = MOBILISE_TEXT[lang].needs.items;
  const text = [b.request.title, "", ...(plan.title ? [plan.title] : []), format(b.request.science, { form: String(current?.input.form ?? (journey.classInfo?.form || "___")), students: journey.answers.students ?? "___" }), "", b.request.items, ...kits.map((k) => `- ${names[k]}: ${ADAPT_TEXT[lang].kits[k].purpose}`), "", ...b.request.blanks, "", b.request.fallback].join("\n");
  return (
    <div className="mt-2">
      <button type="button" onClick={async () => setStatus((await copyText(text)) ? "copied" : "failed")} className="min-h-11 font-semibold text-leaf underline" data-kitshare-copy>{PLAN_TEXT[lang].access.copy}</button>
      <span role="status" className="ml-2 font-semibold text-leaf">{status === "copied" ? "✓" : ""}</span>
      {status !== "idle" && <p className="mt-2 select-text whitespace-pre-line border-l-[6px] border-edge bg-white px-4 py-3 text-sm" data-kitshare-text>{text}</p>}
    </div>
  );
}
