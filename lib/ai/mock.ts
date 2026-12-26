/**
 * A stand-in for the AI, used until T08 and in tests. It costs nothing.
 *
 * It returns the sample exemplar lesson ("Kenapa Kelas 2 Bestari lebih panas?"),
 * fitted to the teacher's chosen length, so every screen can be built and tested
 * end to end before any real AI call is made. It is labelled as a mock in the
 * lesson's warnings, and its text is in Bahasa Melayu whichever language is chosen
 * (so lib/checks.ts skips its language check). It keeps only the SDG targets
 * that fit the chosen theme.
 */
import exemplarsJson from "../../data/exemplars.json";
import sdgJson from "../../data/sdg-mapping.json";
import { sdgMappingSchema } from "../data-schema";
import { exemplarsFileSchema } from "../schema";
import { pickSection } from "../sections";
import type { GenerateRequest, LessonProvider, ProviderResult, RegenerateRequest, SectionResult } from "./provider";

const EXEMPLAR = exemplarsFileSchema.parse(exemplarsJson)[0]!;
const SDG = sdgMappingSchema.parse(sdgJson);

/**
 * Shares `total` minutes across the stages in proportion to `base`, as whole
 * minutes of at least 1 each, adding up exactly to `total`.
 */
export function fitMinutes(base: number[], total: number): number[] {
  const baseTotal = base.reduce((a, b) => a + b, 0);
  const raw = base.map((m) => (m / baseTotal) * total);
  const out = raw.map((m) => Math.max(1, Math.floor(m)));
  let gap = total - out.reduce((a, b) => a + b, 0);
  // Hand out remaining minutes to the stages with the largest remainders.
  const order = raw.map((m, i) => ({ i, rest: m - Math.floor(m) })).sort((a, b) => b.rest - a.rest);
  for (let k = 0; gap > 0; k = (k + 1) % order.length, gap--) out[order[k]!.i]! += 1;
  // If the minimum of 1 overshot, take minutes back from the longest stages.
  while (gap < 0) {
    const longest = out.indexOf(Math.max(...out));
    out[longest]! -= 1;
    gap++;
  }
  return out;
}

/** The sample lesson fitted to the teacher's choices, as the mock's answer to any request. */
function mockLesson(input: GenerateRequest["input"]) {
  const lesson = structuredClone(EXEMPLAR.lesson);
  const minutes = fitMinutes(
    lesson.teachingSequence.map((s) => s.minutes),
    input.durationMinutes,
  );
  lesson.teachingSequence.forEach((s, i) => (s.minutes = minutes[i]!));
  // The sample is an energy lesson: keep only the SDG targets that fit the chosen theme (4.7 always does).
  const allowed = new Set(SDG.targets.filter((t) => t.always || t.themes.includes(input.theme)).map((t) => t.target));
  lesson.esdSdgAlignment.sdgs = lesson.esdSdgAlignment.sdgs.filter((s) => allowed.has(s.target));
  lesson.language = input.language;
  lesson.warnings = [
    "MOCK: rancangan contoh tetap untuk pembangunan, bukan dijana oleh AI. / Fixed development sample, not AI-generated.",
  ];
  return lesson;
}

export const mockProvider: LessonProvider = {
  name: "mock",
  async generateLesson({ input }: GenerateRequest): Promise<ProviderResult> {
    return { draft: mockLesson(input), exemplarId: EXEMPLAR.id, tokens: 0, mock: true };
  },
  /** Returns the sample's version of the section, so the screens can be tried without cost. */
  async regenerateSection({ input, sectionId }: RegenerateRequest): Promise<SectionResult> {
    return { draft: pickSection(mockLesson(input), sectionId), tokens: 0, mock: true };
  },
};
