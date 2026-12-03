import { describe, expect, it } from "vitest";
import {
  CONFIG,
  hasCurriculum,
  isProductionDeployment,
  listStandards,
  listTopics,
  resolveStandard,
  visibleRecords,
} from "../lib/curriculum";
import type { AppConfig, CurriculumRecord } from "../lib/data-schema";

const preview = { allowSample: true };
const production = { allowSample: false };

function record(overrides: Partial<CurriculumRecord>): CurriculumRecord {
  return {
    id: "f1-test-1",
    form: 1,
    topicId: "f1-test",
    topicTitle: { ms: "Topik", en: "Topic" },
    contentStandardCode: "1.1",
    contentStandardText: { ms: "Teks", en: "Text" },
    learningStandardCode: "1.1.1",
    learningStandardText: { ms: "Teks", en: "Text" },
    source: "Official document",
    edition: "KSSM",
    page: 10,
    language: "ms",
    translationStatus: "official",
    validationStatus: "validated",
    ...overrides,
  };
}

describe("which deployment is production", () => {
  it("is production only when Vercel says so", () => {
    expect(isProductionDeployment({ VERCEL_ENV: "production" })).toBe(true);
    expect(isProductionDeployment({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isProductionDeployment({})).toBe(false);
  });
});

describe("topics and standards (sample data, preview)", () => {
  it("lists each form's own topics, once each", () => {
    for (const form of [1, 2, 3] as const) {
      const topics = listTopics(form, preview);
      expect(topics.length).toBeGreaterThan(0);
      expect(new Set(topics.map((t) => t.topicId)).size).toBe(topics.length);
      for (const t of topics) expect(t.topicId.startsWith(`f${form}-`)).toBe(true);
    }
  });

  it("lists standards only for the chosen form and topic", () => {
    const topic = listTopics(2, preview)[0]!;
    const standards = listStandards(2, topic.topicId, preview);
    expect(standards.length).toBeGreaterThan(0);
    for (const s of standards) {
      expect(s.form).toBe(2);
      expect(s.topicId).toBe(topic.topicId);
    }
    expect(listStandards(1, topic.topicId, preview)).toEqual([]);
  });

  it("marks sample topics so the form can label them", () => {
    expect(listTopics(1, preview).every((t) => t.isSample)).toBe(true);
  });
});

describe("sample data never reaches production", () => {
  it("shows no sample records on production", () => {
    expect(visibleRecords(production).some((r) => r.validationStatus === "sample")).toBe(false);
  });

  it("reports that official topics are not yet loaded (until task D1)", () => {
    for (const form of [1, 2, 3] as const) expect(hasCurriculum(form, production)).toBe(false);
  });

  it("refuses a sample standard on production even with the right IDs", () => {
    const s = listStandards(2, listTopics(2, preview)[0]!.topicId, preview)[0]!;
    expect(resolveStandard(2, s.topicId, s.id, preview)?.id).toBe(s.id);
    expect(resolveStandard(2, s.topicId, s.id, production)).toBeUndefined();
  });

  it("shows validated records on production", () => {
    const records = [record({}), record({ id: "f1-test-2", validationStatus: "sample" })];
    expect(visibleRecords({ records, allowSample: false }).map((r) => r.id)).toEqual(["f1-test-1"]);
  });
});

describe("resolveStandard refuses mismatched choices", () => {
  it("rejects a standard sent with the wrong form or topic, or an unknown id", () => {
    const topic = listTopics(3, preview)[0]!;
    const s = listStandards(3, topic.topicId, preview)[0]!;
    expect(resolveStandard(2, s.topicId, s.id, preview)).toBeUndefined();
    expect(resolveStandard(3, "f3-other", s.id, preview)).toBeUndefined();
    expect(resolveStandard(3, s.topicId, "not-a-real-id", preview)).toBeUndefined();
  });
});

describe("curriculum editions are a data change, not a code change", () => {
  const kssm = record({ id: "f1-kssm-1", topicId: "f1-kssm" });
  const kp2027 = record({ id: "f1-kp-1", topicId: "f1-kp", edition: "KP2027" });
  const records = [kssm, kp2027];

  it("shows only the active edition for each form", () => {
    expect(listTopics(1, { records, allowSample: false }).map((t) => t.topicId)).toEqual(["f1-kssm"]);
  });

  it("switches to KP2027 when only the config changes", () => {
    const config: AppConfig = { ...CONFIG, activeEdition: { ...CONFIG.activeEdition, "1": "KP2027" } };
    const topics = listTopics(1, { records, config, allowSample: false });
    expect(topics.map((t) => t.topicId)).toEqual(["f1-kp"]);
    expect(topics[0]!.edition).toBe("KP2027");
  });
});
