// La voix d'Isaure : ses versions des dialogues, ses réactions au registre, l'aveu d'Ilse.
// Une ligne qui commence par « — » est dite par elle ; par « —! », avec colère.
// { choice: [[libellé, clé, lignes], …] } propose deux réponses. La clé est gardée dans character.choices.
export const ISAURE = {
  route: {
    offer: ['Tu es réveillée. Bien. Ne bouge pas trop vite, il y a du verre partout autour de toi. On a cru que c’était de la glace.',
      '— Ce n’est pas de la glace.',
      'Non. J’ai vu. Ça tombe de tes yeux depuis trois jours, et ça ne fond pas. Je ne te demande rien.',
      'Ici, c’est le Dernier Feu. Des morts marchent sur la route. Fais-en tomber dix, si tes mains savent encore faire quelque chose.'],
    done: ['Dix de moins. J’ai entendu d’ici : un bruit de vitre, et puis plus rien.', '— C’est le seul bruit que je sais encore faire.',
      'Va voir Tibalt, près des caisses. Il a perdu un bras et un troupeau. Vous ne parlerez pas beaucoup. Ça vous ira à tous les deux.']
  },
  troupeau: {
    done: ['Merci. Le silence, c’est comme le métal : ça se coule lentement.', '— Ils ne voulaient mordre personne. Ils avaient froid.',
      'Tiens. Je portais ça à la forge. Ça protège la tête, à défaut de la remplir.']
  },
  registre: {
    offer: ['Attends. Cette canne… Je connais cette canne. Orvain en faisait des comme ça, pour ses élèves.', '— J’étais son élève. Je suis partie. Il voulait des œuvres qui durent.',
      'Et toi ?', '— Des œuvres qui laissent passer la lumière.',
      'Il notait tout dans son registre. Les pages sont restées en bas, dans la Fonderie. Rapporte-m’en trois. Si ton nom y est, je ne le lirai pas à voix haute.'],
    done: ['C’est bien sa main. Regarde : les lignes sont droites, puis elles tombent. Il devenait aveugle en écrivant.',
      '— La nuit de la cloche, ma lentille a éclaté. Au phare, à des lieues d’ici. Au même instant.',
      'Même four, même braise. Il t’avait donné de son feu pour la souffler, non ? Alors quand le bronze a crié, ton verre a répondu.',
      '—! Qui a sonné ?', 'Sa fille, à ce qu’on dit. Elle était en bas, ce soir-là. Personne ne l’a revue.', '—! Alors elle a de la chance.']
  },
  sonneuses: {
    offer: ['Tu as entendu les cloches, en bas ? Ce sont les apprenties. Elles sonnaient les quarts de travail.',
      'Elles sonnent toujours, alors les ouvriers se relèvent toujours. Personne ne leur a dit que la journée était finie.',
      'Fais-en taire trois. Et fais-le vite : l’une d’elles s’appelait Brune, elle partageait son pain avec moi.', '— Tu as l’air de bien les connaître.', 'Je connais leurs noms. C’est déjà trop.'],
    done: ['C’est plus calme. Merci.', '— L’une d’elles chantonnait. Ma fille faisait ça, pour s’endormir.', 'Comment elle s’appelait ?', '— Aube.',
      'J’étais apprentie, moi aussi. N’en parle pas à Tibalt. Pas encore.']
  },
  orvain: {
    offer: ['Il est toujours là, au second niveau. Il a mis la dernière braise du four dans sa poitrine pour la sauver de l’eau.',
      'Il ne voit plus. Il ne sait pas que ses ouvriers sont morts. Il attend la coulée, et il frappe ce qui le dérange.',
      '— C’est lui qui m’a appris à regarder le feu sans ciller.',
      'Près de lui, il y a son premier creuset. Le tout petit, celui de ses débuts. Rapporte-le, et je t’apprendrai à t’en servir.', '— Et s’il me reconnaît ?', 'Alors il saura que tu es revenue.'],
    done: ['Le voilà… Regarde ces trois mains. La sienne, celle de sa femme, celle de sa fille. Il disait qu’on ne porte pas le feu seul.',
      '— Il a tourné la tête quand mes larmes sont tombées. Il a dit : « C’est du bon verre. »',
      'Je l’installe ici. Il se nourrit de larmes de fonte : les champions en portent, et tu en tireras en fondant ton butin.', 'Attise un objet pour voir. Doucement. La fonte est rancunière.']
  },
  coulee: {
    done: ['Il chauffe. Assieds-toi, Isaure. S’il te plaît.', '— Tu trembles.',
      'La cloche s’est fêlée parce qu’on l’a sonnée trop tôt. Il avait dit d’attendre trois jours. J’avais promis.', 'C’est moi qui ai sonné. Je suis sa fille.', '—! …',
      'Je ne savais pas, pour ta lentille. J’ai compris ce qu’il y avait dedans en te regardant pleurer, la première nuit. Je n’ai pas eu le courage.',
      '—! Elle guidait les bateaux. Chaque nuit. C’était tout ce qui restait d’elle.', 'Je sais. Fais ce que tu as à faire.',
      { choice: [
        ['Laisser parler la colère', 'colere', ['—! Je voudrais que ce feu s’éteigne. Je voudrais que tu saches ce que c’est, le noir.', 'Je le sais un peu. Pas comme toi.', '—! Ne me garde plus de place.',
          'Je la garderai quand même. Tu ne seras pas obligée de t’y asseoir.']],
        ['S’asseoir près d’elle', 'pardon', ['— Tu avais promis, et tu n’as pas pu attendre.', 'Non.', '— Aube non plus n’attendait jamais. Pousse-toi un peu.', 'Il y a de la place. Il y en a toujours eu.']]
      ] },
      'Si mon père s’éteint pour de bon, notre feu s’éteint aussi. Alors on ne le tue pas. On l’endort, nuit après nuit, jusqu’à ce que je trouve comment refondre cette cloche.',
      'Son battant manque. Quelqu’un l’a emporté du côté de la mer. Du côté de ton phare.']
  },
  sel: {
    offer: ['J’ai trouvé qui a pris le battant. Maëlys, la gardienne du phare.', '— C’est elle qui allumait ma lentille, le soir. Elle disait bonsoir à Aube. Elle était la seule à savoir.',
      'La mer l’a gardée depuis. La route descend jusqu’à la Grève aux Épaves, je t’ai marqué le chemin.', 'Commence par te faire de la place. Là-bas, regarde qui protège qui avant de frapper.'],
    done: ['Tu sens le sel et la vase. Mets-toi près du feu.', '— On voit le phare, de la grève. Il est tout noir.',
      'Avant, on le voyait même d’ici. Un point, puis rien, puis un point. Je comptais pour m’endormir. Je ne savais pas que c’était elle.']
  },
  bouee: {
    done: ['Un la bémol ? Je m’en doutais. Le moule avait pris l’humidité.', '— Elle sonne juste, pour quelqu’un qui attend.', 'Garde ce qu’elle t’a rendu. Moi, j’ai ce que je voulais.']
  },
  brume: {
    offer: ['Les pleureuses attendaient les bateaux. Elles chantaient pour que les équipages retrouvent le port quand la brume mangeait la lumière.',
      'Puis la lumière s’est arrêtée, et elles ont continué. Maintenant leur chant cache au lieu de guider.', '— La lumière, c’était la mienne.',
      'Quatre, et la brume devrait se lever assez pour que tu trouves la cale où Maëlys s’est enfermée.'],
    done: ['On entend mieux la mer, sans elles. Ce n’est pas forcément mieux.', 'Descends voir Maëlys. Et souviens-toi qu’elle non plus, personne ne l’a relevée de son quart.', '— Je sais. C’est à moi de le faire.']
  },
  gardienne: {
    offer: ['Son phare s’est éteint le même soir que la cloche. Alors elle a mis la lanterne à la place de sa tête, et elle est descendue chercher les noyés un par un.',
      '— Elle croit que c’est sa faute. Elle a toujours cru que tout était sa faute.', 'Quand elle allume, le faisceau brûle. Tourne avec lui. C’est aussi le seul moment où elle ne se protège pas.',
      'Rapporte le battant. Et dis-lui que la cloche va sonner.'],
    done: ['Il est plus lourd que dans mon souvenir. Regarde, là : mon prénom, à l’intérieur. Je l’avais gravé avec les autres.',
      '— J’ai trouvé autre chose. Dans sa lanterne, il restait un éclat de ma lentille.', 'Il est tiède.', '— Il y a encore un souffle dedans.',
      'Isaure… Alors ce n’est pas seulement une cloche qu’on va refaire.', 'Tibalt prépare le moule. Il manque encore du bronze, et un endroit assez haut pour qu’on l’entende jusqu’à la mer.', '— J’en connais un. Il est tout noir, mais il est haut.', 'Demain. Ce soir, on a le battant. Assieds-toi.']
  }
};

