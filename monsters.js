// Familles de monstres. Tout l'équilibrage se règle ici.
// ai : melee (fonce), ranged (tire et recule), heavy (frappe annoncée), summoner (relève des morts), boss.
export const FAMILIES = {
  squelette:  { name: 'Ossement errant', ai: 'melee', hp: 38, speed: 50, damage: 4, radius: 10, xp: 28 },
  charognard: { name: 'Mouton des landes', ai: 'melee', hp: 26, speed: 74, damage: 4, radius: 10, xp: 28 },
  souffleur:  { name: 'Souffleur de suie', ai: 'ranged', hp: 24, speed: 46, damage: 5, radius: 10, xp: 34, range: 230, rate: 2.3 },
  gangue:     { name: 'Gangue', ai: 'heavy', hp: 95, speed: 32, damage: 13, radius: 15, xp: 55, rate: 2.8 },
  sonneuse:   { name: 'Sonneuse fêlée', ai: 'summoner', hp: 40, speed: 42, damage: 4, radius: 10, xp: 60, rate: 5, minions: 3 },
  noye:        { name: 'Noyé de la grève', ai: 'melee', hp: 62, speed: 40, damage: 7, radius: 11, xp: 46, slow: 1.3 },
  harponneur:  { name: 'Harponneur', ai: 'harpooner', hp: 44, speed: 48, damage: 6, radius: 10, xp: 54, range: 270, rate: 3.4 },
  crabe:       { name: 'Crabe de quille', ai: 'charger', hp: 105, speed: 34, damage: 12, radius: 18, xp: 70, rate: 3.2, shell: 0.45 },
  pleureuse:   { name: 'Pleureuse de brume', ai: 'support', hp: 48, speed: 46, damage: 4, radius: 10, xp: 80, veil: 175 },
  // L'Île du Phare noir
  naufrageur:  { name: 'Naufrageur', ai: 'thrower', hp: 58, speed: 52, damage: 8, radius: 10, xp: 66, range: 235, rate: 3.6 },
  cormoran:    { name: 'Cormoran de suie', ai: 'diver', hp: 34, speed: 118, damage: 8, radius: 10, xp: 58, rate: 3.2, flies: true },
  maree:       { name: 'Marée noire', ai: 'melee', hp: 92, speed: 33, damage: 9, radius: 14, xp: 74, slow: 1.6, splits: true, oily: true },
  eteigneur:   { name: 'Corvin l’Éteigneur', ai: 'snuffer', boss: true, hp: 2500, speed: 46, damage: 17, radius: 22, xp: 760, rate: 2.3 },
  gardienne:   { name: 'Maëlys, la Gardienne sans phare', ai: 'keeper', boss: true, hp: 1700, speed: 40, damage: 16, radius: 24, xp: 520, rate: 2.2 },
  fondeur:     { name: 'Orvain, le Fondeur aveugle', ai: 'boss', boss: true, hp: 1050, speed: 40, damage: 15, radius: 26, xp: 350, rate: 2.4 }
};
// Orvain : four fermé, il encaisse ; four ouvert, il est vulnérable.
export const FURNACE = { closed: 0.22, open: 1.7, time: 2.8 };
// Difficulté : « Difficile » s'ouvre une fois l'acte I terminé.
export const HARD = { hp: 1.6, damage: 1.22, level: 2, champion: 0.08, find: 40, xp: 1.35 };
let hard = false;
export const setHard = on => { hard = !!on; };
const HP_PER_LEVEL = 5, DAMAGE_PER_LEVEL = 1.2, BOSS_HP_PER_LEVEL = 80;

