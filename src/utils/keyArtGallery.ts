export type KeyArtCategory = 'hero' | 'companion' | 'mutant' | 'transhuman';

export type KeyArtStatus = 'live' | 'planned';

export type KeyArtFilter = 'all' | KeyArtCategory | 'planned';

export type KeyArtSizeTier = 'small' | 'medium' | 'large' | 'colossal';

export type KeyArtSizeFilter = 'all' | KeyArtSizeTier;

export type KeyArtSortMode = 'roster' | 'asc' | 'desc';

export type KeyArtViewMode = 'grid' | 'lineup';

export interface KeyArtSizeTierSpec {
  id: KeyArtSizeTier;
  code: 'S' | 'M' | 'L' | 'XL';
  label: string;
  rangeLabel: string;
  stagePxRange: string;
  detailLevelLabel: string;
  detailGuidance: string;
}

export const KIRA_REFERENCE_HEIGHT_PX = 170;
export const KIRA_REFERENCE_HEIGHT_METERS = 1.7;
export const KEY_ART_MAX_SCALE_VS_KIRA = 2.0;

export const KEY_ART_SIZE_TIER_ORDER: readonly KeyArtSizeTier[] = [
  'small',
  'medium',
  'large',
  'colossal',
] as const;

export const KEY_ART_SIZE_TIERS: Record<KeyArtSizeTier, KeyArtSizeTierSpec> = {
  small: {
    id: 'small',
    code: 'S',
    label: 'Small',
    rangeLabel: '0.45×–0.75× Kira',
    stagePxRange: '75–130 px',
    detailLevelLabel: 'Bold / Iconic',
    detailGuidance:
      'Chunky silhouette, thick comic ink (~3.5–4.5% silhouette width), 2–3 high-contrast focal landmarks, and zero noisy micro-texture so sprites stay razor-sharp at compact combat scale.',
  },
  medium: {
    id: 'medium',
    code: 'M',
    label: 'Medium',
    rangeLabel: '0.85×–1.15× Kira',
    stagePxRange: '150–198 px',
    detailLevelLabel: 'Arcade Standard',
    detailGuidance:
      'Kira-anchor comic ink weight, expressive arcade face scale, crisp secondary gear or anatomy landmarks, and clean specular bevels without microscopic filigree.',
  },
  large: {
    id: 'large',
    code: 'L',
    label: 'Large',
    rangeLabel: '1.20×–1.50× Kira',
    stagePxRange: '204–255 px',
    detailLevelLabel: 'High Detail',
    detailGuidance:
      'Richer surface storytelling rewarded by ~1.6×–2.2× pixel area: layered armor bevels, gauges, medallions, multi-layered organic bone/chitin fractures, sinew striations, and glowing seams.',
  },
  colossal: {
    id: 'colossal',
    code: 'XL',
    label: 'Colossal',
    rangeLabel: '1.85×+ Kira',
    stagePxRange: '320+ px (2+ slots)',
    detailLevelLabel: 'Boss-Grade Intricate',
    detailGuidance:
      'Maximum monumental density reserved for apex multi-slot bosses: overlapping chitin strata, secondary sensory appendages, translucent bioluminescent sacs, internal glowing organ veins, and multi-stage specular falloffs.',
  },
};

export interface KeyArtCatalogEntry {
  id:
    | 'kira'
    | 'auraline'
    | 'zuri'
    | 'bozena'
    | 'baron'
    | 'leopold'
    | 'ignac'
    | 'kuba'
    | 'cleanup'
    | 'vendula'
    | 'maxmilian'
    | 'feral_nurse'
    | 'brute'
    | 'mutdog'
    | 'stalker'
    | 'spitter'
    | 'skitter'
    | 'larva'
    | 'stinger'
    | 'matriarch'
    | 'wirehead'
    | 'headspace'
    | 'venus_99'
    | 'eve'
    | 'glam_volt'
    | 'cranium_bot'
    | 'cortex_crank'
    | 'flex_dork'
    | 'chad_frame'
    | 'lucian_boss'
    | 'ouroboros_brain'
    | 'ouroboros_snake';
  name: string;
  code: string;
  role: string;
  category: KeyArtCategory;
  status: KeyArtStatus;
  sizeTier: KeyArtSizeTier;
  scaleVsKira: number;
  combatHeightPx: number;
  heightMeters: number;
  slotSpan: 1 | 2;
  detailNote: string;
  proportions: string;
  rimLabel: string;
  rimSwatches: readonly [string, string];
  sourcePath: string;
}

