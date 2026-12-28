/**
 * POST /api/regenerate: rewrite one section of the teacher's lesson (ARCHITECTURE 4;
 * SPEC 6, 9.1; TICKETS T10).
 *
 * 1. Size (413) and JSON (400), as for /api/generate.
 * 2. Body: the 7 form choices, one allowed section ID, the current lesson and an
 *    optional instruction of at most 300 characters (400 otherwise).
 * 3. Curriculum: rebuilt on the server from the IDs. Any curriculum or sources text
 *    sent by the browser is thrown away, then the whole lesson must pass the schema
 *    in the chosen language (400 otherwise: the browser keeps lessons valid).
 * 4. Ask for the section; the teacher's instruction travels as data only.
 * 5. The new section must pass its schema, and the lesson with it must pass the
 *    T09 checks. A problem the new section *introduced* is retried with the fix
 *    named (lib/attempts.ts). A problem the lesson already had (for example a
 *    teacher's own edit to the minutes) is not the AI's to fix: it is returned as
 *    a conflict for the teacher, with no retry.
 * 6. Returns only the section, the refreshed sources and the conflicts. The
 *    browser merges the section, so every other section and edit stays as it was.
 */
import { z } from "zod";
import type { RegenerateProvider } from "./ai/provider";
import { runAttempts, schemaProblems } from "./attempts";
import { checkLesson, type CheckCode } from "./checks";
import { resolveStandard } from "./curriculum";
import { errorResponse, logEvent, newReferenceCode } from "./errors";
import { readJsonBody, withServerFields } from "./generate";
import { lessonInputSchema, lessonSchema, REGENERABLE_SECTIONS, type Lesson } from "./schema";
import { INSTRUCTION_MAX, keepVisuals, mergeSection, sectionSchema, SECTION_KEYS, type SectionId, type SectionValue } from "./sections";

const ROUTE = "/api/regenerate";

export const regenerateBodySchema = z
  .object({
    input: lessonInputSchema,
    sectionId: z.enum(REGENERABLE_SECTIONS),
    lesson: z.unknown(),
    instruction: z.string().trim().max(INSTRUCTION_MAX).optional(),
  })
  .strict();

/**
 * What the teacher may need to fix after this section changed. Check codes are
 * problems the lesson already had; the two "stale" codes flag parts written for
 * the old section that may no longer match it.
 */
export type ConflictCode = CheckCode | "answers_stale" | "worksheet_stale" | "visuals_check";

export type RegenerateSuccess = {
  sectionId: SectionId;
  section: SectionValue;
  sources: Lesson["sources"];
  conflicts: ConflictCode[];
  /** Said by the server, never guessed on screen: a mock must not look like live AI (SPEC 18.4). */
  origin: "mock" | "new_ai_draft";
  reference: string;
};

const STALE_AFTER: Partial<Record<SectionId, ConflictCode[]>> = {
  worksheet: ["answers_stale"],
  decisionMaking: ["worksheet_stale", "answers_stale"],
};

/** Keeps only the section's own fields from whatever the AI returned. */
function sectionFields(raw: unknown, id: SectionId): Record<string, unknown> {
  const draft = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(SECTION_KEYS[id].filter((k) => k in draft).map((k) => [k, draft[k]]));
}

export async function handleRegenerate(request: Request, provider: RegenerateProvider): Promise<Response> {
  const startedAt = Date.now();

  // 1–2. Size and body
  const read = await readJsonBody(request, ROUTE, startedAt);
  if ("error" in read) return read.error;
  const body = regenerateBodySchema.safeParse(read.body);
  if (!body.success) return errorResponse("bad_input", ROUTE, startedAt);
  const { input, sectionId } = body.data;
  const instruction = body.data.instruction || undefined;

  // 3. Curriculum from IDs; the browser's lesson only for everything else.
  const record = resolveStandard(input.form, input.topicId, input.learningStandardId);
  if (!record) return errorResponse("bad_input", ROUTE, startedAt);
  const sent = (body.data.lesson && typeof body.data.lesson === "object" ? body.data.lesson : {}) as Partial<Lesson>;
  const exemplarId =
    typeof sent.sources?.exemplarId === "string" && /^E-\d{2}$/.test(sent.sources.exemplarId)
      ? sent.sources.exemplarId
      : null;
  const current = lessonSchema.safeParse(withServerFields(sent, record, input, exemplarId));
  if (!current.success || current.data.language !== input.language) {
    return errorResponse("bad_input", ROUTE, startedAt);
  }
  const lesson = current.data;
  const before = new Set(checkLesson(lesson, input, { skipLanguage: true }).map((f) => f.code));

  // 4–5. Ask, check, retry what the new section broke.
  type Value = Pick<RegenerateSuccess, "section" | "sources" | "conflicts" | "origin">;
  const result = await runAttempts<Value>(startedAt, async (problems, timeoutMs) => {
    const draft = await provider.regenerateSection({
      input,
      record,
      lesson,
      sectionId,
      instruction,
      problems,
      timeoutMs,
    });
    const section = sectionSchema(sectionId).safeParse(sectionFields(draft.draft, sectionId));
    if (!section.success) {
      return { ok: false, cause: "schema", problems: schemaProblems(section.error.issues), tokens: draft.tokens };
    }
    const kept = keepVisuals(lesson, sectionId, section.data as SectionValue);
    const merged = lessonSchema.safeParse(
      withServerFields(mergeSection(lesson, sectionId, kept), record, input, exemplarId),
    );
    if (!merged.success) {
      return { ok: false, cause: "schema", problems: schemaProblems(merged.error.issues), tokens: draft.tokens };
    }
    const failures = checkLesson(merged.data, input, { skipLanguage: draft.mock === true });
    const introduced = failures.filter((f) => !before.has(f.code));
    if (introduced.length > 0) {
      return {
        ok: false,
        cause: `check_${introduced[0]!.code}`,
        problems: introduced.map((f) => f.fix),
        tokens: draft.tokens,
      };
    }
    const conflicts: ConflictCode[] = [...failures.map((f) => f.code), ...(STALE_AFTER[sectionId] ?? [])];
    if (sectionId === "worksheet" && lesson.worksheet.sections.some((s) => s.picture || s.space || s.records)) conflicts.push("visuals_check");
    return {
      ok: true,
      value: { section: kept, sources: merged.data.sources, conflicts, origin: draft.mock === true ? ("mock" as const) : ("new_ai_draft" as const) },
      tokens: draft.tokens,
    };
  });

  if (!result.ok) {
    return errorResponse(result.kind, ROUTE, startedAt, {
      provider: provider.name,
      cause: result.cause,
      attempts: result.attempts,
      tokens: result.tokens,
    });
  }

  const reference = newReferenceCode();
  logEvent({
    reference,
    route: ROUTE,
    status: 200,
    durationMs: Date.now() - startedAt,
    tokens: result.tokens,
    provider: provider.name,
    attempts: result.attempts,
    // Why earlier attempts were retried, if any (e.g. "check_minutes").
    ...(result.trail ? { cause: result.trail } : {}),
  });
  const payload: RegenerateSuccess = { sectionId, ...result.value, reference };
  return Response.json(payload);
}
