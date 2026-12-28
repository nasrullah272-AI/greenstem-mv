import { describe, expect, it } from "vitest";
import type { Lang } from "../lib/i18n";
import { VALUE_TEXT } from "../lib/i18n/value";
import { STAGES } from "../lib/journey";
import { BASELINE, breakEven, BUDGET_LINES, capacityOf, costOf, costPerPupil, costPerUse, FIELD_IDS, HORIZONS, invalidFields, MODELS, PILOT, PILOT_BASE, perLoan, PLANNED_SERVICE, purchases, rm, type Assumptions, type Model } from "../lib/value";

const LANGS: Lang[] = ["ms", "en"];
const total = (m: Model, y: number, a: Assumptions = BASELINE) => costOf(m, a, y).total;

/** Written separately from the app's formula: walks through the years and pays each bill when it falls due. */
function ledger(m: Model, a: Assumptions, years: number): number {
  let paid = a.schools * a.basicPack;
  let age = a.life; // no working set yet
  const sets = { own: a.schools, pool: a.sharedSets, provider: 0 }[m];
  for (let y = 1; y <= years; y++) {
    if (age === a.life) {
      paid += sets * a.setCost;
      age = 0;
    }
    paid += (sets * a.setCost * a.maintenance) / 100 + a.schools * a.consumables;
    if (m === "pool") paid += a.poolService + a.delivery * a.schools * a.uses;
    if (m === "provider") paid += a.providerFee * a.schools;
    age++;
  }
  return paid;
}

describe("F18: the owner's expected values", () => {
  it.each([
    ["own", 74400, 108000, 210000],
    ["pool", 42900, 130500, 255000],
    ["provider", 32400, 138000, 270000],
  ] as const)("model %s over 1, 5 and 10 years", (m, one, five, ten) => {
    expect(HORIZONS.map((y) => total(m, y))).toEqual([one, five, ten]);
  });

  it("five-year break-even: RM13,500 a year for the service, RM1,500 per school for the provider", () => {
    expect(breakEven("pool", BASELINE, 5)).toBe(13500);
    expect(breakEven("provider", BASELINE, 5)).toBe(1500);
    // At that price the totals really are equal.
    expect(total("pool", 5, { ...BASELINE, poolService: 13500 })).toBe(total("own", 5));
    expect(total("provider", 5, { ...BASELINE, providerFee: 1500 })).toBe(total("own", 5));
  });

  it("pilot: the lines add to RM45,000, the reserve takes it to RM50,000, and the unit costs are the owner's", () => {
    expect(BUDGET_LINES.reduce((n, l) => n + PILOT.budget[l], 0)).toBe(PILOT.planned);
    expect(PILOT.planned + PILOT.reserve).toBe(PILOT.ceiling);
    expect(PILOT.pupils / PILOT.schools).toBe(30);
    expect(PILOT.kits * PILOT.kitCost).toBe(PILOT.budget.kitShare);
    expect([rm(costPerPupil(PILOT_BASE)!, true), rm(costPerPupil({ participants: 180, spend: 50000 })!, true)]).toEqual(["RM250.00", "RM277.78"]);
    expect([rm(perLoan(45000, 6)!, true), rm(perLoan(50000, 6)!, true), perLoan(PLANNED_SERVICE, 6), perLoan(45000, 0)]).toEqual(["RM7,500.00", "RM8,333.33", 2000, null]);
    expect(costPerPupil({ participants: 0, spend: 50000 })).toBeNull();
  });
});

describe("the arithmetic", () => {
  it("replacement falls due when a set reaches the end of its life inside the period", () => {
    expect([1, 5, 6, 10, 11].map((y) => purchases(y, 5))).toEqual([1, 1, 2, 2, 3]);
    expect(purchases(10, 3)).toBe(4);
  });

  it("agrees with a year-by-year ledger for 5,000 random sets of assumptions, and break-even always balances", () => {
    let seed = 11;
    const pick = (lo: number, hi: number) => lo + ((seed = (seed * 1103515245 + 12345) % 2147483648) % (hi - lo + 1));
    for (let k = 0; k < 5000; k++) {
      const a: Assumptions = {
        schools: pick(1, 60), setCost: pick(0, 200) * 100, sharedSets: pick(1, 12), poolService: pick(0, 80) * 500, providerFee: pick(0, 60) * 100, basicPack: pick(0, 20) * 50,
        consumables: pick(0, 20) * 50, life: pick(1, 12), maintenance: pick(0, 30), weeks: pick(1, 52), cycle: pick(1, 8), downtime: pick(0, 18) * 5, uses: pick(1, 5), delivery: pick(0, 10) * 50,
      };
      expect(invalidFields(a)).toEqual([]);
      for (const y of [1, 5, 10, pick(1, 25)]) {
        for (const m of MODELS) expect(total(m, y, a)).toBeCloseTo(ledger(m, a, y), 4);
        const s = breakEven("pool", a, y);
        if (s !== null) expect(total("pool", y, { ...a, poolService: s })).toBeCloseTo(total("own", y, a), 4);
        else expect(total("pool", y, { ...a, poolService: 0 })).toBeGreaterThan(total("own", y, a));
      }
    }
  });

  it("capacity: whole loan periods only, after downtime", () => {
    expect(capacityOf(3, 12, BASELINE)).toEqual({ slots: 27, needed: 12, met: 12, short: 0, utilisation: (12 / 27) * 100 });
    expect(capacityOf(2, 12, BASELINE)).toMatchObject({ slots: 18, met: 12, short: 0 });
    expect(capacityOf(2, 12, BASELINE).utilisation.toFixed(1)).toBe("66.7"); // below the 70% target
    // If every school teaches the topic in the same four weeks, two kits cannot serve twelve schools.
    expect(capacityOf(2, 12, { ...BASELINE, weeks: 4 })).toMatchObject({ slots: 2, met: 2, short: 10, utilisation: 100 });
    expect(capacityOf(2, 12, { ...BASELINE, weeks: 1 })).toMatchObject({ slots: 0, utilisation: 0 });
  });

  it("cost per use only where access is comparable", () => {
    expect(costPerUse("own", BASELINE, 5)).toBe(1800);
    expect(costPerUse("pool", BASELINE, 5)).toBe(2175);
    expect(costPerUse("pool", { ...BASELINE, weeks: 4 }, 5)).toBeNull();
    expect(costPerUse("provider", BASELINE, 5)).toBeNull();
  });

  it("formats money the same way everywhere", () => {
    expect([rm(0), rm(999), rm(1000), rm(1234567), rm(-22500), rm(138.888, true)]).toEqual(["RM0", "RM999", "RM1,000", "RM1,234,567", "−RM22,500", "RM138.89"]);
  });
});

describe("the words around the figures", () => {
  it("no claimed saving", () => {
    for (const lang of LANGS) {
      expect(JSON.stringify(VALUE_TEXT[lang])).not.toMatch(/\bwill save|has saved|telah menjimatkan|akan menjimatkan|guarantee/i);
    }
  });
  it("all eight stages are built, and the simulator keeps its fourteen assumptions", () => {
    expect(STAGES.every((s) => s.path !== null)).toBe(true);
    expect(FIELD_IDS).toHaveLength(14);
  });
});
