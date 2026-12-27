import PptxGenJS from "pptxgenjs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import DecisionWorksheetTab from "../components/results/DecisionWorksheetTab";
import GuideTab from "../components/results/GuideTab";
import { SlideFrame } from "../components/results/SlideMode";
import StudentWorksheet from "../components/results/StudentWorksheet";
import { creditLine, inlineSvg } from "../components/results/Visual";
import exemplarsJson from "../data/exemplars.json";
import { lessonDraftJsonSchema, sectionJsonSchema } from "../lib/ai/lesson-json-schema";
import { mockProvider } from "../lib/ai/mock";
import { resolveStandard } from "../lib/curriculum";
import { partText } from "../lib/export";
import { dictionary, type Lang } from "../lib/i18n";
import { exemplarLabel } from "../lib/labels";
import { exemplarInput } from "../lib/offline/lessons";
import { fillDeck, type Pictures } from "../lib/pptx";
import { buildLessonPrompt, buildRegeneratePrompt } from "../lib/prompts";
import { handleRegenerate } from "../lib/regenerate";
import { optionStatus, studentWorksheet } from "../lib/results";
import { exemplarsFileSchema, lessonSchema, type Lesson } from "../lib/schema";
import { keepVisuals, pickSection } from "../lib/sections";
import { buildSlides } from "../lib/slides";
import { drawVisual, isTeacherVisual, STUDENT_VISUALS, TEACHER_VISUALS, type VisualName } from "../lib/visuals";

const [heat, cool] = exemplarsFileSchema.parse(exemplarsJson);
const lesson = cool!.lesson;
const input = exemplarInput(cool!);
const label = exemplarLabel(cool!);
const LANGS: Lang[] = ["ms", "en"];
const ALL: VisualName[] = [...STUDENT_VISUALS, ...TEACHER_VISUALS];
const STAMP = { ms: "Trend ilustrasi — bukan hasil eksperimen", en: "Illustrative trend — not experimental results" };
const slidesHtml = (l: Lesson, lang: Lang) => {
  const t = dictionary(lang);
  const slides = buildSlides(l, input, t, label);
  return slides.map((slide, index) => renderToStaticMarkup(createElement(SlideFrame, { slide, index, total: slides.length, t: t.results }))).join("");
};
const sheetHtml = (l: Lesson, lang: Lang) => renderToStaticMarkup(createElement(StudentWorksheet, { sheet: studentWorksheet(l), t: dictionary(lang).results, formLabel: "" }));
const guideHtml = (l: Lesson, lang: Lang) => renderToStaticMarkup(createElement(GuideTab, { lesson: l, t: dictionary(lang).results }));
const used = (html: string) => [...html.matchAll(/data-visual="([^"]+)"/g)].map((m) => m[1]!);
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("F34: the same visuals in every output", () => {
  it.each(LANGS)("each drawing appears where the lesson asks for it (%s)", (lang) => {
    expect(used(slidesHtml(lesson, lang)).sort()).toEqual(lesson.visuals!.slides.map((v) => v.name).sort());
    expect(used(guideHtml(lesson, lang)).sort()).toEqual([...lesson.visuals!.guide].sort());
    expect(used(sheetHtml(lesson, lang))).toEqual(["heat-scene", "graph-blank"]);
    // The drawing on a slide is exactly the catalogue's drawing.
    expect(slidesHtml(lesson, lang)).toContain(inlineSvg(drawVisual("heat-paths", lang, "slide")));
  });

  it("PowerPoint carries each drawing as a picture with a description, and an editable data table", () => {
    const t = dictionary("ms").results;
    const slides = buildSlides(lesson, input, dictionary("ms"), label);
    const pictures = Object.fromEntries(STUDENT_VISUALS.map((n) => [n, PNG])) as Pictures;
    const pptx = new PptxGenJS();
    const images: string[] = [];
    let tables = 0;
    const add = pptx.addSlide.bind(pptx);
    vi.spyOn(pptx, "addSlide").mockImplementation((...a) => {
      const s = add(...a);
      const image = s.addImage.bind(s);
      s.addImage = (o) => (images.push(o.altText ?? ""), image(o));
      const table = s.addTable.bind(s);
      s.addTable = (...x) => (tables++, table(...x));
      return s;
    });
    fillDeck(pptx, slides, t.visuals, pictures);
    expect(images).toEqual(slides.filter((s) => s.visual).map((s) => drawVisual(s.visual!.name, "ms", "slide").alt));
    expect(images).toHaveLength(9);
    expect(tables).toBe(1);
  });

  it("a missing picture stops the PowerPoint instead of leaving a gap", () => {
    expect(() => fillDeck(new PptxGenJS(), buildSlides(lesson, input, dictionary("ms"), label), dictionary("ms").results.visuals)).toThrow(/No picture/);
  });
});

