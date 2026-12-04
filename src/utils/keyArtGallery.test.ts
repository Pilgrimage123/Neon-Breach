import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  KEY_ART_CATALOG,
  KEY_ART_SIZE_TIERS,
  KIRA_REFERENCE_HEIGHT_METERS,
  KIRA_REFERENCE_HEIGHT_PX,
  buildKeyArtLineupItems,
  computeLineupHeightPx,
  computeScaleBarPercent,
  filterKeyArtCatalog,
  formatScaleVsKira,
  getAdjacentKeyArtId,
  getKeyArtCategoryCounts,
  getKeyArtSizeCounts,
  sortKeyArtCatalog,
} from './keyArtGallery';

describe('keyArtGallery catalog, size tiers, and helpers', () => {
  it('lists all 32 locked Stage 1 key-art assets with unique ids, valid size specs, and existing files', () => {
    assert.equal(KEY_ART_CATALOG.length, 32);
    const ids = new Set(KEY_ART_CATALOG.map((e) => e.id));
    const paths = new Set(KEY_ART_CATALOG.map((e) => e.sourcePath));
    assert.equal(ids.size, 32);
    assert.equal(paths.size, 32);

    const kira = KEY_ART_CATALOG.find((e) => e.id === 'kira');
    assert.ok(kira);
    assert.equal(kira.sizeTier, 'medium');
    assert.equal(kira.scaleVsKira, 1.0);
    assert.equal(kira.combatHeightPx, KIRA_REFERENCE_HEIGHT_PX);
    assert.equal(kira.heightMeters, KIRA_REFERENCE_HEIGHT_METERS);

    for (const entry of KEY_ART_CATALOG) {
      assert.ok(
        existsSync(resolve(process.cwd(), entry.sourcePath)),
        `Expected key-art file to exist: ${entry.sourcePath}`,
      );
      assert.ok(KEY_ART_SIZE_TIERS[entry.sizeTier], `Unknown sizeTier on ${entry.id}`);
      assert.ok(entry.scaleVsKira > 0 && entry.scaleVsKira <= 2.2);
      assert.ok(entry.combatHeightPx >= 60);
      assert.ok(entry.heightMeters >= 0.5);
      assert.ok(entry.detailNote.length > 12);
    }
  });

  it('computes accurate category, planned, and 4-tier size counts and filters cleanly', () => {
    const counts = getKeyArtCategoryCounts(KEY_ART_CATALOG);
    assert.deepEqual(counts, {
      all: 32,
      hero: 10,
      planned: 8,
      companion: 1,
      mutant: 9,
      transhuman: 12,
    });

    const sizeCounts = getKeyArtSizeCounts(KEY_ART_CATALOG);
    assert.deepEqual(sizeCounts, {
      all: 32,
      small: 6,
      medium: 16,
      large: 7,
      colossal: 3,
    });

    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'all').length, 32);
    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'hero').length, 10);
    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'transhuman').length, 12);
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'planned').map((e) => e.id),
      ['ignac', 'kuba', 'cleanup', 'vendula', 'maxmilian', 'glam_volt', 'cortex_crank', 'flex_dork'],
    );
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'all', 'colossal').map((e) => e.id),
      ['matriarch', 'ouroboros_brain', 'ouroboros_snake'],
    );
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'mutant', 'large').map((e) => e.id),
      ['brute'],
    );
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'transhuman', 'large').map((e) => e.id),
      ['flex_dork', 'chad_frame'],
    );
    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'hero', 'colossal').length, 0);
  });

  it('sorts entries by combat size ascending and descending while keeping crawler hierarchy consistent', () => {
    const asc = sortKeyArtCatalog(KEY_ART_CATALOG, 'asc');
    assert.equal(asc[0].id, 'larva');
    assert.equal(asc[asc.length - 1].id, 'matriarch');
    for (let i = 1; i < asc.length; i += 1) {
      assert.ok(asc[i].scaleVsKira >= asc[i - 1].scaleVsKira);
    }

    const desc = sortKeyArtCatalog(KEY_ART_CATALOG, 'desc');
    assert.equal(desc[0].id, 'matriarch');
    assert.equal(desc[1].id, 'ouroboros_brain');
    assert.equal(desc[2].id, 'ouroboros_snake');
    assert.equal(desc[3].id, 'chad_frame');
    assert.equal(desc[desc.length - 1].id, 'larva');

    const larva = KEY_ART_CATALOG.find((e) => e.id === 'larva')!;
    const skitter = KEY_ART_CATALOG.find((e) => e.id === 'skitter')!;
    const stinger = KEY_ART_CATALOG.find((e) => e.id === 'stinger')!;
    assert.ok(larva.scaleVsKira < skitter.scaleVsKira && skitter.scaleVsKira < stinger.scaleVsKira);
  });

  it('builds True-Scale Lineup items with optional pinned Kira 1.00x reference anchor', () => {
    const mutants = filterKeyArtCatalog(KEY_ART_CATALOG, 'mutant');
    const pinnedLineup = buildKeyArtLineupItems(mutants, KEY_ART_CATALOG, true);
    assert.equal(pinnedLineup.length, mutants.length + 1);
    assert.equal(pinnedLineup[0].entry.id, 'kira');
    assert.equal(pinnedLineup[0].isPinnedAnchor, true);
    assert.equal(pinnedLineup[0].isReferenceAnchor, true);

    const unpinnedLineup = buildKeyArtLineupItems(mutants, KEY_ART_CATALOG, false);
    assert.equal(unpinnedLineup.length, mutants.length);
    assert.equal(unpinnedLineup[0].entry.id, 'feral_nurse');

    // When Kira is already present in the filtered slice, do not duplicate her
    const heroes = filterKeyArtCatalog(KEY_ART_CATALOG, 'hero');
    const heroLineup = buildKeyArtLineupItems(heroes, KEY_ART_CATALOG, true);
    assert.equal(heroLineup.length, heroes.length);
    assert.equal(heroLineup.filter((i) => i.entry.id === 'kira').length, 1);
    assert.equal(heroLineup[0].isPinnedAnchor, false);
    assert.equal(heroLineup[0].isReferenceAnchor, true);
  });

  it('computes lineup heights, scale bar percentages, formatting, and lightbox wrap-around cleanly', () => {
    assert.equal(computeLineupHeightPx(1.0, 210), 210);
    assert.equal(computeLineupHeightPx(1.95, 210), 410);
    assert.equal(computeLineupHeightPx(0.45, 210), 95);
    assert.equal(computeScaleBarPercent(1.0), 50);
    assert.equal(computeScaleBarPercent(1.95), 98);
    assert.equal(formatScaleVsKira(1.0), '1.00×');
    assert.equal(formatScaleVsKira(0.45), '0.45×');

    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'kira', -1), 'ouroboros_snake');
    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'ouroboros_snake', 1), 'kira');
    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'leopold', 1), 'ignac');

    const planned = filterKeyArtCatalog(KEY_ART_CATALOG, 'planned');
    assert.equal(getAdjacentKeyArtId(planned, 'ignac', -1), 'flex_dork');
    assert.equal(getAdjacentKeyArtId(planned, 'flex_dork', 1), 'ignac');
    assert.equal(getAdjacentKeyArtId([], 'kira', 1), null);
  });
});
