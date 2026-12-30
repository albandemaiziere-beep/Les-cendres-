// Catalogue des objets. L'ordre des listes correspond aux icônes de spr-icones.webp.
import { CLASSES } from './classes.js';
// min : niveau d'apparition · look : planche d'arme, d'armure ou de casque portée par le héros.
export const BASES = [
  { name: 'Hache ébréchée', type: 'weapon', look: 1, min: 1, damage: 4 },
  { name: 'Hachette de trappeur', type: 'weapon', look: 1, min: 2, damage: 4, haste: 12 },
  { name: 'Hache de bûcheron', type: 'weapon', look: 1, min: 4, damage: 9 },
  { name: 'Tranche-tourbe', type: 'weapon', look: 1, min: 7, damage: 13, haste: 5 },
  { name: 'Hache de veilleur', type: 'weapon', look: 1, min: 10, damage: 18, haste: 5 },
  { name: 'Gourdin du veilleur', type: 'weapon', look: 2, min: 1, damage: 6 },
  { name: 'Masse cloutée', type: 'weapon', look: 2, min: 3, damage: 9, bash: 5 },
  { name: 'Marteau de fondeur', type: 'weapon', look: 2, min: 6, damage: 15, bash: 7 },
  { name: 'Pilon de granit', type: 'weapon', look: 2, min: 9, damage: 20, bash: 9 },
  { name: 'Faux de moisson', type: 'weapon', look: 3, min: 1, damage: 5, critical: 3 },
  { name: 'Faucard rouillé', type: 'weapon', look: 3, min: 4, damage: 9, critical: 5 },
  { name: 'Faux de guet', type: 'weapon', look: 3, min: 8, damage: 14, critical: 8 },
  { name: 'Manteau rapiécé', type: 'armor', look: 1, min: 1, defense: 3 },
  { name: 'Peau de bélier', type: 'armor', look: 1, min: 2, defense: 4, hp: 10 },
  { name: 'Manteau de colporteur', type: 'armor', look: 1, min: 5, defense: 7, mana: 12 },
  { name: 'Broigne de suie', type: 'armor', look: 2, min: 4, defense: 8 },
  { name: 'Cuirasse des cendres', type: 'armor', look: 2, min: 1, defense: 6 },
  { name: 'Harnois de fonderie', type: 'armor', look: 2, min: 8, defense: 14, hp: 15 },
  { name: 'Capuche de toile', type: 'helm', look: 1, min: 1, defense: 1, mana: 5 },
  { name: 'Calotte de cuir', type: 'helm', look: 2, min: 1, defense: 2 },
  { name: 'Casque de mineur', type: 'helm', look: 3, min: 4, defense: 4, find: 8 },
  { name: 'Heaume de scorie', type: 'helm', look: 4, min: 7, defense: 8 },
  { name: 'Sabots de tourbier', type: 'boots', min: 1, defense: 1, speed: 3 },
  { name: 'Bottes de marche', type: 'boots', min: 2, defense: 2, speed: 6 },
  { name: 'Bottes ferrées', type: 'boots', min: 5, defense: 4, speed: 5 },
  { name: 'Jambières de fonte', type: 'boots', min: 8, defense: 8, speed: 3 },
  { name: 'Anneau d’os', type: 'ring', min: 1, hp: 8 },
  { name: 'Anneau de cuivre', type: 'ring', min: 3, mana: 10 },
  { name: 'Anneau d’obsidienne', type: 'ring', min: 6, critical: 4 },
  { name: 'Cordon noué', type: 'amulet', min: 1, hp: 6, mana: 6 },
  { name: 'Médaille ternie', type: 'amulet', min: 4, defense: 4, find: 6 },
  { name: 'Larme de verre', type: 'amulet', min: 7, skill: 8 }
];

