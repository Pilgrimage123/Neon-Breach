import type { HeroAnimMode } from './heroAnimator';
import type { ActorJuiceSnapshot } from '../components/combat/SpriteJuiceFeedbackHandler';
import type { SequencerFrameState } from '../components/combat/CombatActionSequencer';
import {
  type LeopoldJuiceState,
  applyLeopoldHatImpulse,
  applyLeopoldSquash,
  setLeopoldFrame,
} from './leopoldJuiceState';
import { type JuiceMeshDeform, createNeutralMeshDeform } from './proceduralJuiceCore';
import { type SequenceKeyframe, sampleSequence } from './spriteSheetAnim';

export interface LeopoldBranchFrame {
  xProgress: number;
  hopYPx: number;
  rotationRad: number;
  deform: JuiceMeshDeform;
  tintRgba: [number, number, number, number];
  uvDistortAmp: [number, number];
  uvDistortFreq: number;
  shouldEmitShot: boolean;
  shouldEmitKickImpact: boolean;
  isDashing: boolean;
  isSurgeBlast: boolean;
  toucheIntensity: number;
  flecheIntensity: number;
  grandFlecheIntensity: number;
  riposteIntensity: number;
}

const IDLE_BREATH_FRAMES = [0, 1, 2, 3] as const;

const TOUCHE_THRUST_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 4, until: 0.10, xProgress: 0.28, yHopPx: 0, dashing: true },
  { frameIndex: 5, until: 0.20, xProgress: 0.62, yHopPx: 0, dashing: true },
  { frameIndex: 6, until: 0.40, xProgress: 0.92, yHopPx: 0, dashing: true },
  { frameIndex: 7, until: 0.50, xProgress: 0.45, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.56, xProgress: 0, yHopPx: 0, dashing: false },
];

const FLECHE_SURGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.10, xProgress: 0.18, yHopPx: -6, dashing: true },
  { frameIndex: 9, until: 0.22, xProgress: 0.46, yHopPx: -26, dashing: true },
  { frameIndex: 10, until: 0.32, xProgress: 0.66, yHopPx: 0, dashing: true },
  { frameIndex: 11, until: 0.40, xProgress: 0.72, yHopPx: 0, dashing: true },
  { frameIndex: 12, until: 0.48, xProgress: 0.84, yHopPx: -4, dashing: true },
  { frameIndex: 13, until: 0.54, xProgress: 0.92, yHopPx: -6, dashing: true },
  { frameIndex: 14, until: 0.68, xProgress: 0.98, yHopPx: -4, dashing: true },
  { frameIndex: 15, until: 0.74, xProgress: 0.45, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.78, xProgress: 0, yHopPx: 0, dashing: false },
];

const GRAND_FLECHE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 20, until: 0.16, xProgress: 0.08, yHopPx: 0, dashing: false },
  { frameIndex: 21, until: 0.34, xProgress: 0.48, yHopPx: -34, dashing: true },
  { frameIndex: 22, until: 0.68, xProgress: 0.94, yHopPx: -24, dashing: true },
  { frameIndex: 23, until: 0.84, xProgress: 0.36, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.90, xProgress: 0, yHopPx: 0, dashing: false },
];

const RIPOSTE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 18, until: 0.22, xProgress: -0.14, yHopPx: 0, dashing: true },
  { frameIndex: 19, until: 0.54, xProgress: 0.24, yHopPx: 0, dashing: true },
  { frameIndex: 23, until: 0.66, xProgress: 0.06, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.72, xProgress: 0, yHopPx: 0, dashing: false },
];

