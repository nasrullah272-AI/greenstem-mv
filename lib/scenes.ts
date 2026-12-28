/**
 * Photographs for the Teacher Workspace and the showcase (SPEC 18.19, 18.21). Every one is an
 * AI-generated illustration supplied by the owner, never a record of a real event, and is stored in
 * public/images/scenes. docs/IMAGE-REGISTER.md says where each appears and what is not quite right in it.
 */
export const SCENES = [
  "hero",
  "create-1", "create-1-laptop", "create-2", "create-3", "create-4",
  "access-1", "access-2", "access-3",
  "connect-1", "connect-2", "connect-3", "connect-4", "connect-5",
  "measure-1", "measure-2", "measure-3",
  "fairness-1", "fairness-2", "fairness-3",
  "instrument-camera", "instrument-loggers", "instrument-sensors", "instrument-anemometer", "instrument-lightMeter",
] as const;
export type SceneId = (typeof SCENES)[number];

export const srcOf = (id: SceneId) => `/images/scenes/${id}.jpg`;