// Objets uniques : propriétés fixes, chacun avec un pouvoir qui change la façon de jouer.
export const UNIQUES = [
  { name: 'Fend-Braise', power: 'fireDeath', type: 'weapon', look: 1, min: 4, damage: 13, skill: 10, fireDeath: 60 },
  { name: 'Dernier Argument', power: 'bash', type: 'weapon', look: 2, min: 5, damage: 17, bash: 20, haste: -8 },
  { name: 'La Moissonneuse', power: 'killHeal', type: 'weapon', look: 3, min: 5, damage: 12, critical: 8, killHeal: 6 },
  { name: 'Brise-Fourneau', power: 'bossDamage', type: 'weapon', look: 1, min: 7, damage: 16, haste: 8, bossDamage: 30 },
  { name: 'Linceul du Passeur', power: 'speed', type: 'armor', look: 1, min: 4, defense: 8, speed: 10, mana: 20 },
  { name: 'Poitrail Ardent', power: 'thorns', type: 'armor', look: 2, min: 6, defense: 13, hp: 30, thorns: 12 },
  { name: 'Couronne du Grand Bélier', power: 'ramBane', type: 'helm', look: 5, min: 2, defense: 4, hp: 20, ramBane: 100 },
  { name: 'Bandeau d’Orvain', power: 'twinWave', type: 'helm', look: 6, min: 4, defense: 3, critical: 6, twinWave: 1 },
  { name: 'Foulées de Forge', power: 'dashHaste', type: 'boots', min: 4, defense: 5, speed: 12, dashHaste: 45 },
  { name: 'Anneau du Dernier Feu', power: 'potion', type: 'ring', min: 2, hp: 15, potion: 60 },
  { name: 'Morsure d’Étain', power: 'leech', type: 'ring', min: 5, haste: 10, leech: 3 },
  { name: 'Cloche Muette', power: 'skill', type: 'amulet', min: 5, skill: 18, mana: 15, manaRegen: 1 }
];

// Essentiels : nés de la fusion de deux uniques, réservés à une classe. Chacun transforme une compétence.
export const ESSENTIALS = [
  { name: 'Cœur-de-Fonte', type: 'weapon', look: 2, min: 1, class: 'barbare', damage: 24, skill: 15, bash: 8, braiseSplash: 60 },
  { name: 'Peau du Dernier Feu', type: 'armor', look: 2, min: 1, class: 'barbare', defense: 18, hp: 50, secondWind: 40 },
  { name: 'Front de Scorie', type: 'helm', look: 4, min: 1, class: 'barbare', defense: 9, hp: 25, scorieDouble: 1 },
  { name: 'Marche-Brasier', type: 'boots', min: 1, class: 'barbare', defense: 8, speed: 14, dashFire: 1 },
  { name: 'Alliance des Trois Mains', type: 'ring', min: 1, class: 'barbare', damage: 6, skill: 12, twinCircle: 1 },
  { name: 'Souffle d’Orvain', type: 'amulet', min: 1, class: 'barbare', mana: 30, manaRegen: 1.5, breathFree: 1 }
];
const OWN = 'souffleuse';
const CANES = [
  { name: 'Canne de fer', type: 'weapon', look: 1, min: 1, class: OWN, damage: 4, mana: 6 },
  { name: 'Canne de cuivre', type: 'weapon', look: 2, min: 3, class: OWN, damage: 8, manaRegen: 0.5 },
  { name: 'Canne d’obsidienne', type: 'weapon', look: 3, min: 8, class: OWN, damage: 16, skill: 6 },
  { name: 'Canne de maître verrier', type: 'weapon', look: 1, min: 5, class: OWN, damage: 12, haste: 8 }
];
const CANE_UNIQUES = [
  { name: 'La Siffleuse', power: 'killHeal', type: 'weapon', look: 2, min: 4, class: OWN, damage: 11, haste: 15, killHeal: 5 },
  { name: 'Col-de-Cygne', power: 'fireDeath', type: 'weapon', look: 1, min: 6, class: OWN, damage: 14, mana: 20, fireDeath: 60 }
];
const TEARS = [
  { name: 'Canne du Premier Souffle', type: 'weapon', look: 3, min: 1, class: OWN, damage: 22, skill: 18, tripleDrop: 1 },
  { name: 'Robe aux Mille Éclats', type: 'armor', look: 2, min: 1, class: OWN, defense: 12, hp: 35, mana: 20, crackSkin: 1 },
  { name: 'Épingle d’Aube', type: 'helm', look: 0, min: 1, class: OWN, defense: 5, mana: 25, critical: 6, dawn: 1 },
  { name: 'Pas de Cristal', type: 'boots', min: 1, class: OWN, defense: 5, speed: 16, glassTrail: 1 },
  { name: 'Anneau Creux', type: 'ring', min: 1, class: OWN, mana: 15, skill: 12, twinBubble: 1 },
  { name: 'Larme qui ne tombe pas', type: 'amulet', min: 1, class: OWN, mana: 30, manaRegen: 1.5, longMirror: 1 }
];
export const CLASS_LABELS = Object.fromEntries(Object.entries(CLASSES).map(([id, c]) => [id, c.label]));

