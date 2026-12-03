/**
 * A stand-in for the AI, used until T08 and in tests. It costs nothing.
 *
 * It returns the sample exemplar lesson ("Kenapa Kelas 2 Bestari lebih panas?"),
 * fitted to the teacher's chosen length, so every screen can be built and tested
 * end to end before any real AI call is made. It is labelled as a mock in the
 * lesson's warnings, and its text is in Bahasa Melayu whichever language is chosen.
 */
import exemplarsJson from "../../data/exemplars.json";
import { exemplarsFileSchema } from "../schema";
import type { GenerateRequest, LessonProvider, ProviderResult } from "./provider";

const EXEMPLAR = exemplarsFileSchema.parse(exemplarsJson)[0]!;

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

export const mockProvider: LessonProvider = {
  name: "mock",
  async generateLesson({ input }: GenerateRequest): Promise<ProviderResult> {
    const lesson = structuredClone(EXEMPLAR.lesson);
    const minutes = fitMinutes(
      lesson.teachingSequence.map((s) => s.minutes),
      input.durationMinutes,
    );
    lesson.teachingSequence.forEach((s, i) => (s.minutes = minutes[i]!));
    lesson.language = input.language;
    lesson.warnings = [
      "MOCK: rancangan contoh tetap untuk pembangunan, bukan dijana oleh AI. / Fixed development sample, not AI-generated.",
    ];
    return { draft: lesson, exemplarId: EXEMPLAR.id, tokens: 0 };
  },
};
