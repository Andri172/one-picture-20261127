// one-picture-20261127 — "The World in One Picture"
// A single-file, stdlib-only Node program that draws one 1024x1024 PNG
// summing up the world's news of Friday 27 November 2026.
//
// The five stories, as reported on 27 November 2026:
//   1. Kuwait — a drone strike kills 2 Italian technicians; Iran is blamed and denies it.
//   2. Jazan, Saudi Arabia — a Houthi strike on Aramco's Jazan refinery kills 1.
//   3. Brussels — the EU summit fails to agree a budget or a Ukraine loan.
//   4. Washington — Trump says he asked Putin to pull back aggression in Europe.
//   5. DR Congo — the Ebola outbreak passes 12,000 cases, with 5,904 deaths.
// Also: Thanksgiving storms cut power to 800,000+ Americans; Shanghai stocks post
// their biggest one-day gain in over two years; New Zealand's election is deadlocked.
//
// No network, no clock, no randomness: two runs write byte-identical files.

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- palette
type RGB = [number, number, number];
const CREAM: RGB = [247, 241, 227];
const INK: RGB = [26, 26, 26];
const RED: RGB = [185, 28, 28];
const GREY: RGB = [107, 114, 128];
const MAP_DOT: RGB = [75, 85, 99];
const WHITE: RGB = [255, 255, 255];
const RULE: RGB = [26, 26, 26];

// ---------------------------------------------------------------- canvas
const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 4);

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
  px[i + 3] = 255;
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function disc(cx: number, cy: number, r: number, c: RGB): void {
  const x0 = Math.floor(cx - r);
  const x1 = Math.ceil(cx + r);
  const y0 = Math.floor(cy - r);
  const y1 = Math.ceil(cy + r);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r * r) setPixel(x, y, c);
    }
  }
}

function hline(x0: number, x1: number, y: number, thick: number, c: RGB): void {
  fillRect(x0, y, x1 - x0, thick, c);
}

