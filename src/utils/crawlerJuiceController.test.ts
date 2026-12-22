import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCrawlerJuiceState,
  stepCrawlerJuice,
} from './crawlerJuiceController';
import type { CrawlerVariant } from './crawlerSpriteSheet';

const CRAWLER_VARIANTS: readonly CrawlerVariant[] = ['larva', 'skitter', 'stinger'];

test('all 3 crawler variants animate multi-frame idle, explosive parabolic pounce leap, pain, and 8-frame death', () => {
  for (const variant of CRAWLER_VARIANTS) {
    const state = createCrawlerJuiceState();
    const idleFrames = new Set<number>();
    let elapsed = 0;

    for (let i = 0; i < 60; i++) {
      elapsed += 1 / 60;
      const sample = stepCrawlerJuice(state, 1 / 60, elapsed, {
        variant,
        instanceIndex: 0,
      });
      assert.equal(sample.frameBlendAlpha, 1);
      assert.ok(sample.frameIndex >= 0 && sample.frameIndex <= 7, `${variant} idle uses frames 0..7`);
      idleFrames.add(sample.frameIndex);
    }
    assert.ok(idleFrames.size >= 3, `${variant} idle should cycle across >= 3 frames`);

    // Parabolic pounce attack through all 8 attack frames (4..11)
    const attackFrames = new Set<number>();
    let minHopY = 0;
    let maxForwardReach = 0;
    let sawImpact = false;
    const attackDur = 0.56;
    for (let i = 0; i < 34; i++) {
      const remaining = Math.max(0.001, attackDur - (i / 34) * attackDur);
      elapsed += 1 / 60;
      const sample = stepCrawlerJuice(state, 1 / 60, elapsed, {
        variant,
        attackAnimTimer: remaining,
        attackAnimDuration: attackDur,
      });
      attackFrames.add(sample.frameIndex);
      minHopY = Math.min(minHopY, sample.hopYPx);
      maxForwardReach = Math.max(maxForwardReach, -sample.offsetX);
      if (sample.pounceImpactTriggered) sawImpact = true;
    }
    assert.ok(attackFrames.size >= 5, `${variant} pounce should traverse >= 5 distinct frames (saw ${attackFrames.size})`);
    assert.ok(minHopY < -35, `${variant} pounce should leap dramatically airborne (${minHopY})`);
    assert.ok(maxForwardReach > 25, `${variant} pounce should lunge forward (${maxForwardReach})`);
    assert.equal(sawImpact, true, `${variant} pounce should fire impact trigger`);

    // Pain recoil (frames 8..11)
    elapsed += 1 / 60;
    const pain = stepCrawlerJuice(state, 1 / 60, elapsed, {
      variant,
      staggerTimer: 0.35,
      staggerDuration: 0.42,
    });
    assert.equal(pain.mode, 'pain');
    assert.ok(pain.frameIndex >= 8 && pain.frameIndex <= 11);

    // Death collapse (frames 8..15)
    const death = stepCrawlerJuice(state, 1 / 60, elapsed + 0.02, {
      variant,
      dead: true,
      koProgress: 0.5,
    });
    assert.equal(death.mode, 'death');
    assert.ok(death.frameIndex >= 8 && death.frameIndex <= 15);
  }
});

test('stepCrawlerJuice is finite on dt=0 and freezes springs/hops under reducedMotion', () => {
  const state = createCrawlerJuiceState();
  const s0 = stepCrawlerJuice(state, 0, 0, { variant: 'skitter' });
  assert.equal(s0.frameBlendAlpha, 1);
  assert.ok(Number.isFinite(s0.springScaleX) && Number.isFinite(s0.offsetX));

  const reduced = stepCrawlerJuice(state, 1 / 60, 1.4, {
    variant: 'stinger',
    attackAnimTimer: 0.28,
    attackAnimDuration: 0.56,
    reducedMotion: true,
  });
  assert.equal(reduced.springScaleX, 1);
  assert.equal(reduced.springScaleY, 1);
  assert.equal(reduced.offsetX, 0);
  assert.equal(reduced.hopYPx, 0);
  assert.equal(reduced.rotationRad, 0);
});

test('crawlers play multi-frame pounce animation during cut-in attack_pose and land grounded mandible bite at impact beat', () => {
  for (const variant of CRAWLER_VARIANTS) {
    const state = createCrawlerJuiceState();
    const frames = new Set<number>();
    const cutInDur = 0.81;
    let impactSample = stepCrawlerJuice(state, 0, 0, { variant });
    let elapsed = 0;

    for (let i = 0; i <= 48; i++) {
      const t = i / 60;
      const remaining = Math.max(0.001, cutInDur - t);
      elapsed += 1 / 60;
      const sample = stepCrawlerJuice(state, 1 / 60, elapsed, {
        variant,
        attackAnimTimer: remaining,
        attackAnimDuration: cutInDur,
        poseOverride: t < 0.15 ? 'windup' : 'attack_pose',
      });
      assert.equal(sample.facingScale, 1, `${variant} must stay hero-facing (+1)`);
      frames.add(sample.frameIndex);
      if (Math.abs(t - 0.15) < 0.01) {
        impactSample = sample;
      }
    }

    assert.ok(frames.size >= 5, `${variant} cut-in should animate >= 5 frames instead of freezing (saw ${frames.size})`);
    assert.equal(impactSample.frameIndex, 5, `${variant} should land mandible-bite frame 5 at cut-in impact`);
    assert.equal(impactSample.hopYPx, 0, `${variant} should be grounded on contact at cut-in impact`);
  }
});

