/**
 * One plan, adapted by the teacher's choices (SPEC 18.30). GreenSTEM recommends, the teacher decides, and the plan adapts.
 *
 * The original lesson is never changed. An adapted lesson is worked out from the original plus the accepted choices, every
 * time it is shown. So an activity cannot appear twice, taking a choice away removes only its own activity, and a teacher's
 * edits stay. Fixed templates, no AI, no request: it works offline. No teacher has tried the templates.
 */
import { z } from "zod";
import { ADAPT_TEXT, PROJECT_ADDS, type Adds } from "./i18n/adapt";
import type { Lang } from "./i18n";
import { ARRANGEMENTS, type ArrangementId } from "./mobilise";
import { ORGANISATIONS } from "./opportunities";
import type { WeekId } from "./project";
import type { Competency } from "./pbd";
import type { Enrichment, Lesson } from "./schema";

/** Instruments with a template. An anemometer has one, but it is not recommended for a lesson with no airflow question. */
export const KITS = ["camera", "loggers", "anemometer"] as const;
export type Kit = (typeof KITS)[number];
export const RECOMMENDED: readonly Kit[] = ["camera", "loggers"];

export const HAVING = ["have", "need", "instead", "skip"] as const;
export type Having = (typeof HAVING)[number];

/** What the teacher chose. No name, school or student. */
export const picksSchema = z.strictObject({
  /** KitDirect items that are not simply "have". */
  direct: z.record(z.string().max(12), z.enum(["need", "instead", "skip"])),
  kits: z.partialRecord(z.enum(KITS), z.enum(["borrow", "own"])),
  connect: z.enum(ARRANGEMENTS).nullable(),
  /** A candidate to ask. Never a partner. */
  organisation: z.string().max(40).nullable(),
});
export type Picks = z.infer<typeof picksSchema>;
export const NO_PICKS: Picks = { direct: {}, kits: {}, connect: null, organisation: null };
const order = (p: Picks) => JSON.stringify([Object.entries(p.direct).sort(), KITS.map((k) => p.kits[k] ?? null), p.connect, p.connect && p.organisation]);
export const same = (a: Picks, b: Picks) => order(a) === order(b);
export const isEmpty = (p: Picks) => same(p, NO_PICKS);

/** The basic list for the prepared heat investigation. `line` finds the matching line in the lesson. */
export const DIRECT = [
  { key: "boxes", essential: true, line: /^12 kotak/ },
  { key: "thermometers", essential: true, line: /^12 termometer/ },
  { key: "window", essential: true, line: /^Plastik lut sinar/ },
  { key: "tools", essential: true, line: /^Jam randik/ },
  { key: "card", essential: true, line: /^Kad tebal/ },
  { key: "foil", essential: false, line: /^Kerajang/ },
  { key: "insulation", essential: false, line: /^Surat khabar/ },
] as const satisfies readonly { key: string; essential: boolean; line: RegExp }[];
export type DirectKey = (typeof DIRECT)[number]["key"];

/** Lessons with tested templates. Others get written guidance, and the screen says that the plan itself is unchanged. */
export const SUPPORTED = ["E-04", "E-05"] as const;
export const isSupported = (reference: string) => (SUPPORTED as readonly string[]).includes(reference);

export type DirectItem = { key: string; name: string; instead: string | null; purpose: string | null; activity: string | null; essential: boolean | null };
/** What KitDirect lists: the prepared list with purposes, or the lesson's own materials as they are written. */
export function directItems(lesson: Lesson | null, lang: Lang): DirectItem[] {
  if (!lesson) return DIRECT.map((d) => ({ key: d.key, essential: d.essential, ...ADAPT_TEXT[lang].direct[d.key] }));
  return lesson.materialsPreparation.materials.map((m, i) => {
    const [name, instead] = m.split(/ (?:Alternatif|Alternative): /);
    return { key: `m${i}`, name: name!, instead: instead ?? null, purpose: null, activity: null, essential: null };
  });
}

const candidate = (p: Picks, lang: Lang) => (p.connect && p.organisation ? (ORGANISATIONS.find((o) => o.id === p.organisation && o.kind === "real")?.name[lang] ?? null) : null);
/** The template blocks that a set of picks brings in, in a fixed order. */
export const chosen = (p: Picks): (Kit | ArrangementId)[] => [...KITS.filter((k) => p.kits[k]), ...(p.connect ? [p.connect] : [])];
/** Every added line starts with its service, so that a reader sees on screen and on paper where it came from. */
export const ADDED = /^(KitDirect|KitShare|LocalConnect|Program sekolah|School programme): /;

