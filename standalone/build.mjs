/**
 * Builds the standalone copy (TICKETS T14a and T19, F26): npm run standalone
 *
 * Output: dist-standalone/GreenSTEM-standalone/
 *   index.html                     the whole journey in one file; opens by double-click, no server
 *   1 Pelajaran - Lesson/          the Cool School lesson alone, with its PowerPoint and PDF handouts:
 *                                  a second, simpler way in if index.html ever fails
 *   3 Kit Taksir - GSCA Toolkit/   the assessment forms, guide, tasks and Excel class summary
 *   2 Sandaran - Fallback/         the same files for the original heat lesson
 *   BACA DAHULU - READ FIRST.txt
 *
 * index.html is made from the website's own screens by Vite, which the test tool already
 * installs. It is a build tool only: nothing of it is in the website or in the file.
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
const { packLessons } = await import("../lib/offline/lessons.ts");
const { allLists } = await import("../lib/curriculum.ts");
const { buildSlides } = await import("../lib/slides.ts");
const { IDENTITY } = await import("../lib/identity.ts");
const { srcOf, SCENES } = await import("../lib/scenes.ts");
const { TOOLS, toolName, toolPath } = await import("../lib/toolkit.ts");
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
// The heading typeface travels inside the file. Everything else uses the laptop's own sans-serif.
const fontCss = `@font-face{font-family:"Source Serif 4";font-weight:200 900;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app", "fonts", "source-serif-4.woff2")).toString("base64")}) format("woff2")}`;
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
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:">
  <link rel="icon" href="data:image/svg+xml;base64,${readFileSync(join(ROOT, "app", "icon.svg")).toString("base64")}">
  <title>${IDENTITY.brand}: ${lesson.title}</title><style>${fontCss}${css}${extraCss}</style></head>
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

/** The whole journey: the website's screens, with navigation and the website-only parts replaced. */
async function buildJourney() {
  const { build: vite } = await import(pathToFileURL(createRequire(require.resolve("vitest")).resolve("vite")).href);
  const app = (name) => join(ROOT, "standalone", "app", name);
  const MODULES = { "next/link": app("router.tsx"), "next/navigation": app("router.tsx"), "next/image": app("image.ts") };
  const FILES = {
    [join(ROOT, "lib", "offline", "store.ts")]: app("store.ts"),
    [join(ROOT, "lib", "offline", "lists.ts")]: app("lists.ts"),
    [join(ROOT, "lib", "runtime.ts")]: app("runtime.ts"),
    [join(ROOT, "components", "offline", "StatusBar.tsx")]: app("StatusBar.ts"),
    [join(ROOT, "components", "offline", "SavePanel.tsx")]: app("SavePanel.ts"),
    [join(ROOT, "components", "offline", "AiOfflineNotice.tsx")]: app("AiOfflineNotice.ts"),
  };
  // SAMPLE curriculum is allowed here only because this folder is never deployed or committed.
  const pack = { version, commit, builtAt: new Date().toISOString(), pages: [], files: [], lessons: packLessons(exemplarsJson, { production: false }), curriculum: allLists({ allowSample: true }) };
  // Every photograph a screen can show, so that no picture is ever missing offline.
  const sources = new Set(["/images/kit-urusetia.jpg", ...SCENES.map(srcOf)]);
  const pictures = Object.fromEntries([...sources].map((src) => [src, `data:image/jpeg;base64,${readFileSync(join(ROOT, "public", src)).toString("base64")}`]));
  // The assessment toolkit: the same files the website serves.
  const type = (path) => (path.endsWith(".pdf") ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const files = Object.fromEntries(["ms", "en"].flatMap((lang) => TOOLS.map((id) => [toolPath(id, lang), `data:${type(toolPath(id, lang))};base64,${readFileSync(join(ROOT, "public", toolPath(id, lang))).toString("base64")}`])));
  const DATA = { "virtual:greenstem-pack": pack, "virtual:greenstem-images": pictures, "virtual:greenstem-files": files };
  const swapped = new Set();
  const result = await vite({
    configFile: false,
    root: ROOT,
    logLevel: "warn",
    publicDir: false,
    define: { "process.env.NODE_ENV": '"production"' },
    resolve: { alias: [{ find: /^@\//, replacement: ROOT }] },
    plugins: [
      {
        name: "greenstem-standalone",
        enforce: "pre",
        async resolveId(id, from, options) {
          if (MODULES[id]) return MODULES[id];
          if (DATA[id]) return `\0${id}`;
          const found = await this.resolve(id, from, { ...options, skipSelf: true });
          const other = found && FILES[found.id];
          if (other) swapped.add(found.id);
          return other ?? found;
        },
        load: (id) => (id.startsWith("\0virtual:greenstem") ? `export default ${JSON.stringify(DATA[id.slice(1)])}` : null),
      },
    ],
    build: { write: false, minify: true, target: "es2022", reportCompressedSize: false, chunkSizeWarningLimit: 5000, lib: { entry: app("main.tsx"), formats: ["iife"], name: "GreenSTEM" }, rolldownOptions: { output: { codeSplitting: false } } },
  });
  const scripts = [result].flat().flatMap((r) => r.output);
  if (scripts.length !== 1) throw new Error(`Expected one script, got ${scripts.map((f) => f.fileName).join(", ")}`);
  const missed = Object.keys(FILES).filter((f) => !swapped.has(f));
  if (missed.length) throw new Error(`Not replaced: ${missed.join(", ")}`);
  const script = scripts[0].code.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
  const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:">
<link rel="icon" href="data:image/svg+xml;base64,${readFileSync(join(ROOT, "app", "icon.svg")).toString("base64")}">
<title>${IDENTITY.brand}: ${IDENTITY.strapline}</title><style>${fontCss}${css}</style></head>
<body class="min-h-screen font-sans antialiased"><div id="root"></div>
<noscript>GreenSTEM: JavaScript diperlukan. JavaScript is needed.</noscript>
<script>${script}</script></body></html>
`;
  writeFileSync(join(OUT, "index.html"), html);
  console.log(`Built ${join(OUT, "index.html")} (${Math.round(html.length / 1024)} KB, ${version})`);
}

rmSync(OUT, { recursive: true, force: true });
await build(STANDALONE_ID, join(OUT, "1 Pelajaran - Lesson"));
await build(FALLBACK_ID, join(OUT, "2 Sandaran - Fallback"));
await buildJourney();
// The toolkit as ordinary files too, for printing without opening the page.
const kit = join(OUT, "3 Kit Taksir - GSCA Toolkit");
mkdirSync(kit);
for (const lang of ["ms", "en"]) for (const id of TOOLS) writeFileSync(join(kit, toolName(id, lang)), readFileSync(join(ROOT, "public", toolPath(id, lang))));
writeFileSync(
  join(OUT, "BACA DAHULU - READ FIRST.txt"),
  [
    `${IDENTITY.brand}: ${IDENTITY.strapline}`,
    IDENTITY.status,
    `Versi / Version: ${version}`,
    "",
    "1. Nyahzip folder ini dahulu. / Unzip this folder first.",
    "2. Buka index.html dengan Chrome atau Edge. / Open index.html in Chrome or Edge.",
    "3. Untuk tayangan: \"Tayangan 3 minit\" di bahagian bawah. / For the showcase: \"3-minute showcase\" at the bottom of the page.",
    "",
    "Tidak perlu internet, log masuk atau pemasangan. Tiada apa-apa disimpan atau dihantar.",
    "No internet, login or installation is needed. Nothing is saved or sent.",
    "",
    "Jika halaman dimuat semula semasa tayangan, ia bersambung pada langkah yang sama.",
    "If the page is reloaded during the showcase, it continues at the same step.",
    "",
    "Borang dan Excel pentaksiran / Assessment forms and Excel:",
    "  3 Kit Taksir - GSCA Toolkit",
    "",
    "Jika index.html gagal / If index.html fails:",
    "  1 Pelajaran - Lesson\\index.html, PowerPoint, PDF",
    "  2 Sandaran - Fallback\\index.html",
    "",
    "Penjanaan AI tidak berfungsi luar talian. / AI generation does not work offline.",
    "Semua kelas, murid dan kos ialah rekaan atau andaian. / All classes, students and costs are invented or assumed.",
    "Dua organisasi awam adalah sebenar, tetapi bukan rakan kongsi. Yang lain ialah rekaan. / Two public organisations are real, but they are not partners. The others are invented.",
    "",
  ].join("\r\n"),
);
if (!process.env.CHROME_PATH) console.log("PDFs skipped: set CHROME_PATH to Chrome or Edge to make them.");
