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
            ? "flex min-h-10 items-center bg-brand px-3 text-sm font-semibold text-white"
            : "flex min-h-10 items-center px-3 text-sm font-semibold text-ink hover:bg-brand-soft"
        }
      >
        {text}
      </Link>
    );
  };
  return (
    <nav aria-label={label} className="flex items-center border border-brand bg-white">
      {option("ms", "BM")}
      {option("en", "EN")}
    </nav>
  );
}
