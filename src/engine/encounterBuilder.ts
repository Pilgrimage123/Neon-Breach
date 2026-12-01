import {
  CYBER_IMPLANT_IDS,
  DROPPABLE_SKILL_CHIP_IDS,
  ENEMY_TEMPLATES,
} from './data';
import {
  computeSmartScaledEnemyHp,
  getDifficultyProfile,
  isScalableDamageIntentKind,
  scaleEnemyIntentCycleForTier,
} from './difficulty';
import {
  MAX_ACTIVE_BRIDGE_ENEMIES,
  getEnemySlotSpan,
  getOccupiedBridgeSlotCount,
} from './directorBridgeIntents';
import {
  ARCHETYPE_THREAT_RATING,
  MULTI_ENEMY_TAX,
  computeEncounterThreatRating,
  getEncounterBudgetForNode,
} from './threatRating';
import type {
  CyberImplantId,
  DifficultyTier,
  EnemyArchetype,
  EnemyPropKind,
  EnemyUnit,
  MapNodeType,
  NodeModifier,
  VillainRouteId,
} from './types';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = items.slice();
  const rng = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function createPropUnit(
  propKind: EnemyPropKind,
  idSuffix: string,
  reviveData?: { archetype: EnemyArchetype; maxHp: number },
): EnemyUnit {
  if (propKind === 'plasma_barrel') {
    return {
      id: `prop_plasma_barrel_${idSuffix}`,
      archetype: 'larva',
      hp: 10,
      maxHp: 10,
      armor: 0,
      shieldPips: 0,
      maxShieldPips: 0,
      passive: 'volatile_burst',
      roleColor: 'orange',
      propKind: 'plasma_barrel',
      intentCycle: [{ kind: 'armor', value: 0 }],
      currentIntentIndex: 0,
      isZeroReward: true,
    };
  }
  if (propKind === 'decoy_totem') {
    return {
      id: `prop_decoy_totem_${idSuffix}`,
      archetype: 'skitter',
      hp: 5,
      maxHp: 5,
      armor: 2,
      shieldPips: 1,
      maxShieldPips: 1,
      passive: 'anchor_aegis',
      roleColor: 'blue',
      propKind: 'decoy_totem',
      intentCycle: [{ kind: 'armor', value: 2 }],
      currentIntentIndex: 0,
      isZeroReward: true,
    };
  }
  const revArch = reviveData?.archetype ?? 'stalker';
  return {
    id: `prop_bio_husk_${idSuffix}`,
    archetype: revArch,
    hp: 8,
    maxHp: 8,
    armor: 0,
    shieldPips: 0,
    maxShieldPips: 0,
    passive: 'volatile_burst',
    roleColor: 'violet',
    propKind: 'bio_husk',
    reviveTimer: 2,
    reviveArchetype: revArch,
    reviveMaxHp: reviveData?.maxHp ?? ENEMY_TEMPLATES[revArch].maxHp,
    intentCycle: [{ kind: 'armor', value: 0 }],
    currentIntentIndex: 0,
    isZeroReward: true,
  };
}

export function createLootRunnerUnit(idSuffix: string, bountyCredits = 25): EnemyUnit {
  return {
    id: `enemy_loot_runner_${idSuffix}`,
    archetype: 'skitter',
    hp: 18,
    maxHp: 18,
    armor: 4,
    shieldPips: 1,
    maxShieldPips: 1,
    passive: 'anchor_aegis',
    roleColor: 'gold',
    isLootRunner: true,
    escapeTurnsLeft: 3,
    bountyCredits,
    intentCycle: [
      { kind: 'armor', value: 4 },
      { kind: 'armor', value: 5 },
      { kind: 'armor', value: 6 },
    ],
    currentIntentIndex: 0,
  };
}

export function createMercyDroneUnit(idSuffix: string): EnemyUnit {
  return {
    id: `enemy_mercy_drone_${idSuffix}`,
    archetype: 'skitter',
    hp: 16,
    maxHp: 16,
    armor: 2,
    shieldPips: 0,
    maxShieldPips: 0,
    passive: 'anchor_aegis',
    roleColor: 'lime',
    isMercyTarget: true,
    intentCycle: [{ kind: 'attack', value: 3 }],
    currentIntentIndex: 0,
    isZeroReward: true,
  };
}

function createEnemyFromArchetype(
  archetype: EnemyArchetype,
  idSuffix: string,
  hpBonus = 0,
  initialIntentIndex = 0,
): EnemyUnit {
  const tpl = ENEMY_TEMPLATES[archetype];
  const cycleLen = Math.max(1, tpl.intentCycle.length);
  return {
    id: `enemy_${archetype}_${idSuffix}`,
    archetype,
    hp: tpl.maxHp + hpBonus,
    maxHp: tpl.maxHp + hpBonus,
    armor: tpl.startingArmor,
    shield: tpl.startingShield ?? 0,
    recurringShield: tpl.recurringShield,
    shieldPips: tpl.startingShieldPips,
    maxShieldPips: tpl.startingShieldPips,
    passive: tpl.passive,
    roleColor: tpl.roleColor,
    phaseGatePct: tpl.phaseGatePct,
    phaseGateTriggered: tpl.phaseGatePct ? false : undefined,
    venusForm: archetype === 'venus_99' ? 1 : undefined,
    bossPhase: archetype === 'lucian_boss' ? 1 : undefined,
    intentCycle: tpl.intentCycle.map((intent) => ({ ...intent })),
    currentIntentIndex: ((initialIntentIndex % cycleLen) + cycleLen) % cycleLen,
  };
}

