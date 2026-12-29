"use client";

import { useState } from "react";
import { useLessonState } from "@/components/LessonState";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { saveLesson } from "@/lib/offline/saved";

/** "Save on this device": nothing is kept until the teacher has seen the warning and confirmed. */
export default function SavePanel({ lang }: { lang: Lang }) {
  const t = OFFLINE_TEXT[lang];
  const { current, markSaved, choicesOf } = useLessonState();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!current) return null;
  const { lesson, input, reference, label, edited, savedId, unsaved, fromPack } = current;

  const save = async () => {
    const id = savedId ?? crypto.randomUUID();
    try {
      await saveLesson({ id, savedAt: new Date().toISOString(), lesson, input, reference, label, edited: edited ?? [], applied: choicesOf(reference).applied });
      markSaved(id);
      setAsking(false);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  const status = unsaved ? (savedId ? t.unsavedChanges : t.notSavedYet) : fromPack ? t.fromPack : t.savedNow;

  return (
    <section data-save-panel className="rounded-lg border border-line bg-white p-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="min-w-52 flex-1 text-sm">
          {status}
        </p>
        {(unsaved || !savedId) && !asking && (
          <button type="button" onClick={() => setAsking(true)} className="min-h-11 rounded-lg border-[1.5px] border-brand px-4 py-2 font-semibold text-brand hover:bg-brand-soft">
            {savedId ? t.saveAgain : t.save}
          </button>
        )}
      </div>
      {asking && (
        <div className="mt-3 rounded-lg bg-sun-soft p-4 text-sm text-sun-ink">
          <p>
            <strong>{t.privacyTitle}</strong> {t.privacy}
          </p>
          <p className="mt-2">{t.notOnServer}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={save} className="min-h-11 rounded-lg bg-brand px-4 py-2 font-bold text-white hover:bg-brand-deep">
              {t.saveConfirm}
            </button>
            <button type="button" onClick={() => setAsking(false)} className="min-h-11 rounded-lg bg-white px-4 py-2 font-semibold text-brand ring-1 ring-line">
              {t.cancel}
            </button>
          </div>
        </div>
      )}
      {failed && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {t.savedError}
        </p>
      )}
    </section>
  );
}
