import { sampleDeathCollapseFrame } from './spriteSheetAnim';
import {
  type CrawlerCombatSyncInput,
  type CrawlerEvalCtx,
  type CrawlerJuiceConfig,
  type CrawlerJuiceState,
  applyCrawlerSquash,
} from './crawlerJuiceState';

const IDLE_SEQ_BY_VARIANT = {
  larva: [0, 1, 2, 3, 2, 1] as const,
  skitter: [0, 1, 2, 1, 3, 2, 1] as const,
  stinger: [0, 1, 2, 3, 4, 3, 1] as const,
};

const IDLE_FPS_BY_VARIANT = {
  larva: 7.4,
  skitter: 10.2,
  stinger: 8.6,
};

export function syncCrawlerCombatCues(
  state: CrawlerJuiceState,
  sync: CrawlerCombatSyncInput,
  safeDt: number,
): { prevAttackU: number } {
  let prevAttackU = 0;

  const atkTimer = sync.attackAnimTimer ?? 0;
  const atkDur = Math.max(0.05, sync.attackAnimDuration ?? 0.56);
  if (atkTimer > state.lastSeenAttackTimer + 0.04) {
    state.pounceImpactFired = false;
    if (!sync.reducedMotion) {
      applyCrawlerSquash(state, 1.24, 0.78, 1.8, -1.8);
    }
  }
  if (state.lastSeenAttackTimer > 0) {
    prevAttackU = Math.max(0, Math.min(1, 1 - state.lastSeenAttackTimer / atkDur));
  }
  state.lastSeenAttackTimer = atkTimer;

  const stagTimer = sync.staggerTimer ?? 0;
  if (stagTimer > state.lastSeenStaggerTimer + 0.04) {
    state.hitFlashTimer = 0.22;
    if (!sync.reducedMotion) {
      applyCrawlerSquash(state, 0.74, 1.28, -2.4, 2.8);
    }
  }
  state.lastSeenStaggerTimer = stagTimer;

  const brisTimer = sync.bristleTimer ?? 0;
  if (brisTimer > state.lastSeenBristleTimer + 0.04 && !sync.reducedMotion) {
    applyCrawlerSquash(state, 1.20, 0.82, 1.5, -1.4);
  }
  state.lastSeenBristleTimer = brisTimer;

  if (safeDt > 0 && state.hitFlashTimer > 0) {
    state.hitFlashTimer = Math.max(0, state.hitFlashTimer - safeDt);
  }

  return { prevAttackU };
}

