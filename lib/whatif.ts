/**
 * What-if (SPEC 18.27): one question, one number to move, one graph, one reading. Every point comes from the simulator's
 * own functions and original assumptions over five years: for the twelve-school case, or scaled to the invented
 * 1,500-school scenario. Nothing here is a saving.
 */
import { ASSUMPTIONS, HUBS, KITS_PER_HUB, SCHOOLS, STUDENTS, YEAR_ONE } from "./scenario";
import { BASELINE, breakEven, capacityOf, costOf, costPerUse } from "./value";

export const YEARS = 5;
export const PILOT_QUESTIONS = ["service", "uses"] as const;
export const SCALE_QUESTIONS = ["schools", "perHub", "kits", "hubService", "hubUses", "students"] as const;
export type Question = (typeof PILOT_QUESTIONS)[number] | (typeof SCALE_QUESTIONS)[number];
/** Two values to compare. "a" is null when there is only one line. */
export type Point = { x: number; a: number | null; b: number };
export type Side = "aLower" | "equal" | "bLower";
export type Setup = {
  min: number; max: number; step: number; start: number;
  /** Where the two lines meet, or null when no such point exists on this graph. */
  threshold: number | null;
  at: (x: number) => Point;
  unitX: "rm" | "percent" | "count";
  unitY: "rm" | "count";
  top: number; tick: number; ticks: readonly number[];
};

const own = costOf("own", BASELINE, YEARS).total;
const ownUse = costPerUse("own", BASELINE, YEARS)!;
const poolUse = costPerUse("pool", BASELINE, YEARS)!;
/** One hub with n schools: the shared model for a single service area. */
const hub = (n: number) => ({ ...BASELINE, schools: n, sharedSets: KITS_PER_HUB });
const PER_HUB = SCHOOLS / HUBS;
const hubTotal = costOf("pool", hub(PER_HUB), YEARS).total;
const scaleOwn = costOf("own", ASSUMPTIONS, YEARS).total;
/** Schools a hub needs before sharing costs the same as owning. */
const evenSchools = (() => {
  const fixed = costOf("pool", hub(0), YEARS).total;
  const each = (own - costOf("own", { ...BASELINE, schools: 0 }, YEARS).total) / BASELINE.schools - (costOf("pool", hub(1), YEARS).total - fixed);
  return fixed / each;
})();

export const SETUPS: Record<Question, Setup> = {
  /** Yearly cost of the shared service. A does not depend on it. */
  service: {
    min: 5000, max: 30000, step: 500, start: BASELINE.poolService, unitX: "rm", unitY: "rm", top: 200000, tick: 50000, ticks: [5000, 10000, 15000, 20000, 25000, 30000],
    threshold: breakEven("pool", BASELINE, YEARS)!,
    at: (x) => ({ x, a: own, b: costOf("pool", { ...BASELINE, poolService: x }, YEARS).total }),
  },
  /** Extra comparable, fulfilled uses under B, as a percentage of A's. B's total cost stays the same. */
  uses: {
    min: 0, max: 60, step: 1, start: 0, unitX: "percent", unitY: "rm", top: 2500, tick: 500, ticks: [0, 10, 20, 30, 40, 50, 60],
    threshold: (poolUse / ownUse - 1) * 100,
    at: (x) => ({ x, a: ownUse, b: poolUse / (1 + x / 100) }),
  },
  /** More or fewer schools, always with at most twenty to a hub. */
  schools: {
    min: 12, max: 2460, step: 4, start: SCHOOLS, unitX: "count", unitY: "rm", top: 24e6, tick: 6e6, ticks: [500, 1000, 1500, 2000, 2460],
    threshold: null,
    at: (x) => {
      const hubs = Math.ceil(x / PER_HUB);
      const a = { ...BASELINE, schools: x, sharedSets: hubs * KITS_PER_HUB, poolService: hubs * BASELINE.poolService };
      return { x, a: costOf("own", a, YEARS).total, b: costOf("pool", a, YEARS).total };
    },
  },
  /** Cost for each school as a hub serves more or fewer of them. */
  perHub: {
    min: 6, max: 27, step: 1, start: PER_HUB, unitX: "count", unitY: "rm", top: 24000, tick: 6000, ticks: [6, 10, 15, 20, 27],
    threshold: evenSchools,
    at: (x) => ({ x, a: scaleOwn / SCHOOLS, b: costOf("pool", hub(x), YEARS).total / x }),
  },
  /** Loans needed (a) and loans possible (b). */
  kits: {
    min: 1, max: 6, step: 1, start: KITS_PER_HUB, unitX: "count", unitY: "count", top: 5000, tick: 1000, ticks: [1, 2, 3, 4, 5, 6],
    threshold: null,
    at: (x) => ({ x, a: SCHOOLS, b: capacityOf(1, SCHOOLS, ASSUMPTIONS).slots * HUBS * x }),
  },
  hubService: {
    min: 5000, max: 30000, step: 500, start: BASELINE.poolService, unitX: "rm", unitY: "rm", top: 16e6, tick: 4e6, ticks: [5000, 10000, 15000, 20000, 25000, 30000],
    threshold: breakEven("pool", ASSUMPTIONS, YEARS)! / HUBS,
    at: (x) => ({ x, a: scaleOwn, b: costOf("pool", { ...ASSUMPTIONS, poolService: x * HUBS }, YEARS).total }),
  },
  /** Cost of each use as a hub delivers more of them. The hub's cost stays the same. */
  hubUses: {
    min: 5, max: 27, step: 1, start: 19, unitX: "count", unitY: "rm", top: 6000, tick: 1500, ticks: [5, 10, 15, 20, 27],
    threshold: hubTotal / YEARS / ownUse,
    at: (x) => ({ x, a: ownUse, b: hubTotal / YEARS / x }),
  },
  students: {
    min: 15000, max: 54000, step: 500, start: STUDENTS, unitX: "count", unitY: "rm", top: 250, tick: 50, ticks: [15000, 30000, 45000, 54000],
    threshold: null,
    at: (x) => ({ x, a: null, b: YEAR_ONE / x }),
  },
};
/** Which side a number is on. With one line only, it is compared with the starting point. "Equal" only when really equal. */
export function sideOf(q: Question, x: number): Side {
  const s = SETUPS[q];
  const p = s.at(x);
  const a = p.a ?? s.at(s.start).b;
  return Math.abs(a - p.b) < 0.005 ? "equal" : p.b < a ? "bLower" : "aLower";
}
