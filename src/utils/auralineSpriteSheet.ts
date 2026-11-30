import type { CharacterId } from '../engine/types';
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

export const AURALINE_SHEET_WIDTH = 1200;
export const AURALINE_SHEET_HEIGHT = 896;
export const AURALINE_CELL_WIDTH = 300;
export const AURALINE_CELL_HEIGHT = 448;
export const AURALINE_CELL_SIZE = AURALINE_CELL_WIDTH;
export const AURALINE_CANONICAL_HEIGHT = 214;
export const AURALINE_AEGIS_COUNTER_DURATION = 0.78;

/**
 * Tight bust-focused portrait crop rectangle on Auraline's F0 cell (`300 × 448`, ~4:5 ratio)
 * framing her face, glowing cyan holographic monocle, lower rococo tiara crown, emerald-gold
 * pauldrons, and glowing cyan chest Reactor Core while stopping cleanly above the scattergun.
 */
export const AURALINE_PORTRAIT_BUST_CROP = {
  x: 68,
  y: 158,
  w: 128,
  h: 148,
} as const;

/**
 * Both Sheet A (`auraline_sheet_a.png`) and Sheet B (`auraline_sheet_b.png`) are authored
 * on a pitch-black `#000000` background with Electric Cyan (left) and Hot Liquid Gold (right)
 * dual rim lighting so `cleanDarkBackgroundData` preserves her bright blonde pouf, white pearls,
 * cyan monocle, and emerald-gold battle-ballgown with zero interior holes.
 */
export const AURALINE_SHEET_OPTIONS: SpriteCutoutOptions = {
  removeDarkBackground: true,
};

function makeCell(
  id: string,
  row: number,
  col: number,
  sheet: 'combat' | 'emote',
  anchorX = 134,
  bottomY = 440,
  rowScale = 1,
  extras?: Partial<Pick<HeroFrameDef, 'muzzleRel' | 'kickTipRel'>>,
): HeroFrameDef {
  return {
    id,
    row,
    col,
    x: col * AURALINE_CELL_WIDTH,
    y: row * AURALINE_CELL_HEIGHT,
    w: AURALINE_CELL_WIDTH,
    h: AURALINE_CELL_HEIGHT,
    anchorX,
    bottomY,
    rowScale,
    sheet,
    ...extras,
  };
}

/**
 * Uniform scale factor calibrated from Auraline's 238px sole-to-crown-of-head armored body
 * height in 300×448 portrait cells (`238 * 0.615 = 146.4px` standing body height — exact
 * parity with Kira's 147px body), while allowing her full 429px towering 3-tier rococo
 * pouf & plumes to reach 263.8px on stage without clipping across all viewports.
 */
export const AURALINE_UNIFORM_ROW_SCALE = 0.615;

/**
 * Auraline Sheet A (`auraline_sheet_a.png` — 1200×896, 4×2 grid of 300×448 portrait cells, F0..F7):
 * - Row 0 (F0..F3): Armored Idle & Reactor Breathing (4f, sole-locked at bottomY = 440)
 * - Row 1 Col 0 (F4): Tactical Aim / Brace Pose (Attack hover & shoot windup)
 * - Row 1 Col 1 (F5): Primary Cyan Plasma Scattergun Fire Pose (shoot active fire)
 * - Row 1 Col 2 (F6): Artillery Surge / Sovereign Broadside Overcharge Windup
 * - Row 1 Col 3 (F7): Signature Wide-Stance Artillery Surge Blast Recoil Roar
 */
export const AURALINE_SHEET_A_FRAMES: readonly HeroFrameDef[] = [
  makeCell('auraline_f0', 0, 0, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f1', 0, 1, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f2', 0, 2, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f3', 0, 3, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f4', 1, 0, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE, {
    muzzleRel: { dx: 131, dy: -163.2 },
  }),
  makeCell('auraline_f5', 1, 1, 'combat', 134, 440, AURALINE_UNIFORM_ROW_SCALE, {
    muzzleRel: { dx: 122, dy: -167 },
  }),
  makeCell('auraline_f6', 1, 2, 'combat', 138, 440, AURALINE_UNIFORM_ROW_SCALE, {
    muzzleRel: { dx: 127, dy: -147.1 },
  }),
  makeCell('auraline_f7', 1, 3, 'combat', 145, 440, AURALINE_UNIFORM_ROW_SCALE, {
    muzzleRel: { dx: 131, dy: -144.6 },
  }),
];

