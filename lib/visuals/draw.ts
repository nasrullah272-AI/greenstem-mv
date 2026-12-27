/**
 * Drawing tools and templates for the teaching visuals (SPEC 18.11).
 *
 * Everything here is fixed text and numbers from this repository. No lesson text, teacher
 * text or AI output is ever placed in a drawing, so nothing needs escaping or trusting.
 * No drawing uses ids, so the same one can appear many times on a page.
 *
 * Two looks, one geometry: "slide" is coloured for projection, "print" is white with
 * light lines to save ink. Meaning never depends on colour: each kind of heat transfer
 * has its own line style and number, and models have letters.
 */
export type Look = "slide" | "print";

const INK = "#0e2a1c";
const GREY = "#3b5446";
const SUN = "#8a4a00"; // radiation: wavy
const HOT = "#b3261e"; // conduction: thick, straight
const AIR = "#1c5f8a"; // convection: dashed, curved
const CARD = "#efe3cf";
export const FONT = "Arial, Helvetica, sans-serif";

type TextOptions = { size?: number; anchor?: "start" | "middle" | "end"; bold?: boolean; fill?: string };
export function text(x: number, y: number, s: string, { size = 18, anchor = "middle", bold = false, fill = INK }: TextOptions = {}): string {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ""} fill="${fill}">${s}</text>`;
}

/** Splits fixed text into lines of at most `max` characters. */
export function wrap(s: string, max: number): string[] {
  const lines: string[] = [];
  for (const word of s.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
export function para(x: number, y: number, s: string, max: number, o: TextOptions = {}): string {
  const step = (o.size ?? 18) * 1.25;
  return wrap(s, max).map((l, i) => text(x, y + i * step, l, o)).join("");
}

const line = (d: string, stroke = INK, width = 3, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" ${extra}/>`;
function head(x: number, y: number, angle: number, fill: string, size = 13): string {
  return `<path d="M0 0L${-size} ${-size * 0.55}V${size * 0.55}z" fill="${fill}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
}
const deg = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

/** Radiation: a wavy arrow. */
export function radiation(x1: number, y1: number, x2: number, y2: number): string {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const waves = Math.floor((length - 20) / 16);
  let d = "M0 0";
  for (let i = 0; i < waves * 2; i++) d += `q4 ${i % 2 ? 7 : -7} 8 0`;
  const a = deg(x2 - x1, y2 - y1);
  return `<g transform="translate(${x1} ${y1}) rotate(${a.toFixed(1)})">${line(`${d}L${(length - 10).toFixed(0)} 0`, SUN)}${head(length, 0, 0, SUN)}</g>`;
}
/** Conduction: a thick straight arrow. */
export function conduction(x1: number, y1: number, x2: number, y2: number): string {
  const a = deg(x2 - x1, y2 - y1);
  const k = 1 - 12 / Math.hypot(x2 - x1, y2 - y1);
  return line(`M${x1} ${y1}L${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}`, HOT, 8) + head(x2, y2, a, HOT, 20);
}
/** Convection: a dashed curved arrow. The last control point sets the direction of the head. */
export function convection(d: string, x: number, y: number, angle: number): string {
  return line(d, AIR, 3.5, 'stroke-dasharray="10 6"') + head(x, y, angle, AIR, 15);
}

export function sun(x: number, y: number, r = 24): string {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 ${-r - 7}v-11" stroke="${INK}" stroke-width="2.5" transform="translate(${x} ${y}) rotate(${a})"/>`);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f5b83d" stroke="${INK}" stroke-width="2"/>${rays.join("")}`;
}
export function badge(x: number, y: number, s: string, r = 15): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${text(x, y + r * 0.42, s, { size: r * 1.2, bold: true })}`;
}
export function mark(x: number, y: number, right: boolean): string {
  const c = right ? "#187540" : HOT;
  return `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${c}" stroke-width="3"/>${line(right ? `M${x - 8} ${y}l6 7l11 -13` : `M${x - 7} ${y - 7}l14 14m0 -14l-14 14`, c, 3.5)}`;
}

/** The thermometer lies level, through a hole in the wall away from the window: bulb inside, scale outside. */
export function thermometer(bulbX: number, y: number, length: number): string {
  return `<path d="M${bulbX} ${y - 5}H${bulbX + length}a5 5 0 0 1 0 10H${bulbX}z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${bulbX}" cy="${y}" r="9" fill="${HOT}" stroke="${INK}" stroke-width="2"/><path d="M${bulbX} ${y}h${length * 0.6}" stroke="${HOT}" stroke-width="4"/>`;
}
/** A small white card between the window and the bulb. */
export const bulbShade = (bulbX: number, y: number) => `<path d="M${bulbX - 20} ${y - 26}V${y + 16}" stroke="${GREY}" stroke-width="6"/>`;

