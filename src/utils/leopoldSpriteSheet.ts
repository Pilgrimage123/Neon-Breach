import {
  type HeroAnimMode,
  type HeroAnimState,
  type HeroAnimStepContext,
  type HeroFrameDef,
  type HeroFrameSample,
  type HeroSheetSource,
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

export const LEOPOLD_SHEET_WIDTH = 1200;
export const LEOPOLD_SHEET_HEIGHT = 896;
export const LEOPOLD_CELL_WIDTH = 300;
export const LEOPOLD_CELL_HEIGHT = 448;
export const LEOPOLD_CELL_SIZE = LEOPOLD_CELL_WIDTH;
export const LEOPOLD_CANONICAL_HEIGHT = 214;
export const LEOPOLD_RIPOSTE_DURATION = 0.72;

/**
 * Uniform scale factor calibrated from Leopold's `378.5px` mean standing sole-to-hat
 * height (`F0..F3`) in `300×448` portrait cells (`378.5 * 0.523 = 197.96px` — towering
 * `~198px` silhouette above Kira's `~164px` height).
 */
export const LEOPOLD_UNIFORM_ROW_SCALE = 0.523;

/**
 * Tight bust-focused portrait crop rectangle on Leopold's F0 cell (`300×448`, ~4:5 ratio)
 * framing his tilted Opera Top Hat, glowing tangerine smart-monocle, waxed mustache,
 * oversized grimacing face, tangerine silk cravat, and chrome plastron.
 */
export const LEOPOLD_PORTRAIT_BUST_CROP = {
  x: 82,
  y: 58,
  w: 128,
  h: 152,
} as const;

/**
 * All four `4×2` tall-portrait sheets (`leopold_sheet_a..d.png`, `1200×896`, `300×448` cells)
 * are authored on a pitch-black `#000000` background with Blazing Tangerine-Orange (left) and
 * Electric Cobalt-Blue (right) dual rim lighting so `cleanDarkBackgroundData` preserves
 * Leopold's white gloves, chrome plastron, and light-saber blade cleanly.
 */
export const LEOPOLD_SHEET_OPTIONS: SpriteCutoutOptions = {
  removeDarkBackground: true,
};

function makeCell(
  id: string,
  row: number,
  col: number,
  sheet: HeroSheetSource,
  sheetIndex: 0 | 1 | 2 | 3,
  anchorX: number,
  bottomY: number,
  extras?: Partial<Pick<HeroFrameDef, 'saberHiltRel' | 'saberTipRel' | 'monocleRel'>>,
): HeroFrameDef {
  return {
    id,
    row,
    col,
    x: col * LEOPOLD_CELL_WIDTH,
    y: row * LEOPOLD_CELL_HEIGHT,
    w: LEOPOLD_CELL_WIDTH,
    h: LEOPOLD_CELL_HEIGHT,
    anchorX,
    bottomY,
    rowScale: LEOPOLD_UNIFORM_ROW_SCALE,
    sheet,
    sheetIndex,
    ...extras,
  };
}

/**
 * Sheet A (`leopold_sheet_a.png` — `combat`, `sheetIndex: 0`, F0..F7):
 * - Row 0 (F0..F3): Cocky *En Garde* idle breathing loop (Δh <= 3px, sole-locked at bottomY = 441)
 * - Row 1 (F4..F7): *En-Pointe* advance (F4), coiled spring crouch (F5), Touché lunge (F6), flick recovery (F7)
 */
export const LEOPOLD_SHEET_A_FRAMES: readonly HeroFrameDef[] = [
  makeCell('leopold_f0', 0, 0, 'combat', 0, 145.66, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.1, dy: -295 },
  }),
  makeCell('leopold_f1', 0, 1, 'combat', 0, 145.69, 441, {
    saberHiltRel: { dx: 23.3, dy: -223 },
    saberTipRel: { dx: 142.3, dy: -244 },
    monocleRel: { dx: -4.1, dy: -294 },
  }),
  makeCell('leopold_f2', 0, 2, 'combat', 0, 145.81, 441, {
    saberHiltRel: { dx: 23.2, dy: -222 },
    saberTipRel: { dx: 142.2, dy: -243 },
    monocleRel: { dx: -4.2, dy: -293 },
  }),
  makeCell('leopold_f3', 0, 3, 'combat', 0, 145.7, 441, {
    saberHiltRel: { dx: 23.3, dy: -221 },
    saberTipRel: { dx: 142.3, dy: -242 },
    monocleRel: { dx: -4.1, dy: -292 },
  }),
  makeCell('leopold_f4', 1, 0, 'combat', 0, 145.66, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.1, dy: -295 },
  }),
  makeCell('leopold_f5', 1, 1, 'combat', 0, 147.18, 441, {
    saberHiltRel: { dx: 21.8, dy: -197 },
    saberTipRel: { dx: 140.8, dy: -218 },
    monocleRel: { dx: -4.6, dy: -268.1 },
  }),
  makeCell('leopold_f6', 1, 2, 'combat', 0, 147.54, 441, {
    saberHiltRel: { dx: 38.5, dy: -223 },
    saberTipRel: { dx: 151.5, dy: -243 },
    monocleRel: { dx: -1.5, dy: -292.8 },
  }),
  makeCell('leopold_f7', 1, 3, 'combat', 0, 144.65, 441, {
    saberHiltRel: { dx: 24.3, dy: -221 },
    saberTipRel: { dx: 143.3, dy: -242 },
    monocleRel: { dx: -3.6, dy: -292 },
  }),
];