// Propriétés aléatoires : clé, suffixe, valeur selon le niveau, emplacements possibles.
const ALL = null, HAND = ['weapon', 'ring', 'amulet'], WORN = ['armor', 'helm', 'boots', 'ring', 'amulet'];
const AFFIXES = [
  ['damage', 'de braise', (l, r) => 1 + Math.floor(r() * (3 + l / 2)), HAND],
  ['defense', 'de pierre', (l, r) => 1 + Math.floor(r() * (2 + l / 3)), WORN],
  ['hp', 'de vigueur', (l, r) => 6 + Math.floor(r() * (10 + l * 2)), ALL],
  ['mana', 'de source', (l, r) => 5 + Math.floor(r() * (6 + l)), ['armor', 'helm', 'ring', 'amulet']],
  ['haste', 'de hâte', (l, r) => 4 + Math.floor(r() * 9), HAND],
  ['leech', 'de sang', (l, r) => 1 + Math.floor(r() * 3), ['weapon', 'ring']],
  ['critical', 'de précision', (l, r) => 2 + Math.floor(r() * 4), ['weapon', 'helm', 'ring', 'amulet']],
  ['skill', 'de fournaise', (l, r) => 4 + Math.floor(r() * (5 + l / 2)), ['weapon', 'helm', 'amulet']],
  ['speed', 'de course', (l, r) => 3 + Math.floor(r() * 6), ['boots']],
  ['thorns', 'de ronce', (l, r) => 2 + Math.floor(r() * (3 + l / 2)), ['armor', 'helm', 'boots']],
  ['find', 'de chance', (l, r) => 5 + Math.floor(r() * 12), ['helm', 'boots', 'ring', 'amulet']]
];
const RARE_NAMES = ['Dernier Serment', 'Morsure Grise', 'Veille Éternelle', 'Cœur de Suie', 'Promesse Brisée', 'Deuil du Passeur',
  'Souffle Court', 'Longue Nuit', 'Dette de Sang', 'Neige Noire', 'Voix du Creuset', 'Pain des Morts', 'Lueur Têtue', 'Main Froide'];

export const STAT_LABELS = {
  damage: v => `+${v} dégâts`,
  defense: v => `+${v} défense`,
  hp: v => `+${v} vie maximale`,
  mana: v => `+${v} mana maximal`,
  manaRegen: v => `+${v} mana par seconde`,
  critical: v => `+${v} % de coup critique`,
  haste: v => `${v > 0 ? '+' : ''}${v} % vitesse d'attaque`,
  leech: v => `${v} % de vie volée`,
  speed: v => `+${v} % vitesse de déplacement`,
  skill: v => `+${v} % dégâts des compétences`,
  thorns: v => `Renvoie ${v} dégâts en mêlée`,
  find: v => `+${v} % de chance d'objets magiques`,
  bash: v => `${v} % de chance d'étourdir`,
  potion: v => `Potions ${v} % plus efficaces`,
  killHeal: v => `Rend ${v} vie par ennemi vaincu`,
  bossDamage: v => `+${v} % de dégâts contre les boss`,
  fireDeath: v => `Un ennemi qui meurt en brûlant explose (${v} % des dégâts)`,
  twinWave: () => lootClass === 'souffleuse' ? 'L’Éventail d’éclats part aussi dans son dos' : 'L’Onde de cendre part en trois vagues',
  dashHaste: v => `${lootClass === 'souffleuse' ? 'Bulle' : 'Ruée du veilleur'} : recharge réduite de ${v} %`,
  tripleDrop: () => 'Sur une cible vitrifiée, la Goutte ardente se divise en trois',
  crackSkin: () => 'La Fêlure répare la Peau de verre, gratuite pendant 5 s',
  dawn: () => 'Les ennemis vitrifiés brillent et subissent 25 % de dégâts en plus',
  glassTrail: () => 'Vos pas sèment du verre qui ralentit',
  twinBubble: () => 'La Bulle enferme deux ennemis',
  longMirror: () => 'Le Reflet dure 3 s de plus et répète aussi la Fêlure',
  braiseSplash: v => `Coup de braise frappe aussi les voisins (${v} % des dégâts)`,
  secondWind: v => `Un coup mortel vous laisse ${v} % de vie, une fois par minute`,
  scorieDouble: () => 'Peau de scorie protège deux fois plus',
  dashFire: () => 'La Ruée du veilleur laisse une traînée de feu',
  twinCircle: () => 'Le Cercle ardent explose une seconde fois',
  breathFree: () => 'Pendant le Souffle du foyer, les compétences ne coûtent rien',
  ramBane: v => `Dégâts doublés contre les moutons, qui lâchent toujours de l'or`
};
export const TYPE_LABELS = { weapon: 'Arme', armor: 'Armure', helm: 'Casque', boots: 'Bottes', ring: 'Anneau', ring2: 'Anneau', amulet: 'Amulette' };
export const SLOTS = ['weapon', 'armor', 'helm', 'boots', 'ring', 'ring2', 'amulet'];

