/** Loads the topic and standard lists for a screen, online or offline. */
import type { StandardRow, TopicRow } from "../curriculum-lists";
import type { Lang } from "../i18n";
import { getOfflineState } from "./store";

/** From the website; if it cannot be reached, from the downloaded offline content. */
async function get<T>(url: string, stored: () => T | undefined): Promise<T> {
  try {
    const res = await fetch(url);
    if (res.ok) return (await res.json()) as T;
  } catch {
    // unreachable: use the downloaded copy below
  }
  const copy = stored();
  if (!copy) throw new Error("list not available");
  return copy;
}
const inPack = (form: number, lang: Lang) => getOfflineState().pack.active?.curriculum?.find((c) => c.form === form && c.lang === lang);

export const loadTopics = async (form: number, lang: Lang) =>
  (await get<{ topics: TopicRow[] }>(`/api/curriculum?form=${form}&lang=${lang}`, () => inPack(form, lang))).topics;

export const loadStandards = async (form: number, topicId: string, lang: Lang) =>
  (
    await get<{ standards: StandardRow[] }>(`/api/curriculum?form=${form}&topic=${encodeURIComponent(topicId)}&lang=${lang}`, () => {
      const standards = inPack(form, lang)?.standards[topicId];
      return standards && { standards };
    })
  ).standards;
