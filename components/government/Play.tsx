"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";

/** Moves one assumption from end to end by itself, about six seconds, so that a room can watch the graph and the reading change. */
export default function Play({ lang, from, to, step, onChange }: { lang: Lang; from: number; to: number; step: number; onChange: (n: number) => void }) {
  const t = WORKSPACE_TEXT[lang].whatif;
  const [at, setAt] = useState<number | null>(null);
  const steps = Math.round(Math.abs(to - from) / step);
  const frames = Math.min(steps, 40);
  useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => {
      if (at >= frames) return setAt(null);
      onChange(from + Math.sign(to - from) * Math.round((steps * (at + 1)) / frames) * step);
      setAt(at + 1);
    }, 6000 / frames);
    return () => clearTimeout(timer);
  }, [at, frames, from, onChange, step, steps, to]);
  return (
    <button type="button" aria-pressed={at !== null} onClick={() => {
      if (at !== null) return setAt(null);
      onChange(from);
      setAt(0);
    }} className="mr-5 min-h-11 border-2 border-teal px-5 font-bold text-leaf hover:bg-brand-soft" data-play={at !== null}>
      {at !== null ? `❚❚ ${t.stop}` : `▶ ${t.play}`}
    </button>
  );
}
