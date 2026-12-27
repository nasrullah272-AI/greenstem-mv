/**
 * The eight-stage journey (SPEC 18.1). Stages are steps, not extra pillars. One record is held
 * in this browser's memory and passed from stage to stage; a refresh clears it.
 */
import type { FormValues } from "./form";
import type { Answers, Overrides } from "./readiness";

export const STAGES = [
  { id: "identify", path: null, status: "notBuilt" },
  { id: "assess", path: "/readiness", status: "working" },
  { id: "plan", path: "/create", status: "working" },
  { id: "mobilise", path: "/kit", status: "demo" },
  { id: "connect", path: null, status: "notBuilt" },
  { id: "deliver", path: "/results", status: "working" },
  { id: "measure", path: null, status: "notBuilt" },
  { id: "improve", path: null, status: "notBuilt" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export type Journey = {
  /** The choices every stage shares: the same record the lesson form uses. */
  classInfo: FormValues | null;
  answers: Answers;
  overrides: Overrides;
  /** True while the prepared, synthetic Cool School class is in use. */
  example: boolean;
};
export const EMPTY_JOURNEY: Journey = { classInfo: null, answers: {}, overrides: {}, example: false };

/** The prepared demonstration class. Synthetic: it describes no real school. */
export const COOL_SCHOOL_JOURNEY: Journey = {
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
  example: true,
};
