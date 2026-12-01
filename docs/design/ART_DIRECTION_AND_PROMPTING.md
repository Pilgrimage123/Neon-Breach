# NEON BREACH — Art Direction & Gemini Prompting Playbook

> **Canonical Vocabulary & Decisions**: [GLOSSARY.md](../../GLOSSARY.md) · [ADR-0009](../adr/0009-light-in-chrome-solarpunk-theme-and-hearth-split.md) · [ADR-0011](../adr/0011-universal-build-time-sprite-baking.md) · [ADR-0012](../adr/0012-two-paradigm-animation-architecture-and-tier-a-mutant-convergence.md)
> **Animation Guidelines**: [Animation Do's & Don'ts](./animation/dos-and-donts.md) · [Hero Playbook](./animation/hero-animation-playbook.md) · [Mutant Playbook](./animation/mutant-animation-playbook.md)

This playbook is the canonical visual and prompting standard for generating **Hero Key-Art**, combat sprite sheets, portraits, and Mutant assets in Neon Breach using Gemini image generation.

---

## 1. Visual North Star: Arcade Neon-Chrome Airbrush

Our visual benchmark is the **Title Emblem** ([`title_logo_0.png`](../../assets-src/title/title_logo_0.png) and [`title_logo_4.png`](../../assets-src/title/title_logo_4.png)). Every Hero, Mutant, and portrait must look like it was pulled from the same high-voltage 1990s Neo-Geo / *Marvel vs. Capcom* arcade cabinet art.

### Five Non-Negotiable Style Pillars

1. **Deep Crushed Shadows + High-Gloss Speculars**: Surfaces must never look chalky or flat. Armor, chrome, enamel, patent leather, and chitin need deep near-black shadow troughs contrasted against razor-sharp white/neon specular highlights.
2. **Mandatory Dual-Color Neon Rim Lighting**: Every character silhouette is carved out of darkness by intense, contrasting rim lights on opposite edges (e.g., Electric Cyan on the left, Hot Gold or Magenta on the right). For **Hero Key-Art**, use tight, crisp dual-color rim lighting hugging the outer ink outline (no bloated blurry outer aura); for **combat sprite sheets**, use crisp black outer ink with internal/tight neon rim highlights so all Heroes match Kira immediately on stage.
3. **Bold 90s Arcade Comic Ink Outlines + Airbrushed Gradients**: Heavy, confident black ink linework paired with smooth, hyper-saturated airbrush color transitions—especially in hair, plasma weapons, and armor bevels.
4. **Jewel & Neon Palette Purity**: Use rich jewel tones (royal emerald, crimson, cobalt, liquid gold) electrified by pure neon accents (cyan, hot magenta, acid lime, solar amber). Never let outfits drift into muddy browns, olive drab, or desaturated slate greys.
5. **Over-the-Top 90s Neo-Geo / *Marvel vs. Capcom* Arcade Caricature & Special-Feature Framing**: Every Hero MUST be an **over-the-top 90s arcade caricature**—anchored by an absurd, instantly readable silhouette gimmick, exaggerated proportions/external gear, and physical comedy gags across `Hit`, `TECH`, and `Defeat` (e.g., Auraline's `2.5×` rococo pouf, Božena's holo-armored poodle on a leash, Leopold's stilt-legged Opera Top Hat fencer, Ignác's walking pot-belly cast-iron hearth-kiln & chimney-toque). Grounded, polite, or generic sci-fi trooper silhouettes are explicitly banned. Standardize Hero Key-Art and combat sprites on **~5 heads tall** sole-to-crown stylized arcade proportions (matching [`kira_key_art.png`](../../assets-src/key-art/kira_key_art.png) and [`kira_sheet_a.png`](../../assets-src/heroes/kira_sheet_a.png))—or deliberate caricature extremes like Leopold's `~6–6.5` heads and Ignác's stout `~4.5–4.8` heads—with bold, chunky, simplified comic shapes and line weight that stay crisp at combat scale (`~180–220px`). **Be sensitive to each character's signature vertical/horizontal special features** and actively reserve canvas composition and orientation space for them rather than squashing or cropping them to fit a standard frame.

