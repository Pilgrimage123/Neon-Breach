import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDamageToEnemy,
  evaluateReactiveEnemyShifts,
} from './combatEnemyDamage';
import { getCyberEventForNode } from './cyberEvents';
import { ENEMY_TEMPLATES } from './data';
import { buildEnemiesForNode } from './encounterBuilder';
import {
  createInitialRun,
  executeEnemyTurn,
  executeSingleEnemyAction,
} from './gameEngine';
import { getBossTelegraphIntel } from './mapBossAndEconomy';
import { getMetropolisDistricts } from './mapGenerator';
import { createCombatDirector, pickReinforcementArchetype } from './reinforcementDirector';
import { ARCHETYPE_THREAT_RATING, getEncounterBudgetForNode } from './threatRating';
import type { EnemyUnit, MapNode, RunState } from './types';

function makeBossRunWithEnemies(enemies: EnemyUnit[]): RunState {
  const run = createInitialRun(4242, 'kira', 3, false, undefined, 'lucian_kestrel');
  return {
    ...run,
    combat: {
      ...run.combat!,
      phase: 'PLAYER_RESOLVED',
      enemies,
    },
  };
}

test('Lucian Kestrel Villain Route spawns Transhumans and keeps Dr. Lindqvist default intact', () => {
  const lindqvistRun = createInitialRun(104729, 'kira', 3);
  assert.equal(lindqvistRun.villainRoute, 'dr_lindqvist');
  assert.deepEqual(
    lindqvistRun.combat!.enemies.map((e) => e.archetype),
    ['larva', 'stalker'],
  );

  const lucianRun = createInitialRun(104729, 'kira', 3, false, undefined, 'lucian_kestrel');
  assert.equal(lucianRun.villainRoute, 'lucian_kestrel');
  assert.deepEqual(
    lucianRun.combat!.enemies.map((e) => e.archetype),
    ['wirehead', 'headspace'],
  );

  const lucianBoss = buildEnemiesForNode('BOSS', 11, 104729, 0, undefined, 3, false, 'lucian_kestrel');
  assert.equal(lucianBoss[0].archetype, 'lucian_boss');
  assert.equal(lucianBoss[0].bossPhase, 1);

  const lucianBudget = getEncounterBudgetForNode('COMBAT', 7, 3, false, 'lucian_kestrel');
  assert.ok(lucianBudget.allowedArchetypes.includes('chad_frame'));
  assert.ok(ARCHETYPE_THREAT_RATING.lucian_boss > 0);

  const director = createCombatDirector('COMBAT', 4, lucianRun.hero, 3, 'lucian_kestrel');
  const reinf = pickReinforcementArchetype(director, 4, 'COMBAT', 101, 4, 25, 4);
  assert.ok(
    ['wirehead', 'headspace', 'venus_99', 'cranium_bot', 'chad_frame'].includes(reinf.archetype),
  );
});

test('Enemy Shield absorbs 100% damage with zero bleed-through and Cranium-Bot topples prone on HP breakthrough', () => {
  const cranium = buildEnemiesForNode('ELITE', 6, 777, 0, undefined, 3, false, 'lucian_kestrel')
    .find((e) => e.archetype === 'cranium_bot') ?? {
    id: 'enemy_cranium_1',
    archetype: 'cranium_bot' as const,
    hp: 22,
    maxHp: 22,
    armor: 0,
    shield: 10,
    recurringShield: 10,
    shieldPips: 0,
    maxShieldPips: 0,
    passive: 'none' as const,
    roleColor: 'violet' as const,
    intentCycle: ENEMY_TEMPLATES.cranium_bot.intentCycle.map((i) => ({ ...i })),
    currentIntentIndex: 0,
  };

  // Hit smaller than Shield: 0 HP loss, does NOT topple
  const absorbedRes = applyDamageToEnemy(cranium, 6, 0, false);
  assert.equal(absorbedRes.hpDamageDealt, 0);
  assert.equal(absorbedRes.enemy.shield, 4);
  assert.equal(absorbedRes.enemy.hp, 22);
  const afterSmall = evaluateReactiveEnemyShifts([cranium], [absorbedRes.enemy], 1);
  assert.equal(afterSmall[0].staggered, undefined);
  assert.equal(afterSmall[0].isProne, undefined);

  // Hit breaking through Shield into HP: triggers Comic Prone Topple
  const breakRes = applyDamageToEnemy(cranium, 14, 0, false);
  assert.equal(breakRes.enemy.shield, 0);
  assert.equal(breakRes.hpDamageDealt, 4);
  const afterBreak = evaluateReactiveEnemyShifts([cranium], [breakRes.enemy], 1);
  assert.equal(afterBreak[0].staggered, true);
  assert.equal(afterBreak[0].isProne, true);

  // Prone Cranium-Bot loses its turn getting up and skips Shield refresh
  const proneRun = makeBossRunWithEnemies([afterBreak[0]]);
  const hpBefore = proneRun.hero.hp;
  const afterTurn = executeSingleEnemyAction(proneRun, 0);
  assert.equal(afterTurn.hero.hp, hpBefore);
  assert.equal(afterTurn.combat!.enemies[0].shield, 0);
  assert.equal(afterTurn.combat!.enemies[0].isProne, false);

  // Non-prone Cranium-Bot refreshes 10 Shield after acting
  const standingRun = makeBossRunWithEnemies([{ ...cranium, shield: 0 }]);
  const afterStandingTurn = executeSingleEnemyAction(standingRun, 0);
  assert.equal(afterStandingTurn.combat!.enemies[0].shield, 10);
});

