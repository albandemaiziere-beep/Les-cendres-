// La voix d'Isaure : ses versions des dialogues, ses réactions au registre, l'aveu d'Ilse.
// Une ligne qui commence par « — » est dite par elle ; par « —! », avec colère.
// { choice: [[libellé, clé, lignes], …] } propose deux réponses. La clé est gardée dans character.choices.
import { BARBARE, barbareChat, barbareEpilogue } from './choix.js';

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
          'Je la garderai quand même. Moi, j’irai plus loin. Tu n’auras pas à me voir.'], 'Ilse s’éloigne du feu, et le camp se refroidit. Votre colère dure 3 s de plus.'],
        ['S’asseoir près d’elle', 'pardon', ['— Tu avais promis, et tu n’as pas pu attendre.', 'Non.', '— Aube non plus n’attendait jamais. Pousse-toi un peu.', 'Il y a de la place. Il y en a toujours eu.'], 'Ilse reste près de vous. +15 % de vie, et votre Peau de verre protège encore à moitié en colère.']
      ] },
      'Si mon père s’éteint pour de bon, notre feu s’éteint aussi. Alors on ne le tue pas. On l’endort, nuit après nuit, jusqu’à ce que je trouve comment refondre cette cloche.',
      'Son battant manque. Quelqu’un l’a emporté du côté de la mer. Du côté de ton phare.']
  },
  sel: {
    offer: [{ if: 'colere', lines: ['Je sais que tu ne veux plus me voir. Je fais vite.'] }, { if: 'pardon', lines: ['Viens. J’ai gardé ta tasse au chaud.'] },
      'J’ai trouvé qui a pris le battant. Maëlys, la gardienne du phare.', '— C’est elle qui allumait ma lentille, le soir. Elle disait bonsoir à Aube. Elle était la seule à savoir.',
      'La mer l’a gardée depuis. La route descend jusqu’à la Grève aux Épaves, je t’ai marqué le chemin.', 'Commence par te faire de la place. Là-bas, regarde qui protège qui avant de frapper.'],
    done: ['Tu sens le sel et la vase. Mets-toi près du feu.', '— On voit le phare, de la grève. Il est tout noir.',
      'Avant, on le voyait même d’ici. Un point, puis rien, puis un point. Je comptais pour m’endormir. Je ne savais pas que c’était elle.',
      { if: 'colere', lines: ['—! Maintenant, tu le sais.'] }, { if: 'pardon', lines: ['— Elle aurait aimé savoir que quelqu’un comptait.'] }]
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
      'Isaure… Alors ce n’est pas seulement une cloche qu’on va refaire.', 'Tibalt prépare le moule. Il manque encore du bronze, et un endroit assez haut pour qu’on l’entende jusqu’à la mer.', '— J’en connais un. Il est tout noir, mais il est haut.', { if: 'pardon', lines: ['Demain. Ce soir, on a le battant. Assieds-toi.', '— Elle aimait les histoires, le soir. Je vais lui raconter la tienne.'] },
      { if: 'colere', lines: ['Demain, alors. Ce soir, je vous laisse le feu, à toutes les deux.', { choice: [
        ['Reprendre sa place', 'retour', ['— Attends. Elle est encore libre, cette place ?', 'Elle n’a jamais été à quelqu’un d’autre.', '— Je suis encore en colère.', 'Je sais. Assieds-toi en colère, si tu veux.'], 'Ilse revient près du feu, et le camp se réchauffe.'],
        ['Rester debout', 'seule', ['—! Je referai cette cloche. Pas pour toi. Pour elle.', 'Ça me suffit. Bonne nuit, Isaure.'], 'Ilse reste à l’écart. Votre colère demeure.']
      ] }] }]
  },
  feux: {
    offer: ['Il y avait des braseros, le long de la route. Un tous les cent pas. On rentrait de l’un à l’autre, même par brouillard.', '— Trois. Je peux en rallumer trois.',
      'Prends des braises dans ce seau. Les morts n’aiment pas ça : ils viendront voir. Laisse-les venir.', '— Ils viendront. C’est moi qu’ils trouveront.'],
    done: ['Je les ai vus d’ici. Un, puis deux, puis trois.', '— Une lumière, ça ne sert qu’à ceux qui sont loin.', 'Alors quelqu’un, là-dehors, vient peut-être de changer de direction. Tiens, réchauffe-toi. Ce feu-là te connaît, maintenant.']
  },
  brune: {
    done: ['Tu l’as vue. Elle a mangé ?', '— Elle a coupé le pain en deux. Elle m’a donné le plus gros morceau.', { if: 'brune:repos', lines: ['… Et elle a juré que c’était l’inverse.', '— Oui. Et puis elle a posé sa cloche.'] },
      { if: 'brune:veille', lines: ['… Et elle a juré que c’était l’inverse.', '— Oui. Et puis elle a repris sa cloche. Pour prévenir, cette fois.'] }, 'Merci d’avoir porté le pain.']
  },
  bronze: {
    done: ['Pose-les là. Doucement. Tu entends ? Ils se répondent encore.', '— Le verre fait ça aussi. Quand il a été cassé par le même coup.', 'Alors tu sais ce qu’il faut faire.', '— Chauffer plus doucement que la première fois. Et ne pas partir pendant que ça refroidit.',
      'Je coule ce soir. Il reste à trouver où la pendre. Ilse dit qu’il n’y a qu’un endroit assez haut.', '— Je le connais.']
  },
  mousse: {
    offer: ['Ton phare. C’est là qu’il faut la pendre. On l’entendra des landes jusqu’au large.', '— Il y avait un petit, là-bas. Perrin. Il jouait avec Aube.',
      'Il avait la clé autour du cou. S’il est vivant, il est chez les naufrageurs. S’il est chez les naufrageurs, il a peur.', '— Il a toujours eu peur du noir. Aube lui prêtait sa lampe.', 'Alors vas-y. Et marche à sa vitesse.'],
    done: ['Il est vivant ? Assis dans la cuisine du phare, à manger des biscuits ?', '— Il m’a demandé si Aube allait mieux.', '… Qu’est-ce que tu as dit ?', '— Qu’elle dormait. Et que j’allais rallumer sa lampe.', 'Laisse-moi une minute. … Bon. Il dit qu’il y a quelqu’un, tout en haut, qui n’aime pas la lumière.']
  },
  eteigneur: {
    offer: ['Il s’appelle Corvin. Il éteignait les lampes à l’aube : c’était son métier, et il le faisait bien.', '— Il venait souffler la mienne, tous les matins. Il disait : « Bonne journée, petite. » Il ne savait pas à qui il parlait.',
      'La nuit de la fêlure, tout s’est éteint d’un coup. Il a dormi pour la première fois depuis dix ans. Depuis, il s’assure que ça dure.', '—! Il dort dans sa chambre. Dans la lumière d’Aube.',
      'Il souffle tout ce qui brille. Là-haut, il y a quatre braseros : rallume-les, encore et encore. C’est la lumière qui le blesse, pas toi.'],
    done: ['On l’a vu d’ici. Une étincelle, tout en haut. Puis plus rien, puis encore une étincelle.', '— Avant de tomber, il a dit : « C’est déjà le matin ? »', 'Et toi ?', '— J’ai dit oui.', 'La cloche est prête. Tibalt l’a sortie du moule ce matin, et il n’a pas dit un mot de la journée. C’est bon signe.']
  },
  note: {
    offer: ['Elle est là-bas. Perrin et Tibalt l’ont montée au pied du phare. Trois jours qu’elle refroidit. J’ai compté. Trois.', '— Je monterai l’éclat dans la lentille. S’il reste un souffle, il voudra voir la mer.',
      'Quand elle sonnera, tout ce qui dort ici va se lever une dernière fois. Il faudra qu’elle sonne jusqu’au bout. Tiens-toi entre eux et elle. Prends des potions. Prends-en trop.'],
    done: ['Tu l’as entendue, toi aussi ? Elle est un peu basse. Mon père aurait râlé une semaine. Et puis il l’aurait écoutée tous les soirs.', '@orvain … Petite ? C’est toi qui sonnes ?', 'C’est moi, papa. J’ai attendu trois jours, cette fois.',
      '@orvain Alors la journée est finie. Dis aux ouvriers qu’ils peuvent rentrer. Et dis à Isaure que c’est du bon verre.', '— Regarde. Elle s’est rallumée.', 'Un point, puis rien, puis un point…', '— Elle respire. C’est tout petit. Mais elle respire.',
      { if: 'note:ilse', lines: ['Tu m’as laissé la corde. Après tout ça, tu m’as laissé la corde.', '— Il fallait que ce soit toi. Sinon, ça n’aurait rien réparé.'] }, { if: 'note:heros', lines: ['Tu l’as sonnée si doucement.', '— On ne réveille pas un enfant en criant.'] },
      'Et là-bas, derrière la mer. Tu le vois ?', '@tibalt Un autre feu. Il nous répond.', '— Ce n’est pas un feu. C’est du verre.', 'Alors repose-toi. Demain, il faudra aller voir qui tient l’autre bout de la nuit.']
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
const EPILOGUE = 'Un point, puis rien, puis un point. Je m’endors avant vingt. Tibalt construit un bateau pour aller voir l’autre feu. Tu viendras ? Je crois qu’Aube aimerait savoir où va la lumière.';
export const BOSS_WORDS = { eteigneur: 'Corvin lève son éteignoir : « Encore toi, petite lumière. Va te coucher. »', fondeur: 'Orvain tourne la tête : « Ce pas qui tinte… Isaure ? »', gardienne: 'Maëlys lève sa lanterne : « Bonsoir, Aube. »' };

const named = (lines, name) => lines.map(l => typeof l === 'string' ? l.replaceAll('Isaure', name) : { choice: l.choice.map(([label, key, more, hint]) => [label, key, named(more, name), hint]) });
// Ne garde que les répliques qui suivent la réponse donnée à l'aveu.
// « sujet:réponse » vise un autre choix que l'aveu.
const settle = (lines, choices) => lines.flatMap(l => { if (!l.if) return [l]; const [topic, key] = l.if.includes(':') ? l.if.split(':') : ['coulee', l.if]; return choices[topic] === key ? l.lines : []; });
export const isaureName = character => character.name || 'Isaure';
// Répliques d'une quête pour ce héros. kind : offer, idle ou done.
export function linesFor(character, quest, kind) {
  const glass = character.class === 'souffleuse', own = (glass ? ISAURE : BARBARE)[quest.id]?.[kind];
  const lines = settle(own || [quest[kind]].flat(), character.choices);
  return glass ? named(lines, isaureName(character)) : lines;
}
export function chatter(character, who, common) {
  const key = character.choices.coulee;
  if (character.class !== 'souffleuse') return barbareChat(key, who) || common;
  if (who === 'ilse' && character.choices.gardienne === 'retour') return ['Tu es encore en colère, ce soir ? … Un peu moins ? Bon. Je prends.', ...AFTER.pardon];
  return who === 'ilse' && key ? AFTER[key] : SMALL_TALK[who] || common;
}
// Une fois l'histoire finie, Isaure peut encore revenir vers Ilse.
export const makePeace = character => named(['Tu es encore là. Tu n’es pas obligée de dire quelque chose.', ISAURE.gardienne.done.at(-1).lines.at(-1)], isaureName(character));
export function epilogue(character, common) {
  if (character.class !== 'souffleuse') return barbareEpilogue(character.choices.coulee) || common;
  return character.choices.coulee === 'colere' && character.choices.gardienne !== 'retour' ? 'Je ne m’approche pas, c’est promis. Elle s’est rallumée, tu as vu ? C’est tout ce que je voulais te dire. Tibalt construit un bateau. Il y aura de la place pour tout le monde, même loin l’une de l’autre.' : EPILOGUE;
}