// ---------------------------------------------------------------- 5x7 font
// Each glyph is 7 rows; each row is a 5-bit number, bit 4 = leftmost column.
const FONT: Record<string, number[]> = {
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  B: [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
  C: [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  D: [0b11110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b11110],
  E: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  F: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000],
  G: [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01111],
  H: [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  I: [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  J: [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100],
  K: [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001],
  L: [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  N: [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001],
  O: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  P: [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000],
  Q: [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  R: [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  S: [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110],
  T: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  U: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  V: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  W: [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b11011, 0b10001],
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  Y: [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  Z: [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  "0": [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110],
  "1": [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  "2": [0b01110, 0b10001, 0b00001, 0b00110, 0b01000, 0b10000, 0b11111],
  "3": [0b11111, 0b00010, 0b00100, 0b00010, 0b00001, 0b10001, 0b01110],
  "4": [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  "5": [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  "6": [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  "7": [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  "8": [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  "9": [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0b01100, 0b01100],
  ",": [0, 0, 0, 0, 0b01100, 0b00100, 0b01000],
  "-": [0, 0, 0, 0b01110, 0, 0, 0],
  "'": [0b00100, 0b00100, 0b01000, 0, 0, 0, 0],
  ":": [0, 0b01100, 0b01100, 0, 0b01100, 0b01100, 0],
  "!": [0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0, 0b00100],
  "?": [0b01110, 0b10001, 0b00001, 0b00110, 0b00100, 0, 0b00100],
  $: [0b00100, 0b01111, 0b10100, 0b01110, 0b00101, 0b11110, 0b00100],
  "%": [0b11001, 0b11010, 0b00010, 0b00100, 0b01000, 0b01011, 0b10011],
  "+": [0, 0b00100, 0b00100, 0b01110, 0b00100, 0b00100, 0],
  "/": [0b00001, 0b00010, 0b00010, 0b00100, 0b01000, 0b01000, 0b10000],
  "(": [0b00010, 0b00100, 0b01000, 0b01000, 0b01000, 0b00100, 0b00010],
  ")": [0b01000, 0b00100, 0b00010, 0b00010, 0b00010, 0b00100, 0b01000],
  "&": [0b01100, 0b10010, 0b10100, 0b01000, 0b10101, 0b10010, 0b01101],
};

function drawGlyph(ch: string, x: number, y: number, scale: number, c: RGB): void {
  const rows = FONT[ch] ?? FONT["?"];
  for (let r = 0; r < 7; r++) {
    const bits = rows[r];
    for (let col = 0; col < 5; col++) {
      if (bits & (1 << (4 - col))) {
        fillRect(x + col * scale, y + r * scale, scale, scale, c);
      }
    }
  }
}

function textWidth(text: string, scale: number): number {
  if (text.length === 0) return 0;
  return text.length * 6 * scale - scale;
}

function drawText(
  text: string,
  x: number,
  y: number,
  scale: number,
  c: RGB,
  bold = false,
): void {
  const dx = bold ? Math.max(1, Math.round(scale / 3)) : 0;
  for (let i = 0; i < text.length; i++) {
    drawGlyph(text[i], x + i * 6 * scale, y, scale, c);
    if (bold) drawGlyph(text[i], x + i * 6 * scale + dx, y, scale, c);
  }
}

function drawCentered(
  text: string,
  y: number,
  scale: number,
  c: RGB,
  bold = false,
): void {
  const x = Math.round((W - textWidth(text, scale)) / 2);
  drawText(text, x, y, scale, c, bold);
}

// ---------------------------------------------------------------- world map
// Coarse land approximation: axis-aligned lat/lon boxes per region.
// [latMin, latMax, lonMin, lonMax]
type Box = [number, number, number, number];
const LAND: Box[] = [
  // North America
  [15, 32, -117, -86], // Mexico / Central America
  [25, 49, -125, -66], // USA
  [49, 60, -125, -55], // southern Canada
  [60, 72, -168, -95], // Alaska / northern Canada (west)
  [60, 72, -95, -60], // northern Canada (east)
  [60, 84, -60, -20], // Greenland
  // South America
  [8, 12, -75, -60],
  [-5, 10, -80, -35],
  [-25, -5, -70, -35],
  [-40, -25, -72, -53],
  [-55, -40, -74, -65],
  // Europe
  [36, 44, -10, 3], // Iberia
  [43, 51, -5, 8], // France / Low Countries
  [48, 57, -5, 15], // NW Europe
  [50, 59, -5, 2], // Britain
  [36, 45, 3, 28], // Italy / Balkans / Greece
  [45, 55, 8, 30], // Central Europe
  [55, 70, 5, 32], // Scandinavia
  [55, 60, 20, 30], // Baltic
  // Africa
  [15, 32, -17, 32], // Sahara / North Africa
  [0, 15, -17, 43], // sub-Saharan west / central
  [-18, 0, 12, 40], // central / east
  [-35, -18, 12, 33], // southern Africa
  [-25, -12, 43, 50], // Madagascar
  // Asia / Middle East
  [12, 42, 35, 60], // Middle East / Arabia
  [40, 75, 40, 180], // Russia / Siberia
  [20, 50, 60, 135], // Central Asia / China / Mongolia
  [5, 28, 95, 108], // SE Asia mainland
  [8, 35, 68, 89], // India
  [30, 45, 128, 142], // Japan
  [-6, 6, 95, 120], // Indonesia (west)
  [-4, 1, 120, 141], // Indonesia (east)
  // Oceania
  [-39, -11, 113, 154], // Australia
  [-47, -34, 166, 178], // New Zealand
];
// Water bodies punched out of the land boxes.
const WATER: Box[] = [
  [55, 63, -94, -77], // Hudson Bay
  [41, 47, 28, 41], // Black Sea
  [24, 30, 48, 56], // Persian Gulf
  [37, 47, 47, 54], // Caspian Sea
];

function inBox(lat: number, lon: number, b: Box): boolean {
  return lat >= b[0] && lat <= b[1] && lon >= b[2] && lon <= b[3];
}

function isLand(lat: number, lon: number): boolean {
  for (const b of WATER) if (inBox(lat, lon, b)) return false;
  for (const b of LAND) if (inBox(lat, lon, b)) return true;
  return false;
}

const MAP = { x0: 60, x1: 964, y0: 300, y1: 640, latTop: 78, latBot: -58 };
function lonToX(lon: number): number {
  return MAP.x0 + ((lon + 180) / 360) * (MAP.x1 - MAP.x0);
}
function latToY(lat: number): number {
  return MAP.y0 + ((MAP.latTop - lat) / (MAP.latTop - MAP.latBot)) * (MAP.y1 - MAP.y0);
}

// ---------------------------------------------------------------- PNG encoder
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    raw.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- poster
const MARKERS = [
  { n: "1", lon: 48, lat: 29 }, // Kuwait
  { n: "2", lon: 42.5, lat: 17 }, // Jazan, Saudi Arabia
  { n: "3", lon: 4.4, lat: 50.8 }, // Brussels
  { n: "4", lon: -77, lat: 39 }, // Washington
  { n: "5", lon: 29, lat: 1 }, // eastern DR Congo
];

const LEGEND = [
  "KUWAIT - DRONE STRIKE KILLS 2 ITALIAN TECHNICIANS",
  "JAZAN - HOUTHI STRIKE ON ARAMCO REFINERY KILLS 1",
  "BRUSSELS - EU LEADERS FAIL TO AGREE BUDGET OR UKRAINE LOAN",
  "WASHINGTON - TRUMP ASKS PUTIN TO PULL BACK IN EUROPE",
  "CONGO - EBOLA OUTBREAK PASSES 12,000 CASES",
];

function drawMarker(n: string, cx: number, cy: number, r: number): void {
  disc(cx, cy, r + 2, WHITE);
  disc(cx, cy, r, RED);
  // Number in white, scale 2 (10 px wide, 14 px tall).
  drawText(n, Math.round(cx - 5), Math.round(cy - 7), 2, WHITE, true);
}

function drawPoster(): void {
  // Paper.
  fillRect(0, 0, W, H, CREAM);
  // Double-rule frame.
  fillRect(24, 24, W - 48, 3, RULE);
  fillRect(24, H - 27, W - 48, 3, RULE);
  fillRect(24, 24, 3, H - 48, RULE);
  fillRect(W - 27, 24, 3, H - 48, RULE);
  fillRect(32, 32, W - 64, 1, RULE);
  fillRect(32, H - 33, W - 64, 1, RULE);
  fillRect(32, 32, 1, H - 64, RULE);
  fillRect(W - 33, 32, 1, H - 64, RULE);

  // Masthead.
  drawCentered("THE WORLD IN ONE PICTURE", 58, 3, INK, true);
  hline(200, 824, 94, 2, RULE);
  // Date, red and prominent.
  drawCentered("FRIDAY 27 NOVEMBER 2026", 110, 4, RED, true);
  // Headline.
  drawCentered("STRIKES AND DEADLOCK", 156, 6, INK, true);
  // Sublines.
  drawCentered(
    "KUWAIT DRONE STRIKE KILLS 2 ITALIANS - HOUTHI MISSILES HIT SAUDI REFINERY",
    214,
    2,
    INK,
  );
  drawCentered(
    "EU SUMMIT ENDS WITH NO BUDGET DEAL AND NO UKRAINE LOAN",
    238,
    2,
    INK,
  );

  // Dot-matrix world map.
  for (let lat = 76; lat >= -56; lat -= 3) {
    for (let lon = -178; lon <= 178; lon += 3) {
      if (isLand(lat, lon)) disc(lonToX(lon), latToY(lat), 2, MAP_DOT);
    }
  }
  // Numbered markers.
  for (const m of MARKERS) {
    drawMarker(m.n, lonToX(m.lon), latToY(m.lat), 11);
  }

  // Legend.
  const legendY = 668;
  for (let i = 0; i < LEGEND.length; i++) {
    const y = legendY + i * 27;
    drawMarker(String(i + 1), 104, y + 7, 8);
    drawText(LEGEND[i], 122, y, 2, INK);
  }

  // ALSO strip.
  hline(120, 904, 806, 1, GREY);
  drawCentered(
    "ALSO - US STORMS CUT POWER TO 800,000 - SHANGHAI UP 3.7% - NZ DEADLOCKED",
    820,
    2,
    GREY,
  );
  hline(120, 904, 844, 1, GREY);

  // Footer.
  drawCentered(
    "ONE DAY - ONE IMAGE - THE WORLD'S NEWS OF 27 NOVEMBER 2026",
    884,
    2,
    INK,
  );
}

// ---------------------------------------------------------------- main
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.png";
  drawPoster();
  const png = encodePNG();
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
}

main();
