import type { EnemyArchetype, EnemyUnit } from '../engine/types';
import type { SpriteCutoutOptions } from './spriteCutout';

export type TranshumanArchetype =
  | 'wirehead'
  | 'headspace'
  | 'venus_99'
  | 'cranium_bot'
  | 'chad_frame'
  | 'lucian_boss';

export const TRANSHUMAN_ARCHETYPES: readonly TranshumanArchetype[] = [
  'wirehead',
  'headspace',
  'venus_99',
  'cranium_bot',
  'chad_frame',
  'lucian_boss',
] as const;

export function isTranshumanArchetype(arch: EnemyArchetype): arch is TranshumanArchetype {
  return (
    arch === 'wirehead' ||
    arch === 'headspace' ||
    arch === 'venus_99' ||
    arch === 'cranium_bot' ||
    arch === 'chad_frame' ||
    arch === 'lucian_boss'
  );
}

/**
 * Canonical standing height in source pixels used to normalize all Transhuman
 * sprite sheets onto the combat stage's `size = baseEnemySize * archScale`.
 */
export const TRANSHUMAN_CANONICAL_HEIGHT = 342;

export const TRANSHUMAN_SHEET_OPTIONS: SpriteCutoutOptions = {
  preserveExistingAlpha: true,
};

export interface TranshumanFrameDef {
  id: string;
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  bottomY: number;
}

function makeCell(
  id: string,
  row: number,
  col: number,
  cellW: number,
  cellH: number,
  anchorX: number,
  bottomY: number,
): TranshumanFrameDef {
  return {
    id,
    row,
    col,
    x: col * cellW,
    y: row * cellH,
    w: cellW,
    h: cellH,
    anchorX,
    bottomY,
  };
}

/**
 * 1. WIREHEAD — 12 frames (`1280×1152`, `4×3` cells of `320×384`), ALL facing LEFT.
 * - 0: idle, 1: bolster, 2: zap lunge, 3: stagger
 * - 4: spring-coil crouch, 5: mid-air caffeine hop, 6: espresso chug buff, 7: supersonic dash
 * - 8: multi-arm voltage overload, 9: electro-whip strike, 10: bug-eyed shock recoil, 11: ragdoll KO
 */
export const TRANSHUMAN_WIREHEAD_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('wirehead_idle', 0, 0, 320, 384, 155.77, 369),
  makeCell('wirehead_bolster', 0, 1, 320, 384, 168.5, 369),
  makeCell('wirehead_zap', 0, 2, 320, 384, 145.64, 369),
  makeCell('wirehead_stagger', 0, 3, 320, 384, 168.0, 369),
  makeCell('wirehead_coil', 1, 0, 320, 384, 160.5, 369),
  makeCell('wirehead_hop', 1, 1, 320, 384, 164.0, 353),
  makeCell('wirehead_chug', 1, 2, 320, 384, 162.43, 369),
  makeCell('wirehead_dash', 1, 3, 320, 384, 153.09, 365),
  makeCell('wirehead_overload', 2, 0, 320, 384, 160.5, 369),
  makeCell('wirehead_whip', 2, 1, 320, 384, 150.13, 363),
  makeCell('wirehead_shock', 2, 2, 320, 384, 148.78, 365),
  makeCell('wirehead_ko', 2, 3, 320, 384, 156.71, 371),
];

/**
 * 2. HEADSPACE — 12 frames (`1280×1152`, `4×3` cells of `320×384`), ALL facing LEFT.
 * - 0: idle, 1: claw scan, 2: laser beam, 3: cracked visor stagger
 * - 4: bank hover, 5: smug wink, 6: finger-gun flex taunt, 7: roaring turbo jets
 * - 8: supersonic rocket ram, 9: visor mega-overcharge, 10: spinout stagger, 11: crash KO
 */
