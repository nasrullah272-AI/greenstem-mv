"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { NO_CHOICES, type Choices, type Picks } from "@/lib/adapt";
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

/** Which plan the teacher is working on. A lesson opened from the project is Week 2 of that project. */
export type PlanKind = "lesson" | "project";
/** Kept for choices made while exploring with no plan. */
export const LOOSE = "loose";
export const PROJECT_KEY = "project";

type LessonState = {
  current: CurrentLesson | null;
  setCurrent: (value: CurrentLesson | null, within?: PlanKind, applied?: Picks | null) => void;
  /** The active plan. Null until a lesson or the project is opened. */
  plan: PlanKind | null;
  setPlan: (value: PlanKind) => void;
  /** True while the teacher looks at a service apart from the plan. */
  exploring: boolean;
  setExploring: (value: boolean) => void;
  /** Choices for each plan. Memory only: a reload clears them. */
  choicesOf: (key: string) => Choices;
  setChoices: (key: string, value: Partial<Choices>) => void;
  markSaved: (id: string) => void;
  markUnsaved: () => void;
  /** Replaces one section and leaves everything else, including other edits, as it is. */
  replaceSection: (id: SectionId, value: SectionValue, how: "edited" | "regenerated", sources?: Lesson["sources"]) => void;
};

const Context = createContext<LessonState | null>(null);

export function LessonStateProvider({ children }: { children: ReactNode }) {
  const [current, setCurrentLesson] = useState<CurrentLesson | null>(null);
  const [plan, setPlanKind] = useState<PlanKind | null>(null);
  const [exploring, setExploring] = useState(false);
  const [all, setAll] = useState<Record<string, Choices>>({});

  const setCurrent = useCallback<LessonState["setCurrent"]>((value, within = "lesson", applied) => {
    setCurrentLesson(value);
    setPlanKind((k) => (value ? within : k === "lesson" ? null : k));
    setExploring(false);
    // A saved lesson brings its accepted choices. A new draft starts with none, even if its number was used before.
    if (value && (applied !== undefined || !value.fromPack)) setAll((x) => ({ ...x, [value.reference]: applied ? { picks: applied, applied, kept: false } : NO_CHOICES }));
  }, []);
  const setPlan = useCallback((value: PlanKind) => {
    setPlanKind(value);
    setExploring(false);
  }, []);
  const choicesOf = useCallback((key: string) => all[key] ?? NO_CHOICES, [all]);
  const setChoices = useCallback<LessonState["setChoices"]>((key, value) => setAll((x) => ({ ...x, [key]: { ...(x[key] ?? NO_CHOICES), ...value } })), []);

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

  return <Context.Provider value={{ current, setCurrent, plan, setPlan, exploring, setExploring, choicesOf, setChoices, markSaved, markUnsaved, replaceSection }}>{children}</Context.Provider>;
}

export function useLessonState(): LessonState {
  const value = useContext(Context);
  if (!value) throw new Error("useLessonState must be used inside LessonStateProvider");
  return value;
}
