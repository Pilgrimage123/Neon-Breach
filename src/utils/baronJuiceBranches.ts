import type { HeroAnimMode } from './heroAnimator';
import type { ActorJuiceSnapshot } from '../components/combat/SpriteJuiceFeedbackHandler';
import type { SequencerFrameState } from '../components/combat/CombatActionSequencer';
import {
  type BaronJuiceState,
  applyBaronSquash,
  setBaronFrame,
} from './baronJuiceState';
import { type JuiceMeshDeform, createNeutralMeshDeform } from './proceduralJuiceCore';
import { type SequenceKeyframe, sampleSequence } from './spriteSheetAnim';

export interface BaronBranchFrame {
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
  spectralChompIntensity: number;
  holoFlareIntensity: number;
}

const IDLE_CALM_FRAMES = [0, 1, 2] as const;
const IDLE_SNARL_FRAMES = [3, 4, 5] as const;

const NIP_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.22, xProgress: 0.16, yHopPx: -6, dashing: true },
  { frameIndex: 7, until: 0.40, xProgress: 0.06, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.48, xProgress: 0, yHopPx: 0, dashing: false },
];

const UNLEASHED_MAUL_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.14, xProgress: 0.08, yHopPx: 0, dashing: false },
  { frameIndex: 9, until: 0.30, xProgress: 0.56, yHopPx: -18, dashing: true },
  { frameIndex: 10, until: 0.58, xProgress: 0.92, yHopPx: -24, dashing: true },
  { frameIndex: 11, until: 0.74, xProgress: 0.24, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.80, xProgress: 0, yHopPx: 0, dashing: false },
];

const OVERDRIVE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 8, until: 0.14, xProgress: 0.12, yHopPx: 0, dashing: false },
  { frameIndex: 9, until: 0.32, xProgress: 0.64, yHopPx: -22, dashing: true },
  { frameIndex: 10, until: 0.66, xProgress: 1.0, yHopPx: -28, dashing: true },
  { frameIndex: 11, until: 0.82, xProgress: 0.22, yHopPx: 0, dashing: false },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0, dashing: false },
];

export function resolveBaronCutInFrameIndex(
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
    if (heroMode === 'overdrive' || heroMode === 'dash_kick') return isWindup ? 9 : 10;
    return isWindup ? 6 : 7;
  }
  if (cutIn.poseOverride === 'brace_pose') return 12;
  if (cutIn.poseOverride === 'recoil_pose') return 13;
  return fallbackIndex;
}

