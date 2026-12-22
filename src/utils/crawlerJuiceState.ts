import type { CrawlerSpriteFrame, CrawlerVariant } from './crawlerSpriteSheet';
import {
  applySpringSquashImpulse,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
} from './proceduralJuiceCore';

export type CrawlerAnimMode = 'idle' | 'primed' | 'attack' | 'pain' | 'staggered' | 'death';

export interface CrawlerJuiceConfig {
  springStiffness: number;
  springDamping: number;
  velocitySkewFactor: number;
  maxSkewPx: number;
  actionIntensity: number;
}

export const DEFAULT_CRAWLER_JUICE_CONFIG: CrawlerJuiceConfig = {
  springStiffness: 320,
  springDamping: 15.5,
  velocitySkewFactor: 0.042,
  maxSkewPx: 20,
  actionIntensity: 1.0,
};

export interface CrawlerCombatSyncInput {
  variant: CrawlerVariant;
  dead?: boolean;
  koProgress?: number;
  attackAnimTimer?: number;
  attackAnimDuration?: number;
  staggerTimer?: number;
  staggerDuration?: number;
  bristleTimer?: number;
  bristleDuration?: number;
  primed?: boolean;
  staggered?: boolean;
  poseOverride?: 'none' | 'attack_pose' | 'brace_pose' | 'hit_pose' | 'windup' | 'recoil_pose';
  reducedMotion?: boolean;
  instanceIndex?: number;
}

export interface CrawlerJuiceState extends SpringScaleState, HorizontalVelocityState {
  prevFrameIndex: number;
  lastSeenAttackTimer: number;
  lastSeenStaggerTimer: number;
  lastSeenBristleTimer: number;
  hitFlashTimer: number;
  pounceImpactFired: boolean;
}

export interface CrawlerJuiceSample {
  variant: CrawlerVariant;
  mode: CrawlerAnimMode;
  frameIndex: number;
  prevFrameIndex: number;
  /** Strictly 1.0 (crisp-cut policy). */
  frameBlendAlpha: number;
  frame: CrawlerSpriteFrame;
  springScaleX: number;
  springScaleY: number;
  rotationRad: number;
  offsetX: number;
  hopYPx: number;
  shearXPx: number;
  /** Native left-facing = +1 */
  facingScale: number;
  deform: JuiceMeshDeform;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  uvDistortPhase: number;
  flashRgba: [number, number, number, number] | null;
  tintRgba: [number, number, number, number];
  pounceImpactTriggered: boolean;
  alpha: number;
}

export interface CrawlerEvalCtx {
  mode: CrawlerAnimMode;
  frameIndex: number;
  targetPosX: number;
  hopYPx: number;
  rotationRad: number;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  uvDistortPhase: number;
  tintRgba: [number, number, number, number];
  deform: JuiceMeshDeform;
  pounceImpactTriggered: boolean;
  alpha: number;
}

export function createCrawlerJuiceState(): CrawlerJuiceState {
  return {
    springScaleX: 1,
    springScaleY: 1,
    springVelX: 0,
    springVelY: 0,
    posX: 0,
    velX: 0,
    prevPosX: 0,
    prevFrameIndex: 0,
    lastSeenAttackTimer: 0,
    lastSeenStaggerTimer: 0,
    lastSeenBristleTimer: 0,
    hitFlashTimer: 0,
    pounceImpactFired: false,
  };
}

export function applyCrawlerSquash(
  state: CrawlerJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  applySpringSquashImpulse(state, targetScaleX, targetScaleY, 0.58, 1.50, velImpulseX, velImpulseY);
}