export type Change = "none" | "foil" | "shade" | "insulation" | "unknown";
/** A model classroom, w × h, with its window on the left. (x, y) is the top left of the room under the roof. */
export function room(x: number, y: number, w: number, h: number, look: Look, change: Change = "none"): string {
  const card = look === "slide" ? CARD : "#fff";
  const win = [y + h * 0.3, y + h * 0.72] as const;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
  s += line(`M${x} ${win[0]}V${y}H${x + w}V${y + h}H${x}V${win[1]}`, INK, 3.5);
  s += line(`M${x} ${win[0]}V${win[1]}`, AIR, 2, 'stroke-dasharray="3 3"'); // clear plastic
  s += `<rect x="${x - 10}" y="${y - 14}" width="${w + 20}" height="14" fill="${card}" stroke="${INK}" stroke-width="2.5"/>`;
  const top = y - 14;
  if (change === "foil") {
    const n = Math.floor((w + 20) / 9);
    s += `<rect x="${x - 10}" y="${top - 11}" width="${w + 20}" height="11" fill="#e6ecee" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 1; i < n; i++) s += line(`M${x - 10 + i * 9} ${top}l5 -11`, GREY, 1.4);
  } else if (change === "insulation") {
    s += `<rect x="${x - 10}" y="${top - 22}" width="${w + 20}" height="22" fill="${look === "slide" ? "#f7ecd6" : "#fff"}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i * 14 < w + 6; i++) s += `<circle cx="${x + 2 + i * 14}" cy="${top - 11}" r="5" fill="none" stroke="${GREY}" stroke-width="1.6"/>`;
  } else if (change === "shade") {
    s += line(`M${x - 48} ${top - 6}L${x + w + 14} ${top - 30}`, INK, 6) + line(`M${x + 14} ${top}V${top - 17}M${x + w - 6} ${top}V${top - 25}`, GREY, 2.5);
  } else if (change === "unknown") {
    s += `<rect x="${x - 16}" y="${top - 30}" width="${w + 32}" height="26" rx="6" fill="#fff" stroke="${INK}" stroke-width="2" stroke-dasharray="7 5"/>${text(x + w / 2, top - 10, "?", { size: 20, bold: true })}`;
  }
  return s;
}

/** The space behind a drawing: sky and ground for slides, nothing for print. */
export function backdrop(w: number, h: number, ground: number, look: Look): string {
  if (look === "print") return `<rect width="${w}" height="${h}" fill="#fff"/>`;
  return `<rect width="${w}" height="${h}" rx="14" fill="#e3f1fa"/><path d="M0 ${ground}H${w}V${h - 14}a14 14 0 0 1 -14 14H14a14 14 0 0 1 -14 -14z" fill="#cfe6c9"/>`;
}
export function panel(x: number, y: number, w: number, h: number, look: Look): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${look === "slide" ? "#7fb08c" : GREY}" stroke-width="${look === "slide" ? 2.5 : 1.2}"/>`;
}

/** Step strip: six numbered pictures, two rows of three. 1000 × 440. */
export function steps(items: { n: string; art: string; caption: string }[], look: Look): string {
  return (
    (look === "slide" ? `<rect width="1000" height="440" rx="14" fill="#e4f0e5"/>` : `<rect width="1000" height="440" fill="#fff"/>`) +
    items
      .map(({ n, art, caption }, i) => {
        const x = 10 + (i % 3) * 330;
        const y = 10 + Math.floor(i / 3) * 214;
        return panel(x, y, 320, 206, look) + `<g transform="translate(${x + 4} ${y + 4})">${art}</g>` + badge(x + 176, y + 26, n) + para(x + 160, y + 66, caption, 15, { size: 18, anchor: "start" });
      })
      .join("")
  );
}

