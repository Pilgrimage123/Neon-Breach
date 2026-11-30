import type { HeroAnimMode, HeroAnimState, HeroAnimStepContext } from './heroAnimator';
import { AURALINE_AEGIS_COUNTER_DURATION } from './auralineSpriteSheet';
import {
  type HorizontalFlipState,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
  applySpringSquashImpulse,
  createNeutralMeshDeform,
} from './proceduralJuiceCore';

export interface AuralineJuiceConfig {
  speed: number;
  springStiffness: number;
  springDamping: number;
  poufSpringStiffness: number;
  poufSpringDamping: number;
  poufBounceIntensity: number;
  maxVelocityShearPx: number;
  deformIntensity: number;
  flipDurationSec: number;
  flipHopHeightPx: number;
}

export const DEFAULT_AURALINE_JUICE_CONFIG: AuralineJuiceConfig = {
  speed: 1.0,
  springStiffness: 255,
  springDamping: 15.5,
  poufSpringStiffness: 165,
  poufSpringDamping: 8.2,
  poufBounceIntensity: 1.0,
  maxVelocityShearPx: 7.5,
  deformIntensity: 1.25,
  flipDurationSec: 0.22,
  flipHopHeightPx: 0,
};

export interface AuralineJuiceState
  extends SpringScaleState,
    HorizontalVelocityState,
    HorizontalFlipState {
  mode: HeroAnimMode;
  elapsed: number;
  duration: number;
  lowHpHit: boolean;
  idleTime: number;

  // Dedicated 2D + angular symplectic secondary-motion spring for Auraline's 3-tier rococo pouf
  poufOffsetX: number;
  poufOffsetY: number;
  poufRotRad: number;
  poufVelX: number;
  poufVelY: number;
  poufVelRot: number;

  // Crisp-cut frame tracking (blendDuration = 0 invariant)
  currentFrame: number;
  prevFrame: number;
  blendTimer: number;
  blendDuration: number;

  // One-shot rising-edge guards
  emittedShots: number;
  emittedKickImpact: boolean;
  surgeBlastFired: boolean;
  poufPeakImpulseFired: boolean;

  // Layer 4 shader flash
  flashTimer: number;
  flashDuration: number;
  flashColorRgba: [number, number, number, number];
}

export interface AuralineJuiceSample {
  state: AuralineJuiceState;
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
  surgeBlastIntensity: number;
  broadsideIntensity: number;
  aegisCounterIntensity: number;
  reactorCoreIntensity: number;
}

export interface AuralineJuiceStepContext extends HeroAnimStepContext {
  reducedMotion?: boolean;
}

export const AURALINE_MODE_DURATIONS: Record<HeroAnimMode, number> = {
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

export function createAuralineJuiceState(): AuralineJuiceState {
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
    poufOffsetX: 0,
    poufOffsetY: 0,
    poufRotRad: 0,
    poufVelX: 0,
    poufVelY: 0,
    poufVelRot: 0,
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
    poufPeakImpulseFired: false,
    flashTimer: 0,
    flashDuration: 0.16,
    flashColorRgba: [1, 1, 1, 0],
  };
}

export function applyAuralineSquash(
  state: AuralineJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  // Keep horizontal boot-level squash compact so Auraline's wide armored boots stay planted
  applySpringSquashImpulse(
    state,
    Math.max(0.95, Math.min(1.07, targetScaleX)),
    targetScaleY,
    0.84,
    1.16,
    velImpulseX * 0.45,
    velImpulseY,
  );
}

export function applyAuralinePoufImpulse(
  state: AuralineJuiceState,
  velX: number,
  velY: number,
  velRot: number,
  offsetX = 0,
  offsetY = 0,
  offsetRot = 0,
): void {
  state.poufOffsetX = Math.max(-20, Math.min(20, state.poufOffsetX + offsetX));
  state.poufOffsetY = Math.max(-12, Math.min(12, state.poufOffsetY + offsetY));
  state.poufRotRad = Math.max(-0.24, Math.min(0.24, state.poufRotRad + offsetRot));
  state.poufVelX = Math.max(-300, Math.min(300, state.poufVelX + velX));
  state.poufVelY = Math.max(-210, Math.min(210, state.poufVelY + velY));
  state.poufVelRot = Math.max(-3.6, Math.min(3.6, state.poufVelRot + velRot));
}

