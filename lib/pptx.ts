/**
 * PowerPoint version of the teaching slides (T06b, SPEC 5.2), made in the
 * teacher's browser with pptxgenjs. Same slides as slide mode; teacher actions
 * become speaker notes. Nothing is sent to a server or stored.
 */
import type PptxGenJS from "pptxgenjs";
import type { Dictionary } from "./i18n";
import type { Slide } from "./slides";
import { drawVisual, type StudentVisual } from "./visuals";
import { svgToPng } from "./visuals/png";

const BRAND = "0F4D2E";
const SUN = "F5B83D";
const INK = "10231A";
const MUTED = "4A5D52";
const FONT = "Arial";
/** About how many characters of a title fit on one line at 32 pt. */
const TITLE_LINE = 50;
/** The same for a subtitle at 18 pt. */
const SUBTITLE_LINE = 95;

/** "GreenSTEM - Kenapa Kelas 2 Bestari lebih panas.pptx": letters, digits, spaces and . _ - only. */
export function pptxFileName(title: string): string {
  const safe = title
    .normalize("NFC")
    .replace(/[^\p{L}\p{N} ._-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
    .trim();
  return `GreenSTEM - ${safe || "Rancangan Pengajaran"}.pptx`;
}

/** Pictures of the slides' drawings, by name: PNG data URLs. */
export type Pictures = Partial<Record<StudentVisual, string>>;

const [LEFT, WIDTH, TOP, BOTTOM] = [0.6, 12.13, 1.75, 6.75];

/** Adds every slide to a pptxgenjs presentation (16:9, editable text and tables; drawings as pictures). */
export function fillDeck(pptx: PptxGenJS, slides: Slide[], t: Dictionary["results"]["visuals"], pictures: Pictures = {}): PptxGenJS {
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.author = "GreenSTEM";
  pptx.title = slides[0]?.title ?? "GreenSTEM";

  slides.forEach((s, i) => {
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    // A long title takes a second line: the band grows and everything below moves down, so nothing overlaps.
    const down = s.title.length > TITLE_LINE ? 0.5 : 0;
    const twoLines = (s.subtitle?.length ?? 0) > SUBTITLE_LINE ? 0.3 : 0;
    const band = (s.subtitle ? 1.5 + twoLines : 1.15) + down;
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: band, fill: { color: BRAND }, line: { color: BRAND } });
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: band, w: 13.33, h: 0.08, fill: { color: SUN }, line: { color: SUN } });
    slide.addText(s.title, { x: LEFT, y: 0.2, w: WIDTH, h: 0.75 + down, fontFace: FONT, fontSize: 32, bold: true, color: "FFFFFF", valign: "middle", margin: 0 });
    if (s.subtitle) slide.addText(s.subtitle, { x: LEFT, y: 0.92 + down, w: WIDTH, h: 0.5 + twoLines, fontFace: FONT, fontSize: 18, color: "CFE6D4", valign: "middle", margin: 0, fit: "shrink" });

    const top = Math.max(TOP, band + 0.3);
    const height = BOTTOM - top;
    let credit = "";
    if (s.visual) {
      const data = pictures[s.visual.name];
      if (!data) throw new Error(`No picture for ${s.visual.name}`);
      const d = drawVisual(s.visual.name, s.visual.lang, "slide");
      const space = s.bullets.length > 0 ? 6.9 : WIDTH;
      const w = Math.min(space, (height * d.width) / d.height);
      const h = (w * d.height) / d.width;
      slide.addImage({ data, x: LEFT + WIDTH - space + (space - w) / 2, y: top + (height - h) / 2, w, h, altText: d.alt });
      credit = `${d.source ? `${t.source}: ${d.source.title}, ${d.source.author}, ${d.source.url} · ${t.licence}: ${d.source.licence}` : t.credit} · `;
    }
    if (s.table) {
      const cell = (text: string, bold = false) => ({ text, options: { bold, fill: { color: bold ? "E4F0E5" : "FFFFFF" } } });
      slide.addTable(
        [s.table.columns.map((c) => cell(c, true)), ...s.table.rows.map((r) => s.table!.columns.map((_, k) => cell(k ? "" : r)))],
        { x: LEFT, y: top, w: WIDTH, rowH: Math.min(0.5, height / (s.table.rows.length + 1)), fontFace: FONT, fontSize: 16, color: INK, border: { type: "solid", pt: 1, color: MUTED }, valign: "middle" },
      );
    }
    if (s.bullets.length > 0) {
      slide.addText(
        s.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true } })),
        { x: LEFT, y: top, w: s.visual ? 4.95 : WIDTH, h: height, fontFace: FONT, fontSize: 20, color: INK, valign: "top", paraSpaceAfter: 8, fit: "shrink" },
      );
    }
    slide.addText(`${credit}GreenSTEM · ${s.label} · ${i + 1}/${slides.length}`, { x: LEFT, y: 6.95, w: WIDTH, h: 0.35, fontFace: FONT, fontSize: 10, color: MUTED, align: "right" });
    if (s.notes.length > 0) slide.addNotes(s.notes.join("\n"));
  });
  return pptx;
}

/** Turns the slides' drawings into pictures on this device. Nothing is fetched, so it works offline. */
export async function picturesFor(slides: Slide[]): Promise<Pictures> {
  const out: Pictures = {};
  for (const { visual } of slides) {
    if (visual && !out[visual.name]) {
      const { svg, width, height } = drawVisual(visual.name, visual.lang, "slide");
      out[visual.name] = await svgToPng(svg, width, height);
    }
  }
  return out;
}

/** Loads pptxgenjs only when asked for, builds the deck and downloads it. */
export async function downloadPptx(slides: Slide[], t: Dictionary["results"]["visuals"]): Promise<void> {
  const pictures = await picturesFor(slides);
  const { default: Pptx } = await import("pptxgenjs");
  const deck = fillDeck(new Pptx(), slides, t, pictures);
  await deck.writeFile({ fileName: pptxFileName(slides[0]?.title ?? "") });
}
