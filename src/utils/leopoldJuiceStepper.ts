import { createInitialHeroAnimState } from './heroAnimator';
import { stepLeopoldBranch } from './leopoldJuiceBranches';
import {
  type LeopoldJuiceConfig,
  type LeopoldJuiceSample,
  type LeopoldJuiceState,
  type LeopoldJuiceStepContext,
  DEFAULT_LEOPOLD_JUICE_CONFIG,
  triggerLeopoldJuiceState,
} from './leopoldJuiceState';
import {
  stepHorizontalFlip,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';

function stepSymplecticHatSpring(
  state: LeopoldJuiceState,
  dt: number,
  stiffness: number,
  damping: number,
): void {
  if (dt <= 0) return;
  const subDt = dt * 0.5;
  const k = Math.max(20, stiffness);
  const c = Math.max(1, damping);
  for (let i = 0; i < 2; i++) {
    const ax = -k * state.hatOffsetX - c * state.hatVelX;
    state.hatVelX += ax * subDt;
    state.hatOffsetX += state.hatVelX * subDt;

    const ay = -k * state.hatOffsetY - c * state.hatVelY;
    state.hatVelY += ay * subDt;
    state.hatOffsetY += state.hatVelY * subDt;

    const ar = -k * state.hatRotRad - c * state.hatVelRot;
    state.hatVelRot += ar * subDt;
    state.hatRotRad += state.hatVelRot * subDt;
  }
  state.hatOffsetX = Math.max(-18, Math.min(18, state.hatOffsetX));
  state.hatOffsetY = Math.max(-16, Math.min(12, state.hatOffsetY));
  state.hatRotRad = Math.max(-0.28, Math.min(0.28, state.hatRotRad));
}

export function stepLeopoldJuice(
  state: LeopoldJuiceState,
  dtRaw: number,
  context: LeopoldJuiceStepContext,
  config: LeopoldJuiceConfig = DEFAULT_LEOPOLD_JUICE_CONFIG,
): LeopoldJuiceSample {
  const reducedMotion = Boolean(context.reducedMotion);
  const dt =
    dtRaw <= 0 ? 0 : Math.min(0.05, Math.max(0.001, dtRaw)) * Math.max(0.1, config.speed);

  if (context.isDead && state.mode !== 'defeat') {
    triggerLeopoldJuiceState(state, 'defeat');
  } else if (!context.isDead && context.isVictory && state.mode !== 'victory') {
    triggerLeopoldJuiceState(state, 'victory');
  }

  if (
    (state.mode === 'idle1' || state.mode === 'idle2') &&
    (context.hoveredColor !== null || context.isVictory)
  ) {
    triggerLeopoldJuiceState(state, 'idle');
  }

  state.idleTime += dt;
  if (state.mode !== 'idle') {
    state.elapsed += dt;
    if (state.mode !== 'defeat' && state.mode !== 'victory' && state.elapsed >= state.duration) {
      triggerLeopoldJuiceState(state, 'idle');
    }
  }

  // Layer 2: Optional 2.5D Horizontal Flip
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
  const branch = stepLeopoldBranch(
    state,
    context.hoveredColor,
    context.totalTime,
    deformScale,
    reducedMotion,
  );

  // Layer 1: Symplectic 2-sub-step damped harmonic springs (body + Opera Top Hat / monocle)
  if (reducedMotion) {
    state.springScaleX = 1;
    state.springScaleY = 1;
    state.springVelX = 0;
    state.springVelY = 0;
    state.hatOffsetX = 0;
    state.hatOffsetY = 0;
    state.hatRotRad = 0;
    state.hatVelX = 0;
    state.hatVelY = 0;
    state.hatVelRot = 0;
  } else {
    stepSymplecticSpringScale(
      state,
      dt,
      config.springStiffness,
      config.springDamping,
      0.84,
      1.16,
    );
    state.springScaleX = Math.max(0.92, Math.min(1.08, state.springScaleX));
    stepSymplecticHatSpring(
      state,
      dt,
      config.hatSpringStiffness,
      config.hatSpringDamping,
    );
  }

  // Couple Opera Top Hat & monocle secondary motion into head/waist spine knots
  const hatScale = reducedMotion ? 0 : deformScale * config.hatBounceIntensity;
  if (hatScale > 0) {
    const hx = state.hatOffsetX * hatScale;
    const hy = state.hatOffsetY * hatScale;
    const hr = state.hatRotRad * hatScale;
    branch.deform.head.dx += hx;
    branch.deform.head.dy += hy;
    branch.deform.head.rotRad += hr;
    branch.deform.waist.dx += hx * 0.22;
    branch.deform.waist.dy += hy * 0.18;
    branch.deform.waist.rotRad += hr * 0.24;
  }

  // Layer 4: Shader flash decay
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

  // Enforce Layer 3 FourKnotSpine pinned feet invariant: feet knot strictly pinned at (0, 0, 0, 1)
  branch.deform.feet.dx = 0;
  branch.deform.feet.dy = 0;
  branch.deform.feet.rotRad = 0;
  branch.deform.feet.scaleX = 1;

  // Enforce idle/locomotion UV distortion invariant
  if (state.mode === 'idle' || state.mode === 'idle1' || state.mode === 'idle2') {
    branch.uvDistortAmp = [0, 0];
  }

  const shearXPx =
    reducedMotion || dt <= 0
      ? 0
      : stepHorizontalVelocityShear(
          state,
          branch.xProgress * 120,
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
    hopYPx: reducedMotion ? 0 : branch.hopYPx,
    springScaleX: state.springScaleX,
    springScaleY: state.springScaleY,
    facingScale: state.currentFacingScale,
    rotationRad: reducedMotion ? 0 : branch.rotationRad,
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
    toucheIntensity: branch.toucheIntensity,
    flecheIntensity: branch.flecheIntensity,
    grandFlecheIntensity: branch.grandFlecheIntensity,
    riposteIntensity: branch.riposteIntensity,
  };
}

export { createInitialHeroAnimState };
