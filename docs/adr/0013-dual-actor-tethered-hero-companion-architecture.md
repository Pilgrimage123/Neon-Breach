---
status: accepted
---

# 0013. Dual-Actor Tethered Hero-Companion Architecture

We split **Božena (`BOZENA-01`)** and her pedigree Standard Poodle companion **Baron** into two independent Tier A `proceduralJuiceCore` sprite-sheet actors—**Božena** on dual `4×4` sheets (`bozena_sheet_a.png` + `bozena_sheet_b.png`) and **Baron** on a dedicated `4×4` sheet (`baron_sheet_a.png`)—linked at runtime by a projected quadratic-Bezier **Holo-Leash** anchored between Božena's `leashHandRel` and Baron's `collarRel` via `projectSpriteLandmarkToStage`.

## Considered Options

- **Single Wide-Cell Combined Sheet (Božena + Baron baked together)**: Rejected because packing both a `~5-head` Hero and a lunging battle poodle into one sprite cell shrinks both actors below Kira's `~164 px` canonical body scale, prevents Baron from physically lunging across the sky-bridge to strike Mutants independently, and makes Tension-reactive posture swaps (`0` Tension vs. high Tension) combinatorially explosive.
- **Zuri-Style Static Companion Formation Sheet (`zuri_drones_sheet.png` pattern)**: Rejected because Zuri's drones sit on an early-phase legacy formation renderer without per-actor Tier A symplectic springs, `FourKnotSpine`, `stepHorizontalFlip`, or physical leash tethering to the Hero's hand landmark.

## Consequences

- `bozenaJuice*` (Hero) and `baronJuice*` (Companion) run as coordinated Tier A state machines inside `src/components/combat/combatHeroSpritePass.ts`, each enforcing `blendDuration = 0`, sole-locked `bottomY`, and pelvis/torso-centroid `anchorX`.
- `leashHandRel` (Božena) and `collarRel` (Baron) are calibrated static constants in `src/utils/bozenaSpriteSheet.ts` and `src/utils/baronSpriteSheet.ts` and co-shifted with `anchorX` per `dos-and-donts.md`.
- The runtime **Holo-Leash** renders via zero-GC pre-allocated Bezier control points in `combatForegroundFxRenderer.ts` (slack curve at `0` Tension, taut crackling line at high Tension, snapped/unclipped wisps during **Unleashed Maul** and **Grand Verdict**) and respects `prefers-reduced-motion: reduce`.
