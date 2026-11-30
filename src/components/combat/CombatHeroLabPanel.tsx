import type { CharacterId } from '../../engine/types';
import {
  type AuralineJuiceConfig,
  DEFAULT_AURALINE_JUICE_CONFIG,
} from '../../utils/auralineJuiceController';
import {
  type BozenaJuiceConfig,
  DEFAULT_BOZENA_JUICE_CONFIG,
} from '../../utils/bozenaJuiceController';
import type { HeroAnimMode } from '../../utils/heroAnimator';
import {
  DEFAULT_KIRA_JUICE_CONFIG,
  type KiraJuiceConfig,
} from '../../utils/kiraJuiceController';
import {
  DEFAULT_LEOPOLD_JUICE_CONFIG,
  type LeopoldJuiceConfig,
} from '../../utils/leopoldJuiceController';

export interface CombatHeroLabPanelProps {
  activeHeroId: CharacterId;
  lastTrigger: HeroAnimMode;
  onSwitchHero?: (charId: CharacterId) => void;
  onFireTrigger: (mode: HeroAnimMode) => void;
  kiraJuiceConfig?: KiraJuiceConfig;
  onChangeKiraConfig?: (next: KiraJuiceConfig) => void;
  auralineJuiceConfig?: AuralineJuiceConfig;
  onChangeAuralineConfig?: (next: AuralineJuiceConfig) => void;
  bozenaJuiceConfig?: BozenaJuiceConfig;
  onChangeBozenaConfig?: (next: BozenaJuiceConfig) => void;
  bozenaLeashTension?: number;
  onToggleBozenaLeashTension?: (next: number) => void;
  leopoldJuiceConfig?: LeopoldJuiceConfig;
  onChangeLeopoldConfig?: (next: LeopoldJuiceConfig) => void;
}

const HERO_IDS: readonly { id: CharacterId; label: string }[] = [
  { id: 'kira', label: 'Kira' },
  { id: 'auraline', label: 'Auraline' },
  { id: 'zuri', label: 'Zuri' },
  { id: 'bozena', label: 'Božena' },
  { id: 'leopold', label: 'Leopold' },
];

const HERO_CLIPS: readonly { mode: HeroAnimMode; keyHint?: string; label: string }[] = [
  { mode: 'idle', keyHint: '1', label: 'Idle' },
  { mode: 'idle1', keyHint: '2', label: 'Emote 1' },
  { mode: 'idle2', keyHint: '3', label: 'Emote 2' },
  { mode: 'shoot', keyHint: '4', label: 'Shoot' },
  { mode: 'dash_kick', keyHint: '5', label: 'Dash / Kick' },
  { mode: 'overdrive', keyHint: '6', label: 'Overdrive' },
  { mode: 'guard', keyHint: '7', label: 'Guard' },
  { mode: 'dodge', keyHint: '8', label: 'Dodge' },
  { mode: 'upgrade', keyHint: '9', label: 'Upgrade' },
  { mode: 'hit', keyHint: '0', label: 'Hit' },
  { mode: 'defeat', label: 'Defeat' },
  { mode: 'victory', label: 'Victory' },
];

function resolveHeroClipLabel(activeHeroId: CharacterId, mode: HeroAnimMode, fallback: string): string {
  if (activeHeroId === 'kira' && mode === 'dash_kick') {
    return 'Surge Blast';
  }
  if (activeHeroId === 'auraline') {
    if (mode === 'dash_kick') return 'Artillery Blast';
    if (mode === 'dodge') return 'Aegis Counter';
    if (mode === 'upgrade') return 'Reactor Core';
    if (mode === 'idle1') return 'Royal Curtsy';
    if (mode === 'idle2') return 'Gun Inspect';
  }
  if (activeHeroId === 'bozena') {
    if (mode === 'dash_kick') return 'Unleashed Maul';
    if (mode === 'overdrive') return 'Grand Verdict';
    if (mode === 'upgrade') return 'Inq. Seal';
    if (mode === 'idle1') return 'Lecture';
    if (mode === 'idle2') return 'Pince-Nez';
  }
  if (activeHeroId === 'leopold') {
    if (mode === 'shoot') return 'Touché Thrust';
    if (mode === 'dash_kick') return 'Split Flèche';
    if (mode === 'overdrive') return 'Grand Fleche';
    if (mode === 'dodge') return 'Riposte';
    if (mode === 'upgrade') return 'Monocle Check';
    if (mode === 'idle1') return 'Mustache Twirl';
    if (mode === 'idle2') return 'Top Hat Bow';
  }
  return fallback;
}

