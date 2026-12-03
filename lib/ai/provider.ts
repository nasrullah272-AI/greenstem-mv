/**
 * The one door to an AI provider (SPEC 7, 9; ARCHITECTURE 7).
 *
 * The server asks a provider for a lesson draft and treats whatever comes back
 * as untrusted: it is checked against the lesson schema, and the curriculum is
 * always replaced with the canonical record. Swapping providers means adding
 * one file next to mock.ts (openai.ts arrives in T08). Nothing else changes.
 */
import type { CurriculumRecord } from "../data-schema";
import type { LessonInput } from "../schema";
import { mockProvider } from "./mock";

export type GenerateRequest = {
  input: LessonInput;
  /** The validated curriculum record the server resolved from the teacher's IDs. */
  record: CurriculumRecord;
};

export type ProviderResult = {
  /** Untrusted until it passes lessonSchema on the server. */
  draft: unknown;
  /** Grounding exemplar used, for `sources`. */
  exemplarId: string | null;
  /** Tokens used, for logs and cost tracking (0 for the mock). */
  tokens: number;
};

export interface LessonProvider {
  readonly name: string;
  generateLesson(request: GenerateRequest): Promise<ProviderResult>;
}

/** The provider for this deployment. Until T08 there is only the mock: no key, no cost. */
export function getProvider(): LessonProvider {
  return mockProvider;
}
