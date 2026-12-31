"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { SHOWCASE_TEXT } from "@/lib/i18n/showcase";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { IDENTITY } from "@/lib/identity";
import { WEEKS } from "@/lib/project";
import { setAddress } from "@/lib/runtime";
import { srcOf } from "@/lib/scenes";
import { clock, DEMO_LESSON, FILMS, ownInAddress, SHOW_LESSON, showcaseJourney, stepFrom, stepInAddress, stepIndex, STEPS, TOTAL_SECONDS, WEEK_OF } from "@/lib/showcase";
import { ACTIONS } from "@/lib/teacher";
import { useJourney } from "../JourneyState";
import LanguageSwitch from "../LanguageSwitch";
import { useLessonState } from "../LessonState";
import StatusBar from "../offline/StatusBar";
import { useOffline } from "../offline/useOffline";
import { LeafMark } from "../SiteHeader";
import ConnectPanel from "../teacher/ConnectPanel";
import { usePreparedLesson } from "../usePreparedLesson";
import Tagline from "../Tagline";
import Film from "./Film";
import { AccessPanel, CreatePanel, FairnessPanel, MeasurePanel, ProgrammePanel, StartPanel } from "./Panels";

const LAST = STEPS.length - 1;
/** The proposal that the story follows. A viewer may choose another; "Next" always goes on. */
const STORY = { organisation: "st", opportunity: "st-expert" };

