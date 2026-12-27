/**
 * Classroom Readiness (T15b, SPEC 18.13): what a teacher wants to teach, set against what the
 * class really has. Fixed rules, no AI, no request, nothing stored: the same answers always
 * give the same recommendations, online or offline.
 *
 * Every recommendation carries a reason and can be overridden. An override feeds the rules
 * that come after it. There is no score, no "ready" result, and nothing here says that a
 * lesson is safe or meets the curriculum. A choice that does not fit the class is allowed but
 * carries a warning; a loan or purchase beyond the asset-first advice also needs a reason.
 * Thresholds live in data/readiness-rules.json.
 */
import rules from "../data/readiness-rules.json";
import type { FormValues } from "./form";
import { INSTRUMENTS, LEVEL, type Instrument } from "./specialist";

export const RULES = rules;

export const QUESTIONS = {
  pathway: ["recommend", "explore", "engineer", "transform"],
  basics: ["none", "some", "enough"],
  sensors: ["no", "yes"],
  preparation: ["under30", "30to60", "over60"],
  when: ["thisWeek", "later"],
  internet: ["none", "weak", "good"],
  experience: ["new", "some", "confident"],
  helper: ["no", "yes"],
  needs: ["no", "yes"],
} as const;
export type QuestionId = keyof typeof QUESTIONS;
type Choice<K extends QuestionId> = (typeof QUESTIONS)[K][number];

export type Answers = { [K in QuestionId]?: Choice<K> } & {
  students?: number;
  /** Working thermometers and matching boxes in the school. Asked only for a topic with a prepared challenge. */
  thermometers?: number;
  boxes?: number;
  /** Optional extra questions, each needing one instrument. Asked only for the prepared challenge. */
  investigations?: Instrument[];
  /** Does the school have a working one? Not answered means not checked, never "no". (sensors has its own question.) */
  instruments?: Partial<Record<Exclude<Instrument, "sensors">, "yes" | "no">>;
};
export type Owned = "yes" | "no" | "unknown";
export const ownedOf = (a: Answers, i: Instrument): Owned => (i === "sensors" ? a.sensors : a.instruments?.[i]) ?? "unknown";

export const OPTIONS = {
  pathway: ["explore", "engineerShort", "engineerFull", "transform"],
  grouping: ["own", "shared", "larger", "classTest"],
  resources: ["essential", "enhanced", "advanced"],
  source: ["assets", "substitute", "kitDirect", "kitShare"],
  preparation: ["self", "helper", "premade"],
  support: ["independent", "colleague", "technical"],
  learning: ["core", "support", "extension"],
  delivery: ["offline", "online"],
} as const;
export type RecommendationId = keyof typeof OPTIONS;
export const RECOMMENDATION_IDS = Object.keys(OPTIONS) as RecommendationId[];
type Option<K extends RecommendationId> = (typeof OPTIONS)[K][number];
export type Overrides = { [K in RecommendationId]?: Option<K> };

/** Why a teacher may go beyond the asset-first advice. A fixed list: no free text, so no personal data. */
export const JUSTIFICATIONS = ["unreliable", "frequent", "access", "science"] as const;
export type Justification = (typeof JUSTIFICATIONS)[number];

type Note = { key: string; values?: Record<string, string | number> };
export type Recommendation = {
  id: RecommendationId;
  recommended: string;
  /** What carries forward: the teacher's choice if there is one. */
  chosen: string;
  overridden: boolean;
  /** The choices that make sense for this class. */
  options: string[];
  /** Keys into the wording file, with the numbers they mention. */
  reasons: Note[];
  /** What the chosen option cannot do in this class. Shown, never blocking: the teacher decides. */
  warnings: Note[];
  /** An option the teacher wants that takes effect only once a reason is given. */
  pending?: string;
};
/** One missing item. Essential gaps stop the lesson; optional ones do not. */
export type ItemGap = { item: "thermometers" | "boxes" | "basics" | Instrument; tier: "essential" | "optional"; short: number | null };
export type Gap = { have: number; need: number; short: number };
export type Arrangement = { groups: number; size: number; controls: number; thermometers: Gap; boxes: Gap; /** Thermometers needed if every group had its own control. */ ideal: number };
export type Readiness = {
  recommendations: Record<RecommendationId, Recommendation>;
  /** Counts exist only for a topic with a prepared challenge; null for every other topic. */
  arrangement: Arrangement | null;
  gaps: ItemGap[];
  /** Instruments wanted at the chosen level, and whether the school already has each one. */
  specialist: { item: Instrument; owned: Owned }[];
  /** The reason for going beyond the asset-first advice, if one was needed and given. */
  justification: Justification | null;
};

