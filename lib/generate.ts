/**
 * POST /api/generate, as a plain function so tests can pass in any provider
 * (ARCHITECTURE 4 and 6; SPEC 9.1).
 *
 * 1. Size: refuse bodies over config.requestMaxBytes (413).
 * 2. Input: JSON, then the 8-field schema (400).
 * 3. Curriculum: the chosen standard must exist here and belong to the chosen
 *    form and topic (400). Sample data never resolves on production.
 * 4. Provider: ask for a draft; treat it as untrusted. A timeout is 504; any
 *    other provider failure is 502.
 * 5. Server attaches the canonical curriculum and sources, overwriting anything
 *    the provider wrote; the result must pass the lesson schema or it is never
 *    shown (502). Retries and deeper checks arrive in T09.
 */
import type { LessonProvider } from "./ai/provider";
import { ProviderError } from "./ai/provider-error";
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

  // 4. Provider
  let result;
  try {
    result = await provider.generateLesson({ input, record });
  } catch (err) {
    const kind = err instanceof ProviderError ? err.kind : "provider_failed";
    const cause = err instanceof ProviderError ? err.code : "unexpected";
    return errorResponse(kind, ROUTE, startedAt, { provider: provider.name, cause });
  }

  // 5. Server-owned fields overwrite the draft; then the whole lesson must pass.
  const draft = (result.draft && typeof result.draft === "object" ? result.draft : {}) as Partial<Lesson>;
  const candidate = {
    ...draft,
    curriculum: canonicalCurriculum(record, input.language),
    sources: {
      curriculumRecordId: record.id,
      esdCompetencyIds: Array.isArray(draft.esdCompetencies) ? draft.esdCompetencies.map((c) => c?.id) : [],
      sdgTargets: Array.isArray(draft.esdSdgAlignment?.sdgs) ? draft.esdSdgAlignment.sdgs.map((s) => s?.target) : [],
      exemplarId: result.exemplarId,
    },
  };
  const lesson = lessonSchema.safeParse(candidate);
  if (!lesson.success) {
    return errorResponse("provider_failed", ROUTE, startedAt, { provider: provider.name, cause: "schema" });
  }

  const reference = newReferenceCode();
  logEvent({
    reference,
    route: ROUTE,
    status: 200,
    durationMs: Date.now() - startedAt,
    tokens: result.tokens,
    provider: provider.name,
  });
  const payload: GenerateSuccess = { lesson: lesson.data, reference };
  return Response.json(payload);
}
