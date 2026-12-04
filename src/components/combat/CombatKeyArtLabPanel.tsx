import { useEffect, useMemo, useState } from 'react';
import auralineKeyArtUrl from '../../../assets-src/key-art/auraline_key_art.png';
import baronKeyArtUrl from '../../../assets-src/key-art/baron_key_art.png';
import bozenaKeyArtUrl from '../../../assets-src/key-art/bozena_key_art.png';
import bruteKeyArtUrl from '../../../assets-src/key-art/brute_key_art.png';
import chadFrameKeyArtUrl from '../../../assets-src/key-art/chad_frame_key_art.png';
import cleanupKeyArtUrl from '../../../assets-src/key-art/cleanup_key_art.png';
import cortexCrankKeyArtUrl from '../../../assets-src/key-art/cortex_crank_key_art.png';
import craniumBotKeyArtUrl from '../../../assets-src/key-art/cranium_bot_key_art.png';
import eveKeyArtUrl from '../../../assets-src/key-art/eve_key_art.png';
import feralNurseKeyArtUrl from '../../../assets-src/key-art/feral_nurse_key_art.png';
import flexDorkKeyArtUrl from '../../../assets-src/key-art/flex_dork_key_art.png';
import glamVoltKeyArtUrl from '../../../assets-src/key-art/glam_volt_key_art.png';
import headspaceKeyArtUrl from '../../../assets-src/key-art/headspace_key_art.png';
import ignacKeyArtUrl from '../../../assets-src/key-art/ignac_key_art.png';
import kiraKeyArtUrl from '../../../assets-src/key-art/kira_key_art.png';
import kubaKeyArtUrl from '../../../assets-src/key-art/kuba_key_art.png';
import larvaKeyArtUrl from '../../../assets-src/key-art/larva_key_art.png';
import leopoldKeyArtUrl from '../../../assets-src/key-art/leopold_key_art.png';
import lucianBossKeyArtUrl from '../../../assets-src/key-art/lucian_boss_key_art.png';
import matriarchKeyArtUrl from '../../../assets-src/key-art/matriarch_key_art.png';
import maxmilianKeyArtUrl from '../../../assets-src/key-art/maxmilian_key_art.png';
import mutdogKeyArtUrl from '../../../assets-src/key-art/mutdog_key_art.png';
import ouroborosBrainKeyArtUrl from '../../../assets-src/key-art/ouroboros_brain_key_art.png';
import ouroborosSnakeKeyArtUrl from '../../../assets-src/key-art/ouroboros_snake_key_art.png';
import skitterKeyArtUrl from '../../../assets-src/key-art/skitter_key_art.png';
import spitterKeyArtUrl from '../../../assets-src/key-art/spitter_key_art.png';
import stalkerKeyArtUrl from '../../../assets-src/key-art/stalker_key_art.png';
import stingerKeyArtUrl from '../../../assets-src/key-art/stinger_key_art.png';
import vendulaKeyArtUrl from '../../../assets-src/key-art/vendula_key_art.png';
import venus99KeyArtUrl from '../../../assets-src/key-art/venus_99_key_art.png';
import wireheadKeyArtUrl from '../../../assets-src/key-art/wirehead_key_art.png';
import zuriKeyArtUrl from '../../../assets-src/key-art/zuri_key_art.png';
import {
  KEY_ART_CATALOG,
  KEY_ART_SIZE_TIERS,
  KEY_ART_SIZE_TIER_ORDER,
  type KeyArtCatalogEntry,
  type KeyArtCategory,
  type KeyArtFilter,
  type KeyArtSizeFilter,
  type KeyArtSortMode,
  type KeyArtViewMode,
  buildKeyArtLineupItems,
  computeScaleBarPercent,
  filterKeyArtCatalog,
  formatScaleVsKira,
  getAdjacentKeyArtId,
  getKeyArtCategoryCounts,
  getKeyArtSizeCounts,
  sortKeyArtCatalog,
} from '../../utils/keyArtGallery';
import CombatKeyArtLineupView, {
  SIZE_TIER_BADGE_CLASSES,
  SIZE_TIER_BAR_CLASSES,
  SIZE_TIER_TEXT_CLASSES,
} from './CombatKeyArtLineupView';

