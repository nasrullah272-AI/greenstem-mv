"use client";

import { useEffect, useState } from "react";
import type { StandardRow, TopicRow } from "@/lib/curriculum-lists";
import type { Lang } from "@/lib/i18n";
import { loadStandards, loadTopics } from "@/lib/offline/lists";
import { useOffline } from "./offline/useOffline";

type Loaded<T> = { key: string; rows: T[] | null };
type Load = "idle" | "loading" | "error";

/** Topics for a form and standards for a topic. Also loads them for choices made on an earlier screen. */
export function useCurriculumLists(form: number | null, topicId: string, lang: Lang) {
  const { connection, pack } = useOffline();
  const source = `${connection}:${pack.active?.version ?? ""}`; // try again when the connection or the pack changes
  const topicKey = form === null ? "" : `${form}:${lang}`;
  const standardKey = form === null || !topicId ? "" : `${form}:${topicId}:${lang}`;
  const [topics, setTopics] = useState<Loaded<TopicRow>>({ key: "", rows: null });
  const [standards, setStandards] = useState<Loaded<StandardRow>>({ key: "", rows: null });

  useEffect(() => {
    if (form === null) return;
    let live = true; // ignores slow answers to an earlier choice
    loadTopics(form, lang).then(
      (rows) => live && setTopics({ key: topicKey, rows }),
      () => live && setTopics((t) => (t.key === topicKey && t.rows ? t : { key: topicKey, rows: null })),
    );
    return () => void (live = false);
  }, [form, lang, topicKey, source]);

  useEffect(() => {
    if (form === null || !topicId) return;
    let live = true;
    loadStandards(form, topicId, lang).then(
      (rows) => live && setStandards({ key: standardKey, rows }),
      () => live && setStandards((s) => (s.key === standardKey && s.rows ? s : { key: standardKey, rows: null })),
    );
    return () => void (live = false);
  }, [form, topicId, lang, standardKey, source]);

  const state = (key: string, l: Loaded<unknown>): Load => (key === "" ? "idle" : l.key !== key ? "loading" : l.rows ? "idle" : "error");
  return {
    topics: topics.key === topicKey ? (topics.rows ?? []) : [],
    standards: standards.key === standardKey ? (standards.rows ?? []) : [],
    topicLoad: state(topicKey, topics),
    standardLoad: state(standardKey, standards),
  };
}
