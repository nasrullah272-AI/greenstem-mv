/**
 * The flagship lesson as one page with no website behind it (TICKETS T14a, F26).
 *
 * Rendered to plain HTML by standalone/build.mjs from the app's own components,
 * so the lesson, labels, worksheet and answers cannot differ from the app.
 * standalone/client.js adds tabs, slides, language, printing and the download.
 */
import { AnswersCard, FormativeCard, RubricCard } from "@/components/results/AssessmentTab";
import AssessmentTab from "@/components/results/AssessmentTab";
import DecisionWorksheetTab from "@/components/results/DecisionWorksheetTab";
import GuideTab from "@/components/results/GuideTab";
import PrintSummary from "@/components/results/PrintSummary";
import { SlideFrame } from "@/components/results/SlideMode";
import StudentWorksheet from "@/components/results/StudentWorksheet";
import SummaryTab from "@/components/results/SummaryTab";
import { Badge } from "@/components/results/ui";
import { PRINT_PARTS, type PrintPart } from "@/lib/export";
import { dictionary, type Lang } from "@/lib/i18n";
import { IDENTITY } from "@/lib/identity";
import { curriculumLabelText, labelLine, lessonLabelText, type LessonLabel } from "@/lib/labels";
import { studentWorksheet } from "@/lib/results";
import type { Lesson, LessonInput } from "@/lib/schema";
import { buildSlides } from "@/lib/slides";
import { STANDALONE_TEXT } from "./text";

const TABS = ["summary", "guide", "decision", "assessment"] as const;

export type StandaloneProps = { lesson: Lesson; input: LessonInput; label: LessonLabel; version: string };

