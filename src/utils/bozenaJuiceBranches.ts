import type { HeroAnimMode } from './heroAnimator';
import type { ActorJuiceSnapshot } from '../components/combat/SpriteJuiceFeedbackHandler';
import type { SequencerFrameState } from '../components/combat/CombatActionSequencer';
import {
  type BozenaJuiceState,
  applyBozenaSquash,
  setBozenaFrame,
} from './bozenaJuiceState';
import { type JuiceMeshDeform, createNeutralMeshDeform } from './proceduralJuiceCore';
import { type SequenceKeyframe, sampleSequence } from './spriteSheetAnim';

export interface BozenaBranchFrame {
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
  leashYankIntensity: number;
  grandVerdictIntensity: number;
  crozierPulseIntensity: number;
}

const IDLE_CALM_FRAMES = [0, 1, 2, 3] as const;
const IDLE_BRACE_FRAMES = [16, 17] as const;

const SHOOT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.14, xProgress: 0 },
  { frameIndex: 7, until: 0.34, xProgress: 0 },
  { frameIndex: 8, until: 0.48, xProgress: 0 },
  { frameIndex: 0, until: 0.52, xProgress: 0 },
];

const UNLEASHED_MAUL_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 9, until: 0.14, xProgress: 0 },
  { frameIndex: 10, until: 0.30, xProgress: 0 },
  { frameIndex: 11, until: 0.60, xProgress: 0 },
  { frameIndex: 12, until: 0.76, xProgress: 0 },
  { frameIndex: 0, until: 0.80, xProgress: 0 },
];

const GRAND_VERDICT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 20, until: 0.22, xProgress: 0, yHopPx: 0 },
  { frameIndex: 21, until: 0.58, xProgress: 0, yHopPx: 0 },
  { frameIndex: 22, until: 0.82, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0 },
];

const DODGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 18, until: 0.28, xProgress: -0.10, yHopPx: 0, dashing: true },
  { frameIndex: 19, until: 0.58, xProgress: -0.14, yHopPx: 0, dashing: true },
  { frameIndex: 0, until: 0.72, xProgress: 0, yHopPx: 0, dashing: false },
];

export function resolveBozenaCutInFrameIndex(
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
    if (heroMode === 'overdrive') return isWindup ? 20 : 21;
    if (heroMode === 'dash_kick') return isWindup ? 9 : 11;
    return isWindup ? 6 : 7;
  }
  if (cutIn.poseOverride === 'brace_pose') return 13;
  if (cutIn.poseOverride === 'recoil_pose') return 14;
  return fallbackIndex;
}

