import { describe, expect, it } from "vitest";
import { editableFields, setAt, validateSection } from "../lib/edit";
import { dictionary } from "../lib/i18n";
import { EDITABLE_SECTIONS, exemplarsFileSchema, REGENERABLE_SECTIONS, type Lesson } from "../lib/schema";
import { mergeSection, pickSection, SECTION_KEYS, sectionSchema, TAB_SECTIONS } from "../lib/sections";
import exemplarsJson from "../data/exemplars.json";

const lesson = (): Lesson => structuredClone(exemplarsFileSchema.parse(exemplarsJson)[0]!.lesson);
const ms = dictionary("ms").results.edit;
const en = dictionary("en").results.edit;

describe("sections", () => {
  it("every regenerable section has fields, and every section is reachable from a tab", () => {
    for (const id of REGENERABLE_SECTIONS) expect(SECTION_KEYS[id].length).toBeGreaterThan(0);
    const onTabs = new Set(Object.values(TAB_SECTIONS).flat());
    expect([...onTabs].sort()).toEqual([...EDITABLE_SECTIONS].sort());
  });

  it("never includes the server-owned curriculum or sources", () => {
    const keys = Object.values(SECTION_KEYS).flat();
    expect(keys).not.toContain("curriculum");
    expect(keys).not.toContain("sources");
  });

  it("each section of a good lesson passes its own schema", () => {
    const l = lesson();
    for (const id of REGENERABLE_SECTIONS) expect(sectionSchema(id).safeParse(pickSection(l, id)).success).toBe(true);
  });

  it("replacing one section keeps every other section and edit (F07)", () => {
    const l = lesson();
    l.objectives[0] = "Objektif yang disunting oleh guru.";
    l.teachingSequence[1]!.teacherActions[0] = "Tindakan guru yang disunting.";
    const newRubric = pickSection(lesson(), "rubric");
    newRubric.rubric!.criteria[0]!.criterion = "Kriteria baharu";
    const next = mergeSection(l, "rubric", newRubric);
    expect(next.rubric.criteria[0]!.criterion).toBe("Kriteria baharu");
    expect(next.objectives[0]).toBe("Objektif yang disunting oleh guru.");
    expect(next.teachingSequence[1]!.teacherActions[0]).toBe("Tindakan guru yang disunting.");
    expect(next.curriculum).toEqual(l.curriculum);
    // The original is untouched: edits are never lost by accident.
    expect(l.rubric.criteria[0]!.criterion).not.toBe("Kriteria baharu");
  });
});

describe("editing a section (F06)", () => {
  it("lists every text field with a readable label, using stage names", () => {
    const fields = editableFields(pickSection(lesson(), "teachingSequence"), ms, "ms");
    const labels = fields.map((f) => f.label);
    expect(labels).toContain("Libat › Tindakan guru › 1");
    expect(labels).toContain("Teroka › Minit");
    expect(fields.find((f) => f.label === "Teroka › Minit")?.kind).toBe("number");
  });

  it("labels fields in English for an English interface, and names SDGs and competencies", () => {
    const labels = editableFields(pickSection(lesson(), "esdSdgAlignment"), en, "en").map((f) => f.label);
    expect(labels).toContain("ESD and SDG alignment › SDGs › SDG 4.7 › Activity");
    expect(labels.some((l) => l.startsWith("ESD competencies › Systems thinking"))).toBe(true);
  });

  it("does not offer IDs the checks depend on (stage, competency, SDG target, rubric level)", () => {
    const keys = REGENERABLE_SECTIONS.flatMap((id) => editableFields(pickSection(lesson(), id), ms, "ms")).map(
      (f) => f.key.split(".").at(-1),
    );
    for (const locked of ["id", "stageId", "target", "level"]) expect(keys).not.toContain(locked);
  });

  it("changes only the edited field, leaving the original untouched", () => {
    const section = pickSection(lesson(), "objectives");
    const next = setAt(section, ["objectives", 0], "Baharu");
    expect(next.objectives![0]).toBe("Baharu");
    expect(section.objectives![0]).not.toBe("Baharu");
    expect(next.successCriteria).toBe(section.successCriteria);
  });

  it("accepts a valid edit", () => {
    const section = setAt(pickSection(lesson(), "objectives"), ["objectives", 0], "Murid mengukur suhu.");
    expect(validateSection("objectives", section, ms)).toEqual({});
  });

  it("refuses an empty field, an over-long field and impossible minutes, in the teacher's language", () => {
    let section = pickSection(lesson(), "teachingSequence");
    section = setAt(section, ["teachingSequence", 0, "teacherActions", 0], "");
    section = setAt(section, ["teachingSequence", 1, "studentActions", 0], "x".repeat(401));
    section = setAt(section, ["teachingSequence", 2, "minutes"], 0);
    const errors = validateSection("teachingSequence", section, ms);
    expect(errors["teachingSequence.0.teacherActions.0"]).toBe("Medan ini tidak boleh kosong.");
    expect(errors["teachingSequence.1.studentActions.0"]).toBe("Terlalu panjang: maksimum 400 aksara.");
    expect(errors["teachingSequence.2.minutes"]).toBe("Nilai minimum ialah 1.");
  });
});
