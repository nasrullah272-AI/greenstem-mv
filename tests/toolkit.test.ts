import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PaperForm from "../components/toolkit/PaperForm";
import { DOMAINS, summarise, SYNTHETIC_RECORDS } from "../lib/gsca";
import type { Lang } from "../lib/i18n";
import { TEACHER_TEXT } from "../lib/i18n/teacher";
import { TOOLKIT_TEXT } from "../lib/i18n/toolkit";
import { STUDENT, withEvidence } from "../lib/showcase";
import { ACTIONS, placeOf, STAGE_PATHS } from "../lib/teacher";
import { EXAMPLE_SCORES, TASK_DATA, toolName, toolPath, TOOLS } from "../lib/toolkit";

const LANGS: Lang[] = ["ms", "en"];
const JSZip = createRequire(createRequire(import.meta.url).resolve("pptxgenjs"))("jszip");
/** The cells of one sheet by address: the stored value and the formula. */
async function sheet(lang: Lang, index: number) {
  const zip = await JSZip.loadAsync(readFileSync(`public${toolPath("summary", lang)}`));
  const text = (x: string) => x.replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&apos;", "'");
  const xml: string = await zip.file(`xl/worksheets/sheet${index}.xml`).async("string");
  const cells: Record<string, { v: string; f: string }> = {};
  for (const m of xml.matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
    const v = /<v>(.*?)<\/v>/s.exec(m[3] ?? "")?.[1] ?? "";
    cells[m[1]!] = { v: m[2]!.includes("inlineStr") ? text(/<is>(.*?)<\/is>/s.exec(m[3] ?? "")?.[1] ?? "") : text(v), f: text(/<f[^>]*>(.*?)<\/f>/s.exec(m[3] ?? "")?.[1] ?? "") };
  }
  return cells;
}

