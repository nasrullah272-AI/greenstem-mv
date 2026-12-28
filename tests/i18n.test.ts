import { describe, expect, it } from "vitest";
import { IDENTITY } from "@/lib/identity";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import { SHOWCASE_TEXT } from "@/lib/i18n/showcase";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { dictionary, format, parseLang } from "../lib/i18n";

/** Every key path, with array lengths, so BM and English must match exactly. */
function shape(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [path];
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("interface text", () => {
  it("BM and English have exactly the same keys and list lengths", () => {
    expect(shape(dictionary("en")).sort()).toEqual(shape(dictionary("ms")).sort());
  });

  it("no text is empty", () => {
    for (const lang of ["ms", "en"] as const) {
      for (const s of strings(dictionary(lang))) expect(s.trim().length).toBeGreaterThan(0);
    }
  });

  it("uses the owner's wording on the form and the homepage", () => {
    const ms = dictionary("ms");
    expect(ms.create.title).toBe("Cipta Rancangan Pengajaran");
    expect(ms.create.submit).toBe("Jana Rancangan Pengajaran");
    const en = TEACHER_TEXT.en.actions;
    expect(Object.values(en).map((a) => a.word)).toEqual(["CREATE", "ACCESS", "CONNECT", "MEASURE"]);
    expect(IDENTITY.tagline).toBe("Sustainability-driven. Human-led. AI-enabled. Offline-first.");
  });

  it("claims no time saving, endorsement or proven effect to teachers or an audience", () => {
    for (const lang of ["ms", "en"] as const)
      for (const text of [TEACHER_TEXT[lang], SHOWCASE_TEXT[lang], CONNECT_TEXT[lang]])
        for (const s of strings(text)) expect(s).not.toMatch(/save[sd]? time|jimat masa|menjimatkan masa|endorsed|diiktiraf|proven|terbukti|certified|diperakui/i);
  });
});

describe("language choice", () => {
  it("defaults to BM and accepts only en as the alternative", () => {
    expect(parseLang(undefined)).toBe("ms");
    expect(parseLang("en")).toBe("en");
    expect(parseLang("ms")).toBe("ms");
    expect(parseLang("fr")).toBe("ms");
    expect(parseLang(["en", "ms"])).toBe("en");
  });

  it("fills placeholders", () => {
    expect(format("Antara {min} dan {max} minit.", { min: 30, max: 120 })).toBe("Antara 30 dan 120 minit.");
    expect(format("{missing} stays", {})).toBe("{missing} stays");
  });
});
