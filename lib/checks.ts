/**
 * Checks a lesson must pass before a teacher sees it (SPEC 9, 9.2; TICKETS T09).
 *
 * lib/schema.ts already checks shape: all 14 parts, the five 5E stages in
 * order, a worksheet with no field that could hold an answer, search terms
 * that are never links. These checks need the teacher's request or compare
 * one part of the lesson with another, so the schema cannot do them.
 *
 * Each failure has a short code (for logs) and one plain sentence written by
 * us, never by the AI or the teacher. The sentence is shown to the AI when it
 * is asked to try again, so it knows what to fix.
 *
 * Four more checks apply only to a lesson with a pathway (SPEC 18.10): fair test,
 * evidence, time to test, and design. They prove that the parts exist, not that the
 * science or the teaching is good.
 *
 * Quality is not judged here. That is the expert reviewers' job.
 */
import sdgJson from "../data/sdg-mapping.json";
import { sdgMappingSchema } from "./data-schema";
import type { Lesson, LessonInput } from "./schema";

const SDG = sdgMappingSchema.parse(sdgJson);

export type CheckCode =
  | "minutes"
  | "competencies"
  | "sdg_4_7"
  | "sdg_theme"
  | "worksheet_answers"
  | "language"
  | "malay_spelling"
  | "fair_test"
  | "evidence"
  | "test_time"
  | "design";

export type CheckFailure = { code: CheckCode; fix: string };

export type CheckOptions = {
  /** The mock always writes in Bahasa Melayu, so its language is not checked. */
  skipLanguage?: boolean;
};

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------

/** Every string the AI wrote, skipping the server-owned parts. */
export function lessonText(lesson: Lesson): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  const written: Partial<Lesson> = { ...lesson };
  delete written.curriculum;
  delete written.sources;
  walk(written);
  return out;
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const words = (s: string) => normalise(s).split(" ").filter(Boolean);

// ---------------------------------------------------------------------------
// Language: a simple count of very common words in each language.
// ---------------------------------------------------------------------------

const MALAY_MARKERS = new Set([
  "yang", "dan", "untuk", "dengan", "ini", "itu", "ialah", "adalah", "dalam", "pada", "akan", "boleh",
  "tidak", "kepada", "daripada", "bagi", "setiap", "mereka", "murid", "guru", "apakah", "bagaimana",
  "mengapa", "kenapa", "atau", "juga", "lebih", "tentang", "secara", "supaya", "kumpulan", "jawapan",
]);
const ENGLISH_MARKERS = new Set([
  "the", "and", "to", "of", "is", "are", "with", "for", "this", "that", "what", "how", "why", "will",
  "can", "each", "their", "they", "students", "teacher", "or", "also", "more", "about", "group", "answer",
  "which", "should", "from", "into",
]);

/** Share of language-marker words that are Malay (0 to 1), or null if there are too few to judge. */
export function malayShare(texts: string[]): number | null {
  let ms = 0;
  let en = 0;
  for (const w of texts.flatMap(words)) {
    if (MALAY_MARKERS.has(w)) ms++;
    else if (ENGLISH_MARKERS.has(w)) en++;
  }
  return ms + en < 20 ? null : ms / (ms + en);
}

/** A lesson must be at least this much in the chosen language. Some science terms in English are fine. */
const LANGUAGE_THRESHOLD = 0.8;

// ---------------------------------------------------------------------------
// Malay spelling: Indonesian forms and common misspellings, with the standard
// Malaysian form (Dewan Bahasa dan Pustaka). Only words that are clearly wrong
// in a Malaysian classroom: words valid in Malay with another meaning (for
// example "bisa", venom; "lingkungan", range; "kritis", as in berfikir secara
// kritis) are deliberately left out.
// ---------------------------------------------------------------------------