describe("F35: no answers for students", () => {
  it.each(TEACHER_VISUALS)("a deliberate attempt to put %s on a slide or worksheet makes the lesson invalid", (name) => {
    const onSlide = structuredClone(lesson) as unknown as { visuals: { slides: unknown[] } };
    onSlide.visuals.slides.push({ at: "concept", name });
    expect(lessonSchema.safeParse(onSlide).success).toBe(false);
    const onSheet = structuredClone(lesson) as unknown as { worksheet: { sections: Record<string, unknown>[] } };
    onSheet.worksheet.sections[0]!.picture = name;
    expect(lessonSchema.safeParse(onSheet).success).toBe(false);
  });

  it("an answer space has no place for a value", () => {
    for (const extra of [{ kind: "graph", data: [1, 2] }, { kind: "table", columns: ["a", "b"], rows: ["0"], cells: [["31"]] }]) {
      const l = structuredClone(lesson) as unknown as { worksheet: { sections: Record<string, unknown>[] } };
      l.worksheet.sections[3]!.space = extra;
      expect(lessonSchema.safeParse(l).success).toBe(false);
    }
  });

  it.each(LANGS)("slides, worksheet and its copied text show no teacher drawing, plotted line or filled cell (%s)", (lang) => {
    const student = slidesHtml(lesson, lang) + sheetHtml(lesson, lang);
    expect(used(student).filter((n) => isTeacherVisual(n as VisualName))).toEqual([]);
    expect(student).not.toContain(STAMP[lang]);
    expect(student.match(/<td[^>]*>[^<]+<\/td>/g)).toBeNull();
    // The labelled heat diagram is taught on a slide; the worksheet, filled in earlier, must not show it.
    expect(sheetHtml(lesson, lang)).not.toContain(inlineSvg(drawVisual("heat-paths", lang, "print")));
    expect(partText(lesson, "worksheet", dictionary(lang).results, lang, label)).not.toContain(STAMP[lang]);
  });

  it("the teacher's drawings sit apart in the guide, under a teacher-only heading", () => {
    const html = guideHtml(lesson, "en");
    const split = html.indexOf(dictionary("en").results.visuals.teacherTitle);
    for (const n of used(html)) {
      const at = html.indexOf(`data-visual="${n}"`);
      expect(at > split, n).toBe(isTeacherVisual(n as VisualName));
    }
    // Printed on a page of their own: a page copied for students cannot carry an answer.
    expect(html.slice(split - 400, split)).toContain("print:break-before-page print:break-after-page");
  });
});

describe("F36: honest data", () => {
  it.each(LANGS)("each illustrative graph carries its label inside the picture, and no temperature value (%s)", (lang) => {
    const { svg } = drawVisual("graph-trends", lang, "print");
    expect(svg.split(STAMP[lang])).toHaveLength(4); // three graphs, three labels
    const words = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!);
    expect(words.filter((w) => /\d/.test(w.replace(/Ujian 1|Test 1/g, "")))).toEqual([]);
  });

  it("shows the change helping, making no clear difference, and failing", () => {
    expect(drawVisual("graph-trends", "en", "print").alt).toMatch(/less than A.*almost the same.*more than A/);
  });

  it("the comparison table names every option, and marks the untested one", () => {
    const rows = lesson.worksheet.sections.flatMap((s) => (s.space?.kind === "table" && s.space.tall ? s.space.rows : []));
    expect(rows).toEqual(lesson.decisionMaking.options.map((o) => (optionStatus(lesson, o) === "not_tested" ? `${o.name} (tidak diuji)` : o.name)));
  });
});