function Screen({ lang, lesson, input, label, version }: StandaloneProps & { lang: Lang }) {
  const t = dictionary(lang);
  const r = t.results;
  const s = STANDALONE_TEXT[lang];
  const text = lessonLabelText(label, r);
  const slides = buildSlides(lesson, input, t, label);
  const id = (x: string) => `${lang}-${x}`;
  return (
    <div data-lang={lang} lang={lang} className="page-bg min-h-screen">
      <header>
        <a href={`#${id("main")}`} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
          {t.common.skip}
        </a>
        <div className="bg-brand-deep text-xs text-[#c9d8d3]">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-4 gap-y-1 px-6 py-1.5">
            <span>{IDENTITY.status}</span>
            <span>{IDENTITY.philosophy}</span>
          </div>
        </div>
        <div className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
            <div>
              <p className="font-display text-xl font-bold">
                {IDENTITY.brand} <span className="text-sm font-semibold text-muted">· {IDENTITY.strapline}</span>
              </p>
              <p className="text-sm text-muted">{IDENTITY.system}</p>
            </div>
            <div className="flex gap-1" role="group" aria-label={t.common.languageSwitch}>
              {(["ms", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  data-set-lang={l}
                  aria-pressed={l === lang}
                  className={`min-h-11 min-w-11 rounded-full px-4 text-sm font-bold ${l === lang ? "bg-brand text-white" : "border border-line bg-white text-ink"}`}
                >
                  {l === "ms" ? "BM" : "EN"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main id={id("main")} tabIndex={-1} className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 py-8">
        <p className="rounded-lg border border-line bg-white p-4 text-sm">
          <strong>{s.offlineTitle}</strong> {s.offlineText} <span className="text-muted">{s.version}: {version}</span>
        </p>

        <section className="on-dark flex flex-col gap-4 rounded-lg bg-brand p-6 text-white sm:p-8">
          <p className="flex flex-wrap gap-2">
            <Badge tone="onDark">
              {r.form} {input.form}
            </Badge>
            <Badge tone="onDark">
              {input.durationMinutes} {r.minutes}
            </Badge>
            <Badge tone="onDark">
              {r.theme}: {t.create.themeOptions[input.theme]}
            </Badge>
            <Badge tone="sample">{text.badge}</Badge>
            <Badge tone="sample">{curriculumLabelText(lesson.curriculum.validationStatus, r).badge}</Badge>
          </p>
          <h1 lang={lesson.language} className="text-3xl font-bold leading-tight md:text-4xl">
            {lesson.title}
          </h1>
          <div className="flex flex-wrap gap-3">
            <button type="button" data-open-slides className="min-h-12 rounded-lg bg-sun px-5 py-3 font-bold text-ink">
              {r.slides.open}
            </button>
            <button type="button" data-download-pptx className="min-h-12 rounded-lg border border-white/45 px-5 py-3 font-semibold text-white">
              {r.slides.downloadPptx}
            </button>
          </div>
          {lang !== lesson.language && <p className="text-sm text-[#c9d8d3]">{s.lessonLanguage}</p>}
        </section>

        <p role="note" className="rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink">
          {text.notice}
          {lesson.warnings.map((w) => (
            <span key={w} lang={lesson.language} className="mt-1 block text-sm">
              {w}
            </span>
          ))}
        </p>

        <div role="tablist" aria-label={r.tabsLabel} className="flex gap-1 overflow-x-auto border-b border-line">
          {TABS.map((x, i) => (
            <button
              key={x}
              type="button"
              role="tab"
              id={id(`tab-${x}`)}
              data-tab={x}
              aria-selected={i === 0}
              aria-controls={id(`panel-${x}`)}
              tabIndex={i === 0 ? 0 : -1}
              className="-mb-px min-h-12 shrink-0 border-b-[3px] border-transparent px-4 py-3 font-semibold text-muted aria-selected:border-teal aria-selected:text-brand"
            >
              {r.tabs[x]}
            </button>
          ))}
        </div>
        {TABS.map((x, i) => (
          <div key={x} role="tabpanel" id={id(`panel-${x}`)} data-panel={x} aria-labelledby={id(`tab-${x}`)} tabIndex={0} hidden={i !== 0}>
            {x === "summary" && <SummaryTab lesson={lesson} lang={lang} t={r} sampleLabel={t.create.sampleLabel} onOpenDecision={() => undefined} />}
            {x === "guide" && <GuideTab lesson={lesson} t={r} videosNeedInternet={s.needsInternet} />}
            {x === "decision" && <DecisionWorksheetTab lesson={lesson} t={r} formLabel={r.form} />}
            {x === "assessment" && <AssessmentTab lesson={lesson} t={r} />}
          </div>
        ))}

        <section aria-labelledby={id("print")} className="rounded-lg border border-line bg-white p-6">
          <h2 id={id("print")} className="text-sm font-bold uppercase tracking-wide text-leaf">
            {r.printTitle}
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {PRINT_PARTS.map((p) => (
              <li key={p} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                <span>{r.printParts[p]}</span>
                <button type="button" data-print-part={p} aria-label={`${r.print}: ${r.printParts[p]}`} className="min-h-11 rounded-lg border-[1.5px] border-brand px-4 py-2 font-semibold text-brand">
                  {r.print}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">{r.pdfHint}</p>
        </section>

        <section className="rounded-lg border border-line bg-white p-6 text-sm">
          <h2 className="text-sm font-bold uppercase tracking-wide text-leaf">{s.whatWorksTitle}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-semibold">{s.worksOffline}</h3>
              <ul className="mt-1 list-disc pl-5">{s.offlineList.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-semibold">{s.needsWebsite}</h3>
              <ul className="mt-1 list-disc pl-5">{s.onlineList.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-6 py-5 text-sm text-muted">
          <p className="font-semibold text-ink">{IDENTITY.promise}</p>
          <p>
            {IDENTITY.status} · {t.common.sampleNote}
          </p>
        </div>
      </footer>

      <div data-slides role="dialog" aria-modal="true" aria-label={r.slides.open} tabIndex={-1} hidden className="on-dark fixed inset-0 z-50 overflow-y-auto bg-brand-deep p-3 outline-none sm:p-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3">
          <div className="flex items-center justify-between text-white">
            <p aria-live="polite">
              {r.slides.counter} <span data-counter>1</span> / {slides.length}
            </p>
            <button type="button" data-close-slides className="min-h-11 rounded-lg bg-white px-4 py-2 font-semibold text-ink">
              {r.slides.close}
            </button>
          </div>
          {slides.map((slide, i) => (
            <div key={slide.id} data-slide hidden={i !== 0}>
              <SlideFrame slide={slide} index={i} total={slides.length} t={r} />
              {slide.notes.length > 0 && (
                <section className="mt-3 rounded-lg bg-white/10 p-4 text-sm text-white">
                  <h3 className="font-semibold">{r.slides.notes}</h3>
                  <ul className="mt-1 list-disc pl-5">{slide.notes.map((n, k) => <li key={k}>{n}</li>)}</ul>
                </section>
              )}
            </div>
          ))}
          <div className="flex justify-between">
            <button type="button" data-previous className="min-h-12 rounded-lg border border-white/40 px-5 py-2 font-semibold text-white disabled:opacity-40">
              ← {r.slides.previous}
            </button>
            <button type="button" data-next className="min-h-12 rounded-lg bg-sun px-5 py-2 font-bold text-ink disabled:opacity-40">
              {r.slides.next} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The printable parts, each on its own. The worksheet is built from studentWorksheet() only. */
function PrintParts({ lang, lesson, input, label }: Omit<StandaloneProps, "version"> & { lang: Lang }) {
  const t = dictionary(lang);
  const r = t.results;
  const header = (
    <p className="mb-3 border-b border-line pb-2 text-[9pt] text-muted">
      GreenSTEM · {lesson.title} · {labelLine(label, lesson, r)}
    </p>
  );
  const parts: Record<PrintPart, React.ReactNode> = {
    summary: (
      <PrintSummary
        lesson={lesson}
        input={input}
        lang={lang}
        t={r}
        label={label}
        labels={{ theme: t.create.themeOptions[input.theme], ability: t.create.proficiencyOptions[input.proficiency], language: t.create.languageOptions[input.language] }}
      />
    ),
    guide: <>{header}<GuideTab lesson={lesson} t={r} videosNeedInternet={STANDALONE_TEXT[lang].needsInternet} /></>,
    worksheet: <StudentWorksheet sheet={studentWorksheet(lesson)} t={r} formLabel={r.form} />,
    rubric: <>{header}<div className="flex flex-col gap-4"><RubricCard lesson={lesson} t={r} /><FormativeCard lesson={lesson} t={r} /></div></>,
    answers: <>{header}<AnswersCard lesson={lesson} t={r} /></>,
  };
  return PRINT_PARTS.map((p) => (
    <section key={p} data-part={`${lang}-${p}`} lang={lang}>
      {parts[p]}
    </section>
  ));
}

export default function StandaloneLesson(props: StandaloneProps) {
  return (
    <>
      <div data-screen>
        <Screen {...props} lang="ms" />
        <Screen {...props} lang="en" />
      </div>
      <div data-print>
        <PrintParts {...props} lang="ms" />
        <PrintParts {...props} lang="en" />
      </div>
    </>
  );
}
