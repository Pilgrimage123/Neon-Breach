import type { CSSProperties } from 'react';
import {
  KEY_ART_MAX_SCALE_VS_KIRA,
  KEY_ART_SIZE_TIERS,
  KEY_ART_SIZE_TIER_ORDER,
  type KeyArtCatalogEntry,
  type KeyArtLineupItem,
  type KeyArtSizeTier,
  computeLineupHeightPx,
  formatScaleVsKira,
} from '../../utils/keyArtGallery';

export const SIZE_TIER_BADGE_CLASSES: Record<KeyArtSizeTier, string> = {
  small: 'border-emerald-400/55 bg-emerald-500/15 text-emerald-200',
  medium: 'border-cyan-400/55 bg-cyan-500/15 text-cyan-200',
  large: 'border-amber-400/55 bg-amber-500/15 text-amber-200',
  colossal: 'border-fuchsia-400/65 bg-fuchsia-500/20 text-fuchsia-200',
};

export const SIZE_TIER_BAR_CLASSES: Record<KeyArtSizeTier, string> = {
  small: 'bg-emerald-400',
  medium: 'bg-cyan-400',
  large: 'bg-amber-400',
  colossal: 'bg-fuchsia-400',
};

export const SIZE_TIER_TEXT_CLASSES: Record<KeyArtSizeTier, string> = {
  small: 'text-emerald-300',
  medium: 'text-cyan-300',
  large: 'text-amber-300',
  colossal: 'text-fuchsia-300',
};

export interface CombatKeyArtLineupViewProps {
  items: readonly KeyArtLineupItem[];
  imageUrls: Readonly<Record<KeyArtCatalogEntry['id'], string>>;
  frameSurfaceStyle: CSSProperties;
  canPinKiraRef: boolean;
  pinKiraRef: boolean;
  onTogglePinKiraRef: () => void;
  onSelectEntry: (id: KeyArtCatalogEntry['id']) => void;
}

const KIRA_LINEUP_BASE_PX = 210;
const STAGE_TOP_HEADROOM_PX = 34;
const STAGE_HEIGHT_PX =
  Math.round(KIRA_LINEUP_BASE_PX * KEY_ART_MAX_SCALE_VS_KIRA) + STAGE_TOP_HEADROOM_PX;

const RULER_TICKS = [
  { scale: 2.0, meters: '3.40m', px: '340px', label: '2.00× Boss', highlight: false },
  { scale: 1.5, meters: '2.55m', px: '255px', label: '1.50× Large', highlight: false },
  { scale: 1.0, meters: '1.70m', px: '170px', label: '1.00× Kira', highlight: true },
  { scale: 0.5, meters: '0.85m', px: '85px', label: '0.50× Small', highlight: false },
] as const;

