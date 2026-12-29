import { afterEach, describe, expect, it, vi } from "vitest";
import { ASSESS_TEXT } from "../lib/i18n/assess";
import { deleteRecord, exampleStudents, loadRecords, MAX_STUDENTS, readNames, recordSchema, saveRecord, summarise, toCsv, type PbdRecord } from "../lib/pbd-record";

const record = (x: Partial<PbdRecord> = {}): PbdRecord => ({ id: "a", example: true, school: "SMK Contoh", className: "2 Amanah", subject: "Sains", topic: "Haba", date: "2026-12-29", remarks: "", students: exampleStudents(), ...x });
const storage = (broken = false) => {
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { if (broken) throw new Error("full"); m.set(k, v); }, removeItem: (k: string) => void m.delete(k) });
  return m;
};
afterEach(() => vi.unstubAllGlobals());

describe("digital PBD record (SPEC 18.32)", () => {
  it("the example class has 30 different invented students, all assessed", () => {
    const s = exampleStudents();
    expect(new Set(s.map((x) => x.name)).size).toBe(30);
    expect(summarise(s)).toMatchObject({ total: 30, assessed: 30 });
    expect(summarise(s).counts.reduce((n, c) => n + c.n, 0)).toBe(30);
  });
  it("blank students are counted as not assessed, and the summary holds counts only", () => {
    const s = exampleStudents();
    s[0]!.tp = null;
    expect(summarise(s).assessed).toBe(29);
    expect(Object.keys(summarise(s)).sort()).toEqual(["assessed", "counts", "total"]);
  });
  it("reads pasted names, numbered names, and a CSV; other columns are never kept", () => {
    expect(readNames("1. Aina binti Ali\n2) Tan Wei\n\n  Muthu   a/l Raj ").names).toEqual(["Aina binti Ali", "Tan Wei", "Muthu a/l Raj"]);
    const csv = "\uFEFFBil,No KP,Nama Murid,Jantina\r\n1,080101-14-1234,\"Ali, Abu bin Omar\",L\r\n2,080202-14-5678,Siti binti Mat,P";
    expect(readNames(csv).names).toEqual(["Ali, Abu bin Omar", "Siti binti Mat"]);
    expect(JSON.stringify(readNames(csv))).not.toMatch(/\d{6}/);
    expect(readNames("No;Name\n1;Kumar").names).toEqual(["Kumar"]);
    // No heading: the first cell with letters is the name.
    expect(readNames("080101141234,Aisyah binti Din").names).toEqual(["Aisyah binti Din"]);
  });
  it("empty or useless text gives no names; a long list is cut and says by how many", () => {
    expect(readNames("").names).toEqual([]);
    expect(readNames("123\n456").names).toEqual([]);
    const r = readNames(Array.from({ length: MAX_STUDENTS + 5 }, (_, i) => `Murid Contoh ${String.fromCharCode(65 + (i % 26))}`).join("\n"));
    expect([r.names.length, r.cut]).toEqual([MAX_STUDENTS, 5]);
  });
  it("the exported file keeps names as text, never as a formula, and leaves a blank TP blank", () => {
    const text = toCsv(record({ students: [{ name: "=HYPERLINK(1)", tp: 4, note: 'baik, "teliti"' }, { name: "Siti", tp: null, note: "" }] }), { head: ["Bil.", "Nama", "TP", "Catatan"], facts: [["Kelas", "2 Amanah"]] });
    expect(text.startsWith("\uFEFFKelas,2 Amanah")).toBe(true);
    expect(text).toContain('1,\'=HYPERLINK(1),TP4,"baik, ""teliti"""');
    expect(text).toContain("2,Siti,,");
  });
  it("saves, replaces, reads back and deletes on the device only", () => {
    const m = storage();
    expect(saveRecord(record())).toBe(true);
    expect(saveRecord(record({ remarks: "Baik" }))).toBe(true);
    expect(loadRecords()).toHaveLength(1);
    expect(loadRecords()[0]!.remarks).toBe("Baik");
    deleteRecord("a");
    expect(m.size).toBe(0);
  });
  it("damaged data is left out, and a full device is reported instead of pretended", () => {
    const m = storage();
    m.set("greenstem.pbd", JSON.stringify([record(), { ...record({ id: "b" }), esdScore: 80 }, "x"]));
    expect(loadRecords().map((r) => r.id)).toEqual(["a"]);
    m.set("greenstem.pbd", "{");
    expect(loadRecords()).toEqual([]);
    storage(true);
    expect(saveRecord(record())).toBe(false);
  });
  it("refuses TP7, an extra score and an empty class", () => {
    expect(recordSchema.safeParse(record({ students: [{ name: "A B", tp: 7 as never, note: "" }] })).success).toBe(false);
    expect(recordSchema.safeParse({ ...record(), esdScore: 1 }).success).toBe(false);
    expect(recordSchema.safeParse(record({ students: [] })).success).toBe(false);
  });
  it("both languages say it is not an official format and that a TP is not an ESD score", () => {
    expect(ASSESS_TEXT.ms.foot).toMatch(/Bukan format pelaporan rasmi KPM.*bukan skor ESD/);
    expect(ASSESS_TEXT.en.foot).toMatch(/Not an official KPM.*not an ESD score/);
  });
});
