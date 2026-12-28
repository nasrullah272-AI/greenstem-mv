import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { format, type Lang } from "../lib/i18n";
import { JOURNEY_TEXT } from "../lib/i18n/journey";
import { MOBILISE_TEXT } from "../lib/i18n/mobilise";
import { SPECIALIST_TEXT } from "../lib/i18n/specialist";
import { COOL_SCHOOL_JOURNEY, SHORTAGE_JOURNEY, readinessOf, type Journey } from "../lib/journey";
import { allocate, ARRANGEMENTS, GUIDES, matchPartners, PARTNERS, partnerSchema, REFERENCES, requested, WORKFLOW, type Line } from "../lib/mobilise";
import { qr } from "../lib/qr";
import { INSTRUMENTS, PROFILES, routeFor, THEMES, type Instrument } from "../lib/specialist";
import { QUESTIONS, RECOMMENDATION_IDS, type Answers, type Overrides } from "../lib/readiness";

const LANGS: Lang[] = ["ms", "en"];
const cool = SHORTAGE_JOURNEY;
const plan = (change: Partial<Journey> = {}) => {
  const j = { ...cool, ...change };
  return allocate(readinessOf(j)!, j.answers);
};
const sources = (lines: Line[]) => Object.fromEntries(lines.map((l) => [l.item, l.source]));
const facts = { topicId: "f2-haba-suhu", form: 2, answers: cool.answers };

describe("F15: Asset First, Purchase Last", () => {
  it("shortage example, kept from T17: thermometers from the school, boxes reused, models offered to reduce preparation, extras left out", () => {
    expect(sources(plan())).toEqual({ thermometers: "assets", boxes: "substitute", materials: "check", models: "kitShare", camera: "notChosen", loggers: "notChosen", sensors: "notChosen", anemometer: "notChosen", lightMeter: "notChosen" });
    expect(plan()[1]).toMatchObject({ have: 0, need: 8, short: 8 });
  });

  it("a control for every group: the exact shortage of 4 is carried into KitDirect, not KitShare", () => {
    const lines = plan({ overrides: { grouping: "own" } });
    expect(lines[0]).toMatchObject({ item: "thermometers", have: 8, need: 12, short: 4, source: "kitDirect" });
    expect(lines[1]).toMatchObject({ item: "boxes", short: 12, source: "substitute" });
  });

  it("sensors go to KitShare without hiding the basic shortage", () => {
    expect(sources(plan({ overrides: { grouping: "own", resources: "enhanced" } }))).toMatchObject({ thermometers: "kitDirect", boxes: "substitute", sensors: "kitShare", loggers: "notChosen" });
  });

  it("enough of everything: nothing is requested", () => {
    expect(requested(plan({ answers: { ...cool.answers, thermometers: 12, boxes: 12 } }))).toEqual([]);
  });

  it("wanting more than enough is a separate request: thermometers and boxes stay with the school", () => {
    const enough = { ...cool.answers, thermometers: 12, boxes: 12 };
    for (const source of ["kitDirect", "kitShare"] as const) {
      const lines = plan({ answers: enough, overrides: { source }, justification: "unreliable" });
      expect(sources(lines)).toMatchObject({ thermometers: "assets", boxes: "assets", additional: source });
      expect(requested(lines).map((l) => l.item)).toEqual(["additional"]);
    }
    // Short of boxes only: the choice reaches the boxes, not the thermometers.
    expect(sources(plan({ answers: { ...enough, boxes: 0 }, overrides: { source: "kitDirect" }, justification: "frequent" }))).toMatchObject({ thermometers: "assets", boxes: "kitDirect" });
  });

  it("a choice that leaves a gap is shown as not resolved", () => {
    expect(plan({ overrides: { grouping: "own", source: "assets" } })[0]).toMatchObject({ source: "unresolved" });
  });

  it("holds for every combination of kit-related answers and choices, with wording for every line", () => {
    const q = QUESTIONS;
    let n = 0;
    for (const topicId of ["f2-haba-suhu", "f2-ekosistem"])
      for (const thermometers of [0, 2, 8, 12]) for (const boxes of [0, 5, 12]) for (const basics of q.basics) for (const sensors of q.sensors) for (const preparation of q.preparation)
        for (const grouping of [undefined, "own", "shared", "larger", "classTest"]) for (const resources of [undefined, "enhanced", "advanced"]) for (const source of [undefined, "assets", "substitute", "kitDirect", "kitShare"]) for (const justification of [null, "frequent"] as const) {
          const answers: Answers = { ...cool.answers, thermometers, boxes, basics, sensors, preparation };
          const j: Journey = { ...cool, classInfo: { ...cool.classInfo!, topicId }, answers, overrides: { grouping, resources, source } as Overrides, justification };
          const r = readinessOf(j)!;
          n++;
          for (const l of allocate(r, answers)) {
            for (const lang of LANGS) if (!MOBILISE_TEXT[lang].needs.reasons[l.reason]) throw new Error(`no ${lang} wording: ${l.reason}`);
            // A proposed service never supplies an essential item the school has enough of, unless a reason was given.
            // T17r review: not even a justified choice may move an item the school already has.
            if (l.tier === "essential" && l.short === 0) expect(l.source).toBe("assets");
            if (l.tier === "essential" && l.short === null && l.item === "basics" && basics === "enough") expect(l.source).toBe("assets");
            if (l.item === "additional") expect(r.justification).toBe("frequent");
            // A gap is never reported as met by school assets.
            if (l.short) expect(l.source).not.toBe("assets");
          }
          for (const id of RECOMMENDATION_IDS) expect(r.recommendations[id].options).toContain(r.recommendations[id].chosen);
        }
    expect(n).toBeGreaterThan(50000);
  }, 60000);
});

