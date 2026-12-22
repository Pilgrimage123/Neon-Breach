import {
  TRANSHUMAN_CANONICAL_HEIGHT,
  type TranshumanArchetype,
  type TranshumanFrameSample,
} from '../../utils/transhumanSpriteSheet';
import type { CoreEnemySpriteContext } from './combatEnemyCoreSpritePass';
import { drawCanvas2DCutInFlash } from './combatHeroSpritePass';
import { hexToRgba } from './mutantBlood';
import {
  createDefaultShaderUniforms,
  createIdentityControlPoints,
  deriveEnemyDeformAndUniforms,
} from './stageSpriteAdapter';

export function renderTranshumanEnemySprite(
  c: CoreEnemySpriteContext,
  arch: TranshumanArchetype,
  sample: TranshumanFrameSample,
): void {
  const frames = c.sim.transhumanFrames.get(arch);
  const juice = c.sim.transhumanJuiceSamples?.get(c.enemy.id);
  const frameIndex = juice ? juice.frameIndex : sample.frameIndex;
  const frameCanvas = frames?.[frameIndex] ?? frames?.[0];
  if (!frameCanvas) return;

  const f = juice ? juice.frame : sample.frame;
  const scaleBoost = juice ? juice.scaleBoost : sample.scaleBoost;
  const drawScale = (c.size / TRANSHUMAN_CANONICAL_HEIGHT) * scaleBoost;
  const drawW = f.w * drawScale;
  const drawH = f.h * drawScale;
  const anchorX = f.anchorX * drawScale;
  const anchorY = f.bottomY * drawScale;
  const worldX = juice ? c.spriteX : c.ex + c.cutInShiftX;
  const hoverAndHopY = juice
    ? (juice.hoverOffsetYPx + (c.ea?.dead ? 0 : juice.hopYPx)) * drawScale
    : sample.hoverOffsetYPx;
  const worldY =
    c.enemyGroundY +
    hoverAndHopY +
    (c.ea?.dead ? 0 : c.stagger.dy * 0.45);
  const facingSign = juice ? juice.facingScale : 1;
  const totalRot =
    (c.ea?.dead ? 0 : c.stagger.rot * 0.32 + c.enemyCutIn.leanRad) +
    (juice ? juice.rotationRad : sample.tiltRad);
  const energyPulse = juice ? juice.energyPulse : sample.energyPulse;
  const isOuroborosPhase2 = juice ? juice.isOuroborosPhase2 : sample.isOuroborosPhase2;
  const snakeRotationRad = juice ? juice.snakeRotationRad : sample.snakeRotationRad;

  // Phase 2 Boss Layer 1: Independently rotating Ouroboros metallic snake orbital ring
  const snakeCanvas = isOuroborosPhase2 ? c.sim.ouroborosSnakeCanvas : null;
  if (snakeCanvas) {
    const ringSize = Math.max(drawW, drawH) * 1.18;
    const ringCenterY = worldY - anchorY * 0.54;
    const ringAlpha = c.koAlpha * (c.webglRenderer ? 0.94 : 0.94 * c.canvasBystanderMul);
    if (c.webglRenderer) {
      const ringUniforms = createDefaultShaderUniforms();
      ringUniforms.flashRgba = [0.22, 0.96, 0.78, 0.14 + energyPulse * 0.24];
      c.webglRenderer.drawSprite({
        id: `enemy:${c.enemy.id}:ouroboros_snake`,
        primarySource: snakeCanvas,
        worldX,
        worldY: ringCenterY,
        widthPx: ringSize,
        heightPx: ringSize,
        anchorOffsetXPx: ringSize * 0.5,
        anchorOffsetYPx: ringSize * 0.5,
        facingSign: 1,
        rotationRad: snakeRotationRad,
        alpha: ringAlpha,
        drawPriority: c.enemyCutIn.drawPriority - 0.1,
        deform: createIdentityControlPoints(),
        uniforms: ringUniforms,
      });
    } else {
      const { baseCtx } = c;
      baseCtx.save();
      baseCtx.globalAlpha = ringAlpha;
      baseCtx.translate(worldX, ringCenterY);
      baseCtx.rotate(snakeRotationRad);
      baseCtx.drawImage(snakeCanvas, -ringSize * 0.5, -ringSize * 0.5, ringSize, ringSize);
      baseCtx.restore();
    }
  }

  const { deform, uniforms } = deriveEnemyDeformAndUniforms({
    archetype: arch,
    idx: c.idx,
    ea: c.ea,
    isDead: c.isDead,
    staggerShearPx: c.stagger.shearPx,
    staggerBioFlashAlpha: c.stagger.bioFlashAlpha,
    breathScaleX: juice ? c.stagger.scaleXMul : c.breathScaleX * sample.scaleXMul,
    breathScaleY: juice ? c.stagger.scaleYMul : c.breathScaleY * sample.scaleYMul,
    frameBlendAlpha: 1,
    bioEmissiveRgb: c.bioEmissiveRgb,
    isPrimedOrCharging: c.isPrimedOrCharging || energyPulse > 0.65,
    isAcidOrPustuleActive: c.isAcidOrPustuleActive,
    isStaggeredStatus: Boolean(c.enemy.staggered),
    elapsed: c.elapsed,
    tacticalViewActive: c.tacticalViewActive,
    transhumanJuice: juice,
    cutIn: c.enemyCutIn,
    facingSign,
  });

  if (c.webglRenderer) {
    c.webglRenderer.drawSprite({
      id: `enemy:${c.enemy.id}`,
      primarySource: frameCanvas,
      worldX,
      worldY,
      widthPx: drawW,
      heightPx: drawH,
      anchorOffsetXPx: anchorX,
      anchorOffsetYPx: anchorY,
      facingSign,
      rotationRad: totalRot,
      alpha: c.koAlpha,
      drawPriority: c.enemyCutIn.drawPriority,
      deform,
      uniforms,
    });
    return;
  }

  const sx = uniforms.squashStretch[0];
  const sy = uniforms.squashStretch[1];
  const { baseCtx } = c;
  baseCtx.save();
  baseCtx.globalAlpha = c.koAlpha * c.canvasBystanderMul;
  baseCtx.translate(worldX, worldY);
  baseCtx.rotate(totalRot);
  baseCtx.scale(facingSign * sx, sy);
  baseCtx.drawImage(frameCanvas, -anchorX, -anchorY, drawW, drawH);

  if (
    (c.ea && c.ea.flashTimer > 0) ||
    (!c.ea?.dead && c.stagger.bioFlashAlpha > 0.04) ||
    c.enemyCutIn.flashRgba ||
    juice?.flashRgba
  ) {
    baseCtx.globalCompositeOperation = 'lighter';
    const flash = c.enemyCutIn.flashRgba ?? juice?.flashRgba;
    if (flash) {
      drawCanvas2DCutInFlash(baseCtx, flash, drawW * 0.36, -drawH * 0.44);
    } else if (c.ea && c.ea.flashTimer > 0) {
      baseCtx.fillStyle = 'rgba(255, 255, 255, 0.54)';
      baseCtx.beginPath();
      baseCtx.arc(0, -drawH * 0.44, drawW * 0.32, 0, Math.PI * 2);
      baseCtx.fill();
    }
    if (!c.ea?.dead && c.stagger.bioFlashAlpha > 0.04) {
      baseCtx.fillStyle = hexToRgba(c.enemyBio.freshEmissive, c.stagger.bioFlashAlpha);
      baseCtx.beginPath();
      baseCtx.ellipse(4, -drawH * 0.46, drawW * 0.28, drawH * 0.34, 0.2, 0, Math.PI * 2);
      baseCtx.fill();
    }
  }
  baseCtx.restore();
}
