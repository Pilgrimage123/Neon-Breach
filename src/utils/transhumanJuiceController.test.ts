import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTranshumanJuiceState,
  stepTranshumanJuice,
} from './transhumanJuiceController';
import {
  TRANSHUMAN_ARCHETYPES,
  getTranshumanFrameDefs,
} from './transhumanSpriteSheet';

test('all 6 Transhuman archetypes cycle multiple distinct idle frames and explosive multi-frame attack combos with crisp cuts', () => {
  for (const arch of TRANSHUMAN_ARCHETYPES) {
    const state = createTranshumanJuiceState();
    const idleFrames = new Set<number>();
    let elapsed = 0;
    for (let i = 0; i < 90; i++) {
      elapsed += 1 / 60;
      const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
        archetype: arch,
        hp: 80,
        armor: 0,
        instanceIndex: 0,
      });
      assert.equal(sample.frameBlendAlpha, 1, `${arch} must enforce crisp-cut frameBlendAlpha === 1`);
      assert.ok(
        sample.frameIndex >= 0 && sample.frameIndex < getTranshumanFrameDefs(arch).length,
        `${arch} frameIndex in bounds`,
      );
      assert.ok(Number.isFinite(sample.springScaleX) && Number.isFinite(sample.offsetX));
      idleFrames.add(sample.frameIndex);
    }
    assert.ok(
      idleFrames.size >= 3,
      `${arch} idle should animate through at least 3 distinct frames (saw ${idleFrames.size})`,
    );

    // Trigger an explosive multi-stage attack combo and verify leap/lunge/impact + spring response
    const attackFrames = new Set<number>();
    let sawImpact = false;
    let maxForwardReach = 0;
    let maxSpringStretch = 0;
    const attackDur = 0.6;
    for (let i = 0; i < 36; i++) {
      const remaining = Math.max(0.001, attackDur - (i / 36) * attackDur);
      elapsed += 1 / 60;
      const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
        archetype: arch,
        hp: 80,
        armor: 0,
        attackAnimTimer: remaining,
        attackAnimDuration: attackDur,
        activeIntentKind: 'heavy',
        instanceIndex: 0,
      });
      attackFrames.add(sample.frameIndex);
      if (sample.impactTriggered || sample.seismicImpactTriggered) sawImpact = true;
      maxForwardReach = Math.max(maxForwardReach, Math.abs(sample.offsetX));
      maxSpringStretch = Math.max(
        maxSpringStretch,
        Math.abs(sample.springScaleX - 1),
        Math.abs(sample.springScaleY - 1),
      );
    }
    assert.ok(
      attackFrames.size >= 3,
      `${arch} attack combo should traverse >= 3 distinct frames (saw ${attackFrames.size})`,
    );
    assert.equal(sawImpact, true, `${arch} attack should fire impact trigger`);
    assert.ok(maxForwardReach > 18, `${arch} attack should drive dramatic horizontal motion (${maxForwardReach})`);
    assert.ok(maxSpringStretch > 0.06, `${arch} should produce spring squash/stretch (${maxSpringStretch})`);
  }
});

test('cranium_bot executes frantic upside-down prone flail and acrobatic thruster kip-up when standing back up', () => {
  const state = createTranshumanJuiceState();
  const proneFrames = new Set<number>();
  let elapsed = 0;
  for (let i = 0; i < 45; i++) {
    elapsed += 1 / 60;
    const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
      archetype: 'cranium_bot',
      hp: 40,
      armor: 0,
      isProne: true,
    });
    assert.equal(sample.mode, 'prone');
    assert.equal(sample.isNativePronePose, true);
    proneFrames.add(sample.frameIndex);
  }
  assert.ok(proneFrames.size >= 2, 'cranium_bot prone should flail across multiple frames');

  // Stand back up -> triggers acrobatic kip-up burst with airborne hop!
  let sawKipUp = false;
  let minHopY = 0;
  for (let i = 0; i < 30; i++) {
    elapsed += 1 / 60;
    const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
      archetype: 'cranium_bot',
      hp: 40,
      armor: 0,
      isProne: false,
    });
    if (sample.mode === 'kipup') sawKipUp = true;
    minHopY = Math.min(minHopY, sample.hopYPx);
  }
  assert.equal(sawKipUp, true, 'standing up from prone should enter kipup mode');
  assert.ok(minHopY < -20, `kipup should launch airborne (hopYPx=${minHopY})`);
});

