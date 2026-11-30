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

export const BOZENA_SHEET_SIZE = 1024;
export const BOZENA_SHEET_WIDTH = BOZENA_SHEET_SIZE;
export const BOZENA_SHEET_HEIGHT = BOZENA_SHEET_SIZE;
export const BOZENA_CELL_SIZE = 256;
export const BOZENA_CANONICAL_HEIGHT = 214;
export const BOZENA_DODGE_DURATION = 0.72;

/**
 * Uniform scale factor calibrated from Božena's `248px` sole-to-crown standing height
 * in `256×256` cells (`248 * 0.661 = 163.9px` — exact parity with Kira's `~164px` height).
 */
export const BOZENA_UNIFORM_ROW_SCALE = 0.661;

/**
 * Tight bust-focused portrait crop rectangle on Božena's F0 cell (`256×256`)
 * framing her face, pince-nez holo-reticle, starburst hairpins, and Solar Gold pauldrons.
 */
export const BOZENA_PORTRAIT_BUST_CROP = {
  x: 60,
  y: 12,
  w: 120,
  h: 126,
} as const;

/**
 * Both Sheet A (`bozena_sheet_a.png`) and Sheet B (`bozena_sheet_b.png`) are authored
 * on a pitch-black `#000000` background with Hot Imperial Rose-Magenta (left) and
 * Liquid Solar Gold (right) dual rim lighting so `cleanDarkBackgroundData` preserves
 * Božena's Pearl-White cassock and silver hair with zero interior holes.
 */
export const BOZENA_SHEET_OPTIONS: SpriteCutoutOptions = {
  removeDarkBackground: true,
};

function makeCell(
  id: string,
  row: number,
  col: number,
  sheet: 'combat' | 'emote',
  anchorX = 119,
  bottomY = 255,
  rowScale = BOZENA_UNIFORM_ROW_SCALE,
  extras?: Partial<Pick<HeroFrameDef, 'muzzleRel' | 'kickTipRel' | 'leashHandRel' | 'crozierTipRel'>>,
): HeroFrameDef {
  return {
    id,
    row,
    col,
    x: col * BOZENA_CELL_SIZE,
    y: row * BOZENA_CELL_SIZE,
    w: BOZENA_CELL_SIZE,
    h: BOZENA_CELL_SIZE,
    anchorX,
    bottomY,
    rowScale,
    sheet,
    ...extras,
  };
}

/**
 * Božena Sheet A (`bozena_sheet_a.png` — 1024×1024, 4×4 grid of 256×256 cells, F0..F15):
 * - Row 0 (F0..F3): Prim upright idle breathing loop (0 Tension)
 * - Row 1 (F4..F7): Forward marching step (F4), accusing point (F5), crozier windup (F6), bolt strike (F7)
 * - Row 2 (F8..F11): Prim recovery (F8), leash jerk (F9), heels skidding (F10), 45° leash-yank splice (F11)
 * - Row 3 (F12..F15): Straightening spectacles (F12), handbag guard (F13), hit recoil (F14), one-knee defeat (F15)
 */
