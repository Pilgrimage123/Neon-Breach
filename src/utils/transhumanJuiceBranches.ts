import {
  type TranshumanCombatSyncInput,
  type TranshumanEvalCtx,
  type TranshumanJuiceConfig,
  type TranshumanJuiceState,
  applyTranshumanSquash,
} from './transhumanJuiceState';

function pickSeq(seq: readonly number[], elapsed: number, fps: number, phaseOffset: number): number {
  const slot = Math.floor(Math.max(0, elapsed * fps + phaseOffset)) % seq.length;
  return seq[slot];
}

function easeOutSine(t: number): number {
  return Math.sin(Math.max(0, Math.min(1, t)) * (Math.PI * 0.5));
}

function easeInOutCos(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(c * Math.PI);
}

/**
 * Sync edge-triggered combat cues (new attack, hit stagger, bristle, Venus shed,
 * Cranium kip-up from prone, Lucian Phase 2 Ouroboros transformation) into spring
 * impulses and one-shot timers.
 */
export function syncTranshumanCombatCues(
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  safeDt: number,
): { prevAttackU: number; phaseTransformTriggered: boolean } {
  let prevAttackU = 0;
  let phaseTransformTriggered = false;

  const atkTimer = sync.attackAnimTimer ?? 0;
  const atkDur = Math.max(0.05, sync.attackAnimDuration ?? 0.68);
  if (atkTimer > state.lastSeenAttackTimer + 0.04) {
    state.attackCount += 1;
    state.impactFiredForAttack = false;
    if (!sync.reducedMotion) {
      applyTranshumanSquash(state, 1.22, 0.80, 1.6, -1.8);
      // Disembodied Venus-99 legs (Form 2+) perform a 2.5D tornado spin-kick!
      if (sync.archetype === 'venus_99' && (sync.venusForm ?? 1) >= 2) {
        state.spinDuration = 0.42;
        state.spinTimer = state.spinDuration;
      }
    }
  }
  if (state.lastSeenAttackTimer > 0) {
    prevAttackU = Math.max(0, Math.min(1, 1 - state.lastSeenAttackTimer / atkDur));
  }
  state.lastSeenAttackTimer = atkTimer;

  const stagTimer = sync.staggerTimer ?? 0;
  if (stagTimer > state.lastSeenStaggerTimer + 0.04) {
    state.hitFlashTimer = 0.24;
    if (!sync.reducedMotion) {
      applyTranshumanSquash(state, 0.74, 1.28, -2.5, 2.8);
    }
  }
  state.lastSeenStaggerTimer = stagTimer;

  const brisTimer = sync.bristleTimer ?? 0;
  if (brisTimer > state.lastSeenBristleTimer + 0.04 && !sync.reducedMotion) {
    applyTranshumanSquash(state, 1.18, 0.84, 1.4, -1.2);
  }
  state.lastSeenBristleTimer = brisTimer;

  const proneNow = Boolean(sync.isProne) && !sync.dead && sync.hp > 0;
  if (sync.archetype === 'cranium_bot') {
    if (proneNow && !state.lastSeenProne && !sync.reducedMotion) {
      applyTranshumanSquash(state, 1.32, 0.70, 2.2, -2.4);
    } else if (!proneNow && state.lastSeenProne && !sync.dead && sync.hp > 0 && !sync.reducedMotion) {
      // Thruster kip-up snap recovery back onto feet!
      state.kipUpDuration = 0.48;
      state.kipUpTimer = state.kipUpDuration;
      applyTranshumanSquash(state, 0.80, 1.26, -1.6, 2.4);
    }
  }
  state.lastSeenProne = proneNow;

  const venusForm = sync.venusForm ?? 1;
  if (sync.archetype === 'venus_99' && venusForm > state.lastSeenVenusForm && !sync.reducedMotion) {
    applyTranshumanSquash(state, 0.76, 1.30, -2.4, 3.0);
    state.spinDuration = 0.46;
    state.spinTimer = state.spinDuration;
    state.hitFlashTimer = Math.max(state.hitFlashTimer, 0.22);
  }
  state.lastSeenVenusForm = venusForm;

  const bossPhase = sync.bossPhase ?? 1;
  if (sync.archetype === 'lucian_boss') {
    if (bossPhase >= 2 && state.lastSeenBossPhase < 2) {
      phaseTransformTriggered = true;
      if (!sync.reducedMotion) {
        state.transformDuration = 0.68;
        state.transformTimer = state.transformDuration;
        state.hitFlashTimer = 0.34;
        applyTranshumanSquash(state, 0.72, 1.34, -2.8, 3.4);
      }
    } else if (bossPhase < 2 && state.lastSeenBossPhase >= 2) {
      state.transformTimer = 0;
    }
  }
  state.lastSeenBossPhase = bossPhase;

  if (safeDt > 0) {
    if (state.kipUpTimer > 0) state.kipUpTimer = Math.max(0, state.kipUpTimer - safeDt);
    if (state.transformTimer > 0) state.transformTimer = Math.max(0, state.transformTimer - safeDt);
    if (state.spinTimer > 0) state.spinTimer = Math.max(0, state.spinTimer - safeDt);
    if (state.hitFlashTimer > 0) state.hitFlashTimer = Math.max(0, state.hitFlashTimer - safeDt);
  }

  return { prevAttackU, phaseTransformTriggered };
}

function applyWireheadBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const intent = sync.activeIntentKind;
  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.32 ? 10 : 11;
    ctx.alpha = ko < 0.68 ? 1 : Math.max(0, 1 - (ko - 0.68) / 0.32);
    if (!reduced) {
      ctx.hopYPx = ko < 0.45 ? -Math.sin((ko / 0.45) * Math.PI) * 26 : 0;
      ctx.rotationRad = ko * 0.24;
    }
    return;
  }

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = reduced ? 10 : hitU < 0.48 ? 10 : 3;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.75) : 0.8;
    const tremor = reduced ? 0 : Math.sin(elapsed * 28 + idx) * 2.5 * (1 - hitU);
    ctx.targetPosX = (34 * whip + tremor) * amp;
    ctx.hopYPx = reduced ? 0 : -14 * whip * amp;
    ctx.rotationRad = (0.14 * whip + tremor * 0.005) * amp;
    ctx.deform.pelvis.dx = 8 * whip * amp;
    ctx.deform.waist.dx = (18 * whip + tremor) * amp;
    ctx.deform.waist.rotRad = 0.14 * whip * amp;
    ctx.deform.head.dx = (28 * whip + tremor * 1.3) * amp;
    ctx.deform.head.rotRad = 0.22 * whip * amp;
    ctx.energyPulse = 0.9;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    ctx.mode = 'attack';
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.06 : 0.34;
    if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
      state.impactFiredForAttack = true;
      ctx.impactTriggered = true;
      if (!reduced) applyTranshumanSquash(state, 1.30, 0.74, 2.4, -2.2);
    }
    if (u < 0.07) {
      const k = easeInOutCos(u / 0.07);
      ctx.frameIndex = 8; // Multi-arm voltage overload coil!
      ctx.targetPosX = 28 * k * amp;
      ctx.rotationRad = 0.08 * k * amp;
      ctx.deform.waist.dx = 12 * k * amp;
      ctx.deform.waist.dy = 12 * k * amp;
      ctx.deform.waist.scaleX = 1 + 0.1 * k;
      ctx.deform.head.dx = 16 * k * amp;
      ctx.deform.head.dy = 14 * k * amp;
      ctx.energyPulse = 0.75 + 0.25 * k;
    } else if (u < 0.14) {
      const k = (u - 0.07) / 0.07;
      const surge = easeOutSine(k);
      ctx.frameIndex = 7; // Supersonic dash lunge!
      ctx.targetPosX = (28 - 186 * surge) * amp;
      ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 18 * amp;
      ctx.rotationRad = (0.08 * (1 - surge) - 0.16 * surge) * amp;
      ctx.deform.pelvis.dx = -10 * surge * amp;
      ctx.deform.waist.dx = (12 * (1 - surge) - 26 * surge) * amp;
      ctx.deform.head.dx = (16 * (1 - surge) - 38 * surge) * amp;
      ctx.deform.head.rotRad = -0.16 * surge * amp;
      ctx.energyPulse = 1.0;
    } else if (u < 0.62) {
      const k = (u - 0.14) / 0.48;
      const snap = Math.sin(Math.min(1, k * 1.4) * Math.PI);
      ctx.frameIndex = 9; // Grounded electro-whip strike apex right on Cut-In Impact!
      ctx.targetPosX = (-158 - 16 * Math.sin(k * Math.PI)) * amp;
      ctx.hopYPx = 0;
      ctx.rotationRad = -0.16 * (1 - k * 0.35) * amp;
      ctx.deform.waist.dx = -26 * (1 - k * 0.3) * amp;
      ctx.deform.waist.scaleX = 1 + 0.12 * snap;
      ctx.deform.head.dx = -38 * (1 - k * 0.3) * amp;
      ctx.deform.head.rotRad = -0.16 * (1 - k * 0.25) * amp;
      ctx.energyPulse = 1.0 - k * 0.18;
    } else {
      const k = (u - 0.62) / 0.38;
      const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
      ctx.frameIndex = 2; // Crackling zap follow-through easing cleanly back!
      ctx.targetPosX = -158 * inv * amp;
      ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 14 * amp;
      ctx.rotationRad = -0.104 * inv * amp;
      ctx.deform.waist.dx = -18 * inv * amp;
      ctx.deform.head.dx = -26 * inv * amp;
      ctx.energyPulse = 0.65 * inv;
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 3 : pickSeq([3, 10], elapsed, 2.4, idx);
    if (!reduced) {
      const wobble = Math.sin(elapsed * 4.5 + idx);
      ctx.deform.waist.dx = wobble * 8;
      ctx.deform.head.dx = wobble * 14;
      ctx.deform.head.rotRad = wobble * 0.1;
    }
    return;
  }

  if (isBristling || intent === 'bolster' || intent === 'armor' || intent === 'charge') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 1 : pickSeq([1, 1, 6, 8], elapsed, 3.0, idx);
    ctx.energyPulse = 0.88;
    if (!reduced) {
      const pulse = Math.sin(elapsed * 7.5 + idx);
      ctx.hopYPx = 0;
      ctx.deform.waist.scaleX = 1 + 0.06 * Math.abs(pulse);
      ctx.deform.head.dx = pulse * 3;
      ctx.deform.head.dy = -Math.abs(pulse) * 5;
    }
    return;
  }

  // Cohesive physical cadence: poised stand (0) -> knee coil (4) -> airborne hop (5) -> cushioned land (0) -> ping (1)
  ctx.mode = 'idle';
  if (reduced) {
    ctx.frameIndex = 0;
    return;
  }
  const idleSeq = [0, 0, 4, 5, 0, 1] as const;
  const beatPos = (elapsed * 4.0 + idx * 1.3) % idleSeq.length;
  const beat = Math.floor(beatPos);
  const beatU = beatPos - beat;
  ctx.frameIndex = idleSeq[beat];

  if (beat === 2) {
    // Grounded spring anticipation dip before leap
    const crouch = easeInOutCos(beatU);
    ctx.hopYPx = 0;
    ctx.rotationRad = 0.04 * crouch * amp;
    ctx.deform.pelvis.dy = 5 * crouch;
    ctx.deform.waist.dy = 9 * crouch;
    ctx.deform.waist.scaleX = 1 + 0.06 * crouch;
    ctx.deform.head.dy = 12 * crouch;
  } else if (beat === 3) {
    // True airborne tucked hop arc synced strictly to f05!
    const airArc = Math.sin(beatU * Math.PI);
    ctx.hopYPx = -airArc * 22 * amp;
    ctx.rotationRad = -0.05 * Math.sin(beatU * Math.PI) * amp;
    ctx.deform.pelvis.dy = -3 * airArc;
    ctx.deform.waist.dy = -6 * airArc;
    ctx.deform.waist.scaleX = 1 - 0.05 * airArc;
    ctx.deform.head.dy = -9 * airArc;
  } else {
    // Grounded breathing & landing cushion (feet firmly planted!)
    const sway = Math.sin(elapsed * 3.2 + idx * 1.3);
    const breath = Math.sin(elapsed * 6.0 + idx * 1.3);
    ctx.hopYPx = 0;
    ctx.rotationRad = sway * 0.025 * amp;
    ctx.deform.pelvis.dx = sway * 2.5;
    ctx.deform.waist.dx = sway * 4.0;
    ctx.deform.waist.dy = breath * 3.0;
    ctx.deform.waist.scaleX = 1 + Math.max(0, breath) * 0.03;
    ctx.deform.head.dx = sway * 6.5;
    ctx.deform.head.dy = breath * 4.5;
    ctx.deform.head.rotRad = sway * 0.045;
    ctx.swayAmpPx = 1.8;
  }
}

function applyHeadspaceBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const intent = sync.activeIntentKind;
  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.34 ? 10 : 11;
    ctx.alpha = ko < 0.68 ? 1 : Math.max(0, 1 - (ko - 0.68) / 0.32);
    if (!reduced) {
      ctx.hoverOffsetYPx = -18 * Math.max(0, 1 - ko * 2.2);
      ctx.rotationRad = ko * 0.32;
    }
    return;
  }

  ctx.hoverOffsetYPx = reduced ? -12 : (-18 - Math.sin(elapsed * 2.8 + idx * 1.5) * 9) * amp;

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = reduced ? 3 : hitU < 0.45 ? 10 : 3;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.75) : 0.8;
    ctx.targetPosX = 42 * whip * amp;
    ctx.hopYPx = reduced ? 0 : -16 * whip * amp;
    ctx.rotationRad = 0.20 * whip * amp;
    ctx.deform.waist.dx = 16 * whip * amp;
    ctx.deform.head.dx = 26 * whip * amp;
    ctx.deform.head.rotRad = 0.22 * whip * amp;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    // Headspace fires a ranged visor laser beam (Beat 1 visor overcharge -> Beat 2 laser blast!)
    ctx.mode = intent === 'heavy' || intent === 'charge' ? 'heavyAttack' : 'attack';
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.14 : 0.42;
    if (isAttacking && prevAttackU < 0.24 && u >= 0.24 && !state.impactFiredForAttack) {
      state.impactFiredForAttack = true;
      ctx.impactTriggered = true;
      if (!reduced) applyTranshumanSquash(state, 1.30, 0.74, 2.4, -2.2);
    }

    if (u < 0.10) {
      const k = easeInOutCos(u / 0.10);
      ctx.frameIndex = 7; // Roaring turbo jets lift-off!
      ctx.targetPosX = 28 * k * amp;
      ctx.hopYPx = reduced ? 0 : -18 * k * amp;
      ctx.rotationRad = 0.08 * k * amp;
      ctx.energyPulse = 0.75 + 0.25 * k;
    } else if (u < 0.24) {
      const k = easeInOutCos((u - 0.10) / 0.14);
      ctx.frameIndex = 9; // Visor mega-overcharge during Beat 1 close-up!
      ctx.targetPosX = (28 - 52 * k) * amp;
      ctx.hopYPx = reduced ? 0 : -18 * amp;
      ctx.rotationRad = (0.08 * (1 - k) - 0.10 * k) * amp;
      ctx.deform.head.dx = -18 * k * amp;
      ctx.deform.waist.scaleX = 1 + 0.09 * k;
      ctx.energyPulse = 1.0;
    } else if (u < 0.74) {
      const k = (u - 0.24) / 0.50;
      const recoil = Math.sin(k * Math.PI);
      ctx.frameIndex = 2; // Visor laser beam blast synced to ranged_fast projectile launch!
      ctx.targetPosX = (-24 + 48 * recoil) * amp;
      ctx.hopYPx = reduced ? 0 : (-18 + 6 * k) * amp;
      ctx.rotationRad = (-0.10 + 0.12 * recoil) * amp;
      ctx.deform.head.dx = (-18 - 8 * (1 - k)) * amp;
      ctx.deform.waist.dx = -12 * (1 - k * 0.5) * amp;
      ctx.energyPulse = 1.0 - k * 0.15;
    } else {
      const k = (u - 0.74) / 0.26;
      const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
      ctx.frameIndex = 6; // Smug finger-gun taunt glide back smoothly!
      ctx.targetPosX = -24 * inv * amp;
      ctx.hopYPx = reduced ? 0 : -12 * inv * amp;
      ctx.rotationRad = -0.06 * inv * amp;
      ctx.deform.head.dx = -18 * inv * amp;
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 3 : pickSeq([3, 10], elapsed, 2.5, idx);
    if (!reduced) {
      const wobble = Math.sin(elapsed * 4.5 + idx);
      ctx.rotationRad = wobble * 0.14;
      ctx.deform.head.dx = wobble * 12;
    }
    return;
  }

  if (isBristling || intent === 'bolster' || intent === 'charge' || intent === 'armor') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 1 : pickSeq([7, 9, 6, 1], elapsed, 2.8, idx);
    ctx.energyPulse = 0.88;
    if (!reduced) {
      ctx.targetPosX = Math.sin(elapsed * 3.8 + idx) * 10 * amp;
      ctx.rotationRad = Math.sin(elapsed * 3.8 + idx) * 0.06;
    }
    return;
  }

  // Silky figure-8 jetpack hover using ONLY height-matched head-bank silhouettes (0, 4, 5)!
  ctx.mode = 'idle';
  ctx.frameIndex = reduced ? 0 : pickSeq([0, 4, 5, 4], elapsed, 2.4, idx * 1.2);
  if (!reduced) {
    const fig8X = Math.cos(elapsed * 2.1 + idx * 1.3);
    ctx.targetPosX = fig8X * 10 * amp;
    ctx.rotationRad = fig8X * 0.065 * amp;
    ctx.deform.waist.dx = fig8X * 4.5;
    ctx.deform.head.dx = fig8X * 8;
    ctx.deform.head.rotRad = fig8X * 0.055;
    ctx.swayAmpPx = 2.0;
  }
}

function applyVenusBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const venusForm = sync.venusForm ?? 1;
  const shedded = venusForm >= 2;

  if (shedded) {
    // Form 2/3 Disembodied Stiletto Legs — smooth rhythmic heel-kissing hop kicks!
    if (isDead) {
      const ko = sync.koProgress ?? 1;
      ctx.mode = 'death';
      ctx.frameIndex = 9;
      ctx.alpha = ko < 0.65 ? 1 : Math.max(0, 1 - (ko - 0.65) / 0.35);
      ctx.rotationRad = reduced ? 0 : ko * 0.48;
      return;
    }
    if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
      ctx.mode = 'pain';
      ctx.frameIndex = 9;
      const whip = isHit ? Math.sin(hitU * Math.PI) : 0.8;
      ctx.targetPosX = 36 * whip * amp;
      ctx.hopYPx = reduced ? 0 : -22 * whip * amp;
      ctx.rotationRad = 0.24 * whip * amp;
      return;
    }
    if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
      ctx.mode = 'attack';
      const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.08 : 0.34;
      if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
        state.impactFiredForAttack = true;
        ctx.impactTriggered = true;
        if (!reduced) applyTranshumanSquash(state, 1.30, 0.72, 2.4, -2.4);
      }
      ctx.frameIndex = reduced ? 9 : u < 0.10 ? 8 : u < 0.68 ? 9 : 8;
      const arc = Math.sin(u * Math.PI);
      ctx.targetPosX = -172 * arc * amp;
      ctx.hopYPx = reduced ? 0 : -22 * arc * amp;
      ctx.rotationRad = -0.20 * arc * amp;
      ctx.deform.waist.dx = -24 * arc * amp;
      ctx.deform.head.dx = -34 * arc * amp;
      ctx.energyPulse = 0.95;
      return;
    }
    ctx.mode = 'idle';
    const frenzied = venusForm >= 3;
    const hopFreq = frenzied ? 4.4 : 3.2;
    const hopSin = Math.sin(elapsed * hopFreq + idx * 1.4);
    const bounce = Math.abs(hopSin);
    ctx.frameIndex = reduced ? 8 : frenzied && bounce > 0.62 ? 9 : 8;
    ctx.energyPulse = frenzied ? 0.88 : 0.45;
    if (!reduced) {
      ctx.hoverOffsetYPx = -Math.max(0, bounce - 0.18) * (frenzied ? 22 : 14) * amp;
      ctx.rotationRad = hopSin * (frenzied ? 0.10 : 0.06) * amp;
      ctx.deform.waist.dx = -hopSin * 6;
      ctx.deform.waist.dy = (1 - Math.min(1, bounce * 1.4)) * 4;
    }
    return;
  }

  // Form 1 Intact Venus-99 — runway swagger (Δh = 0px) + smooth 4-stage martial arts combo!
  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.34 ? 7 : 11;
    ctx.alpha = ko < 0.68 ? 1 : Math.max(0, 1 - (ko - 0.68) / 0.32);
    if (!reduced) {
      ctx.hopYPx = ko < 0.45 ? -Math.sin((ko / 0.45) * Math.PI) * 24 : 0;
    }
    return;
  }

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = 7;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.72) : 0.82;
    ctx.targetPosX = 36 * whip * amp;
    ctx.hopYPx = reduced ? 0 : -16 * whip * amp;
    ctx.rotationRad = 0.16 * whip * amp;
    ctx.deform.waist.dx = 18 * whip * amp;
    ctx.deform.waist.dy = -8 * whip * amp;
    ctx.deform.head.dx = 30 * whip * amp;
    ctx.deform.head.dy = -12 * whip * amp;
    ctx.deform.head.rotRad = 0.24 * whip * amp;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    ctx.mode = 'attack';
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.06 : 0.34;
    if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
      state.impactFiredForAttack = true;
      ctx.impactTriggered = true;
      if (!reduced) applyTranshumanSquash(state, 1.30, 0.72, 2.5, -2.4);
    }
    if (u < 0.07) {
      const k = easeInOutCos(u / 0.07);
      ctx.frameIndex = 2; // Coiled stiletto crouch
      ctx.targetPosX = 24 * k * amp;
      ctx.deform.pelvis.dy = 8 * k;
      ctx.deform.waist.dx = 10 * k * amp;
      ctx.deform.waist.dy = 14 * k;
      ctx.deform.head.dx = 14 * k * amp;
      ctx.rotationRad = 0.08 * k * amp;
    } else if (u < 0.14) {
      const k = (u - 0.07) / 0.07;
      const surge = easeOutSine(k);
      ctx.frameIndex = 4; // Mega twin-claw slash dash!
      ctx.targetPosX = (24 - 166 * surge) * amp;
      ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 14 * amp;
      ctx.rotationRad = (0.08 * (1 - surge) - 0.16 * surge) * amp;
      ctx.deform.waist.dx = (10 * (1 - surge) - 26 * surge) * amp;
      ctx.deform.head.dx = (14 * (1 - surge) - 38 * surge) * amp;
      ctx.energyPulse = 0.92;
    } else if (u < 0.60) {
      const k = (u - 0.14) / 0.46;
      const skim = Math.sin(k * Math.PI);
      ctx.frameIndex = 6; // Torso-level flying stiletto kick right at Cut-In Impact!
      ctx.targetPosX = (-142 - 24 * skim) * amp;
      ctx.hopYPx = reduced ? 0 : -16 * skim * amp;
      ctx.rotationRad = -0.16 * (1 - k * 0.35) * amp;
      ctx.deform.waist.dx = -26 * (1 - k * 0.35) * amp;
      ctx.deform.head.dx = -38 * (1 - k * 0.35) * amp;
      ctx.energyPulse = 1.0;
    } else {
      const k = (u - 0.60) / 0.40;
      const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
      ctx.frameIndex = 10; // Leaping axe-kick finisher easing cleanly back!
      ctx.targetPosX = -142 * inv * amp;
      ctx.hopYPx = reduced ? 0 : -Math.sin((1 - k) * Math.PI * 0.5) * 14 * amp;
      ctx.rotationRad = -0.104 * inv * amp;
      ctx.deform.waist.dx = -17 * inv * amp;
      ctx.deform.head.dx = -25 * inv * amp;
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = 7;
    if (!reduced) {
      const w = Math.sin(elapsed * 4.5 + idx);
      ctx.deform.waist.dx = w * 8;
      ctx.deform.head.dx = w * 14;
      ctx.deform.head.rotRad = w * 0.11;
    }
    return;
  }

  if (isBristling || sync.activeIntentKind === 'charge' || sync.activeIntentKind === 'bolster') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 5 : pickSeq([2, 5, 3, 5], elapsed, 2.6, idx);
    ctx.energyPulse = 0.82;
    if (!reduced) {
      const pulse = Math.sin(elapsed * 6.0 + idx);
      ctx.deform.waist.dy = 4 + pulse * 3;
      ctx.deform.head.dx = -4 - pulse * 4;
    }
    return;
  }

  // Smooth runway swagger idle using pink-hair cohesive stances [5, 1, 2, 1] (zero hair/mask popping!)
  ctx.mode = 'idle';
  ctx.frameIndex = reduced ? 5 : pickSeq([5, 1, 2, 1], elapsed, 2.4, idx * 1.1);
  if (!reduced) {
    const sway = Math.sin(elapsed * 2.8 + idx * 1.3);
    const breath = Math.sin(elapsed * 5.2 + idx * 1.3);
    ctx.deform.pelvis.dx = sway * 4.0;
    ctx.deform.waist.dx = -sway * 3.0;
    ctx.deform.waist.dy = breath * 3.2;
    ctx.deform.head.dx = -sway * 5.5;
    ctx.deform.head.rotRad = -sway * 0.045;
    ctx.swayAmpPx = 1.8;
  }
}

function applyCraniumBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const intent = sync.activeIntentKind;
  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.30 ? 8 : 2;
    ctx.isNativePronePose = true;
    ctx.alpha = ko < 0.70 ? 1 : Math.max(0, 1 - (ko - 0.70) / 0.30);
    return;
  }

  if (sync.isProne) {
    ctx.mode = 'prone';
    ctx.isNativePronePose = true;
    // Readable, bouncy upside-down turtle flail cycle (no blur/teleport)!
    ctx.frameIndex = reduced ? 2 : pickSeq([9, 10, 2, 10], elapsed, 4.8, idx);
    if (!reduced) {
      const rock = Math.sin(elapsed * 7.5 + idx);
      ctx.rotationRad = rock * 0.10 * amp;
      ctx.hopYPx = -Math.abs(Math.sin(elapsed * 4.8 + idx)) * 7 * amp;
      ctx.deform.waist.dx = rock * 6;
      ctx.deform.head.dx = -rock * 4;
    }
    return;
  }

  if (state.kipUpTimer > 0 && !reduced) {
    const u = 1 - state.kipUpTimer / Math.max(0.05, state.kipUpDuration);
    ctx.mode = 'kipup';
    ctx.frameIndex = 11;
    ctx.hopYPx = -Math.sin(u * Math.PI) * 40 * amp;
    ctx.rotationRad = (1 - u) * 0.26 * amp;
    ctx.energyPulse = 0.9;
    return;
  }

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = reduced ? 8 : hitU < 0.45 ? 8 : 3;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.75) : 0.8;
    ctx.targetPosX = 38 * whip * amp;
    ctx.rotationRad = 0.18 * whip * amp;
    ctx.deform.waist.dx = 16 * whip * amp;
    ctx.deform.head.dx = 30 * whip * amp;
    ctx.deform.head.rotRad = 0.24 * whip * amp;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    const isSlam = intent === 'heavy' || state.attackCount % 2 === 0;
    ctx.mode = isSlam ? 'heavyAttack' : 'attack';
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.08 : 0.34;
    if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
      state.impactFiredForAttack = true;
      ctx.impactTriggered = true;
      if (isSlam) ctx.seismicImpactTriggered = true;
      if (!reduced) applyTranshumanSquash(state, 1.32, 0.72, 2.6, -2.5);
    }

    if (isSlam) {
      if (u < 0.10) {
        const k = easeInOutCos(u / 0.10);
        ctx.frameIndex = 5; // Galaxy-brain surge rise!
        ctx.targetPosX = 24 * k * amp;
        ctx.hopYPx = reduced ? 0 : -22 * Math.sin(k * Math.PI * 0.5) * amp;
        ctx.rotationRad = 0.10 * k * amp;
        ctx.energyPulse = 0.85 + 0.15 * k;
      } else if (u < 0.64) {
        const k = (u - 0.10) / 0.54;
        const surge = easeOutSine(Math.min(1, k * 2.4));
        ctx.frameIndex = 1; // Grounded colossal seismic head-butt slam right on Cut-In Impact!
        ctx.targetPosX = (24 - 178 * surge) * amp;
        ctx.hopYPx = 0;
        ctx.rotationRad = (0.10 * (1 - surge) - 0.20 * surge * (1 - k * 0.25)) * amp;
        ctx.deform.waist.dx = -24 * surge * (1 - k * 0.25) * amp;
        ctx.deform.head.dx = -40 * surge * (1 - k * 0.25) * amp;
        ctx.deform.head.dy = 10 * (1 - k * 0.3) * amp;
        ctx.energyPulse = 1.0;
      } else {
        const k = (u - 0.64) / 0.36;
        const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
        ctx.frameIndex = 11; // Thruster kip-up recovery!
        ctx.targetPosX = -154 * inv * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 24 * amp;
        ctx.rotationRad = -0.15 * inv * amp;
      }
    } else {
      if (u < 0.10) {
        const k = easeInOutCos(u / 0.10);
        ctx.frameIndex = 5; // Psychic charge coil!
        ctx.targetPosX = 16 * k * amp;
        ctx.rotationRad = 0.08 * k * amp;
        ctx.deform.head.dx = 12 * k * amp;
        ctx.energyPulse = 0.92;
      } else if (u < 0.44) {
        const k = (u - 0.10) / 0.34;
        const surge = easeOutSine(Math.min(1, k * 2.6));
        ctx.frameIndex = 6; // Double-fist cannon blast right on Cut-In Impact!
        ctx.targetPosX = (16 - 84 * surge) * amp;
        ctx.hopYPx = 0;
        ctx.rotationRad = (0.08 * (1 - surge) - 0.14 * surge) * amp;
        ctx.deform.head.dx = (12 * (1 - surge) - 26 * surge) * amp;
        ctx.energyPulse = 1.0;
      } else if (u < 0.72) {
        const k = (u - 0.44) / 0.28;
        const blowback = easeInOutCos(k);
        ctx.frameIndex = 7; // Smooth comic blowback recoil!
        ctx.targetPosX = (-68 + 106 * blowback) * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 16 * amp;
        ctx.rotationRad = (-0.14 + 0.36 * blowback) * amp;
        ctx.deform.head.dx = (-26 + 56 * blowback) * amp;
        ctx.energyPulse = 0.92;
      } else {
        const k = (u - 0.72) / 0.28;
        const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
        ctx.frameIndex = 11; // Thruster kip-up snap recovery!
        ctx.targetPosX = 38 * inv * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 20 * amp;
        ctx.rotationRad = 0.22 * inv * amp;
      }
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 8 : pickSeq([8, 4], elapsed, 2.5, idx);
    if (!reduced) {
      const wobble = Math.sin(elapsed * 4.5 + idx);
      ctx.rotationRad = wobble * 0.14;
      ctx.deform.head.dx = wobble * 16;
      ctx.deform.head.rotRad = wobble * 0.14;
    }
    return;
  }

  if (isBristling || intent === 'charge' || intent === 'bolster' || intent === 'armor') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 5 : pickSeq([5, 6, 5, 1], elapsed, 2.6, idx);
    ctx.energyPulse = 0.92;
    if (!reduced) {
      const p = Math.sin(elapsed * 6.5 + idx);
      ctx.deform.head.dy = -6 - Math.abs(p) * 5;
      ctx.deform.head.dx = p * 4;
    }
    return;
  }

  // Smooth top-heavy giant-cranium wobble idle!
  ctx.mode = 'idle';
  ctx.frameIndex = reduced ? 0 : pickSeq([0, 0, 4, 5], elapsed, 2.8, idx * 1.3);
  if (!reduced) {
    const wob = Math.sin(elapsed * 2.8 + idx * 1.1);
    ctx.rotationRad = wob * 0.055 * amp;
    ctx.deform.waist.dx = wob * 4.0;
    ctx.deform.head.dx = wob * 11.5;
    ctx.deform.head.dy = -Math.abs(wob) * 4.0;
    ctx.deform.head.rotRad = wob * 0.095;
    ctx.swayAmpPx = 2.0;
  }
}

function applyChadBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const intent = sync.activeIntentKind;
  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.36 ? 7 : 23; // Kneeling KO -> white-flag nerd surrender!
    ctx.alpha = ko < 0.72 ? 1 : Math.max(0, 1 - (ko - 0.72) / 0.28);
    return;
  }

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = reduced ? 21 : hitU < 0.52 ? 21 : 5;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.75) : 0.85;
    ctx.targetPosX = 36 * whip * amp;
    ctx.hopYPx = reduced ? 0 : -12 * whip * amp;
    ctx.rotationRad = 0.14 * whip * amp;
    ctx.deform.waist.dx = 16 * whip * amp;
    ctx.deform.head.dx = 26 * whip * amp;
    ctx.deform.head.rotRad = 0.20 * whip * amp;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    const isHeavy =
      intent === 'heavy' || intent === 'charge' || state.attackCount % 2 === 1;
    ctx.mode = isHeavy ? 'heavyAttack' : 'attack';
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.06 : 0.34;

    if (isHeavy) {
      if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
        state.impactFiredForAttack = true;
        ctx.impactTriggered = true;
        ctx.seismicImpactTriggered = true;
        if (!reduced) applyTranshumanSquash(state, 1.36, 0.68, 3.0, -2.8);
      }
      if (u < 0.07) {
        const k = easeInOutCos(u / 0.07);
        ctx.frameIndex = 14; // Colossal backswing coil!
        ctx.targetPosX = 30 * k * amp;
        ctx.rotationRad = 0.09 * k * amp;
        ctx.deform.waist.dx = 12 * k * amp;
        ctx.deform.waist.dy = 10 * k;
        ctx.deform.head.dx = 18 * k * amp;
      } else if (u < 0.14) {
        const k = (u - 0.07) / 0.07;
        const leap = easeOutSine(k);
        const plunge = Math.sin(k * Math.PI);
        ctx.frameIndex = k < 0.5 ? 15 : 17; // Meteor leap -> diving elbow plunge!
        ctx.targetPosX = (30 - 204 * leap) * amp;
        ctx.hopYPx = reduced ? 0 : -42 * plunge * amp;
        ctx.rotationRad = (0.09 * (1 - leap) - 0.18 * leap) * amp;
        ctx.deform.waist.dx = (12 * (1 - leap) - 20 * leap) * amp;
        ctx.deform.head.dx = (18 * (1 - leap) - 30 * leap) * amp;
        ctx.energyPulse = 1.0;
      } else if (u < 0.64) {
        const k = (u - 0.14) / 0.50;
        const crunch = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55;
        ctx.frameIndex = 18; // Grounded seismic shatter fist slam right on Cut-In Impact!
        ctx.targetPosX = -174 * amp;
        ctx.hopYPx = 0;
        ctx.rotationRad = -0.16 * crunch * amp;
        ctx.deform.pelvis.dy = 8 * crunch;
        ctx.deform.waist.dx = -22 * crunch * amp;
        ctx.deform.waist.dy = 14 * crunch;
        ctx.deform.waist.scaleX = 1 + 0.15 * crunch;
        ctx.deform.head.dx = -30 * crunch * amp;
        ctx.deform.head.dy = 18 * crunch;
        ctx.energyPulse = 1.0;
      } else {
        const k = (u - 0.64) / 0.36;
        const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
        ctx.frameIndex = 3; // Piledriver slam follow-through!
        ctx.targetPosX = -174 * inv * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 14 * amp;
        ctx.rotationRad = -0.06 * inv * amp;
      }
    } else {
      if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
        state.impactFiredForAttack = true;
        ctx.impactTriggered = true;
        if (!reduced) applyTranshumanSquash(state, 1.32, 0.72, 2.6, -2.4);
      }
      if (u < 0.07) {
        const k = easeInOutCos(u / 0.07);
        ctx.frameIndex = 13; // Rocket sprint windup!
        ctx.targetPosX = 24 * k * amp;
        ctx.rotationRad = -0.10 * k * amp;
        ctx.deform.waist.dx = -10 * k * amp;
        ctx.deform.head.dx = -16 * k * amp;
      } else if (u < 0.14) {
        const k = (u - 0.07) / 0.07;
        const surge = easeOutSine(k);
        ctx.frameIndex = 16; // Supersonic bull rush!
        ctx.targetPosX = (24 - 190 * surge) * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 14 * amp;
        ctx.rotationRad = (-0.10 - 0.08 * surge) * amp;
        ctx.deform.waist.dx = (-10 - 16 * surge) * amp;
        ctx.deform.head.dx = (-16 - 20 * surge) * amp;
        ctx.energyPulse = 0.95;
      } else if (u < 0.58) {
        const k = (u - 0.14) / 0.44;
        const punch = Math.sin(k * Math.PI);
        ctx.frameIndex = 4; // Grounded flaming titan punch right on Cut-In Impact!
        ctx.targetPosX = (-166 - 14 * punch) * amp;
        ctx.hopYPx = 0;
        ctx.rotationRad = -0.16 * (1 - k * 0.3) * amp;
        ctx.deform.waist.dx = -26 * (1 - k * 0.25) * amp;
        ctx.deform.waist.scaleX = 1 + 0.12 * punch;
        ctx.deform.head.dx = -34 * (1 - k * 0.25) * amp;
        ctx.energyPulse = 1.0;
      } else {
        const k = (u - 0.58) / 0.42;
        const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
        ctx.frameIndex = 19; // Spinning lariat cyclone follow-through!
        ctx.targetPosX = -166 * inv * amp;
        ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 16 * amp;
        ctx.rotationRad = -0.11 * inv * amp;
        ctx.deform.head.dy = -8 * Math.sin(k * Math.PI);
      }
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 6 : pickSeq([6, 22, 6, 21], elapsed, 2.5, idx);
    if (!reduced) {
      const wob = Math.sin(elapsed * 4.2 + idx);
      ctx.rotationRad = wob * 0.10;
      ctx.deform.waist.dx = wob * 8;
      ctx.deform.head.dx = wob * 15;
    }
    return;
  }

  if (isBristling || intent === 'armor' || intent === 'bolster') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 1 : pickSeq([1, 10, 11, 1], elapsed, 2.5, idx);
    ctx.energyPulse = 0.85;
    if (!reduced) {
      const flex = Math.sin(elapsed * 6.5 + idx);
      ctx.deform.waist.scaleX = 1 + 0.065 * Math.abs(flex);
      ctx.deform.waist.dy = -Math.abs(flex) * 5;
    }
    return;
  }

  if ((sync.enrageAtkBonus ?? 0) > 0 || intent === 'charge') {
    ctx.mode = 'enrage';
    ctx.frameIndex = reduced ? 2 : pickSeq([2, 20, 11, 12], elapsed, 3.4, idx);
    ctx.energyPulse = 1.0;
    if (!reduced) {
      const quake = Math.sin(elapsed * 14 + idx);
      ctx.hopYPx = 0;
      ctx.deform.waist.dx = quake * 3;
      ctx.deform.waist.scaleX = 1.05 + Math.abs(quake) * 0.04;
      ctx.deform.head.dx = quake * 4.5;
    }
    return;
  }

  // Hero-facing flexing gym-bro bounce idle (0, 9, 1, 10 all left-facing & height-matched!)
  ctx.mode = 'idle';
  ctx.frameIndex = reduced ? 0 : pickSeq([0, 9, 1, 9, 10, 0], elapsed, 2.2, idx * 1.1);
  if (!reduced) {
    const breath = Math.sin(elapsed * 4.4 + idx * 1.2);
    const bounce = Math.abs(breath);
    ctx.hopYPx = 0;
    ctx.deform.waist.dy = (1 - bounce) * 5 - bounce * 3;
    ctx.deform.waist.scaleX = 1 + bounce * 0.048;
    ctx.deform.head.dy = (1 - bounce) * 6.5 - bounce * 4;
    ctx.deform.head.rotRad = Math.sin(elapsed * 2.2 + idx) * 0.03;
    ctx.swayAmpPx = 1.6;
  }
}

function applyLucianBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  elapsed: number,
  idx: number,
  amp: number,
  reduced: boolean,
  isDead: boolean,
  isAttacking: boolean,
  attackU: number,
  prevAttackU: number,
  isHit: boolean,
  hitU: number,
  isBristling: boolean,
): void {
  const phase2 = (sync.bossPhase ?? 1) >= 2;
  const intent = sync.activeIntentKind;
  ctx.isOuroborosPhase2 = phase2;

  // Dramatic Phase 1 -> Phase 2 emerald shell-shatter transformation!
  if (state.transformTimer > 0 && !isDead && !reduced) {
    const u = 1 - state.transformTimer / Math.max(0.05, state.transformDuration);
    ctx.mode = 'transform';
    ctx.isOuroborosPhase2 = u >= 0.42;
    ctx.scaleBoost = u < 0.42 ? 0.86 + u * 0.4 : 1.18;
    ctx.frameIndex = u < 0.42 ? 11 : u < 0.72 ? 20 : 16;
    ctx.snakeSpinSpeedRadPerSec = 7.8;
    const quake = Math.sin(u * 42) * (1 - u);
    ctx.hopYPx = -Math.sin(u * Math.PI) * 36 * amp;
    ctx.deform.waist.dx = quake * 12;
    ctx.deform.waist.scaleX = 1 + Math.sin(u * Math.PI) * 0.20;
    ctx.deform.head.dx = quake * 18;
    ctx.energyPulse = 1.0;
    if (u < 0.46) {
      ctx.flashRgba = [0.22, 1.0, 0.72, (1 - u / 0.46) * 0.72];
    }
    return;
  }

  if (!phase2) {
    ctx.scaleBoost = 0.86;
    if (isDead) {
      const ko = sync.koProgress ?? 1;
      ctx.mode = 'death';
      ctx.frameIndex = ko < 0.42 ? 3 : 11;
      ctx.alpha = ko < 0.70 ? 1 : Math.max(0, 1 - (ko - 0.70) / 0.30);
      return;
    }

    ctx.hoverOffsetYPx = reduced ? -6 : (-10 - Math.sin(elapsed * 2.5 + idx) * 7) * amp;

    if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
      ctx.mode = 'pain';
      ctx.frameIndex = reduced ? 3 : hitU < 0.45 ? 10 : 3;
      const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.75) : 0.8;
      ctx.targetPosX = 34 * whip * amp;
      ctx.rotationRad = 0.14 * whip * amp;
      ctx.deform.waist.dx = 14 * whip * amp;
      ctx.deform.head.dx = 24 * whip * amp;
      return;
    }

    if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
      ctx.mode = 'attack';
      const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.08 : 0.34;
      if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
        state.impactFiredForAttack = true;
        ctx.impactTriggered = true;
        if (!reduced) applyTranshumanSquash(state, 1.28, 0.76, 2.2, -2.0);
      }
      if (u < 0.10) {
        const k = easeInOutCos(u / 0.10);
        ctx.frameIndex = 8; // Golden energy blade windup!
        ctx.targetPosX = 28 * k * amp;
        ctx.hopYPx = reduced ? 0 : -14 * k * amp;
        ctx.rotationRad = 0.08 * k * amp;
        ctx.energyPulse = 0.85 + 0.15 * k;
      } else if (u < 0.54) {
        const k = (u - 0.10) / 0.44;
        const surge = easeOutSine(Math.min(1, k * 2.2));
        ctx.frameIndex = 9; // Explosive finger-snap orbital strike right on Cut-In Impact!
        ctx.targetPosX = (28 - 134 * surge) * amp;
        ctx.hopYPx = reduced ? 0 : -12 * (1 - k * 0.5) * amp;
        ctx.rotationRad = (0.08 * (1 - surge) - 0.12 * surge) * amp;
        ctx.deform.waist.dx = -20 * surge * amp;
        ctx.deform.head.dx = -30 * surge * amp;
        ctx.energyPulse = 1.0;
      } else if (u < 0.82) {
        const k = (u - 0.54) / 0.28;
        ctx.frameIndex = 2; // Golden palm strike sweep!
        ctx.targetPosX = (-106 - 44 * Math.sin(k * Math.PI * 0.5)) * amp;
        ctx.rotationRad = -0.15 * (1 - k * 0.4) * amp;
        ctx.deform.waist.dx = -22 * (1 - k * 0.3) * amp;
        ctx.deform.head.dx = -34 * (1 - k * 0.3) * amp;
        ctx.energyPulse = 0.95;
      } else {
        const k = (u - 0.82) / 0.18;
        const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
        ctx.frameIndex = 4; // Aristocratic halo levitation glide back!
        ctx.targetPosX = -150 * inv * amp;
        ctx.rotationRad = -0.09 * inv * amp;
      }
      return;
    }

    if (sync.staggered) {
      ctx.mode = 'staggered';
      ctx.frameIndex = reduced ? 3 : pickSeq([10, 3], elapsed, 2.5, idx);
      return;
    }

    if (isBristling || intent === 'bolster' || intent === 'armor' || intent === 'charge') {
      ctx.mode = 'bolster';
      ctx.frameIndex = reduced ? 6 : pickSeq([6, 7, 5, 11], elapsed, 2.4, idx);
      ctx.energyPulse = 0.88;
      if (!reduced) {
        ctx.deform.waist.scaleX = 1.04 + 0.035 * Math.sin(elapsed * 5.2);
      }
      return;
    }

    // Aristocratic levitating caricature CEO idle (proportion-matched frames 4, 5, 7!)
    ctx.mode = 'idle';
    ctx.frameIndex = reduced ? 4 : pickSeq([4, 5, 4, 7], elapsed, 2.2, idx);
    if (!reduced) {
      const poise = Math.sin(elapsed * 2.4 + idx);
      ctx.rotationRad = poise * 0.032;
      ctx.deform.waist.dx = poise * 3.5;
      ctx.deform.head.dx = poise * 6.0;
      ctx.swayAmpPx = 1.6;
    }
    return;
  }

  // Phase 2 Colossal Ouroboros Brain — cohesive cyber-brain silhouette throughout!
  ctx.scaleBoost = 1.18;
  ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : 1.05;
  ctx.hoverOffsetYPx = reduced ? -14 : (-22 - Math.sin(elapsed * 2.4 + idx) * 11) * amp;
  ctx.energyPulse = 0.68 + 0.32 * Math.sin(elapsed * 4.2);

  if (isDead) {
    const ko = sync.koProgress ?? 1;
    ctx.mode = 'death';
    ctx.frameIndex = ko < 0.35 ? 22 : 23;
    ctx.alpha = ko < 0.72 ? 1 : Math.max(0, 1 - (ko - 0.72) / 0.28);
    ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : 0.25 * (1 - ko);
    return;
  }

  if (isHit || sync.poseOverride === 'hit_pose' || sync.poseOverride === 'recoil_pose') {
    ctx.mode = 'pain';
    ctx.frameIndex = 22;
    ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : -3.0;
    const whip = isHit ? Math.sin(hitU * Math.PI) * Math.pow(1 - hitU, 0.72) : 0.85;
    ctx.targetPosX = 36 * whip * amp;
    ctx.rotationRad = 0.16 * whip * amp;
    ctx.deform.waist.dx = 16 * whip * amp;
    ctx.deform.head.dx = 26 * whip * amp;
    return;
  }

  if (isAttacking || sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
    const isSupernova = intent === 'heavy' || intent === 'charge' || state.attackCount % 2 === 1;
    ctx.mode = isSupernova ? 'heavyAttack' : 'attack';
    ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : 4.8;
    const u = isAttacking ? attackU : sync.poseOverride === 'windup' ? 0.08 : 0.34;
    if (isAttacking && prevAttackU < 0.14 && u >= 0.14 && !state.impactFiredForAttack) {
      state.impactFiredForAttack = true;
      ctx.impactTriggered = true;
      if (isSupernova) ctx.seismicImpactTriggered = true;
      if (!reduced) applyTranshumanSquash(state, 1.32, 0.74, 2.6, -2.4);
    }

    if (u < 0.10) {
      const k = easeInOutCos(u / 0.10);
      ctx.frameIndex = isSupernova ? 19 : 18; // Beam charge or coiled twin-tendril windup!
      ctx.targetPosX = 28 * k * amp;
      ctx.hopYPx = reduced ? 0 : -12 * k * amp;
      ctx.deform.waist.scaleX = 1 + 0.10 * k;
      ctx.energyPulse = 1.0;
    } else if (u < 0.64) {
      const k = (u - 0.10) / 0.54;
      const surge = easeOutSine(Math.min(1, k * 2.2));
      ctx.frameIndex = isSupernova ? 20 : 21; // Emerald supernova roar or whipping tendril lash right on Cut-In Impact!
      const reach = isSupernova ? 176 : 212;
      ctx.targetPosX = (28 - reach * surge) * amp;
      ctx.hopYPx = reduced ? 0 : (-12 * (1 - surge) - 10 * Math.sin(k * Math.PI)) * amp;
      ctx.rotationRad = -0.14 * surge * amp;
      ctx.deform.waist.dx = -24 * surge * amp;
      ctx.deform.waist.scaleX = 1 + 0.12 * Math.sin(k * Math.PI);
      ctx.deform.head.dx = -36 * surge * amp;
      ctx.energyPulse = 1.0;
    } else {
      const k = (u - 0.64) / 0.36;
      const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
      ctx.frameIndex = 18; // Coiled twin-tendril recovery (cohesive cyber-brain silhouette!)
      ctx.targetPosX = (isSupernova ? -148 : -184) * inv * amp;
      ctx.rotationRad = -0.14 * inv * amp;
      ctx.energyPulse = 0.82 * inv + 0.2;
    }
    return;
  }

  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 22 : pickSeq([22, 18], elapsed, 2.4, idx);
    ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : 0.35;
    return;
  }

  if (isBristling || intent === 'charge' || intent === 'bolster' || intent === 'leech') {
    ctx.mode = 'bolster';
    ctx.frameIndex = reduced ? 17 : pickSeq([17, 19, 17, 18], elapsed, 2.6, idx);
    ctx.snakeSpinSpeedRadPerSec = reduced ? 0 : 2.6;
    ctx.energyPulse = 1.0;
    return;
  }

  // Colossal pulsing cosmic Cyber-Brain idle (no skull-morphing flashes!)
  ctx.mode = 'idle';
  ctx.frameIndex = reduced ? 16 : pickSeq([16, 17, 16, 18], elapsed, 2.2, idx);
  if (!reduced) {
    const pulse = Math.sin(elapsed * 3.2 + idx);
    ctx.deform.waist.scaleX = 1 + pulse * 0.048;
    ctx.deform.head.dy = -pulse * 5.5;
    ctx.deform.head.rotRad = Math.sin(elapsed * 1.9 + idx) * 0.045;
    ctx.swayAmpPx = 2.0;
  }
}

