/**
 * POST /api/generate, as a plain function so tests can pass in any provider
 * (ARCHITECTURE 4 and 6; SPEC 9.1).
 *
 * 1. Size: refuse bodies over config.requestMaxBytes (413).
 * 2. Input: JSON, then the 7-field schema (400).
 * 3. Curriculum: the chosen standard must exist here and belong to the chosen
 *    form and topic (400). Sample data never resolves on production.
 * 4. Provider: ask for a draft; treat it as untrusted.
 * 5. Server attaches the canonical curriculum and sources, overwriting anything
 *    the provider wrote; the result must pass the lesson schema.
 * 6. The lesson must pass lib/checks.ts (minutes, ESD, SDGs, worksheet, language,
 *    Malay spelling).
 * A failed draft is retried (lib/attempts.ts), telling the AI what to fix. Then
 * 502, or 504 if the last attempt timed out. A broken lesson is never shown.
 */
import type { GenerateProvider } from "./ai/provider";
import { runAttempts, schemaProblems } from "./attempts";
import { checkLesson } from "./checks";
import { CONFIG, resolveStandard } from "./curriculum";
import type { CurriculumRecord } from "./data-schema";
import { errorResponse, logEvent, newReferenceCode } from "./errors";
import { lessonInputSchema, lessonSchema, type Lesson, type LessonInput } from "./schema";

const ROUTE = "/api/generate";

export type GenerateSuccess = {
  lesson: Lesson;
  reference: string;
  /** Said by the server, never guessed on screen: a mock must not look like an AI draft (SPEC 18.4). */
  origin: "mock" | "new_ai_draft";
};

/** The official curriculum, always from the validated record, never from the AI or the browser. */
export function canonicalCurriculum(record: CurriculumRecord, lang: LessonInput["language"]): Lesson["curriculum"] {
  return {
    recordId: record.id,
    form: record.form,
    edition: record.edition,
    topicTitle: record.topicTitle[lang],
    contentStandardCode: record.contentStandardCode,
    contentStandardText: record.contentStandardText[lang],
    learningStandardCode: record.learningStandardCode,
    learningStandardText: record.learningStandardText[lang],
    validationStatus: record.validationStatus,
  };
}

/** A lesson-like object with the server-owned fields put in, overwriting anything already there. */
export function withServerFields(
  raw: unknown,
  record: CurriculumRecord,
  input: LessonInput,
  exemplarId: string | null,
): unknown {
  const draft = (raw && typeof raw === "object" ? raw : {}) as Partial<Lesson>;
  return {
    ...draft,
    curriculum: canonicalCurriculum(record, input.language),
    sources: {
      curriculumRecordId: record.id,
      esdCompetencyIds: Array.isArray(draft.esdCompetencies) ? draft.esdCompetencies.map((c) => c?.id) : [],
      sdgTargets: Array.isArray(draft.esdSdgAlignment?.sdgs) ? draft.esdSdgAlignment.sdgs.map((s) => s?.target) : [],
      exemplarId,
    },
  };
}

/** Steps 1–2: size and JSON. Returns the parsed body, or an error response. */
export async function readJsonBody(
  request: Request,
  route: string,
  startedAt: number,
): Promise<{ body: unknown } | { error: Response }> {
  // Checked before reading where the client declares it, and again after.
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > CONFIG.requestMaxBytes) return { error: errorResponse("too_large", route, startedAt) };
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > CONFIG.requestMaxBytes) {
    return { error: errorResponse("too_large", route, startedAt) };
  }
  try {
    return { body: JSON.parse(raw) };
  } catch {
    return { error: errorResponse("bad_input", route, startedAt) };
  }
}

export async function handleGenerate(request: Request, provider: GenerateProvider): Promise<Response> {
  const startedAt = Date.now();

  // 1–2. Size and input
  const read = await readJsonBody(request, ROUTE, startedAt);
  if ("error" in read) return read.error;
  const parsed = lessonInputSchema.safeParse(read.body);
  if (!parsed.success) return errorResponse("bad_input", ROUTE, startedAt);
  const input = parsed.data;

  // 3. Curriculum, resolved from IDs on the server; never taken from the browser.
  const record = resolveStandard(input.form, input.topicId, input.learningStandardId);
  if (!record) return errorResponse("bad_input", ROUTE, startedAt);

  // 4–6. Ask, check, and retry with the problems named.
  let origin: GenerateSuccess["origin"] = "new_ai_draft";
  const result = await runAttempts<Lesson>(startedAt, async (problems, timeoutMs) => {
    const draft = await provider.generateLesson({ input, record, problems, timeoutMs });
    const lesson = lessonSchema.safeParse(withServerFields(draft.draft, record, input, draft.exemplarId));
    if (!lesson.success) {
      return { ok: false, cause: "schema", problems: schemaProblems(lesson.error.issues), tokens: draft.tokens };
    }
    const failures = checkLesson(lesson.data, input, { skipLanguage: draft.mock === true });
    if (failures.length > 0) {
      return {
        ok: false,
        cause: `check_${failures[0]!.code}`,
        problems: failures.map((f) => f.fix),
        tokens: draft.tokens,
      };
    }
    origin = draft.mock === true ? "mock" : "new_ai_draft";
    return { ok: true, value: lesson.data, tokens: draft.tokens };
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
  const payload: GenerateSuccess = { lesson: result.value, reference, origin };
  return Response.json(payload);
}
