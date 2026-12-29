// Les choix de l'histoire et ce qu'ils changent : dialogues, place de chacun au camp, serment du héros.
// Lignes : « — » le héros, « —! » le héros en colère, « @tibalt » un autre habitant.
// { choice: [[libellé, clé, lignes, conséquence], …] } et { if: clé, lines } selon la réponse donnée à l'aveu.
import { passed } from './quetes.js';
export const BARBARE = {
  coulee: {
    done: ['Il chauffe. Alors il faut que je te dise : la cloche s’est fêlée parce que j’ai sonné trop tôt. Je suis sa fille.',
      'La nuit de l’inondation, il m’a mise dehors avec un seau de braises. Ce feu, là, derrière moi, c’est le sien.',
      'Tibalt a tout perdu, cette nuit-là. Il croit que c’est la faute du métal. Je ne lui ai jamais dit.',
      { choice: [
        ['Garder son secret', 'secret', ['Tu ne dis rien ? … Merci. Un jour, ce sera à moi de le faire.', 'Tiens. C’est ce que mon père mettait dans sa gourde, les nuits de coulée. Ça tient debout.'], 'Ilse vous confie une recette : vos potions soignent 30 % de mieux.'],
        ['Tout dire à Tibalt', 'verite', ['Non, attends, pas maintenant… Tibalt. Il t’a entendu.', '@tibalt Je l’avais deviné, petite. Tu comptes jusqu’à trois avant de remettre une bûche. Trois jours, qu’il t’avait dit.',
          'Tu savais. Et tu n’as rien dit.', '@tibalt J’attendais que tu aies envie d’en parler. J’ai une seule main, mais elle est patiente. Pousse-toi, il fait froid près des caisses.'], 'Tibalt rejoint Ilse près du feu : attiser un objet coûte une larme de moins.']
      ] },
      'Si mon père s’éteint pour de bon, notre feu s’éteint aussi. Alors on ne le tue pas. On l’endort, nuit après nuit, jusqu’à ce que je trouve comment refondre cette cloche.',
      'Son battant manque. Quelqu’un l’a emporté bien plus loin que la tourbière. Repose-toi. On en aura besoin.']
  },
  sel: {
    offer: [{ if: 'secret', lines: ['Tibalt m’a demandé pourquoi je dormais mal. J’ai dit que c’était le vent. Merci de n’avoir pas ri.'] }, { if: 'verite', lines: ['Tibalt parle toute la nuit, maintenant. Il a beaucoup de silence à rattraper. Je te remercie, je crois.'] },
      'J’ai trouvé qui a pris le battant. Maëlys, la gardienne du phare. Elle est venue la nuit de la fêlure, trempée, et elle l’a emporté sans un mot.',
      'La mer l’a gardée depuis. La route descend jusqu’à la Grève aux Épaves, je t’ai marqué le chemin.', 'Commence par te faire de la place. Là-bas, regarde qui protège qui avant de frapper.']
  },
  gardienne: {
    done: ['Il est plus lourd que dans mon souvenir. Regarde, là : mon prénom, à l’intérieur. Je l’avais gravé avec les autres.',
      'Elle l’avait pris pour appeler ses marins. Une cloche sans battant, un phare sans lumière. On a tous attendu que quelqu’un d’autre sonne.',
      { if: 'secret', lines: ['Il y a mon nom dessus. Tibalt va le voir en préparant le moule. Alors ce soir, je vais le lui dire moi-même. Reste pas loin, tu veux bien ?'] },
      { if: 'verite', lines: ['@tibalt Donne-moi ça, petite. On la refera ensemble. J’ai une main, tu en as deux : ça fait une équipe.', 'Il a déjà dessiné le moule. Il a laissé une place pour ton nom, à côté du mien.'] },
      'Il manque encore du bronze, et un endroit assez haut pour qu’on l’entende jusqu’à la mer. Mais ce soir, on a le battant. Assieds-toi.']
  }
};
const EPILOGUES = {
  secret: 'J’ai fini par tout dire à Tibalt. Il a hoché la tête, et il m’a demandé si je voulais de la soupe. Maintenant il construit un bateau. L’autre feu répond toutes les nuits. Il faudra bien y aller.',
  verite: 'Tibalt construit un bateau, je recompte ses clous, et on se dispute sur la voile. L’autre feu répond toutes les nuits. Il faudra bien y aller. Tous ensemble, cette fois.'
};
const CHAT = {
  secret: { ilse: ['Tu gardes bien les secrets. C’est rare, chez les gens qui crient en frappant.', 'Le feu tient. Toi aussi. C’est une bonne soirée.'] },
  verite: { ilse: ['Il ronfle, tu savais ? Avant, je dormais bien.', 'On parle de mon père, le soir. Avant, on parlait du temps.'], tibalt: ['On est mieux près du feu. Je ne sais pas pourquoi j’ai mis si longtemps à traverser dix pas.', 'Elle a les mains de son père. Et son caractère, malheureusement.'] }
};
export const barbareChat = (key, who) => CHAT[key]?.[who];
export const barbareEpilogue = key => EPILOGUES[key];

// Le serment : un avantage durable, différent selon la réponse.
const VOWS = {
  secret: { name: 'Secret gardé', text: 'potions 30 % plus efficaces', potion: 30 },
  verite: { name: 'Parole franche', text: 'attiser coûte une larme de moins', cheapTemper: 1 },
  colere: { name: 'Braise rancunière', text: 'la colère dure 3 s de plus', rageTime: 3 },
  pardon: { name: 'Place près du feu', text: '+15 % de vie, et la Peau de verre protège encore à moitié pendant la colère', life: 15, calmSkin: 1 }
};
export const vowOf = character => VOWS[character.choices?.coulee] || null;
// Ambiance du camp : « froid » quand Isaure et Ilse sont fâchées.
export const moodOf = character => { const c = character.choices || {}; return c.coulee === 'colere' && c.gardienne !== 'retour' ? 'froid' : c.coulee || ''; };
export const SEATS = { ilse: { '': [40, -44], froid: [172, -84], pardon: [30, -34], verite: [18, -50] }, tibalt: { '': [146, -14], verite: [66, -14] } };
// L'aveu a eu lieu avant que ce choix n'existe : Ilse y revient.
export const owesTalk = character => passed(character, 'coulee') && !character.choices.coulee;
export function lateScene(lines) {
  const at = lines.findIndex(l => l.choice);
  return ['Attends. Il faut qu’on reparle de la cloche. De ce que je t’ai avoué, le soir où le Creuset a chauffé.', ...lines.slice(Math.max(0, at - 3), at + 1), 'Voilà. Au moins, c’est dit. Reprends ta route, on a encore du travail.'];
}
