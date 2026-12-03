/**
 * The single definition of a teacher's input and of a complete lesson
 * (SPEC 4, 5, 5.1, 9.2; ARCHITECTURE 5.1).
 *
 * Used by the server to check the form, by the AI checks to judge model output,
 * and by the screens to render a lesson. If it is not in this schema, it is not
 * part of a lesson.
 *
 * This file checks shape. Rules that need arithmetic or cross-references
 * (stage minutes add up, a competency points to a real stage) live in
 * lib/checks.ts (T09).
 */
import { z } from "zod";
import materialsJson from "../data/materials.json";
import { CONFIG } from "./curriculum";
import {
  competencyIdSchema,
  editionSchema,
  formSchema,
  languageSchema,
  materialsFileSchema,
  proficiencySchema,
  themeSchema,
  validationStatusSchema,
  type AppConfig,
} from "./data-schema";

export const MATERIALS = materialsFileSchema.parse(materialsJson);
const MATERIAL_IDS = new Set(MATERIALS.map((m) => m.id));

const text = (max: number) => z.string().trim().min(1).max(max);

// ---------------------------------------------------------------------------
// Teacher input: the eight fields of the Create form (SPEC 4)
// ---------------------------------------------------------------------------

export function makeInputSchema(config: AppConfig = CONFIG) {
  const d = config.durationMinutes;
  return z
    .object({
      form: formSchema,
      topicId: text(80),
      learningStandardId: text(80),
      durationMinutes: z.number().int().min(d.min).max(d.max),
      theme: themeSchema,
      proficiency: proficiencySchema,
      materials: z
        .object({
          selected: z
            .array(z.string())
            .max(config.maxSelectedMaterials)
            .refine((ids) => ids.every((id) => MATERIAL_IDS.has(id)), "unknown material")
            .refine((ids) => new Set(ids).size === ids.length, "duplicate material"),
          // Teacher-entered text: treated as data only, never as instructions, never logged.
          other: z.string().trim().max(config.materialsMaxChars),
        })
        .strict(),
      language: languageSchema,
    })
    .strict();
}

export const lessonInputSchema = makeInputSchema();
export type LessonInput = z.infer<typeof lessonInputSchema>;

// ---------------------------------------------------------------------------
// The lesson: all 14 components (SPEC 5), ESD through Science (SPEC 5.1)
// ---------------------------------------------------------------------------

export const STAGE_IDS = ["engage", "explore", "explain", "elaborate", "evaluate"] as const;
export const stageIdSchema = z.enum(STAGE_IDS);

const stage = <T extends (typeof STAGE_IDS)[number]>(id: T) =>
  z
    .object({
      id: z.literal(id),
      name: text(40),
      minutes: z.number().int().min(1).max(120),
      teacherActions: z.array(text(400)).min(1).max(8),
      studentActions: z.array(text(400)).min(1).max(8),
    })
    .strict();

/** Component 1, owned by the server: copied from the validated record, never written by the AI. */
export const lessonCurriculumSchema = z
  .object({
    recordId: text(80),
    form: formSchema,
    edition: editionSchema,
    topicTitle: text(200),
    contentStandardCode: text(40),
    contentStandardText: text(600),
    learningStandardCode: text(40),
    learningStandardText: text(600),
    validationStatus: validationStatusSchema,
  })
  .strict();

const tradeOffOption = z
  .object({
    name: text(120),
    environmental: text(300),
    social: text(300),
    economic: text(300),
  })
  .strict();

/** Student worksheet. Deliberately has no field that could hold an answer. */
export const worksheetSchema = z
  .object({
    title: text(160),
    instructions: z.array(text(300)).min(1).max(8),
    sections: z
      .array(
        z
          .object({
            heading: text(120),
            prompts: z.array(text(300)).min(1).max(10),
            responseLines: z.number().int().min(1).max(20),
          })
          .strict(),
      )
      .min(1)
      .max(8),
  })
  .strict();