export interface EncounterUnitSpec {
  archetype: EnemyArchetype;
  idSuffix: string;
  hpBonus: number;
  initialIntentIndex?: number;
}

export function buildEncounterSpec(
  nodeType: MapNodeType,
  layer: number,
  seed: number,
  lane = 0,
  difficultyTier: DifficultyTier = 3,
  isBreather = false,
  villainRoute: VillainRouteId = 'dr_lindqvist',
): EncounterUnitSpec[] {
  const diff = getDifficultyProfile(difficultyTier);
  const mode = diff.boardComplexity;
  const isLucian = villainRoute === 'lucian_kestrel';

  if (nodeType === 'BOSS') {
    const bossArch: EnemyArchetype = isLucian ? 'lucian_boss' : 'boss';
    const escortArch: EnemyArchetype = isLucian ? 'wirehead' : 'larva';
    if (mode === 'grandmaster') {
      return [
        { archetype: bossArch, idSuffix: 'boss_1', hpBonus: 0 },
        { archetype: escortArch, idSuffix: 'boss_escort_1', hpBonus: 0, initialIntentIndex: 0 },
      ];
    }
    return [{ archetype: bossArch, idSuffix: 'boss_1', hpBonus: 0 }];
  }
  if (
    nodeType === 'CYBER_CLINIC' ||
    nodeType === 'CHIP_DEALER' ||
    nodeType === 'MED_BAY' ||
    nodeType === 'EVENT'
  ) {
    return [];
  }
  // Stage 01 (Layer 0): Turn-1 Breathing Room
  if (layer === 0) {
    if (isLucian) {
      return [
        { archetype: 'wirehead', idSuffix: 'l0_1', hpBonus: 0, initialIntentIndex: 0 },
        { archetype: 'headspace', idSuffix: 'l0_2', hpBonus: 0, initialIntentIndex: 0 },
      ];
    }
    return [
      { archetype: 'larva', idSuffix: 'l0_1', hpBonus: 0, initialIntentIndex: 0 },
      { archetype: 'stalker', idSuffix: 'l0_2', hpBonus: 0, initialIntentIndex: 0 },
    ];
  }

  const budget = getEncounterBudgetForNode(nodeType, layer, difficultyTier, isBreather, villainRoute);
  const rng = mulberry32(seed + layer * 97 + lane * 31 + difficultyTier * 13);
  const selected: Exclude<EnemyArchetype, 'boss' | 'lucian_boss'>[] = [];
  const counts: Partial<Record<Exclude<EnemyArchetype, 'boss' | 'lucian_boss'>, number>> = {};
  let usedSlots = 0;

  if (nodeType === 'ELITE') {
    const anchor = isLucian ? 'chad_frame' : 'brute';
    if (budget.allowedArchetypes.includes(anchor)) {
      selected.push(anchor);
      counts[anchor] = 1;
      usedSlots += getEnemySlotSpan(anchor);
    }
  }

  for (let step = 0; step < 12 && selected.length < budget.maxUnits; step++) {
    const currentRating = computeEncounterThreatRating(selected);
    if (selected.length >= 2 && currentRating >= budget.minBudget) {
      break;
    }

    const candidates = budget.allowedArchetypes.filter((arch) => {
      const archMaxCopies =
        layer < 8 &&
        (arch === 'stalker' ||
          arch === 'spitter' ||
          arch === 'mutdog' ||
          arch === 'feral_nurse' ||
          arch === 'venus_99' ||
          arch === 'cranium_bot')
          ? 1
          : budget.maxCopiesPerArchetype;
      if ((counts[arch] ?? 0) >= archMaxCopies) return false;
      const span = getEnemySlotSpan(arch);
      if (usedSlots + span > MAX_ACTIVE_BRIDGE_ENEMIES) return false;
      const nextRating =
        currentRating + ARCHETYPE_THREAT_RATING[arch] + (selected.length > 0 ? MULTI_ENEMY_TAX : 0);
      return nextRating <= budget.maxBudget;
    });

    if (candidates.length === 0) break;
    const pick = candidates[Math.floor(rng() * candidates.length)];
    selected.push(pick);
    counts[pick] = (counts[pick] ?? 0) + 1;
    usedSlots += getEnemySlotSpan(pick);
  }

  if (selected.length === 0) {
    if (isLucian) {
      selected.push('wirehead', 'headspace');
    } else {
      selected.push('larva', 'stinger');
    }
  }

  return selected.map((archetype, idx) => ({
    archetype,
    idSuffix: `${nodeType === 'ELITE' ? 'elite' : isBreather ? `l${layer}_${lane}_b` : `l${layer}_${lane}`}_${idx + 1}`,
    hpBonus: 0,
    initialIntentIndex: 0,
  }));
}