export interface KeyArtLineupItem {
  entry: KeyArtCatalogEntry;
  isReferenceAnchor: boolean;
  isPinnedAnchor: boolean;
}

export const KEY_ART_CATALOG: readonly KeyArtCatalogEntry[] = [
  {
    id: 'kira',
    name: 'Kira',
    code: 'KIRA-09',
    role: 'Plasma Striker',
    category: 'hero',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.0,
    combatHeightPx: 170,
    heightMeters: 1.7,
    slotSpan: 1,
    detailNote: 'Canonical 1.00× ink-weight and detail benchmark across the entire roster.',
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
    status: 'live',
    sizeTier: 'large',
    scaleVsKira: 1.36,
    combatHeightPx: 232,
    heightMeters: 2.32,
    slotSpan: 1,
    detailNote: 'High-detail sculpted cyber-rococo armor plating, holo-lace motifs, and reactor seams.',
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
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.02,
    combatHeightPx: 174,
    heightMeters: 1.75,
    slotSpan: 1,
    detailNote: 'Arcade-standard Kente geometry, thruster pod bevels, and crisp wrist-deck HUD.',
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
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 0.96,
    combatHeightPx: 164,
    heightMeters: 1.64,
    slotSpan: 1,
    detailNote: 'Arcade-standard cassock folds, starburst hairpins, and crisp pince-nez expression.',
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
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.58,
    combatHeightPx: 100,
    heightMeters: 1.0,
    slotSpan: 1,
    detailNote: 'Bold iconic lion-cut silhouette + high-contrast translucent cyan exo-jaws for ~100px scale.',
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
    status: 'live',
    sizeTier: 'large',
    scaleVsKira: 1.22,
    combatHeightPx: 208,
    heightMeters: 2.1,
    slotSpan: 1,
    detailNote: 'High-detail chrome fencing plastron, plasma seam piping, and opera-hat plume.',
    proportions: '~6–6.5 heads stilt-legged fencer',
    rimLabel: 'Blazing Tangerine + Electric Cobalt',
    rimSwatches: ['#FF7A00', '#2563EB'],
    sourcePath: 'assets-src/key-art/leopold_key_art.png',
  },
  {
    id: 'ignac',
    name: 'Ignác',
    code: 'IGNAC-04',
    role: 'Master Hearth-Kiln Artisan',
    category: 'hero',
    status: 'planned',
    sizeTier: 'large',
    scaleVsKira: 1.24,
    combatHeightPx: 210,
    heightMeters: 2.12,
    slotSpan: 1,
    detailNote: 'High-detail riveted cast-iron furnace cuirass, pressure gauges, and glowing kiln grate.',
    proportions: '~4.5–4.8 heads + Pot-Belly Hearth-Kiln',
    rimLabel: 'Electric Turquoise-Mint + Molten Furnace-Amber',
    rimSwatches: ['#2DD4BF', '#FF8A00'],
    sourcePath: 'assets-src/key-art/ignac_key_art.png',
  },
  {
    id: 'kuba',
    name: 'Kuba',
    code: 'KUBA-02',
    role: 'Street-Punk Rocket Rider',
    category: 'hero',
    status: 'planned',
    sizeTier: 'medium',
    scaleVsKira: 0.9,
    combatHeightPx: 154,
    heightMeters: 1.55,
    slotSpan: 1,
    detailNote: 'Arcade-standard punk rider + bold hazard checkerboard rocket & holo-shark jaws.',
    proportions: '~4–4.5 heads surfing Fat Boy Hover-Rocket',
    rimLabel: 'Laser Caution-Yellow + Electric Punk-Magenta',
    rimSwatches: ['#FACC15', '#FF2E93'],
    sourcePath: 'assets-src/key-art/kuba_key_art.png',
  },
  {
    id: 'cleanup',
    name: 'Captain CleanUp',
    code: 'CLEANUP-06',
    role: 'Masked Civic Hygiene Mascot',
    category: 'hero',
    status: 'planned',
    sizeTier: 'medium',
    scaleVsKira: 1.12,
    combatHeightPx: 190,
    heightMeters: 1.92,
    slotSpan: 1,
    detailNote: 'Arcade-standard gleaming vinyl suit planes, bubble emblem, and spray-bottle belt.',
    proportions: '~5.5 heads flying V-taper + Suds-Jet',
    rimLabel: 'Electric Ice-Aqua + Sparkling Lemon-White',
    rimSwatches: ['#22D3EE', '#FEF08A'],
    sourcePath: 'assets-src/key-art/cleanup_key_art.png',
  },
  {
    id: 'vendula',
    name: 'Vendula',
    code: 'VENDULA-08',
    role: 'Luxury Boutique Shopaholic',
    category: 'hero',
    status: 'planned',
    sizeTier: 'medium',
    scaleVsKira: 1.08,
    combatHeightPx: 184,
    heightMeters: 1.85,
    slotSpan: 1,
    detailNote: 'Arcade-standard patent-leather gloss, marabou cuff puffs, and crisp ribboned bags.',
    proportions: '~5.2–5.5 heads + 18cm Chrome Stilettos',
    rimLabel: 'Hot Bubblegum-Pink + Diamond-Champagne',
    rimSwatches: ['#FF4FA3', '#FDE68A'],
    sourcePath: 'assets-src/key-art/vendula_key_art.png',
  },
  {
    id: 'maxmilian',
    name: 'Maxmilián',
    code: 'MAXMILIAN-10',
    role: 'Sun-King Civic Patron',
    category: 'hero',
    status: 'planned',
    sizeTier: 'large',
    scaleVsKira: 1.28,
    combatHeightPx: 218,
    heightMeters: 2.2,
    slotSpan: 1,
    detailNote: 'High-detail cathedral-arch pauldrons, guild medallions, astrolabe rings, and jacquard hem.',
    proportions: '~5.3–5.6 heads Walking Baroque Palace',
    rimLabel: 'Blazing Sun-Saffron Gold + Electric Lapis-Prism',
    rimSwatches: ['#FFB800', '#38BDF8'],
    sourcePath: 'assets-src/key-art/maxmilian_key_art.png',
  },
  {
    id: 'feral_nurse',
    name: 'Feral Nurse',
    code: 'feral_nurse',
    role: 'Optical-Cloak Ambush Mutant',
    category: 'mutant',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.0,
    combatHeightPx: 172,
    heightMeters: 1.72,
    slotSpan: 1,
    detailNote: 'Arcade-standard tattered clinic dress, bio-vein stockings, and oversized 2× claws.',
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
    status: 'live',
    sizeTier: 'large',
    scaleVsKira: 1.42,
    combatHeightPx: 242,
    heightMeters: 2.45,
    slotSpan: 2,
    detailNote: 'High-detail 2-slot juggernaut: layered fractured bone/chitin eruptions, sinew tears, and slime fissures.',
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
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.75,
    combatHeightPx: 128,
    heightMeters: 1.28,
    slotSpan: 1,
    detailNote: 'Bold iconic pouncing hound silhouette driven by glowing angler lures and snapping jaws.',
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
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.06,
    combatHeightPx: 180,
    heightMeters: 1.82,
    slotSpan: 1,
    detailNote: 'Arcade-standard segmented carapace plates, dorsal horn ridge, and venom-dripping scythes.',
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
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 0.96,
    combatHeightPx: 164,
    heightMeters: 1.65,
    slotSpan: 1,
    detailNote: 'Arcade-standard hunched sinew frame accented by bulbous glowing acid pustules.',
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
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.62,
    combatHeightPx: 106,
    heightMeters: 1.05,
    slotSpan: 1,
    detailNote: 'Bold iconic domed cobalt carapace and glowing cyan eyes built to read crisply at ~106px.',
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
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.45,
    combatHeightPx: 78,
    heightMeters: 0.75,
    slotSpan: 1,
    detailNote: 'Smallest combat unit: ultra-bold rounded blister silhouette with zero fine clutter at ~78px.',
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
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.7,
    combatHeightPx: 120,
    heightMeters: 1.2,
    slotSpan: 1,
    detailNote: 'Bold iconic thermal sniper crawler anchored by glowing magma abdominal fissures.',
    proportions: 'Volcanic molten-fissure carapace',
    rimLabel: 'Blazing Solar-Amber + Scorching Pyre-Crimson',
    rimSwatches: ['#FF9500', '#EF4444'],
    sourcePath: 'assets-src/key-art/stinger_key_art.png',
  },
  {
    id: 'matriarch',
    name: 'Xenomorph Matriarch',
    code: 'boss',
    role: 'Stage 12 Apex Boss Mutant',
    category: 'mutant',
    status: 'live',
    sizeTier: 'colossal',
    scaleVsKira: 1.95,
    combatHeightPx: 332,
    heightMeters: 3.35,
    slotSpan: 2,
    detailNote: 'Boss-grade monumental intricacy: multi-strata chitin, dorsal fin serrations, and translucent bioluminescent egg sacs.',
    proportions: 'Multi-limb hive queen + dorsal wing-fins',
    rimLabel: 'Electric Hive-Magenta + Acid Xeno-Lime',
    rimSwatches: ['#FF00CC', '#84CC16'],
    sourcePath: 'assets-src/key-art/matriarch_key_art.png',
  },
  {
    id: 'wirehead',
    name: 'Wirehead',
    code: 'wirehead',
    role: 'Bliss Cultist · Dopamine Halo',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 0.94,
    combatHeightPx: 160,
    heightMeters: 1.6,
    slotSpan: 1,
    detailNote: 'Arcade-standard clinical bodysuit, floating chrome dopamine halo, coiled neural tubes, and neuro-bolster tuning fork.',
    proportions: '~5 heads levitating bliss cultist + halo',
    rimLabel: 'Electric Dopamine-Lime + Electric Clinical-Cyan',
    rimSwatches: ['#84CC16', '#00F0FF'],
    sourcePath: 'assets-src/key-art/wirehead_key_art.png',
  },
  {
    id: 'headspace',
    name: 'Headspace',
    code: 'headspace',
    role: 'Drone-Mounted Severed Head',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'small',
    scaleVsKira: 0.72,
    combatHeightPx: 122,
    heightMeters: 1.22,
    slotSpan: 1,
    detailNote: 'Bold iconic severed tech-bro head, quad-rotor plasma collar, and twin crimson leech clamps built for ~122px clarity.',
    proportions: 'Hovering quad-rotor head + leech clamps',
    rimLabel: 'Electric Astral-Cyan + Hot Siphon-Magenta',
    rimSwatches: ['#00F0FF', '#FF2E93'],
    sourcePath: 'assets-src/key-art/headspace_key_art.png',
  },
  {
    id: 'venus_99',
    name: 'Venus-99',
    code: 'venus_99',
    role: 'Morphological Diva · 3-Form Shedder',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.04,
    combatHeightPx: 176,
    heightMeters: 1.76,
    slotSpan: 1,
    detailNote: 'Over-the-top floating semi-robotic blinking face with long eyelashes (zero head, hair, or neck), extreme hourglass figure with an extremely thin waist of electric wires only, and loose floating arms with long beautiful talons/nails.',
    proportions: 'Floating face + extreme hourglass wire-only waist + floating talon arms',
    rimLabel: 'Hot Influencer-Magenta + Electric Ring-Light Cyan',
    rimSwatches: ['#FF1E6E', '#00F0FF'],
    sourcePath: 'assets-src/key-art/venus_99_key_art.png',
  },
  {
    id: 'eve',
    name: 'Eve',
    code: 'eve',
    role: 'Brain-Afro Selfie Cyborg · Transhuman Diva',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.03,
    combatHeightPx: 175,
    heightMeters: 1.75,
    slotSpan: 1,
    detailNote: 'Arcade-standard upright 3/4 standing pose: exposed pink brain-afro with neural headset cables, winking human face, absurdly endowed chrome-cupped bust, and mirror-chrome robotic limbs.',
    proportions: '~5 heads upright standing cyborg + brain-afro',
    rimLabel: 'Hot Cyber-Magenta + Electric Astral-Cyan',
    rimSwatches: ['#FF00CC', '#00F0FF'],
    sourcePath: 'assets-src/key-art/eve_key_art.png',
  },
  {
    id: 'glam_volt',
    name: 'Glam-Volt',
    code: 'glam_volt',
    role: 'Hyper-Glam Cyber-Diva · Transhuman',
    category: 'transhuman',
    status: 'planned',
    sizeTier: 'medium',
    scaleVsKira: 1.05,
    combatHeightPx: 178,
    heightMeters: 1.78,
    slotSpan: 1,
    detailNote: 'Arcade-standard cobalt-to-blonde ombré twin-odango tails, hyper-inflated magenta lips, mirror-chrome monokini chassis, exposed violet circuitry legs, crackling lightning stilettos, and ring-light laser drone.',
    proportions: '~5.2 heads glam gynoid + exposed violet circuitry legs',
    rimLabel: 'Electric Ultraviolet + Electric Ring-Light Cyan',
    rimSwatches: ['#A855F7', '#00F0FF'],
    sourcePath: 'assets-src/key-art/glam_volt_key_art.png',
  },
  {
    id: 'cranium_bot',
    name: 'Cranium-Bot',
    code: 'cranium_bot',
    role: 'Exposed Brain · Shielded Calculator',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.02,
    combatHeightPx: 174,
    heightMeters: 1.74,
    slotSpan: 1,
    detailNote: 'Arcade-standard bulbous cranial brain-jar, hex shield emitter belly, giant slam gauntlets, and comically stubby turtle legs.',
    proportions: 'Top-heavy glass brain dome + stubby legs',
    rimLabel: 'Electric Neural-Violet + Electric Shield-Cyan',
    rimSwatches: ['#A855F7', '#00F0FF'],
    sourcePath: 'assets-src/key-art/cranium_bot_key_art.png',
  },
  {
    id: 'cortex_crank',
    name: 'Cortex-Crank',
    code: 'cortex_crank',
    role: 'Exposed-Brain Cyber-Gremlin · Transhuman',
    category: 'transhuman',
    status: 'planned',
    sizeTier: 'medium',
    scaleVsKira: 0.88,
    combatHeightPx: 150,
    heightMeters: 1.5,
    slotSpan: 1,
    detailNote: 'Arcade-standard exposed pink brain dome, hooked caricature nose, glowing ear-reactor, plasma feed hoses, and spiked chrome brawler chassis.',
    proportions: 'Top-heavy brain dome + hooked nose & stocky cyber-brawler body',
    rimLabel: 'Blazing Crimson-Orange + Electric Neural-Cyan',
    rimSwatches: ['#FF4500', '#00F0FF'],
    sourcePath: 'assets-src/key-art/cortex_crank_key_art.png',
  },
  {
    id: 'flex_dork',
    name: 'Flex-Dork',
    code: 'flex_dork',
    role: '2-Slot Muscle-Augment Juggernaut · Transhuman',
    category: 'transhuman',
    status: 'planned',
    sizeTier: 'large',
    scaleVsKira: 1.34,
    combatHeightPx: 228,
    heightMeters: 2.28,
    slotSpan: 2,
    detailNote: 'High-detail 2-slot juggernaut: glossy chrome-obsidian exo-armor, crimson X-core seams, bulging biceps, stretched sinewy neck, and ecstatic bowl-cut braces head.',
    proportions: 'Towering cyber-hulk body + stretched scrawny bowl-cut nerd head',
    rimLabel: 'Blazing Hyper-Crimson + Electric Cyber-Cyan',
    rimSwatches: ['#FF1E56', '#00F0FF'],
    sourcePath: 'assets-src/key-art/flex_dork_key_art.png',
  },
  {
    id: 'chad_frame',
    name: 'Chad-Frame',
    code: 'chad_frame',
    role: '2-Slot Mech Bruiser · Remote Pilot',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'large',
    scaleVsKira: 1.44,
    combatHeightPx: 245,
    heightMeters: 2.45,
    slotSpan: 2,
    detailNote: 'High-detail 2-slot juggernaut: sculpted gold-chrome armor bevels, overclock vents, blazing fists, and raging geek chest cockpit.',
    proportions: 'Towering golden mech + raging nerd chest bay',
    rimLabel: 'Blazing Liquid Solar-Gold + Overclock Rage-Orange',
    rimSwatches: ['#FFB800', '#FF5500'],
    sourcePath: 'assets-src/key-art/chad_frame_key_art.png',
  },
  {
    id: 'lucian_boss',
    name: 'Lucian Kestrel',
    code: 'lucian_boss',
    role: 'Aevum Labs CEO · Stage 12 Phase 1',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'medium',
    scaleVsKira: 1.05,
    combatHeightPx: 178,
    heightMeters: 1.78,
    slotSpan: 1,
    detailNote: 'Arcade-standard human-scale billionaire mannequin in white-and-gold exo-coat with hairline golden cheek fractures, Predictive Reticle, and Protocol Booster.',
    proportions: '~5 heads human-scale CEO mannequin',
    rimLabel: 'Electric Apex-Cyan + Blazing Imperial Solar-Gold',
    rimSwatches: ['#00F0FF', '#FFB800'],
    sourcePath: 'assets-src/key-art/lucian_boss_key_art.png',
  },
  {
    id: 'ouroboros_brain',
    name: 'The Ouroboros Brain',
    code: 'ouroboros_brain',
    role: 'Colossal Ugly Megabrain · Phase 2 Boss Core',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'colossal',
    scaleVsKira: 1.92,
    combatHeightPx: 326,
    heightMeters: 3.3,
    slotSpan: 2,
    detailNote: 'Boss-grade monumental intricacy (solo without snake): grotesque tumorous megabrain with glass vacuum-tube electrodes, Asymmetric Neural Nodes, skull-brainstem mechanical jaw-grille, and shattered mannequin shards below.',
    proportions: 'Colossal grotesque megabrain core (no snake ring)',
    rimLabel: 'Electric Apex-Cyan + Blazing Imperial Solar-Gold',
    rimSwatches: ['#00F0FF', '#FFB800'],
    sourcePath: 'assets-src/key-art/ouroboros_brain_key_art.png',
  },
  {
    id: 'ouroboros_snake',
    name: 'The Ouroboros Brain-Snake',
    code: 'ouroboros_snake',
    role: 'Biomechanical Brain-Serpent · Phase 2 Orbital Ring',
    category: 'transhuman',
    status: 'live',
    sizeTier: 'colossal',
    scaleVsKira: 1.92,
    combatHeightPx: 326,
    heightMeters: 3.3,
    slotSpan: 2,
    detailNote: 'Boss-grade standalone orbital layer: grotesque single-headed biomechanical brain-serpent biting its own severed spinal-cable tail around an empty #000000 center for independent runtime rotation.',
    proportions: 'Single-head Ouroboros brain-snake loop (empty center)',
    rimLabel: 'Electric Apex-Cyan + Blazing Imperial Solar-Gold',
    rimSwatches: ['#00F0FF', '#FFB800'],
    sourcePath: 'assets-src/key-art/ouroboros_snake_key_art.png',
  },
] as const;