---

## 2. Anti-Blandness Diagnosis & Banned Prompt Triggers

### Why Text-Only `4×4` Sheets on White/Green Look Boring

Generating a `4×4` sprite grid directly from text on a pure white (`#FFFFFF`) or flat chroma-green (`#00D856`) background triggers three failure modes in Gemini:

- **White-Paper Lighting Trap**: White backgrounds force Gemini into soft, even "tabletop RPG token" or "character turnaround" lighting—killing specular bloom, crushing contrast, and turning chrome into dull grey.
- **Grid Conservatism**: Asking for 16 poses at once pressures the model to keep every pose stiffly upright and polite to avoid cell overlap.
- **Style Drift**: Without an attached style reference, Gemini defaults to generic fantasy/sci-fi illustration instead of Neon Breach's specific arcade neon-chrome airbrush look.

### Banned Prompt Words

Never use these phrases in Neon Breach art prompts—they actively pull Gemini toward bland, desaturated output:

- `concept art`, `character turnaround`, `reference sheet`, `model sheet`
- `matte`, `muted`, `earthy`, `pastel`, `realistic`, `photorealistic`, `gritty`
- `tabletop RPG`, `D&D`, `neutral studio lighting`, `soft diffused lighting`, `even lighting`
- `white background` (unless explicitly required for an isolated cutout edge case)

---

## 3. Canonical 2-Stage Reference-Anchored Workflow

All new characters and major visual overhauls follow a strict two-stage pipeline.

### Stage 1: **Hero Key-Art** (Style & Silhouette Lock)

1. **Attach Style & Proportion References**: Attach [`assets-src/title/title_logo_0.png`](../../assets-src/title/title_logo_0.png) (and optionally [`title_logo_4.png`](../../assets-src/title/title_logo_4.png)) as the **Rendering & Gloss Reference**, AND attach [`assets-src/key-art/kira_key_art.png`](../../assets-src/key-art/kira_key_art.png) as the mandatory **Hero Proportion & Line-Weight Anchor** (~5 heads tall sole-to-crown, expressive arcade face scale, chunky comic ink weight, tight dual rim lighting).
2. **Generate Single Master Illustration (Special-Feature Composition)**: Generate one dynamic full-body or 3/4 action illustration on a **solid pitch-black `#000000`** background with mandatory dual neon rim lighting. **Be sensitive to special features**—actively budget canvas orientation and composition space for towering hair, crests, wings, or wide weapons instead of shrinking them to fit standard framing. For Auraline, compose her ~5-head body in the **lower ~50–55%** of a tall `9:16` vertical canvas, reserving the **upper ~35–40%** for her towering rococo pouf plus **~8–10%** clean `#000000` headroom at the top.
3. **Iterate Until 1:1 Match**: Do not proceed to sprite sheets until the **Hero Key-Art** matches the Title Emblem's gloss, line weight, contrast, and attitude.
4. **Lock & Store**: Save the approved master illustration to `assets-src/key-art/<character>_key_art.png`. *(Signature Mutants upgraded to the Hero Key-Art standard—`feral_nurse`, `brute`, `mutdog`, `stalker`, `spitter`, `skitter`, `larva`, and `stinger`—follow this exact same chunky comic ink and pitch-black dual-rim pipeline so Mutants lock 1:1 to Kira and the Title Emblem.)*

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
| **Mutants (Default)** | Asymmetric bio-mechanical silhouettes, exposed jaws/carapace/vials | Deep crushed violet-indigo, obsidian chitin, crimson muscle | **Acid Lime** (`Xeno Slime` / bile), **Electric Magenta**, **Toxic Cyan** | **Acid Lime** + **Electric Magenta** |

---

