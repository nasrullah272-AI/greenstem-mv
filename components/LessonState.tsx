"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { LessonLabel } from "@/lib/labels";
import type { Lesson, LessonInput } from "@/lib/schema";
import { mergeSection, type SectionId, type SectionValue } from "@/lib/sections";

/**
 * The current lesson, held in the browser's memory for this session only
 * (ARCHITECTURE 3). Nothing is saved: a refresh or closing the tab loses it,
 * which is deliberate. The results page warns before that happens (T10).
 */
export type CurrentLesson = {
  lesson: Lesson;
  input: LessonInput;
  reference: string;
  /** What this lesson is: mock, AI draft or reviewed exemplar. */
  label: LessonLabel;
  /** Sections the teacher has edited, so regenerating one can warn that the edits will be replaced. */
  edited?: SectionId[];
};

type LessonState = {
  current: CurrentLesson | null;
  setCurrent: (value: CurrentLesson | null) => void;
  /** Replaces one section and leaves everything else, including other edits, as it is. */
  replaceSection: (id: SectionId, value: SectionValue, how: "edited" | "regenerated", sources?: Lesson["sources"]) => void;
};

const Context = createContext<LessonState | null>(null);

export function LessonStateProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<CurrentLesson | null>(null);

  const replaceSection = useCallback<LessonState["replaceSection"]>((id, value, how, sources) => {
    setCurrent((prev) => {
      if (!prev) return prev;
      const lesson = mergeSection(prev.lesson, id, value);
      if (sources) lesson.sources = sources;
      const edited = new Set(prev.edited ?? []);
      if (how === "edited") edited.add(id);
      else edited.delete(id);
      return { ...prev, lesson, edited: [...edited] };
    });
  }, []);

  return <Context.Provider value={{ current, setCurrent, replaceSection }}>{children}</Context.Provider>;
}

export function useLessonState(): LessonState {
  const value = useContext(Context);
  if (!value) throw new Error("useLessonState must be used inside LessonStateProvider");
  return value;
}