export function evaluateTranshumanArchetypeBranch(
  ctx: TranshumanEvalCtx,
  state: TranshumanJuiceState,
  sync: TranshumanCombatSyncInput,
  config: TranshumanJuiceConfig,
  elapsed: number,
  prevAttackU: number,
): void {
  const idx = sync.instanceIndex ?? 0;
  const reduced = Boolean(sync.reducedMotion);
  const amp = reduced ? 0 : Math.max(0.5, config.actionIntensity);
  const isDead = sync.hp <= 0 || Boolean(sync.dead);
  const isAttacking =
    !isDead && (sync.attackAnimTimer ?? 0) > 0 && (sync.attackAnimDuration ?? 0) > 0;
  const attackU = isAttacking
    ? Math.max(0, Math.min(0.999, 1 - sync.attackAnimTimer! / Math.max(0.01, sync.attackAnimDuration!)))
    : 0;
  const isHit = !isDead && (sync.staggerTimer ?? 0) > 0 && (sync.staggerDuration ?? 0) > 0;
  const hitU = isHit
    ? Math.max(0, Math.min(0.999, 1 - sync.staggerTimer! / Math.max(0.01, sync.staggerDuration!)))
    : 0;
  const isBristling = !isDead && (sync.bristleTimer ?? 0) > 0;

  switch (sync.archetype) {
    case 'wirehead':
      applyWireheadBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
    case 'headspace':
      applyHeadspaceBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
    case 'venus_99':
      applyVenusBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
    case 'cranium_bot':
      applyCraniumBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
    case 'chad_frame':
      applyChadBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
    case 'lucian_boss':
      applyLucianBranch(
        ctx, state, sync, elapsed, idx, amp, reduced, isDead, isAttacking, attackU, prevAttackU, isHit, hitU, isBristling,
      );
      break;
  }
}
