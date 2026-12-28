import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BORROW_TEXT } from "../lib/i18n/borrow";

describe("how to borrow: a proposal, not a booking system (SPEC 18.23)", () => {
  it("says so in both languages, on the page and in the copied text", () => {
    expect(BORROW_TEXT.en.intro).toMatch(/proposal.*No real loan system/);
    expect(BORROW_TEXT.ms.intro).toMatch(/Cadangan.*belum wujud/);
    expect(BORROW_TEXT.en.request.title).toMatch(/example, no loan system exists yet/);
    expect(BORROW_TEXT.ms.request.title).toMatch(/contoh, sistem pinjaman belum wujud/);
    expect(BORROW_TEXT.en.open).toMatch(/Not decided yet.*coordinator.*stock.*notice.*damage/);
    for (const t of Object.values(BORROW_TEXT)) expect(t.steps).toHaveLength(5);
  });
  it("asks for no personal data, and sends and stores nothing", () => {
    for (const t of Object.values(BORROW_TEXT)) expect(JSON.stringify(t.request)).not.toMatch(/nama|name|telefon|phone|e-?mel|email/i);
    expect(readFileSync("components/BorrowGuide.tsx", "utf8")).not.toMatch(/fetch\(|localStorage|sessionStorage|indexedDB|mailto:|lib\/ai/);
  });
});
