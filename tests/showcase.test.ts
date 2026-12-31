import { existsSync, readFileSync, statSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import type { Lang } from "../lib/i18n";
import { GOVERNMENT_TEXT } from "../lib/i18n/government";
import { SHOWCASE_TEXT } from "../lib/i18n/showcase";
import { TEACHER_TEXT } from "../lib/i18n/teacher";
import { COOL_SCHOOL_JOURNEY, readinessOf } from "../lib/journey";
import { allocate, requested } from "../lib/mobilise";
import { OFFLINE_PAGES } from "../lib/offline/config";
import { noteOf } from "../components/Photo";
import { PATHWAYS } from "../components/teacher/Pathways";
import { CONNECT_TEXT } from "../lib/i18n/connect";
import { ARRANGEMENTS } from "../lib/mobilise";
import { SCENES, srcOf } from "../lib/scenes";
import { clock, DEMO_LESSON, FILMS, ownInAddress, PARTS, PROGRAMME_ROWS, SHOW_LESSON, showcaseJourney, startOf, stepFrom, stepInAddress, stepIndex, STEPS, TOTAL_SECONDS } from "../lib/showcase";
import { BASELINE, breakEven, costOf } from "../lib/value";
import { APP_TEXT } from "../standalone/app/text";

const LANGS: Lang[] = ["ms", "en"];

describe("Product Showcase (V3.1)", () => {
  it("follows the owner's timing and stays off the management pages", () => {
    expect([...new Set(STEPS.map((s) => s.part))]).toEqual([...PARTS]);
    expect(TOTAL_SECONDS).toBe(180);
    const begins = (id: Parameters<typeof stepIndex>[0]) => startOf(stepIndex(id));
    expect([begins("roadmap"), begins("assets"), begins("matches"), begins("evidence"), begins("connection"), begins("close")]).toEqual([30, 62, 92, 122, 142, 170]);
    expect(OFFLINE_PAGES).toContain("/showcase");
    const code = ["Showcase", "Panels", "Film"].map((f) => readFileSync(`components/showcase/${f}.tsx`, "utf8")).join("\n");
    expect(code).not.toMatch(/Simulator|ContractView|PilotView|lib\/value|lib\/(performance|scenario|whatif|governance)|components\/government|\/decide/);
  });

  it("every step rebuilds the same class, so an earlier change cannot leak into it", () => {
    for (let i = 0; i < STEPS.length; i++) {
      const j = showcaseJourney(i, 0);
      expect(j.answers).toBe(COOL_SCHOOL_JOURNEY.answers);
      expect(j.value).toBe(BASELINE);
      expect(j.partnerId).toBeNull();
      expect(j.answers.students).toBe(30);
      expect(readinessOf(j)?.recommendations.pathway.chosen).toBe("engineerFull");
    }
  });

  it("what it says about the class and the kit is what the rules say", () => {
    const r = readinessOf(showcaseJourney(0, 0))!;
    expect(r.recommendations.delivery.chosen).toBe("offline");
    expect(r.arrangement!.thermometers).toMatchObject({ have: 12, need: 12 });
    expect(requested(allocate(r, COOL_SCHOOL_JOURNEY.answers)).map((l) => l.item)).toEqual(["camera", "loggers", "anemometer"]);
  });

  it("the assessment steps use existing evidence: no score, no Excel, and an illustration that says so", () => {
    for (const lang of LANGS) expect(JSON.stringify(SHOWCASE_TEXT[lang])).not.toMatch(/Excel|skor|\bscores?\b/i);
    expect(SHOWCASE_TEXT.ms.measure.message).toBe("Bukti pembelajaran sedia ada. Dapatan kelestarian yang bermakna.");
    expect(SHOWCASE_TEXT.en.measure.message).toBe("Existing learning evidence. Meaningful sustainability insights.");
    expect(SHOWCASE_TEXT.en.measure.illustrative).toMatch(/illustration only.*no real findings.*not been validated/);
  });

  it("keeps the honest labels in both languages", () => {
    const en = SHOWCASE_TEXT.en;
    expect(en.create.origin).toMatch(/earlier by an AI model, not live.*Not yet reviewed/);
    expect(en.access.simulated).toMatch(/Simulated\. Nothing was reserved, bought or delivered/);
    expect(en.live.mock).toMatch(/not AI/);
    expect(en.fairness.needsList.join(" ")).toMatch(/Live AI.*External websites.*Updated information.*Email and online calls/);
    for (const lang of LANGS) for (const s of STEPS) expect(SHOWCASE_TEXT[lang].now[s.id]).toBeTruthy();
    expect(SHOWCASE_TEXT.ms.create.origin).toMatch(/bukan langsung.*Belum disemak pakar/);
    expect(TEACHER_TEXT.ms.illustration).toMatch(/Bukan peristiwa sebenar/);
  });

  it("opens and closes on sustainability, and keeps the fairness message in the offline step", () => {
    expect(SHOWCASE_TEXT.en).toMatchObject({
      title: "From policy to meaningful learning.",
      subtitle: "One teacher. One class. One sustainability challenge.",
      close: "Every child deserves the opportunity to learn, think and act for a sustainable future.",
    });
    expect(SHOWCASE_TEXT.ms).toMatchObject({
      title: "Daripada dasar kepada pembelajaran bermakna.",
      subtitle: "Seorang guru. Satu kelas. Satu cabaran kelestarian.",
      close: "Setiap anak berhak mendapat peluang untuk belajar, berfikir dan bertindak demi masa depan yang lestari.",
    });
    expect(SHOWCASE_TEXT.en.fairness.message).toBe("A child's opportunity to learn should not depend on the strength of their school's internet connection.");
    expect(SHOWCASE_TEXT.ms.fairness.message).toBe("Peluang seorang murid untuk belajar tidak sepatutnya bergantung pada kekuatan internet sekolahnya.");
    const code = readFileSync("components/showcase/Showcase.tsx", "utf8");
    expect(code).toMatch(/step\.id === "offline" && \([\s\S]{0,400}t\.fairness\.message/);
    for (const lang of LANGS) expect(TEACHER_TEXT[lang].showcaseText).toBe(SHOWCASE_TEXT[lang].title);
  });

  it("asks the AI only when the presenter does, and never replaces the prepared lesson", () => {
    const code = readFileSync("components/showcase/Panels.tsx", "utf8");
    expect(code.match(/fetch\(/g)).toHaveLength(1);
    expect(code).not.toMatch(/replaceSection|setCurrent/);
    expect(code).toContain('body?.origin !== "new_ai_draft"');
  });

  it("reads the step from an address, and ignores nonsense", () => {
    expect(stepInAddress("https://x.test/showcase?lang=en&step=4#a")).toBe(3);
    expect(stepInAddress("file:///D:/a b/index.html#/showcase?step=12")).toBe(11);
    for (const bad of ["/showcase", "/showcase?step=0", "/showcase?step=15", "/showcase?step=x", "/showcase?mystep=3"]) expect(stepInAddress(bad)).toBeNull();
    expect([clock(0), clock(65), clock(180)]).toEqual(["0:00", "1:05", "3:00"]);
  });

  it("offers both ways in, and a teacher who starts from the curriculum never meets the programme", () => {
    const at = (id: Parameters<typeof stepIndex>[0]) => stepIndex(id);
    expect([STEPS[1].id, STEPS[2].id, STEPS[3].id]).toEqual(["start", "programme", "roadmap"]);
    expect(stepFrom(at("start"), 1, false)).toEqual({ step: at("programme"), own: false });
    expect(stepFrom(at("roadmap"), -1, true)).toEqual({ step: at("start"), own: false });
    expect(stepFrom(at("roadmap"), 1, true)).toEqual({ step: at("lesson"), own: true });
    expect([stepFrom(0, -1, false), stepFrom(STEPS.length - 1, 1, true)]).toEqual([null, null]);
    expect([ownInAddress("/showcase?step=4&own=1"), ownInAddress("/showcase?step=4")]).toEqual([true, false]);
  });

  it("the programme step claims no partner, and opens the lesson that uses it", () => {
    expect(PROGRAMME_ROWS.map((x) => x.week)).toEqual(["discover", "discover", "investigate", "communicate"]);
    expect(SHOWCASE_TEXT.en.programme.note).toMatch(/not a GreenSTEM partner/);
    expect(SHOWCASE_TEXT.ms.programme.note).toMatch(/bukan rakan kongsi/);
    expect((exemplarsJson as { id: string; lesson: { programme?: unknown } }[]).find((e) => e.id === SHOW_LESSON)!.lesson.programme).toBeTruthy();
  });

  it("the lesson it opens exists", () => {
    expect((exemplarsJson as { id: string }[]).some((e) => e.id === DEMO_LESSON)).toBe(true);
  });
});

describe("photographs (V3.1)", () => {
  it("every photograph in use is stored in the product and light enough to travel in one file", () => {
    for (const id of SCENES) {
      expect(existsSync(`public${srcOf(id)}`), id).toBe(true);
      expect(statSync(`public${srcOf(id)}`).size, id).toBeLessThan(400_000);
    }
    expect(readdirSync("public/images/scenes").sort()).toEqual(SCENES.map((id) => `${id}.jpg`).sort());
  });
  it("captions say only what the picture shows", () => {
    const en = TEACHER_TEXT.en.scenes;
    expect(en["fairness-1"].caption).toMatch(/not GreenSTEM/);
    for (const id of ["connect-4", "connect-5"] as const) expect(en[id].caption).toMatch(/^An option/);
    expect([noteOf("en", ["connect-4"]), noteOf("ms", ["connect-2"])]).toEqual([
      "AI-generated illustration. Not a real event or organisation.",
      "Ilustrasi janaan AI. Bukan peristiwa atau organisasi sebenar.",
    ]);
  });
  it("the showcase never makes a visit and a school session both look required", () => {
    expect(FILMS.matches).toContain("connect-4");
    expect(FILMS.together).not.toContain("connect-4");
    expect(PATHWAYS.map((p) => p.id).sort()).toEqual([...ARRANGEMENTS].sort());
    expect(CONNECT_TEXT.en.pathNote).toMatch(/does not need both/);
    expect(CONNECT_TEXT.ms.pathNote).toMatch(/tidak memerlukan lawatan dan sesi/);
  });
  it("each says that it is an AI-generated illustration, in both languages", () => {
    for (const id of SCENES) {
      expect(TEACHER_TEXT.en.scenes[id].alt).toContain("(AI-generated illustration)");
      expect(TEACHER_TEXT.ms.scenes[id].alt).toContain("(ilustrasi janaan AI)");
    }
  });
  it("the register lists every photograph the product can show", () => {
    const register = readFileSync("docs/IMAGE-REGISTER.md", "utf8");
    for (const id of SCENES) expect(register).toContain(`${id}.jpg`);
    for (const ids of Object.values(FILMS)) for (const id of ids) expect(SCENES).toContain(id);
  });
});

describe("five-year contract view (V3.1)", () => {
  it("shows the owner's figures, from the unchanged model", () => {
    const c = costOf("provider", BASELINE, 5);
    expect([c.service / 5, c.service, c.total, c.basic, c.consumables]).toEqual([24000, 120000, 138000, 6000, 12000]);
    expect(c.total - costOf("own", BASELINE, 5).total).toBe(30000);
    expect((BASELINE.providerFee / 12).toFixed(2)).toBe("166.67");
    expect(breakEven("provider", BASELINE, 5)! / 12).toBe(125);
  });
  it("claims no approval, renewal or universal limit", () => {
    const t = GOVERNMENT_TEXT.en.contract;
    expect(t.term).toMatch(/Not sought now/);
    expect(t.afterText).toMatch(/not automatic renewal/);
    expect(t.precedent).toMatch(/60-month lease inside a 65-month contract.*does not show.*not a universal limit/);
    expect(t.base).toMatch(/Not a quotation or an approved value/);
    expect(GOVERNMENT_TEXT.ms.contract.precedent).toMatch(/60 bulan dalam kontrak 65 bulan/);
  });
});

describe("standalone copy of the whole product (T19, V3.1)", () => {
  it("blocks every request, and replaces every part that would make one", () => {
    const build = readFileSync("standalone/build.mjs", "utf8");
    expect(build.match(/default-src 'none'/g)).toHaveLength(2);
    expect(build).toContain("Not replaced:");
    for (const f of ["store", "lists", "StatusBar", "SavePanel", "AiOfflineNotice", "runtime"]) expect(existsSync(`standalone/app/${f}.ts`)).toBe(true);
    for (const f of ["main.tsx", "router.tsx", "store.ts", "lists.ts", "parts.tsx", "runtime.ts"]) expect(readFileSync(`standalone/app/${f}`, "utf8")).not.toMatch(/\bfetch\(|localStorage|sessionStorage|indexedDB/);
  });
  it("never claims that AI works offline", () => {
    expect(APP_TEXT.en.needsNote).toMatch(/AI generation never works offline/);
    expect(APP_TEXT.ms.needsNote).toMatch(/tidak pernah berfungsi luar talian/);
    for (const lang of LANGS) expect(APP_TEXT[lang].worksList.join(" ")).not.toMatch(/dengan AI|with AI/);
    for (const lang of LANGS) expect(SHOWCASE_TEXT[lang].fairness.worksList.join(" ")).not.toMatch(/AI/);
  });
});
