import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { clock, DEMO_LESSON, DEMO_SECONDS, DEMO_STEPS, demoInAddress, demoJourney } from "../lib/demo";
import type { Lang } from "../lib/i18n";
import { DEMO_TEXT } from "../lib/i18n/demo";
import { COOL_SCHOOL_JOURNEY, STAGES } from "../lib/journey";
import { impactInputs } from "../lib/measures";
import { OFFLINE_PAGES } from "../lib/offline/config";
import { BASELINE, costOf } from "../lib/value";
import { APP_TEXT } from "../standalone/app/text";

const LANGS: Lang[] = ["ms", "en"];

describe("guided demonstration (T19)", () => {
  it("visits all eight stages in order, in three minutes, on offline screens only", () => {
    expect([...new Set(DEMO_STEPS.map((s) => s.stage))]).toEqual(STAGES.map((s) => s.id));
    expect(DEMO_SECONDS).toBe(180);
    for (const s of DEMO_STEPS) expect(OFFLINE_PAGES).toContain(s.path);
  });

  it("every step rebuilds the same class, so an earlier change cannot leak into it", () => {
    for (let i = 0; i < DEMO_STEPS.length; i++) {
      const j = demoJourney(i, 0);
      expect(j.answers).toBe(COOL_SCHOOL_JOURNEY.answers);
      expect(j.gsca).toBe(COOL_SCHOOL_JOURNEY.gsca);
      expect(impactInputs(j)).toMatchObject({ students: 30, pathway: "engineerFull" });
    }
    // One expert, from the Connect stage onwards; the changed assumption lasts for one step only.
    expect(DEMO_STEPS.map((_, i) => demoJourney(i, 0).partnerId)).toEqual([null, null, null, null, null, "SYN-03", "SYN-03", "SYN-03", "SYN-03", "SYN-03", "SYN-03"]);
    expect(DEMO_STEPS.map((_, i) => demoJourney(i, 0).value.schools)).toEqual([12, 12, 12, 12, 12, 12, 12, 12, 12, 20, 12]);
  });

  it("what the captions say about cost is what the figures say", () => {
    const at = (schools: number, m: "own" | "pool") => costOf(m, { ...BASELINE, schools }, 5).total;
    expect(at(12, "pool")).toBeGreaterThan(at(12, "own"));
    expect(at(20, "pool")).toBeLessThan(at(20, "own"));
    expect(DEMO_TEXT.en.captions.scale).toMatch(/not proven/);
  });

  it("captions exist in both languages and keep the honest labels", () => {
    for (const lang of LANGS) for (const s of DEMO_STEPS) expect(DEMO_TEXT[lang].captions[s.id]).toBeTruthy();
    expect(DEMO_TEXT.en.captions.lesson).toMatch(/AI draft/);
    expect(DEMO_TEXT.en.captions.request).toMatch(/simulated/);
    expect(DEMO_TEXT.en.captions.expert).toMatch(/invented/);
    expect(DEMO_TEXT.en.captions.assess).toMatch(/not validated.*invented/);
    expect(DEMO_TEXT.en.captions.decision).toMatch(/conditional pilot/);
  });

  it("reads the step from an address, and ignores nonsense", () => {
    expect(demoInAddress("https://x.test/kit?lang=en&demo=4#a")).toBe(3);
    expect(demoInAddress("file:///D:/a b/index.html#/kit?demo=11")).toBe(10);
    for (const bad of ["/kit", "/kit?demo=0", "/kit?demo=12", "/kit?demo=x", "/kit?mydemo=3"]) expect(demoInAddress(bad)).toBeNull();
    expect([clock(0), clock(65), clock(180)]).toEqual(["0:00", "1:05", "3:00"]);
  });

  it("the lesson it opens exists", () => {
    expect((exemplarsJson as { id: string }[]).some((e) => e.id === DEMO_LESSON)).toBe(true);
  });
});

describe("standalone copy of the whole journey (T19)", () => {
  it("blocks every request, and replaces every part that would make one", () => {
    const build = readFileSync("standalone/build.mjs", "utf8");
    expect(build.match(/default-src 'none'/g)).toHaveLength(2);
    expect(build).toContain("Not replaced:");
    for (const f of ["store", "lists", "StatusBar", "SavePanel", "AiOfflineNotice"]) expect(existsSync(`standalone/app/${f}.ts`)).toBe(true);
    for (const f of ["main.tsx", "router.tsx", "store.ts", "lists.ts", "parts.tsx"]) expect(readFileSync(`standalone/app/${f}`, "utf8")).not.toMatch(/\bfetch\(|localStorage|sessionStorage|indexedDB/);
  });
  it("never claims that AI works offline", () => {
    expect(APP_TEXT.en.needsNote).toMatch(/AI generation never works offline/);
    expect(APP_TEXT.ms.needsNote).toMatch(/tidak pernah berfungsi luar talian/);
    for (const lang of LANGS) expect(APP_TEXT[lang].worksList.join(" ")).not.toMatch(/dengan AI|with AI/);
  });
});
