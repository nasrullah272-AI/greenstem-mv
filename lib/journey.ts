/**
 * The eight-stage journey (SPEC 18.1). Stages are steps, not extra pillars. One record is held
 * in this browser's memory and passed from stage to stage; a refresh clears it.
 */
import type { FormValues } from "./form";
import { BASELINE, PILOT_BASE, type Assumptions, type PilotInput } from "./value";
import { SYNTHETIC_RECORDS, type StudentRecord } from "./gsca";
import type { ArrangementId, Support } from "./mobilise";
import { assess, type Answers, type Justification, type Overrides } from "./readiness";

export const STAGES = [
  { id: "identify", path: "/decide#need", status: "demo" },
  { id: "assess", path: "/readiness", status: "working" },
  { id: "plan", path: "/create", status: "working" },
  { id: "mobilise", path: "/kit", status: "demo" },
  { id: "connect", path: "/kit#connect", status: "demo" },
  { id: "deliver", path: "/results", status: "working" },
  { id: "measure", path: "/measure", status: "demo" },
  { id: "improve", path: "/decide", status: "demo" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export type Journey = {
  /** The choices every stage shares: the same record the lesson form uses. */
  classInfo: FormValues | null;
  answers: Answers;
  overrides: Overrides;
  /** The reason for a loan or purchase beyond the asset-first advice. */
  justification: Justification | null;
  /** Simulated: who handles logistics, and how far the pretend request has moved. */
  support: Support;
  step: number;
  /** Simulated LocalConnect choice. */
  arrangement: ArrangementId | null;
  partnerId: string | null;
  /** GSCA records. Only the invented ones can be loaded; there is no way to add a student. */
  gsca: StudentRecord[];
  /** "What if" figures for the simulator and the pilot scenario. Never a record of real money. */
  value: Assumptions;
  pilot: PilotInput;
  /** The guided demonstration, while it runs. */
  demo: { step: number; startedAt: number } | null;
  /** True while the prepared, synthetic Cool School class is in use. */
  example: boolean;
};
export const EMPTY_JOURNEY: Journey = { classInfo: null, answers: {}, overrides: {}, justification: null, support: "coordinator", step: 0, arrangement: null, partnerId: null, gsca: [], value: BASELINE, pilot: PILOT_BASE, demo: null, example: false };

/** The readiness result for a journey: the one place every screen gets it from. */
export const readinessOf = (j: Journey) => assess(j.classInfo, j.answers, j.overrides, j.justification);

/**
 * The secondary example (T15b): thermometers are short, so regrouping and reuse are shown.
 * An edge case, not a picture of Malaysian schools. Synthetic.
 */
export const SHORTAGE_JOURNEY: Journey = {
  classInfo: {
    form: 2,
    topicId: "f2-haba-suhu",
    learningStandardId: "f2-haba-suhu-2",
    durationMinutes: "120",
    proficiency: "mixed",
    theme: "energy",
    language: "ms",
  },
  answers: {
    students: 30, pathway: "recommend", thermometers: 8, boxes: 0, sensors: "no", preparation: "30to60",
    when: "later", internet: "weak", experience: "some", helper: "no", needs: "yes",
  },
  overrides: {},
  justification: null,
  support: "coordinator",
  step: 0,
  arrangement: null,
  partnerId: null,
  gsca: SYNTHETIC_RECORDS,
  value: BASELINE,
  pilot: PILOT_BASE,
  demo: null,
  example: true,
};

/**
 * The default demonstration class (T17r). Synthetic: it describes no real school. Basic equipment
 * is enough. The class's own questions need instruments that the school has only in part.
 */
export const COOL_SCHOOL_JOURNEY: Journey = {
  ...SHORTAGE_JOURNEY,
  answers: {
    ...SHORTAGE_JOURNEY.answers,
    thermometers: 12,
    boxes: 12,
    basics: "enough",
    investigations: ["camera", "loggers", "anemometer", "lightMeter"],
    instruments: { camera: "no", loggers: "no", anemometer: "no", lightMeter: "yes" },
  },
};
