"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { FormValues } from "@/lib/form";
import { EMPTY_JOURNEY, type Journey } from "@/lib/journey";
import type { Answers, Overrides } from "@/lib/readiness";

/**
 * The shared journey, held in this browser's memory only (SPEC 18.1). Every stage reads the same
 * record, so nothing is asked twice. A refresh clears it; nothing is saved or sent.
 */
type JourneyState = {
  journey: Journey;
  setClass: (value: FormValues) => void;
  setAnswers: (value: Answers) => void;
  setOverrides: (value: Overrides) => void;
  start: (value: Journey) => void;
};
const Context = createContext<JourneyState | null>(null);

export function JourneyStateProvider({ children }: { children: ReactNode }) {
  const [journey, setJourney] = useState<Journey>(EMPTY_JOURNEY);
  const value = useMemo<JourneyState>(
    () => ({
      journey,
      setClass: (classInfo) => setJourney((j) => ({ ...j, classInfo })),
      setAnswers: (answers) => setJourney((j) => ({ ...j, answers })),
      setOverrides: (overrides) => setJourney((j) => ({ ...j, overrides })),
      start: setJourney,
    }),
    [journey],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useJourney(): JourneyState {
  const value = useContext(Context);
  if (!value) throw new Error("useJourney must be used inside JourneyStateProvider");
  return value;
}
