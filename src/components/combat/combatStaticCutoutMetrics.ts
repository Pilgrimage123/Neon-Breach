export interface StaticCutoutDrawMetrics {
  drawW: number;
  drawH: number;
  anchorX: number;
  anchorY: number;
}

/**
 * Computes aspect-preserving stage draw dimensions for static cutout enemies
 * (including safe fallbacks while dedicated sprites are not yet baked).
 */
export function computeStaticCutoutDrawMetrics(
  sourceWidth: number,
  sourceHeight: number,
  targetSize: number,
  centerXRatio: number,
  bottomRatio: number,
): StaticCutoutDrawMetrics {
  const safeW = Math.max(1, sourceWidth);
  const safeH = Math.max(1, sourceHeight);
  const aspect = safeW / safeH;
  const drawH = aspect > 1.35 ? targetSize * (1.35 / aspect) : targetSize;
  const drawW = drawH * aspect;
  return {
    drawW,
    drawH,
    anchorX: drawW * centerXRatio,
    anchorY: drawH * bottomRatio,
  };
}

/**
 * Computes aspect-preserving portrait dimensions constrained inside a square
 * UI bio-scan container without horizontal or vertical stretching.
 */
export function computePortraitCutoutDrawMetrics(
  sourceWidth: number,
  sourceHeight: number,
  maxBoxDim: number,
  centerXRatio: number,
  bottomRatio: number,
): StaticCutoutDrawMetrics {
  const safeW = Math.max(1, sourceWidth);
  const safeH = Math.max(1, sourceHeight);
  const scale = maxBoxDim / Math.max(safeW, safeH);
  const drawW = safeW * scale;
  const drawH = safeH * scale;
  return {
    drawW,
    drawH,
    anchorX: drawW * centerXRatio,
    anchorY: drawH * bottomRatio,
  };
}
