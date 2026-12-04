# NEON BREACH — Art Direction & Gemini Prompting Playbook

> **Canonical Vocabulary & Decisions**: [GLOSSARY.md](../../GLOSSARY.md) · [ADR-0009](../adr/0009-light-in-chrome-solarpunk-theme-and-hearth-split.md) · [ADR-0011](../adr/0011-universal-build-time-sprite-baking.md) · [ADR-0012](../adr/0012-two-paradigm-animation-architecture-and-tier-a-mutant-convergence.md)
> **Animation Guidelines**: [Animation Do's & Don'ts](./animation/dos-and-donts.md) · [Hero Playbook](./animation/hero-animation-playbook.md) · [Mutant Playbook](./animation/mutant-animation-playbook.md)

This playbook is the canonical visual and prompting standard for generating **Hero Key-Art**, combat sprite sheets, portraits, and Mutant assets in Neon Breach using Gemini image generation.

---

## 1. Visual North Star: Arcade Neon-Chrome Airbrush

Our visual benchmark is the **Title Emblem** ([`title_logo_0.png`](../../assets-src/title/title_logo_0.png) and [`title_logo_4.png`](../../assets-src/title/title_logo_4.png)). Every Hero, Mutant, and portrait must look like it was pulled from the same high-voltage 1990s Neo-Geo / *Marvel vs. Capcom* arcade cabinet art.

### Six Non-Negotiable Style Pillars

