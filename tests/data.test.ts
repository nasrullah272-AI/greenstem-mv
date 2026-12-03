import { describe, expect, it } from "vitest";
import configJson from "../data/config.json";
import form1 from "../data/dskp-form1.json";
import form2 from "../data/dskp-form2.json";
import form3 from "../data/dskp-form3.json";
import esdJson from "../data/esd-framework.json";
import exemplarsJson from "../data/exemplars.json";
import materialsJson from "../data/materials.json";
import sdgJson from "../data/sdg-mapping.json";
import {
  configSchema,
  curriculumFileSchema,
  curriculumRecordSchema,
  esdFrameworkSchema,
  materialsFileSchema,
  sdgMappingSchema,
} from "../lib/data-schema";
import { exemplarsFileSchema } from "../lib/schema";

// This file is the gate that stops a bad curriculum record reaching a teacher:
// if any data file breaks its rules, the test fails and Vercel refuses to deploy.

const files = { 1: form1, 2: form2, 3: form3 } as const;

describe("every data file follows its rules", () => {
  it.each(Object.entries(files))("dskp-form%s.json", (form, data) => {
    const records = curriculumFileSchema.parse(data);
    for (const r of records) {
      expect(r.form).toBe(Number(form));
      expect(r.id.startsWith(`f${form}-`)).toBe(true);
      expect(r.id.startsWith(`${r.topicId}-`)).toBe(true);
    }
  });

  it("config.json", () => expect(() => configSchema.parse(configJson)).not.toThrow());
  it("materials.json", () => expect(() => materialsFileSchema.parse(materialsJson)).not.toThrow());
  it("esd-framework.json has the eight UNESCO competencies, once each", () => {
    const f = esdFrameworkSchema.parse(esdJson);
    expect(f.competencies).toHaveLength(8);
  });
  it("sdg-mapping.json always includes SDG 4.7", () => expect(() => sdgMappingSchema.parse(sdgJson)).not.toThrow());
  it("exemplars.json holds complete lessons", () => expect(() => exemplarsFileSchema.parse(exemplarsJson)).not.toThrow());
});

describe("no duplicate IDs", () => {
  it("across all three forms", () => {
    const ids = [form1, form2, form3].flatMap((f) => curriculumFileSchema.parse(f)).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("in the materials list", () => {
    const ids = materialsFileSchema.parse(materialsJson).map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("exemplars quote the curriculum exactly", () => {
  it("every exemplar's DSKP codes and text match its record", () => {
    const records = [form1, form2, form3].flatMap((f) => curriculumFileSchema.parse(f));
    for (const ex of exemplarsFileSchema.parse(exemplarsJson)) {
      const c = ex.lesson.curriculum;
      const r = records.find((x) => x.id === c.recordId);
      expect(r, `record ${c.recordId}`).toBeDefined();
      const lang = ex.lesson.language;
      expect(c.learningStandardCode).toBe(r!.learningStandardCode);
      expect(c.learningStandardText).toBe(r!.learningStandardText[lang]);
      expect(c.contentStandardCode).toBe(r!.contentStandardCode);
      expect(c.topicTitle).toBe(r!.topicTitle[lang]);
      expect(c.validationStatus).toBe(r!.validationStatus);
    }
  });
});

describe("the rules catch bad records (failure path)", () => {
  const good = curriculumFileSchema.parse(form2)[0]!;

  it("rejects a record with a missing field", () => {
    const missing: Partial<typeof good> = { ...good };
    delete missing.source;
    expect(curriculumRecordSchema.safeParse(missing).success).toBe(false);
  });

  it("rejects an unknown edition", () => {
    expect(curriculumRecordSchema.safeParse({ ...good, edition: "KBSM" }).success).toBe(false);
  });

  it("rejects sample data that is not visibly marked as sample", () => {
    const unmarked = { ...good, topicTitle: { ms: "Haba dan suhu", en: "Heat and temperature" } };
    expect(curriculumRecordSchema.safeParse(unmarked).success).toBe(false);
  });

  it("rejects a 'validated' record that still carries sample markers or no page", () => {
    expect(curriculumRecordSchema.safeParse({ ...good, validationStatus: "validated", page: 12 }).success).toBe(false);
    const clean = {
      ...good,
      validationStatus: "validated",
      topicTitle: { ms: "Haba", en: "Heat" },
      contentStandardCode: "1.2",
      learningStandardCode: "1.2.1",
      contentStandardText: { ms: "Teks", en: "Text" },
      learningStandardText: { ms: "Teks", en: "Text" },
      source: "DSKP Sains Tingkatan 2",
      page: null,
    };
    expect(curriculumRecordSchema.safeParse(clean).success).toBe(false);
    expect(curriculumRecordSchema.safeParse({ ...clean, page: 12 }).success).toBe(true);
  });

  it("rejects an extra, unexpected field", () => {
    expect(curriculumRecordSchema.safeParse({ ...good, notes: "x" }).success).toBe(false);
  });
});