export function CombatHeroLabPanel({
  activeHeroId,
  lastTrigger,
  onSwitchHero,
  onFireTrigger,
  kiraJuiceConfig,
  onChangeKiraConfig,
  auralineJuiceConfig,
  onChangeAuralineConfig,
  bozenaJuiceConfig,
  onChangeBozenaConfig,
  bozenaLeashTension = 0,
  onToggleBozenaLeashTension,
  leopoldJuiceConfig,
  onChangeLeopoldConfig,
}: CombatHeroLabPanelProps) {
  return (
    <div
      data-testid="hero-lab-panel"
      className="fixed bottom-4 left-4 z-50 w-[330px] rounded-xl border border-cyan-400/40 bg-slate-950/92 p-3 text-xs text-slate-100 shadow-[0_12px_36px_rgba(0,0,0,0.7)] backdrop-blur-md"
    >
      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className="font-extrabold tracking-wider text-cyan-300 uppercase">
          ★ Hero Animation Lab
        </span>
        <span className="text-[10px] text-slate-400">Keys 1–9, 0</span>
      </div>

      {onSwitchHero && (
        <div className="mb-2.5 flex items-center gap-1.5">
          {HERO_IDS.map((hero) => (
            <button
              key={hero.id}
              type="button"
              onClick={() => onSwitchHero(hero.id)}
              className={`flex-1 rounded px-2 py-1 text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                activeHeroId === hero.id
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {hero.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5">
        {HERO_CLIPS.map((clip) => (
          <button
            key={clip.mode}
            type="button"
            onClick={() => onFireTrigger(clip.mode)}
            className={`rounded px-2 py-1 text-left text-[11px] font-semibold cursor-pointer transition-colors ${
              lastTrigger === clip.mode
                ? 'bg-cyan-400/25 text-cyan-200 ring-1 ring-cyan-300'
                : 'bg-slate-900/90 text-slate-300 ring-1 ring-white/10 hover:bg-slate-800'
            }`}
          >
            {clip.keyHint ? `${clip.keyHint}. ` : ''}
            {resolveHeroClipLabel(activeHeroId, clip.mode, clip.label)}
          </button>
        ))}
      </div>

      {activeHeroId === 'kira' && kiraJuiceConfig && onChangeKiraConfig && (
        <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              Tier A Rig Tuning
            </span>
            <button
              type="button"
              onClick={() => onChangeKiraConfig({ ...DEFAULT_KIRA_JUICE_CONFIG })}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              Reset
            </button>
          </div>
          {(
            [
              { key: 'springStiffness', label: 'Spring Stiffness', min: 140, max: 520, step: 10 },
              { key: 'springDamping', label: 'Spring Damping', min: 8, max: 36, step: 1 },
              { key: 'deformIntensity', label: 'Spine Deform', min: 0, max: 2, step: 0.1 },
              { key: 'maxVelocityShearPx', label: 'Dash Shear (px)', min: 0, max: 18, step: 0.5 },
              { key: 'flipHopHeightPx', label: 'Dodge Flip Hop', min: 0, max: 32, step: 1 },
              { key: 'flipDurationSec', label: 'Flip Dur (s)', min: 0.12, max: 0.45, step: 0.02 },
            ] as const
          ).map((slider) => (
            <label key={slider.key} className="flex items-center justify-between gap-2 text-[10px] text-slate-300">
              <span className="w-28 truncate">{slider.label}</span>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={kiraJuiceConfig[slider.key]}
                onChange={(e) =>
                  onChangeKiraConfig({
                    ...kiraJuiceConfig,
                    [slider.key]: Number(e.target.value),
                  })
                }
                className="h-1 flex-1 accent-cyan-400 cursor-pointer"
              />
              <span className="w-9 text-right font-mono text-[10px] text-cyan-200">
                {kiraJuiceConfig[slider.key]}
              </span>
            </label>
          ))}
        </div>
      )}

      {activeHeroId === 'auraline' && auralineJuiceConfig && onChangeAuralineConfig && (
        <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Tier A Rig Tuning (Auraline)
            </span>
            <button
              type="button"
              onClick={() => onChangeAuralineConfig({ ...DEFAULT_AURALINE_JUICE_CONFIG })}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              Reset
            </button>
          </div>
          {(
            [
              { key: 'springStiffness', label: 'Spring Stiffness', min: 140, max: 520, step: 10 },
              { key: 'springDamping', label: 'Spring Damping', min: 8, max: 36, step: 1 },
              { key: 'poufSpringStiffness', label: 'Pouf Stiffness', min: 80, max: 320, step: 5 },
              { key: 'poufSpringDamping', label: 'Pouf Damping', min: 4, max: 22, step: 0.5 },
              { key: 'deformIntensity', label: 'Spine Deform', min: 0, max: 2, step: 0.1 },
              { key: 'maxVelocityShearPx', label: 'Recoil Shear (px)', min: 0, max: 14, step: 0.5 },
            ] as const
          ).map((slider) => (
            <label key={slider.key} className="flex items-center justify-between gap-2 text-[10px] text-slate-300">
              <span className="w-28 truncate">{slider.label}</span>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={auralineJuiceConfig[slider.key]}
                onChange={(e) =>
                  onChangeAuralineConfig({
                    ...auralineJuiceConfig,
                    [slider.key]: Number(e.target.value),
                  })
                }
                className="h-1 flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="w-9 text-right font-mono text-[10px] text-amber-200">
                {auralineJuiceConfig[slider.key]}
              </span>
            </label>
          ))}
        </div>
      )}

      {activeHeroId === 'bozena' && (
        <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              Holo-Leash Tension
            </span>
            {onToggleBozenaLeashTension && (
              <div className="flex items-center gap-1" data-testid="bozena-leash-tension-toggle">
                <button
                  type="button"
                  onClick={() => onToggleBozenaLeashTension(0)}
                  className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                    bozenaLeashTension <= 0
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  0 (Slack)
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBozenaLeashTension(3)}
                  className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                    bozenaLeashTension > 0
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Max (Taut)
                </button>
              </div>
            )}
          </div>

          {bozenaJuiceConfig && onChangeBozenaConfig && (
            <>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-bold tracking-wider text-fuchsia-300 uppercase">
                  Tier A Rig Tuning (Božena & Baron)
                </span>
                <button
                  type="button"
                  onClick={() => onChangeBozenaConfig({ ...DEFAULT_BOZENA_JUICE_CONFIG })}
                  className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
              {(
                [
                  { key: 'springStiffness', label: 'Spring Stiffness', min: 140, max: 520, step: 10 },
                  { key: 'springDamping', label: 'Spring Damping', min: 8, max: 36, step: 1 },
                  { key: 'deformIntensity', label: 'Spine Deform', min: 0, max: 2, step: 0.1 },
                  { key: 'maxVelocityShearPx', label: 'Dash Shear (px)', min: 0, max: 18, step: 0.5 },
                  { key: 'flipDurationSec', label: 'Flip Dur (s)', min: 0.12, max: 0.45, step: 0.02 },
                ] as const
              ).map((slider) => (
                <label key={slider.key} className="flex items-center justify-between gap-2 text-[10px] text-slate-300">
                  <span className="w-28 truncate">{slider.label}</span>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={bozenaJuiceConfig[slider.key]}
                    onChange={(e) =>
                      onChangeBozenaConfig({
                        ...bozenaJuiceConfig,
                        [slider.key]: Number(e.target.value),
                      })
                    }
                    className="h-1 flex-1 accent-fuchsia-400 cursor-pointer"
                  />
                  <span className="w-9 text-right font-mono text-[10px] text-fuchsia-200">
                    {bozenaJuiceConfig[slider.key]}
                  </span>
                </label>
              ))}
            </>
          )}
        </div>
      )}

      {activeHeroId === 'leopold' && leopoldJuiceConfig && onChangeLeopoldConfig && (
        <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Tier A Rig Tuning (Leopold)
            </span>
            <button
              type="button"
              onClick={() => onChangeLeopoldConfig({ ...DEFAULT_LEOPOLD_JUICE_CONFIG })}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              Reset
            </button>
          </div>
          {(
            [
              { key: 'springStiffness', label: 'Spring Stiffness', min: 140, max: 520, step: 10 },
              { key: 'springDamping', label: 'Spring Damping', min: 8, max: 36, step: 1 },
              { key: 'deformIntensity', label: 'Spine Deform', min: 0, max: 2, step: 0.1 },
              { key: 'hatBounceIntensity', label: 'Hat & Monocle', min: 0, max: 2, step: 0.1 },
              { key: 'maxVelocityShearPx', label: 'Dash Shear (px)', min: 0, max: 18, step: 0.5 },
              { key: 'flipDurationSec', label: 'Flip Dur (s)', min: 0.12, max: 0.45, step: 0.02 },
            ] as const
          ).map((slider) => (
            <label key={slider.key} className="flex items-center justify-between gap-2 text-[10px] text-slate-300">
              <span className="w-28 truncate">{slider.label}</span>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={leopoldJuiceConfig[slider.key]}
                onChange={(e) =>
                  onChangeLeopoldConfig({
                    ...leopoldJuiceConfig,
                    [slider.key]: Number(e.target.value),
                  })
                }
                className="h-1 flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="w-9 text-right font-mono text-[10px] text-amber-200">
                {leopoldJuiceConfig[slider.key]}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
