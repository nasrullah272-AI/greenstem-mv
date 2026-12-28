"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { srcOf, type SceneId } from "@/lib/scenes";
import type { ActionId } from "@/lib/teacher";

/** One local photograph for each pillar. The first is the hero that was always here. */
const REEL = [
  { id: "hero", word: "create", at: "object-[60%_35%]" },
  { id: "access-3", word: "access", at: "object-center" },
  { id: "connect-2", word: "connect", at: "object-center" },
  { id: "measure-1", word: "measure", at: "object-center" },
] as const satisfies readonly { id: SceneId; word: ActionId; at: string }[];
const SECONDS_EACH = 7;

const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (tell: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
};
/** Still when the device asks for less motion or less data, and until the page is running. */
const isStill = () => window.matchMedia(QUERY).matches || Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * The homepage photograph, moving slowly: a gentle zoom and a cross-fade, four pictures, seven seconds each. The words
 * and buttons beside it never move. A picture is shown only once it has loaded, so a slow or lost connection leaves the
 * first photograph in place. Anyone can pause it.
 */
export default function HeroFilm({ lang }: { lang: Lang }) {
  const t = TEACHER_TEXT[lang];
  const still = useSyncExternalStore(watch, isStill, () => true);
  const [at, setAt] = useState(0);
  const [before, setBefore] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState<readonly string[]>([]);
  const next = (at + 1) % REEL.length;
  const ready = next === 0 || loaded.includes(REEL[next]!.id);
  const running = !still && !paused;
  useEffect(() => {
    if (!running || !ready) return;
    const timer = setTimeout(() => {
      setBefore(at);
      setAt(next);
    }, SECONDS_EACH * 1000);
    return () => clearTimeout(timer);
  }, [running, ready, at, next]);
  const shown = still ? 0 : at;
  return (
    <div className="relative h-40 overflow-hidden bg-brand sm:h-56 lg:order-last lg:h-auto" data-hero={still ? "still" : paused ? "paused" : "moving"} data-hero-at={shown}>
      {REEL.map((x, i) => {
        // The next photograph is fetched only when its turn is near.
        if (i > 0 && (still || (i !== shown && i !== next && i !== before && !loaded.includes(x.id)))) return null;
        return (
          <div key={x.id} aria-hidden={i !== shown} className="absolute inset-0 transition-opacity duration-[1200ms]" style={{ opacity: i === shown ? 1 : 0 }}>
            <div className={`absolute inset-0 ${!still && (i === shown || i === before) ? `hero-${i % 2}` : ""}`} style={{ animationPlayState: paused ? "paused" : "running" }}>
              <Image src={srcOf(x.id)} alt={t.scenes[x.id].alt} fill priority={i === 0} sizes="(min-width: 64rem) 50vw, 100vw" className={`object-cover ${x.at}`} onLoad={() => setLoaded((l) => (l.includes(x.id) ? l : [...l, x.id]))} />
            </div>
          </div>
        );
      })}
      {!still && (
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? t.motion.play : t.motion.pause} className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center bg-ink/80 text-white hover:bg-ink" data-hero-pause>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">{paused ? <path d="M4 2l12 7-12 7z" /> : <path d="M3 2h4v14H3zM11 2h4v14h-4z" />}</svg>
        </button>
      )}
      {!still && <p aria-hidden="true" className="absolute bottom-3 left-3 bg-ink/80 px-3 py-1.5 font-display font-semibold tracking-wide text-white">{t.actions[REEL[shown]!.word].word}</p>}
    </div>
  );
}