// Noms des champions, tirés au hasard par famille, suivis de leur trait.
const NAMES = {
  squelette: ['Craque-Rotule', 'Vieille-Hanche', 'Sans-Tombe', 'Compte-Côtes', 'Mâche-Clou', 'Tibia-Triste'],
  charognard: ['Gigot-Noir', 'Laine-Hurlante', 'Vieux-Suif', 'Broute-Cendre', 'Tonte-Rouge', 'Bêle-Minuit'],
  souffleur: ['Tousse-Braise', 'Panse-à-Suie', 'Crache-Midi', 'Gros-Tirage'],
  gangue: ['Dos-de-Colline', 'Gravier-Lent', 'Pèse-Lourd', 'Sourde-Roche'],
  noye: ['Anselme-l’Outre', 'Boit-la-Tasse', 'Quatre-Marées', 'Sans-Rivage'],
  harponneur: ['Ciré-Jaune', 'Ligne-de-Fond', 'Vise-Phoque', 'Dernier-Quart'],
  crabe: ['Pince-Mât', 'Coque-Fendue', 'Marche-de-Travers', 'Mange-Ancre'],
  pleureuse: ['Larme-Salée', 'Veuve-Brume', 'Écume-Blanche'],
  naufrageur: ['Fausse-Aurore', 'Crochet-Doux', 'Père-Brisant', 'Sans-Pavillon'],
  cormoran: ['Bec-de-Nuit', 'Plume-Goudron', 'Guette-Naufrage'],
  maree: ['Bouche-de-Vase', 'Longue-Nuit', 'Huile-Vieille'],
  sonneuse: ['Clémence', 'Marthe-au-Glas', 'Petite-Heure', 'Ysoline-Sans-Voix']
};
export const TRAITS = {
  veloce: { text: 'Véloce', speed: 1.45 },
  cuirasse: { text: 'Cuirassé', armor: 0.6 },
  ardent: { text: 'Ardent', blast: true },
  sangsue: { text: 'Sangsue', drain: 0.12 },
  meneur: { text: 'Meneur', followers: 3 }
};
// Monstres nommés : rares, redoutables, et généreux.
export const LEGENDS = {
  ile: [{ name: 'Mère Brisant, reine des naufrageurs', type: 'naufrageur', trait: 'meneur' }, { name: 'Grand-Goudron, la nuit qui coule', type: 'maree', trait: 'sangsue' }],
  landes: [{ name: 'Ragoûtant, Grand Bélier des tourbières', type: 'charognard', trait: 'veloce' }, { name: 'Craque-Nuit, le Mal Enterré', type: 'squelette', trait: 'meneur' }],
  greve: [{ name: 'Vieux-Ressac, le crabe aux trois coques', type: 'crabe', trait: 'cuirasse' }, { name: 'Honorin, qui coule encore', type: 'noye', trait: 'sangsue' }],
  fonderie: [{ name: 'Trois-Tonnes, la Gangue contremaître', type: 'gangue', trait: 'cuirasse' }, { name: 'Dame Fêlure, première apprentie', type: 'sonneuse', trait: 'sangsue' }]
};
// only : nom d'une légende précise, pour le tableau de chasse.
export function makeLegend(place, x, y, level, random, only = null) {
  const pool = LEGENDS[place], l = pool.find(o => only && o.name.startsWith(only)) || pool[Math.floor(random() * pool.length)], e = makeEnemy(l.type, x, y, level + 1, random, true);
  applyTrait(e, l.trait);
  Object.assign(e, { name: l.name, legend: true, hp: Math.round(e.hp * 2.2), scale: 1.6, radius: e.radius + 4, xp: e.xp * 2 }); e.maxHp = e.hp;
  return e;
}
function applyTrait(e, id) { if (e.trait === 'veloce') e.speed /= TRAITS.veloce.speed; e.trait = id; if (TRAITS[id].speed) e.speed *= TRAITS[id].speed; }
// Suite d'un meneur : à ajouter autour de lui.
export function followers(e, random) {
  return e.trait === 'meneur' ? Array.from({ length: TRAITS.meneur.followers }, (_, i) => makeEnemy(e.type, e.x + Math.cos(i * 2.1) * 36, e.y + Math.sin(i * 2.1) * 36, e.level, random)) : [];
}

export function makeEnemy(type, x, y, level, random, champion = false) {
  const f = FAMILIES[type], boss = !!f.boss;
  if (hard) { level += HARD.level; champion ||= !boss && random() < HARD.champion; }
  const past = Math.max(0, level - 6), tough = 1 + past * (boss ? 0.055 : 0.03), fierce = 1 + past * 0.045; // au-delà du niveau 6, l'équipement grandit plus vite que le héros
  const hp = Math.round((f.hp + level * (boss ? BOSS_HP_PER_LEVEL : HP_PER_LEVEL)) * (champion ? 3 : 1) * tough * (hard ? HARD.hp : 1));
  const enemy = {
    type, x, y, hp, maxHp: hp, alive: true, champion, boss, ai: f.ai, name: f.name,
    speed: f.speed * (0.9 + random() * 0.25),
    damage: (f.damage + level * DAMAGE_PER_LEVEL) * (champion ? 1.4 : 1) * fierce * (hard ? HARD.damage : 1),
    radius: f.radius + (champion ? 3 : 0), xp: Math.round(f.xp * (champion ? 3 : 1) * (hard ? HARD.xp : 1)), level,
    cooldown: 0.5 + random(), awake: false, wind: 0, dir: { x: 1, y: 1 }, animTime: 0, animLength: 1, strike: 0, open: 0, attackIndex: 0,
    flash: 0, stun: 0, burn: 0, burnDamage: 0, burnTick: 0, step: random() * 6, scale: champion ? 1.3 : 1, trait: null, voice: 1 + random() * 5
  };
  if (champion && NAMES[type]) {
    const names = NAMES[type], traits = Object.keys(TRAITS);
    enemy.name = names[Math.floor(random() * names.length)];
    applyTrait(enemy, traits[Math.floor(random() * traits.length)]);
  }
  return enemy;
}

export function pickFamily(weights, random) {
  const entries = Object.entries(weights);
  let roll = random() * entries.reduce((t, [, w]) => t + w, 0);
  for (const [type, w] of entries) if ((roll -= w) <= 0) return type;
  return entries[0][0];
}

// Groupes de la grève : des rôles qui se complètent, pour obliger à choisir sa cible.
export const COAST_PACKS = [
  ['noye', 'noye', 'noye', 'harponneur'], ['noye', 'noye', 'pleureuse'], ['crabe', 'harponneur', 'harponneur'],
  ['crabe', 'noye', 'noye'], ['noye', 'harponneur', 'pleureuse', 'noye'], ['crabe', 'crabe', 'pleureuse']
];
export const ISLE_PACKS = [
  ['naufrageur', 'naufrageur', 'naufrageur'], ['naufrageur', 'cormoran', 'cormoran', 'cormoran'], ['maree', 'maree', 'naufrageur'],
  ['maree', 'noye', 'noye', 'cormoran'], ['naufrageur', 'naufrageur', 'maree', 'cormoran'], ['cormoran', 'cormoran', 'cormoran', 'cormoran'], ['harponneur', 'naufrageur', 'maree']
];
export function coastPack(x, y, level, random, packs = COAST_PACKS) {
  const types = packs[Math.floor(random() * packs.length)], leader = random() < 0.22 ? 0 : -1;
  return types.map((type, i) => makeEnemy(type, x + Math.cos(i * 1.7) * 42, y + Math.sin(i * 1.7) * 42, level, random, i === leader));
}
