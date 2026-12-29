"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useLessonState, type CurrentLesson } from "@/components/LessonState";
import { Badge, Card } from "@/components/results/ui";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { exemplarLabel, lessonLabelText, type LessonLabel } from "@/lib/labels";
import { clearLessons, deleteLesson, labelWhenReopened, listLessons, type SavedLesson } from "@/lib/offline/saved";
import { downloadPack, removePack } from "@/lib/offline/store";
import { useOffline } from "./useOffline";

const primary = "min-h-11 rounded-lg bg-brand px-4 py-2 font-bold text-white hover:bg-brand-deep disabled:opacity-50";
const secondary = "min-h-11 rounded-lg border-[1.5px] border-brand bg-white px-4 py-2 font-semibold text-brand hover:bg-brand-soft disabled:opacity-50";

export default function OfflineCentre({ lang }: { lang: Lang }) {
  const t = OFFLINE_TEXT[lang];
  const r = dictionary(lang).results;
  const { connection, ai, pack } = useOffline();
  const { setCurrent } = useLessonState();
  const router = useRouter();
  const [saved, setSaved] = useState<{ lessons: SavedLesson[]; damaged: number } | "error" | null>(null);
  const [confirming, setConfirming] = useState<string | "all" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const date = (iso: string) => new Date(iso).toLocaleString(lang === "en" ? "en-MY" : "ms-MY", { dateStyle: "medium", timeStyle: "short" });

  const load = useCallback(() => listLessons().then(setSaved, () => setSaved("error")), []);
  useEffect(() => void load(), [load]);

  const open = (lesson: CurrentLesson, applied?: SavedLesson["applied"]) => {
    setCurrent(lesson, "lesson", applied);
    router.push(lang === "en" ? "/results?lang=en" : "/results");
  };
  const remove = async (id: string | "all") => {
    try {
      await (id === "all" ? clearLessons() : deleteLesson(id));
      setNotice(id === "all" ? t.cleared : t.deleted);
    } catch {
      setSaved("error");
    }
    setConfirming(null);
    await load();
  };

  const lessonRow = (key: string, title: string, label: LessonLabel, status: "sample" | "validated", detail: string, actions: ReactNode) => (
    <li key={key} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-0">
      <div className="min-w-52 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted">{detail}</p>
        <p className="mt-1 flex flex-wrap gap-2">
          <Badge tone="sample">{lessonLabelText(label, r).badge}</Badge>
          <Badge tone="sample">{r.records[status].badge}</Badge>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </li>
  );
  const confirmBox = (text: string, id: string | "all") => (
    <div role="alertdialog" aria-label={text} className="w-full rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
      <p>{text}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" autoFocus onClick={() => remove(id)} className="min-h-11 rounded-lg bg-[#b3261e] px-4 py-2 font-bold text-white">
          {t.confirm}
        </button>
        <button type="button" onClick={() => setConfirming(null)} className={secondary}>
          {t.cancel}
        </button>
      </div>
    </div>
  );

  const downloading = pack.state === "downloading";
  const needsDownload = pack.state === "none" || pack.updateAvailable || pack.failed;
  const ready = pack.active;

  return (
    <div className="mt-6 grid grid-cols-1 gap-5">
      <Card title={t.statusTitle}>
        <dl className="grid gap-4 md:grid-cols-3">
          <div>
            <dt className="text-sm font-semibold text-muted">{t.connectionLabel}</dt>
            <dd>
              <strong>{t.connection[connection]}.</strong> {t.connectionText[connection]}
            </dd>
          </div>
          <div data-pack-detail={pack.state}>
            <dt className="text-sm font-semibold text-muted">{t.packLabel}</dt>
            <dd>
              {pack.state === "unsupported" && t.unsupportedText}
              {pack.state === "none" && t.noneText}
              {pack.state === "checking" && t.connectionText.checking}
              {downloading && (pack.progress ? format(t.progress, pack.progress) : t.packShort.downloading)}
              {pack.state === "ready" && ready && format(t.readyText, { version: ready.version, date: date(ready.builtAt) })}
            </dd>
          </div>
          <div data-ai={connection === "offline" ? "offline" : ai}>
            <dt className="text-sm font-semibold text-muted">{t.aiLabel}</dt>
            <dd>{t.aiText[connection === "offline" ? "offline" : ai]}</dd>
          </div>
        </dl>

        {pack.state === "ready" && pack.updateAvailable && !pack.failed && <p className="mt-4 rounded-lg bg-brand-soft p-3 text-sm">{t.updateText}</p>}
        {pack.failed && (
          <p role="alert" data-pack-failed className="mt-4 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
            {ready ? t.failedKept : t.failedNone}
          </p>
        )}
        {pack.state !== "unsupported" && (
          <div className="mt-4 flex flex-wrap gap-2">
            {(needsDownload || downloading) && (
              <button type="button" data-download-pack onClick={() => void downloadPack()} disabled={downloading || connection !== "online"} className={primary}>
                {pack.failed ? t.retry : pack.updateAvailable ? t.update : t.download}
              </button>
            )}
            {pack.state === "ready" && (
              <button type="button" onClick={() => void removePack()} className={secondary}>
                {t.remove}
              </button>
            )}
          </div>
        )}
        <p className="mt-3 text-sm text-muted">{t.installHint}</p>
      </Card>

      <Card title={t.readyLessons}>
        {!ready && <p className="text-sm">{t.downloadFirst}</p>}
        {ready && ready.lessons.length === 0 && <p className="text-sm">{t.noReadyLessons}</p>}
        {ready && ready.lessons.length > 0 && (
          <ul data-ready-lessons>
            {ready.lessons.map(({ exemplar, input }) => {
              const label = exemplarLabel(exemplar);
              const { lesson } = exemplar;
              return lessonRow(exemplar.id, lesson.title, label, lesson.curriculum.validationStatus, `${r.form} ${input.form} · ${input.durationMinutes} ${r.minutes}`,
                <button type="button" className={primary} aria-label={`${t.open}: ${lesson.title}`} onClick={() => open({ lesson, input, reference: exemplar.id, label, unsaved: false, fromPack: true })}>
                  {t.open}
                </button>,
              );
            })}
          </ul>
        )}
      </Card>

      <Card title={t.savedTitle}>
        <p className="rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
          <strong>{t.privacyTitle}</strong> {t.privacy}
        </p>
        <p className="mt-3 text-sm text-muted">{t.notOnServer}</p>
        <p role="status" className="mt-2 text-sm font-semibold text-brand">
          {notice}
        </p>
        {saved === "error" && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {t.savedError}
          </p>
        )}
        {saved && saved !== "error" && (
          <>
            {saved.lessons.length === 0 && saved.damaged === 0 && <p className="mt-2 text-sm">{t.savedEmpty}</p>}
            {saved.damaged > 0 && <p className="mt-2 text-sm">{format(t.damaged, { count: saved.damaged })}</p>}
            <ul data-saved-lessons className="mt-2">
              {saved.lessons.map((s) =>
                lessonRow(s.id, s.lesson.title, labelWhenReopened(s.label), s.lesson.curriculum.validationStatus, `${r.form} ${s.input.form} · ${format(t.savedAt, { date: date(s.savedAt) })}`,
                  confirming === s.id ? (
                    confirmBox(format(t.deleteConfirm, { title: s.lesson.title }), s.id)
                  ) : (
                    <>
                      <button
                        type="button"
                        className={primary}
                        aria-label={`${t.open}: ${s.lesson.title}`}
                        onClick={() => open({ lesson: s.lesson, input: s.input, reference: s.reference, label: labelWhenReopened(s.label), edited: s.edited, savedId: s.id, unsaved: false }, s.applied ?? null)}
                      >
                        {t.open}
                      </button>
                      <button type="button" className={secondary} aria-label={`${t.delete}: ${s.lesson.title}`} onClick={() => setConfirming(s.id)}>
                        {t.delete}
                      </button>
                    </>
                  ),
                ),
              )}
            </ul>
            {(saved.lessons.length > 0 || saved.damaged > 0) &&
              (confirming === "all" ? (
                confirmBox(t.clearConfirm, "all")
              ) : (
                <button type="button" data-clear-all className={`${secondary} mt-3`} onClick={() => setConfirming("all")}>
                  {t.clear}
                </button>
              ))}
          </>
        )}
      </Card>

      <Card title={t.whatTitle}>
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          {([[t.worksTitle, t.works], [t.needsTitle, t.needs]] as const).map(([title, items]) => (
            <div key={title}>
              <h3 className="font-semibold">{title}</h3>
              <ul className="mt-1 list-disc pl-5">
                {items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