export const REACTIONS = [
  'Il comptait déjà le poids. Moi, j’aurais compté les bateaux.',
  'Il ne cite pas les noms. Il ne l’aurait jamais avoué, mais il les savait tous par cœur.',
  'Il m’a appris à regarder le feu. Il ne m’a pas appris à m’arrêter.',
  'Aube promettait comme ça, elle aussi.',
  'Un cri de métal. C’est à cette minute que le verre a éclaté.',
  'Il n’est pas fâché. Il a de la chance d’avoir encore quelqu’un à qui le dire.'
];

const SMALL_TALK = {
  ilse: ['Tu tintes quand tu marches. On sait toujours quand tu rentres. J’aime bien.', 'J’ai balayé tes larmes. Je ne les ai pas jetées. Elles attrapent bien la lumière.'],
  tibalt: ['Souffler, c’est mouler avec de l’air. J’ai toujours trouvé ça un peu de la triche.', 'Une épingle de verre dans les cheveux… Tu cherches les ennuis avec élégance.']
};
const AFTER = {
  colere: ['Ta place est toujours là. Je ne dis rien. Je remets juste du bois.', 'Tu as le droit de ne pas me parler. Le feu fait déjà la conversation.'],
  pardon: ['Raconte-moi encore Aube. Juste un petit bout.', 'J’ai compté cette nuit. Un point, puis rien, puis un point. Ça marche toujours.']
};
const EPILOGUE = 'Tibalt cherche du bronze, et toi, tu regardes la mer. On rallumera ton phare. En attendant, garde bien cet éclat au chaud. Doucement, si tu peux.';
export const BOSS_WORDS = { fondeur: 'Orvain tourne la tête : « Ce pas qui tinte… Isaure ? »', gardienne: 'Maëlys lève sa lanterne : « Bonsoir, Aube. »' };

const named = (lines, name) => lines.map(l => typeof l === 'string' ? l.replaceAll('Isaure', name) : { choice: l.choice.map(([label, key, more]) => [label, key, named(more, name)]) });
export const isaureName = character => character.name || 'Isaure';
// Répliques d'une quête pour ce héros. kind : offer, idle ou done.
export function linesFor(character, quest, kind) {
  const own = character.class === 'souffleuse' && ISAURE[quest.id]?.[kind];
  return own ? named(own, isaureName(character)) : [quest[kind]].flat();
}
export function chatter(character, who, common) {
  if (character.class !== 'souffleuse') return common;
  return who === 'ilse' && character.choices?.coulee ? [...AFTER[character.choices.coulee], ...SMALL_TALK.ilse] : SMALL_TALK[who] || common;
}
export const epilogue = (character, common) => character.class === 'souffleuse' ? EPILOGUE : common;
