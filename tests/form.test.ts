import { describe, expect, it } from "vitest";
import {
  initialValues,
  toLessonInput,
  validateForm,
  withForm,
  withTopic,
  type FormLimits,
  type FormValues,
} from "../lib/form";
import { lessonInputSchema } from "../lib/schema";

const limits: FormLimits = { min: 30, max: 120, defaultMinutes: 60, materialsMaxChars: 200 };

const complete: FormValues = {
  ...initialValues("ms", limits),
  form: 2,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  theme: "energy",
  materialsSelected: ["thermometer"],
  materialsOther: "Kipas meja",
};

describe("starting values", () => {
  it("start at 60 minutes, mixed ability, and the interface language", () => {
    const v = initialValues("en", limits);
    expect(v.durationMinutes).toBe("60");
    expect(v.proficiency).toBe("mixed");
    expect(v.language).toBe("en");
    expect(v.form).toBeNull();
  });
});

describe("changing form or topic resets what no longer fits (F02)", () => {
  it("a new form clears topic and standard", () => {
    const v = withForm(complete, 3);
    expect(v.form).toBe(3);
    expect(v.topicId).toBe("");
    expect(v.learningStandardId).toBe("");
  });

  it("choosing the same form keeps everything", () => {
    expect(withForm(complete, 2)).toBe(complete);
  });

  it("a new topic clears the standard but keeps the form", () => {
    const v = withTopic(complete, "f2-ekosistem");
    expect(v.form).toBe(2);
    expect(v.learningStandardId).toBe("");
  });
});

describe("checks while filling in the form (F01)", () => {
  it("a complete form has no problems", () => {
    expect(validateForm(complete, limits)).toEqual([]);
  });

  it("an empty form lists every missing field, in page order", () => {
    const empty = { ...initialValues("ms", limits), proficiency: "" as const };
    expect(validateForm(empty, limits)).toEqual(["form", "topic", "standard", "proficiency", "theme"]);
  });

  it.each(["", "abc", "29", "121", "45.5", "-60"])("rejects a duration of %j", (d) => {
    expect(validateForm({ ...complete, durationMinutes: d }, limits)).toEqual(["duration"]);
  });

  it("rejects other-materials text over the limit", () => {
    expect(validateForm({ ...complete, materialsOther: "x".repeat(201) }, limits)).toEqual(["materialsOther"]);
  });
});

describe("a complete form becomes a valid request for the server", () => {
  it("matches the server's input schema", () => {
    expect(lessonInputSchema.safeParse(toLessonInput(complete)).success).toBe(true);
  });

  it("refuses to build a request from an incomplete form", () => {
    expect(() => toLessonInput(initialValues("ms", limits))).toThrow();
  });
});
