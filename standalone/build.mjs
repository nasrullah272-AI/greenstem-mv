/**
 * Builds the standalone flagship lesson (TICKETS T14a, F26): npm run standalone
 *
 * Output: dist-standalone/GreenSTEM-standalone/
 *   index.html              the flagship, everything in one file; opens by double-click, no server
 *   <lesson>.pptx           the same PowerPoint that is inside index.html
 *   PDF/*.pdf               handouts, only if CHROME_PATH points to Chrome or Edge
 *   Sandaran - Fallback/    the same files for the original heat lesson
 *   BACA DAHULU - READ FIRST.txt
 *
 * A lesson with drawings needs CHROME_PATH: Chrome turns them into the PowerPoint's pictures.
 *
 * The folder is never committed or deployed: the lesson uses SAMPLE curriculum,
 * which must not reach the production site (SPEC 8.3).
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
const OUT = join(ROOT, "dist-standalone", "GreenSTEM-standalone");
const { default: StandaloneLesson } = await import("./StandaloneLesson.tsx");
const { FALLBACK_ID, STANDALONE_ID, standaloneInput } = await import("./lesson.ts");
const { exemplarsFileSchema } = await import("../lib/schema.ts");
const { default: exemplarsJson } = await import("../data/exemplars.json");
const { dictionary } = await import("../lib/i18n/index.ts");
const { exemplarLabel, labelLine } = await import("../lib/labels.ts");
const { PRINT_PARTS } = await import("../lib/export.ts");
const { fillDeck, pptxFileName } = await import("../lib/pptx.ts");
const { drawVisual } = await import("../lib/visuals/index.ts");
const { svgToPng } = await import("../lib/visuals/png.ts");
const { buildSlides } = await import("../lib/slides.ts");
const { IDENTITY } = await import("../lib/identity.ts");
const { default: Pptx } = await import("pptxgenjs");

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
const client = readFileSync(new URL("./client.js", import.meta.url), "utf8");

/** The same conversion the website does in the teacher's browser (lib/visuals/png.ts), run in Chrome here. */
function picturesFor(slides) {
  const wanted = new Map(slides.filter((s) => s.visual).map((s) => [s.visual.name, drawVisual(s.visual.name, s.visual.lang, "slide")]));
  if (wanted.size === 0) return {};
  if (!process.env.CHROME_PATH) throw new Error("This lesson has drawings. Set CHROME_PATH to Chrome or Edge to make the PowerPoint pictures.");
  const folder = mkdtempSync(join(tmpdir(), "greenstem-"));
  const page = join(folder, "pictures.html");
  const list = JSON.stringify([...wanted].map(([name, d]) => [name, d.svg, d.width, d.height])).replaceAll("<", "\\u003c");
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><pre id="out"></pre><script>const __name=(f)=>f;const make=${svgToPng.toString()};(async()=>{const o={};for(const [n,s,w,h] of ${list})o[n]=await make(s,w,h);document.getElementById("out").textContent="PICTURES"+JSON.stringify(o)+"END"})()</script>`);
  const dom = execFileSync(process.env.CHROME_PATH, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=10000", "--dump-dom", pathToFileURL(page).href], { maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }).toString();
  rmSync(folder, { recursive: true, force: true });
  const found = /PICTURES(\{.*?\})END/s.exec(dom.replace(/<script[\s\S]*$/, ""));
  if (!found) throw new Error("Chrome did not return the pictures.");
  return JSON.parse(found[1]);
}

async function build(id, out) {
  const exemplar = exemplarsFileSchema.parse(exemplarsJson).find((e) => e.id === id);
  if (!exemplar) throw new Error(`No lesson ${id} in data/exemplars.json`);
  const { lesson } = exemplar;
  const input = standaloneInput(exemplar);
  const label = exemplarLabel(exemplar);
  const t = dictionary(lesson.language);
  const slides = buildSlides(lesson, input, t, label);
  const deck = await fillDeck(new DeckMaker(), slides, t.results.visuals, picturesFor(slides)).write({ outputType: "nodebuffer" });
  const deckName = pptxFileName(lesson.title);

  const body = renderToStaticMarkup(createElement(StandaloneLesson, { lesson, input, label, version }));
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

  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "index.html"), html);
  writeFileSync(join(out, deckName), deck);
  writeFileSync(
    join(out, "BACA DAHULU - READ FIRST.txt"),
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
    mkdirSync(join(out, "PDF"));
    const names = { summary: "1 Ringkasan guru", guide: "2 Panduan mengajar", worksheet: "3 Lembaran kerja murid", rubric: "4 Rubrik", answers: "5 Panduan jawapan GURU SAHAJA" };
    for (const part of PRINT_PARTS) {
      const url = `${pathToFileURL(join(out, "index.html")).href}#print=${part}&lang=${lesson.language}`;
      execFileSync(process.env.CHROME_PATH, ["--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${join(out, "PDF", `${names[part]}.pdf`)}`, url], { stdio: "ignore" });
    }
  }
  console.log(`Built ${out} (${Math.round(html.length / 1024)} KB, ${version})`);
}

rmSync(OUT, { recursive: true, force: true });
await build(STANDALONE_ID, OUT);
await build(FALLBACK_ID, join(OUT, "Sandaran - Fallback"));
if (!process.env.CHROME_PATH) console.log("PDFs skipped: set CHROME_PATH to Chrome or Edge to make them.");
