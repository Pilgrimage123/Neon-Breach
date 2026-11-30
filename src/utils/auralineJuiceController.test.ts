import test from 'node:test';
import assert from 'node:assert/strict';
import type { HeroAnimMode } from './heroAnimator';
import {
  DEFAULT_AURALINE_JUICE_CONFIG,
  createAuralineJuiceState,
  resolveAuralineCutInFrameIndex,
  stepAuralineJuice,
  triggerAuralineJuiceState,
} from './auralineJuiceController';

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

test('auralineJuiceController supports all 12 HeroAnimModes with crisp cuts (blendDuration = 0) and rock-solid planted feet', () => {
  for (const mode of ALL_MODES) {
    const state = createAuralineJuiceState();
    triggerAuralineJuiceState(state, mode);
    for (let i = 0; i < 12; i++) {
      const sample = stepAuralineJuice(
        state,
        0.02,
        {
          isDead: mode === 'defeat',
          isVictory: mode === 'victory',
          hoveredColor: null,
          totalTime: 1.0 + i * 0.02,
        },
        DEFAULT_AURALINE_JUICE_CONFIG,
      );
      assert.equal(state.blendDuration, 0, `${mode} must keep blendDuration = 0`);
      assert.equal(sample.blendAlpha, 1, `${mode} must keep blendAlpha = 1`);
      assert.equal(sample.xProgress, 0, `${mode} must keep boots planted at xProgress = 0`);
      assert.equal(sample.hopYPx, 0, `${mode} must keep grounded hopYPx = 0`);
      assert.equal(sample.rotationRad, 0, `${mode} must keep rigid rotationRad = 0 so boots stay flat`);
      assert.equal(sample.deform.feet.dx, 0, `${mode} feet.dx must remain 0`);
      assert.equal(sample.deform.feet.dy, 0, `${mode} feet.dy must remain 0`);
      assert.equal(sample.deform.feet.rotRad, 0, `${mode} feet.rotRad must remain 0`);
      assert.equal(sample.deform.feet.scaleX, 1, `${mode} feet.scaleX must remain 1`);
    }
  }
});

test('Artillery Surge Blast (dash_kick) transitions F6 -> F7 -> F8 while 100% planted and excites symplectic pouf spring overshoot', () => {
  const state = createAuralineJuiceState();
  triggerAuralineJuiceState(state, 'dash_kick');
  const seenFrames: number[] = [];
  let emittedShotOnF7 = false;
  let peakHeadShiftAbs = 0;
  let minPoufX = Infinity;
  let maxPoufX = -Infinity;
  let minPoufY = Infinity;
  let maxPoufY = -Infinity;

  for (let i = 0; i < 48; i++) {
    const s = stepAuralineJuice(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1.0 + i * 0.02,
    });
    assert.equal(s.xProgress, 0, 'Artillery Surge Blast must stay planted at xProgress = 0');
    assert.equal(s.hopYPx, 0, 'Artillery Surge Blast must stay grounded at hopYPx = 0');
    assert.equal(s.deform.feet.dx, 0, 'feet knot must stay pinned at 0');
    assert.equal(s.deform.feet.dy, 0, 'feet knot must stay pinned at 0');
    peakHeadShiftAbs = Math.max(peakHeadShiftAbs, Math.abs(s.deform.head.dx));
    minPoufX = Math.min(minPoufX, state.poufOffsetX);
    maxPoufX = Math.max(maxPoufX, state.poufOffsetX);
    minPoufY = Math.min(minPoufY, state.poufOffsetY);
    maxPoufY = Math.max(maxPoufY, state.poufOffsetY);
    if (!seenFrames.includes(s.frameIndex)) {
      seenFrames.push(s.frameIndex);
    }
    if (s.shouldEmitShot) {
      assert.equal(s.frameIndex, 7, 'Artillery Surge Blast shot must emit on F7');
      assert.ok(s.surgeBlastIntensity > 0.9, 'surgeBlastIntensity must peak on F7');
      emittedShotOnF7 = true;
    }
  }
  assert.ok(emittedShotOnF7, 'Expected shot emission on F7');
  assert.ok(peakHeadShiftAbs > 12, `Expected expressive pouf head-knot recoil whip (>12px), got ${peakHeadShiftAbs}`);
  assert.ok(minPoufX < -6 && maxPoufX > 2, `Expected damped symplectic X overshoot, got [${minPoufX}, ${maxPoufX}]`);
  assert.ok(maxPoufY > 2 && minPoufY < -1, `Expected lively vertical pouf bounce overshoot, got [${minPoufY}, ${maxPoufY}]`);
  assert.deepEqual(seenFrames.slice(0, 3), [6, 7, 8]);
});