test('venus_99 Form 2/3 triggers 2.5D tornado spin-flip returning cleanly to +1 facingScale', () => {
  const state = createTranshumanJuiceState();
  let elapsed = 0;
  let sawNegativeFacing = false;
  for (let i = 0; i < 40; i++) {
    elapsed += 1 / 60;
    const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
      archetype: 'venus_99',
      hp: 30,
      armor: 0,
      venusForm: 3,
      attackAnimTimer: i < 30 ? 0.5 - i * (1 / 60) : 0,
      attackAnimDuration: 0.5,
    });
    if (sample.facingScale < 0) sawNegativeFacing = true;
    assert.ok(Math.abs(sample.facingScale) >= 0.06, 'facingScale clamped away from zero singularity');
  }
  assert.equal(sawNegativeFacing, true, 'Form 3 kick attack should perform 2.5D tornado spin-flip');

  // Settle after spin finishes -> must return cleanly to +1 (native left-facing)
  let settledFacing = 0;
  for (let i = 0; i < 20; i++) {
    elapsed += 1 / 60;
    const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
      archetype: 'venus_99',
      hp: 30,
      armor: 0,
      venusForm: 3,
    });
    settledFacing = sample.facingScale;
  }
  assert.equal(settledFacing, 1, 'facingScale must return cleanly to +1 after tornado spin');
});

test('lucian_boss triggers emerald shell-shatter P1->P2 transformation and accelerates Ouroboros orbital snake ring', () => {
  const state = createTranshumanJuiceState();
  let elapsed = 0;
  stepTranshumanJuice(state, 1 / 60, elapsed, {
    archetype: 'lucian_boss',
    hp: 90,
    armor: 10,
    bossPhase: 1,
  });

  elapsed += 1 / 60;
  const burst = stepTranshumanJuice(state, 1 / 60, elapsed, {
    archetype: 'lucian_boss',
    hp: 60,
    armor: 0,
    bossPhase: 2,
  });
  assert.equal(burst.phaseTransformTriggered, true, 'P1->P2 transition must trigger phaseTransformTriggered');
  assert.equal(burst.mode, 'transform');

  let prevSnake = burst.snakeRotationRad;
  let sawPhase2Idle = false;
  for (let i = 0; i < 55; i++) {
    elapsed += 1 / 60;
    const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
      archetype: 'lucian_boss',
      hp: 60,
      armor: 0,
      bossPhase: 2,
    });
    assert.ok(sample.snakeRotationRad >= prevSnake, 'Ouroboros ring should rotate continuously in P2');
    prevSnake = sample.snakeRotationRad;
    if (sample.mode === 'idle' && sample.isOuroborosPhase2) sawPhase2Idle = true;
  }
  assert.equal(sawPhase2Idle, true);
  assert.ok(prevSnake > 0.8, 'Ouroboros ring should advance noticeably');
});

test('stepTranshumanJuice is finite on dt=0 and cleanly freezes procedural motion under reducedMotion', () => {
  const state = createTranshumanJuiceState();
  const s0 = stepTranshumanJuice(state, 0, 0, {
    archetype: 'chad_frame',
    hp: 100,
    armor: 10,
  });
  assert.equal(s0.frameBlendAlpha, 1);
  assert.ok(Number.isFinite(s0.springScaleX) && Number.isFinite(s0.offsetX));

  const reduced = stepTranshumanJuice(state, 1 / 60, 2.5, {
    archetype: 'lucian_boss',
    hp: 60,
    armor: 0,
    bossPhase: 2,
    reducedMotion: true,
  });
  assert.equal(reduced.springScaleX, 1);
  assert.equal(reduced.springScaleY, 1);
  assert.equal(reduced.offsetX, 0);
  assert.equal(reduced.hopYPx, 0);
  assert.equal(reduced.hoverOffsetYPx, 0);
  assert.equal(reduced.rotationRad, 0);
  assert.equal(reduced.snakeRotationRad, 0);
});