export function evaluateCrawlerBranch(
  ctx: CrawlerEvalCtx,
  state: CrawlerJuiceState,
  sync: CrawlerCombatSyncInput,
  config: CrawlerJuiceConfig,
  elapsed: number,
  prevAttackU: number,
): void {
  const idx = sync.instanceIndex ?? 0;
  const reduced = Boolean(sync.reducedMotion);
  const amp = reduced ? 0 : Math.max(0.5, config.actionIntensity);
  const variant = sync.variant;

  // 1. Death / Collapse sequence across frames 8..15
  if (sync.dead) {
    ctx.mode = 'death';
    const death = sampleDeathCollapseFrame(sync.koProgress ?? 0, 8, 8, 0.78);
    ctx.frameIndex = death.frameIndex;
    ctx.alpha = death.alpha;
    return;
  }

  // 2. Hit / Pain violent recoil across frames 8..11 (always takes priority over static pose override)
  const isHit = (sync.staggerTimer ?? 0) > 0 && (sync.staggerDuration ?? 0) > 0;
  if (isHit) {
    ctx.mode = 'pain';
    const u = Math.max(0, Math.min(0.999, 1 - sync.staggerTimer! / Math.max(0.01, sync.staggerDuration!)));
    ctx.frameIndex = 8 + Math.min(3, Math.floor(u * 4));
    const whip = Math.sin(u * Math.PI) * Math.pow(1 - u, 0.72);
    const shudder = reduced ? 0 : Math.sin(u * 52) * (1 - u);
    ctx.targetPosX = (28 * whip + shudder * 5) * amp;
    ctx.hopYPx = reduced ? 0 : -16 * whip * amp;
    ctx.rotationRad = (0.18 * whip + shudder * 0.04) * amp;
    ctx.deform.pelvis.dx = 6 * whip * amp;
    ctx.deform.waist.dx = (14 * whip + shudder * 4) * amp;
    ctx.deform.waist.rotRad = 0.14 * whip * amp;
    ctx.deform.head.dx = (24 * whip + shudder * 6) * amp;
    ctx.deform.head.rotRad = 0.22 * whip * amp;
    return;
  }

  // 3. Explosive 8-frame Coiled Pounce + Parabolic Leap + Grounded Mandible Bite Attack (frames 0..7)
  // Runs during cut-ins so Crawlers animate smoothly into their strike apex instead of freezing on 1 frame.
  const isAttack = (sync.attackAnimTimer ?? 0) > 0 && (sync.attackAnimDuration ?? 0) > 0;
  if (isAttack) {
    ctx.mode = 'attack';
    const u = Math.max(0, Math.min(0.999, 1 - sync.attackAnimTimer! / Math.max(0.01, sync.attackAnimDuration!)));

    const leapHeight = variant === 'stinger' ? 54 : variant === 'skitter' ? 48 : 44;
    const lungeDist = variant === 'stinger' ? 128 : variant === 'skitter' ? 116 : 98;

    if (prevAttackU < 0.18 && u >= 0.18 && !state.pounceImpactFired) {
      state.pounceImpactFired = true;
      ctx.pounceImpactTriggered = true;
      if (!reduced) {
        applyCrawlerSquash(state, 1.32, 0.70, 2.6, -2.5);
      }
    }

    if (u < 0.06) {
      // Beat 1: Crisp rear-back coil!
      const k = 0.5 - 0.5 * Math.cos((u / 0.06) * Math.PI);
      ctx.frameIndex = u < 0.03 ? 0 : 1;
      ctx.targetPosX = 20 * k * amp;
      ctx.rotationRad = 0.12 * k * amp;
      ctx.deform.pelvis.dy = 6 * k;
      ctx.deform.waist.dx = 10 * k * amp;
      ctx.deform.waist.dy = 12 * k;
      ctx.deform.waist.scaleX = 1 + 0.12 * k;
      ctx.deform.head.dx = 14 * k * amp;
      ctx.deform.head.dy = 10 * k;
    } else if (u < 0.16) {
      // Beat 2: Explosive parabolic pounce leap right into Hero's face!
      const k = (u - 0.06) / 0.10;
      const surge = Math.sin(k * Math.PI * 0.5);
      const hangArc = Math.sin(k * Math.PI);
      ctx.frameIndex = k < 0.34 ? 2 : k < 0.68 ? 3 : 4;
      ctx.targetPosX = (20 - (20 + lungeDist) * surge) * amp;
      ctx.hopYPx = reduced ? 0 : -leapHeight * hangArc * amp;
      ctx.rotationRad = (0.12 - 0.32 * surge) * amp;
      ctx.deform.pelvis.dx = -6 * surge * amp;
      ctx.deform.waist.dx = -16 * surge * amp;
      ctx.deform.waist.scaleX = 0.90;
      ctx.deform.head.dx = -28 * surge * amp;
      ctx.deform.head.rotRad = -0.18 * surge * amp;
    } else if (u < 0.58) {
      // Beat 3: Grounded mandible bite crunch & follow-through at Cut-In Impact Beat!
      const k = (u - 0.16) / 0.42;
      const crunch = Math.sin(Math.min(1, k * 1.4) * Math.PI);
      ctx.frameIndex = k < 0.72 ? 5 : 6;
      ctx.targetPosX = -lungeDist * (1 - k * 0.14) * amp;
      ctx.rotationRad = -0.16 * (1 - k * 0.35) * amp;
      ctx.deform.waist.dx = -18 * (1 - k * 0.35) * amp;
      ctx.deform.waist.dy = 12 * crunch;
      ctx.deform.waist.scaleX = 1 + 0.14 * crunch;
      ctx.deform.head.dx = -28 * (1 - k * 0.35) * amp;
      ctx.deform.head.dy = 14 * crunch;
    } else {
      // Beat 4: Springy scuttle hop-back recovery!
      const k = (u - 0.58) / 0.42;
      const inv = 0.5 + 0.5 * Math.cos(k * Math.PI);
      ctx.frameIndex = k < 0.45 ? 6 : 7;
      ctx.targetPosX = -lungeDist * 0.86 * inv * amp;
      ctx.hopYPx = reduced ? 0 : -Math.sin(k * Math.PI) * 16 * amp;
      ctx.deform.waist.dx = -8 * inv * amp;
      ctx.deform.head.dx = -12 * inv * amp;
    }
    return;
  }

  // 4. Cut-in static pose fallback (only when no active multi-frame attack/hit animation is playing)
  if (sync.poseOverride && sync.poseOverride !== 'none') {
    if (sync.poseOverride === 'attack_pose' || sync.poseOverride === 'windup') {
      ctx.mode = 'attack';
      ctx.frameIndex = sync.poseOverride === 'windup' ? 2 : 5;
      ctx.rotationRad = -0.14 * amp;
      ctx.deform.waist.dx = -16 * amp;
      ctx.deform.head.dx = -24 * amp;
    } else if (sync.poseOverride === 'brace_pose') {
      ctx.mode = 'primed';
      ctx.frameIndex = 2;
      ctx.deform.waist.scaleX = 1.08;
    } else {
      ctx.mode = 'pain';
      ctx.frameIndex = 9;
      ctx.rotationRad = 0.16 * amp;
      ctx.deform.head.dx = 18 * amp;
    }
    return;
  }

  // 5. Staggered dizzy rattle
  if (sync.staggered) {
    ctx.mode = 'staggered';
    ctx.frameIndex = reduced ? 8 : Math.floor(elapsed * 8.5 + idx) % 2 === 0 ? 8 : 9;
    if (!reduced) {
      const wob = Math.sin(elapsed * 7.8 + idx);
      ctx.rotationRad = wob * 0.14;
      ctx.deform.waist.dx = wob * 8;
      ctx.deform.head.dx = wob * 14;
    }
    return;
  }

  // 6. Primed / Bristling hyper-jitter crouch
  if (sync.primed || (sync.bristleTimer ?? 0) > 0) {
    ctx.mode = 'primed';
    const seq = [2, 3, 4, 3] as const;
    ctx.frameIndex = reduced ? 3 : seq[Math.floor(Math.max(0, elapsed * 10.5 + idx)) % seq.length];
    if (!reduced) {
      const quiver = Math.sin(elapsed * 26 + idx);
      ctx.hopYPx = -Math.abs(Math.sin(elapsed * 9.5 + idx)) * 8 * amp;
      ctx.rotationRad = -0.08 + quiver * 0.04;
      ctx.deform.waist.dx = -6 + quiver * 3;
      ctx.deform.waist.scaleX = 1.06 + Math.abs(quiver) * 0.04;
      ctx.deform.head.dx = -11 + quiver * 4;
      ctx.uvDistortAmp = [0.0022, 0.0018];
    }
    return;
  }

  // 7. Over-the-top hyper-lively chittering, rearing & bouncing idle!
  ctx.mode = 'idle';
  const idleSeq = IDLE_SEQ_BY_VARIANT[variant];
  const idleFps = IDLE_FPS_BY_VARIANT[variant];
  ctx.frameIndex = reduced
    ? 0
    : idleSeq[Math.floor(Math.max(0, elapsed * idleFps + idx * 1.45)) % idleSeq.length];

  if (!reduced) {
    const bounceSpeed = variant === 'skitter' ? 7.8 : variant === 'stinger' ? 6.4 : 5.6;
    const bounceAmp = variant === 'skitter' ? 9.5 : variant === 'stinger' ? 8.0 : 6.5;
    const wave = Math.sin(elapsed * bounceSpeed + idx * 1.6);
    const hop = Math.abs(wave);
    ctx.hopYPx = -hop * bounceAmp * amp;
    ctx.rotationRad = wave * 0.065 * amp;
    ctx.deform.pelvis.dy = (1 - hop) * 4;
    ctx.deform.waist.dx = -wave * 5.5;
    ctx.deform.waist.dy = (1 - hop) * 7 - hop * 3.5;
    ctx.deform.waist.scaleX = 1 + (1 - hop) * 0.065;
    ctx.deform.head.dx = -wave * 9.5;
    ctx.deform.head.dy = (1 - hop) * 8 - hop * 5;
    ctx.deform.head.rotRad = -wave * 0.085;
    ctx.swayAmpPx = 2.4;
  }
}
