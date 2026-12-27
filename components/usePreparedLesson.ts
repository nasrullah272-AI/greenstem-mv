"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { exemplarLabel } from "@/lib/labels";
import { PACK_URL } from "@/lib/offline/config";
import { packSchema, type OfflinePack } from "@/lib/offline/pack";
import { useLessonState } from "./LessonState";
import { useOffline } from "./offline/useOffline";

/**
 * Opens a ready-made lesson by its ID: from the downloaded content, or from the website's own
 * list. Production lists none until a reviewed lesson on validated curriculum exists.
 */
export function usePreparedLesson(lang: Lang) {
  const { pack } = useOffline();
  const { setCurrent } = useLessonState();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function open(id: string) {
    setFailed(false);
    const find = (p: OfflinePack | null) => p?.lessons.find((l) => l.exemplar.id === id);
    let found = find(pack.active);
    if (!found) {
      try {
        found = find(packSchema.parse(await (await fetch(PACK_URL, { cache: "no-store" })).json()));
      } catch {
        // unreachable: the message below explains what to do
      }
    }
    if (!found) return setFailed(true);
    const { exemplar, input } = found;
    setCurrent({ lesson: exemplar.lesson, input, reference: exemplar.id, label: exemplarLabel(exemplar), unsaved: false, fromPack: true });
    router.push(lang === "en" ? "/results?lang=en" : "/results");
  }
  return { open, failed };
}
