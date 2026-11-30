import test from 'node:test';
import assert from 'node:assert/strict';
import type { HeroAnimMode } from './heroAnimator';
import {
  DEFAULT_LEOPOLD_JUICE_CONFIG,
  createLeopoldJuiceState,
  resolveLeopoldCutInFrameIndex,
  stepLeopoldJuice,
  triggerLeopoldJuiceState,
} from './leopoldJuiceController';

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

test('leopoldJuiceController supports all 12 HeroAnimModes with crisp cuts and FourKnotSpine pinned feet', () => {
  for (const mode of ALL_MODES) {
    const state = createLeopoldJuiceState();
    triggerLeopoldJuiceState(state, mode);
    for (let i = 0; i < 12; i++) {
      const sample = stepLeopoldJuice(
        state,
        0.02,
        {
          isDead: mode === 'defeat',
          isVictory: mode === 'victory',
          hoveredColor: null,
          totalTime: 1.0 + i * 0.02,
        },
        DEFAULT_LEOPOLD_JUICE_CONFIG,
      );
      assert.equal(state.blendDuration, 0, `${mode} must keep blendDuration = 0`);
      assert.equal(sample.blendAlpha, 1, `${mode} must keep blendAlpha = 1`);
      assert.equal(sample.deform.feet.dx, 0, `${mode} feet.dx must remain 0`);
      assert.equal(sample.deform.feet.dy, 0, `${mode} feet.dy must remain 0`);
      assert.equal(sample.deform.feet.rotRad, 0, `${mode} feet.rotRad must remain 0`);
      assert.equal(sample.deform.feet.scaleX, 1, `${mode} feet.scaleX must remain 1`);
      if (mode === 'idle' || mode === 'idle1' || mode === 'idle2') {
        assert.deepEqual(
          sample.uvDistortAmp,
          [0, 0],
          `${mode} must keep u_uvDistort = [0, 0]`,
        );
      }
    }
  }
});

test('Split-Leg Flèche (dash_kick) visits F14, fires once, and excites Opera Top Hat spring', () => {
  const state = createLeopoldJuiceState();
  triggerLeopoldJuiceState(state, 'dash_kick');
  const seen = new Set<number>();
  let fired = 0;
  let maxHatDisp = 0;
  for (let i = 0; i < 42; i++) {
    const sample = stepLeopoldJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: i * 0.02,
    });
    seen.add(sample.frameIndex);
    if (sample.shouldEmitKickImpact) fired++;
    maxHatDisp = Math.max(maxHatDisp, Math.abs(state.hatOffsetX), Math.abs(state.hatOffsetY));
  }
  assert.ok(seen.has(8));
  assert.ok(seen.has(14));
  assert.equal(fired, 1);
  assert.ok(maxHatDisp > 1, 'Opera Top Hat spring should deflect during Flèche');
});

test('Grand Fleche (overdrive) visits F20..F23 and fires on F22', () => {
  const state = createLeopoldJuiceState();
  triggerLeopoldJuiceState(state, 'overdrive');
  const seen = new Set<number>();
  let fired = 0;
  for (let i = 0; i < 48; i++) {
    const sample = stepLeopoldJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: i * 0.02,
    });
    seen.add(sample.frameIndex);
    if (sample.shouldEmitKickImpact) fired++;
  }
  assert.ok(seen.has(20));
  assert.ok(seen.has(21));
  assert.ok(seen.has(22));
  assert.ok(seen.has(23));
  assert.equal(fired, 1);
});

test('Riposte (dodge) visits F18 -> F19 and emits counter-thrust shot on F19', () => {
  const state = createLeopoldJuiceState();
  triggerLeopoldJuiceState(state, 'dodge');
  const seen = new Set<number>();
  let shots = 0;
  for (let i = 0; i < 38; i++) {
    const sample = stepLeopoldJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: i * 0.02,
    });
    seen.add(sample.frameIndex);
    if (sample.shouldEmitShot) shots++;
  }
  assert.ok(seen.has(18));
  assert.ok(seen.has(19));
  assert.equal(shots, 1);
});

test('prefers-reduced-motion freezes ambient deform, springs, shear, and flashes, and dt = 0 is NaN-safe', () => {
  const state = createLeopoldJuiceState();
  triggerLeopoldJuiceState(state, 'hit');
  const sampleZero = stepLeopoldJuice(state, 0, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 1,
    reducedMotion: true,
  });
  assert.equal(Number.isNaN(sampleZero.springScaleX), false);
  assert.equal(sampleZero.springScaleX, 1);
  assert.equal(sampleZero.springScaleY, 1);
  assert.equal(sampleZero.shearXPx, 0);
  assert.equal(sampleZero.hopYPx, 0);
  assert.equal(sampleZero.rotationRad, 0);
  assert.equal(sampleZero.flashRgba, null);
  assert.deepEqual(sampleZero.uvDistortAmp, [0, 0]);
  assert.ok(sampleZero.deform.head.dx === 0);
});

test('resolveLeopoldCutInFrameIndex maps windup/impact_freeze poses and preserves dodge/victory/defeat', () => {
  const activeAttack = { active: true, poseOverride: 'attack_pose' } as const;
  const activeBrace = { active: true, poseOverride: 'brace_pose' } as const;
  const activeRecoil = { active: true, poseOverride: 'recoil_pose' } as const;

  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'windup', 'shoot', 0), 5);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'shoot', 0), 6);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'windup', 'dash_kick', 0), 11);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'dash_kick', 0), 14);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'windup', 'overdrive', 0), 20);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'overdrive', 0), 22);
  assert.equal(resolveLeopoldCutInFrameIndex(activeBrace as never, 'impact_freeze', 'guard', 0), 17);
  assert.equal(resolveLeopoldCutInFrameIndex(activeRecoil as never, 'impact_freeze', 'hit', 0), 24);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'dodge', 19), 19);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'victory', 31), 31);
  assert.equal(resolveLeopoldCutInFrameIndex(activeAttack as never, 'impact_freeze', 'defeat', 27), 27);
});
