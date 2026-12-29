"use client";

import { adaptLesson, isEmpty, isSupported, lessonPartOf, withProgramme, type Picks } from "@/lib/adapt";
import { programmeLines } from "@/lib/bridge";
import type { Lang } from "@/lib/i18n";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import type { Lesson } from "@/lib/schema";
import { useJourney } from "./JourneyState";
import { LOOSE, PROJECT_KEY, useLessonState, type PlanKind } from "./LessonState";

export const PROJECT_TOPIC = "f2-haba-suhu";

/**
 * The plan every pillar shares: what it is called, how to return to it, and what the teacher chose for it.
 * ACCESS and CONNECT write choices here; the lesson, the project and MEASURE read them. A choice is part of the plan at once.
 */
export function usePlan(lang: Lang) {
  const { current, plan, choicesOf, setChoices, resourced, setResourced, markUnsaved } = useLessonState();
  const kind: PlanKind | null = plan === "project" ? "project" : current ? "lesson" : null;
  const key = kind === "project" ? PROJECT_KEY : kind === "lesson" ? current!.reference : LOOSE;
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  return {
    kind,
    title: kind === "project" ? PROJECT_TEXT[lang].title : (current?.lesson.title ?? null),
    href: to(kind === "project" ? "/project" : "/results"),
    to,
    picks: choicesOf(key),
    /** True once equipment and experts are settled: the plan then leads to assessment. */
    ready: resourced[key] === true || !isEmpty(choicesOf(key)),
    settle: () => setResourced(key, true),
    supported: kind === "project" || (current !== null && isSupported(current.reference)),
    theme: kind === "project" ? "energy" : (current?.input.theme ?? ""),
    topicId: kind === "project" ? PROJECT_TOPIC : (current?.input.topicId ?? ""),
    pick: (change: Partial<Picks>) => {
      setChoices(key, change);
      if (kind === "lesson") markUnsaved();
    },
  };
}

/** The lesson as it is shown, printed and exported: the original, the school's programme and the teacher's choices. */
export function useAdapted(): { lesson: Lesson; reference: string } | null {
  const { current, choicesOf } = useLessonState();
  const { bridge } = useJourney();
  if (!current) return null;
  const { lesson, reference, input } = current;
  return { lesson: withProgramme(adaptLesson(lesson, reference, choicesOf(reference)), programmeLines(bridge, input.topicId, lesson.language)), reference };
}

/** The lesson that belongs to the project: its equipment, never its expert, who has a week of their own. */
export const projectLesson = (lesson: Lesson, reference: string, picks: Picks) => adaptLesson(lesson, reference, lessonPartOf(picks));
