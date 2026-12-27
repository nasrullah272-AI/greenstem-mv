/**
 * The catalogue of teaching visuals (SPEC 18.11, T15v). A lesson names a visual; it never
 * carries a drawing. Student and teacher visuals have separate name lists, and the lesson
 * schema accepts only student names on slides and worksheets, so a teacher-only drawing
 * there makes the lesson invalid and fails the build.
 *
 * To add one: draw it in draw.ts terms, add it here with both languages, and have a
 * subject teacher check it.
 */
import type { Lang } from "../i18n";
import {
  AIR, backdrop, badge, blankGraph, bulbShade, conduction, convection, FONT, GREY, HOT, INK, line, mark, panel, para,
  radiation, room, steps, SUN, sun, text, thermometer, trends, type Change, type Look,
} from "./draw";

export const STUDENT_VISUALS = [
  "heat-scene", "heat-question", "heat-paths", "fair-test-models", "design-options", "thermometer-position",
  "build-steps", "test-steps", "graph-blank", "graph-scaled",
] as const;
export const TEACHER_VISUALS = ["heat-paths-annotated", "graph-trends"] as const;
export type StudentVisual = (typeof STUDENT_VISUALS)[number];
export type VisualName = StudentVisual | (typeof TEACHER_VISUALS)[number];

/** Where a visual came from. Left out means drawn for GreenSTEM; anything else must name its owner and licence. */
export type VisualSource = { title: string; author: string; url: string; licence: string };

type Words = Record<Lang, string>;
type Entry = { w: number; h: number; title: Words; alt: Words; source?: VisualSource; draw: (tr: (ms: string, en: string) => string, look: Look) => string };
type Tr = Parameters<Entry["draw"]>[0];

const axes = (tr: Tr) => ({ x: tr("Masa (minit)", "Time (minutes)"), y: tr("Suhu udara (°C)", "Air temperature (°C)") });

/** Concept diagram. The core is 620 × 440; labels add a column on the right. */
function heat(tr: Tr, look: Look, show: "scene" | "numbers"): string {
  let s = backdrop(620, 440, 384, look) + sun(80, 74) + room(250, 176, 310, 206, look);
  s += text(262, 226, tr("tingkap", "window"), { size: 17, anchor: "start" }) + text(500, 152, tr("bumbung", "roof"), { size: 17, anchor: "start" });
  if (show === "numbers") {
    s += radiation(116, 92, 392, 158) + radiation(104, 112, 322, 374);
    s += conduction(478, 150, 478, 212);
    s += convection("M352 362C340 310 350 260 402 244H470", 484, 244, 0) + convection("M512 262C540 290 540 330 516 352", 508, 360, 135);
    s += badge(232, 100, "1") + badge(508, 196, "2") + badge(430, 300, "3");
  }
  return s;
}
type Note = { n: string; name: string; fill: string; sample: (x: number, y: number) => string; note: string };
const heatNotes = (tr: Tr, teacher: boolean): Note[] => [
  {
    n: "1", name: tr("Sinaran", "Radiation"), fill: SUN, sample: (x, y) => radiation(x, y, x + 76, y),
    note: teacher
      ? tr("Diserap oleh bumbung dan lantai. Kerajang memantulkan sebahagiannya; teduhan menghalangnya sebelum sampai.", "Absorbed by the roof and floor. Foil reflects some; shade stops it before it arrives.")
      : tr("Dari matahari ke bumbung, dan melalui tingkap ke lantai.", "From the sun to the roof, and through the window to the floor."),
  },
  {
    n: "2", name: tr("Konduksi", "Conduction"), fill: HOT, sample: (x, y) => conduction(x, y, x + 76, y),
    note: teacher
      ? tr("Melalui bahan bumbung. Penebat memperlahankannya, tetapi tidak menghentikannya.", "Through the roof material. Insulation slows it but does not stop it.")
      : tr("Melalui bahan bumbung, dari luar ke dalam.", "Through the roof material, from outside to inside."),
  },
  {
    n: "3", name: tr("Perolakan", "Convection"), fill: AIR, sample: (x, y) => convection(`M${x} ${y}h62`, x + 76, y, 0),
    note: teacher
      ? tr("Udara di atas lantai panas naik. Udara yang dipanaskan bumbung cenderung kekal di atas, jadi ketinggian termometer mesti sama.", "Air above the warm floor rises. Air warmed by the roof tends to stay near the top, so thermometer height must match.")
      : tr("Udara yang dipanaskan oleh lantai naik; udara lebih sejuk turun.", "Air warmed by the floor rises; cooler air sinks."),
  },
];
function heatLabelled(tr: Tr, look: Look, teacher: boolean): string {
  const notes = heatNotes(tr, teacher)
    .map((k, i) => {
      const y = 30 + i * 128;
      return badge(650, y, k.n) + text(676, y + 7, k.name, { size: 21, bold: true, anchor: "start", fill: k.fill }) + k.sample(838, y) + para(640, y + 36, k.note, teacher ? 42 : 36, { size: teacher ? 16 : 18, anchor: "start" });
    })
    .join("");
  return `<rect width="1000" height="440" fill="#fff"/>${heat(tr, look, "numbers")}${notes}${text(640, 428, tr("Anak panah menunjukkan arah, bukan jumlah haba.", "Arrows show direction, not the amount of heat."), { size: 15, anchor: "start", fill: GREY })}`;
}

