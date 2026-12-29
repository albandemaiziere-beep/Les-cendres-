// Répartition conseillée : cherche les points qui donnent le meilleur combat type,
// d'après les vraies formules du jeu et les objets portés. Une entrée par classe.
import { ATTRIBUTES, SKILLS, MAX_RANK, POINTS_PER_LEVEL, skillAt } from './skills.js';
import { derive } from './data.js';

const FIGHT = 60, FOES = 2;       // combat type : une minute, deux ennemis à la fois
const PRESSURES = [0.45, 0.6, 0.9]; // ennemis plus ou moins pressants : le conseil doit convenir aux trois
const LONG = 60;                  // durée de mêlée au-delà de laquelle mieux vaut frapper fort qu'encaisser
const BASE_SWING = 0.58, GUARD = 20; // mêmes constantes que dans main.js
const CLASSES = { barbare: { skills: ['braise', 'onde', 'cercle', 'scorie', 'souffle', 'ruee'] } };

const TABLE = Object.fromEntries(Object.keys(SKILLS).map(id => [id, Array.from({ length: MAX_RANK + 1 }, (_, r) => r ? skillAt(id, r) : null)]));

// Dégâts infligés avant de tomber, en comptant les coups reçus et les soins.
const score = (d, ranks, level) => PRESSURES.reduce((t, p) => t * fight(d, ranks, level, p), 1);
function fight(d, ranks, level, pressure) {
  const s = id => TABLE[id][ranks[id] || 0], boost = 1 + d.skill / 100, crit = 1 + d.critical / 100;
  const foes = FOES, armor = d.defense + (s('scorie')?.defense || 0);
  let best = 0;
  for (let heals = 0; heals <= (s('souffle') ? Math.floor(FIGHT / SKILLS.souffle.cooldown) : 0); heals++) {
    let mana = d.maxMana + d.manaRegen * FIGHT - heals * SKILLS.souffle.cost;
    if (mana < 0) break;
    let hits = FIGHT * (1 + d.haste / 100) / BASE_SWING * crit, stunned = 0;
    const options = [];
    if (s('braise')) options.push(['braise', ((s('braise').power * boost - 1) * crit) + s('braise').burn * 4 * boost]);
    if (s('onde')) options.push(['onde', s('onde').power * boost * crit * foes]);
    if (s('cercle')) options.push(['cercle', (s('cercle').power * crit + s('cercle').burn * 4) * boost * foes]);
    if (s('ruee')) options.push(['ruee', s('ruee').power * boost * crit * foes]);
    options.sort((a, b) => b[1] / SKILLS[b[0]].cost - a[1] / SKILLS[a[0]].cost);
    for (const [id, value] of options) {
      const every = id === 'braise' ? 3 : SKILLS[id].cooldown; // la brûlure dure trois secondes : inutile de la renouveler avant
      const casts = Math.min(FIGHT / every, mana / SKILLS[id].cost);
      mana -= casts * SKILLS[id].cost; hits += casts * value;
      if (id === 'ruee') stunned = casts * s('ruee').stun / FIGHT;
    }
    const taken = foes * (5 + 1.2 * level) * pressure * GUARD / (GUARD + armor) * (1 - Math.min(0.6, stunned));
    const healed = d.maxHp * heals * (s('souffle')?.heal || 0) / FIGHT;
    const survive = d.maxHp / Math.max(taken - healed, taken * 0.05);
    best = Math.max(best, d.damage * hits / (1 / survive + 1 / LONG));
  }
  return best;
}

function bestAttributes(character, ranks, points) {
  const attributes = { force: 0, adresse: 0, vigueur: 0, esprit: 0 };
  // Statistiques sans attribut ni compétence ; les attributs s'y ajoutent de façon linéaire.
  const base = derive({ ...character, attributes, skills: {} });
  const flat = character.baseDamage + (character.level - 1) * 2 + Object.values(character.equipment).reduce((t, i) => t + (i?.damage || 0), 0);
  const stats = a => ({ ...base, damage: flat + a.force * ATTRIBUTES.force.damage, critical: Math.min(50, base.critical + a.adresse * ATTRIBUTES.adresse.critical), haste: base.haste + a.adresse * ATTRIBUTES.adresse.haste, maxHp: base.maxHp + a.vigueur * ATTRIBUTES.vigueur.hp, maxMana: base.maxMana + a.esprit * ATTRIBUTES.esprit.mana, manaRegen: base.manaRegen + a.esprit * ATTRIBUTES.esprit.manaRegen });
  while (points-- > 0) {
    let pick = null, top = -1;
    for (const id in attributes) { attributes[id]++; const v = score(stats(attributes), ranks, character.level); attributes[id]--; if (v > top) { top = v; pick = id; } }
    attributes[pick]++;
  }
  return { attributes, stats: stats(attributes) };
}

