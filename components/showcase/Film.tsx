"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { SHOWCASE_TEXT } from "@/lib/i18n/showcase";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { srcOf, type SceneId } from "@/lib/scenes";
import { noteOf } from "../Photo";

const SECONDS_EACH = 2.6;

/**
 * What could happen beyond the screen: a few photographs that play once, cross-fading and drifting
 * slowly. Always labelled as an illustration. It can be skipped, and a device that asks for less
 * motion sees the last photograph at once.
 */
export default function Film({ lang, scenes, className = "" }: { lang: Lang; scenes: readonly SceneId[]; className?: string }) {
  const [run, setRun] = useState(0);
  return <Reel key={`${scenes.join()}-${run}`} lang={lang} scenes={scenes} className={className} onReplay={() => setRun((n) => n + 1)} />;
}

function Reel({ lang, scenes, className, onReplay }: { lang: Lang; scenes: readonly SceneId[]; className: string; onReplay: () => void }) {
  const t = SHOWCASE_TEXT[lang];
  const w = TEACHER_TEXT[lang].scenes;
  const last = scenes.length - 1;
  const [at, setAt] = useState(0);
  const done = at >= last;
  useEffect(() => {
    if (done) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setAt(still ? last : at + 1), still ? 0 : SECONDS_EACH * 1000);
    return () => clearTimeout(timer);
  }, [at, done, last]);

  return (
    <figure className={`scene-in m-0 ${className}`} data-film={scenes.join(" ")} data-frame={at}>
      <div className="relative aspect-[3/2] overflow-hidden bg-brand">
        {scenes.map((id, i) => (
          <div key={id} aria-hidden={i !== at} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === at ? 1 : 0 }}>
            <div className={`absolute inset-0 ${i <= at ? `film-${i % 2}` : ""}`}>
              <Image src={srcOf(id)} alt={w[id].alt} fill sizes="(min-width: 64rem) 36vw, 100vw" className="object-cover" />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="flex items-start justify-between gap-3 pt-2.5">
        <span className="text-sm leading-snug">
          <strong className="block text-base">{w[scenes[at]!].caption}</strong>
          <span className="text-muted">{noteOf(lang, scenes)}</span>
        </span>
        {scenes.length > 1 && (
          <button type="button" onClick={() => (done ? onReplay() : setAt(last))} className="min-h-11 shrink-0 border border-brand px-3 text-sm font-semibold text-brand hover:bg-brand-soft" data-film-control>
            {done ? t.play : t.skip}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
