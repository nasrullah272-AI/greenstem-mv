/**
 * Specialist equipment (T17r, SPEC 18.15): five instruments, each tied to one question that a
 * class could investigate, and the route by which a school could reach an item. The profiles are
 * the builder's judgement, not measured data, prices or an inventory.
 */
export const INSTRUMENTS = ["camera", "loggers", "sensors", "anemometer", "lightMeter"] as const;
export type Instrument = (typeof INSTRUMENTS)[number];

/** Enhanced adds simple instruments; Advanced adds those that need more training or setting up. */
export const LEVEL: Record<Instrument, "enhanced" | "advanced"> = {
  camera: "advanced",
  loggers: "advanced",
  sensors: "enhanced",
  anemometer: "enhanced",
  lightMeter: "enhanced",
};

export type Profile = {
  use: "often" | "occasional";
  cost: "lower" | "higher";
  portable: boolean;
  upkeep: "simple" | "calibrate";
  safety: "ordinary" | "briefing";
};
export const PROFILES: Record<Instrument | "thermometers" | "buildingSystem", Profile> = {
  thermometers: { use: "often", cost: "lower", portable: true, upkeep: "simple", safety: "ordinary" },
  camera: { use: "occasional", cost: "higher", portable: true, upkeep: "calibrate", safety: "briefing" },
  loggers: { use: "occasional", cost: "higher", portable: true, upkeep: "calibrate", safety: "briefing" },
  sensors: { use: "occasional", cost: "lower", portable: true, upkeep: "calibrate", safety: "ordinary" },
  anemometer: { use: "occasional", cost: "lower", portable: true, upkeep: "calibrate", safety: "ordinary" },
  lightMeter: { use: "occasional", cost: "lower", portable: true, upkeep: "calibrate", safety: "ordinary" },
  buildingSystem: { use: "occasional", cost: "higher", portable: false, upkeep: "calibrate", safety: "briefing" },
};

/**
 * The route for an item the school does not have. Existing assets always come before this, and
 * an item is considered at all only if a chosen question needs it. Never says which is cheaper.
 */
export function routeFor(p: Profile): "kitDirect" | "kitShare" | "localConnect" {
  if (!p.portable) return "localConnect";
  return p.use === "often" && p.cost === "lower" ? "kitDirect" : "kitShare";
}

/** Proposed themes. Only the first has an interactive request. */
export const THEMES = ["building", "water", "renewable", "monitoring", "biodiversity", "agriculture"] as const;
export type Theme = (typeof THEMES)[number];
