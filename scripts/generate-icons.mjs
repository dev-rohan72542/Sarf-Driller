// Generates crisp Foundry emblem PNG icons (zero dependencies, pure Node zlib).
// Usage: node scripts/generate-icons.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, 'icons');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0; // filter: None
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function blend(dst, r, g, b, a) {
  if (a <= 0) return;
  const sa = Math.min(1, a);
  const da = dst[3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  dst[0] = Math.round((r * sa + dst[0] * da * (1 - sa)) / outA);
  dst[1] = Math.round((g * sa + dst[1] * da * (1 - sa)) / outA);
  dst[2] = Math.round((b * sa + dst[2] * da * (1 - sa)) / outA);
  dst[3] = Math.round(outA * 255);
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sdRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.abs(x - cx) - hw + r;
  const dy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const scale = maskable ? 0.72 : 0.88;
  const radius = size * 0.5 * scale;
  const corner = maskable ? 0 : size * 0.22;

  // Colors matching The Root Foundry palette
  const bgTop = [30, 82, 76];     // #1e524c
  const bgBot = [15, 44, 41];     // #0f2c29
  const brassHi = [242, 200, 108]; // #f2c86c
  const brassMid = [201, 146, 54]; // #c99236
  const brassDk = [124, 83, 28];   // #7c531c
  const paper = [251, 245, 232];   // #fbf5e8
  const ink = [20, 38, 35];        // #142623

  const pixel = [0, 0, 0, 0];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      pixel[0] = 0; pixel[1] = 0; pixel[2] = 0; pixel[3] = 0;
      const px = x + 0.5;
      const py = y + 0.5;

      // Base rounded square (or full bleed for maskable)
      let bgAlpha = 1;
      if (!maskable) {
        const dRect = sdRoundedRect(px, py, cx, cy, size / 2, size / 2, corner);
        bgAlpha = 1 - smoothstep(-0.7, 0.7, dRect);
      }
      if (bgAlpha <= 0) continue;

      const tY = py / size;
      const dist = Math.hypot(px - cx, py - cy);
      const glow = Math.max(0, 1 - dist / (size * 0.62));
      const rBg = bgTop[0] * (1 - tY) + bgBot[0] * tY + glow * 16;
      const gBg = bgTop[1] * (1 - tY) + bgBot[1] * tY + glow * 26;
      const bBg = bgTop[2] * (1 - tY) + bgBot[2] * tY + glow * 18;
      blend(pixel, Math.min(255, rBg), Math.min(255, gBg), Math.min(255, bBg), bgAlpha);

      // Subtle inner Islamic 8-point star watermark
      const angle = Math.atan2(py - cy, px - cx);
      const starR = radius * (0.94 + 0.08 * Math.cos(8 * angle));
      if (Math.abs(dist - starR) < size * 0.008) {
        blend(pixel, 232, 185, 95, 0.22 * bgAlpha);
      }

      // Thin outer rim border (non-maskable)
      if (!maskable) {
        const dRim = Math.abs(sdRoundedRect(px, py, cx, cy, size / 2 - size * 0.04, size / 2 - size * 0.04, Math.max(0, corner - size * 0.04)));
        const rimA = (1 - smoothstep(0, size * 0.011, dRim)) * 0.35;
        blend(pixel, brassHi[0], brassHi[1], brassHi[2], rimA);
      }

      // Brass gear ring (12 teeth)
      const gearOuter = radius * 0.80;
      const gearTooth = radius * 0.13;
      const gearInner = radius * 0.56;
      const toothWave = Math.max(-1, Math.min(1, Math.cos(12 * angle) * 2.6));
      const gearEdge = gearOuter + gearTooth * 0.5 * toothWave;

      if (dist <= gearEdge + 1.5 && dist >= gearInner - 1.5) {
        const outerA = 1 - smoothstep(gearEdge - 0.8, gearEdge + 0.8, dist);
        const innerA = smoothstep(gearInner - 0.8, gearInner + 0.8, dist);
        const gearA = outerA * innerA;
        if (gearA > 0) {
          const lit = (1 - ((py - (cy - gearOuter)) / (gearOuter * 2)));
          const rr = brassMid[0] * (0.72 + 0.35 * lit) + brassHi[0] * 0.22 * lit;
          const gg = brassMid[1] * (0.72 + 0.35 * lit) + brassHi[1] * 0.22 * lit;
          const bb = brassMid[2] * (0.72 + 0.35 * lit) + brassHi[2] * 0.22 * lit;
          blend(pixel, Math.min(255, rr), Math.min(255, gg), Math.min(255, bb), gearA);
        }
      }

      // Dark engraved outline around gear center disc
      const discR = radius * 0.54;
      const dDisc = dist - discR;
      if (Math.abs(dDisc) < size * 0.014) {
        blend(pixel, brassDk[0], brassDk[1], brassDk[2], 1 - smoothstep(size * 0.005, size * 0.014, Math.abs(dDisc)));
      }

      // Warm brass medallion core
      if (dist < discR + 1) {
        const a = 1 - smoothstep(discR - 0.8, discR + 0.8, dist);
        const gLit = Math.max(0, Math.min(1, 1 - (py - (cy - discR)) / (discR * 2)));
        const rC = brassMid[0] * (1 - gLit) + brassHi[0] * gLit;
        const gC = brassMid[1] * (1 - gLit) + brassHi[1] * gLit;
        const bC = brassMid[2] * (1 - gLit) + brassHi[2] * gLit;
        blend(pixel, rC, gC, bC, a);
      }

      // Inner dark teal medallion circle for high-contrast emblem
      const innerR = radius * 0.43;
      if (dist < innerR + 1) {
        const a = 1 - smoothstep(innerR - 0.8, innerR + 0.8, dist);
        blend(pixel, ink[0], ink[1], ink[2], a);
      }

      // Crisp geometric stylized Arabic-inspired root diamond + 3 root dots (representing ف ع ل)
      const nx = (px - cx) / radius;
      const ny = (py - cy) / radius;
      const dDiamond = Math.abs(nx) + Math.abs(ny + 0.04) - 0.25;
      if (dDiamond < 0.025 && dDiamond > -0.075) {
        const a = 1 - smoothstep(0.0, 0.02, Math.abs(dDiamond + 0.025) - 0.032);
        blend(pixel, paper[0], paper[1], paper[2], Math.max(0, a));
      }
      // Center dot inside diamond (evoking ج / gem of the foundry)
      const dDot = Math.hypot(nx, ny + 0.04) - 0.055;
      if (dDot < 0.02) blend(pixel, brassHi[0], brassHi[1], brassHi[2], 1 - smoothstep(-0.015, 0.015, dDot));

      // Three subtle brass root-letter pips below diamond
      for (const ox of [-0.14, 0, 0.14]) {
        const dp = Math.hypot(nx - ox, ny - 0.27) - 0.032;
        if (dp < 0.018) blend(pixel, paper[0], paper[1], paper[2], 1 - smoothstep(-0.012, 0.014, dp));
      }

      // Top highlight crescent
      const dRing = Math.abs(dist - radius * 0.90);
      if (dRing < size * 0.008) {
        blend(pixel, brassHi[0], brassHi[1], brassHi[2], (1 - smoothstep(0, size * 0.008, dRing)) * 0.4);
      }

      const idx = (y * size + x) * 4;
      buf[idx] = pixel[0];
      buf[idx + 1] = pixel[1];
      buf[idx + 2] = pixel[2];
      buf[idx + 3] = pixel[3];
    }
  }
  return encodePNG(size, size, buf);
}

await mkdir(outDir, { recursive: true });
const specs = [
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-maskable-512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180, maskable: true },
];
for (const s of specs) {
  const png = renderIcon(s.size, s.maskable);
  await writeFile(join(outDir, s.name), png);
  console.log(`Generated icons/${s.name} (${(png.length / 1024).toFixed(1)} KB)`);
}
