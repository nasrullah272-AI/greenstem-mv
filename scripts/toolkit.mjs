/**
 * Makes the three PBD–ESD Toolkit files in each language (SPEC 18.26):
 *   CHROME_PATH=... node --import ./standalone/ts-loader.mjs scripts/toolkit.mjs
 * The words come from lib/i18n/pbd.ts, so the page and the PDFs cannot disagree. Run by hand; the results are committed
 * and the website only serves them.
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
const { GuideDocument, InstrumentsDocument, EvidenceDocument } = await import("../components/toolkit/Documents.tsx");
const { toolName } = await import("../lib/toolkit.ts");
if (!process.env.CHROME_PATH) throw new Error("Set CHROME_PATH to Chrome or Edge.");

const require = createRequire(import.meta.url);
const tailwind = require("@tailwindcss/postcss");
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss");
const cssFile = join(ROOT, "app", "globals.css");
const { css } = await postcss([tailwind({ base: ROOT, optimize: true })]).process(readFileSync(cssFile, "utf8"), { from: cssFile });
const font = `@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app", "fonts", "source-serif-4.woff2")).toString("base64")}) format("woff2")}`;
const out = join(ROOT, "public", "toolkit");
mkdirSync(out, { recursive: true });
/** Each document is scaled a little so that a page never ends with two stray lines. Text stays at 10 points or more. */
const ZOOM = { guide: 0.95, instruments: 0.95, evidence: 0.95 };
const tmp = mkdtempSync(join(tmpdir(), "toolkit-"));
for (const lang of ["ms", "en"]) {
  for (const [id, Part] of [["guide", GuideDocument], ["instruments", InstrumentsDocument], ["evidence", EvidenceDocument]]) {
    const page = join(tmp, `${id}-${lang}.html`);
    const title = toolName(id, lang).replace(/\.\w+$/, "").replaceAll("-", " ");
    writeFileSync(page, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${title}</title><style>${font}${css}@page{size:A4;margin:12mm 15mm}html,body{background:#fff;font-family:Inter,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style><body style="zoom:${ZOOM[id]}">${renderToStaticMarkup(createElement(Part, { lang }))}</body></html>`);
    execFileSync(process.env.CHROME_PATH, ["--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${join(out, toolName(id, lang))}`, pathToFileURL(page).href], { stdio: "ignore" });
  }
}
rmSync(tmp, { recursive: true, force: true });