describe("F37: usable by all", () => {
  it.each(ALL)("%s has a title and description in two different languages, and readable text", (name) => {
    const [ms, en] = LANGS.map((l) => drawVisual(name, l, "slide")) as [ReturnType<typeof drawVisual>, ReturnType<typeof drawVisual>];
    expect(ms.alt).not.toBe(en.alt);
    expect(ms.title).not.toBe(en.title);
    expect(ms.alt.length).toBeGreaterThan(40);
    // On A4 (180 mm wide) or a slide, the smallest text stays at about 7 pt or more.
    for (const m of ms.svg.matchAll(/font-size="([\d.]+)"/g)) expect((Number(m[1]) / Math.max(ms.width, 620)) * 510).toBeGreaterThanOrEqual(6.3);
  });

  it("no drawing loads anything, runs anything, or uses ids that could clash on a page", () => {
    for (const n of ALL) for (const look of ["slide", "print"] as const) {
      expect(drawVisual(n, "ms", look).svg.replace("http://www.w3.org/2000/svg", "")).not.toMatch(/<script|<image|<foreignObject|href|url\(|https?:| id=| on\w+=/);
    }
  });

  it("print versions have no coloured backdrop", () => {
    for (const n of ALL) expect(drawVisual(n, "ms", "print").svg).not.toMatch(/#e3f1fa|#cfe6c9|#e4f0e5/);
  });

  it("each kind of heat transfer has its own line style, not only its own colour", () => {
    const { svg } = drawVisual("heat-question", "ms", "print");
    expect(svg).toMatch(/q4 -7 8 0/); // radiation: wavy
    expect(svg).toMatch(/stroke-width="8"/); // conduction: thick
    expect(svg).toMatch(/stroke-dasharray="10 6"/); // convection: dashed
  });

  it("every drawing says where it came from; an outside one must name its owner and licence", () => {
    const d = drawVisual("heat-scene", "en", "slide");
    const t = dictionary("en").results.visuals;
    expect(creditLine(d, t)).toBe("Original GreenSTEM drawing · not expert-reviewed");
    const outside = { ...d, source: { title: "Diagram X", author: "Institute Y", url: "https://example.org/x", licence: "CC BY 4.0" } };
    expect(creditLine(outside, t)).toBe("Source: Diagram X, Institute Y, https://example.org/x · Licence: CC BY 4.0");
  });
});

describe("visuals and the AI", () => {
  const record = resolveStandard(2, "f2-haba-suhu", "f2-haba-suhu-2")!;

  it("the AI is never asked for a drawing and never sent one", () => {
    for (const schema of [lessonDraftJsonSchema(true), lessonDraftJsonSchema(), sectionJsonSchema("worksheet", true)]) {
      expect(JSON.stringify(schema)).not.toMatch(/"visuals"|"picture"|"space"/);
    }
    const prompts = [buildLessonPrompt({ input, record }), buildRegeneratePrompt({ input, record, sectionId: "worksheet", lesson })];
    for (const p of prompts) expect(p.user).not.toMatch(/"visuals"|"picture"|"space"|heat-scene/);
  });

  it("rewriting the worksheet keeps a drawing or table only under the same heading, and asks the teacher to check", async () => {
    const rewritten = pickSection(lesson, "worksheet");
    rewritten.worksheet!.sections = rewritten.worksheet!.sections.map((s, i) => ({ heading: i === 3 ? "D. Tajuk baharu" : s.heading, prompts: s.prompts, responseLines: s.responseLines }));
    const kinds = (l: Pick<Lesson, "worksheet">) => l.worksheet.sections.map((s) => s.space?.kind ?? s.picture);
    expect(kinds(keepVisuals(lesson, "worksheet", rewritten) as Lesson)).toEqual(kinds(lesson).map((k, i) => (i === 3 ? undefined : k)));

    vi.spyOn(console, "info").mockImplementation(() => {});
    const provider = { ...mockProvider, regenerateSection: async () => ({ ...(await mockProvider.regenerateSection({ input, record, lesson, sectionId: "worksheet", timeoutMs: 1000 } as never)), draft: rewritten }) };
    const res = await handleRegenerate(new Request("http://localhost/api/regenerate", { method: "POST", body: JSON.stringify({ input, sectionId: "worksheet", lesson }) }), provider);
    const body = (await res.json()) as { section: { worksheet: Lesson["worksheet"] }; conflicts: string[] };
    expect(body.section.worksheet.sections[4]!.space).toEqual({ kind: "graph" });
    expect(body.section.worksheet.sections[3]!.space).toBeUndefined();
    expect(body.conflicts).toContain("visuals_check");
    vi.restoreAllMocks();
  });
});

it("F30: the original heat lesson has no drawings and still shows ruled lines", () => {
  expect(heat!.lesson.visuals).toBeUndefined();
  expect(used(renderToStaticMarkup(createElement(DecisionWorksheetTab, { lesson: heat!.lesson, t: dictionary("ms").results, formLabel: "" })))).toEqual([]);
  expect(sheetHtml(heat!.lesson, "ms")).toContain("h-7 border-b");
});
