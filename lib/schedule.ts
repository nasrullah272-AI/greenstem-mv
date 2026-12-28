/**
 * The pilot's kit timetable (SPEC 18.28): twelve weeks, two kits, three weeks with each school. Remote schools go first,
 * so that a delay does not fall on the school that is hardest to reach. A plan on paper: no school has been chosen.
 */
import type { AreaId } from "./scenario";
import { PILOT } from "./value";

export const ROUNDS = ["remote", "rural", "urban"] as const satisfies readonly AreaId[];
export type Loan = { kit: number; area: AreaId; from: number; to: number; served: boolean };
/** Kit 1 breaks down after its first loan and is away for some weeks. A loan is made only if all three weeks still fit. */
export function schedule(delay: number): { loans: Loan[]; served: number; lastWeek: number; spare: number } {
  const loans: Loan[] = [];
  for (let kit = 1; kit <= PILOT.kits; kit++)
    for (const [i, area] of ROUNDS.entries()) {
      const from = i * PILOT.loanWeeks + 1 + (kit === 1 && i > 0 ? delay : 0);
      const to = from + PILOT.loanWeeks - 1;
      loans.push({ kit, area, from, to, served: to <= PILOT.weeks });
    }
  const made = loans.filter((l) => l.served);
  const lastWeek = Math.max(...made.map((l) => l.to));
  return { loans, served: made.length, lastWeek, spare: PILOT.weeks - lastWeek };
}
export const DELAY = { min: 0, max: 9, start: 0 } as const;
/** The longest breakdown that still leaves every school a turn. */
export const LONGEST = Array.from({ length: DELAY.max + 1 }, (_, d) => d).filter((d) => schedule(d).served === PILOT.schools).at(-1)!;
