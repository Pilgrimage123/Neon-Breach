import {
  applySpringSquashImpulse,
  type HorizontalVelocityState,
  type JuiceMeshDeform,
  type SpringScaleState,
} from './proceduralJuiceCore';
import type {
  TranshumanArchetype,
  TranshumanFrameDef,
} from './transhumanSpriteSheet';

export type TranshumanAnimMode =
  | 'idle'
  | 'bolster'
  | 'enrage'
  | 'attack'
  | 'heavyAttack'
  | 'pain'
  | 'staggered'
  | 'prone'
  | 'kipup'
  | 'transform'
  | 'death';

export interface TranshumanJuiceConfig {
  springStiffness: number;
  springDamping: number;
  velocitySkewFactor: number;
  maxSkewPx: number;
  actionIntensity: number;
  uvDistortStrength: number;
}

export const DEFAULT_TRANSHUMAN_JUICE_CONFIG: TranshumanJuiceConfig = {
  springStiffness: 295,
  springDamping: 16.5,
  velocitySkewFactor: 0.044,
  maxSkewPx: 24,
  actionIntensity: 1.0,
  uvDistortStrength: 1.0,
};

export interface TranshumanCombatSyncInput {
  archetype: TranshumanArchetype;
  hp: number;
  armor: number;
  dead?: boolean;
  koProgress?: number;
  attackAnimTimer?: number;
  attackAnimDuration?: number;
  staggerTimer?: number;
  staggerDuration?: number;
  bristleTimer?: number;
  bristleDuration?: number;
  staggered?: boolean;
  venusForm?: number;
  bossPhase?: number;
  isProne?: boolean;
  enrageAtkBonus?: number;
  activeIntentKind?: string;
  poseOverride?: 'none' | 'attack_pose' | 'brace_pose' | 'hit_pose' | 'windup' | 'recoil_pose';
  reducedMotion?: boolean;
  instanceIndex?: number;
}

export interface TranshumanJuiceState
  extends SpringScaleState,
    HorizontalVelocityState {
  prevFrameIndex: number;
  lastSeenAttackTimer: number;
  lastSeenStaggerTimer: number;
  lastSeenBristleTimer: number;
  lastSeenProne: boolean;
  lastSeenVenusForm: number;
  lastSeenBossPhase: number;
  attackCount: number;
  kipUpTimer: number;
  kipUpDuration: number;
  transformTimer: number;
  transformDuration: number;
  spinTimer: number;
  spinDuration: number;
  snakeRotationRad: number;
  hitFlashTimer: number;
  impactFiredForAttack: boolean;
}

export interface TranshumanJuiceSample {
  archetype: TranshumanArchetype;
  mode: TranshumanAnimMode;
  frameIndex: number;
  prevFrameIndex: number;
  /** Strictly 1.0 (crisp-cut policy — never ghost-blend dynamic action frames). */
  frameBlendAlpha: number;
  frame: TranshumanFrameDef;
  springScaleX: number;
  springScaleY: number;
  rotationRad: number;
  offsetX: number;
  hopYPx: number;
  hoverOffsetYPx: number;
  shearXPx: number;
  /** Native left-facing = +1; modulated smoothly during 2.5D tornado spin-flips. */
  facingScale: number;
  scaleBoost: number;
  deform: JuiceMeshDeform;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  uvDistortPhase: number;
  flashRgba: [number, number, number, number] | null;
  tintRgba: [number, number, number, number];
  energyPulse: number;
  isOuroborosPhase2: boolean;
  isNativePronePose: boolean;
  snakeRotationRad: number;
  impactTriggered: boolean;
  seismicImpactTriggered: boolean;
  phaseTransformTriggered: boolean;
  alpha: number;
}

export interface TranshumanEvalCtx {
  mode: TranshumanAnimMode;
  frameIndex: number;
  targetPosX: number;
  hopYPx: number;
  hoverOffsetYPx: number;
  rotationRad: number;
  scaleBoost: number;
  energyPulse: number;
  isOuroborosPhase2: boolean;
  isNativePronePose: boolean;
  snakeSpinSpeedRadPerSec: number;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  uvDistortPhase: number;
  tintRgba: [number, number, number, number];
  flashRgba: [number, number, number, number] | null;
  deform: JuiceMeshDeform;
  impactTriggered: boolean;
  seismicImpactTriggered: boolean;
  phaseTransformTriggered: boolean;
  alpha: number;
}

export function createTranshumanJuiceState(): TranshumanJuiceState {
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
    lastSeenProne: false,
    lastSeenVenusForm: 1,
    lastSeenBossPhase: 1,
    attackCount: 0,
    kipUpTimer: 0,
    kipUpDuration: 0.48,
    transformTimer: 0,
    transformDuration: 0.68,
    spinTimer: 0,
    spinDuration: 0.44,
    snakeRotationRad: 0,
    hitFlashTimer: 0,
    impactFiredForAttack: false,
  };
}

export function applyTranshumanSquash(
  state: TranshumanJuiceState,
  targetScaleX: number,
  targetScaleY: number,
  velImpulseX = 0,
  velImpulseY = 0,
): void {
  applySpringSquashImpulse(state, targetScaleX, targetScaleY, 0.58, 1.52, velImpulseX, velImpulseY);
}