/**
 * Auraline Sheet B (`auraline_sheet_b.png` — 1200×896, 4×2 grid of 300×448 portrait cells, F8..F15):
 * - Row 0 Col 0 (F8): Smoking Barrel Vent / Cooldown & Chamber Inspection
 * - Row 0 Col 1 (F9): Aegis Armored Guard Brace (Defense hover & guard)
 * - Row 0 Col 2 (F10): Aegis Shield-Block Counter-Brace Thrust (dodge counter peak)
 * - Row 0 Col 3 (F11): Golden Reactor Core Plating & UpCharge Surge (TECH hover & upgrade)
 * - Row 1 Col 0 (F12): Impact Hit Stagger (pouf whipping back, boots planted)
 * - Row 1 Col 1 (F13): One-Knee Overload Defeat (full 3-tier pouf intact above)
 * - Row 1 Col 2 (F14): Royal Curtsy Emote (idle1)
 * - Row 1 Col 3 (F15): Victory Royal Salute
 */
export const AURALINE_SHEET_B_FRAMES: readonly HeroFrameDef[] = [
  makeCell('auraline_f8', 0, 0, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE, {
    muzzleRel: { dx: 99, dy: -155.7 },
  }),
  makeCell('auraline_f9', 0, 1, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f10', 0, 2, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f11', 0, 3, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f12', 1, 0, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f13', 1, 1, 'emote', 134, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f14', 1, 2, 'emote', 139, 440, AURALINE_UNIFORM_ROW_SCALE),
  makeCell('auraline_f15', 1, 3, 'emote', 142, 440, AURALINE_UNIFORM_ROW_SCALE),
];

export const AURALINE_SHEET_FRAMES: readonly HeroFrameDef[] = [
  ...AURALINE_SHEET_A_FRAMES,
  ...AURALINE_SHEET_B_FRAMES,
];

/**
 * Pure rule determining whether an incoming enemy attack triggers Auraline's
 * Defensive Aegis Shield-Block Counter-Brace reflex (`F9..F10`):
 * fires whenever Auraline absorbs an incoming attack for `0` HP damage!
 */
export function shouldAuralineAegisCounter(params: {
  charId: CharacterId;
  isLethal: boolean;
  hpDamage: number;
  armorDamage?: number;
}): boolean {
  return (
    params.charId === 'auraline' &&
    !params.isLethal &&
    params.hpDamage === 0
  );
}

const MODE_DURATIONS: Record<HeroAnimMode, number> = {
  idle: 0,
  idle1: 1.4,
  idle2: 1.5,
  shoot: 0.52,
  dash_kick: 0.76,
  overdrive: 0.88,
  guard: 0.48,
  dodge: AURALINE_AEGIS_COUNTER_DURATION,
  upgrade: 0.88,
  hit: 0.44,
  defeat: 0.40,
  victory: 0.85,
};

const SHOOT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 4, until: 0.14, xProgress: 0 },
  { frameIndex: 5, until: 0.34, xProgress: 0 },
  { frameIndex: 8, until: 0.48, xProgress: 0 },
  { frameIndex: 0, until: 0.52, xProgress: 0 },
];

// 100% Planted Artillery Surge Blast (F6 reactor charge/lock -> F7 wide-stance recoil roar + cyber-ring beam -> F8 smoking barrel cooldown)
const ARTILLERY_SURGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.22, xProgress: 0 },
  { frameIndex: 7, until: 0.58, xProgress: 0 },
  { frameIndex: 8, until: 0.72, xProgress: 0 },
  { frameIndex: 0, until: 0.76, xProgress: 0 },
];

