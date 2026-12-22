import assert from 'node:assert/strict';
import test from 'node:test';
import type { EnemyUnit } from '../engine/types';
import {
  TRANSHUMAN_ARCHETYPES,
  TRANSHUMAN_CANONICAL_HEIGHT,
  TRANSHUMAN_CHAD_FRAMES,
  TRANSHUMAN_CRANIUM_FRAMES,
  TRANSHUMAN_HEADSPACE_FRAMES,
  TRANSHUMAN_LUCIAN_ALL_FRAMES,
  TRANSHUMAN_LUCIAN_P1_FRAMES,
  TRANSHUMAN_OUROBOROS_P2_FRAMES,
  TRANSHUMAN_VENUS_FRAMES,
  TRANSHUMAN_WIREHEAD_FRAMES,
  type TranshumanAnimInput,
  getTranshumanFrameDefs,
  isTranshumanArchetype,
  sampleTranshumanFrame,
} from './transhumanSpriteSheet';

function makeEnemy(overrides: Partial<EnemyUnit> & { archetype: EnemyUnit['archetype'] }): EnemyUnit {
  return {
    id: `enemy_${overrides.archetype}`,
    roleColor: 'blue',
    hp: 40,
    maxHp: 40,
    armor: 0,
    shieldPips: 0,
    maxShieldPips: 0,
    passive: 'none',
    intentCycle: [{ kind: 'attack', value: 8 }],
    currentIntentIndex: 0,
    ...overrides,
  };
}

function makeAnim(overrides: Partial<TranshumanAnimInput> = {}): TranshumanAnimInput {
  return {
    dead: false,
    koProgress: 0,
    staggerTimer: 0,
    staggerDuration: 0.4,
    attackAnimTimer: 0,
    attackAnimDuration: 0.5,
    bristleTimer: 0,
    lunge: 0,
    ...overrides,
  };
}

test('transhuman sprite sheet registry validates all 6 archetypes with 3x expanded 96 calibrated frames', () => {
  assert.equal(TRANSHUMAN_ARCHETYPES.length, 6);
  assert.equal(TRANSHUMAN_CANONICAL_HEIGHT, 342);
  assert.equal(isTranshumanArchetype('larva'), false);
  assert.equal(isTranshumanArchetype('boss'), false);

  let totalFrames = 0;
  for (const arch of TRANSHUMAN_ARCHETYPES) {
    assert.equal(isTranshumanArchetype(arch), true);
    const frames = getTranshumanFrameDefs(arch);
    totalFrames += frames.length;
    assert.ok(frames.length >= 12, `${arch} should have at least 12 frames`);
    for (const f of frames) {
      assert.ok(f.w === 320 && (f.h === 352 || f.h === 384), `${f.id} cell size valid (${f.w}x${f.h})`);
      assert.ok(f.anchorX > 80 && f.anchorX < f.w - 80, `${f.id} anchorX centered`);
      assert.ok(f.bottomY >= 310 && f.bottomY <= f.h, `${f.id} bottomY sole-locked`);
    }
  }
  assert.equal(TRANSHUMAN_WIREHEAD_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_HEADSPACE_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_VENUS_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_CRANIUM_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_CHAD_FRAMES.length, 24);
  assert.equal(TRANSHUMAN_LUCIAN_P1_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_OUROBOROS_P2_FRAMES.length, 12);
  assert.equal(TRANSHUMAN_LUCIAN_ALL_FRAMES.length, 24);
  assert.equal(totalFrames, 96);
});

test('venus_99 switches seamlessly from Form 1 intact multi-frame combos to Form 2/3 disembodied kicking legs', () => {
  const intactIdle = sampleTranshumanFrame(
    makeEnemy({ archetype: 'venus_99', venusForm: 1 }),
    makeAnim(),
    0.0,
    0,
  );
  assert.equal(intactIdle.frame.id, 'venus_idle');

  const intactSlash = sampleTranshumanFrame(
    makeEnemy({ archetype: 'venus_99', venusForm: 1 }),
    makeAnim({ attackAnimTimer: 0.25, attackAnimDuration: 0.5 }),
    0.5,
    0,
  );
  assert.equal(intactSlash.frame.id, 'venus_mega_slash');

  const shedIdle = sampleTranshumanFrame(
    makeEnemy({ archetype: 'venus_99', venusForm: 2 }),
    makeAnim(),
    0.5,
    0,
  );
  assert.equal(shedIdle.frame.id, 'venus_legs_idle');

  const shedKick = sampleTranshumanFrame(
    makeEnemy({ archetype: 'venus_99', venusForm: 3 }),
    makeAnim({ attackAnimTimer: 0.2, attackAnimDuration: 0.5 }),
    0.5,
    0,
  );
  assert.ok(
    shedKick.frame.id === 'venus_legs_stagger' || shedKick.frame.id === 'venus_legs_idle',
    `expected disembodied legs kick/idle frame, got ${shedKick.frame.id}`,
  );
});

