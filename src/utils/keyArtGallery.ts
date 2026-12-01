export type KeyArtCategory = 'hero' | 'companion' | 'mutant';

export type KeyArtFilter = 'all' | KeyArtCategory;

export interface KeyArtCatalogEntry {
  id:
    | 'kira'
    | 'auraline'
    | 'zuri'
    | 'bozena'
    | 'baron'
    | 'leopold'
    | 'feral_nurse'
    | 'brute'
    | 'mutdog'
    | 'stalker'
    | 'spitter'
    | 'skitter'
    | 'larva'
    | 'stinger';
  name: string;
  code: string;
  role: string;
  category: KeyArtCategory;
  proportions: string;
  rimLabel: string;
  rimSwatches: readonly [string, string];
  sourcePath: string;
}

export const KEY_ART_CATALOG: readonly KeyArtCatalogEntry[] = [
  {
    id: 'kira',
    name: 'Kira',
    code: 'KIRA-09',
    role: 'Plasma Striker',
    category: 'hero',
    proportions: '~5 heads tall (Proportion Anchor)',
    rimLabel: 'Electric Cyan + Hot Magenta',
    rimSwatches: ['#00F0FF', '#FF2E93'],
    sourcePath: 'assets-src/key-art/kira_key_art.png',
  },
  {
    id: 'auraline',
    name: 'Auraline',
    code: 'AURALINE-07',
    role: 'Armored Juggernaut',
    category: 'hero',
    proportions: '~5 heads body + 2.5× rococo pouf',
    rimLabel: 'Electric Cyan + Hot Liquid Gold',
    rimSwatches: ['#00F0FF', '#FFC700'],
    sourcePath: 'assets-src/key-art/auraline_key_art.png',
  },
  {
    id: 'zuri',
    name: 'Zuri',
    code: 'ZURI-03',
    role: 'Solar Swarm Commander',
    category: 'hero',
    proportions: '~5 heads hovering 4-pod rig',
    rimLabel: 'Solar Gold + Electric Violet',
    rimSwatches: ['#FFB800', '#9D4EDD'],
    sourcePath: 'assets-src/key-art/zuri_key_art.png',
  },
  {
    id: 'bozena',
    name: 'Božena',
    code: 'BOZENA-01',
    role: 'Stellar-Solar Inquisitor',
    category: 'hero',
    proportions: '~5 heads upright inquisitor',
    rimLabel: 'Rose-Magenta + Liquid Solar Gold',
    rimSwatches: ['#FF2E7E', '#FFC700'],
    sourcePath: 'assets-src/key-art/bozena_key_art.png',
  },
  {
    id: 'baron',
    name: 'Baron',
    code: 'BARON',
    role: 'Pedigree Companion',
    category: 'companion',
    proportions: 'Continental lion-cut + holo jaws',
    rimLabel: 'Rose-Magenta + Liquid Solar Gold',
    rimSwatches: ['#FF2E7E', '#FFC700'],
    sourcePath: 'assets-src/key-art/baron_key_art.png',
  },
  {
    id: 'leopold',
    name: 'Leopold',
    code: 'LEOPOLD-05',
    role: 'Acrobatic Counter-Duelist',
    category: 'hero',
    proportions: '~6–6.5 heads stilt-legged fencer',
    rimLabel: 'Blazing Tangerine + Electric Cobalt',
    rimSwatches: ['#FF7A00', '#2563EB'],
    sourcePath: 'assets-src/key-art/leopold_key_art.png',
  },
  {
    id: 'feral_nurse',
    name: 'Feral Nurse',
    code: 'feral_nurse',
    role: 'Optical-Cloak Ambush Mutant',
    category: 'mutant',
    proportions: '~5 heads rabid crouch + 2× claws',
    rimLabel: 'Electric Magenta + Optical-Cloak Cyan',
    rimSwatches: ['#FF00CC', '#00F0FF'],
    sourcePath: 'assets-src/key-art/feral_nurse_key_art.png',
  },
  {
    id: 'brute',
    name: 'Carapace Brute',
    code: 'brute',
    role: 'Mutagen Tank Mutant',
    category: 'mutant',
    proportions: '~4.5–5 heads + organic spiky shell',
    rimLabel: 'Acid Bio-Lime + Molten Amber',
    rimSwatches: ['#84CC16', '#FF8A00'],
    sourcePath: 'assets-src/key-art/brute_key_art.png',
  },
  {
    id: 'mutdog',
    name: 'Rabid MutDog',
    code: 'mutdog',
    role: 'Feral Angler-Rush Mutant',
    category: 'mutant',
    proportions: 'Mid-lunge hound + twin angler lures',
    rimLabel: 'Acid Bio-Lime + Molten Angler-Amber',
    rimSwatches: ['#84CC16', '#FF8A00'],
    sourcePath: 'assets-src/key-art/mutdog_key_art.png',
  },
  {
    id: 'stalker',
    name: 'Chitin Stalker',
    code: 'stalker',
    role: 'Crimson Scythe-Pierce Mutant',
    category: 'mutant',
    proportions: 'Hunched mantis + dual scythe blades',
    rimLabel: 'Crimson-Magenta + Toxic Acid-Lime',
    rimSwatches: ['#FF1E6E', '#84CC16'],
    sourcePath: 'assets-src/key-art/stalker_key_art.png',
  },
  {
    id: 'spitter',
    name: 'Bile Spitter',
    code: 'spitter',
    role: 'Acid Pollution Mutant',
    category: 'mutant',
    proportions: 'Wiry crouch + glowing acid pustules',
    rimLabel: 'Hot Bio-Magenta + Electric Acid-Lime',
    rimSwatches: ['#FF2E93', '#84CC16'],
    sourcePath: 'assets-src/key-art/spitter_key_art.png',
  },
  {
    id: 'skitter',
    name: 'Cobalt Skitter',
    code: 'skitter',
    role: 'Aegis Projection Beetle',
    category: 'mutant',
    proportions: 'Spiked cobalt beetle carapace + 6 legs',
    rimLabel: 'Electric Astral-Cyan + Hot Bio-Magenta',
    rimSwatches: ['#00F0FF', '#FF2E93'],
    sourcePath: 'assets-src/key-art/skitter_key_art.png',
  },
  {
    id: 'larva',
    name: 'Spore Mite',
    code: 'larva',
    role: 'Bio-Rupture Volatile Mite',
    category: 'mutant',
    proportions: 'Swollen glowing spore blisters + fangs',
    rimLabel: 'Electric Acid-Lime + Volatile Spore-Yellow',
    rimSwatches: ['#84CC16', '#FACC15'],
    sourcePath: 'assets-src/key-art/larva_key_art.png',
  },
  {
    id: 'stinger',
    name: 'Pyre Stinger',
    code: 'stinger',
    role: 'Thermal Detonator Sniper',
    category: 'mutant',
    proportions: 'Volcanic molten-fissure carapace',
    rimLabel: 'Blazing Solar-Amber + Scorching Pyre-Crimson',
    rimSwatches: ['#FF9500', '#EF4444'],
    sourcePath: 'assets-src/key-art/stinger_key_art.png',
  },
] as const;

export function filterKeyArtCatalog(
  entries: readonly KeyArtCatalogEntry[],
  filter: KeyArtFilter,
): KeyArtCatalogEntry[] {
  if (filter === 'all') return [...entries];
  return entries.filter((entry) => entry.category === filter);
}

export function getKeyArtCategoryCounts(
  entries: readonly KeyArtCatalogEntry[],
): Record<KeyArtFilter, number> {
  let hero = 0;
  let companion = 0;
  let mutant = 0;
  for (const entry of entries) {
    if (entry.category === 'hero') hero += 1;
    else if (entry.category === 'companion') companion += 1;
    else if (entry.category === 'mutant') mutant += 1;
  }
  return {
    all: entries.length,
    hero,
    companion,
    mutant,
  };
}

export function getAdjacentKeyArtId(
  entries: readonly KeyArtCatalogEntry[],
  currentId: KeyArtCatalogEntry['id'],
  direction: -1 | 1,
): KeyArtCatalogEntry['id'] | null {
  if (entries.length === 0) return null;
  const idx = entries.findIndex((entry) => entry.id === currentId);
  if (idx < 0) return entries[0].id;
  const nextIdx = (idx + direction + entries.length) % entries.length;
  return entries[nextIdx].id;
}