1. **Deep Crushed Shadows + High-Gloss Speculars**: Surfaces must never look chalky or flat. Armor, chrome, enamel, patent leather, and chitin need deep near-black shadow troughs contrasted against razor-sharp white/neon specular highlights.
2. **Mandatory Dual-Color Neon Rim Lighting**: Every character silhouette is carved out of darkness by intense, contrasting rim lights on opposite edges (e.g., Electric Cyan on the left, Hot Gold or Magenta on the right). For **Hero Key-Art**, use tight, crisp dual-color rim lighting hugging the outer ink outline (no bloated blurry outer aura); for **combat sprite sheets**, use crisp black outer ink with internal/tight neon rim highlights so all Heroes match Kira immediately on stage.
3. **Bold 90s Arcade Comic Ink Outlines + Airbrushed Gradients**: Heavy, confident black ink linework paired with smooth, hyper-saturated airbrush color transitions—especially in hair, plasma weapons, and armor bevels.
4. **Jewel & Neon Palette Purity**: Use rich jewel tones (royal emerald, crimson, cobalt, liquid gold) electrified by pure neon accents (cyan, hot magenta, acid lime, solar amber). Never let outfits drift into muddy browns, olive drab, or desaturated slate greys.
5. **Over-the-Top 90s Neo-Geo / *Marvel vs. Capcom* Arcade Caricature & Special-Feature Framing (Expressive Design, Conservative Proportion-Readable Posing)**: Every Hero, Mutant, and Transhuman MUST have an **expressive, over-the-top 90s arcade caricature design**—anchored by an absurd, instantly readable silhouette gimmick, exaggerated anatomical/gear features, and expressive facial attitude (e.g., Auraline's `2.5×` rococo pouf, Božena's holo-armored poodle on a leash, Leopold's stilt-legged Opera Top Hat fencer, Ignác's walking pot-belly cast-iron hearth-kiln & chimney-toque, Eve's exposed brain-afro & absurdly endowed chrome-cupped cyborg physique). Grounded, polite, or generic sci-fi trooper designs are explicitly banned. **HOWEVER, while the character/monster design itself must be expressive and over-the-top, Stage 1 Key-Art posing and camera perspective MUST remain conservative** (a grounded, neutral eye-level standing or upright 3/4 stance with zero extreme camera foreshortening, zero high-angle selfie/fish-eye distortion, and zero limb-hiding contortions) so the illustration gives an unmistakable, true read of the character's head-to-body (`~5 heads tall`), torso, hip, and limb proportions. *(Anti-Pattern Warning: The original high-angle foreshortened selfie pose for **Eve**—where a huge foreshortened arm/phone lunged toward an overhead lens while her lower legs shrank away in perspective—is a **bad example that must never be followed**.)* Standardize Hero Key-Art and combat sprites on **~5 heads tall** sole-to-crown stylized arcade proportions (matching [`kira_key_art.png`](../../assets-src/key-art/kira_key_art.png) and [`kira_sheet_a.png`](../../assets-src/heroes/kira_sheet_a.png))—or deliberate caricature extremes like Leopold's `~6–6.5` heads and Ignác's stout `~4.5–4.8` heads—with bold, readable shapes. **Be sensitive to each character's signature vertical/horizontal special features** and actively reserve canvas composition and orientation space for them rather than squashing or cropping them to fit a standard frame.
6. **Size-Scaled Level of Detail (LoD) Discipline**: Key-Art detail density MUST scale proportionally with the character or monster's intended combat size—never apply a uniform "ultra-simplified" rule to colossal bosses or pack noisy micro-detail onto tiny swarm critters. Small units (`75–130 px` on stage) rely on thick ink and 2–3 bold iconic shapes; Medium combatants (`150–198 px`) match Kira's `1.00×` arcade standard; Large heavyweights (`204–255 px`) earn layered armor bevels, gauges, and fractured organic strata; and Colossal bosses (`320+ px`, 2+ slots) demand monumental boss-grade intricacy (multi-tier chitin strata, translucent bioluminescent sacs, internal veins, and multi-stage specular falloffs).

---

## 2. Anti-Blandness Diagnosis & Banned Prompt Triggers

### Why Text-Only `4×4` Sheets on White/Green Look Boring

Generating a `4×4` sprite grid directly from text on a pure white (`#FFFFFF`) or flat chroma-green (`#00D856`) background triggers three failure modes in Gemini:

- **White-Paper Lighting Trap**: White backgrounds force Gemini into soft, even "tabletop RPG token" or "character turnaround" lighting—killing specular bloom, crushing contrast, and turning chrome into dull grey.
- **Grid Conservatism**: Asking for 16 poses at once pressures the model to keep every pose stiffly upright and polite to avoid cell overlap.
- **Style Drift**: Without an attached style reference, Gemini defaults to generic fantasy/sci-fi illustration instead of Neon Breach's specific arcade neon-chrome airbrush look.

### Banned Prompt Words & Enemy Silhouette Bans

Never use these phrases in Neon Breach art prompts—they actively pull Gemini toward bland, desaturated output or generic fantasy clichés:

- `concept art`, `character turnaround`, `reference sheet`, `model sheet`
- `matte`, `muted`, `earthy`, `pastel`, `realistic`, `photorealistic`, `gritty`
- `tabletop RPG`, `D&D`, `neutral studio lighting`, `soft diffused lighting`, `even lighting`
- `white background` (unless explicitly required for an isolated cutout edge case)
- **Avoid Devil Horns for Enemies (`devil horns`, `demon horns`)**: Never give Mutants or Transhumans generic devil/demon horns. Use authentic sci-fi / bio-mutation silhouettes instead (insectoid antennae, angler-lure stalks, dorsal chitin ridges/spurs, spore blisters, or external cybernetic hardware).

---

## 3. Canonical 2-Stage Reference-Anchored Workflow

All new characters and major visual overhauls follow a strict two-stage pipeline.

### Stage 1: **Hero Key-Art** (Style & Silhouette Lock)

1. **Attach Style & Proportion References (Strict Anti-Kira-Clone Rule)**: Attach [`assets-src/title/title_logo_0.png`](../../assets-src/title/title_logo_0.png) (and optionally [`title_logo_4.png`](../../assets-src/title/title_logo_4.png)) as the **Rendering & Gloss Reference**, AND attach [`assets-src/key-art/kira_key_art.png`](../../assets-src/key-art/kira_key_art.png) (or another locked character key-art such as `bozena_key_art.png`) strictly for **general 1990s arcade art style, comic ink line weight, ~5-head proportion baseline, and tight dual rim-lighting**. **CRITICAL ANTI-KIRA-CLONE INVARIANT: No other character—Hero, Companion, Mutant, or Transhuman—may ever copy Kira's exact facial features, jawline, high undercut ponytail, swept bangs, visor, or biker-jacket silhouette.** Every prompt attaching `kira_key_art.png` MUST explicitly forbid copying Kira's face, hairstyle, and costume features (or swap in `bozena_key_art.png` as the ink-weight reference if Gemini drifts toward cloning Kira's ponytail/face).
2. **Generate Single Master Illustration (Conservative Proportion-Readable Pose & Special-Feature Composition)**: Generate one full-body master illustration on a **solid pitch-black `#000000`** background with mandatory dual neon rim lighting. **CRITICAL POSING RULE — EXPRESSIVE DESIGN, CONSERVATIVE POSE**: Keep the character/monster design and facial expression over-the-top, but use a **conservative, grounded, eye-level upright standing or natural 3/4 stance** with both feet planted on a level baseline and all limbs near the torso plane (ZERO extreme camera angles, ZERO high-angle/low-angle fish-eye perspective, and ZERO heavy limb foreshortening toward the camera). This guarantees an accurate visual read of head-to-body (`~5 heads tall`), limb, and silhouette proportions for the Scale Lineup and Stage 2 sprite derivation. **Eve's earlier high-angle foreshortened selfie pose is an explicit bad example that must not be followed**—even for a "selfie diva" character, hold the smartphone at normal chest/shoulder depth in a conservative upright 3/4 standing stance rather than thrusting a giant foreshortened arm into an overhead lens. **Be sensitive to special features**—actively budget canvas orientation and composition space for towering hair, crests, wings, or wide weapons instead of shrinking them to fit standard framing. For Auraline, compose her ~5-head body in the **lower ~50–55%** of a tall `9:16` vertical canvas, reserving the **upper ~35–40%** for her towering rococo pouf plus **~8–10%** clean `#000000` headroom at the top.
3. **Iterate Until 1:1 Match**: Do not proceed to sprite sheets until the **Hero Key-Art** matches the Title Emblem's gloss, line weight, contrast, and attitude.
4. **Lock & Store**: Save the approved master illustration to `assets-src/key-art/<character>_key_art.png`. *(All 5 live Heroes, Baron, all 5 planned Heroes—`ignac`, `kuba`, `cleanup`, `vendula`, `maxmilian`—all 9 Mutants—`feral_nurse`, `brute`, `mutdog`, `stalker`, `spitter`, `skitter`, `larva`, `stinger`, `matriarch`—and all 12 Transhuman forms—`wirehead`, `headspace`, `venus_99`, `eve`, `glam_volt`, `cortex_crank`, `cranium_bot`, `flex_dork`, `chad_frame`, `lucian_boss`, `ouroboros_brain`, `ouroboros_snake`—now have locked Stage 1 Key-Art under `assets-src/key-art/` following this exact chunky comic ink and pitch-black dual-rim pipeline.)*

### Stage 2: Combat Sprite Sheets (`4×4` + `2×2` Splicing)

1. **Attach Locked Key-Art**: Attach `assets-src/key-art/<character>_key_art.png` as the primary **Character + Style Reference**.
2. **Default Backdrop — Pitch-Black `#000000` + Neon Rim-Light**: Generate sheets on solid `#000000` with bright neon rim-lighting tracing the entire outer silhouette so `cleanDarkBackgroundData` in [`scripts/bakeSprites.ts`](../../scripts/bakeSprites.ts) cleanly separates dark comic outlines without eating into the character.
3. **Fallback Backdrop — `#00D856` Chroma-Green**: Reserve `#00D856` (`cleanChromaGreenData`) strictly for characters with non-glowing dark outer silhouettes or bright white garments (`Feral Nurse`), and explicitly demand **dark-stage arcade speculars + zero green color spill** so the green screen never flattens lighting.
4. **Animation & Baking Invariants** (see [`dos-and-donts.md`](./animation/dos-and-donts.md)):
   - Keep pose heights consistent within continuous loops (`Δh <= 8px` for idle breathing).
   - **Bigger Cells for Over-the-Top Caricatures & Body-Span Scaling**: **Do not be afraid to use bigger sprite frames/cells and fewer cells per sheet** (`4×2` `300×448`, `3×2`, or `2×2` `512×512` across additional sheets instead of cramped `4×4` `256×256` grids) whenever a Hero's over-the-top 90s arcade caricature silhouette, oversized props/rigs (such as Auraline's `2.5×` rococo pouf, Leopold's towering top-hat lunges, or Ignác's wide Pot-Belly Hearth-Kiln & Oven Peel swings), or wild explosive action poses need extra space. Calibrate runtime scale to **sole-to-crown / sole-to-eye body span** so core body scale stays consistent across the roster while signature caricatures and dramatic motion read at full impact.
   - Never bake wide horizontal beams or transient VFX into character cells (render beams/halos at runtime via `projectSpriteLandmarkToStage`).
   - Use **`2×2` heroic keyframe splicing** for extreme signature poses (e.g., `F11` Surge Blast / Artillery Roar) instead of forcing extreme recoil into a cramped `4×4` generation.

---

## 3.5. Canonical 4-Tier Size & Level-of-Detail (LoD) Standard (vs. Kira `1.00×`)

All Heroes, Companions, and Mutants are classified into **four combat size tiers** anchored to **Kira (`1.00×` = `170 px` stage height / `1.70 m`)** and inspected side-by-side in DevLab's **Stage 1 Key-Art Vault → Scale Lineup**. Key-Art ink thickness, internal surface layering, and material storytelling MUST match the unit's tier:

| Size Tier | Code | Scale vs. Kira | Combat Height & Footprint | Key-Art LoD Target | Ink & Detail Rules (Prompt Directive) | Roster Examples |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Small** | `S` | `0.45× – 0.75×` | `75 – 130 px` (`0.75 – 1.28 m`, 1 slot) | **Bold / Iconic** | Thick, punchy outer ink (`~3.5–4.5%` silhouette width), minimal micro-texture, 2–3 high-contrast focal landmarks (glowing eyes, blisters, exo-jaws) so sprites stay crisp at compact scale without noisy speckle. | Spore Mite (`0.45×`), Baron (`0.58×`), Cobalt Skitter (`0.62×`), Pyre Stinger (`0.70×`), Headspace (`0.72×`), Rabid MutDog (`0.75×`) |
| **Medium** | `M` | `0.85× – 1.15×` | `150 – 198 px` (`1.55 – 1.92 m`, 1 slot) | **Arcade Standard** | Match `kira_key_art.png` comic ink weight and expressive arcade face scale; clean secondary costume/anatomy landmarks (belts, holo-decks, claws, bandages) and crisp specular planes without microscopic filigree. | Cortex-Crank (`0.88×`), Kuba (`0.90×`), Wirehead (`0.94×`), Božena (`0.96×`), Bile Spitter (`0.96×`), **Kira (`1.00×` Anchor)**, Feral Nurse (`1.00×`), Zuri (`1.02×`), Cranium-Bot (`1.02×`), Eve (`1.03×`), Venus-99 (`1.04×`), Glam-Volt (`1.05×`), Lucian Kestrel (`1.05×`), Chitin Stalker (`1.06×`), Vendula (`1.08×`), Captain CleanUp (`1.12×`) |
| **Large** | `L` | `1.20× – 1.50×` | `204 – 255 px` (`2.10 – 2.45 m`, 1–2 slots) | **High Detail** | Reward `~1.6×–2.2×` larger screen area with noticeably richer craft: layered armor bevels, rivets, pressure gauges, medallions, multi-layered organic bone/chitin fractures, sinew striations, and glowing seams—while preserving a bold outer silhouette. | Leopold (`1.22×`), Ignác (`1.24×`), Maxmilián (`1.28×`), Flex-Dork (`1.34×`, 2-slot), Auraline (`1.36×`), Carapace Brute (`1.42×`, 2-slot), Chad-Frame (`1.44×`, 2-slot) |
| **Colossal** | `XL` | `1.85×+` | `320+ px` (`3.35+ m`, 2+ slots) | **Boss-Grade Intricate** | Reserve maximum monumental density for apex bosses: overlapping chitin strata, finer internal sub-linework inside bold primary outer ink, secondary sensory appendages, translucent bioluminescent egg-sacs with internal glowing organ veins, razor wing-fin serrations, and nuanced multi-stage specular falloffs. | The Ouroboros Brain (`1.92×`, 2-slot Stage 12 Phase 2 Boss), The Ouroboros Brain-Snake (`1.92×`, Phase 2 Orbital Ring), Xenomorph Matriarch (`1.95×`, 2-slot Stage 12 Boss) |

> **Rule of Thumb for Future Redraws**: Whenever redrawing or creating a `Large` or `Colossal` monster, explicitly drop generic `"simplified shapes"` wording in favor of the tier's **High Detail** or **Boss-Grade Intricate** directive above; conversely, for `Small` swarm units, actively suppress fine hatchwork and micro-clutter so they read cleanly at `78–128 px`.

---

## 4. Roster Signature Palette & Silhouette Matrix

| Character | Silhouette & Gear Hook | Primary Surface Palette | Neon Accent & Energy | Mandatory Dual Rim-Light |
| :--- | :--- | :--- | :--- | :--- |
| **Kira (`KIRA-09`)** | Cropped biker jacket, glowing LED visor/goggles, voluminous undercut ponytail, compact plasma pistol | Crimson-red leather, pitch-black tactical pants, chrome buckles | Hot Magenta-to-Electric-Cyan hair, Violet-Pink plasma | **Electric Cyan** + **Hot Magenta** |
| **Auraline (`AURALINE-07`)** | **~5 heads tall** sole-to-crown body in lower ~50–55% of `9:16` frame + expressive **baroque/rococo long dress** with **chunky, simplified cyber holo-plating** (sculpted pauldrons, **cinched V-pointed ornamental armored slim corset** with cyan plasma-cable lacing, wide panniers, bold glowing cyan holo-lace motifs, **exaggerated caricature high rococo pouf** ~2.5× face height filling upper ~35–40% with holo-plumes & solar-reactor crest, oversized rail-cannon) | Glossy **Royal Emerald-Chrome** + **Liquid Gold** bold embossed plating | **Electric Cyan** bold holo-filigree, plasma corset lacing, Reactor Core vents & cannon coils, **Golden-Blonde** glowing hair | **Electric Cyan** + **Hot Liquid Gold** |
| **Zuri (`ZURI-03`)** | Curvy, full-figured, **generously endowed** **~5 heads tall** arcade scale matching Kira + **restorative legless 4-pod hover-thruster rig** (heavy obsidian/gold/indigo jet pods below hips, no lower legs/boots), **sculpted high Afrofuturist twin braided Afro-puffs / geometric crown-locs** with gold cuffs & glowing solar-gold tech beads, **chunky oversized round geek smart-glasses with flip-down holo-magnifier lens**, gold hoops, **Afrofuturist tribal golden-black geometric bicep tattoo** (right upper arm), **high-collared asymmetrical Deep Royal Indigo/Obsidian solar-engineer tunic** with bold simplified gold/amber Kente shoulder panels, brass utility tool-bandolier (micro-tools/calibration stylus), ankh diagnostic pouch, **oversized high-contrast Solar Gold on Obsidian Africa-emblem belt medallion**, and **chunky wrist-mounted holographic command deck** projecting floating solar-amber geometric telemetry schematics (solo, no Tri-Drones); airborne `9:16` framing with generous bottom plume clearance. **Tri-Drones (`zuri_drones_sheet.png`)**: unified **Deep Royal Indigo & Obsidian + Solar Gold** chassis with high-contrast Africa badge and smooth Kira-weight comic ink, color-coded by role: **Aegis Walker (`Defense` = Electric Cyan)**, **Med-Rotor (`TECH` = Emerald-Mint Green)**, **Solar Hawk (`Attack` = Fiery Crimson-Red)** | **Deep Royal Indigo & Glossy Obsidian** armor/tunic & drone hulls, **Solar Gold** trim, **Warm Amber/Terracotta** bold Kente accents (zero crimson-red overlap on Zuri herself) | **Solar-Amber** floating geometric holo-HUD & tech beads, **Electric Blue-Violet** downward thruster plumes; Drones: **Electric Cyan** (`DEF`), **Emerald-Mint Green** (`TECH`), **Crimson-Red** (`ATK`) | **Solar Gold** + **Electric Violet** |
| **Božena (`BOZENA-01`) & Baron** | **Božena (Solo)**: Compact, wiry, ramrod-upright **~5 heads tall** arcade scale matching Kira; tight high silver-white granny bun pierced by **two glowing Solar Gold starburst inquisitor hairpins**; **gold pince-nez inquisitor spectacles** with tiny floating holo-reticle (eyes clearly visible); high-collared starched **Pearl-White & Imperial Amethyst** inquisitor cassock/mantle with chunky **Solar Gold** pauldrons, armored Inquisitorial Seal sash, chunky block-heeled tactical granny boots, reinforced holo-reticule handbag, **Telescopic Solar-Crozier** (right hand), and **Chrome Holo-Leash Reel** (left hand). **Baron (`baron_sheet_a.png`)**: Snow-white/silver-lavender continental lion-cut pedigree Standard Poodle with tiny velvet-and-gold inquisitor ribbon on his topknot, wearing an **external chrome-and-gold battle harness** projecting oversized **Electric Astral-Cyan** hard-light exo-jaws, lion-mane armor, and pom-pom boosters | **Pearl-White / Lacquered Ivory-Porcelain**, **Imperial Amethyst-Purple**, **Liquid Solar Gold** | **Solar Gold** starburst crozier & hairpins, **Electric Astral-Cyan** Baron hard-light holograms & **Holo-Leash** | **Hot Imperial Rose-Magenta** + **Liquid Solar Gold** |
| **Leopold (`LEOPOLD-05`)** | Ultra-tall, razor-thin, narrow-shouldered, wasp-waisted, stilt-legged **~6–6.5 heads tall** gentleman caricature (`~195–205 px` on stage) with **Kira/Božena-matched comic head scale**, **absurdly long curled waxed handlebar mustache**, wild cocky toothy duelist grin, **chrome-mounted glowing Tangerine smart-monocle** (strictly zero floating crosshairs/reticles), **taller flared chrome-ribbed Sapphire Opera Top Hat** with glowing Tangerine-Orange hatband & **Tangerine/Cobalt holographic feather plume**, glossy Midnight Cobalt/Royal Sapphire **billowing swallowtail coat** with **glowing Tangerine plasma-conduit seam piping & cyber-circuit lining**, **Mirror Chrome asymmetric fencing pauldron, high armored collar & armored plastron** with **Tangerine chest power-core clasp**, **armored cyber-spatted heel-booster fencing boots**, and a **chunky coil-charged chrome bell-guard hilt** projecting a crackling **Solar Tangerine-to-White-Hot Light-Saber Rapier**; `9:16` tall portrait framing with `~8–10%` headroom above hat & plume | **Glossy Midnight Cobalt-Blue / Royal Sapphire**, **Mirror Chrome-Silver**, **Blazing Tangerine-Orange** silk & cyber-lining accents | **Solar Tangerine-to-White-Hot** crackling light-saber rapier blade, **Tangerine/Cobalt** holo-plume, chest power-core, heel-thruster vents & seam piping, **Electric Cobalt-Blue** coat bevel reflections | **Blazing Tangerine-Orange** + **Electric Cobalt-Blue** |
| **Ignác (`IGNAC-04`)** | Stocky, barrel-bellied, Popeye-forearmed **~4.5–4.8 heads tall** strongman caricature wearing an external **Pot-Belly Hearth-Kiln** cast-iron & copper oven cuirass with glowing belly furnace door, tall starched white Baker's Toque with smoking brass chimney-pipe, brass Thermal Kiln-Goggles on collar (flipped down in Surge/Overdrive), glossy Deep Peacock-Teal thermal guild apron, oversized Burnished Copper induction gauntlets, and colossal two-handed **Solar-Kiln Oven Peel**; `9:16` tall portrait framing with `~8–10%` headroom above chimney-pipe | **Glossy Burnished Copper-Bronze**, **Deep Peacock-Teal / Lacquered Turquoise**, **Mirror Chrome** | **Incandescent Furnace-Amber / White-Hot** (belly furnace grate, molten sourdough cannonballs & Peel induction edge), **Electric Turquoise-Mint** (clean-nuclear gauges & locomotive toque steam) | **Electric Turquoise-Mint** + **Molten Furnace-Amber** |
| **Kuba (`KUBA-02`)** | Scrappy **11-year-old punk kid** (`~4–4.5` heads tall comic kid scale) with giant spiky **Electric-Yellow-to-Hot-Pink mohawk**, forehead goggles, glossy jet-black spiked leather vest, shocking neon-pink plaid shirt, and high-top sneakers surfing a chubby **Hazard Caution-Yellow & Black Checkerboard** **Fat Boy Hover-Rocket** with painted white shark-teeth hinged nosecone, chrome BMX handlebars, and huge translucent **Holo-Beast** jaws; wide `3×2` (`400×400`) cells | **Hazard Caution-Yellow & Black Checkerboard**, **Glossy Jet-Black** leather, **Shocking Neon-Pink**, **Mirror Chrome** | **Electric-Yellow-to-Hot-Pink** mohawk, **Laser-Cyan + Hot-Pink** translucent **Holo-Beasts**, **Turquoise-White** hover thruster plume | **Laser Caution-Yellow** + **Electric Punk-Magenta** |
| **Captain CleanUp (`CLEANUP-06`)** | Flying, absurdly triangular **~5.5 heads tall** superhero-mascot caricature with giant chiseled chin, **oversized blindingly white perfect teeth** flashing a 4-point *"DING!"* flare, glossy **Electric Soap-Aqua** domino mask, boots & billowing **Microfiber Superhero Cape**, **Glossy Crisp Bleach-White** bodysuit with Bubble-Emblem, oversized **Canary-Chrome** rubber dish-gloves, spray-bottle belt, **Suds-Jet Jetpack** under cape, **Foam-Sprayer** & **Chrome Squeegee-Lance**; wide `3×2` (`400×400`) cells | **Glossy Crisp Bleach-White**, **Electric Soap-Aqua**, **Glossy Canary-Chrome**, **Mirror Chrome** | **Iridescent Pearlescent-Aqua** soap suds & **Suds-Jet** plumes, **Pure-White** 4-point tooth & chest lens flares | **Electric Ice-Aqua** + **Sparkling Lemon-White** |
| **Vendula (`VENDULA-08`)** | Ultra-glamorous hourglass **~5.2–5.5 heads tall** caricature including **18cm Mirror-Chrome Stiletto Platforms**, tiny wasp waist, towering **Platinum-Blonde Bouffant** with giant **Champagne-Gold** hair bow, **Hot-Pink Heart-Frame Smart-Sunglasses**, bubblegum bubble, **Hot Bubblegum-Pink** patent cropped jacket & micro-miniskirt with **Snow-White** faux-marabou trim, stacks of **Designer Shopping Bags**, **Platinum VIP Card** & **Haute-Parfum Atomizer**; wide `3×2` (`400×400`) cells | **Glossy Hot Bubblegum-Pink**, **Fluffy Snow-White** marabou, **Mirror Chrome**, **Champagne-Gold** | **Sparkling Bubblegum-Pink** Haute-Parfum mist & holo-boxes, **Champagne-Gold** VIP Card & receipt ribbons | **Hot Bubblegum-Pink** + **Sparkling Diamond-Champagne** |
| **Maxmilián (`MAXMILIAN-10`)** | Monumental broad-shouldered **"Walking Baroque Palace"** **~5.3–5.6 heads tall** caricature with sculpted **mahogany-and-silver-gold lion's-mane curls**, royal Van Dyke goatee, towering **Chiseled Platinum-Chrome** cathedral-arch pauldrons, **Sun-King Neo-Ruff** (scalloped Venetian lace + 3–5 crisp geometric hard-light sun-rays), sweeping asymmetrical **Imperial Saffron-Gold** kinetic-jacquard mantle (anchored back/left, bold **Electric Lapis-Prism** sunbursts/constellations), **Imperial Vermilion-Scarlet** doublet with 3 oversized guild medallions, **Orbital-Orrery Scepter-Cane** (right hand), **Articulated Platinum & Lapis Clockwork Gauntlet** + **Chronometer-Astrolabe** (left forearm), and **Murano Glass Pomander** lapel pin; wide `3×2` (`400×400`) cells | **Imperial Vermilion-Scarlet**, **Imperial Saffron-Gold**, **Chiseled Platinum-Chrome**, **Deep Lapis-Lazuli** | **Incandescent Sun-Gold** Neo-Ruff rays & Orrery glow, **Electric Lapis-Prism** constellation blooms & Astrolabe rings | **Blazing Sun-Saffron Gold** + **Electric Lapis-Prism Blue** |
| **Feral Nurse (`feral_nurse`)** | Over-the-top *Darkstalkers* / *MvC* **~5 heads tall** arcade caricature matching Kira (`assets-src/key-art/feral_nurse_key_art.png`): **colossal ~2× oversized spiked violet-magenta bio-claw forearms** with crimson-tipped dorsal horn-spikes & huge curved ivory-amber scythe talons, **compact, wild scraggly spiky golden-blonde ponytail** (no lush waterfall hair), jaunty tilted white red-cross nurse cap, chunky chrome-and-obsidian **Optical-Cloak headset** with glowing magenta LED core & cyan phase-sparks, **bulging bloodshot unhinged glowing magenta eyes, wide-cranked razor-fang snarl, curled tongue & heavy glistening neon-magenta drool/saliva**, crackling magenta bio-veins, razor-tattered glossy pearl-white red-cross clinic mini-dress, studded choker, clinic belt med-pouch, tattered charcoal-plum stockings, and mirror-shine white ankle-strap stilettos; coiled `9:16` predatory crouch | **Glossy Crisp Pearl-White** uniform & stilettos, **Vibrant Crimson** medical crosses, **Wet-Gloss Jewel Violet-Magenta** bio-chitin, **Golden-Blonde** hair, **Charcoal-Plum** stockings | **Electric Magenta** (headset core, eyes, crackling bio-veins, frothy drool), **Optical-Cloak Cyan** (headset phase-glitch sparks & stealth edge shimmer) | **Electric Magenta** + **Optical-Cloak Cyan** |
| **Carapace Brute (`brute`)** | Unhinged **~4.5–5 heads tall** heavyweight boss-brawler caricature (`assets-src/key-art/brute_key_art.png`): massive top-heavy torso & bulging red-veined acid-lime gut, **100% organic jagged bone & molten-amber chitin mutation outgrowths bursting directly from cracked green muscle** (shoulders, forearms, knuckles, knees, towering spiky dorsal shell oozing slime—zero straps/equipment), asymmetric bulging bloodshot crazy eyes, thrashing crimson tongue & golden-acid drool, **shredded pearl-white scientist lab coat** with biohazard triangle & pocket vials, crushing a glowing toxic-green mutagen vial in his mutated claw | **Acid Bio-Lime** flesh, **Volcanic Molten-Amber & Bone** organic shell/horn outgrowths, **Shredded Pearl-White** lab coat | **Toxic-Green** shattered mutagen vial, **Golden-Yellow** oozing slime & drool | **Electric Acid Bio-Lime** + **Molten Carapace Amber** |
| **Rabid MutDog (`mutdog`)** | Frenzied, sinewy acid-lime hound mid-pounce (`assets-src/key-art/mutdog_key_art.png`): twin arched **molten-amber angler-lure antennae** crackling with sparks, bristling purple-pustule spine ridge, bulging crazy amber eyes, snapping fang maw with curling tongue & flying frothy drool, oversized dark-crimson talons | **Acid Bio-Lime** hide, **Purple-Crimson** dorsal pustules & bristling spine hair, **Dark Crimson-Brown** talons | **Molten Angler-Amber** glowing lures & sparks, **Frothy Neon-Lime** drool | **Electric Acid Bio-Lime** + **Molten Angler-Amber** |
| **Chitin Stalker (`stalker`)** | Hyper-predatory crimson-pink mantis stalker crouched to slash (`assets-src/key-art/stalker_key_art.png`): giant bulging bloodshot toxic-yellow eye, golden-amber & hot-magenta overlapping dorsal shell bristling with curved crimson horn-spikes, **twin colossal scythe-blade forelimbs** dripping heavy glowing neon-lime venom | **Crimson-Pink** biomechanical flesh, **Golden-Amber & Hot-Magenta** spotted carapace | **Toxic Neon-Lime** dripping venom & eyes, **Blood-Crimson** fangs & flicking tongue | **Crimson-Magenta** + **Toxic Acid-Lime** |
| **Bile Spitter (`spitter`)** | Wiry hunched fuchsia-crimson acid disrupter (`assets-src/key-art/spitter_key_art.png`): bulging toxic-yellow eyeball, curved bone-yellow & crimson dorsal horn spine, bloated **glowing acid-yellow bio-pustules**, thrashing tongue spraying neon acid-lime bile | **Fuchsia-Crimson** sinewy flesh, **Bone-Yellow** dorsal horns | **Electric Acid-Lime** bubbling bile spray, **Acid-Yellow** glowing pustules | **Hot Bio-Magenta** + **Electric Acid-Lime** |
| **Cobalt Skitter (`skitter`)** | Fierce 6-legged metallic insectoid tank-crawler (`assets-src/key-art/skitter_key_art.png`): **glossy Deep Cobalt-Blue & Royal Indigo spiked beetle carapace**, giant glowing cyan compound eyes, crimson snout & snapping mandibles dripping neon-lime bio-slime, twin crackling antennae | **Deep Cobalt-Blue & Royal Indigo** armored beetle plates, **Crimson-Magenta** mandible face | **Electric Astral-Cyan** eyes & antennae sparks, **Neon-Lime** drooling slime | **Electric Astral-Cyan** + **Hot Bio-Magenta** |
| **Spore Mite (`larva`)** | Hyper-caffeinated volatile grub-beetle (`assets-src/key-art/larva_key_art.png`): swollen **cracked Acid-Lime & Chartreuse Bio-Rupture spore blisters** along its carapace, popping yellow eyes, blood-crimson snout, needle-fang maw spraying frothy lime slime | **Glossy Acid-Lime & Chartreuse** chitin, **Blood-Crimson** bloodied snout | **Volatile Spore-Yellow** glowing blisters, **Neon-Lime** flying droplets | **Electric Acid-Lime** + **Volatile Spore-Yellow** |
| **Pyre Stinger (`stinger`)** | Superheated thermal sniper insectoid (`assets-src/key-art/stinger_key_art.png`): volcanic **Molten-Amber & Scorching Crimson segmented shell glowing white-hot along abdominal fissures**, jagged crimson brow plates, ember-spitting jaws & crackling heat antennae | **Volcanic Molten-Amber & Tangerine**, **Blood-Crimson** dorsal horns & legs | **White-Hot Magma** fissure glow, **Solar-Gold** eyes & sparks | **Blazing Solar-Amber** + **Scorching Pyre-Crimson** |
| **Xenomorph Matriarch (`boss`)** | Towering Stage 12 Apex Boss hive queen (`assets-src/key-art/matriarch_key_art.png`): multi-limbed iridescent chitinous exoskeleton with **gigantic serrated dorsal wing-fins**, swept segmented whip-antennae, serrated mantis-scythe forelimbs, and **incandescent molten-gold & cyan abdominal egg-sac blisters** dripping toxic neon-lime `Xeno Slime` | **Iridescent Hive-Magenta, Electric Cyan, Emerald & Solar-Gold** chitin | **Molten Orange-Gold** glowing egg-sac blisters, **Acid Xeno-Lime** dripping venom | **Electric Hive-Magenta** + **Acid Xeno-Lime** |
| **Wirehead (`wirehead`)** | Blissed-out *Aevum Labs* dopamine cultist (`assets-src/key-art/wirehead_key_art.png`): levitating `~5` heads clinical jumpsuit, giant glowing **Dopamine Halo** wired to temple jacks by coiled neon-lime tubes, dilated smiley eyes & bliss grin, chest dopamine meter pinned to max, and crackling chrome **Neuro-Bolster Tuning Fork** | **Glossy Clinical Pearl-White & Sterile Mint-Teal**, **Mirror Chrome** | **Electric Dopamine-Lime** neural tubes & gauge, **Electric Clinical-Cyan** bliss sparks & tuning rings | **Electric Dopamine-Lime** + **Electric Clinical-Cyan** |
| **Headspace (`headspace`)** | Smug tech-bro severed head mounted on a hovering quad-rotor combat drone (`assets-src/key-art/headspace_key_art.png`, zero human body): swept hair, condescending smirk, glowing cyan AR smart-visor shades, armored **Mirror-Chrome & Cobalt** quad-rotor plasma collar, twin **Hot-Magenta leech siphon-clamps**, chin Pierce laser lens, and dangling neural tendrils | **Mirror Chrome & Deep Royal Cobalt-Blue**, **Warm Natural Skin** | **Electric Astral-Cyan** AR visor & hover downdrafts, **Hot Siphon-Magenta** leech clamps & nutrient tube | **Electric Astral-Cyan** + **Hot Siphon-Magenta** |
| **Venus-99 (`venus_99`)** | Over-the-top modular *Aevum Labs* porcelain-chrome cyber-siren gynoid (`assets-src/key-art/venus_99_key_art.png`, **100% distinct from Glam-Volt & Kira**): **floating semi-robotic front face mask ONLY without head, hair, or neck** (hovering in open `#000000` air above the chest, one glowing Electric-Cyan & Magenta eye open, the other eye **blinking/winking with ultra-long sweeping dark eyelashes**, porcelain cheek seam lines, beauty mark & glossy crimson lips), **extreme hourglass figure** with an **extremely thin waist of glowing, sparking Electric-Cyan & Hot-Magenta electric wires only** (zero solid abdomen or spine pillar—just a tightly pinched bundle of live high-voltage wires connecting her strapless sweetheart Porcelain-Ivory & Hot-Magenta bust module with cyan diamond Aegis core to her super-wide curvy porcelain-chrome hips), **loose floating segmented arms** hovering in mid-air with wide `#000000` air-gaps and **extravagant long beautiful curved razor-sharp Hot-Magenta & Mirror-Chrome talons/nails**, glowing Hot-Magenta thigh separation rings, and **25cm razor-spiked Mirror-Chrome & Crimson stiletto heels** | **Porcelain Ivory-Chrome**, **Hot Influencer-Magenta / Crimson**, **Mirror Silver** | **Electric Ring-Light Cyan & Hot Influencer-Magenta** sparking wire-only waist, Aegis diamond core, thigh separation rings & long talons/nails | **Hot Influencer-Magenta** + **Electric Ring-Light Cyan** |
| **Eve (`eve`)** | Brain-afro selfie cyborg diva in a **conservative, upright eye-level 3/4 standing pose** (`assets-src/key-art/eve_key_art.png`, zero foreshortening): **exposed bubblegum-magenta convoluted human brain crowning her head like a curly perm/afro hairdo**, cradled by a **Mirror-Chrome neural headset** with glowing hot-magenta ear-pods & looped pink neural cables, **cute winking warm-skinned human face** (one cyan eye open, tongue sticking out playfully, zero glasses), **absurdly endowed warm-skinned cleavage** in **Mirror-Chrome underbust cups** with glowing magenta power nodes, exposed toned midriff, **wide curvy Mirror-Chrome robotic hips, thighs, calves & stiletto heels planted on a level baseline** with glowing magenta neon vents, right chrome hand flashing a peace sign at shoulder level, and left chrome hand holding a **triple-camera smartphone** with a glowing neon-pink brain logo at normal body depth | **Mirror Chrome**, **Warm Natural Skin**, **Bubblegum-Magenta** brain cortex | **Hot Cyber-Magenta** headset cores, thigh vents, fingernails & phone brain logo, **Electric Astral-Cyan** eye & rim glow | **Hot Cyber-Magenta** + **Electric Astral-Cyan** |
| **Glam-Volt (`glam_volt`)** | Hyper-glam *Aevum Labs* cosmetic-volt cyber-diva (`assets-src/key-art/glam_volt_key_art.png`, Medium `1.05×`): **Electric Cobalt-Blue to Golden-Blonde ombré** twin-odango space-buns & long twin-tails with glowing cyan hair rings, **hyper-inflated glossy hot-magenta botox lips** in a teasing cheek-poke grin with concentric violet eyes, **Mirror-Chrome monokini chassis** framing an absurdly endowed bust & cyan diamond cores over warm synthetic midriff, **exposed glowing Ultraviolet cyber-circuitry cutouts** down sculpted chrome thighs/shins, **crackling ultraviolet-magenta lightning stilettos**, and a floating **Electric-Cyan ring-light selfie-drone** firing a crimson Pierce laser | **Mirror Chrome-Silver**, **Electric Cobalt-Blue & Golden-Blonde** hair, **Warm Natural Skin** | **Electric Ultraviolet-Magenta** exposed leg circuitry & ankle lightning, **Electric Ring-Light Cyan** hair rings, diamonds & selfie-drone, **Crimson** Pierce laser | **Electric Ultraviolet** + **Electric Ring-Light Cyan** |
| **Cortex-Crank (`cortex_crank`)** | Compact, comically top-heavy exposed-brain cyber-gremlin (`assets-src/key-art/cortex_crank_key_art.png`, Medium `0.88×`): gigantic glistening bubble-pink convoluted brain encased in a glossy glass cranial dome with coiled crimson plasma feed-hoses, oversized scowling hooked caricature nose, bushy angry brow, glowing crimson-orange bionic eye & circular temple ear-reactor, spiked Mirror-Chrome pauldron, and stocky steel-and-chrome cyber-brawler torso/fists/boots planted on a level baseline (`1:1`, `~9%` margins) | **Mirror Chrome-Silver**, **Glistening Bubble-Pink** cortex, **Warm Natural Skin** | **Blazing Crimson-Orange** bionic eye, temple reactor, chest vents & plasma hoses, **Electric Neural-Cyan** dome reflection & arc sparks | **Blazing Crimson-Orange** + **Electric Neural-Cyan** |
| **Cranium-Bot (`cranium_bot`)** | Comically top-heavy exposed-brain shielded calculator mech (`assets-src/key-art/cranium_bot_key_art.png`): massive crystal cranial jar housing a pulsating pink-violet hyper-brain with golden neural arcs, furious cyan LED visor eyes, bulbous **Royal Amethyst-Violet & Chrome** torso with glowing cyan **Hex Shield Core**, giant hydraulic slam-gauntlets, and **comically stubby turtle legs** | **Royal Amethyst-Violet**, **Mirror Chrome**, **Bioluminescent Pink-Violet** brain | **Electric Shield-Cyan** hex barrier & LED eyes, **Electric Neural-Gold** brain arcs | **Electric Neural-Violet** + **Electric Shield-Cyan** |
| **Flex-Dork (`flex_dork`)** | Towering 2-slot hyper-muscular cyber-hulk exo-body crowned by an ecstatic wide-eyed nerd head (`assets-src/key-art/flex_dork_key_art.png`, Large `1.34×`, zero floating comic exclamation marks): impossibly broad **Mirror-Chrome & Crimson** armored pecs/abs/pauldrons, glowing crimson `X` waist-buckle core, huge exposed muscular organic biceps gripping armored cyber-gauntlets, twin dorsal hose-manifolds, heavy treaded chrome combat boots planted wide on a level baseline, and a **stretched scrawny sinewy human neck** thrusting forward a goofy **chestnut bowl-cut nerd head** with wide manic eyes and blinding metallic braces (`3:4`, `~9%` margins) | **Glossy Mirror Chrome & Deep Gunmetal-Indigo**, **Warm Natural Skin**, **Chestnut-Brown** bowl-cut hair | **Blazing Hyper-Crimson** armor slits, dorsal manifold vents & `X` belt core, **Electric Cyber-Cyan** secondary rim speculars | **Blazing Hyper-Crimson** + **Electric Cyber-Cyan** |
| **Chad-Frame (`chad_frame`)** | Towering 2-slot hyper-sculpted golden "Gigachad" exo-mech (`assets-src/key-art/chad_frame_key_art.png`): impossibly broad **Imperial Liquid-Gold & Obsidian-Chrome** armor, square-jawed helmet with cyan alpha-shades & pompadour crest, blazing overclock piledriver fists, and a **transparent cyan chest cockpit revealing a tiny, scrawny, raging tech-geek pilot** mashing twin flight-sticks | **Imperial Liquid-Gold**, **Deep Obsidian-Chrome** | **Overclock Rage-Orange** fist flames & exhaust vents, **Electric Cyan** alpha-shades & cockpit glass | **Blazing Liquid Solar-Gold** + **Overclock Rage-Orange** |
| **Lucian Kestrel (`lucian_boss`)** | Normal human-scale (`1.05×` Medium tier) Stage 12 Phase 1 *Aevum Labs* CEO (`assets-src/key-art/lucian_boss_key_art.png`): full-body standing billionaire mannequin in a high-collared **Alabaster-White, Platinum-Chrome & Liquid-Gold** executive exo-coat with golden Ouroboros chest crest, swept silver hair, smug artificial grin with hairline golden cheek fractures, firing a crimson-gold triangular **Predictive Reticle** from his wrist gauntlet while holding a golden **Protocol Booster** vial | **Glossy Alabaster-White**, **Mirror Platinum-Chrome**, **Imperial Liquid-Gold** | **Crimson-Gold** triangular Predictive Reticle, **Molten Solar-Gold** cheek fractures & booster vial | **Electric Apex-Cyan** + **Blazing Imperial Solar-Gold** |
| **The Ouroboros Brain (`ouroboros_brain`)** | Colossal (`1.92×` XL tier) Stage 12 Phase 2 Apex Boss core (`assets-src/key-art/ouroboros_brain_key_art.png`, **SOLO — NO snake/ring in frame**): genuinely **hideous, grotesque, tumorous exposed flying megabrain** studded with glass vacuum-tube electrodes & Asymmetric Neural Nodes, glaring golden skull-brainstem eyes, snarling mechanical jaw-grille dripping green neuro-ichor, crackling with cyan **Synapse Storm** lightning—with tiny shattered white mannequin face/hand shards falling away beneath its dangling spinal cables | **Bruised Crimson-Magenta & Sickly Violet** cortex, **Mirror Chrome**, **Imperial Liquid-Gold** | **Electric Apex-Cyan** Synapse Storm lightning, **Toxic Bio-Lime** dripping brainstem ichor | **Electric Apex-Cyan** + **Blazing Imperial Solar-Gold** |
| **The Ouroboros Brain-Snake (`ouroboros_snake`)** | Separate Phase 2 Boss orbital ring layer (`assets-src/key-art/ouroboros_snake_key_art.png`, **SOLO — NO megabrain in center**): hideous, grotesque **ugly biomechanical brain-snake** forming a single closed circular Ouroboros loop (**STRICTLY ONE head** biting its own dripping spinal-cable tail) with veined crimson-violet cerebral-tissue coils fused into corroded **Mirror-Chrome & Imperial Liquid-Gold** cyber-vertebrae and an empty `#000000` center for independent runtime rotation | **Bruised Crimson-Magenta & Sickly Violet** cerebral coils, **Corroded Mirror Chrome**, **Imperial Liquid-Gold** | **Electric Apex-Cyan** Synapse Storm arcs, **Toxic Bio-Lime** dripping venom/ichor, **Molten Solar-Gold** eyes | **Electric Apex-Cyan** + **Blazing Imperial Solar-Gold** |
| **Mutants (Default)** | Asymmetric bio-mechanical silhouettes, exposed jaws/carapace/vials | Deep crushed violet-indigo, obsidian chitin, crimson muscle | **Acid Lime** (`Xeno Slime` / bile), **Electric Magenta**, **Toxic Cyan** | **Acid Lime** + **Electric Magenta** |

---

## 5. Copy-Paste Gemini Prompt Templates

### Template A: Stage 1 — **Hero Key-Art** Master Prompt

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color reference) + `assets-src/key-art/kira_key_art.png` (general art style, ~5-head proportion baseline & comic ink line-weight anchor ONLY—never copy Kira's face, ponytail, or costume features).

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), and matching ONLY the general 1990s arcade art style, ~5-heads-tall sole-to-crown stylized arcade body proportions, chunky comic ink line weight, and tight rim-light style of the attached Kira Hero Key-Art (CRITICAL: do NOT copy Kira's facial features, jawline, high ponytail, bangs, or outfit—give this character a 100% distinct face and hairstyle), paint a single full-body Hero Key-Art illustration of [CHARACTER NAME & ROLE].

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold black comic ink outlines anchored to the attached Kira Hero Key-Art, scaled to the character's combat size tier ([SMALL: Bold/Iconic — ultra-chunky silhouette & thick ink, zero fine clutter | MEDIUM: Arcade Standard — match Kira's 1.00x ink weight & clean secondary gear | LARGE: High Detail — richer layered bevels, rivets, medallions, or fractured organic shell/sinew | COLOSSAL BOSS: Boss-Grade Intricate — monumental overlapping chitin strata, translucent bioluminescent sacs, internal veins, and fine sub-linework inside bold primary outer ink]).
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, enamel, and specular highlights.
- Hyper-saturated jewel and neon colors with smooth airbrushed gradients.
- Over-the-top expressive arcade character/monster design and sharp expressive face paired with a **conservative, eye-level upright 3/4 standing pose** (both feet planted on a level floor plane, zero extreme camera foreshortening or high/low-angle perspective distortion) so true head-to-body (`~5 heads tall`) and limb proportions read clearly.

