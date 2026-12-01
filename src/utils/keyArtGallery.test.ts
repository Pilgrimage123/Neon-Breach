import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  KEY_ART_CATALOG,
  filterKeyArtCatalog,
  getAdjacentKeyArtId,
  getKeyArtCategoryCounts,
} from './keyArtGallery';

describe('keyArtGallery catalog and helpers', () => {
  it('lists all 14 locked Stage 1 key-art assets with unique ids and existing files', () => {
    assert.equal(KEY_ART_CATALOG.length, 14);
    const ids = new Set(KEY_ART_CATALOG.map((e) => e.id));
    const paths = new Set(KEY_ART_CATALOG.map((e) => e.sourcePath));
    assert.equal(ids.size, 14);
    assert.equal(paths.size, 14);
    for (const entry of KEY_ART_CATALOG) {
      assert.ok(
        existsSync(resolve(process.cwd(), entry.sourcePath)),
        `Expected key-art file to exist: ${entry.sourcePath}`,
      );
    }
  });

  it('computes accurate category counts and filters cleanly', () => {
    const counts = getKeyArtCategoryCounts(KEY_ART_CATALOG);
    assert.deepEqual(counts, {
      all: 14,
      hero: 5,
      companion: 1,
      mutant: 8,
    });

    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'all').length, 14);
    assert.equal(filterKeyArtCatalog(KEY_ART_CATALOG, 'hero').length, 5);
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'companion').map((e) => e.id),
      ['baron'],
    );
    assert.deepEqual(
      filterKeyArtCatalog(KEY_ART_CATALOG, 'mutant').map((e) => e.id),
      ['feral_nurse', 'brute', 'mutdog', 'stalker', 'spitter', 'skitter', 'larva', 'stinger'],
    );
  });

  it('wraps around cleanly when stepping prev/next in the lightbox', () => {
    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'kira', -1), 'stinger');
    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'stinger', 1), 'kira');
    assert.equal(getAdjacentKeyArtId(KEY_ART_CATALOG, 'bozena', 1), 'baron');
    assert.equal(getAdjacentKeyArtId([], 'kira', 1), null);
  });
});