export function setAuralineFrame(state: AuralineJuiceState, nextFrame: number): void {
  if (state.currentFrame !== nextFrame) {
    state.prevFrame = state.currentFrame;
    state.currentFrame = nextFrame;
    state.blendDuration = 0;
    state.blendTimer = 1;
  }
}

export function triggerAuralineJuiceState(
  state: AuralineJuiceState,
  mode: HeroAnimMode,
  opts?: { lowHpHit?: boolean },
): AuralineJuiceState {
  state.mode = mode;
  state.elapsed = 0;
  state.duration = AURALINE_MODE_DURATIONS[mode];
  state.lowHpHit = Boolean(opts?.lowHpHit);
  state.emittedShots = 0;
  state.emittedKickImpact = false;
  state.surgeBlastFired = false;
  state.poufPeakImpulseFired = false;
  state.flipActive = false;
  state.baseFacingSign = 1;
  state.currentFacingScale = 1;

  if (mode === 'shoot') {
    // Primary scattergun windup brace + electric cyan-gold charge flash + forward pouf dip
    applyAuralineSquash(state, 1.03, 0.95, 0.35, -0.35);
    applyAuralinePoufImpulse(state, 56, 30, 0.58);
    state.flashTimer = 0.14;
    state.flashDuration = 0.14;
    state.flashColorRgba = [0.28, 0.96, 1.0, 0.42];
  } else if (mode === 'dash_kick') {
    // Artillery Surge Blast: deep armored brace compression + electric cyan-gold overcharge flash
    applyAuralineSquash(state, 1.05, 0.90, 0.65, -0.75);
    applyAuralinePoufImpulse(state, 76, 44, 0.82);
    state.flashTimer = 0.22;
    state.flashDuration = 0.22;
    state.flashColorRgba = [0.32, 0.96, 1.0, 0.52];
  } else if (mode === 'overdrive') {
    // Sovereign Broadside: golden reactor flare + heavy artillery lock
    applyAuralineSquash(state, 1.06, 0.89, 0.75, -0.85);
    applyAuralinePoufImpulse(state, 48, -58, 0.42);
    state.flashTimer = 0.24;
    state.flashDuration = 0.24;
    state.flashColorRgba = [1.0, 0.84, 0.28, 0.50];
  } else if (mode === 'dodge') {
    // Planted Defensive Aegis Shield-Block Counter-Brace (grounded shield brace + brisk pouf settle)
    applyAuralineSquash(state, 1.05, 0.91, 0.5, -0.6);
    applyAuralinePoufImpulse(state, -94, 54, -1.02);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [0.35, 1.0, 0.88, 0.44];
  } else if (mode === 'guard') {
    applyAuralineSquash(state, 1.04, 0.92, 0.4, -0.45);
    applyAuralinePoufImpulse(state, -58, 38, -0.62);
  } else if (mode === 'upgrade') {
    // Golden Reactor Core Plating & UpCharge vertical surge
    applyAuralineSquash(state, 0.96, 1.07, -0.35, 0.75);
    applyAuralinePoufImpulse(state, 0, -82, 0.14);
    state.flashTimer = 0.20;
    state.flashDuration = 0.20;
    state.flashColorRgba = [1.0, 0.86, 0.32, 0.42];
  } else if (mode === 'hit') {
    // Planted heavy stagger: boots stay locked while pouf whips backward violently
    applyAuralineSquash(state, 1.04, 0.91, -0.5, 0.55);
    applyAuralinePoufImpulse(state, -205, 78, -2.25, -4.6, 1.6, -0.052);
    state.flashTimer = 0.18;
    state.flashDuration = 0.18;
    state.flashColorRgba = [1.0, 0.24, 0.36, 0.52];
  } else if (mode === 'idle1') {
    // Royal Curtsy: lively pouf bow impulse
    applyAuralineSquash(state, 1.03, 0.94, 0.2, -0.35);
    applyAuralinePoufImpulse(state, 68, 76, 0.86);
  } else if (mode === 'idle2') {
    // Scattergun chamber inspection subtle nod
    applyAuralinePoufImpulse(state, 46, 26, 0.48);
  } else if (mode === 'victory') {
    applyAuralineSquash(state, 0.96, 1.08, -0.2, 0.65);
    applyAuralinePoufImpulse(state, 18, -94, 0.32);
  }
  return state;
}

/** Sync HeroAnimState metadata for external consumers. */
export function toAuralineHeroAnimStateSnapshot(state: AuralineJuiceState): HeroAnimState {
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
