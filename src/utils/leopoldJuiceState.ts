import type { HeroAnimMode, HeroAnimState, HeroAnimStepContext } from './heroAnimator';
import { LEOPOLD_RIPOSTE_DURATION } from './leopoldSpriteSheet';
import {
  type HorizontalFlipState,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
  applySpringSquashImpulse,
  createNeutralMeshDeform,
} from './proceduralJuiceCore';

export interface LeopoldJuiceConfig {
  speed: number;
  springStiffness: number;
  springDamping: number;
  hatSpringStiffness: number;
  hatSpringDamping: number;
  hatBounceIntensity: number;
  maxVelocityShearPx: number;
  deformIntensity: number;
  flipDurationSec: number;
  flipHopHeightPx: number;
}

export const DEFAULT_LEOPOLD_JUICE_CONFIG: LeopoldJuiceConfig = {
  speed: 1.0,
  springStiffness: 280,
  springDamping: 16.0,
  hatSpringStiffness: 190,
  hatSpringDamping: 9.2,
  hatBounceIntensity: 1.0,
  maxVelocityShearPx: 8.5,
  deformIntensity: 1.2,
  flipDurationSec: 0.20,
  flipHopHeightPx: 0,
};

export interface LeopoldJuiceState
  extends SpringScaleState,
    HorizontalVelocityState,
    HorizontalFlipState {
  mode: HeroAnimMode;
  elapsed: number;
  duration: number;
  lowHpHit: boolean;
  idleTime: number;

  // Dedicated 2D + angular symplectic secondary-motion spring for Leopold's Opera Top Hat & monocle
  hatOffsetX: number;
  hatOffsetY: number;
  hatRotRad: number;
  hatVelX: number;
  hatVelY: number;
  hatVelRot: number;

  // Crisp-cut frame tracking (blendDuration = 0 invariant)
  currentFrame: number;
  prevFrame: number;
  blendTimer: number;
  blendDuration: number;

  // One-shot rising-edge guards
  emittedShots: number;
  emittedKickImpact: boolean;
  flechePeakFired: boolean;

  // Layer 4 shader flash
  flashTimer: number;
  flashDuration: number;
  flashColorRgba: [number, number, number, number];
}

export interface LeopoldJuiceSample {
  state: LeopoldJuiceState;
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
  toucheIntensity: number;
  flecheIntensity: number;
  grandFlecheIntensity: number;
  riposteIntensity: number;
}

export interface LeopoldJuiceStepContext extends HeroAnimStepContext {
  reducedMotion?: boolean;
}

export const LEOPOLD_MODE_DURATIONS: Record<HeroAnimMode, number> = {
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

export function createLeopoldJuiceState(): LeopoldJuiceState {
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
    hatOffsetX: 0,
    hatOffsetY: 0,
    hatRotRad: 0,
    hatVelX: 0,
    hatVelY: 0,
    hatVelRot: 0,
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
    flechePeakFired: false,
    flashTimer: 0,
    flashDuration: 0.16,
    flashColorRgba: [1, 1, 1, 0],
  };
}

export function applyLeopoldSquash(
  state: LeopoldJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  applySpringSquashImpulse(
    state,
    Math.max(0.92, Math.min(1.08, targetScaleX)),
    targetScaleY,
    0.84,
    1.16,
    velImpulseX * 0.5,
    velImpulseY,
  );
}

export function applyLeopoldHatImpulse(
  state: LeopoldJuiceState,
  velX: number,
  velY: number,
  velRot: number,
  offsetX = 0,
  offsetY = 0,
  offsetRot = 0,
): void {
  state.hatOffsetX = Math.max(-18, Math.min(18, state.hatOffsetX + offsetX));
  state.hatOffsetY = Math.max(-16, Math.min(12, state.hatOffsetY + offsetY));
  state.hatRotRad = Math.max(-0.28, Math.min(0.28, state.hatRotRad + offsetRot));
  state.hatVelX = Math.max(-280, Math.min(280, state.hatVelX + velX));
  state.hatVelY = Math.max(-240, Math.min(240, state.hatVelY + velY));
  state.hatVelRot = Math.max(-4.0, Math.min(4.0, state.hatVelRot + velRot));
}

