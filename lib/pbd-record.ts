/**
 * Digital PBD records (SPEC 18.32). The teacher decides every TP; nothing here suggests, converts or averages one.
 * A record holds names, so it stays on the teacher's device: no request, no cache, no copy for the KPM Workspace.
 */
import { z } from "zod";
import { TPS } from "./pbd";

export type Tp = (typeof TPS)[number];
export const MAX_STUDENTS = 60;
export const NAME_MAX = 80;

const line = (max: number) => z.string().max(max);
export const recordSchema = z.strictObject({
  id: z.string().min(1).max(40),
  /** True for the invented class. It is written on the screen and on the report. */
  example: z.boolean(),
  school: line(120),
  className: line(60),
  subject: line(120),
  topic: line(200),
  date: z.iso.date(),
  remarks: line(600),
  students: z.array(z.strictObject({ name: z.string().min(1).max(NAME_MAX), tp: z.union(TPS.map((n) => z.literal(n)) as [z.ZodLiteral<1>, z.ZodLiteral<2>, ...z.ZodLiteral<Tp>[]]).nullable(), note: line(160) })).min(1).max(MAX_STUDENTS),
});
export type PbdRecord = z.infer<typeof recordSchema>;
export type Student = PbdRecord["students"][number];

/** How many students are at each TP. A count, not a score: there is no mean and no sustainability total. */
export function summarise(students: readonly Student[]) {
  const counts = TPS.map((tp) => ({ tp, n: students.filter((s) => s.tp === tp).length }));
  return { total: students.length, assessed: students.filter((s) => s.tp !== null).length, counts };
}

/** One row of a CSV or a pasted line. Quotes may hold a separator. */
function cells(row: string): string[] {
  const separator = row.includes("\t") ? "\t" : row.includes(";") ? ";" : ",";
  const out = [""];
  let quoted = false;
  for (let i = 0; i < row.length; i++) {
    const c = row[i]!;
    if (c === '"' && quoted && row[i + 1] === '"') { out[out.length - 1] += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (c === separator && !quoted) out.push("");
    else out[out.length - 1] += c;
  }
  return out.map((x) => x.trim());
}
const HEADER = /^(nama( penuh)?( murid)?|name|full name|student( name)?)$/i;
const hasLetters = (x: string) => /\p{L}{2,}/u.test(x);

/**
 * Names only, from pasted text or a CSV file. Every other column, such as an identity card number, is left behind and never kept.
 */
export function readNames(text: string): { names: string[]; cut: number } {
  const rows = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/).map((x) => x.trim()).filter(Boolean);
  const head = rows[0] ? cells(rows[0]).findIndex((x) => HEADER.test(x)) : -1;
  const found = (head >= 0 ? rows.slice(1) : rows).flatMap((row) => {
    // A pasted "3. Aina binti Ahmad" has no columns; its number is dropped.
    const c = cells(row);
    const name = head >= 0 ? c[head] : c.find(hasLetters);
    const clean = (name ?? "").replace(/^\d+\s*[.)]?\s+/, "").replace(/\s+/g, " ").slice(0, NAME_MAX).trim();
    return hasLetters(clean) ? [clean] : [];
  });
  return { names: found.slice(0, MAX_STUDENTS), cut: Math.max(0, found.length - MAX_STUDENTS) };
}

/** A spreadsheet must read a name as text, never as a formula. */
const safe = (x: string) => {
  const y = /^[=+\-@\t\r]/.test(x) ? `'${x}` : x;
  return /[",;\n]/.test(y) ? `"${y.replace(/"/g, '""')}"` : y;
};
export function toCsv(r: PbdRecord, words: { head: [string, string, string, string]; facts: [string, string][] }): string {
  const rows = [...words.facts.map((x) => x.map(safe).join(",")), "", words.head.map(safe).join(","), ...r.students.map((s, i) => [String(i + 1), safe(s.name), s.tp ? `TP${s.tp}` : "", safe(s.note)].join(","))];
  return `\uFEFF${rows.join("\r\n")}\r\n`;
}

/** Thirty invented students. The results are invented too. */
const EXAMPLE: [string, Tp][] = [
  ["Adam Haikal bin Rosli", 4], ["Aina Sofea binti Kamal", 5], ["Aisyah Humaira binti Zaki", 3], ["Amirul Danish bin Halim", 4], ["Arvind a/l Suresh", 4], ["Batrisyia binti Azman", 5],
  ["Chong Wei Jian", 4], ["Daniel Iskandar bin Fuad", 3], ["Darshini a/p Mohan", 5], ["Farah Nadia binti Ismail", 4], ["Gabriel anak Unggat", 3], ["Hafiz Zikri bin Omar", 2],
  ["Irdina Batrisya binti Shah", 4], ["Jessica anak Belayong", 4], ["Kavitha a/p Raju", 6], ["Khairul Anwar bin Musa", 3], ["Lee Xin Yi", 5], ["Lim Jun Hao", 4],
  ["Maisarah binti Yusof", 4], ["Muhammad Faris bin Nordin", 3], ["Nur Alya binti Hassan", 5], ["Nurul Izzah binti Karim", 4], ["Ong Kai Wen", 3], ["Priya a/p Ganesan", 4],
  ["Qistina binti Rahman", 5], ["Raymond Lojuin", 3], ["Siti Hajar binti Latif", 4], ["Tan Mei Ling", 6], ["Thivagar a/l Muthu", 2], ["Zulaikha binti Hamid", 4],
];
export const exampleStudents = (): Student[] => EXAMPLE.map(([name, tp]) => ({ name, tp, note: "" }));

/** Saved records, on this device only. Damaged ones are left out, never shown half-read. */
const KEY = "greenstem.pbd";
export function loadRecords(): PbdRecord[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.flatMap((x) => { const p = recordSchema.safeParse(x); return p.success ? [p.data] : []; }) : [];
  } catch {
    return [];
  }
}
const write = (records: PbdRecord[]) => {
  try {
    if (records.length) localStorage.setItem(KEY, JSON.stringify(records));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false; // storage is full or not allowed: the screen says that nothing was saved
  }
};
export const saveRecord = (r: PbdRecord) => write([recordSchema.parse(r), ...loadRecords().filter((x) => x.id !== r.id)].slice(0, 30));
export const deleteRecord = (id: string) => write(loadRecords().filter((x) => x.id !== id));