export const BOZENA_SHEET_A_FRAMES: readonly HeroFrameDef[] = [
  makeCell('bozena_f0', 0, 0, 'combat', 119.31, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 71.9, dy: -75.2 },
    crozierTipRel: { dx: -36.1, dy: -205.6 },
  }),
  makeCell('bozena_f1', 0, 1, 'combat', 118.92, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 72.1, dy: -75.5 },
    crozierTipRel: { dx: -37.2, dy: -208.5 },
  }),
  makeCell('bozena_f2', 0, 2, 'combat', 118.86, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 72.0, dy: -75.2 },
    crozierTipRel: { dx: -37.0, dy: -207.1 },
  }),
  makeCell('bozena_f3', 0, 3, 'combat', 119.04, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 71.5, dy: -74.9 },
    crozierTipRel: { dx: -31.3, dy: -198.7 },
  }),
  makeCell('bozena_f4', 1, 0, 'combat', 134.69, 254, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 52.3, dy: -82.0 },
    crozierTipRel: { dx: 109.3, dy: -209.0 },
    muzzleRel: { dx: 109.3, dy: -209.0 },
  }),
  makeCell('bozena_f5', 1, 1, 'combat', 130.57, 254, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 55.4, dy: -84.0 },
    crozierTipRel: { dx: 124.4, dy: -151.0 },
    muzzleRel: { dx: 124.4, dy: -151.0 },
  }),
  makeCell('bozena_f6', 1, 2, 'combat', 109.82, 254, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 52.2, dy: -176.0 },
    crozierTipRel: { dx: 143.2, dy: -193.0 },
    muzzleRel: { dx: 143.2, dy: -193.0 },
  }),
  makeCell('bozena_f7', 1, 3, 'combat', 119.71, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 41.3, dy: -172.0 },
    crozierTipRel: { dx: 129.3, dy: -141.0 },
    muzzleRel: { dx: 129.3, dy: -141.0 },
  }),
  makeCell('bozena_f8', 2, 0, 'combat', 132.29, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 71.4, dy: -96.6 },
    crozierTipRel: { dx: -21.0, dy: -174.8 },
  }),
  makeCell('bozena_f9', 2, 1, 'combat', 125.23, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 95.8, dy: -129.5 },
    crozierTipRel: { dx: -8.6, dy: -170.3 },
  }),
  makeCell('bozena_f10', 2, 2, 'combat', 131.44, 254, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 93.0, dy: -132.0 },
    crozierTipRel: { dx: -16.7, dy: -168.9 },
  }),
  makeCell('bozena_f11', 2, 3, 'combat', 122.05, 254, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 82.3, dy: -160.3 },
    crozierTipRel: { dx: -36.8, dy: -170.5 },
  }),
  makeCell('bozena_f12', 3, 0, 'combat', 120.16, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 52.8, dy: -96.0 },
    crozierTipRel: { dx: -8.5, dy: -172.3 },
  }),
  makeCell('bozena_f13', 3, 1, 'combat', 139.26, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 48.7, dy: -112.0 },
    crozierTipRel: { dx: 55.4, dy: -152.3 },
  }),
  makeCell('bozena_f14', 3, 2, 'combat', 118.81, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 51.2, dy: -98.0 },
    crozierTipRel: { dx: 1.3, dy: -169.8 },
  }),
  makeCell('bozena_f15', 3, 3, 'combat', 142.62, 252, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 42.7, dy: -178.7 },
    crozierTipRel: { dx: 48.4, dy: -198.9 },
  }),
];

/**
 * Božena Sheet B (`bozena_sheet_b.png` — 1024×1024, 4×4 grid of 256×256 cells, F16..F31):
 * - Row 0 (F16..F19): High-Tension brace (F16..F17), sidestep skirt-sweep dodge (F18..F19)
 * - Row 1 (F20..F23): Grand Verdict whistle (F20), unclipping flourish (F21), whistle recovery (F22), lecture emote (F23)
 * - Row 2 (F24..F27): Lecture follow-through (F24), polishing pince-nez (F25..F26), Inquisitorial Seal TECH (F27)
 * - Row 3 (F28..F31): Holo-reticle TECH (F28), victory gloves (F29), proud stance (F30), holo-treat award (F31)
 */