export const TRANSHUMAN_HEADSPACE_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('headspace_idle', 0, 0, 320, 384, 170.5, 357),
  makeCell('headspace_scan', 0, 1, 320, 384, 168.5, 357),
  makeCell('headspace_beam', 0, 2, 320, 384, 168.97, 357),
  makeCell('headspace_stagger', 0, 3, 320, 384, 165.74, 357),
  makeCell('headspace_bank', 1, 0, 320, 384, 171.0, 357),
  makeCell('headspace_wink', 1, 1, 320, 384, 171.0, 357),
  makeCell('headspace_flex', 1, 2, 320, 384, 160.5, 355),
  makeCell('headspace_turbo', 1, 3, 320, 384, 163.62, 365),
  makeCell('headspace_ram', 2, 0, 320, 384, 168.76, 355),
  makeCell('headspace_overcharge', 2, 1, 320, 384, 173.0, 355),
  makeCell('headspace_spinout', 2, 2, 320, 384, 168.0, 355),
  makeCell('headspace_ko', 2, 3, 320, 384, 173.0, 371),
];

/**
 * 3. VENUS-99 — 12 frames (`1280×1152`, `4×3` cells of `320×384`), ALL facing LEFT.
 * Form 1 Intact (0..7, 10..11):
 *   0: idle, 1: runway kiss, 2: coiled crouch, 3: twin-claw slash,
 *   4: mega-arc slash, 5: martial stance, 6: flying stiletto kick, 7: torso split pop,
 *   10: leaping axe-kick, 11: handstand KO tumble
 * Form 2/3 Disembodied Stiletto Legs (8..9):
 *   8: disembodied legs stance/idle, 9: disembodied legs high-kick / frenzy
 */
export const TRANSHUMAN_VENUS_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('venus_idle', 0, 0, 320, 384, 154.0, 375),
  makeCell('venus_kiss', 0, 1, 320, 384, 155.0, 375),
  makeCell('venus_crouch', 0, 2, 320, 384, 134.0, 375),
  makeCell('venus_slash', 0, 3, 320, 384, 145.0, 375),
  makeCell('venus_mega_slash', 1, 0, 320, 384, 148.0, 375),
  makeCell('venus_martial', 1, 1, 320, 384, 156.0, 375),
  makeCell('venus_fly_kick', 1, 2, 320, 384, 168.0, 361),
  makeCell('venus_split_pop', 1, 3, 320, 384, 165.0, 375),
  makeCell('venus_legs_idle', 2, 0, 320, 384, 158.0, 375),
  makeCell('venus_legs_stagger', 2, 1, 320, 384, 161.0, 365),
  makeCell('venus_axekick', 2, 2, 320, 384, 163.0, 363),
  makeCell('venus_handstand_ko', 2, 3, 320, 384, 154.0, 375),
];

/**
 * 4. CRANIUM-BOT — 12 frames (`1280×1152`, `4×3` cells of `320×384`), ALL facing LEFT.
 * Upright: 0: idle, 1: seismic slam/charge, 3: cannon stagger/recoil,
 *          4: top-heavy wobble, 5: galaxy-brain surge, 6: cannon aim, 7: blast recoil
 * Prone & Recovery: 2: prone upside-down KO/base, 8: tipping stumble,
 *                   9: prone kick A, 10: prone flail B, 11: thruster kip-up!
 */
export const TRANSHUMAN_CRANIUM_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('cranium_idle', 0, 0, 320, 384, 168.0, 375),
  makeCell('cranium_charge', 0, 1, 320, 384, 161.0, 375),
  makeCell('cranium_prone_base', 0, 2, 320, 384, 161.5, 375),
  makeCell('cranium_cannon', 0, 3, 320, 384, 166.5, 375),
  makeCell('cranium_wobble', 1, 0, 320, 384, 173.0, 375),
  makeCell('cranium_galaxy', 1, 1, 320, 384, 159.16, 375),
  makeCell('cranium_aim', 1, 2, 320, 384, 166.0, 375),
  makeCell('cranium_recoil', 1, 3, 320, 384, 174.0, 369),
  makeCell('cranium_tip', 2, 0, 320, 384, 178.54, 365),
  makeCell('cranium_prone_a', 2, 1, 320, 384, 158.0, 375),
  makeCell('cranium_prone_b', 2, 2, 320, 384, 169.0, 375),
  makeCell('cranium_kipup', 2, 3, 320, 384, 137.37, 375),
];

