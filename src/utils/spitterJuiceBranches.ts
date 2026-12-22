/**
 * @file spitterJuiceBranches.ts
 * Branch frame selection & 4-knot spine pose helpers for the Bile Spitter (`spitter`).
 */

import type { SpitterAnimMode } from './spitterSpriteSheet';
import {
  applySpitterSquash,
  type SpitterCombatSyncInput,
  type SpitterJuiceState,
  type SpitterMeshDeform,
} from './spitterJuiceState';

export interface SpitterEvalCtx {
  mode: SpitterAnimMode;
  frameIndex: number;
  alpha: number;
  targetPosX: number;
  hopYPx: number;
  rotationRad: number;
  pustuleGlowIntensity: number;
  spitWindupProgress: number;
  spitStreamProgress: number;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  uvDistortPhase: number;
  tintRgba: [number, number, number, number];
  deform: SpitterMeshDeform;
}

export function applySpitterAttackBranch(
  ctx: SpitterEvalCtx,
  state: SpitterJuiceState,
  safeDt: number,
  hasCombatAttack: boolean,
  combatSync: SpitterCombatSyncInput | undefined,
  prevTriggerElapsed: number,
): void {
  const isClaw = hasCombatAttack && combatSync?.spitterAttackKind === 'claw';
  const u = hasCombatAttack
    ? Math.max(0, Math.min(0.999, 1 - combatSync!.attackAnimTimer! / combatSync!.attackAnimDuration!))
    : Math.max(0, Math.min(0.999, state.triggerElapsed / Math.max(0.01, state.triggerDuration)));
  const prevU = hasCombatAttack
    ? u - safeDt / Math.max(0.01, combatSync!.attackAnimDuration!)
    : prevTriggerElapsed / Math.max(0.01, state.triggerDuration);

  if (prevU < 0.22 && u >= 0.22) {
    applySpitterSquash(state, 1.28, 0.76, 2.3, -2.0);
    state.hitFlashTimer = Math.max(state.hitFlashTimer, 0.12);
  }

  if (isClaw) {
    ctx.mode = 'claw';
    if (u < 0.26) {
      const a = Math.sin((u / 0.26) * (Math.PI * 0.5));
      ctx.frameIndex = 8;
      ctx.targetPosX = a * 28;
      ctx.hopYPx -= a * 8;
      ctx.deform.waist.dx = -a * 9.5;
      ctx.deform.head.dx = -a * 15.5;
      ctx.rotationRad = a * 0.075;
      ctx.pustuleGlowIntensity = 0.70 + a * 0.22;
    } else if (u < 0.72) {
      const s = (u - 0.26) / 0.46;
      ctx.frameIndex = 9;
      ctx.targetPosX = -Math.sin(s * (Math.PI * 0.5)) * 104;
      ctx.hopYPx -= Math.sin(s * Math.PI) * 24;
      ctx.deform.pelvis.dx = 6.5;
      ctx.deform.waist.dx = 14.5;
      ctx.deform.head.dx = 22.5;
      ctx.rotationRad = -0.105;
      ctx.pustuleGlowIntensity = 0.94;
    } else {
      const r = (u - 0.72) / 0.28;
      const ease = 0.5 + 0.5 * Math.cos(r * Math.PI);
      ctx.frameIndex = 11;
      ctx.targetPosX = -104 * ease;
      ctx.deform.waist.dx = 7.5 * ease;
      ctx.deform.head.dx = 12.0 * ease;
      ctx.pustuleGlowIntensity = 0.56;
    }
    return;
  }

  ctx.mode = 'spit';
  if (u < 0.22) {
    const a = Math.sin((u / 0.22) * (Math.PI * 0.5));
    ctx.frameIndex = 4;
    ctx.targetPosX = a * 28;
    ctx.spitWindupProgress = a;
    ctx.deform.pelvis.dx = -a * 5.0;
    ctx.deform.waist.dx = -a * 11.5;
    ctx.deform.waist.dy = a * 3.5;
    ctx.deform.waist.scaleX = 1 + a * 0.16;
    ctx.deform.head.dx = -a * 18.0;
    ctx.deform.head.dy = -a * 5.0;
    ctx.deform.head.rotRad = -a * 0.13;
    ctx.rotationRad = a * 0.075;
    ctx.pustuleGlowIntensity = 0.62 + a * 0.36;
  } else if (u < 0.52) {
    const s = (u - 0.22) / 0.3;
    const thrust = Math.sin(s * (Math.PI * 0.5));
    ctx.frameIndex = 5;
    ctx.targetPosX = 28 * (1 - thrust) - thrust * 68;
    ctx.hopYPx -= Math.sin(s * Math.PI) * 14;
    ctx.spitStreamProgress = (u - 0.22) / 0.62;
    ctx.deform.pelvis.dx = 5.5 * thrust;
    ctx.deform.waist.dx = 13.0 * thrust;
    ctx.deform.waist.scaleX = 1.10 - 0.09 * s;
    ctx.deform.head.dx = 21.5 * thrust;
    ctx.deform.head.dy = 3.5 * thrust;
    ctx.deform.head.rotRad = 0.12 * thrust;
    ctx.rotationRad = -0.085 * thrust;
    ctx.pustuleGlowIntensity = 0.98;
  } else if (u < 0.84) {
    const f = (u - 0.52) / 0.32;
    ctx.frameIndex = 6;
    ctx.targetPosX = -46 * (1 - f * 0.35);
    ctx.spitStreamProgress = Math.min(1, (u - 0.22) / 0.62);
    ctx.deform.pelvis.dx = 2.8 * (1 - f * 0.3);
    ctx.deform.waist.dx = 7.0 * (1 - f * 0.3);
    ctx.deform.waist.scaleX = 0.95 + 0.05 * f;
    ctx.deform.head.dx = 12.0 * (1 - f * 0.3);
    ctx.deform.head.rotRad = 0.06 * (1 - f * 0.4);
    ctx.rotationRad = -0.035 * (1 - f * 0.5);
    ctx.pustuleGlowIntensity = 0.92 - f * 0.22;
  } else {
    const r = (u - 0.84) / 0.16;
    const ease = 0.5 + 0.5 * Math.cos(r * Math.PI);
    ctx.frameIndex = 7;
    ctx.targetPosX = -30 * ease;
    ctx.deform.waist.dx = 4.5 * ease;
    ctx.deform.head.dx = 7.5 * ease;
    ctx.pustuleGlowIntensity = 0.48;
  }
}