CHARACTER DESIGN:
- [SILHOUETTE & ARMOR/OUTFIT DETAILS]
- [HAIR / HEADGEAR / HUD DECALS]
- [SIGNATURE WEAPON & ENERGY GLOW]

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging the outer ink silhouette (no bloated blurry outer halo): [RIM COLOR 1] on the left edge and [RIM COLOR 2] on the right edge, separating every dark ink outline cleanly from the #000000 background.
```

---

### Template B: Stage 2 — `4×4` Combat Sprite Sheet Prompt

> **Attach:** Locked `assets-src/key-art/<character>_key_art.png` as Character + Style Reference.

```text
Using the attached Hero Key-Art as the exact character design, outfit, colors, and arcade neon-chrome rendering reference, generate a clean 4×4 sprite sheet (16 evenly spaced cells in 4 rows × 4 columns, facing right) on a completely flat, solid pitch-black (#000000) background.

STRICT SHEET RULES:
- Preserve the EXACT glossy chrome speculars, bold comic ink outlines, deep crushed shadows, and dual neon rim lighting ([RIM COLOR 1] + [RIM COLOR 2]) from the Hero Key-Art in every cell.
- Do NOT flatten lighting or turn materials matte.
- Every cell must keep the character centered horizontally with feet planted on a consistent baseline, NO overlapping between adjacent cells, NO grid lines, NO labels, and NO background scenery.
- Keep standing idle/walk head heights uniform across loop frames; keep weapon muzzle flashes/beams compact or omitted so the full body stays large in each cell.

ROW LAYOUT (4×4):
- Row 0 (F0–F3): Idle breathing loop (4 subtle, consistent-height frames).
- Row 1 (F4–F7): Forward tactical step/brace (F4–F5) and weapon aim + fire (F6–F7).
- Row 2 (F8–F11): Recoil brace (F8), charge/overcharge windup (F9–F10), and signature heroic blast pose (F11).
- Row 3 (F12–F15): Cooldown/venting (F12), guard/shield pose (F13), hit stagger flinch (F14), and one-knee defeat/overload pose (F15).
```

*(For extreme `F11` signature poses that feel cramped in `4×4`, run a `2×2` batch using the same Hero Key-Art reference and splice the best cell into `F11` per [`dos-and-donts.md`](./animation/dos-and-donts.md#L35).)*

---

### Ready-to-Run Prompt: Auraline (`AURALINE-07`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` and `assets-src/key-art/kira_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), and matching the exact ~5-heads-tall sole-to-crown stylized arcade body proportions, expressive face scale, chunky comic ink line weight, and tight rim-light style of the attached Kira Hero Key-Art, paint a single full-body Hero Key-Art illustration of AURALINE, an armored neo-baroque juggernaut vanguard.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- ~5 heads tall sole-to-crown body proportions (larger expressive arcade face/eyes, compact athletic torso, chunky armored boots) matching Kira, while her exaggerated rococo pouf towers high above her brow.
- Simplified, bold, readable baroque armor and glowing cyan holo-lace motifs—NO tiny micro-filigree or busy fine lines—so every detail stays crisp at combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, lacquered enamel, and mirror-bright specular highlights.
- Hyper-saturated jewel and neon colors—NO dull browns, NO muted greys, NO matte cloth.
- Fierce, confident royal-commander arcade expression with sharp eyes and a battle-ready smirk.

CHARACTER DESIGN (AURALINE):
- Tall `9:16` vertical portrait canvas: compose her ~5-head body in the **lower ~50–55%** of the frame, reserving the **upper ~35–40%** for her massive multi-tiered rococo pouf and plumes, with **~8–10%** clean `#000000` headroom above the top plumes.
- Expressive, sweeping baroque/rococo long dress fused with bold, chunky decorative cyberpunk holo-plating: sculpted pauldrons, a **sharply cinched hourglass V-pointed cyberpunk/rococo ornamental armored slim corset** (bold Royal Emerald-Chrome & Liquid Gold trim, glowing Electric Cyan plasma-cable front lacing, glowing cyan Reactor Core centerpiece, and clean cyan holo-lace neckline), wide sculpted pannier hip plates, and layered floor-length skirt tiers with bold glowing Electric Cyan holographic scrollwork motifs.
- Glowing Electric Cyan Reactor Core vents embedded in her chest plate, gauntlets, and belt buckle, plus a sleek glowing cyan holographic HUD monocle/earpiece.
- Radiant golden-blonde hair styled into an exaggerated, towering caricature high rococo pouf (~2.0×–2.5× the height of her face above her brow), ornamented with glowing translucent Electric Cyan & Gold holographic plumes, bold baroque filigree tiara arcs, and a miniature glowing holographic solar-reactor crest nested in the curls, with lush golden-blonde curls cascading behind her.
- Wielding an oversized, heavy chrome-and-gold Artillery Rail-Cannon crackling with bright Electric Cyan plasma coils.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging her outer ink outlines (no bloated blurry outer halo): bright Electric Cyan on the left edge and Hot Liquid Gold on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Zuri (`ZURI-03`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` and `assets-src/key-art/kira_key_art.png` (deliberately omit legacy red-jacket `zuri_spritesheet.png` so crimson-jacket/ponytail/exposed-midriff details never bleed back in).

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), and matching the ~5-heads-tall stylized arcade scale, expressive face/eye scale, chunky comic ink line weight, and tight rim-light style of the attached Kira Hero Key-Art, paint a single full-body Hero Key-Art illustration of ZURI, the Afrofuturist solar swarm robotics geek commander.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Curvy, full-figured ~5 heads tall arcade proportions matching Kira's head/eye scale and simplified chunky shapes—simplify Kente patterns into bold, readable geometric Solar Gold & Warm Amber/Terracotta panels that stay crisp at combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, lacquered enamel, and mirror-bright specular highlights.
- Joyful, charismatic, geeky arcade commander expression with a big warm grin.

CHARACTER DESIGN (ZURI — SOLO, NO TRI-DRONES, ZERO OVERLAP WITH KIRA):
- Tall `9:16` vertical portrait canvas: compose Zuri hovering in the center-upper-middle with ~8–10% clean `#000000` headroom above her sculpted crown-puffs, ~12–15% clean `#000000` hover clearance at the bottom so her Electric Blue-Violet thruster plumes taper completely uncropped, and horizontal clearance for her puffs and floating telemetry.
- Restorative legless 4-pod hover-thruster rig: 4 heavy glossy obsidian, chrome, and Solar Gold jet thruster pods mounted beneath her hips blasting bright Electric Blue-Violet plasma plumes downward (NO human lower legs or boots).
- Afrofuturist hair & geek eyewear (NO swept-back ponytail, NO red hair): sculpted high twin geometric braided Afro-puffs / Bantu-knot crown-locs in natural jet-black hair threaded with gold metallic cuffs and glowing solar-gold tech beads; chunky oversized round geek smart-glasses (thick gold-and-indigo frames) with a flip-down glowing solar-amber holographic magnifier/HUD lens over one eye; bold gold hoop earrings.
- Solar-engineer outfit (NO cropped red jacket, NO exposed midriff, NO biker gloves): fitted, high-collared asymmetrical Deep Royal Indigo & Glossy Obsidian solar-engineer tunic (full torso coverage, sculpting a generously endowed, voluptuous curvy bust contour with crisp comic-ink shading and subtle gold seam piping clearly visible behind the bandolier), bold simplified Solar Gold & Warm Amber/Terracotta Kente shoulder panels, a bold high-contrast Afrofuturist tribal golden-and-black geometric tattoo wrapping her bare right bicep/deltoid, a brass utility tool-bandolier holding micro-tools & a glowing calibration stylus, an ankh-badged diagnostic pouch, an oversized (~1.5× larger) high-contrast belt medallion (polished Solar Gold Africa-continent silhouette inset on a deep pitch-black/obsidian disc with a thick gold rim), and insulated indigo-and-gold engineer gauntlets.
- Geek command rig: chunky wrist-mounted Afrofuturist holographic command deck on her left forearm projecting floating glowing Solar-Amber Afro-geometric drone-telemetry schematics and holo-keys that she taps with her right hand.
- Zuri SOLO—do NOT include her three autonomous drones (Solar Hawk, Aegis Walker, Med-Rotor).

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text/UI borders.
- Tight, crisp dual neon rim lighting hugging her outer ink outlines (no bloated blurry outer halo): bright Solar Gold on the left edge and Electric Violet on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Zuri **Tri-Drone Sync** Sheet (`assets-src/heroes/zuri_drones_sheet.png`)

> **Attach:** `assets-src/heroes/zuri_drones_sheet.png` (3-drone horizontal `3:1` layout/pose reference) and `assets-src/key-art/zuri_key_art.png` (smooth comic-ink style & Deep Royal Indigo/Obsidian + Solar Gold chassis reference).

```text
Redraw the attached 3:1 horizontal Tri-Drone sprite sheet on a clean solid white (#FFFFFF) background with clear separation between the 3 drones (Aegis Walker left, Med-Rotor center, Solar Hawk right, all facing right), matching the smooth 90s arcade airbrush + bold, chunky black comic ink outlines + simplified readable shapes of the attached Zuri Hero Key-Art (ZERO gritty, speckled, or rough weathered metal texture).

SHARED CHASSIS (ALL 3 DRONES):
- Deep Royal Indigo & Glossy Obsidian armor plating with polished Solar Gold trim, simplified bold Kente geometric accents, and a high-contrast Solar Gold Africa-continent silhouette on a pitch-black obsidian badge on each hull.

ROLE COLOR-CODING (ATK / DEF / TECH):
- Left — Aegis Walker (Defense = Electric Cyan): Quadruped tank walker with Indigo/Obsidian + Solar Gold hull, bright Electric Cyan glowing top radar dish, Electric Cyan cockpit visor/trim, and translucent Electric Cyan hex energy shield dome in front.
- Center — Med-Rotor (TECH = Vibrant Emerald-Mint Green): Twin-rotor support drone with Indigo/Obsidian + Solar Gold body, gold-cuffed black braided tech-cables trailing behind, bright Emerald-Mint Green glowing twin rotor rings, glowing green medical cross core, and mechanical arms holding a green-cross medkit and glowing green bio-syringe.
- Right — Solar Hawk (Attack = Fiery Crimson-Red / Hot Solar-Coral): Sleek gunship jet drone with Indigo/Obsidian + Solar Gold hull and Kente wing chevrons, fierce Fiery Crimson-Red glowing hawk eye visor, crimson wing strike stripes, 4-barrel rotary cannon with glowing crimson-orange muzzles, and fiery crimson-orange-to-gold afterburner jets.
```

---

### Ready-to-Run Prompt: Božena (`BOZENA-01`) Stage 1 **Hero Key-Art** (Solo)

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color reference) and `assets-src/key-art/kira_key_art.png` (Hero proportion & line-weight anchor). Generate Božena **SOLO** (no poodle in frame) so Stage 2 sprite sheets stay 100% leak-free.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), and matching the exact ~5-heads-tall sole-to-crown stylized arcade body proportions, expressive face scale, chunky comic ink line weight, and tight rim-light style of the attached Kira Hero Key-Art, paint a single full-body Hero Key-Art illustration of BOZENA, a fierce, hilariously strict Stellar-Solar Inquisitor granny.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- ~5 heads tall sole-to-crown compact, wiry, ramrod-upright arcade proportions matching Kira's head/eye scale and simplified chunky shapes so every detail stays crisp at combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, lacquered porcelain enamel, and mirror-bright specular highlights.
- Hyper-saturated jewel and neon colors—NO dull browns, NO washed-out greys, NO flat cloth.
- Exaggerated comical caricature arcade attitude: stern, outraged schoolmarm-inquisitor scowl, raised eyebrow, sharp expressive eyes clearly visible behind her spectacles.