test('Venus-99 sheds across 3 forms with smooth HP flow-through and zero Acid', () => {
  const venus: EnemyUnit = {
    id: 'enemy_venus_1',
    archetype: 'venus_99',
    hp: 24,
    maxHp: 24,
    armor: 0,
    shieldPips: 1,
    maxShieldPips: 1,
    passive: 'none',
    roleColor: 'crimson',
    venusForm: 1,
    intentCycle: ENEMY_TEMPLATES.venus_99.intentCycle.map((i) => ({ ...i })),
    currentIntentIndex: 0,
  };

  // Crack Aegis Pip first
  const pipHit = applyDamageToEnemy(venus, 5, 0, false);
  assert.equal(pipHit.pipCracked, true);
  assert.equal(pipHit.enemy.hp, 24);

  // Drop to 50% HP -> Form 2 (Torso & Legs: Attack 5, no pause)
  const form2Hit = applyDamageToEnemy(pipHit.enemy, 12, 0, false);
  assert.equal(form2Hit.enemy.hp, 12);
  assert.equal(form2Hit.enemy.venusForm, 2);
  assert.equal(form2Hit.enemy.intentCycle.length, 1);
  assert.equal(form2Hit.enemy.intentCycle[0].value, 5);

  // Drop to 25% HP -> Form 3 (Only the Legs: Attack 4, no pause)
  const form3Hit = applyDamageToEnemy(form2Hit.enemy, 6, 0, false);
  assert.equal(form3Hit.enemy.hp, 6);
  assert.equal(form3Hit.enemy.venusForm, 3);
  assert.equal(form3Hit.enemy.intentCycle[0].value, 4);

  // Smooth flow-through: a massive hit from Form 1 can one-shot cleanly (no phase-lock)
  const lethalHit = applyDamageToEnemy(pipHit.enemy, 30, 0, false);
  assert.equal(lethalHit.defeated, true);
  assert.equal(lethalHit.enemy.hp, 0);
  assert.ok(!ENEMY_TEMPLATES.venus_99.intentCycle.some((i) => i.kind === 'acid'));
});

test('Lucian Kestrel 50% Phase Gate transforms into The Ouroboros Brain with interruptible Self-Recompile', () => {
  const lucian = buildEnemiesForNode('BOSS', 11, 4242, 0, undefined, 3, false, 'lucian_kestrel')[0];
  // Crack Aegis Pip
  const pipHit = applyDamageToEnemy(lucian, 5, 0, false);
  assert.equal(pipHit.pipCracked, true);

  // Massive hit crosses 50% Phase Gate -> locks at 54 HP, bossPhase = 2, swaps intentCycle
  const gateHit = applyDamageToEnemy(pipHit.enemy, 80, 0, false);
  assert.equal(gateHit.phaseGateHit, true);
  assert.equal(gateHit.enemy.hp, 54);
  assert.equal(gateHit.enemy.bossPhase, 2);
  assert.equal(gateHit.enemy.intentCycle[0].jamTile, true);
  assert.equal(gateHit.enemy.intentCycle[1].kind, 'charge');

  // Synapse Storm (Phase 2 Beat 1) jams a tile when hitting HP
  const runPhase2 = makeBossRunWithEnemies([gateHit.enemy]);
  const afterSynapse = executeEnemyTurn(runPhase2);
  assert.ok(afterSynapse.combat!.board.some((t) => t.isJammed));

  // Staggering Self-Recompile (Phase 2 Beat 2 Charge) skips the +14 HP heal
  const chargingBrain: EnemyUnit = {
    ...gateHit.enemy,
    hp: 40,
    currentIntentIndex: 1,
    staggered: true,
  };
  const runStaggered = makeBossRunWithEnemies([chargingBrain]);
  const afterInterrupted = executeSingleEnemyAction(runStaggered, 0);
  assert.equal(afterInterrupted.combat!.enemies[0].hp, 40);
  assert.equal(afterInterrupted.combat!.enemies[0].currentIntentIndex, 3);
});

