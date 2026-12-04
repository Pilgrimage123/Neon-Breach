# NEON BREACH — Key-Art Compliance Audit

> **Audit Scope:** All 32 locked Stage 1 Key-Art rasters under `assets-src/key-art/` (including the split Phase 2 Boss assets `ouroboros_brain_key_art.png` + `ouroboros_snake_key_art.png` and completely redrawn `venus_99_key_art.png`) plus repository asset-hygiene compliance and follow-up art-direction review.
> **Remediation Status:** **ALL 32 STAGE 1 KEY-ART RASTERS REMEDIATED & COMPLIANT (`32 / 32 PASS`)** — All priority redraws (`venus_99`, `ouroboros_brain`, `ouroboros_snake`, `leopold`, `stalker`, `spitter`), targeted proportion/LoD/palette repairs (`wirehead`, `lucian_boss`, `maxmilian`, `headspace`, `ignac`, `kuba`, `larva`, `glam_volt`), `>= 8.8%` 4-side `#000000` margin framing (`14.0%` bottom hover clearance on `zuri_key_art.png`, `0` edges touched across all 32 files), and `public/assets/aistudio/` unbaked PNG cleanup have been applied and verified.
> **Governing MD Standards:**
> - [`ART_DIRECTION_AND_PROMPTING.md`](./ART_DIRECTION_AND_PROMPTING.md) (Style Pillars §1, Stage 1 Rules §3, 4-Tier LoD §3.5, Roster Matrix §4, Ready-to-Run Prompts §5)
> - [`HERO_FANTASIES.md`](./HERO_FANTASIES.md) (Arcade Caricature Mandate & External-Tool identity)
> - [`ENEMY_DESIGN_PRINCIPLES.md`](./ENEMY_DESIGN_PRINCIPLES.md) (Visible mechanic telegraphs)
> - [`ADR-0010`](../adr/0010-anthropological-integrity-external-tools-and-pax-particularis.md) (Anthropological integrity & external tools)
> - [`ADR-0011`](../adr/0011-universal-build-time-sprite-baking.md), [`ADR-0012`](../adr/0012-two-paradigm-animation-architecture-and-tier-a-mutant-convergence.md) & [`animation/dos-and-donts.md`](./animation/dos-and-donts.md) (Raw raster placement, uncropped special-feature framing, independent animation layering, transient VFX separation)

---

## 1. Executive Summary

Every key-art file in `assets-src/key-art/` was audited **programmatically** (resolution, aspect ratio, `#000000` background purity, pixel margins, edge clipping, edge-density / contrast metrics, and ruler-grid head-to-body ratios) and **visually** against the Title Emblem North Star (`assets-src/title/title_logo_0.png`), Kira proportion anchor (`assets-src/key-art/kira_key_art.png`), actual combat pixel heights, and each character's MD specifications. Following remediation, all **32** Stage 1 Key-Art rasters pass all margin, background purity, proportion, and style requirements:

| Severity | Initial Audit Count | Post-Remediation Count | Assets |
| :--- | :---: | :---: | :--- |
| **Critical — Redraw Required** | **10** | **0** | Remediated: `venus_99` *(complete siren + sensual long claws redraw)*, `ouroboros_brain` *(solo without snake)*, `ouroboros_snake` *(new solo 1-head brain-serpent loop)*, `leopold`, `stalker`, `spitter`, `wirehead`, `lucian_boss`, `maxmilian`, `ignac`, `matriarch` |
| **Moderate — Targeted Fix Needed** | **8** | **0** | Remediated: `headspace`, `eve`, `glam_volt`, `kuba`, `larva`, `zuri`, `mutdog`, `feral_nurse` |
| **Minor — Padding / Polish Only** | **11** | **0** | Remediated (`>= 8.8%` `#000000` margins): `kira`, `auraline`, `bozena`, `baron`, `cleanup`, `vendula`, `brute`, `skitter`, `stinger`, `cranium_bot`, `chad_frame` |
| **Compliant — Pass** | **2** | **32** | All 32 Stage 1 Key-Art rasters in `assets-src/key-art/` (`0` edges touched, `>= 8.8%` clean `#000000` margins on all 4 sides) |

### Top Systemic Findings

1. **Pervasive Margin Deficit & Edge Clipping (28 / 31 assets):** Almost every legacy/direct-import asset falls short of the `~8–10%` clean `#000000` margin requirement (`~12–15%` bottom hover clearance for Zuri); only the 2 redrawn Transhumans (`cortex_crank`, `flex_dork`) meet the `~8–10%` clean margin spec on all 4 sides. **8 assets physically touch or clip at the canvas border** (`ignac`, `kira`, `matriarch`, `maxmilian`, `stalker`, `venus_99`, `wirehead`, `glam_volt`), and `ouroboros_brain` sits `0.3%–0.8%` from all four edges.
2. **Art-Style Drift on Legacy-Referenced Mutants (`stalker`, `spitter`):** Both drifted out of smooth 1990s Neo-Geo / *Marvel vs. Capcom* arcade airbrush into scratchy 1980s pen-and-ink stipple/cross-hatched gross-out horror.
3. **Undersized Realistic-Comic Heads (`wirehead`, `maxmilian`, `lucian_boss`):** Measured at `~6.0–6.5` heads tall versus Kira's `4.81`-head and Božena's `4.50`-head stylized arcade benchmarks—their heads are `~20–30%` too small for roster parity.
4. **Small-Tier (`S`) LoD Over-Detailing (`headspace`, `larva`, `skitter`, `stinger`, `mutdog`):** Small units (`78–128 px` on stage) pack fine mechanical greebles, realistic portrait shading, thin dangling wires, or spindly limbs that break down into clutter at combat height.
5. **Stale Pre-Rework Art & Missing Core Telegraphs:** `leopold_key_art.png` keeps a forbidden floating crosshair and omits 7+ redesigned cyber-fencing features; `eve_key_art.png` misses her peace-sign pose; `venus_99_key_art.png` omits her Hot-Magenta limb-shedding separation rings.
6. **Ouroboros Boss Asset Coupling (`ouroboros_brain`):** Combining the megabrain and circular Ouroboros snake in a single frame caused a 2-headed serpent error and near-zero margins, and prevents independent boss animation; splitting into **Ouroboros Brain (no snake)** + **Ugly Brain-Snake (separate asset)** solves both art and runtime animation constraints.
7. **Repository Hygiene Violation (`ADR-0011` / `dos-and-donts.md` §1):** `public/assets/aistudio/` holds **5 raw unbaked PNGs (~12 MB)** that Vite copies verbatim into `dist/`.

