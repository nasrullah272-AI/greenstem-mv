/**
 * Rules for every reference-data file in data/ (SPEC 8, ARCHITECTURE 5.1).
 *
 * These schemas are checked twice:
 * - by tests/data.test.ts, which fails the build on any bad record;
 * - when lib/curriculum.ts loads the files, so a bad file can never be served.
 */
import { z } from "zod";

export const FORMS = [1, 2, 3] as const;
export const EDITIONS = ["KSSM", "KP2027"] as const;
export const LANGUAGES = ["ms", "en"] as const;
export const VALIDATION_STATUSES = ["sample", "validated"] as const;

export const formSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export const editionSchema = z.enum(EDITIONS);
export const languageSchema = z.enum(LANGUAGES);
export const validationStatusSchema = z.enum(VALIDATION_STATUSES);

/** Text held in both interface languages. `ms` is required; `en` may follow. */
export const bilingualTextSchema = z
  .object({
    ms: z.string().min(1),
    en: z.string().min(1),
  })
  .strict();

const idSchema = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9][a-z0-9-]*$/, "ids use lower-case letters, digits and hyphens");

/**
 * One DSKP learning standard (SPEC 8.2).
 *
 * Text fields are bilingual. `language` names the canonical official language;
 * `translationStatus` says whether the other language is official or our own
 * unofficial translation, which the UI must label as such.
 */
export const curriculumRecordSchema = z
  .object({
    id: idSchema,
    form: formSchema,
    topicId: idSchema,
    topicTitle: bilingualTextSchema,
    contentStandardCode: z.string().min(1).max(40),
    contentStandardText: bilingualTextSchema,
    learningStandardCode: z.string().min(1).max(40),
    learningStandardText: bilingualTextSchema,
    source: z.string().min(1).max(300),
    edition: editionSchema,
    page: z.number().int().positive().nullable(),
    language: languageSchema,
    translationStatus: z.enum(["official", "unofficial"]),
    validationStatus: validationStatusSchema,
  })
  .strict()
  .superRefine((r, ctx) => {
    if (r.validationStatus === "sample") {
      // Sample data must look like sample data wherever it is shown (SPEC 8.3).
      for (const lang of LANGUAGES) {
        if (!r.topicTitle[lang].startsWith("[SAMPEL]")) {
          ctx.addIssue({ code: "custom", message: `sample topicTitle.${lang} must start with "[SAMPEL]"`, path: ["topicTitle", lang] });
        }
      }
      for (const key of ["contentStandardCode", "learningStandardCode"] as const) {
        if (!r[key].startsWith("[KOD SAMPEL")) {
          ctx.addIssue({ code: "custom", message: `sample ${key} must start with "[KOD SAMPEL"`, path: [key] });
        }
      }
      if (!r.source.startsWith("SAMPLE")) {
        ctx.addIssue({ code: "custom", message: 'sample source must start with "SAMPLE"', path: ["source"] });
      }
    } else {
      // Validated records must be traceable to the official document.
      if (r.page === null) {
        ctx.addIssue({ code: "custom", message: "validated records need a page number", path: ["page"] });
      }
      const text = JSON.stringify(r);
      if (text.includes("SAMPEL") || text.includes("SAMPLE")) {
        ctx.addIssue({ code: "custom", message: "validated records must not contain sample markers" });
      }
    }
  });

export type CurriculumRecord = z.infer<typeof curriculumRecordSchema>;

export const curriculumFileSchema = z.array(curriculumRecordSchema);

export const THEMES = ["water", "waste", "energy", "biodiversity"] as const;
export const themeSchema = z.enum(THEMES);

export const PROFICIENCIES = ["low", "medium", "high", "mixed"] as const;
export const proficiencySchema = z.enum(PROFICIENCIES);

/** data/config.json: active edition per form, and the limits every input is checked against. */
export const configSchema = z
  .object({
    activeEdition: z
      .object({ "1": editionSchema, "2": editionSchema, "3": editionSchema })
      .strict(),
    durationMinutes: z
      .object({
        min: z.number().int().positive(),
        max: z.number().int().positive(),
        default: z.number().int().positive(),
        step: z.number().int().positive(),
      })
      .strict()
      .refine((d) => d.min <= d.default && d.default <= d.max, "default must sit between min and max"),
    requestMaxBytes: z.number().int().positive(),
    maxRetries: z.number().int().min(0).max(3),
    // Includes the model's thinking tokens, which are billed as output.
    maxOutputTokens: z.number().int().positive(),
    // Default model; the AI_MODEL environment variable overrides it (SPEC 10).
    aiModel: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,63}$/),
    // How long the server waits for the AI before giving up (504). Below the route's maxDuration.
    aiTimeoutSeconds: z.number().int().min(10).max(250),
    // All attempts together (first try plus retries) finish within this, below the route's maxDuration.
    aiTotalSeconds: z.number().int().min(10).max(250),
    // How much the model thinks before answering (Gemini 3 and later only). Lower is faster.
    aiThinkingLevel: z.enum(["MINIMAL", "LOW", "MEDIUM", "HIGH"]),
  })
  .strict();

export type AppConfig = z.infer<typeof configSchema>;

/** The eight cross-cutting ESD competencies (UNESCO 2017), SPEC 5.1. */
export const COMPETENCY_IDS = [
  "systems-thinking",
  "anticipatory",
  "normative",
  "strategic",
  "collaboration",
  "critical-thinking",
  "self-awareness",
  "integrated-problem-solving",
] as const;
export const competencyIdSchema = z.enum(COMPETENCY_IDS);

export const esdFrameworkSchema = z
  .object({
    source: z.string().min(1),
    validationStatus: validationStatusSchema,
    translationNote: bilingualTextSchema,
    dimensions: z
      .array(z.object({ id: z.enum(["environmental", "social", "economic"]), name: bilingualTextSchema }).strict())
      .length(3),
    competencies: z
      .array(
        z
          .object({
            id: competencyIdSchema,
            name: bilingualTextSchema,
            summary: bilingualTextSchema,
          })
          .strict(),
      )
      .length(COMPETENCY_IDS.length),
  })
  .strict()
  .refine(
    (f) => new Set(f.competencies.map((c) => c.id)).size === COMPETENCY_IDS.length,
    "each of the eight competencies must appear exactly once",
  );

export type EsdFramework = z.infer<typeof esdFrameworkSchema>;

/** data/sdg-mapping.json: which SDG targets fit which theme. SDG 4.7 always applies. */
export const sdgMappingSchema = z
  .object({
    validationStatus: validationStatusSchema,
    targets: z
      .array(
        z
          .object({
            target: z.string().regex(/^\d{1,2}\.[0-9a-z]{1,2}$/),
            name: bilingualTextSchema,
            always: z.boolean(),
            themes: z.array(themeSchema),
          })
          .strict(),
      )
      .min(1),
  })
  .strict()
  .refine((m) => m.targets.some((t) => t.target === "4.7" && t.always), "SDG 4.7 must always apply");

export type SdgMapping = z.infer<typeof sdgMappingSchema>;
