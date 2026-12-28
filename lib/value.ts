/**
 * Public Value Simulator and pilot scenario (T16, SPEC 18.17). Plain arithmetic on ILLUSTRATIVE
 * assumptions approved by the owner on 27 December 2026. Nothing here is an actual cost, an
 * approved budget or a saving. No AI, no request, nothing stored.
 *
 * Two separate things that must never be added together: the three-month pilot budget, and the
 * resource-only life-cycle comparison.
 */

// --- Life-cycle comparison -------------------------------------------------------------------

export const MODELS = ["own", "pool", "provider"] as const;
export type Model = (typeof MODELS)[number];
export const HORIZONS = [1, 5, 10] as const;

/** Allowed range and step for each assumption, in the order shown. "builder" marks those the owner did not set. */
export const FIELDS = {
  schools: { base: 12, min: 1, max: 500, step: 1, group: "main" },
  setCost: { base: 5000, min: 0, max: 100000, step: 500, group: "main" },
  sharedSets: { base: 3, min: 1, max: 100, step: 1, group: "main" },
  poolService: { base: 18000, min: 0, max: 1000000, step: 500, group: "main" },
  providerFee: { base: 2000, min: 0, max: 50000, step: 100, group: "main" },
  basicPack: { base: 500, min: 0, max: 20000, step: 50, group: "more" },
  consumables: { base: 200, min: 0, max: 10000, step: 50, group: "more" },
  life: { base: 5, min: 1, max: 20, step: 1, group: "more" },
  maintenance: { base: 10, min: 0, max: 100, step: 1, group: "more" },
  weeks: { base: 30, min: 1, max: 52, step: 1, group: "builder" },
  cycle: { base: 3, min: 1, max: 26, step: 1, group: "builder" },
  downtime: { base: 10, min: 0, max: 90, step: 5, group: "builder" },
  uses: { base: 1, min: 1, max: 20, step: 1, group: "builder" },
  delivery: { base: 0, min: 0, max: 5000, step: 50, group: "builder" },
} as const;
export type Field = keyof typeof FIELDS;
export const FIELD_IDS = Object.keys(FIELDS) as Field[];
export type Assumptions = Record<Field, number>;
export const BASELINE: Assumptions = Object.fromEntries(FIELD_IDS.map((f) => [f, FIELDS[f].base])) as Assumptions;

export const validField = (f: Field, n: number) => Number.isInteger(n) && n >= FIELDS[f].min && n <= FIELDS[f].max;
export const invalidFields = (a: Assumptions) => FIELD_IDS.filter((f) => !validField(f, a[f]));

/** Sets bought in the period: one at the start, and one each time a set reaches the end of its life before the period ends. */
export const purchases = (years: number, life: number) => Math.ceil(years / life);

export type Cost = { equipment: number; basic: number; maintenance: number; service: number; consumables: number; delivery: number; total: number };
/** Undiscounted cost of one model over a number of years. */
export function costOf(model: Model, a: Assumptions, years: number): Cost {
  const sets = model === "own" ? a.schools : model === "pool" ? a.sharedSets : 0;
  const c = {
    equipment: sets * a.setCost * purchases(years, a.life),
    basic: a.schools * a.basicPack,
    maintenance: (sets * a.setCost * a.maintenance * years) / 100,
    service: model === "own" ? 0 : model === "pool" ? a.poolService * years : a.providerFee * a.schools * years,
    consumables: a.schools * a.consumables * years,
    // Extra cost of reaching distant schools. A provider's fee is assumed to include delivery.
    delivery: model === "pool" ? a.delivery * a.schools * a.uses * years : 0,
  };
  return { ...c, total: Object.values(c).reduce((x, y) => x + y, 0) };
}

/** The yearly service cost, or fee per school, at which a model costs the same as owning. Null if no such price exists. */
export function breakEven(model: "pool" | "provider", a: Assumptions, years: number): number | null {
  const rest = costOf(model, a, years);
  const room = costOf("own", a, years).total - (rest.total - rest.service);
  if (room < 0) return null;
  return room / years / (model === "provider" ? a.schools : 1);
}

export type Capacity = { slots: number; needed: number; met: number; short: number; utilisation: number };
/** Usable loans in a year: whole loan periods that fit after downtime, for each set. */
export function capacityOf(sets: number, needed: number, a: Pick<Assumptions, "weeks" | "cycle" | "downtime">): Capacity {
  const slots = sets * Math.floor((a.weeks * (100 - a.downtime)) / 100 / a.cycle);
  const met = Math.min(slots, needed);
  return { slots, needed, met, short: needed - met, utilisation: slots === 0 ? 0 : (met / slots) * 100 };
}

/**
 * Cost for each use a school asked for. Given only when every requested use is met, otherwise the
 * two models would not offer comparable access. A provider's capacity is not known, so it has none.
 */
export function costPerUse(model: Model, a: Assumptions, years: number): number | null {
  if (model === "provider") return null;
  const needed = a.schools * a.uses;
  if (model === "pool" && capacityOf(a.sharedSets, needed, a).short > 0) return null;
  return costOf(model, a, years).total / (needed * years);
}

// --- Pilot scenario --------------------------------------------------------------------------

/**
 * Feasibility and Implementation Pilot (owner decision, 29 December 2026, SPEC 18.29). Planning assumptions only. The
 * planned RM45,000 already includes the contingency. The RM5,000 reserve sits on top and is not spending.
 */
export const PILOT = {
  schools: 6,
  pupils: 180,
  months: 3,
  weeks: 12,
  loanWeeks: 3,
  downtime: 10,
  planned: 45000,
  reserve: 5000,
  ceiling: 50000,
  kits: 2,
  kitCost: 5000,
  budget: { kitShare: 10000, kitDirect: 3000, consumables: 1200, platform: 3000, training: 3000, operator: 10000, maintenance: 2000, evaluation: 7000, contingency: 5800 },
  operatorParts: { coordination: 6000, transport: 4000 },
  /** Evaluation sample: a share of students gives before-and-after evidence, and all students take part. */
  samplePerSchool: 10,
  matchedShare: 80,
} as const;
export type BudgetLine = keyof typeof PILOT.budget;
export const BUDGET_LINES = Object.keys(PILOT.budget) as BudgetLine[];
export type PilotInput = { participants: number; spend: number };
export const PILOT_BASE: PilotInput = { participants: PILOT.pupils, spend: PILOT.planned };
/** A question about "what if", never a record of money spent. */
export const costPerPupil = ({ participants, spend }: PilotInput) => (participants > 0 && spend >= 0 ? spend / participants : null);

/** What it costs to run the loans: coordination, transport, maintenance and repair. Not the kits, training or evaluation. */
export const PLANNED_SERVICE = PILOT.budget.operator + PILOT.budget.maintenance;
export const perLoan = (amount: number, loans: number) => (loans > 0 ? amount / loans : null);

// --- Labels --------------------------------------------------------------

/** Every figure on the management view carries exactly one of these. */
export const KINDS = ["actual", "synthetic", "target", "assumption", "notMeasured"] as const;
export type Kind = (typeof KINDS)[number];

/** RM with thousands separators; sen only where they matter. The same on every device. */
export function rm(n: number, sen = false): string {
  const [whole, part] = Math.abs(n).toFixed(sen ? 2 : 0).split(".");
  return `${n < 0 ? "−" : ""}RM${whole!.replace(/\B(?=(\d{3})+$)/g, ",")}${part ? `.${part}` : ""}`;
}