export function stepBozenaBranch(
  state: BozenaJuiceState,
  hoveredColor: string | null,
  totalTime: number,
  leashTension: number,
  deformScale: number,
  reducedMotion: boolean,
): BozenaBranchFrame {
  const tension = Math.max(0, leashTension);
  const out: BozenaBranchFrame = {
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
    leashYankIntensity: 0,
    grandVerdictIntensity: 0,
    crozierPulseIntensity: 0,
  };

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (hoveredColor === 'attack') {
      frameIndex = tension > 0 ? 11 : 6;
    } else if (hoveredColor === 'defense') {
      frameIndex = 13;
    } else if (hoveredColor === 'tech') {
      frameIndex = 27;
    } else if (tension > 0) {
      frameIndex = reducedMotion
        ? 16
        : IDLE_BRACE_FRAMES[Math.floor(totalTime / 0.34) % IDLE_BRACE_FRAMES.length];
    } else if (!reducedMotion) {
      const cycle = totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) {
        frameIndex = cycle < 2.9 ? 23 : 24;
      } else if (cycle >= 7.0 && cycle < 8.5) {
        frameIndex = cycle < 7.75 ? 25 : 26;
      } else {
        frameIndex =
          IDLE_CALM_FRAMES[Math.floor(totalTime / 0.36) % IDLE_CALM_FRAMES.length];
      }
    }
    setBozenaFrame(state, frameIndex);

    if (!reducedMotion) {
      const breath = Math.sin(totalTime * (tension > 0 ? 3.8 : 2.3));
      const sway = Math.sin(totalTime * (tension > 0 ? 2.4 : 1.4));
      const braceLean = tension > 0 ? -1.4 : 0;
      out.deform.pelvis = {
        dx: braceLean * 0.4 * deformScale,
        dy: breath * 0.4 * deformScale,
        rotRad: 0,
        scaleX: 1 - breath * 0.004,
      };
      out.deform.waist = {
        dx: (sway * 0.8 + braceLean * 0.9) * deformScale,
        dy: breath * 0.9 * deformScale,
        rotRad: (sway * 0.012 + (tension > 0 ? -0.02 : 0)) * deformScale,
        scaleX: 1 + breath * 0.007,
      };
      out.deform.head = {
        dx: (sway * 1.2 + braceLean * 1.3) * deformScale,
        dy: breath * 1.3 * deformScale,
        rotRad: (sway * 0.018 + (tension > 0 ? -0.03 : 0)) * deformScale,
        scaleX: 1,
      };
    }
    return out;
  }

  const t = Math.min(state.elapsed, state.duration);

  if (state.mode === 'shoot') {
    const s = sampleSequence(SHOOT_SEQ, t);
    setBozenaFrame(state, s.frameIndex);
    if (s.frameIndex === 7 && state.emittedShots < 1) {
      state.emittedShots = 1;
      out.shouldEmitShot = true;
      applyBozenaSquash(state, 1.06, 0.93, -0.5, 0.4);
      state.flashTimer = 0.14;
      state.flashDuration = 0.14;
      state.flashColorRgba = [1.0, 0.88, 0.35, 0.48];
    }
    if (s.frameIndex === 7) {
      out.crozierPulseIntensity = 1.0;
      out.deform.waist = {
        dx: -3.0 * deformScale,
        dy: 0.6 * deformScale,
        rotRad: -0.04 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: -4.2 * deformScale,
        dy: 0.8 * deformScale,
        rotRad: -0.05 * deformScale,
        scaleX: 1,
      };
    }
  } else if (state.mode === 'dash_kick') {
    // Unleashed Maul: F9 jerk -> F10 skid -> F11 45° leash-yank splice -> F12 straighten spectacles
    const s = sampleSequence(UNLEASHED_MAUL_SEQ, t);
    setBozenaFrame(state, s.frameIndex);
    if (s.frameIndex === 11) {
      out.isSurgeBlast = true;
      out.leashYankIntensity = 1.0;
      if (!state.surgeBlastFired) {
        state.surgeBlastFired = true;
        state.emittedKickImpact = true;
        out.shouldEmitKickImpact = true;
        applyBozenaSquash(state, 1.07, 0.90, 0.85, -0.7);
        state.flashTimer = 0.20;
        state.flashDuration = 0.20;
        state.flashColorRgba = [0.32, 0.96, 1.0, 0.50];
      }
      out.deform.waist = {
        dx: 4.8 * deformScale,
        dy: 1.2 * deformScale,
        rotRad: 0.06 * deformScale,
        scaleX: 1.03,
      };
      out.deform.head = {
        dx: 6.4 * deformScale,
        dy: 1.4 * deformScale,
        rotRad: 0.08 * deformScale,
        scaleX: 1,
      };
      out.uvDistortAmp = [0.004, 0.002];
      out.uvDistortFreq = 22;
    } else if (s.frameIndex === 9 || s.frameIndex === 10) {
      out.leashYankIntensity = 0.55;
      out.deform.waist = {
        dx: 2.2 * deformScale,
        dy: 0.5 * deformScale,
        rotRad: 0.03 * deformScale,
        scaleX: 1.01,
      };
    }
  } else if (state.mode === 'overdrive') {
    // Grand Verdict: F20 whistle -> F21 unclipping flourish -> F22 recovery
    const s = sampleSequence(GRAND_VERDICT_SEQ, t);
    setBozenaFrame(state, s.frameIndex);
    if (s.frameIndex === 21) {
      out.isSurgeBlast = true;
      out.grandVerdictIntensity = 1.0;
      out.crozierPulseIntensity = 1.0;
      if (!state.surgeBlastFired) {
        state.surgeBlastFired = true;
        state.emittedShots = 1;
        state.emittedKickImpact = true;
        out.shouldEmitShot = true;
        out.shouldEmitKickImpact = true;
        applyBozenaSquash(state, 1.06, 0.91, 0.65, -0.75);
        state.flashTimer = 0.24;
        state.flashDuration = 0.24;
        state.flashColorRgba = [1.0, 0.84, 0.28, 0.55];
      }
      out.deform.waist = {
        dx: 2.8 * deformScale,
        dy: -0.8 * deformScale,
        rotRad: 0.03 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: 3.6 * deformScale,
        dy: -1.1 * deformScale,
        rotRad: 0.04 * deformScale,
        scaleX: 1,
      };
    }
  } else if (state.mode === 'dodge') {
    const s = sampleSequence(DODGE_SEQ, t);
    setBozenaFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.isDashing = Boolean(s.dashing);
  } else if (state.mode === 'guard') {
    setBozenaFrame(state, 13);
    out.deform.waist = {
      dx: -2.0 * deformScale,
      dy: 0.8 * deformScale,
      rotRad: -0.025 * deformScale,
      scaleX: 1.02,
    };
  } else if (state.mode === 'upgrade') {
    setBozenaFrame(state, t < 0.44 ? 27 : 28);
    out.crozierPulseIntensity = 0.7;
  } else if (state.mode === 'hit') {
    setBozenaFrame(state, 14);
    out.deform.waist = {
      dx: -4.2 * deformScale,
      dy: 0.9 * deformScale,
      rotRad: -0.06 * deformScale,
      scaleX: 1.02,
    };
    out.deform.head = {
      dx: -6.0 * deformScale,
      dy: 1.3 * deformScale,
      rotRad: -0.08 * deformScale,
      scaleX: 1,
    };
    out.uvDistortAmp = [0.005, 0.003];
    out.uvDistortFreq = 26;
  } else if (state.mode === 'defeat') {
    setBozenaFrame(state, 15);
    out.tintRgba = [0.85, 0.82, 0.90, 1];
  } else if (state.mode === 'victory') {
    setBozenaFrame(state, t < 0.25 ? 29 : t < 0.55 ? 30 : 31);
  } else if (state.mode === 'idle1') {
    setBozenaFrame(state, t < 0.7 ? 23 : 24);
  } else if (state.mode === 'idle2') {
    setBozenaFrame(state, t < 0.75 ? 25 : 26);
  }

  return out;
}
