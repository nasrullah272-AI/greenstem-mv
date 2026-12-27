/**
 * A small QR code maker for equipment labels (T17), so no library and no online service is needed.
 * One fixed size only: version 5, error level L, up to 106 bytes. Returns null if the text is longer.
 */
const SIZE = 37;
const DATA = 108;
const ECC = 26;

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = x & 128 ? (x << 1) ^ 0x11d : x << 1;
}
const mul = (a: number, b: number) => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);

function errorCorrection(data: number[]): number[] {
  let gen = [1];
  for (let i = 0; i < ECC; i++) {
    const next = Array<number>(gen.length + 1).fill(0);
    gen.forEach((g, j) => {
      next[j]! ^= g;
      next[j + 1]! ^= mul(g, EXP[i]!);
    });
    gen = next;
  }
  const rem = [...data, ...Array<number>(ECC).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const f = rem[i]!;
    if (f) gen.forEach((g, j) => (rem[i + j]! ^= mul(g, f)));
  }
  return rem.slice(data.length);
}

/** Rows of dark (true) and light modules, without the quiet border. */
export function qr(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > DATA - 2) return null;

  const bits: number[] = [];
  const push = (v: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1);
  };
  push(4, 4); // byte mode
  push(bytes.length, 8);
  bytes.forEach((b) => push(b, 8));
  push(0, 4);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join("").padEnd(8, "0"), 2));
  for (let i = 0; data.length < DATA; i++) data.push(i % 2 ? 0x11 : 0xec);
  const stream = [...data, ...errorCorrection(data)];

  const m: (boolean | null)[][] = Array.from({ length: SIZE }, () => Array<boolean | null>(SIZE).fill(null));
  const put = (r: number, c: number, v: boolean) => {
    if (r >= 0 && c >= 0 && r < SIZE && c < SIZE) m[r]![c] = v;
  };
  const ring = (r0: number, c0: number, radius: number, dark: (d: number) => boolean) => {
    for (let r = -radius; r <= radius; r++) for (let c = -radius; c <= radius; c++) put(r0 + r, c0 + c, dark(Math.max(Math.abs(r), Math.abs(c))));
  };
  for (const [r, c] of [[3, 3], [3, SIZE - 4], [SIZE - 4, 3]] as const) ring(r, c, 4, (d) => d !== 2 && d !== 4);
  ring(30, 30, 2, (d) => d !== 1);
  for (let i = 8; i < SIZE - 8; i++) {
    put(6, i, i % 2 === 0);
    put(i, 6, i % 2 === 0);
  }

  // Format: level L (01), mask 0 (000), with its check bits.
  const format = 0b01000;
  let rem = format << 10;
  for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  const f = ((format << 10) | rem) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const on = ((f >> i) & 1) === 1;
    if (i < 6) put(i, 8, on);
    else if (i < 8) put(i + 1, 8, on);
    else if (i === 8) put(8, 7, on);
    else put(8, 14 - i, on);
    if (i < 8) put(8, SIZE - 1 - i, on);
    else put(SIZE - 15 + i, 8, on);
  }
  put(SIZE - 8, 8, true);

  let k = 0;
  for (let right = SIZE - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--; // the timing column is skipped
    for (let i = 0; i < SIZE; i++) {
      const r = up ? SIZE - 1 - i : i;
      for (const c of [right, right - 1]) {
        if (m[r]![c] !== null) continue;
        const bit = k < stream.length * 8 && ((stream[k >> 3]! >> (7 - (k & 7))) & 1) === 1;
        k++;
        m[r]![c] = bit !== ((r + c) % 2 === 0);
      }
    }
  }
  return m as boolean[][];
}

/** One SVG path for the dark modules, with a four-module quiet border. Side length: 45. */
export const QR_SIDE = SIZE + 8;
export const qrPath = (m: boolean[][]) => m.flatMap((row, r) => row.flatMap((on, c) => (on ? [`M${c + 4} ${r + 4}h1v1h-1z`] : []))).join("");