export const MALAY_SPELLING: Readonly<Record<string, string>> = {
  // Indonesian forms
  kualitas: "kualiti",
  kuantitas: "kuantiti",
  aktivitas: "aktiviti",
  kreativitas: "kreativiti",
  kapasitas: "kapasiti",
  komunitas: "komuniti",
  universitas: "universiti",
  identitas: "identiti",
  intensitas: "intensiti",
  efektivitas: "keberkesanan",
  prioritas: "keutamaan",
  energi: "tenaga",
  listrik: "elektrik",
  temperatur: "suhu",
  kalor: "haba",
  polusi: "pencemaran",
  emisi: "pelepasan",
  efek: "kesan",
  siswa: "murid",
  metode: "kaedah",
  otomatis: "automatik",
  sistematis: "sistematik",
  ekonomis: "ekonomik",
  praktis: "praktikal",
  mobil: "kereta",
  kantor: "pejabat",
  uang: "wang",
  karena: "kerana",
  pikir: "fikir",
  berpikir: "berfikir",
  nggak: "tidak",
  enggak: "tidak",
  // Common misspellings in Malaysia
  analisa: "analisis",
  aktifiti: "aktiviti",
  kreatifiti: "kreativiti",
  kwantiti: "kuantiti",
  sistim: "sistem",
  obyek: "objek",
  subyek: "subjek",
  proyek: "projek",
  resiko: "risiko",
  nasehat: "nasihat",
  ijin: "izin",
  jadwal: "jadual",
  merubah: "mengubah",
  // Phrases
  "daur ulang": "kitar semula",
  "efek rumah kaca": "kesan rumah hijau",
  "rumah sakit": "hospital",
  "dari pada": "daripada",
};

const SPELLING_ENTRIES = Object.entries(MALAY_SPELLING);

/** Non-standard forms found in the text, as "wrong → right" pairs, each listed once. */
export function malaySpellingIssues(texts: string[]): string[] {
  const haystack = ` ${texts.map(normalise).join(" ")} `;
  const found: string[] = [];
  for (const [wrong, right] of SPELLING_ENTRIES) {
    if (haystack.includes(` ${wrong} `)) found.push(`${wrong} → ${right}`);
  }
  return found;
}

// ---------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------

export function checkLesson(lesson: Lesson, input: LessonInput, opts: CheckOptions = {}): CheckFailure[] {
  const failures: CheckFailure[] = [];

  // Minutes add up to the teacher's lesson length.
  const total = lesson.teachingSequence.reduce((sum, s) => sum + s.minutes, 0);
  if (total !== input.durationMinutes) {
    failures.push({
      code: "minutes",
      fix: `The five stage minutes add up to ${total}; they must add up to exactly ${input.durationMinutes}.`,
    });
  }

  // 2–3 different competencies (count and stage are checked by the schema).
  const ids = lesson.esdCompetencies.map((c) => c.id);
  if (new Set(ids).size !== ids.length) {
    failures.push({
      code: "competencies",
      fix: "Each ESD competency may appear only once; choose 2 or 3 different ones.",
    });
  }

  // SDG 4.7 always, other targets only from the list for the chosen theme, each once.
  const allowed = new Set(SDG.targets.filter((t) => t.always || t.themes.includes(input.theme)).map((t) => t.target));
  const targets = lesson.esdSdgAlignment.sdgs.map((s) => s.target);
  if (!targets.includes("4.7")) {
    failures.push({ code: "sdg_4_7", fix: "Include SDG target 4.7 with the activity that addresses it." });
  }
  const outside = targets.filter((t) => !allowed.has(t));
  if (outside.length > 0 || new Set(targets).size !== targets.length) {
    failures.push({
      code: "sdg_theme",
      fix: `Use only these SDG targets, each once: ${[...allowed].join(", ")}.`,
    });
  }

  // No suggested answer copied onto the student worksheet.
  const sheet = ` ${normalise(JSON.stringify(lesson.worksheet))} `;
  // A whole answer, or any full sentence of one. Reworded answers cannot be caught here: the teacher reviews.
  const leaked = lesson.teacherAnswers.some((a) =>
    [a.answer, ...a.answer.split(/[.!?]\s+/).filter((s) => normalise(s).length >= 40)].some((x) => {
      const answer = normalise(x);
      return answer.length >= 12 && sheet.includes(` ${answer} `);
    }),
  );
  if (leaked) {
    failures.push({
      code: "worksheet_answers",
      fix: "The worksheet contains a suggested answer. Keep answers only in teacherAnswers.",
    });
  }

  const texts = lessonText(lesson);

  // Written in the chosen language.
  if (!opts.skipLanguage) {
    const share = malayShare(texts);
    if (share !== null) {
      const inChosen = input.language === "ms" ? share : 1 - share;
      if (inChosen < LANGUAGE_THRESHOLD) {
        failures.push({
          code: "language",
          fix:
            input.language === "ms"
              ? "Write every text field in Bahasa Melayu."
              : "Write every text field in English.",
        });
      }
    }
  }

  // Standard Malaysian spelling.
  if (input.language === "ms") {
    const issues = malaySpellingIssues(texts);
    if (issues.length > 0) {
      failures.push({
        code: "malay_spelling",
        fix: `Use standard Malaysian Malay (Dewan Bahasa dan Pustaka) spelling: ${issues.slice(0, 8).join("; ")}.`,
      });
    }
  }

  if (input.pathway || lesson.challenge) failures.push(...checkChallenge(lesson, input));

  return failures;
}

