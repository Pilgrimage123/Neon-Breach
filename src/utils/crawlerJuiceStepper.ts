import { CRAWLER_FRAMES_BY_VARIANT } from './crawlerSpriteSheet';
import {
  createNeutralMeshDeform,
  stepHorizontalVelocityShear,
  stepSymplecticSpringScale,
} from './proceduralJuiceCore';
import {
  evaluateCrawlerBranch,
  syncCrawlerCombatCues,
} from './crawlerJuiceBranches';
import {
  type CrawlerCombatSyncInput,
  type CrawlerEvalCtx,
  type CrawlerJuiceConfig,
  type CrawlerJuiceSample,
  type CrawlerJuiceState,
  DEFAULT_CRAWLER_JUICE_CONFIG,
} from './crawlerJuiceState';

export function stepCrawlerJuice(
  state: CrawlerJuiceState,
  dt: number,
  elapsed: number,
  sync: CrawlerCombatSyncInput,
  config: CrawlerJuiceConfig = DEFAULT_CRAWLER_JUICE_CONFIG,
): CrawlerJuiceSample {
  const safeDt = Math.max(0, Math.min(0.05, Number.isFinite(dt) ? dt : 0));
  const reduced = Boolean(sync.reducedMotion);
  const idx = sync.instanceIndex ?? 0;

  const { prevAttackU } = syncCrawlerCombatCues(state, sync, safeDt);

  if (reduced) {
    state.springScaleX = 1;
    state.springScaleY = 1;
    state.springVelX = 0;
    state.springVelY = 0;
    state.posX = 0;
    state.velX = 0;
    state.prevPosX = 0;
  } else {
    stepSymplecticSpringScale(
      state,
      safeDt,
      config.springStiffness,
      config.springDamping,
      0.58,
      1.50,
    );
  }

  const ctx: CrawlerEvalCtx = {
    mode: 'idle',
    frameIndex: 0,
    targetPosX: 0,
    hopYPx: 0,
    rotationRad: 0,
    swayAmpPx: 0,
    swayFreq: 5.2,
    swayPhase: elapsed * 5.2 + idx * 1.4,
    uvDistortAmp: [0, 0],
    uvDistortFreq: 14,
    uvDistortPhase: elapsed * 7.5 + idx,
    tintRgba: [1, 1, 1, 1],
    deform: createNeutralMeshDeform(),
    pounceImpactTriggered: false,
    alpha: 1,
  };

  evaluateCrawlerBranch(ctx, state, sync, config, elapsed, prevAttackU);

  const shearXPx = reduced
    ? 0
    : stepHorizontalVelocityShear(
        state,
        ctx.targetPosX,
        safeDt,
        19,
        config.velocitySkewFactor,
        config.maxSkewPx,
      );

  let flashRgba: [number, number, number, number] | null = null;
  if (state.hitFlashTimer > 0) {
    const flashAlpha = Math.min(0.6, state.hitFlashTimer * 2.8);
    flashRgba = [1.0, 0.92, 0.72, flashAlpha];
  }

  const frames = CRAWLER_FRAMES_BY_VARIANT[sync.variant];
  const clampedFrame = Math.max(0, Math.min(frames.length - 1, ctx.frameIndex));
  const prevFrameIndex = state.prevFrameIndex;
  if (safeDt > 0) {
    state.prevFrameIndex = clampedFrame;
  }

  return {
    variant: sync.variant,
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
    shearXPx,
    facingScale: 1,
    deform: ctx.deform,
    swayAmpPx: reduced ? 0 : ctx.swayAmpPx,
    swayFreq: ctx.swayFreq,
    swayPhase: ctx.swayPhase,
    uvDistortAmp: ctx.uvDistortAmp,
    uvDistortFreq: ctx.uvDistortFreq,
    uvDistortPhase: ctx.uvDistortPhase,
    flashRgba,
    tintRgba: ctx.tintRgba,
    pounceImpactTriggered: ctx.pounceImpactTriggered,
    alpha: ctx.alpha,
  };
}
