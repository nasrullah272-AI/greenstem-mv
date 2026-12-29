"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { exemplarLabel } from "@/lib/labels";
import { PACK_URL } from "@/lib/offline/config";
import { packSchema, type OfflinePack } from "@/lib/offline/pack";
import { useLessonState, type CurrentLesson } from "./LessonState";
import { useOffline } from "./offline/useOffline";

/**
 * Opens a ready-made lesson by its ID: from the downloaded content, or from the website's own
 * list. Production lists none until a reviewed lesson on validated curriculum exists.
 */
export function usePreparedLesson(lang: Lang) {
  const { pack } = useOffline();
  const { current, setCurrent, setPlan } = useLessonState();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  /** Reads a prepared lesson without opening it. */
  const find = useCallback(async (id: string): Promise<CurrentLesson | null> => {
    const from = (p: OfflinePack | null) => p?.lessons.find((l) => l.exemplar.id === id);
    let found = from(pack.active);
    if (!found) {
      try {
        found = from(packSchema.parse(await (await fetch(PACK_URL, { cache: "no-store" })).json()));
      } catch {
        // unreachable: the caller explains what to do
      }
    }
    if (!found) return null;
    const { exemplar, input } = found;
    return { lesson: exemplar.lesson, input, reference: exemplar.id, label: exemplarLabel(exemplar), unsaved: false, fromPack: true };
  }, [pack.active]);
  /** Makes the lesson the open plan, without leaving the screen. A lesson that is already open keeps its edits and choices. */
  async function load(id: string) {
    setFailed(false);
    if (current?.reference === id) {
      setPlan("lesson");
      return true;
    }
    const lesson = await find(id);
    if (lesson) setCurrent(lesson);
    else setFailed(true);
    return lesson !== null;
  }
  async function open(id: string) {
    if (await load(id)) router.push(lang === "en" ? "/results?lang=en" : "/results");
  }
  return { open, load, find, failed };
}
