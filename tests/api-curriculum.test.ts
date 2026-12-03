import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../app/api/curriculum/route";
import { REFERENCE_CODE_PATTERN } from "../lib/errors";

const call = (query: string) => GET(new Request(`https://example.test/api/curriculum?${query}`));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/curriculum (preview: sample data allowed)", () => {
  // Vercel runs these tests during production builds too, so set the deployment explicitly.
  beforeEach(() => vi.stubEnv("VERCEL_ENV", "preview"));

  it("lists the topics for a form", async () => {
    const res = await call("form=2&lang=ms");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.topics.length).toBeGreaterThan(0);
    for (const t of body.topics) {
      expect(t.topicId.startsWith("f2-")).toBe(true);
      expect(t.title).toMatch(/^\[SAMPEL\]/);
      expect(t.isSample).toBe(true);
    }
  });

  it("lists the standards for a topic, with code, text and edition", async () => {
    const res = await call("form=2&topic=f2-haba-suhu&lang=en");
    expect(res.status).toBe(200);
    const { standards } = await res.json();
    expect(standards.length).toBe(2);
    expect(standards[0]).toMatchObject({ edition: "KSSM", isSample: true, isUnofficialTranslation: true });
    expect(standards[0].learningStandardCode).toMatch(/^\[KOD SAMPEL/);
    expect(typeof standards[0].learningStandardText).toBe("string");
  });

  it("is cached at the edge", async () => {
    const res = await call("form=1");
    expect(res.headers.get("Cache-Control")).toContain("s-maxage");
  });
});

describe("GET /api/curriculum refuses unknown values (failure path)", () => {
  it.each([
    ["no form", "lang=ms"],
    ["form 4", "form=4"],
    ["an unknown language", "form=1&lang=fr"],
    ["a topic from another form", "form=1&topic=f2-haba-suhu"],
    ["an unknown topic", "form=2&topic=nope"],
  ])("returns 400 for %s, with a reference code and no detail", async (_label, query) => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const res = await call(query);
    expect(res.status).toBe(400);
    const { error } = await res.json();
    expect(error.kind).toBe("bad_input");
    expect(error.reference).toMatch(REFERENCE_CODE_PATTERN);
  });
});

describe("GET /api/curriculum on production", () => {
  it("never returns sample data", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const res = await call("form=2&lang=ms");
    expect(res.status).toBe(200);
    expect((await res.json()).topics).toEqual([]);
  });
});
