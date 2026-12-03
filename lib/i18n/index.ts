import en from "./en";
import ms, { type Dictionary } from "./ms";

export type Lang = "ms" | "en";
export type { Dictionary };

/** Bahasa Melayu is the default (Round 1 mockups; owner to confirm in T00). */
export const DEFAULT_LANG: Lang = "ms";

const DICTIONARIES: Record<Lang, Dictionary> = { ms, en };

export function dictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

/** Reads ?lang= from a page's search params. Anything unexpected falls back to BM. */
export function parseLang(value: string | string[] | undefined): Lang {
  const v = Array.isArray(value) ? value[0] : value;
  return v === "en" ? "en" : DEFAULT_LANG;
}

/** Fills {name} placeholders, e.g. format("Between {min} and {max}", { min: 30, max: 120 }). */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