/**
 * 5. CHAD-FRAME — 24 frames (`1920×1408`, `6×4` cells of `320×352`), ALL facing LEFT!
 * - 0..7: idle, double-bicep flex, overclock rage, piledriver slam, titan uppercut, stagger, stunned, kneeling KO
 * - 8..11: crouch idle, bounce idle, bicep kiss taunt, flame roar
 * - 12..15: keyboard rage, rocket sprint, colossal backswing, meteor leap
 * - 16..19: supersonic bull rush, diving elbow drop, seismic ground shatter, spinning lariat
 * - 20..23: steam-vent gamer rage, jaw-rocked recoil, dizzy wobble, white-flag surrender KO
 */
export const TRANSHUMAN_CHAD_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('chad_idle', 0, 0, 320, 352, 162.0, 343),
  makeCell('chad_flex', 0, 1, 320, 352, 163.0, 343),
  makeCell('chad_overclock', 0, 2, 320, 352, 160.11, 343),
  makeCell('chad_slam', 0, 3, 320, 352, 136.0, 343),
  makeCell('chad_uppercut', 0, 4, 320, 352, 165.0, 343),
  makeCell('chad_stagger', 0, 5, 320, 352, 164.0, 343),
  makeCell('chad_stun', 1, 0, 320, 352, 160.0, 343),
  makeCell('chad_ko', 1, 1, 320, 352, 130.0, 343),
  makeCell('chad_crouch_idle', 1, 2, 320, 352, 148.34, 343),
  makeCell('chad_bounce_idle', 1, 3, 320, 352, 158.0, 343),
  makeCell('chad_bicep_kiss', 1, 4, 320, 352, 181.0, 343),
  makeCell('chad_flame_roar', 1, 5, 320, 352, 164.5, 343),
  makeCell('chad_keyboard_rage', 2, 0, 320, 352, 160.5, 343),
  makeCell('chad_rocket_sprint', 2, 1, 320, 352, 150.0, 343),
  makeCell('chad_backswing', 2, 2, 320, 352, 150.5, 343),
  makeCell('chad_meteor_leap', 2, 3, 320, 352, 160.0, 333),
  makeCell('chad_bull_rush', 2, 4, 320, 352, 144.85, 337),
  makeCell('chad_elbow_drop', 2, 5, 320, 352, 158.0, 329),
  makeCell('chad_seismic_slam', 3, 0, 320, 352, 165.4, 345),
  makeCell('chad_lariat', 3, 1, 320, 352, 155.0, 343),
  makeCell('chad_steam_rage', 3, 2, 320, 352, 160.2, 343),
  makeCell('chad_jaw_rocked', 3, 3, 320, 352, 156.0, 343),
  makeCell('chad_dizzy_wobble', 3, 4, 320, 352, 164.0, 343),
  makeCell('chad_white_flag_ko', 3, 5, 320, 352, 169.21, 345),
];

