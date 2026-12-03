import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { lessonInputSchema, lessonSchema, type Lesson, type LessonInput } from "../lib/schema";

const validInput: LessonInput = {
  form: 2,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  durationMinutes: 60,
  theme: "energy",
  proficiency: "mixed",
  materials: { selected: ["thermometer", "stopwatch"], other: "Kipas meja" },
  language: "ms",
};

const mockLesson = (exemplarsJson as unknown as { lesson: Lesson }[])[0]!.lesson;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

describe("teacher input (the eight fields)", () => {
  it("accepts a complete, valid form", () => {
    expect(lessonInputSchema.safeParse(validInput).success).toBe(true);
  });

  it.each([
    ["form 4", { form: 4 }],
    ["duration below the minimum", { durationMinutes: 10 }],
    ["duration above the maximum", { durationMinutes: 500 }],
    ["a fraction of a minute", { durationMinutes: 60.5 }],
    ["an unknown theme", { theme: "plastic" }],
    ["an unknown proficiency", { proficiency: "expert" }],
    ["an unknown language", { language: "fr" }],
    ["an empty topic", { topicId: "" }],
    ["an unknown material", { materials: { selected: ["laser"], other: "" } }],
    ["a duplicated material", { materials: { selected: ["thermometer", "thermometer"], other: "" } }],
    ["materials text over the limit", { materials: { selected: [], other: "x".repeat(201) } }],
    ["an extra field (e.g. a student name)", { studentName: "Aisyah" }],
  ])("rejects %s", (_label, change) => {
    expect(lessonInputSchema.safeParse({ ...validInput, ...change }).success).toBe(false);
  });

  it("rejects a missing field", () => {
    const missing: Partial<LessonInput> = { ...validInput };
    delete missing.theme;
    expect(lessonInputSchema.safeParse(missing).success).toBe(false);
  });
});

describe("a complete lesson", () => {
  it("the mock lesson from the mockup passes", () => {
    const result = lessonSchema.safeParse(mockLesson);
    expect(result.success, JSON.stringify(result.error?.issues.slice(0, 3))).toBe(true);
  });

  it("has all 14 components", () => {
    const required = [
      "curriculum", "objectives", "successCriteria", "esdSdgAlignment", "teachingSequence",
      "materialsPreparation", "decisionMaking", "formativeAssessment", "differentiation",
      "worksheet", "rubric", "teacherAnswers", "estimatedPreparationMinutes",
      "crossCurricularStem", "homeworkExtension",
    ];
    for (const key of required) {
      const broken = clone(mockLesson) as Record<string, unknown>;
      delete broken[key];
      expect(lessonSchema.safeParse(broken).success, `without ${key}`).toBe(false);
    }
  });
});

describe("broken lessons are rejected (failure path)", () => {
  // These tests deliberately corrupt an untyped copy of the lesson, so a loose type is the point here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Loose = Record<string, any>;
  const broken = (mutate: (l: Loose) => void) => {
    const l = clone(mockLesson) as Loose;
    mutate(l);
    return lessonSchema.safeParse(l).success;
  };

  it("four 5E stages instead of five", () => {
    expect(broken((l) => l.teachingSequence.pop())).toBe(false);
  });

  it("5E stages out of order", () => {
    expect(broken((l) => l.teachingSequence.reverse())).toBe(false);
  });

  it("only one ESD competency, or four", () => {
    expect(broken((l) => (l.esdCompetencies = l.esdCompetencies.slice(0, 1)))).toBe(false);
    expect(broken((l) => l.esdCompetencies.push(l.esdCompetencies[0], l.esdCompetencies[0]))).toBe(false);
  });

  it("a competency that is not one of UNESCO's eight", () => {
    expect(broken((l) => (l.esdCompetencies[0].id = "creativity"))).toBe(false);
  });

  it("an answer slipped onto the student worksheet", () => {
    expect(broken((l) => (l.worksheet.answers = ["Lokasi A lebih panas."]))).toBe(false);
    expect(broken((l) => (l.worksheet.sections[0].answer = "Lokasi A lebih panas."))).toBe(false);
  });

  it("a decision task missing a trade-off dimension", () => {
    expect(broken((l) => delete l.decisionMaking.options[0].economic)).toBe(false);
  });

  it("a decision task with only one option to weigh", () => {
    expect(broken((l) => (l.decisionMaking.options = l.decisionMaking.options.slice(0, 1)))).toBe(false);
  });

  it("an empty objective", () => {
    expect(broken((l) => (l.objectives = ["   "]))).toBe(false);
  });
});