export const BOZENA_SHEET_B_FRAMES: readonly HeroFrameDef[] = [
  makeCell('bozena_f16', 0, 0, 'emote', 126.47, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 85.0, dy: -109.0 },
    crozierTipRel: { dx: -52.5, dy: -196.0 },
  }),
  makeCell('bozena_f17', 0, 1, 'emote', 132.53, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 85.6, dy: -103.7 },
    crozierTipRel: { dx: -55.5, dy: -194.0 },
  }),
  makeCell('bozena_f18', 0, 2, 'emote', 131.4, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 64.6, dy: -105.0 },
  }),
  makeCell('bozena_f19', 0, 3, 'emote', 125.17, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 61.8, dy: -104.0 },
  }),
  makeCell('bozena_f20', 1, 0, 'emote', 119.0, 256, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 52.0, dy: -108.0 },
  }),
  makeCell('bozena_f21', 1, 1, 'emote', 118.35, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 76.7, dy: -120.0 },
    crozierTipRel: { dx: 136.6, dy: -197.0 },
    muzzleRel: { dx: 136.6, dy: -197.0 },
  }),
  makeCell('bozena_f22', 1, 2, 'emote', 126.92, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 87.2, dy: -115.1 },
  }),
  makeCell('bozena_f23', 1, 3, 'emote', 125.83, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 62.2, dy: -102.0 },
  }),
  makeCell('bozena_f24', 2, 0, 'emote', 125.75, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 62.2, dy: -102.0 },
  }),
  makeCell('bozena_f25', 2, 1, 'emote', 123.69, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 54.3, dy: -98.0 },
  }),
  makeCell('bozena_f26', 2, 2, 'emote', 123.11, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 54.9, dy: -98.0 },
  }),
  makeCell('bozena_f27', 2, 3, 'emote', 140.95, 255, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 66.1, dy: -112.0 },
    crozierTipRel: { dx: 88.0, dy: -126.0 },
  }),
  makeCell('bozena_f28', 3, 0, 'emote', 124.23, 253, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 54.9, dy: -185.6 },
  }),
  makeCell('bozena_f29', 3, 1, 'emote', 128.47, 253, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 62.5, dy: -108.0 },
  }),
  makeCell('bozena_f30', 3, 2, 'emote', 139.35, 253, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 74.6, dy: -116.0 },
  }),
  makeCell('bozena_f31', 3, 3, 'emote', 136.53, 253, BOZENA_UNIFORM_ROW_SCALE, {
    leashHandRel: { dx: 64.6, dy: -150.0 },
  }),
];

export const BOZENA_SHEET_FRAMES: readonly HeroFrameDef[] = [
  ...BOZENA_SHEET_A_FRAMES,
  ...BOZENA_SHEET_B_FRAMES,
];

export interface BozenaAnimStepContext extends HeroAnimStepContext {
  leashTension?: number;
}

const MODE_DURATIONS: Record<HeroAnimMode, number> = {
  idle: 0,
  idle1: 1.4,
  idle2: 1.5,
  shoot: 0.52,
  dash_kick: 0.80,
  overdrive: 0.88,
  guard: 0.48,
  dodge: BOZENA_DODGE_DURATION,
  upgrade: 0.88,
  hit: 0.44,
  defeat: 0.40,
  victory: 0.85,
};

const SHOOT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.14, xProgress: 0 },
  { frameIndex: 7, until: 0.34, xProgress: 0 },
  { frameIndex: 8, until: 0.48, xProgress: 0 },
  { frameIndex: 0, until: 0.52, xProgress: 0 },
];

const UNLEASHED_MAUL_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 9, until: 0.14, xProgress: 0 },
  { frameIndex: 10, until: 0.30, xProgress: 0 },
  { frameIndex: 11, until: 0.60, xProgress: 0 },
  { frameIndex: 12, until: 0.76, xProgress: 0 },
  { frameIndex: 0, until: 0.80, xProgress: 0 },
];

const GRAND_VERDICT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 20, until: 0.22, xProgress: 0, yHopPx: 0 },
  { frameIndex: 21, until: 0.58, xProgress: 0, yHopPx: 0 },
  { frameIndex: 22, until: 0.82, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0 },
];

const DODGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 18, until: 0.28, xProgress: -0.10, yHopPx: 0, dashing: true },
  { frameIndex: 19, until: 0.58, xProgress: -0.14, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.72, xProgress: 0, yHopPx: 0, dashing: false },
];

