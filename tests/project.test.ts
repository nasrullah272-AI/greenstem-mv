import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import type { Lang } from "../lib/i18n";
import { PROJECT_TEXT } from "../lib/i18n/project";
import { OFFLINE_PAGES } from "../lib/offline/config";
import { OPEN_PATH, PROJECT_MINUTES, READY_WEEK, WEEKS } from "../lib/project";
import { DEMO_LESSON, STEPS, WEEK_OF } from "../lib/showcase";

const LANGS: Lang[] = ["ms", "en"];
type Exemplar = { id: string; lesson: { challenge?: { drivingQuestion: string }; teachingSequence: { minutes: number }[] } };
const lesson = (exemplarsJson as unknown as Exemplar[]).find((e) => e.id === DEMO_LESSON)!.lesson;

describe("Guided ESD project (SPEC 18.20)", () => {
  it("is four weeks and six hours, with the whole 120-minute lesson in Week 2", () => {
    expect(WEEKS).toHaveLength(4);
    expect(PROJECT_MINUTES).toBe(360);
    expect(WEEKS[1].id).toBe(READY_WEEK);
    expect(WEEKS[1].minutes).toBe(lesson.teachingSequence.reduce((n, s) => n + s.minutes, 0));
    expect(PROJECT_TEXT.ms.question).toBe(lesson.challenge!.drivingQuestion);
  });
  it("says for every week but the second what has not been written yet", () => {
    for (const lang of LANGS)
      for (const w of WEEKS) {
        const t = PROJECT_TEXT[lang].weeks[w.id];
        expect(t.proposed.length > 0, `${lang} ${w.id}`).toBe(w.id !== READY_WEEK);
        expect(t.proposed.length).toBe(PROJECT_TEXT.en.weeks[w.id].proposed.length);
      }
  });
  it("claims no requirement, no universal need and no AI project generator", () => {
    const en = PROJECT_TEXT.en.about.join(" ");
    expect(en).toMatch(/is a proposal.*not a KPM requirement.*Not every Science topic.*AI does not generate/);
    expect(PROJECT_TEXT.ms.about.join(" ")).toMatch(/ialah cadangan.*bukan keperluan KPM.*Tidak semua topik.*AI tidak menjana/);
    expect(PROJECT_TEXT.en.facts.filter((f) => /Proposed/.test(f.label))).toHaveLength(3);
  });
  it("opens only screens that exist, also offline", () => {
    for (const p of ["/project", ...Object.values(OPEN_PATH)]) {
      expect(OFFLINE_PAGES).toContain(p);
      expect(existsSync(`app${p}/page.tsx`)).toBe(true);
    }
  });
  it("stores, sends and generates nothing", () => {
    for (const f of ["components/teacher/ProjectRoadmap.tsx", "components/teacher/ModeChoice.tsx", "lib/project.ts"]) expect(readFileSync(f, "utf8")).not.toMatch(/fetch\(|localStorage|sessionStorage|indexedDB|lib\/ai/);
  });
  it("the showcase moves through the weeks in order", () => {
    const seen = STEPS.map((s) => WEEK_OF[s.id]).filter((w) => w !== undefined).map((id) => WEEKS.findIndex((w) => w.id === id));
    expect(seen).toEqual([...seen].sort());
    expect(new Set(seen)).toEqual(new Set([1, 2, 3]));
  });
});
