/**
 * Growing from the pilot (SPEC 18.29). Three separate things: the stage gates, which are proposed planning ranges and
 * depend on evidence rather than on a date; the capacity of a larger service; and an arithmetic check of an earlier
 * five-year path, kept so that its total can be reproduced. That path is not a recommended schedule.
 */
import { BASELINE, PILOT } from "./value";

export const SCHOOLS_PER_HUB = 20;
export const KITS_PER_HUB = 3;
/** The 30 weeks are already usable weeks, so no downtime is taken off again. */
export const EXPANSION = { ...BASELINE, downtime: 0 } as const;
const PERIODS = Math.floor(EXPANSION.weeks / EXPANSION.cycle);

export type Capacity = { hubs: number; kits: number; slots: number; planned: number; use: number; kitCost: number; serviceCost: number };
/** One planned loan for each school a year. "Hub" means an operating cluster, not a building. */
export function expansion(schools: number, perHub: number = SCHOOLS_PER_HUB, kitsPerHub: number = KITS_PER_HUB): Capacity {
  const hubs = Math.ceil(schools / perHub);
  const kits = hubs * kitsPerHub;
  const slots = kits * PERIODS;
  return { hubs, kits, slots, planned: schools, use: (schools / slots) * 100, kitCost: kits * EXPANSION.setCost, serviceCost: hubs * EXPANSION.poolService };
}

export const STAGES = [
  { id: "feasibility", from: PILOT.schools, to: PILOT.schools },
  { id: "replication", from: 18, to: 24 },
  { id: "validation", from: 48, to: 60 },
  { id: "regional", from: 150, to: 155 },
  { id: "strategic", from: null, to: 1500 },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

/** Schools in each year of the earlier path. Moving from 6 to 155 is about 26 times as many. */
export const EARLIER = [6, 155, 454, 902, 1500] as const;
export type AuditYear = {
  year: number; schools: number; added: number; hubs: number; kitsBefore: number; kitsAdded: number; kits: number;
  equipment: number; service: number; maintenance: number; basic: number; consumables: number; replacement: number; total: number; running: number;
  own: number; ownRunning: number;
};
/** Only new kits are bought each year. Sets last five years, so none is replaced inside the window. */
export const AUDIT: readonly AuditYear[] = EARLIER.reduce<AuditYear[]>((out, schools, i) => {
  const a = EXPANSION;
  const last = out.at(-1);
  const hubs = Math.ceil(schools / SCHOOLS_PER_HUB);
  const kits = hubs * KITS_PER_HUB;
  const kitsBefore = last?.kits ?? 0;
  const added = schools - (last?.schools ?? 0);
  const care = (sets: number) => (sets * a.setCost * a.maintenance) / 100;
  const equipment = (kits - kitsBefore) * a.setCost, service = hubs * a.poolService, maintenance = care(kits), basic = added * a.basicPack, consumables = schools * a.consumables;
  const total = equipment + service + maintenance + basic + consumables;
  const own = added * a.setCost + care(schools) + basic + consumables;
  return [...out, { year: i + 1, schools, added, hubs, kitsBefore, kitsAdded: kits - kitsBefore, kits, equipment, service, maintenance, basic, consumables, replacement: 0, total, running: (last?.running ?? 0) + total, own, ownRunning: (last?.ownRunning ?? 0) + own }];
}, []);
export const sumOf = (k: "equipment" | "service" | "maintenance" | "basic" | "consumables" | "replacement" | "total" | "own") => AUDIT.reduce((n, y) => n + y[k], 0);
