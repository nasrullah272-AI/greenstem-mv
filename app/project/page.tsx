import type { Metadata } from "next";
import ModeChoice from "@/components/teacher/ModeChoice";
import ProjectRoadmap from "@/components/teacher/ProjectRoadmap";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import { dictionary, parseLang } from "@/lib/i18n";

// Guided ESD project (SPEC 18.20): a proposed four-week plan around existing screens. Nothing is saved.

export const metadata: Metadata = { title: "Projek ESD Berpandu · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProjectPage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/project" t={t.common} />
      <main id="main" tabIndex={-1} className="page-bg flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-8">
          <ModeChoice lang={lang} current="project" />
          <ProjectRoadmap lang={lang} />
        </div>
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
