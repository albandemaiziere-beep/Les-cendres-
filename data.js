import { SLOTS, baseOf } from './items.js';
import { ATTRIBUTES, freshBuild, skillAt } from './skills.js';

export const SAVE_KEY = 'les-cendres-character-v02';
export const OLD_SAVE_KEY = 'les-cendres-character-v01';
export const BAG_SIZE = 10;
export const BAG_MAX = 30;
export const WORLD_RADIUS = 720;

export function freshCharacter() {
  return {
    level: 1, xp: 0, gold: 0, potions: 2, class: 'barbare', name: '', easy: false, baseDamage: 18, baseHp: 100,
    inventory: Array(BAG_SIZE).fill(null),
    equipment: Object.fromEntries(SLOTS.map(slot => [slot, null])),
    stash: [], stock: null, bossKills: 0, found: [],
    quest: { index: 0, state: 'offer', count: 0 }, pages: 0, tears: 0, crucible: false, essentialBonus: 0, keeperKills: 0,
    ...freshBuild()
  };
}

export function xpToNext(level) { return 100 + level * 55; }

// Statistiques finales = personnage + attributs + compétences passives + équipement.
export function derive(character) {
  const worn = Object.values(character.equipment).filter(Boolean);
  const sum = key => worn.reduce((total, item) => total + (item[key] || 0), 0)
    + Object.entries(character.attributes).reduce((total, [id, points]) => total + points * (ATTRIBUTES[id]?.[key] || 0), 0);
  const armorRank = character.skills.scorie || 0;
  return {
    damage: Math.round(character.baseDamage + (character.level - 1) * 2 + sum('damage')),
    maxHp: character.baseHp + (character.level - 1) * 12 + sum('hp'),
    maxMana: 30 + (character.level - 1) * 2 + sum('mana'),
    manaRegen: 1.6 + sum('manaRegen'),
    critical: Math.min(50, 8 + sum('critical')),
    defense: sum('defense') + (armorRank ? skillAt('scorie', armorRank).defense * (sum('scorieDouble') ? 2 : 1) : 0),
    haste: sum('haste'),
    leech: sum('leech'),
    speed: Math.min(40, sum('speed')), skill: sum('skill'), thorns: sum('thorns'), find: sum('find'), bash: Math.min(40, sum('bash')),
    potion: sum('potion'), killHeal: sum('killHeal'), bossDamage: sum('bossDamage'), fireDeath: sum('fireDeath'),
    braiseSplash: sum('braiseSplash'), secondWind: sum('secondWind'), dashFire: sum('dashFire') > 0, twinCircle: sum('twinCircle') > 0, breathFree: sum('breathFree') > 0,
    twinWave: sum('twinWave') > 0, dashHaste: Math.min(70, sum('dashHaste')), ramBane: sum('ramBane') > 0
  };
}

// Apparence du héros selon l'équipement : numéros des planches « heros », « arme » et « casque ».
export function appearance({ equipment: { weapon, armor, helm } }) {
  const look = item => item ? baseOf(item).look : 0;
  return { armor: look(armor), weapon: look(weapon), helm: look(helm) };
}
