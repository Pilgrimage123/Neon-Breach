import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BARON_CELL_SIZE,
  BARON_SHEET_A_FRAMES,
  BARON_SHEET_FRAMES,
  BARON_SHEET_HEIGHT,
  BARON_SHEET_WIDTH,
  BARON_UNIFORM_ROW_SCALE,
  createInitialHeroAnimState,
  sampleBaronFrame,
  stepBaronAnimState,
  triggerBaronAnimation,
} from './baronSpriteSheet';

function readPngDimensions(relPath: string): { width: number; height: number } {
  const buf = fs.readFileSync(path.resolve(process.cwd(), relPath));
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('all 16 Baron 4x4 sprite sheet frames lie cleanly inside 1024x1024 bounds with collarRel and jawTipRel landmarks', () => {
  assert.equal(BARON_SHEET_A_FRAMES.length, 16);
  assert.equal(BARON_SHEET_FRAMES.length, 16);

  const dims = readPngDimensions('src/assets/sprites/baked/baron_sheet_a.png');
  assert.equal(dims.width, BARON_SHEET_WIDTH);
  assert.equal(dims.height, BARON_SHEET_HEIGHT);

  for (const frame of BARON_SHEET_FRAMES) {
    assert.equal(frame.w, BARON_CELL_SIZE);
    assert.equal(frame.h, BARON_CELL_SIZE);
    assert.ok(frame.x >= 0 && frame.y >= 0, `${frame.id} negative origin`);
    assert.ok(frame.x + frame.w <= BARON_SHEET_WIDTH, `${frame.id} overflows sheet width`);
    assert.ok(frame.y + frame.h <= BARON_SHEET_HEIGHT, `${frame.id} overflows sheet height`);
    assert.ok(frame.anchorX >= 115 && frame.anchorX <= 160, `${frame.id} invalid anchorX ${frame.anchorX}`);
    assert.equal(frame.rowScale, BARON_UNIFORM_ROW_SCALE);
    assert.ok(frame.collarRel !== undefined, `${frame.id} must carry collarRel`);
  }

  // Natural height parity (~97.9px)
  assert.ok(Math.abs(243 * BARON_UNIFORM_ROW_SCALE - 97.9) <= 0.5);

  // Jaw tip landmarks on snarl, nip, and Spectral-Jaw Chomp F10
  assert.ok(BARON_SHEET_FRAMES[3].jawTipRel !== undefined);
  assert.ok(BARON_SHEET_FRAMES[6].jawTipRel !== undefined);
  assert.ok(BARON_SHEET_FRAMES[10].jawTipRel !== undefined);
});

test('Baron idle transitions from snooty F0-F2 to high-tension snarl F3-F5 when leashTension > 0', () => {
  const idle = createInitialHeroAnimState();
  const baseCtx = { isDead: false, isVictory: false, hoveredColor: null, totalTime: 0.1 };

  const calm = sampleBaronFrame(idle, 0.016, { ...baseCtx, leashTension: 0 });
  assert.ok([0, 1, 2].includes(calm.frameIndex));
  assert.equal(calm.frameBlendAlpha, 1);

  const snarlFrames = new Set<number>();
  for (let t = 0; t < 1.0; t += 0.13) {
    const s = stepBaronAnimState(idle, 0.016, { ...baseCtx, totalTime: t, leashTension: 2 });
    snarlFrames.add(s.frameIndex);
  }
  assert.ok(snarlFrames.has(3) && snarlFrames.has(4) && snarlFrames.has(5));

  const defHover = stepBaronAnimState(idle, 0.016, { ...baseCtx, hoveredColor: 'defense' });
  assert.equal(defHover.frameIndex, 12);
});

test('Baron Unleashed Maul (dash_kick) sequences F8 -> F9 -> F10 -> F11 and emits chomp impact on F10', () => {
  const ctx = { isDead: false, isVictory: false, hoveredColor: null, totalTime: 1.0 };
  let state = triggerBaronAnimation(createInitialHeroAnimState(), 'dash_kick');
  const seen: number[] = [];
  const impactFrames: number[] = [];
  for (let i = 0; i < 42; i++) {
    const s = stepBaronAnimState(state, 0.02, ctx);
    state = s.state;
    if (!seen.includes(s.frameIndex)) seen.push(s.frameIndex);
    if (s.shouldEmitKickImpact) impactFrames.push(s.frameIndex);
  }
  assert.deepEqual(impactFrames, [10]);
  assert.deepEqual(seen.slice(0, 4), [8, 9, 10, 11]);
});
