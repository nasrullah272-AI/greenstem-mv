import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import TeacherHome from "@/components/teacher/TeacherHome";
import { dictionary, parseLang } from "@/lib/i18n";

// The Teacher Workspace opens here (V3.1). Rule kept from Round 1: no unmeasured claims.
// Photographs are AI-generated illustrations and say so, in their alt text and on the page.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Home({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  return (
    <div className="flex min-h-screen flex-col bg-white" lang={lang}>
      <SiteHeader lang={lang} path="/" t={t.common} />
      <main id="main" tabIndex={-1} className="flex-1">
        <TeacherHome lang={lang} />
      </main>
      <SiteFooter lang={lang} t={t.common} />
    </div>
  );
}
