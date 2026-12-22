import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  cleanDarkBackgroundData,
  cleanWhiteBackgroundData,
} from '../src/utils/spriteCutoutAlgorithms';

interface MaskRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CropSpec {
  id: string;
  src: string;
  isWhite: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  flipX?: boolean;
  targetFillHeight?: number;
  padBottomPx?: number;
  verticalCenter?: boolean;
  excludeRects?: MaskRect[];
  keepMainComponent?: boolean;
  skipInteriorDarkPockets?: boolean;
  defringeDarkGlow?: boolean;
  /** Optional waist-cut in local crop Y: clears pixels above cutY and paints a glowing cyber waist-cap */
  waistCapLocalY?: number;
}

interface ExtractedCell {
  id: string;
  rgba: Uint8ClampedArray;
  w: number;
  h: number;
  anchorX: number;
  bottomY: number;
  bbox: { minX: number; maxX: number; minY: number; maxY: number };
}

const rawCache = new Map<string, { data: Uint8ClampedArray; width: number; height: number }>();

async function loadRawImage(fileRel: string) {
  let cached = rawCache.get(fileRel);
  if (cached) return cached;
  const fullPath = path.join(process.cwd(), fileRel);
  const { data, info } = await sharp(fullPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  cached = {
    data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
    width: info.width,
    height: info.height,
  };
  rawCache.set(fileRel, cached);
  return cached;
}

function cropRgba(
  src: Uint8ClampedArray,
  srcW: number,
  x: number,
  y: number,
  w: number,
  h: number,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let row = 0; row < h; row++) {
    const srcStart = ((y + row) * srcW + x) * 4;
    const dstStart = row * w * 4;
    out.set(src.subarray(srcStart, srcStart + w * 4), dstStart);
  }
  return out;
}

function applyExcludeRects(
  rgba: Uint8ClampedArray,
  cropX: number,
  cropY: number,
  cropW: number,
  cropH: number,
  rects: MaskRect[],
): void {
  for (const r of rects) {
    const x0 = Math.max(0, r.x - cropX);
    const y0 = Math.max(0, r.y - cropY);
    const x1 = Math.min(cropW, r.x + r.w - cropX);
    const y1 = Math.min(cropH, r.y + r.h - cropY);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const p = (y * cropW + x) * 4;
        rgba[p] = 0;
        rgba[p + 1] = 0;
        rgba[p + 2] = 0;
        rgba[p + 3] = 0;
      }
    }
  }
}

function applyCyberWaistCap(rgba: Uint8ClampedArray, w: number, h: number, cutY: number): void {
  // Clear upper body cleanly above cutY, then paint a crisp neon-magenta/chrome oval cap at waist
  let minX = w;
  let maxX = -1;
  for (let y = Math.max(0, cutY - 4); y <= Math.min(h - 1, cutY + 10); y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] >= 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  for (let y = 0; y < Math.min(h, cutY); y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      rgba[p] = 0;
      rgba[p + 1] = 0;
      rgba[p + 2] = 0;
      rgba[p + 3] = 0;
    }
  }
  if (maxX <= minX + 6) return;
  const cx = (minX + maxX) * 0.5;
  const rx = Math.max(12, (maxX - minX) * 0.52);
  const ry = Math.max(7, rx * 0.32);
  const cy = cutY + 1;
  for (let y = Math.max(0, Math.floor(cy - ry - 3)); y <= Math.min(h - 1, Math.ceil(cy + ry + 3)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx - 3)); x <= Math.min(w - 1, Math.ceil(cx + rx + 3)); x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      const p = (y * w + x) * 4;
      if (d <= 0.65) {
        // Bright glowing neon magenta-cyan core
        rgba[p] = 255;
        rgba[p + 1] = 92;
        rgba[p + 2] = 215;
        rgba[p + 3] = 255;
      } else if (d <= 1.0) {
        // Chrome rim
        rgba[p] = 220;
        rgba[p + 1] = 245;
        rgba[p + 2] = 255;
        rgba[p + 3] = 255;
      } else if (d <= 1.24) {
        // Crisp dark comic ink outline
        rgba[p] = 22;
        rgba[p + 1] = 16;
        rgba[p + 2] = 36;
        rgba[p + 3] = 255;
      }
    }
  }
}

function removeSmallInteriorDarkPockets(rgba: Uint8ClampedArray, w: number, h: number): void {
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (visited[i]) continue;
    const p = i * 4;
    if (rgba[p + 3] < 20) continue;
    const maxC = Math.max(rgba[p], rgba[p + 1], rgba[p + 2]);
    if (maxC > 8) continue;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    queue[tail++] = i;
    while (head < tail) {
      const u = queue[head++];
      const ux = u % w;
      const uy = (u - ux) / w;
      const tryN = (n: number) => {
        if (visited[n]) return;
        const np = n * 4;
        if (rgba[np + 3] < 20) return;
        if (Math.max(rgba[np], rgba[np + 1], rgba[np + 2]) <= 8) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      };
      if (ux > 0) tryN(u - 1);
      if (ux < w - 1) tryN(u + 1);
      if (uy > 0) tryN(u - w);
      if (uy < h - 1) tryN(u + w);
    }
    if (tail >= 160) {
      for (let k = 0; k < tail; k++) {
        rgba[queue[k] * 4 + 3] = 0;
      }
    }
  }
}

