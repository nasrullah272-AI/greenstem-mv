"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { clock, DEMO_LESSON, DEMO_SECONDS, DEMO_STEPS, demoInAddress, demoJourney } from "@/lib/demo";
import { format, type Lang } from "@/lib/i18n";
import { DEMO_TEXT } from "@/lib/i18n/demo";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { useJourney } from "./JourneyState";
import { useLessonState } from "./LessonState";
import { useOffline } from "./offline/useOffline";
import { usePreparedLesson } from "./usePreparedLesson";

/** Starts a demonstration or resets it, and moves between its steps. */
export function useDemo(lang: Lang, path: string) {
  const { journey, start } = useJourney();
  const prepared = usePreparedLesson(lang);
  const router = useRouter();
  const go = useCallback(
    (step: number, startedAt: number) => {
      start(demoJourney(step, startedAt));
      const to = DEMO_STEPS[step]!.path;
      const address = `${to}?${lang === "en" ? "lang=en&" : ""}demo=${step + 1}`;
      if (to === path) router.replace(address, { scroll: false });
      else router.push(address);
    },
    [lang, path, router, start],
  );
  const { load } = prepared;
  /** The lesson is put back to its original too, so every start is the same. */
  const begin = useCallback(async (step = 0) => {
    if (await load(DEMO_LESSON)) go(step, Date.now());
  }, [go, load]);
  return { journey, router, start, go, begin, failed: prepared.failed };
}

/** The button in the header. It also resets: starting again always gives the same scenario. */
export function DemoStart({ lang, path }: { lang: Lang; path: string }) {
  const t = DEMO_TEXT[lang];
  const { begin, failed, journey } = useDemo(lang, path);
  const { current } = useLessonState();
  const [asking, setAsking] = useState(false);
  if (journey.demo) return null;
  return (
    <div className="relative hidden sm:block">
      <button type="button" onClick={() => (current?.unsaved ? setAsking(true) : void begin())} className="min-h-11 rounded-full bg-sun px-4 text-sm font-bold text-ink hover:bg-[#ffcb5c]" data-demo-start>
        {t.start}
      </button>
      {(asking || failed) && (
        <div role="alert" className="absolute right-0 top-12 z-40 w-72 rounded-lg border border-line bg-white p-4 text-sm shadow-lg">
          <p>{failed ? t.unavailable : t.unsaved}</p>
          {!failed && (
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => { setAsking(false); void begin(); }} className="min-h-11 rounded-lg bg-brand px-3 font-bold text-white">
                {t.confirm}
              </button>
              <button type="button" onClick={() => setAsking(false)} className="min-h-11 rounded-lg px-3 font-semibold text-brand ring-1 ring-line">
                {t.cancel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** The bar along the bottom while a demonstration runs. Works with a presentation remote (Page Down and Page Up). */
export default function DemoBar({ lang, path }: { lang: Lang; path: string }) {
  const t = DEMO_TEXT[lang];
  const { journey, router, start, go, begin } = useDemo(lang, path);
  const demo = journey.demo;
  const step = demo?.step ?? null;
  const [now, setNow] = useState(0);
  const resumed = useRef(false);
  const packKnown = useOffline().pack.state !== "checking";

  // After a refresh the address still holds the step: rebuild the same scenario and continue.
  // Not before the downloaded content has been looked up, or it would fail without a connection.
  useEffect(() => {
    if (resumed.current || demo || !packKnown) return;
    resumed.current = true;
    const at = demoInAddress(window.location.href);
    if (at !== null) void begin(at);
  }, [demo, begin, packKnown]);

  // Show the right part of the screen as soon as it exists.
  useEffect(() => {
    if (step === null) return;
    const s = DEMO_STEPS[step]!;
    if (s.path !== path) return;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    let clicked = !s.click;
    const show = () => {
      if (!clicked) {
        const tab = document.querySelector<HTMLElement>(s.click!);
        if (tab) {
          tab.click();
          clicked = true;
        }
      }
      const el = clicked ? document.querySelector<HTMLElement>(s.target) : null;
      if (el) {
        // Once more after the page has settled, because lists above may still be filling in.
        el.scrollIntoView({ block: "start" });
        timer = setTimeout(() => el.isConnected && el.scrollIntoView({ block: "start" }), 250);
      } else if (++tries < 100) timer = setTimeout(show, 50);
    };
    timer = setTimeout(show, 30);
    return () => clearTimeout(timer);
  }, [step, path, demo?.startedAt]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-demo", step !== null);
    return () => document.documentElement.removeAttribute("data-demo");
  }, [step]);

  useEffect(() => {
    if (step === null) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const every = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [step]);

  const last = DEMO_STEPS.length - 1;
  useEffect(() => {
    if (!demo) return;
    const onKey = (e: KeyboardEvent) => {
      const by = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : 0;
      if (!by || document.querySelector('[role="dialog"]') || (e.target instanceof HTMLElement && e.target.matches("input, textarea, select"))) return;
      e.preventDefault();
      const to = demo.step + by;
      if (to >= 0 && to <= last) go(to, demo.startedAt);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [demo, go, last]);

  if (!demo) return null;
  /** The class stays loaded; only the guidance ends, also in the address. */
  const exit = () => {
    start({ ...journey, demo: null });
    router.replace(lang === "en" ? `${path}?lang=en` : path, { scroll: false });
  };
  const s = DEMO_STEPS[demo.step]!;
  const button = "min-h-11 rounded-lg px-4 font-bold disabled:opacity-40";
  return (
    <section aria-label={t.label} className="on-dark fixed inset-x-0 bottom-0 z-40 border-t-4 border-sun bg-brand-deep text-white print:hidden" data-demo-bar={demo.step + 1}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3">
        <div className="min-w-60 flex-1" aria-live="polite">
          <p className="text-sm font-semibold text-sun">
            {format(t.step, { n: demo.step + 1, all: DEMO_STEPS.length })} · {JOURNEY_TEXT[lang].bar.stages[s.stage]}
          </p>
          <p className="text-lg font-bold leading-snug">{t.captions[s.id]}</p>
        </div>
        <p className="text-sm tabular-nums text-[#cfe6d4]">
          <span className="sr-only">{t.time} </span>
          {clock(Math.max(0, now - demo.startedAt) / 1000)} / {clock(DEMO_SECONDS)}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={demo.step === 0} onClick={() => go(demo.step - 1, demo.startedAt)} className={`${button} border border-white/40`} data-demo-previous>
            {t.previous}
          </button>
          <button type="button" disabled={demo.step === last} onClick={() => go(demo.step + 1, demo.startedAt)} className={`${button} bg-sun text-ink`} data-demo-next>
            {demo.step === last ? t.end : `${t.next} →`}
          </button>
          <button type="button" onClick={() => void begin()} className={`${button} text-sm underline`} data-demo-restart>
            {t.restart}
          </button>
          <button type="button" onClick={exit} className={`${button} text-sm underline`} data-demo-exit>
            {t.exit}
          </button>
        </div>
      </div>
    </section>
  );
}
