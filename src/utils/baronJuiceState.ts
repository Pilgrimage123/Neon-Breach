import type { HeroAnimMode, HeroAnimState, HeroAnimStepContext } from './heroAnimator';
import { BARON_DODGE_DURATION } from './baronSpriteSheet';
import {
  type HorizontalFlipState,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
  applySpringSquashImpulse,
  createNeutralMeshDeform,
} from './proceduralJuiceCore';

export interface BaronJuiceConfig {
  speed: number;
  springStiffness: number;
  springDamping: number;
  maxVelocityShearPx: number;
  deformIntensity: number;
  flipDurationSec: number;
  flipHopHeightPx: number;
}

export const DEFAULT_BARON_JUICE_CONFIG: BaronJuiceConfig = {
  speed: 1.0,
  springStiffness: 310,
  springDamping: 18.0,
  maxVelocityShearPx: 9.0,
  deformIntensity: 1.1,
  flipDurationSec: 0.20,
  flipHopHeightPx: 10,
};

export interface BaronJuiceState
  extends SpringScaleState,
    HorizontalVelocityState,
    HorizontalFlipState {
  mode: HeroAnimMode;
  elapsed: number;
  duration: number;
  lowHpHit: boolean;
  idleTime: number;

  // Crisp-cut frame tracking (blendDuration = 0 invariant)
  currentFrame: number;
  prevFrame: number;
  blendTimer: number;
  blendDuration: number;

  // One-shot rising-edge guards
  emittedShots: number;
  emittedKickImpact: boolean;
  surgeBlastFired: boolean;

  // Layer 4 shader flash
  flashTimer: number;
  flashDuration: number;
  flashColorRgba: [number, number, number, number];
}

export interface BaronJuiceSample {
  state: BaronJuiceState;
  frameIndex: number;
  prevFrameIndex: number;
  blendAlpha: number;

  // Layer 1 & 2 Macro Transforms
  xProgress: number;
  hopYPx: number;
  springScaleX: number;
  springScaleY: number;
  facingScale: number;
  rotationRad: number;
  shearXPx: number;

  // Layer 3 Mesh Spine Deformation (4-knot, feet pinned at 0)
  deform: JuiceMeshDeform;

  // Layer 4 WebGL2 / Canvas2D Shader Uniforms
  tintRgba: [number, number, number, number];
  flashRgba: [number, number, number, number] | null;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;

  // Combat & VFX Triggers
  shouldEmitShot: boolean;
  shouldEmitKickImpact: boolean;
  isDashing: boolean;
  isSurgeBlast: boolean;
  spectralChompIntensity: number;
  holoFlareIntensity: number;
}

export interface BaronJuiceStepContext extends HeroAnimStepContext {
  leashTension?: number;
  reducedMotion?: boolean;
}

export const BARON_MODE_DURATIONS: Record<HeroAnimMode, number> = {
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

export function createBaronJuiceState(): BaronJuiceState {
  return {
    mode: 'idle',
    elapsed: 0,
    duration: 0,
    lowHpHit: false,
    idleTime: 0,
    springScaleX: 1,
    springScaleY: 1,
    springVelX: 0,
    springVelY: 0,
    posX: 0,
    velX: 0,
    prevPosX: 0,
    baseFacingSign: 1,
    currentFacingScale: 1,
    flipActive: false,
    flipElapsed: 0,
    flipStartSign: 1,
    flipTargetSign: 1,
    flipAutoReturn: false,
    currentFrame: 0,
    prevFrame: 0,
    blendTimer: 1,
    blendDuration: 0,
    emittedShots: 0,
    emittedKickImpact: false,
    surgeBlastFired: false,
    flashTimer: 0,
    flashDuration: 0.16,
    flashColorRgba: [1, 1, 1, 0],
  };
}

export function applyBaronSquash(
  state: BaronJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  applySpringSquashImpulse(
    state,
    Math.max(0.92, Math.min(1.10, targetScaleX)),
    targetScaleY,
    0.84,
    1.18,
    velImpulseX * 0.55,
    velImpulseY,
  );
}

export function setBaronFrame(state: BaronJuiceState, nextFrame: number): void {
  if (state.currentFrame !== nextFrame) {
    state.prevFrame = state.currentFrame;
    state.currentFrame = nextFrame;
    state.blendDuration = 0;
    state.blendTimer = 1;
  }
}

export function triggerBaronJuiceState(
  state: BaronJuiceState,
  mode: HeroAnimMode,
  opts?: { lowHpHit?: boolean },
): BaronJuiceState {
  state.mode = mode;
  state.elapsed = 0;
  state.duration = BARON_MODE_DURATIONS[mode];
  state.lowHpHit = Boolean(opts?.lowHpHit);
  state.emittedShots = 0;
  state.emittedKickImpact = false;
  state.surgeBlastFired = false;
  state.flipActive = false;
  state.baseFacingSign = 1;
  state.currentFacingScale = 1;

  if (mode === 'shoot') {
    applyBaronSquash(state, 1.07, 0.92, 0.5, -0.4);
    state.flashTimer = 0.14;
    state.flashDuration = 0.14;
    state.flashColorRgba = [0.28, 0.96, 1.0, 0.42];
  } else if (mode === 'dash_kick') {
    // Unleashed Maul coiled pounce -> Spectral-Jaw Chomp
    applyBaronSquash(state, 1.08, 0.88, 0.75, -0.8);
    state.flashTimer = 0.22;
    state.flashDuration = 0.22;
    state.flashColorRgba = [0.26, 0.95, 1.0, 0.54];
  } else if (mode === 'overdrive') {
    // Grand Verdict Spectral Lion-Poodle Avatar stampede
    applyBaronSquash(state, 1.09, 0.88, 0.85, -0.85);
    state.flashTimer = 0.24;
    state.flashDuration = 0.24;
    state.flashColorRgba = [0.30, 0.98, 1.0, 0.58];
  } else if (mode === 'guard') {
    applyBaronSquash(state, 1.06, 0.92, 0.4, -0.4);
  } else if (mode === 'hit') {
    applyBaronSquash(state, 1.05, 0.90, -0.6, 0.6);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [1.0, 0.24, 0.36, 0.52];
  } else if (mode === 'victory') {
    applyBaronSquash(state, 0.95, 1.09, -0.2, 0.7);
  }

  return state;
}

export function toBaronHeroAnimStateSnapshot(state: BaronJuiceState): HeroAnimState {
  return {
    mode: state.mode,
    elapsed: state.elapsed,
    duration: state.duration,
    lowHpHit: state.lowHpHit,
    emittedShots: state.emittedShots,
    emittedKickImpact: state.emittedKickImpact,
    lastFrameIndex: state.currentFrame,
    prevFrameIndex: state.prevFrame,
    frameBlendElapsed: 0,
  };
}

export { createNeutralMeshDeform };
