import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { competencyName } from "../lib/esd";
import { stageName, studentWorksheet, totalMinutes } from "../lib/results";
import type { Lesson } from "../lib/schema";

const lesson = (exemplarsJson as unknown as { lesson: Lesson }[])[0]!.lesson;

describe("the student worksheet never shows answers", () => {
  const sheet = JSON.stringify(studentWorksheet(lesson));

  it("contains no teacher answer or reasoning", () => {
    for (const a of lesson.teacherAnswers) {
      expect(sheet).not.toContain(a.answer);
      expect(sheet).not.toContain(a.reasoning);
    }
  });

  it("contains no rubric descriptors", () => {
    for (const c of lesson.rubric.criteria) for (const l of c.levels) expect(sheet).not.toContain(l.descriptor);
  });

  it("still contains every prompt the student must answer", () => {
    for (const s of lesson.worksheet.sections) for (const p of s.prompts) expect(sheet).toContain(p);
  });

  it("would not show an answer even if one were added to the lesson's teacher answers", () => {
    const tampered: Lesson = structuredClone(lesson);
    tampered.teacherAnswers.push({ prompt: "x", answer: "SECRET-ANSWER", reasoning: "SECRET-REASON" });
    expect(JSON.stringify(studentWorksheet(tampered))).not.toMatch(/SECRET/);
  });
});

describe("summary helpers", () => {
  it("adds up the 5E minutes", () => {
    expect(totalMinutes(lesson)).toBe(60);
  });

  it("names stages and competencies for display", () => {
    expect(stageName(lesson, "explore")).toBe("Teroka");
    expect(competencyName("systems-thinking", "ms")).toBe("Pemikiran sistem");
    expect(competencyName("systems-thinking", "en")).toBe("Systems thinking");
  });
});
