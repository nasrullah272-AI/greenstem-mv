import type { Metadata } from "next";
import LessonForm from "@/components/LessonForm";
import SiteHeader, { SiteFooter } from "@/components/SiteHeader";
import StepHeader from "@/components/StepHeader";
import { CONFIG, hasCurriculum } from "@/lib/curriculum";
import { dictionary, parseLang } from "@/lib/i18n";
import { MATERIALS } from "@/lib/schema";

// Follows mockups/create.html and create-mobile.html (MVP parts only; no "Konteks tempatan").

export const metadata: Metadata = { title: "Cipta Rancangan Pengajaran · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CreatePage({ searchParams }: Props) {
  const lang = parseLang((await searchParams).lang);
  const t = dictionary(lang);
  const c = t.create;

  // Decided on the server: production shows validated curriculum only (SPEC 8.3).
  const curriculumAvailable = ([1, 2, 3] as const).some((f) => hasCurriculum(f));

  return (
    <div className="flex min-h-screen flex-col" lang={lang}>
      <SiteHeader lang={lang} path="/create" t={t.common} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <StepHeader current={1} t={t.steps} />
        <h1 className="mt-6 text-3xl font-semibold">{c.title}</h1>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_18rem]">
          <LessonForm
            lang={lang}
            curriculumAvailable={curriculumAvailable}
            limits={{
              min: CONFIG.durationMinutes.min,
              max: CONFIG.durationMinutes.max,
              defaultMinutes: CONFIG.durationMinutes.default,
              materialsMaxChars: CONFIG.materialsMaxChars,
            }}
            materials={MATERIALS.map((m) => ({ id: m.id, name: m.name[lang] }))}
          />

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-2xl border border-line bg-paper p-5">
              <h2 className="font-semibold">{c.receiveHeading}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {c.receive.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-brand">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="rounded-2xl border border-line p-5 text-sm text-muted">
              <strong className="text-ink">{c.privacyHeading}</strong> {c.privacy}
            </p>
          </aside>
        </div>
      </main>

      <SiteFooter t={t.common} />
    </div>
  );
}
