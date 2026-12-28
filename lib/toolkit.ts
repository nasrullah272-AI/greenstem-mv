/**
 * The offline GSCA Toolkit (SPEC 18.25): four real files in each language. Teachers assess on paper; no score is
 * entered on a website. The files are made by scripts/toolkit.mjs and scripts/toolkit_xlsx.py, and travel in the
 * offline pack and the standalone copy.
 */
import type { Lang } from "./i18n";

export const TOOLS = ["guide", "form", "summary", "tasks"] as const;
export type ToolId = (typeof TOOLS)[number];
const NAMES: Record<Lang, Record<ToolId, string>> = {
  ms: { guide: "GreenSTEM-GSCA-1-Panduan-Guru.pdf", form: "GreenSTEM-GSCA-2-Borang-Murid.pdf", summary: "GreenSTEM-GSCA-3-Ringkasan-Kelas.xlsx", tasks: "GreenSTEM-GSCA-4-Tugasan-dan-Contoh-Skor.pdf" },
  en: { guide: "GreenSTEM-GSCA-1-Teacher-Guide.pdf", form: "GreenSTEM-GSCA-2-Student-Form.pdf", summary: "GreenSTEM-GSCA-3-Class-Summary.xlsx", tasks: "GreenSTEM-GSCA-4-Tasks-and-Scored-Example.pdf" },
};
export const toolName = (id: ToolId, lang: Lang) => NAMES[lang][id];
export const toolPath = (id: ToolId, lang: Lang) => `/toolkit/${NAMES[lang][id]}`;

/**
 * Invented readings for the two comparable tasks. One thing differs between the models, and one reading in each
 * table is odd on purpose, so that a careful student can question it.
 */
export const TASK_DATA = {
  minutes: [0, 5, 10, 15],
  pre: { a: [29.0, 31.8, 34.1, 35.9], b: [29.0, 30.2, 33.9, 32.0] },
  post: { a: [30.0, 32.9, 35.2, 37.1], b: [30.0, 31.3, 35.1, 33.2] },
} as const;
/** The scored example, in the order of DOMAINS. */
export const EXAMPLE_SCORES = [2, 3, 1, 2, 2] as const;
