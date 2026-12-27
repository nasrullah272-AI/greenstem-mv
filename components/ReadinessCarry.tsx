"use client";

import Link from "next/link";
import { format, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { assess, lessonPathway, topicRule, type RecommendationId } from "@/lib/readiness";
import { useJourney } from "./JourneyState";
import { usePreparedLesson } from "./usePreparedLesson";

const SHOW: Record<"form" | "lesson" | "kit", RecommendationId[]> = {
  form: ["pathway", "grouping", "learning"],
  lesson: ["pathway", "grouping", "source", "preparation", "learning", "delivery"],
  kit: ["grouping", "source", "resources"],
};

/** What Classroom Readiness decided, shown where it is needed next. Only for the same topic; nothing if not used. */
export default function ReadinessCarry({ lang, topicId, where }: { lang: Lang; topicId: string; where: keyof typeof SHOW }) {
  const t = JOURNEY_TEXT[lang];
  const { journey } = useJourney();
  const prepared = usePreparedLesson(lang);
  const result = assess(journey.classInfo, journey.answers, journey.overrides);
  if (!result || journey.classInfo?.topicId !== topicId) return null;
  const { recommendations: r, arrangement } = result;
  const lessonId = topicRule(topicId)?.lessonId;
  const engineer = lessonPathway(r.pathway.chosen) !== "explore";
  return (
    <section aria-labelledby="carry-title" className="rounded-lg border-[1.5px] border-[#8fd19b] bg-white p-5 print:hidden" data-carry={where}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="carry-title" className="font-sans text-sm font-bold uppercase tracking-wide text-leaf">
          {t.carry.title}
        </h2>
        <Link href={lang === "en" ? "/readiness?lang=en" : "/readiness"} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
          {t.carry.edit}
        </Link>
      </div>
      {journey.example && <p className="mb-2 text-sm font-semibold text-[#7a4b00]">{t.exampleOn}</p>}
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {SHOW[where].map((id) => (
          <div key={id}>
            <dt className="text-xs font-semibold text-muted">{t.recommendations[id].title}</dt>
            <dd className="font-semibold">
              {t.recommendations[id].options[r[id].chosen]}
              {r[id].overridden && <span className="font-normal text-muted"> ({t.yourChoice.toLowerCase()})</span>}
              {id === "grouping" && arrangement && (
                <span className="block font-normal text-muted">
                  {format(t.countText, { groups: arrangement.groups, size: arrangement.size, controls: arrangement.controls })}{" "}
                  {arrangement.thermometers.short + arrangement.boxes.short > 0
                    ? format(t.carry.gap, { thermometers: arrangement.thermometers.short, boxes: arrangement.boxes.short })
                    : t.carry.noGap}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {where === "lesson" && (
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-sm">
          {r.pathway.chosen === "engineerShort" && <li>{t.carry.shortVersion}</li>}
          {r.pathway.chosen === "transform" && <li>{t.carry.transform}</li>}
          {r.learning.chosen === "support" && <li>{t.carry.supportGraph}</li>}
        </ul>
      )}
      {where === "form" && engineer && (
        <div className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
          <p>{t.carry.pathwayNotOffered}</p>
          {lessonId && (
            <button type="button" onClick={() => void prepared.open(lessonId)} className="mt-2 min-h-11 rounded-lg bg-brand px-4 py-2 font-bold text-white hover:bg-[#0b3a22]">
              {t.next.openLesson}
            </button>
          )}
          {prepared.failed && <p role="alert" className="mt-2">{t.next.unavailable}</p>}
        </div>
      )}
      {where === "kit" && <p className="mt-3 text-sm text-muted">{t.services}</p>}
    </section>
  );
}