/**
 * 6. LUCIAN KESTREL BOSS — 24 frames (`1920×1408`, `6×4` cells of `320×352`), ALL facing LEFT!
 * Phase 1 CEO (indices 0..11):
 *   0: idle, 1: reticle lock, 2: golden palm strike, 3: porcelain crack shatter,
 *   4: golden halo levitation, 5: holo tablet swipe, 6: armor barrier cape flare, 7: finger-wag taunt,
 *   8: golden energy blade windup, 9: finger-snap orbital flash, 10: shocked porcelain stagger, 11: emerald shell-shatter transform
 * Phase 2 Ouroboros Brain (indices 12..23):
 *   12: skull-brain idle, 13: skull-brain lightning charge, 14: skull-brain roar blast, 15: skull-brain stagger,
 *   16: cyber-brain pulse idle, 17: golden lightning swell, 18: coiled twin-tendril windup, 19: focused neural-beam charge,
 *   20: emerald psychic supernova roar, 21: whipping tendril lash, 22: short-circuit stagger, 23: core-meltdown smoking KO
 */
export const TRANSHUMAN_LUCIAN_P1_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('lucian_p1_idle', 0, 0, 320, 352, 164.0, 343),
  makeCell('lucian_p1_reticle', 0, 1, 320, 352, 178.0, 343),
  makeCell('lucian_p1_strike', 0, 2, 320, 352, 164.0, 343),
  makeCell('lucian_p1_shatter', 0, 3, 320, 352, 155.49, 343),
  makeCell('lucian_p1_levitate', 0, 4, 320, 352, 159.93, 337),
  makeCell('lucian_p1_tablet', 0, 5, 320, 352, 168.0, 343),
  makeCell('lucian_p1_barrier', 1, 0, 320, 352, 142.0, 343),
  makeCell('lucian_p1_taunt', 1, 1, 320, 352, 155.0, 343),
  makeCell('lucian_p1_blade', 1, 2, 320, 352, 168.0, 343),
  makeCell('lucian_p1_snap', 1, 3, 320, 352, 164.0, 343),
  makeCell('lucian_p1_stagger', 1, 4, 320, 352, 171.0, 343),
  makeCell('lucian_p1_transform', 1, 5, 320, 352, 159.36, 343),
];

export const TRANSHUMAN_OUROBOROS_P2_FRAMES: readonly TranshumanFrameDef[] = [
  makeCell('ouroboros_p2_idle', 2, 0, 320, 352, 161.46, 333),
  makeCell('ouroboros_p2_charge', 2, 1, 320, 352, 160.2, 335),
  makeCell('ouroboros_p2_blast', 2, 2, 320, 352, 142.0, 331),
  makeCell('ouroboros_p2_stagger', 2, 3, 320, 352, 161.4, 333),
  makeCell('ouroboros_p2_pulse', 2, 4, 320, 352, 150.0, 333),
  makeCell('ouroboros_p2_swell', 2, 5, 320, 352, 152.0, 335),
  makeCell('ouroboros_p2_coil', 3, 0, 320, 352, 174.0, 333),
  makeCell('ouroboros_p2_beam_charge', 3, 1, 320, 352, 150.0, 333),
  makeCell('ouroboros_p2_supernova', 3, 2, 320, 352, 151.31, 337),
  makeCell('ouroboros_p2_tendril_lash', 3, 3, 320, 352, 158.0, 333),
  makeCell('ouroboros_p2_short_circuit', 3, 4, 320, 352, 158.14, 333),
  makeCell('ouroboros_p2_meltdown_ko', 3, 5, 320, 352, 159.79, 335),
];

export const TRANSHUMAN_LUCIAN_ALL_FRAMES: readonly TranshumanFrameDef[] = [
  ...TRANSHUMAN_LUCIAN_P1_FRAMES,
  ...TRANSHUMAN_OUROBOROS_P2_FRAMES,
];

export function getTranshumanFrameDefs(arch: TranshumanArchetype): readonly TranshumanFrameDef[] {
  switch (arch) {
    case 'wirehead':
      return TRANSHUMAN_WIREHEAD_FRAMES;
    case 'headspace':
      return TRANSHUMAN_HEADSPACE_FRAMES;
    case 'venus_99':
      return TRANSHUMAN_VENUS_FRAMES;
    case 'cranium_bot':
      return TRANSHUMAN_CRANIUM_FRAMES;
    case 'chad_frame':
      return TRANSHUMAN_CHAD_FRAMES;
    case 'lucian_boss':
      return TRANSHUMAN_LUCIAN_ALL_FRAMES;
  }
}

