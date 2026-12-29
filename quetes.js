// Où en est chaque quête : l'étape de l'acte, les quêtes secondaires menées en parallèle, les contrats.
// Aucun affichage ici : main.js dessine, story.js contient les textes et les récompenses.
import { CHAPTERS, QUESTS, SIDES } from './story.js';

const LIST = [...QUESTS, ...SIDES];
export const questOf = id => LIST.find(q => q.id === id);
const at = id => QUESTS.findIndex(q => q.id === id);

// Une étape de l'acte (ou une quête secondaire) est-elle terminée ?
export const passed = (c, id) => { const i = at(id); return i >= 0 ? i < c.quest.index : c.sides[id]?.state === 'done'; };
export const current = c => QUESTS[c.quest.index] || null;
// Étapes ajoutées après coup : un héros déjà plus loin les retrouve en quêtes secondaires.
const missed = c => (c.missed || []).map(questOf).filter(Boolean);
export const sidesOf = c => [...missed(c), ...SIDES].filter(q => (!q.class || q.class === c.class) && (!q.after || passed(c, q.after)));
export const allSides = c => [...missed(c), ...SIDES].filter(q => !q.class || q.class === c.class);
export function stateOf(c, q) {
  if (current(c) === q) return c.quest;
  return c.sides[q.id] || { state: 'offer', count: 0 };
}
const hold = (c, q) => current(c) === q ? c.quest : c.sides[q.id] ||= { state: 'offer', count: 0 };
// Tout ce qui peut concerner le héros maintenant, l'étape de l'acte d'abord.
export function known(c) { const q = current(c); return [...(q ? [q] : []), ...sidesOf(c)].map(q => ({ q, s: stateOf(c, q), main: q === current(c) })).filter(e => e.s.state !== 'done'); }
export const running = c => known(c).filter(e => e.s.state === 'active');
export const forGiver = (c, who, state) => known(c).filter(e => e.q.giver === who && e.s.state === state);
export const markOf = (c, who) => forGiver(c, who, 'ready').length ? 'ready' : forGiver(c, who, 'offer').length ? 'offer' : null;
export const chapterOf = c => { const id = (current(c) || QUESTS.at(-1)).id; return CHAPTERS.findIndex(k => k.steps.includes(id)); };
export const chaptersDone = c => CHAPTERS.filter(k => k.steps.every(id => passed(c, id))).length;

export function accept(c, q, count = 0) { const s = hold(c, q); s.state = 'active'; s.count = Math.min(q.need, count); if (s.count >= q.need) s.state = 'ready'; return s; }
export function advance(c, q, amount) { const s = hold(c, q); s.count = Math.min(q.need, s.count + amount); if (s.count >= q.need) s.state = 'ready'; return s; }
export function finish(c, q) {
  if (current(c) === q) c.quest = { index: c.quest.index + 1, state: 'offer', count: 0 };
  else c.sides[q.id] = { state: 'done', count: q.need };
  if (c.track === q.id) c.track = null;
}
// Quête suivie à l'écran et par la flèche.
export function tracked(c) { const list = known(c); return list.find(e => e.q.id === c.track && e.s.state !== 'offer') || list.find(e => e.main) || list.find(e => e.s.state !== 'offer') || null; }

/* Avant la version 1.9, les dix quêtes se suivaient toutes. On garde ce qui était fait. */
const OLD = ['route', 'troupeau', 'registre', 'sonneuses', 'orvain', 'coulee', 'sel', 'bouee', 'brume', 'gardienne'];
export const QUEST_VERSION = 2;
export function migrate(c) {
  if (c.quests === QUEST_VERSION) return c;
  const old = c.quest || {}, index = old.index || 0, done = OLD.slice(0, index), now = OLD[index];
  c.sides = { ...c.sides }; c.missed = [];
  for (const id of done) if (at(id) < 0) c.sides[id] = { state: 'done', count: 1 };
  const next = now && at(now) >= 0 ? now : OLD.slice(index + 1).find(id => at(id) >= 0) || 'bronze';
  c.quest = next === now ? { index: at(now), state: old.state || 'offer', count: old.count || 0 } : { index: at(next), state: 'offer', count: 0 };
  if (now && at(now) < 0 && old.state !== 'offer') c.sides[now] = { state: old.state, count: old.count || 0 };
  for (const id of ['feux', 'brune']) if (at(id) < c.quest.index) c.missed.push(id);
  c.quests = QUEST_VERSION;
  return c;
}

/* ---------- Contrats d'Odrane : sans fin, tirés au sort ---------- */
const HUNTED = {
  landes: [['squelette', 'Ossements errants', 14], ['charognard', 'Moutons des landes', 8]],
  fonderie: [['souffleur', 'Souffleurs de suie', 7], ['gangue', 'Gangues', 4], ['sonneuse', 'Sonneuses fêlées', 4]],
  greve: [['noye', 'Noyés', 12], ['harponneur', 'Harponneurs', 6], ['crabe', 'Crabes de quille', 5]],
  ile: [['naufrageur', 'Naufrageurs', 10], ['cormoran', 'Cormorans de suie', 8], ['maree', 'Marées noires', 6]]
};
const PLACE = { landes: 'dans les landes', fonderie: 'dans la Fonderie', greve: 'sur la grève', ile: 'sur l’île' };
const WANTED = [['weapon', 'une arme'], ['armor', 'une armure'], ['helm', 'un casque'], ['boots', 'des bottes'], ['amulet', 'une amulette'], ['ring', 'un anneau']];
export function drawContract(c, random = Math.random) {
  const pick = list => list[Math.floor(random() * list.length)];
  const zones = ['landes', ...(c.bossKills ? ['fonderie'] : []), ...(passed(c, 'sel') ? ['greve'] : []), ...(passed(c, 'mousse') ? ['ile'] : [])];
  const n = c.contracts || 0, base = 90 + c.level * 28 + Math.min(10, n) * 12, roll = random();
  const pay = { gold: Math.round(base * (0.9 + random() * 0.3)), tears: 2 + Math.floor(random() * 3), prize: n % 3 === 2 };
  if (roll < 0.5) { const zone = pick(zones), [type, label, need] = pick(HUNTED[zone]); return { event: 'hunt', type, need, count: 0, goal: `${label} ${PLACE[zone]}`, text: `Trop de monde ${PLACE[zone]}. ${label} : ${need}. On ne me demande pas pourquoi, et je ne demande pas non plus.`, ...pay }; }
  if (roll < 0.7) return { event: 'champion', need: 3, count: 0, goal: 'Champions abattus', text: 'Trois champions, ceux qui ont un nom et un halo bleu. Peu importe lesquels. Le client veut « moins de noms ».', ...pay };
  if (roll < 0.85) return { event: 'chest', need: 4, count: 0, goal: 'Coffres ouverts', text: 'Ouvre-moi quatre coffres. Le contenu est à toi. Le client veut juste savoir s’ils sont vides.', ...pay };
  const [type, label] = pick(WANTED); return { event: 'hand', type, label: `${label} rare ou mieux`, need: 1, count: 0, goal: `${label[0].toUpperCase()}${label.slice(1)} rare à remettre`, text: `Quelqu’un cherche ${label}. Rare, ou mieux. Il paie le double de ce que ça vaut, et il ne donne pas son nom.`, ...pay, gold: Math.round(pay.gold * 1.8) };
}
