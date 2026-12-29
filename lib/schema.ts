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
import { STUDENT_VISUALS, TEACHER_VISUALS } from "./visuals";
import { CONFIG } from "./config";
import {
  competencyIdSchema,
  editionSchema,
  formSchema,
  languageSchema,
  proficiencySchema,
  themeSchema,
  validationStatusSchema,
  type AppConfig,
} from "./data-schema";

const text = (max: number) => z.string().trim().min(1).max(max);

// ---------------------------------------------------------------------------
// Teacher input: the seven fields of the Create form (SPEC 4).
// No free text: materials are an output of the lesson, not an input (owner, 4 Dec 2026).
// Pathway and resources are optional (SPEC 18.10). No screen offers them yet: Classroom
// Readiness will (T15b), and AI generation with them waits for a real Gemini run.
// ---------------------------------------------------------------------------

/** Pedagogical pathways of this project, not official KPM levels. */
export const pathwaySchema = z.enum(["explore", "engineer", "transform"]);
export type Pathway = z.infer<typeof pathwaySchema>;
export const resourceLevelSchema = z.enum(["essential", "enhanced", "advanced"]);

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
      language: languageSchema,
      pathway: pathwaySchema.optional(),
      resources: resourceLevelSchema.optional(),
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
    /**
     * Can students' own model test say anything about this option? In a lesson with a
     * challenge, an option without this mark is shown as "not tested" (optionStatus).
     */
    testStatus: z.enum(["model_test", "not_tested"]).optional(),
  })
  .strict();

/**
 * An authentic STEM challenge (SPEC 18.10). Optional: lessons without one stay valid.
 * Parts that only an engineering lesson needs are optional here and required for the
 * Engineer pathway by lib/checks.ts.
 */
export const challengeSchema = z
  .object({
    pathway: pathwaySchema,
    /** Who has the problem, and what they ask of the students. */
    brief: text(500),
    drivingQuestion: text(300),
    constraints: z.array(text(300)).min(1).max(6).optional(),
    /** A sentence frame. Students write the hypothesis; it is never written for them. */
    hypothesis: text(300),
    fairTest: z
      .object({ changed: text(300), control: text(300), measured: text(300), keptSame: z.array(text(200)).min(2).max(10) })
      .strict(),
    /** Possible designs, never answers. */
    designOptions: z.array(z.object({ name: text(120), description: text(300) }).strict()).min(2).max(5).optional(),
    buildSteps: z.array(text(300)).min(1).max(10).optional(),
    testSteps: z.array(text(300)).min(1).max(10),
    improve: text(400).optional(),
    /** What the test cannot show. */
    limits: z.array(text(300)).min(1).max(8),
    /** For the teacher only: never on slides or the worksheet. */
    teacherGuidance: z.array(text(500)).min(1).max(8),
    /** Linked lessons, in order, covering all five stages once. */
    sessions: z.array(z.object({ title: text(120), stageIds: z.array(stageIdSchema).min(1).max(5) }).strict()).min(2).max(4).optional(),
    /** A shorter way to teach it: minutes for the five stages, and what is left out. */
    shortVersion: z
      .object({ minutes: z.array(z.number().int().min(1).max(120)).length(5), changes: z.array(text(300)).min(1).max(6) })
      .strict()
      .optional(),
  })
  .strict();
export type Challenge = z.infer<typeof challengeSchema>;

/**
 * Space for students to answer in, instead of ruled lines (SPEC 18.11). A table names its
 * columns and rows only: its cells are always printed empty. A graph takes no data at all.
 */
export const answerSpaceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("table"), columns: z.array(text(60)).min(2).max(6), rows: z.array(text(80)).min(1).max(12), tall: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal("graph") }).strict(),
  z.object({ kind: z.literal("sketch"), labels: z.array(text(60)).max(4) }).strict(),
]);
export type AnswerSpace = z.infer<typeof answerSpaceSchema>;

