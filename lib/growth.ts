/**
 * Growth over five years (SPEC 18.27): the pilot schools in year one, then more each year up to a number the visitor
 * chooses. An ILLUSTRATIVE path, not an approved target or plan. The unit costs are the simulator's own; only the
 * number of schools changes, so a fixed number of schools gives exactly the simulator's five-year totals.
 */
import { BASELINE, PILOT } from "./value";

export const GROWTH = { min: PILOT.schools, max: 2460, step: 6, start: 1500 } as const;
export const SCHOOLS_PER_HUB = 20;
/** Share of the growth reached by the end of each year. The first year is the pilot alone. */
const SHARE = [0, 0.1, 0.3, 0.6, 1] as const;

export type GrowthYear = { year: number; schools: number; hubs: number; kits: number; costOwn: number; costShared: number; totalOwn: number; totalShared: number };
export function growthPath(target: number): GrowthYear[] {
  const a = BASELINE;
  const out: GrowthYear[] = [];
  for (const [i, share] of SHARE.entries()) {
    const last = out.at(-1);
    const schools = Math.round(PILOT.schools + (target - PILOT.schools) * share);
    const hubs = Math.ceil(schools / SCHOOLS_PER_HUB);
    const kits = hubs * a.sharedSets;
    // Sets last five years, so nothing bought in this window has to be replaced inside it.
    const added = schools - (last?.schools ?? 0);
    const care = (sets: number) => (sets * a.setCost * a.maintenance) / 100;
    const common = added * a.basicPack + schools * a.consumables;
    const costOwn = common + added * a.setCost + care(schools);
    const costShared = common + (kits - (last?.kits ?? 0)) * a.setCost + care(kits) + hubs * a.poolService;
    out.push({ year: i + 1, schools, hubs, kits, costOwn, costShared, totalOwn: (last?.totalOwn ?? 0) + costOwn, totalShared: (last?.totalShared ?? 0) + costShared });
  }
  return out;
}
