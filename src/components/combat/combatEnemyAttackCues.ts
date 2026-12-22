import type { AnimationCue } from '../../engine/types';
import { shouldAuralineAegisCounter } from '../../utils/auralineSpriteSheet';
import { triggerCharacterAnimation } from '../../utils/characterAnimator';
import { KIRA_DODGE_DURATION, shouldKiraDodgeAttack } from '../../utils/kiraSpriteSheet';
import type { CutInActionKind, CutInStagingMode } from './CombatActionSequencer';
import {
  addOrGrowFloorBlood,
  emitBloodDroplets,
  spawnAlienBloodImpact,
  spawnStatusTrail,
} from './combatBloodSimulation';
import type { EnemyCueDispatchContext } from './combatEnemyCueDispatcher';
import { classifyEnemyAttackStaging } from './combatStagingClassifier';
import {
  addGroundFissure,
  drainTriggerImpacts,
  ensureEnemyAnim,
  spawnBruteKineticShards,
  spawnBurst,
  spawnFeralNurseIchorSpray,
  spawnFeralNurseLeapDust,
  spawnFloatingText,
  spawnMutdogDroolSplatter,
  spawnMutdogLeapDust,
  spawnStyledProjectileVolley,
  triggerEnemyHitStagger,
  triggerKiraDodgeVfx,
} from './combatVfx';
import { getEnemyStatusVisualFlags } from './mutantBlood';

