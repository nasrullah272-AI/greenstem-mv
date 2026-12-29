import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import opportunitiesJson from "../data/opportunities.json";
import type { Lang } from "../lib/i18n";
import { CONNECT_TEXT } from "../lib/i18n/connect";
import { PARTNERS } from "../lib/mobilise";
import { enquiry, matchOrganisations, needOf, NEEDS, ORGANISATIONS, organisationSchema } from "../lib/opportunities";

const LANGS: Lang[] = ["ms", "en"];
const st = ORGANISATIONS.find((o) => o.id === "st")!;

describe("LocalConnect opportunities (V3.1)", () => {
  it("a real organisation has an official, dated source and is never a partner", () => {
    const real = ORGANISATIONS.filter((o) => o.kind === "real");
    expect(real.length).toBeGreaterThan(0);
    for (const o of real) {
      expect(o.contact!.url).toMatch(/^https:\/\/(www\.st\.gov\.my|sustainable\.utm\.my)\//);
      expect(o.contact!.checked).toBe("2026-12-27");
      expect(o.partnerId).toBeNull();
      expect(o.note).not.toBeNull();
    }
    expect(CONNECT_TEXT.en.real).toMatch(/Not a partner/);
    expect(CONNECT_TEXT.ms.real).toMatch(/Bukan rakan kongsi/);
  });

  it("holds office contacts only, never a person's", () => {
    const emails = JSON.stringify(opportunitiesJson).match(/[\w.]+@[\w.]+/g)!;
    expect([...new Set(emails)].sort()).toEqual(["utmcs@utm.my", "visit@st.gov.my"]);
  });

  it("separates a published programme from our own proposal", () => {
    expect(st.opportunities.filter((p) => p.provenance === "published").map((p) => p.id)).toEqual(["st-visit"]);
    for (const o of ORGANISATIONS) for (const p of o.opportunities) if (p.provenance === "proposed") expect(p.duration.basis).toBe("estimated");
    expect(CONNECT_TEXT.en.provenance.proposed).toMatch(/not a published programme/);
  });

  it("refuses an invented organisation with a contact, and a real one without a source", () => {
    const water = ORGANISATIONS.find((o) => o.id === "water")!;
    expect(organisationSchema.safeParse({ ...water, contact: st.contact }).success).toBe(false);
    expect(organisationSchema.safeParse({ ...st, contact: null }).success).toBe(false);
    expect(organisationSchema.safeParse({ ...water, opportunities: st.opportunities }).success).toBe(false);
  });

  it("every invented organisation is one the synthetic journey already knows", () => {
    for (const o of ORGANISATIONS) if (o.kind === "invented") expect(PARTNERS.some((p) => p.id === o.partnerId)).toBe(true);
  });

  it("shows only what fits the topic, real organisations and published programmes first", () => {
    for (const need of NEEDS) {
      const found = matchOrganisations(need);
      expect(found.length).toBeGreaterThan(0);
      for (const o of found) for (const p of o.opportunities) expect(p.needs).toContain(need);
      const kinds = found.map((o) => o.kind);
      expect(kinds).toEqual([...kinds].sort().reverse());
    }
    expect(matchOrganisations("cooling").map((o) => o.id)).toEqual(["st", "utm", "engineers", "university", "green-centre", "museum"]);
    expect(matchOrganisations("cooling")[0]!.opportunities[0]!.id).toBe("st-visit");
    expect(matchOrganisations("water").map((o) => o.id)).toEqual(["water"]);
    expect([needOf("f2-haba-suhu"), needOf("other"), needOf(undefined)]).toEqual(["cooling", null, null]);
  });

  it("writes an enquiry with no name, school or student, and asks what is not known", () => {
    for (const lang of LANGS)
      for (const need of NEEDS)
        for (const o of matchOrganisations(need))
          for (const p of o.opportunities) {
            const text = enquiry(lang, need, p, { form: 2 });
            expect(text).not.toMatch(/\{|\[|undefined|null/);
            expect(text).toMatch(/kos|cost/);
          }
    expect(enquiry("en", "cooling", st.opportunities[1]!, { form: 2 })).toMatch(/Form 2 Science/);
    expect(enquiry("en", "cooling", st.opportunities[1]!, null)).toMatch(/secondary school Science/);
  });

  it("contacts nobody by itself", () => {
    const code = readFileSync("components/teacher/ConnectPanel.tsx", "utf8") + readFileSync("components/teacher/ConnectWorkspace.tsx", "utf8");
    expect(code).not.toMatch(/fetch\(|mailto:|localStorage|geolocation/);
  });
});