function bestSkills(character, stats, points, ids) {
  let best = {}, top = -1;
  const ranks = {}, open = id => character.level >= SKILLS[id].level && (!SKILLS[id].needs || ranks[SKILLS[id].needs]);
  (function explore(i, left) {
    if (i === ids.length) {
      if (left && ids.some(id => ranks[id] < MAX_RANK && open(id))) return; // un point reste plaçable : pas la peine d'évaluer
      const v = score(stats, ranks, character.level) * (1 - left * 1e-4); if (v > top) { top = v; best = { ...ranks }; }
      return;
    }
    for (let r = 0; r <= (open(ids[i]) ? Math.min(MAX_RANK, left) : 0); r++) { ranks[ids[i]] = r; explore(i + 1, left - r); }
    delete ranks[ids[i]];
  })(0, points);
  return best;
}

// La Souffleuse suit un ordre réglé sur des combats simulés : ses couches de verre
// et sa colère ne se résument pas à une formule.
const GLASS_ORDER = 'goutte peau eventail goutte bulle felure eventail felure eventail goutte felure eventail peau eventail felure goutte peau felure reflet goutte peau bulle peau reflet bulle reflet bulle reflet bulle reflet'.split(' ');
const GLASS_POINTS = ['esprit', 'esprit', 'vigueur', 'esprit', 'esprit'];
function adviseGlass(level, total) {
  const skills = {}, attributes = { force: 0, adresse: 0, vigueur: 0, esprit: 0 };
  for (let i = 0; i < level && i < GLASS_ORDER.length; i++) skills[GLASS_ORDER[i]] = (skills[GLASS_ORDER[i]] || 0) + 1;
  for (let i = 0; i < total; i++) attributes[GLASS_POINTS[i % GLASS_POINTS.length]]++;
  const slots = ['goutte', 'eventail', 'felure', 'bulle', 'reflet'].filter(id => skills[id]).slice(0, 3);
  return { attributes, attributePoints: 0, skills, skillPoints: Math.max(0, level - GLASS_ORDER.length), slots: [0, 1, 2].map(i => slots[i] || null) };
}

// Renvoie { attributes, skills, slots, attributePoints, skillPoints } pour tous les points du héros.
export function adviseBuild(character) {
  const { skills: ids } = CLASSES[character.class] || CLASSES.barbare;
  const level = character.level, total = (level - 1) * POINTS_PER_LEVEL;
  if (character.class === 'souffleuse') return adviseGlass(level, total);
  // Plusieurs points de départ : on garde la meilleure répartition trouvée.
  let skills = {}, found = null, top = -1;
  for (const start of [{}, { souffle: 3, scorie: 1 }, { scorie: 5, souffle: 3, ruee: 4 }, { braise: 5, onde: 3, cercle: 3 }]) {
    let ranks = start, tried = bestAttributes(character, ranks, total);
    for (let pass = 0, before = ''; pass < 3 && before !== JSON.stringify(ranks); pass++) { before = JSON.stringify(ranks); ranks = bestSkills(character, tried.stats, level, ids); tried = bestAttributes(character, ranks, total); }
    const value = score(tried.stats, ranks, level);
    if (value > top) { top = value; skills = ranks; found = tried; }
  }
  for (const id in skills) if (!skills[id]) delete skills[id];
  // Trois boutons seulement : on retire la compétence qui manquerait le moins.
  let active = ids.filter(id => skills[id] && !SKILLS[id].passive);
  while (active.length > 3) {
    const without = id => score(found.stats, { ...skills, [id]: 0 }, level);
    active = active.filter((id, _, all) => id !== all.reduce((a, b) => without(b) > without(a) ? b : a));
  }
  const used = Object.values(skills).reduce((t, r) => t + r, 0);
  return { attributes: found.attributes, attributePoints: 0, skills, skillPoints: level - used, slots: [0, 1, 2].map(i => active[i] || null) };
}
