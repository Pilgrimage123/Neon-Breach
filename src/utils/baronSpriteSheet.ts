import {
  type HeroAnimMode,
  type HeroAnimState,
  type HeroAnimStepContext,
  type HeroFrameDef,
  type HeroFrameSample,
  createInitialHeroAnimState,
} from './heroAnimator';
import type { SpriteCutoutOptions } from './spriteCutout';
import {
  type SequenceKeyframe,
  computeFrameTransitionState,
  sampleSequence,
} from './spriteSheetAnim';

export {
  createInitialHeroAnimState,
  type HeroAnimMode,
  type HeroAnimState,
  type HeroFrameDef,
  type HeroFrameSample,
  type HeroSheetSource,
} from './heroAnimator';

export const BARON_SHEET_SIZE = 1024;
export const BARON_SHEET_WIDTH = BARON_SHEET_SIZE;
export const BARON_SHEET_HEIGHT = BARON_SHEET_SIZE;
export const BARON_CELL_SIZE = 256;
export const BARON_CANONICAL_HEIGHT = 214;
export const BARON_DODGE_DURATION = 0.64;

/**
 * Uniform scale factor calibrated from Baron's `243px` natural standing height
 * in `256×256` cells (`243 * 0.403 = 97.9px` natural height, expanding on `F10` Spectral-Jaw Chomp).
 */
export const BARON_UNIFORM_ROW_SCALE = 0.403;

/**
 * `baron_sheet_a.png` is authored on a pitch-black `#000000` background with
 * Hot Imperial Rose-Magenta (left) and Liquid Solar Gold (right) dual rim lighting
 * so `cleanDarkBackgroundData` preserves Baron's snow-white coat and Electric
 * Astral-Cyan hard-light holograms cleanly.
 */
export const BARON_SHEET_OPTIONS: SpriteCutoutOptions = {
  removeDarkBackground: true,
};

function makeCell(
  id: string,
  row: number,
  col: number,
  anchorX = 130,
  bottomY = 255,
  rowScale = BARON_UNIFORM_ROW_SCALE,
  extras?: Partial<Pick<HeroFrameDef, 'collarRel' | 'jawTipRel' | 'muzzleRel'>>,
): HeroFrameDef {
  return {
    id,
    row,
    col,
    x: col * BARON_CELL_SIZE,
    y: row * BARON_CELL_SIZE,
    w: BARON_CELL_SIZE,
    h: BARON_CELL_SIZE,
    anchorX,
    bottomY,
    rowScale,
    sheet: 'combat',
    ...extras,
  };
}

/**
 * Baron Sheet A (`baron_sheet_a.png` — 1024×1024, 4×4 grid of 256×256 cells, F0..F15):
 * - Row 0 (F0..F3): Snooty Westminster idle (F0..F2), high-tension snarl transition (F3)
 * - Row 1 (F4..F7): High-tension straining lunge (F4..F5), baseline forward nip (F6..F7)
 * - Row 2 (F8..F11): Coiled pounce crouch (F8), unleashed lunge (F9), 2×2 Spectral-Jaw Chomp (F10), smug landed (F11)
 * - Row 3 (F12..F15): Pom-pom hex-barrier guard (F12), ruffled-fur hit (F13), belly-up defeat (F14), trophy victory (F15)
 */
