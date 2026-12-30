import { SLOTS, baseOf } from './items.js';
import { attributesOf, freshBuild, skillAt } from './skills.js';
import { CLASSES, classOf } from './classes.js';
import { vowOf } from './choix.js';
import { bonusesOf } from './panoplies.js';

export const SAVE_KEY = 'les-cendres-character-v02';
export const OLD_SAVE_KEY = 'les-cendres-character-v01';
export const BAG_SIZE = 10;
export const BAG_MAX = 30;
export const WORLD_RADIUS = 720;

export function freshCharacter() {
  return {
    level: 1, xp: 0, gold: 0, potions: 2, class: 'barbare', name: '', easy: false, baseDamage: 18, baseHp: 100,
    inventory: Array(BAG_SIZE).fill(null),
    choices: {}, // réponses données aux grands moments de l'histoire
    deeds: {}, // hauts faits, par événement de quête
    equipment: Object.fromEntries(SLOTS.map(slot => [slot, null])),
    stash: [], stock: null, bossKills: 0, found: [], duos: [],
    quest: { index: 0, state: 'offer', count: 0 }, pages: 0, tears: 0, crucible: false, essentialBonus: 0, keeperKills: 0, snufferKills: 0,
    sides: {}, missed: [], quests: 2, track: null, boons: {}, trophies: [], names: [], shards: 0, contracts: 0, contract: null, acts: [], hard: false,
    ...freshBuild()
  };
}

// Nouveau héros d'une classe donnée.
export function freshHero(id, name = '') { const c = CLASSES[id] || CLASSES.barbare; return { ...freshCharacter(), class: id, name, baseDamage: c.damage, baseHp: c.hp }; }

export function xpToNext(level) { return 100 + level * 55; }

// Bienfait passager d'un autel, partagé par tout le jeu.
let boost = null;
export const setBoost = stats => { boost = stats; };
// Statistiques finales = personnage + attributs + compétences passives + équipement.
export function derive(character) {
  const own = classOf(character), attributes = attributesOf(character);
  const worn = Object.values(character.equipment).filter(Boolean);
  const vow = vowOf(character) || {}, kit = bonusesOf(worn), extras = [...Object.values(character.boons || {}).map(b => b.stats), ...kit.stats, ...(boost ? [boost] : [])];
  const sum = key => worn.reduce((total, item) => total + (item[key] || 0), 0)
    + Object.entries(character.attributes).reduce((total, [id, points]) => total + points * (attributes[id]?.[key] || 0), 0)
    + (extras.length ? extras.reduce((total, e) => total + (e[key] || 0), 0) : 0);
  const armorRank = character.skills.scorie || 0;
  return {
    powers: kit.powers,
    damage: Math.round(character.baseDamage + (character.level - 1) * 2 + sum('damage')),
    maxHp: Math.round((character.baseHp + (character.level - 1) * own.hpLevel + sum('hp')) * (1 + (vow.life || 0) / 100)),
    maxMana: own.mana + (character.level - 1) * own.manaLevel + sum('mana'),
    manaRegen: own.regen + sum('manaRegen'),
    critical: Math.min(50, 8 + sum('critical')),
    defense: sum('defense') + (armorRank ? skillAt('scorie', armorRank).defense * (sum('scorieDouble') ? 2 : 1) : 0),
    haste: sum('haste'),
    leech: sum('leech'),
    speed: Math.min(40, sum('speed')), skill: sum('skill'), thorns: sum('thorns'), find: sum('find'), bash: Math.min(40, sum('bash')),
    potion: sum('potion') + (vow.potion || 0), rageTime: vow.rageTime || 0, calmSkin: !!vow.calmSkin, killHeal: sum('killHeal'), bossDamage: sum('bossDamage'), fireDeath: sum('fireDeath'),
    braiseSplash: sum('braiseSplash'), secondWind: sum('secondWind'), dashFire: sum('dashFire') > 0, twinCircle: sum('twinCircle') > 0, breathFree: sum('breathFree') > 0,
    tripleDrop: sum('tripleDrop') > 0, crackSkin: sum('crackSkin') > 0, dawn: sum('dawn') > 0, glassTrail: sum('glassTrail') > 0, twinBubble: sum('twinBubble') > 0, longMirror: sum('longMirror') > 0,
    twinWave: sum('twinWave') > 0, dashHaste: Math.min(70, sum('dashHaste')), ramBane: sum('ramBane') > 0
  };
}

// Apparence du héros selon l'équipement : numéros des planches « heros », « arme » et « casque ».
export function appearance(character) {
  const { weapon, armor, helm } = character.equipment, { art } = classOf(character);
  const look = item => item ? baseOf(item).look : 0;
  return { armor: look(armor), weapon: look(weapon) || art.bare, helm: look(helm), art };
}