const studentVisualSchema = z.enum(STUDENT_VISUALS);
/** Which drawings a lesson uses, by name. Slides accept student visuals only, so an answer cannot be projected. */
export const lessonVisualsSchema = z
  .object({
    slides: z
      .array(
        z
          .object({ at: z.enum(["title", "stage-engage", "stage-explain", "concept", "setup", "thermometer", "build", "test", "design"]), name: studentVisualSchema })
          .strict(),
      )
      .max(12),
    guide: z.array(z.enum([...STUDENT_VISUALS, ...TEACHER_VISUALS])).max(12),
  })
  .strict();

/** Data given to students to interpret. `label` always says what kind of data it is, such as synthetic. */
export const givenRecordSchema = z
  .object({ title: text(120), label: text(120), columns: z.array(text(60)).min(2).max(6), rows: z.array(z.array(text(120)).min(2).max(6)).min(1).max(12) })
  .strict()
  .refine((r) => r.rows.every((row) => row.length === r.columns.length), "every row has one cell for each column");
export type GivenRecord = z.infer<typeof givenRecordSchema>;

/**
 * How a prepared lesson uses a programme the school already runs (SPEC 18.24). Only on lessons written
 * for it. The reference says which public page describes the programme and when it was read; it never means a partnership.
 */
export const programmeLinkSchema = z
  .object({
    name: text(120),
    status: text(400),
    reference: z.object({ summary: text(600), title: text(160), url: z.url(), read: z.iso.date() }).strict(),
    steps: z.array(z.object({ step: text(120), lesson: text(300) }).strict()).min(2).max(7),
    uses: z.array(z.object({ resource: text(120), stageId: stageIdSchema, use: text(300), without: text(300) }).strict()).min(3).max(8),
    cycle: z.array(text(160)).length(4),
    outcomes: z.object({ outputs: text(300), learning: text(300), environment: text(400) }).strict(),
  })
  .strict();
export type ProgrammeLink = z.infer<typeof programmeLinkSchema>;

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
            picture: studentVisualSchema.optional(),
            space: answerSpaceSchema.optional(),
            records: z.array(givenRecordSchema).max(2).optional(),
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
    // 5. Materials the teacher must prepare for this topic, preparation and safety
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
    // Authentic STEM challenge, where the lesson has one (SPEC 18.10)
    challenge: challengeSchema.optional(),
    // Drawings made by the app (SPEC 18.11). The AI never writes this field.
    visuals: lessonVisualsSchema.optional(),
    programme: programmeLinkSchema.optional(),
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
    // Related videos (SPEC 5.2): short YouTube SEARCH terms only. Never a URL: an AI-written link may
    // be invented, broken or unvetted, so anything that looks like a web address is refused.
    videoSearchTerms: z
      .array(
        z
          .string()
          .trim()
          .min(2)
          .max(80)
          .refine((s) => !/https?:|www\.|\.(com|my|org|net|be)\b|\//i.test(s), "search terms only, never a link"),
      )
      .max(3),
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

/** A visit takes more time than the lesson has, so it is a separate session (SPEC 18.30). */
export type Enrichment = { title: string; time: string; before: string[]; during: string[]; after: string[]; instead: string };
/**
 * A lesson, and what only an adapted copy adds (lib/adapt.ts). These parts are worked out when the lesson is shown.
 * They are not in the schema: they are never saved, sent to the AI or accepted from it.
 */
export type Lesson = z.infer<typeof lessonSchema> & {
  enrichment?: Enrichment;
  /** One line for each change. */
  adapted?: string[];
  /** Guidance for a lesson that has no template. */
  manual?: string[];
};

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

/** The challenge can be edited but not regenerated until AI generation of one has been tried (SPEC 18.10). */
export const EDITABLE_SECTIONS = [...REGENERABLE_SECTIONS, "challenge"] as const;

export const exemplarSchema = z
  .object({
    id: z.string().regex(/^E-\d{2}$/),
    reviewStatus: z.enum(["sample", "reviewed"]),
    reviewer: z.string().nullable(),
    date: z.string().nullable(),
    /** Set only when an AI model wrote the lesson, whoever added it to this file. */
    writtenBy: z.literal("ai").optional(),
    theme: themeSchema,
    lesson: lessonSchema,
  })
  .strict();

export const exemplarsFileSchema = z.array(exemplarSchema);
export type Exemplar = z.infer<typeof exemplarSchema>;
