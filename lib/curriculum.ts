/**
 * Which curriculum a teacher may see (SPEC 8.2, 8.3; ARCHITECTURE 5.1).
 *
 * - Only the active edition for each form is shown (config.json), so adding
 *   KP2027 records is a data change, never a code change.
 * - Sample records appear only outside production. On the production site a
 *   teacher sees validated records only; until official data is loaded (task D1)
 *   the form shows that official topics are not yet available.
 *
 * Every function takes its data as arguments, with defaults loaded from data/,
 * so tests can prove the rules with their own records.
 */
import form1 from "../data/dskp-form1.json";
import form2 from "../data/dskp-form2.json";
import form3 from "../data/dskp-form3.json";
import { CONFIG } from "./config";
import {
  curriculumFileSchema,
  type AppConfig,
  type CurriculumRecord,
} from "./data-schema";
import type { CurriculumLists, StandardRow, TopicRow } from "./curriculum-lists";

export type Form = 1 | 2 | 3;

/** Parsed once. A bad data file throws here, so it can never be served. */
export const ALL_RECORDS: readonly CurriculumRecord[] = Object.freeze([
  ...curriculumFileSchema.parse(form1),
  ...curriculumFileSchema.parse(form2),
  ...curriculumFileSchema.parse(form3),
]);

export { CONFIG };

/**
 * True only on the live production deployment. Vercel sets VERCEL_ENV to
 * "production", "preview" or "development"; local runs have no value.
 */
export function isProductionDeployment(env: Record<string, string | undefined> = process.env): boolean {
  return env.VERCEL_ENV === "production";
}

export type VisibilityOptions = {
  records?: readonly CurriculumRecord[];
  config?: AppConfig;
  allowSample?: boolean;
};

function resolve(opts: VisibilityOptions = {}) {
  return {
    records: opts.records ?? ALL_RECORDS,
    config: opts.config ?? CONFIG,
    allowSample: opts.allowSample ?? !isProductionDeployment(),
  };
}

/** Records a teacher may see: active edition for their form; sample only where allowed. */
export function visibleRecords(opts: VisibilityOptions = {}): CurriculumRecord[] {
  const { records, config, allowSample } = resolve(opts);
  return records.filter(
    (r) =>
      r.edition === config.activeEdition[String(r.form) as "1" | "2" | "3"] &&
      (r.validationStatus === "validated" || allowSample),
  );
}

export type TopicOption = {
  topicId: string;
  title: CurriculumRecord["topicTitle"];
  edition: CurriculumRecord["edition"];
  isSample: boolean;
};

/** Topics for one form, in data-file order, each listed once. */
export function listTopics(form: Form, opts: VisibilityOptions = {}): TopicOption[] {
  const seen = new Map<string, TopicOption>();
  for (const r of visibleRecords(opts)) {
    if (r.form !== form || seen.has(r.topicId)) continue;
    seen.set(r.topicId, {
      topicId: r.topicId,
      title: r.topicTitle,
      edition: r.edition,
      isSample: r.validationStatus === "sample",
    });
  }
  return [...seen.values()];
}

/** Learning standards for one topic within one form. */
export function listStandards(form: Form, topicId: string, opts: VisibilityOptions = {}): CurriculumRecord[] {
  return visibleRecords(opts).filter((r) => r.form === form && r.topicId === topicId);
}

/**
 * The one check the server makes before using a teacher's choice: the standard
 * exists, is visible here, and really belongs to the chosen form and topic.
 * Returns the canonical record, never anything sent by the browser.
 */
export function resolveStandard(
  form: Form,
  topicId: string,
  learningStandardId: string,
  opts: VisibilityOptions = {},
): CurriculumRecord | undefined {
  return visibleRecords(opts).find(
    (r) => r.id === learningStandardId && r.form === form && r.topicId === topicId,
  );
}

/** What the lesson screens may show of a topic and a standard, in one language. */
export const topicRows = (form: Form, lang: "ms" | "en", opts: VisibilityOptions = {}): TopicRow[] =>
  listTopics(form, opts).map((t) => ({ topicId: t.topicId, title: t.title[lang], edition: t.edition, isSample: t.isSample }));

export const standardRows = (form: Form, topicId: string, lang: "ms" | "en", opts: VisibilityOptions = {}): StandardRow[] =>
  listStandards(form, topicId, opts).map((r) => ({
    id: r.id,
    learningStandardCode: r.learningStandardCode,
    learningStandardText: r.learningStandardText[lang],
    contentStandardCode: r.contentStandardCode,
    contentStandardText: r.contentStandardText[lang],
    edition: r.edition,
    isSample: r.validationStatus === "sample",
    // Shown to the teacher when the text is our own translation, not official wording.
    isUnofficialTranslation: lang !== r.language && r.translationStatus === "unofficial",
  }));

/** The same lists for every form and language, for the offline pack. Production: validated records only. */
export const allLists = (opts: VisibilityOptions = {}): CurriculumLists =>
  ([1, 2, 3] as const).flatMap((form) =>
    (["ms", "en"] as const).map((lang) => {
      const topics = topicRows(form, lang, opts);
      return { form, lang, topics, standards: Object.fromEntries(topics.map((t) => [t.topicId, standardRows(form, t.topicId, lang, opts)])) };
    }),
  );

/** Whether any topics are available for a form; false on production until official data is loaded. */
export function hasCurriculum(form: Form, opts: VisibilityOptions = {}): boolean {
  return listTopics(form, opts).length > 0;
}