export function CombatKeyArtLineupView({
  items,
  imageUrls,
  frameSurfaceStyle,
  canPinKiraRef,
  pinKiraRef,
  onTogglePinKiraRef,
  onSelectEntry,
}: CombatKeyArtLineupViewProps) {
  return (
    <div
      data-testid="key-art-lineup-view"
      className="flex h-full flex-col overflow-hidden rounded-xl border border-white/15 bg-slate-950/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/95 px-3 py-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
          <span className="font-semibold text-slate-100">True-Scale Combat Lineup</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
            {KEY_ART_SIZE_TIER_ORDER.map((tierId) => {
              const spec = KEY_ART_SIZE_TIERS[tierId];
              return (
                <span key={tierId} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className={`rounded border px-1 py-0.25 font-mono-tabular text-[9px] font-extrabold ${SIZE_TIER_BADGE_CLASSES[tierId]}`}
                  >
                    {spec.code}
                  </span>
                  <span className="text-slate-300">{spec.label}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-400">{spec.detailLevelLabel}</span>
                </span>
              );
            })}
          </div>
        </div>

        {canPinKiraRef && (
          <button
            type="button"
            data-testid="key-art-lineup-pin-kira"
            aria-pressed={pinKiraRef}
            onClick={onTogglePinKiraRef}
            className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              pinKiraRef
                ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                : 'border border-white/15 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {pinKiraRef ? 'Kira 1.00× Ref: Pinned' : 'Pin Kira 1.00× Ref'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-auto">
        <div className="relative flex min-w-max items-stretch">
          {/* Backdrop surface for the upper character stage */}
          <div
            aria-hidden="true"
            style={{ ...frameSurfaceStyle, height: `${STAGE_HEIGHT_PX}px` }}
            className="pointer-events-none absolute top-0 right-0 left-24 z-0"
          >
            {RULER_TICKS.map((tick) => {
              const bottomPx = Math.round(tick.scale * KIRA_LINEUP_BASE_PX);
              return (
                <div
                  key={tick.label}
                  style={{ bottom: `${bottomPx}px` }}
                  className={`absolute inset-x-0 border-t ${
                    tick.highlight ? 'border-dashed border-cyan-400/55' : 'border-white/10'
                  }`}
                />
              );
            })}
          </div>

          {/* Left-pinned vertical height calibration ruler + deck label */}
          <div className="sticky left-0 z-20 flex w-24 shrink-0 flex-col border-r border-white/15 bg-[#080D18]/95 backdrop-blur-xs">
            <div
              aria-hidden="true"
              style={{ height: `${STAGE_HEIGHT_PX}px` }}
              className="relative w-full shrink-0"
            >
              {RULER_TICKS.map((tick) => {
                const bottomPx = Math.round(tick.scale * KIRA_LINEUP_BASE_PX);
                return (
                  <div
                    key={tick.label}
                    style={{ bottom: `${bottomPx}px` }}
                    className="absolute inset-x-0 flex translate-y-1/2 items-center justify-between pr-2 pl-2"
                  >
                    <div className="leading-tight">
                      <div
                        className={`font-mono-tabular text-[10px] font-bold ${
                          tick.highlight ? 'text-cyan-300' : 'text-slate-300'
                        }`}
                      >
                        {tick.label}
                      </div>
                      <div className="font-mono-tabular text-[9px] text-slate-500">
                        {tick.meters} · {tick.px}
                      </div>
                    </div>
                    <span
                      className={`h-px w-2 ${tick.highlight ? 'bg-cyan-300' : 'bg-slate-500/70'}`}
                    />
                  </div>
                );
              })}
              <div className="absolute right-2 bottom-1 left-2 font-mono-tabular text-[9px] font-semibold text-slate-400">
                0.00m Ground
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center border-t-2 border-cyan-400/45 bg-[#080D18] px-2 py-2.5 text-[10px] text-slate-400">
              <span className="font-semibold text-slate-200">Scale Deck</span>
              <span className="font-mono-tabular text-[9px] text-slate-500">
                Anchor: Kira 1.00×
              </span>
            </div>
          </div>

          {/* Unified character columns (guaranteed 100% centered nameplate directly under each character) */}
          <div className="relative z-10 flex items-stretch">
            {items.map(({ entry, isReferenceAnchor, isPinnedAnchor }) => {
              const drawH = computeLineupHeightPx(entry.scaleVsKira, KIRA_LINEUP_BASE_PX);
              const tierSpec = KEY_ART_SIZE_TIERS[entry.sizeTier];
              return (
                <button
                  key={`${entry.id}${isPinnedAnchor ? '-ref' : ''}`}
                  type="button"
                  data-testid={
                    isPinnedAnchor
                      ? `key-art-lineup-ref-${entry.id}`
                      : `key-art-lineup-item-${entry.id}`
                  }
                  aria-label={`Inspect ${entry.name} (${formatScaleVsKira(entry.scaleVsKira)} Kira, ${tierSpec.label})`}
                  onClick={() => onSelectEntry(entry.id)}
                  className={`group flex shrink-0 flex-col items-center focus-visible:outline-2 focus-visible:outline-cyan-300 cursor-pointer ${
                    isPinnedAnchor ? 'border-r border-dashed border-cyan-400/40' : ''
                  }`}
                >
                  {/* Upper scaled artwork zone resting on 0.00m baseline */}
                  <div
                    style={{ height: `${STAGE_HEIGHT_PX}px` }}
                    className="flex flex-col items-center justify-end px-4"
                  >
                    <div
                      className={`mb-1 rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold transition-opacity ${
                        isReferenceAnchor
                          ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/50'
                          : 'bg-black/80 text-slate-200 opacity-85 ring-1 ring-white/15 group-hover:opacity-100 group-hover:ring-cyan-300/60'
                      }`}
                    >
                      {isPinnedAnchor
                        ? '1.00× REF'
                        : `${tierSpec.code} · ${formatScaleVsKira(entry.scaleVsKira)}`}
                    </div>

                    <div
                      style={{ height: `${drawH}px` }}
                      className="flex items-end justify-center transition-transform duration-200 group-hover:-translate-y-1"
                    >
                      <img
                        src={imageUrls[entry.id]}
                        alt={`${entry.name} at ${formatScaleVsKira(entry.scaleVsKira)} combat scale`}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto max-w-none object-contain object-bottom"
                      />
                    </div>
                  </div>

                  {/* Lower aligned metadata strip beneath continuous ground baseline */}
                  <div className="flex w-full min-w-[144px] flex-1 flex-col items-center justify-start border-t-2 border-cyan-400/45 bg-[#080D18] px-3 py-2.5 text-center transition-colors group-hover:bg-slate-900/95">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold text-white whitespace-nowrap">
                        {entry.name}
                      </span>
                      {entry.status === 'planned' && (
                        <span className="rounded border border-dashed border-amber-300/65 bg-amber-500/15 px-1 py-0.25 text-[8px] font-bold uppercase text-amber-200">
                          Planned
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 font-mono-tabular text-[10px]">
                      <span
                        className={`rounded border px-1 py-0.25 text-[9px] font-extrabold uppercase ${SIZE_TIER_BADGE_CLASSES[entry.sizeTier]}`}
                      >
                        {tierSpec.code} · {tierSpec.label}
                      </span>
                      <span className="font-bold text-slate-200">
                        {formatScaleVsKira(entry.scaleVsKira)}
                      </span>
                    </div>

                    <div className="mt-1 font-mono-tabular text-[10px] text-slate-400 whitespace-nowrap">
                      {entry.combatHeightPx}px · {entry.heightMeters.toFixed(2)}m
                      {entry.slotSpan > 1 ? ` · ${entry.slotSpan}-slot` : ''}
                    </div>

                    <div className="mt-0.5 text-[10px] font-medium text-slate-300 whitespace-nowrap">
                      LoD:{' '}
                      <span className={SIZE_TIER_TEXT_CLASSES[entry.sizeTier]}>
                        {tierSpec.detailLevelLabel}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CombatKeyArtLineupView;
