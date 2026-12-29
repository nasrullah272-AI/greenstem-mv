"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { fileBlob } from "@/lib/runtime";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { toolName, toolPath, TOOLS, type ToolId } from "@/lib/toolkit";

const FAILED = { ms: "Fail tidak dapat dimuat turun. Semak sambungan, atau muat turun kandungan luar talian dahulu.", en: "The file could not be downloaded. Check the connection, or download the offline content first." };

/** Saves a real file. A plain download link would skip the offline copy, so the page reads the file first. */
export function useDownload(lang: Lang) {
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<ToolId | null>(null);
  const save = async (id: ToolId) => {
    setFailed(false);
    try {
      const url = URL.createObjectURL(await fileBlob(toolPath(id, lang)));
      const a = document.createElement("a");
      a.href = url;
      a.download = toolName(id, lang);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setSaved(id);
    } catch {
      setFailed(true);
    }
  };
  return { save, saved, message: failed ? FAILED[lang] : null };
}

export default function Downloads({ lang }: { lang: Lang }) {
  const t = PBD_TEXT[lang];
  const { save, saved, message } = useDownload(lang);
  return (
    <div data-toolkit>
      <ul className="border-t border-line">
        {TOOLS.map((id) => (
          <li key={id} className="border-b border-line">
            <button type="button" onClick={() => void save(id)} className="flex min-h-16 w-full items-center justify-between gap-4 px-1 py-2.5 text-left hover:bg-brand-soft" data-tool={id}>
              <span>
                <span className="block text-lg font-bold">{t.tools[id].name}</span>
                <span className="block text-sm text-muted">{t.tools[id].text}</span>
              </span>
              <span className="shrink-0 font-bold text-leaf">
                <span className="sr-only">{t.get} </span>
                {saved === id && <span aria-hidden="true">✓ </span>}
                PDF
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => void save("instruments")} className="mt-5 min-h-14 w-full bg-teal px-7 text-lg font-bold text-white hover:bg-teal-deep sm:w-auto" data-primary data-tool-main>
        {PLAN_TEXT[lang].measure.open}
      </button>
      {message && <p role="alert" className="mt-3 font-semibold text-red-800">{message}</p>}
    </div>
  );
}
