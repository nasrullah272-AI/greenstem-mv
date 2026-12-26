import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { exemplarLabel } from "../lib/labels";
import { exemplarsFileSchema, lessonInputSchema } from "../lib/schema";
import { FALLBACK_ID, STANDALONE_ID, standaloneInput } from "../standalone/lesson";
import StandaloneLesson from "../standalone/StandaloneLesson";

describe.each([
  [STANDALONE_ID, "Draf AI terdahulu", "Previously generated AI draft"],
  [FALLBACK_ID, "Output mock", "Mock output"],
])("standalone lesson %s (T14a, F26)", (id, badgeMs, badgeEn) => {
  const exemplar = exemplarsFileSchema.parse(exemplarsJson).find((e) => e.id === id)!;
  const html = renderToStaticMarkup(
    createElement(StandaloneLesson, { lesson: exemplar.lesson, input: standaloneInput(exemplar), label: exemplarLabel(exemplar), version: "test" }),
  );
  const part = (name: string) => html.split(`data-part="${name}"`)[1]!.split("data-part=")[0]!;
  it("uses a valid set of lesson choices", () => {
    expect(lessonInputSchema.safeParse(standaloneInput(exemplar)).success).toBe(true);
  });

  it("asks nothing of the internet: no web address, image, link or remote script", () => {
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<(img|iframe|link|script)\b/);
    const client = readFileSync("standalone/client.js", "utf8");
    expect(client).not.toMatch(/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie|https?:/);
  });

  it("blocks network requests by policy", () => {
    expect(readFileSync("standalone/build.mjs", "utf8")).toContain("default-src 'none'");
  });

  it.each(["ms", "en"])("the printed worksheet holds no answers (%s)", (lang) => {
    const sheet = part(`${lang}-worksheet`);
    for (const a of exemplar.lesson.teacherAnswers) {
      expect(sheet).not.toContain(a.answer);
      expect(sheet).not.toContain(a.reasoning);
    }
    expect(part(`${lang}-answers`)).toContain(exemplar.lesson.teacherAnswers[0]!.answer);
  });

  it("shows what the lesson is and that its curriculum record is a SAMPLE", () => {
    for (const text of [badgeMs, badgeEn, "Rekod kurikulum SAMPEL", "SAMPLE curriculum record"]) expect(html).toContain(text);
    if (id === FALLBACK_ID) expect(html).not.toMatch(/Draf AI|AI draft/);
    else expect(html).not.toMatch(/Output mock|Mock output/);
  });

  it("is never committed: the built folder is ignored by git", () => {
    expect(readFileSync(".gitignore", "utf8")).toContain("dist-standalone/");
  });
});
