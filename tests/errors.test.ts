import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ERROR_KINDS,
  REFERENCE_CODE_PATTERN,
  errorResponse,
  logEvent,
  messageFor,
  newReferenceCode,
  statusFor,
  toLogLine,
  type LogEvent,
} from "../lib/errors";

afterEach(() => vi.restoreAllMocks());

describe("reference codes", () => {
  it("are short, readable and unique", () => {
    const codes = new Set(Array.from({ length: 500 }, () => newReferenceCode()));
    expect(codes.size).toBe(500);
    for (const code of codes) expect(code).toMatch(REFERENCE_CODE_PATTERN);
  });
});

describe("messages", () => {
  it("exist in BM and English for every kind, with no technical detail", () => {
    for (const kind of ERROR_KINDS) {
      const { ms, en } = messageFor(kind);
      expect(ms.length).toBeGreaterThan(10);
      expect(en.length).toBeGreaterThan(10);
      for (const text of [ms, en]) {
        expect(text).not.toMatch(/stack|exception|undefined|null|openai|api key|\bat\s+\w+\s*\(/i);
      }
    }
  });

  it("map to the status codes in ARCHITECTURE section 4", () => {
    expect(statusFor("bad_input")).toBe(400);
    expect(statusFor("too_large")).toBe(413);
    expect(statusFor("rate_limited")).toBe(429);
    expect(statusFor("internal")).toBe(500);
    expect(statusFor("provider_failed")).toBe(502);
    expect(statusFor("provider_timeout")).toBe(504);
  });
});

describe("logging", () => {
  const leaky = {
    reference: "GS-ABCDEFGH",
    route: "/api/generate",
    status: 502,
    durationMs: 1234,
    tokens: 900,
    // Fields that must never reach a log, even if a caller passes them by mistake.
    prompt: "SECRET-PROMPT Kenapa Kelas 2 Bestari lebih panas?",
    lesson: { title: "SECRET-LESSON" },
    materials: "SECRET-MATERIALS termometer",
    studentName: "SECRET-NAME Aisyah",
  } as unknown as LogEvent;

  it("keeps only reference, route, status, timing, tokens and kind", () => {
    const parsed = JSON.parse(toLogLine(leaky));
    expect(Object.keys(parsed).sort()).toEqual(
      ["app", "durationMs", "reference", "route", "status", "tokens"].sort(),
    );
  });

  it("keeps provider and cause only as short codes, dropping anything that could be content", () => {
    const ok = JSON.parse(toLogLine({ ...leaky, provider: "gemini:gemini-3.5-flash", cause: "http_429" }));
    expect(ok.provider).toBe("gemini:gemini-3.5-flash");
    expect(ok.cause).toBe("http_429");
    const bad = JSON.parse(
      toLogLine({ ...leaky, provider: "SECRET key AIza123", cause: "Kenapa Kelas 2 Bestari lebih panas? ".repeat(3) }),
    );
    expect(bad.provider).toBeUndefined();
    expect(bad.cause).toBeUndefined();
  });

  it("never writes prompts, lesson content, teacher text or names", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    logEvent(leaky);
    const written = [...error.mock.calls, ...info.mock.calls].flat().join(" ");
    expect(written).toContain("GS-ABCDEFGH");
    expect(written).not.toMatch(/SECRET/);
  });
});

describe("errorResponse", () => {
  it("returns the right status, a bilingual message and a reference code, and nothing technical", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = errorResponse("provider_failed", "/api/generate", Date.now());
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(Object.keys(body.error).sort()).toEqual(["kind", "message", "reference"]);
    expect(body.error.reference).toMatch(REFERENCE_CODE_PATTERN);
    expect(body.error.message.ms).toBeTruthy();
    expect(body.error.message.en).toBeTruthy();
  });

  it("logs the same reference code the teacher sees", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const res = errorResponse("bad_input", "/api/generate", Date.now());
    const { error } = await res.json();
    expect(info.mock.calls.flat().join(" ")).toContain(error.reference);
  });
});