export interface CombatKeyArtLabPanelProps {
  onOpenHeroLab: () => void;
  onOpenCameraLab: () => void;
  onOpenFeralNurseLab: () => void;
  onClose: () => void;
}

const KEY_ART_URLS: Record<KeyArtCatalogEntry['id'], string> = {
  kira: kiraKeyArtUrl,
  auraline: auralineKeyArtUrl,
  zuri: zuriKeyArtUrl,
  bozena: bozenaKeyArtUrl,
  baron: baronKeyArtUrl,
  leopold: leopoldKeyArtUrl,
  ignac: ignacKeyArtUrl,
  kuba: kubaKeyArtUrl,
  cleanup: cleanupKeyArtUrl,
  vendula: vendulaKeyArtUrl,
  maxmilian: maxmilianKeyArtUrl,
  feral_nurse: feralNurseKeyArtUrl,
  brute: bruteKeyArtUrl,
  mutdog: mutdogKeyArtUrl,
  stalker: stalkerKeyArtUrl,
  spitter: spitterKeyArtUrl,
  skitter: skitterKeyArtUrl,
  larva: larvaKeyArtUrl,
  stinger: stingerKeyArtUrl,
  matriarch: matriarchKeyArtUrl,
  wirehead: wireheadKeyArtUrl,
  headspace: headspaceKeyArtUrl,
  venus_99: venus99KeyArtUrl,
  eve: eveKeyArtUrl,
  glam_volt: glamVoltKeyArtUrl,
  cranium_bot: craniumBotKeyArtUrl,
  cortex_crank: cortexCrankKeyArtUrl,
  flex_dork: flexDorkKeyArtUrl,
  chad_frame: chadFrameKeyArtUrl,
  lucian_boss: lucianBossKeyArtUrl,
  ouroboros_brain: ouroborosBrainKeyArtUrl,
  ouroboros_snake: ouroborosSnakeKeyArtUrl,
};

const CATEGORY_BADGE_CLASSES: Record<KeyArtCategory, string> = {
  hero: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  companion: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  mutant: 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200',
  transhuman: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
};

const CATEGORY_LABELS: Record<KeyArtCategory, string> = {
  hero: 'Hero',
  companion: 'Companion',
  mutant: 'Mutant',
  transhuman: 'Transhuman',
};

