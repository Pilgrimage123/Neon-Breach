# Hero Animation Playbook (Paradigm 2)

> **Related**: [GLOSSARY.md](../../../GLOSSARY.md) (`Hero`, `Kira`, `Auraline`, `Zuri`, `Evasive Dodge`, `Tri-Drone Sync`), [Shared Invariants](./shared-invariants-and-baking.md), [Combat Stage & Camera](./combat-stage-and-camera.md).

> [!NOTE]
> **Tier A Convergence**: `Kira` (`KIRA-09`) and `Auraline` (`AURALINE-07`) have migrated to the Tier A `proceduralJuiceCore` standard (`kiraJuiceController.ts` + `kira_sheet_a`/`kira_sheet_b`, and `auralineJuiceController.ts` + `auraline_sheet_a`/`auraline_sheet_b`). `Zuri` remains on legacy `HeroAnimator` behind an adapter in `combatHeroSpritePass.ts` (see [Animation Do's & Don'ts](./dos-and-donts.md)).

---

## 1. Why Heroes Use `HeroAnimator` / Tier A `JuiceController`

Heroes (`Kira`, `Auraline`, `Zuri`) share the `4 × 6` WebGL2 `MeshSprite` stage with Mutants, handled by `src/utils/kiraJuiceController.ts`, `src/utils/auralineJuiceController.ts`, `src/utils/heroAnimator.ts`, `src/utils/characterAnimator.ts`, and `src/components/combat/combatHeroSpritePass.ts`:
- **Tier A Sheets (`Kira` Dual `4×4` 32f / `Auraline` Dual `4×2` 16f Tall Portrait)**: `Kira` uses two `1024×1024` `4×4` sheets (`256×256` cells, `bottomY = 249`). `Auraline` uses two `1200×896` `4×2` tall portrait sheets (`300×448` cells, `bottomY = 440`, `F0..F7` in `auraline_sheet_a.png` + `F8..F15` in `auraline_sheet_b.png`) so her ~2.5× towering triple-tiered rococo pouf & plumes stay 100% uncropped above her ~5-head armored body.
- **Sole-to-Crown Body Normalization (`~164 px` Kira / `~146.4 px` body + `~263.8 px` full pouf Auraline / `214 px` Zuri)**: Every `HeroFrameDef` carries an explicit `rowScale` (`0.6735` for `Kira`, `0.615` for `Auraline`, `0.903`/`0.965` for `Zuri`) so `Auraline`'s sole-to-crown-of-head armored body (`238 px * 0.615 = 146.4 px`) matches `Kira`'s body scale on the bridge deck while her towering rococo pouf rises above with clean headroom (`AURALINE_CANONICAL_HEIGHT = 214`).
- **Key-Art Silhouette & Dark-Background Offline Bake**: `Auraline`'s dual `4×2` portrait sheets (`auraline_sheet_a`, `auraline_sheet_b`) are authored directly from `assets-src/key-art/auraline_key_art.png` on pitch-black `#000000` with Electric Cyan (left) + Hot Liquid Gold (right) dual rim lighting (`removeDarkBackground: true` in `AURALINE_SHEET_OPTIONS`), and `HeroPortraitCanvas` frames her bust crop (`AURALINE_PORTRAIT_BUST_CROP`) showing her face, cyan monocle, chest Reactor Core, pauldrons, and pouf crown/tiaras.
- **Crisp Frame Cuts (`blendDuration = 0`)**: `kiraJuiceController.ts`, `auralineJuiceController.ts`, and `zuriSpriteSheet.ts` all enforce `blendDuration = 0` (`frameBlendAlpha = 1`), relying on symplectic spring squash/stretch + `4`-knot Hermite spine (`FourKnotSpine`, with expressive pouf head-knot bounce for `Auraline` while keeping `feet` pinned at `(0, 0)`) + landmark-projected runtime VFX for `60 FPS` fluidity.
- **Action Camera Cut-In Overrides**: `resolveHeroCutInFrameIndex` delegates to `resolveKiraCutInFrameIndex` and `resolveAuralineCutInFrameIndex` to map `attack_pose`, `brace_pose`, and `recoil_pose` onto each Hero's canonical frames during cut-in holds.

---

## 2. Hero Roster & Special Mechanics

| Hero | Sheets (`assets-src/heroes/`) | Canonical Height | Staging & Foot Behavior | Special Attachment / Subsystem |
| :--- | :--- | :---: | :--- | :--- |
| **Kira** (`kira`) | `kira_sheet_a` (`1024×1024` 16f) + `kira_sheet_b` (`1024×1024` 16f) via `kiraJuiceController` | `~164 px` (`rowScale 0.6735`) | Ranged `pistol_bolt` (`shoot` & visor-down Attack **Stack Surge** blast); sole melee is flying double-footed **Energy Dropkick** (`overdrive`) | `muzzleRel` (`F6/F7/F10/F11`), `kickTipRel` (`F21`), `0.96 s` **Evasive Dodge** (`shouldKiraDodgeAttack`), runtime Surge Blast & Dropkick ring VFX |
| **Auraline** (`auraline`) | `auraline_sheet_a` (`1200×896` 8f `4×2`) + `auraline_sheet_b` (`1200×896` 8f `4×2`) via `auralineJuiceController` | `~146.4 px` body / `~263.8 px` full pouf (`rowScale 0.615`) | `100%` planted ranged (`scattergun` across `shoot`, Attack Stack Surge **Artillery Surge Blast** `dash_kick`, and **Sovereign Broadside** `overdrive`) | `muzzleRel` (`F4/F5/F6/F7/F8`), muzzle-anchored `auraline_surge_blast_vfx.png` cyber-ring plasma beam on `F7` (`dash_kick`), Electric Cyan + Liquid Gold plasma scattergun blast cone & pellets, Sovereign Broadside multi-lane bombardment, Golden Reactor Core aura (`F11`), **Defensive Aegis** counter-brace (`shouldAuralineAegisCounter`, `F9..F10`), and bust portrait crop (`AURALINE_PORTRAIT_BUST_CROP`) |
| **Zuri** (`zuri`) | `zuri_spritesheet` (`2172×724`, dark bake) + `zuri_emote_sheet` (`2170×725`, dark bake) + `zuri_drones_sheet` (`2172×724`, white bake) | `214 px` | `100%` `ranged` (`drone_plasma`); **hover altitude** (`yHopPx`) with dynamic cyan thruster ellipse shadow | `zuriDroneFormation.ts` renders 3 autonomous drones (`Solar Hawk`, `Aegis Walker`, `Med-Rotor`) synced to **Tri-Drone Sync** priming |

---

## 3. Verification & `DEV` Hero Lab

- Open `?devLabs=1&devLabTab=hero` in `DEV` mode to switch between `Kira`, `Auraline`, and `Zuri`, adjust live Tier A Rig Tuning sliders (`Spring Stiffness`, `Spring Damping`, `Spine Deform`, `Recoil Shear`), and trigger `idle`, `idle1`, `idle2`, `shoot`, `dash_kick` (`Surge Blast` / `Artillery Blast`), `overdrive`, `guard`, `dodge` (`Dodge` / `Aegis Counter`), `upgrade` (`Upgrade` / `Reactor Core`), `hit`, `defeat`, and `victory` (`Keys 1–9, 0`).
- Automated tests: `kiraSpriteSheet.test.ts`, `kiraJuiceController.test.ts`, `auralineSpriteSheet.test.ts`, `auralineJuiceController.test.ts`, `zuriSpriteSheet.test.ts`.
