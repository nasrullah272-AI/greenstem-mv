"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Lesson, LessonInput } from "@/lib/schema";

/**
 * The current lesson, held in the browser's memory for this session only
 * (ARCHITECTURE 3). Nothing is saved: a refresh or closing the tab loses it,
 * which is deliberate. T10 adds a warning before that happens.
 */
export type CurrentLesson = { lesson: Lesson; input: LessonInput; reference: string };

type LessonState = {
  current: CurrentLesson | null;
  setCurrent: (value: CurrentLesson | null) => void;
};

const Context = createContext<LessonState | null>(null);

export function LessonStateProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<CurrentLesson | null>(null);
  return <Context.Provider value={{ current, setCurrent }}>{children}</Context.Provider>;
}

export function useLessonState(): LessonState {
  const value = useContext(Context);
  if (!value) throw new Error("useLessonState must be used inside LessonStateProvider");
  return value;
}