describe("T17r: shared access to specialist equipment", () => {
  const main = COOL_SCHOOL_JOURNEY;
  const lines = (answers: Partial<Answers> = {}, change: Partial<Journey> = {}) => {
    const j: Journey = { ...main, answers: { ...main.answers, ...answers }, ...change };
    return allocate(readinessOf(j)!, j.answers);
  };

  it("the default school has enough basic equipment, and asks only for specialist items it lacks", () => {
    const r = readinessOf(main)!;
    expect(r.gaps.filter((g) => g.tier === "essential")).toEqual([]);
    expect(r.arrangement).toMatchObject({ groups: 6, controls: 6, thermometers: { have: 12, need: 12, short: 0 }, boxes: { short: 0 } });
    expect(r.recommendations.source.recommended).toBe("kitShare");
    expect(sources(lines())).toEqual({
      thermometers: "assets", boxes: "assets", materials: "assets",
      camera: "kitShare", loggers: "kitShare", sensors: "notChosen", anemometer: "kitShare", lightMeter: "assets", buildingSystem: "localConnect",
    });
    expect(requested(lines()).map((l) => l.item)).toEqual(["camera", "loggers", "anemometer"]);
  }, 60_000);

  it("no loan is suggested until someone has checked the school: the T17 data logger fault", () => {
    const l = lines({ investigations: undefined, instruments: undefined }, { overrides: { resources: "advanced" } });
    expect(sources(l)).toMatchObject({ loggers: "check", sensors: "kitShare" });
    const unchecked = readinessOf({ ...main, answers: { ...main.answers, instruments: {} } })!;
    expect(unchecked.gaps).toEqual([]);
    expect(unchecked.recommendations.source.recommended).toBe("assets");
    expect(unchecked.recommendations.resources.warnings.map((w) => w.key)).toContain("checkFirst");
  });

  it("without a chosen question there is no specialist request: the basic pathway is complete", () => {
    const l = lines({ investigations: [] });
    expect(requested(l)).toEqual([]);
    expect(readinessOf({ ...main, answers: { ...main.answers, investigations: [] } })!.recommendations.resources.recommended).toBe("essential");
  });

  it("declining the loan is respected; buying instead of sharing needs a reason", () => {
    expect(sources(lines({}, { overrides: { source: "assets" } }))).toMatchObject({ camera: "notChosen", lightMeter: "assets" });
    expect(readinessOf({ ...main, overrides: { source: "kitDirect" } })!.recommendations.source).toMatchObject({ chosen: "kitShare", pending: "kitDirect" });
    const bought = { overrides: { source: "kitDirect" } as Overrides, justification: "frequent" as const };
    expect(sources(lines({}, bought))).toMatchObject({ thermometers: "assets", camera: "kitDirect" });
    expect(readinessOf({ ...main, ...bought })!.recommendations.source.warnings.map((w) => w.key)).toEqual(["specialistPurchase"]);
  });

  it("routes: often and affordable to KitDirect, portable specialist to KitShare, immovable to LocalConnect", () => {
    expect(routeFor(PROFILES.thermometers)).toBe("kitDirect");
    for (const i of INSTRUMENTS) expect(routeFor(PROFILES[i])).toBe("kitShare");
    expect(routeFor(PROFILES.buildingSystem)).toBe("localConnect");
  });

  it("every choice of questions and equipment: borrowed only if wanted and known to be missing", () => {
    let n = 0;
    for (let q = 0; q < 32; q++) for (let own = 0; own < 243; own++) for (const thermometers of [8, 12]) for (const resources of [undefined, "essential", "enhanced", "advanced"]) {
      const investigations = INSTRUMENTS.filter((_, i) => (q >> i) & 1);
      const state = INSTRUMENTS.map((_, i) => ([undefined, "yes", "no"] as const)[Math.floor(own / 3 ** i) % 3]);
      if (!state[2]) continue; // the sensors question is always answered
      const [camera, loggers, sensors, anemometer, lightMeter] = state;
      const answers: Answers = { ...main.answers, thermometers, investigations, sensors, instruments: { camera, loggers, anemometer, lightMeter } };
      const r = readinessOf({ ...main, answers, overrides: { resources } as Overrides })!;
      n++;
      for (const l of allocate(r, answers)) {
        const i = INSTRUMENTS.indexOf(l.item as Instrument);
        if (i < 0) continue;
        if (l.source === "kitShare" && (state[i] !== "no" || r.recommendations.resources.chosen === "essential")) throw new Error(`borrowed ${l.item} without cause`);
        if (l.source === "kitDirect") throw new Error(`bought ${l.item}`);
        for (const lang of LANGS) if (!MOBILISE_TEXT[lang].needs.reasons[l.reason]) throw new Error(`no wording ${l.reason}`);
      }
      for (const id of RECOMMENDATION_IDS) for (const lang of LANGS) {
        const w = JOURNEY_TEXT[lang].recommendations[id];
        for (const x of r.recommendations[id].reasons) if (!w.reasons[x.key]) throw new Error(`no reason ${x.key}`);
        for (const x of r.recommendations[id].warnings) if (!w.warnings?.[x.key]) throw new Error(`no warning ${x.key}`);
      }
    }
    expect(n).toBe(32 * 162 * 2 * 4);
  }, 60000);

  it("six proposed themes in both languages, with no price, stock or saving claimed", () => {
    expect(THEMES).toHaveLength(6);
    for (const lang of LANGS) {
      expect(Object.keys(SPECIALIST_TEXT[lang].catalogue.themes)).toEqual([...THEMES]);
      expect(JSON.stringify(SPECIALIST_TEXT[lang])).not.toMatch(/RM ?\d|in stock|tersedia di hab|saves? money|menjimatkan|(?<!not |tidak semestinya )(always cheaper|lebih murah)/i);
    }
  });
});