/** Puts new lines after the last line that matches, or at the end when a teacher has rewritten it. */
function after(list: string[], at: RegExp, added: string[]): string[] {
  let i = list.findLastIndex((x) => at.test(x) && !ADDED.test(x));
  // Lines another choice has just added stay first, so that the order never depends on the order of pressing.
  while (i >= 0 && i + 1 < list.length && ADDED.test(list[i + 1]!)) i++;
  return i < 0 ? [...list, ...added] : [...list.slice(0, i + 1), ...added, ...list.slice(i + 1)];
}

/** The KitDirect answers, written into the materials and the preparation. */
function withDirect(lesson: Lesson, p: Picks, supported: boolean): Lesson["materialsPreparation"] {
  const t = ADAPT_TEXT[lesson.language];
  const m = lesson.materialsPreparation;
  const answers = new Map<number, { how: Exclude<Having, "have">; key: string; instead: string | null }>();
  for (const [key, how] of Object.entries(p.direct)) {
    const known = DIRECT.find((d) => d.key === key);
    const i = known && supported ? m.materials.findIndex((x) => known.line.test(x)) : /^m\d+$/.test(key) ? Number(key.slice(1)) : -1;
    if (i >= 0 && i < m.materials.length) answers.set(i, { how, key, instead: known ? t.direct[known.key].instead : (m.materials[i]!.split(/ (?:Alternatif|Alternative): /)[1] ?? null) });
  }
  const materials = m.materials.flatMap((x, i) => {
    const a = answers.get(i);
    if (!a) return [x];
    if (a.how === "skip") return [];
    return [a.how === "need" ? `KitDirect: ${x} ${t.toGet}` : `KitDirect: ${a.instead ?? x}`];
  });
  const notes = [...answers.values()].flatMap((a) => (supported ? (t.directNotes[a.key as DirectKey]?.[a.how] ?? []) : []));
  return { ...m, materials, preparation: [...m.preparation, ...notes.map((n) => `KitDirect: ${n}`)] };
}

/** The adapted lesson. With nothing accepted it is the original, unchanged. */
export function adaptLesson(lesson: Lesson, reference: string, p: Picks | null): Lesson {
  if (!p || isEmpty(p)) return lesson;
  const supported = isSupported(reference) && lesson.challenge !== undefined;
  const lang = lesson.language;
  const t = ADAPT_TEXT[lang];
  const base = { ...lesson, materialsPreparation: withDirect(lesson, p, supported), adapted: changesOf(p, lang, "lesson", supported).map((c) => c.text) };
  const guidance = manualGuide(p, lang);
  if (!supported) return { ...base, ...(guidance.length ? { manual: guidance } : {}) };
  const blocks = chosen(p).map((id) => ({ id, service: (KITS as readonly string[]).includes(id) ? "KitShare" : "LocalConnect", a: t.lesson[id] }));
  const mark = (service: string, xs: string[] = []) => xs.map((x) => `${service}: ${x}`);
  let sequence = lesson.teachingSequence;
  for (const { service, a } of blocks)
    for (const s of a.stages ?? [])
      sequence = sequence.map((x) => (x.id !== s.id ? x : {
        ...x,
        teacherActions: after(x.teacherActions, s.afterTeacher ?? /$^/, mark(service, s.teacher)),
        studentActions: after(x.studentActions, s.afterStudent ?? /$^/, mark(service, s.students)),
      })) as Lesson["teachingSequence"];
  const all = (pick: (a: Adds) => string[] | undefined) => blocks.flatMap(({ service, a }) => mark(service, pick(a)));
  const c = lesson.challenge!;
  const who = candidate(p, lang);
  // An instrument the school already owns is not a loan.
  const kitLine = (id: string, x: string) => (p.kits[id as Kit] === "own" ? `${x} ${t.owned}` : x);
  const visit = p.connect === "schoolToExpert" ? t.visit : null;
  return {
    ...base,
    materialsPreparation: {
      ...base.materialsPreparation,
      materials: [...base.materialsPreparation.materials, ...blocks.flatMap(({ id, service, a }) => mark(service, a.materials?.map((x) => kitLine(id, x))))],
      preparation: [...base.materialsPreparation.preparation, ...all((a) => a.preparation), ...(who ? [`LocalConnect: ${t.candidate} ${who}. ${t.notAsked}`] : [])],
      safety: [...lesson.materialsPreparation.safety, ...all((a) => a.safety)],
    },
    teachingSequence: sequence,
    challenge: { ...c, testSteps: [...c.testSteps, ...all((a) => a.testSteps)], limits: [...c.limits, ...all((a) => a.limits)] },
    worksheet: { ...lesson.worksheet, sections: [...lesson.worksheet.sections, ...blocks.flatMap(({ service, a }) => (a.worksheet ?? []).map((w) => ({ ...w, heading: `${service}: ${w.heading}` })))] },
    formativeAssessment: [...lesson.formativeAssessment, ...blocks.flatMap(({ service, a }) => (a.assess ? [{ ...a.assess, method: `${service}: ${a.assess.method}` }] : []))],
    homeworkExtension: { ...lesson.homeworkExtension, extension: [...lesson.homeworkExtension.extension, ...all((a) => a.extension)] },
    ...(visit ? { enrichment: { ...visit, after: lesson.programme ? [...visit.after, `${t.toProgramme} ${lesson.programme.name}.`] : visit.after } satisfies Enrichment } : {}),
  };
}

