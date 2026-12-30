// Le Creuset : attiser, fondre, refondre et couler l'empreinte d'un objet unique.
import { UNIQUES, uniquesFor, baseOf, rollItem, wearableAt, makeUnique, makeEssential } from './items.js';

export const MAX_TEMPER = 5;
export const TEMPER_COST = [2, 3, 5, 8, 12];
export const IMPRINT_COST = 10;
// Procédés découverts en endormant Orvain plusieurs fois.
export const UNLOCK = { recast: 2, imprint: 3 };
const MELT = { normal: 0, magique: 1, rare: 3, unique: 8, essentiel: 20 };

export const meltValue = item => MELT[item.quality] + Math.floor(TEMPER_COST.slice(0, item.temper || 0).reduce((a, b) => a + b, 0) / 2);
export const recastCost = item => item.quality === 'rare' ? 6 : 4;

// Statistique principale, celle qui grandit quand on attise.
export function mainStat(item) {
  if (item.type === 'weapon') return 'damage';
  if (item.defense && !['ring', 'amulet'].includes(item.type)) return 'defense';
  return ['hp', 'mana', 'critical', 'skill', 'defense', 'damage', 'haste'].find(k => item[k] > 0) || 'hp';
}
export function temperGain(item) {
  const key = mainStat(item), start = (item[key] || 0) - (item.temperBonus || 0);
  return { key, amount: Math.max(1, Math.round(start * 0.12)) };
}
export function temper(item) {
  const { key, amount } = temperGain(item);
  item[key] = (item[key] || 0) + amount; item.temperBonus = (item.temperBonus || 0) + amount; item.temper = (item.temper || 0) + 1;
}

// Nouvel objet du même modèle et de la même qualité, avec d'autres propriétés.
export function recast(item, level) {
  const next = wearableAt(rollItem(level, Math.random, 0, 0, { base: baseOf(item).name, quality: item.quality }), level);
  if (item.imprint) { next.imprint = item.imprint; const u = UNIQUES.find(x => x.name === item.imprint); next[u.power] = Math.max(next[u.power] || 0, u[u.power]); }
  return next;
}
export function imprint(item, unique) {
  const u = UNIQUES.find(x => x.name === unique.base || x.name === unique.name);
  item[u.power] = (item[u.power] || 0) + u[u.power]; item.imprint = u.name;
}

// Fusion : deux objets de même qualité. Chances en %, à régler ici.
export const FUSION = {
  normal: { cost: 1, odds: { magique: 80, rare: 10, unique: 1, normal: 9 } },
  magique: { cost: 3, odds: { rare: 75, unique: 5, magique: 20 } },
  rare: { cost: 6, odds: { unique: 30, rare: 70 } },
  unique: { cost: 12, odds: { essentiel: 50, unique: 50 } }
};
const BONUS_STEP = 15;
// Chaque échec entre uniques augmente les chances de la fusion suivante.
export function fusionOdds(quality, bonus = 0) {
  const odds = { ...FUSION[quality].odds };
  if (quality === 'unique') { odds.essentiel = Math.min(100, odds.essentiel + bonus); odds.unique = 100 - odds.essentiel; }
  return odds;
}
export function fuse(a, b, character, random = Math.random) {
  const odds = Object.entries(fusionOdds(a.quality, character.essentialBonus));
  let roll = random() * 100, quality = odds[odds.length - 1][0];
  for (const [q, chance] of odds) if ((roll -= chance) < 0) { quality = q; break; }
  const type = random() < 0.5 ? a.type : b.type, level = character.level + 2;
  if (quality === 'essentiel') { character.essentialBonus = 0; return makeEssential(type, random); }
  if (quality === 'unique') {
    if (a.quality === 'unique') { character.essentialBonus += BONUS_STEP; return random() < 0.5 ? a : b; }
    const all = uniquesFor().filter(u => u.type === type), pool = all.filter(u => u.min <= level);
    return wearableAt(makeUnique((pool.length ? pool : all)[Math.floor(random() * (pool.length || all.length))].name, random), character.level);
  }
  return wearableAt(rollItem(level, random, 0, 0, { type, quality }), character.level);
}