CHARACTER DESIGN (BOZENA — SOLO, NO POODLE IN FRAME):
- Hair & Eyewear: Tight, high silver-white granny bun pierced by two glowing Solar Gold starburst inquisitor hairpins forming a compact comic halo; gold pince-nez inquisitor spectacles perched on her nose with a tiny floating Electric Astral-Cyan holo-reticle (eyes completely visible).
- Outfit: High-collared starched Pearl-White and Imperial Amethyst-Purple inquisitor cassock/mantle with chunky simplified Liquid Solar Gold pauldrons, an armored Inquisitorial Seal sash, chunky block-heeled tactical granny boots, and a reinforced Pearl-White & Gold holo-reticule handbag at her hip.
- Gear & Pose: Dynamic 3/4 action stance with her right hand pointing or swinging a chunky Telescopic Solar-Crozier (half inquisitor staff, half disciplinary ruler topped with a glowing Solar Gold starburst crest) and her left hand gripping a chunky Chrome Holo-Leash Reel (with a short glowing Electric Astral-Cyan energy stub only—NO dog or companion in frame).

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging her outer ink outlines (no bloated blurry outer halo): Hot Imperial Rose-Magenta on the left edge and Liquid Solar Gold on the right edge, cleanly separating her Pearl-White robes and dark ink outlines from the #000000 background.
```

---

### Ready-to-Run Prompt: Baron Stage 1 **Companion Key-Art** (Solo)

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png` (comic ink weight), and locked `assets-src/key-art/bozena_key_art.png` (palette/gloss match). Generate Baron **SOLO** (no human in frame).