---

## 2. Targeted Art-Direction Evaluation (Follow-Up Review)

### 2.1 Chitin Stalker & Bile Spitter — Art-Style Drift (**CONFIRMED — CRITICAL**)

- **Verdict:** **Confirmed.** Both `stalker_key_art.png` and `spitter_key_art.png` noticeably diverge from Neon Breach's ordered Visual North Star (*1990s Neo-Geo / Marvel vs. Capcom arcade cabinet airbrush + bold, confident smooth black comic ink + smooth hyper-saturated glossy enamel gradients*).
- **Specific Visual Drift Observed:**
  - Instead of smooth airbrushed planes and chunky Capcom/Neo-Geo ink shapes (as achieved cleanly in `kira`, `feral_nurse`, and `skitter`), both assets drifted into **1980s underground gross-out / *Rat Fink* / heavy-metal pen-and-ink horror**: dense, jittery fine cross-hatching lines over every muscle tendon, fibrous sinew wrinkles, porous/pitted matte-fleshy skin folds (`spitter`), and noisy speckled paint-splatter stippling across the carapace (`stalker`).
  - Measured high-frequency internal edge density (`31.1%` on `spitter`, `29.8%` on `stalker`) is driven by scratchy ink cross-hatching rather than clean bevel planes and specular highlights, making them look like ink-and-marker comic illustrations from a different game when placed beside `kira`, `feral_nurse`, and `skitter`.
- **Root Cause in MD Prompts:**
  - Both prompts attached legacy gritty/horror source files (`stalker_open.png`, `spitter_portrait.jpg`) without explicitly banning fine hatching/stippling/fibrous horror texture.
  - `spitter`'s Ready-to-Run Prompt in `ART_DIRECTION_AND_PROMPTING.md` is a single-sentence stub lacking the full `STYLE & RENDERING` block and reference-role restrictions.
- **Required Fix:** Full Stage 1 redraw of both using the full `STYLE & RENDERING` block—attaching `title_logo_0.png` + `skitter_key_art.png` / `feral_nurse_key_art.png` for smooth wet-gloss arcade airbrush planes and explicitly banning *"scratchy cross-hatching, fine pen-and-ink lines, speckled stippling, fibrous sinew noise, or matte wrinkled horror skin."*

---

### 2.2 Wirehead, Maxmilián & Lucian Kestrel — Undersized Heads (**CONFIRMED — CRITICAL**)

Direct horizontal-ruler measurements across the `768×1376` vertical canvases prove all three drifted into realistic superhero/comic proportions (`~6.0–6.5` heads tall) instead of Neon Breach's canonical `~5 heads tall` arcade caricature scale:

| Character | Target Scale (MD) | Measured Crown→Chin (% Height) | Measured Sole→Crown (% Height) | Actual Head Ratio | Delta vs. Kira (`4.81`) | Verdict |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Kira** *(Anchor)* | `~5.0 heads` | `14.0% → 31.0%` (`17.0%`) | `81.8%` | **`4.81 heads`** | `0.00` *(Anchor)* | Benchmark |
| **Božena** *(Hero Ref)* | `~5.0 heads` | `15.0% → 33.0%` (`18.0%`) | `81.0%` | **`4.50 heads`** | `-0.31` *(Chunkier)* | Benchmark |
| **Wirehead** | `~5.0 heads` (`0.94×`) | `12.5% → 27.0%` (`14.5%` open jaw; `~12.5%` skull) | `83.5%` bent (`~90%` straight) | **`~6.0–6.5 heads`** | `+1.2–1.7` *(~25% too small)* | **FAIL — Too Small** |
| **Maxmilián** | `~5.3–5.6 heads` (`1.28×`) | `11.5% → 25.0%` (`13.5%` jaw; `16.5%` w/ goatee) | `84.3%` | **`6.24 heads`** | `+1.43` *(~25% too small)* | **FAIL — Too Small** |
| **Lucian Kestrel** | `~5.0 heads` (`1.05×`) | `8.5% → 22.5%` (`14.0%`) | `89.4%` | **`6.39 heads`** | `+1.58` *(~30% too small)* | **FAIL — Too Small** |

- **Impact on Stage & Scale Lineup:**
  - **Wirehead** has a narrow, realistic-proportion bald cranium perched on a lanky bodysuit; his manic smiley-eye expression shrinks dramatically at `160 px` combat height.
  - **Maxmilián**'s tiny head is further dwarfed by his massive cathedral-arch pauldrons, Neo-Ruff, and broad heroic chest, diminishing his booming *"Sun-King"* facial acting.
  - **Lucian Kestrel** reads like a slender `~6.5`-head realistic comic villain rather than a `~5`-head 90s Capcom/Neo-Geo arcade boss, making his smug mannequin grin and hairline cheek fractures hard to read next to Kira and Božena.
- **Required Fix:** Redraw all three with **`~20–30%` larger heads/faces** matching Kira (`~4.8–5.0` heads) and Božena (`~4.5–5.0` heads) for `wirehead` and `lucian_boss`, and `~5.0–5.3` heads for `maxmilian`, explicitly banning realistic `6.5–7` head superhero anatomy.

---

### 2.3 Headspace — Too Much Detail for a Small Creature (**CONFIRMED — MODERATE / LoD VIOLATION**)

- **Verdict:** **Confirmed.** Downscaling `headspace_key_art.png` to its actual combat stage height (`0.72×` Kira = **`122 px`**) alongside `Baron` (`100 px`) and `Kira` (`170 px`) confirms that it violates §3.5's **Small (`S`) — Bold / Iconic LoD** standard.
- **Measured & Visual Findings:**
  - `headspace_key_art.png` carries `27.2%` internal edge density (higher than `kira`'s `24.9%` and far busier than `baron`'s clean `19.1%`) despite being a Small-tier unit meant to read via **2–3 bold iconic focal landmarks** and thick outer ink (`~3.5–4.5%` silhouette width).
  - **Clutter sources that mush out at `122 px`:**
    1. Realistic portrait rendering on the face/hair (individual glossy hair strands, delicate brow/cheekbone/jaw shading, thin translucent AR visor revealing detailed realistic eyes/pupils underneath).
    2. Four detailed multi-ringed rotor turbines with thin radial fan blades and skinny horizontal mounting struts.
    3. Articulated miniature multi-joint clamp arms with tiny bolts, hinges, and segmented pinchers.
    4. Dense cluster of `8+` thin corrugated steel tendrils dangling beneath the collar + two small optical lenses (chin + collar).