// Trouvés au Phare noir.
const LATE_UNIQUES = [
  { name: 'Capuchon de Corvin', power: 'killHeal', type: 'helm', look: 4, min: 8, defense: 7, critical: 7, speed: 6, killHeal: 5 },
  { name: 'Première Note', power: 'skill', type: 'amulet', min: 9, skill: 22, hp: 35, manaRegen: 2, find: 10 }
];
// Pièces de panoplie : voir panoplies.js pour ce qu'elles donnent ensemble.
export const PIECES = [
  { name: 'Capuche de veille', set: 'veillee', type: 'helm', look: 1, min: 3, defense: 4, hp: 12, mana: 8 },
  { name: 'Semelles du tour de garde', set: 'veillee', type: 'boots', min: 3, defense: 4, speed: 8 },
  { name: 'Anneau du quart', set: 'veillee', type: 'ring', min: 4, hp: 14, critical: 4 },
  { name: 'Lanterne de poche', set: 'veillee', type: 'amulet', min: 5, skill: 9, find: 8 },
  { name: 'Croc du Grand Retour', set: 'retour', type: 'weapon', look: 1, min: 6, class: 'barbare', damage: 16, haste: 8 },
  { name: 'Vareuse de naufragé', set: 'retour', type: 'armor', look: 1, min: 5, class: 'barbare', defense: 10, hp: 22 },
  { name: 'Casque de quille', set: 'retour', type: 'helm', look: 4, min: 6, class: 'barbare', defense: 7, hp: 12 },
  { name: 'Bottes de bord', set: 'retour', type: 'boots', min: 5, class: 'barbare', defense: 6, speed: 7 },
  { name: 'Canne de l’apprentie', set: 'atelier', type: 'weapon', look: 1, min: 6, class: 'souffleuse', damage: 13, skill: 8 },
  { name: 'Tablier de l’atelier', set: 'atelier', type: 'armor', look: 1, min: 5, class: 'souffleuse', defense: 9, hp: 14, mana: 12 },
  { name: 'Fichu de l’atelier', set: 'atelier', type: 'helm', look: 1, min: 5, class: 'souffleuse', defense: 4, mana: 14, critical: 4 },
  { name: 'Dé de verre', set: 'atelier', type: 'ring', min: 6, class: 'souffleuse', skill: 8, mana: 10 }
];
const CATALOG = [...BASES, ...UNIQUES, ...ESSENTIALS, ...CANES, ...CANE_UNIQUES, ...TEARS, ...LATE_UNIQUES, ...PIECES];
const byName = new Map(CATALOG.map((entry, icon) => [entry.name, { ...entry, icon }]));
BASES.push(...CANES); UNIQUES.push(...CANE_UNIQUES, ...LATE_UNIQUES); ESSENTIALS.push(...TEARS); // après le numéro des icônes
for (const list of [BASES, UNIQUES]) for (const entry of list) if (entry.type === 'weapon') entry.class ||= 'barbare';

// Le butin s'adapte au héros en jeu : chacun trouve les armes et les Essentiels de sa classe.
let lootClass = 'barbare';
export const setLootClass = id => { lootClass = id; };
const suits = entry => !entry.class || entry.class === lootClass;
export const piecesFor = () => PIECES.filter(suits);
// Ce que le héros a déjà trouvé : une panoplie commencée revient plus souvent.
let seen = () => [];
export const setSeen = fn => { seen = fn; };
export const uniquesFor = () => UNIQUES.filter(suits);
export const essentialsFor = () => ESSENTIALS.filter(suits);
// Une arme trouvée avant les classes appartient au Barbare.
export const ownerOf = item => item.class || (item.type === 'weapon' ? baseOf(item).class || 'barbare' : null);
export const baseOf = item => byName.get(item.base) || byName.get(item.name)
  || byName.get(item.type === 'armor' ? 'Manteau rapiécé' : 'Hache ébréchée');

