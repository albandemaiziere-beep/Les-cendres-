// Compétences et attributs du Barbare. Tout l'équilibrage se règle ici.
export const ATTRIBUTES = {
  force: { name: 'Force', text: '+0,6 dégât par point', damage: 0.6 },
  adresse: { name: 'Adresse', text: '+0,5 % critique et vitesse', critical: 0.5, haste: 0.5 },
  vigueur: { name: 'Vigueur', text: '+3 vie par point', hp: 3 },
  esprit: { name: 'Esprit', text: '+2 mana, récupération accrue', mana: 2, manaRegen: 0.05 }
};

// power = multiplicateur des dégâts du héros selon le rang.
export const SKILLS = {
  braise: {
    name: 'Coup de braise', branch: 'Fournaise', level: 1, needs: null, cost: 6, cooldown: 1.2, range: 190,
    power: r => 1.5 + r * 0.25, burn: r => 0.15 + r * 0.05,
    text: s => `Frappe une cible à ${pct(s.power)} des dégâts et la brûle 3 s. Reste armé jusqu’au contact.`,
    icon: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z'
  },
  onde: {
    name: 'Onde de cendre', branch: 'Fournaise', level: 3, needs: 'braise', cost: 9, cooldown: 2.5,
    power: r => 0.9 + r * 0.2, range: 280,
    text: s => `Vague qui traverse les ennemis en ligne : ${pct(s.power)} des dégâts. Longue portée, arrêtée par les murs.`,
    icon: 'M3 18c5 0 5-6 9-6s4 6 9 6v3H3zM5 11c4 0 4-5 7-5s3 5 7 5'
  },
  cercle: {
    name: 'Cercle ardent', branch: 'Fournaise', level: 6, needs: 'onde', cost: 15, cooldown: 6,
    power: r => 1.2 + r * 0.25, radius: 105,
    text: s => `Explosion autour du héros : ${pct(s.power)} des dégâts, repousse et brûle. Courte portée.`,
    burn: () => 0.2,
    icon: 'M12 3a9 9 0 1 0 .01 0zM12 7a5 5 0 1 1-.01 0zM12 10a2 2 0 1 0 .01 0z'
  },
  scorie: {
    name: 'Peau de scorie', branch: 'Rempart', level: 1, needs: null, passive: true,
    defense: r => r * 3,
    text: s => `Passif : +${s.defense} défense en permanence.`,
    icon: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z'
  },
  souffle: {
    name: 'Souffle du foyer', branch: 'Rempart', level: 3, needs: 'scorie', cost: 12, cooldown: 12,
    heal: r => 0.2 + r * 0.05,
    text: s => `Rend ${pct(s.heal)} de la vie maximale en 5 s.`,
    icon: 'M12 21C4 15 3 11 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-1 7-9 13z'
  },
  ruee: {
    name: 'Ruée du veilleur', branch: 'Rempart', level: 6, needs: 'souffle', cost: 10, cooldown: 5, range: 220,
    power: r => 0.8 + r * 0.2, stun: r => 0.8 + r * 0.2,
    text: s => `Fonce à travers les ennemis : ${pct(s.power)} des dégâts, étourdit ${s.stun.toFixed(1).replace('.', ',')} s. Portée moyenne.`,
    icon: 'M3 5l7 7-7 7v-4l3-3-3-3zM11 5l9 7-9 7v-4l3-3-3-3z'
  }
};
export const MAX_RANK = 5;
export const POINTS_PER_LEVEL = 5;

function pct(v) { return `${Math.round(v * 100)} %`; }

// Valeurs concrètes d'une compétence à un rang donné.
export function skillAt(id, rank) {
  const out = {};
  for (const [k, v] of Object.entries(SKILLS[id])) out[k] = typeof v === 'function' && k !== 'text' ? v(rank) : v;
  out.description = SKILLS[id].text(out);
  return out;
}

export function freshBuild(level = 1) {
  return {
    attributes: { force: 0, adresse: 0, vigueur: 0, esprit: 0 },
    attributePoints: (level - 1) * POINTS_PER_LEVEL,
    skills: {}, skillPoints: level, // un point offert au niveau 1
    slots: [null, null, null]
  };
}

// Renvoie null si la compétence peut être apprise, sinon la raison.
export function lockReason(character, id) {
  const s = SKILLS[id], rank = character.skills[id] || 0;
  if (rank >= MAX_RANK) return 'Rang maximal atteint.';
  if (character.level < s.level) return `Niveau ${s.level} requis.`;
  if (s.needs && !character.skills[s.needs]) return `Requiert ${SKILLS[s.needs].name}.`;
  if (!character.skillPoints) return 'Aucun point de compétence.';
  return null;
}

export function learn(character, id) {
  if (lockReason(character, id)) return false;
  character.skills[id] = (character.skills[id] || 0) + 1; character.skillPoints--;
  if (!SKILLS[id].passive && !character.slots.includes(id)) {
    const free = character.slots.indexOf(null);
    if (free >= 0) character.slots[free] = id;
  }
  return true;
}