/** One model with its thermometer, for the set-up drawings. */
const model = (x: number, y: number, look: Look, change: Change) => room(x, y, 220, 140, look, change) + bulbShade(x + 110, y + 70) + thermometer(x + 110, y + 70, 160);

function fairTest(tr: Tr, look: Look): string {
  const one = (x: number, change: Change, name: string, sub: string) =>
    radiation(x - 70, 84, x + 40, change === "none" ? 158 : 130) + model(x, 178, look, change) + text(x + 110, 346, name, { size: 21, bold: true }) + text(x + 110, 370, sub, { size: 17 });
  return (
    backdrop(1000, 440, 318, look) + sun(60, 52, 20) + text(100, 40, tr("Sumber haba yang sama untuk kedua-dua model", "The same heat source for both models"), { size: 18, anchor: "start" }) +
    one(140, "none", tr("A · Kawalan", "A · Control"), tr("tiada perubahan", "no change")) +
    one(600, "unknown", tr("B · Model ujian", "B · Test model"), tr("satu perubahan pilihan kumpulan", "one change your group chooses")) +
    text(500, 408, tr("Tetapkan: kotak, tingkap, kedudukan, sumber haba, suhu awal, masa.", "Keep the same: box, window, position, heat source, starting temperature, time."), { size: 18, bold: true }) +
    text(500, 430, tr("Ukur suhu udara di tengah kotak, bukan suhu bumbung.", "Measure the air in the middle of the box, not the roof."), { size: 17 })
  );
}

