"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { readinessOf, STAGES, type StageId } from "@/lib/journey";
import { useJourney } from "./JourneyState";
import { useLessonState } from "./LessonState";

/** The eight stages on every screen. It shows the way but never blocks a teacher who wants only a lesson. */
export default function JourneyBar({ lang, path }: { lang: Lang; path: string }) {
  const t = JOURNEY_TEXT[lang].bar;
  const { journey } = useJourney();
  const { current } = useLessonState();
  const done: Partial<Record<StageId, boolean>> = {
    assess: readinessOf(journey) !== null,
    plan: current !== null,
    connect: journey.partnerId !== null,
  };
  return (
    <nav aria-label={t.label} className="border-b border-line bg-white" data-journey>
      <ol className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6 py-2 text-sm">
        {STAGES.map((s, i) => {
          // Mobilise and Connect share one screen, so both light up there.
          const [page, part] = (s.path ?? "").split("#");
          const here = page === path;
          const note = s.status === "notBuilt" ? t.notBuilt : s.status === "demo" ? t.demo : null;
          const inside = (
            <>
              <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${here ? "bg-sun text-ink" : done[s.id] ? "bg-leaf text-white" : "border border-[#b9d3bd]"}`}>
                {done[s.id] && !here ? "✓" : i + 1}
              </span>
              <span className="leading-tight">
                <span className="block whitespace-nowrap font-semibold">
                  {t.stages[s.id]}
                  {done[s.id] && <span className="sr-only"> ({t.done})</span>}
                </span>
                {note && <span className={`block whitespace-nowrap text-xs ${here ? "" : "text-muted"}`}>{note}</span>}
              </span>
            </>
          );
          const box = "relative flex min-h-11 items-center gap-2 rounded-lg px-2.5 py-1";
          return (
            <li key={s.id} data-stage={s.id} data-status={s.status}>
              {s.path ? (
                <Link href={`${page}${lang === "en" ? "?lang=en" : ""}${part ? `#${part}` : ""}`} aria-current={here ? "step" : undefined} className={`${box} ${here ? "bg-brand text-white" : "text-ink hover:bg-brand-soft"}`}>
                  {inside}
                </Link>
              ) : (
                <span className={`${box} text-muted`}>{inside}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
