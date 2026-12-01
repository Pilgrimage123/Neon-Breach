import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBackgroundTaskOrder, buildEnemyPreloadOrder } from './preloadPlan';

test('buildEnemyPreloadOrder deduplicates critical encounter enemies and defers remaining archetypes', () => {
  const plan = buildEnemyPreloadOrder(['stalker', 'stalker', 'larva']);
  assert.deepEqual(plan.critical, ['stalker', 'larva']);
  assert.deepEqual(plan.deferred, [
    'skitter',
    'stinger',
    'spitter',
    'mutdog',
    'feral_nurse',
    'brute',
    'boss',
  ]);
});

test('buildEnemyPreloadOrder returns all enemies in deferred when encounter list is empty', () => {
  const plan = buildEnemyPreloadOrder([]);
  assert.deepEqual(plan.critical, []);
  assert.deepEqual(plan.deferred, [
    'larva',
    'skitter',
    'stinger',
    'stalker',
    'spitter',
    'mutdog',
    'feral_nurse',
    'brute',
    'boss',
  ]);
});

test('buildBackgroundTaskOrder prioritizes selected character combat assets ahead of alternate hero', () => {
  const kiraOrder = buildBackgroundTaskOrder('kira');
  assert.equal(kiraOrder[0], 'backdrop');
  assert.equal(kiraOrder[1], 'char:kira');
  assert.ok(
    kiraOrder.indexOf('char:kira') < kiraOrder.indexOf('char:auraline'),
    'Expected Kira combat frames before Auraline',
  );
  assert.ok(
    kiraOrder.indexOf('enemy:stalker') < kiraOrder.indexOf('char:kira_emote'),
    'Expected enemies before non-critical emote sheet',
  );

  const auralineOrder = buildBackgroundTaskOrder('auraline');
  assert.equal(auralineOrder[0], 'backdrop');
  assert.equal(auralineOrder[1], 'char:auraline');
  assert.ok(
    auralineOrder.indexOf('char:auraline') < auralineOrder.indexOf('char:kira'),
    'Expected Auraline frames before Kira',
  );

  const zuriOrder = buildBackgroundTaskOrder('zuri');
  assert.equal(zuriOrder[0], 'backdrop');
  assert.equal(zuriOrder[1], 'char:zuri');
  assert.equal(zuriOrder[2], 'char:zuri_drones');
  assert.ok(
    zuriOrder.indexOf('char:zuri_drones') < zuriOrder.indexOf('char:kira'),
    'Expected Zuri and drone frames before Kira',
  );
  assert.ok(
    zuriOrder.indexOf('enemy:stalker') < zuriOrder.indexOf('char:zuri_emote'),
    'Expected enemies before Zuri emote sheet',
  );
  assert.ok(kiraOrder.includes('nurse'), 'Expected nurse preload task for Bio-Med Bay');
  assert.ok(auralineOrder.includes('nurse'), 'Expected nurse preload task for Bio-Med Bay');
  assert.ok(zuriOrder.includes('nurse'), 'Expected nurse preload task for Bio-Med Bay');

  const bozenaOrder = buildBackgroundTaskOrder('bozena');
  assert.equal(bozenaOrder[0], 'backdrop');
  assert.equal(bozenaOrder[1], 'char:bozena');
  assert.equal(bozenaOrder[2], 'char:baron');
  assert.ok(
    bozenaOrder.indexOf('char:baron') < bozenaOrder.indexOf('char:kira'),
    'Expected Bozena and Baron frames before Kira',
  );
  assert.ok(bozenaOrder.includes('nurse'), 'Expected nurse preload task for Bio-Med Bay');

  const leopoldOrder = buildBackgroundTaskOrder('leopold');
  assert.equal(leopoldOrder[0], 'backdrop');
  assert.equal(leopoldOrder[1], 'char:leopold');
  assert.ok(
    leopoldOrder.indexOf('char:leopold') < leopoldOrder.indexOf('char:kira'),
    'Expected Leopold frames before Kira',
  );
  assert.ok(leopoldOrder.includes('nurse'), 'Expected nurse preload task for Bio-Med Bay');
  assert.ok(bozenaOrder.includes('char:kira_emote') && bozenaOrder.includes('char:zuri_emote'), 'Expected emote parity for Bozena');
  assert.ok(leopoldOrder.includes('char:kira_emote') && leopoldOrder.includes('char:zuri_emote'), 'Expected emote parity for Leopold');
});