/** Squared paper with two axes. Major lines every five small squares. */
function squares(x: number, y: number, cols: number, rows: number, size: number): string {
  const w = cols * size;
  const h = rows * size;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
  for (let i = 0; i <= cols; i++) s += line(`M${x + i * size} ${y}v${h}`, i % 5 ? "#d5e6d7" : "#8fae97", i % 5 ? 0.8 : 1.3);
  for (let i = 0; i <= rows; i++) s += line(`M${x} ${y + h - i * size}h${w}`, i % 5 ? "#d5e6d7" : "#8fae97", i % 5 ? 0.8 : 1.3);
  return s + line(`M${x} ${y}v${h}h${w}`, INK, 2.5);
}
export type Axes = { x: string; y: string };
/** A graph for students to complete. It has no way to receive data. 760 × 470. */
export function blankGraph(axes: Axes, support?: { note: string; start: string }): string {
  const [x, y, size, cols, rows] = [100, 20, 18, 35, 20];
  const bottom = y + rows * size;
  let s = `<rect width="760" height="470" fill="#fff"/>` + squares(x, y, cols, rows, size);
  s += text(x + (cols * size) / 2, bottom + 52, axes.x, { size: 18, bold: true });
  s += `<g transform="translate(28 ${y + (rows * size) / 2}) rotate(-90)">${text(0, 0, axes.y, { size: 18, bold: true })}</g>`;
  if (support) {
    for (let i = 0; i <= 6; i++) s += text(x + i * 5 * size, bottom + 24, String(i * 2), { size: 17 });
    for (let i = 0; i <= 4; i++) s += `<rect x="${x - 50}" y="${bottom - i * 5 * size - 12}" width="42" height="24" fill="#fff" stroke="${GREY}" stroke-width="1.3"/>`;
    s += text(x + 8, bottom - 8, support.start, { size: 15, anchor: "start", fill: GREY });
    s += text(x + (cols * size) / 2, bottom + 78, support.note, { size: 16, fill: GREY });
  }
  return s;
}

/**
 * Teacher only: three possible shapes of a result, with no numbers on either axis. All three
 * are shown together so that none looks like the expected answer. 1000 × 430.
 */
export function trends(axes: Axes, stamp: string, items: { title: string; meaning: string; b: number }[], names: [string, string]): string {
  return (
    `<rect width="1000" height="430" fill="#fff"/>` +
    items
      .map(({ title, meaning, b }, i) => {
        const x = 14 + i * 330;
        const [gx, gy, w, h] = [x + 30, 48, 262, 190];
        const curve = (k: number) => Array.from({ length: 7 }, (_, j) => [gx + 6 + j * 36, gy + h - 24 - 122 * k * (1 - Math.exp(-j / 2.6))] as const);
        const path = (pts: (readonly [number, number])[]) => pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join("");
        const [A, B] = [curve(b > 1 ? 1 / b : 1), curve(b > 1 ? 1 : b)];
        const endLabel = (pts: (readonly [number, number])[], s: string, up: boolean, fill: string) => text(pts[6]![0] + 14, pts[6]![1] + (up ? 0 : 12), s, { size: 18, bold: true, anchor: "start", fill });
        return (
          text(x + 160, 28, title, { size: 18, bold: true }) +
          `<rect x="${gx}" y="${gy}" width="${w}" height="${h}" fill="#fff" stroke="#d5e6d7"/>` +
          line(`M${gx} ${gy}v${h}h${w}`, INK, 2.5) +
          line(path(A), HOT, 3) + A.map((p) => `<circle cx="${p[0]}" cy="${p[1].toFixed(0)}" r="5" fill="${HOT}"/>`).join("") +
          line(path(B), AIR, 3, 'stroke-dasharray="8 5"') + B.map((p) => `<rect x="${p[0] - 5}" y="${(p[1] - 5).toFixed(0)}" width="10" height="10" fill="#fff" stroke="${AIR}" stroke-width="2.5"/>`).join("") +
          endLabel(A, "A", b <= 1, HOT) + endLabel(B, "B", b > 1, AIR) +
          text(gx + w / 2, gy + h + 22, axes.x, { size: 15 }) +
          `<g transform="translate(${gx - 12} ${gy + h / 2}) rotate(-90)">${text(0, 0, axes.y, { size: 15 })}</g>` +
          `<rect x="${gx + 4}" y="${gy + 4}" width="286" height="26" rx="4" fill="#fdf0d2" stroke="#7a4b00"/>` + text(gx + 147, gy + 22, stamp, { size: 12.5, bold: true, fill: "#5c3800" }) +
          para(x + 160, gy + h + 54, meaning, 34, { size: 16 })
        );
      })
      .join("") +
    text(500, 412, `●  ${names[0]}        □  ${names[1]}`, { size: 16, bold: true })
  );
}

export { AIR, CARD, GREY, HOT, INK, SUN, line };