describe("Hab STEM workflow", () => {
  it("has the seven stages in order, and teachers only state the need and teach", () => {
    expect(WORKFLOW.map((w) => w.id)).toEqual(["identified", "matching", "request", "preparation", "delivery", "use", "return"]);
    expect(WORKFLOW.filter((w) => w.who === "teacher").map((w) => w.id)).toEqual(["identified", "use"]);
  });

  it("the screens make no request, store nothing and ask for no location", () => {
    for (const f of ["Mobilise", "LocalConnect", "EquipmentGuide", "GapList", "SpecialistKit", "Catalogue", "KitArt"])
      expect(readFileSync(`components/${f}.tsx`, "utf8")).not.toMatch(/fetch\(|localStorage|sessionStorage|indexedDB|geolocation|mailto:|<form|sendBeacon/);
  });
});

describe("F17: LocalConnect", () => {
  it("shows only partners related to the topic, and none is made up for another topic", () => {
    const all = matchPartners(facts);
    expect(all.map((m) => m.partner.id)).toEqual(["SYN-04", "SYN-03", "SYN-01", "SYN-02"]);
    expect(matchPartners({ ...facts, topicId: "f2-ekosistem" })).toEqual([]);
    for (const a of ARRANGEMENTS) expect(matchPartners(facts, a).length).toBeGreaterThan(0);
  });

  it("changes with the class: numbers, date, access and internet", () => {
    const check = (id: string, key: string, answers: Answers = cool.answers) => matchPartners({ ...facts, answers }).find((m) => m.partner.id === id)!.checks.find((c) => c.key === key)!.ok;
    expect(check("SYN-02", "capacity")).toBe(false);
    expect(check("SYN-02", "capacity", { ...cool.answers, students: 20 })).toBe(true);
    expect(check("SYN-02", "distance")).toBe(false);
    expect(check("SYN-02", "access")).toBe(false);
    expect(check("SYN-01", "time", { ...cool.answers, when: "thisWeek" })).toBe(false);
    expect(check("SYN-04", "connection", { ...cool.answers, internet: "none" })).toBe(true);
  });

  it("every partner record is synthetic and says so in its name; a real status is refused", () => {
    for (const p of PARTNERS) {
      expect(p.name.ms).toMatch(/Contoh .*\(rekaan\)/);
      expect(p.name.en).toMatch(/Example .*\(invented\)/);
    }
    expect(partnerSchema.safeParse({ ...PARTNERS[0], verification: "verified" }).success).toBe(false);
  });

  it("real organisations are references with a source and a date, never partners", () => {
    const names = REFERENCES.filter((r) => r.role === "benchmark").map((r) => r.name).join(" | ");
    for (const n of ["House of Science", "STELR", "InspireSTEM", "KIOSC", "Coal Loader"]) expect(names).toContain(n);
    for (const r of REFERENCES) if (r.role === "benchmark") expect(r.lesson?.ms && r.lesson.en).toBeTruthy();
    for (const r of REFERENCES) {
      expect(r.partner).toBe(false);
      for (const p of PARTNERS) expect(p.name.en).not.toContain(r.name);
    }
  });
});

describe("Smart Equipment Guide", () => {
  it("covers the same parts in both languages", () => {
    for (const g of GUIDES) for (const part of ["setup", "safety", "condition", "trouble", "care"] as const) {
      const [ms, en] = LANGS.map((l) => MOBILISE_TEXT[l].guide.items[g.key][part]);
      expect(ms!.length).toBeGreaterThan(0);
      expect(ms!.length).toBe(en!.length);
    }
  });

  it("makes a QR code of the right shape, and refuses text that does not fit", () => {
    const m = qr("https://example.com/kit#guide-T1")!;
    expect(m.length).toBe(37);
    expect(m.every((r) => r.length === 37 && r.every((c) => typeof c === "boolean"))).toBe(true);
    expect(qr("x".repeat(107))).toBeNull();
  });
});

it("wording: no saving, approval or availability is claimed, and every placeholder is filled", () => {
  for (const lang of LANGS) {
    const text = JSON.stringify(MOBILISE_TEXT[lang]);
    expect(text).not.toMatch(/guarantee|(?<!not )always cheaper|saves? \d|menjimatkan \d/i);
  }
  expect(format(MOBILISE_TEXT.en.needs.counts, { have: 8, need: 12, short: 4 })).toBe("Have 8 · Need 12 · Short 4");
});