export function triggerBozenaAnimation(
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

export function stepBozenaAnimState(
  prev: HeroAnimState,
  dt: number,
  context: BozenaAnimStepContext,
): HeroFrameSample {
  let state = prev;
  if (context.isDead && state.mode !== 'defeat') {
    state = triggerBozenaAnimation(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    state = triggerBozenaAnimation(state, 'victory');
  }

  const tension = Math.max(0, context.leashTension ?? 0);

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (context.hoveredColor === 'attack') {
      frameIndex = tension > 0 ? 11 : 6;
    } else if (context.hoveredColor === 'defense') {
      frameIndex = 13;
    } else if (context.hoveredColor === 'tech') {
      frameIndex = 27;
    } else if (tension > 0) {
      frameIndex = [16, 17][Math.floor(context.totalTime / 0.34) % 2];
    } else {
      const cycle = context.totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) {
        frameIndex = cycle < 2.9 ? 23 : 24;
      } else if (cycle >= 7.0 && cycle < 8.5) {
        frameIndex = cycle < 7.75 ? 25 : 26;
      } else {
        frameIndex = [0, 1, 2, 3][Math.floor(context.totalTime / 0.36) % 4];
      }
    }
    const trans = computeFrameTransitionState(state, frameIndex, dt, 0);
    return {
      state: { ...state, ...trans },
      frameIndex,
      frame: BOZENA_SHEET_FRAMES[frameIndex],
      prevFrameIndex: trans.prevFrameIndex,
      prevFrame: BOZENA_SHEET_FRAMES[trans.prevFrameIndex],
      frameBlendAlpha: 1,
      xProgress: 0,
      yHopPx: 0,
      breathScaleY: 1 + Math.sin(context.totalTime * 2.2) * 0.01,
      breathScaleX: 1 - Math.sin(context.totalTime * 2.2) * 0.005,
      tiltRad: 0,
      shouldEmitShot: false,
      shouldEmitKickImpact: false,
      isDashing: false,
    };
  }

  const nextElapsed = state.elapsed + dt;
  if (state.mode !== 'defeat' && state.mode !== 'victory' && nextElapsed >= state.duration) {
    return stepBozenaAnimState(
      { ...createInitialHeroAnimState(), lastFrameIndex: state.lastFrameIndex ?? 0 },
      0,
      context,
    );
  }

  const clampedElapsed = Math.min(nextElapsed, state.duration);
  let frameIndex = 0;
  let xProgress = 0;
  const yHopPx = 0;
  let isDashing = false;
  let shouldEmitShot = false;
  let shouldEmitKickImpact = false;
  let emittedShots = state.emittedShots;
  let emittedKickImpact = state.emittedKickImpact;

  if (state.mode === 'shoot') {
    const s = sampleSequence(SHOOT_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 7 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'dash_kick') {
    const s = sampleSequence(UNLEASHED_MAUL_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 11 && !emittedKickImpact) {
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'overdrive') {
    const s = sampleSequence(GRAND_VERDICT_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 21 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'dodge') {
    const s = sampleSequence(DODGE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    isDashing = Boolean(s.dashing);
  } else if (state.mode === 'idle1') {
    frameIndex = clampedElapsed < 0.7 ? 23 : 24;
  } else if (state.mode === 'idle2') {
    frameIndex = clampedElapsed < 0.75 ? 25 : 26;
  } else if (state.mode === 'upgrade') {
    frameIndex = clampedElapsed < 0.44 ? 27 : 28;
  } else if (state.mode === 'guard') {
    frameIndex = 13;
  } else if (state.mode === 'hit') {
    frameIndex = 14;
  } else if (state.mode === 'defeat') {
    frameIndex = 15;
  } else if (state.mode === 'victory') {
    frameIndex = clampedElapsed < 0.25 ? 29 : clampedElapsed < 0.55 ? 30 : 31;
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
    frame: BOZENA_SHEET_FRAMES[frameIndex],
    prevFrameIndex: trans.prevFrameIndex,
    prevFrame: BOZENA_SHEET_FRAMES[trans.prevFrameIndex],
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

export function sampleBozenaFrame(
  prev: HeroAnimState,
  dt: number,
  context: BozenaAnimStepContext,
): HeroFrameSample {
  return stepBozenaAnimState(prev, dt, context);
}
