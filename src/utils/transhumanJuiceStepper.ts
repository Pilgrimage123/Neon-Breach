import {
  createNeutralMeshDeform,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';
import { getTranshumanFrameDefs } from './transhumanSpriteSheet';
import {
  evaluateTranshumanArchetypeBranch,
  syncTranshumanCombatCues,
} from './transhumanJuiceBranches';
import {
  DEFAULT_TRANSHUMAN_JUICE_CONFIG,
  type TranshumanCombatSyncInput,
  type TranshumanEvalCtx,
  type TranshumanJuiceConfig,
  type TranshumanJuiceSample,
  type TranshumanJuiceState,
} from './transhumanJuiceState';

/**
 * Steps the 4-layer Tier A procedural juice controller for any of the 6 Transhuman enemies.
 * Enforces crisp cuts (`frameBlendAlpha === 1`), dt <= 0.05 clamping, finite outputs on dt = 0,
 * and clean motion freeze under `reducedMotion === true`.
 */
export function stepTranshumanJuice(
  state: TranshumanJuiceState,
  dt: number,
  elapsed: number,
  sync: TranshumanCombatSyncInput,
  config: TranshumanJuiceConfig = DEFAULT_TRANSHUMAN_JUICE_CONFIG,
): TranshumanJuiceSample {
  const safeDt = Math.max(0, Math.min(0.05, Number.isFinite(dt) ? dt : 0));
  const reduced = Boolean(sync.reducedMotion);
  const idx = sync.instanceIndex ?? 0;

  const { prevAttackU, phaseTransformTriggered } = syncTranshumanCombatCues(state, sync, safeDt);

  if (reduced) {
    state.springScaleX = 1;
    state.springScaleY = 1;
    state.springVelX = 0;
    state.springVelY = 0;
    state.posX = 0;
    state.velX = 0;
    state.prevPosX = 0;
    state.spinTimer = 0;
  } else {
    stepSymplecticSpringScale(
      state,
      safeDt,
      config.springStiffness,
      config.springDamping,
      0.58,
      1.52,
    );
  }

  const ctx: TranshumanEvalCtx = {
    mode: 'idle',
    frameIndex: 0,
    targetPosX: 0,
    hopYPx: 0,
    hoverOffsetYPx: 0,
    rotationRad: 0,
    scaleBoost: 1,
    energyPulse: 0.22,
    isOuroborosPhase2: false,
    isNativePronePose: false,
    snakeSpinSpeedRadPerSec: 0,
    swayAmpPx: 0,
    swayFreq: 3.4,
    swayPhase: elapsed * 3.4 + idx * 1.3,
    uvDistortAmp: [0, 0],
    uvDistortFreq: 14,
    uvDistortPhase: elapsed * 7 + idx,
    tintRgba: [1, 1, 1, 1],
    flashRgba: null,
    deform: createNeutralMeshDeform(),
    impactTriggered: false,
    seismicImpactTriggered: false,
    phaseTransformTriggered,
    alpha: 1,
  };

  evaluateTranshumanArchetypeBranch(ctx, state, sync, config, elapsed, prevAttackU);

  const shearXPx = reduced
    ? 0
    : stepHorizontalVelocityShear(
        state,
        ctx.targetPosX,
        safeDt,
        18,
        config.velocitySkewFactor,
        config.maxSkewPx,
      );

  if (!reduced && safeDt > 0 && ctx.snakeSpinSpeedRadPerSec !== 0) {
    state.snakeRotationRad =
      (state.snakeRotationRad + ctx.snakeSpinSpeedRadPerSec * safeDt) % (Math.PI * 2000);
  }

  // Smooth 360-degree 2.5D Paper-Mario tornado spin-flip returning cleanly to +1 (native left-facing).
  // Never flip away from the Hero during an active combat cut-in pose/impact freeze.
  let facingScale = 1;
  const cutInPoseLocked = Boolean(sync.poseOverride && sync.poseOverride !== 'none');
  if (!reduced && !cutInPoseLocked && state.spinTimer > 0 && state.spinDuration > 0) {
    const u = Math.max(0, Math.min(1, 1 - state.spinTimer / state.spinDuration));
    const cosSpin = Math.cos(u * Math.PI * 2);
    facingScale = Math.abs(cosSpin) < 0.06 ? (cosSpin >= 0 ? 0.06 : -0.06) : cosSpin;
  }

  // Subtle UV energy ripple during high-energy charge/overload/supernova states (zero in calm idle)
  if (!reduced && ctx.energyPulse > 0.78 && ctx.mode !== 'idle' && ctx.mode !== 'death') {
    const uvAmp = 0.0024 * config.uvDistortStrength * ctx.energyPulse;
    ctx.uvDistortAmp = [uvAmp, uvAmp * 0.85];
  }

  let flashRgba = ctx.flashRgba;
  if (!flashRgba && state.hitFlashTimer > 0) {
    const flashAlpha = Math.min(0.62, state.hitFlashTimer * 2.8);
    const whiteMix = Math.min(1, state.hitFlashTimer * 4.5);
    flashRgba = [
      0.95 + 0.05 * whiteMix,
      0.72 + 0.28 * whiteMix,
      0.35 + 0.65 * whiteMix,
      flashAlpha,
    ];
  }

  const frames = getTranshumanFrameDefs(sync.archetype);
  const clampedFrame = Math.max(0, Math.min(frames.length - 1, ctx.frameIndex));
  const prevFrameIndex = state.prevFrameIndex;
  if (safeDt > 0) {
    state.prevFrameIndex = clampedFrame;
  }

  return {
    archetype: sync.archetype,
    mode: ctx.mode,
    frameIndex: clampedFrame,
    prevFrameIndex,
    frameBlendAlpha: 1,
    frame: frames[clampedFrame],
    springScaleX: reduced ? 1 : state.springScaleX,
    springScaleY: reduced ? 1 : state.springScaleY,
    rotationRad: reduced ? 0 : ctx.rotationRad,
    offsetX: reduced ? 0 : state.posX,
    hopYPx: reduced ? 0 : ctx.hopYPx,
    hoverOffsetYPx: reduced ? 0 : ctx.hoverOffsetYPx,
    shearXPx,
    facingScale,
    scaleBoost: ctx.scaleBoost,
    deform: ctx.deform,
    swayAmpPx: reduced ? 0 : ctx.swayAmpPx,
    swayFreq: ctx.swayFreq,
    swayPhase: ctx.swayPhase,
    uvDistortAmp: ctx.uvDistortAmp,
    uvDistortFreq: ctx.uvDistortFreq,
    uvDistortPhase: ctx.uvDistortPhase,
    flashRgba,
    tintRgba: ctx.tintRgba,
    energyPulse: ctx.energyPulse,
    isOuroborosPhase2: ctx.isOuroborosPhase2,
    isNativePronePose: ctx.isNativePronePose,
    snakeRotationRad: reduced ? 0 : state.snakeRotationRad,
    impactTriggered: ctx.impactTriggered,
    seismicImpactTriggered: ctx.seismicImpactTriggered,
    phaseTransformTriggered: ctx.phaseTransformTriggered,
    alpha: ctx.alpha,
  };
}