function fourPanels(look: Look, items: { art: (x: number, y: number) => string; name: string; note: string; right?: boolean }[]): string {
  return (
    (look === "slide" ? `<rect width="1000" height="400" rx="14" fill="#e4f0e5"/>` : `<rect width="1000" height="400" fill="#fff"/>`) +
    items
      .map(({ art, name, note, right }, i) => {
        const x = 10 + i * 247;
        return panel(x, 10, 239, 380, look) + art(x + 58, 100) + (right === undefined ? "" : mark(x + 28, 36, right)) + para(x + 119, 246, name, 21, { size: 19, bold: true }) + para(x + 119, 300, note, 25, { size: 17 });
      })
      .join("")
  );
}
const designOptions = (tr: Tr, look: Look) => {
  const art = (c: Change) => (x: number, y: number) => room(x, y, 130, 100, look, c);
  return fourPanels(look, [
    { art: art("foil"), name: tr("Bumbung pemantul", "Reflective roof"), note: tr("Lapisan berkilat di luar bumbung.", "A shiny layer on the outside of the roof.") },
    { art: art("shade"), name: tr("Teduhan luar", "Outside shade"), note: tr("Kad di luar, dengan ruang udara di bawahnya.", "A card outside, with an air gap below it.") },
    { art: art("insulation"), name: tr("Penebat bumbung", "Roof insulation"), note: tr("Lapisan yang memerangkap udara.", "A layer that traps air.") },
    { art: art("unknown"), name: tr("Idea kumpulan sendiri", "Your group's own idea"), note: tr("Satu perubahan pasif, diluluskan oleh guru.", "One passive change, approved by the teacher.") },
  ]);
};
const thermometerPosition = (tr: Tr, look: Look) => {
  const box = (x: number, y: number) => room(x, y, 130, 110, look);
  return fourPanels(look, [
    { right: true, art: (x, y) => box(x, y) + bulbShade(x + 65, y + 55) + thermometer(x + 65, y + 55, 104), name: tr("Betul", "Correct"), note: tr("Bebuli di tengah, teduh dan tidak menyentuh kotak.", "Bulb in the middle, shaded, touching nothing.") },
    { right: false, art: (x, y) => box(x, y) + thermometer(x + 10, y + 100, 159), name: tr("Menyentuh kotak", "Touching the box"), note: tr("Ini mengukur suhu permukaan, bukan udara.", "This measures the surface, not the air.") },
    { right: false, art: (x, y) => box(x, y) + radiation(x - 50, y + 4, x + 54, y + 52) + thermometer(x + 65, y + 55, 104), name: tr("Terkena cahaya terus", "In direct sunlight"), note: tr("Sinaran memanaskan bebuli, jadi bacaan terlalu tinggi.", "Radiation heats the bulb, so it reads too high.") },
    { right: false, art: (x, y) => box(x, y) + thermometer(x + 65, y + 20, 104) + line(`M${x - 14} ${y + 55}H${x + 128}`, GREY, 1.6, 'stroke-dasharray="5 5"'), name: tr("Ketinggian berbeza", "Different heights"), note: tr("Udara di atas selalunya lebih panas. A dan B mesti sama tinggi.", "Air near the top is often warmer. A and B must match.") },
  ]);
};

/** Small pictures for the step strips, inside 150 × 198. */
const small = (inner: string) => `<g transform="translate(4 40)">${inner}</g>`;
const pair = (look: Look, change: Change, inner = "") =>
  small(room(14, 34, 42, 40, look) + text(35, 96, "A", { size: 17, bold: true }) + room(80, 34, 42, 40, look, change) + text(101, 96, "B", { size: 17, bold: true }) + inner);