export const topicRule = (topicId: string) =>
  Object.prototype.hasOwnProperty.call(rules.topics, topicId) ? rules.topics[topicId as keyof typeof rules.topics] : null;

export type Missing = "class" | "students" | "thermometers" | "boxes" | QuestionId;
const whole = (n: number | undefined, min: number, max: number) => n !== undefined && Number.isInteger(n) && n >= min && n <= max;

/** What still has to be answered, in page order. Nothing is assumed on the teacher's behalf. */
export function missingAnswers(info: FormValues | null, a: Answers): Missing[] {
  const minutes = Number(info?.durationMinutes);
  const counted = topicRule(info?.topicId ?? "") !== null;
  const out: Missing[] = [];
  if (!info?.form || !info.topicId || !info.learningStandardId || !info.proficiency || !whole(minutes, 30, 120)) out.push("class");
  if (!whole(a.students, 1, 60)) out.push("students");
  if (!a.pathway) out.push("pathway");
  if (counted) {
    if (!whole(a.thermometers, 0, 200)) out.push("thermometers");
    if (!whole(a.boxes, 0, 200)) out.push("boxes");
  } else if (!a.basics) out.push("basics");
  for (const id of ["sensors", "preparation", "when", "internet", "experience", "helper", "needs"] as const) if (!a[id]) out.push(id);
  return out;
}

const gap = (have: number, need: number): Gap => ({ have, need, short: Math.max(0, need - have) });

/**
 * How groups can run a fair comparison with the thermometers there are. Every box holds one
 * thermometer. Groups may share a control model if all boxes are tested side by side, so
 * each group keeps its own design.
 */
function arrange(students: number, thermometers: number, explore: boolean, soon: boolean) {
  const ideal = Math.max(1, Math.ceil(students / rules.groupSize));
  const smallest = Math.max(1, Math.ceil(students / rules.largestGroup));
  const share = rules.groupsPerSharedControl;
  const shared = (g: number) => g + Math.ceil(g / share);
  if (2 * ideal <= thermometers) return { option: "own" as const, groups: ideal, reason: "own" };
  if (!explore && ideal > 1 && shared(ideal) <= thermometers) return { option: "shared" as const, groups: ideal, reason: "shared" };
  for (let g = ideal - 1; g >= smallest; g--) {
    if ((explore ? 2 * g : shared(g)) <= thermometers) return { option: "larger" as const, groups: g, reason: "larger" };
  }
  if (soon && thermometers >= 2) return { option: "classTest" as const, groups: ideal, reason: "classTest" };
  return { option: !explore && ideal > 1 ? ("shared" as const) : ("own" as const), groups: ideal, reason: thermometers >= 2 ? "arrange" : "cannotMeasure" };
}

/** The numbers for an arrangement, whether recommended or chosen by the teacher. */
function count(option: Option<"grouping">, students: number, thermometers: number, boxes: number, explore: boolean, larger: number): Arrangement {
  const ideal = Math.max(1, Math.ceil(students / rules.groupSize));
  const groups = option === "larger" ? larger : ideal;
  const share = rules.groupsPerSharedControl;
  const controls = option === "classTest" ? 1 : option === "own" || explore ? groups : Math.ceil(groups / share);
  const need = option === "classTest" ? 2 : groups + controls;
  return { groups, size: Math.ceil(students / groups), controls, thermometers: gap(thermometers, need), boxes: gap(boxes, need), ideal: 2 * ideal };
}