export function CombatKeyArtLabPanel({
  onOpenHeroLab,
  onOpenCameraLab,
  onOpenFeralNurseLab,
  onClose,
}: CombatKeyArtLabPanelProps) {
  const [filter, setFilter] = useState<KeyArtFilter>('all');
  const [sizeFilter, setSizeFilter] = useState<KeyArtSizeFilter>('all');
  const [sortMode, setSortMode] = useState<KeyArtSortMode>('roster');
  const [viewMode, setViewMode] = useState<KeyArtViewMode>('grid');
  const [pinKiraRef, setPinKiraRef] = useState<boolean>(true);
  const [stageBg, setStageBg] = useState<'black' | 'checker'>('black');
  const [inspectedId, setInspectedId] = useState<KeyArtCatalogEntry['id'] | null>(null);
  const [dimensions, setDimensions] = useState<Record<string, { w: number; h: number }>>({});

  const counts = useMemo(() => getKeyArtCategoryCounts(KEY_ART_CATALOG), []);
  const categoryScopedEntries = useMemo(
    () => filterKeyArtCatalog(KEY_ART_CATALOG, filter, 'all'),
    [filter],
  );
  const sizeCounts = useMemo(
    () => getKeyArtSizeCounts(categoryScopedEntries),
    [categoryScopedEntries],
  );
  const visibleEntries = useMemo(
    () => sortKeyArtCatalog(filterKeyArtCatalog(KEY_ART_CATALOG, filter, sizeFilter), sortMode),
    [filter, sizeFilter, sortMode],
  );

  const lineupItems = useMemo(
    () => buildKeyArtLineupItems(visibleEntries, KEY_ART_CATALOG, pinKiraRef),
    [visibleEntries, pinKiraRef],
  );

  const canPinKiraRef = useMemo(
    () => visibleEntries.length > 0 && !visibleEntries.some((entry) => entry.id === 'kira'),
    [visibleEntries],
  );

  const navigationEntries = useMemo(
    () => (viewMode === 'lineup' ? lineupItems.map((item) => item.entry) : visibleEntries),
    [viewMode, lineupItems, visibleEntries],
  );

  const inspectedEntry = useMemo(() => {
    if (!inspectedId) return null;
    return (
      navigationEntries.find((entry) => entry.id === inspectedId) ??
      KEY_ART_CATALOG.find((entry) => entry.id === inspectedId) ??
      null
    );
  }, [navigationEntries, inspectedId]);

  useEffect(() => {
    if (!inspectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setInspectedId(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        const prev = getAdjacentKeyArtId(navigationEntries, inspectedId, -1);
        if (prev) setInspectedId(prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        const next = getAdjacentKeyArtId(navigationEntries, inspectedId, 1);
        if (next) setInspectedId(next);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [inspectedId, navigationEntries]);

  const frameSurfaceStyle =
    stageBg === 'black'
      ? { backgroundColor: '#000000' }
      : {
          backgroundColor: '#111827',
          backgroundImage:
            'linear-gradient(45deg, #1b2436 25%, transparent 25%), linear-gradient(-45deg, #1b2436 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b2436 75%), linear-gradient(-45deg, transparent 75%, #1b2436 75%)',
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        };

  const inspectedTier = inspectedEntry ? KEY_ART_SIZE_TIERS[inspectedEntry.sizeTier] : null;

  return (
    <div
      role="region"
      data-testid="key-art-lab-panel"
      aria-label="Stage 1 Key-Art Gallery"
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-x-2 top-12 bottom-2 sm:inset-x-4 sm:top-14 sm:bottom-4 z-40 flex flex-col overflow-hidden rounded-xl border border-cyan-400/55 bg-[#080D18]/96 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-md"
    >
      {/* Primary header row: Title + View switcher + DevLab navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/85 px-3 py-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-cyan-300 text-[11px] font-black text-slate-950">
            ◈
          </span>
          <h2 className="font-display text-xs sm:text-sm font-extrabold tracking-wider text-cyan-200 uppercase whitespace-nowrap">
            Stage 1 Key-Art Vault
          </h2>
          <span
            data-testid="key-art-visible-count"
            className="font-mono-tabular text-[11px] font-bold text-slate-300 whitespace-nowrap"
          >
            {visibleEntries.length} / {KEY_ART_CATALOG.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="group"
            aria-label="Gallery view mode"
            className="inline-flex items-center rounded-md border border-white/15 bg-slate-900 p-0.5"
          >
            <button
              type="button"
              data-testid="key-art-view-grid"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-cyan-300 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              data-testid="key-art-view-lineup"
              aria-pressed={viewMode === 'lineup'}
              onClick={() => setViewMode('lineup')}
              className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'lineup'
                  ? 'bg-cyan-300 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Scale Lineup
            </button>
          </div>

          <button
            type="button"
            data-testid="key-art-bg-toggle"
            aria-pressed={stageBg === 'checker'}
            onClick={() => setStageBg((prev) => (prev === 'black' ? 'checker' : 'black'))}
            className="rounded border border-white/15 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            {stageBg === 'black' ? 'BG: #000000' : 'BG: Rim Grid'}
          </button>

          <button
            type="button"
            data-testid="hero-lab-tab-from-key-art"
            onClick={onOpenHeroLab}
            className="rounded border border-cyan-400/40 bg-slate-900 px-2 py-1 text-[10px] font-bold text-cyan-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            ★ Hero
          </button>
          <button
            type="button"
            data-testid="feral-nurse-lab-tab-from-key-art"
            onClick={onOpenFeralNurseLab}
            className="rounded border border-fuchsia-400/40 bg-slate-900 px-2 py-1 text-[10px] font-bold text-fuchsia-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            ✚ Nurse
          </button>
          <button
            type="button"
            data-testid="camera-lab-tab-from-key-art"
            onClick={onOpenCameraLab}
            className="rounded border border-cyan-400/40 bg-slate-900 px-2 py-1 text-[10px] font-bold text-cyan-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            ◎ Cam
          </button>
          <button
            type="button"
            data-testid="key-art-lab-close-btn"
            aria-label="Close Stage 1 Key-Art Vault"
            onClick={onClose}
            className="rounded border border-white/15 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Secondary filter bar: Roster categories on left, Size tiers & Scale sort on right */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0A101D]/95 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'hero', label: `Heroes (${counts.hero})` },
              { id: 'planned', label: `Planned (${counts.planned})` },
              { id: 'companion', label: `Companion (${counts.companion})` },
              { id: 'mutant', label: `Mutants (${counts.mutant})` },
              { id: 'transhuman', label: `Transhumans (${counts.transhuman})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            const isPlannedTab = tab.id === 'planned';
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`key-art-filter-${tab.id}`}
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? isPlannedTab
                      ? 'bg-amber-300 text-slate-950'
                      : 'bg-cyan-300 text-slate-950'
                    : isPlannedTab
                      ? 'bg-slate-900 text-amber-200 ring-1 ring-amber-400/35 hover:bg-slate-800 hover:text-amber-100'
                      : 'bg-slate-900 text-slate-300 ring-1 ring-white/15 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter by combat size tier">
            <span className="mr-0.5 text-[10px] font-semibold text-slate-400 whitespace-nowrap">
              Size:
            </span>
            <button
              type="button"
              data-testid="key-art-size-filter-all"
              aria-pressed={sizeFilter === 'all'}
              onClick={() => setSizeFilter('all')}
              className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                sizeFilter === 'all'
                  ? 'bg-slate-200 text-slate-950'
                  : 'bg-slate-900 text-slate-300 ring-1 ring-white/15 hover:bg-slate-800 hover:text-white'
              }`}
            >
              All
            </button>
            {KEY_ART_SIZE_TIER_ORDER.map((tierId) => {
              const spec = KEY_ART_SIZE_TIERS[tierId];
              const active = sizeFilter === tierId;
              const count = sizeCounts[tierId];
              return (
                <button
                  key={tierId}
                  type="button"
                  data-testid={`key-art-size-filter-${tierId}`}
                  aria-pressed={active}
                  onClick={() => setSizeFilter(tierId)}
                  className={`rounded px-2 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-cyan-300 text-slate-950'
                      : 'bg-slate-900 text-slate-300 ring-1 ring-white/15 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {spec.code} · {spec.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 border-l border-white/10 pl-2" role="group" aria-label="Sort by size">
            <span className="mr-0.5 text-[10px] font-semibold text-slate-400 whitespace-nowrap">
              Sort:
            </span>
            {(
              [
                { id: 'roster', label: 'Roster' },
                { id: 'asc', label: 'Small → Big' },
                { id: 'desc', label: 'Big → Small' },
              ] as const
            ).map((opt) => {
              const active = sortMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`key-art-sort-${opt.id}`}
                  aria-pressed={active}
                  onClick={() => setSortMode(opt.id)}
                  className={`rounded px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-200 text-slate-950'
                      : 'bg-slate-900 text-slate-300 ring-1 ring-white/15 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {visibleEntries.length === 0 ? (
          <div
            data-testid="key-art-empty-state"
            className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-6 text-center"
          >
            <p className="font-display text-sm font-bold text-slate-100">
              No Key-Art entries match this category and size combination
            </p>
            <p className="max-w-md text-xs text-slate-400">
              Try switching to All Sizes or resetting filters to inspect the full {KEY_ART_CATALOG.length}-character Stage 1 Key-Art Vault.
            </p>
            <button
              type="button"
              data-testid="key-art-reset-filters"
              onClick={() => {
                setFilter('all');
                setSizeFilter('all');
                setSortMode('roster');
              }}
              className="rounded bg-cyan-300 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'lineup' ? (
          <CombatKeyArtLineupView
            items={lineupItems}
            imageUrls={KEY_ART_URLS}
            frameSurfaceStyle={frameSurfaceStyle}
            canPinKiraRef={canPinKiraRef}
            pinKiraRef={pinKiraRef}
            onTogglePinKiraRef={() => setPinKiraRef((prev) => !prev)}
            onSelectEntry={(id) => setInspectedId(id)}
          />
        ) : (
          <div
            data-testid="key-art-grid"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {visibleEntries.map((entry) => {
              const imgUrl = KEY_ART_URLS[entry.id];
              const dim = dimensions[entry.id];
              const tierSpec = KEY_ART_SIZE_TIERS[entry.sizeTier];
              const barPct = computeScaleBarPercent(entry.scaleVsKira);
              return (
                <button
                  key={entry.id}
                  type="button"
                  data-testid={`key-art-card-${entry.id}`}
                  aria-label={`Inspect ${entry.name} (${entry.code}, ${tierSpec.label} ${formatScaleVsKira(entry.scaleVsKira)} Kira) Key-Art`}
                  onClick={() => setInspectedId(entry.id)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/15 bg-slate-950/90 text-left transition-all hover:border-cyan-300/75 hover:shadow-[0_0_24px_rgba(0,240,255,0.2)] focus-visible:outline-2 focus-visible:outline-cyan-300 cursor-pointer"
                >
                  <div
                    style={frameSurfaceStyle}
                    className="relative aspect-[9/16] w-full overflow-hidden border-b border-white/10"
                  >
                    <img
                      src={imgUrl}
                      alt={`${entry.name} (${entry.code}) Stage 1 Key-Art`}
                      referrerPolicy="no-referrer"
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        setDimensions((prev) =>
                          prev[entry.id]?.w === img.naturalWidth &&
                          prev[entry.id]?.h === img.naturalHeight
                            ? prev
                            : {
                                ...prev,
                                [entry.id]: { w: img.naturalWidth, h: img.naturalHeight },
                              },
                        );
                      }}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                          CATEGORY_BADGE_CLASSES[entry.category]
                        }`}
                      >
                        {CATEGORY_LABELS[entry.category]}
                      </span>
                      {entry.status === 'planned' && (
                        <span
                          data-testid={`key-art-planned-badge-${entry.id}`}
                          className="rounded border border-dashed border-amber-300/70 bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-200 backdrop-blur-xs"
                        >
                          Planned
                        </span>
                      )}
                    </div>
                    <span
                      data-testid={`key-art-size-badge-${entry.id}`}
                      title={`${tierSpec.label} (${entry.combatHeightPx}px · ${entry.heightMeters.toFixed(2)}m · LoD: ${tierSpec.detailLevelLabel})`}
                      className={`absolute top-2 right-2 rounded border px-1.5 py-0.5 font-mono-tabular text-[9px] font-extrabold uppercase tracking-wider backdrop-blur-xs ${
                        SIZE_TIER_BADGE_CLASSES[entry.sizeTier]
                      }`}
                    >
                      {tierSpec.code} · {formatScaleVsKira(entry.scaleVsKira)}
                    </span>
                    {dim && (
                      <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 font-mono-tabular text-[9px] font-semibold text-slate-300 ring-1 ring-white/15">
                        {dim.w}×{dim.h}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-extrabold tracking-wide text-white">
                          {entry.name}
                        </span>
                        <span className="font-mono-tabular text-[10px] font-bold text-cyan-300">
                          {entry.code}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-300">{entry.role}</p>

                      {/* Combat Size & LoD Scale Readout */}
                      <div
                        data-testid={`key-art-size-meter-${entry.id}`}
                        className="mt-2 space-y-1 border-t border-white/10 pt-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px]">
                          <span className="text-slate-200">
                            <span className={`font-bold ${SIZE_TIER_TEXT_CLASSES[entry.sizeTier]}`}>
                              {tierSpec.label}
                            </span>
                            <span className="mx-1 text-slate-500">·</span>
                            <span>{entry.combatHeightPx}px</span>
                            <span className="mx-1 text-slate-500">·</span>
                            <span>{entry.heightMeters.toFixed(2)}m</span>
                            {entry.slotSpan > 1 && (
                              <>
                                <span className="mx-1 text-slate-500">·</span>
                                <span className="text-fuchsia-300">{entry.slotSpan}-slot</span>
                              </>
                            )}
                          </span>
                          <span className="truncate text-[9.5px] font-sans font-semibold text-slate-400">
                            {tierSpec.detailLevelLabel}
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="relative h-1.5 w-full overflow-hidden rounded-xs bg-slate-800"
                        >
                          <div
                            style={{ width: `${barPct}%` }}
                            className={`h-full rounded-xs ${SIZE_TIER_BAR_CLASSES[entry.sizeTier]}`}
                          />
                          {/* 1.00x Kira reference tick at 50% of 2.00x max */}
                          <span
                            title="1.00× Kira Anchor"
                            className="absolute top-0 bottom-0 left-1/2 w-px bg-white/65"
                          />
                        </div>
                      </div>

                      <p className="mt-1.5 text-[10px] text-slate-400">{entry.proportions}</p>
                    </div>

                    <div className="flex items-center gap-1.5 border-t border-white/10 pt-1.5 text-[10px] text-slate-300">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: entry.rimSwatches[0] }}
                      />
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: entry.rimSwatches[1] }}
                      />
                      <span className="truncate">{entry.rimLabel}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {inspectedEntry && inspectedTier && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectedEntry.name} Stage 1 Key-Art Inspector`}
          data-testid="key-art-lightbox"
          onClick={() => setInspectedId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 sm:p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#0A101D] shadow-2xl md:flex-row"
          >
            <div
              style={frameSurfaceStyle}
              className="flex flex-1 items-center justify-center overflow-hidden border-b border-white/10 p-3 md:border-r md:border-b-0"
            >
              <img
                src={KEY_ART_URLS[inspectedEntry.id]}
                alt={`${inspectedEntry.name} full-resolution Stage 1 Key-Art`}
                referrerPolicy="no-referrer"
                className="max-h-[56vh] md:max-h-[82vh] w-auto object-contain"
              />
            </div>

            <div className="flex w-full flex-col justify-between gap-4 overflow-y-auto p-4 md:w-96">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-block rounded border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                          CATEGORY_BADGE_CLASSES[inspectedEntry.category]
                        }`}
                      >
                        {CATEGORY_LABELS[inspectedEntry.category]}
                      </span>
                      {inspectedEntry.status === 'planned' && (
                        <span
                          data-testid="key-art-lightbox-planned-badge"
                          className="inline-block rounded border border-dashed border-amber-300/70 bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-200"
                        >
                          Planned
                        </span>
                      )}
                      <span
                        data-testid="key-art-lightbox-size-badge"
                        className={`inline-block rounded border px-1.5 py-0.5 font-mono-tabular text-[9px] font-extrabold uppercase tracking-wider ${
                          SIZE_TIER_BADGE_CLASSES[inspectedEntry.sizeTier]
                        }`}
                      >
                        {inspectedTier.code} · {inspectedTier.label} ·{' '}
                        {formatScaleVsKira(inspectedEntry.scaleVsKira)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-white">
                      {inspectedEntry.name}
                    </h3>
                    <p className="font-mono-tabular text-xs font-bold text-cyan-300">
                      {inspectedEntry.code} · {inspectedEntry.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="key-art-lightbox-close"
                    aria-label="Close Key-Art Inspector"
                    onClick={() => setInspectedId(null)}
                    className="rounded border border-white/15 bg-slate-900 px-2 py-1 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <dl className="space-y-2.5 border-t border-white/10 pt-3 text-xs">
                  {/* Dedicated Size & Detail Budget Block */}
                  <div
                    data-testid="key-art-lightbox-size-detail"
                    className="space-y-1.5 border-b border-white/10 pb-2.5"
                  >
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Combat Size & Scale vs. Kira (1.00×)
                    </dt>
                    <dd className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono-tabular text-slate-100">
                        <span className="font-bold">
                          {formatScaleVsKira(inspectedEntry.scaleVsKira)} Kira ·{' '}
                          {inspectedEntry.combatHeightPx}px ·{' '}
                          {inspectedEntry.heightMeters.toFixed(2)}m
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {inspectedEntry.slotSpan === 2 ? '2 Combat Slots' : '1 Combat Slot'}
                        </span>
                      </div>
                      <div className="relative h-2 w-full overflow-hidden rounded-xs bg-slate-800">
                        <div
                          style={{ width: `${computeScaleBarPercent(inspectedEntry.scaleVsKira)}%` }}
                          className={`h-full rounded-xs ${SIZE_TIER_BAR_CLASSES[inspectedEntry.sizeTier]}`}
                        />
                        <span
                          title="1.00× Kira Anchor"
                          className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/80"
                        />
                      </div>
                      <div className="flex justify-between font-mono-tabular text-[9px] text-slate-500">
                        <span>0.00×</span>
                        <span className="text-cyan-300/90">1.00× Kira (170px)</span>
                        <span>2.00× Boss</span>
                      </div>
                    </dd>
                  </div>

                  <div className="border-b border-white/10 pb-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Key-Art Detail Level (LoD)
                    </dt>
                    <dd className="mt-1 space-y-1">
                      <div
                        className={`text-xs font-bold ${SIZE_TIER_TEXT_CLASSES[inspectedEntry.sizeTier]}`}
                      >
                        {inspectedTier.label} Tier — {inspectedTier.detailLevelLabel} (
                        {inspectedTier.stagePxRange})
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-200">
                        {inspectedEntry.detailNote}
                      </p>
                      <p className="text-[10.5px] leading-relaxed text-slate-400">
                        {inspectedTier.detailGuidance}
                      </p>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Roster Status
                    </dt>
                    <dd className="mt-0.5 text-slate-200">
                      {inspectedEntry.status === 'planned'
                        ? 'Planned Roster (Stage 1 Concept Locked)'
                        : 'Live Combat Roster'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Proportions & Hook
                    </dt>
                    <dd className="mt-0.5 text-slate-200">{inspectedEntry.proportions}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Dual Neon Rim-Light
                    </dt>
                    <dd className="mt-1 flex items-center gap-2 text-slate-200">
                      <span
                        className="inline-block h-3 w-3 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: inspectedEntry.rimSwatches[0] }}
                      />
                      <span
                        className="inline-block h-3 w-3 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: inspectedEntry.rimSwatches[1] }}
                      />
                      <span>{inspectedEntry.rimLabel}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Source Path
                    </dt>
                    <dd className="mt-0.5 break-words font-mono-tabular text-[10.5px] text-cyan-200">
                      {inspectedEntry.sourcePath}
                    </dd>
                  </div>
                  {dimensions[inspectedEntry.id] && (
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Resolution
                      </dt>
                      <dd className="mt-0.5 font-mono-tabular text-slate-200">
                        {dimensions[inspectedEntry.id].w} × {dimensions[inspectedEntry.id].h} px
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  data-testid="key-art-lightbox-prev"
                  onClick={() => {
                    const prev = getAdjacentKeyArtId(navigationEntries, inspectedEntry.id, -1);
                    if (prev) setInspectedId(prev);
                  }}
                  className="flex-1 rounded border border-white/15 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  data-testid="key-art-lightbox-next"
                  onClick={() => {
                    const next = getAdjacentKeyArtId(navigationEntries, inspectedEntry.id, 1);
                    if (next) setInspectedId(next);
                  }}
                  className="flex-1 rounded border border-white/15 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CombatKeyArtLabPanel;