export function filterKeyArtCatalog(
  entries: readonly KeyArtCatalogEntry[],
  filter: KeyArtFilter,
  sizeFilter: KeyArtSizeFilter = 'all',
): KeyArtCatalogEntry[] {
  return entries.filter((entry) => {
    const matchesCategory =
      filter === 'all'
        ? true
        : filter === 'planned'
          ? entry.status === 'planned'
          : entry.category === filter;
    const matchesSize = sizeFilter === 'all' ? true : entry.sizeTier === sizeFilter;
    return matchesCategory && matchesSize;
  });
}

export function sortKeyArtCatalog(
  entries: readonly KeyArtCatalogEntry[],
  sortMode: KeyArtSortMode,
): KeyArtCatalogEntry[] {
  if (sortMode === 'roster') return [...entries];
  return [...entries].sort((a, b) =>
    sortMode === 'asc'
      ? a.scaleVsKira - b.scaleVsKira || a.combatHeightPx - b.combatHeightPx
      : b.scaleVsKira - a.scaleVsKira || b.combatHeightPx - a.combatHeightPx,
  );
}

export function getKeyArtCategoryCounts(
  entries: readonly KeyArtCatalogEntry[],
): Record<KeyArtFilter, number> {
  let hero = 0;
  let planned = 0;
  let companion = 0;
  let mutant = 0;
  let transhuman = 0;
  for (const entry of entries) {
    if (entry.category === 'hero') hero += 1;
    else if (entry.category === 'companion') companion += 1;
    else if (entry.category === 'mutant') mutant += 1;
    else if (entry.category === 'transhuman') transhuman += 1;
    if (entry.status === 'planned') planned += 1;
  }
  return {
    all: entries.length,
    hero,
    planned,
    companion,
    mutant,
    transhuman,
  };
}

