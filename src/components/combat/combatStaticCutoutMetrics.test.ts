import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAKED_ENEMY_CUTOUT_BOUNDS,
  BAKED_ENEMY_PORTRAIT_BOUNDS,
} from '../../assets/sprites/baked/bakedBounds';
import { ALL_ENEMY_ARCHETYPES } from '../../assets/preloadPlan';
import type { EnemyUnit } from '../../engine/types';
import { computeEnemyHitBoxes, computeEnemySlotLayout } from './combatEnemyLayout';
import {
  computePortraitCutoutDrawMetrics,
  computeStaticCutoutDrawMetrics,
} from './combatStaticCutoutMetrics';

function makeTranshumanEnemy(
  id: string,
  archetype: EnemyUnit['archetype'],
): EnemyUnit {
  return {
    id,
    archetype,
    hp: 30,
    maxHp: 30,
    armor: archetype === 'chad_frame' ? 10 : 0,
    shieldPips: archetype === 'cranium_bot' ? 1 : 0,
    maxShieldPips: archetype === 'cranium_bot' ? 1 : 0,
    passive: 'none',
    roleColor: 'crimson',
    intentCycle: [{ kind: 'attack', value: 6 }],
    currentIntentIndex: 0,
  };
}

test('computeStaticCutoutDrawMetrics preserves aspect ratio for non-square cutouts and scales anchors', () => {
  const tall = computeStaticCutoutDrawMetrics(468, 512, 200, 0.5, 0.96);
  assert.equal(tall.drawH, 200);
  assert.ok(Math.abs(tall.drawW - 200 * (468 / 512)) < 0.01);
  assert.ok(Math.abs(tall.anchorX - tall.drawW * 0.5) < 0.01);
  assert.ok(Math.abs(tall.anchorY - tall.drawH * 0.96) < 0.01);

  const square = computeStaticCutoutDrawMetrics(512, 512, 160, 0.5, 0.96);
  assert.equal(square.drawW, 160);
  assert.equal(square.drawH, 160);

  const veryWide = computeStaticCutoutDrawMetrics(800, 400, 200, 0.5, 0.95);
  assert.ok(Math.abs(veryWide.drawW / veryWide.drawH - 2) < 0.01);
  assert.ok(veryWide.drawW <= 270.1);
});

test('computePortraitCutoutDrawMetrics fits non-square portraits within maxBoxDim without stretching', () => {
  const fit = computePortraitCutoutDrawMetrics(468, 512, 80, 0.5, 0.96);
  assert.equal(fit.drawH, 80);
  assert.ok(fit.drawW <= 80);
  assert.ok(Math.abs(fit.drawW / fit.drawH - 468 / 512) < 0.001);

  const wideFit = computePortraitCutoutDrawMetrics(640, 320, 80, 0.5, 0.95);
  assert.equal(wideFit.drawW, 80);
  assert.equal(wideFit.drawH, 40);
});

test('chad_frame spans 2 slots and wide hitbox while all archetypes keep valid baked bounds fallbacks', () => {
  const chad = makeTranshumanEnemy('e-chad', 'chad_frame');
  const wire = makeTranshumanEnemy('e-wire', 'wirehead');
  const layout = computeEnemySlotLayout([wire, chad]);
  assert.equal(layout.effectiveSlotCount, 3);
  assert.equal(layout.slotCenters[0], 0);
  assert.equal(layout.slotCenters[1], 1.5);

  const boxes = computeEnemyHitBoxes(1280, 360, [wire, chad]);
  assert.equal(boxes.length, 2);
  assert.ok(boxes[1].width > boxes[0].width);

  for (const arch of ALL_ENEMY_ARCHETYPES) {
    const cutout = BAKED_ENEMY_CUTOUT_BOUNDS[arch];
    const portrait = BAKED_ENEMY_PORTRAIT_BOUNDS[arch];
    assert.ok(cutout && cutout.bottomRatio > 0 && cutout.centerXRatio > 0);
    assert.ok(portrait && portrait.bottomRatio > 0 && portrait.centerXRatio > 0);
  }
});
