"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { Enrichment, Lesson } from "@/lib/schema";
import { copyText } from "../teacher/ConnectPanel";
import { Card, List } from "./ui";

/** What the teacher's choices changed. The changes themselves are in the activities, the worksheet and the assessment below. */
export default function AdaptedCard({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const t = PLAN_TEXT[lang].final;
  const [copied, setCopied] = useState(false);
  if (!lesson.adapted) return null;
  return (
    <section className="border-l-[6px] border-teal bg-white px-5 py-4" data-adapted>
      {lesson.adapted.length > 0 && <><h2 className="font-sans text-lg font-bold">{t.added}</h2><List items={lesson.adapted} /></>}
      {lesson.manual && (
        <div data-manual>
          <h2 className="mt-1 font-sans text-lg font-bold text-ochre">{t.manual}</h2>
          <List items={lesson.manual} />
          <button type="button" onClick={async () => setCopied(await copyText(lesson.manual!.join("\n")))} className="min-h-11 font-semibold text-leaf underline">{t.copyManual} {copied && "✓"}</button>
        </div>
      )}
    </section>
  );
}

/** The separate session for a visit, in the teaching guide on screen and on paper. */
export function EnrichmentCard({ x, lang }: { x: Enrichment; lang: Lang }) {
  const t = PLAN_TEXT[lang].final;
  return (
    <Card title={`LocalConnect · ${t.enrichment}`}>
      <div data-enrichment>
        <p className="text-lg font-semibold">{x.title}</p>
        <p className="font-semibold text-ochre">{x.time}</p>
        <div className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-3">
          {([[t.before, x.before], [t.during, x.during], [t.after, x.after]] as const).map(([k, v]) => <div key={k}><h3 className="font-bold">{k}</h3><List items={v} className="text-sm" /></div>)}
        </div>
        <p className="mt-3 text-sm"><strong>{t.instead}:</strong> {x.instead}</p>
      </div>
    </Card>
  );
}
