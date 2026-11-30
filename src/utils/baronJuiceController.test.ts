import test from 'node:test';
import assert from 'node:assert/strict';
import type { HeroAnimMode } from './heroAnimator';
import {
  DEFAULT_BARON_JUICE_CONFIG,
  createBaronJuiceState,
  resolveBaronCutInFrameIndex,
  stepBaronJuice,
  triggerBaronJuiceState,
} from './baronJuiceController';

const ALL_MODES: readonly HeroAnimMode[] = [
  'idle',
  'idle1',
  'idle2',
  'shoot',
  'dash_kick',
  'overdrive',
  'guard',
  'dodge',
  'upgrade',
  'hit',
  'defeat',
  'victory',
];

test('baronJuiceController enforces blendDuration = 0, pinned feet, and zero idle/locomotion UV distort across all 12 modes', () => {
  for (const mode of ALL_MODES) {
    const state = createBaronJuiceState();
    triggerBaronJuiceState(state, mode);
    for (let i = 0; i < 12; i++) {
      const sample = stepBaronJuice(
        state,
        0.02,
        {
          isDead: mode === 'defeat',
          isVictory: mode === 'victory',
          hoveredColor: null,
          totalTime: 1.0 + i * 0.02,
        },
        DEFAULT_BARON_JUICE_CONFIG,
      );
      assert.equal(state.blendDuration, 0, `${mode} must keep blendDuration = 0`);
      assert.equal(sample.blendAlpha, 1, `${mode} must keep blendAlpha = 1`);
      assert.equal(sample.deform.feet.dx, 0, `${mode} feet.dx must stay 0`);
      assert.equal(sample.deform.feet.dy, 0, `${mode} feet.dy must stay 0`);
      assert.equal(sample.deform.feet.rotRad, 0, `${mode} feet.rotRad must stay 0`);
      assert.equal(sample.deform.feet.scaleX, 1, `${mode} feet.scaleX must stay 1`);
      if (mode === 'idle' || mode === 'idle1' || mode === 'idle2' || mode === 'dodge') {
        assert.deepEqual(sample.uvDistortAmp, [0, 0], `${mode} must keep u_uvDistort = [0, 0]`);
      }
    }
  }
});

test('baronJuiceController switches idle to F3-F5 high-tension snarl when leashTension > 0', () => {
  const state = createBaronJuiceState();
  const seen = new Set<number>();
  for (let i = 0; i < 30; i++) {
    const s = stepBaronJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: i * 0.09,
      leashTension: 2,
    });
    seen.add(s.frameIndex);
    assert.deepEqual(s.uvDistortAmp, [0, 0]);
  }
  assert.ok(seen.has(3) && seen.has(4) && seen.has(5), 'expected F3, F4, F5 snarl frames');
});

test('Baron Unleashed Maul (dash_kick) lunges through F9-F11 and triggers Spectral-Jaw Chomp on F10', () => {
  const state = createBaronJuiceState();
  triggerBaronJuiceState(state, 'dash_kick');
  let sawChomp = false;
  let maxProgress = 0;
  for (let i = 0; i < 42; i++) {
    const s = stepBaronJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1.0 + i * 0.02,
    });
    maxProgress = Math.max(maxProgress, s.xProgress);
    if (s.shouldEmitKickImpact) {
      assert.equal(s.frameIndex, 10);
      assert.equal(s.spectralChompIntensity, 1.0);
      sawChomp = true;
    }
  }
  assert.ok(sawChomp, 'expected Spectral-Jaw Chomp impact on F10');
  assert.ok(maxProgress > 0.85, `expected forward lunge xProgress > 0.85, got ${maxProgress}`);
});

test('Baron guard/hit/defeat/victory frames and cut-in overrides match spec', () => {
  const stepOne = (mode: HeroAnimMode) => {
    const st = createBaronJuiceState();
    triggerBaronJuiceState(st, mode);
    return stepBaronJuice(st, 0.02, {
      isDead: mode === 'defeat',
      isVictory: mode === 'victory',
      hoveredColor: null,
      totalTime: 1.0,
    }).frameIndex;
  };
  assert.equal(stepOne('guard'), 12);
  assert.equal(stepOne('hit'), 13);
  assert.equal(stepOne('defeat'), 14);
  assert.equal(stepOne('victory'), 15);

  assert.equal(
    resolveBaronCutInFrameIndex(
      { active: true, poseOverride: 'attack_pose' } as never,
      'impact_freeze',
      'dash_kick',
      0,
    ),
    10,
  );
  assert.equal(
    resolveBaronCutInFrameIndex(
      { active: true, poseOverride: 'brace_pose' } as never,
      'impact_freeze',
      'idle',
      0,
    ),
    12,
  );
  assert.equal(
    resolveBaronCutInFrameIndex(
      { active: true, poseOverride: 'recoil_pose' } as never,
      'impact_freeze',
      'idle',
      0,
    ),
    13,
  );
});