function defringeOuterDarkGlow(rgba: Uint8ClampedArray, w: number, h: number): void {
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < total; i++) {
    if (rgba[i * 4 + 3] < 24) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const u = queue[head++];
    const ux = u % w;
    const uy = (u - ux) / w;
    const tryN = (n: number) => {
      if (visited[n]) return;
      const p = n * 4;
      const a = rgba[p + 3];
      if (a < 24) {
        visited[n] = 1;
        queue[tail++] = n;
        return;
      }
      const r = rgba[p];
      const g = rgba[p + 1];
      const b = rgba[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Dark tinted outer glow halo of ANY hue (emerald, cyan, violet, amber, crimson) on black BG
      const isColoredDarkGlow = maxC <= 108 && lum <= 64 && sat >= 14;
      const isVeryDarkHalo = maxC <= 38 && lum <= 30;
      if (isColoredDarkGlow || isVeryDarkHalo) {
        visited[n] = 1;
        if (maxC <= 30) {
          rgba[p + 3] = 0;
        } else {
          const t = Math.max(0, Math.min(1, (maxC - 30) / 78));
          rgba[p + 3] = Math.round(a * t * t);
          if (t > 0.08) {
            rgba[p] = Math.min(255, Math.round(r / Math.max(0.38, t)));
            rgba[p + 1] = Math.min(255, Math.round(g / Math.max(0.38, t)));
            rgba[p + 2] = Math.min(255, Math.round(b / Math.max(0.38, t)));
          }
        }
        queue[tail++] = n;
      }
    };
    if (ux > 0) tryN(u - 1);
    if (ux < w - 1) tryN(u + 1);
    if (uy > 0) tryN(u - w);
    if (uy < h - 1) tryN(u + w);
  }
}

function cleanComponents(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  keepMainOnly: boolean,
): void {
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const comps: Array<{ pixels: number[]; minX: number; maxX: number; minY: number; maxY: number }> = [];

  for (let i = 0; i < total; i++) {
    if (visited[i]) continue;
    if (rgba[i * 4 + 3] < 24) continue;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    queue[tail++] = i;
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    const pixels: number[] = [];
    while (head < tail) {
      const u = queue[head++];
      pixels.push(u);
      const ux = u % w;
      const uy = (u - ux) / w;
      if (ux < minX) minX = ux;
      if (ux > maxX) maxX = ux;
      if (uy < minY) minY = uy;
      if (uy > maxY) maxY = uy;
      const tryN = (n: number) => {
        if (visited[n]) return;
        if (rgba[n * 4 + 3] >= 24) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      };
      if (ux > 0) tryN(u - 1);
      if (ux < w - 1) tryN(u + 1);
      if (uy > 0) tryN(u - w);
      if (uy < h - 1) tryN(u + w);
    }
    comps.push({ pixels, minX, maxX, minY, maxY });
  }

  if (comps.length <= 1) return;
  comps.sort((a, b) => b.pixels.length - a.pixels.length);

  for (let idx = 1; idx < comps.length; idx++) {
    const c = comps[idx];
    const touchesEdge = c.minX <= 2 || c.maxX >= w - 3 || c.minY <= 2 || c.maxY >= h - 3;
    const isTinySpeck = c.pixels.length <= 22 || (touchesEdge && c.pixels.length <= 120);
    if (keepMainOnly || isTinySpeck) {
      for (const px of c.pixels) {
        rgba[px * 4 + 3] = 0;
      }
    }
  }
}

function findOpaqueBBox(rgba: Uint8ClampedArray, w: number, h: number) {
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] >= 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return { minX: 0, maxX: w - 1, minY: 0, maxY: h - 1 };
  }
  return { minX, maxX, minY, maxY };
}

function computePelvisAnchorX(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  bbox: { minX: number; maxX: number; minY: number; maxY: number },
): number {
  const spriteH = Math.max(1, bbox.maxY - bbox.minY + 1);
  const y0 = Math.max(0, Math.floor(bbox.minY + spriteH * 0.35));
  const y1 = Math.min(h - 1, Math.ceil(bbox.minY + spriteH * 0.65));
  let sumX = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = bbox.minX; x <= bbox.maxX; x++) {
      const a = rgba[(y * w + x) * 4 + 3];
      if (a >= 40) {
        sumX += x;
        count++;
      }
    }
  }
  if (count === 0) return (bbox.minX + bbox.maxX) * 0.5;
  return Number((sumX / count).toFixed(2));
}