test('District IV, Aevum Events, and Boss Telegraph localize for Lucian Kestrel in EN and CS', () => {
  const enDistricts = getMetropolisDistricts(12, 'en', 'lucian_kestrel');
  const csDistricts = getMetropolisDistricts(12, 'cs', 'lucian_kestrel');
  assert.equal(enDistricts[3].title, 'IV. Aevum Spire');
  assert.equal(csDistricts[3].title, 'IV. Věž Aevum');

  const enTelegraph = getBossTelegraphIntel('en', 3, 'lucian_kestrel');
  const csTelegraph = getBossTelegraphIntel('cs', 3, 'lucian_kestrel');
  assert.equal(enTelegraph.name, 'Lucian Kestrel');
  assert.equal(csTelegraph.gimmicks[2].badge, 'REKOMPILACE');

  const run = createInitialRun(104729, 'kira', 3, false, undefined, 'lucian_kestrel');
  const eventNode: MapNode = {
    id: 'n_3_0',
    layer: 3,
    lane: 0,
    type: 'EVENT',
    nextIds: [],
    cleared: false,
  };
  const seenEventIds = new Set<string>();
  for (let s = 0; s < 20; s++) {
    seenEventIds.add(getCyberEventForNode(eventNode, s, run.hero, 'en', 'lucian_kestrel').id);
  }
  assert.ok(seenEventIds.has('aevum_longevity_kiosk'));
  assert.ok(seenEventIds.has('wirehead_bliss_lounge'));
  assert.ok(!seenEventIds.has('rogue_ai_cache'));
});

test('Berserkers (Chad-Frame Overclock & Rabid MutDog Blood Frenzy), conditional intents, and live ADR-0001 spawners work', () => {
  // 1. Chad-Frame Gamer-Tilt Overclock: +2 enrageAtkBonus per HP hit, capped at +6
  const chad: EnemyUnit = {
    id: 'enemy_chad_1',
    archetype: 'chad_frame',
    hp: 38,
    maxHp: 38,
    armor: 0,
    shieldPips: 0,
    maxShieldPips: 1,
    passive: 'none',
    roleColor: 'gold',
    intentCycle: ENEMY_TEMPLATES.chad_frame.intentCycle.map((i) => ({ ...i })),
    currentIntentIndex: 0,
  };
  let currChad = chad;
  for (let hit = 1; hit <= 4; hit++) {
    const res = applyDamageToEnemy(currChad, 3, 0, false);
    currChad = evaluateReactiveEnemyShifts([currChad], [res.enemy], hit)[0];
  }
  assert.equal(currChad.enrageAtkBonus, 6);

  // 2. Rabid MutDog Blood Frenzy: < 50% HP triggers one-time +3 enrageAtkBonus
  const mutdog: EnemyUnit = {
    id: 'enemy_mutdog_1',
    archetype: 'mutdog',
    hp: 20,
    maxHp: 20,
    armor: 0,
    shieldPips: 0,
    maxShieldPips: 0,
    passive: 'none',
    roleColor: 'lime',
    intentCycle: ENEMY_TEMPLATES.mutdog.intentCycle.map((i) => ({ ...i })),
    currentIntentIndex: 0,
  };
  const dogHit = applyDamageToEnemy(mutdog, 12, 0, false);
  const enragedDog = evaluateReactiveEnemyShifts([mutdog], [dogHit.enemy], 1)[0];
  assert.equal(enragedDog.hp, 8);
  assert.equal(enragedDog.enrageAtkBonus, 3);

  // 3. Conditional intents on Lucian Phase 1 (if_play_attack +4) & Headspace (if_no_shield +3)
  assert.equal(ENEMY_TEMPLATES.lucian_boss.intentCycle[0].condition, 'if_play_attack');
  assert.equal(ENEMY_TEMPLATES.lucian_boss.intentCycle[0].conditionBonus, 4);
  assert.equal(ENEMY_TEMPLATES.headspace.intentCycle[2].condition, 'if_no_shield');
  assert.equal(ENEMY_TEMPLATES.headspace.intentCycle[2].conditionBonus, 3);

  // 4. Live ADR-0001 spawners: Loot Runner on golden_bounty, Plasma Barrel & Mercy Target on COMBAT, Decoy Totem on ELITE
  const bountyUnits = buildEnemiesForNode('COMBAT', 4, 100, 0, 'golden_bounty', 3, false);
  assert.ok(bountyUnits.some((e) => e.isLootRunner));

  let sawBarrel = false;
  let sawMercy = false;
  let sawTotem = false;
  for (let s = 1; s <= 40; s++) {
    const combatUnits = buildEnemiesForNode('COMBAT', 5, s, 1, undefined, 3, false);
    if (combatUnits.some((e) => e.propKind === 'plasma_barrel')) sawBarrel = true;
    if (combatUnits.some((e) => e.isMercyTarget)) sawMercy = true;
    const eliteUnits = buildEnemiesForNode('ELITE', 6, s, 0, undefined, 3, false);
    if (eliteUnits[0]?.propKind === 'decoy_totem') sawTotem = true;
  }
  assert.ok(sawBarrel, 'Expected plasma_barrel to spawn on mid/late COMBAT nodes');
  assert.ok(sawMercy, 'Expected isMercyTarget to spawn on mid-run COMBAT nodes');
  assert.ok(sawTotem, 'Expected decoy_totem to spawn on mid/late ELITE nodes');
});
