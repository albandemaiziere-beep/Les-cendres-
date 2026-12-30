// Mode test : raccourcis pour essayer le jeu sans tout refaire. Il travaille sur une copie du héros.
import { QUESTS, PEOPLE } from './story.js';
import { advance, passed, running } from './quetes.js';
import { piecesFor, essentialsFor, uniquesFor, makeEssential, makeUnique, rollItem } from './items.js';
import { FAMILIES } from './monsters.js';

export const cheats = { invincible: false, strong: false, speed: false };
const pick = list => list[Math.floor(Math.random() * list.length)];

// api : fonctions du jeu fournies par main.js. Renvoie les sections du panneau.
export function sections(api) {
  const c = api.character(), q = QUESTS[c.quest.index], put = item => api.give(item);
  const toggle = (key, label) => ({ label, on: cheats[key], keep: true, run: () => { cheats[key] = !cheats[key]; } });
  const goQuest = index => {
    c.quest = { index: Math.max(0, Math.min(QUESTS.length, index)), state: 'offer', count: 0 };
    if (passed(c, 'orvain')) c.crucible = true; // récompense de cette étape
  };
  return [
    ['Aller à', [
      { label: 'Camp', run: () => api.go('camp') }, { label: 'Landes', run: () => api.go('landes') }, { label: 'Fonderie', run: () => api.go('fonderie') },
      { label: 'Orvain', run: () => api.go('orvain') }, { label: 'Grève', run: () => api.go('greve') }, { label: 'Bouée-cloche', run: () => api.go('bouee') },
      { label: 'Cale', run: () => api.go('cale') }, { label: 'Maëlys', run: () => api.go('maelys') },
      { label: 'Île du Phare noir', run: () => api.go('ile') }, { label: 'Intérieur du phare', run: () => api.go('phare') }, { label: 'Corvin', run: () => api.go('corvin') }
    ]],
    ['Héros', [
      toggle('invincible', 'Invincible'), toggle('strong', 'Dégâts × 20'), toggle('speed', 'Images par seconde'),
      ...(c.class === 'souffleuse' ? [{ label: 'Colère', run: api.rage }] : []),
      { label: '+1 niveau', keep: true, run: () => api.levels(1) }, { label: '+5 niveaux', keep: true, run: () => api.levels(5) }, { label: 'Soigner', keep: true, run: api.heal }
    ]],
    [q ? `Étape ${c.quest.index + 1} sur ${QUESTS.length} : ${q.title}` : 'Toutes les étapes sont faites', [
      { label: 'Précédente', keep: true, run: () => goQuest(c.quest.index - 1) }, { label: 'Suivante', keep: true, run: () => goQuest(c.quest.index + 1) },
      ...(q ? [{ label: 'Finir l’objectif', keep: true, run: () => { c.quest.state = 'ready'; c.quest.count = q.need; return `Retournez voir ${PEOPLE[q.giver].name.split(',')[0]}.`; } }] : []),
      { label: 'Finir les secondaires en cours', keep: true, run: () => { const list = running(c).filter(e => !e.main); for (const e of list) advance(c, e.q, e.q.need); return list.length ? `${list.length} quête${list.length > 1 ? 's' : ''} à rendre au camp.` : 'Aucune quête secondaire en cours.'; } }
    ]],
    ['Butin', [
      { label: 'Rare', keep: true, run: () => put(rollItem(c.level + 1, Math.random, 0, 0, { quality: 'rare' })) },
      { label: 'Unique', keep: true, run: () => put(makeUnique(pick(uniquesFor()).name)) },
      { label: 'Pièce de panoplie', keep: true, run: () => { const left = piecesFor().filter(p => ![...c.inventory, ...Object.values(c.equipment)].some(i => i?.base === p.name)); return put(makeUnique(pick(left.length ? left : piecesFor()).name)); } },
      { label: 'Essentiel', keep: true, run: () => put(makeEssential(pick(essentialsFor()).type)) },
      { label: '1 000 or', keep: true, run: () => { c.gold += 1000; } }, { label: '50 larmes', keep: true, run: () => { c.tears += 50; } },
      { label: '10 potions', keep: true, run: () => { c.potions += 10; } }, { label: 'Vider le sac', keep: true, run: () => { c.inventory.fill(null); } }
    ]],
    ['Faire apparaître', [
      ...Object.entries(FAMILIES).filter(([, f]) => !f.boss).map(([type, f]) => ({ label: f.name, run: () => api.spawn(type) })),
      { label: 'Un champion', run: () => api.spawn(pick(Object.keys(FAMILIES).filter(k => !FAMILIES[k].boss)), true) }
    ]]
  ];
}