const newId = random => `${Date.now()}-${Math.floor(random() * 1e6)}`;
const statsOf = ({ name, type, look, min, power, class: owner, ...stats }) => stats;

export function makeUnique(name, random = Math.random) {
  const entry = UNIQUES.find(u => u.name === name) || PIECES.find(p => p.name === name);
  return { name, base: name, type: entry.type, quality: 'unique', need: entry.min, ...(entry.set && entry.class ? { class: entry.class } : {}), ...statsOf(entry), id: newId(random) };
}

export function makeEssential(type, random = Math.random) {
  const entry = essentialsFor().find(e => e.type === type);
  return { name: entry.name, base: entry.name, type, class: entry.class, quality: 'essentiel', ...statsOf(entry), id: newId(random) };
}

export function rollPiece(level, random = Math.random) {
  const pool = piecesFor().filter(p => p.min <= level + 1); if (!pool.length) return null;
  const found = seen(), begun = pool.filter(p => !found.includes(p.name) && pool.some(o => o.set === p.set && found.includes(o.name))), fresh = pool.filter(p => !found.includes(p.name));
  const list = begun.length && random() < 0.65 ? begun : fresh.length && random() < 0.6 ? fresh : pool;
  return makeUnique(list[Math.floor(random() * list.length)].name, random);
}
// Plafonne le niveau requis : ce qu'on achète, forge ou reçoit se porte tout de suite.
export const wearableAt = (item, level) => { if (item?.need > level) item.need = level; return item; };

// luck : 0 pour un ennemi ordinaire, 1 pour un champion ou un coffre. find : chance du héros, en %.
export function rollItem(level, random, luck = 0, find = 0, forced = null) {
  luck = Number(luck);
  if (!forced && random() < (0.006 + Math.min(luck, 2) * 0.028) * (1 + find / 100)) { const piece = rollPiece(level, random); if (piece) return piece; }
  if (!forced && random() < (0.007 + luck * 0.035) * (1 + find / 100)) {
    const pool = uniquesFor().filter(u => u.min <= level + 1 && !['Bandeau d’Orvain', 'Première Note', 'Capuchon de Corvin'].includes(u.name));
    if (pool.length) return makeUnique(pool[Math.floor(random() * pool.length)].name, random);
  }
  // Le type d'abord, puis une base plutôt proche du niveau.
  const wanted = forced?.base && BASES.find(b => b.name === forced.base);
  const types = ['weapon', 'weapon', 'armor', 'armor', 'helm', 'boots', 'ring', 'amulet'];
  const type = wanted?.type || forced?.type || types[Math.floor(random() * types.length)];
  const bases = BASES.filter(b => b.type === type && suits(b) && b.min <= level + 1);
  const base = wanted || bases[Math.max(Math.floor(random() * bases.length), Math.floor(random() * bases.length))];
  const roll = random() + luck * 0.35 + find / 400;
  const quality = forced?.quality || (roll > 0.87 ? 'rare' : roll > 0.5 ? 'magique' : 'normal');
  const need = Math.max(base.min, quality === 'rare' ? level - 1 : quality === 'magique' ? level - 2 : 1);
  const item = { name: base.name, base: base.name, type, quality, need, ...statsOf(base), id: newId(random) };
  if (item.damage) item.damage += Math.floor(random() * level * 0.5);
  if (item.defense) item.defense += Math.floor(random() * level * 0.3);

  const count = quality === 'rare' ? 3 + (random() < 0.3 ? 1 : 0) : quality === 'magique' ? 1 + Math.floor(random() * 2) : 0;
  const pool = AFFIXES.filter(a => !a[3] || a[3].includes(type));
  for (let i = 0; i < count && pool.length; i++) {
    const [key, suffix, value] = pool.splice(Math.floor(random() * pool.length), 1)[0];
    item[key] = (item[key] || 0) + value(level, random);
    if (quality === 'magique' && i === 0) item.name = `${base.name} ${suffix}`;
  }
  if (quality === 'rare') item.name = RARE_NAMES[Math.floor(random() * RARE_NAMES.length)];
  return item;
}
