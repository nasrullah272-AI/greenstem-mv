/**
 * What-if (SPEC 18.27): one question, one number to move, one graph, one reading. Every point comes from the simulator's
 * own functions and original assumptions for twelve schools over five years. Nothing here is a saving.
 */
import { BASELINE, breakEven, costOf, costPerUse } from "./value";

export const YEARS = 5;
export const QUESTIONS = ["service", "uses"] as const;
export type Question = (typeof QUESTIONS)[number];
export type Point = { x: number; a: number; b: number };
type Setup = { min: number; max: number; step: number; start: number; threshold: number; at: (x: number) => Point };

const own = costOf("own", BASELINE, YEARS).total;
const pool = costOf("pool", BASELINE, YEARS).total;
const ownUse = costPerUse("own", BASELINE, YEARS)!;
const poolUse = costPerUse("pool", BASELINE, YEARS)!;

export const SETUPS: Record<Question, Setup> = {
  /** Yearly cost of the shared service. A does not depend on it. */
  service: {
    min: 5000, max: 30000, step: 500, start: BASELINE.poolService,
    threshold: breakEven("pool", BASELINE, YEARS)!,
    at: (x) => ({ x, a: own, b: costOf("pool", { ...BASELINE, poolService: x }, YEARS).total }),
  },
  /** Extra comparable, fulfilled uses under B, as a percentage of A's. B's total cost stays the same. */
  uses: {
    min: 0, max: 60, step: 1, start: 0,
    threshold: (poolUse / ownUse - 1) * 100,
    at: (x) => ({ x, a: ownUse, b: poolUse / (1 + x / 100) }),
  },
};
/** Which side of the threshold a number is on. "At" only when the two costs are really equal. */
export function sideOf(q: Question, x: number): "aLower" | "equal" | "bLower" {
  const p = SETUPS[q].at(x);
  return Math.abs(p.a - p.b) < 0.005 ? "equal" : p.b < p.a ? "bLower" : "aLower";
}
export const TOTALS = { own, pool, ownUse, poolUse };
