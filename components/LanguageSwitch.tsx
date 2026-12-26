import Link from "next/link";
import type { Lang } from "@/lib/i18n";

/**
 * BM | EN switch. The language lives in the address (?lang=en), so nothing is stored
 * about the teacher, and a link can be shared in the language it was opened in.
 */
export default function LanguageSwitch({ lang, path, label }: { lang: Lang; path: string; label: string }) {
  const option = (value: Lang, text: string) => {
    const active = value === lang;
    return (
      <Link
        href={value === "ms" ? path : `${path}?lang=en`}
        hrefLang={value}
        aria-current={active ? "true" : undefined}
        className={
          active
            ? "flex min-h-9 items-center rounded-full bg-brand px-3.5 text-sm font-semibold text-white"
            : "flex min-h-9 items-center rounded-full px-3.5 text-sm font-semibold text-ink hover:bg-brand-soft"
        }
      >
        {text}
      </Link>
    );
  };
  return (
    <nav aria-label={label} className="flex items-center gap-1 rounded-full border border-line bg-white p-1">
      {option("ms", "BM")}
      {option("en", "EN")}
    </nav>
  );
}
