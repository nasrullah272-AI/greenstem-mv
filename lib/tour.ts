/**
 * The one-minute KPM demonstration (SPEC 18.36): four screens, three of them with a decision whose effect is worked out
 * here from the workspace's own models. Nothing new is assumed. Only the first screen is the real position.
 */
import { decide, type Outcome } from "./decision";
import { INDICATORS, TRIAL, type PilotData } from "./performance";
import { AREAS, MET, SCHOOLS, type AreaId } from "./scenario";
import { LONGEST, schedule } from "./schedule";
import { PILOT } from "./value";

export const TOUR = [{ id: "real", seconds: 12 }, { id: "gap", seconds: 18 }, { id: "breakdown", seconds: 15 }, { id: "rules", seconds: 15 }] as const;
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