export function dispatchEnemyAttackCue(
  cue: AnimationCue,
  ctx: EnemyCueDispatchContext,
  state: { cutInStarted: boolean; kiraDodgeScheduled: boolean },
): void {
  const {
    sim,
    combat,
    hero,
    batchKey,
    w,
    h,
    groundY,
    heroX,
    presCfg,
    tacticalViewActive,
    tempoScale,
    koIds,
    allActorIds,
    getEnemyPos,
    buildActorBounds,
    triggerEnemyKo,
  } = ctx;
  const charId = hero.characterId ?? 'kira';

  const attacker = combat.enemies.find((e) => e.id === cue.targetId);
  const attackerArch = attacker?.archetype ?? 'larva';
  const attackerPos = getEnemyPos(cue.targetId);
  const blocked = cue.blocked ?? 0;
  const armorDamage = cue.armorDamage ?? 0;
  const hpDamage = cue.hpDamage ?? (cue.value ?? 0);
  const reflected = cue.reflectedDamage ?? 0;
  const isAcid = cue.kind === 'enemy_acid';
  const isSpitterClawRend = attackerArch === 'spitter' && !isAcid && Boolean(cue.clawRend);
  const isBruteHeavy = attackerArch === 'brute' && !isAcid && Boolean(cue.heavySmash);
  const isMutdogPounce = attackerArch === 'mutdog' && !isAcid && Boolean(cue.clawRend);
  const isMutdogMaul = attackerArch === 'mutdog' && !isAcid && !isMutdogPounce;
  const isFeralNursePierce = attackerArch === 'feral_nurse' && !isAcid;

  const isStalkerAmbush = attackerArch === 'stalker' && blocked + hpDamage >= 10;
  const isLethal = hero.hp <= 0;
  const lowHp = hero.hp <= hero.maxHp * 0.35;
  const enemyClassification = classifyEnemyAttackStaging({
    archetype: attackerArch,
    cueKind: isAcid ? 'enemy_acid' : 'enemy_attack',
    clawRend: isSpitterClawRend,
  });
  const isStingerDart = enemyClassification.projectileProfile === 'stinger_dart';
  const isSpitterBile = enemyClassification.projectileProfile === 'acid_bile';
  const isHeadspaceLaser = enemyClassification.projectileProfile === 'visor_laser';
  const willKiraDodge = shouldKiraDodgeAttack({
    charId,
    isLethal,
    hpDamage,
    armorDamage,
  });
  const useCutInForEnemy =
    !tacticalViewActive && presCfg.enabled && Boolean(cue.targetId) && !state.cutInStarted;
  const isCritEnemy =
    !willKiraDodge &&
    (Boolean(cue.heavySmash) ||
      (isMutdogMaul && hpDamage >= 10) ||
      attackerArch === 'boss' ||
      attackerArch === 'lucian_boss' ||
      isStalkerAmbush ||
      isLethal ||
      hpDamage >= 12);

  if (cue.targetId) {
    const ea = ensureEnemyAnim(sim, cue.targetId);
    ea.lunge = 1;
    ea.lungeDir = -1;
    const baseAnimDur =
      attackerArch === 'spitter'
        ? isAcid
          ? 0.78
          : 0.56
        : attackerArch === 'brute'
          ? isBruteHeavy
            ? 0.74
            : 0.58
          : attackerArch === 'mutdog'
            ? isMutdogMaul
              ? 0.72
              : 0.58
            : attackerArch === 'feral_nurse'
              ? 0.86
              : 0.64;
    const cutInLeadSec =
      enemyClassification.stagingMode === 'melee'
        ? presCfg.windupSec * tempoScale
        : (presCfg.rangedBeat1Sec + presCfg.rangedWhipPanSec) * tempoScale;
    const cutInHoldSec = willKiraDodge
      ? KIRA_DODGE_DURATION + 0.04
      : (isCritEnemy ? presCfg.holdCritSec : presCfg.holdNormalSec) * tempoScale;
    const animDur = useCutInForEnemy
      ? Math.max(baseAnimDur, cutInLeadSec + cutInHoldSec + 0.06)
      : baseAnimDur;
    ea.attackAnimDuration = animDur;
    ea.attackAnimTimer = animDur;
    if (attackerArch === 'spitter') {
      ea.spitterAttackKind = isAcid ? 'spit' : 'claw';
    } else if (attackerArch === 'brute') {
      ea.bruteAttackKind = isBruteHeavy ? 'heavy' : 'attack';
    } else if (attackerArch === 'mutdog') {
      ea.mutdogAttackKind = isMutdogMaul ? 'maul' : 'pounce';
    }
    if (attacker) {
      const status = getEnemyStatusVisualFlags(attacker, sim.enemyInitialArmor.get(attacker.id));
      if (status.isBleeding || status.isShredded) {
        spawnStatusTrail(
          sim,
          attacker.archetype,
          attackerPos.x,
          attackerPos.x - w * 0.08,
          attackerPos.groundY,
          4,
        );
      }
    }
  }

  if (isLethal) {
    sim.heroState = triggerCharacterAnimation(sim.heroState, 'defeat', charId);
  }

  if (isAcid && attackerArch === 'spitter') {
    const mouthX = attackerPos.x - 42;
    const mouthY = attackerPos.groundY - 116;
    spawnBurst(sim, mouthX, mouthY, 8, '#FEF08A', 2, 0.7);
    sim.pendingImpacts.push({
      triggerOn: 'delay',
      delayRemaining: 0.17,
      execute: () => {
        spawnBurst(sim, mouthX - 8, mouthY, 16, '#FACC15', 2, 1.05);
        spawnBurst(sim, mouthX - 14, mouthY + 2, 12, '#A3E635', 2, 0.95);
        spawnBurst(sim, mouthX - 6, mouthY - 2, 8, '#FEF08A', 0, 0.85);
        emitBloodDroplets(
          sim,
          mouthX - 12,
          mouthY,
          attackerPos.groundY,
          10,
          1.15,
          'spitter',
          'kinetic',
          -1,
        );
      },
    });
  } else if (isHeadspaceLaser) {
    const visorX = attackerPos.x - 36;
    const visorY = attackerPos.groundY - 122;
    spawnBurst(sim, visorX, visorY, 10, '#EC4899', 1, 0.82);
    spawnBurst(sim, visorX - 4, visorY, 6, '#00F0FF', 0, 0.75);
  }

  const impactDelay = isAcid && attackerArch === 'spitter' ? 0.28 : isHeadspaceLaser ? 0.18 : 0.085;

  if (willKiraDodge) {
    state.kiraDodgeScheduled = true;
  }

  if (!useCutInForEnemy && enemyClassification.projectileProfile) {
    const liveAttackerX = cue.targetId
      ? sim.actionSequencer.getLiveActorX(cue.targetId, attackerPos.x)
      : attackerPos.x;
    const liveHeroX = sim.actionSequencer.getLiveActorX('hero', heroX);
    const spawnX = isSpitterBile ? liveAttackerX - 42 : liveAttackerX - 36;
    const spawnY = isSpitterBile
      ? attackerPos.groundY - 116
      : isHeadspaceLaser
        ? attackerPos.groundY - 122
        : attackerPos.groundY - 98;
    spawnStyledProjectileVolley(sim, {
      profile: enemyClassification.projectileProfile,
      sx: spawnX,
      sy: spawnY,
      tx: liveHeroX + 18,
      ty: groundY - 90,
      isCrit: isCritEnemy && !willKiraDodge,
      flightSec: Math.max(0.14, impactDelay),
    });
  }

  if (useCutInForEnemy && cue.targetId) {
    state.cutInStarted = true;
    const enemyActionKind: CutInActionKind = isCritEnemy ? 'crit' : 'normal';
    const enemyStagingMode: CutInStagingMode = enemyClassification.stagingMode;
    const flightSec = Math.max(0.11, presCfg.rangedWhipPanSec * tempoScale);
    void sim.actionSequencer
      .playCutIn(
        {
          id: batchKey,
          actionKind: enemyActionKind,
          stagingMode: enemyStagingMode,
          attackerId: cue.targetId,
          targetIds: ['hero'],
          allActorIds,
          attackerBounds: buildActorBounds(cue.targetId),
          targetBounds: [buildActorBounds('hero')],
          tempoScale,
          waitForExternalImpact: false,
          evadedTargetIds: willKiraDodge ? ['hero'] : undefined,
          hitstopOverrideSec: willKiraDodge ? 0.05 : undefined,
          holdDurationOverrideSec: willKiraDodge ? KIRA_DODGE_DURATION + 0.04 : undefined,
          replaceQueue: true,
          onProjectileSpawn: enemyClassification.projectileProfile
            ? () => {
                const projProfile = enemyClassification.projectileProfile!;
                const liveAttackerX = cue.targetId
                  ? sim.actionSequencer.getLiveActorX(cue.targetId, attackerPos.x)
                  : attackerPos.x;
                const liveHeroX = sim.actionSequencer.getLiveActorX('hero', heroX);
                const spawnX = isSpitterBile ? liveAttackerX - 42 : liveAttackerX - 36;
                const spawnY = isSpitterBile
                  ? attackerPos.groundY - 116
                  : isHeadspaceLaser
                    ? attackerPos.groundY - 122
                    : attackerPos.groundY - 98;
                spawnStyledProjectileVolley(sim, {
                  profile: projProfile,
                  sx: spawnX,
                  sy: spawnY,
                  tx: liveHeroX + 18,
                  ty: groundY - 90,
                  isCrit: isCritEnemy,
                  flightSec,
                });
              }
            : undefined,
          onImpactFrame: () => {
            const runCutIn = drainTriggerImpacts(sim, 'cutin_impact');
            if (runCutIn) runCutIn();
          },
        },
        presCfg,
        w,
        h,
      )
      .then(() => {
        if (sim.batchActiveKey === batchKey) {
          sim.lastCompletedBatchKey = batchKey;
          sim.onBatchComplete?.(batchKey);
        }
      });
  }

  sim.pendingImpacts.push({
    triggerOn: useCutInForEnemy ? 'cutin_impact' : 'delay',
    delayRemaining: useCutInForEnemy ? 0 : impactDelay,
    execute: () => {
      const liveHeroX = sim.actionSequencer.getLiveActorX('hero', heroX);
      const liveAttackerX = cue.targetId
        ? sim.actionSequencer.getLiveActorX(cue.targetId, attackerPos.x)
        : attackerPos.x;
      const liveAttackerPos = { ...attackerPos, x: liveAttackerX };

      if (isStalkerAmbush) {
        spawnBurst(sim, liveHeroX + 20, groundY - 92, 16, '#FF2E7E', 1, 1.25);
      }
      if (isStingerDart) {
        spawnBurst(sim, liveHeroX + 18, groundY - 92, 18, '#FB923C', 1, 1.18);
        spawnBurst(sim, liveHeroX + 14, groundY - 88, 12, '#FDBA74', 0, 0.95);
      }
      if (isMutdogPounce || isMutdogMaul) {
        spawnBurst(sim, liveHeroX + 18, groundY - 88, isMutdogMaul ? 16 : 12, '#A3E635', 1, 1.08);
        spawnBurst(sim, liveHeroX + 14, groundY - 84, isMutdogMaul ? 14 : 9, '#FB923C', 1, 1.02);
        spawnMutdogDroolSplatter(
          sim,
          liveAttackerX - 30,
          attackerPos.groundY - 88,
          attackerPos.groundY + 2,
          isMutdogMaul ? 12 : 8,
          -1,
          isMutdogMaul ? 1.15 : 0.9,
        );
        if (isMutdogMaul) {
          spawnMutdogLeapDust(sim, liveHeroX + 26, groundY, 14, 1.12);
        }
      }
      if (isFeralNursePierce) {
        spawnBurst(sim, liveHeroX + 18, groundY - 90, 16, '#F43F5E', 1, 1.08);
        spawnBurst(sim, liveHeroX + 14, groundY - 86, 12, '#E879F9', 1, 1.02);
        spawnBurst(sim, liveHeroX + 12, groundY - 88, 8, '#ECFEFF', 1, 0.94);
        spawnFeralNurseIchorSpray(
          sim,
          liveAttackerX - 28,
          attackerPos.groundY - 92,
          attackerPos.groundY + 2,
          10,
          -1,
          1.06,
        );
        spawnFeralNurseLeapDust(sim, liveHeroX + 24, groundY, 10, 0.95);
      }
      if (isSpitterClawRend) {
        spawnBurst(sim, liveHeroX + 18, groundY - 92, 12, '#A3E635', 2, 0.95);
        spawnBurst(sim, liveHeroX + 14, groundY - 88, 10, '#C026D3', 1, 1.0);
        if (hpDamage > 0 && attacker && !koIds.has(attacker.id) && cue.textLabel) {
          spawnBurst(sim, liveAttackerX - 4, attackerPos.groundY - 98, 14, '#A3E635', 1, 0.9);
          spawnBurst(sim, liveAttackerX, attackerPos.groundY - 92, 8, '#FFC700', 1, 0.7);
          spawnFloatingText(sim, liveAttackerX, attackerPos.y - 42, cue.textLabel, '#BEF264', 0.98);
        }
      }
      if (attackerArch === 'wirehead') {
        spawnBurst(sim, liveHeroX + 18, groundY - 90, 16, '#00F0FF', 1, 1.12);
        spawnBurst(sim, liveHeroX + 12, groundY - 86, 12, '#A3E635', 0, 0.96);
      } else if (isHeadspaceLaser) {
        spawnBurst(sim, liveHeroX + 16, groundY - 92, 18, '#FF2E97', 1, 1.15);
        spawnBurst(sim, liveHeroX + 14, groundY - 90, 14, '#00F0FF', 0, 1.04);
      } else if (attackerArch === 'venus_99') {
        spawnBurst(sim, liveHeroX + 20, groundY - 94, 16, '#EC4899', 1, 1.12);
        spawnBurst(sim, liveHeroX + 14, groundY - 88, 12, '#F472B6', 1, 1.02);
      } else if (attackerArch === 'cranium_bot') {
        spawnBurst(sim, liveHeroX + 18, groundY - 92, 16, '#A855F7', 1, 1.12);
        spawnBurst(sim, liveHeroX + 14, groundY - 86, 12, '#38BDF8', 0, 0.98);
        if (cue.heavySmash) {
          addGroundFissure(sim, liveHeroX + 28, groundY + 1, 0.95, 0.9);
        }
      } else if (attackerArch === 'chad_frame') {
        spawnBurst(sim, liveHeroX + 20, groundY - 90, 18, '#F59E0B', 1, 1.18);
        spawnBurst(sim, liveHeroX + 16, groundY - 84, 12, '#FEF08A', 0, 1.05);
        if (cue.heavySmash) {
          addGroundFissure(sim, liveHeroX + 30, groundY + 1, 1.1, 1.0);
          spawnBruteKineticShards(sim, liveHeroX + 28, groundY - 10, groundY + 2, 14, 'seismic', -1);
        }
      } else if (attackerArch === 'lucian_boss') {
        const isP2 = (attacker?.bossPhase ?? 1) >= 2;
        spawnBurst(sim, liveHeroX + 18, groundY - 92, 20, isP2 ? '#10B981' : '#FACC15', 1, 1.2);
        spawnBurst(sim, liveHeroX + 14, groundY - 88, 14, isP2 ? '#34D399' : '#FEF08A', 0, 1.05);
      }
      if (!isLethal) {
        if (willKiraDodge) {
          triggerKiraDodgeVfx(sim, liveHeroX, groundY);
          if (isAcid) {
            spawnBurst(sim, liveHeroX + 42, groundY - 34, 12, '#A3E635', 2, 0.8);
            addOrGrowFloorBlood(sim, liveHeroX + 42, groundY + 2, 3.2, 0, {
              owner: attackerArch,
              shapeKind: 'scorch_ring',
              plasmaColor: '#FACC15',
            });
          }
        } else if (hpDamage === 0) {
          const isAuralineAegis = shouldAuralineAegisCounter({
            charId,
            isLethal,
            hpDamage,
            armorDamage,
          });
          sim.heroState = triggerCharacterAnimation(
            sim.heroState,
            isAuralineAegis ? 'dodge' : 'guard',
            charId,
          );
          sim.shieldDomeTimer = 0.46;
          if (isAuralineAegis) {
            sim.auralineAegisDomeTimer = 0.62;
            spawnBurst(sim, liveHeroX + 40, groundY - 95, 14, '#FFC700', 1, 0.96);
          }
          sim.trauma = Math.min(1, sim.trauma + 0.14);
          spawnBurst(sim, liveHeroX + 38, groundY - 95, 16, '#00E5FF', 1, 0.9);
          if (isAcid) {
            spawnBurst(sim, liveHeroX + 36, groundY - 84, 16, '#FACC15', 2, 0.95);
            spawnBurst(sim, liveHeroX + 32, groundY - 82, 12, '#A3E635', 2, 0.85);
            addOrGrowFloorBlood(sim, liveHeroX + 28, groundY + 2, 3.6, 0, {
              owner: attackerArch,
              shapeKind: 'scorch_ring',
              plasmaColor: '#FACC15',
            });
          }
          spawnFloatingText(
            sim,
            liveHeroX,
            groundY - 145,
            isAuralineAegis ? 'AEGIS BLOCK' : 'BLOCKED',
            isAuralineAegis ? '#FDE047' : '#38BDF8',
            0.98,
          );
        } else {
          if (blocked > 0) {
            sim.shieldDomeTimer = 0.25;
            spawnBurst(sim, liveHeroX + 32, groundY - 95, 10, '#00E5FF', 1, 0.85);
          }
          sim.heroState = triggerCharacterAnimation(sim.heroState, 'hit', charId, {
            lowHpHit: lowHp,
          });
          sim.heroAnim.flashTimer = 0.085;
          sim.trauma = Math.min(
            1,
            sim.trauma +
              (isBruteHeavy
                ? 0.54
                : isStalkerAmbush
                  ? 0.48
                  : isMutdogMaul
                    ? 0.46
                    : 0.35),
          );
          spawnBurst(
            sim,
            liveHeroX + (isAcid ? 14 : 0),
            groundY - 85,
            isBruteHeavy || isStalkerAmbush || isMutdogMaul || isAcid || isStingerDart ? 22 : 14,
            isAcid
              ? '#FACC15'
              : isBruteHeavy || isStingerDart
                ? '#FB923C'
                : isMutdogMaul
                  ? '#A3E635'
                  : isStalkerAmbush
                    ? '#FF2E7E'
                    : '#FB7185',
            isAcid ? 2 : 0,
            isBruteHeavy || isMutdogMaul || isAcid || isStingerDart ? 1.08 : 0.9,
          );
          if (isAcid) {
            spawnBurst(sim, liveHeroX + 18, groundY - 88, 16, '#A3E635', 2, 0.98);
            spawnBurst(sim, liveHeroX + 16, groundY - 84, 10, '#FEF08A', 0, 0.88);
          }
          if (isBruteHeavy) {
            spawnBurst(sim, liveHeroX + 24, groundY - 12, 14, '#FACC15', 1, 1.0);
            const smashX = liveAttackerX - 44;
            addGroundFissure(sim, smashX, attackerPos.groundY + 1, 1.1, 1.0);
            spawnBruteKineticShards(
              sim,
              smashX,
              attackerPos.groundY - 10,
              attackerPos.groundY + 2,
              16,
              'seismic',
              -1,
            );
          }
          spawnAlienBloodImpact(
            sim,
            liveHeroX + (isAcid ? 12 : 0),
            groundY - 78,
            groundY,
            isAcid ? 'spitter' : 'hero_blood',
            isAcid || isStingerDart ? 'plasma' : 'melee',
            isBruteHeavy
              ? 1.05
              : isStalkerAmbush || isMutdogMaul || isAcid || isStingerDart
                ? 0.95
                : 0.75,
            false,
            -1,
            isAcid
              ? '#FACC15'
              : isStingerDart
                ? '#FB923C'
                : isMutdogMaul
                  ? '#A3E635'
                  : '#FB7185',
          );
          spawnFloatingText(
            sim,
            liveHeroX,
            groundY - 140,
            isStalkerAmbush
              ? `AMBUSH -${hpDamage}`
              : isStingerDart
                ? `STING -${hpDamage}`
                : isFeralNursePierce
                  ? `PIERCE -${hpDamage}`
                  : isMutdogMaul && hpDamage >= 10
                    ? `MAUL -${hpDamage}`
                    : `-${hpDamage}`,
            isAcid
              ? '#FACC15'
              : isBruteHeavy || isStingerDart
                ? '#FB923C'
                : isFeralNursePierce
                  ? '#F472B6'
                  : isMutdogMaul
                    ? '#BEF264'
                    : isStalkerAmbush
                      ? '#FF2E7E'
                      : '#FDA4AF',
            isBruteHeavy || isStalkerAmbush || isMutdogMaul || isStingerDart || isFeralNursePierce
              ? 1.15
              : 1.0,
          );
        }
      } else {
        sim.heroAnim.flashTimer = 0.1;
        sim.trauma = Math.min(1, sim.trauma + 0.55);
        spawnBurst(
          sim,
          liveHeroX,
          groundY - 80,
          22,
          isAcid ? '#FACC15' : '#FB7185',
          isAcid ? 2 : 0,
          1.05,
        );
        spawnAlienBloodImpact(
          sim,
          liveHeroX,
          groundY - 74,
          groundY,
          isAcid ? 'spitter' : 'hero_blood',
          isAcid ? 'plasma' : 'melee',
          1.15,
          true,
          -1,
          isAcid ? '#FACC15' : '#FB7185',
        );
        if (hpDamage > 0) {
          spawnFloatingText(sim, liveHeroX, groundY - 140, `-${hpDamage}`, '#FB7185', 1.15);
        }
      }

      if (reflected > 0 && cue.targetId) {
        const targetId = cue.targetId;
        triggerEnemyHitStagger(
          sim,
          targetId,
          liveAttackerPos,
          attackerArch,
          'plasma',
          1.1,
          koIds.has(targetId),
          1,
          '#00F0FF',
        );
        spawnBurst(sim, liveAttackerX, attackerPos.y, 12, '#00E5FF', 1, 0.9);
        spawnFloatingText(sim, liveAttackerX, attackerPos.y - 40, `-${reflected}`, '#38BDF8', 0.95);
        if (koIds.has(targetId)) triggerEnemyKo(targetId, 'plasma', '#00F0FF');
      }
    },
  });
}
