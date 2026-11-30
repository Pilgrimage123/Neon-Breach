import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOZENA_CELL_SIZE,
  BOZENA_PORTRAIT_BUST_CROP,
  BOZENA_SHEET_A_FRAMES,
  BOZENA_SHEET_B_FRAMES,
  BOZENA_SHEET_FRAMES,
  BOZENA_SHEET_HEIGHT,
  BOZENA_SHEET_WIDTH,
  BOZENA_UNIFORM_ROW_SCALE,
  createInitialHeroAnimState,
  sampleBozenaFrame,
  stepBozenaAnimState,
  triggerBozenaAnimation,
} from './bozenaSpriteSheet';

function readPngDimensions(relPath: string): { width: number; height: number } {
  const buf = fs.readFileSync(path.resolve(process.cwd(), relPath));
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('all 32 Bozena 4x4 sprite sheet frames lie cleanly inside 1024x1024 bounds with calibrated landmarks and Kira-parity scale', () => {
  assert.equal(BOZENA_SHEET_A_FRAMES.length, 16);
  assert.equal(BOZENA_SHEET_B_FRAMES.length, 16);
  assert.equal(BOZENA_SHEET_FRAMES.length, 32);

  const dimsA = readPngDimensions('src/assets/sprites/baked/bozena_sheet_a.png');
  const dimsB = readPngDimensions('src/assets/sprites/baked/bozena_sheet_b.png');
  assert.equal(dimsA.width, BOZENA_SHEET_WIDTH);
  assert.equal(dimsA.height, BOZENA_SHEET_HEIGHT);
  assert.equal(dimsB.width, BOZENA_SHEET_WIDTH);
  assert.equal(dimsB.height, BOZENA_SHEET_HEIGHT);

  for (const frame of BOZENA_SHEET_FRAMES) {
    assert.equal(frame.w, BOZENA_CELL_SIZE);
    assert.equal(frame.h, BOZENA_CELL_SIZE);
    assert.ok(frame.x >= 0 && frame.y >= 0, `${frame.id} negative origin`);
    assert.ok(frame.x + frame.w <= BOZENA_SHEET_WIDTH, `${frame.id} overflows sheet width`);
    assert.ok(frame.y + frame.h <= BOZENA_SHEET_HEIGHT, `${frame.id} overflows sheet height`);
    assert.ok(frame.anchorX >= 100 && frame.anchorX <= 150, `${frame.id} invalid anchorX ${frame.anchorX}`);
    assert.ok(frame.bottomY >= 250 && frame.bottomY <= 256, `${frame.id} must be sole-locked`);
    assert.equal(frame.rowScale, BOZENA_UNIFORM_ROW_SCALE);
    assert.ok(frame.leashHandRel !== undefined, `${frame.id} must carry leashHandRel`);
  }

  // Kira-parity standing height (~164px)
  assert.ok(Math.abs(248 * BOZENA_UNIFORM_ROW_SCALE - 163.9) <= 0.5);

  // Portrait bust crop fits inside F0 (256x256)
  assert.ok(
    BOZENA_PORTRAIT_BUST_CROP.x >= 0 &&
      BOZENA_PORTRAIT_BUST_CROP.y >= 0 &&
      BOZENA_PORTRAIT_BUST_CROP.x + BOZENA_PORTRAIT_BUST_CROP.w <= BOZENA_CELL_SIZE &&
      BOZENA_PORTRAIT_BUST_CROP.y + BOZENA_PORTRAIT_BUST_CROP.h <= BOZENA_CELL_SIZE,
  );

  // Crozier tip landmarks exist on attack frames
  assert.ok(BOZENA_SHEET_FRAMES[6].crozierTipRel !== undefined);
  assert.ok(BOZENA_SHEET_FRAMES[7].crozierTipRel !== undefined);
  assert.ok(BOZENA_SHEET_FRAMES[21].crozierTipRel !== undefined);
});

test('Bozena idle switches between calm F0-F3 and high-tension brace F16-F17 when leashTension > 0', () => {
  const idle = createInitialHeroAnimState();
  const baseCtx = { isDead: false, isVictory: false, hoveredColor: null, totalTime: 0.1 };

  const calm = sampleBozenaFrame(idle, 0.016, { ...baseCtx, leashTension: 0 });
  assert.ok([0, 1, 2, 3].includes(calm.frameIndex));
  assert.equal(calm.frameBlendAlpha, 1);

  const braceFrames = new Set<number>();
  for (let t = 0; t < 1.0; t += 0.17) {
    const brace = stepBozenaAnimState(idle, 0.016, { ...baseCtx, totalTime: t, leashTension: 2 });
    braceFrames.add(brace.frameIndex);
  }
  assert.ok(braceFrames.has(16) && braceFrames.has(17), 'high-tension idle must alternate F16-F17');

  const atkHover = stepBozenaAnimState(idle, 0.016, { ...baseCtx, hoveredColor: 'attack', leashTension: 0 });
  assert.equal(atkHover.frameIndex, 6);

  const unleashedHover = stepBozenaAnimState(idle, 0.016, { ...baseCtx, hoveredColor: 'attack', leashTension: 1 });
  assert.equal(unleashedHover.frameIndex, 11);

  const defHover = stepBozenaAnimState(idle, 0.016, { ...baseCtx, hoveredColor: 'defense' });
  assert.equal(defHover.frameIndex, 13);

  const techHover = stepBozenaAnimState(idle, 0.016, { ...baseCtx, hoveredColor: 'tech' });
  assert.equal(techHover.frameIndex, 27);
});

test('Bozena shoot, dash_kick (Unleashed Maul), and overdrive (Grand Verdict) emit combat triggers cleanly', () => {
  const ctx = { isDead: false, isVictory: false, hoveredColor: null, totalTime: 1.0 };

  let shootState = triggerBozenaAnimation(createInitialHeroAnimState(), 'shoot');
  const shootFrames: number[] = [];
  for (let i = 0; i < 40; i++) {
    const s = stepBozenaAnimState(shootState, 0.02, ctx);
    shootState = s.state;
    if (s.shouldEmitShot) shootFrames.push(s.frameIndex);
  }
  assert.deepEqual(shootFrames, [7]);

  let maulState = triggerBozenaAnimation(createInitialHeroAnimState(), 'dash_kick');
  const maulFrames: number[] = [];
  for (let i = 0; i < 45; i++) {
    const s = stepBozenaAnimState(maulState, 0.02, ctx);
    maulState = s.state;
    if (s.shouldEmitKickImpact) maulFrames.push(s.frameIndex);
  }
  assert.deepEqual(maulFrames, [11]);

  let odState = triggerBozenaAnimation(createInitialHeroAnimState(), 'overdrive');
  const odFrames: number[] = [];
  for (let i = 0; i < 50; i++) {
    const s = stepBozenaAnimState(odState, 0.02, ctx);
    odState = s.state;
    if (s.shouldEmitShot) odFrames.push(s.frameIndex);
  }
  assert.deepEqual(odFrames, [21]);
});