test('cranium_bot switches into native upside-down prone turtle flail cycle when isProne is true', () => {
  const upright = sampleTranshumanFrame(
    makeEnemy({ archetype: 'cranium_bot', isProne: false }),
    makeAnim(),
    0.0,
    0,
  );
  assert.equal(upright.frame.id, 'cranium_idle');
  assert.equal(upright.isNativePronePose, false);

  const proneFrames = new Set<string>();
  for (let t = 0; t < 1.2; t += 0.08) {
    const prone = sampleTranshumanFrame(
      makeEnemy({ archetype: 'cranium_bot', isProne: true }),
      makeAnim(),
      t,
      0,
    );
    assert.equal(prone.isNativePronePose, true);
    proneFrames.add(prone.frame.id);
  }
  assert.ok(proneFrames.size >= 3, `expected multi-frame prone flail cycle, saw ${[...proneFrames]}`);
});

test('chad_frame drives multi-frame flex, heavy meteor/slam combo, stagger, and white-flag KO collapse', () => {
  const flex = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', intentCycle: [{ kind: 'armor', value: 12 }] }),
    makeAnim(),
    0.0,
    0,
  );
  assert.equal(flex.frame.id, 'chad_flex');

  const windup = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', intentCycle: [{ kind: 'heavy', value: 18 }] }),
    makeAnim({ attackAnimTimer: 0.45, attackAnimDuration: 0.5 }),
    0.2,
    0,
  );
  assert.equal(windup.frame.id, 'chad_meteor_leap');

  const slam = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', intentCycle: [{ kind: 'heavy', value: 18 }] }),
    makeAnim({ attackAnimTimer: 0.05, attackAnimDuration: 0.5 }),
    0.2,
    0,
  );
  assert.equal(slam.frame.id, 'chad_slam');

  const stagger = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', staggered: true }),
    makeAnim(),
    0.0,
    0,
  );
  assert.equal(stagger.frame.id, 'chad_stun');

  const koKneel = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', hp: 0 }),
    makeAnim({ dead: true, koProgress: 0.2 }),
    0.2,
    0,
  );
  assert.equal(koKneel.frame.id, 'chad_ko');
  assert.equal(koKneel.alpha, 1);

  const koFlat = sampleTranshumanFrame(
    makeEnemy({ archetype: 'chad_frame', hp: 0 }),
    makeAnim({ dead: true, koProgress: 0.5 }),
    0.2,
    0,
  );
  assert.equal(koFlat.frame.id, 'chad_white_flag_ko');
  assert.equal(koFlat.alpha, 1);
});

test('lucian_boss transitions from Phase 1 CEO (frames 0..11) to Phase 2 Ouroboros Brain (frames 12..23) with rotating snake ring', () => {
  const p1Idle = sampleTranshumanFrame(
    makeEnemy({ archetype: 'lucian_boss', bossPhase: 1 }),
    makeAnim(),
    0.0,
    0,
  );
  assert.equal(p1Idle.frame.id, 'lucian_p1_idle');
  assert.equal(p1Idle.isOuroborosPhase2, false);
  assert.equal(p1Idle.snakeRotationRad, 0);

  const p2Idle = sampleTranshumanFrame(
    makeEnemy({ archetype: 'lucian_boss', bossPhase: 2 }),
    makeAnim(),
    2.0,
    0,
  );
  assert.equal(p2Idle.isOuroborosPhase2, true);
  assert.ok(p2Idle.frameIndex >= 12 && p2Idle.frameIndex <= 23);
  assert.ok(p2Idle.scaleBoost > p1Idle.scaleBoost);
  assert.ok(p2Idle.snakeRotationRad > 0);

  const p2Reduced = sampleTranshumanFrame(
    makeEnemy({ archetype: 'lucian_boss', bossPhase: 2 }),
    makeAnim(),
    2.0,
    0,
    null,
    true,
  );
  assert.equal(p2Reduced.snakeRotationRad, 0);
  assert.equal(p2Reduced.hoverOffsetYPx, 0);
});
