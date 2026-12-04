---
status: accepted
---

# 0014. Dual Villain Routes, Transhumans, and Shared Hostile Shield

We added **Lucian Kestrel** (*Aevum Labs*) and his **Transhuman** faction as a selectable second **Villain Route** (`'lucian_kestrel'`) alongside **Dr. Lindqvist** (`'dr_lindqvist'`), promoted **`Shield`** to a shared Hero and **Hostile** stat (`100%` absorption before `Armor` and `HP`, zero bleed-through, single-Turn duration), and carved out a narrow, visibly telegraphed exception to [ADR-0008](./0008-threat-rating-and-passive-minimal-mutants.md) for **Venus-99** limb-shedding, **Cranium-Bot** shield-break prone topples, and **Lucian Kestrel**'s Phase 2 `intentCycle` transformation into **The Ouroboros Brain**.

## Considered Options

- **Mix Transhumans into Dr. Lindqvist's Run**: Rejected because Lindqvist's eco-monopolist xenomorph outbreak and Lucian's *Aevum Labs* longevity/transhumanist takeover represent distinct thematic and tactical arcs, and mixing them would dilute both District IV finales and disrupt existing Lindqvist Threat Rating balance.
- **Keep `Shield` Hero-Only and Give Cranium-Bot `Armor` Instead**: Rejected because `Armor` allows `10%` bleed-through to `HP`, which contradicts a true breakthrough trigger where `0` HP damage occurs behind an intact barrier and full breakthrough topples the unit.
- **Keep All Non-Boss Transhumans Strictly `passive: 'none'`**: Rejected for **Venus-99** and **Cranium-Bot** because their comic 90s arcade identity (shedding down to kicking platform heels; toppling turtle-like when punched through a barrier) requires visible physical state transitions on the combat stage.

## Consequences

- `VillainRouteId` (`'dr_lindqvist' | 'lucian_kestrel'`) defaults to `'dr_lindqvist'` across `RunState`, `persistence.ts`, `mapGenerator.ts`, `cyberEvents.ts`, `encounterBuilder.ts`, `reinforcementDirector.ts`, and `mapBossAndEconomy.ts` so existing saves and Lindqvist tests remain 100% backwards-compatible.
- `EnemyUnit` gains optional `shield` (cleared at the start of the Hostile's Turn before acting), `recurringShield`, `venusForm`, `bossPhase`, and `isProne`, all reflected cleanly in `threatRating.ts` and `CombatEnemyHudCards.tsx`.
- Stage 1 **Hero Key-Art** is locked for all 8 Transhuman forms (`wirehead`, `headspace`, `venus_99`, `eve`, `cranium_bot`, `chad_frame`, `lucian_boss`, and `ouroboros_brain`) under `assets-src/key-art/` and registered in the Stage 1 Key-Art Vault (`KEY_ART_CATALOG`), while Stage 2 combat sprite sheets continue to render via safe fallback paths until baked.