/** All recommendations, or null while an answer is missing. */
export function assess(info: FormValues | null, a: Answers, overrides: Overrides = {}, justification: Justification | null = null): Readiness | null {
  if (!info || missingAnswers(info, a).length > 0) return null;
  const out = {} as Record<RecommendationId, Recommendation>;
  /** An override that no longer fits (the class changed since) is ignored, never forced through. */
  const unavailable = new Set<string>();
  const decide = <K extends RecommendationId>(id: K, recommended: Option<K>, ...reasons: Note[]): Option<K> => {
    const options = OPTIONS[id].filter((o) => o === recommended || !unavailable.has(o));
    const wanted = overrides[id] as string | undefined;
    const chosen = (wanted && (options as string[]).includes(wanted) ? wanted : recommended) as Option<K>;
    out[id] = { id, recommended, chosen, overridden: chosen !== recommended, options: [...options], reasons, warnings: [] };
    return chosen;
  };

  // 1. Pathway: a full design, test and improve cycle needs time. Transform only if the teacher asks for it.
  const minutes = Number(info.durationMinutes);
  const byTime = minutes < rules.engineerMinutes ? "explore" : minutes < rules.engineerFullMinutes ? "engineerShort" : "engineerFull";
  const enough = byTime !== "explore";
  const wants = a.pathway!;
  const pathway =
    wants === "explore"
      ? decide("pathway", "explore", { key: "asked" })
      : wants === "transform" && enough
        ? decide("pathway", "transform", { key: "transform" })
        : decide("pathway", byTime, { key: byTime, values: { minutes } }, ...(!enough && wants !== "recommend" ? [{ key: "notEnoughTime", values: { needed: rules.engineerMinutes } }] : []));
  const explore = pathway === "explore";
  const warn = (id: RecommendationId, key: string, values?: Note["values"]) => out[id].warnings.push({ key, values });
  if (pathway === "engineerFull" && minutes < rules.engineerFullMinutes) warn("pathway", "tooShort", { minutes, needed: rules.engineerFullMinutes });
  if ((pathway === "engineerShort" || pathway === "transform") && minutes < rules.engineerMinutes) warn("pathway", "tooShort", { minutes, needed: rules.engineerMinutes });

  // 2. Groups, from the equipment that works.
  const students = a.students!;
  const topic = topicRule(info.topicId);
  let arrangement: Arrangement | null = null;
  const idealGroups = Math.max(1, Math.ceil(students / rules.groupSize));
  const smallest = Math.max(1, Math.ceil(students / rules.largestGroup));
  if (explore || !topic || idealGroups === 1) unavailable.add("shared"); // a shared control belongs to the design test
  if (smallest === idealGroups) unavailable.add("larger");
  if (topic) {
    const [t, b] = [a.thermometers!, a.boxes!];
    const best = arrange(students, t, explore, a.when === "thisWeek");
    // Used if the teacher prefers larger groups: the fewest groups within the size limit.
    const larger = best.option === "larger" ? best.groups : smallest;
    const n = count(best.option, students, t, b, explore, larger);
    const grouping = decide("grouping", best.option, {
      key: best.reason,
      values: { groups: n.groups, size: n.size, need: n.thermometers.need, have: t, ideal: n.ideal, share: rules.groupsPerSharedControl, short: n.thermometers.short },
    });
    arrangement = count(grouping, students, t, b, explore, larger);
    if (out.grouping.overridden && arrangement.thermometers.short > 0) warn("grouping", "createsShort", { short: arrangement.thermometers.short });
  } else {
    decide("grouping", a.basics === "enough" ? "own" : a.basics === "some" ? "larger" : "classTest", { key: `basics_${a.basics}` });
  }

  // 3. Resource level: sensors help, but the core learning does not need them.
  const asked = topic ? INSTRUMENTS.filter((i) => a.investigations?.includes(i)) : [];
  const resources = asked.length
    ? decide("resources", asked.some((i) => LEVEL[i] === "advanced") ? "advanced" : "enhanced", { key: "investigations" }, { key: "extraTime" })
    : decide(
        "resources",
        a.sensors === "yes" && a.experience !== "new" ? "enhanced" : "essential",
        { key: a.sensors === "no" ? "noSensors" : a.experience === "new" ? "sensorsNew" : "sensorsWork" },
      );
  const usual: Instrument[] = resources === "advanced" ? ["loggers", "sensors"] : ["sensors"];
  const specialist = (resources === "essential" ? [] : asked.length ? asked.filter((i) => resources === "advanced" || LEVEL[i] === "enhanced") : usual).map((item) => ({ item, owned: ownedOf(a, item) }));

  // 4. Where missing items come from. Essential gaps first; a missing instrument is a separate, optional gap.
  // Nothing is borrowed on a guess: an instrument nobody has looked for is not a gap yet.
  const missing = specialist.filter((s) => s.owned === "no");
  const specialistGap = missing.length > 0;
  if (specialist.some((s) => s.owned === "unknown")) warn("resources", "checkFirst");
  const thermometersShort = arrangement ? arrangement.thermometers.short : a.basics === "none" ? 1 : 0;
  const boxesShort = arrangement ? arrangement.boxes.short : a.basics === "some" ? 1 : 0;
  const gaps: ItemGap[] = [];
  if (arrangement) {
    if (thermometersShort > 0) gaps.push({ item: "thermometers", tier: "essential", short: thermometersShort });
    if (boxesShort > 0) gaps.push({ item: "boxes", tier: "essential", short: boxesShort });
  } else if (a.basics !== "enough") gaps.push({ item: "basics", tier: "essential", short: null });
  for (const s of missing) gaps.push({ item: s.item, tier: "optional", short: null });
  if (specialistGap && gaps.some((g) => g.tier === "essential")) warn("resources", "optionalGap");

  const alsoSensors: Note[] = specialistGap ? [{ key: "sensorsLater" }] : [];
  const late: Note[] = a.when === "thisWeek" ? [{ key: "tooLate" }] : [];
  // A loan or purchase when assets or a substitute would do waits for the teacher's reason.
  // So does buying a specialist item that could be shared: purchase comes last.
  const beyond = (recommended: Option<"source">) => {
    const wanted = overrides.source;
    return (wanted === "kitDirect" || wanted === "kitShare") && (recommended === "assets" || recommended === "substitute" || (recommended === "kitShare" && wanted === "kitDirect"));
  };
  const source = (recommended: Option<"source">, ...reasons: Note[]) => {
    const wanted = overrides.source;
    if (beyond(recommended) && !justification) {
      unavailable.add(wanted!);
      decide("source", recommended, ...reasons);
      out.source.options = [...OPTIONS.source];
      out.source.pending = wanted;
    } else decide("source", recommended, ...reasons);
    const chosen = out.source.chosen;
    const essentialShort = thermometersShort + boxesShort > 0;
    if (chosen === "assets" && essentialShort) warn("source", "stillShort");
    if (chosen === "substitute" && arrangement && thermometersShort > 0) warn("source", "noSubstitute");
    if (beyond(recommended) && justification) warn("source", recommended === "kitShare" ? "specialistPurchase" : essentialShort ? "substituteFirst" : "assetsEnough");
  };
  if (thermometersShort > 0) source("kitDirect", { key: arrangement ? "basicShort" : "basicNone", values: { short: thermometersShort } }, ...late, ...alsoSensors);
  else if (boxesShort > 0) source("substitute", { key: arrangement ? "boxesShort" : "someShort", values: { short: boxesShort } }, ...alsoSensors);
  else if (specialistGap) source("kitShare", { key: "specialist" }, ...late);
  else source("assets", { key: "assets" });

  // 5. Preparation. Models kept from last time remove the cutting; the short version moves work to the teacher.
  const base = topic?.preparationMinutes;
  const kept = arrangement !== null && arrangement.boxes.short === 0;
  const moved = pathway === "engineerShort" ? [{ key: "shortMovesWork" }] : [];
  if (kept) decide("preparation", "self", { key: "kept" }, ...moved);
  else if (a.preparation === "over60") decide("preparation", "self", { key: base ? "timeEnough" : "timeEnoughGeneral", values: { base: base ?? 0 } }, ...moved);
  else if (a.preparation === "30to60" && a.helper === "yes") decide("preparation", "helper", { key: base ? "helper" : "helperGeneral", values: { base: base ?? 0 } }, ...moved);
  else decide("preparation", "premade", { key: base ? "premade" : "premadeGeneral", values: { base: base ?? 0 } }, ...moved);

  if (!kept && out.preparation.chosen === "self" && a.preparation !== "over60") warn("preparation", "notEnoughTime");
  if (out.preparation.chosen === "helper" && a.helper === "no") warn("preparation", "noHelper");

  // 6. Support for the teacher. The pathway is never lowered because the teacher is new to it.
  if (a.experience === "new") decide("support", "colleague", { key: "new" });
  else if (a.helper === "no" && !explore && resources !== "essential") decide("support", "technical", { key: "sensorsAlone" });
  else if (a.helper === "no" && thermometersShort > 0) decide("support", "technical", { key: "gapAlone" });
  else decide("support", "independent", { key: a.experience === "some" ? "some" : "confident" });

  // 7. Support for students, from the ability already given and one yes/no question.
  if (a.needs === "yes") decide("learning", "support", { key: "needs" });
  else if (info.proficiency === "low") decide("learning", "support", { key: "low" });
  else if (info.proficiency === "high") decide("learning", "extension", { key: "high" });
  else decide("learning", "core", { key: "core" });

  if (a.needs === "yes" && out.learning.chosen !== "support") warn("learning", "needsStated");

  // 8. Teaching and assessment do not depend on the connection.
  decide("delivery", a.internet === "good" ? "online" : "offline", { key: a.internet === "good" ? "good" : "weak" });

  if (out.delivery.chosen === "online" && a.internet !== "good") warn("delivery", "weakInternet");

  return { recommendations: out, arrangement, gaps, specialist, justification: out.source.overridden && beyond(out.source.recommended as Option<"source">) ? justification : null };
}

/** The lesson input's own names for what readiness decided. */
export const lessonPathway = (chosen: string) => (chosen === "engineerShort" || chosen === "engineerFull" ? "engineer" : (chosen as "explore" | "transform"));
