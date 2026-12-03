import { describe, expect, it } from "vitest";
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

  it("uses the owner's wording on the Home button and the form", () => {
    const ms = dictionary("ms");
    expect(ms.home.cta).toBe("Cipta Rancangan Pengajaran");
    expect(ms.create.title).toBe("Cipta Rancangan Pengajaran");
    expect(ms.create.submit).toBe("Jana Rancangan Pengajaran");
    expect(ms.home.heading).toBe("Integrasikan kelestarian dalam pengajaran Sains anda.");
  });

  it("does not claim time saving as proven", () => {
    for (const lang of ["ms", "en"] as const) {
      const facts = dictionary(lang).home.facts.join(" ");
      expect(facts).toMatch(/belum dibuktikan|not yet proven/);
    }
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
