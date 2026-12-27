import PptxGenJS from "pptxgenjs";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { dictionary } from "../lib/i18n";
import { fillDeck, pptxFileName } from "../lib/pptx";
import type { Lesson, LessonInput } from "../lib/schema";
import { buildSlides } from "../lib/slides";

const lesson = (exemplarsJson as unknown as { lesson: Lesson }[])[0]!.lesson;
const input: LessonInput = {
  form: 2,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  durationMinutes: 60,
  theme: "energy",
  proficiency: "mixed",
  language: "ms",
};

describe("PowerPoint download (T06b)", () => {
  it("names the file after the lesson, with safe characters only", () => {
    expect(pptxFileName("Kenapa Kelas 2 Bestari lebih panas?")).toBe("GreenSTEM - Kenapa Kelas 2 Bestari lebih panas.pptx");
    expect(pptxFileName("Air & sisa: <test>/\\")).toBe("GreenSTEM - Air sisa test.pptx");
    expect(pptxFileName("???")).toBe("GreenSTEM - Rancangan Pengajaran.pptx");
  });

  it("produces a real .pptx file (a zip) with every slide", async () => {
    const slides = buildSlides(lesson, input, dictionary("ms"), { origin: "mock" });
    const deck = fillDeck(new PptxGenJS(), slides, dictionary("ms").results.visuals);
    const data = (await deck.write({ outputType: "nodebuffer" })) as Buffer;
    expect(data.subarray(0, 2).toString("latin1")).toBe("PK");
    const text = data.toString("latin1");
    expect(text).toContain(`ppt/slides/slide${slides.length}.xml`);
    expect(text).not.toContain(`ppt/slides/slide${slides.length + 1}.xml`);
  });
});
