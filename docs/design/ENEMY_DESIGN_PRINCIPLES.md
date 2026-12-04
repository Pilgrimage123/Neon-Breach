# NEON BREACH — Enemy Design & Tactical Rework Principles

> **Purpose:** Codifies turn-based puzzle enemy design in **NEON BREACH** around a **6-slot Board (`BOARD_CAPACITY = 6`)**, **1-color resolution per Turn (`1 AP`)**, **Stack Surges (`4+` / `3+`)**, **Overdrive (`0 AP`)**, **Spatial Push (`[R]`)**, and **4-slot Tactical Modules (`MAX_IMPLANTS = 4`)**.

---

## 1. Telegraphed Intent & Counterplay

1. **Three Tiers of Actionable Telegraphs:**
   * **Direct Telegraphs:** `"5 DMG"` or `"+6 Armor"` — deterministic output updated live on hover.
   * **Conditional & Property Telegraphs:**
     * *Pierce:* Bypasses Hero `Shield` while still mitigated by persistent `Armor` (`Chitin Stalker`, `Feral Nurse`).
     * *Overwhelm (`×2`):* Multiplies unblocked post-`Shield` damage before `Armor`/HP absorption; full `Shield` deflects it for `0` (`Pyre Stinger`, `Rabid MutDog`, `Carapace Brute`).
   * **Delayed Telegraphs (`charge`):** **Pyre Stinger** counts down `Charge 2T → Charge 1T → Overwhelm 7 (×2)`, and **Feral Nurse** telegraphs `Charge 1T → Pierce 7`.
2. **Full Intent Inspection:** Clicking any Mutant opens the Bio-Scanner Intel Panel with its complete `intentCycle` (subject to Difficulty Tier information-horizon settings).

---

## 2. The 9 Mutant Archetypes & Roles

Per [ADR-0008](../adr/0008-threat-rating-and-passive-minimal-mutants.md), standard non-boss Mutants keep `passive: 'none'` (only **Spore Mite** and **Xenomorph Matriarch** carry passives), keeping combat readable via `intentCycle` and `Threat Rating`.

> **Enemy Visual Invariant — Avoid Devil Horns for Enemies:** Never design or prompt enemies (Mutants or Transhumans) with generic demon/devil horns. Use authentic sci-fi / bio-mutation silhouettes instead: insectoid sensory antennae, angler-lure stalks, asymmetric dorsal chitin plates, erupting spore blisters, or external cybernetic/medical hardware.

| Archetype | Question Asked | Key Mechanics | Counterplay |
| :--- | :--- | :--- | :--- |
| **Spore Mite** (`larva`, `9 HP`) | *"Can you use my death burst against my squad?"* | **Bio-Rupture:** On KO, deals `6` Pierce DMG to all living Mutants. | Pop early to crack backline Aegis Pips and soften armored Mutants. |
| **Cobalt Skitter** (`skitter`, `14 HP / 2 ARM / 1 Pip`) | *"Can you break my barrier before I armor the squad?"* | **Aegis Projection:** `Bolster +4` Armor All → `Attack 5` → `Pause`. | Crack Pip (`Bio-Rupture`, `Riposte`, `Pierce`, `OD`, or light hit), then burst or **Push (`[R]`)**. |
| **Pyre Stinger** (`stinger`, `16 HP`) | *"Can you burst or Stagger me before detonation?"* | **Thermal Detonation:** `Charge 2T → 1T → Overwhelm 7 (×2)` Heavy. | **Push (`[R]`)** to Slot 0 to focus fire, full-block with Shield, or land `16+` single-Turn DMG to **Stagger**. |
| **Chitin Stalker** (`stalker`, `24 HP`) | *"Can you handle Shield-piercing strikes after a Turn-1 Windup?"* | **Windup → Pierce:** `Pause` → `Pierce 5` → `Attack 7`. | Use Turn-1 `Pause` to set up `4+` Attack Surge or burst before Beat 2 `Pierce 5`. |
| **Bile Spitter** (`spitter`, `22 HP`) | *"Can you block acid pollution and purge Caustic Slag?"* | **Acid Cycle:** `Pause` → `Acid 5 (+2 COR)` → `Acid 6 (+2 COR, Top-Draw Slag)`. | Full-block Acid with Shield to stop **Jammed** + **Caustic Slag**; purge Slag with `TECH` or `Overdrive`. |
| **Rabid MutDog** (`mutdog`, `20 HP`) | *"Can you stop my Turn-2 Maul before it crushes your guard?"* | **Feral Rush:** `Attack 5 (Claw Rend)` → `Overwhelm 6 (×2)` Heavy Maul → `Pause`. | Full-block Beat 2 with Shield or land `16+` single-Turn DMG to **Stagger** the Maul. |
| **Feral Nurse** (`feral_nurse`, `17 HP`) | *"Can you work around Turn-1 Optical Cloak and Stagger my Pierce?"* | **Optical Cloak:** Turn-1 stealth passes `90%` of frontline DMG through to the Mutant behind her; `Charge 1T` → `Pierce 7 (Claw Rend)`. | Use Turn 1 to snipe the Mutant behind her or build setup, then Stagger Beat 2 `Charge`. |
| **Carapace Brute** (`brute`, `38 HP / 6 ARM / 1 Pip`) | *"Can you sequence Pip crack, Armor shatter, and Stagger?"* | Occupies **2 bridge slots**; Beat 1 **Mutagen Vial Brace** (`+6 ARM`); Beat 2 **Seismic Carapace Crush** (`Overwhelm 6 (×2)` Heavy); Beat 3 `Pause`. | Crack `1` Pip first, strip Armor (`Attack Surge` or `Armor Shred`), and Stagger Beat 2 with `16+` burst. |
| **Xenomorph Matriarch** (`boss`, `104 HP / 8 ARM / 1 Pip`) | *"Can you pace two phases cleanly?"* | **50% Phase Gate** (`+1 Pip`, `+8 ARM` at `50% HP`); `Armor +8` → `Attack 12` → `Acid 8 (+2 COR, Top-Draw Slag)` → `Heavy 16`; casts `⬡ Tile Hex` and spawns **Bio-Husks** on fallen allies. | Pace Overdrive across the Phase Gate, clear `⬡ Tile Hex` via Overdrive or timing, and crush `Bio-Husks` within `2` Turns. |

