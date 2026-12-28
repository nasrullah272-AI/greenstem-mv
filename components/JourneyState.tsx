"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Bridge } from "@/lib/bridge";
import type { FormValues } from "@/lib/form";
import type { StudentRecord } from "@/lib/gsca";
import { EMPTY_JOURNEY, type Journey } from "@/lib/journey";
import type { Answers, Overrides } from "@/lib/readiness";

/**
 * The shared journey, held in this browser's memory only (SPEC 18.1). Every stage reads the same
 * record, so nothing is asked twice. A change to the class restarts the simulated request. A refresh clears it; nothing is saved or sent.
 */
type JourneyState = {
  journey: Journey;
  setClass: (value: FormValues) => void;
  setAnswers: (value: Answers) => void;
  setOverrides: (value: Overrides) => void;
  /** The simulated kit and partner choices. */
  setMobilise: (value: Partial<Pick<Journey, "support" | "step" | "arrangement" | "partnerId" | "justification">>) => void;
  setValue: (value: Partial<Pick<Journey, "value" | "pilot">>) => void;
  setGsca: (value: StudentRecord[]) => void;
  start: (value: Journey) => void;
  /** Where planning started (SPEC 18.24). Kept apart, so loading the example class never clears it. */
  bridge: Bridge | null;
  setBridge: (value: Bridge) => void;
};
const Context = createContext<JourneyState | null>(null);

export function JourneyStateProvider({ children }: { children: ReactNode }) {
  const [journey, setJourney] = useState<Journey>(EMPTY_JOURNEY);
  const [bridge, setBridge] = useState<Bridge | null>(null);
  const value = useMemo<JourneyState>(
    () => ({
      journey,
      setClass: (classInfo) => setJourney((j) => ({ ...j, classInfo, step: 0, partnerId: j.classInfo?.topicId === classInfo.topicId ? j.partnerId : null })),
      setAnswers: (answers) => setJourney((j) => ({ ...j, answers, step: 0 })),
      setOverrides: (overrides) => setJourney((j) => ({ ...j, overrides, step: 0 })),
      setMobilise: (value) => setJourney((j) => ({ ...j, ...value })),
      setValue: (value) => setJourney((j) => ({ ...j, ...value })),
      setGsca: (gsca) => setJourney((j) => ({ ...j, gsca })),
      start: setJourney,
      bridge,
      setBridge,
    }),
    [journey, bridge],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useJourney(): JourneyState {
  const value = useContext(Context);
  if (!value) throw new Error("useJourney must be used inside JourneyStateProvider");
  return value;
}
