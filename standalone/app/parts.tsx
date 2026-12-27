/** Small replacements for parts that need the website: the status line, saving, and the AI notice. */
import type { Lang } from "@/lib/i18n";
import { APP_TEXT } from "./text";
import Link from "./router";

export function StatusBar({ lang }: { lang: Lang }) {
  const t = APP_TEXT[lang];
  return (
    <div className="text-sm leading-tight">
      <p className="font-semibold" data-standalone>
        {t.status}
      </p>
      <Link href={lang === "en" ? "/offline?lang=en" : "/offline"} className="flex min-h-6 items-center text-muted underline">
        {t.what}
      </Link>
    </div>
  );
}
export function SavePanel({ lang }: { lang: Lang }) {
  return <p className="rounded-lg border border-line bg-white p-4 text-sm print:hidden">{APP_TEXT[lang].noSave}</p>;
}
export function AiOfflineNotice({ lang, short }: { lang: Lang; short?: boolean }) {
  const t = APP_TEXT[lang];
  return (
    <div role="status" className="rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sm text-sun-ink" data-ai-off>
      {!short && <p className="font-bold">{t.aiTitle}</p>}
      <p className="mt-1">{t.ai}</p>
    </div>
  );
}