---

## 2.5. The Transhuman Archetypes & Roles (*Lucian Kestrel* Route)

Per [ADR-0014](../adr/0014-villain-routes-transhumans-and-enemy-shield.md), **Lucian Kestrel**'s *Aevum Labs* **Villain Route** (`'lucian_kestrel'`) introduces shared Hostile `Shield` (`100%` single-Turn absorption, zero bleed-through) and visibly telegraphed physical state transitions (`Venus-99` limb-shedding, `Cranium-Bot` prone topples, and `Lucian Kestrel` → `The Ouroboros Brain` Phase 2 shatter).

| Archetype | Question Asked | Key Mechanics | Counterplay |
| :--- | :--- | :--- | :--- |
| **Wirehead** (`wirehead`, `12 HP`) | *"Can you eliminate me before I bolster the squad's Armor?"* | **Dopamine Bliss Cycle:** `Pause` → `Attack 4` → `Bolster +3` Armor All. | Use Turn-1 `Pause` to burst down early before Beat 3 `Bolster +3` fortifies backline Transhumans. |
| **Headspace** (`headspace`, `15 HP`) | *"Can you keep Shield up against my conditional Pierce punishment?"* | **Cognitive Siphon:** `Pause` → `Leech 4` (steals HP) → `Pierce 5` (`+3` bonus DMG if Hero has `0 Shield`). | Burst during Turn-1 `Pause` or maintain at least `1 Shield` on Beat 3 to deny the `+3` unshielded penalty. |
| **Venus-99** / **Eve** (`venus_99` / `eve`, `24 HP / 1 Pip`) | *"Can you finish me cleanly once you strip my limbs into relentless kicking?"* | **Modular Limb-Shedding:** Form 1 (`> 66% HP`) cycles `Pierce 6 → Pause` (Selfie Pose); Form 2 (`≤ 66% HP`, Torso & Legs) attacks `5` every Turn; Form 3 (`≤ 33% HP`, Only the Legs) attacks `4` every Turn with smooth HP flow-through. | Crack `1` Aegis Pip first, then hold burst to push past `66% HP` when ready to finish her before relentless Form 2/3 kicks accumulate. |
| **Cranium-Bot** (`cranium_bot`, `22 HP / 10 Shield`) | *"Can you punch through `10 Shield` in a single Turn to topple me prone?"* | **Recurring Barrier & Top-Heavy Topple:** Refreshes `10 Shield` each non-prone Turn while cycling `Attack 6 → Overwhelm 7 (×2)` Heavy; any direct HP damage breaking through `Shield` topples it prone (`Broken Stance`, skips Turn getting up). | Bank an `Attack Surge` or `Overdrive` to deal `> 10` single-Turn damage, cracking its `10 Shield` and knocking it prone during its `Overwhelm 7 (×2)` Turn. |
| **Chad-Frame** (`chad_frame`, `38 HP / 6 ARM / 1 Pip`) | *"Can you strip my Armor and burst me without feeding my Gamer-Tilt Overclock?"* | Occupies **2 bridge slots**; cycles `Armor +6` → `Overwhelm 7 (×2)` Heavy → `Pause`; gains `+2` attack (**Gamer-Tilt Overclock**, max `+6`) each time direct HP damage lands. | Crack `1` Pip and strip `Armor` before committing a single decisive burst or **Stagger** (`16+` DMG on Beat 2) rather than plinking into HP repeatedly. |
| **Lucian Kestrel** → **The Ouroboros Brain** (`lucian_boss` / `ouroboros_brain`, `108 HP / 6 ARM / 1 Pip`) | *"Can you navigate Predictive Reticle in Phase 1 and interrupt Self-Recompile in Phase 2?"* | **Phase 1 (Medium `1.05×` CEO):** `Predictive Reticle` deals `+4` Pierce counter-DMG when Hero plays `Attack` during his reticle beat; **50% Phase Gate** shatters his hollow mannequin into **Phase 2 (`ouroboros_brain`, Colossal `1.92×` Megabrain)** wielding `Synapse Storm` (`Pierce` + Tile Jam), `Charge 1T → Self-Recompile` (`+6 ARM` & `Heal 14`), and `Ugly Truth Slam`. | Play `Defense`/`TECH` or `Shield` through Phase 1 `Predictive Reticle`, save `16+` burst or `Overdrive` to **Stagger** Phase 2 `Self-Recompile`, and cleanse Jammed Tiles. |

