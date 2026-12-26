import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { PRINT_PARTS, partText } from "../lib/export";
import { dictionary } from "../lib/i18n";
import type { Lesson } from "../lib/schema";

const lesson = (exemplarsJson as unknown as { lesson: Lesson }[])[0]!.lesson;
const t = dictionary("ms").results;
const draft = { origin: "new_ai_draft" } as const;

describe("copy text for each printable part (F09)", () => {
  it("every part produces text", () => {
    for (const p of PRINT_PARTS) expect(partText(lesson, p, t, "ms", draft).length).toBeGreaterThan(50);
  });

  it("the copied worksheet never contains answers, reasoning or rubric descriptors", () => {
    const sheet = partText(lesson, "worksheet", t, "ms", draft);
    for (const a of lesson.teacherAnswers) {
      expect(sheet).not.toContain(a.answer);
      expect(sheet).not.toContain(a.reasoning);
    }
    for (const c of lesson.rubric.criteria) for (const l of c.levels) expect(sheet).not.toContain(l.descriptor);
    for (const s of lesson.worksheet.sections) for (const p of s.prompts) expect(sheet).toContain(p);
  });

  it("the copied worksheet has no AI-draft line meant for teachers", () => {
    expect(partText(lesson, "worksheet", t, "ms", draft)).not.toContain(t.origins.new_ai_draft.short);
  });

  it("teacher parts carry the AI-draft reminder and the official DSKP code", () => {
    const summary = partText(lesson, "summary", t, "ms", draft);
    expect(summary).toContain(t.origins.new_ai_draft.short);
    expect(summary).toContain(lesson.curriculum.learningStandardCode);
  });

  it("the answer guide contains the answers and says it is for teachers only", () => {
    const answers = partText(lesson, "answers", t, "ms", draft);
    expect(answers).toContain(lesson.teacherAnswers[0]!.answer);
    expect(answers).toContain(t.teacherOnly);
  });

  it("copied text reflects the lesson it is given (edits will flow through in T10)", () => {
    const edited: Lesson = structuredClone(lesson);
    edited.title = "Tajuk disunting oleh guru";
    expect(partText(edited, "summary", t, "ms", draft)).toContain("Tajuk disunting oleh guru");
  });
});
