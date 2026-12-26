import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { dictionary } from "../lib/i18n";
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
const slides = buildSlides(lesson, input, dictionary("ms"), { origin: "new_ai_draft" });
const everything = JSON.stringify(slides);
const onScreen = JSON.stringify(slides.map((s) => ({ title: s.title, subtitle: s.subtitle, bullets: s.bullets })));

describe("teaching slides (SPEC 5.2)", () => {
  it("cover the lesson in order: title, objectives, success, five 5E stages, decision, weigh, think, worksheet, homework", () => {
    expect(slides.map((s) => s.id)).toEqual([
      "title", "objectives", "success",
      "stage-engage", "stage-explore", "stage-explain", "stage-elaborate", "stage-evaluate",
      "decision", "weigh", "think", "worksheet", "homework",
    ]);
  });

  it("never contain teacher answers or reasoning, even in the notes", () => {
    for (const a of lesson.teacherAnswers) {
      expect(everything).not.toContain(a.answer);
      expect(everything).not.toContain(a.reasoning);
    }
  });

  it("never contain rubric descriptors", () => {
    for (const c of lesson.rubric.criteria) for (const l of c.levels) expect(everything).not.toContain(l.descriptor);
  });

  it("do not hand students the option-by-option analysis", () => {
    for (const o of lesson.decisionMaking.options) {
      for (const text of [o.environmental, o.social, o.economic]) expect(everything).not.toContain(text);
    }
  });

  it("put student actions on the slide and teacher actions in the notes", () => {
    const explore = slides.find((s) => s.id === "stage-explore")!;
    const stage = lesson.teachingSequence[1];
    expect(explore.bullets).toEqual(stage.studentActions);
    expect(explore.notes).toEqual(stage.teacherActions);
    for (const action of stage.teacherActions) expect(onScreen).not.toContain(action);
  });

  it("include every worksheet prompt", () => {
    for (const sec of lesson.worksheet.sections) for (const p of sec.prompts) expect(onScreen).toContain(p);
  });
});