test('Primary scattergun (shoot) and hit modes excite expressive symplectic pouf bounce with cyan muzzle flash and zero boot slide', () => {
  const shootState = createAuralineJuiceState();
  triggerAuralineJuiceState(shootState, 'shoot');
  let sawCyanFlash = false;
  let shootMinPoufX = 0;
  let shootMaxPoufX = 0;
  for (let i = 0; i < 36; i++) {
    const s = stepAuralineJuice(shootState, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1.0 + i * 0.02,
    });
    assert.equal(s.xProgress, 0);
    assert.equal(s.deform.feet.dx, 0);
    if (s.flashRgba && s.flashRgba[2] > 0.9 && s.flashRgba[3] > 0.1) {
      sawCyanFlash = true;
    }
    shootMinPoufX = Math.min(shootMinPoufX, shootState.poufOffsetX);
    shootMaxPoufX = Math.max(shootMaxPoufX, shootState.poufOffsetX);
  }
  assert.ok(sawCyanFlash, 'Expected high-voltage cyan muzzle flash during scattergun shoot');
  assert.ok(shootMinPoufX < -5 && shootMaxPoufX > 1, `Expected symplectic pouf whip on shoot, got [${shootMinPoufX}, ${shootMaxPoufX}]`);

  const hitState = createAuralineJuiceState();
  triggerAuralineJuiceState(hitState, 'hit');
  let hitMinPoufX = 0;
  let hitMaxPoufX = 0;
  for (let i = 0; i < 36; i++) {
    const s = stepAuralineJuice(hitState, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 2.0 + i * 0.02,
    });
    assert.equal(s.xProgress, 0, 'hit mode must keep boots rock-solid planted at xProgress = 0');
    assert.equal(s.deform.feet.dx, 0);
    hitMinPoufX = Math.min(hitMinPoufX, hitState.poufOffsetX);
    hitMaxPoufX = Math.max(hitMaxPoufX, hitState.poufOffsetX);
  }
  assert.ok(hitMinPoufX < -8 && hitMaxPoufX > 2, `Expected damped pouf rebound on hit, got [${hitMinPoufX}, ${hitMaxPoufX}]`);
});

test('dt = 0 hitstop tick and prefers-reduced-motion produce finite transforms and freeze procedural body + pouf springs', () => {
  const state = createAuralineJuiceState();
  triggerAuralineJuiceState(state, 'dash_kick');
  const hitstopSample = stepAuralineJuice(state, 0, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 1.0,
  });
  assert.ok(Number.isFinite(hitstopSample.springScaleX));
  assert.ok(Number.isFinite(hitstopSample.springScaleY));
  assert.ok(Number.isFinite(hitstopSample.shearXPx));
  assert.ok(Number.isFinite(state.poufOffsetX));
  assert.ok(Number.isFinite(state.poufOffsetY));
  assert.ok(Number.isFinite(state.poufRotRad));
  assert.equal(hitstopSample.blendAlpha, 1);

  const rmSample = stepAuralineJuice(state, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 2.5,
    reducedMotion: true,
  });
  assert.equal(rmSample.springScaleX, 1);
  assert.equal(rmSample.springScaleY, 1);
  assert.equal(state.poufOffsetX, 0);
  assert.equal(state.poufOffsetY, 0);
  assert.equal(state.poufRotRad, 0);
  assert.equal(rmSample.shearXPx, 0);
  assert.equal(rmSample.flashRgba, null);
  assert.deepEqual(rmSample.uvDistortAmp, [0, 0]);
});

test('resolveAuralineCutInFrameIndex maps Artillery Surge Blast, Sovereign Broadside, Aegis brace, and recoil poses to F0..F15', () => {
  const activeCutIn = {
    active: true,
    role: 'attacker' as const,
    poseOverride: 'attack_pose' as const,
    isMeleeClash: false,
    clashSlideX: 0,
    knockbackX: 0,
    scaleX: 1,
    scaleY: 1,
    leanRad: 0,
    drawPriority: 1,
    tintRgba: [1, 1, 1, 1] as [number, number, number, number],
    flashRgba: null,
  };
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'windup', 'dash_kick', 0), 6);
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'impact_freeze', 'dash_kick', 0), 7);
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'windup', 'overdrive', 0), 11);
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'impact_freeze', 'overdrive', 0), 7);
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'windup', 'shoot', 0), 4);
  assert.equal(resolveAuralineCutInFrameIndex(activeCutIn, 'impact_freeze', 'shoot', 0), 5);
  assert.equal(resolveAuralineCutInFrameIndex({ ...activeCutIn, poseOverride: 'brace_pose' }, 'impact_freeze', 'idle', 0), 9);
  assert.equal(resolveAuralineCutInFrameIndex({ ...activeCutIn, poseOverride: 'recoil_pose' }, 'impact_freeze', 'idle', 0), 12);
});