## 5. Copy-Paste Gemini Prompt Templates

### Template A: Stage 1 — **Hero Key-Art** Master Prompt

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color reference) + `assets-src/key-art/kira_key_art.png` (Hero proportion & line-weight anchor).

```text
Using the attached NEON BREACH title emblem ONLY for rendering gloss, lighting, and color energy (do NOT include any text, logos, or monsters), and matching the exact ~5-heads-tall sole-to-crown stylized arcade body proportions, expressive face scale, chunky comic ink line weight, and tight rim-light style of the attached Kira Hero Key-Art, paint a single full-body Hero Key-Art illustration of [CHARACTER NAME & ROLE].

STYLE & RENDERING (CRITICAL):
- Exact 1990s arcade cabinet airbrush + bold, chunky black comic ink outlines matching the attached Kira Hero Key-Art.
- Simplified, bold, readable shapes that survive downscaling to combat sprite size (no tiny micro-filigree).
- Deep crushed near-black shadow troughs contrasted against razor-sharp glossy chrome, enamel, and specular highlights.
- Hyper-saturated jewel and neon colors with smooth airbrushed gradients.
- Exaggerated arcade comic attitude, sharp expressive face, and dynamic heroic stance.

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

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight, comic head scale, and tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor). Compose on a tall `9:16` vertical canvas with `~8–10%` clean `#000000` headroom above his smoking toque chimney-pipe so his **Pot-Belly Hearth-Kiln** and **Solar-Kiln Oven Peel** stay 100% uncropped.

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

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor).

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

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor).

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

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor).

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

> **Attach:** `assets-src/title/title_logo_0.png` (gloss/color energy reference), `assets-src/key-art/kira_key_art.png` (ink weight & tight dual rim-light anchor), and `assets-src/key-art/bozena_key_art.png` (caricature facial expressiveness anchor).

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

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/mutants/stalker_open.png`. Locked output: `assets-src/key-art/stalker_key_art.png`.

```text
Using the first attached NEON BREACH title emblem ONLY for mirror-gloss 1990s arcade airbrush rendering, deep crushed shadow contrast, and neon color energy, matching ONLY the bold chunky black comic ink line weight, arcade caricature exaggeration, and tight dual rim-light style of the second attached Kira image, and matching the exact predator design of the third attached Chitin Stalker image (discarding its white background), paint a single dynamic full-body Stage 1 Key-Art illustration of CHITIN STALKER in over-the-top 1990s Neo-Geo / Marvel vs. Capcom arcade style.

- Fast, feral crimson-pink biomechanical chitin mantis predator crouched to slash (~8% clean #000000 margin—100% uncropped).
- Giant bulging bloodshot toxic-yellow eyeball, roaring yellow-fanged maw with wild magenta tongue and heavy glowing neon-lime venom drool, overlapping golden-amber and hot-magenta carapace plates bristling with curved crimson dorsal horn-spikes, and twin colossal biological scythe-blade forelimbs dripping neon-lime venom.
- Isolated on solid #000000 with tight Electric Crimson-Magenta (left) + Toxic Acid-Lime (right) dual neon rim light.
```

---

### Ready-to-Run Prompt: Bile Spitter (`spitter`) Stage 1 **Key-Art** *(Hero-Rule Mutant Standard)*

> **Attach:** `assets-src/title/title_logo_0.png`, `assets-src/key-art/kira_key_art.png`, and `assets-src/portraits/spitter_portrait.jpg`. Locked output: `assets-src/key-art/spitter_key_art.png`.

```text
Hunched wiry fuchsia-crimson acid disrupter lunging forward on solid #000000 with bold chunky black comic ink, giant bloodshot toxic-yellow eye, bloated glowing acid-yellow pustules, bone-yellow & crimson dorsal horns, thrashing tongue spraying neon acid-lime bile, and tight Hot Bio-Magenta (left) + Electric Acid-Lime (right) dual neon rim lighting.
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