const clock = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/>${line(`M${x} ${y - r * 0.65}V${y}l${r * 0.5} ${r * 0.3}`, INK, 3)}`;
const buildSteps = (tr: Tr, look: Look) =>
  steps(
    [
      { n: "!", art: small(line("M34 104L104 34l16 16L50 120z", GREY, 3) + line("M98 40l16 16", GREY, 3) + mark(116, 104, false)), caption: tr("Guru sahaja memotong kotak dengan pisau.", "Only the teacher cuts the boxes with a knife.") },
      { n: "1", art: pair(look, "none"), caption: tr("Labelkan A dan B. Tampal plastik lut sinar pada tingkap.", "Label A and B. Tape clear plastic over the windows.") },
      { n: "2", art: small(room(14, 30, 90, 76, look) + thermometer(59, 68, 78)), caption: tr("Masukkan termometer. Bebuli di tengah kotak.", "Insert the thermometer. Bulb in the middle.") },
      { n: "3", art: small(room(14, 30, 90, 76, look) + bulbShade(59, 68) + thermometer(59, 68, 78)), caption: tr("Teduhkan bebuli dengan kad kecil, sama pada A dan B.", "Shade the bulb with a small card, the same in A and B.") },
      { n: "4", art: small(room(24, 46, 90, 70, look) + line("M69 -4V18", INK, 4) + `<path d="M58 14h22L69 28z" fill="${INK}"/>`), caption: tr("Tutup kedua-dua kotak dengan cara yang sama.", "Close both boxes in the same way.") },
      { n: "5", art: pair(look, "unknown", ""), caption: tr("Selepas Ujian 1: satu perubahan pada B sahaja.", "After Test 1: one change, on B only.") },
    ],
    look,
  );
const testSteps = (tr: Tr, look: Look) =>
  steps(
    [
      { n: "1", art: pair(look, "none", line("M2 78H144", GREY, 2.5)), caption: tr("Letakkan bersebelahan, arah sama. Tanda tempatnya.", "Put them side by side, facing the same way. Mark the place.") },
      { n: "2", art: small(text(76, 34, "A  =  B ?", { size: 24, bold: true }) + clock(76, 82, 30)), caption: tr("Tunggu bacaan hampir sama. Rekod minit 0.", "Wait until the readings nearly match. Record minute 0.") },
      { n: "3", art: small(sun(30, 8, 15) + radiation(44, 30, 40, 70) + radiation(56, 14, 106, 66) + room(16, 90, 40, 36, look) + room(88, 90, 40, 36, look)), caption: tr("Dedahkan A dan B kepada haba pada masa yang sama.", "Expose A and B to the heat at the same time.") },
      { n: "4", art: small(clock(76, 40, 34) + text(76, 104, "0 · 2 · 4 … 12", { size: 18, bold: true })), caption: tr("Baca setiap 2 minit. Jangan buka kotak.", "Read every 2 minutes. Do not open the boxes.") },
      { n: "5", art: small(text(76, 34, tr("minit 12", "minute 12"), { size: 18, bold: true }) + text(76, 60, "−", { size: 26, bold: true }) + text(76, 86, tr("minit 0", "minute 0"), { size: 18, bold: true })), caption: tr("Kira kenaikan suhu bagi A dan bagi B.", "Work out the temperature rise for A and for B.") },
      { n: "6", art: pair(look, "unknown"), caption: tr("Pasang perubahan pada B. Ulang dengan cara yang sama.", "Fit the change to B. Repeat in the same way.") },
    ],
    look,
  );

const STAMP = (tr: Tr) => tr("Trend ilustrasi — bukan hasil eksperimen", "Illustrative trend — not experimental results");

const CATALOGUE: Record<VisualName, Entry> = {
  "heat-scene": {
    w: 620, h: 440, title: { ms: "Model kelas di bawah matahari", en: "A model classroom in the sun" },
    alt: { ms: "Matahari di sebelah kiri dan model kelas dengan bumbung rata serta tingkap di dinding kiri. Tiada anak panah.", en: "The sun on the left and a model classroom with a flat roof and a window in its left wall. No arrows." },
    draw: (tr, look) => heat(tr, look, "scene"),
  },
  "heat-question": {
    w: 620, h: 440, title: { ms: "Namakan pemindahan haba 1, 2 dan 3", en: "Name heat transfers 1, 2 and 3" },
    alt: {
      ms: "Model kelas dengan tiga laluan haba bernombor: 1, anak panah beralun dari matahari ke bumbung dan melalui tingkap ke lantai; 2, anak panah tebal menembusi bumbung; 3, anak panah putus-putus melengkung di udara dalam bilik.",
      en: "A model classroom with three numbered heat paths: 1, wavy arrows from the sun to the roof and through the window to the floor; 2, a thick arrow through the roof; 3, dashed curved arrows in the air inside.",
    },
    draw: (tr, look) => heat(tr, look, "numbers"),
  },
  "heat-paths": {
    w: 1000, h: 440, title: { ms: "Bagaimana haba masuk ke dalam model kelas", en: "How heat gets into the model classroom" },
    alt: {
      ms: "Sinaran dari matahari sampai ke bumbung dan melalui tingkap ke lantai. Konduksi membawa haba melalui bahan bumbung. Perolakan: udara yang dipanaskan oleh lantai naik dan udara lebih sejuk turun.",
      en: "Radiation from the sun reaches the roof and, through the window, the floor. Conduction carries heat through the roof material. Convection: air warmed by the floor rises and cooler air sinks.",
    },
    draw: (tr, look) => heatLabelled(tr, look, false),
  },
  "heat-paths-annotated": {
    w: 1000, h: 440, title: { ms: "Rajah jawapan beranotasi", en: "Annotated answer diagram" },
    alt: {
      ms: "Rajah laluan haba dengan nota guru. Kerajang memantulkan sebahagian sinaran, teduhan menghalangnya, penebat memperlahankan konduksi, dan udara panas berkumpul di bahagian atas.",
      en: "The heat path diagram with teacher notes. Foil reflects some radiation, shade blocks it, insulation slows conduction, and warm air gathers near the top.",
    },
    draw: (tr, look) => heatLabelled(tr, look, true),
  },
  "fair-test-models": {
    w: 1000, h: 440, title: { ms: "Model kawalan dan model ujian", en: "Control and test models" },
    alt: {
      ms: "Dua model yang sama di bawah sumber haba yang sama. Model A tidak diubah. Model B mempunyai satu perubahan yang dipilih oleh kumpulan. Termometer berada di tengah kedua-dua kotak pada ketinggian yang sama.",
      en: "Two identical models under the same heat source. Model A is unchanged. Model B has one change chosen by the group. The thermometer is in the middle of both boxes at the same height.",
    },
    draw: fairTest,
  },
  "design-options": {
    w: 1000, h: 400, title: { ms: "Empat kemungkinan reka bentuk", en: "Four possible designs" },
    alt: {
      ms: "Empat model yang sama besar: lapisan berkilat pada bumbung, teduhan kad di luar dengan ruang udara, lapisan penebat pada bumbung, dan tanda soal untuk idea kumpulan sendiri.",
      en: "Four models of equal size: a shiny layer on the roof, an outside card shade with an air gap, an insulating layer on the roof, and a question mark for the group's own idea.",
    },
    draw: designOptions,
  },
  "thermometer-position": {
    w: 1000, h: 400, title: { ms: "Kedudukan termometer", en: "Where to put the thermometer" },
    alt: {
      ms: "Satu kedudukan betul: bebuli di tengah, teduh dan tidak menyentuh kotak. Tiga kedudukan salah: menyentuh kotak, terkena cahaya terus, dan ketinggian yang berbeza.",
      en: "One correct position: bulb in the middle, shaded and touching nothing. Three wrong ones: touching the box, in direct sunlight, and at a different height.",
    },
    draw: thermometerPosition,
  },
  "build-steps": {
    w: 1000, h: 440, title: { ms: "Langkah membina", en: "How to build" },
    alt: {
      ms: "Keselamatan: guru sahaja memotong kotak. 1 labelkan kotak dan tampal plastik pada tingkap. 2 masukkan termometer. 3 teduhkan bebuli. 4 tutup kedua-dua kotak dengan cara yang sama. 5 selepas Ujian 1, ubah B sahaja.",
      en: "Safety: only the teacher cuts the boxes. 1 label the boxes and tape plastic over the windows. 2 insert the thermometer. 3 shade the bulb. 4 close both boxes in the same way. 5 after Test 1, change B only.",
    },
    draw: buildSteps,
  },
  "test-steps": {
    w: 1000, h: 440, title: { ms: "Langkah menguji", en: "How to test" },
    alt: {
      ms: "1 letakkan A dan B bersebelahan. 2 tunggu bacaan hampir sama dan rekod minit 0. 3 dedahkan kepada haba serentak. 4 baca setiap 2 minit hingga minit 12. 5 kira kenaikan suhu. 6 pasang perubahan pada B dan ulang.",
      en: "1 put A and B side by side. 2 wait until the readings nearly match and record minute 0. 3 expose both to the heat together. 4 read every 2 minutes up to minute 12. 5 work out the temperature rise. 6 fit the change to B and repeat.",
    },
    draw: testSteps,
  },
  "graph-blank": {
    w: 760, h: 470, title: { ms: "Graf suhu udara melawan masa", en: "Graph of air temperature against time" },
    alt: { ms: "Kertas graf kosong. Paksi mendatar: masa dalam minit. Paksi menegak: suhu udara dalam darjah Celsius. Murid memilih skala.", en: "Blank graph paper. Horizontal axis: time in minutes. Vertical axis: air temperature in degrees Celsius. Students choose the scale." },
    draw: (tr) => blankGraph(axes(tr)),
  },
  "graph-scaled": {
    w: 760, h: 470, title: { ms: "Graf dengan skala, untuk murid yang memerlukan sokongan", en: "Graph with scales, for students who need support" },
    alt: { ms: "Kertas graf kosong dengan paksi masa bertanda 0 hingga 12 minit dan petak untuk menulis skala suhu.", en: "Blank graph paper with the time axis marked 0 to 12 minutes and boxes for writing the temperature scale." },
    draw: (tr) => blankGraph(axes(tr), { start: tr("← tulis suhu permulaan", "← write a starting temperature"), note: tr("Satu petak besar menegak = 1 °C, atau skala lain yang sesuai.", "One large square upwards = 1 °C, or another scale that fits.") }),
  },
  "graph-trends": {
    w: 1000, h: 430, title: { ms: "Tiga bentuk keputusan yang mungkin", en: "Three possible shapes of result" },
    alt: {
      ms: "Trend ilustrasi, bukan hasil eksperimen. Tiga graf tanpa nombor: suhu B naik kurang daripada A; A dan B hampir sama; suhu B naik lebih daripada A.",
      en: "Illustrative trend, not experimental results. Three graphs without numbers: B warms less than A; A and B are almost the same; B warms more than A.",
    },
    draw: (tr) =>
      trends(axes(tr), STAMP(tr), [
        { title: tr("B naik kurang daripada A", "B warms less than A"), b: 0.6, meaning: tr("Bukti hanya jika beza ini jelas lebih besar daripada beza dalam Ujian 1.", "Evidence only if this gap is clearly larger than the gap in Test 1.") },
        { title: tr("A dan B hampir sama", "A and B almost the same"), b: 0.93, meaning: tr("Tidak jelas. Murid tidak boleh mendakwa perubahan itu membantu.", "Unclear. Students cannot claim the change helped.") },
        { title: tr("B naik lebih daripada A", "B warms more than A"), b: 1.45, meaning: tr("Hipotesis tidak disokong. Rekod seadanya dan cari sebab yang mungkin.", "Hypothesis not supported. Record it as it is and look for reasons.") },
      ], [tr("A · Kawalan", "A · Control"), tr("B · Model ujian", "B · Test model")]),
  },
};

export const isTeacherVisual = (name: VisualName): boolean => (TEACHER_VISUALS as readonly string[]).includes(name);

export type Drawing = { svg: string; width: number; height: number; title: string; alt: string; source?: VisualSource };

/** One visual as a complete SVG picture. */
export function drawVisual(name: VisualName, lang: Lang, look: Look): Drawing {
  const e = CATALOGUE[name];
  const body = e.draw((ms, en) => (lang === "en" ? en : ms), look);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.w} ${e.h}" width="${e.w}" height="${e.h}" font-family="${FONT}">${body}</svg>`,
    width: e.w,
    height: e.h,
    title: e.title[lang],
    alt: e.alt[lang],
    source: e.source,
  };
}
