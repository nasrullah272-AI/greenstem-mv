/**
 * Builds the standalone flagship lesson (TICKETS T14a, F26): npm run standalone
 *
 * Output: dist-standalone/GreenSTEM-standalone/
 *   index.html              everything in one file; opens by double-click, no server
 *   <lesson>.pptx           the same PowerPoint that is inside index.html
 *   PDF/*.pdf               handouts, only if CHROME_PATH points to Chrome or Edge
 *   BACA DAHULU - READ FIRST.txt
 *
 * The folder is never committed or deployed: the lesson uses SAMPLE curriculum,
 * which must not reach the production site (SPEC 8.3).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(ROOT, "dist-standalone", "GreenSTEM-standalone");
const { default: StandaloneLesson } = await import("./StandaloneLesson.tsx");
const { STANDALONE_ID, standaloneInput } = await import("./lesson.ts");
const { exemplarsFileSchema } = await import("../lib/schema.ts");
const { default: exemplarsJson } = await import("../data/exemplars.json");
const { dictionary } = await import("../lib/i18n/index.ts");
const { exemplarLabel, labelLine } = await import("../lib/labels.ts");
const { PRINT_PARTS } = await import("../lib/export.ts");
const { fillDeck, pptxFileName } = await import("../lib/pptx.ts");
const { buildSlides } = await import("../lib/slides.ts");
const { IDENTITY } = await import("../lib/identity.ts");
const { default: Pptx } = await import("pptxgenjs");

const exemplar = exemplarsFileSchema.parse(exemplarsJson).find((e) => e.id === STANDALONE_ID);
if (!exemplar) throw new Error(`No lesson ${STANDALONE_ID} in data/exemplars.json`);
const { lesson } = exemplar;
const input = standaloneInput(exemplar);
const label = exemplarLabel(exemplar);

let commit = "local";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT }).toString().trim();
  if (execFileSync("git", ["status", "--porcelain"], { cwd: ROOT }).toString().trim()) commit += "+";
} catch {
  // not a git checkout: the version just says "local"
}
const version = `${commit} · ${new Date().toISOString().slice(0, 10)}`;

// CSS: the app's own styles, compiled by the Tailwind plugin the project already uses.
const require = createRequire(import.meta.url);
const tailwind = require("@tailwindcss/postcss");
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss");
const cssFile = join(ROOT, "app", "globals.css");
const { css } = await postcss([tailwind({ base: ROOT, optimize: true })]).process(readFileSync(cssFile, "utf8"), { from: cssFile });
const extraCss = `
[hidden]{display:none!important}
[data-print]{display:none}
@media print{[data-screen]{display:none!important}[data-print]{display:block}[data-part]{display:none}[data-part][data-chosen]{display:block}}`;

const DeckMaker = Pptx.default ?? Pptx;
const deck = await fillDeck(new DeckMaker(), buildSlides(lesson, input, dictionary(lesson.language), label)).write({ outputType: "nodebuffer" });
const deckName = pptxFileName(lesson.title);

const body = renderToStaticMarkup(createElement(StandaloneLesson, { lesson, input, label, version }));
const client = readFileSync(new URL("./client.js", import.meta.url), "utf8");
// The policy blocks every network request, so the page cannot depend on one.
const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<link rel="icon" href="data:image/svg+xml;base64,${readFileSync(join(ROOT, "app", "icon.svg")).toString("base64")}">
<title>${IDENTITY.brand}: ${lesson.title}</title><style>${css}${extraCss}</style></head>
<body class="font-sans antialiased">${body}
<script type="text/plain" id="pptx" data-name="${deckName}">${deck.toString("base64")}</script>
<script>${client}</script></body></html>
`;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), html);
writeFileSync(join(OUT, deckName), deck);
writeFileSync(
  join(OUT, "BACA DAHULU - READ FIRST.txt"),
  [
    `${IDENTITY.brand}: ${IDENTITY.strapline}`,
    IDENTITY.status,
    "",
    "Buka index.html dengan Chrome atau Edge. Tidak perlu internet atau pemasangan.",
    "Open index.html in Chrome or Edge. No internet or installation is needed.",
    "",
    `${lesson.title}`,
    labelLine(label, lesson, dictionary("ms").results),
    labelLine(label, lesson, dictionary("en").results),
    `Versi / Version: ${version}`,
    "",
  ].join("\r\n"),
);

if (process.env.CHROME_PATH) {
  mkdirSync(join(OUT, "PDF"));
  const names = { summary: "1 Ringkasan guru", guide: "2 Panduan mengajar", worksheet: "3 Lembaran kerja murid", rubric: "4 Rubrik", answers: "5 Panduan jawapan GURU SAHAJA" };
  for (const part of PRINT_PARTS) {
    const url = `${pathToFileURL(join(OUT, "index.html")).href}#print=${part}&lang=${lesson.language}`;
    execFileSync(process.env.CHROME_PATH, ["--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${join(OUT, "PDF", `${names[part]}.pdf`)}`, url], { stdio: "ignore" });
  }
} else console.log("PDFs skipped: set CHROME_PATH to Chrome or Edge to make them.");
console.log(`Built ${OUT} (${Math.round(html.length / 1024)} KB, ${version})`);