async function extractAndFitCell(
  spec: CropSpec,
  cellW: number,
  cellH: number,
): Promise<ExtractedCell> {
  const img = await loadRawImage(spec.src);
  const cropped = cropRgba(img.data, img.width, spec.x, spec.y, spec.w, spec.h);
  if (spec.excludeRects && spec.excludeRects.length > 0) {
    applyExcludeRects(cropped, spec.x, spec.y, spec.w, spec.h, spec.excludeRects);
  }
  if (spec.isWhite) {
    cleanWhiteBackgroundData(cropped, spec.w, spec.h, {
      removeInteriorWhite: true,
      minPocketArea: 18,
      defringeStrength: 0.78,
    });
  } else {
    cleanDarkBackgroundData(cropped, spec.w, spec.h, { removeDarkBackground: true });
    if (!spec.skipInteriorDarkPockets) {
      removeSmallInteriorDarkPockets(cropped, spec.w, spec.h);
    }
    if (spec.defringeDarkGlow) {
      defringeOuterDarkGlow(cropped, spec.w, spec.h);
    }
  }
  if (typeof spec.waistCapLocalY === 'number') {
    applyCyberWaistCap(cropped, spec.w, spec.h, spec.waistCapLocalY);
  }
  cleanComponents(cropped, spec.w, spec.h, Boolean(spec.keepMainComponent));

  const rawBox = findOpaqueBBox(cropped, spec.w, spec.h);
  const trimW = Math.max(1, rawBox.maxX - rawBox.minX + 1);
  const trimH = Math.max(1, rawBox.maxY - rawBox.minY + 1);
  const trimmed = cropRgba(cropped, spec.w, rawBox.minX, rawBox.minY, trimW, trimH);

  let pipeline = sharp(Buffer.from(trimmed.buffer, trimmed.byteOffset, trimmed.byteLength), {
    raw: { width: trimW, height: trimH, channels: 4 },
  });
  if (spec.flipX) {
    pipeline = pipeline.flop();
  }

  const maxW = cellW - 12;
  const targetH = spec.targetFillHeight ?? cellH - 18;
  let scale = Math.min(maxW / trimW, targetH / trimH);
  scale = Math.min(scale, maxW / trimW, (cellH - 12) / trimH);

  const finalW = Math.min(cellW - 4, Math.max(1, Math.round(trimW * scale)));
  const finalH = Math.min(cellH - 4, Math.max(1, Math.round(trimH * scale)));

  const resized = await pipeline
    .resize(finalW, finalH, { kernel: sharp.kernel.lanczos3, fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const cellRgba = new Uint8ClampedArray(cellW * cellH * 4);
  const padBottom = spec.padBottomPx ?? 8;
  const offX = Math.floor((cellW - finalW) * 0.5);
  const offY = spec.verticalCenter
    ? Math.floor((cellH - finalH) * 0.5)
    : Math.max(2, cellH - padBottom - finalH);

  for (let y = 0; y < finalH; y++) {
    const dy = offY + y;
    if (dy < 0 || dy >= cellH) continue;
    for (let x = 0; x < finalW; x++) {
      const dx = offX + x;
      if (dx < 0 || dx >= cellW) continue;
      const sp = (y * finalW + x) * 4;
      const dp = (dy * cellW + dx) * 4;
      cellRgba[dp] = resized[sp];
      cellRgba[dp + 1] = resized[sp + 1];
      cellRgba[dp + 2] = resized[sp + 2];
      cellRgba[dp + 3] = resized[sp + 3];
    }
  }

  const bbox = findOpaqueBBox(cellRgba, cellW, cellH);
  const anchorX = computePelvisAnchorX(cellRgba, cellW, cellH, bbox);
  const bottomY = bbox.maxY;
  return { id: spec.id, rgba: cellRgba, w: cellW, h: cellH, anchorX, bottomY, bbox };
}

async function packSheet(
  outRel: string,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  specs: CropSpec[],
) {
  const sheetW = cols * cellW;
  const sheetH = rows * cellH;
  const sheetRgba = new Uint8ClampedArray(sheetW * sheetH * 4);
  const metrics: Array<{ id: string; idx: number; row: number; col: number; anchorX: number; bottomY: number }> = [];

  for (let i = 0; i < specs.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cell = await extractAndFitCell(specs[i], cellW, cellH);
    const ox = col * cellW;
    const oy = row * cellH;
    for (let y = 0; y < cellH; y++) {
      const srcStart = y * cellW * 4;
      const dstStart = ((oy + y) * sheetW + ox) * 4;
      sheetRgba.set(cell.rgba.subarray(srcStart, srcStart + cellW * 4), dstStart);
    }
    metrics.push({ id: cell.id, idx: i, row, col, anchorX: cell.anchorX, bottomY: cell.bottomY });
  }

  const outPath = path.join(process.cwd(), outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(Buffer.from(sheetRgba.buffer, sheetRgba.byteOffset, sheetRgba.byteLength), {
    raw: { width: sheetW, height: sheetH, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log(`=== ${outRel} (${sheetW}x${sheetH}, ${cols}x${rows} of ${cellW}x${cellH}) ===`);
  for (const m of metrics) {
    console.log(`  makeCell('${m.id}', ${m.row}, ${m.col}, ${cellW}, ${cellH}, ${m.anchorX}, ${m.bottomY}),`);
  }
}

async function main() {
  // Original raw sheets
  const WH_HS = 'assets-src/raw-gen/transhuman_wirehead_headspace_1797232798175.jpg';
  const VN_CR = 'assets-src/raw-gen/transhuman_venus_cranium_1797232805010.jpg';
  const CHAD_ORIG = 'assets-src/raw-gen/transhuman_chad_frame_1797232812018.jpg';
  const LUC_ORIG = 'assets-src/raw-gen/transhuman_lucian_ouroboros_1797232810883.jpg';

  // New 3x expansion sheets
  const WH_EXP = 'assets-src/raw-gen/wirehead_expand_sheet_1797817253793.jpg';
  const HS_EXP = 'assets-src/raw-gen/headspace_expand_sheet_1797817259629.jpg';
  const VN_EXP = 'assets-src/raw-gen/venus_expand_sheet_1797817261207.jpg';
  const CR_EXP = 'assets-src/raw-gen/cranium_expand_sheet_1797817266337.jpg';
  const CHAD_EXP = 'assets-src/raw-gen/chad_expand_sheet_1797817272316.jpg';
  const LUC_EXP = 'assets-src/raw-gen/lucian_expand_sheet_1797817272767.jpg';

  // 1. WIREHEAD — 12 frames (4x3 of 320x384 = 1280x1152), ALL facing LEFT
  await packSheet('assets-src/mutants/transhuman_wirehead_full.png', 4, 3, 320, 384, [
    // Row 0: Original 4 core frames
    { id: 'wirehead_idle', src: WH_HS, isWhite: false, x: 20, y: 5, w: 285, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    { id: 'wirehead_bolster', src: WH_HS, isWhite: false, x: 315, y: 5, w: 290, h: 475, flipX: true, targetFillHeight: 348, padBottomPx: 14 },
    { id: 'wirehead_zap', src: WH_HS, isWhite: false, x: 605, y: 5, w: 330, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    { id: 'wirehead_stagger', src: WH_HS, isWhite: false, x: 940, y: 5, w: 250, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    // Row 1: New caffeine jitter, hop, espresso chug, supersonic dash lunge
    { id: 'wirehead_coil', src: WH_EXP, isWhite: false, x: 0, y: 0, w: 299, h: 380, flipX: true, targetFillHeight: 326, padBottomPx: 14 },
    { id: 'wirehead_hop', src: WH_EXP, isWhite: false, x: 299, y: 0, w: 344, h: 380, flipX: false, targetFillHeight: 334, padBottomPx: 30 },
    { id: 'wirehead_chug', src: WH_EXP, isWhite: false, x: 643, y: 0, w: 344, h: 380, flipX: true, targetFillHeight: 346, padBottomPx: 14 },
    { id: 'wirehead_dash', src: WH_EXP, isWhite: false, x: 987, y: 0, w: 389, h: 380, flipX: true, targetFillHeight: 326, padBottomPx: 18, defringeDarkGlow: true },
    // Row 2: Multi-arm overload, electro-whip lunge, bug-eyed shock recoil, ragdoll KO
    { id: 'wirehead_overload', src: WH_EXP, isWhite: false, x: 0, y: 380, w: 328, h: 388, flipX: false, targetFillHeight: 346, padBottomPx: 14 },
    { id: 'wirehead_whip', src: WH_EXP, isWhite: false, x: 328, y: 380, w: 405, h: 388, flipX: true, targetFillHeight: 336, padBottomPx: 20, defringeDarkGlow: true },
    {
      id: 'wirehead_shock',
      src: WH_EXP,
      isWhite: false,
      x: 733,
      y: 380,
      w: 297,
      h: 388,
      flipX: false,
      targetFillHeight: 342,
      padBottomPx: 18,
      excludeRects: [{ x: 733, y: 380, w: 34, h: 195 }],
    },
    { id: 'wirehead_ko', src: WH_EXP, isWhite: false, x: 1030, y: 380, w: 346, h: 388, flipX: true, targetFillHeight: 206, padBottomPx: 12 },
  ]);

  // 2. HEADSPACE — 12 frames (4x3 of 320x384 = 1280x1152), ALL facing LEFT
  await packSheet('assets-src/mutants/transhuman_headspace_full.png', 4, 3, 320, 384, [
    // Row 0: Original 4 core frames
    { id: 'headspace_idle', src: WH_HS, isWhite: false, x: 25, y: 485, w: 275, h: 405, flipX: false, targetFillHeight: 316, padBottomPx: 26 },
    { id: 'headspace_scan', src: WH_HS, isWhite: false, x: 308, y: 485, w: 308, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26 },
    { id: 'headspace_beam', src: WH_HS, isWhite: false, x: 616, y: 485, w: 284, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26, defringeDarkGlow: true },
    { id: 'headspace_stagger', src: WH_HS, isWhite: false, x: 902, y: 485, w: 290, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26 },
    // Row 1: Hover bank, smug wink, double finger-guns flex, roaring jet windup
    { id: 'headspace_bank', src: HS_EXP, isWhite: false, x: 0, y: 0, w: 307, h: 409, flipX: false, targetFillHeight: 316, padBottomPx: 26 },
    { id: 'headspace_wink', src: HS_EXP, isWhite: false, x: 307, y: 0, w: 338, h: 409, flipX: false, targetFillHeight: 318, padBottomPx: 26 },
    { id: 'headspace_flex', src: HS_EXP, isWhite: false, x: 645, y: 0, w: 387, h: 409, flipX: false, targetFillHeight: 308, padBottomPx: 28 },
    { id: 'headspace_turbo', src: HS_EXP, isWhite: false, x: 1032, y: 0, w: 344, h: 422, flipX: false, targetFillHeight: 332, padBottomPx: 18 },
    // Row 2: Supersonic rocket headbutt, visor mega-overcharge, cracked-visor spinout, crash KO
    { id: 'headspace_ram', src: HS_EXP, isWhite: false, x: 0, y: 409, w: 343, h: 359, flipX: true, targetFillHeight: 312, padBottomPx: 28, defringeDarkGlow: true },
    { id: 'headspace_overcharge', src: HS_EXP, isWhite: false, x: 343, y: 409, w: 310, h: 359, flipX: false, targetFillHeight: 312, padBottomPx: 28, defringeDarkGlow: true },
    { id: 'headspace_spinout', src: HS_EXP, isWhite: false, x: 653, y: 409, w: 334, h: 359, flipX: false, targetFillHeight: 312, padBottomPx: 28 },
    {
      id: 'headspace_ko',
      src: HS_EXP,
      isWhite: false,
      x: 987,
      y: 416,
      w: 389,
      h: 352,
      flipX: false,
      targetFillHeight: 244,
      padBottomPx: 12,
      excludeRects: [{ x: 1030, y: 409, w: 346, h: 24 }],
    },
  ]);

  // 3. VENUS-99 — 12 frames (4x3 of 320x384 = 1280x1152):
  //    F0..F7 = Form 1 Intact (8 dynamic poses), F8..F11 = Form 2/3 Disembodied Stiletto Legs (4 kicking poses)
  await packSheet('assets-src/mutants/transhuman_venus_full.png', 4, 3, 320, 384, [
    // Row 0: Form 1 intact idle, runway kiss, coiled crouch, original slash
    { id: 'venus_idle', src: VN_CR, isWhite: false, x: 35, y: 20, w: 260, h: 409, flipX: false, targetFillHeight: 352, padBottomPx: 8 },
    { id: 'venus_kiss', src: VN_EXP, isWhite: false, x: 0, y: 0, w: 299, h: 380, flipX: true, targetFillHeight: 352, padBottomPx: 8 },
    { id: 'venus_crouch', src: VN_EXP, isWhite: false, x: 299, y: 0, w: 344, h: 380, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
    { id: 'venus_slash', src: VN_CR, isWhite: false, x: 308, y: 20, w: 348, h: 409, flipX: true, targetFillHeight: 348, padBottomPx: 8 },
    // Row 1: Form 1 mega-arc slash, martial stance, flying stiletto kick, mid-split pop / KO
    { id: 'venus_mega_slash', src: VN_EXP, isWhite: false, x: 643, y: 0, w: 387, h: 380, flipX: true, targetFillHeight: 344, padBottomPx: 8, defringeDarkGlow: true },
    { id: 'venus_martial', src: VN_EXP, isWhite: false, x: 0, y: 380, w: 299, h: 388, flipX: true, targetFillHeight: 352, padBottomPx: 8 },
    { id: 'venus_fly_kick', src: VN_EXP, isWhite: false, x: 299, y: 380, w: 361, h: 388, flipX: true, targetFillHeight: 334, padBottomPx: 22, defringeDarkGlow: true },
    { id: 'venus_split_pop', src: VN_EXP, isWhite: false, x: 1030, y: 0, w: 346, h: 380, flipX: false, targetFillHeight: 352, padBottomPx: 8 },
    // Row 2: Form 2/3 Disembodied Stiletto Legs + Form 1 Acrobatic Axe-Kick & Handstand KO (100% pure drawn art!)
    { id: 'venus_legs_idle', src: VN_CR, isWhite: false, x: 658, y: 20, w: 220, h: 409, flipX: false, targetFillHeight: 258, padBottomPx: 8 },
    { id: 'venus_legs_stagger', src: VN_CR, isWhite: false, x: 892, y: 20, w: 298, h: 409, flipX: true, targetFillHeight: 268, padBottomPx: 18 },
    { id: 'venus_axekick', src: VN_EXP, isWhite: false, x: 660, y: 380, w: 355, h: 388, flipX: true, targetFillHeight: 336, padBottomPx: 20 },
    { id: 'venus_handstand_ko', src: VN_EXP, isWhite: false, x: 1015, y: 380, w: 361, h: 388, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
  ]);

  // 4. CRANIUM-BOT — 12 frames (4x3 of 320x384 = 1280x1152), ALL facing LEFT
  await packSheet('assets-src/mutants/transhuman_cranium_full.png', 4, 3, 320, 384, [
    // Row 0: Original 4 core frames
    { id: 'cranium_idle', src: VN_CR, isWhite: false, x: 15, y: 486, w: 300, h: 358, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
    { id: 'cranium_charge', src: VN_CR, isWhite: false, x: 320, y: 486, w: 297, h: 358, flipX: true, targetFillHeight: 336, padBottomPx: 8 },
    { id: 'cranium_prone_base', src: VN_CR, isWhite: false, x: 618, y: 486, w: 288, h: 358, flipX: false, targetFillHeight: 282, padBottomPx: 8 },
    { id: 'cranium_cannon', src: VN_CR, isWhite: false, x: 908, y: 486, w: 286, h: 358, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
    // Row 1: Top-heavy wobble idle, galaxy-brain surge, coiled cannon brace, huge recoil blast
    { id: 'cranium_wobble', src: CR_EXP, isWhite: false, x: 0, y: 0, w: 326, h: 373, flipX: true, targetFillHeight: 334, padBottomPx: 8 },
    { id: 'cranium_galaxy', src: CR_EXP, isWhite: false, x: 326, y: 0, w: 345, h: 373, flipX: false, targetFillHeight: 340, padBottomPx: 8, skipInteriorDarkPockets: true, defringeDarkGlow: true },
    { id: 'cranium_aim', src: CR_EXP, isWhite: false, x: 671, y: 0, w: 332, h: 373, flipX: true, targetFillHeight: 332, padBottomPx: 8 },
    { id: 'cranium_recoil', src: CR_EXP, isWhite: false, x: 1003, y: 0, w: 373, h: 373, flipX: true, targetFillHeight: 332, padBottomPx: 14 },
    // Row 2: Tipping stumble, upside-down prone kick A, upside-down flail B, thruster kip-up!
    { id: 'cranium_tip', src: CR_EXP, isWhite: false, x: 0, y: 373, w: 345, h: 395, flipX: false, targetFillHeight: 312, padBottomPx: 18 },
    { id: 'cranium_prone_a', src: CR_EXP, isWhite: false, x: 345, y: 373, w: 318, h: 395, flipX: false, targetFillHeight: 294, padBottomPx: 8 },
    { id: 'cranium_prone_b', src: CR_EXP, isWhite: false, x: 663, y: 373, w: 360, h: 395, flipX: false, targetFillHeight: 292, padBottomPx: 8 },
    { id: 'cranium_kipup', src: CR_EXP, isWhite: false, x: 1023, y: 373, w: 353, h: 395, flipX: true, targetFillHeight: 320, padBottomPx: 8 },
  ]);

  // 5. CHAD-FRAME — 24 frames (6x4 of 320x352 = 1920x1408), ALL facing LEFT!
  await packSheet('assets-src/mutants/transhuman_chad_full.png', 6, 4, 320, 352, [
    // Original 8 frames (indices 0..7)
    { id: 'chad_idle', src: CHAD_ORIG, isWhite: false, x: 20, y: 8, w: 325, h: 388, flipX: false, targetFillHeight: 326, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_flex', src: CHAD_ORIG, isWhite: false, x: 355, y: 8, w: 320, h: 388, flipX: false, targetFillHeight: 326, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_overclock', src: CHAD_ORIG, isWhite: false, x: 682, y: 8, w: 334, h: 388, flipX: true, targetFillHeight: 330, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_slam', src: CHAD_ORIG, isWhite: false, x: 1018, y: 8, w: 348, h: 388, flipX: true, targetFillHeight: 304, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_uppercut', src: CHAD_ORIG, isWhite: false, x: 15, y: 396, w: 375, h: 368, flipX: true, targetFillHeight: 322, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_stagger', src: CHAD_ORIG, isWhite: false, x: 395, y: 396, w: 305, h: 368, flipX: true, targetFillHeight: 324, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_stun', src: CHAD_ORIG, isWhite: false, x: 708, y: 396, w: 326, h: 368, flipX: false, targetFillHeight: 324, padBottomPx: 8, skipInteriorDarkPockets: true },
    { id: 'chad_ko', src: CHAD_ORIG, isWhite: false, x: 1036, y: 396, w: 326, h: 368, flipX: false, targetFillHeight: 274, padBottomPx: 8, skipInteriorDarkPockets: true },
    // Expanded 16 frames (indices 8..23, solid white BG)
    { id: 'chad_crouch_idle', src: CHAD_EXP, isWhite: true, x: 0, y: 0, w: 245, h: 256, flipX: false, targetFillHeight: 318, padBottomPx: 8 },
    { id: 'chad_bounce_idle', src: CHAD_EXP, isWhite: true, x: 245, y: 0, w: 235, h: 256, flipX: true, targetFillHeight: 326, padBottomPx: 8 },
    { id: 'chad_bicep_kiss', src: CHAD_EXP, isWhite: true, x: 480, y: 0, w: 259, h: 256, flipX: true, targetFillHeight: 330, padBottomPx: 8 },
    { id: 'chad_flame_roar', src: CHAD_EXP, isWhite: true, x: 739, y: 0, w: 285, h: 256, flipX: false, targetFillHeight: 328, padBottomPx: 8 },
    { id: 'chad_keyboard_rage', src: CHAD_EXP, isWhite: true, x: 0, y: 256, w: 236, h: 256, flipX: false, targetFillHeight: 324, padBottomPx: 8 },
    { id: 'chad_rocket_sprint', src: CHAD_EXP, isWhite: true, x: 236, y: 256, w: 265, h: 256, flipX: true, targetFillHeight: 314, padBottomPx: 8 },
    { id: 'chad_backswing', src: CHAD_EXP, isWhite: true, x: 501, y: 256, w: 264, h: 256, flipX: true, targetFillHeight: 324, padBottomPx: 8 },
    { id: 'chad_meteor_leap', src: CHAD_EXP, isWhite: true, x: 765, y: 256, w: 259, h: 256, flipX: false, targetFillHeight: 332, padBottomPx: 22 },
    { id: 'chad_bull_rush', src: CHAD_EXP, isWhite: true, x: 0, y: 512, w: 253, h: 255, flipX: true, targetFillHeight: 314, padBottomPx: 14 },
    { id: 'chad_elbow_drop', src: CHAD_EXP, isWhite: true, x: 253, y: 512, w: 248, h: 255, flipX: true, targetFillHeight: 298, padBottomPx: 22 },
    { id: 'chad_seismic_slam', src: CHAD_EXP, isWhite: true, x: 501, y: 512, w: 262, h: 255, flipX: false, targetFillHeight: 298, padBottomPx: 6 },
    { id: 'chad_lariat', src: CHAD_EXP, isWhite: true, x: 763, y: 512, w: 261, h: 255, flipX: true, targetFillHeight: 322, padBottomPx: 8 },
    { id: 'chad_steam_rage', src: CHAD_EXP, isWhite: true, x: 0, y: 767, w: 237, h: 257, flipX: false, targetFillHeight: 328, padBottomPx: 8 },
    { id: 'chad_jaw_rocked', src: CHAD_EXP, isWhite: true, x: 237, y: 767, w: 250, h: 257, flipX: false, targetFillHeight: 328, padBottomPx: 8 },
    { id: 'chad_dizzy_wobble', src: CHAD_EXP, isWhite: true, x: 487, y: 767, w: 255, h: 257, flipX: true, targetFillHeight: 326, padBottomPx: 8 },
    { id: 'chad_white_flag_ko', src: CHAD_EXP, isWhite: true, x: 742, y: 767, w: 282, h: 257, flipX: false, targetFillHeight: 214, padBottomPx: 6 },
  ]);

  // 6. LUCIAN BOSS — 24 frames (6x4 of 320x352 = 1920x1408):
  //    Indices 0..11 = Phase 1 Lucian CEO (4 orig + 8 new)
  //    Indices 12..23 = Phase 2 Ouroboros Brain (4 orig + 8 new)
  await packSheet('assets-src/mutants/transhuman_lucian_full.png', 6, 4, 320, 352, [
    // Phase 1 Original 4 (indices 0..3)
    { id: 'lucian_p1_idle', src: LUC_ORIG, isWhite: false, x: 20, y: 20, w: 230, h: 370, flipX: false, targetFillHeight: 326, padBottomPx: 8 },
    {
      id: 'lucian_p1_reticle',
      src: LUC_ORIG,
      isWhite: false,
      x: 478,
      y: 20,
      w: 270,
      h: 370,
      flipX: true,
      targetFillHeight: 326,
      padBottomPx: 8,
      excludeRects: [{ x: 696, y: 184, w: 54, h: 206 }],
    },
    {
      id: 'lucian_p1_strike',
      src: LUC_ORIG,
      isWhite: false,
      x: 696,
      y: 20,
      w: 280,
      h: 370,
      flipX: true,
      targetFillHeight: 318,
      padBottomPx: 8,
      defringeDarkGlow: true,
      excludeRects: [{ x: 696, y: 20, w: 56, h: 162 }],
    },
    { id: 'lucian_p1_shatter', src: LUC_ORIG, isWhite: false, x: 976, y: 20, w: 215, h: 370, flipX: false, targetFillHeight: 324, padBottomPx: 8 },
    // Phase 1 Expanded 8 (indices 4..11)
    { id: 'lucian_p1_levitate', src: LUC_EXP, isWhite: false, x: 0, y: 0, w: 232, h: 274, flipX: false, targetFillHeight: 328, padBottomPx: 14, defringeDarkGlow: true },
    { id: 'lucian_p1_tablet', src: LUC_EXP, isWhite: false, x: 232, y: 0, w: 267, h: 259, flipX: true, targetFillHeight: 324, padBottomPx: 8, defringeDarkGlow: true },
    { id: 'lucian_p1_barrier', src: LUC_EXP, isWhite: false, x: 499, y: 0, w: 237, h: 259, flipX: true, targetFillHeight: 324, padBottomPx: 8, defringeDarkGlow: true },
    { id: 'lucian_p1_taunt', src: LUC_EXP, isWhite: false, x: 736, y: 0, w: 288, h: 259, flipX: true, targetFillHeight: 324, padBottomPx: 8, defringeDarkGlow: true },
    { id: 'lucian_p1_blade', src: LUC_EXP, isWhite: false, x: 0, y: 274, w: 260, h: 239, flipX: true, targetFillHeight: 318, padBottomPx: 8, defringeDarkGlow: true, keepMainComponent: true },
    { id: 'lucian_p1_snap', src: LUC_EXP, isWhite: false, x: 260, y: 259, w: 297, h: 254, flipX: true, targetFillHeight: 324, padBottomPx: 8, defringeDarkGlow: true },
    { id: 'lucian_p1_stagger', src: LUC_EXP, isWhite: false, x: 557, y: 259, w: 174, h: 254, flipX: true, targetFillHeight: 322, padBottomPx: 8 },
    { id: 'lucian_p1_transform', src: LUC_EXP, isWhite: false, x: 731, y: 259, w: 293, h: 254, flipX: false, targetFillHeight: 326, padBottomPx: 8, defringeDarkGlow: true },
    // Phase 2 Original 4 (indices 12..15)
    { id: 'ouroboros_p2_idle', src: LUC_ORIG, isWhite: false, x: 20, y: 485, w: 238, h: 328, flipX: false, targetFillHeight: 306, padBottomPx: 18 },
    {
      id: 'ouroboros_p2_charge',
      src: LUC_ORIG,
      isWhite: false,
      x: 482,
      y: 485,
      w: 242,
      h: 328,
      flipX: false,
      targetFillHeight: 310,
      padBottomPx: 16,
      excludeRects: [{ x: 694, y: 660, w: 32, h: 155 }],
    },
    {
      id: 'ouroboros_p2_blast',
      src: LUC_ORIG,
      isWhite: false,
      x: 696,
      y: 485,
      w: 260,
      h: 328,
      flipX: true,
      targetFillHeight: 298,
      padBottomPx: 20,
      excludeRects: [{ x: 696, y: 485, w: 34, h: 175 }],
    },
    { id: 'ouroboros_p2_stagger', src: LUC_ORIG, isWhite: false, x: 955, y: 485, w: 235, h: 328, flipX: false, targetFillHeight: 308, padBottomPx: 18 },
    // Phase 2 Expanded 8 (indices 16..23; row 2 dark BG ending cleanly at y=758, row 3 white BG starting y=768)
    { id: 'ouroboros_p2_pulse', src: LUC_EXP, isWhite: false, x: 0, y: 513, w: 230, h: 245, flipX: true, targetFillHeight: 304, padBottomPx: 18 },
    { id: 'ouroboros_p2_swell', src: LUC_EXP, isWhite: false, x: 230, y: 513, w: 272, h: 245, flipX: true, targetFillHeight: 312, padBottomPx: 16, defringeDarkGlow: true },
    { id: 'ouroboros_p2_coil', src: LUC_EXP, isWhite: false, x: 502, y: 513, w: 255, h: 245, flipX: true, targetFillHeight: 304, padBottomPx: 18 },
    { id: 'ouroboros_p2_beam_charge', src: LUC_EXP, isWhite: false, x: 757, y: 513, w: 267, h: 245, flipX: true, targetFillHeight: 308, padBottomPx: 18, defringeDarkGlow: true },
    { id: 'ouroboros_p2_supernova', src: LUC_EXP, isWhite: true, x: 0, y: 768, w: 258, h: 256, flipX: true, targetFillHeight: 316, padBottomPx: 14 },
    { id: 'ouroboros_p2_tendril_lash', src: LUC_EXP, isWhite: true, x: 258, y: 768, w: 252, h: 256, flipX: true, targetFillHeight: 304, padBottomPx: 18 },
    { id: 'ouroboros_p2_short_circuit', src: LUC_EXP, isWhite: true, x: 510, y: 768, w: 236, h: 256, flipX: true, targetFillHeight: 308, padBottomPx: 18 },
    { id: 'ouroboros_p2_meltdown_ko', src: LUC_EXP, isWhite: true, x: 746, y: 768, w: 278, h: 256, flipX: false, targetFillHeight: 296, padBottomPx: 16 },
  ]);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