export function stepBaronBranch(
  state: BaronJuiceState,
  hoveredColor: string | null,
  totalTime: number,
  leashTension: number,
  deformScale: number,
  reducedMotion: boolean,
): BaronBranchFrame {
  const tension = Math.max(0, leashTension);
  const out: BaronBranchFrame = {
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
    spectralChompIntensity: 0,
    holoFlareIntensity: tension > 0 ? 0.65 : 0,
  };

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (hoveredColor === 'attack') {
      frameIndex = tension > 0 ? 4 : 6;
    } else if (hoveredColor === 'defense') {
      frameIndex = 12;
    } else if (hoveredColor === 'tech') {
      frameIndex = 15;
    } else if (tension > 0) {
      frameIndex = reducedMotion
        ? 3
        : IDLE_SNARL_FRAMES[Math.floor(totalTime / 0.26) % IDLE_SNARL_FRAMES.length];
    } else if (!reducedMotion) {
      frameIndex =
        IDLE_CALM_FRAMES[Math.floor(totalTime / 0.38) % IDLE_CALM_FRAMES.length];
    }
    setBaronFrame(state, frameIndex);

    if (!reducedMotion) {
      const breath = Math.sin(totalTime * (tension > 0 ? 4.4 : 2.6));
      const strain = tension > 0 ? 1.5 : 0;
      out.deform.pelvis = {
        dx: strain * 0.4 * deformScale,
        dy: breath * 0.45 * deformScale,
        rotRad: 0,
        scaleX: 1 - breath * 0.005,
      };
      out.deform.waist = {
        dx: strain * 0.9 * deformScale,
        dy: breath * 0.9 * deformScale,
        rotRad: (tension > 0 ? 0.025 : 0.008 * Math.sin(totalTime * 1.8)) * deformScale,
        scaleX: 1 + breath * 0.008,
      };
      out.deform.head = {
        dx: (strain * 1.4 + Math.sin(totalTime * 2.0) * 0.7) * deformScale,
        dy: breath * 1.2 * deformScale,
        rotRad: (tension > 0 ? 0.035 : 0.012 * Math.sin(totalTime * 1.8)) * deformScale,
        scaleX: 1,
      };
    }
    return out;
  }

  const t = Math.min(state.elapsed, state.duration);

  if (state.mode === 'shoot') {
    const s = sampleSequence(NIP_SEQ, t);
    setBaronFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx ?? 0;
    out.isDashing = Boolean(s.dashing);
    if (s.frameIndex === 6 && state.emittedShots < 1) {
      state.emittedShots = 1;
      out.shouldEmitShot = true;
      out.holoFlareIntensity = 0.85;
      applyBaronSquash(state, 1.08, 0.91, 0.55, -0.45);
    }
  } else if (state.mode === 'dash_kick') {
    // Unleashed Maul: F8 crouch -> F9 lunge -> F10 Spectral-Jaw Chomp -> F11 smug land
    const s = sampleSequence(UNLEASHED_MAUL_SEQ, t);
    setBaronFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx ?? 0;
    out.isDashing = Boolean(s.dashing);
    if (s.frameIndex === 10) {
      out.isSurgeBlast = true;
      out.spectralChompIntensity = 1.0;
      out.holoFlareIntensity = 1.0;
      if (!state.surgeBlastFired) {
        state.surgeBlastFired = true;
        state.emittedKickImpact = true;
        out.shouldEmitKickImpact = true;
        applyBaronSquash(state, 1.10, 0.88, 0.85, -0.8);
        state.flashTimer = 0.20;
        state.flashDuration = 0.20;
        state.flashColorRgba = [0.28, 0.96, 1.0, 0.56];
      }
      out.deform.waist = {
        dx: 4.0 * deformScale,
        dy: -0.9 * deformScale,
        rotRad: 0.05 * deformScale,
        scaleX: 1.04,
      };
      out.deform.head = {
        dx: 5.5 * deformScale,
        dy: -1.2 * deformScale,
        rotRad: 0.07 * deformScale,
        scaleX: 1.04,
      };
      out.uvDistortAmp = [0.004, 0.002];
      out.uvDistortFreq = 24;
    } else if (s.frameIndex === 9) {
      out.spectralChompIntensity = 0.55;
      out.holoFlareIntensity = 0.85;
    }
  } else if (state.mode === 'overdrive') {
    // Grand Verdict: full-stage Spectral Lion-Poodle Avatar chomp
    const s = sampleSequence(OVERDRIVE_SEQ, t);
    setBaronFrame(state, s.frameIndex);
    out.xProgress = s.xProgress;
    out.hopYPx = s.yHopPx ?? 0;
    out.isDashing = Boolean(s.dashing);
    if (s.frameIndex === 10) {
      out.isSurgeBlast = true;
      out.spectralChompIntensity = 1.0;
      out.holoFlareIntensity = 1.0;
      if (!state.surgeBlastFired) {
        state.surgeBlastFired = true;
        state.emittedShots = 1;
        state.emittedKickImpact = true;
        out.shouldEmitShot = true;
        out.shouldEmitKickImpact = true;
        applyBaronSquash(state, 1.10, 0.88, 0.9, -0.85);
        state.flashTimer = 0.24;
        state.flashDuration = 0.24;
        state.flashColorRgba = [0.32, 0.98, 1.0, 0.60];
      }
      out.uvDistortAmp = [0.005, 0.003];
      out.uvDistortFreq = 26;
    }
  } else if (state.mode === 'dodge' || state.mode === 'guard') {
    setBaronFrame(state, 12);
    out.holoFlareIntensity = 0.75;
  } else if (state.mode === 'upgrade') {
    setBaronFrame(state, 3);
    out.holoFlareIntensity = 0.8;
  } else if (state.mode === 'hit') {
    setBaronFrame(state, 13);
    out.deform.waist = {
      dx: -4.0 * deformScale,
      dy: 0.9 * deformScale,
      rotRad: -0.06 * deformScale,
      scaleX: 1.02,
    };
    out.deform.head = {
      dx: -5.6 * deformScale,
      dy: 1.2 * deformScale,
      rotRad: -0.08 * deformScale,
      scaleX: 1,
    };
    out.uvDistortAmp = [0.005, 0.003];
    out.uvDistortFreq = 26;
  } else if (state.mode === 'defeat') {
    setBaronFrame(state, 14);
    out.tintRgba = [0.85, 0.82, 0.90, 1];
  } else if (state.mode === 'victory' || state.mode === 'idle1' || state.mode === 'idle2') {
    setBaronFrame(state, 15);
  }

  return out;
}
