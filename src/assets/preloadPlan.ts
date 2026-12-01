import type { CharacterId, EnemyArchetype } from '../engine/types';

export const ALL_ENEMY_ARCHETYPES: readonly EnemyArchetype[] = [
  'larva',
  'skitter',
  'stinger',
  'stalker',
  'spitter',
  'mutdog',
  'feral_nurse',
  'brute',
  'boss',
];

/**
 * Pure helper returning deduplicated enemy archetypes needed first for an encounter,
 * followed by the remaining enemy archetypes for background warmup.
 */
export function buildEnemyPreloadOrder(
  activeArchetypes: readonly EnemyArchetype[],
): { critical: EnemyArchetype[]; deferred: EnemyArchetype[] } {
  const seen = new Set<EnemyArchetype>();
  const critical: EnemyArchetype[] = [];
  for (let i = 0; i < activeArchetypes.length; i++) {
    const arch = activeArchetypes[i];
    if (!seen.has(arch)) {
      seen.add(arch);
      critical.push(arch);
    }
  }
  const deferred: EnemyArchetype[] = [];
  for (let i = 0; i < ALL_ENEMY_ARCHETYPES.length; i++) {
    const arch = ALL_ENEMY_ARCHETYPES[i];
    if (!seen.has(arch)) {
      deferred.push(arch);
    }
  }
  return { critical, deferred };
}

/**
 * Pure helper returning ordered background tasks for a given selected character.
 */
export function buildBackgroundTaskOrder(selectedChar: CharacterId): string[] {
  if (selectedChar === 'zuri') {
    return [
      'backdrop',
      'char:zuri',
      'char:zuri_drones',
      'enemy:stalker',
      'enemy:larva',
      'enemy:skitter',
      'enemy:stinger',
      'enemy:spitter',
      'enemy:mutdog',
      'enemy:feral_nurse',
      'enemy:brute',
      'enemy:boss',
      'char:zuri_emote',
      'nurse',
      'char:kira',
      'char:auraline',
      'char:kira_emote',
      'char:bozena',
      'char:baron',
      'char:leopold',
    ];
  }
  if (selectedChar === 'leopold') {
    return [
      'backdrop',
      'char:leopold',
      'enemy:stalker',
      'enemy:larva',
      'enemy:skitter',
      'enemy:stinger',
      'enemy:spitter',
      'enemy:mutdog',
      'enemy:feral_nurse',
      'enemy:brute',
      'enemy:boss',
      'nurse',
      'char:kira',
      'char:auraline',
      'char:zuri',
      'char:zuri_drones',
      'char:kira_emote',
      'char:zuri_emote',
      'char:bozena',
      'char:baron',
    ];
  }
  if (selectedChar === 'bozena') {
    return [
      'backdrop',
      'char:bozena',
      'char:baron',
      'enemy:stalker',
      'enemy:larva',
      'enemy:skitter',
      'enemy:stinger',
      'enemy:spitter',
      'enemy:mutdog',
      'enemy:feral_nurse',
      'enemy:brute',
      'enemy:boss',
      'nurse',
      'char:kira',
      'char:auraline',
      'char:zuri',
      'char:zuri_drones',
      'char:kira_emote',
      'char:zuri_emote',
      'char:leopold',
    ];
  }
  if (selectedChar === 'auraline') {
    return [
      'backdrop',
      'char:auraline',
      'enemy:stalker',
      'enemy:larva',
      'enemy:skitter',
      'enemy:stinger',
      'enemy:spitter',
      'enemy:mutdog',
      'enemy:feral_nurse',
      'enemy:brute',
      'enemy:boss',
      'nurse',
      'char:zuri',
      'char:zuri_drones',
      'char:zuri_emote',
      'char:kira',
      'char:kira_emote',
      'char:bozena',
      'char:baron',
      'char:leopold',
    ];
  }
  return [
    'backdrop',
    'char:kira',
    'enemy:stalker',
    'enemy:larva',
    'enemy:skitter',
    'enemy:stinger',
    'enemy:spitter',
    'enemy:mutdog',
    'enemy:feral_nurse',
    'enemy:brute',
    'enemy:boss',
    'char:kira_emote',
    'nurse',
    'char:auraline',
    'char:zuri',
    'char:zuri_drones',
    'char:zuri_emote',
    'char:bozena',
    'char:baron',
    'char:leopold',
  ];
}