/** An Engineer lesson needs at least this long, with this much for building and testing. */
const ENGINEER_MINUTES = 60;
const EXPLORE_MINUTES = 15;
const HANDS_ON_MINUTES = 30;

function checkChallenge(lesson: Lesson, input: LessonInput): CheckFailure[] {
  const c = lesson.challenge;
  if (!c || (input.pathway && c.pathway !== input.pathway)) {
    return [
      {
        code: "fair_test",
        fix: `Include a challenge for the ${input.pathway} pathway, with a fair test: one change, a control, one measurement and what is kept the same.`,
      },
    ];
  }
  const failures: CheckFailure[] = [];
  const add = (code: CheckCode, fix: string) => failures.push({ code, fix });
  const engineer = c.pathway === "engineer";
  const options = lesson.decisionMaking.options;
  const [engage, explore, explain, elaborate, evaluate] = lesson.teachingSequence.map((s) => s.minutes) as [number, number, number, number, number];
  const total = engage + explore + explain + elaborate + evaluate;

  if (new Set(c.fairTest.keptSame.map(normalise)).size < 2) {
    add("fair_test", "Name at least two different things that are kept the same in the fair test.");
  }
  if (options.some((o) => !o.testStatus)) {
    add("evidence", "Mark every decision option as model_test or not_tested.");
  } else if (engineer && options.filter((o) => o.testStatus === "model_test").length < 2) {
    add("evidence", "An Engineer lesson must compare at least two options that students can test on a model.");
  }

  const stages = c.sessions?.flatMap((s) => s.stageIds);
  if (stages && stages.join() !== lesson.teachingSequence.map((s) => s.id).join()) {
    add("test_time", "The linked lessons must cover the five stages once each, in order.");
  } else if (explore < EXPLORE_MINUTES || (engineer && (total < ENGINEER_MINUTES || explore + elaborate < HANDS_ON_MINUTES))) {
    add(
      "test_time",
      `Give explore at least ${EXPLORE_MINUTES} minutes. An Engineer lesson needs at least ${ENGINEER_MINUTES} minutes in total and ${HANDS_ON_MINUTES} for explore and elaborate together.`,
    );
  }

  if (engineer && !(c.constraints && c.designOptions && c.buildSteps && c.improve)) {
    add("design", "An Engineer lesson needs constraints, at least two design options, build steps and a way to improve the design.");
  }
  return failures;
}
