/**
 * The whole journey as one file (T19). The screens are the website's own components; only
 * navigation, pictures and the parts that need the website are replaced (see build.mjs).
 */
import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { z } from "zod";
import Decide from "@/components/Decide";
import { JourneyStateProvider } from "@/components/JourneyState";
import LessonForm from "@/components/LessonForm";
import { LessonStateProvider } from "@/components/LessonState";
import Measure from "@/components/Measure";
import Mobilise from "@/components/Mobilise";
import ReadinessForm from "@/components/ReadinessForm";
import ResultsView from "@/components/results/ResultsView";
import Showcase from "@/components/showcase/Showcase";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import ConnectWorkspace from "@/components/teacher/ConnectWorkspace";
import ModeChoice from "@/components/teacher/ModeChoice";
import PlanBridge from "@/components/teacher/PlanBridge";
import PlanSteps from "@/components/teacher/PlanSteps";
import ProjectRoadmap from "@/components/teacher/ProjectRoadmap";
import TeacherHome from "@/components/teacher/TeacherHome";
import { CONFIG } from "@/lib/config";
import { dictionary, parseLang, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import pack from "virtual:greenstem-pack";
import { goTo, useRoute } from "./router";
import { APP_TEXT } from "./text";

z.config({ jitless: true }); // the page's own policy forbids code made at run time

const limits = { min: CONFIG.durationMinutes.min, max: CONFIG.durationMinutes.max, defaultMinutes: CONFIG.durationMinutes.default };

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
  if (path === "/readiness")
    return (
      <>
        <PlanSteps lang={lang} current={0} />
        <h1 className="mt-6 text-4xl font-bold">{j.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{j.intro}</p>
        <ReadinessForm lang={lang} limits={limits} curriculumAvailable />
      </>
    );
  if (path === "/project")
    return (
      <>
        <ModeChoice lang={lang} current="project" />
        <ProjectRoadmap lang={lang} />
      </>
    );
  if (path === "/programme") return <PlanBridge lang={lang} limits={limits} start="programme" />;
  if (path === "/plan") return <PlanBridge lang={lang} limits={limits} start="curriculum" />;
  if (path === "/create")
    return (
      <>
        <ModeChoice lang={lang} current="lesson" />
        <PlanSteps lang={lang} current={1} />
        <h1 className="mt-6 text-4xl font-bold">{dictionary(lang).create.title}</h1>
        <div className="mt-6">
          <LessonForm lang={lang} limits={limits} curriculumAvailable />
        </div>
      </>
    );
  if (path === "/results")
    return (
      <>
        <PlanSteps lang={lang} current={2} />
        <ResultsView lang={lang} />
      </>
    );
  if (path === "/kit") return <Mobilise lang={lang} />;
  if (path === "/connect") return <ConnectWorkspace lang={lang} />;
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
  // A new page starts at the top; a link such as "/kit#guide" goes to that part once it is drawn.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!anchor) return;
    const timer = setTimeout(() => goTo(anchor), 60);
    return () => clearTimeout(timer);
  }, [path, anchor]);
  if (path === "/showcase") return <Showcase lang={lang} />;
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader key={path} lang={lang} path={path} t={t.common} />
      <main id="main" tabIndex={-1} className={`flex-1 outline-none ${path === "/" ? "bg-white" : "page-bg"}`}>
        {path === "/" ? (
          <TeacherHome lang={lang} />
        ) : (
          <div className="mx-auto w-full max-w-6xl px-6 py-8">
            <Page key={path} path={path} lang={lang} />
          </div>
        )}
      </main>
      <SiteFooter lang={lang} t={t.common} />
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