/** Three minutes, one teacher's day (V3.1). "Next" does what the teacher's own button on the screen does. */
export default function Showcase({ lang }: { lang: Lang }) {
  const t = SHOWCASE_TEXT[lang];
  const { journey, start } = useJourney();
  const { current } = useLessonState();
  const { load, failed } = usePreparedLesson(lang);
  const router = useRouter();
  const packKnown = useOffline().pack.state !== "checking";
  const [asking, setAsking] = useState(false);
  const [now, setNow] = useState(0);
  const demo = journey.demo;
  const at = demo?.step ?? null;

  const go = useCallback(
    (step: number, startedAt: number, own = false) => {
      start(showcaseJourney(step, startedAt, own));
      // Only the address changes. A page move would ask the server, and offline that is slow or reloads.
      setAddress(`/showcase?${lang === "en" ? "lang=en&" : ""}step=${step + 1}${own ? "&own=1" : ""}`);
      window.scrollTo(0, 0);
    },
    [lang, start],
  );
  /** The lesson goes back to its original too, so every start is the same. */
  const begin = useCallback(
    async (step = 0, own = false) => {
      if (await load(own ? DEMO_LESSON : SHOW_LESSON)) go(step, Date.now(), own);
    },
    [go, load],
  );
  /** Another step. The lesson changes only when the way in does. */
  const move = useCallback(
    async (to: { step: number; own: boolean } | null) => {
      if (to && demo && (to.own === demo.own || (await load(to.own ? DEMO_LESSON : SHOW_LESSON)))) go(to.step, demo.startedAt, to.own);
    },
    [demo, go, load],
  );

  // After a refresh the address still holds the step. Wait until the downloaded content has been
  // looked up, or the lesson could not be found without a connection.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current || demo || !packKnown) return;
    resumed.current = true;
    const step = stepInAddress(window.location.href);
    if (step !== null) void begin(step, ownInAddress(window.location.href));
  }, [demo, begin, packKnown]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-showcase", true);
    return () => document.documentElement.removeAttribute("data-showcase");
  }, []);

  const running = at !== null;
  useEffect(() => {
    if (!running) return;
    const first = setTimeout(() => setNow(Date.now()), 0);
    const every = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [running]);

  // Presentation remotes send Page Down and Page Up. Arrow keys are left to the controls that use them.
  useEffect(() => {
    if (!demo) return;
    const onKey = (e: KeyboardEvent) => {
      const by = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : 0;
      if (!by || (e.target instanceof HTMLElement && e.target.matches("textarea, select, input:not([type=checkbox])"))) return;
      e.preventDefault();
      void move(stepFrom(demo.step, by, demo.own));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [demo, move]);

  const home = lang === "en" ? "/?lang=en" : "/";
  const exit = () => {
    start({ ...journey, demo: null });
    router.push(home);
  };
  /** Leaves the showcase for the Access page, with the same invented class. Back returns to this step. */
  const toBorrow = () => {
    start({ ...journey, step: 0, demo: null });
    router.push(`/kit${lang === "en" ? "?lang=en" : ""}#borrow`);
  };

  if (!demo || !current || at === null)
    return (
      <Frame lang={lang} path="/showcase">
        <Cover lang={lang}>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => (current?.unsaved ? setAsking(true) : void begin())} className="min-h-14 bg-white px-7 text-xl font-bold text-brand hover:bg-brand-soft" data-showcase-start>
              {t.start}
            </button>
            <Link href={home} className="inline-flex min-h-12 items-center font-semibold text-white underline">
              {t.exit}
            </Link>
          </div>
          {(asking || failed) && (
            <div role="alert" className="mt-5 max-w-lg bg-white p-4 text-ink">
              <p>{failed ? t.unavailable : t.unsaved}</p>
              {!failed && (
                <div className="mt-3 flex gap-3">
                  <button type="button" onClick={() => { setAsking(false); void begin(); }} className="min-h-11 bg-teal px-4 font-bold text-white">
                    {t.confirm}
                  </button>
                  <button type="button" onClick={() => setAsking(false)} className="min-h-11 border border-brand px-4 font-semibold text-brand">
                    {t.cancel}
                  </button>
                </div>
              )}
            </div>
          )}
        </Cover>
      </Frame>
    );

  const step = STEPS[at]!;
  const next = () => void move(stepFrom(at, 1, demo.own));
  const has = (id: Parameters<typeof stepIndex>[0]) => at >= stepIndex(id);
  const early = step.id === "start" ? t.begin : step.id === "programme" ? t.programme : null;
  const film = FILMS[step.id];
  const week = WEEK_OF[step.id];
  const button = "min-h-11 px-3 font-bold sm:px-5 disabled:opacity-40";
  return (
    <Frame lang={lang} path={`/showcase?step=${at + 1}${demo.own ? "&own=1" : ""}`}>
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none" data-step={step.id} data-part={step.part}>
        {step.part === "open" && <Opening lang={lang} />}
        {step.part === "close" && <Closing lang={lang} />}
        {step.part !== "open" && step.part !== "close" && (
          <div className="grid flex-1 grid-cols-[minmax(0,1fr)] items-start gap-x-11 gap-y-6 px-6 py-6 lg:py-4 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:px-12">
            <div>
              {step.part !== "fairness" && (
                <>
                  <p className="font-bold text-leaf" data-now-week={week}>
                    {TEACHER_TEXT[lang].actions[step.part].word}
                    {week && ` · ${format(PROJECT_TEXT[lang].week, { n: WEEKS.findIndex((w) => w.id === week) + 1 })}: ${PROJECT_TEXT[lang].weeks[week].name}`}
                  </p>
                  <h1 className="mt-1 text-[2.5rem] leading-[1.08]">{early ? early.headline : t.parts[step.part].headline}</h1>
                  <p className="mb-4 mt-2 text-lg text-muted">{early ? early.benefit : t.parts[step.part].benefit}</p>
                </>
              )}
              {step.id === "offline" && (
                <>
                  <h1 className="text-[2.5rem] leading-[1.08]">{t.now.offline}</h1>
                  <p className="mb-4 mt-2 text-lg font-semibold leading-snug" data-fairness-message>
                    {t.fairness.message}
                  </p>
                </>
              )}
              {film && <Film lang={lang} scenes={film} />}
            </div>
            {step.id === "start" && <StartPanel lang={lang} onOwn={() => void move({ step: stepIndex("roadmap"), own: true })} onProgramme={next} />}
            {step.id === "programme" && <ProgrammePanel lang={lang} onIntegrate={next} />}
            {step.part === "create" && !early && <CreatePanel lang={lang} own={demo.own} ready={has("lesson")} onPrepare={next} />}
            {step.part === "access" && <AccessPanel lang={lang} requested={has("request")} onRequest={next} onBorrow={toBorrow} />}
            {step.part === "connect" && <Connect key={step.id} lang={lang} told={has("together")} onTold={next} />}
            {step.part === "measure" && <MeasurePanel lang={lang} seen={step.id === "profile"} onSeen={next} />}
            {step.part === "fairness" && <FairnessPanel lang={lang} open={has("offline")} />}
          </div>
        )}
      </main>
      <section aria-label={t.title} className="on-dark sticky bottom-0 z-30 bg-ink text-white" data-showcase-bar={at + 1}>
        <div aria-hidden="true" className="h-1 bg-white/15">
          <div className="h-full bg-teal transition-[width] duration-500" style={{ width: `${((at + 1) / STEPS.length) * 100}%` }} />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2 lg:px-12">
          <p aria-live="polite" className="min-w-52 flex-1 text-lg font-bold">
            {t.now[step.id]}
          </p>
          <p className="text-sm tabular-nums text-[#c9d8d3]">
            {format(t.step, { n: at + 1, all: STEPS.length })} · <span className="sr-only">{t.time} </span>
            {clock(Math.max(0, now - demo.startedAt) / 1000)} / {clock(TOTAL_SECONDS)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exit} className={`${button} text-sm font-semibold underline`} data-exit>
              {t.exit}
            </button>
            <button type="button" onClick={() => void begin()} className={`${button} text-sm font-semibold underline`} data-restart>
              {t.restart}
            </button>
            <button type="button" disabled={at === 0} onClick={() => void move(stepFrom(at, -1, demo.own))} className={`${button} border border-white/50`} data-previous>
              {t.previous}
            </button>
            <button type="button" disabled={at === LAST} onClick={next} className={`${button} bg-white text-brand`} data-next>
              {at === LAST ? t.end : `${t.next} →`}
            </button>
          </div>
        </div>
      </section>
    </Frame>
  );
}

/** One slim header: whose product it is, the real connection, and the language. */
function Frame({ lang, path, children }: { lang: Lang; path: string; children: React.ReactNode }) {
  const other = (l: Lang) => (l === "en" ? path.replace("?", "?lang=en&") : path);
  return (
    <div className="flex min-h-screen flex-col bg-white" lang={lang}>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-6 py-2 lg:px-12">
        <div className="flex items-center gap-2.5">
          <LeafMark />
          <p className="leading-tight">
            <span className="block text-xl font-bold tracking-tight">{IDENTITY.brand}</span>
            <span className="block text-xs text-muted">{IDENTITY.status}</span>
          </p>
        </div>
        <div className="flex items-center gap-5">
          <StatusBar lang={lang} />
          {path.includes("?") ? (
            <nav aria-label="Bahasa / Language" className="flex border border-brand bg-white">
              {(["ms", "en"] as const).map((l) => (
                <Link key={l} href={other(l)} hrefLang={l} aria-current={l === lang ? "true" : undefined} replace className={`flex min-h-10 items-center px-3 text-sm font-semibold ${l === lang ? "bg-brand text-white" : "text-ink hover:bg-brand-soft"}`}>
                  {l === "ms" ? "BM" : "EN"}
                </Link>
              ))}
            </nav>
          ) : (
            <LanguageSwitch lang={lang} path={path} label="Bahasa / Language" />
          )}
        </div>
      </header>
      {children}
    </div>
  );
}

/** The opening and closing photograph, with words on solid Forest so that they are always readable. */
function Cover({ lang, title, children }: { lang: Lang; title?: string; children?: React.ReactNode }) {
  const t = SHOWCASE_TEXT[lang];
  return (
    <div className="on-dark grid flex-1 bg-brand text-white lg:grid-cols-[5fr_6fr]">
      <div className="flex flex-col justify-center gap-5 px-6 py-10 lg:px-12">
        <h1 className="text-[2.75rem] leading-[1.08]">{title ?? t.title}</h1>
        {!title && <p className="text-2xl text-[#e4ece9]">{t.subtitle}</p>}
        <Tagline className="text-xl" />
        {children}
      </div>
      <div className="relative min-h-72 overflow-hidden">
        <div className="film-0 absolute inset-0">
          <Image src={srcOf("hero")} alt={TEACHER_TEXT[lang].scenes.hero.alt} fill priority sizes="(min-width: 64rem) 55vw, 100vw" className="object-cover object-[80%_center]" />
        </div>
        <p className="absolute bottom-0 right-0 bg-ink/80 px-3 py-1.5 text-sm">{TEACHER_TEXT[lang].illustration}</p>
      </div>
    </div>
  );
}

function Opening({ lang }: { lang: Lang }) {
  const w = TEACHER_TEXT[lang];
  return (
    <>
      <Cover lang={lang} />
      <ul className="grid gap-x-8 gap-y-3 px-6 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-12" data-pillars>
        {ACTIONS.map((a) => (
          <li key={a.id} className="border-t-4 border-teal pt-2.5">
            <p className="font-bold text-leaf">{w.actions[a.id].word}</p>
            <p className="text-xl font-bold leading-snug">{w.actions[a.id].name}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
const Closing = ({ lang }: { lang: Lang }) => <Cover lang={lang} title={SHOWCASE_TEXT[lang].close} />;

/** The same panel as the workspace. The story opens one proposal; a viewer can choose any other. */
function Connect({ lang, told, onTold }: { lang: Lang; told: boolean; onTold: () => void }) {
  const { journey } = useJourney();
  const [organisation, setOrganisation] = useState<string | null>(told ? STORY.organisation : null);
  const [opportunity, setOpportunity] = useState<string | null>(told ? STORY.opportunity : null);
  return (
    <ConnectPanel
      brief
      note={told ? SHOWCASE_TEXT[lang].adapts : undefined}
      lang={lang}
      need="cooling"
      classInfo={journey.classInfo}
      organisation={organisation}
      opportunity={opportunity}
      onOrganisation={(o) => {
        setOrganisation(o.id);
        setOpportunity(null);
      }}
      onOpportunity={(p) => {
        if (!told && organisation === STORY.organisation && p.id === STORY.opportunity) onTold();
        else setOpportunity(p.id);
      }}
    />
  );
}
