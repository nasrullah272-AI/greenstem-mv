"use client";

import { adaptLesson, isPending, isSupported, lessonPartOf, type Choices, type Picks } from "@/lib/adapt";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import type { Lesson } from "@/lib/schema";
import { LOOSE, PROJECT_KEY, useLessonState, type PlanKind } from "./LessonState";

/**
 * The plan every pillar shares: what it is called, how to return to it, and what the teacher chose for it.
 * ACCESS and CONNECT write choices here; the lesson, the project and MEASURE read them.
 */
export function usePlan(lang: Lang) {
  const { current, plan, exploring, setExploring, choicesOf, setChoices, markUnsaved } = useLessonState();
  const kind: PlanKind | null = plan === "project" ? "project" : current ? "lesson" : null;
  const key = kind === "project" ? PROJECT_KEY : kind === "lesson" ? current!.reference : LOOSE;
  const own = choicesOf(key);
  const free = kind === null || exploring;
  const choices: Choices = free ? choicesOf(LOOSE) : own;
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  const title = kind === "project" ? PROJECT_TEXT[lang].title : (current?.lesson.title ?? null);
  return {
    kind,
    /** No plan, or a look around apart from it. */
    free,
    exploring: exploring && kind !== null,
    setExploring,
    title,
    subtitle: kind === "project" ? PLAN_TEXT[lang].project : null,
    href: to(kind === "project" ? "/project" : "/results"),
    to,
    choices,
    loose: choicesOf(LOOSE),
    supported: kind === "project" || (current !== null && isSupported(current.reference)),
    theme: kind === "project" ? "energy" : (current?.input.theme ?? ""),
    topicId: kind === "project" ? "f2-haba-suhu" : (current?.input.topicId ?? ""),
    pending: !free && isPending(own),
    /** The teacher accepted an adapted plan, or chose to keep the original. */
    decided: !isPending(own) && (own.applied !== null || own.kept),
    pick: (change: Partial<Picks>) => setChoices(free ? LOOSE : key, { picks: { ...choices.picks, ...change }, kept: false }),
    accept: () => {
      setChoices(key, { applied: own.picks, kept: false });
      if (kind === "lesson") markUnsaved();
    },
    keepOriginal: () => setChoices(key, { applied: null, kept: true }),
    carry: () => setChoices(key, { picks: choicesOf(LOOSE).picks, kept: false }),
  };
}

/** The lesson as it is shown, printed and exported: the original with the accepted choices. */
export function useAdapted(): { lesson: Lesson; reference: string } | null {
  const { current, plan, choicesOf } = useLessonState();
  if (!current) return null;
  const applied = plan === "project" ? lessonPartOf(choicesOf(PROJECT_KEY).applied) : choicesOf(current.reference).applied;
  return { lesson: adaptLesson(current.lesson, current.reference, applied), reference: current.reference };
}
