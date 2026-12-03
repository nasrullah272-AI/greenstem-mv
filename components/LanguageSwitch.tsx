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
            ? "rounded-md bg-brand px-2.5 py-1 text-sm font-semibold text-white"
            : "rounded-md px-2.5 py-1 text-sm font-medium text-muted hover:text-ink"
        }
      >
        {text}
      </Link>
    );
  };
  return (
    <nav aria-label={label} className="flex items-center gap-1 rounded-lg border border-line p-0.5">
      {option("ms", "BM")}
      {option("en", "EN")}
    </nav>
  );
}
