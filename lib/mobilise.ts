/**
 * Mobilise and Connect (T17, SPEC 18.14): where each item for the lesson comes from, and which
 * community opportunity fits the class. Fixed rules, no AI, no request, nothing stored.
 *
 * SIMULATION: KitShare, KitDirect, Hab STEM and every partner here are proposals or synthetic
 * records. Nothing in this file reserves, buys, books or contacts anything.
 */
import { z } from "zod";
import partnersJson from "../data/partners.synthetic.json";
import referencesJson from "../data/candidate-references.json";
import { topicRule, type Answers, type Readiness } from "./readiness";
import { INSTRUMENTS, LEVEL, PROFILES, routeFor, type Instrument } from "./specialist";

export type Tier = "essential" | "preparation" | "enhanced" | "advanced";
/** "unresolved": the teacher's choice leaves a gap. "check": not counted by any question. "notChosen": optional and left out. */
export type Source = "assets" | "substitute" | "kitDirect" | "kitShare" | "localConnect" | "unresolved" | "check" | "notChosen";
export type Line = {
  item: "thermometers" | "boxes" | "basics" | "materials" | "models" | "additional" | "buildingSystem" | Instrument;
  tier: Tier;
  have: number | null;
  need: number | null;
  short: number | null;
  source: Source;
  /** Key into the wording file. */
  reason: string;
};

/** One line for each item, with where it should come from and why. Asset First, Purchase Last. */
export function allocate(r: Readiness, a: Answers): Line[] {
  const { source, resources, preparation } = r.recommendations;
  const chosen = source.chosen as "assets" | "substitute" | "kitDirect" | "kitShare";
  const kit = chosen === "kitDirect" || chosen === "kitShare" ? chosen : null;
  const n = r.arrangement;
  const out: Line[] = [];

  if (n) {
    const t = n.thermometers;
    const b = n.boxes;
    if (t.short > 0) out.push({ item: "thermometers", tier: "essential", ...t, source: kit ?? "unresolved", reason: kit ? `basic_${kit}` : "unresolved" });
    else out.push({ item: "thermometers", tier: "essential", ...t, source: "assets", reason: "enough" });
    // The teacher's choice of source answers the first essential gap; boxes are next only if thermometers are enough.
    if (b.short === 0) out.push({ item: "boxes", tier: "essential", ...b, source: "assets", reason: "enough" });
    else if (t.short > 0 || chosen === "substitute") out.push({ item: "boxes", tier: "essential", ...b, source: "substitute", reason: "reuse" });
    else out.push({ item: "boxes", tier: "essential", ...b, source: kit ?? "unresolved", reason: kit ? "byChoice" : "unresolved" });
    out.push({ item: "materials", tier: "essential", have: null, need: null, short: null, ...(a.basics === "enough" ? { source: "assets", reason: "enough" } : { source: "check", reason: "notCounted" }) });
    if (preparation.chosen === "premade") out.push({ item: "models", tier: "preparation", have: null, need: b.need, short: null, source: "kitShare", reason: "models" });
  } else {
    const gap = r.gaps.some((g) => g.item === "basics");
    const from: Source = !gap ? "assets" : chosen === "assets" ? "unresolved" : chosen;
    out.push({ item: "basics", tier: "essential", have: null, need: null, short: null, source: from, reason: !gap ? "enough" : from === "substitute" ? "substituteGeneral" : from === "unresolved" ? "unresolved" : `basic_${from}` });
  }
  // Everything the lesson needs is there, yet the teacher wants more and gave a reason. That is a new
  // request of its own: it never changes where an item the school already has comes from.
  if (r.justification && source.recommended === "assets" && kit) out.push({ item: "additional", tier: "preparation", have: null, need: null, short: null, source: kit, reason: "additional" });

  // Specialist items: first what the school has, and no loan until someone has looked.
  const essentialGap = r.gaps.some((g) => g.tier === "essential");
  const blank = { have: null, need: null, short: null };
  for (const item of INSTRUMENTS) {
    const tier = LEVEL[item];
    const wanted = r.specialist.find((x) => x.item === item);
    if (!wanted) {
      if (n || item === "sensors" || item === "loggers") out.push({ item, tier, ...blank, source: "notChosen", reason: "notChosen" });
    } else if (wanted.owned === "yes") out.push({ item, tier, ...blank, source: "assets", reason: "owned" });
    else if (wanted.owned === "unknown") out.push({ item, tier, ...blank, source: "check", reason: "askFirst" });
    // With no essential gap, the teacher's choice of source is about these items.
    else if (!essentialGap && (chosen === "assets" || chosen === "substitute")) out.push({ item, tier, ...blank, source: "notChosen", reason: "declined" });
    else if (!essentialGap && chosen === "kitDirect") out.push({ item, tier, ...blank, source: "kitDirect", reason: "bought" });
    else out.push({ item, tier, ...blank, source: routeFor(PROFILES[item]), reason: item });
  }
  // Something a school can visit but not borrow.
  if (n && resources.chosen === "advanced") out.push({ item: "buildingSystem", tier: "advanced", ...blank, source: routeFor(PROFILES.buildingSystem), reason: "buildingSystem" });
  return out;
}

/** What the simulated Hab STEM request would hold: only lines that a proposed service would supply. */
export const requested = (lines: Line[]) => lines.filter((l) => l.source === "kitDirect" || l.source === "kitShare");

