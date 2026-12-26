/**
 * PowerPoint version of the teaching slides (T06b, SPEC 5.2), made in the
 * teacher's browser with pptxgenjs. Same slides as slide mode; teacher actions
 * become speaker notes. Nothing is sent to a server or stored.
 */
import type PptxGenJS from "pptxgenjs";
import type { Slide } from "./slides";

const BRAND = "17693F";
const INK = "10231A";
const MUTED = "4A5D52";
const FONT = "Arial";
/** About how many characters of a title fit on one line at 32 pt. */
const TITLE_LINE = 50;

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

/** Adds every slide to a pptxgenjs presentation (16:9, editable text boxes). */
export function fillDeck(pptx: PptxGenJS, slides: Slide[]): PptxGenJS {
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.author = "GreenSTEM";
  pptx.title = slides[0]?.title ?? "GreenSTEM";

  slides.forEach((s, i) => {
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 0.45, w: 1.0, h: 0.08, fill: { color: BRAND }, line: { color: BRAND } });
    // A long title takes a second line: everything below moves down, so nothing overlaps.
    const down = s.title.length > TITLE_LINE ? 0.5 : 0;
    slide.addText(s.title, { x: 0.6, y: 0.65, w: 12.1, h: 1.0 + down, fontFace: FONT, fontSize: 32, bold: true, color: INK, valign: "top" });
    if (s.subtitle) {
      slide.addText(s.subtitle, { x: 0.6, y: 1.6 + down, w: 12.1, h: 0.7, fontFace: FONT, fontSize: 20, color: MUTED, valign: "top" });
    }
    if (s.bullets.length > 0) {
      slide.addText(
        s.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true } })),
        { x: 0.6, y: (s.subtitle ? 2.4 : 1.9) + down, w: 12.1, h: 4.4 - down, fontFace: FONT, fontSize: 20, color: INK, valign: "top", paraSpaceAfter: 8, fit: "shrink" },
      );
    }
    slide.addText(`GreenSTEM · ${s.label} · ${i + 1}/${slides.length}`, { x: 0.6, y: 6.9, w: 12.1, h: 0.35, fontFace: FONT, fontSize: 10, color: MUTED, align: "right" });
    if (s.notes.length > 0) slide.addNotes(s.notes.join("\n"));
  });
  return pptx;
}

/** Loads pptxgenjs only when asked for, builds the deck and downloads it. */
export async function downloadPptx(slides: Slide[]): Promise<void> {
  const { default: Pptx } = await import("pptxgenjs");
  const deck = fillDeck(new Pptx(), slides);
  await deck.writeFile({ fileName: pptxFileName(slides[0]?.title ?? "") });
}
