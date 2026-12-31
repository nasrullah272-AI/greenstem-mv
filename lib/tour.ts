/**
 * The one-minute KPM demonstration (SPEC 18.36): five screens that play by themselves. One runs a simulated year as a graph; three hold a decision whose effect is worked out
 * here from the workspace's own models. Nothing new is assumed. Only the first screen is the real position.
 */
import { decide, type Outcome } from "./decision";
import { INDICATORS, TRIAL, type PilotData } from "./performance";
import { AREAS, LEARNING, MET, SCHOOLS, TRENDS, type AreaId } from "./scenario";
import { LONGEST, schedule } from "./schedule";
import { PILOT } from "./value";

/** "wait": seconds before the suggested decision. "seconds": the whole screen. */
export const TOUR = [
  { id: "real", seconds: 8, wait: null },
  { id: "year", seconds: 14, wait: null },
  { id: "gap", seconds: 13, wait: 5 },
  { id: "breakdown", seconds: 12, wait: 5 },
  { id: "rules", seconds: 13, wait: 3 },
] as const;
export type TourId = (typeof TOUR)[number]["id"];

const TARGET = INDICATORS.fulfilment.target;
/** If one area is helped until it reaches the proposed target. An area already past it does not change. */
export function helpFirst(area: AreaId | null) {
  const areas = AREAS.map((a) => {
    const met = a.id === area ? Math.max(a.met, Math.ceil((a.schools * TARGET) / 100)) : a.met;
    return { id: a.id, met, schools: a.schools, share: (met / a.schools) * 100 };
  });
  const met = areas.reduce((n, a) => n + a.met, 0);
  return { areas, met, share: (met / SCHOOLS) * 100, waiting: SCHOOLS - met, gained: met - MET };
}

/** One kit breaks down. Left alone it is away for a week too long; repaired in time, every school keeps its turn. */
export const AWAY = { leave: LONGEST + 1, repair: LONGEST } as const;
export function breakdown(weeks: number) {
  const s = schedule(weeks);
  return { loans: s.loans, served: s.served, students: (PILOT.pupils / PILOT.schools) * s.served, each: PILOT.planned / s.served };
}

/** An invented pilot result with 6, 5 or 4 schools completed: the five main sustainability indicators, and what the proposed rules suggest. */
export const FINISHED = [6, 5, 4] as const;
export function pilotResult(completed: (typeof FINISHED)[number]): { data: PilotData; outcome: Outcome } {
  const data: PilotData = { ...TRIAL, completed, responses: completed, adequate: completed, prepCut: 24 };
  return { data, outcome: decide(data).outcome };
}

const systems = LEARNING.rows[0]!;
/** The scenario's own quarterly figures. Learning is measured only at the start and the end, so its line between them is a guide. */
export const YEAR = [
  { id: "met", values: TRENDS.fulfilment, target: INDICATORS.fulfilment.target, guide: false },
  { id: "thinking", values: [systems.before, systems.before + (systems.after - systems.before) / 3, systems.before + ((systems.after - systems.before) * 2) / 3, systems.after], target: null, guide: true },
  { id: "time", values: TRENDS.prepTime, target: INDICATORS.prepTime.target, guide: false },
] as const satisfies readonly { id: string; values: readonly number[]; target: number | null; guide: boolean }[];
export type YearId = (typeof YEAR)[number]["id"];
/** The value at a moment of the year: 0 is the first quarter, 3 the last. */
export function valueAt(values: readonly number[], at: number): number {
  const i = Math.min(Math.floor(at), values.length - 2);
  return values[i]! + (values[i + 1]! - values[i]!) * (at - i);
}
/** When a line first reaches its target, or null. */
export function reachedAt(values: readonly number[], target: number | null): number | null {
  if (target === null) return null;
  if (values[0]! >= target) return 0;
  const i = values.findIndex((v) => v >= target);
  return i < 0 ? null : i - 1 + (target - values[i - 1]!) / (values[i]! - values[i - 1]!);
}