export interface TranshumanAnimInput {
  dead: boolean;
  koProgress: number;
  staggerTimer: number;
  staggerDuration: number;
  attackAnimTimer: number;
  attackAnimDuration: number;
  bristleTimer: number;
  lunge: number;
}

export interface TranshumanFrameSample {
  frameIndex: number;
  frame: TranshumanFrameDef;
  alpha: number;
  hoverOffsetYPx: number;
  scaleBoost: number;
  scaleXMul: number;
  scaleYMul: number;
  tiltRad: number;
  isOuroborosPhase2: boolean;
  isNativePronePose: boolean;
  snakeRotationRad: number;
  energyPulse: number;
}

function pickCycle(seq: readonly number[], elapsed: number, fps: number, offset: number): number {
  const idx = Math.floor(Math.max(0, elapsed * fps + offset)) % seq.length;
  return seq[idx];
}

/**
 * Pure crisp-cut reference sampler for all 6 active Transhumans (12–24 frames each).
 * Used both as a deterministic fallback and by tests verifying archetype state mapping.
 */
export function sampleTranshumanFrame(
  enemy: Pick<
    EnemyUnit,
    | 'archetype'
    | 'hp'
    | 'armor'
    | 'staggered'
    | 'venusForm'
    | 'bossPhase'
    | 'isProne'
    | 'enrageAtkBonus'
    | 'intentCycle'
    | 'currentIntentIndex'
  >,
  anim: TranshumanAnimInput | undefined,
  elapsed: number,
  slotIdx = 0,
  poseOverride: 'none' | 'attack_pose' | 'brace_pose' | 'hit_pose' | 'windup' | 'recoil_pose' | null = 'none',
  reducedMotion = false,
): TranshumanFrameSample {
  const arch: TranshumanArchetype = isTranshumanArchetype(enemy.archetype)
    ? enemy.archetype
    : 'wirehead';
  const frames = getTranshumanFrameDefs(arch);
  const isDead = enemy.hp <= 0 || Boolean(anim?.dead);
  const koProgress = anim?.koProgress ?? (isDead ? 1 : 0);
  const isStaggerHit = Boolean(anim && anim.staggerTimer > 0 && anim.staggerDuration > 0);
  const isAttacking = Boolean(anim && anim.attackAnimTimer > 0 && anim.attackAnimDuration > 0);
  const attackProgress =
    isAttacking && anim && anim.attackAnimDuration > 0
      ? Math.max(0, Math.min(1, 1 - anim.attackAnimTimer / anim.attackAnimDuration))
      : 0;
  const isBristling = Boolean(anim && anim.bristleTimer > 0);
  const activeIntent = enemy.intentCycle?.[enemy.currentIntentIndex];

  const isCutInAttack = poseOverride === 'attack_pose' || poseOverride === 'windup';
  const isCutInHit = poseOverride === 'hit_pose' || poseOverride === 'recoil_pose';

  let frameIndex = 0;
  let alpha = isDead ? Math.max(0, 1 - koProgress * 1.1) : 1;
  let hoverOffsetYPx = 0;
  let scaleBoost = 1;
  let scaleXMul = 1;
  let scaleYMul = 1;
  let tiltRad = 0;
  let isOuroborosPhase2 = false;
  let isNativePronePose = false;
  let snakeRotationRad = 0;
  let energyPulse = 0;

  switch (arch) {
    case 'wirehead': {
      hoverOffsetYPx = 0;
      if (isDead) {
        frameIndex = koProgress < 0.35 ? 10 : 11;
        alpha = koProgress < 0.65 ? 1 : Math.max(0, 1 - (koProgress - 0.65) / 0.35);
      } else if (isStaggerHit || isCutInHit || enemy.staggered) {
        frameIndex = pickCycle([10, 3], elapsed, 2.6, slotIdx);
      } else if (isAttacking || isCutInAttack) {
        if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.25)) {
          frameIndex = 8;
        } else if (isAttacking && attackProgress < 0.55) {
          frameIndex = 7;
        } else {
          frameIndex = attackProgress < 0.8 ? 9 : 2;
        }
        scaleXMul = 1.07;
        scaleYMul = 0.94;
      } else if (isBristling || activeIntent?.kind === 'bolster' || activeIntent?.kind === 'armor') {
        frameIndex = pickCycle([1, 1, 6, 8], elapsed, 3.0, slotIdx);
        energyPulse = 0.78;
      } else {
        const beatPos = reducedMotion ? 0 : (elapsed * 4.0 + slotIdx * 1.3) % 6;
        const beat = Math.floor(beatPos);
        const seq = [0, 0, 4, 5, 0, 1];
        frameIndex = seq[beat];
        if (!reducedMotion && beat === 3) {
          hoverOffsetYPx = -Math.sin((beatPos - 3) * Math.PI) * 18;
        }
      }
      break;
    }

    case 'headspace': {
      hoverOffsetYPx = isDead || reducedMotion ? 0 : -16 - Math.sin(elapsed * 2.8 + slotIdx * 1.4) * 8;
      if (isDead) {
        frameIndex = koProgress < 0.35 ? 10 : 11;
        alpha = koProgress < 0.65 ? 1 : Math.max(0, 1 - (koProgress - 0.65) / 0.35);
      } else if (isStaggerHit || isCutInHit || enemy.staggered) {
        frameIndex = pickCycle([10, 3], elapsed, 2.6, slotIdx);
        tiltRad = 0.12;
      } else if (isAttacking || isCutInAttack) {
        if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.28)) {
          frameIndex = activeIntent?.kind === 'heavy' ? 9 : 7;
        } else {
          frameIndex = activeIntent?.kind === 'heavy' ? 2 : 8;
        }
        tiltRad = -0.1;
        energyPulse = 0.9;
      } else if (isBristling || activeIntent?.kind === 'bolster' || activeIntent?.kind === 'charge') {
        frameIndex = pickCycle([7, 9, 6, 1], elapsed, 2.8, slotIdx);
        energyPulse = 0.75;
      } else {
        frameIndex = reducedMotion ? 0 : pickCycle([0, 4, 5, 4], elapsed, 2.4, slotIdx);
      }
      break;
    }

    case 'venus_99': {
      const shedded = (enemy.venusForm ?? 1) >= 2;
      if (shedded) {
        const hopFreq = (enemy.venusForm ?? 2) >= 3 ? 4.4 : 3.2;
        const bounce = reducedMotion ? 0 : Math.abs(Math.sin(elapsed * hopFreq + slotIdx * 1.4));
        hoverOffsetYPx = isDead || reducedMotion ? 0 : -Math.max(0, bounce - 0.18) * 15;
        if (isDead) {
          frameIndex = 9;
        } else if (isStaggerHit || isCutInHit || enemy.staggered) {
          frameIndex = 9;
          tiltRad = 0.16;
        } else if (isAttacking || isCutInAttack) {
          frameIndex = attackProgress < 0.12 ? 8 : attackProgress < 0.68 ? 9 : 8;
          tiltRad = -0.14;
          scaleXMul = 1.09;
          scaleYMul = 0.93;
        } else {
          frameIndex = (enemy.venusForm ?? 2) >= 3 && bounce > 0.62 ? 9 : 8;
          energyPulse = (enemy.venusForm ?? 2) >= 3 ? 0.85 : 0.45;
        }
      } else {
        if (isDead) {
          frameIndex = koProgress < 0.35 ? 7 : 11;
          alpha = koProgress < 0.65 ? 1 : Math.max(0, 1 - (koProgress - 0.65) / 0.35);
        } else if (isStaggerHit || isCutInHit || enemy.staggered) {
          frameIndex = 7;
        } else if (isAttacking || isCutInAttack) {
          if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.24)) {
            frameIndex = 2;
          } else if (isAttacking && attackProgress < 0.56) {
            frameIndex = 4;
          } else if (isAttacking && attackProgress < 0.8) {
            frameIndex = 6;
          } else {
            frameIndex = 10;
          }
          scaleXMul = 1.07;
          scaleYMul = 0.94;
        } else if (isBristling || activeIntent?.kind === 'charge') {
          frameIndex = pickCycle([2, 5, 3, 5], elapsed, 2.6, slotIdx);
          energyPulse = 0.7;
        } else {
          frameIndex = reducedMotion ? 0 : pickCycle([0, 1, 5, 1], elapsed, 2.4, slotIdx);
        }
      }
      break;
    }

    case 'cranium_bot': {
      const prone = Boolean(enemy.isProne) && !isDead;
      if (isDead) {
        frameIndex = koProgress < 0.3 ? 8 : 2;
        isNativePronePose = true;
      } else if (prone) {
        isNativePronePose = true;
        frameIndex = reducedMotion ? 2 : pickCycle([9, 10, 2, 10], elapsed, 4.8, slotIdx);
        tiltRad = reducedMotion ? 0 : Math.sin(elapsed * 8 + slotIdx) * 0.08;
      } else if (isStaggerHit || isCutInHit || enemy.staggered) {
        frameIndex = pickCycle([8, 4], elapsed, 2.5, slotIdx);
      } else if (isAttacking || isCutInAttack) {
        if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.28)) {
          frameIndex = 6;
        } else if (isAttacking && attackProgress < 0.65) {
          frameIndex = activeIntent?.kind === 'heavy' ? 1 : 7;
        } else {
          frameIndex = 11;
        }
        scaleXMul = 1.07;
        scaleYMul = 0.94;
      } else if (isBristling || activeIntent?.kind === 'charge' || activeIntent?.kind === 'bolster') {
        frameIndex = pickCycle([5, 6, 5, 1], elapsed, 2.6, slotIdx);
        energyPulse = 0.85;
      } else {
        frameIndex = reducedMotion ? 0 : pickCycle([0, 0, 4, 5], elapsed, 2.8, slotIdx);
      }
      break;
    }

    case 'chad_frame': {
      if (isDead) {
        frameIndex = koProgress < 0.35 ? 7 : 23;
        alpha = koProgress < 0.72 ? 1 : Math.max(0, 1 - (koProgress - 0.72) / 0.28);
      } else if (enemy.staggered) {
        frameIndex = pickCycle([6, 22, 6, 21], elapsed, 2.6, slotIdx);
        energyPulse = 0.3;
      } else if (isStaggerHit || isCutInHit) {
        frameIndex = anim && anim.staggerDuration > 0.38 ? 21 : 5;
      } else if (isAttacking || isCutInAttack) {
        const isHeavy = activeIntent?.kind === 'heavy' || activeIntent?.kind === 'charge';
        if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.22)) {
          frameIndex = isHeavy ? 15 : 14;
          scaleXMul = 0.94;
          scaleYMul = 1.07;
        } else if (isAttacking && attackProgress < 0.48) {
          frameIndex = isHeavy ? 17 : 16;
        } else if (isAttacking && attackProgress < 0.78) {
          frameIndex = isHeavy ? 18 : 19;
          scaleXMul = 1.1;
          scaleYMul = 0.9;
        } else {
          frameIndex = isHeavy ? 3 : 4;
        }
      } else if (isBristling || activeIntent?.kind === 'armor' || activeIntent?.kind === 'bolster') {
        frameIndex = pickCycle([1, 10, 11, 1], elapsed, 2.5, slotIdx);
        energyPulse = 0.75;
      } else if ((enemy.enrageAtkBonus ?? 0) > 0 || activeIntent?.kind === 'charge') {
        frameIndex = pickCycle([2, 20, 11, 12], elapsed, 3.4, slotIdx);
        energyPulse = 0.95;
      } else {
        frameIndex = reducedMotion ? 0 : pickCycle([0, 9, 1, 9, 10, 0], elapsed, 2.2, slotIdx);
      }
      break;
    }

    case 'lucian_boss': {
      const phase2 = (enemy.bossPhase ?? 1) >= 2;
      isOuroborosPhase2 = phase2;
      if (!phase2) {
        scaleBoost = 0.86;
        if (isDead) {
          frameIndex = koProgress < 0.45 ? 3 : 11;
        } else if (isStaggerHit || isCutInHit || enemy.staggered) {
          frameIndex = pickCycle([10, 3], elapsed, 2.5, slotIdx);
        } else if (isAttacking || isCutInAttack) {
          if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.28)) {
            frameIndex = 8;
          } else if (isAttacking && attackProgress < 0.66) {
            frameIndex = 9;
          } else {
            frameIndex = 2;
          }
        } else if (
          isBristling ||
          activeIntent?.kind === 'bolster' ||
          activeIntent?.kind === 'charge' ||
          activeIntent?.kind === 'armor'
        ) {
          frameIndex = pickCycle([6, 7, 5, 11], elapsed, 2.4, slotIdx);
          energyPulse = 0.8;
        } else {
          frameIndex = reducedMotion ? 0 : pickCycle([0, 4, 5, 4, 7], elapsed, 2.2, slotIdx);
        }
      } else {
        scaleBoost = 1.18;
        hoverOffsetYPx = isDead || reducedMotion ? 0 : -20 - Math.sin(elapsed * 2.4 + slotIdx) * 10;
        snakeRotationRad = reducedMotion ? 0 : elapsed * (isAttacking ? 2.4 : 0.85);
        energyPulse = 0.65 + 0.35 * Math.sin(elapsed * 4.2);
        if (isDead) {
          frameIndex = koProgress < 0.35 ? 22 : 23;
          alpha = koProgress < 0.72 ? 1 : Math.max(0, 1 - (koProgress - 0.72) / 0.28);
        } else if (isStaggerHit || isCutInHit || enemy.staggered) {
          frameIndex = pickCycle([22, 18], elapsed, 2.4, slotIdx);
        } else if (isAttacking || isCutInAttack) {
          if (poseOverride === 'windup' || (isAttacking && attackProgress < 0.26)) {
            frameIndex = activeIntent?.kind === 'heavy' ? 19 : 18;
          } else if (isAttacking && attackProgress < 0.65) {
            frameIndex = activeIntent?.kind === 'heavy' ? 20 : 21;
            scaleXMul = 1.09;
            scaleYMul = 0.93;
          } else {
            frameIndex = 18;
          }
        } else if (
          isBristling ||
          activeIntent?.kind === 'charge' ||
          activeIntent?.kind === 'bolster' ||
          activeIntent?.kind === 'leech'
        ) {
          frameIndex = pickCycle([17, 19, 17, 18], elapsed, 2.6, slotIdx);
          energyPulse = 1.0;
        } else {
          frameIndex = reducedMotion ? 16 : pickCycle([16, 17, 16, 18], elapsed, 2.2, slotIdx);
        }
      }
      break;
    }
  }

  const clampedIdx = Math.max(0, Math.min(frames.length - 1, frameIndex));
  return {
    frameIndex: clampedIdx,
    frame: frames[clampedIdx],
    alpha,
    hoverOffsetYPx,
    scaleBoost,
    scaleXMul,
    scaleYMul,
    tiltRad,
    isOuroborosPhase2,
    isNativePronePose,
    snakeRotationRad,
    energyPulse,
  };
}
