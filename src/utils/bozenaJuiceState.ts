import type { HeroAnimMode, HeroAnimState, HeroAnimStepContext } from './heroAnimator';
import { BOZENA_DODGE_DURATION } from './bozenaSpriteSheet';
import {
  type HorizontalFlipState,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
  applySpringSquashImpulse,
  createNeutralMeshDeform,
} from './proceduralJuiceCore';

export interface BozenaJuiceConfig {
  speed: number;
  springStiffness: number;
  springDamping: number;
  maxVelocityShearPx: number;
  deformIntensity: number;
  flipDurationSec: number;
  flipHopHeightPx: number;
}

export const DEFAULT_BOZENA_JUICE_CONFIG: BozenaJuiceConfig = {
  speed: 1.0,
  springStiffness: 280,
  springDamping: 17.5,
  maxVelocityShearPx: 8.5,
  deformIntensity: 1.05,
  flipDurationSec: 0.22,
  flipHopHeightPx: 0,
};

export interface BozenaJuiceState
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

export interface BozenaJuiceSample {
  state: BozenaJuiceState;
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
  leashYankIntensity: number;
  grandVerdictIntensity: number;
  crozierPulseIntensity: number;
}

export interface BozenaJuiceStepContext extends HeroAnimStepContext {
  leashTension?: number;
  reducedMotion?: boolean;
}

export const BOZENA_MODE_DURATIONS: Record<HeroAnimMode, number> = {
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

export function createBozenaJuiceState(): BozenaJuiceState {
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

export function applyBozenaSquash(
  state: BozenaJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  applySpringSquashImpulse(
    state,
    Math.max(0.94, Math.min(1.08, targetScaleX)),
    targetScaleY,
    0.85,
    1.15,
    velImpulseX * 0.5,
    velImpulseY,
  );
}

export function setBozenaFrame(state: BozenaJuiceState, nextFrame: number): void {
  if (state.currentFrame !== nextFrame) {
    state.prevFrame = state.currentFrame;
    state.currentFrame = nextFrame;
    state.blendDuration = 0;
    state.blendTimer = 1;
  }
}

export function triggerBozenaJuiceState(
  state: BozenaJuiceState,
  mode: HeroAnimMode,
  opts?: { lowHpHit?: boolean },
): BozenaJuiceState {
  state.mode = mode;
  state.elapsed = 0;
  state.duration = BOZENA_MODE_DURATIONS[mode];
  state.lowHpHit = Boolean(opts?.lowHpHit);
  state.emittedShots = 0;
  state.emittedKickImpact = false;
  state.surgeBlastFired = false;
  state.flipActive = false;
  state.baseFacingSign = 1;
  state.currentFacingScale = 1;

  if (mode === 'shoot') {
    applyBozenaSquash(state, 1.04, 0.94, 0.4, -0.4);
    state.flashTimer = 0.14;
    state.flashDuration = 0.14;
    state.flashColorRgba = [1.0, 0.86, 0.34, 0.42];
  } else if (mode === 'dash_kick') {
    // Unleashed Maul: sudden leash-yank impulse + cyan-gold flash
    applyBozenaSquash(state, 1.06, 0.91, 0.7, -0.7);
    state.flashTimer = 0.22;
    state.flashDuration = 0.22;
    state.flashColorRgba = [0.32, 0.96, 1.0, 0.48];
  } else if (mode === 'overdrive') {
    // Grand Verdict: whistle + unclipping flourish + Solar Gold flash
    applyBozenaSquash(state, 0.96, 1.07, -0.35, 0.75);
    state.flashTimer = 0.24;
    state.flashDuration = 0.24;
    state.flashColorRgba = [1.0, 0.84, 0.28, 0.52];
  } else if (mode === 'dodge') {
    applyBozenaSquash(state, 1.05, 0.93, -0.45, 0.45);
  } else if (mode === 'guard') {
    applyBozenaSquash(state, 1.05, 0.92, 0.45, -0.5);
  } else if (mode === 'upgrade') {
    applyBozenaSquash(state, 0.96, 1.06, -0.3, 0.65);
    state.flashTimer = 0.20;
    state.flashDuration = 0.20;
    state.flashColorRgba = [1.0, 0.86, 0.32, 0.42];
  } else if (mode === 'hit') {
    applyBozenaSquash(state, 1.04, 0.91, -0.5, 0.55);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [1.0, 0.24, 0.36, 0.52];
  } else if (mode === 'victory') {
    applyBozenaSquash(state, 0.96, 1.08, -0.2, 0.65);
  }

  return state;
}

export function toBozenaHeroAnimStateSnapshot(state: BozenaJuiceState): HeroAnimState {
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