export function buildEnemiesForNode(
  nodeType: MapNodeType,
  layer: number,
  seed: number,
  lane = 0,
  modifier?: NodeModifier,
  difficultyTier: DifficultyTier = 3,
  isBreather = false,
  villainRoute: VillainRouteId = 'dr_lindqvist',
): EnemyUnit[] {
  const units = buildEncounterSpec(
    nodeType,
    layer,
    seed,
    lane,
    difficultyTier,
    isBreather,
    villainRoute,
  ).map((spec) => {
    const isOvercharged = modifier === 'overcharged_hazard';
    const tpl = ENEMY_TEMPLATES[spec.archetype];
    const scaledHp = computeSmartScaledEnemyHp(
      spec.archetype,
      tpl.maxHp,
      spec.hpBonus,
      difficultyTier,
    );
    const overchargeBonus = isOvercharged ? Math.max(2, Math.round(scaledHp * 0.15)) : 0;
    const baseUnit = createEnemyFromArchetype(
      spec.archetype,
      spec.idSuffix,
      scaledHp - tpl.maxHp + overchargeBonus,
      spec.initialIntentIndex ?? 0,
    );
    baseUnit.intentCycle = scaleEnemyIntentCycleForTier(baseUnit.intentCycle, difficultyTier);
    if (isOvercharged) {
      baseUnit.armor += 1;
      baseUnit.intentCycle = baseUnit.intentCycle.map((intent) => ({
        ...intent,
        value:
          isScalableDamageIntentKind(intent.kind) && intent.value > 0
            ? Math.max(1, Math.round(intent.value * 1.15))
            : intent.value,
      }));
    }
    return baseUnit;
  });

  if (units.length === 0 || layer === 0 || isBreather) {
    return units;
  }

  const rng = mulberry32(seed + layer * 151 + lane * 43 + 7);
  let usedSlots = getOccupiedBridgeSlotCount(units);
  const tag = `l${layer}_${lane}`;

  if (
    nodeType === 'COMBAT' &&
    (modifier === 'golden_bounty' || modifier === 'double_credits') &&
    usedSlots < MAX_ACTIVE_BRIDGE_ENEMIES
  ) {
    units.push(createLootRunnerUnit(tag));
    usedSlots++;
  } else if (
    nodeType === 'COMBAT' &&
    layer >= 2 &&
    layer <= 8 &&
    usedSlots < MAX_ACTIVE_BRIDGE_ENEMIES &&
    rng() < 0.25
  ) {
    units.push(createMercyDroneUnit(tag));
    usedSlots++;
  }

  if (
    nodeType === 'COMBAT' &&
    layer >= 3 &&
    usedSlots < MAX_ACTIVE_BRIDGE_ENEMIES &&
    rng() < 0.35
  ) {
    units.push(createPropUnit('plasma_barrel', tag));
    usedSlots++;
  }

  if (
    nodeType === 'ELITE' &&
    layer >= 6 &&
    usedSlots < MAX_ACTIVE_BRIDGE_ENEMIES &&
    rng() < 0.35
  ) {
    units.unshift(createPropUnit('decoy_totem', tag));
  }

  return units;
}

export function pickSkillChipChoices(
  seed: number,
  count = 2,
  ownedDefIds: readonly string[] = [],
  excludeDefIds: readonly string[] = [],
): string[] {
  if (DROPPABLE_SKILL_CHIP_IDS.length === 0) return [];
  const ownedSet = new Set(ownedDefIds);
  const excludeSet = new Set(excludeDefIds);

  const freshUnowned = deterministicShuffle(
    DROPPABLE_SKILL_CHIP_IDS.filter((id) => !ownedSet.has(id) && !excludeSet.has(id)),
    seed,
  );
  const freshOwned = deterministicShuffle(
    DROPPABLE_SKILL_CHIP_IDS.filter((id) => ownedSet.has(id) && !excludeSet.has(id)),
    seed + 31,
  );
  const fallback = deterministicShuffle(
    DROPPABLE_SKILL_CHIP_IDS.filter((id) => excludeSet.has(id)),
    seed + 67,
  );

  return [...freshUnowned, ...freshOwned, ...fallback].slice(0, count);
}

export function pickImplantChoices(owned: readonly CyberImplantId[], seed: number): CyberImplantId[] {
  const available = CYBER_IMPLANT_IDS.filter((id) => !owned.includes(id));
  const pool = available.length >= 3 ? available : CYBER_IMPLANT_IDS;
  return deterministicShuffle(pool, seed).slice(0, 3);
}
