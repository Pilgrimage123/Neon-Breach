import type { HeroAnimMode } from './heroAnimator';
import type { ActorJuiceSnapshot } from '../components/combat/SpriteJuiceFeedbackHandler';
import type { SequencerFrameState } from '../components/combat/CombatActionSequencer';
import {
  type AuralineJuiceState,
  applyAuralinePoufImpulse,
  applyAuralineSquash,
  setAuralineFrame,
} from './auralineJuiceState';
import { type JuiceMeshDeform, createNeutralMeshDeform } from './proceduralJuiceCore';
import { type SequenceKeyframe, sampleSequence } from './spriteSheetAnim';

export interface AuralineBranchFrame {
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
  surgeBlastIntensity: number;
  broadsideIntensity: number;
  aegisCounterIntensity: number;
  reactorCoreIntensity: number;
}

const IDLE_BREATH_FRAMES = [0, 1, 2, 3] as const;

const SHOOT_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 4, until: 0.14, xProgress: 0 },
  { frameIndex: 5, until: 0.34, xProgress: 0 },
  { frameIndex: 8, until: 0.48, xProgress: 0 },
  { frameIndex: 0, until: 0.52, xProgress: 0 },
];

const ARTILLERY_SURGE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 6, until: 0.22, xProgress: 0 },
  { frameIndex: 7, until: 0.58, xProgress: 0 },
  { frameIndex: 8, until: 0.72, xProgress: 0 },
  { frameIndex: 0, until: 0.76, xProgress: 0 },
];

const SOVEREIGN_BROADSIDE_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 11, until: 0.18, xProgress: 0, yHopPx: 0 },
  { frameIndex: 6, until: 0.30, xProgress: 0, yHopPx: 0 },
  { frameIndex: 7, until: 0.66, xProgress: 0, yHopPx: 0 },
  { frameIndex: 8, until: 0.82, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.88, xProgress: 0, yHopPx: 0 },
];

const AEGIS_COUNTER_SEQ: readonly SequenceKeyframe[] = [
  { frameIndex: 9, until: 0.20, xProgress: 0, yHopPx: 0 },
  { frameIndex: 10, until: 0.52, xProgress: 0, yHopPx: 0 },
  { frameIndex: 9, until: 0.72, xProgress: 0, yHopPx: 0 },
  { frameIndex: 0, until: 0.78, xProgress: 0, yHopPx: 0 },
];

export function resolveAuralineCutInFrameIndex(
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
    if (heroMode === 'overdrive') return isWindup ? 11 : 7;
    if (heroMode === 'dash_kick') return isWindup ? 6 : 7;
    return isWindup ? 4 : 5;
  }
  if (cutIn.poseOverride === 'brace_pose') return 9;
  if (cutIn.poseOverride === 'recoil_pose') return 12;
  return fallbackIndex;
}

