import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { exemplarLabel } from "../lib/labels";
import { exemplarsFileSchema, lessonInputSchema } from "../lib/schema";
import { STANDALONE_ID, standaloneInput } from "../standalone/lesson";
import StandaloneLesson from "../standalone/StandaloneLesson";

const exemplar = exemplarsFileSchema.parse(exemplarsJson).find((e) => e.id === STANDALONE_ID)!;
const html = renderToStaticMarkup(
  createElement(StandaloneLesson, { lesson: exemplar.lesson, input: standaloneInput(exemplar), label: exemplarLabel(exemplar), version: "test" }),
);
const part = (id: string) => html.split(`data-part="${id}"`)[1]!.split("data-part=")[0]!;

describe("standalone flagship lesson (T14a, F26)", () => {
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

  it("shows both labels and never calls the mock an AI draft", () => {
    expect(html).toContain("Output mock");
    expect(html).toContain("Rekod kurikulum SAMPEL");
    expect(html).toContain("Mock output");
    expect(html).toContain("SAMPLE curriculum record");
    expect(html).not.toMatch(/Draf AI|AI draft/);
  });

  it("is never committed: the built folder is ignored by git", () => {
    expect(readFileSync(".gitignore", "utf8")).toContain("dist-standalone/");
  });
});
