// Panoplies (pièces d'un même ensemble) et duos cachés (deux uniques qui se répondent).
// Les pièces elles-mêmes sont décrites dans items.js ; ici, ce qu'elles donnent ensemble.
export const SETS = {
  veillee: { name: 'La dernière veillée', bonus: {
    2: { text: '+20 vie, +6 % de déplacement', stats: { hp: 20, speed: 6 } },
    3: { text: '+10 % de trouvailles, +1 mana par seconde', stats: { find: 10, manaRegen: 1 } },
    4: { text: 'Les ennemis vaincus laissent un feu de veille ; près d’un feu, vous regagnez 3 % de vie par seconde', power: 'vigil' } } },
  retour: { name: 'Les restes du Grand Retour', class: 'barbare', bonus: {
    2: { text: '+10 défense', stats: { defense: 10 } },
    3: { text: '+14 % de dégâts des compétences', stats: { skill: 14 } },
    4: { text: 'Vos coups engourdissent les ennemis : plus lents, ils subissent 20 % de dégâts en plus', power: 'undertow' } } },
  atelier: { name: 'L’atelier d’Aube', class: 'souffleuse', bonus: {
    2: { text: '+25 mana', stats: { mana: 25 } },
    3: { text: '+14 % de dégâts des compétences', stats: { skill: 14 } },
    4: { text: 'Un ennemi vitrifié qui meurt éclate en verre et blesse ses voisins', power: 'burst' } } }
};
// Rien ne les annonce : le journal les note une fois portés ensemble.
export const DUOS = [
  { id: 'pere', name: 'Père et fille', items: ['Bandeau d’Orvain', 'Cloche Muette'], text: 'Toutes les 9 secondes, au combat, un coup de cloche repousse et étourdit les ennemis proches' },
  { id: 'service', name: 'La dernière lampe', items: ['Capuchon de Corvin', 'Anneau du Dernier Feu'], text: 'Boire une potion enflamme les ennemis proches' },
  { id: 'passage', name: 'Le prix du passage', items: ['Linceul du Passeur', 'Foulées de Forge'], text: 'Un coup sur six vous traverse sans vous toucher' },
  { id: 'troupeau', name: 'Tête de bélier', items: ['Couronne du Grand Bélier', 'Poitrail Ardent'], text: 'Les dégâts renvoyés sont doublés et sonnent l’attaquant' }
];

const has = (worn, name) => worn.some(i => i.base === name || i.name === name || i.imprint === name); // une empreinte compte aussi
// Nombre de pièces portées de chaque panoplie. Deux exemplaires d'une même pièce ne comptent qu'une fois.
export function piecesWorn(worn) {
  const sets = {};
  for (const name of new Set(worn.filter(i => i.set).map(i => i.base))) { const { set } = worn.find(i => i.base === name); sets[set] = (sets[set] || 0) + 1; }
  return sets;
}
export function bonusesOf(worn) {
  const stats = [], powers = [];
  for (const [id, count] of Object.entries(piecesWorn(worn))) for (const [n, b] of Object.entries(SETS[id]?.bonus || {})) if (count >= n) { if (b.stats) stats.push(b.stats); if (b.power) powers.push(b.power); }
  for (const d of DUOS) if (d.items.every(name => has(worn, name))) powers.push(d.id);
  return { stats, powers };
}
export const duosWorn = worn => DUOS.filter(d => d.items.every(name => has(worn, name)));
// Textes à comparer quand on change une pièce. known : duos déjà découverts.
export function bonusTexts(worn, known = []) {
  const out = [];
  for (const [id, count] of Object.entries(piecesWorn(worn))) for (const [n, b] of Object.entries(SETS[id].bonus)) if (count >= n) out.push(`${SETS[id].name}, ${n} pièces : ${b.text}`);
  for (const d of duosWorn(worn)) if (known.includes(d.id)) out.push(`${d.name} : ${d.text}`);
  return out;
}
