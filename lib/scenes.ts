/**
 * Photographs for the homepage and the showcase (V3.1, SPEC 18.19). Every one is an original
 * AI-generated illustration, never a record of a real event, and lives in public/images.
 *
 * To add a photograph the owner supplies: put it in public/images/scenes/<id>.jpg and move its id
 * into SUPPLIED. docs/IMAGE-MANIFEST.md lists what each one must show. Until then a stand-in from
 * earlier versions is used where one truly fits its own caption; a scene without either is left out.
 */
export const SCENES = [
  "hero",
  "create-1", "create-2", "create-3", "create-4",
  "access-1", "access-2", "access-3",
  "connect-1", "connect-2", "connect-3",
  "measure-1", "measure-2", "measure-3",
  "fairness-1", "fairness-2", "fairness-3",
  "instrument-camera", "instrument-loggers", "instrument-sensors", "instrument-anemometer", "instrument-lightMeter",
] as const;
export type SceneId = (typeof SCENES)[number];

/** Photographs made for V3.1 that are now in public/images/scenes. */
export const SUPPLIED: readonly SceneId[] = [];

/** Earlier photographs. They have their own captions, because they do not show quite the same thing. */
export const STAND_INS = {
  hero: "/images/hero-aktiviti-sains.jpg",
  "create-4": "/images/murid-ukur-suhu.jpg",
  "access-1": "/images/kit-urusetia.jpg",
  "measure-1": "/images/perbincangan-kumpulan.jpg",
} as const satisfies Partial<Record<SceneId, string>>;
export type StandIn = keyof typeof STAND_INS;

export type Picture = { id: SceneId; src: string; standIn: boolean };
export function pictureOf(id: SceneId, supplied: readonly SceneId[] = SUPPLIED): Picture | null {
  if (supplied.includes(id)) return { id, src: `/images/scenes/${id}.jpg`, standIn: false };
  return id in STAND_INS ? { id, src: STAND_INS[id as StandIn], standIn: true } : null;
}
/** The photographs a film can really show, in order. */
export const filmOf = (ids: readonly SceneId[], supplied: readonly SceneId[] = SUPPLIED): Picture[] => ids.map((id) => pictureOf(id, supplied)).filter((p) => p !== null);
