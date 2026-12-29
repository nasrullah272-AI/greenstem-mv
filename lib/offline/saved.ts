/**
 * Lessons the teacher chose to save on this device (SPEC 18.9).
 *
 * Written only when the teacher presses "Save on this device". Kept in the
 * browser's IndexedDB, never sent to a server. Every record is checked when it
 * is read, because data on a device can be old or damaged.
 */
import { z } from "zod";
import { picksSchema } from "../adapt";
import type { LessonLabel } from "../labels";
import { EDITABLE_SECTIONS, lessonInputSchema, lessonSchema } from "../schema";

const labelSchema = z.union([
  z.object({ origin: z.enum(["mock", "new_ai_draft", "prior_ai_draft"]) }).strict(),
  z.object({ origin: z.literal("reviewed_exemplar"), reviewer: z.string().min(1), date: z.string().min(1) }).strict(),
]);

export const savedLessonSchema = z
  .object({
    id: z.string().uuid(),
    savedAt: z.string().datetime(),
    lesson: lessonSchema,
    input: lessonInputSchema,
    reference: z.string().max(40),
    label: labelSchema,
    edited: z.array(z.enum(EDITABLE_SECTIONS)),
    /** The accepted equipment and expert choices. The lesson above stays the original; the adapted plan is worked out again. */
    applied: picksSchema.nullable().optional(),
  })
  .strict();
export type SavedLesson = z.infer<typeof savedLessonSchema>;

/** Valid records, newest first, and how many could not be read. */
export function readable(records: unknown[]): { lessons: SavedLesson[]; damaged: number } {
  const lessons = records.flatMap((r) => {
    const parsed = savedLessonSchema.safeParse(r);
    return parsed.success ? [parsed.data] : [];
  });
  lessons.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  return { lessons, damaged: records.length - lessons.length };
}

/** A draft that was new when saved is a previously generated one when opened again. */
export function labelWhenReopened(label: LessonLabel): LessonLabel {
  return label.origin === "new_ai_draft" ? { origin: "prior_ai_draft" } : label;
}

const DB = "greenstem";
const STORE = "lessons";

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: "id" });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      // Wait for the whole transaction, so "saved" and "deleted" are true when we say so.
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const saveLesson = (record: SavedLesson) => run("readwrite", (s) => s.put(savedLessonSchema.parse(record)));
export const listLessons = async () => readable(await run<unknown[]>("readonly", (s) => s.getAll()));
export const deleteLesson = (id: string) => run("readwrite", (s) => s.delete(id));
export const clearLessons = () => run("readwrite", (s) => s.clear());