```text
Using the attached NEON BREACH title emblem for rendering gloss and the attached Bozena Hero Key-Art for exact comic ink line weight, lacquered specular contrast, and Pearl-White/Gold/Amethyst color harmony, paint a single dynamic full-body illustration of BARON, a pampered pedigree continental lion-cut Standard Poodle wearing an external chrome-and-gold holographic battle harness (NO human character in frame).

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Bozena Hero Key-Art.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size (~100px tall).
- Deep crushed near-black shadow troughs contrasted against glossy chrome, pearl-white coat highlights, and blazing Electric Astral-Cyan hard-light holograms.
- Hilarious comical contrast: snooty, aristocratic show-dog posture paired with absurdly fierce, oversized holographic warhound energy.

CHARACTER DESIGN (BARON — SOLO, EXTERNAL HOLO HARNESS):
- Natural Dog Base: Snow-white and silver-lavender continental lion-cut Standard Poodle with sculpted fluffy chest ruff, ankle pom-poms, tail pom-pom, and a tiny Imperial Amethyst velvet-and-gold inquisitor ribbon on his topknot.
- External Gear (NO cybernetic limbs or robotic body): A chunky polished Chrome and Liquid Solar Gold tactical battle collar and saddle harness strapped cleanly over his natural fur.
- Hard-Light Holograms: The external harness projects oversized, semi-translucent Electric Astral-Cyan hard-light holographic battle-jaws snapping forward over his snout, a crackling hard-light lion-mane collar, and glowing cyan energy flares around his leg pom-poms.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging his outer ink outlines (no bloated blurry outer halo): Hot Imperial Rose-Magenta on the left edge and Liquid Solar Gold on the right edge, separating every dark ink outline and pearl-white curl cleanly from the #000000 background.
```

---

### Ready-to-Run Prompt: Božena & Baron **Duo Showcase Key-Art** (Optional Hero-Select / Promo)

> **Note:** Showcase illustration only—never attach this duo image when generating solo Stage 2 `4×4` combat sprite sheets.
> **Attach:** Locked `assets-src/key-art/bozena_key_art.png` and `assets-src/key-art/baron_key_art.png`.

```text
Using the attached Bozena Hero Key-Art and Baron Companion Key-Art as exact character, outfit, harness, and 1990s arcade neon-chrome rendering references, paint a hilarious, high-energy Duo Showcase illustration of BOZENA AND BARON on a solid pitch-black (#000000) background.

COMPOSITION & COMEDY:
- Baron lunges furiously forward on the right with his oversized Electric Astral-Cyan hard-light holographic exo-jaws snapping wide and cyan pom-pom boosters flaring.
- Bozena on the left is yanked backward off one heel at a dramatic comical angle, digging her chunky tactical granny boot in while gripping the Chrome Holo-Leash Reel with both hands (or one hand on the reel, the other raising her Telescopic Solar-Crozier in outrage), pince-nez slightly askew and starburst hairpins vibrating.
- A taut, crackling Electric Astral-Cyan and Liquid Solar Gold hard-light Holo-Leash arcs between Bozena's Chrome Reel and Baron's battle harness collar.
- Keep tight, crisp Hot Imperial Rose-Magenta (left) and Liquid Solar Gold (right) dual neon rim lighting on a completely flat #000000 background with ZERO scenery and ZERO text.
```

---

### Ready-to-Run Prompt: Leopold (`LEOPOLD-05`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight, comic head scale, and tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Compose on a tall `9:16` vertical canvas with `~8–10%` clean `#000000` headroom above his tilted Opera Top Hat & holo-plume so his ultra-lanky figure stays 100% uncropped.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, comic head scale, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single full-body Hero Key-Art illustration of LEOPOLD, an impossibly tall, razor-thin, flamboyant cyberpunk light-saber gentleman fencer with over-the-top 90s arcade attitude.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated tall-thin caricature silhouette (~6 to 6.5 heads tall): match Kira and Bozena's stylized comic head scale while achieving his towering silhouette through narrow shoulders, a wasp waist, and long stilt legs—topped with a wild, theatrical cocky toothy duelist grin, high arched eyebrows, razor-sharp chin, and an absurdly long, curled waxed handlebar mustache.
- Deep crushed near-black shadow troughs contrasted against razor-sharp mirror chrome, glossy sapphire-lacquer armor, and hyper-saturated neon highlights.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size (NO dull browns, NO washed-out greys, NO flat cloth).