/**
 * Sheet B (`leopold_sheet_b.png` — `surge`, `sheetIndex: 1`, F8..F15):
 * - Row 0 (F8..F11): *En-pointe* spring (F8), tucked somersault (F9), heel-landing coil (F10), saber-back windup (F11)
 * - Row 1 (F12..F15): Forward Flèche sprint (F12..F13), Split-Leg Flèche (F14), coat-flourish recovery (F15)
 */
export const LEOPOLD_SHEET_B_FRAMES: readonly HeroFrameDef[] = [
  makeCell('leopold_f8', 0, 0, 'surge', 1, 145.66, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.1, dy: -295 },
  }),
  makeCell('leopold_f9', 0, 1, 'surge', 1, 137.62, 441, {
    saberHiltRel: { dx: 31.0, dy: -253 },
    saberTipRel: { dx: 150.0, dy: -279 },
    monocleRel: { dx: 0, dy: -327.7 },
  }),
  makeCell('leopold_f10', 0, 2, 'surge', 1, 147.31, 441, {
    saberHiltRel: { dx: 21.7, dy: -196 },
    saberTipRel: { dx: 140.7, dy: -217 },
    monocleRel: { dx: -4.8, dy: -267.1 },
  }),
  makeCell('leopold_f11', 0, 3, 'surge', 1, 145.7, 441, {
    saberHiltRel: { dx: 23.3, dy: -221 },
    saberTipRel: { dx: 142.3, dy: -242 },
    monocleRel: { dx: -4.1, dy: -292 },
  }),
  makeCell('leopold_f12', 1, 0, 'surge', 1, 147.37, 441, {
    saberHiltRel: { dx: 38.6, dy: -225 },
    saberTipRel: { dx: 151.6, dy: -245 },
    monocleRel: { dx: -1.3, dy: -294.8 },
  }),
  makeCell('leopold_f13', 1, 1, 'surge', 1, 146.34, 441, {
    saberHiltRel: { dx: 39.7, dy: -224 },
    saberTipRel: { dx: 152.7, dy: -244 },
    monocleRel: { dx: -0.8, dy: -293.8 },
  }),
  makeCell('leopold_f14', 1, 2, 'surge', 1, 149.16, 441, {
    saberHiltRel: { dx: 36.8, dy: -197 },
    saberTipRel: { dx: 149.8, dy: -217 },
    monocleRel: { dx: -2.1, dy: -266.9 },
  }),
  makeCell('leopold_f15', 1, 3, 'surge', 1, 144.65, 441, {
    saberHiltRel: { dx: 24.3, dy: -221 },
    saberTipRel: { dx: 143.3, dy: -242 },
    monocleRel: { dx: -3.6, dy: -292 },
  }),
];

