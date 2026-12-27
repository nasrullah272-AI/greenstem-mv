/**
 * The topic and standard lists as the screens receive them. Kept apart from lib/curriculum.ts,
 * which holds every record including samples and must stay on the server.
 */
import { z } from "zod";

export const topicRowSchema = z.object({ topicId: z.string(), title: z.string(), edition: z.string(), isSample: z.boolean() }).strict();
export const standardRowSchema = z
  .object({
    id: z.string(),
    learningStandardCode: z.string(),
    learningStandardText: z.string(),
    contentStandardCode: z.string(),
    contentStandardText: z.string(),
    edition: z.string(),
    isSample: z.boolean(),
    isUnofficialTranslation: z.boolean(),
  })
  .strict();
export const curriculumListsSchema = z.array(
  z.object({ form: z.number(), lang: z.enum(["ms", "en"]), topics: z.array(topicRowSchema), standards: z.record(z.string(), z.array(standardRowSchema)) }).strict(),
);
export type TopicRow = z.infer<typeof topicRowSchema>;
export type StandardRow = z.infer<typeof standardRowSchema>;
export type CurriculumLists = z.infer<typeof curriculumListsSchema>;