export const BARON_SHEET_A_FRAMES: readonly HeroFrameDef[] = [
  makeCell('baron_f0', 0, 0, 130.42, 255, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 18.0, dy: -122.9 },
    jawTipRel: { dx: 88.6, dy: -191.0 },
  }),
  makeCell('baron_f1', 0, 1, 128.04, 255, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 25.2, dy: -123.5 },
    jawTipRel: { dx: 86.0, dy: -193.0 },
  }),
  makeCell('baron_f2', 0, 2, 130.78, 255, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 12.6, dy: -122.4 },
    jawTipRel: { dx: 89.2, dy: -191.0 },
  }),
  makeCell('baron_f3', 0, 3, 128.3, 255, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 30.2, dy: -127.2 },
    jawTipRel: { dx: 101.7, dy: -194.0 },
  }),
  makeCell('baron_f4', 1, 0, 138.36, 252, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 8.5, dy: -116.2 },
    jawTipRel: { dx: 110.6, dy: -181.0 },
  }),
  makeCell('baron_f5', 1, 1, 135.32, 250, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: -3.0, dy: -115.5 },
    jawTipRel: { dx: 112.7, dy: -179.0 },
  }),
  makeCell('baron_f6', 1, 2, 134.22, 253, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 15.5, dy: -119.5 },
    jawTipRel: { dx: 109.8, dy: -169.0 },
    muzzleRel: { dx: 109.8, dy: -169.0 },
  }),
  makeCell('baron_f7', 1, 3, 128.3, 254, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 24.9, dy: -122.8 },
    jawTipRel: { dx: 102.7, dy: -178.0 },
  }),
  makeCell('baron_f8', 2, 0, 134.9, 252, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 9.3, dy: -100.6 },
    jawTipRel: { dx: 109.1, dy: -140.0 },
  }),
  makeCell('baron_f9', 2, 1, 135.92, 235, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 31.9, dy: -116.7 },
    jawTipRel: { dx: 115.1, dy: -157.0 },
  }),
  makeCell('baron_f10', 2, 2, 145.86, 256, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: -16.0, dy: -125.0 },
    jawTipRel: { dx: 103.1, dy: -220.0 },
    muzzleRel: { dx: 103.1, dy: -220.0 },
  }),
  makeCell('baron_f11', 2, 3, 129.71, 254, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 26.7, dy: -127.0 },
    jawTipRel: { dx: 95.3, dy: -191.0 },
  }),
  makeCell('baron_f12', 3, 0, 154.13, 253, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: -20.0, dy: -126.7 },
  }),
  makeCell('baron_f13', 3, 1, 122.6, 252, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 49.5, dy: -122.6 },
  }),
  makeCell('baron_f14', 3, 2, 139.18, 250, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 39.4, dy: -89.9 },
  }),
  makeCell('baron_f15', 3, 3, 124.72, 252, BARON_UNIFORM_ROW_SCALE, {
    collarRel: { dx: 56.5, dy: -124.9 },
    jawTipRel: { dx: 104.3, dy: -188.0 },
  }),
];

export const BARON_SHEET_FRAMES: readonly HeroFrameDef[] = BARON_SHEET_A_FRAMES;

export interface BaronAnimStepContext extends HeroAnimStepContext {
  leashTension?: number;
}

const MODE_DURATIONS: Record<HeroAnimMode, number> = {
  idle: 0,
  idle1: 1.2,
  idle2: 1.2,
  shoot: 0.48,
  dash_kick: 0.80,
  overdrive: 0.88,
  guard: 0.48,
  dodge: BARON_DODGE_DURATION,
  upgrade: 0.64,
  hit: 0.44,
  defeat: 0.40,
  victory: 0.85,
};

const NIP_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.22, xProgress: 0.16, yHopPx: -6, dashing: true },
  { frameIndex: 7, until: 0.40, xProgress: 0.06, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.48, xProgress: 0, yHopPx: 0, dashing: false },
];

const UNLEASHED_MAUL_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.14, xProgress: 0.08, yHopPx: 0, dashing: false },
  { frameIndex: 9, until: 0.30, xProgress: 0.56, yHopPx: -18, dashing: true },
  { frameIndex: 10, until: 0.58, xProgress: 0.92, yHopPx: -24, dashing: true },
  { frameIndex: 11, until: 0.74, xProgress: 0.24, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.80, xProgress: 0, yHopPx: 0, dashing: false },
];

const OVERDRIVE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.14, xProgress: 0.12, yHopPx: 0, dashing: false },
  { frameIndex: 9, until: 0.32, xProgress: 0.64, yHopPx: -22, dashing: true },
  { frameIndex: 10, until: 0.66, xProgress: 1.0, yHopPx: -28, dashing: true },
  { frameIndex: 11, until: 0.82, xProgress: 0.22, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0, dashing: false },
];

export function triggerBaronAnimation(
  prev: HeroAnimState,
  mode: HeroAnimMode,
  opts?: { lowHpHit?: boolean },
): HeroAnimState {
  if (mode === 'idle') {
    return {
      ...createInitialHeroAnimState(),
      lastFrameIndex: prev.lastFrameIndex ?? 0,
      prevFrameIndex: prev.lastFrameIndex ?? 0,
    };
  }
  return {
    mode,
    elapsed: 0,
    duration: MODE_DURATIONS[mode],
    lowHpHit: Boolean(opts?.lowHpHit),
    emittedShots: 0,
    emittedKickImpact: false,
    lastFrameIndex: prev.lastFrameIndex ?? 0,
    prevFrameIndex: prev.lastFrameIndex ?? 0,
    frameBlendElapsed: 0,
  };
}

