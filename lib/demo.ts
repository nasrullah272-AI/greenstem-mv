/**
 * Guided demonstration (T19): one Cool School story in about three minutes, using only screens
 * that already exist. Each step sets the whole synthetic scenario again, so a wrong click never
 * spoils the next step, and going back works too.
 */
import { COOL_SCHOOL_JOURNEY, type Journey, type StageId } from "./journey";
import { BASELINE } from "./value";

export const DEMO_LESSON = "E-04";
export type DemoStep = {
  id: string;
  stage: StageId;
  path: string;
  /** Scrolled to the top of the screen. */
  target: string;
  /** Pressed first, for example to open a tab. */
  click?: string;
  patch?: Partial<Journey>;
  seconds: number;
};
/** One expert opportunity, chosen from "connect" onwards. */
const withExpert: Partial<Journey> = { arrangement: "expertToSchool", partnerId: "SYN-03" };

export const DEMO_STEPS: DemoStep[] = [
  { id: "need", stage: "identify", path: "/decide", click: "#tab-centre", target: "#need", seconds: 15 },
  { id: "readiness", stage: "assess", path: "/readiness", target: "#result-title", seconds: 15 },
  { id: "lesson", stage: "plan", path: "/results", click: "#tab-summary", target: "[data-lesson-banner]", seconds: 20 },
  { id: "kit", stage: "mobilise", path: "/kit", target: "#kit", seconds: 20 },
  { id: "request", stage: "mobilise", path: "/kit", target: "#workflow", patch: { step: 3 }, seconds: 15 },
  { id: "expert", stage: "connect", path: "/kit", target: "#connect", patch: withExpert, seconds: 15 },
  { id: "teach", stage: "deliver", path: "/results", click: "#tab-guide", target: "#panel-guide [data-visual]", patch: withExpert, seconds: 15 },
  { id: "assess", stage: "measure", path: "/measure", target: "#student", patch: withExpert, seconds: 20 },
  { id: "cost", stage: "improve", path: "/decide", click: "#tab-simulator", target: "[data-finding]", patch: withExpert, seconds: 15 },
  { id: "scale", stage: "improve", path: "/decide", click: "#tab-simulator", target: "[data-finding]", patch: { ...withExpert, value: { ...BASELINE, schools: 20 } }, seconds: 15 },
  { id: "decision", stage: "improve", path: "/decide", click: "#tab-centre", target: "[data-decision]", patch: withExpert, seconds: 15 },
];
export const DEMO_SECONDS = DEMO_STEPS.reduce((n, s) => n + s.seconds, 0);

/** The full scenario for a step. */
export const demoJourney = (step: number, startedAt: number): Journey => ({ ...COOL_SCHOOL_JOURNEY, ...DEMO_STEPS[step]!.patch, demo: { step, startedAt } });

/** The step written in an address, so that a refresh in the middle of a presentation can continue. */
export function demoInAddress(href: string): number | null {
  const n = Number(/[?&]demo=(\d{1,2})\b/.exec(href)?.[1] ?? NaN);
  return n >= 1 && n <= DEMO_STEPS.length ? n - 1 : null;
}
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;
