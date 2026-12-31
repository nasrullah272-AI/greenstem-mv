import { describe, expect, it } from "vitest";
import { statusOf } from "../lib/decision";
import { TOUR_TEXT } from "../lib/i18n/tour";
import { AREAS, MET, RESULTS } from "../lib/scenario";
import { breakdown, AWAY, helpFirst, pilotResult, reachedAt, TOUR, valueAt, YEAR } from "../lib/tour";

describe("one-minute KPM demonstration (SPEC 18.36)", () => {
  it("lasts one minute", () => expect(TOUR.reduce((n, s) => n + s.seconds, 0)).toBe(60));
  it("the moving graph draws the scenario's own figures and finds when each target is reached", () => {
    expect(YEAR.map((s) => [s.values[0], Math.round(s.values[3]!)])).toEqual([[90, 96], [34, 67], [12, 33]]);
    expect(YEAR.map((s) => reachedAt(s.values, s.target))).toEqual([2, null, 8 / 9]);
    expect(valueAt([90, 93, 95, 96], 1.5)).toBe(94);
    expect([valueAt([0, 1, 2, 3], 3), reachedAt([1, 2], 5), reachedAt([6, 7], 5)]).toEqual([3, null, 0]);
    expect(TOUR_TEXT.en.year.open).toMatch(/No target agreed/);
  });
  it("starts from the scenario's own figures, and only an area below the target changes them", () => {
    expect(helpFirst(null)).toMatchObject({ met: MET, share: RESULTS.fulfilment, waiting: 60, gained: 0 });
    expect([helpFirst("urban").gained, helpFirst("rural").gained]).toEqual([0, 0]);
    const r = helpFirst("remote");
    expect(r).toMatchObject({ gained: 18, waiting: 42, met: 1458 });
    expect(r.share).toBeCloseTo(97.2, 5);
    expect(r.areas.find((a) => a.id === "remote")!.share).toBeGreaterThanOrEqual(95);
    expect(AREAS.find((a) => a.id === "remote")!.met).toBe(196);
  });
  it("a repair one week sooner keeps every turn", () => {
    expect(AWAY).toEqual({ leave: 4, repair: 3 });
    expect(breakdown(4)).toMatchObject({ served: 5, students: 150, each: 9000 });
    expect(breakdown(3)).toMatchObject({ served: 6, students: 180, each: 7500 });
  });
  it("the suggestion comes from the proposed rules", () => {
    expect([6, 5, 4].map((n) => pilotResult(n as 6).outcome)).toEqual(["continue", "adapt", "pause"]);
    const five = (n: 6 | 5 | 4) => Object.values(statusOf(pilotResult(n).data));
    expect(five(6)).toEqual(["met", "met", "met", "met", "met"]);
    expect(statusOf(pilotResult(5).data)).toEqual({ completion: "notYet", prepTime: "met", competency: "unknown", spend: "met", voice: "notYet" });
  });
  it("says what is invented, and who decides", () => {
    expect(TOUR_TEXT.en.steps.gap.label).toMatch(/invented/);
    expect(TOUR_TEXT.ms.steps.gap.label).toMatch(/rekaan/);
    expect(TOUR_TEXT.en.steps.rules.label).toMatch(/invented/);
    expect(TOUR_TEXT.en.gap.note).toMatch(/Not a forecast/);
    expect(TOUR_TEXT.en.steps.rules.ask).toMatch(/KPM decides/);
  });
});