/**
 * Sheet C (`leopold_sheet_c.png` — `guard`, `sheetIndex: 2`, F16..F23):
 * - Row 0 (F16..F19): Guard raise (F16), snooty vertical parry (F17), 30° lean evade (F18), Riposte counter-thrust (F19)
 * - Row 1 (F20..F23): Hat-tip bow salute (F20), vault launch (F21), corkscrew Grand Fleche (F22), En Garde landing (F23)
 */
export const LEOPOLD_SHEET_C_FRAMES: readonly HeroFrameDef[] = [
  makeCell('leopold_f16', 0, 0, 'guard', 2, 133.32, 441, {
    saberHiltRel: { dx: 21.7, dy: -215 },
    saberTipRel: { dx: 67.7, dy: -337 },
    monocleRel: { dx: 2.5, dy: -294.8 },
  }),
  makeCell('leopold_f17', 0, 1, 'guard', 2, 133.43, 441, {
    saberHiltRel: { dx: 21.6, dy: -214 },
    saberTipRel: { dx: 67.6, dy: -336 },
    monocleRel: { dx: 2.4, dy: -293.8 },
  }),
  makeCell('leopold_f18', 0, 2, 'guard', 2, 145.81, 441, {
    saberHiltRel: { dx: 23.2, dy: -222 },
    saberTipRel: { dx: 142.2, dy: -243 },
    monocleRel: { dx: -4.2, dy: -293 },
  }),
  makeCell('leopold_f19', 0, 3, 'guard', 2, 147.43, 441, {
    saberHiltRel: { dx: 38.6, dy: -222 },
    saberTipRel: { dx: 151.6, dy: -242 },
    monocleRel: { dx: -1.4, dy: -291.8 },
  }),
  makeCell('leopold_f20', 1, 0, 'guard', 2, 145.66, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.1, dy: -295 },
  }),
  makeCell('leopold_f21', 1, 1, 'guard', 2, 137.62, 441, {
    saberHiltRel: { dx: 31.0, dy: -253 },
    saberTipRel: { dx: 150.0, dy: -279 },
    monocleRel: { dx: 0, dy: -327.7 },
  }),
  makeCell('leopold_f22', 1, 2, 'guard', 2, 132.84, 441, {
    saberHiltRel: { dx: 36.0, dy: -252 },
    saberTipRel: { dx: 146.0, dy: -307 },
    monocleRel: { dx: 2.6, dy: -326.8 },
  }),
  makeCell('leopold_f23', 1, 3, 'guard', 2, 145.7, 441, {
    saberHiltRel: { dx: 23.3, dy: -221 },
    saberTipRel: { dx: 142.3, dy: -242 },
    monocleRel: { dx: -4.1, dy: -292 },
  }),
];

/**
 * Sheet D (`leopold_sheet_d.png` — `emote`, `sheetIndex: 3`, F24..F31):
 * - Row 0 (F24..F27): Hit monocle/hat pop (F24), catching hat (F25), Shakespearean swoon (F26), collapsed sprawl (F27)
 * - Row 1 (F28..F31): TECH monocle/blade inspect (F28), mustache twirl (F29), deep bow (F30), skyward victory (F31)
 */