CHARACTER DESIGN (LEOPOLD — 9:16 TALL PORTRAIT FRAMING, CYBERPUNK NEO-BAROQUE FENCER):
- Tall `9:16` vertical canvas: compose him in a springy, flamboyant 3/4 En Garde fencing coil (knees bent, stilt legs angled dynamically, coat-tails whipping wide) with his Light-Saber Rapier flourished diagonally upward/forward and his left hand poised flamboyantly behind his back, leaving ~8-10% clean #000000 headroom above his hat and plume.
- Headgear & Smart-Monocle (STRICTLY NO CROSSHAIR): A taller, dramatically flared, rakishly tilted chrome-ribbed Midnight Sapphire Opera Top Hat with a glowing Blazing Tangerine-Orange hatband and a glowing holographic Tangerine/Cobalt neon feather plume; paired with a sleek chrome-rimmed glowing Tangerine smart-monocle on a tiny mechanical spring-arm/chain (translucent amber-tangerine lens with eye clearly visible; ZERO floating crosshairs, ZERO targeting reticles, ZERO detached HUD icons).
- Armored Cyber-Fencing Outfit (100% external gear): Tailored Midnight Cobalt-Blue / Royal Sapphire swallowtail fencing coat with glowing Blazing Tangerine plasma-conduit seam piping along the lapels/seams and wildly billowing coat-tails featuring bold glowing Tangerine cyber-circuit lining; a sculpted Mirror Chrome asymmetric fencing pauldron & high armored collar; an external Mirror Chrome-Silver armored fencing plastron with a glowing Tangerine chest power-core clasp and crisp Tangerine silk cravat; white armored fencing gloves; razor-thin sapphire trousers; and armored cyber-spatted fencing boots with glowing Tangerine heel-thruster vents.
- Weapon: Right hand coiled in a flashy En Garde poise gripping a chunky, high-voltage Mirror Chrome bell-guard hilt with glowing Tangerine plasma coils, projecting a whip-bright Solar Tangerine-to-White-Hot Light-Saber Rapier crackling with crisp energy arcs along the blade.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, ZERO text, and ZERO floating UI reticles or crosshairs.
- Tight, crisp dual neon rim lighting hugging his outer ink outlines (no bloated blurry outer halo): Blazing Tangerine-Orange on the left edge and Electric Cobalt-Blue on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Ignác (`IGNAC-04`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight, comic head scale, and tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Compose on a tall `9:16` vertical canvas with `~8–10%` clean `#000000` headroom above his smoking toque chimney-pipe so his **Pot-Belly Hearth-Kiln** and **Solar-Kiln Oven Peel** stay 100% uncropped. Locked output: `assets-src/key-art/ignac_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, expressive face scale, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single full-body Hero Key-Art illustration of IGNAC, an over-the-top 90s arcade caricature of a roaring, barrel-bellied Neo-Prague Master Hearth-Kiln Artisan.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated stout powerhouse caricature proportions (~4.5 to 4.8 heads tall sole-to-crown): broad barrel chest, Popeye-scale thick forearms, sturdy wide-legged stance, and oversized expressive comic face with bushy eyebrows, rosy jaw, and a sweeping sculpted auburn-and-silver handlebar mustache and short furnace-beard.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp mirror chrome, burnished copper, cast-iron obsidian, lacquered turquoise enamel, and incandescent furnace-amber highlights.
- Hyper-saturated jewel and neon colors—jovial yet volcanic arcade powerhouse attitude.

CHARACTER DESIGN (IGNAC — 9:16 TALL PORTRAIT FRAMING):
- Tall 9:16 vertical portrait canvas with ~8–10% clean #000000 headroom above his tall toque chimney-pipe so his entire silhouette stays 100% uncropped.
- Absurd Signature Gimmick (External Pot-Belly Hearth-Kiln): An oversized, pot-bellied cast-iron and Burnished Copper clean-nuclear hearth-oven cuirass strapped cleanly over his torso and Deep Peacock-Teal thermal guild apron, featuring a glowing Incandescent Furnace-Amber belly furnace hatch (cracked slightly open with molten sourdough glow) and heavy copper harness buckles.
- Headgear & Eyewear: Tall starched white Chrome-Vented Master Baker's Toque with a burnished copper pressure-collar, glowing Electric Turquoise-Mint gauge dial, a smoking brass locomotive chimney-pipe poking out the top, and brass-rimmed Thermal Kiln-Goggles pushed up onto his toque collar (eyes completely visible).
- Gear & Pose: Oversized Burnished Copper and Deep Teal Thermal Induction Gauntlets, heavy brass-toed work boots, and a colossal two-handed Mirror Chrome and Burnished Copper Solar-Kiln Oven Peel with a blazing Incandescent Furnace-Amber / White-Hot induction edge held like a cleanup batter's home-run bat.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging his outer ink outlines (no bloated blurry outer halo): Electric Turquoise-Mint on the left edge and Molten Furnace-Amber on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Kuba (`KUBA-02`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Locked output: `assets-src/key-art/kuba_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single dynamic Hero Key-Art illustration of KUBA, an over-the-top 90s arcade caricature of an 11-year-old Neo-Prague street-punk kid surfing a chubby levitating Fat Boy hover-rocket.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated 90s arcade caricature proportions: scrappy, energetic 11-year-old kid (~4 to 4.5 heads tall comic kid scale) with oversized expressive eyes, gap-toothed cocky grin, and a gigantic gravity-defying spiky Electric-Yellow-to-Hot-Pink mohawk.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, lacquered caution-yellow enamel, scuffed glossy black leather, and blazing holographic cyan-pink neon highlights.
- Hyper-saturated jewel and neon colors—rebellious, loud 90s arcade punk attitude.

CHARACTER DESIGN (KUBA — WIDE SQUARE/4:3 COMPOSITION):
- Composition: Compose Kuba surfing/straddling his chubby levitating Fat Boy hover-rocket in a dynamic 3/4 action tilt with ~10% clean #000000 headroom above his spiky mohawk and full clearance around the rocket nosecone and rear thruster plume.
- Rider (11-Year-Old Punk Kid): Brass-rimmed punk goggles strapped across his forehead, scuffed glossy jet-black spiked punk leather vest over a shocking neon-pink plaid shirt, fingerless punk gloves, baggy cargo shorts, and oversized high-top sneakers planted on skateboard grip-tape footpads mounted on the rocket's back.
- External Ride (Fat Boy Hover-Rocket): Chubby, retro-industrial Hazard Caution-Yellow and Black Checkerboard hover-rocket hull covered in punk stickers, chrome BMX handlebars with a big red "DO NOT PRESS" button, stubby tailfins, and a crackling Turquoise-White hover thruster plume underneath/behind.
- Hinged Nosecone Signature Gimmick: Hand-painted white shark teeth around the rocket's nosecone, which is hinged slightly open revealing a glowing Laser-Cyan and Hot-Pink hard-light holographic projector snapping with translucent holographic shark jaws.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging the outer ink outlines (no bloated blurry outer halo): Laser Caution-Yellow on the left edge and Electric Punk-Magenta on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Captain CleanUp (`CLEANUP-06`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Locked output: `assets-src/key-art/cleanup_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single full-body Hero Key-Art illustration of CAPTAIN CLEANUP, an over-the-top 90s arcade caricature of a flying, masked, caped superhero who is also a Neo-Prague soap and cleaning-accessories brand mascot.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated 90s superhero caricature proportions (~5.5 heads tall heroic V-taper): impossibly broad triangular chest, tiny waist, giant chiseled chin, and a huge beaming grin of oversized blindingly white perfect teeth with a crisp 4-point comic lens-flare sparkle.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy bleach-white vinyl, mirror chrome, electric soap-aqua enamel, canary-yellow rubber, and iridescent soap-bubble highlights.
- Hyper-saturated jewel and neon colors—hilariously earnest, dazzling 90s arcade mascot-superhero attitude.

CHARACTER DESIGN (CAPTAIN CLEANUP — FLYING 9:16 PORTRAIT):
- Composition: Compose Captain CleanUp hovering heroically mid-air in a dynamic 3/4 flying pose with ~8–10% clean #000000 headroom and full clearance for his billowing cape and soap-bubble jet plumes.
- Costume & Mascot Gear: Glossy Vibrant Sky-Cerulean / Electric Soap-Aqua domino mask, polished superhero boots, and a giant billowing Microfiber Superhero Cape; Glossy Crisp Bleach-White hero bodysuit with a sparkling Soap-Bubble Emblem on his huge chest; oversized armored Canary-Chrome rubber dish-gloves (with folded cuffs); and a utility belt packed with miniature spray bottles and sponges.
- External Flight & Weapons: A twin pressurized Suds-Jet Detergent Jetpack strapped under his cape blasting iridescent pearlescent-aqua soap-bubble plumes; holding a Pressurized Foam-Sprayer in one gloved hand and a gleaming Telescopic Chrome Squeegee-Lance in the other.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging his outer ink outlines (no bloated blurry outer halo): Electric Ice-Aqua on the left edge and Sparkling Lemon-White on the right edge, cleanly separating his Bleach-White suit and dark ink outlines from the #000000 background.
```

---

### Ready-to-Run Prompt: Vendula (`VENDULA-08`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Locked output: `assets-src/key-art/vendula_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single full-body Hero Key-Art illustration of VENDULA, an over-the-top 90s arcade caricature of an ultra-glamorous Neo-Prague luxury boutique shopaholic.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated 90s arcade caricature proportions (~5.2 to 5.5 heads tall including towering platform heels): impossibly tiny wasp waist, exaggerated voluptuous hourglass bust and hips, long sleek legs, and an expressive glamorous face with glossy pouty lips blowing a Hot Bubblegum-Pink bubblegum bubble.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size.
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy bubblegum-pink patent leather, mirror chrome, champagne-gold foil, fluffy snow-white marabou fur, and sparkling diamond highlights.
- Hyper-saturated jewel and neon colors—hilariously dramatic, ultra-boujee 90s arcade fashionista attitude.

CHARACTER DESIGN (VENDULA — 9:16 PORTRAIT):
- Composition: Compose Vendula in a dynamic 3/4 supermodel hip-pop stance with ~8–10% clean #000000 headroom above her towering hair bow and full horizontal clearance for her stacks of designer shopping bags.
- Hair & Eyewear: Towering voluminous Platinum-Blonde bouffant / high bubble-ponytail crowned with a giant glossy Champagne-Gold hair bow, plus oversized Hot-Pink Heart-Frame Smart-Sunglasses perched down on her nose so her expressive eyes peek playfully over the rims.
- Outfit & Footwear: Form-fitting Glossy Hot Bubblegum-Pink / Flamingo-Rose patent-leather cropped boutique jacket and micro-miniskirt trimmed with fluffy Snow-White faux-marabou fur, a sparkling Diamond-Chrome chain belt, and towering 18cm Mirror-Chrome Stiletto Platform heels.
- External Boutique Gear: Stacks of glossy pink, white, and champagne-gold ribboned designer shopping bags and hatboxes dangling from one forearm, while her other hand holds up a glowing Champagne-Gold Platinum VIP Credit Card alongside a crystal-chrome Haute-Parfum atomizer at her belt.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging her outer ink outlines (no bloated blurry outer halo): Hot Bubblegum-Pink on the left edge and Sparkling Diamond-Champagne on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Maxmilián (`MAXMILIAN-10`) Stage 1 **Hero Key-Art**

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Locked output: `assets-src/key-art/maxmilian_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), matching the chunky 1990s arcade comic ink line weight, airbrushed speculars, and tight rim-light style of the attached Kira Hero Key-Art, and matching the sharp caricature facial expressiveness of the attached Bozena Hero Key-Art, paint a single full-body Hero Key-Art illustration of MAXMILIAN, an over-the-top 90s arcade caricature of a booming, Neo-Baroque Sun-King Civic Patron and philanthropist-magnate.

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Exaggerated monumental "Walking Baroque Palace" caricature proportions (~5.3 to 5.6 heads tall): broad, imposing sunburst shoulders, proud chest, sturdy theatrical stance, and an expressive 40s–50s Lion-King face with strong eyebrows, a neat royal Van Dyke goatee, unobstructed expressive eyes, and a dazzling, magnanimous wide grin.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size (NO tiny micro-filigree, NO microscopic lace).
- Deep crushed near-black shadow troughs contrasted against razor-sharp chiseled platinum-chrome, glossy vermilion lacquer, luminous saffron-gold silk, deep lapis-lazuli enamel, and blazing hard-light highlights.
- Hyper-saturated jewel and neon colors—jubilant, unapologetically grand 90s arcade Neo-Baroque attitude.

CHARACTER DESIGN (MAXMILIAN — 9:16 TALL PORTRAIT FRAMING):
- Tall 9:16 vertical portrait canvas: compose Maxmilián in a proud 3/4 Sun-King conductor stance facing right with ~8–10% clean #000000 headroom above his towering filigree pauldrons and Neo-Ruff sun-rays, and full horizontal clearance for his billowing mantle and extended Scepter-Cane.
- Hair & Sun-King Neo-Ruff: Swept-back, voluminous sculpted mahogany-chestnut lion's-mane curls streaked with silver-gold (natural hair, NO powdered wig), framed by a sculptural Sun-King Neo-Ruff combining chunky scalloped ivory-gold Venetian lace petals backed by 3–5 crisp, oversized geometric glowing Incandescent Sun-Gold hard-light sun-rays.
- Armor & Mantle: Towering 3D-printed Chiseled Platinum-Chrome and Liquid Gold cathedral-arch pauldrons rising past his ears; a sweeping, floor-length asymmetrical Imperial Saffron-Gold kinetic-jacquard ceremonial mantle anchored to his back/left shoulder and billowing dramatically to the left, decorated along the hem with large, bold glowing Electric Lapis-Prism sunbursts and orbital-constellation arcs.
- Doublet, Heraldry & Boots: High-collared glossy Imperial Vermilion-Scarlet doublet adorned with 3 oversized, high-contrast enameled and glowing guild medallions across his chest and sash (an Orbital Ring, a Cathedral Arch, and a Blooming Sun-Leaf), plus a glowing blown Murano Glass Pomander-Diffuser pin on his lapel puffing stylized golden-prism blossoms; voluminous tailored breeches tucked into knee-high articulated Deep Lapis-Lazuli and Platinum-Chrome boots.
- External Regalia & Props: Right hand (forward) wielding a chunky Baroque Orbital-Orrery Scepter-Cane topped with a miniature spinning sapphire-glass-and-gold orbital habitat orrery; left forearm wearing an oversized external Articulated Platinum & Lapis Clockwork Gauntlet with an exposed Sapphire & Meteorite-Gold Chronometer-Astrolabe strapped over the cuff projecting crisp concentric Electric Lapis-Prism orbital rings.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging his outer ink outlines (no bloated blurry outer halo): Blazing Sun-Saffron Gold on the left edge and Electric Lapis-Prism Blue on the right edge, cleanly separating every dark ink outline from the #000000 background.
```

---

### Ready-to-Run Prompt: Feral Nurse (`feral_nurse`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (~5-head proportion, chunky comic ink, and tight dual rim-light anchor—do NOT copy Kira's giant hair volume), and `assets-src/portraits/feral_nurse_portrait.png` (scraggly ponytail, crazed expression, costume, cap, headset, and purple bio-claw identity landmarks). Locked output: `assets-src/key-art/feral_nurse_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the compact ~5-heads-tall arcade body proportions, chunky black comic ink outlines, and tight dual rim-light style of the second attached Kira image (CRITICAL: do NOT copy Kira's giant lush hair volume), and using the third attached Feral Nurse image for her exact scraggly small ponytail, crazed expression, torn clinic mini-dress, red-cross cap, headset, and spiked purple bio-claws (completely discard the third image's tall proportions and white backdrop), paint an over-the-top full-body Stage 1 Key-Art illustration of FERAL NURSE as a completely unhinged, rabid 1990s Neo-Geo / Darkstalkers arcade caricature on a solid pitch-black (#000000) background.

CRITICAL REDESIGN FOCUS — HAIR & RABID MANIA:
- LESS PROMINENT, SCRAGGLY PONYTAIL (NO rich or voluminous hair): Give her a MUCH smaller, thinner, wild, messy spiky-tangled golden-blonde ponytail (matching the compact scruffy ponytail size of the third image, NOT a lush curling waterfall), with jagged wind-frazzled strands and uneven spiky bangs framing her face so her crazed head, cap, headset, and giant claws take 100% of the spotlight.
- EXTREME CRAZED & SALIVATING EXPRESSION: Make her look completely berserk, rabies-frenzied, and unhinged—eyes bulging wide with bloodshot veins, glowing Electric Magenta irises and tiny maniacal glowing pinprick pupils, twisted manic grin/snarl with jaws cranked wide open showing crooked razor fangs, a wild curled tongue flicking out, and COPIOUS thick glistening ropes, frothy foam, and heavy translucent neon-magenta/pearlescent drool and saliva streaming and dripping down from her fangs, tongue, and chin!

CHARACTER & POSE (9:16 PREDATORY CROUCH):
- Full-body dynamic 9:16 deep predatory ambush crouch perched high on mirror-gloss white red-cross stiletto heels, front colossal ~2x oversized glossy violet-magenta chitin bio-claw forearm with crimson dorsal horn-spikes and huge curved ivory-amber talons slashing aggressively toward the viewer, rear colossal bio-claw cocked wide—completely uncropped with ~8% clean #000000 margin around all talons, hair tips, and heels.
- Tilted white red-cross nurse cap, chunky chrome-and-obsidian over-ear headphones glowing Electric Magenta with sharp Optical-Cloak Cyan phase sparks, studded choker, razor-tattered glossy pearl-white red-cross clinic mini-dress, utility belt with red-cross med pouch, and tattered charcoal-plum thigh-high stockings webbed with glowing magenta bio-veins.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, ZERO floating UI, and ZERO text.
- Tight, crisp dual neon rim lighting hugging her outer black comic ink outlines (no bloated blurry outer halo): Electric Magenta on the left edge and Optical-Cloak Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Carapace Brute (`brute`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (chunky comic ink weight & tight dual rim-light anchor), and `assets-src/portraits/brute_portrait.jpg` (acid-lime physique, volcanic spiked shell, shredded biohazard lab coat & vials identity). Locked output: `assets-src/key-art/brute_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, crushed near-black shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the bold chunky black comic ink line weight, arcade caricature exaggeration, and tight dual rim-light style of the second attached Kira image, and using the third attached Carapace Brute portrait for his roaring green-skinned mutated biohazard-lab-coat identity (discarding its dark room background), paint a completely UNHINGED, OVER-THE-TOP full-body Stage 1 Key-Art illustration of CARAPACE BRUTE in 1990s Neo-Geo / Marvel vs. Capcom arcade fighting-game style.

CRITICAL ANATOMY RULE — 100% ORGANIC MUTATION, ZERO EQUIPMENT:
- STRICTLY NO manufactured armor, NO straps, NO buckles, NO belts, NO metal rivets, NO leather fingerless gloves, NO boots or crafted gauntlets!
- ALL armor plates across his shoulders, forearms, giant fists, knuckles, knees, and shins MUST be ragged, asymmetrical ORGANIC MUTATION OUTGROWTHS—jagged bone horns, thick volcanic amber-orange chitin plates, and fused shell spurs erupting directly out of cracked, torn, blood-veined acid-lime muscle flesh (with glowing red fissures and oozing yellow bio-slime where bone/shell bursts through skin)!
- His ONLY clothing remnant is the shredded, ragged white scientist lab coat (with yellow biohazard triangle patch and two glowing green glass mutagen vials in the torn chest pocket) bursting apart around his monstrous organic spiky carapace shoulders and huge red-veined beer-belly!

MORE OVER-THE-TOP & UNHINGED:
- Crank up the wild arcade monster mania: asymmetric bulging bloodshot amber eyes popping slightly out of jagged sockets, maniacal craggy brow, extra-tall jagged fiery molten-amber dorsal shell spikes erupting up behind his head, jaws unhinged wide in an insane berserk roar with a wild thrashing crimson tongue and thick strings of golden-acid drool spraying off his crooked fangs!
- Dynamic wide 3:4 full-body brawler crouch (~8% clean #000000 margin, 100% uncropped): huge bare clawed mutant feet smashing forward, right colossal mutated spiky-chitin fist shattering/crushing a glowing toxic-green glass mutagen vial with splashing green mutagen sparks, left titanic bone-knuckled mutant fist coiled high to slam!

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, ZERO UI, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines (no bloated outer halo): Electric Acid Bio-Lime on the left edge and blazing Molten Carapace Amber on the right edge.
```

---

### Ready-to-Run Prompt: Rabid MutDog (`mutdog`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/portraits/mutdog_portrait.png`. Locked output: `assets-src/key-art/mutdog_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy, matching ONLY the bold chunky black comic ink line weight, arcade caricature exaggeration, and tight dual rim-light style of the second attached Kira image, and matching the exact mutated hound design of the third attached Rabid MutDog image (discarding its white background), paint a single dynamic full-body Stage 1 Key-Art illustration of RABID MUTDOG in over-the-top 1990s Neo-Geo / Darkstalkers arcade style.

- Lean, hyper-muscular toxic acid-lime mutant hound coiled in a wild mid-lunge predatory pounce (~8% clean #000000 margin around all claws, tail, and glowing lures—100% uncropped).
- Twin long curved organic stalker-antennae tipped with blazing molten-amber/orange angler-lure bulbs crackling with fiery sparks, giant bulging bloodshot amber eyes, bristling purple-red pustule spine ridge, wide snapping fang jaws with curling tongue and heavy frothy strings of drool.
- Isolated on solid #000000 with tight Electric Acid Bio-Lime (left) + Molten Angler-Amber (right) dual neon rim light.
```

---

### Ready-to-Run Prompt: Chitin Stalker (`stalker`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference) and `assets-src/key-art/skitter_key_art.png` (smooth wet-gloss arcade airbrush chitin & bold comic ink anchor). Locked output: `assets-src/key-art/stalker_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy, and matching the smooth wet-gloss chitin bevels, bold chunky black comic ink line weight, and tight dual rim-light style of the attached Cobalt Skitter Key-Art, paint a single dynamic full-body Stage 1 Key-Art illustration of CHITIN STALKER in over-the-top 1990s Neo-Geo / Marvel vs. Capcom arcade style.

STYLE & RENDERING (CRITICAL — ZERO CROSS-HATCHING):
- Smooth 1990s arcade wet-gloss airbrush gradients and bold, smooth black comic ink outlines with razor-sharp white/neon specular highlights.
- STRICTLY ZERO scratchy cross-hatching, ZERO fine pen-and-ink stippling, ZERO speckled splatter noise, and ZERO fibrous matte horror wrinkles.
- Fast, feral crimson-pink biomechanical chitin mantis predator crouched to slash (~8–10% clean #000000 margin around both scythe tips, dorsal spikes, and talons—100% uncropped).
- Giant bulging bloodshot toxic-yellow eyeball, roaring yellow-fanged maw with wild magenta tongue and heavy glowing neon-lime venom drool, overlapping golden-amber and hot-magenta carapace plates bristling with curved crimson dorsal horn-spikes, and twin colossal biological scythe-blade forelimbs dripping neon-lime venom.
- Isolated on solid #000000 with tight Electric Crimson-Magenta (left) + Toxic Acid-Lime (right) dual neon rim light.
```

---

### Ready-to-Run Prompt: Bile Spitter (`spitter`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference) and `assets-src/key-art/feral_nurse_key_art.png` (smooth wet-gloss arcade airbrush & bold comic ink anchor). Locked output: `assets-src/key-art/spitter_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy, and matching the smooth wet-gloss arcade airbrush shading, bold chunky black comic ink line weight, and tight dual rim-light style of the attached Feral Nurse Key-Art, paint a single dynamic full-body Stage 1 Key-Art illustration of BILE SPITTER in over-the-top 1990s Neo-Geo / Marvel vs. Capcom arcade style.

STYLE & RENDERING (CRITICAL — ZERO CROSS-HATCHING & ZERO BAKED PROJECTILE STREAM):
- Smooth, wet-gloss 1990s arcade airbrush shading on taut fuchsia-crimson skin and translucent glowing pustules paired with bold, smooth black comic ink outlines.
- STRICTLY ZERO scratchy pen-and-ink cross-hatching, ZERO porous/pitted matte skin folds, ZERO fibrous sinew hatching, ZERO clothing/loincloth, and ZERO wide horizontal projectile stream baked across the frame.
- Hunched, wiry fuchsia-crimson acid disrupter lunging in a 3/4 stance on solid #000000 (~8–10% clean #000000 margin on all 4 sides—100% uncropped), with giant bulging toxic-yellow eyes, bloated glowing acid-yellow dorsal bio-pustules, bone-yellow & crimson dorsal horns, and a wide roaring fanged maw with a thrashing tongue dripping compact frothy neon acid-lime bile around the jaws.
- Tight Hot Bio-Magenta (left) + Electric Acid-Lime (right) dual neon rim lighting on solid #000000.
```

---

### Ready-to-Run Prompt: Cobalt Skitter (`skitter`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/mutants/crawler_spritesheet.png` (middle blue row). Locked output: `assets-src/key-art/skitter_key_art.png`.

```text
Fierce 6-legged Deep Cobalt-Blue & Royal Indigo spiked beetle tank-crawler rearing up on solid #000000 with bold chunky black comic ink, glowing Astral-Cyan compound eyes, crimson mandible snout dripping neon-lime slime, twin crackling antennae, and tight Electric Astral-Cyan (left) + Hot Bio-Magenta (right) dual neon rim lighting.
```

---

### Ready-to-Run Prompt: Spore Mite (`larva`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/mutants/crawler_spritesheet.png` (top green row). Locked output: `assets-src/key-art/larva_key_art.png`.

```text
Volatile bloated Acid-Lime & Chartreuse bio-bomb mite rearing up on solid #000000 with bold chunky black comic ink, cracked glowing spore blisters along its back, popping bloodshot yellow eyes, blood-crimson snout spraying frothy neon-lime slime, and tight Electric Acid-Lime (left) + Volatile Spore-Yellow (right) dual neon rim lighting.
```

---

### Ready-to-Run Prompt: Pyre Stinger (`stinger`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/mutants/crawler_spritesheet.png` (bottom amber-crimson row). Locked output: `assets-src/key-art/stinger_key_art.png`.

```text
Superheated volcanic Molten-Amber & Scorching Crimson thermal sniper crawler rearing up on solid #000000 with bold chunky black comic ink, glowing white-hot magma abdominal fissures, fiery crimson armored brow, ember-spewing jaws, crackling antennae, and tight Blazing Solar-Amber (left) + Scorching Pyre-Crimson (right) dual neon rim lighting.
```

---

### Ready-to-Run Prompt: Xenomorph Matriarch (`boss`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/mutants/matriarch_intact.png`. Locked output: `assets-src/key-art/matriarch_key_art.png`.

```text
Towering multi-limbed Stage 12 Apex Boss alien chitinous hive queen roaring on solid #000000 with bold chunky black comic ink, iridescent jewel-gloss magenta/cyan/emerald/solar-gold segmented exoskeleton, swept whip-antennae, gigantic serrated dorsal wing-fins, serrated mantis-scythe forelimbs, incandescent molten-gold & cyan abdominal egg-sac blisters dripping toxic neon-lime Xeno Slime, and tight Electric Hive-Magenta (left) + Acid Xeno-Lime (right) dual neon rim lighting.
```

---

### Ready-to-Run Prompt: Wirehead (`wirehead`) Stage 1 **Key-Art** *(Transhuman Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (general 1990s arcade art style, ~5-head proportion baseline & comic ink line-weight anchor ONLY—do NOT copy Kira's features), and `assets-src/key-art/feral_nurse_key_art.png` (unhinged arcade villain expressiveness). Locked output: `assets-src/key-art/wirehead_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the general 1990s arcade art style, ~5-heads-tall Medium-tier (0.94x Kira) body proportions, chunky black comic ink line weight, and tight dual rim-light style of the second attached Kira image (CRITICAL: do NOT copy Kira's facial features, hairstyle, or outfit), and matching the manic arcade expressiveness of the third attached Feral Nurse image, paint a single full-body Stage 1 Key-Art illustration of WIREHEAD, a blissed-out Aevum Labs dopamine-halo cultist on a solid pitch-black (#000000) background.

CHARACTER & POSE (9:16 LEVITATING BLISS POSE — MEDIUM TIER 0.94x):
- Full-body ~5 heads tall levitating lotus/tiptoe trance pose (~8% clean #000000 margin around all halo sparks, baton tips, and toes—100% uncropped).
- Head & Dopamine Halo: Over-the-top ecstatic blissed-out grin with drooling corner saliva, wide dilated glowing Electric Dopamine-Lime pupils shaped like tiny smiley-faces, shaved/cropped clinical hair with Mirror-Chrome temple neural ports wired via thick coiled neon-lime fluid tubes up into a giant floating Mirror-Chrome & Electric Dopamine-Lime circular Dopamine Halo ring crowning his head.
- Outfit & Props: Glossy Clinical Pearl-White and Sterile Mint-Teal padded Aevum Labs patient jumpsuit with a big glowing circular chest Dopamine Meter gauge pinned to 100% MAX, wielding a crackling Mirror-Chrome Neuro-Bolster Tuning-Fork Baton radiating concentric Electric Clinical-Cyan armor-bolster rings.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Electric Dopamine-Lime on the left edge and Electric Clinical-Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Headspace (`headspace`) Stage 1 **Key-Art** *(Transhuman Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` and `assets-src/key-art/kira_key_art.png` (general 1990s arcade art style, bold comic ink line weight & tight dual rim-light anchor ONLY—do NOT copy Kira's features). Locked output: `assets-src/key-art/headspace_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), and matching ONLY the general 1990s arcade art style, bold chunky black comic ink line weight, and tight dual rim-light style of the second attached Kira image (CRITICAL: do NOT copy Kira's facial features, hairstyle, or outfit), paint a single full-body Stage 1 Key-Art illustration of HEADSPACE, a smug disembodied tech-bro severed head mounted on an Aevum Labs quad-rotor hover drone on a solid pitch-black (#000000) background.

CHARACTER & POSE (3:4 HOVERING DRONE UNIT — SMALL TIER 0.72x BOLD/ICONIC LoD):
- Compact Small-tier (0.72x Kira height) Bold/Iconic silhouette with thick, punchy outer black comic ink (~8% clean #000000 margin around all rotors, clamps, and dangling cables—100% uncropped).
- Zero human torso or limbs: an oversized, smugly grinning tech-bro severed head with slick swept hair and glowing wraparound Electric Astral-Cyan AR smart-visor shades, plugged directly into a chunky Mirror-Chrome and Deep Royal Cobalt-Blue quad-rotor hover collar blasting downward Electric Astral-Cyan plasma downdrafts.
- Twin articulated Mirror-Chrome & Hot Siphon-Magenta leech siphon-clamps extending forward from the drone chassis, a glowing crimson-magenta Pierce laser lens under the chin mount, and a coiled pink nutrient loop tube + sparking severed neural tendrils dangling beneath the collar.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Electric Astral-Cyan on the left edge and Hot Siphon-Magenta on the right edge.
```

---

### Ready-to-Run Prompt: Venus-99 (`venus_99`) Stage 1 **Key-Art** *(Transhuman Standard — Over-the-Top Floating Face, Electric-Wire Waist & Loose Floating Arms)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference). Locked output: `assets-src/key-art/venus_99_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for 1990s Neo-Geo / Marvel vs. Capcom arcade cabinet mirror-gloss airbrush rendering, bold black comic ink outlines, deep crushed near-black shadows, and razor-sharp neon specular highlights (do NOT include any text, logos, or tentacles), paint a single full-body Stage 1 Key-Art illustration of VENUS-99, an over-the-top modular cyber-siren gynoid, isolated on a solid pitch-black (#000000) background.

SILHOUETTE & ANATOMY — EXTREME OVER-THE-TOP CARICATURE (CRITICAL):
1. FLOATING FACE MASK ONLY (ZERO HEAD, ZERO CRANIUM, ZERO HAIR, ZERO NECK):
   - There is NO head, NO bald skull dome, NO hair, and NO neck!
   - Floating in mid-air above the strapless chest in empty pitch-black (#000000) space is ONLY a thin, sculpted, semi-robotic porcelain-and-chrome FRONT FACE MASK (cropped cleanly just above the arched eyebrows and curving along the cheekbones down to the chin, with open black void above, behind, and below it).
   - The floating face is breathtakingly beautiful and glamorous: one large glowing Electric-Cyan & Hot-Magenta cyber-eye wide open with long sweeping dark eyelashes, the other eye playfully blinking/winking shut with ultra-long dramatic doll eyelashes, subtle porcelain cyber-seam lines on the cheeks, a glowing Hot-Magenta beauty mark, and luscious glossy crimson-magenta lips.
2. EXTREME HOURGLASS FIGURE & EXTREMELY THIN WAIST OF ELECTRIC WIRES ONLY:
   - Push an absurdly exaggerated, impossible 1990s arcade hourglass figure:
   - TOP: A huge, hyper-voluptuous, absurdly endowed high-gloss Porcelain-Ivory, Mirror-Chrome & Hot-Magenta strapless sweetheart bust module (with a glowing Electric-Cyan diamond Aegis core at the center of the cleavage, and NO neck or shoulder sockets on top—just a clean strapless bust module).
   - WAIST (EXTREMELY THIN — ELECTRIC WIRES ONLY): Between the bottom of the strapless bust module and the top of the hips, the waist pinches inward to an EXTREMELY THIN, needle-narrow corset pinch consisting ONLY of 4 to 5 glowing, intertwined, sparking Electric-Cyan and Hot-Magenta high-voltage electric wires/cables! Wide open pitch-black (#000000) background is completely visible on the left and right of this tiny wire bundle!
   - HIPS & LEGS: Below the razor-thin wire waist, the silhouette flares dramatically outward into super-wide, hyper-curvy high-gloss Porcelain-Ivory & Mirror-Chrome modular hips and voluptuous thighs encircled by glowing Hot-Magenta magnetic separation rings, tapering down to sleek robotic calves and towering 25cm razor-spiked Mirror-Chrome & Hot-Magenta stiletto heels planted on an eye-level floor plane.
3. LOOSE FLOATING ARMS WITH LONG BEAUTIFUL TALONS / NAILS:
   - There are NO shoulders attached to the torso! Both arms are completely detached, LOOSE FLOATING porcelain-and-chrome forearm/upper-arm segments hovering in mid-air beside her body with wide empty #000000 air-gaps between every segment.
   - Both floating hands feature extravagant, sensual, extra-long curved razor-sharp beautiful Hot-Magenta and Mirror-Chrome talons/nails (8cm gleaming manicured siren claws) posed expressively in mid-air.

LIGHTING & BACKGROUND:
- Tall 9:16 vertical canvas with ~9–10% clean solid pitch-black (#000000) margin on all 4 sides (100% uncropped).
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging all outer black comic ink outlines: Hot Influencer-Magenta on the left edge and Electric Ring-Light Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Eve (`eve`) Stage 1 **Key-Art** *(Transhuman Standard — Conservative Proportion-Readable Pose)*

> **Attach:** `assets-src/key-art/eve_key_art.png` (character design features—brain-afro, chrome neural headset, winking tongue-out face, absurdly endowed bust in chrome underbust cups, exposed midriff, curvy chrome robotic limbs & purple smartphone), `assets-src/key-art/vendula_key_art.png` (conservative, upright eye-level 3/4 standing pose & ~5-heads-tall full-body proportion anchor), and `assets-src/title/title_logo_0.png` (1990s arcade mirror-gloss airbrush & neon color energy reference). Locked output: `assets-src/key-art/eve_key_art.png`.

```text
Using the first attached Eve character reference ONLY for her exact character design features (her exposed pink brain-afro hairdo, chrome neural headset, winking tongue-out human face, absurdly endowed warm-skinned bust in chrome underbust cups, exposed midriff, curvy Mirror-Chrome robotic arms/thighs/stiletto legs with glowing magenta vents, and purple triple-camera smartphone with glowing pink brain logo—CRITICAL: completely discard the first image's high-angle foreshortened camera perspective!), matching the conservative, grounded, eye-level upright 3/4 standing pose and ~5-heads-tall sole-to-crown full-body arcade proportions of the second attached Vendula Key-Art, and matching the 1990s arcade mirror-gloss airbrush rendering, bold black comic ink outlines, and crushed shadow contrast of the third attached NEON BREACH title emblem, paint a single full-body Stage 1 Key-Art illustration of EVE on a solid pitch-black (#000000) background.

CRITICAL POSING & PROPORTION CORRECTION (NO FORESHORTENING, NO HIGH-ANGLE SELFIE LENS):
- Straight-on eye-level orthographically clean 3/4 upright standing pose (~5 heads tall from stiletto soles to top of brain-afro, ~8% clean #000000 margin around all sides—100% uncropped).
- Both Mirror-Chrome stiletto-heeled feet planted clearly on the same level floor baseline so the full length and true proportions of her head, torso, hips, thighs, knees, calves, and ankles are 100% visible and un-distorted.
- NO arm or hand thrust toward the camera lens and NO perspective distortion: her left robotic chrome arm holds the metallic-purple triple-camera smartphone (with glowing neon-pink brain logo on the back) comfortably beside her shoulder/chest at normal body depth without foreshortening, while her right robotic chrome hand flashes a playful V peace sign beside her cheek.

CHARACTER DESIGN (OVER-THE-TOP & EXPRESSIVE):
- Head & Brain-Afro: Exposed, glossy bubblegum-magenta convoluted human brain crowning her head like a stylized curly perm/afro hairdo, cradled at the back and sides by a chunky Mirror-Chrome neural headset with glowing hot-magenta circular ear-pods and thick looped pink neural cables behind her neck, plus a sleek silver V-shaped cybernetic forehead plate.
- Face: Cute, glamorous, warm-skinned human female face with bold arched eyebrows, long eyelashes, one bright cyan-blue eye open and the other eye playfully winking, glossy red lips open with her tongue sticking out playfully (ZERO glasses).
- Torso & Absurdly Endowed Bust: Absurdly endowed, hyper-voluptuous warm-skinned cleavage supported by glossy Mirror-Chrome underbust cups with glowing hot-magenta circular power nodes on the outer sides, paired with a toned natural warm-skinned exposed midriff/abs framed by chrome collar and hip joints.
- Robotic Chrome Arms, Curvy Thighs & Stiletto Legs: Articulated Mirror-Chrome robotic arms with glowing hot-magenta joint rings and hot-pink manicured fingernails; wide, curvy Mirror-Chrome robotic hips and voluptuous armored chrome thighs with glowing hot-magenta neon slot vents, articulated chrome knee joints, sleek chrome lower legs, and high-heeled Mirror-Chrome stiletto feet with magenta accents.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Bold, chunky 1990s arcade black comic ink outlines with tight, crisp dual neon rim lighting hugging her outer silhouette: Hot Cyber-Magenta on the left edge and Electric Astral-Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Cranium-Bot (`cranium_bot`) Stage 1 **Key-Art** *(Transhuman Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png` (general 1990s arcade art style & comic ink line-weight anchor ONLY), and `assets-src/key-art/brute_key_art.png` (chunky arcade mech/monster weight). Locked output: `assets-src/key-art/cranium_bot_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the general 1990s arcade art style, Medium-tier (1.02x Kira) comic ink line weight, and tight dual rim-light style of the second attached Kira image, and matching the chunky arcade brawler presence of the third attached Brute image, paint a single full-body Stage 1 Key-Art illustration of CRANIUM-BOT, Aevum Labs' comically top-heavy exposed-brain shielded calculator mech on a solid pitch-black (#000000) background.

CHARACTER & POSE (3:4 TOP-HEAVY CALCULATOR MECH — MEDIUM TIER 1.02x):
- Comically top-heavy ~4.5 heads tall silhouette (~8% clean #000000 margin around dome, gauntlets, and stubby feet—100% uncropped).
- Giant Reinforced Crystal Cranial Dome occupying the upper half of its bulbous Royal Amethyst-Violet and Mirror-Chrome torso, housing a massive, throbbing bioluminescent Pink-Violet Hyper-Brain crackling with golden-cyan neural lightning arcs, with two furious glowing Electric-Cyan LED optical visor eyes mounted on the front collar rim.
- Glowing hexagonal Electric Shield-Cyan barrier projector core embedded in its belly (projecting faint geometric cyan hex-shield facets), two oversized articulated chrome-and-amethyst hydraulic slam-gauntlets raised to crush, and comically tiny, stubby chrome turtle-legs struggling to balance its massive cranial weight (telegraphing its comical prone topple whenever direct HP damage breaks its 10 Shield).

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Electric Neural-Violet on the left edge and Electric Shield-Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Cortex-Crank (`cortex_crank`) Stage 1 **Key-Art** *(Transhuman Standard — Medium `0.88×`)*

> **Attach:** `assets-src/title/title_logo_0.png` (1990s arcade gloss/contrast), `assets-src/key-art/kira_key_art.png` (Medium comic ink line weight & tight dual rim-light anchor ONLY), and the Cortex-Crank concept reference (design features ONLY—upgrade from gritty scratched 3D steel to smooth mirror-gloss 90s arcade airbrush, uncrop dome & boots, add cyan counter-rim). Locked output: `assets-src/key-art/cortex_crank_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for 1990s Neo-Geo / Marvel vs. Capcom mirror-gloss airbrush rendering and crushed shadow contrast, and matching ONLY the general 1990s arcade art style, bold smooth black comic ink outlines, and tight dual rim-light style of Kira's Key-Art, paint a single full-body Stage 1 Key-Art illustration of CORTEX-CRANK, a comically top-heavy Aevum Labs exposed-brain cyber-gremlin brawler on a solid pitch-black (#000000) background.

CHARACTER & POSE (1:1 COMPACT CYBER-GREMLIN BRAWLER — MEDIUM TIER 0.88x):
- Grounded, conservative eye-level 3/4 wide-stanced brawler pose with both heavy chrome boots planted cleanly on a level baseline (~9% clean #000000 margin on all four sides—top of glass brain dome and bottoms of both boots 100% uncropped).
- Giant glistening Bubble-Pink convoluted brain encased in a glossy rounded glass dome (with crisp specular arc & subtle Electric Neural-Cyan internal sparks), fed by chunky coiled Blazing Crimson-Orange plasma hoses bolted to the rear dome bracket.
- Oversized hooked caricature human nose, scowling downturned mouth, thick angry black eyebrow, glowing Blazing Crimson-Orange bionic eye, and huge circular glowing crimson-orange temple ear-reactor bolted into a clean, smooth Mirror-Chrome jaw-collar (ZERO gritty scratches or distressed rust).
- Compact, stocky Mirror-Chrome cyber-brawler torso with glowing crimson chest vents, spiked chrome left shoulder pauldron, chunky piston-knuckle gauntlets raised in a feisty boxing stance, and wide-planted rounded chrome boots.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO floor reflection, ZERO grey haze, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Blazing Crimson-Orange on the left edge and Electric Neural-Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Flex-Dork (`flex_dork`) Stage 1 **Key-Art** *(Transhuman Standard — Large `1.34×`, 2-Slot)*

> **Attach:** `assets-src/title/title_logo_0.png` (1990s arcade gloss/contrast), `assets-src/key-art/chad_frame_key_art.png` (2-slot Large High-Detail cyber-armor scale & ink anchor), and the Flex-Dork concept reference (design features ONLY—strip floating comic exclamation marks, eliminate bloated red aura & muddy brown boots, add Electric Cyber-Cyan counter-rim). Locked output: `assets-src/key-art/flex_dork_key_art.png`.

```text
Using the attached NEON BREACH title emblem ONLY for 1990s Neo-Geo / Marvel vs. Capcom mirror-gloss airbrush rendering and crushed shadow contrast, and matching the massive 2-slot Large-tier (1.34x Kira) High-Detail surface craft and bold smooth black comic ink outlines of Chad-Frame's Key-Art, paint a single full-body Stage 1 Key-Art illustration of FLEX-DORK, an Aevum Labs over-augmented cyber-hulk piloted by his own ecstatic bowl-cut nerd head on a solid pitch-black (#000000) background.

CHARACTER & POSE (3:4 HEAVYWEIGHT 2-SLOT CYBER-HULK — LARGE TIER 1.34x HIGH DETAIL LoD):
- Conservative, grounded, eye-level 3/4 triumphant flexing stance with both heavy boots planted firmly on a level baseline (~9% clean #000000 margin on all four sides—hair, dorsal hoses, fists, and boots 100% uncropped).
- Impossibly broad-shouldered, hyper-sculpted Glossy Mirror-Chrome and Deep Gunmetal-Indigo cyber-hulk torso, massive armored pauldrons, twin dorsal neural-hose manifolds, glowing Blazing Hyper-Crimson armor slits and glowing crimson "X" waist-buckle core, huge exposed muscular warm-skinned biceps flex-bursting between chrome shoulder caps and heavy piston-driven cyber-gauntlets, sculpted chrome-and-indigo thigh/shin armor, and heavy treaded Mirror-Chrome & Gunmetal combat boots (ZERO muddy brown).
- THE COMEDIC CONTRAST GAG (CRITICAL): Sprouting out of the colossal cyber-collar on a stretched, comically scrawny sinewy human neck is an ecstatic, goofy human nerd head with a shiny chestnut-brown bowl-cut, huge wide manic blue-white eyes, and a screaming open-mouthed grin flashing oversized glinting metal braces. STRICTLY ZERO floating comic exclamation marks, ZERO floating SFX symbols, and ZERO detached graphics anywhere in the frame.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO floor shadow, ZERO bloated outer red haze, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Blazing Hyper-Crimson on the left edge and Electric Cyber-Cyan on the right edge.
```

---

### Ready-to-Run Prompt: Chad-Frame (`chad_frame`) Stage 1 **Key-Art** *(Transhuman Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png` (general 1990s arcade art style & comic ink anchor ONLY), and `assets-src/key-art/brute_key_art.png` (2-slot Large heavyweight scale & detail density reference). Locked output: `assets-src/key-art/chad_frame_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the general 1990s arcade art style, bold comic ink outlines, and tight dual rim-light style of the second attached Kira image, and matching the massive 2-slot Large-tier (1.44x Kira) heavyweight brawler presence and High-Detail surface craft of the third attached Carapace Brute image, paint a single full-body Stage 1 Key-Art illustration of CHAD-FRAME, Aevum Labs' hyper-sculpted golden "Gigachad" battle-mech piloted by a tiny raging tech-geek on a solid pitch-black (#000000) background.

CHARACTER & POSE (3:4 HEAVYWEIGHT 2-SLOT EXO-MECH — LARGE TIER 1.44x HIGH DETAIL LoD):
- Impossibly broad-shouldered, V-tapered Imperial Liquid-Gold and Deep Obsidian-Chrome battle-mech (~8% clean #000000 margin around all pauldrons, piledriver fists, and boots—100% uncropped).
- Sculpted anatomical golden pectoral & 8-pack abdominal armor plating, an absurdly square-jawed golden "Gigachad" mech helmet with a chrome pompadour crest, glowing Electric-Cyan wraparound alpha-shades, and a permanent sculpted smirk, plus colossal piston-driven golden piledriver fists venting blazing Overclock Rage-Orange exhaust flames.
- TRANSPARENT CHEST COCKPIT GAG (CRITICAL): Built right into the center of the mech's massive golden chest is a clear glowing Electric-Cyan glass cockpit canopy revealing a tiny, scrawny, pale, bespectacled tech-geek pilot inside—veins popping on his forehead, headset crooked, screaming in red-faced "Gamer-Tilt Overclock" fury while frantically mashing twin arcade flight-sticks!

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Blazing Liquid Solar-Gold on the left edge and Overclock Rage-Orange on the right edge.
```

---

### Ready-to-Run Prompt: Lucian Kestrel (`lucian_boss`) Stage 1 **Key-Art** *(Phase 1 Medium CEO Standard)*

> **Attach:** `assets-src/title/title_logo_0.png` and `assets-src/key-art/kira_key_art.png` (general 1990s arcade art style, Medium `1.05×` human scale & comic ink line-weight anchor ONLY—do NOT copy Kira's features). Locked output: `assets-src/key-art/lucian_boss_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), and matching ONLY the general 1990s arcade art style, normal human-sized ~5-heads-tall Medium-tier (1.05x Kira) body proportions, bold black comic ink line weight, and tight dual rim-light style of the second attached Kira image (CRITICAL: do NOT copy Kira's facial features, hairstyle, or outfit, and do NOT include any giant brain behind him), paint a single full-body Stage 1 Key-Art illustration of LUCIAN KESTREL ("The Optimizer", CEO of Aevum Labs) in his Phase 1 human-scale billionaire executive form on a solid pitch-black (#000000) background.

CHARACTER & POSE (9:16 NORMAL HUMAN-SCALE PHASE 1 CEO — MEDIUM TIER 1.05x):
- Normal human-scale (~5 heads tall, 1.05x Kira height) aristocratic transhumanist tech-billionaire standing in a commanding 3/4 orator pose (~8% clean #000000 margin around all coat tails, reticle hologram, and boots—100% uncropped).
- Outfit: Tailored high-collared Glossy Alabaster-White, Mirror Platinum-Chrome, and Imperial Liquid-Gold Aevum Labs executive exo-coat with a glowing golden Ouroboros chest medallion, crisp golden seam conduits, and polished platinum-and-gold executive boots.
- Head & Mannequin Tell: Swept-back silver-platinum hair, symmetrical Synthetic-Porcelain face with a smug, plastic tech-evangelist grin, glowing Electric Apex-Cyan cybernetic iris rings, and subtle glowing Molten-Gold hairline fractures cracking across his hollow porcelain cheek and temple (hinting that this body is a remote mannequin shell).
- Signature Props: Right forearm gauntlet projecting a sharp triangular Crimson-Gold hard-light Predictive Reticle lock-on hologram; left hand holding up a glowing golden Aevum Protocol Booster vial.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Electric Apex-Cyan on the left edge and Blazing Imperial Solar-Gold on the right edge.
```

---

### Ready-to-Run Prompt: The Ouroboros Brain (`ouroboros_brain`) Stage 1 **Key-Art** *(Phase 2 Colossal Boss Core — NO Snake)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png` (chunky comic ink & tight dual rim-light anchor ONLY), and `assets-src/key-art/matriarch_key_art.png` (Stage 12 Colossal Boss-Grade Intricate LoD reference). Generate the megabrain **SOLO WITHOUT ANY SNAKE OR CIRCULAR RING** so the separate Ouroboros Brain-Snake can rotate and animate independently at runtime. Locked output: `assets-src/key-art/ouroboros_brain_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the bold chunky black comic ink outlines and tight dual rim-light style of the second attached Kira image, and matching the monumental Colossal Boss-Grade Intricate detail density (1.92x Kira, 2-slot Stage 12 Apex Boss) of the third attached Xenomorph Matriarch image, paint a single full-body Stage 1 Key-Art illustration of THE OUROBOROS BRAIN, Lucian Kestrel's grotesque Phase 2 core form on a solid pitch-black (#000000) background—STRICTLY NO SNAKE, NO SERPENT, AND NO CIRCULAR RING AROUND IT.

CHARACTER & POSE (3:4 COLOSSAL FLYING MEGABRAIN — COLOSSAL TIER 1.92x BOSS-GRADE INTRICATE LoD, SOLO WITHOUT SNAKE):
- Monumental, genuinely hideous, grotesque, asymmetrical tumorous flying megabrain isolated cleanly in the center of the frame (~8% clean #000000 margin around all cortex bulges, vacuum tubes, lightning arcs, dangling spinal cables, and falling shards—100% uncropped).
- STRICTLY NO snake, NO serpent, and NO halo/ring surrounding the brain (the ugly brain-snake is drawn as a separate layered asset).
- Exposed wet-gloss Bruised Crimson-Magenta and Sickly Violet cerebral cortex hemispheres swollen with throbbing golden-and-cyan neural fissure veins, clearly visible glass vacuum-tube electrodes, and glowing Asymmetric Neural Nodes studded directly into the wet gyri.
- Underneath the frontal lobes sits a terrifying fused golden skull-brainstem face with two glaring bloodshot Molten-Gold optic-sensor eyeballs and an unmistakable snarling chrome-and-gold mechanical jaw-grille dripping toxic green neuro-ichor, trailing a thick writhing bundle of severed chrome spinal-cord cables and golden hydraulic arteries.
- Compact crackling Electric Apex-Cyan Synapse Storm lightning arcs across the cortex, with tiny shattered white porcelain mannequin face and hand fragments falling away at the bottom to show the colossal scale contrast against Phase 1 Lucian.

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with ZERO scenery, ZERO floor shadow, ZERO serpent ring, and ZERO text.
- Tight, crisp dual neon rim lighting hugging outer black comic ink outlines: Electric Apex-Cyan on the left edge and Blazing Imperial Solar-Gold on the right edge.
```

---

### Ready-to-Run Prompt: The Ouroboros Brain-Snake (`ouroboros_snake`) Stage 1 **Key-Art** *(Separate Phase 2 Boss Orbital Layer)*

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (bold chunky comic ink & tight dual rim-light anchor ONLY), and locked `assets-src/key-art/ouroboros_brain_key_art.png` (exact crimson-violet cerebral flesh, corroded gold/chrome, and Apex-Cyan visual harmony). Generate the ugly brain-snake **SOLO WITH AN EMPTY PITCH-BLACK CENTER** so it can layer and rotate independently around The Ouroboros Brain. Target output: `assets-src/key-art/ouroboros_snake_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy (do NOT include any text, logos, or tentacles), matching ONLY the bold chunky black comic ink outlines and tight dual rim-light style of the second attached Kira image, and matching the grotesque wet-gloss Bruised Crimson-Magenta/Sickly Violet cerebral flesh, Mirror-Chrome, Imperial Liquid-Gold, and Apex-Cyan palette of the third attached Ouroboros Brain image, paint a single standalone Stage 1 Key-Art illustration of THE OUROBOROS BRAIN-SNAKE—a hideous, grotesque biomechanical brain-serpent coiled in a single circular Ouroboros ring on a solid pitch-black (#000000) background with a COMPLETELY EMPTY pitch-black (#000000) center (NO central megabrain, NO skull inside the ring).

CHARACTER & POSE (1:1 SQUARE ORBITAL RING — STRICTLY ONE SERPENT HEAD, EMPTY CENTER):
- Single grotesque, ugly biomechanical brain-snake curled into a clean circular Ouroboros loop (~8% clean #000000 margin around all outer edges of the ring—100% uncropped) leaving a wide, completely empty solid #000000 void in the middle so The Ouroboros Brain can sit inside it as a separate runtime layer.
- STRICTLY ONE SERPENT HEAD ONLY (positioned at 12 o'clock—NEVER draw a second snake head anywhere else on the loop!): a terrifying, hideous asymmetric cyber-serpent skull-head with bulging bloodshot Molten-Gold eyes, exposed pulsing pink-violet brain crests on its brow, and snarling Mirror-Chrome fang jaws clamped viciously onto the severed, sparking spinal-cable tip of its own tail.
- UGLY BRAIN-SNAKE BODY (NOT a clean decorative jewelry rope): segmented, asymmetrical, gnarled coils fusing wet-gloss Bruised Crimson-Magenta and Sickly Violet wrinkled cerebral-cortex flesh, throbbing tumorous neural pustules, and riveted/corroded Imperial Liquid-Gold and Mirror-Chrome spinal rib-plates, studded with miniature glowing cyan neural nodes and dripping thick strands of Toxic Bio-Lime ichor.
- Tight, compact crackling Electric Apex-Cyan Synapse Storm arcs hugging the coils (no giant screen-filling glow or center clutter).

LIGHTING & BACKGROUND:
- Isolated on a completely flat, solid pitch-black (#000000) background with a completely empty #000000 inner circle, ZERO megabrain in the center, ZERO scenery, and ZERO text.
- Tight, crisp dual neon rim lighting hugging both outer and inner black comic ink outlines: Electric Apex-Cyan on the left edge and Blazing Imperial Solar-Gold on the right edge.
```