export function setLeopoldFrame(state: LeopoldJuiceState, nextFrame: number): void {
  if (state.currentFrame !== nextFrame) {
    state.prevFrame = state.currentFrame;
    state.currentFrame = nextFrame;
    state.blendDuration = 0;
    state.blendTimer = 1;
  }
}

export function triggerLeopoldJuiceState(
  state: LeopoldJuiceState,
  mode: HeroAnimMode,
  opts?: { lowHpHit?: boolean },
): LeopoldJuiceState {
  state.mode = mode;
  state.elapsed = 0;
  state.duration = LEOPOLD_MODE_DURATIONS[mode];
  state.lowHpHit = Boolean(opts?.lowHpHit);
  state.emittedShots = 0;
  state.emittedKickImpact = false;
  state.flechePeakFired = false;
  state.flipActive = false;
  state.baseFacingSign = 1;
  state.currentFacingScale = 1;

  if (mode === 'shoot') {
    applyLeopoldSquash(state, 1.04, 0.94, 0.4, -0.4);
    applyLeopoldHatImpulse(state, -48, 26, -0.45);
    state.flashTimer = 0.14;
    state.flashDuration = 0.14;
    state.flashColorRgba = [1.0, 0.62, 0.18, 0.42];
  } else if (mode === 'dash_kick') {
    applyLeopoldSquash(state, 1.05, 0.91, 0.6, -0.7);
    applyLeopoldHatImpulse(state, -85, -45, -0.92);
    state.flashTimer = 0.20;
    state.flashDuration = 0.20;
    state.flashColorRgba = [1.0, 0.58, 0.16, 0.50];
  } else if (mode === 'overdrive') {
    applyLeopoldSquash(state, 1.06, 0.88, 0.7, -0.8);
    applyLeopoldHatImpulse(state, 40, -68, 0.52);
    state.flashTimer = 0.24;
    state.flashDuration = 0.24;
    state.flashColorRgba = [1.0, 0.72, 0.24, 0.54];
  } else if (mode === 'dodge') {
    applyLeopoldSquash(state, 1.04, 0.92, -0.4, 0.45);
    applyLeopoldHatImpulse(state, -76, 38, -0.88);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [0.35, 0.78, 1.0, 0.44];
  } else if (mode === 'guard') {
    applyLeopoldSquash(state, 1.03, 0.94, 0.3, -0.35);
    applyLeopoldHatImpulse(state, -40, 22, -0.42);
  } else if (mode === 'upgrade') {
    applyLeopoldSquash(state, 0.97, 1.06, -0.25, 0.65);
    applyLeopoldHatImpulse(state, 12, -32, 0.18);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [1.0, 0.68, 0.22, 0.40];
  } else if (mode === 'hit') {
    // Cartoon hat & monocle pop upward!
    applyLeopoldSquash(state, 1.05, 0.90, -0.5, 0.6);
    applyLeopoldHatImpulse(state, -160, -185, -2.4, -3.5, -6.5, -0.14);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [1.0, 0.24, 0.36, 0.52];
  } else if (mode === 'idle1') {
    applyLeopoldHatImpulse(state, 22, 16, 0.26);
  } else if (mode === 'idle2') {
    applyLeopoldSquash(state, 1.03, 0.94, 0.2, -0.3);
    applyLeopoldHatImpulse(state, 64, 58, 0.78);
  } else if (mode === 'victory') {
    applyLeopoldSquash(state, 0.96, 1.08, -0.2, 0.65);
    applyLeopoldHatImpulse(state, 16, -78, 0.28);
  }
  return state;
}

export function toLeopoldHeroAnimStateSnapshot(state: LeopoldJuiceState): HeroAnimState {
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
