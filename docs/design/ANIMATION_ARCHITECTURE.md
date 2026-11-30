# NEON BREACH — Unified Animation Architecture

> **Canonical Domain Vocabulary & Architecture Decisions**
> - **Domain Language**: [GLOSSARY.md](../../GLOSSARY.md) (`Title Emblem`, `Static Lockup Plane`, `Emblem Keyframe`, `Choreography Beat`, `Visor Matrix`, `Xeno Slime`, `Anatomical Warp Lattice`, `Hero`, `Mutant`, `Evasive Dodge`, `Tri-Drone Sync`, `Optical Cloak`).
> - **Architecture Decisions**:
>   - [ADR-0003: Three-Layer Hybrid Canvas2D + WebGL2 Stage](../adr/0003-hybrid-canvas2d-webgl2-stage.md)
>   - [ADR-0006: Canvas2D Affine Mesh Warp for Title Emblem](../adr/0006-canvas2d-affine-mesh-warp-for-title-emblem.md)
>   - [ADR-0011: Universal Build-Time Sprite Baking](../adr/0011-universal-build-time-sprite-baking.md) *(supersedes ADR-0005)*
>   - [ADR-0012: Two-Paradigm Animation Architecture & Tier A Mutant Convergence](../adr/0012-two-paradigm-animation-architecture-and-tier-a-mutant-convergence.md)
>   - [ADR-0013: Dual-Actor Tethered Hero-Companion Architecture](../adr/0013-dual-actor-tethered-hero-companion-architecture.md)

---

## Two-Paradigm Model

All real-time character and emblem animation in Neon Breach follows one of **two paradigms**, both fed by offline-baked RGBA PNGs (`npm run bake:sprites`) and governed by strict `60 FPS` (`16.67 ms`) zero-GC invariants:

| Domain | Paradigm | Renderer | Transition Policy | Authority |
| :--- | :--- | :--- | :--- | :--- |
| **Title Emblem** | **Paradigm 1 — Frozen Legacy** *(Mesh-Warped Keyframes; do not replicate for new features)* | Canvas2D (`TitleEmblemStage.tsx`, `titleMeshWarp.ts`) | `42`-triangle affine warp across `9` keyframes + C2 quintic solidity blend (`alphaA + alphaB >= 1`) | `titleEmblemVfx.ts` |
| **Heroes** (`Kira`, `Auraline`, `Zuri`, `Božena`+`Baron`, `Leopold`) | **Paradigm 2 — Crisp-Cut Multi-Frame Sheets + Rig Physics** | WebGL2 `4×6` Hermite `MeshSprite` (`combatHeroSpritePass.ts`) | Instant `blendDuration = 0` pose cuts + spline/hover physics | Tier A `*JuiceController`s (`Zuri` on legacy `HeroAnimator`) |
| **Mutants** (9 `EnemyArchetype`s) | **Paradigm 2 — Crisp-Cut Multi-Frame Sheets + Rig Physics** | WebGL2 `4×6` Hermite `MeshSprite` (`combatEnemyMainSpritePass.ts`) | Instant `blendDuration = 0` cuts *(2-item spectral/eyelid allowlist only)* + 4-Layer `proceduralJuiceCore` | `*JuiceController` + `MUTANT_ANIMATION_REGISTRY` |
| **Portraits** (`HeroPortraitCanvas`, `EnemyBioScanPortrait`) | Static cropped frame / portrait | Canvas2D | Static (`BAKED_ENEMY_PORTRAIT_BOUNDS`) | `assetPreloader.ts` |
| **Clinic Nurse** (`NurseStageCanvas`) | **Deprecated Legacy** | Canvas2D | *Banned anti-pattern* (`4.2 fps` unwarped cross-dissolve + `trajectoryWarp`) — slated for Tier A (`proceduralJuiceCore`) rework | Legacy `nurseSpriteSheet.ts` |

---

## Domain Playbooks

0. [Animation Do's & Don'ts (Canonical Lessons)](./animation/dos-and-donts.md) — Production benchmarks (`Rabid MutDog` gold standard vs. `HeroAnimator` legacy and deprecated `NurseStageCanvas` / low-ROI `Title Emblem` morphing), end-to-end Do/Don't rules, and Pre-Flight Checklist.
1. [Shared Invariants, Baking & Transition Laws](./animation/shared-invariants-and-baking.md) — `60 FPS` zero-GC budgets, `npm run bake:sprites` (`assets-src/` → `src/assets/sprites/baked/`), zero-readback decoding, pelvis-centroid `anchorX`, and the Two-Paradigm Transition Law.
2. [Combat Stage & Action Camera v2](./animation/combat-stage-and-camera.md) — Three-layer Canvas2D + WebGL2 `#version 300 es` compositor, `4×6` Hermite `MeshSprite`, `ActionCameraController`, and Unified `DEV` Animation Lab.
3. [Title Emblem Pipeline](./animation/title-emblem-pipeline.md) — `960 × 541` `9`-keyframe (`K0–K4` + in-betweens) arc, `Static Lockup Plane`, `3.16 s` continuous `Choreography Beat` arc, `24 × 9` `Visor Matrix`, `312 × 440` `6`-nozzle + jaw-strand `Xeno Slime`, and `42`-triangle `Anatomical Warp Lattice`.
4. [Hero Animation Playbook](./animation/hero-animation-playbook.md) — Tier A `*JuiceController`s (`Kira`, `Auraline`, `Božena`+`Baron`, `Leopold`) and legacy `HeroAnimator` (`Zuri`), `rowScale` normalization, `muzzleRel`/`kickTipRel`, `Evasive Dodge`, **Holo-Leash**, and **Tri-Drone Sync**.
5. [Mutant Animation Playbook](./animation/mutant-animation-playbook.md) — Tier A convergence for all 9 Mutants, 4-Layer `proceduralJuiceCore`, `#00D856` chroma-green baking, landmark scanning, and transitional status of legacy archetypes.