export function stepBaronAnimState(
  prev: HeroAnimState,
  dt: number,
  context: BaronAnimStepContext,
): HeroFrameSample {
  let state = prev;
  if (context.isDead && state.mode !== 'defeat') {
    state = triggerBaronAnimation(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    state = triggerBaronAnimation(state, 'victory');
  }

  const tension = Math.max(0, context.leashTension ?? 0);

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (context.hoveredColor === 'attack') {
      frameIndex = tension > 0 ? 4 : 6;
    } else if (context.hoveredColor === 'defense') {
      frameIndex = 12;
    } else if (context.hoveredColor === 'tech') {
      frameIndex = 15;
    } else if (tension > 0) {
      frameIndex = [3, 4, 5][Math.floor(context.totalTime / 0.26) % 3];
    } else {
      frameIndex = [0, 1, 2][Math.floor(context.totalTime / 0.38) % 3];
    }
    const trans = computeFrameTransitionState(state, frameIndex, dt, 0);
    return {
      state: { ...state, ...trans },
      frameIndex,
      frame: BARON_SHEET_FRAMES[frameIndex],
      prevFrameIndex: trans.prevFrameIndex,
      prevFrame: BARON_SHEET_FRAMES[trans.prevFrameIndex],
      frameBlendAlpha: 1,
      xProgress: 0,
      yHopPx: 0,
      breathScaleY: 1 + Math.sin(context.totalTime * 2.6) * 0.012,
      breathScaleX: 1 - Math.sin(context.totalTime * 2.6) * 0.006,
      tiltRad: 0,
      shouldEmitShot: false,
      shouldEmitKickImpact: false,
      isDashing: false,
    };
  }

  const nextElapsed = state.elapsed + dt;
  if (state.mode !== 'defeat' && state.mode !== 'victory' && nextElapsed >= state.duration) {
    return stepBaronAnimState(
      { ...createInitialHeroAnimState(), lastFrameIndex: state.lastFrameIndex ?? 0 },
      0,
      context,
    );
  }

  const clampedElapsed = Math.min(nextElapsed, state.duration);
  let frameIndex = 0;
  let xProgress = 0;
  let yHopPx = 0;
  let isDashing = false;
  let shouldEmitShot = false;
  let shouldEmitKickImpact = false;
  let emittedShots = state.emittedShots;
  let emittedKickImpact = state.emittedKickImpact;

  if (state.mode === 'shoot') {
    const s = sampleSequence(NIP_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx ?? 0;
    isDashing = Boolean(s.dashing);
    if (frameIndex === 6 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'dash_kick') {
    const s = sampleSequence(UNLEASHED_MAUL_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx ?? 0;
    isDashing = Boolean(s.dashing);
    if (frameIndex === 10 && !emittedKickImpact) {
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'overdrive') {
    const s = sampleSequence(OVERDRIVE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx ?? 0;
    isDashing = Boolean(s.dashing);
    if (frameIndex === 10 && !emittedKickImpact) {
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'dodge') {
    frameIndex = 12;
  } else if (state.mode === 'idle1' || state.mode === 'idle2') {
    frameIndex = 15;
  } else if (state.mode === 'upgrade') {
    frameIndex = 3;
  } else if (state.mode === 'guard') {
    frameIndex = 12;
  } else if (state.mode === 'hit') {
    frameIndex = 13;
  } else if (state.mode === 'defeat') {
    frameIndex = 14;
  } else if (state.mode === 'victory') {
    frameIndex = 15;
  }

  const trans = computeFrameTransitionState(state, frameIndex, dt, 0);
  return {
    state: {
      ...state,
      elapsed: clampedElapsed,
      emittedShots,
      emittedKickImpact,
      ...trans,
    },
    frameIndex,
    frame: BARON_SHEET_FRAMES[frameIndex],
    prevFrameIndex: trans.prevFrameIndex,
    prevFrame: BARON_SHEET_FRAMES[trans.prevFrameIndex],
    frameBlendAlpha: 1,
    xProgress,
    yHopPx,
    breathScaleY: 1,
    breathScaleX: 1,
    tiltRad: 0,
    shouldEmitShot,
    shouldEmitKickImpact,
    isDashing,
  };
}

export function sampleBaronFrame(
  prev: HeroAnimState,
  dt: number,
  context: BaronAnimStepContext,
): HeroFrameSample {
  return stepBaronAnimState(prev, dt, context);
}
