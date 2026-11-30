import { createInitialHeroAnimState } from './heroAnimator';
import { stepAuralineBranch } from './auralineJuiceBranches';
import {
  type AuralineJuiceConfig,
  type AuralineJuiceSample,
  type AuralineJuiceState,
  type AuralineJuiceStepContext,
  DEFAULT_AURALINE_JUICE_CONFIG,
  triggerAuralineJuiceState,
} from './auralineJuiceState';
import {
  stepHorizontalFlip,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';

function stepSymplecticPoufSpring(
  state: AuralineJuiceState,
  dt: number,
  stiffness: number,
  damping: number,
): void {
  if (dt <= 0) return;
  const subDt = dt * 0.5;
  const k = Math.max(20, stiffness);
  const c = Math.max(1, damping);
  for (let i = 0; i < 2; i++) {
    const ax = -k * state.poufOffsetX - c * state.poufVelX;
    state.poufVelX += ax * subDt;
    state.poufOffsetX += state.poufVelX * subDt;

    const ay = -k * state.poufOffsetY - c * state.poufVelY;
    state.poufVelY += ay * subDt;
    state.poufOffsetY += state.poufVelY * subDt;

    const ar = -k * state.poufRotRad - c * state.poufVelRot;
    state.poufVelRot += ar * subDt;
    state.poufRotRad += state.poufVelRot * subDt;
  }
  state.poufOffsetX = Math.max(-20, Math.min(20, state.poufOffsetX));
  state.poufOffsetY = Math.max(-12, Math.min(12, state.poufOffsetY));
  state.poufRotRad = Math.max(-0.24, Math.min(0.24, state.poufRotRad));
}

export function stepAuralineJuice(
  state: AuralineJuiceState,
  dtRaw: number,
  context: AuralineJuiceStepContext,
  config: AuralineJuiceConfig = DEFAULT_AURALINE_JUICE_CONFIG,
): AuralineJuiceSample {
  const reducedMotion = Boolean(context.reducedMotion);
  const dt =
    dtRaw <= 0 ? 0 : Math.min(0.05, Math.max(0.001, dtRaw)) * Math.max(0.1, config.speed);

  if (context.isDead && state.mode !== 'defeat') {
    triggerAuralineJuiceState(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    triggerAuralineJuiceState(state, 'victory');
  }

  if (
    (state.mode === 'idle1' || state.mode === 'idle2') &&
    (context.hoveredColor !== null || context.isVictory)
  ) {
    triggerAuralineJuiceState(state, 'idle');
  }

  state.idleTime += dt;
  if (state.mode !== 'idle') {
    state.elapsed += dt;
    if (state.mode !== 'defeat' && state.mode !== 'victory' && state.elapsed >= state.duration) {
      triggerAuralineJuiceState(state, 'idle');
    }
  }

  // Layer 2: Optional 2.5D Horizontal Flip (grounded hopYPx = 0 on all planted frames)
  if (state.flipActive && !reducedMotion) {
    stepHorizontalFlip(
      state,
      dt,
      config.flipDurationSec,
      0.08,
      0,
      0.16,
    );
  } else {
    state.currentFacingScale = 1;
  }

  const deformScale = reducedMotion ? 0 : config.deformIntensity;
  const branch = stepAuralineBranch(
    state,
    context.hoveredColor,
    context.totalTime,
    deformScale,
    reducedMotion,
  );

  // Layer 1: Symplectic 2-sub-step damped harmonic springs (body brace + expressive 3-tier pouf bounce)
  if (reducedMotion) {
    state.springScaleX = 1;
    state.springScaleY = 1;
    state.springVelX = 0;
    state.springVelY = 0;
    state.poufOffsetX = 0;
    state.poufOffsetY = 0;
    state.poufRotRad = 0;
    state.poufVelX = 0;
    state.poufVelY = 0;
    state.poufVelRot = 0;
  } else {
    stepSymplecticSpringScale(
      state,
      dt,
      config.springStiffness,
      config.springDamping,
      0.84,
      1.16,
    );
    state.springScaleX = Math.max(0.95, Math.min(1.07, state.springScaleX));
    stepSymplecticPoufSpring(
      state,
      dt,
      config.poufSpringStiffness,
      config.poufSpringDamping,
    );
  }

  // Couple symplectic pouf secondary motion into the upper spine (head = 100%, waist = 28% neck follow)
  const poufScale = reducedMotion ? 0 : deformScale * config.poufBounceIntensity;
  if (poufScale > 0) {
    const px = state.poufOffsetX * poufScale;
    const py = state.poufOffsetY * poufScale;
    const pr = state.poufRotRad * poufScale;
    branch.deform.head.dx += px;
    branch.deform.head.dy += py;
    branch.deform.head.rotRad += pr;
    branch.deform.head.scaleX = Math.max(
      0.92,
      Math.min(1.10, branch.deform.head.scaleX + py * 0.0045),
    );
    branch.deform.waist.dx += px * 0.28;
    branch.deform.waist.dy += py * 0.26;
    branch.deform.waist.rotRad += pr * 0.30;
  }

  // Layer 4: Shader flash decay (evaluated after branch so rising-edge firing flashes emit immediately)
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
  branch.xProgress = 0;
  branch.rotationRad = 0;

  // Enforce idle/locomotion UV distortion invariant
  if (state.mode === 'idle' || state.mode === 'idle1' || state.mode === 'idle2') {
    branch.uvDistortAmp = [0, 0];
  }

  const shearXPx =
    reducedMotion || dt <= 0
      ? 0
      : stepHorizontalVelocityShear(
          state,
          0,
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
    xProgress: 0,
    hopYPx: 0,
    springScaleX: state.springScaleX,
    springScaleY: state.springScaleY,
    facingScale: state.currentFacingScale,
    rotationRad: 0,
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
    surgeBlastIntensity: branch.surgeBlastIntensity,
    broadsideIntensity: branch.broadsideIntensity,
    aegisCounterIntensity: branch.aegisCounterIntensity,
    reactorCoreIntensity: branch.reactorCoreIntensity,
  };
}

export { createInitialHeroAnimState };
