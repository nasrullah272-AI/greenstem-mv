/**
 * The one door to an AI provider (SPEC 7, 9; ARCHITECTURE 7).
 *
 * The server asks a provider for a lesson draft and treats whatever comes back
 * as untrusted: it is checked against the lesson schema, and the curriculum is
 * always replaced with the canonical record. Swapping providers means adding
 * one file next to gemini.ts. Nothing else changes.
 */
import { CONFIG, isProductionDeployment } from "../curriculum";
import type { CurriculumRecord } from "../data-schema";
import type { Lesson, LessonInput } from "../schema";
import type { SectionId } from "../sections";
import { makeGeminiProvider } from "./gemini";
import { mockProvider } from "./mock";
import { ProviderError } from "./provider-error";

export { ProviderError };

export type GenerateRequest = {
  input: LessonInput;
  /** The validated curriculum record the server resolved from the teacher's IDs. */
  record: CurriculumRecord;
  /** On a retry: what was wrong with the last draft, in our own words (lib/checks.ts). Never teacher text. */
  problems?: string[];
  /** Time left for this attempt, so retries stay within the route's time limit. */
  timeoutMs?: number;
};

export type ProviderResult = {
  /** Untrusted until it passes lessonSchema on the server. */
  draft: unknown;
  /** Grounding exemplar used, for `sources`. */
  exemplarId: string | null;
  /** Tokens used, for logs and cost tracking (0 for the mock). */
  tokens: number;
  /** True for the mock, whose text is always Bahasa Melayu: its language is not checked. */
  mock?: boolean;
};

/** One section to rewrite (T10). */
export type RegenerateRequest = GenerateRequest & {
  /** The teacher's current lesson, edits included, with the server's curriculum attached. */
  lesson: Lesson;
  sectionId: SectionId;
  /** The teacher's optional "what should change?". Data only, never instructions. */
  instruction?: string;
};

export type SectionResult = {
  /** Untrusted: the section's fields, checked against the schema on the server. */
  draft: unknown;
  tokens: number;
  mock?: boolean;
};

export interface LessonProvider {
  readonly name: string;
  generateLesson(request: GenerateRequest): Promise<ProviderResult>;
  regenerateSection(request: RegenerateRequest): Promise<SectionResult>;
}

/** What each route needs from a provider. */
export type GenerateProvider = Pick<LessonProvider, "name" | "generateLesson">;
export type RegenerateProvider = Pick<LessonProvider, "name" | "regenerateSection">;

const MODEL_PATTERN = /^[a-z0-9][a-z0-9.-]{1,63}$/;

/** Stands in on production when the AI is not configured: never a mock lesson there. */
const unavailableProvider: LessonProvider = {
  name: "unavailable",
  async generateLesson(): Promise<ProviderResult> {
    throw new ProviderError("provider_failed", "not_configured");
  },
  async regenerateSection(): Promise<SectionResult> {
    throw new ProviderError("provider_failed", "not_configured");
  },
};

/**
 * The provider for this deployment.
 * - GEMINI_API_KEY set: Gemini, with AI_MODEL or the configured default model.
 * - No key on a preview or locally: the free mock, so screens still work.
 * - No key on production, or a malformed AI_MODEL: an error, never a mock lesson.
 */
export function getProvider(env: Record<string, string | undefined> = process.env): LessonProvider {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) return isProductionDeployment(env) ? unavailableProvider : mockProvider;

  const model = env.AI_MODEL?.trim() || CONFIG.aiModel;
  if (!MODEL_PATTERN.test(model)) return unavailableProvider;

  return makeGeminiProvider({
    apiKey,
    model,
    timeoutMs: CONFIG.aiTimeoutSeconds * 1000,
    maxOutputTokens: CONFIG.maxOutputTokens,
    thinkingLevel: CONFIG.aiThinkingLevel,
  });
}
