// Generates PWA PNG icons (192, 512) for SB Studio — pure Node (zlib), no deps.
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const BRICK = [201, 75, 50, 255]; // #C94B32
const INK = [26, 26, 26, 255]; // #1A1A1A
const CREAM = [255, 253, 247, 255]; // #FFFDF7

// ---- PNG primitives ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(w, h, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  const rows = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    const off = y * (w * 4 + 1);
    rows[off] = 0; // filter none
    rgba.copy(rows, off + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(rows);
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---- Geometry ----
function inRoundedRect(x, y, w, h, margin, radius) {
  const x0 = margin, x1 = w - margin, y0 = margin, y1 = h - margin;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = x < x0 + radius ? x0 + radius : x > x1 - radius ? x1 - radius : x;
  const cy = y < y0 + radius ? y0 + radius : y > y1 - radius ? y1 - radius : y;
  const dx = x - cx, dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function sign(px, py, ax, ay, bx, by) { return (px - bx) * (ay - by) - (ax - bx) * (py - by); }
function inTriangle(px, py, a, b, c) {
  const d1 = sign(px, py, a.x, a.y, b.x, b.y);
  const d2 = sign(px, py, b.x, b.y, c.x, c.y);
  const d3 = sign(px, py, c.x, c.y, a.x, a.y);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const m = Math.round(size * 0.07);
  const r = Math.round(size * 0.14);
  const bw = Math.max(2, Math.round(size * 0.035)); // border thickness
  const cx = size / 2;
  // Play triangle (right-pointing)
  const tA = { x: cx - size * 0.26, y: cx - size * 0.32 };
  const tB = { x: cx - size * 0.26, y: cx + size * 0.32 };
  const tC = { x: cx + size * 0.34, y: cx };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (!inRoundedRect(x, y, size, size, m, r)) {
        rgba[i + 3] = 0; // transparent background
        continue;
      }
      // inner border inset
      const inset = m + bw;
      const onBorder = !inRoundedRect(x, y, size, size, inset, Math.max(1, r - bw));
      let col = onBorder ? INK : BRICK;
      if (!onBorder && inTriangle(x, y, tA, tB, tC)) col = CREAM;
      rgba[i] = col[0]; rgba[i + 1] = col[1]; rgba[i + 2] = col[2]; rgba[i + 3] = 255;
    }
  }
  return png(size, size, rgba);
}

fs.writeFileSync(path.join(outDir, 'icon-192.png'), drawIcon(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), drawIcon(512));
console.log('Icons written to', outDir);