export function getKeyArtSizeCounts(
  entries: readonly KeyArtCatalogEntry[],
): Record<KeyArtSizeFilter, number> {
  let small = 0;
  let medium = 0;
  let large = 0;
  let colossal = 0;
  for (const entry of entries) {
    if (entry.sizeTier === 'small') small += 1;
    else if (entry.sizeTier === 'medium') medium += 1;
    else if (entry.sizeTier === 'large') large += 1;
    else if (entry.sizeTier === 'colossal') colossal += 1;
  }
  return {
    all: entries.length,
    small,
    medium,
    large,
    colossal,
  };
}

export function buildKeyArtLineupItems(
  visibleEntries: readonly KeyArtCatalogEntry[],
  allEntries: readonly KeyArtCatalogEntry[],
  pinKiraRef: boolean,
): KeyArtLineupItem[] {
  const items: KeyArtLineupItem[] = visibleEntries.map((entry) => ({
    entry,
    isReferenceAnchor: entry.id === 'kira',
    isPinnedAnchor: false,
  }));

  if (pinKiraRef && visibleEntries.length > 0 && !visibleEntries.some((e) => e.id === 'kira')) {
    const kira = allEntries.find((e) => e.id === 'kira');
    if (kira) {
      items.unshift({
        entry: kira,
        isReferenceAnchor: true,
        isPinnedAnchor: true,
      });
    }
  }
  return items;
}

export function computeLineupHeightPx(scaleVsKira: number, kiraBaselinePx = 220): number {
  return Math.max(48, Math.round(scaleVsKira * kiraBaselinePx));
}

export function computeScaleBarPercent(scaleVsKira: number): number {
  return Math.min(100, Math.max(8, Math.round((scaleVsKira / KEY_ART_MAX_SCALE_VS_KIRA) * 100)));
}

export function formatScaleVsKira(scaleVsKira: number): string {
  return `${scaleVsKira.toFixed(2)}×`;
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
