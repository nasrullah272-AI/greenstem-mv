/**
 * Makes the printable GSCA Toolkit files (SPEC 18.25):
 *   CHROME_PATH=... node --import ./standalone/ts-loader.mjs scripts/toolkit.mjs
 * The words come from lib/i18n, so the page, the PDF and the Excel file cannot disagree. Run scripts/toolkit_xlsx.py
 * afterwards for the class summary. Both are run by hand and the results are committed: the website only serves them.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const { default: PaperForm } = await import("../components/toolkit/PaperForm.tsx");
const { GuideDocument, TasksDocument } = await import("../components/toolkit/Documents.tsx");
const { toolName } = await import("../lib/toolkit.ts");
const { GSCA_TEXT } = await import("../lib/i18n/gsca.ts");
const { DOMAINS, SYNTHETIC_RECORDS, stateOf } = await import("../lib/gsca.ts");
if (!process.env.CHROME_PATH) throw new Error("Set CHROME_PATH to Chrome or Edge.");

const require = createRequire(import.meta.url);
const tailwind = require("@tailwindcss/postcss");
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss");
const cssFile = join(ROOT, "app", "globals.css");
const { css } = await postcss([tailwind({ base: ROOT, optimize: true })]).process(readFileSync(cssFile, "utf8"), { from: cssFile });
const font = `@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app", "fonts", "source-serif-4.woff2")).toString("base64")}) format("woff2")}`;
const out = join(ROOT, "public", "toolkit");
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "toolkit-"));
for (const lang of ["ms", "en"]) {
  for (const [id, Part] of [["guide", GuideDocument], ["form", PaperForm], ["tasks", TasksDocument]]) {
    const page = join(tmp, `${id}-${lang}.html`);
    const title = toolName(id, lang).replace(/\.\w+$/, "").replaceAll("-", " ");
    writeFileSync(page, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${title}</title><style>${font}${css}@page{size:A4;margin:14mm 15mm}html,body{background:#fff;font-family:Inter,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style><body${id === "form" ? " style=\"zoom:1.2\"" : ""}>${renderToStaticMarkup(createElement(Part, { lang }))}</body></html>`);
    execFileSync(process.env.CHROME_PATH, ["--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${join(out, toolName(id, lang))}`, pathToFileURL(page).href], { stdio: "ignore" });
  }
}
rmSync(tmp, { recursive: true, force: true });
// What the Excel script needs: the names, and the invented class for its example sheet.
const scores = (a) => ({ scores: DOMAINS.map((d) => a[d].score), evidence: DOMAINS.every((d) => stateOf(a[d]) !== "noEvidence") });
writeFileSync(process.argv[2] ?? join(tmpdir(), "toolkit.json"), JSON.stringify({
  names: { ms: toolName("summary", "ms"), en: toolName("summary", "en") },
  domains: Object.fromEntries(["ms", "en"].map((l) => [l, DOMAINS.map((d) => GSCA_TEXT[l].domains[d].short)])),
  records: SYNTHETIC_RECORDS.map((r) => ({ id: r.id, pre: scores(r.pre), post: scores(r.post) })),
}));
