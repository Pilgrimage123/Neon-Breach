import { useEffect, useRef, useState } from 'react';
import { getPreloadedPortraitFrame, loadPortraitFrame } from '../assets/assetPreloader';
import type { CharacterId } from '../engine/types';
import {
  AURALINE_PORTRAIT_BUST_CROP,
  AURALINE_SHEET_FRAMES,
} from '../utils/auralineSpriteSheet';
import {
  BOZENA_PORTRAIT_BUST_CROP,
  BOZENA_SHEET_A_FRAMES,
} from '../utils/bozenaSpriteSheet';
import { KIRA_SHEET_A_FRAMES } from '../utils/kiraSpriteSheet';
import {
  LEOPOLD_PORTRAIT_BUST_CROP,
  LEOPOLD_SHEET_A_FRAMES,
} from '../utils/leopoldSpriteSheet';
import { ZURI_SHEET_FRAMES } from '../utils/zuriSpriteSheet';

export interface HeroPortraitCanvasProps {
  characterId: CharacterId;
  active: boolean;
  variant?: 'codex' | 'title' | 'dossier';
  compact?: boolean;
}

function drawPortraitToCanvas(
  canvas: HTMLCanvasElement,
  frame: HTMLCanvasElement,
  rectW: number,
  rectH: number,
  pad: number,
  crop?: { x: number; y: number; w: number; h: number },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const srcX = crop ? crop.x : 0;
  const srcY = crop ? crop.y : 0;
  const srcW = crop ? crop.w : rectW;
  const srcH = crop ? crop.h : rectH;
  if (crop) {
    // Fill bust portrait cleanly edge-to-edge so face, monocle, and chest reactor dominate the frame
    const scale = Math.max(canvas.width / srcW, canvas.height / srcH);
    const dw = srcW * scale;
    const dh = srcH * scale;
    const dx = (canvas.width - dw) * 0.5;
    const dy = canvas.height - dh;
    ctx.drawImage(frame, srcX, srcY, srcW, srcH, dx, dy, dw, dh);
    return;
  }
  const scale = Math.min(
    (canvas.width - pad * 2) / srcW,
    (canvas.height - pad * 2) / srcH,
  );
  const dw = srcW * scale;
  const dh = srcH * scale;
  const dx = (canvas.width - dw) * 0.5;
  const dy = canvas.height - dh - 4;
  ctx.drawImage(frame, srcX, srcY, srcW, srcH, dx, dy, dw, dh);
}

export function HeroPortraitCanvas({
  characterId,
  active,
  variant = 'title',
  compact = false,
}: HeroPortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState<boolean>(() =>
    Boolean(getPreloadedPortraitFrame(characterId)),
  );

  useEffect(() => {
    let cancelled = false;
    const rect =
      characterId === 'auraline'
        ? AURALINE_SHEET_FRAMES[0]
        : characterId === 'zuri'
          ? ZURI_SHEET_FRAMES[8]
          : characterId === 'bozena'
            ? BOZENA_SHEET_A_FRAMES[0]
            : characterId === 'leopold'
              ? LEOPOLD_SHEET_A_FRAMES[0]
              : KIRA_SHEET_A_FRAMES[0];
    const crop =
      characterId === 'auraline'
        ? AURALINE_PORTRAIT_BUST_CROP
        : characterId === 'bozena'
          ? BOZENA_PORTRAIT_BUST_CROP
          : characterId === 'leopold'
            ? LEOPOLD_PORTRAIT_BUST_CROP
            : undefined;
    const pad = variant === 'codex' ? 4 : 6;

    const paint = (frame: HTMLCanvasElement) => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      drawPortraitToCanvas(canvas, frame, rect.w, rect.h, pad, crop);
      setReady(true);
    };

    const cached = getPreloadedPortraitFrame(characterId);
    if (cached) {
      paint(cached);
      return;
    }

    void loadPortraitFrame(characterId)
      .then((frame) => paint(frame))
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [characterId, variant]);

  const isAuraline = characterId === 'auraline';
  const isZuri = characterId === 'zuri';
  const isBozena = characterId === 'bozena';
  const isLeopold = characterId === 'leopold';

  if (variant === 'dossier') {
    const borderTone = isAuraline
      ? 'border-[#FFC700]/75 bg-gradient-to-b from-amber-950/45 via-slate-950/75 to-cyan-950/40'
      : isZuri
        ? 'border-[#10B981]/75 bg-gradient-to-b from-emerald-950/45 via-slate-950/75 to-slate-950/90'
        : isBozena
          ? 'border-[#E879F9]/75 bg-gradient-to-b from-fuchsia-950/45 via-slate-950/75 to-amber-950/35'
          : isLeopold
            ? 'border-[#FB923C]/75 bg-gradient-to-b from-orange-950/45 via-slate-950/75 to-blue-950/40'
            : 'border-[#00F0FF]/75 bg-gradient-to-b from-cyan-950/45 via-slate-950/75 to-slate-950/90';

    return (
      <canvas
        ref={canvasRef}
        width={176}
        height={216}
        data-testid={`codex-dossier-portrait-${characterId}`}
        aria-hidden="true"
        className={`h-[84px] w-[68px] sm:h-[96px] sm:w-[78px] shrink-0 rounded-xl border transition-opacity duration-150 ${borderTone} ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }

  if (variant === 'codex') {
    const borderTone = isAuraline
      ? active
        ? 'border-[#FFC700]/80 bg-amber-950/40'
        : 'border-white/15 bg-slate-950/60'
      : isZuri
        ? active
          ? 'border-[#10B981]/80 bg-emerald-950/40'
          : 'border-white/15 bg-slate-950/60'
        : isBozena
          ? active
            ? 'border-[#E879F9]/80 bg-fuchsia-950/40'
            : 'border-white/15 bg-slate-950/60'
          : isLeopold
            ? active
              ? 'border-[#FB923C]/80 bg-orange-950/40'
              : 'border-white/15 bg-slate-950/60'
            : active
              ? 'border-[#00F0FF]/80 bg-cyan-950/40'
              : 'border-white/15 bg-slate-950/60';

    return (
      <canvas
        ref={canvasRef}
        width={104}
        height={128}
        aria-hidden="true"
        className={`h-11 w-9 shrink-0 rounded-lg border transition-opacity duration-150 ${borderTone} ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={136}
      height={168}
      className={`${
        compact ? 'h-[48px] w-[38px]' : 'h-[60px] w-[48px] sm:h-[64px] sm:w-[52px]'
      } shrink-0 rounded-lg border transition-all duration-200 ${
        !ready ? 'opacity-0' : active ? 'opacity-100' : 'opacity-80'
      } ${
        active
          ? isAuraline
            ? 'border-[#FFC700]/75 bg-amber-950/35'
            : isZuri
              ? 'border-[#10B981]/80 bg-emerald-950/35'
              : isBozena
                ? 'border-[#E879F9]/80 bg-fuchsia-950/35'
                : isLeopold
                  ? 'border-[#FB923C]/80 bg-orange-950/35'
                  : 'border-[#00F0FF]/75 bg-cyan-950/35'
          : 'border-white/15 bg-slate-950/60'
      }`}
    />
  );
}
