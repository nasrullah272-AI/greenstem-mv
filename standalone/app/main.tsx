/**
 * The whole journey as one file (T19). The screens are the website's own components; only
 * navigation, pictures and the parts that need the website are replaced (see build.mjs).
 */
import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { z } from "zod";
import Decide from "@/components/Decide";
import { useDemo } from "@/components/DemoBar";
import { JourneyStateProvider } from "@/components/JourneyState";
import LessonForm from "@/components/LessonForm";
import { LessonStateProvider } from "@/components/LessonState";
import Measure from "@/components/Measure";
import Mobilise from "@/components/Mobilise";
import ReadinessForm from "@/components/ReadinessForm";
import ResultsView from "@/components/results/ResultsView";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { usePreparedLesson } from "@/components/usePreparedLesson";
import { CONFIG } from "@/lib/config";
import { DEMO_LESSON } from "@/lib/demo";
import { dictionary, parseLang, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { STAGES } from "@/lib/journey";
import pack from "virtual:greenstem-pack";
import Link, { goTo, useRoute } from "./router";
import { APP_TEXT } from "./text";

z.config({ jitless: true }); // the page's own policy forbids code made at run time

const limits = { min: CONFIG.durationMinutes.min, max: CONFIG.durationMinutes.max, defaultMinutes: CONFIG.durationMinutes.default };
const withLang = (path: string, lang: Lang) => {
  const [page, anchor] = path.split("#");
  return `${page}${lang === "en" ? "?lang=en" : ""}${anchor ? `#${anchor}` : ""}`;
};

function Home({ lang }: { lang: Lang }) {
  const t = APP_TEXT[lang];
  const j = JOURNEY_TEXT[lang];
  const { begin } = useDemo(lang, "/");
  const prepared = usePreparedLesson(lang);
  return (
    <div className="flex flex-col gap-8">
      <section className="on-dark rounded-lg bg-brand p-8 text-white sm:p-12">
        <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-[#e3f1e6]">{t.intro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => void begin()} className="min-h-14 rounded-lg bg-sun px-7 text-lg font-bold text-ink" data-home-demo>
            {t.start}
          </button>
          <button type="button" onClick={() => void prepared.open(DEMO_LESSON)} className="min-h-14 rounded-lg border border-white/45 px-6 text-lg font-semibold text-white" data-home-lesson>
            {t.lesson}
          </button>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-bold">{t.stagesTitle}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((s, i) => (
            <li key={s.id}>
              <Link href={withLang(s.path, lang)} className="flex min-h-16 items-center gap-3 rounded-lg border border-line bg-white p-4 text-lg font-bold text-ink hover:bg-brand-soft">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-base text-white">{i + 1}</span>
                {j.bar.stages[s.id]}
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <What lang={lang} />
    </div>
  );
}

function What({ lang }: { lang: Lang }) {
  const t = APP_TEXT[lang];
  return (
    <section className="rounded-lg border border-line bg-white p-6" data-what>
      <h2 className="text-2xl font-bold">{t.whatTitle}</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        {([[t.works, t.worksList], [t.needs, t.needsList]] as const).map(([title, items]) => (
          <div key={title}>
            <h3 className="font-bold">{title}</h3>
            <ul className="mt-2 list-disc pl-5">
              {items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-4 font-semibold">{t.needsNote}</p>
      <p className="mt-2 text-sm text-muted">
        {t.version}: {pack.version}
      </p>
    </section>
  );
}

function Page({ path, lang }: { path: string; lang: Lang }): ReactNode {
  const j = JOURNEY_TEXT[lang];
  if (path === "/") return <Home lang={lang} />;
  if (path === "/readiness")
    return (
      <>
        <h1 className="text-4xl font-bold">{j.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{j.intro}</p>
        <ReadinessForm lang={lang} limits={limits} curriculumAvailable />
      </>
    );
  if (path === "/create")
    return (
      <>
        <h1 className="text-4xl font-bold">{dictionary(lang).create.title}</h1>
        <div className="mt-6">
          <LessonForm lang={lang} limits={limits} curriculumAvailable />
        </div>
      </>
    );
  if (path === "/results") return <ResultsView lang={lang} />;
  if (path === "/kit") return <Mobilise lang={lang} />;
  if (path === "/measure") return <Measure lang={lang} />;
  if (path === "/decide") return <Decide lang={lang} />;
  if (path === "/offline") return <What lang={lang} />;
  return <p>{APP_TEXT[lang].missing}</p>;
}

function App() {
  const route = useRoute();
  const lang = parseLang(route.query.get("lang") ?? undefined);
  const t = dictionary(lang);
  const { path, anchor } = route;
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  // A new page starts at the top; a link such as "/kit#connect" goes to that part once it is drawn.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!anchor) return;
    const timer = setTimeout(() => goTo(anchor), 60);
    return () => clearTimeout(timer);
  }, [path, anchor]);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader key={path} lang={lang} path={path} t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1 outline-none">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <Page key={path} path={path} lang={lang} />
        </div>
      </main>
      <SiteFooter t={t.common} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <JourneyStateProvider>
      <LessonStateProvider>
        <App />
      </LessonStateProvider>
    </JourneyStateProvider>
  </StrictMode>,
);
