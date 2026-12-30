// Le campement : lieu sûr, marchand, coffre et départs. Prix et stock se règlent ici.
import { rollItem, wearableAt } from './items.js';

export const CAMP_NAME = 'Camp du Dernier Feu';
export const POTION_PRICE = 15;
export const STASH_SIZE = 20;
export const DEATH_GOLD_LOSS = 0.1;
// Agrandissements du sac : +5 emplacements chacun, prix selon la taille actuelle.
export const BAG_STEP = 5;
export const BAG_PRICES = { 10: 150, 15: 400, 20: 900, 25: 1800 };
const STOCK_SIZE = 10;
const BUY_FACTOR = 4;
const VALUE = {
  damage: 3, defense: 3, hp: 0.6, mana: 0.6, manaRegen: 12, haste: 1.5, leech: 6, critical: 3, skill: 2, speed: 3, thorns: 2, find: 1.2,
  bash: 2, potion: 0.4, killHeal: 5, bossDamage: 0.8, fireDeath: 0.6, twinWave: 40, dashHaste: 0.8, ramBane: 0.3, braiseSplash: 1, secondWind: 2, scorieDouble: 40, dashFire: 40, twinCircle: 40, breathFree: 40
};
const QUALITY = { normal: 1, magique: 1.5, rare: 2.2, unique: 3, essentiel: 4 };

export function sellPrice(item) {
  const raw = Object.keys(VALUE).reduce((total, key) => total + (item[key] || 0) * VALUE[key], 0);
  return Math.max(1, Math.round(raw * (QUALITY[item.quality] || 1)));
}
export const buyPrice = item => sellPrice(item) * BUY_FACTOR;
export const rollStock = level => Array.from({ length: STOCK_SIZE }, () => wearableAt(rollItem(level, Math.random), level));

export const ARRIVAL = { x: 45, y: 45 };
export const CAMP_BREACH = { x: 112, y: 112 };

export const CRUCIBLE = { kind: 'crucible', name: 'Le Creuset', x: 196, y: 34, radius: 16 };
export function createCamp() {
  const radius = 250, gate = { x: -20, y: -205 };
  const camp = {
    camp: true, name: CAMP_NAME, seed: 7, radius,
    enemies: [], loot: [], effects: [], waves: [], rings: [], shots: [], hazards: [],
    scenery: [
      { x: 0, y: 0, type: 'fire', radius: 17, size: 1 },
      { x: -150, y: -45, type: 'tent', radius: 32, size: 1 },
      { x: -65, y: -150, type: 'tent', radius: 32, size: 0.9 },
      { x: 20, y: 165, type: 'tent', radius: 32, size: 0.95 },
      { x: -128, y: 100, type: 'crates', radius: 17, size: 1 },
      { x: 118, y: -150, type: 'crates', radius: 17, size: 0.85 }
    ],
    places: [
      { kind: 'merchant', name: 'Odrane, chineuse', x: -92, y: 62, radius: 12 },
      { kind: 'npc', who: 'ilse', name: 'Ilse, veilleuse', x: 40, y: -44, radius: 9 },
      { kind: 'npc', who: 'tibalt', name: 'Tibalt, mouleur', x: 146, y: -14, radius: 10 },
      { kind: 'pet', name: 'Grisou', x: -66, y: -14, radius: 12 },
      { kind: 'stash', name: 'Coffre', x: 80, y: -122, radius: 14 },
      { kind: 'gate', name: 'Route des landes', ...gate, radius: 0 }
    ]
  };
  const gateAngle = Math.atan2(gate.y, gate.x);
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2;
    const gap = Math.abs(Math.atan2(Math.sin(a - gateAngle), Math.cos(a - gateAngle)));
    if (gap > 0.17) camp.scenery.push({ x: Math.cos(a) * (radius + 6), y: Math.sin(a) * (radius + 6), type: 'stake', radius: 0, size: 0.9 + (i * 7 % 5) * 0.06 });
  }
  return camp;
}