export function resolveLeopoldCutInFrameIndex(
  cutIn: ActorJuiceSnapshot,
  seqPhase: SequencerFrameState['phase'] | undefined,
  heroMode: HeroAnimMode | string | undefined,
  fallbackIndex: number,
): number {
  if (heroMode === 'dodge' || heroMode === 'victory' || heroMode === 'defeat') {
    return fallbackIndex;
  }
  if (!cutIn.active || cutIn.poseOverride === 'none') return fallbackIndex;
  if (
    cutIn.poseOverride === 'attack_pose' &&
    fallbackIndex > 0 &&
    (heroMode === 'shoot' || heroMode === 'dash_kick' || heroMode === 'overdrive')
  ) {
    return fallbackIndex;
  }
  const isWindup = seqPhase === 'windup';
  if (cutIn.poseOverride === 'attack_pose') {
    if (heroMode === 'overdrive') return isWindup ? 20 : 22;
    if (heroMode === 'dash_kick') return isWindup ? 11 : 14;
    return isWindup ? 5 : 6;
  }
  if (cutIn.poseOverride === 'brace_pose') return 17;
  if (cutIn.poseOverride === 'recoil_pose') return 24;
  return fallbackIndex;
}

export function stepLeopoldBranch(
  state: LeopoldJuiceState,
  hoveredColor: string | null,
  totalTime: number,
  deformScale: number,
  reducedMotion: boolean,
): LeopoldBranchFrame {
  const out: LeopoldBranchFrame = {
    xProgress: 0,
    hopYPx: 0,
    rotationRad: 0,
    deform: createNeutralMeshDeform(),
    tintRgba: [1, 1, 1, 1],
    uvDistortAmp: [0, 0],
    uvDistortFreq: 10,
    shouldEmitShot: false,
    shouldEmitKickImpact: false,
    isDashing: false,
    isSurgeBlast: false,
    toucheIntensity: 0,
    flecheIntensity: 0,
    grandFlecheIntensity: 0,
    riposteIntensity: 0,
  };

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (hoveredColor === 'attack') {
      frameIndex = 6;
    } else if (hoveredColor === 'defense') {
      frameIndex = 17;
    } else if (hoveredColor === 'tech') {
      frameIndex = 28;
    } else if (!reducedMotion) {
      const cycle = totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) {
        frameIndex = 29;
      } else if (cycle >= 6.4 && cycle < 7.8) {
        frameIndex = 30;
      } else {
        frameIndex =
          IDLE_BREATH_FRAMES[Math.floor(totalTime / 0.34) % IDLE_BREATH_FRAMES.length];
      }
    }
    setLeopoldFrame(state, frameIndex);

    if (!reducedMotion) {
      const breath = Math.sin(totalTime * 2.3);
      const sway = Math.sin(totalTime * 1.4);
      const hatFollowX = Math.sin(totalTime * 1.4 - 0.5);
      const hatFollowY = Math.sin(totalTime * 2.3 - 0.55);
      out.deform.pelvis = {
        dx: 0,
        dy: breath * 0.35 * deformScale,
        rotRad: 0,
        scaleX: 1 - breath * 0.003,
      };
      out.deform.waist = {
        dx: sway * 0.9 * deformScale,
        dy: breath * 1.0 * deformScale,
        rotRad: sway * 0.015 * deformScale,
        scaleX: 1 + breath * 0.006,
      };
      out.deform.head = {
        dx: (sway * 1.4 + hatFollowX * 0.9) * deformScale,
        dy: (breath * 1.4 + hatFollowY * 1.0) * deformScale,
        rotRad: (sway * 0.022 + hatFollowX * 0.014) * deformScale,
        scaleX: 1,
      };
    }
    return out;
  }

  const t = Math.min(state.elapsed, state.duration);

  if (state.mode === 'shoot') {
    const s = sampleSequence(TOUCHE_THRUST_SEQ, t);
    setLeopoldFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx;
    out.isDashing = s.dashing;
    out.toucheIntensity = s.frameIndex === 6 ? 1.0 : 0.45;
    if (s.frameIndex === 6 && state.emittedShots < 1) {
      state.emittedShots = 1;
      out.shouldEmitShot = true;
      applyLeopoldSquash(state, 1.05, 0.92, 0.55, -0.5);
      applyLeopoldHatImpulse(state, -110, 38, -1.25);
      state.flashTimer = 0.14;
      state.flashDuration = 0.14;
      state.flashColorRgba = [1.0, 0.65, 0.18, 0.46];
    }
    if (s.frameIndex === 5) {
      out.deform.waist = {
        dx: -2.2 * deformScale,
        dy: 1.6 * deformScale,
        rotRad: -0.032 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: -3.2 * deformScale,
        dy: 2.2 * deformScale,
        rotRad: -0.044 * deformScale,
        scaleX: 1,
      };
    } else if (s.frameIndex === 6) {
      out.deform.pelvis = {
        dx: 2.0 * deformScale,
        dy: 0.8 * deformScale,
        rotRad: 0.03 * deformScale,
        scaleX: 1.01,
      };
      out.deform.waist = {
        dx: 5.4 * deformScale,
        dy: 1.2 * deformScale,
        rotRad: 0.078 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: 7.4 * deformScale,
        dy: 1.8 * deformScale,
        rotRad: 0.095 * deformScale,
        scaleX: 1,
      };
    }
  } else if (state.mode === 'dash_kick') {
    const s = sampleSequence(FLECHE_SURGE_SEQ, t);
    setLeopoldFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx;
    out.isDashing = s.dashing;
    out.isSurgeBlast = s.frameIndex >= 11 && s.frameIndex <= 14;
    out.flecheIntensity = s.frameIndex === 14 ? 1.0 : 0.65;
    if (s.frameIndex === 14 && !state.flechePeakFired) {
      state.flechePeakFired = true;
      state.emittedShots = 1;
      state.emittedKickImpact = true;
      out.shouldEmitShot = true;
      out.shouldEmitKickImpact = true;
      applyLeopoldSquash(state, 1.07, 0.88, 0.75, -0.75);
      applyLeopoldHatImpulse(state, -145, 42, -1.65);
      state.flashTimer = 0.20;
      state.flashDuration = 0.20;
      state.flashColorRgba = [1.0, 0.58, 0.16, 0.52];
    }
    if (s.frameIndex === 14) {
      out.deform.pelvis = {
        dx: 2.4 * deformScale,
        dy: 1.0 * deformScale,
        rotRad: 0.04 * deformScale,
        scaleX: 1.02,
      };
      out.deform.waist = {
        dx: 6.4 * deformScale,
        dy: 1.6 * deformScale,
        rotRad: 0.095 * deformScale,
        scaleX: 1.03,
      };
      out.deform.head = {
        dx: 8.8 * deformScale,
        dy: 2.2 * deformScale,
        rotRad: 0.12 * deformScale,
        scaleX: 1.01,
      };
      out.tintRgba = [1.22, 1.06, 0.92, 1];
      if (!reducedMotion) {
        out.uvDistortAmp = [0.0035, 0.0018];
        out.uvDistortFreq = 22;
      }
    }
  } else if (state.mode === 'overdrive') {
    const s = sampleSequence(GRAND_FLECHE_SEQ, t);
    setLeopoldFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx;
    out.isDashing = s.dashing;
    out.grandFlecheIntensity = s.frameIndex === 22 ? 1.0 : 0.6;
    if (s.frameIndex === 22 && state.emittedShots < 1) {
      state.emittedShots = 1;
      state.emittedKickImpact = true;
      out.shouldEmitShot = true;
      out.shouldEmitKickImpact = true;
      applyLeopoldSquash(state, 1.06, 0.88, 0.8, -0.85);
      applyLeopoldHatImpulse(state, -135, -55, -1.5);
      state.flashTimer = 0.24;
      state.flashDuration = 0.24;
      state.flashColorRgba = [1.0, 0.72, 0.24, 0.56];
    }
    if (s.frameIndex === 21 || s.frameIndex === 22) {
      out.rotationRad = s.frameIndex === 22 ? 0.08 * deformScale : -0.04 * deformScale;
      out.tintRgba = [1.24, 1.12, 0.94, 1];
      if (!reducedMotion && s.frameIndex === 22) {
        out.uvDistortAmp = [0.004, 0.002];
        out.uvDistortFreq = 24;
      }
    }
  } else if (state.mode === 'dodge') {
    const s = sampleSequence(RIPOSTE_SEQ, t);
    setLeopoldFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx;
    out.isDashing = s.dashing;
    out.riposteIntensity = s.frameIndex === 19 ? 1.0 : 0.65;
    if (s.frameIndex === 19 && state.emittedShots < 1) {
      state.emittedShots = 1;
      out.shouldEmitShot = true;
      applyLeopoldSquash(state, 1.05, 0.92, 0.6, -0.5);
      applyLeopoldHatImpulse(state, 120, 32, 1.4);
      state.flashTimer = 0.18;
      state.flashDuration = 0.18;
      state.flashColorRgba = [1.0, 0.66, 0.20, 0.48];
    }
    const sign = s.frameIndex === 18 ? -1 : 1;
    out.deform.waist = {
      dx: 3.4 * sign * deformScale,
      dy: 1.0 * deformScale,
      rotRad: 0.052 * sign * deformScale,
      scaleX: 1.01,
    };
    out.deform.head = {
      dx: 4.8 * sign * deformScale,
      dy: 1.4 * deformScale,
      rotRad: 0.072 * sign * deformScale,
      scaleX: 1,
    };
  } else if (state.mode === 'guard') {
    setLeopoldFrame(state, t < 0.14 ? 16 : 17);
    out.riposteIntensity = 0.6;
    out.deform.waist = {
      dx: -1.4 * deformScale,
      dy: 1.1 * deformScale,
      rotRad: -0.022 * deformScale,
      scaleX: 1.02,
    };
    out.deform.head = {
      dx: -1.8 * deformScale,
      dy: 1.6 * deformScale,
      rotRad: -0.026 * deformScale,
      scaleX: 1,
    };
  } else if (state.mode === 'upgrade') {
    setLeopoldFrame(state, 28);
    const pulse = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.deform.waist = {
      dx: 0,
      dy: -1.5 * pulse * deformScale,
      rotRad: 0,
      scaleX: 1 + 0.02 * pulse,
    };
    out.deform.head = {
      dx: 0.8 * pulse * deformScale,
      dy: -2.4 * pulse * deformScale,
      rotRad: 0.02 * pulse * deformScale,
      scaleX: 1,
    };
    out.tintRgba = [1.18, 1.08, 0.94, 1];
  } else if (state.mode === 'hit') {
    setLeopoldFrame(state, t < 0.22 ? 24 : 25);
    const whip = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.xProgress = -0.06 * whip;
    out.deform.pelvis = {
      dx: -whip * 1.5 * deformScale,
      dy: whip * 0.8 * deformScale,
      rotRad: -whip * 0.024 * deformScale,
      scaleX: 0.99,
    };
    out.deform.waist = {
      dx: -whip * 5.2 * deformScale,
      dy: whip * 1.4 * deformScale,
      rotRad: -whip * 0.075 * deformScale,
      scaleX: 0.98,
    };
    out.deform.head = {
      dx: -whip * 8.2 * deformScale,
      dy: -whip * 2.4 * deformScale,
      rotRad: -whip * 0.12 * deformScale,
      scaleX: 0.98,
    };
    out.tintRgba = [1.18, 0.86, 0.92, 1];
  } else if (state.mode === 'defeat') {
    setLeopoldFrame(state, t < 0.24 ? 26 : 27);
  } else if (state.mode === 'idle1') {
    setLeopoldFrame(state, 29);
    const flourish = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.deform.head = {
      dx: 1.6 * flourish * deformScale,
      dy: -1.0 * flourish * deformScale,
      rotRad: 0.032 * flourish * deformScale,
      scaleX: 1,
    };
  } else if (state.mode === 'idle2') {
    setLeopoldFrame(state, 30);
    const bow = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.deform.pelvis = { dx: 0, dy: 1.4 * bow * deformScale, rotRad: 0, scaleX: 1.01 };
    out.deform.waist = {
      dx: 2.2 * bow * deformScale,
      dy: 3.0 * bow * deformScale,
      rotRad: 0.048 * bow * deformScale,
      scaleX: 1.02,
    };
    out.deform.head = {
      dx: 3.6 * bow * deformScale,
      dy: 4.8 * bow * deformScale,
      rotRad: 0.08 * bow * deformScale,
      scaleX: 1,
    };
  } else if (state.mode === 'victory') {
    setLeopoldFrame(state, t < 0.24 ? 20 : 31);
  }

  return out;
}
