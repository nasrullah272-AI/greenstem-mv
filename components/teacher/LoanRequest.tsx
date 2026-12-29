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

/** How a loan works, and the request to copy. Only for what is borrowed, not for what the school owns. A demonstration: the hub is invented. */
export default function LoanRequest({ lang }: { lang: Lang }) {
  const b = BORROW_TEXT[lang];
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { journey } = useJourney();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const kits = KITS.filter((k) => plan.picks.kits[k] === "borrow");
  const names = MOBILISE_TEXT[lang].needs.items;
  const text = [b.request.title, "", ...(plan.title ? [plan.title] : []), format(b.request.science, { form: String(current?.input.form ?? (journey.classInfo?.form || "___")), students: journey.answers.students ?? "___" }), "", b.request.items, ...kits.map((k) => `- ${names[k]}: ${ADAPT_TEXT[lang].kits[k].purpose}`), "", ...b.request.blanks, "", b.request.fallback].join("\n");
  const a = PLAN_TEXT[lang].access;
  return (
    <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
      <div>
        <ol className="list-decimal space-y-1 pl-5 text-lg">{a.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        <p className="mt-3 font-semibold text-ochre" data-demo-hub>{a.demo}</p>
      </div>
      {kits.length === 0 ? <p className="border-l-[6px] border-line px-4 text-muted">{a.pick}</p> : (
        <div>
          <p className="select-text whitespace-pre-line border-l-[6px] border-edge bg-paper px-4 py-3 text-sm" data-kitshare-text>{text}</p>
          <button type="button" onClick={async () => setStatus((await copyText(text)) ? "copied" : "failed")} className="mt-2 min-h-11 border-2 border-brand px-4 font-bold text-brand hover:bg-brand-soft" data-kitshare-copy>{a.copy}</button>
          <span role="status" className="ml-3 font-semibold text-leaf">{status === "copied" ? "✓" : ""}</span>
        </div>
      )}
    </div>
  );
}
