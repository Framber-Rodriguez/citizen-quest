// Draws the app icon as PNG files (no extra tools needed): node scripts/make-icons.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const BLUE = [27, 63, 166], WHITE = [255, 255, 255], RED = [200, 16, 46];
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
// Shield (approximated curve) and star, on a 64x64 grid.
const shield = [[32, 8], [52, 15], [52, 30]];
for (let k = 1; k <= 12; k++) { const a = k / 12; shield.push([52 - 20 * a, 30 + 26 * Math.sin((a * Math.PI) / 2)]); }
for (let k = 1; k < 12; k++) { const a = k / 12; shield.push([32 - 20 * a, 56 - 26 * (1 - Math.cos((a * Math.PI) / 2))]); }
shield.push([12, 30], [12, 15]);
const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 5.6 : 13, a = -Math.PI / 2 + (i * Math.PI) / 5; return [32 + r * Math.cos(a), 30 + r * Math.sin(a)]; });

function color(x, y, full) {
  if (inPoly(x, y, star)) return BLUE;
  if (inPoly(x, y, shield)) return y > 46 ? RED : WHITE;
  if (full) return BLUE;
  const r = 14, cx = Math.min(Math.max(x, r), 64 - r), cy = Math.min(Math.max(y, r), 64 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r ? BLUE : null;
}

function png(size, full, pad = 0) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const S = 3; // 3x3 samples per pixel for smooth edges
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        let u = ((x + (sx + 0.5) / S) / size) * 64, v = ((y + (sy + 0.5) / S) / size) * 64;
        if (pad) { u = (u - 32) / (1 - 2 * pad) + 32; v = (v - 32) / (1 - 2 * pad) + 32; }
        const c = (u < 0 || v < 0 || u > 64 || v > 64) ? (full ? BLUE : null) : color(u, v, full);
        if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
      }
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = a ? r / a : 0; raw[o + 1] = a ? g / a : 0; raw[o + 2] = a ? b / a : 0; raw[o + 3] = Math.round((a / (S * S)) * 255);
    }
  }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const dir = new URL("../icons/", import.meta.url);
writeFileSync(new URL("icon-180.png", dir), png(180, true));
writeFileSync(new URL("icon-192.png", dir), png(192, false));
writeFileSync(new URL("icon-512.png", dir), png(512, false));
writeFileSync(new URL("icon-maskable-512.png", dir), png(512, true, 0.12));
console.log("icons written");
