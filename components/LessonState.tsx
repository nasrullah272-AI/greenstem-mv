"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { isEmpty, NO_PICKS, type Picks } from "@/lib/adapt";
import type { LessonLabel } from "@/lib/labels";
import type { Lesson, LessonInput } from "@/lib/schema";
import { mergeSection, type SectionId, type SectionValue } from "@/lib/sections";

/**
 * The current lesson, held in the browser's memory for this session only
 * (ARCHITECTURE 3). It is kept longer only if the teacher saves it on the device
 * (T14b); nothing is saved automatically. The results page warns before unsaved
 * work is lost (T10).
 */
export type CurrentLesson = {
  lesson: Lesson;
  input: LessonInput;
  reference: string;
  /** What this lesson is: mock, AI draft or reviewed exemplar. */
  label: LessonLabel;
  /** Sections the teacher has edited, so regenerating one can warn that the edits will be replaced. */
  edited?: SectionId[];
  /** Set once the teacher has saved this lesson on the device. */
  savedId?: string;
  /** True while closing the page would lose something. */
  unsaved: boolean;
  /** Opened from the offline pack, so it can be opened again from there. */
  fromPack?: boolean;
};

/** Which approach the teacher chose. It changes only when the teacher opens another plan. */
export type PlanKind = "lesson" | "project";
/** Kept for choices made while exploring with no plan. */
export const LOOSE = "loose";
export const PROJECT_KEY = "project";

/** Choices made before there was a plan move into the first plan that has none of its own. */
const adopt = (key: string) => (all: Record<string, Picks>) => {
  const loose = all[LOOSE];
  if (!loose || isEmpty(loose) || (all[key] && !isEmpty(all[key]))) return all;
  return { ...all, [key]: loose, [LOOSE]: NO_PICKS };
};

type LessonState = {
  current: CurrentLesson | null;
  setCurrent: (value: CurrentLesson | null, picks?: Picks | null) => void;
  /** The active plan. Null until a lesson or the project is opened. */
  plan: PlanKind | null;
  setPlan: (value: PlanKind) => void;
  /** Choices for each plan. Memory only: a reload clears them. */
  choicesOf: (key: string) => Picks;
  setChoices: (key: string, value: Partial<Picks>) => void;
  /** Plans whose teacher has finished, or skipped, equipment and experts. Their next step is assessment. */
  resourced: Record<string, boolean>;
  setResourced: (key: string, value: boolean) => void;
  markSaved: (id: string) => void;
  markUnsaved: () => void;
  /** Replaces one section and leaves everything else, including other edits, as it is. */
  replaceSection: (id: SectionId, value: SectionValue, how: "edited" | "regenerated", sources?: Lesson["sources"]) => void;
};

const Context = createContext<LessonState | null>(null);

export function LessonStateProvider({ children }: { children: ReactNode }) {
  const [current, setCurrentLesson] = useState<CurrentLesson | null>(null);
  const [plan, setPlanKind] = useState<PlanKind | null>(null);
  const [all, setAll] = useState<Record<string, Picks>>({});
  const [resourced, setDone] = useState<Record<string, boolean>>({});
  const setResourced = useCallback((key: string, value: boolean) => setDone((x) => ({ ...x, [key]: value })), []);

  const setCurrent = useCallback<LessonState["setCurrent"]>((value, picks) => {
    setCurrentLesson(value);
    setPlanKind((k) => (value ? "lesson" : k === "lesson" ? null : k));
    // A saved lesson brings its choices. A new draft starts with none, even if its number was used before.
    if (value && (picks !== undefined || !value.fromPack)) setAll((x) => ({ ...x, [value.reference]: picks ?? NO_PICKS }));
    if (value) setAll(adopt(value.reference));
  }, []);
  const setPlan = useCallback((value: PlanKind) => {
    setPlanKind(value);
    if (value === "project") setAll(adopt(PROJECT_KEY));
  }, []);
  const choicesOf = useCallback((key: string) => all[key] ?? NO_PICKS, [all]);
  const setChoices = useCallback<LessonState["setChoices"]>((key, value) => setAll((x) => ({ ...x, [key]: { ...(x[key] ?? NO_PICKS), ...value } })), []);

  const replaceSection = useCallback<LessonState["replaceSection"]>((id, value, how, sources) => {
    setCurrentLesson((prev) => {
      if (!prev) return prev;
      const lesson = mergeSection(prev.lesson, id, value);
      if (sources) lesson.sources = sources;
      const edited = new Set(prev.edited ?? []);
      if (how === "edited") edited.add(id);
      else edited.delete(id);
      return { ...prev, lesson, edited: [...edited], unsaved: true };
    });
  }, []);

  const markSaved = useCallback((id: string) => setCurrentLesson((prev) => prev && { ...prev, savedId: id, unsaved: false }), []);

  const markUnsaved = useCallback(() => setCurrentLesson((prev) => prev && { ...prev, unsaved: true }), []);

  return <Context.Provider value={{ current, setCurrent, plan, setPlan, choicesOf, setChoices, resourced, setResourced, markSaved, markUnsaved, replaceSection }}>{children}</Context.Provider>;
}

export function useLessonState(): LessonState {
  const value = useContext(Context);
  if (!value) throw new Error("useLessonState must be used inside LessonStateProvider");
  return value;
}
