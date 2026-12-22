import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  cleanDarkBackgroundData,
  cleanWhiteBackgroundData,
} from '../src/utils/spriteCutoutAlgorithms';

interface MaskRect {
  /** Coordinates in source raw image space to clear to transparent before trimming */
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CropSpec {
  src: string;
  isWhite: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  flipX?: boolean;
  scaleXMul?: number;
  scaleYMul?: number;
  targetFillHeight?: number;
  padBottomPx?: number;
  verticalCenter?: boolean;
  /** Keep absolute scale ratio consistent with a reference crop height */
  relativeToHeightPx?: number;
  /** Clear source-space regions belonging to adjacent poses before trimming */
  excludeRects?: MaskRect[];
  /** Keep only the largest connected opaque component (plus nearby pieces >= minKeepArea) */
  keepMainComponent?: boolean;
  /** Skip interior dark-pocket flood removal (prevents punching holes in black armor shadows) */
  skipInteriorDarkPockets?: boolean;
  /** Softly feather outer dark-colored glow fringes (e.g. neon laser/energy palm on black) */
  defringeDarkGlow?: boolean;
}

interface ExtractedCell {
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
  // Flood-fill from already-transparent outer pixels into dark-colored glow halos
  // (low luminance + colored tint like dark crimson laser halo or dark amber palm halo)
  // without penetrating bright sprite interior or cool-toned dark ink outlines.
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
      // Dark tinted glow halo (dark magenta/red or dark amber/gold) on black background
      const isWarmDarkGlow = r >= b && maxC <= 92 && lum <= 52 && sat >= 14;
      const isVeryDarkHalo = maxC <= 34 && lum <= 28;
      if (isWarmDarkGlow || isVeryDarkHalo) {
        visited[n] = 1;
        if (maxC <= 26) {
          rgba[p + 3] = 0;
        } else {
          // Convert dark glow on black into clean additive-style partial alpha
          const t = Math.max(0, Math.min(1, (maxC - 26) / 66));
          rgba[p + 3] = Math.round(a * t * t);
          if (t > 0.08) {
            rgba[p] = Math.min(255, Math.round(r / Math.max(0.35, t)));
            rgba[p + 1] = Math.min(255, Math.round(g / Math.max(0.35, t)));
            rgba[p + 2] = Math.min(255, Math.round(b / Math.max(0.35, t)));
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
    const isTinySpeck = c.pixels.length <= 22 || (touchesEdge && c.pixels.length <= 80);
    if (keepMainOnly || isTinySpeck) {
      for (const px of c.pixels) {
        rgba[px * 4 + 3] = 0;
      }
    }
  }
}

function liftDarkOutlineForIdempotentDarkBake(rgba: Uint8ClampedArray): void {
  for (let p = 0; p < rgba.length; p += 4) {
    if (rgba[p + 3] >= 20) {
      const maxC = Math.max(rgba[p], rgba[p + 1], rgba[p + 2]);
      if (maxC <= 16) {
        rgba[p] = Math.max(rgba[p], 18);
        rgba[p + 1] = Math.max(rgba[p + 1], 20);
        rgba[p + 2] = Math.max(rgba[p + 2], 30);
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
  liftForDarkBake: boolean,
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
  cleanComponents(cropped, spec.w, spec.h, Boolean(spec.keepMainComponent));

  // Trim tight to opaque pixels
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
  let scale = spec.relativeToHeightPx
    ? targetH / spec.relativeToHeightPx
    : Math.min(maxW / trimW, targetH / trimH);
  // Clamp so sprite never overflows cell width or height
  scale = Math.min(scale, maxW / trimW, (cellH - 12) / trimH);

  const dstW = Math.max(1, Math.round(trimW * scale * (spec.scaleXMul ?? 1)));
  const dstH = Math.max(1, Math.round(trimH * scale * (spec.scaleYMul ?? 1)));
  const finalW = Math.min(cellW - 4, dstW);
  const finalH = Math.min(cellH - 4, dstH);

  const resized = await pipeline
    .resize(finalW, finalH, { kernel: sharp.kernel.lanczos3, fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const cellRgba = new Uint8ClampedArray(cellW * cellH * 4);
  const padBottom = spec.padBottomPx ?? 7;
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

  if (liftForDarkBake) {
    liftDarkOutlineForIdempotentDarkBake(cellRgba);
  }

  const bbox = findOpaqueBBox(cellRgba, cellW, cellH);
  const anchorX = computePelvisAnchorX(cellRgba, cellW, cellH, bbox);
  const bottomY = bbox.maxY;
  return { rgba: cellRgba, w: cellW, h: cellH, anchorX, bottomY, bbox };
}

async function packSheet(
  outRel: string,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  specs: CropSpec[],
  liftForDarkBake: boolean,
) {
  const sheetW = cols * cellW;
  const sheetH = rows * cellH;
  const sheetRgba = new Uint8ClampedArray(sheetW * sheetH * 4);
  const metrics: Array<{ idx: number; anchorX: number; bottomY: number; bbox: ExtractedCell['bbox'] }> = [];

  for (let i = 0; i < specs.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cell = await extractAndFitCell(specs[i], cellW, cellH, liftForDarkBake);
    const ox = col * cellW;
    const oy = row * cellH;
    for (let y = 0; y < cellH; y++) {
      const srcStart = y * cellW * 4;
      const dstStart = ((oy + y) * sheetW + ox) * 4;
      sheetRgba.set(cell.rgba.subarray(srcStart, srcStart + cellW * 4), dstStart);
    }
    metrics.push({ idx: i, anchorX: cell.anchorX, bottomY: cell.bottomY, bbox: cell.bbox });
  }

  const outPath = path.join(process.cwd(), outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(Buffer.from(sheetRgba.buffer, sheetRgba.byteOffset, sheetRgba.byteLength), {
    raw: { width: sheetW, height: sheetH, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log(`Packed ${outRel} (${sheetW}x${sheetH}):`);
  for (const m of metrics) {
    const hPx = m.bbox.maxY - m.bbox.minY + 1;
    const wPx = m.bbox.maxX - m.bbox.minX + 1;
    console.log(
      `  [${m.idx}] anchorX=${m.anchorX}, bottomY=${m.bottomY}, bbox=(${m.bbox.minX},${m.bbox.minY})..(${m.bbox.maxX},${m.bbox.maxY}) [${wPx}x${hPx}]`,
    );
  }
  return metrics;
}

async function main() {
  const LEO1 = 'assets-src/raw-gen/leopold_action_sheet_1_1797232783664.jpg';
  const LEO2 = 'assets-src/raw-gen/leopold_action_sheet_2_1797232791024.jpg';
  const WH_HS = 'assets-src/raw-gen/transhuman_wirehead_headspace_1797232798175.jpg';
  const VN_CR = 'assets-src/raw-gen/transhuman_venus_cranium_1797232805010.jpg';
  const CHAD = 'assets-src/raw-gen/transhuman_chad_frame_1797232812018.jpg';
  const LUC_OUR = 'assets-src/raw-gen/transhuman_lucian_ouroboros_1797232810883.jpg';

  // Leopold exact source pose rects (text-free!)
  const L_IDLE_A: CropSpec = { src: LEO1, isWhite: false, x: 20, y: 20, w: 255, h: 393, targetFillHeight: 378, padBottomPx: 7 };
  const L_SPRING: CropSpec = { src: LEO1, isWhite: false, x: 325, y: 20, w: 245, h: 393, targetFillHeight: 356, padBottomPx: 7 };
  const L_LUNGE: CropSpec = {
    src: LEO1,
    isWhite: false,
    x: 575,
    y: 20,
    w: 405,
    h: 393,
    targetFillHeight: 356,
    padBottomPx: 7,
    keepMainComponent: true,
    excludeRects: [{ x: 905, y: 205, w: 80, h: 208 }],
  };
  const L_SPLIT: CropSpec = {
    src: LEO1,
    isWhite: false,
    x: 905,
    y: 20,
    w: 295,
    h: 393,
    targetFillHeight: 300,
    padBottomPx: 36,
    keepMainComponent: true,
  };
  const L_FLIP: CropSpec = { src: LEO1, isWhite: false, x: 20, y: 455, w: 270, h: 409, targetFillHeight: 320, padBottomPx: 32 };
  const L_GUARD: CropSpec = { src: LEO1, isWhite: false, x: 345, y: 455, w: 210, h: 409, targetFillHeight: 392, padBottomPx: 7 };
  const L_EVADE: CropSpec = { src: LEO1, isWhite: false, x: 620, y: 455, w: 245, h: 409, targetFillHeight: 368, padBottomPx: 7 };
  const L_RIPOSTE: CropSpec = { src: LEO1, isWhite: false, x: 890, y: 455, w: 310, h: 409, targetFillHeight: 368, padBottomPx: 7 };

  const L_GRAND: CropSpec = { src: LEO2, isWhite: true, x: 5, y: 15, w: 372, h: 392, targetFillHeight: 356, padBottomPx: 22 };
  const L_HIT_POP: CropSpec = { src: LEO2, isWhite: true, x: 386, y: 15, w: 227, h: 428, targetFillHeight: 392, padBottomPx: 7 };
  const L_HIT_GRAB: CropSpec = { src: LEO2, isWhite: true, x: 625, y: 15, w: 250, h: 427, targetFillHeight: 382, padBottomPx: 7 };
  const L_DEFEAT: CropSpec = { src: LEO2, isWhite: true, x: 878, y: 15, w: 316, h: 388, targetFillHeight: 230, padBottomPx: 6 };
  const L_TECH: CropSpec = { src: LEO2, isWhite: true, x: 25, y: 408, w: 260, h: 486, targetFillHeight: 382, padBottomPx: 7 };
  const L_TWIRL: CropSpec = { src: LEO2, isWhite: true, x: 318, y: 443, w: 255, h: 451, targetFillHeight: 382, padBottomPx: 7 };
  const L_BOW: CropSpec = { src: LEO2, isWhite: true, x: 605, y: 442, w: 310, h: 452, targetFillHeight: 332, padBottomPx: 7 };
  const L_VICTORY: CropSpec = { src: LEO2, isWhite: true, x: 940, y: 405, w: 220, h: 489, targetFillHeight: 412, padBottomPx: 7 };

  // Sheet A (F0..F7)
  await packSheet('assets-src/heroes/leopold_sheet_a.png', 4, 2, 300, 448, [
    { ...L_IDLE_A },
    { ...L_IDLE_A, scaleYMul: 0.994, scaleXMul: 1.005 },
    { ...L_IDLE_A, scaleYMul: 0.99, scaleXMul: 1.008 },
    { ...L_IDLE_A, scaleYMul: 0.996, scaleXMul: 1.003 },
    { ...L_SPRING },
    { ...L_SPRING, scaleYMul: 0.93, scaleXMul: 1.04 },
    { ...L_LUNGE },
    { ...L_SPRING, scaleYMul: 0.98 },
  ], true);

  // Sheet B (F8..F15)
  await packSheet('assets-src/heroes/leopold_sheet_b.png', 4, 2, 300, 448, [
    { ...L_SPRING },
    { ...L_FLIP },
    { ...L_SPRING, scaleYMul: 0.92, scaleXMul: 1.05 },
    { ...L_LUNGE, scaleXMul: 0.96 },
    { ...L_LUNGE },
    { ...L_RIPOSTE },
    { ...L_SPLIT },
    { ...L_TWIRL },
  ], true);

  // Sheet C (F16..F23)
  await packSheet('assets-src/heroes/leopold_sheet_c.png', 4, 2, 300, 448, [
    { ...L_GUARD, scaleYMul: 0.98 },
    { ...L_GUARD },
    { ...L_EVADE },
    { ...L_RIPOSTE },
    { ...L_BOW },
    { ...L_FLIP },
    { ...L_GRAND },
    { ...L_IDLE_A },
  ], true);

  // Sheet D (F24..F31)
  await packSheet('assets-src/heroes/leopold_sheet_d.png', 4, 2, 300, 448, [
    { ...L_HIT_POP },
    { ...L_HIT_GRAB },
    { ...L_DEFEAT },
    { ...L_DEFEAT, scaleYMul: 0.96, scaleXMul: 1.02 },
    { ...L_TECH },
    { ...L_TWIRL },
    { ...L_BOW },
    { ...L_VICTORY },
  ], true);

  // Transhuman Sheet 1: Wirehead (Row 0) + Headspace (Row 1) — 4x2 of 320x384, ALL facing LEFT!
  await packSheet('assets-src/mutants/transhuman_wirehead_headspace.png', 4, 2, 320, 384, [
    { src: WH_HS, isWhite: false, x: 20, y: 5, w: 285, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    { src: WH_HS, isWhite: false, x: 315, y: 5, w: 290, h: 475, flipX: true, targetFillHeight: 348, padBottomPx: 14 },
    { src: WH_HS, isWhite: false, x: 605, y: 5, w: 330, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    { src: WH_HS, isWhite: false, x: 940, y: 5, w: 250, h: 475, flipX: true, targetFillHeight: 342, padBottomPx: 14 },
    { src: WH_HS, isWhite: false, x: 25, y: 485, w: 275, h: 405, flipX: false, targetFillHeight: 316, padBottomPx: 26 },
    { src: WH_HS, isWhite: false, x: 308, y: 485, w: 308, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26 },
    { src: WH_HS, isWhite: false, x: 616, y: 485, w: 284, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26, defringeDarkGlow: true },
    { src: WH_HS, isWhite: false, x: 902, y: 485, w: 290, h: 405, flipX: true, targetFillHeight: 316, padBottomPx: 26 },
  ], false);

  // Transhuman Sheet 2: Venus-99 (Row 0) + Cranium-Bot (Row 1) — 4x2 of 320x384, ALL facing LEFT!
  // Note: Venus-99 Form 2/3 Shedded legs are naturally shorter (~65% of full intact height) so scale them proportionally!
  await packSheet('assets-src/mutants/transhuman_venus_cranium.png', 4, 2, 320, 384, [
    { src: VN_CR, isWhite: false, x: 35, y: 20, w: 260, h: 409, flipX: false, targetFillHeight: 352, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 308, y: 20, w: 348, h: 409, flipX: true, targetFillHeight: 348, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 658, y: 20, w: 220, h: 409, flipX: false, targetFillHeight: 258, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 892, y: 20, w: 298, h: 409, flipX: true, targetFillHeight: 268, padBottomPx: 18 },
    { src: VN_CR, isWhite: false, x: 15, y: 486, w: 300, h: 358, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 320, y: 486, w: 297, h: 358, flipX: true, targetFillHeight: 336, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 618, y: 486, w: 288, h: 358, flipX: false, targetFillHeight: 282, padBottomPx: 8 },
    { src: VN_CR, isWhite: false, x: 908, y: 486, w: 286, h: 358, flipX: false, targetFillHeight: 332, padBottomPx: 8 },
  ], false);

  // Transhuman Sheet 3: Chad-Frame (8 poses) — 4x2 of 360x384, ALL facing LEFT!
  await packSheet('assets-src/mutants/transhuman_chad_frame.png', 4, 2, 360, 384, [
    { src: CHAD, isWhite: false, x: 20, y: 8, w: 325, h: 388, flipX: false, targetFillHeight: 346, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 355, y: 8, w: 320, h: 388, flipX: false, targetFillHeight: 346, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 682, y: 8, w: 334, h: 388, flipX: true, targetFillHeight: 352, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 1018, y: 8, w: 348, h: 388, flipX: true, targetFillHeight: 322, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 15, y: 396, w: 375, h: 368, flipX: true, targetFillHeight: 340, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 395, y: 396, w: 305, h: 368, flipX: true, targetFillHeight: 342, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 708, y: 396, w: 326, h: 368, flipX: false, targetFillHeight: 342, padBottomPx: 8, skipInteriorDarkPockets: true },
    { src: CHAD, isWhite: false, x: 1036, y: 396, w: 326, h: 368, flipX: false, targetFillHeight: 288, padBottomPx: 8, skipInteriorDarkPockets: true },
  ], false);

  // Transhuman Sheet 4: Lucian Phase 1 (Row 0) + Ouroboros Brain Phase 2 (Row 1) — 4x2 of 320x384, ALL facing LEFT!
  await packSheet('assets-src/mutants/transhuman_lucian_ouroboros.png', 4, 2, 320, 384, [
    { src: LUC_OUR, isWhite: false, x: 20, y: 20, w: 230, h: 370, flipX: false, targetFillHeight: 352, padBottomPx: 8 },
    {
      src: LUC_OUR,
      isWhite: false,
      x: 478,
      y: 20,
      w: 270,
      h: 370,
      flipX: true,
      targetFillHeight: 352,
      padBottomPx: 8,
      excludeRects: [{ x: 696, y: 184, w: 54, h: 206 }],
    },
    {
      src: LUC_OUR,
      isWhite: false,
      x: 696,
      y: 20,
      w: 280,
      h: 370,
      flipX: true,
      targetFillHeight: 342,
      padBottomPx: 8,
      defringeDarkGlow: true,
      excludeRects: [{ x: 696, y: 20, w: 56, h: 162 }],
    },
    { src: LUC_OUR, isWhite: false, x: 976, y: 20, w: 215, h: 370, flipX: false, targetFillHeight: 350, padBottomPx: 8 },
    { src: LUC_OUR, isWhite: false, x: 20, y: 485, w: 238, h: 328, flipX: false, targetFillHeight: 330, padBottomPx: 20 },
    {
      src: LUC_OUR,
      isWhite: false,
      x: 482,
      y: 485,
      w: 242,
      h: 328,
      flipX: false,
      targetFillHeight: 336,
      padBottomPx: 18,
      excludeRects: [{ x: 694, y: 660, w: 32, h: 155 }],
    },
    {
      src: LUC_OUR,
      isWhite: false,
      x: 696,
      y: 485,
      w: 260,
      h: 328,
      flipX: true,
      targetFillHeight: 320,
      padBottomPx: 22,
      excludeRects: [{ x: 696, y: 485, w: 34, h: 175 }],
    },
    { src: LUC_OUR, isWhite: false, x: 955, y: 485, w: 235, h: 328, flipX: false, targetFillHeight: 332, padBottomPx: 20 },
  ], false);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
