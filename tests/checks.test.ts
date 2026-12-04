import { describe, expect, it } from "vitest";
import { checkLesson, lessonText, malayShare, malaySpellingIssues } from "../lib/checks";
import { exemplarsFileSchema, type Lesson, type LessonInput } from "../lib/schema";
import exemplarsJson from "../data/exemplars.json";

const EXEMPLAR = exemplarsFileSchema.parse(exemplarsJson)[0]!;

function lesson(): Lesson {
  return structuredClone(EXEMPLAR.lesson);
}

function inputFor(l: Lesson, overrides: Partial<LessonInput> = {}): LessonInput {
  return {
    form: 2,
    topicId: "f2-haba-suhu",
    learningStandardId: "f2-haba-suhu-2",
    durationMinutes: l.teachingSequence.reduce((sum, s) => sum + s.minutes, 0),
    theme: "energy",
    proficiency: "mixed",
    language: "ms",
    ...overrides,
  };
}

/** Rewrites every AI-written string, to make a lesson in another language. */
function rewriteText(l: Lesson, to: string): Lesson {
  const copy: Lesson = structuredClone(l);
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return to;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const keep = new Set(["id", "stageId", "target"]);
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, keep.has(k) ? x : walk(x)]));
    }
    return v;
  };
  for (const key of Object.keys(copy) as (keyof Lesson)[]) {
    if (key === "curriculum" || key === "sources" || key === "language") continue;
    (copy as Record<string, unknown>)[key] = walk(copy[key]);
  }
  return copy;
}

const codes = (l: Lesson, input: LessonInput, skipLanguage = false) =>
  checkLesson(l, input, { skipLanguage }).map((f) => f.code);

describe("lesson checks: main path", () => {
  it("the reviewed example lesson passes every check", () => {
    const l = lesson();
    expect(checkLesson(l, inputFor(l))).toEqual([]);
  });

  it("does not read the server-owned curriculum and sources", () => {
    const text = lessonText(lesson()).join(" ");
    expect(text).not.toContain(EXEMPLAR.lesson.curriculum.learningStandardText);
  });
});

describe("lesson checks: failures, each with a fix the AI can act on", () => {
  it("minutes that do not add up to the chosen length", () => {
    const l = lesson();
    const failures = checkLesson(l, inputFor(l, { durationMinutes: 75 }));
    expect(failures.map((f) => f.code)).toEqual(["minutes"]);
    expect(failures[0]!.fix).toMatch(/exactly 75/);
  });

  it("the same competency twice", () => {
    const l = lesson();
    l.esdCompetencies[1] = { ...l.esdCompetencies[1]!, id: l.esdCompetencies[0]!.id };
    expect(codes(l, inputFor(l))).toContain("competencies");
  });

  it("SDG 4.7 missing", () => {
    const l = lesson();
    l.esdSdgAlignment.sdgs = l.esdSdgAlignment.sdgs.filter((s) => s.target !== "4.7");
    expect(codes(l, inputFor(l))).toContain("sdg_4_7");
  });

  it("an SDG target that does not belong to the chosen theme", () => {
    const l = lesson();
    l.esdSdgAlignment.sdgs.push({ target: "6.4", activity: "Menjimatkan air di makmal." });
    const failures = checkLesson(l, inputFor(l));
    expect(failures.map((f) => f.code)).toContain("sdg_theme");
    expect(failures.find((f) => f.code === "sdg_theme")!.fix).toMatch(/4\.7, 7\.3, 13\.3/);
  });

  it("a suggested answer copied onto the student worksheet", () => {
    const l = lesson();
    l.worksheet.sections[0]!.prompts.push(l.teacherAnswers[0]!.answer);
    expect(codes(l, inputFor(l))).toContain("worksheet_answers");
  });

  it("a lesson in English when Bahasa Melayu was chosen, and the reverse", () => {
    const english = rewriteText(lesson(), "Students explain how the heat moves and why this is useful for the class.");
    expect(codes(english, inputFor(english, { language: "ms" }))).toContain("language");
    expect(codes(english, inputFor(english, { language: "en" }))).not.toContain("language");
    const malay = lesson();
    expect(codes(malay, inputFor(malay, { language: "en" }))).toContain("language");
  });

  it("skips the language check for the mock, which always writes Bahasa Melayu", () => {
    const malay = lesson();
    expect(codes(malay, inputFor(malay, { language: "en" }), true)).not.toContain("language");
  });
});

describe("Malay spelling (Dewan Bahasa dan Pustaka)", () => {
  it("flags Indonesian forms and common misspellings, with the standard form", () => {
    const issues = malaySpellingIssues([
      "Murid membincangkan kualitas udara dan aktifiti daur ulang di sekolah.",
      "Siswa mengukur energi yang digunakan.",
    ]);
    expect(issues).toEqual(
      expect.arrayContaining([
        "kualitas → kualiti",
        "aktifiti → aktiviti",
        "daur ulang → kitar semula",
        "siswa → murid",
        "energi → tenaga",
      ]),
    );
  });

  it("leaves valid Malay words alone, including look-alikes", () => {
    expect(
      malaySpellingIssues([
        "Bisa ular berbahaya. Suhu dalam lingkungan 30 °C. Murid berfikir secara kritis tentang tenaga, kualiti dan aktiviti kitar semula.",
        "Mahasiswa, pemikiran dan efektif bukan kesilapan.",
      ]),
    ).toEqual([]);
  });

  it("fails a Bahasa Melayu lesson that uses them, and names the fix for the retry", () => {
    const l = lesson();
    l.objectives[0] = "Murid menerangkan kualitas penebat haba dan efek rumah kaca.";
    const failure = checkLesson(l, inputFor(l)).find((f) => f.code === "malay_spelling");
    expect(failure?.fix).toMatch(/kualitas → kualiti/);
    expect(failure?.fix).toMatch(/efek rumah kaca → kesan rumah hijau/);
  });

  it("is not applied to an English lesson", () => {
    const english = rewriteText(lesson(), "Students compare the energy used and the quality of insulation.");
    expect(codes(english, inputFor(english, { language: "en" }))).not.toContain("malay_spelling");
  });
});

describe("language share", () => {
  it("needs enough common words to judge, otherwise says nothing", () => {
    expect(malayShare(["Termometer"])).toBeNull();
    expect(malayShare(["Murid dan guru membincangkan cara untuk menjimatkan tenaga dengan kumpulan."])).toBeNull();
    expect(malayShare(Array(5).fill("Murid dan guru membincangkan cara untuk menjimatkan tenaga dengan kumpulan."))).toBe(1);
  });
});