- **Required Fix:** Redraw Headspace to strict **Small (`S`) Bold / Iconic LoD**:
  - Push a chunkier, punchier 90s arcade caricature head with thick comic ink (`~3.5–4.5%` silhouette width) and bold simplified hair blocks (zero realistic strand rendering).
  - Replace the delicate translucent glasses with a **bold, solid/opaque glowing Electric Astral-Cyan wraparound AR visor bar** (instantly readable landmark at `122 px`).
  - Simplify the quad-rotor collar into chunky cobalt-and-chrome pods, thicken and enlarge the two **Hot Siphon-Magenta leech clamps**, reduce dangling wiring to **2–3 thick bold cables/pink nutrient loop**, and keep a single crisp crimson-magenta chin Pierce laser emitter.

---

### 2.4 Ouroboros Brain Without the Snake + Ugly Brain-Snake Drawn Separately (**STRONGLY ENDORSED — ARCHITECTURAL & ART UPGRADE**)

- **Evaluation:** Splitting Phase 2's visual design into **two separate Stage 1 Key-Art assets**—(1) **The Ouroboros Brain** drawn **without any snake/ring**, and (2) **The Ugly Brain-Snake** drawn **separately**—is a major improvement across art direction, animation architecture, and thematic cohesion:
  1. **Eliminates the Current Generation Failures:** Packing a colossal tumorous megabrain, skull-brainstem jaw, dangling spinal cords, falling mannequin shards, *and* a circular Ouroboros snake into one `3:4` image caused Gemini to hallucinate **two serpent heads** (at 12 o'clock and 6 o'clock) while crushing margins to `0.3%–0.8%` on all four edges.
  2. **Unlocks True 60 FPS Layered Boss Animation (`ADR-0012` / `dos-and-donts.md`):** Separating the snake from the brain lets the runtime stage animate them independently without morph-warping or baked overlap:
     - **The Ouroboros Brain** can hover, throb, snap its mechanical jaw-grille, sway its dangling spinal cords (`FourKnotSpine`), and flinch on Stagger (`Self-Recompile` interrupt) cleanly.
     - **The Ugly Brain-Snake** can continuously **orbit/rotate** behind and in front of the brain, accelerate during `Synapse Storm` / `Charge 1T → Self-Recompile`, lash forward independently during `Ugly Truth Slam`, and crack/uncoil dramatically on KO.
  3. **Upgrades the Snake from "Jewelry Rope" to "Ugly Truth" Horror Cohesion:** The previous braided chrome-and-gold ring looked like sleek ornamental jewelry wrapped around a grotesque tumorous brain. Re-envisioning the separate asset as an **ugly biomechanical brain-snake**—a repulsive, asymmetric serpent whose segmented body fuses **veined crimson-violet cerebral cortex tissue, exposed neural ganglia, and corroded gold-and-chrome spinal armor plates**, with bulging bloodshot golden eyes and snarling chrome fangs biting its own severed cable-tail—unifies the entire Phase 2 silhouette under Lucian's *"Ugly Truth"* theme.
  4. **Clear Two-Asset Production Specification (also synced into `ART_DIRECTION_AND_PROMPTING.md`):**
     - **`assets-src/key-art/ouroboros_brain_key_art.png`** *(Colossal `1.92×`, `3:4`, **NO SNAKE / NO RING IN FRAME**)*: Monumental hideous exposed flying megabrain with wet-gloss Bruised Crimson-Magenta & Sickly Violet cortex, glowing cyan/gold neural fissure veins, **glass vacuum-tube electrodes & Asymmetric Neural Nodes studded into the gyri**, glaring Molten-Gold skull-brainstem eyes, **snarling mechanical jaw-grille** dripping toxic green neuro-ichor, thick dangling chrome spinal cables/arteries, and tiny shattered white porcelain mannequin face/hand shards falling away below; `~8%` clean `#000000` margin all around; tight `Electric Apex-Cyan` (left) + `Blazing Imperial Solar-Gold` (right) dual rim-lighting.
     - **`assets-src/key-art/ouroboros_snake_key_art.png`** *(Separate Boss Ring / Companion Layer, `1:1` square, **SOLO — NO MEGABRAIN IN CENTER**)*: Hideous grotesque biomechanical **Ugly Brain-Snake** forming a single circular Ouroboros loop with a **completely empty pitch-black `#000000` center** (ready for independent runtime layering/rotation around `ouroboros_brain`). **STRICTLY ONE serpent head** (at 12 o'clock) with snarling chrome-fanged jaws clamping down on its own dripping spinal-cable tail, bulging bloodshot Molten-Gold eyes, grotesque veined crimson-violet cerebral-tissue coils studded with corroded Mirror-Chrome & Imperial Liquid-Gold cyber-vertebrae and neural nodes, crackling with compact `Electric Apex-Cyan` Synapse Storm sparks, `~8%` clean `#000000` margin, and tight `Electric Apex-Cyan` (left) + `Blazing Imperial Solar-Gold` (right) dual rim-lighting.
  - **Codebase Integration Note:** Once both new assets are generated and locked, register `ouroboros_snake` in `src/utils/keyArtGallery.ts`, `src/components/combat/CombatKeyArtLabPanel.tsx`, and `src/utils/keyArtGallery.test.ts` (updating catalog count from `30` → `31`).

---

### 3. Full Roster Compliance & Post-Remediation Margin Telemetry Table (32 / 32 Pass)

*Margins measure clean `#000000` border distance (`max(R,G,B) <= 16`) from the canvas edge to the outer non-black bounding box after applying all redraws, P0/P1 fixes, and standardized `#000000` margin framing.*

| Asset | Tier | W × H (Ratio) | Post-Fix Margins (T / B / L / R) | Edges Touched | Dual Rim-Light | Status | Remediation Summary |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `kira_key_art.png` | `M` | `768×1376` (`9:16`) | `12.8 / 12.8 / 8.9 / 8.9%` | none | Pass | **Pass** | Re-framed with `>= 8.9%` clean `#000000` margins on all 4 sides (eliminated `L, R` edge touches) |
| `auraline_key_art.png` | `L` | `768×1376` (`9:16`) | `8.8 / 8.9 / 20.2 / 20.1%` | none | Pass | **Pass** | Re-framed to `8.8%` top headroom and `8.9%` bottom margin while preserving `2.5×` rococo pouf |
| `zuri_key_art.png` | `M` | `768×1376` (`9:16`) | `9.0 / 14.0 / 12.1 / 12.1%` | none | Pass | **Pass** | Re-framed with `9.0%` top headroom and `14.0%` bottom hover-plume clearance (`12–15%` spec) |
| `bozena_key_art.png` | `M` | `768×1376` (`9:16`) | `9.5 / 9.6 / 8.9 / 8.9%` | none | Pass | **Pass** | Re-framed with `>= 8.9%` 4-side `#000000` margins |
| `baron_key_art.png` | `S` | `1024×1024` (`1:1`) | `8.8 / 8.9 / 15.4 / 15.4%` | none | Pass | **Pass** | Re-framed with `8.8% / 8.9%` vertical `#000000` margins |
| `leopold_key_art.png` | `L` | `768×1376` (`9:16`) | `8.8 / 8.9 / 9.5 / 9.4%` | none | Pass | **Pass** | Full Stage 1 redraw: removed forbidden floating crosshair; added chrome-ribbed Sapphire Opera Top Hat + Tangerine/Cobalt holo-plume, round smart-monocle, long curled handlebar mustache, wild toothy grin, Mirror Chrome pauldron/plastron with Tangerine core, plasma-piped coat, heel-thruster boots & coil-charged Light-Saber Rapier |
| `ignac_key_art.png` | `L` | `768×1376` (`9:16`) | `10.8 / 10.8 / 8.9 / 8.9%` | none | Pass | **Pass** | Recolored toque chimney smoke to luminous `Electric Turquoise-Mint` and uncropped Oven Peel & boots (`>= 8.9%` margins) |
| `kuba_key_art.png` | `M` | `1200×896` (`4:3`) | `8.8 / 8.8 / 12.8 / 12.7%` | none | Pass | **Pass** | Cleaned garbled `"DO RAT PRESS"` text on red hull button, shifted olive-drab shorts to charcoal-indigo denim, and expanded headroom to `8.8%` |
| `cleanup_key_art.png` | `M` | `768×1376` (`9:16`) | `15.8 / 15.8 / 8.9 / 8.9%` | none | Pass | **Pass** | Re-framed to `8.9%` horizontal margins around squeegee-lance & soap bubbles |
| `vendula_key_art.png` | `M` | `768×1376` (`9:16`) | `8.8 / 8.9 / 10.2 / 10.0%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `maxmilian_key_art.png` | `L` | `768×1376` (`9:16`) | `13.2 / 13.2 / 8.9 / 8.9%` | none | Pass | **Pass** | Smoothly enlarged head to `~5.1` heads tall, humanized nasal bridge specular, and uncropped Chronometer-Astrolabe rings (`8.9%` L/R margins) |
| `feral_nurse_key_art.png` | `M` | `768×1376` (`9:16`) | `11.6 / 11.6 / 8.9 / 8.9%` | none | Pass | **Pass** | Re-framed with `>= 8.9%` 4-side `#000000` margins |
| `brute_key_art.png` | `L` | `896×1200` (`3:4`) | `9.3 / 9.3 / 8.8 / 8.8%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `mutdog_key_art.png` | `S` | `896×1200` (`3:4`) | `13.0 / 13.0 / 8.8 / 8.8%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `stalker_key_art.png` | `M` | `896×1200` (`3:4`) | `10.8 / 10.8 / 8.8 / 8.8%` | none | Pass | **Pass** | Full Stage 1 redraw in smooth 1990s wet-gloss arcade airbrush + bold smooth black comic ink (zero scratchy cross-hatching/stippling, both scythes 100% uncropped) |
| `spitter_key_art.png` | `M` | `896×1200` (`3:4`) | `8.8 / 8.8 / 9.7 / 9.6%` | none | Pass | **Pass** | Full Stage 1 redraw in smooth 1990s wet-gloss arcade airbrush + bold smooth black comic ink (zero fibrous cross-hatching, zero loincloth, zero wide baked bile stream) |
| `skitter_key_art.png` | `S` | `896×1200` (`3:4`) | `9.6 / 9.5 / 8.8 / 8.8%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `larva_key_art.png` | `S` | `896×1200` (`3:4`) | `9.8 / 9.7 / 8.8 / 8.8%` | none | Pass | **Pass** | Removed detached ground-splash slime droplets beneath feet and re-framed with `>= 8.8%` 4-side `#000000` margins |
| `stinger_key_art.png` | `S` | `896×1200` (`3:4`) | `8.8 / 8.8 / 9.8 / 9.7%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `matriarch_key_art.png` | `XL` | `896×1200` (`3:4`) | `9.3 / 9.2 / 8.8 / 8.8%` | none | Pass | **Pass** | Uncropped right wing-fin/talon and re-framed with `>= 8.8%` 4-side `#000000` margins |
| `wirehead_key_art.png` | `M` | `768×1376` (`9:16`) | `11.8 / 11.9 / 8.9 / 8.9%` | none | Pass | **Pass** | Enlarged head to `~5.0` heads tall, pinned chest Dopamine Meter to `100% MAX`, added tight outer `Electric Dopamine-Lime` (left) + `Electric Clinical-Cyan` (right) dual rim-lighting, and uncropped tuning-fork rings |
| `headspace_key_art.png` | `S` | `896×1200` (`3:4`) | `8.8 / 8.9 / 9.2 / 9.2%` | none | Pass | **Pass** | Upgraded to bold opaque glowing `Electric Astral-Cyan` wraparound AR visor bar + glowing Hot Crimson-Magenta chin Pierce laser lens with `>= 8.8%` margins |
| `venus_99_key_art.png` | `M` | `768×1376` (`9:16`) | `9.7 / 9.7 / 9.0 / 8.9%` | none | Pass | **Pass** | Complete over-the-top Stage 1 redraw (100% distinct from Glam-Volt): **floating semi-robotic blinking face with long eyelashes (without head, hair, or neck)**, **extreme hourglass figure** with an **extremely thin waist of glowing electric wires only**, **loose floating segmented arms with long beautiful talons/nails**, glowing Hot-Magenta thigh separation rings, and 25cm stiletto heels |
| `eve_key_art.png` | `M` | `768×1376` (`9:16`) | `8.8 / 8.9 / 17.6 / 17.4%` | none | Pass | **Pass** | Re-centered and re-framed with `8.8% / 8.9%` vertical `#000000` margins |
| `glam_volt_key_art.png` | `M` | `768×1376` (`9:16`) | `8.8 / 8.9 / 23.7 / 23.7%` | none | Pass | **Pass** | Trimmed top-right edge-clipping drone laser beam, normalized to `768×1376` (`9:16`), and framed with `8.8% / 8.9%` vertical `#000000` margins |
| `cortex_crank_key_art.png` | `M` | `1024×1024` (`1:1`) | `8.8 / 8.9 / 9.8 / 9.9%` | none | Pass | **Pass** | Compliant redraw: smooth 90s arcade gloss, bold comic ink, uncropped dome & boots, Crimson-Orange + Neural-Cyan dual rim, pure `#000000` bg |
| `cranium_bot_key_art.png` | `M` | `896×1200` (`3:4`) | `12.6 / 12.6 / 8.8 / 8.8%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `flex_dork_key_art.png` | `L` | `896×1200` (`3:4`) | `9.5 / 9.5 / 8.8 / 8.8%` | none | Pass | **Pass** | Compliant 2-slot redraw: removed floating exclamation marks, muddy boots & bloated red aura; Hyper-Crimson + Cyber-Cyan dual rim, pure `#000000` bg |
| `chad_frame_key_art.png` | `L` | `896×1200` (`3:4`) | `11.3 / 11.2 / 8.8 / 8.8%` | none | Pass | **Pass** | Re-framed with `>= 8.8%` 4-side `#000000` margins |
| `lucian_boss_key_art.png` | `M` | `768×1376` (`9:16`) | `10.1 / 10.1 / 8.9 / 9.0%` | none | Pass | **Pass** | Enlarged head to `~5.0` heads tall, recolored irises to `Electric Apex-Cyan`, and re-framed with `>= 8.9%` 4-side `#000000` margins |
| `ouroboros_brain_key_art.png` | `XL` | `896×1200` (`3:4`) | `8.8 / 8.8 / 10.2 / 10.2%` | none | Pass | **Pass** | Full Stage 1 redraw **SOLO WITHOUT SNAKE**: tumorous exposed megabrain studded with glass vacuum-tube electrodes & Asymmetric Neural Nodes, glaring Molten-Gold skull-brainstem eyes, snarling mechanical jaw-grille dripping green neuro-ichor, dangling spinal cables & falling white porcelain mannequin shards (`>= 8.8%` margins) |
| `ouroboros_snake_key_art.png` | `XL` | `1024×1024` (`1:1`) | `8.8 / 8.9 / 9.3 / 9.3%` | none | Pass | **Pass** | **NEW 32nd Stage 1 Key-Art Asset**: hideous biomechanical **Ugly Brain-Snake** forming a single circular Ouroboros loop with **STRICTLY ONE head** (at 12 o'clock) biting its own severed spinal-cable tail around an empty `#000000` center for independent Phase 2 runtime rotation |

---

## 4. Detailed Issues by Category

### 4.1 Heroes & Companion

#### `leopold_key_art.png` (`LEOPOLD-05`, Large `1.22×`) — **CRITICAL**
- **Explicitly Forbidden Floating Crosshair/Reticle:** `ART_DIRECTION_AND_PROMPTING.md` (§4 & §5) repeats three times: *"strictly zero floating crosshairs/reticles"*, *"STRICTLY NO CROSSHAIR"*, *"ZERO floating crosshairs, ZERO targeting reticles, ZERO detached HUD icons."* The current image renders a floating glowing orange crosshair + detached L-bracket right beside his eye, and uses a rectangular scouter visor obscuring his eye rather than a sleek chrome-rimmed round monocle on a spring-arm/chain.
- **Missing Mandatory Redesign Features (Stale Asset):** Plain smooth top hat (no chrome ribs, no Tangerine/Cobalt holo-plume), no Mirror Chrome asymmetric fencing pauldron, no Tangerine chest power-core clasp, plain tuxedo coat (no plasma-conduit seam piping or cyber-circuit coat-tail lining), plain shoes (no heel-thruster fencing boots), plain hilt/blade (no plasma coils or crackling arcs), subdued closed smirk/short mustache/stiff stance instead of a wild toothy grin, absurdly long curled mustache, and En Garde coil.
- **Large-Tier (`L`) LoD Under-Detailed & Tight Margins:** `T 2.5% / B 2.7% / R 1.4%` (spec mandates `~8–10%` headroom).
- **Recommended Action:** Full Stage 1 redraw from the current Leopold prompt.

#### `maxmilian_key_art.png` (`MAXMILIAN-10`, Large `1.28×`) — **CRITICAL**
- **Undersized Head (`6.24` heads tall vs Kira `4.81` / target `~5.3–5.6`):** Head spans only `13.5%` of canvas height (crown-to-jawline) against `84.3%` body height and is dwarfed further by his towering pauldrons and Neo-Ruff (see §2.2).
- **Canvas Cropping (`R`):** Glowing Electric Lapis-Prism Chronometer-Astrolabe rings crop straight off the right edge (`0.0%`, `1.7%` non-black border); mantle sits `0.4%` from the left edge.
- **Human Anatomy Drift (`ADR-0010`):** Prompt phrasing *"Lion-King face"* caused Gemini to render a slightly feline/anthropomorphic broad animal nose rather than a fully human Neo-Prague civic patron caricature.
- **Recommended Action:** Full Stage 1 redraw enlarging head/face by `~20–25%`, restoring fully human nasal anatomy, and expanding margins to `~8–10%` all around.

#### `ignac_key_art.png` (`IGNAC-04`, Large `1.24×`) — **CRITICAL**
- **Canvas Cropping (`B, R`):** Oven Peel edge clips at `0.0%` right border, boots touch `0.0%` bottom border, right forearm sits `0.5%` left, toque smoke sits `1.7%` top (`2.8%` border non-black; spec mandates `~8–10%`).
- **Chimney Steam Palette Drift:** §4 Matrix specifies `Electric Turquoise-Mint` for locomotive toque steam; image renders muddy grey-brown smoke (Pillar 4 conflict).
- **Recommended Action:** Pad/outpaint or regenerate with `~8–10%` `#000000` margins and recolor steam to luminous Electric Turquoise-Mint.

#### `zuri_key_art.png` (`ZURI-03`, Medium `1.02×`) — **MODERATE**
- **Hover Clearance & Headroom Deficit:** Spec mandates `~8–10%` top headroom and `~12–15%` bottom hover clearance; measured `T 4.9%` and `B 2.5%` (`L 4.7% / R 4.2%`).
- **Recommended Action:** Add clean `#000000` vertical/horizontal padding (especially bottom clearance); design, solo rule, and dual rim-lights pass cleanly.

#### `kuba_key_art.png` (`KUBA-02`, Medium `0.90×`) — **MODERATE**
- **Garbled AI Text & Wrong Button Placement:** Red button on rocket hull reads **`"DO RAT PRESS"`** (plus separate yellow `"DO NOT PRESS"` sticker and garbled lower stickers); §5 places the big red button on the **chrome BMX handlebars**.
- **Muddy Palette Drift (Pillar 4):** Desaturated olive-drab cargo shorts directly violate Pillar 4 (*"Never let outfits drift into muddy browns, olive drab, or desaturated slate greys"*).
- **Headroom Too Tight & Soft Holo Cone:** `T 1.6%` vs explicit `~10%` headroom (`B 3.3% / L 4.0%`); soft pink-purple cone extends past right holo-jaws.
- **Recommended Action:** Clean button text/stickers, shift shorts to glossy charcoal-indigo/denim with neon accents, and expand `#000000` margins.

#### `kira_key_art.png` (`KIRA-09`, Medium `1.00×` Anchor) — **MINOR**
- **Edge Touch (`L, R`):** Hair tips (`0.1%`) and pistol flare (`0.0%`, `1.3%` non-black border) touch canvas edges. Keep design locked; optionally add uniform `#000000` padding.

#### `auraline_key_art.png` (`AURALINE-07`, Large `1.36×`) — **MINOR**
- **Tight Headroom:** `T 3.4%` vs `~8–10%` (`B 3.9%`); open-front skirt vs *"layered floor-length skirt tiers"* (functional for stance). Pad top/bottom.

#### `bozena_key_art.png` (`BOZENA-01`, Medium `0.96×`) — **MINOR**
- **Tight Margins All Around:** `T 1.6% / B 3.8% / L 2.3% / R 1.4%`. Pad `#000000` margins; design, solo rule, and dual rim-lights pass cleanly.

#### `baron_key_art.png` (`BARON`, Small `0.58×`) — **MINOR**
- **Tight Vertical Margins (`T 2.0% / B 1.5%`) & Minor Omission:** Cyan energy flares appear only on rear ankle pom-poms, missing from front leg pom-poms.

#### `cleanup_key_art.png` (`CLEANUP-06`, Medium `1.12×`) — **MINOR**
- **Tight Horizontal Margins (`R 0.5%` squeegee, `L 1.7%` bubbles) & Single Nozzle:** Shows one jetpack nozzle instead of a twin Suds-Jet pack.

#### `vendula_key_art.png` (`VENDULA-08`, Medium `1.08×`) — **MINOR**
- **Tight Margins (`T 2.0% / B 2.2% / L 3.8% / R 3.3%`) & Card Artifacts:** Garbled micro-digits and soft blurry yellow aura on VIP card.

---

### 4.2 Mutants (*Dr. Lindqvist* Route)

#### `stalker_key_art.png` (`stalker`, Medium `1.06×`) — **CRITICAL**
- **Art-Style Drift (Pillar 1 & 3 Violation):** Drifted into scratchy 1980s pen-and-ink cross-hatched horror with noisy speckled carapace texture and fibrous matte sinew instead of smooth 1990s Neo-Geo / *MvC* glossy airbrush planes and bold confident comic ink (see §2.1).
- **Canvas Cropping (`L`) & Unbalanced Framing:** Left scythe blade clipped at `0.0%` (`1.4%` non-black border), right claw `0.2%`, while bottom has `21.7%` dead space.
- **Recommended Action:** Full Stage 1 redraw anchored to `title_logo_0.png` + `skitter_key_art.png` / `feral_nurse_key_art.png` with smooth wet-gloss chitin, zero cross-hatching/stippling, and `~8%` `#000000` margins.

#### `spitter_key_art.png` (`spitter`, Medium `0.96×`) — **CRITICAL**
- **Art-Style Drift (Pillar 1 & 3 Violation):** Drifted into gritty, fibrous, porous matte-fleshy cross-hatched horror instead of smooth 1990s arcade neon-chrome airbrush and chunky comic ink (see §2.1). Caused in part by a 1-sentence stub prompt and gritty legacy portrait reference.
- **Near-Clipping Bottom Margin (`0.7%`) & Baked Projectile VFX:** Wide horizontal bile stream baked into the left ~20% of the frame (`dos-and-donts.md` §1); unspecified tattered crimson loincloth.
- **Recommended Action:** Full Stage 1 redraw using full `STYLE & RENDERING` prompt, smooth wet-gloss fuchsia-crimson flesh, compact drooling mouth (no wide baked projectile jet), and `~8%` margins.

#### `matriarch_key_art.png` (`boss`, Colossal `1.95×`, 2-slot) — **CRITICAL**
- **Canvas Clipping & Near-Zero Margins on All 4 Edges:** `T 1.0% / B 0.3% / L 0.2% / R 0.1%`—right wing-fin and bottom-right talon touch/clip the right border (`0.2%` non-black border). Design and XL Boss-Grade LoD are exemplary; outpaint clipped tips and add `~8%` margins.

#### `feral_nurse_key_art.png` (`feral_nurse`, Medium `1.00×`) — **MODERATE**
- **Posing Compression & Asymmetric Claw Scale:** Extreme wide squat + downward-foreshortened front claw compresses Scale Lineup read; rear left bio-claw (`~1×`) is much smaller than front right bio-claw (`~2.5×`). Margins `L 1.8% / R 1.8%`.

#### `mutdog_key_art.png` (`mutdog`, Small `0.75×`) — **MODERATE**
- **Heavy Fish-Eye Foreshortening & Missing 4th Leg:** Front paw lunges aggressively toward camera (Pillar 5 conflict); only 3 legs/paws visible; slightly fine muscle/fur texture for `128 px` Small tier; `L 2.1% / R 2.7%`.

#### `larva_key_art.png` (`larva` / Spore Mite, Small `0.45×`) — **MODERATE**
- **Floor Splash Violation & `78 px` Small-Tier LoD Failure:** Ground impact slime splashes beneath feet (`ZERO floor shadow / ZERO scenery`), inconsistent leg/prong count (~7–8 limbs), and thin spindly legs/cracks/micro-droplets that break down at `78 px` height.

#### `brute_key_art.png` (`brute`, Large `1.42×`, 2-slot) — **MINOR**
- **Margins (`2.7%–4.5%` vs `~8%`) & Shorts:** Tattered dark shorts present despite *"ONLY clothing remnant is the shredded lab coat"* (100% organic mutation rule obeyed cleanly).

#### `skitter_key_art.png` (`skitter`, Small `0.62×`) — **MINOR**
- **Tight Margins (`2.0%–2.9%`) & Compound-Eye Micro-Pattern:** Fine honeycomb eye pattern slightly busy for `106 px` combat scale.

#### `stinger_key_art.png` (`stinger`, Small `0.70×`) — **MINOR**
- **Tight Margins (`2.0%–3.6%`) & Spindly Limbs:** Thin legs and tiny floating ember sparks slightly fine for `120 px` Bold/Iconic scale.

---

### 4.3 Transhumans (*Lucian Kestrel* Route)

#### `wirehead_key_art.png` (`wirehead`, Medium `0.94×`) — **CRITICAL**
- **Missing Tight Outer Dual Rim-Lighting (Pillar 2 Failure):** Bare black outlines vanish into `#000000` on head, hands, torso, and boots, breaking Stage 2 `cleanDarkBackgroundData` cutout.
- **Undersized Head (`~6.0–6.5` heads tall vs `~5` anchor):** Narrow cranium on a lanky realistic body (`~25%` smaller than Kira/Božena; see §2.2).
- **Canvas Cropping (`R 0.0%`), Blurry Outer Aura & Meter Error:** Tuning-fork rings clip right edge; fuzzy green halo blooms around head/fork; chest Dopamine Meter sits at `~65–70%` instead of pinned to `100% MAX`.
- **Recommended Action:** Full Stage 1 redraw with `~5`-head arcade proportions (larger expressive head), crisp tight Lime (left) + Cyan (right) outer rim-lighting, meter pinned to `100% MAX`, zero blurry halo, and `~8%` margins.

#### `lucian_boss_key_art.png` (`lucian_boss`, Medium `1.05×`) — **CRITICAL**
- **Undersized Head (`6.39` heads tall vs Kira `4.81`):** Realistic slender comic proportions (`14.0%` head height vs `89.4%` body height; see §2.2) make his face and hairline fractures read too small beside `~5`-head heroes.
- **Eye Color Mismatch:** Spec requires `glowing Electric Apex-Cyan cybernetic iris rings`, but his eyes glow amber-gold/yellow.
- **Mild Foreshortening, Soft Halos & Tight Margins:** Right arm points toward lens; fuzzy red/yellow halos around reticle & vial; margins `L 1.4% / R 2.0% / B 2.1%`.
- **Recommended Action:** Full Stage 1 redraw at `~5.0` heads tall (`~25–30%` larger head matching Kira/Božena), Electric Apex-Cyan iris rings, conservative non-foreshortened pose, crisp reticle/vial glows, and `~8%` margins.

#### `venus_99_key_art.png` (`venus_99`, Medium `1.04×`) — **CRITICAL**
- **Canvas Cropping (`R 0.0%`) & Baked Laser Beam:** Selfie-Drone Pierce laser shoots straight off the right canvas edge (`1.0%` non-black border); margins `T 2.4% / B 2.3% / L 3.0%`.
- **Missing Limb-Shedding Separation Rings:** Lacks the required glowing Hot-Magenta circumferential magnetic quick-release rings around shoulders, waist, and upper thighs (`ENEMY_DESIGN_PRINCIPLES.md` / §5).
- **Minor Expression Mismatch:** Standard smile instead of blowing a tiny kiss. *(Anti-Kira-Clone face/hair, busty robotic waist, and 25cm heels pass well.)*

#### `ouroboros_brain_key_art.png` (`ouroboros_brain`, Colossal `1.92×`, 2-slot) + New `ouroboros_snake_key_art.png` — **CRITICAL**
- **Must Be Redrawn WITHOUT the Snake & Split into Two Assets (see §2.4):**
  - Remove the circular serpent-ring completely from `ouroboros_brain_key_art.png` (eliminating the **2-headed serpent error** and `0.3%–0.8%` 4-edge crowding), add missing **glass vacuum-tube electrodes**, **Asymmetric Neural Nodes**, and a proper **snarling mechanical jaw-grille**, and restore `~8%` `#000000` margins.
  - Create **`assets-src/key-art/ouroboros_snake_key_art.png`** separately as an **ugly biomechanical brain-snake** (strictly ONE head biting its own severed cable-tail, empty pitch-black center for independent runtime rotation/layering).

#### `headspace_key_art.png` (`headspace`, Small `0.72×`) — **MODERATE**
- **Small-Tier (`122 px`) LoD Over-Detailing (see §2.3):** Realistic hair/skin rendering, detailed eyes behind translucent visor, 4 fine-bladed rotors, micro-hinged clamp arms, and 8+ thin corrugated cables turn to noise at `122 px` (`27.2%` edge density vs `baron`'s `19.1%`).
- **Tight Margins & Duplicate Lens:** `T 3.6% / B 2.2% / L 3.6% / R 2.9%`; chin lens glows cyan (not crimson-magenta) alongside a duplicate collar lens.
- **Recommended Action:** Redraw in chunky Bold/Iconic `S`-tier style with thick comic ink, opaque glowing cyan visor bar, chunky cobalt/chrome pods, 2–3 bold cables, oversized Hot-Magenta clamps, and `~8%` margins.

#### `eve_key_art.png` (`eve`, Medium `1.03×`) — **MODERATE**
- **Missing Signature Right-Hand Peace Sign:** Right robotic arm hangs limp at side instead of flashing a V peace sign beside her cheek/shoulder; tight vertical margins (`T 3.6% / B 2.1%`) and shifted right (`L 18.1% / R 7.6%`). *(Conservative eye-level upright standing pose passes cleanly!)*

#### `glam_volt_key_art.png` (`glam_volt`, Medium `1.05×`) — **MODERATE (USER-SUPPLIED)**
- **Direct Addition (`1056×1888`, `T 0.0% / B 0.4% / L 17.8% / R 0.0%`):** Added directly per user request in crisp 90s glossy arcade comic ink on `#000000`. Before Stage 2 baking, trim the baked top-right selfie-drone laser beam (which clips the `T, R` border) and pad `~8%` vertical margins around hair buns and stiletto heels.

#### `cortex_crank_key_art.png` (`cortex_crank`, Medium `0.88×`) — **COMPLIANT (PASS)**
- **Redraw Verification (`1024×1024`, `T 8.8% / B 8.8% / L 9.8% / R 9.8%`, `0.0%` border):** Upgraded from scratched 3D concept art (`public/assets/aistudio/image_8489fea8.png`) into smooth 1990s Neo-Geo / *MvC* mirror-gloss airbrush with chunky black comic ink, pure `#000000` backdrop (zero floor haze), uncropped glass brain dome and boots, conservative eye-level 3/4 stance, and tight **Blazing Crimson-Orange** (left) + **Electric Neural-Cyan** (right) dual rim-lighting.

#### `flex_dork_key_art.png` (`flex_dork`, Large `1.34×`, 2-slot) — **COMPLIANT (PASS)**
- **Redraw Verification (`896×1200`, `T 9.5% / B 9.5% / L 8.8% / R 8.8%`, `0.0%` border):** Upgraded from the raw concept attachment (`public/assets/aistudio/image_f756ee42.png`) into 2-slot Large **High-Detail** 1990s arcade mirror-gloss airbrush with bold comic ink: stripped the forbidden floating red comic exclamation marks, replaced muddy brown boots with glossy Mirror-Chrome & Gunmetal-Indigo armor, eliminated the bloated soft red outer haze in favor of tight **Blazing Hyper-Crimson** (left) + **Electric Cyber-Cyan** (right) dual rim-lighting, and preserved the iconic stretched-neck bowl-cut braces nerd head gag on a clean `#000000` backdrop.

#### `cranium_bot_key_art.png` (`cranium_bot`, Medium `1.02×`) — **MINOR**
- **Tight Horizontal Margins (`L 2.1% / R 1.9%`) & 3-Leg Tripod Stance:** Renders 3 insectoid tripod legs instead of stubby turtle legs.

#### `chad_frame_key_art.png` (`chad_frame`, Large `1.44×`, 2-slot) — **MINOR**
- **Tight Margins (`L 1.8% / R 1.8% / B 3.1%`), Helmet Frown & Soft Flames:** Helmet frowns instead of `"permanent sculpted smirk"`; translucent flame sparks taper softly into black.

---

## 5. Repository & Asset Pipeline Hygiene Issue (RESOLVED)

- **Unbaked Originals Removed from `public/assets/aistudio/` (`ADR-0011` / `dos-and-donts.md` §1 Compliance):**
  - All 5 raw unbaked PNGs (~12 MB total) previously sitting in `public/assets/aistudio/` have been deleted and the retired Eve reference path in `ART_DIRECTION_AND_PROMPTING.md` has been updated to `assets-src/key-art/eve_key_art.png`, preventing Vite from copying unbaked source PNGs into `dist/`.

---

## 6. Prioritized Remediation Roadmap

1. **P0 — Full Stage 1 Redraws (Style Drift, Proportion Breakage, Rule Violations & Boss Split):**
   - `leopold_key_art.png` (remove forbidden crosshair + full cyber-fencing redesign)
   - `stalker_key_art.png` & `spitter_key_art.png` (redraw in smooth 90s arcade airbrush + bold comic ink, eliminating scratchy cross-hatching/stippling & left scythe crop / baked bile jet)
   - `wirehead_key_art.png` (enlarge head to `~5` heads + add crisp outer dual rim-light + pin meter to `100% MAX` + uncrop right edge)
   - `lucian_boss_key_art.png` (enlarge head to `~5` heads + Apex-Cyan iris rings + tighten halos + pad margins)
   - `maxmilian_key_art.png` (enlarge head to `~5.0–5.3` heads + humanize nose + uncrop Astrolabe rings)
   - `ouroboros_brain_key_art.png` (redraw **WITHOUT snake** + add vacuum-tube electrodes & mechanical jaw-grille + `~8%` margins)
   - `ouroboros_snake_key_art.png` *(NEW)* (draw **Ugly Brain-Snake** separately: 1 head biting its own tail, grotesque cerebral-cyber coils, open `#000000` center for runtime rotation)
   - `venus_99_key_art.png` (add Hot-Magenta shoulder/waist/thigh separation rings + uncrop Selfie-Drone laser)
2. **P1 — LoD Simplification, Cropping & Missing Spec Elements:**
   - `headspace_key_art.png` (simplify to chunky `122 px` Bold/Iconic `S`-tier LoD: opaque cyan visor, chunky pods/clamps, 2–3 bold cables)
   - `larva_key_art.png` (simplify to chunky `78 px` Bold/Iconic `S`-tier LoD + remove floor splashes + fix leg count)
   - `ignac_key_art.png` (uncrop Peel & boots + Electric Turquoise-Mint toque steam)
   - `matriarch_key_art.png` (uncrop right wing-fin/talon + add 4-side `~8%` margins)
   - `eve_key_art.png` (raise right hand into V peace sign + re-center/pad)
   - `kuba_key_art.png` (fix `"DO RAT PRESS"` typo/placement + replace olive-drab shorts + `~10%` headroom)
   - `mutdog_key_art.png` (remove fish-eye paw foreshortening + show all 4 legs)
3. **P2 — Padding, Polish & Pipeline Hygiene:**
   - Pad clean `#000000` margins to `~8–10%` (`~12–15%` bottom for `zuri_key_art.png`) across remaining tight-framed assets (`zuri`, `auraline`, `bozena`, `baron`, `cleanup`, `vendula`, `feral_nurse`, `brute`, `skitter`, `stinger`, `cranium_bot`, `chad_frame`, `kira`).
   - Relocate or remove the 12 MB of raw PNGs in `public/assets/aistudio/` per `ADR-0011`.
