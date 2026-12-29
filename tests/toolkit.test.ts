import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceDocument, GuideDocument, InstrumentsDocument } from "../components/toolkit/Documents";
import framework from "../data/esd-framework.json";
import type { Lang } from "../lib/i18n";
import { PBD_TEXT } from "../lib/i18n/pbd";
import { TEACHER_TEXT } from "../lib/i18n/teacher";
import { changeOf, COMPETENCIES, ILLUSTRATION, matchedSchema, oneDecimal, SELECTED, signed, TASK_DATA, TPS } from "../lib/pbd";
import { ACTIONS, placeOf, STAGE_PATHS } from "../lib/teacher";
import { toolName, toolPath, TOOLS } from "../lib/toolkit";

const LANGS: Lang[] = ["ms", "en"];
const printed = (lang: Lang) => [GuideDocument, InstrumentsDocument, EvidenceDocument].map((D) => renderToStaticMarkup(createElement(D, { lang }))).join("\n");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

describe("PBD–ESD Toolkit (SPEC 18.26)", () => {
  it("holds three real PDFs in each language, and nothing else", () => {
    expect(TOOLS).toHaveLength(3);
    expect(readdirSync("public/toolkit").sort()).toEqual(LANGS.flatMap((l) => TOOLS.map((id) => toolName(id, l))).sort());
    for (const l of LANGS) for (const id of TOOLS) expect(readFileSync(`public${toolPath(id, l)}`).subarray(0, 4).toString("latin1")).toBe("%PDF");
  });

  it("nothing a person can open still names the retired scoring framework", () => {
    for (const f of ["app", "components", "lib", "data", "standalone", "scripts", "public"].flatMap(files)) {
      expect(f).not.toMatch(/gsca/i);
      if (/\.(tsx?|mjs|js|json)$/.test(f)) expect(readFileSync(f, "utf8"), f).not.toMatch(/gsca/i);
    }
  });

  it("asks for no score, total or extra form, and says so", () => {
    for (const f of ["components/Measure.tsx", ...files("components/toolkit")]) expect(readFileSync(f, "utf8")).not.toMatch(/<(input|select|textarea|form)\b|localStorage|indexedDB|fetch\(/);
    for (const l of LANGS) {
      expect(printed(l)).not.toMatch(/\/ ?20\b|0[–-]4\b/);
      expect(PBD_TEXT[l].guide.notItems.join(" ")).toMatch(l === "ms" ? /Tiada skor ESD.*Tiada borang individu.*Excel/ : /No ESD score.*No individual form.*Excel/);
    }
  });

  it("keeps the Science column and the proposed ESD column apart, six levels each", () => {
    for (const l of LANGS) {
      const r = PBD_TEXT[l].rubric;
      expect(new Set(TPS.flatMap((n) => r.rows[n])).size).toBe(12);
      expect(r.scienceNote).toMatch(l === "ms" ? /bukan petikan DSKP/ : /not DSKP text/);
      expect(r.esdNote).toMatch(l === "ms" ? /bukan standard KPM/ : /not a KPM standard/);
      expect(r.read).toMatch(l === "ms" ? /secara berasingan.*tidak menukar TP/ : /separately.*does not change that TP/);
      expect(r.status).toMatch(l === "ms" ? /Belum disahkan oleh pakar kurikulum atau guru/ : /Not validated by curriculum experts or teachers/);
      expect(PBD_TEXT[l].guide.compareItems.join(" ")).toMatch(l === "ms" ? /Jangan simpulkan peningkatan ESD daripada kenaikan TP/ : /Do not conclude that ESD improved because the Science TP rose/);
      expect(PBD_TEXT[l].guide.standardsNote).toMatch(l === "ms" ? /Semak dengan DSKP rasmi/ : /Check them against your school's official DSKP/);
    }
  });

  it("uses UNESCO's own competencies, and only three for this lesson", () => {
    const known = JSON.stringify(framework);
    for (const c of COMPETENCIES) expect(known).toContain(`"${c}"`);
    expect(SELECTED).toHaveLength(3);
  });

  it("the two tasks are comparable: same questions, one change at a time, one odd reading at the same minute", () => {
    for (const l of LANGS) expect(PBD_TEXT[l].instruments.before.questions.length).toBe(PBD_TEXT[l].instruments.after.questions.length);
    const jumps = (x: readonly number[]) => x.filter((v, i) => i > 0 && i < x.length - 1 && v > x[i + 1]!).length;
    for (const w of ["before", "after"] as const) {
      const d = TASK_DATA[w];
      const rise = (x: readonly number[]) => x.at(-1)! - x[0]!;
      expect(jumps(d.control)).toBe(0);
      expect(jumps(d.roof) + jumps(d.shade)).toBe(1);
      expect(Math.max(rise(d.roof), rise(d.shade))).toBeLessThan(rise(d.control));
    }
    for (const l of LANGS) expect(PBD_TEXT[l].instruments.invented).toMatch(l === "ms" ? /ilustrasi rekaan/ : /invented/);
  });
});

describe("matched evidence (SPEC 18.26)", () => {
  it("the owner's example: 10 then 24 of 30 is 33.3% then 80%, up 46.7 points", () => {
    const c = changeOf(ILLUSTRATION)!;
    expect([oneDecimal(c.before), oneDecimal(c.after), signed(c.points)]).toEqual(["33.3", "80", "+46.7"]);
    for (const l of LANGS) expect(PBD_TEXT[l].evidence.sum.join(" ")).toMatch(/10 .*30.*33\.3%.*24 .*30.*80%.*\+46\.7/);
    for (const l of LANGS) expect(PBD_TEXT[l].evidence.programmeText).toMatch(l === "ms" ? /ilustrasi, bukan dapatan sebenar/ : /illustration, not real findings/);
  });
  it("shows a fall as a fall, and nothing for counts that cannot be true", () => {
    expect(signed(changeOf({ matched: 20, before: 10, after: 8 })!.points)).toBe("−10");
    for (const x of [{ matched: 0, before: 0, after: 0 }, { matched: 5, before: 6, after: 1 }, { matched: 5, before: 1.5, after: 1 }]) expect(changeOf(x)).toBeNull();
  });
  it("has no place for a student, a score or a TP", () => {
    for (const k of ["name", "student", "score", "tp"]) expect(matchedSchema.safeParse({ ...ILLUSTRATION, [k]: 1 }).success).toBe(false);
  });
});

describe("four pillars and four stages (SPEC 18.25)", () => {
  it("the pillar words and services are the same brand in both languages", () => {
    for (const l of LANGS) {
      expect(ACTIONS.map((a) => TEACHER_TEXT[l].actions[a.id].word)).toEqual(["CREATE", "ACCESS", "CONNECT", "MEASURE"]);
      expect(ACTIONS.map((a) => TEACHER_TEXT[l].actions[a.id].service)).toEqual(["Project & Lesson Builder", "KitDirect · KitShare", "LocalConnect", "PBD–ESD Toolkit"]);
    }
    expect(TEACHER_TEXT.ms.stages.names).toEqual(["Rancang", "Sediakan", "Laksanakan", "Taksir"]);
    expect([TEACHER_TEXT.ms.starts.curriculum.name, TEACHER_TEXT.ms.starts.programme.name]).toEqual(["Mulakan dengan kurikulum", "Integrasikan Program Kelestarian"]);
  });
  it("every stage has a page and every teacher page a place; the Government Workspace has none", () => {
    expect(STAGE_PATHS.map((p) => placeOf(p)?.stage)).toEqual([0, 1, 2, 3]);
    for (const a of ACTIONS) expect(placeOf(a.path)?.pillar).toBe(a.id);
    expect([placeOf("/decide"), placeOf("/")]).toEqual([null, null]);
  });
  it("equipment screens for teachers never explain who owns the kits", () => {
    expect(readFileSync("components/teacher/AccessStart.tsx", "utf8")).not.toMatch(/public value|command|provider|Model [ABC]/);
  });
});