export type Change = { id: string; text: string };
/** What will change, in one line each. */
export function changesOf(p: Picks, lang: Lang, plan: "lesson" | "project", supported = true): Change[] {
  const t = ADAPT_TEXT[lang];
  const n = Object.keys(p.direct).length;
  const direct = n ? [{ id: "direct", text: t.changeDirect.replace("{n}", String(n)) }] : [];
  if (!supported) return direct;
  return [...direct, ...chosen(p).map((id) => ({ id, text: t.changes[plan][id] })), ...(chosen(p).length ? [{ id: "evidence", text: t.changeEvidence }] : [])];
}
/** For a lesson without templates: where a teacher could put each choice. */
export const manualGuide = (p: Picks, lang: Lang) => chosen(p).map((id) => ADAPT_TEXT[lang].manual[id]);
/** Learning evidence that the added activities can give, inside ordinary PBD. The PDFs do not change. */
export const evidenceOf = (p: Picks | null, lang: Lang): { id: string; name: string; look: string; competency: Competency }[] => (p ? chosen(p).map((id) => ({ id, ...ADAPT_TEXT[lang].evidence[id] })) : []);

export type WeekAdds = { teacher: string[]; students: string[]; equipment: string[]; connect: string[]; evidence: string[] };
const NOTHING: WeekAdds = { teacher: [], students: [], equipment: [], connect: [], evidence: [] };
/** What the accepted choices add to one week of the project. No week is added. */
export function weekAdds(p: Picks | null, week: WeekId, lang: Lang): WeekAdds {
  if (!p) return NOTHING;
  const out: WeekAdds = { teacher: [], students: [], equipment: [], connect: [], evidence: [] };
  for (const id of chosen(p)) {
    const service = (KITS as readonly string[]).includes(id) ? "KitShare" : "LocalConnect";
    const w = PROJECT_ADDS[lang][id][week];
    if (w) for (const k of Object.keys(out) as (keyof WeekAdds)[]) out[k].push(...(w[k] ?? []).map((x) => `${service}: ${x}${k === "equipment" && p.kits[id as Kit] === "own" ? ` ${ADAPT_TEXT[lang].owned}` : ""}`));
  }
  if (week === "investigate") for (const [key, how] of Object.entries(p.direct)) {
    const d = ADAPT_TEXT[lang].direct[key as DirectKey];
    if (d) out.equipment.push(`KitDirect: ${how === "instead" ? (d.instead ?? d.name) : how === "need" ? `${d.name} ${ADAPT_TEXT[lang].toGet}` : `${d.name} ${ADAPT_TEXT[lang].notUsed}`}`);
  }
  const who = candidate(p, lang);
  if (week === "discover" && who) out.connect.push(`LocalConnect: ${ADAPT_TEXT[lang].candidate} ${who}. ${ADAPT_TEXT[lang].notAsked}`);
  return out;
}
/**
 * What the school's own programme gives each stage (SPEC 18.32). Worked out, like the choices, so the original never changes.
 * The lines come from lib/bridge.ts and are marked with the programme's name in front.
 */
export function withProgramme(lesson: Lesson, lines: Partial<Record<string, string[]>>): Lesson {
  if (!Object.values(lines).some((x) => x?.length)) return lesson;
  const teachingSequence = lesson.teachingSequence.map((s) => (lines[s.id]?.length ? { ...s, studentActions: [...s.studentActions, ...lines[s.id]!] } : s)) as Lesson["teachingSequence"];
  return { ...lesson, teachingSequence };
}

/** The project's Week 2 lesson uses the project's equipment. The expert or the visit belongs to Week 3. */
export const lessonPartOf = (p: Picks | null): Picks | null => (p ? { ...p, connect: null, organisation: null } : null);

/** Who could help, from what the class is working on. A kind of expertise, never a named or available person. */
export const expertiseFor = (theme: string, topicId: string): keyof (typeof ADAPT_TEXT)["ms"]["expertise"] =>
  topicId === "f2-haba-suhu" ? "building" : theme === "energy" ? "energy" : theme === "water" ? "water" : theme === "biodiversity" ? "ecology" : theme === "waste" ? "waste" : "general";
