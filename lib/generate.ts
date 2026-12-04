/**
 * POST /api/generate, as a plain function so tests can pass in any provider
 * (ARCHITECTURE 4 and 6; SPEC 9.1).
 *
 * 1. Size: refuse bodies over config.requestMaxBytes (413).
 * 2. Input: JSON, then the 8-field schema (400).
 * 3. Curriculum: the chosen standard must exist here and belong to the chosen
 *    form and topic (400). Sample data never resolves on production.
 * 4. Provider: ask for a draft; treat it as untrusted.
 * 5. Server attaches the canonical curriculum and sources, overwriting anything
 *    the provider wrote; the result must pass the lesson schema.
 * 6. The lesson must pass lib/checks.ts (minutes, ESD, SDGs, worksheet, language,
 *    Malay spelling).
 * A failed draft is retried up to config.maxRetries times, telling the AI what to
 * fix, while time remains within config.aiTotalSeconds. Then 502, or 504 if the
 * last attempt timed out. A broken lesson is never shown.
 */
import type { z } from "zod";
import type { LessonProvider } from "./ai/provider";
import { ProviderError } from "./ai/provider-error";
import { checkLesson } from "./checks";
import { CONFIG, resolveStandard } from "./curriculum";
import type { CurriculumRecord } from "./data-schema";
import { errorResponse, logEvent, newReferenceCode } from "./errors";
import { lessonInputSchema, lessonSchema, type Lesson, type LessonInput } from "./schema";

const ROUTE = "/api/generate";

export type GenerateSuccess = { lesson: Lesson; reference: string };

function canonicalCurriculum(record: CurriculumRecord, lang: LessonInput["language"]): Lesson["curriculum"] {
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

/** A retry needs enough time to be worth starting. */
const MIN_RETRY_MS = 20_000;

/**
 * Worth asking again: a reply that was cut off, blocked, empty or not JSON, a
 * busy provider (429) or a server or network error. Not worth it: a timeout
 * (no time left), a wrong key or missing configuration (the same every time).
 */
function isRetryable(err: ProviderError): boolean {
  if (err.kind === "provider_timeout") return false;
  if (err.code === "not_configured") return false;
  const http = /^http_(\d{3})$/.exec(err.code);
  if (http) {
    const status = Number(http[1]);
    return status === 429 || status >= 500;
  }
  return true;
}

/** Where the draft broke the lesson schema, as paths and Zod's own messages (no lesson text). */
function schemaProblems(error: z.ZodError): string[] {
  return error.issues
    .slice(0, 6)
    .map((i) => `Field ${i.path.join(".") || "(lesson)"} is not valid: ${i.message}. Follow the response schema exactly.`);
}

/** The draft with the server-owned fields put in, overwriting anything the AI wrote there. */
function withServerFields(
  rawDraft: unknown,
  record: CurriculumRecord,
  input: LessonInput,
  exemplarId: string | null,
): unknown {
  const draft = (rawDraft && typeof rawDraft === "object" ? rawDraft : {}) as Partial<Lesson>;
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

export async function handleGenerate(request: Request, provider: LessonProvider): Promise<Response> {
  const startedAt = Date.now();

  // 1. Size, checked before reading where the client declares it, and again after.
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > CONFIG.requestMaxBytes) return errorResponse("too_large", ROUTE, startedAt);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > CONFIG.requestMaxBytes) {
    return errorResponse("too_large", ROUTE, startedAt);
  }

  // 2. Input
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse("bad_input", ROUTE, startedAt);
  }
  const parsed = lessonInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("bad_input", ROUTE, startedAt);
  const input = parsed.data;

  // 3. Curriculum, resolved from IDs on the server; never taken from the browser.
  const record = resolveStandard(input.form, input.topicId, input.learningStandardId);
  if (!record) return errorResponse("bad_input", ROUTE, startedAt);

  // 4–6. Ask, check, and retry with the problems named, within the time budget.
  const deadline = startedAt + CONFIG.aiTotalSeconds * 1000;
  let problems: string[] = [];
  let lastFailure: { kind: "provider_failed" | "provider_timeout"; cause: string } = {
    kind: "provider_failed",
    cause: "unexpected",
  };
  let tokens = 0;
  let attempts = 0;

  while (attempts <= CONFIG.maxRetries) {
    const remaining = deadline - Date.now();
    if (attempts > 0 && remaining < MIN_RETRY_MS) break;
    attempts++;

    // 4. Provider
    let result;
    try {
      result = await provider.generateLesson({ input, record, problems, timeoutMs: remaining });
    } catch (err) {
      lastFailure = err instanceof ProviderError ? { kind: err.kind, cause: err.code } : lastFailure;
      if (err instanceof ProviderError && isRetryable(err)) {
        problems = [];
        continue;
      }
      break;
    }
    tokens += result.tokens;

    // 5. Server-owned fields overwrite the draft; then the whole lesson must pass the schema.
    const lesson = lessonSchema.safeParse(withServerFields(result.draft, record, input, result.exemplarId));
    if (!lesson.success) {
      lastFailure = { kind: "provider_failed", cause: "schema" };
      problems = schemaProblems(lesson.error);
      continue;
    }

    // 6. The checks the schema cannot do (lib/checks.ts).
    const failures = checkLesson(lesson.data, input, { skipLanguage: result.mock === true });
    if (failures.length > 0) {
      lastFailure = { kind: "provider_failed", cause: `check_${failures[0]!.code}` };
      problems = failures.map((f) => f.fix);
      continue;
    }

    const reference = newReferenceCode();
    logEvent({
      reference,
      route: ROUTE,
      status: 200,
      durationMs: Date.now() - startedAt,
      tokens,
      provider: provider.name,
      attempts,
    });
    const payload: GenerateSuccess = { lesson: lesson.data, reference };
    return Response.json(payload);
  }

  return errorResponse(lastFailure.kind, ROUTE, startedAt, {
    provider: provider.name,
    cause: lastFailure.cause,
    attempts,
    tokens,
  });
}