describe("the offline GSCA Toolkit (SPEC 18.25)", () => {
  it("holds a real file behind every download button, in both languages, and nothing else", () => {
    const names = LANGS.flatMap((l) => TOOLS.map((id) => toolName(id, l)));
    expect(readdirSync("public/toolkit").sort()).toEqual([...names].sort());
    for (const l of LANGS) for (const id of TOOLS) expect(readFileSync(`public${toolPath(id, l)}`).subarray(0, 4).toString("latin1")).toBe(id === "summary" ? "PK\x03\x04" : "%PDF");
  });

  it.each(LANGS)("the Excel example agrees with the app's own rules (%s)", async (lang) => {
    const c = await sheet(lang, 5);
    const s = summarise(SYNTHETIC_RECORDS);
    const start = Number(Object.keys(c).find((k) => /^B\d+$/.test(k) && c[k]!.f.includes("COUNTIF") && !c[k]!.f.startsWith("IF("))!.slice(1));
    const value = (row: number, col = "B") => Number(c[`${col}${start + row}`]!.v);
    expect([value(0), value(1), value(6), value(7), value(8)]).toEqual([s.students, s.matched, s.counts.improved, s.counts.same, s.counts.declined]);
    expect(value(3) * 100).toBeCloseTo(s.pre!, 8);
    expect(value(4) * 100).toBeCloseTo(s.post!, 8);
    expect(value(5)).toBeCloseTo(s.change!, 8);
    DOMAINS.forEach((d, i) => {
      expect(value(12 + i)).toBeCloseTo(s.domains[d].pre!, 8);
      expect(value(12 + i, "C")).toBeCloseTo(s.domains[d].post!, 8);
    });
  });

  it.each(LANGS)("the class sheet starts empty, needs evidence for a total, and the report hides small classes (%s)", async (lang) => {
    const yes = lang === "ms" ? "Ya" : "Yes";
    const grid = await sheet(lang, 2);
    expect(grid.A6!.v).toBe("");
    expect(grid.H6!.f).toBe(`IF(AND(COUNT(B6:F6)=5,G6="${yes}"),SUM(B6:F6),"")`);
    const report = Object.values(await sheet(lang, 4));
    expect(report.filter((x) => x.f.includes("<5,")).length).toBeGreaterThan(10);
    expect(report.map((x) => x.v).join(" ")).toMatch(lang === "ms" ? /Tiada nama atau kod murid/ : /No student names or codes/);
  });

  it("the paper form keeps 'no evidence, no total'", () => {
    const html = (on: boolean) => renderToStaticMarkup(createElement(PaperForm, { lang: "en", record: withEvidence(SYNTHETIC_RECORDS, on).find((r) => r.id === STUDENT)! }));
    const total = (h: string) => /data-paper-total="post".*?<span[^>]*>(\d*)<\/span>/s.exec(h)![1];
    expect([total(html(false)), total(html(true))]).toEqual(["", "12"]);
    expect(html(false)).toContain('data-gap="true"');
    expect(html(true)).not.toContain("data-gap");
    for (const l of LANGS) expect(renderToStaticMarkup(createElement(PaperForm, { lang: l }))).toMatch(l === "ms" ? /bukan nama.*Tiada bukti, tiada jumlah/s : /not a name.*No evidence, no total/s);
  });

  it("the two tasks have the same pattern, one odd reading each, and the scored example adds up", () => {
    for (const o of ["pre", "post"] as const) {
      const { a, b } = TASK_DATA[o];
      expect(a.length).toBe(TASK_DATA.minutes.length);
      expect(a[3] - a[0]).toBeGreaterThan(b[3] - b[0]);
      expect(b[2]).toBeGreaterThan(b[3]);
    }
    expect([(35.9 - 29).toFixed(1), (32 - 29).toFixed(1)]).toEqual([(TASK_DATA.pre.a[3] - TASK_DATA.pre.a[0]).toFixed(1), (TASK_DATA.pre.b[3] - TASK_DATA.pre.b[0]).toFixed(1)]);
    expect(EXAMPLE_SCORES.reduce<number>((x, y) => x + y, 0)).toBe(10);
    for (const l of LANGS) expect(TOOLKIT_TEXT[l].tasks.sum).toMatch(/10 .* 20.*50%/);
  });

  it("says that it is proposed, unvalidated, not official and not a replacement for PBD", () => {
    for (const l of LANGS) for (const x of [TOOLKIT_TEXT[l].status, TOOLKIT_TEXT[l].form.foot, TOOLKIT_TEXT[l].guide.whatText.join(" ")]) expect(x).toMatch(l === "ms" ? /belum disahkan.*ukan instrumen rasmi.*idak menggantikan PBD/ : /not been validated.*ot an official.*oes not replace PBD/);
    expect(TOOLKIT_TEXT.en.tasks.draft).toMatch(/Not yet reviewed by a Science teacher/);
  });

  it("asks for no score on any screen, and travels offline", () => {
    for (const f of ["components/Measure.tsx", "components/toolkit/PaperForm.tsx", "components/toolkit/Downloads.tsx"]) expect(readFileSync(f, "utf8")).not.toMatch(/<(input|select|textarea)\b|localStorage|indexedDB/);
    expect(readFileSync("app/offline-pack.json/route.ts", "utf8")).toContain('filesIn("public/toolkit", "/toolkit")');
    expect(readFileSync("public/sw.js", "utf8")).toContain('startsWith("/toolkit/")');
    expect(readFileSync("standalone/build.mjs", "utf8")).toContain("virtual:greenstem-files");
  });
});

describe("four pillars and four stages (SPEC 18.25)", () => {
  it("the pillar words and services are the same brand in both languages", () => {
    for (const l of LANGS) {
      expect(ACTIONS.map((a) => TEACHER_TEXT[l].actions[a.id].word)).toEqual(["CREATE", "ACCESS", "CONNECT", "MEASURE"]);
      expect(ACTIONS.map((a) => TEACHER_TEXT[l].actions[a.id].service)).toEqual(["Project & Lesson Builder", "KitShare · KitDirect", "LocalConnect", "GSCA Toolkit"]);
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
    expect(readFileSync("components/teacher/AccessStart.tsx", "utf8")).not.toMatch(/value|command|provider|Model [ABC]/);
  });
});
