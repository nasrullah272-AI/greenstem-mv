"use client";

import { useId, useState, type FormEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import AiOfflineNotice from "@/components/offline/AiOfflineNotice";
import { useOffline } from "@/components/offline/useOffline";
import { friendlyError, type FriendlyError } from "@/lib/client-errors";
import { editableFields, setAt, validateSection } from "@/lib/edit";
import { format, type Dictionary, type Lang } from "@/lib/i18n";
import { checkConnection, reportAi } from "@/lib/offline/store";
import type { Lesson } from "@/lib/schema";
import { canRegenerate, INSTRUCTION_MAX, pickSection, type SectionId, type SectionValue } from "@/lib/sections";

type Strings = Dictionary["results"];
type Mode = { id: SectionId; kind: "edit" | "regenerate" } | null;

/** The conflict codes the server may return after regenerating (lib/regenerate.ts). */
export type Conflict = Exclude<keyof Strings["conflicts"], "title" | "dismiss" | "minutes">;

/**
 * Edit or regenerate the sections a tab shows (TICKETS T10; mockup review-teach.html).
 * One section open at a time; everything else in the lesson stays as it is.
 */
export default function SectionTools({
  sections,
  lang,
  t,
  onConflicts,
}: {
  sections: readonly SectionId[];
  lang: Lang;
  t: Strings;
  onConflicts: (codes: Conflict[]) => void;
}) {
  const [mode, setMode] = useState<Mode>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const open = (id: SectionId, kind: "edit" | "regenerate") => {
    setNotice(null);
    setMode(mode?.id === id && mode.kind === kind ? null : { id, kind });
  };
  const done = (message: string) => {
    setMode(null);
    setNotice(message);
  };

  return (
    <section aria-label={t.sectionToolsLabel} className="mb-4 rounded-2xl border border-dashed border-line bg-paper p-3 print:hidden">
      <p className="mb-2 text-xs font-semibold text-muted">{t.sectionToolsLabel}</p>
      <ul className="flex flex-wrap gap-2">
        {sections.map((id, idIndex) => (
          <li key={idIndex} className="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-sm ring-1 ring-line">
            <span className="font-medium">{t.sections[id]}</span>
            <button
              type="button"
              onClick={() => open(id, "edit")}
              aria-expanded={mode?.id === id && mode.kind === "edit"}
              className="min-h-10 rounded px-2 text-brand underline hover:bg-brand-soft"
            >
              {t.edit.button}
            </button>
            {canRegenerate(id) && (
              <button
                type="button"
                onClick={() => open(id, "regenerate")}
                aria-expanded={mode?.id === id && mode.kind === "regenerate"}
                className="min-h-10 rounded px-2 text-brand underline hover:bg-brand-soft"
              >
                {t.regenerate.button}
              </button>
            )}
          </li>
        ))}
      </ul>

      {notice && (
        <p role="status" className="mt-3 rounded-lg bg-brand-soft px-3 py-2 text-sm text-brand">
          {notice}
        </p>
      )}

      {mode?.kind === "edit" && (
        <SectionEditor key={mode.id} id={mode.id} lang={lang} t={t} onDone={() => done(t.edit.saved)} onCancel={() => setMode(null)} />
      )}
      {mode?.kind === "regenerate" && (
        <RegeneratePanel
          key={mode.id}
          id={mode.id}
          lang={lang}
          t={t}
          onDone={(conflicts) => {
            onConflicts(conflicts);
            done(t.regenerate.done);
          }}
          onCancel={() => setMode(null)}
        />
      )}
    </section>
  );
}

/** Every field of one section, checked against the lesson schema before it is saved. */
function SectionEditor({
  id,
  lang,
  t,
  onDone,
  onCancel,
}: {
  id: SectionId;
  lang: Lang;
  t: Strings;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { current, replaceSection } = useLessonState();
  const [draft, setDraft] = useState<SectionValue>(() => (current ? pickSection(current.lesson, id) : {}));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formId = useId();
  if (!current) return null;

  const fields = editableFields(draft, t.edit, lang);

  const save = (e: FormEvent) => {
    e.preventDefault();
    const found = validateSection(id, draft, t.edit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    replaceSection(id, draft, "edited");
    onDone();
  };

  return (
    <form onSubmit={save} className="mt-3 flex flex-col gap-3 rounded-xl border border-line bg-white p-4" noValidate>
      <h3 className="font-semibold">
        {t.edit.title}: {t.sections[id]}
      </h3>
      <p className="text-xs text-muted">{t.edit.hint}</p>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {t.edit.fixErrors}
        </p>
      )}
      {fields.map((f) => {
        const fieldId = `${formId}-${f.key}`;
        const error = errors[f.key];
        return (
          <div key={f.key} className="flex flex-col gap-1">
            <label htmlFor={fieldId} className="text-xs font-semibold text-muted">
              {f.label || t.sections[id]}
            </label>
            {f.kind === "number" ? (
              <input
                id={fieldId}
                type="number"
                inputMode="numeric"
                value={f.value}
                onChange={(e) => setDraft(setAt(draft, f.path, e.target.value === "" ? 0 : Number(e.target.value)))}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${fieldId}-error` : undefined}
                className="w-28 rounded-lg border border-line px-3 py-1.5"
              />
            ) : (
              <textarea
                id={fieldId}
                value={f.value}
                rows={Math.min(6, Math.max(1, Math.ceil(String(f.value).length / 80)))}
                onChange={(e) => setDraft(setAt(draft, f.path, e.target.value))}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${fieldId}-error` : undefined}
                className="rounded-lg border border-line px-3 py-1.5 text-sm"
              />
            )}
            {error && (
              <p id={`${fieldId}-error`} className="text-sm font-medium text-red-700">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:opacity-90">
          {t.edit.save}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 font-semibold text-brand ring-1 ring-line">
          {t.edit.cancel}
        </button>
      </div>
    </form>
  );
}

type RegenerateReply =
  | { sectionId: SectionId; section: SectionValue; sources: Lesson["sources"]; conflicts: string[]; reference: string }
  | { error: unknown };

/** Asks the server for a new version of one section, with an optional instruction. */
function RegeneratePanel({
  id,
  lang,
  t,
  onDone,
  onCancel,
}: {
  id: SectionId;
  lang: Lang;
  t: Strings;
  onDone: (conflicts: Conflict[]) => void;
  onCancel: () => void;
}) {
  const { current, replaceSection } = useLessonState();
  const [instruction, setInstruction] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const offline = useOffline().connection === "offline";
  const fieldId = useId();
  if (!current) return null;
  const wasEdited = current.edited?.includes(id) ?? false;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending || offline) return; // one request at a time; AI needs the internet
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          input: current.input,
          sectionId: id,
          lesson: current.lesson,
          ...(instruction.trim() ? { instruction: instruction.trim() } : {}),
        }),
      });
      const body = (await res.json().catch(() => null)) as RegenerateReply | null;
      if (res.ok && body && "section" in body && body.sectionId === id) {
        replaceSection(id, body.section, "regenerated", body.sources);
        reportAi(current.label.origin === "mock" ? "mock" : "worked");
        // Minutes are checked live on the results page, so they are not repeated here.
        onDone(body.conflicts.filter((c): c is Conflict => c !== "minutes" && c in t.conflicts));
        return;
      }
      if (res.status >= 500) reportAi("failed");
      setError(friendlyError(res.status, body, lang));
    } catch {
      setError({ message: t.regenerateOffline, reference: null });
      void checkConnection();
    }
    setSending(false);
  };

  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-3 rounded-xl border border-line bg-white p-4">
      <h3 className="font-semibold">
        {t.regenerate.title}: {t.sections[id]}
      </h3>
      {offline && <AiOfflineNotice lang={lang} short />}
      {wasEdited && (
        <p role="note" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {t.regenerate.editedWarning}
        </p>
      )}
      <label htmlFor={fieldId} className="text-sm font-semibold">
        {t.regenerate.instruction}
      </label>
      <textarea
        id={fieldId}
        value={instruction}
        maxLength={INSTRUCTION_MAX}
        rows={2}
        onChange={(e) => setInstruction(e.target.value)}
        aria-describedby={`${fieldId}-hint`}
        className="rounded-lg border border-line px-3 py-2 text-sm"
      />
      <p id={`${fieldId}-hint`} className="text-xs text-muted">
        {format(t.regenerate.instructionHint, { max: INSTRUCTION_MAX })} ({instruction.length}/{INSTRUCTION_MAX})
      </p>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {error.message}
          {error.reference && (
            <>
              {" "}
              {t.referenceLabel}: <span className="font-mono">{error.reference}</span>
            </>
          )}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={sending || offline}
          aria-busy={sending}
          className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {sending ? t.regenerate.sending : t.regenerate.submit}
        </button>
        <button type="button" onClick={onCancel} disabled={sending} className="rounded-lg px-4 py-2 font-semibold text-brand ring-1 ring-line">
          {t.regenerate.close}
        </button>
      </div>
    </form>
  );
}