export const LEOPOLD_SHEET_D_FRAMES: readonly HeroFrameDef[] = [
  makeCell('leopold_f24', 0, 0, 'emote', 3, 145.72, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.6, dy: -307 },
  }),
  makeCell('leopold_f25', 0, 1, 'emote', 3, 145.82, 441, {
    saberHiltRel: { dx: 23.2, dy: -223 },
    saberTipRel: { dx: 142.2, dy: -244 },
    monocleRel: { dx: -4.7, dy: -306 },
  }),
  makeCell('leopold_f26', 0, 2, 'emote', 3, 134.66, 442, {
    saberHiltRel: { dx: 21.3, dy: -118 },
    saberTipRel: { dx: 153.3, dy: -49 },
    monocleRel: { dx: 8.7, dy: -124.7 },
  }),
  makeCell('leopold_f27', 0, 3, 'emote', 3, 134.66, 442, {
    saberHiltRel: { dx: 21.3, dy: -118 },
    saberTipRel: { dx: 153.3, dy: -49 },
    monocleRel: { dx: 8.7, dy: -124.7 },
  }),
  makeCell('leopold_f28', 1, 0, 'emote', 3, 145.66, 441, {
    saberHiltRel: { dx: 23.3, dy: -224 },
    saberTipRel: { dx: 142.3, dy: -245 },
    monocleRel: { dx: -4.1, dy: -295 },
  }),
  makeCell('leopold_f29', 1, 1, 'emote', 3, 145.69, 441, {
    saberHiltRel: { dx: 23.3, dy: -223 },
    saberTipRel: { dx: 142.3, dy: -244 },
    monocleRel: { dx: -4.1, dy: -294 },
  }),
  makeCell('leopold_f30', 1, 2, 'emote', 3, 145.81, 441, {
    saberHiltRel: { dx: 23.2, dy: -222 },
    saberTipRel: { dx: 142.2, dy: -243 },
    monocleRel: { dx: -4.2, dy: -293 },
  }),
  makeCell('leopold_f31', 1, 3, 'emote', 3, 133.4, 441, {
    saberHiltRel: { dx: 21.6, dy: -213 },
    saberTipRel: { dx: 48.6, dy: -338 },
    monocleRel: { dx: 2.4, dy: -291.8 },
  }),
];

export const LEOPOLD_SHEET_FRAMES: readonly HeroFrameDef[] = [
  ...LEOPOLD_SHEET_A_FRAMES,
  ...LEOPOLD_SHEET_B_FRAMES,
  ...LEOPOLD_SHEET_C_FRAMES,
  ...LEOPOLD_SHEET_D_FRAMES,
];

const MODE_DURATIONS: Record<HeroAnimMode, number> = {
  idle: 0,
  idle1: 1.4,
  idle2: 1.4,
  shoot: 0.56,
  dash_kick: 0.78,
  overdrive: 0.90,
  guard: 0.48,
  dodge: LEOPOLD_RIPOSTE_DURATION,
  upgrade: 0.84,
  hit: 0.44,
  defeat: 0.52,
  victory: 0.85,
};

const TOUCHE_THRUST_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 4, until: 0.10, xProgress: 0.28, yHopPx: 0, dashing: true },
  { frameIndex: 5, until: 0.20, xProgress: 0.62, yHopPx: 0, dashing: true },
  { frameIndex: 6, until: 0.40, xProgress: 0.92, yHopPx: 0, dashing: true },
  { frameIndex: 7, until: 0.50, xProgress: 0.45, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.56, xProgress: 0, yHopPx: 0, dashing: false },
];

const FLECHE_SURGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.10, xProgress: 0.18, yHopPx: -6, dashing: true },
  { frameIndex: 9, until: 0.22, xProgress: 0.46, yHopPx: -26, dashing: true },
  { frameIndex: 10, until: 0.32, xProgress: 0.66, yHopPx: 0, dashing: true },
  { frameIndex: 11, until: 0.40, xProgress: 0.72, yHopPx: 0, dashing: true },
  { frameIndex: 12, until: 0.48, xProgress: 0.84, yHopPx: -4, dashing: true },
  { frameIndex: 13, until: 0.54, xProgress: 0.92, yHopPx: -6, dashing: true },
  { frameIndex: 14, until: 0.68, xProgress: 0.98, yHopPx: -4, dashing: true },
  { frameIndex: 15, until: 0.74, xProgress: 0.45, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.78, xProgress: 0, yHopPx: 0, dashing: false },
];

