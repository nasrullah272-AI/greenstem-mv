/**
 * The PBD–ESD Toolkit (SPEC 18.26): three PDFs in each language, made by scripts/toolkit.mjs. They support the PBD a
 * teacher already does; none is a form to return. They travel in the offline pack and the standalone copy.
 */
import type { Lang } from "./i18n";

export const TOOLS = ["guide", "instruments", "evidence"] as const;
export type ToolId = (typeof TOOLS)[number];
const NAMES: Record<Lang, Record<ToolId, string>> = {
  ms: { guide: "GreenSTEM-PBD-ESD-1-Panduan-Guru.pdf", instruments: "GreenSTEM-PBD-ESD-2-Instrumen-PBD.pdf", evidence: "GreenSTEM-PBD-ESD-3-Evidens-PBD.pdf" },
  en: { guide: "GreenSTEM-PBD-ESD-1-Teacher-Guide.pdf", instruments: "GreenSTEM-PBD-ESD-2-PBD-Instruments.pdf", evidence: "GreenSTEM-PBD-ESD-3-PBD-Learning-Evidence.pdf" },
};
export const toolName = (id: ToolId, lang: Lang) => NAMES[lang][id];
export const toolPath = (id: ToolId, lang: Lang) => `/toolkit/${NAMES[lang][id]}`;
