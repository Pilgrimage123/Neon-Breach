import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEOPOLD_CELL_HEIGHT,
  LEOPOLD_CELL_WIDTH,
  LEOPOLD_PORTRAIT_BUST_CROP,
  LEOPOLD_SHEET_A_FRAMES,
  LEOPOLD_SHEET_B_FRAMES,
  LEOPOLD_SHEET_C_FRAMES,
  LEOPOLD_SHEET_D_FRAMES,
  LEOPOLD_SHEET_FRAMES,
  LEOPOLD_SHEET_HEIGHT,
  LEOPOLD_SHEET_OPTIONS,
  LEOPOLD_SHEET_WIDTH,
  LEOPOLD_UNIFORM_ROW_SCALE,
  createInitialHeroAnimState,
  sampleLeopoldFrame,
  stepLeopoldAnimState,
  triggerLeopoldAnimation,
} from './leopoldSpriteSheet';

test('LEOPOLD_SHEET_FRAMES defines 32 calibrated 300x448 cells across 4 sheets', () => {
  assert.equal(LEOPOLD_SHEET_WIDTH, 1200);
  assert.equal(LEOPOLD_SHEET_HEIGHT, 896);
  assert.equal(LEOPOLD_CELL_WIDTH, 300);
  assert.equal(LEOPOLD_CELL_HEIGHT, 448);
  assert.equal(LEOPOLD_UNIFORM_ROW_SCALE, 0.523);
  assert.equal(LEOPOLD_SHEET_OPTIONS.removeDarkBackground, true);

  assert.equal(LEOPOLD_SHEET_A_FRAMES.length, 8);
  assert.equal(LEOPOLD_SHEET_B_FRAMES.length, 8);
  assert.equal(LEOPOLD_SHEET_C_FRAMES.length, 8);
  assert.equal(LEOPOLD_SHEET_D_FRAMES.length, 8);
  assert.equal(LEOPOLD_SHEET_FRAMES.length, 32);

  for (let i = 0; i < 32; i++) {
    const f = LEOPOLD_SHEET_FRAMES[i];
    const expectedSheetIndex = Math.floor(i / 8);
    const expectedSheet = (['combat', 'surge', 'guard', 'emote'] as const)[expectedSheetIndex];
    assert.equal(f.sheetIndex, expectedSheetIndex);
    assert.equal(f.sheet, expectedSheet);
    assert.equal(f.w, 300);
    assert.equal(f.h, 448);
    assert.equal(f.rowScale, LEOPOLD_UNIFORM_ROW_SCALE);
    assert.ok(f.anchorX > 100 && f.anchorX < 200, `F${i} anchorX=${f.anchorX} out of range`);
    assert.ok(f.bottomY >= 440 && f.bottomY <= 448, `F${i} bottomY=${f.bottomY} out of range`);
    assert.ok(f.saberHiltRel, `F${i} missing saberHiltRel`);
    assert.ok(f.saberTipRel, `F${i} missing saberTipRel`);
    assert.ok(f.monocleRel, `F${i} missing monocleRel`);
  }

  assert.ok(LEOPOLD_PORTRAIT_BUST_CROP.x >= 0);
  assert.ok(LEOPOLD_PORTRAIT_BUST_CROP.y >= 0);
  assert.ok(LEOPOLD_PORTRAIT_BUST_CROP.x + LEOPOLD_PORTRAIT_BUST_CROP.w <= LEOPOLD_CELL_WIDTH);
  assert.ok(LEOPOLD_PORTRAIT_BUST_CROP.y + LEOPOLD_PORTRAIT_BUST_CROP.h <= LEOPOLD_CELL_HEIGHT);
});

test('Leopold idle loop cycles F0..F3, responds to hoveredColor, and triggers ambient emotes', () => {
  const init = createInitialHeroAnimState();
  const s0 = sampleLeopoldFrame(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 0.1,
  });
  assert.equal(s0.frameIndex, 0);
  assert.equal(s0.frameBlendAlpha, 1);

  const sAtk = stepLeopoldAnimState(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: 'attack',
    totalTime: 0.1,
  });
  assert.equal(sAtk.frameIndex, 6);

  const sDef = stepLeopoldAnimState(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: 'defense',
    totalTime: 0.1,
  });
  assert.equal(sDef.frameIndex, 17);

  const sTech = stepLeopoldAnimState(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: 'tech',
    totalTime: 0.1,
  });
  assert.equal(sTech.frameIndex, 28);

  const sEmote1 = stepLeopoldAnimState(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 2.5,
  });
  assert.equal(sEmote1.frameIndex, 29);

  const sEmote2 = stepLeopoldAnimState(init, 0.016, {
    isDead: false,
    isVictory: false,
    hoveredColor: null,
    totalTime: 6.8,
  });
  assert.equal(sEmote2.frameIndex, 30);
});

test('Leopold combat modes emit one-shot triggers and maintain crisp cuts', () => {
  // shoot -> Touché Thrust (F6)
  let state = triggerLeopoldAnimation(createInitialHeroAnimState(), 'shoot');
  let shots = 0;
  for (let i = 0; i < 30; i++) {
    const sample = stepLeopoldAnimState(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 1 + i * 0.02,
    });
    assert.equal(sample.frameBlendAlpha, 1);
    if (sample.shouldEmitShot) shots++;
    state = sample.state;
  }
  assert.equal(shots, 1);

  // dash_kick -> Split-Leg Flèche (F14)
  state = triggerLeopoldAnimation(createInitialHeroAnimState(), 'dash_kick');
  let impacts = 0;
  let sawF14 = false;
  for (let i = 0; i < 42; i++) {
    const sample = stepLeopoldAnimState(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 2 + i * 0.02,
    });
    if (sample.frameIndex === 14) sawF14 = true;
    if (sample.shouldEmitKickImpact) impacts++;
    state = sample.state;
  }
  assert.ok(sawF14);
  assert.equal(impacts, 1);

  // overdrive -> Grand Fleche (F22)
  state = triggerLeopoldAnimation(createInitialHeroAnimState(), 'overdrive');
  let sawF22 = false;
  impacts = 0;
  for (let i = 0; i < 48; i++) {
    const sample = stepLeopoldAnimState(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 3 + i * 0.02,
    });
    if (sample.frameIndex === 22) sawF22 = true;
    if (sample.shouldEmitKickImpact) impacts++;
    state = sample.state;
  }
  assert.ok(sawF22);
  assert.equal(impacts, 1);

  // dodge -> Riposte Counter-Thrust (F19)
  state = triggerLeopoldAnimation(createInitialHeroAnimState(), 'dodge');
  shots = 0;
  let sawF19 = false;
  for (let i = 0; i < 38; i++) {
    const sample = stepLeopoldAnimState(state, 0.02, {
      isDead: false,
      isVictory: false,
      hoveredColor: null,
      totalTime: 4 + i * 0.02,
    });
    if (sample.frameIndex === 19) sawF19 = true;
    if (sample.shouldEmitShot) shots++;
    state = sample.state;
  }
  assert.ok(sawF19);
  assert.equal(shots, 1);
});
