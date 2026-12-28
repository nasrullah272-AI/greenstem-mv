"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { allocate, requested } from "@/lib/mobilise";
import type { Readiness } from "@/lib/readiness";
import { useJourney } from "./JourneyState";
import { copyText } from "./teacher/ConnectPanel";

/**
 * How a teacher could borrow a kit: five steps and a request to copy. It books, sends and stores
 * nothing. The teacher fills in the dates and gives the text to a person.
 */
export default function BorrowGuide({ lang, r }: { lang: Lang; r: Readiness }) {
  const t = BORROW_TEXT[lang];
  const c = CONNECT_TEXT[lang];
  const names = MOBILISE_TEXT[lang].needs.items;
  const { journey } = useJourney();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const items = requested(allocate(r, journey.answers)).map((l) => names[l.item]);
  const text = [
    t.request.title,
    "",
    format(t.request.science, { form: journey.classInfo?.form || "___", students: journey.answers.students ?? "___" }),
    ...(r.arrangement ? [format(t.request.group, { n: r.arrangement.groups })] : []),
    "",
    t.request.items,
    ...items.map((x) => `- ${x}`),
    "",
    ...t.request.blanks,
    "",
    t.request.fallback,
  ].join("\n");
  return (
    <section id="borrow" aria-labelledby="borrow-title" className="scroll-mt-4 bg-white p-6 print:hidden" data-borrow>
      <h2 id="borrow-title" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold">
        {t.title}
        <span className="rounded bg-sun px-2 py-0.5 font-sans text-xs font-bold text-ink">{t.badge}</span>
      </h2>
      <p className="mt-1 text-muted">{t.intro}</p>
      <ol className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        {t.steps.map(([name, what], i) => (
          <li key={name} className="border-t-[6px] border-teal pt-2">
            <p className="text-lg font-bold">
              {i + 1}. {name}
            </p>
            <p className="text-sm">{what}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-5 text-lg font-bold">{t.list}</h3>
      {items.length === 0 ? (
        <p data-borrow-none>{t.none}</p>
      ) : (
        <>
          <p className="mt-1 select-text whitespace-pre-line border-l-[6px] border-edge bg-paper px-4 py-3" data-borrow-text>
            {text}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={async () => setStatus((await copyText(text)) ? "copied" : "failed")} className="min-h-12 bg-teal px-5 font-bold text-white hover:bg-teal-deep" data-borrow-copy>
              {t.copy}
            </button>
            <span role="status" className="font-semibold text-leaf">
              {status === "copied" ? c.copied : status === "failed" ? t.copyFailed : ""}
            </span>
          </div>
        </>
      )}
      <p className="mt-4">{t.fallback}</p>
      <p className="mt-2 font-semibold text-ochre">{t.open}</p>
    </section>
  );
}