export function stepAuralineBranch(
  state: AuralineJuiceState,
  hoveredColor: string | null,
  totalTime: number,
  deformScale: number,
  reducedMotion: boolean,
): AuralineBranchFrame {
  const out: AuralineBranchFrame = {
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
    surgeBlastIntensity: 0,
    broadsideIntensity: 0,
    aegisCounterIntensity: 0,
    reactorCoreIntensity: 0,
  };

  if (state.mode === 'idle') {
    let frameIndex = 0;
    if (hoveredColor === 'attack') {
      frameIndex = 4;
    } else if (hoveredColor === 'defense') {
      frameIndex = 9;
    } else if (hoveredColor === 'tech') {
      frameIndex = 11;
    } else if (!reducedMotion) {
      const cycle = totalTime % 10;
      if (cycle >= 2.2 && cycle < 3.6) {
        frameIndex = 14;
      } else if (cycle >= 7.0 && cycle < 8.5) {
        frameIndex = cycle < 7.75 ? 8 : 4;
      } else {
        frameIndex =
          IDLE_BREATH_FRAMES[Math.floor(totalTime / 0.36) % IDLE_BREATH_FRAMES.length];
      }
    }
    setAuralineFrame(state, frameIndex);

    if (!reducedMotion) {
      const breath = Math.sin(totalTime * 2.4);
      const sway = Math.sin(totalTime * 1.45);
      // Phase-lagged harmonic follow-through on Auraline's 3-tier pouf while boots stay locked at (0, 0)
      const poufFollowY = Math.sin(totalTime * 2.4 - 0.65);
      const poufFollowX = Math.sin(totalTime * 1.45 - 0.55);
      out.deform.pelvis = {
        dx: 0,
        dy: breath * 0.35 * deformScale,
        rotRad: 0,
        scaleX: 1 - breath * 0.003,
      };
      out.deform.waist = {
        dx: sway * 0.85 * deformScale,
        dy: breath * 1.05 * deformScale,
        rotRad: sway * 0.013 * deformScale,
        scaleX: 1 + breath * 0.007,
      };
      out.deform.head = {
        dx: (sway * 1.55 + poufFollowX * 1.15) * deformScale,
        dy: (breath * 1.65 + poufFollowY * 1.35) * deformScale,
        rotRad: (sway * 0.022 + poufFollowX * 0.018) * deformScale,
        scaleX: 1 + poufFollowY * 0.012,
      };
    }
    return out;
  }

  const t = Math.min(state.elapsed, state.duration);

  if (state.mode === 'shoot') {
    const s = sampleSequence(SHOOT_SEQ, t);
    setAuralineFrame(state, s.frameIndex);
    out.xProgress = 0;
    if (s.frameIndex === 5 && state.emittedShots < 1) {
      state.emittedShots = 1;
      out.shouldEmitShot = true;
      applyAuralineSquash(state, 1.05, 0.91, -0.55, 0.65);
      // Expressive scattergun recoil whip & lively vertical pouf bounce
      applyAuralinePoufImpulse(state, -172, 66, -1.92, -3.4, 1.1, -0.042);
      state.flashTimer = 0.14;
      state.flashDuration = 0.14;
      state.flashColorRgba = [0.35, 0.98, 1.0, 0.44];
    }
    if (s.frameIndex === 4) {
      out.deform.waist = {
        dx: 2.1 * deformScale,
        dy: 0.4 * deformScale,
        rotRad: 0.026 * deformScale,
        scaleX: 1.01,
      };
      out.deform.head = {
        dx: 2.9 * deformScale,
        dy: 0.7 * deformScale,
        rotRad: 0.038 * deformScale,
        scaleX: 1,
      };
    } else if (s.frameIndex === 5) {
      out.deform.pelvis = {
        dx: -1.1 * deformScale,
        dy: 0.5 * deformScale,
        rotRad: -0.016 * deformScale,
        scaleX: 1.01,
      };
      out.deform.waist = {
        dx: -4.2 * deformScale,
        dy: 1.0 * deformScale,
        rotRad: -0.052 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: -6.2 * deformScale,
        dy: 1.4 * deformScale,
        rotRad: -0.078 * deformScale,
        scaleX: 1.01,
      };
    }
  } else if (state.mode === 'dash_kick') {
    // 100% Planted Artillery Surge Blast with Signature Wide-Legged Recoil Pose (F7) & Cyber-Ring Beam
    const s = sampleSequence(ARTILLERY_SURGE_SEQ, t);
    setAuralineFrame(state, s.frameIndex);
    out.xProgress = 0;
    out.isSurgeBlast = true;
    if (s.frameIndex === 6) {
      out.surgeBlastIntensity = 0.55;
      out.deform.waist = {
        dx: 2.6 * deformScale,
        dy: 1.1 * deformScale,
        rotRad: 0.038 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: 3.8 * deformScale,
        dy: 1.5 * deformScale,
        rotRad: 0.055 * deformScale,
        scaleX: 1,
      };
      out.tintRgba = [0.96, 1.14, 1.24, 1];
    } else if (s.frameIndex === 7) {
      out.surgeBlastIntensity = 1.0;
      if (!state.surgeBlastFired) {
        state.surgeBlastFired = true;
        state.emittedShots = 1;
        out.shouldEmitShot = true;
        applyAuralineSquash(state, 1.06, 0.87, -0.75, 0.95);
        // Heavy Artillery Surge Blast recoil whip + lively symplectic pouf bounce
        applyAuralinePoufImpulse(state, -230, 92, -2.55, -5.2, 1.8, -0.065);
        state.flashTimer = 0.22;
        state.flashDuration = 0.22;
        state.flashColorRgba = [0.25, 0.96, 1.0, 0.54];
      }
      // Heavy planted artillery recoil arch + expressive pouf whip while boots stay pinned at [0, 0]
      out.deform.pelvis = {
        dx: -1.6 * deformScale,
        dy: 0.9 * deformScale,
        rotRad: -0.026 * deformScale,
        scaleX: 1.02,
      };
      out.deform.waist = {
        dx: -5.4 * deformScale,
        dy: 1.5 * deformScale,
        rotRad: -0.08 * deformScale,
        scaleX: 1.04,
      };
      out.deform.head = {
        dx: -8.6 * deformScale,
        dy: 2.2 * deformScale,
        rotRad: -0.125 * deformScale,
        scaleX: 1.02,
      };
      out.tintRgba = [0.98, 1.18, 1.28, 1];
      if (!reducedMotion) {
        out.uvDistortAmp = [0.004, 0.002];
        out.uvDistortFreq = 20;
      }
    } else if (s.frameIndex === 8) {
      out.surgeBlastIntensity = 0.38;
      out.deform.waist = {
        dx: -2.0 * deformScale,
        dy: 0.5 * deformScale,
        rotRad: -0.028 * deformScale,
        scaleX: 1.01,
      };
      out.deform.head = {
        dx: -3.2 * deformScale,
        dy: 0.9 * deformScale,
        rotRad: -0.044 * deformScale,
        scaleX: 1,
      };
    }
  } else if (state.mode === 'overdrive') {
    // 100% Planted Sovereign Broadside Artillery Salvo (F11 -> F6 -> F7 -> F8)
    const s = sampleSequence(SOVEREIGN_BROADSIDE_SEQ, t);
    setAuralineFrame(state, s.frameIndex);
    out.xProgress = 0;
    out.hopYPx = 0;
    out.isDashing = false;
    if (s.frameIndex === 11 || s.frameIndex === 6) {
      out.broadsideIntensity = 0.6;
      out.reactorCoreIntensity = 0.75;
      out.deform.waist = {
        dx: 1.4 * deformScale,
        dy: -1.6 * deformScale,
        rotRad: 0.022 * deformScale,
        scaleX: 1.02,
      };
      out.deform.head = {
        dx: 2.0 * deformScale,
        dy: -2.6 * deformScale,
        rotRad: 0.032 * deformScale,
        scaleX: 1.01,
      };
      out.tintRgba = [1.22, 1.14, 0.92, 1];
    } else if (s.frameIndex === 7) {
      out.broadsideIntensity = 1.0;
      out.reactorCoreIntensity = 0.9;
      if (state.emittedShots < 1) {
        state.emittedShots = 1;
        state.emittedKickImpact = true;
        out.shouldEmitShot = true;
        out.shouldEmitKickImpact = true;
        applyAuralineSquash(state, 1.06, 0.86, -0.8, 1.0);
        applyAuralinePoufImpulse(state, -198, 78, -2.18, -4.2, 1.4, -0.052);
      }
      out.deform.pelvis = {
        dx: -1.6 * deformScale,
        dy: 0.8 * deformScale,
        rotRad: -0.024 * deformScale,
        scaleX: 1.03,
      };
      out.deform.waist = {
        dx: -5.2 * deformScale,
        dy: -1.2 * deformScale,
        rotRad: -0.075 * deformScale,
        scaleX: 1.04,
      };
      out.deform.head = {
        dx: -8.0 * deformScale,
        dy: -2.0 * deformScale,
        rotRad: -0.115 * deformScale,
        scaleX: 1.02,
      };
      out.tintRgba = [1.26, 1.18, 0.94, 1];
    } else if (s.frameIndex === 8) {
      out.broadsideIntensity = 0.45;
    }
  } else if (state.mode === 'dodge') {
    // Defensive Aegis Shield-Block Counter-Brace (F9 -> F10 -> F9) — strictly grounded hopYPx = 0
    const s = sampleSequence(AEGIS_COUNTER_SEQ, t);
    setAuralineFrame(state, s.frameIndex);
    out.xProgress = 0;
    out.hopYPx = 0;
    out.isDashing = false;
    out.aegisCounterIntensity = s.frameIndex === 10 ? 1.0 : 0.7;
    if (s.frameIndex === 10 && !state.poufPeakImpulseFired) {
      state.poufPeakImpulseFired = true;
      applyAuralinePoufImpulse(state, 158, -56, 1.72);
    }
    const braceSign = s.frameIndex === 10 ? 1 : -1;
    out.deform.pelvis = {
      dx: 1.1 * braceSign * deformScale,
      dy: 0.9 * deformScale,
      rotRad: 0.016 * braceSign * deformScale,
      scaleX: 1.02,
    };
    out.deform.waist = {
      dx: 2.6 * braceSign * deformScale,
      dy: 1.4 * deformScale,
      rotRad: 0.038 * braceSign * deformScale,
      scaleX: 1.03,
    };
    out.deform.head = {
      dx: 3.9 * braceSign * deformScale,
      dy: 2.0 * deformScale,
      rotRad: 0.058 * braceSign * deformScale,
      scaleX: 1.01,
    };
    out.tintRgba = [0.94, 1.18, 1.16, 1];
  } else if (state.mode === 'idle1') {
    // Royal Curtsy (F14) with expressive pouf bow and lively rebound pop
    setAuralineFrame(state, 14);
    const curtsy = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    if (t >= state.duration * 0.55 && !state.poufPeakImpulseFired) {
      state.poufPeakImpulseFired = true;
      applyAuralinePoufImpulse(state, -52, -72, -0.62);
    }
    out.deform.pelvis = { dx: 0, dy: 1.4 * curtsy * deformScale, rotRad: 0, scaleX: 1.01 };
    out.deform.waist = {
      dx: 1.5 * curtsy * deformScale,
      dy: 2.8 * curtsy * deformScale,
      rotRad: 0.036 * curtsy * deformScale,
      scaleX: 1.02,
    };
    out.deform.head = {
      dx: 2.6 * curtsy * deformScale,
      dy: 4.2 * curtsy * deformScale,
      rotRad: 0.062 * curtsy * deformScale,
      scaleX: 1.01,
    };
  } else if (state.mode === 'idle2') {
    // Scattergun Chamber Inspection (F8..F4)
    setAuralineFrame(state, t < 0.75 ? 8 : 4);
    const check = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.deform.waist = {
      dx: 1.5 * check * deformScale,
      dy: 0.9 * check * deformScale,
      rotRad: 0.022 * check * deformScale,
      scaleX: 1.01,
    };
    out.deform.head = {
      dx: 2.2 * check * deformScale,
      dy: 1.6 * check * deformScale,
      rotRad: 0.038 * check * deformScale,
      scaleX: 1,
    };
  } else if (state.mode === 'upgrade') {
    // Golden Reactor Core Plating & UpCharge Aura (F11)
    setAuralineFrame(state, 11);
    out.reactorCoreIntensity = 1.0;
    const pulse = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.deform.waist = {
      dx: 0,
      dy: -1.9 * pulse * deformScale,
      rotRad: 0,
      scaleX: 1 + 0.032 * pulse,
    };
    out.deform.head = {
      dx: 0,
      dy: -3.1 * pulse * deformScale,
      rotRad: 0,
      scaleX: 1.02,
    };
    out.tintRgba = [1.24, 1.16, 0.92, 1];
  } else if (state.mode === 'guard') {
    setAuralineFrame(state, 9);
    out.aegisCounterIntensity = 0.75;
    out.deform.waist = {
      dx: -1.6 * deformScale,
      dy: 1.4 * deformScale,
      rotRad: -0.025 * deformScale,
      scaleX: 1.03,
    };
    out.deform.head = {
      dx: -1.8 * deformScale,
      dy: 2.1 * deformScale,
      rotRad: -0.028 * deformScale,
      scaleX: 1.01,
    };
  } else if (state.mode === 'hit') {
    // Rock-solid planted boots (xProgress = 0) while upper torso & symplectic pouf absorb the impact whip
    setAuralineFrame(state, 12);
    const whip = Math.sin((t / Math.max(0.01, state.duration)) * Math.PI);
    out.xProgress = 0;
    out.deform.pelvis = {
      dx: -whip * 1.4 * deformScale,
      dy: whip * 0.7 * deformScale,
      rotRad: -whip * 0.022 * deformScale,
      scaleX: 0.99,
    };
    out.deform.waist = {
      dx: -whip * 5.0 * deformScale,
      dy: whip * 1.3 * deformScale,
      rotRad: -whip * 0.072 * deformScale,
      scaleX: 0.98,
    };
    out.deform.head = {
      dx: -whip * 8.4 * deformScale,
      dy: whip * 1.9 * deformScale,
      rotRad: -whip * 0.122 * deformScale,
      scaleX: 0.98,
    };
    out.tintRgba = [1.18, 0.86, 0.92, 1];
  } else if (state.mode === 'defeat') {
    setAuralineFrame(state, 13);
  } else if (state.mode === 'victory') {
    const f = t < 0.25 ? 11 : 15;
    setAuralineFrame(state, f);
  }

  return out;
}
