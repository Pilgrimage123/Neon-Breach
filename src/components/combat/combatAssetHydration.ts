import {
  getPreloadedBackdrop,
  getPreloadedBaronFrames,
  getPreloadedBruteFrames,
  getPreloadedCrawlerFrames,
  getPreloadedEnemyCutout,
  getPreloadedFeralNurseFrames,
  getPreloadedHeroFrames,
  getPreloadedMatriarchFrames,
  getPreloadedMutdogFrames,
  getPreloadedOuroborosSnake,
  getPreloadedSpitterFrames,
  getPreloadedStalkerFrames,
  getPreloadedTranshumanFrames,
  getPreloadedZuriDroneFrames,
} from '../../assets/assetPreloader';
import type { CharacterId } from '../../engine/types';
import { AURALINE_SHEET_FRAMES } from '../../utils/auralineSpriteSheet';
import { BOZENA_SHEET_FRAMES } from '../../utils/bozenaSpriteSheet';
import { KIRA_SHEET_FRAMES } from '../../utils/kiraSpriteSheet';
import { LEOPOLD_SHEET_FRAMES } from '../../utils/leopoldSpriteSheet';
import { TRANSHUMAN_ARCHETYPES } from '../../utils/transhumanSpriteSheet';
import { ZURI_SHEET_FRAMES } from '../../utils/zuriSpriteSheet';
import type { CombatStageSim } from './combatStageTypes';

export function ensureHeroFrameSlots(
  sim: CombatStageSim,
  id: CharacterId,
): HTMLCanvasElement[] {
  if (!sim.heroFramesByChar[id]) {
    const len =
      id === 'leopold'
        ? LEOPOLD_SHEET_FRAMES.length
        : id === 'bozena'
          ? BOZENA_SHEET_FRAMES.length
          : id === 'auraline'
            ? AURALINE_SHEET_FRAMES.length
            : id === 'zuri'
              ? ZURI_SHEET_FRAMES.length
              : KIRA_SHEET_FRAMES.length;
    sim.heroFramesByChar[id] = new Array<HTMLCanvasElement>(len);
  }
  return sim.heroFramesByChar[id] as HTMLCanvasElement[];
}

export function hydrateSimFromPreload(sim: CombatStageSim): boolean {
  let addedNewCutout = false;
  const cachedBg = getPreloadedBackdrop();
  if (cachedBg && !sim.backdropImg) {
    sim.backdropImg = cachedBg;
  }
  for (const cid of ['kira', 'auraline', 'zuri', 'bozena', 'leopold'] as const) {
    const cachedFrames = getPreloadedHeroFrames(cid);
    if (cachedFrames) {
      const slots = ensureHeroFrameSlots(sim, cid);
      for (let i = 0; i < cachedFrames.length; i++) {
        if (cachedFrames[i]) slots[i] = cachedFrames[i];
      }
    }
  }
  const cachedBaron = getPreloadedBaronFrames();
  if (cachedBaron && !sim.baronFrames) {
    sim.baronFrames = cachedBaron;
    addedNewCutout = true;
  }
  const cachedDrones = getPreloadedZuriDroneFrames();
  if (cachedDrones) {
    sim.zuriDroneFrames = cachedDrones;
  }
  for (const variant of ['larva', 'skitter', 'stinger'] as const) {
    const cachedCrawler = getPreloadedCrawlerFrames(variant);
    if (cachedCrawler && !sim.crawlerFrames.has(variant)) {
      sim.crawlerFrames.set(variant, cachedCrawler);
    }
  }
  const cachedStalker = getPreloadedStalkerFrames();
  if (cachedStalker && !sim.stalkerFrames) {
    sim.stalkerFrames = cachedStalker;
    addedNewCutout = true;
  }
  const cachedSpitter = getPreloadedSpitterFrames();
  if (cachedSpitter && !sim.spitterFrames) {
    sim.spitterFrames = cachedSpitter;
    addedNewCutout = true;
  }
  const cachedBrute = getPreloadedBruteFrames();
  if (cachedBrute && !sim.bruteFrames) {
    sim.bruteFrames = cachedBrute;
    addedNewCutout = true;
  }
  const cachedMutdog = getPreloadedMutdogFrames();
  if (cachedMutdog && !sim.mutdogFrames) {
    sim.mutdogFrames = cachedMutdog;
    addedNewCutout = true;
  }
  const cachedFeralNurse = getPreloadedFeralNurseFrames();
  if (cachedFeralNurse && !sim.feralNurseFrames) {
    sim.feralNurseFrames = cachedFeralNurse;
    addedNewCutout = true;
  }
  const cachedMatriarch = getPreloadedMatriarchFrames();
  if (cachedMatriarch && !sim.matriarchFrames) {
    sim.matriarchFrames = cachedMatriarch;
    addedNewCutout = true;
  }
  for (let i = 0; i < TRANSHUMAN_ARCHETYPES.length; i++) {
    const arch = TRANSHUMAN_ARCHETYPES[i];
    const cachedTh = getPreloadedTranshumanFrames(arch);
    if (cachedTh && !sim.transhumanFrames.has(arch)) {
      sim.transhumanFrames.set(arch, cachedTh);
      addedNewCutout = true;
    }
  }
  const cachedSnake = getPreloadedOuroborosSnake();
  if (cachedSnake && !sim.ouroborosSnakeCanvas) {
    sim.ouroborosSnakeCanvas = cachedSnake;
    addedNewCutout = true;
  }
  for (const arch of [
    'stalker',
    'spitter',
    'mutdog',
    'feral_nurse',
    'brute',
    'boss',
    'wirehead',
    'headspace',
    'venus_99',
    'cranium_bot',
    'chad_frame',
    'lucian_boss',
  ] as const) {
    const cachedEnemy = getPreloadedEnemyCutout(arch);
    if (cachedEnemy && !sim.enemyCutouts.has(arch)) {
      sim.enemyCutouts.set(arch, cachedEnemy);
      addedNewCutout = true;
    }
  }
  return addedNewCutout;
}