/** The simulated workflow, in the owner's order. Who does what is the point: teachers appear only where teaching is. */
export const WORKFLOW = [
  { id: "identified", who: "teacher" },
  { id: "matching", who: "app" },
  { id: "request", who: "support" },
  { id: "preparation", who: "support" },
  { id: "delivery", who: "support" },
  { id: "use", who: "teacher" },
  { id: "return", who: "support" },
] as const;
export const SUPPORT = ["coordinator", "operator"] as const;
export type Support = (typeof SUPPORT)[number];

/** Smart Equipment Guide entries. The code is short because it goes into a printed QR address. */
export const GUIDES = [
  { id: "T1", key: "thermometer", visual: "thermometer-position" },
  { id: "M1", key: "model", visual: "fair-test-models" },
  { id: "L1", key: "lamp", visual: null },
  { id: "S1", key: "sensor", visual: null },
  { id: "K1", key: "thermalKit", visual: null },
] as const;
export type GuideKey = (typeof GUIDES)[number]["key"];

// --- LocalConnect ---------------------------------------------------------------------------

export const ARRANGEMENTS = ["schoolToExpert", "expertToSchool", "remote"] as const;
export type ArrangementId = (typeof ARRANGEMENTS)[number];
const both = z.strictObject({ ms: z.string().min(1), en: z.string().min(1) });

/** The proposed partner record (owner's matching criteria). Only synthetic records are allowed in this file. */
export const partnerSchema = z.strictObject({
  id: z.string().regex(/^SYN-\d\d$/),
  name: both,
  theme: z.enum(["energy", "water", "waste", "biodiversity"]),
  topics: z.array(z.string().min(1)).min(1),
  relevance: both,
  expertise: both,
  location: both,
  distanceKm: z.number().int().positive().nullable(),
  arrangement: z.enum(ARRANGEMENTS),
  downloadable: z.boolean(),
  fee: z.strictObject({ type: z.enum(["none", "subsidised", "charged"]), note: both }),
  transport: both,
  forms: z.array(z.number().int().min(1).max(5)).min(1),
  stepFree: z.boolean().nullable(),
  capacity: z.number().int().positive().nullable(),
  /** How this partner would help a class use the specialist kit, if at all. */
  kitLink: both.optional(),
  verification: z.literal("synthetic"),
});
export type Partner = z.infer<typeof partnerSchema>;
export const PARTNERS: Partner[] = z.array(partnerSchema).parse(partnersJson);

/** Real organisations, shown apart from the matches. A source and a date are compulsory; none is a partner. */
export const referenceSchema = z.strictObject({
  name: z.string().min(1),
  role: z.enum(["candidate", "benchmark"]),
  what: both,
  caution: both,
  /** For a benchmark: the idea taken from it. */
  lesson: both.optional(),
  source: z.url({ protocol: /^https$/ }),
  checked: z.iso.date(),
  partner: z.literal(false),
});
export const REFERENCES = z.array(referenceSchema).parse(referencesJson);

export const FAR_KM = 60;
export type Check = { key: "form" | "capacity" | "time" | "distance" | "access" | "connection" | "fee" | "transport"; ok: boolean };
export type Match = { partner: Partner; checks: Check[]; open: number };
export type ClassFacts = { topicId: string; form: number | null; answers: Answers };

/**
 * Opportunities that teach something in this lesson: the topic must match, or it is not shown.
 * The rest are visible checks, not a score. Fewer open questions come first, then the nearest.
 */
export function matchPartners({ topicId, form, answers: a }: ClassFacts, arrangement: ArrangementId | null = null): Match[] {
  return PARTNERS.filter((p) => p.topics.includes(topicId) && (arrangement === null || p.arrangement === arrangement))
    .map((partner) => {
      const p = partner;
      const checks: Check[] = [
        { key: "form", ok: form !== null && p.forms.includes(form) },
        { key: "capacity", ok: p.capacity === null || (a.students !== undefined && a.students <= p.capacity) },
        { key: "fee", ok: p.fee.type === "none" },
      ];
      if (p.arrangement !== "remote") checks.push({ key: "time", ok: a.when === "later" });
      if (p.arrangement === "schoolToExpert") {
        // Always open: even a free, nearby visit needs a bus and approval arranged by people.
        checks.push({ key: "transport", ok: false });
        checks.push({ key: "distance", ok: p.distanceKm !== null && p.distanceKm <= FAR_KM });
        checks.push({ key: "access", ok: a.needs === "no" || p.stepFree === true });
      }
      if (p.arrangement === "remote") checks.push({ key: "connection", ok: a.internet === "good" || p.downloadable });
      return { partner, checks, open: checks.filter((c) => !c.ok).length };
    })
    .sort((x, y) => x.open - y.open || (x.partner.distanceKm ?? 0) - (y.partner.distanceKm ?? 0));
}

/** The linked learning journey exists only for the prepared challenge. */
export const LEARNING = ["before", "observe", "expert", "design", "recommend", "assess"] as const;
export const hasLearningJourney = (topicId: string) => topicRule(topicId) !== null;

/** The one-line story of the demonstration, in the owner's order. */
export const STORY = ["need", "equipment", "expert", "investigate", "design", "assess"] as const;