---

## 3. Controls & Combat Color Key

* **`[1]` Attack (Crimson):** Resolves all unjammed Attack Tiles.
* **`[2]` Defense (Cyan):** Resolves all unjammed Defense Tiles.
* **`[3]` TECH (Gold):** Resolves all unjammed TECH Tiles (and purges **Caustic Slag**).
* **`[Space]` / Overdrive:** Unleashes `100%` Overdrive (`0 AP`).
* **`[R]` Push:** Swaps front 2 living Mutants (`0 AP`, 1/Turn).
* **`[G]` Codex:** Opens the Hero & Glossary Codex.

---

## 4. Six-Slot Sky-Bridge & Live Encounter Modifiers

> **Implementation Note:** The following mechanics are wired into live Runs via `encounterBuilder.ts` and `runLifecycle.ts` (see [ADR-0001](../adr/0001-retain-unspawned-combat-mechanics.md)).

### 4.1 Board Manipulation
* **Temptation Bargain (`isTemptation` / `⚡ +14 ALL`):** Marks 1 Turn-1 `Attack` Tile on `Lucian Kestrel` route `ELITE` and `BOSS` nodes, adding `+14` Bonus Cleave DMG while injecting `2` **Caustic Slag** Tiles into the pool.
* **Top-Draw Sabotage (`TOP DRAW`):** Places **Caustic Slag** directly at `drawPile[0]`, previewed in Upcoming Draws.

### 4.2 Dynamic Objectives
* **Loot Runner (`isLootRunner` / `💰 ESCAPE`):** `3T` warp timer (`0` DMG) spawning on `golden_bounty` / `double_credits` `COMBAT` nodes; destroying before warp grants `+25 CR`.
* **Mercy Target (`isMercyTarget` / `🕊 MERCY`):** Hijacked Med-Drone spawning occasionally on mid-run `COMBAT` nodes; sparing until all hostiles fall awards `+6 HP` & `+15 CR`.

### 4.3 Bridge Props (`propKind`)
* **Plasma Barrel (`plasma_barrel`, `10 HP`):** Spawns occasionally on mid/late `COMBAT` nodes; destruction deals `10` Pierce DMG to all living Hostiles + `+20%` Overdrive.
* **Decoy Totem (`decoy_totem`, `5 HP`, `1 Pip`):** Frontline blocker spawning occasionally on mid/late `ELITE` nodes, intercepting single-target hits until **Pushed** (`[R]`) or pierced.
* **Bio-Husk (`bio_husk`, `8 HP`, `reviveTimer: 2`):** Spawned when an ally falls while **Xenomorph Matriarch (`boss`)** lives; resurrects at `50% HP` if not cleared in `2` Turns (does *not* trigger Bio-Rupture).