export const lessonSchema = z
  .object({
    language: languageSchema,
    title: text(160),
    // 1. DSKP curriculum alignment (server-owned)
    curriculum: lessonCurriculumSchema,
    // 2. Objectives and measurable success criteria
    objectives: z.array(text(300)).min(1).max(5),
    successCriteria: z.array(text(300)).min(1).max(5),
    // 3. ESD and SDG alignment, made concrete by SPEC 5.1
    esdSdgAlignment: z
      .object({
        explanation: text(800),
        sdgs: z
          .array(z.object({ target: z.string().regex(/^\d{1,2}\.[0-9a-z]{1,2}$/), activity: text(300) }).strict())
          .min(1)
          .max(4),
      })
      .strict(),
    esdCompetencies: z
      .array(z.object({ id: competencyIdSchema, stageId: stageIdSchema, evidence: text(300) }).strict())
      .min(2)
      .max(3),
    scienceBridge: text(300),
    // 4. Timed 5E sequence: exactly five stages, in this order
    teachingSequence: z.tuple([
      stage("engage"),
      stage("explore"),
      stage("explain"),
      stage("elaborate"),
      stage("evaluate"),
    ]),
    // 5. Materials, preparation and safety
    materialsPreparation: z
      .object({
        materials: z.array(text(200)).min(1).max(20),
        preparation: z.array(text(300)).min(1).max(10),
        safety: z.array(text(300)).min(1).max(10),
      })
      .strict(),
    // 6. Real-world decision task, holding the three ESD elements (SPEC 5.1)
    decisionMaking: z
      .object({
        context: text(500),
        question: text(300),
        options: z.array(tradeOffOption).min(2).max(5),
        evidenceRequired: z.array(text(300)).min(1).max(6),
        systemsOrFutureQuestion: text(300),
        actionOrReflection: text(300),
      })
      .strict(),
    // 7. Formative assessment tied to the objectives
    formativeAssessment: z
      .array(z.object({ stageId: stageIdSchema, method: text(300), lookFor: text(300) }).strict())
      .min(1)
      .max(6),
    // 8. Differentiation matched to proficiency
    differentiation: z
      .object({ support: z.array(text(300)).min(1).max(6), extension: z.array(text(300)).min(1).max(6) })
      .strict(),
    // 9. Printable student worksheet (no answers)
    worksheet: worksheetSchema,
    // 10. Rubric with observable descriptors (PBD evidence; TP format pending BPK)
    rubric: z
      .object({
        criteria: z
          .array(
            z
              .object({
                criterion: text(200),
                levels: z
                  .array(z.object({ level: z.number().int().min(1).max(6), descriptor: text(300) }).strict())
                  .min(3)
                  .max(6),
              })
              .strict(),
          )
          .min(1)
          .max(6),
      })
      .strict(),
    // 11. Suggested teacher answers, kept apart from the worksheet
    teacherAnswers: z
      .array(z.object({ prompt: text(300), answer: text(800), reasoning: text(800) }).strict())
      .min(1)
      .max(15),
    // 12. Preparation time, an estimate
    estimatedPreparationMinutes: z.number().int().min(0).max(240),
    // 13. Cross-curricular STEM links, where meaningful
    crossCurricularStem: z.array(z.object({ subject: text(60), link: text(300) }).strict()).max(4),
    // 14. Homework and extension
    homeworkExtension: z
      .object({ homework: z.array(text(300)).min(1).max(4), extension: z.array(text(300)).max(4) })
      .strict(),
    // Server-owned: what grounded the lesson (for the "Built from" panel, after MVP)
    sources: z
      .object({
        curriculumRecordId: text(80),
        esdCompetencyIds: z.array(competencyIdSchema).max(8),
        sdgTargets: z.array(z.string()).max(6),
        exemplarId: z.string().nullable(),
      })
      .strict(),
    warnings: z.array(text(300)).max(10),
  })
  .strict();

export type Lesson = z.infer<typeof lessonSchema>;

/** Sections a teacher may regenerate one at a time (T10). Curriculum and sources are server-owned. */
export const REGENERABLE_SECTIONS = [
  "objectives",
  "esdSdgAlignment",
  "teachingSequence",
  "materialsPreparation",
  "decisionMaking",
  "formativeAssessment",
  "differentiation",
  "worksheet",
  "rubric",
  "teacherAnswers",
  "crossCurricularStem",
  "homeworkExtension",
] as const;

export const exemplarSchema = z
  .object({
    id: z.string().regex(/^E-\d{2}$/),
    reviewStatus: z.enum(["sample", "reviewed"]),
    reviewer: z.string().nullable(),
    date: z.string().nullable(),
    theme: themeSchema,
    lesson: lessonSchema,
  })
  .strict();

export const exemplarsFileSchema = z.array(exemplarSchema);
export type Exemplar = z.infer<typeof exemplarSchema>;
