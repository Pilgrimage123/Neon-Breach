import { createInitialHeroAnimState } from './heroAnimator';
import { stepBaronBranch } from './baronJuiceBranches';
import {
  type BaronJuiceConfig,
  type BaronJuiceSample,
  type BaronJuiceState,
  type BaronJuiceStepContext,
  DEFAULT_BARON_JUICE_CONFIG,
  triggerBaronJuiceState,
} from './baronJuiceState';
import {
  stepHorizontalFlip,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';

export function stepBaronJuice(
  state: BaronJuiceState,
  dtRaw: number,
  context: BaronJuiceStepContext,
  config: BaronJuiceConfig = DEFAULT_BARON_JUICE_CONFIG,
): BaronJuiceSample {
  const reducedMotion = Boolean(context.reducedMotion);
  const dt =
    dtRaw <= 0 ? 0 : Math.min(0.05, Math.max(0.001, dtRaw)) * Math.max(0.1, config.speed);

  if (context.isDead && state.mode !== 'defeat') {
    triggerBaronJuiceState(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    triggerBaronJuiceState(state, 'victory');
  }

  if (
    (state.mode === 'idle1' || state.mode === 'idle2') &&
    (context.hoveredColor !== null || context.isVictory)
  ) {
    triggerBaronJuiceState(state, 'idle');
  }

  state.idleTime += dt;
  if (state.mode !== 'idle') {
    state.elapsed += dt;
    if (state.mode !== 'defeat' && state.mode !== 'victory' && state.elapsed >= state.duration) {
      triggerBaronJuiceState(state, 'idle');
    }
  }

  if (state.flipActive && !reducedMotion) {
    stepHorizontalFlip(
      state,
      dt,
      config.flipDurationSec,
      0.08,
      config.flipHopHeightPx,
      0.16,
    );
  } else {
    state.currentFacingScale = 1;
  }

  const deformScale = reducedMotion ? 0 : config.deformIntensity;
  const branch = stepBaronBranch(
    state,
    context.hoveredColor,
    context.totalTime,
    context.leashTension ?? 0,
    deformScale,
    reducedMotion,
  );

  if (reducedMotion) {
    state.springScaleX = 1;
    state.springScaleY = 1;
    state.springVelX = 0;
    state.springVelY = 0;
  } else {
    stepSymplecticSpringScale(
      state,
      dt,
      config.springStiffness,
      config.springDamping,
      0.84,
      1.18,
    );
    state.springScaleX = Math.max(0.92, Math.min(1.10, state.springScaleX));
  }

  let flashRgba: [number, number, number, number] | null = null;
  if (state.flashTimer > 0 && !reducedMotion) {
    state.flashTimer = Math.max(0, state.flashTimer - dt);
    const frac = Math.max(0, Math.min(1, state.flashTimer / Math.max(0.01, state.flashDuration)));
    flashRgba = [
      state.flashColorRgba[0],
      state.flashColorRgba[1],
      state.flashColorRgba[2],
      state.flashColorRgba[3] * frac,
    ];
  } else {
    state.flashTimer = 0;
  }

  // Crisp cut invariant: blendDuration = 0 -> blendTimer = 1
  state.blendTimer =
    state.blendDuration <= 0
      ? 1
      : Math.min(state.blendDuration, state.blendTimer + dt);

  // Enforce Layer 3 rock-solid planted paws invariant: feet knot strictly pinned at (0, 0, 0, 1)
  branch.deform.feet.dx = 0;
  branch.deform.feet.dy = 0;
  branch.deform.feet.rotRad = 0;
  branch.deform.feet.scaleX = 1;

  // Enforce idle/locomotion UV distortion invariant
  if (
    state.mode === 'idle' ||
    state.mode === 'idle1' ||
    state.mode === 'idle2' ||
    state.mode === 'dodge'
  ) {
    branch.uvDistortAmp = [0, 0];
  }

  const shearXPx =
    reducedMotion || dt <= 0
      ? 0
      : stepHorizontalVelocityShear(
          state,
          branch.xProgress * 220,
          dt,
          18,
          0.045,
          config.maxVelocityShearPx,
        );

  return {
    state,
    frameIndex: state.currentFrame,
    prevFrameIndex: state.prevFrame,
    blendAlpha: 1,
    xProgress: branch.xProgress,
    hopYPx: branch.hopYPx,
    springScaleX: state.springScaleX,
    springScaleY: state.springScaleY,
    facingScale: state.currentFacingScale,
    rotationRad: branch.rotationRad,
    shearXPx,
    deform: branch.deform,
    tintRgba: branch.tintRgba,
    flashRgba,
    uvDistortAmp: branch.uvDistortAmp,
    uvDistortFreq: branch.uvDistortFreq,
    shouldEmitShot: branch.shouldEmitShot,
    shouldEmitKickImpact: branch.shouldEmitKickImpact,
    isDashing: branch.isDashing,
    isSurgeBlast: branch.isSurgeBlast,
    spectralChompIntensity: branch.spectralChompIntensity,
    holoFlareIntensity: branch.holoFlareIntensity,
  };
}

export { createInitialHeroAnimState };
