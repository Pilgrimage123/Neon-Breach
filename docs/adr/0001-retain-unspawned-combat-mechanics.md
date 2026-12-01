# Wire High-Value Encounter Mechanics and Retire Unused Stubs

Originally, 11 implemented tactical puzzle mechanics had no live spawners. We have now **wired 5 high-impact mechanics** into live Runs (`plasma_barrel`, `decoy_totem`, `isLootRunner`, `isMercyTarget`, and `isTemptation` on Lucian Kestrel's route) and **retired and pruned 6 unused mechanics** (`edgeLockActive`, `isHotPotato`, `isContagion`, `tugOfWarMeter`, `battlefieldRule`, and `sleepCounter`) alongside pre-ADR-0008 dead passive/reactive flags (`weaponBroken`, `desperationEnraged`, `enragedAlone`, `time_bomb`, `threshold_pip`, `spike_retaliate`, `acid_jam`, `armorOnHit`, `corrodeAmount`).

Keeping unspawned mechanics indefinitely created dead code across turn resolution, previews, and tests; wiring the 5 clearest sky-bridge/board mechanics while pruning the rest keeps the combat engine lean and 100% live-exercised.
