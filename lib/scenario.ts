/**
 * "1,500 schools — illustrative scale scenario" (SPEC 18.27). Everything here is INVENTED so that the workspace can be
 * shown working. It describes no school, programme, ministry or company. Costs come from the unchanged simulator, with
 * the owner's twelve-school assumptions scaled up.
 */
import { changeOf, SELECTED } from "./pbd";
import type { Learning, Results } from "./performance";
import { BASELINE, capacityOf, costOf, HORIZONS, MODELS, type Assumptions } from "./value";

/** onTarget: hubs that met at least 95% of requests. */
export const AREAS = [
  { id: "urban", schools: 750, hubs: 35, onTarget: 33, met: 735 },
  { id: "rural", schools: 525, hubs: 25, onTarget: 21, met: 509 },
  { id: "remote", schools: 225, hubs: 15, onTarget: 3, met: 196 },
] as const;
export type AreaId = (typeof AREAS)[number]["id"];
const sum = (f: (a: (typeof AREAS)[number]) => number) => AREAS.reduce((n, a) => n + f(a), 0);
export const KITS_PER_HUB = 3;
export const HUBS = sum((a) => a.hubs);
export const SCHOOLS = sum((a) => a.schools);
export const STUDENTS = SCHOOLS * 30;
export const MET = sum((a) => a.met);
export const KITS = HUBS * KITS_PER_HUB;
/** The twelve-school assumptions, with one service for each hub. */
export const ASSUMPTIONS: Assumptions = { ...BASELINE, schools: SCHOOLS, sharedSets: KITS, poolService: BASELINE.poolService * HUBS };
export const SLOTS = capacityOf(KITS, SCHOOLS, ASSUMPTIONS).slots;
export const YEAR_ONE = costOf("pool", ASSUMPTIONS, 1).total;
export const COSTS = HORIZONS.map((years) => ({ years, totals: MODELS.map((m) => costOf(m, ASSUMPTIONS, years).total) }));

/** Requests met, for each area, as a share of the schools that asked. */
export const areaShare = (a: (typeof AREAS)[number]) => (a.met / a.schools) * 100;
const MATCHED = 900;
const PAIRS = [[306, 603], [342, 621], [270, 540]] as const;
export const LEARNING: Learning = { matched: MATCHED, complete: 90, hidden: false, rows: SELECTED.map((competency, i) => ({ competency, ...changeOf({ matched: MATCHED, before: PAIRS[i]![0], after: PAIRS[i]![1] })! })) };
export const PREP = { before: 120, after: 80 } as const;
export const RESULTS: Results = {
  prepTime: ((PREP.before - PREP.after) / PREP.before) * 100,
  utilisation: (MET / SLOTS) * 100,
  fulfilment: (MET / SCHOOLS) * 100,
  access: 100,
  onTime: 96.2,
  functional: 98.6,
  inventory: 99.3,
  idle: 41,
  serviceable: 97.8,
  schoolsPerKit: SCHOOLS / KITS,
  maintenance: costOf("pool", ASSUMPTIONS, 1).maintenance,
  costPerUse: YEAR_ONE / MET,
};

export type TrendId = "prepTime" | "utilisation" | "fulfilment" | "access" | "onTime" | "functional" | "inventory";
/** Each quarter, cumulative and invented. The last quarter is always the yearly result above. */
export const TRENDS: Record<TrendId, readonly number[]> = {
  prepTime: [12, 21, 28, RESULTS.prepTime!],
  utilisation: [50, 61, 67, RESULTS.utilisation!],
  fulfilment: [90, 93, 95, RESULTS.fulfilment!],
  access: [86, 94, 98.7, RESULTS.access!],
  onTime: [88, 92, 95, RESULTS.onTime!],
  functional: [96, 97, 98, RESULTS.functional!],
  inventory: [97, 98, 99, RESULTS.inventory!],
};
/** Remote schools' requests met in the first quarter. Invented. */
export const REMOTE_START = 74;