// 100% Planted Sovereign Broadside Overdrive (F11 reactor flare -> F6 artillery lock -> F7 commanding broadside salvo -> F8 smoking vent)
const SOVEREIGN_BROADSIDE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 11, until: 0.18, xProgress: 0, yHopPx: 0 },
  { frameIndex: 6, until: 0.30, xProgress: 0, yHopPx: 0 },
  { frameIndex: 7, until: 0.66, xProgress: 0, yHopPx: 0 },
  { frameIndex: 8, until: 0.82, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0 },
];

// Planted Defensive Aegis Shield-Block Counter-Brace (F9 -> F10 -> F9)
const AEGIS_COUNTER_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 9, until: 0.20, xProgress: 0, yHopPx: 0 },
  { frameIndex: 10, until: 0.52, xProgress: 0, yHopPx: 0 },
  { frameIndex: 9, until: 0.72, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.78, xProgress: 0, yHopPx: 0 },
];

export function triggerAuralineAnimation(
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

export function stepAuralineAnimState(
  prev: HeroAnimState,
  dt: number,
  context: HeroAnimStepContext,
): HeroFrameSample {
  let state = prev;
  if (context.isDead && state.mode !== 'defeat') {
    state = triggerAuralineAnimation(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    state = triggerAuralineAnimation(state, 'victory');
  }

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (context.hoveredColor === 'attack') frameIndex = 4;
    else if (context.hoveredColor === 'defense') frameIndex = 9;
    else if (context.hoveredColor === 'tech') frameIndex = 11;
    else {
      const cycle = context.totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) frameIndex = 14;
      else if (cycle >= 7.0 && cycle < 8.5) frameIndex = cycle < 7.75 ? 8 : 4;
      else frameIndex = [0, 1, 2, 3][Math.floor(context.totalTime / 0.36) % 4];
    }
    const trans = computeFrameTransitionState(state, frameIndex, dt, 0);
    return {
      state: { ...state, ...trans },
      frameIndex,
      frame: AURALINE_SHEET_FRAMES[frameIndex],
      prevFrameIndex: trans.prevFrameIndex,
      prevFrame: AURALINE_SHEET_FRAMES[trans.prevFrameIndex],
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
    return stepAuralineAnimState(
      { ...createInitialHeroAnimState(), lastFrameIndex: state.lastFrameIndex ?? 0 },
      0,
      context,
    );
  }
  const clampedElapsed = Math.min(nextElapsed, state.duration);
  let frameIndex = 0;
  let xProgress = 0;
  const yHopPx = 0;
  const isDashing = false;
  let shouldEmitShot = false;
  let shouldEmitKickImpact = false;
  let emittedShots = state.emittedShots;
  let emittedKickImpact = state.emittedKickImpact;

  if (state.mode === 'shoot') {
    const s = sampleSequence(SHOOT_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 5 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'dash_kick') {
    const s = sampleSequence(ARTILLERY_SURGE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 7 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
    }
  } else if (state.mode === 'overdrive') {
    const s = sampleSequence(SOVEREIGN_BROADSIDE_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
    if (frameIndex === 7 && emittedShots < 1) {
      emittedShots = 1;
      shouldEmitShot = true;
      emittedKickImpact = true;
      shouldEmitKickImpact = true;
    }
  } else if (state.mode === 'dodge') {
    const s = sampleSequence(AEGIS_COUNTER_SEQ, clampedElapsed);
    frameIndex = s.frameIndex;
    xProgress = s.xProgress;
  } else if (state.mode === 'idle1') {
    frameIndex = 14;
  } else if (state.mode === 'idle2') {
    frameIndex = clampedElapsed < 0.75 ? 8 : 4;
  } else if (state.mode === 'upgrade') {
    frameIndex = 11;
  } else if (state.mode === 'guard') {
    frameIndex = 9;
  } else if (state.mode === 'hit') {
    frameIndex = 12;
    xProgress = 0;
  } else if (state.mode === 'defeat') {
    frameIndex = 13;
  } else if (state.mode === 'victory') {
    frameIndex = clampedElapsed < 0.25 ? 11 : 15;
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
    frame: AURALINE_SHEET_FRAMES[frameIndex],
    prevFrameIndex: trans.prevFrameIndex,
    prevFrame: AURALINE_SHEET_FRAMES[trans.prevFrameIndex],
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
