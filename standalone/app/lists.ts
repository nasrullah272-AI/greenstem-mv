/** Stands in for lib/offline/lists.ts: the same lists, read from the file and never requested. */
import pack from "virtual:greenstem-pack";
import type { Lang } from "@/lib/i18n";

const find = (form: number, lang: Lang) => pack.curriculum?.find((c) => c.form === form && c.lang === lang);
export const loadTopics = async (form: number, lang: Lang) => find(form, lang)?.topics ?? [];
export const loadStandards = async (form: number, topicId: string, lang: Lang) => find(form, lang)?.standards[topicId] ?? [];
