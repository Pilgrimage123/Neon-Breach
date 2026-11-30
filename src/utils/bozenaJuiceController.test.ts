import test from 'node:test';
import assert from 'node:assert/strict';
import type { HeroAnimMode } from './heroAnimator';
import {
  DEFAULT_BOZENA_JUICE_CONFIG,
  createBozenaJuiceState,
  resolveBozenaCutInFrameIndex,
  stepBozenaJuice,
  triggerBozenaJuiceState,
} from './bozenaJuiceController';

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

test('bozenaJuiceController enforces blendDuration = 0, pinned feet, and zero idle/locomotion UV distort across all 12 modes', () => {
  for (const mode of ALL_MODES) {
    const state = createBozenaJuiceState();
    triggerBozenaJuiceState(state, mode);
    for (let i = 0; i < 12; i++) {
      const sample = stepBozenaJuice(
        state,
        0.02,
        {
          isDead: mode === 'defeat',
          isVictory: mode === 'victory',
          hoveredColor: null,
          totalTime: 1.0 + i * 0.02,
        },
        DEFAULT_BOZENA_JUICE_CONFIG,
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

test('bozenaJuiceController switches idle to F16-F17 high-tension brace when leashTension > 0', () => {
  const state = createBozenaJuiceState();
  const seen = new Set<number>();
  for (let i = 0; i < 30; i++) {
    const s = stepBozenaJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: i * 0.05,
      leashTension: 3,
    });
    seen.add(s.frameIndex);
    assert.deepEqual(s.uvDistortAmp, [0, 0]);
  }
  assert.ok(seen.has(16) && seen.has(17), 'expected F16 and F17 during tension brace');
});

test('Unleashed Maul (dash_kick) hits F11 45° leash-yank splice and Grand Verdict (overdrive) hits F21', () => {
  const maulState = createBozenaJuiceState();
  triggerBozenaJuiceState(maulState, 'dash_kick');
  let sawYank = false;
  for (let i = 0; i < 42; i++) {
    const s = stepBozenaJuice(maulState, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1.0 + i * 0.02,
    });
    if (s.shouldEmitKickImpact) {
      assert.equal(s.frameIndex, 11);
      assert.equal(s.leashYankIntensity, 1.0);
      sawYank = true;
    }
  }
  assert.ok(sawYank, 'expected F11 leash-yank impact');

  const odState = createBozenaJuiceState();
  triggerBozenaJuiceState(odState, 'overdrive');
  let sawVerdict = false;
  for (let i = 0; i < 46; i++) {
    const s = stepBozenaJuice(odState, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1.0 + i * 0.02,
    });
    if (s.shouldEmitShot) {
      assert.equal(s.frameIndex, 21);
      assert.equal(s.grandVerdictIntensity, 1.0);
      sawVerdict = true;
    }
  }
  assert.ok(sawVerdict, 'expected F21 Grand Verdict flourish');
});

test('resolveBozenaCutInFrameIndex and reducedMotion behave cleanly', () => {
  assert.equal(
    resolveBozenaCutInFrameIndex(
      { active: true, poseOverride: 'attack_pose' } as never,
      'windup',
      'shoot',
      0,
    ),
    6,
  );
  assert.equal(
    resolveBozenaCutInFrameIndex(
      { active: true, poseOverride: 'attack_pose' } as never,
      'impact_freeze',
      'dash_kick',
      0,
    ),
    11,
  );
  assert.equal(
    resolveBozenaCutInFrameIndex(
      { active: true, poseOverride: 'brace_pose' } as never,
      'impact_freeze',
      'idle',
      0,
    ),
    13,
  );
  assert.equal(
    resolveBozenaCutInFrameIndex(
      { active: true, poseOverride: 'recoil_pose' } as never,
      'impact_freeze',
      'idle',
      0,
    ),
    14,
  );

  const rmState = createBozenaJuiceState();
  const s = stepBozenaJuice(rmState, 0.02, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 2.5,
    leashTension: 2,
    reducedMotion: true,
  });
  assert.equal(s.frameIndex, 16);
  assert.equal(s.deform.head.dx, 0);
  assert.equal(s.deform.waist.dx, 0);
  assert.equal(s.springScaleX, 1);
  assert.equal(s.springScaleY, 1);
});