const GRAND_FLECHE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 20, until: 0.16, xProgress: 0.08, yHopPx: 0, dashing: false },
  { frameIndex: 21, until: 0.34, xProgress: 0.48, yHopPx: -34, dashing: true },
  { frameIndex: 22, until: 0.68, xProgress: 0.94, yHopPx: -24, dashing: true },
  { frameIndex: 23, until: 0.84, xProgress: 0.36, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.90, xProgress: 0, yHopPx: 0, dashing: false },
];

const RIPOSTE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 18, until: 0.22, xProgress: -0.14, yHopPx: 0, dashing: true },
  { frameIndex: 19, until: 0.54, xProgress: 0.24, yHopPx: 0, dashing: true },
  { frameIndex: 23, until: 0.66, xProgress: 0.06, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.72, xProgress: 0, yHopPx: 0, dashing: false },
];

export function triggerLeopoldAnimation(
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

export function stepLeopoldAnimState(
  prev: HeroAnimState,
  dt: number,
  context: HeroAnimStepContext,
): HeroFrameSample {
  let state = prev;
  if (context.isDead && state.mode !== 'defeat') {
    state = triggerLeopoldAnimation(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    state = triggerLeopoldAnimation(state, 'victory');
  }

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (context.hoveredColor === 'attack') frameIndex = 6;
    else if (context.hoveredColor === 'defense') frameIndex = 17;
    else if (context.hoveredColor === 'tech') frameIndex = 28;
    else {
      const cycle = context.totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) frameIndex = 29;
      else if (cycle >= 6.4 && cycle < 7.8) frameIndex = 30;
      else frameIndex = [0, 1, 2, 3][Math.floor(context.totalTime / 0.34) % 4];
    }
    const trans = computeFrameTransitionState(state, frameIndex, dt, 0);
    return {
      state: { ...state, ...trans },
      frameIndex,
      frame: LEOPOLD_SHEET_FRAMES[frameIndex],
      prevFrameIndex: trans.prevFrameIndex,
      prevFrame: LEOPOLD_SHEET_FRAMES[trans.prevFrameIndex],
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
    return stepLeopoldAnimState(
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
    const s = sampleSequence(TOUCHE_THRUST_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx;
    isDashing = s.dashing;
    if (frameIndex === 6 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'dash_kick') {
    const s = sampleSequence(FLECHE_SURGE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx;
    isDashing = s.dashing;
    if (frameIndex === 14 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'overdrive') {
    const s = sampleSequence(GRAND_FLECHE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx;
    isDashing = s.dashing;
    if (frameIndex === 22 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'dodge') {
    const s = sampleSequence(RIPOSTE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    yHopPx = s.yHopPx;
    isDashing = s.dashing;
    if (frameIndex === 19 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'guard') {
    frameIndex = clampedElapsed < 0.14 ? 16 : 17;
  } else if (state.mode === 'upgrade') {
    frameIndex = 28;
  } else if (state.mode === 'hit') {
    frameIndex = clampedElapsed < 0.22 ? 24 : 25;
  } else if (state.mode === 'defeat') {
    frameIndex = clampedElapsed < 0.24 ? 26 : 27;
  } else if (state.mode === 'idle1') {
    frameIndex = 29;
  } else if (state.mode === 'idle2') {
    frameIndex = 30;
  } else if (state.mode === 'victory') {
    frameIndex = clampedElapsed < 0.24 ? 20 : 31;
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
    frame: LEOPOLD_SHEET_FRAMES[frameIndex],
    prevFrameIndex: trans.prevFrameIndex,
    prevFrame: LEOPOLD_SHEET_FRAMES[trans.prevFrameIndex],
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

export function sampleLeopoldFrame(
  prev: HeroAnimState,
  dt: number,
  context: HeroAnimStepContext,
): HeroFrameSample {
  return stepLeopoldAnimState(prev, dt, context);
}