test('all 6 Transhumans stay strictly hero-facing (+1) during cut-ins and land grounded strike-apex frames at the impact beat', () => {
  const expectedMeleeApexFrames: Record<string, readonly number[]> = {
    wirehead: [9],
    venus_99: [6, 9],
    cranium_bot: [1, 6],
    chad_frame: [4, 18],
    lucian_boss: [9, 20, 21],
  };

  for (const arch of TRANSHUMAN_ARCHETYPES) {
    const state = createTranshumanJuiceState();
    const cutInDur = arch === 'headspace' ? 1.03 : 0.81;
    const impactTime = arch === 'headspace' ? 0.37 : 0.15;
    let elapsed = 0;
    let impactSample = stepTranshumanJuice(state, 0, 0, {
      archetype: arch,
      hp: 80,
      armor: 0,
    });

    const totalSteps = Math.round(cutInDur * 60);
    for (let i = 0; i <= totalSteps; i++) {
      const t = i / 60;
      const remaining = Math.max(0.001, cutInDur - t);
      elapsed += 1 / 60;
      const sample = stepTranshumanJuice(state, 1 / 60, elapsed, {
        archetype: arch,
        hp: 80,
        armor: 0,
        venusForm: arch === 'venus_99' ? 2 : undefined,
        attackAnimTimer: remaining,
        attackAnimDuration: cutInDur,
        activeIntentKind: 'heavy',
        poseOverride: t < impactTime ? 'windup' : 'attack_pose',
      });
      assert.equal(
        sample.facingScale,
        1,
        `${arch} must remain hero-facing (+1) throughout cut-in (t=${t.toFixed(2)}, got ${sample.facingScale})`,
      );
      if (Math.abs(t - impactTime) < 0.01) {
        impactSample = sample;
      }
    }

    if (arch === 'headspace') {
      assert.equal(impactSample.frameIndex, 2, 'headspace must be in visor laser blast frame 2 at ranged impact');
    } else {
      assert.ok(
        expectedMeleeApexFrames[arch].includes(impactSample.frameIndex),
        `${arch} should be on its signature strike-apex frame at impact (got frame ${impactSample.frameIndex})`,
      );
    }

    if (arch === 'chad_frame' || arch === 'wirehead' || arch === 'cranium_bot') {
      assert.equal(
        impactSample.hopYPx,
        0,
        `${arch} must be grounded on contact at impact beat (got hopYPx=${impactSample.hopYPx})`,
      );
    }
  }
});

test('wirehead idle hops phase-lock to frame 5, chad_frame stays hero-facing, and lucian P2 avoids skull-strobe frames', () => {
  // Wirehead grounded vs airborne sync
  const whState = createTranshumanJuiceState();
  let t = 0;
  let sawGroundedZero = false;
  let sawAirborneHop = false;
  for (let i = 0; i < 120; i++) {
    t += 1 / 60;
    const s = stepTranshumanJuice(whState, 1 / 60, t, {
      archetype: 'wirehead',
      hp: 40,
      armor: 0,
    });
    if (s.frameIndex !== 5) {
      assert.equal(s.hopYPx, 0, `wirehead frame ${s.frameIndex} must have grounded hopYPx=0`);
      sawGroundedZero = true;
    } else if (s.hopYPx < -1) {
      sawAirborneHop = true;
    }
  }
  assert.equal(sawGroundedZero, true);
  assert.equal(sawAirborneHop, true);

  // Chadframe stays hero-facing (+1) across idle, bolster, and stagger
  const chadState = createTranshumanJuiceState();
  t = 0;
  for (let i = 0; i < 120; i++) {
    t += 1 / 60;
    const s = stepTranshumanJuice(chadState, 1 / 60, t, {
      archetype: 'chad_frame',
      hp: 90,
      armor: 10,
      bristleTimer: i >= 20 && i < 40 ? 0.3 : 0,
      staggerTimer: i >= 60 && i < 75 ? 0.25 : 0,
      staggerDuration: 0.3,
    });
    assert.equal(s.facingScale, 1, 'chad_frame must remain hero-facing (+1) across idle/bolster/pain');
  }

  // Lucian Phase 2 stays cohesive (avoids skull-jaw strobe frames 12..15 in idle/bolster/pain)
  const lucState = createTranshumanJuiceState();
  t = 0;
  for (let i = 0; i < 120; i++) {
    t += 1 / 60;
    const s = stepTranshumanJuice(lucState, 1 / 60, t, {
      archetype: 'lucian_boss',
      hp: 60,
      armor: 0,
      bossPhase: 2,
    });
    if (s.mode === 'idle' || s.mode === 'bolster' || s.mode === 'pain') {
      assert.ok(
        s.frameIndex >= 16 && s.frameIndex <= 23,
        `lucian P2 ${s.mode} should stay in cohesive Cyber-Brain frames 16..23 (got ${s.frameIndex})`,
      );
    }
  }
});


