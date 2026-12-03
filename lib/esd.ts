/** Names of the eight UNESCO ESD competencies, for display (data/esd-framework.json). */
import esdJson from "../data/esd-framework.json";
import { esdFrameworkSchema } from "./data-schema";
import type { Lang } from "./i18n";

const FRAMEWORK = esdFrameworkSchema.parse(esdJson);

export function competencyName(id: string, lang: Lang): string {
  return FRAMEWORK.competencies.find((c) => c.id === id)?.name[lang] ?? id;
}

export const competencyTranslationIsUnofficial = FRAMEWORK.validationStatus !== "validated";
