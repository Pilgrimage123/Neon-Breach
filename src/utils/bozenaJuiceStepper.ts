import { createInitialHeroAnimState } from './heroAnimator';
import { stepBozenaBranch } from './bozenaJuiceBranches';
import {
  type BozenaJuiceConfig,
  type BozenaJuiceSample,
  type BozenaJuiceState,
  type BozenaJuiceStepContext,
  DEFAULT_BOZENA_JUICE_CONFIG,
  triggerBozenaJuiceState,
} from './bozenaJuiceState';
import {
  stepHorizontalFlip,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';

export function stepBozenaJuice(
  state: BozenaJuiceState,
  dtRaw: number,
  context: BozenaJuiceStepContext,
  config: BozenaJuiceConfig = DEFAULT_BOZENA_JUICE_CONFIG,
): BozenaJuiceSample {
  const reducedMotion = Boolean(context.reducedMotion);
  const dt =
    dtRaw <= 0 ? 0 : Math.min(0.05, Math.max(0.001, dtRaw)) * Math.max(0.1, config.speed);

  if (context.isDead && state.mode !== 'defeat') {
    triggerBozenaJuiceState(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    triggerBozenaJuiceState(state, 'victory');
  }

  if (
    (state.mode === 'idle1' || state.mode === 'idle2') &&
    (context.hoveredColor !== null || context.isVictory)
  ) {
    triggerBozenaJuiceState(state, 'idle');
  }

  state.idleTime += dt;
  if (state.mode !== 'idle') {
    state.elapsed += dt;
    if (state.mode !== 'defeat' && state.mode !== 'victory' && state.elapsed >= state.duration) {
      triggerBozenaJuiceState(state, 'idle');
    }
  }

  if (state.flipActive && !reducedMotion) {
    stepHorizontalFlip(state, dt, config.flipDurationSec, 0.08, 0, 0.16);
  } else {
    state.currentFacingScale = 1;
  }

  const deformScale = reducedMotion ? 0 : config.deformIntensity;
  const branch = stepBozenaBranch(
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
      0.85,
      1.15,
    );
    state.springScaleX = Math.max(0.94, Math.min(1.08, state.springScaleX));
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

  // Enforce Layer 3 rock-solid planted boots invariant: feet knot strictly pinned at (0, 0, 0, 1)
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
          branch.xProgress * 180,
          dt,
          18,
          0.042,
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
    leashYankIntensity: branch.leashYankIntensity,
    grandVerdictIntensity: branch.grandVerdictIntensity,
    crozierPulseIntensity: branch.crozierPulseIntensity,
  };
}

export { createInitialHeroAnimState };
