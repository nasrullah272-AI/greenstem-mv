/** Who does what, and what must be true before more specialist equipment is bought (SPEC 18.27). Nobody has been appointed. */
export const ROLES = ["owner", "funder", "custodian", "partner", "schools"] as const;
export type Role = (typeof ROLES)[number];
/** The owner's eight gates. None is confirmed, and the workspace has no control that could mark one as confirmed. */
export const GATES = ["location", "custody", "partner", "logistics", "maintenance", "capacity", "standards", "approval"] as const;
export type Gate = (typeof GATES)[number];
export const CONFIRMED: readonly Gate[] = [];

/** What still has to be shown, and before which decision. Kept here so that no screen can quietly drop one. */
export const RISKS = ["curriculum", "teacher", "science", "trial", "rubric", "workload", "coordinator", "funding", "schedule", "validation", "cost", "effect", "scalability"] as const;
export type Risk = (typeof RISKS)[number];
/** The owner's gates of 27 December 2026: preliminary checks before a pilot, fuller evidence before any later decision. */
const LATER: readonly Risk[] = ["validation", "cost", "effect", "scalability"];
export const beforeOf = (r: Risk): "pilot" | "scale" => (LATER.includes(r) ? "scale" : "pilot");
