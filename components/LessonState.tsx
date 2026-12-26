"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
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

type LessonState = {
  current: CurrentLesson | null;
  setCurrent: (value: CurrentLesson | null) => void;
  markSaved: (id: string) => void;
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
      return { ...prev, lesson, edited: [...edited], unsaved: true };
    });
  }, []);

  const markSaved = useCallback((id: string) => setCurrent((prev) => prev && { ...prev, savedId: id, unsaved: false }), []);

  return <Context.Provider value={{ current, setCurrent, markSaved, replaceSection }}>{children}</Context.Provider>;
}

export function useLessonState(): LessonState {
  const value = useContext(Context);
  if (!value) throw new Error("useLessonState must be used inside LessonStateProvider");
  return value;
}
