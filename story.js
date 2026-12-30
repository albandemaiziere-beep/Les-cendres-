// Histoire, quêtes et registre des Cendres. Textes et récompenses se modifient ici.
export const PEOPLE = {
  ilse: { name: 'Ilse, veilleuse du feu', portrait: 0 },
  tibalt: { name: 'Tibalt, mouleur à la retraite', portrait: 1 },
  odrane: { name: 'Odrane, chineuse', portrait: 2 },
  brune: { name: 'Brune, sonneuse', portrait: 5 },
  perrin: { name: 'Perrin, mousse', portrait: 6 },
  orvain: { name: 'Orvain, le Fondeur aveugle', portrait: 7 }
};

// L'acte I compte quatre quêtes principales, faites de plusieurs étapes à mener dans l'ordre.
export const CHAPTERS = [
  { title: 'La route aux ossements', steps: ['route', 'feux', 'registre'] },
  { title: 'Le Fondeur aveugle', steps: ['sonneuses', 'brune', 'orvain', 'coulee'] },
  { title: 'La Gardienne sans phare', steps: ['sel', 'brume', 'gardienne'] },
  { title: 'La première note', steps: ['bronze', 'mousse', 'eteigneur', 'note'] }
];

// event : ce qui fait avancer la quête (voir « progress » dans main.js).
export const QUESTS = [
  {
    id: 'route', giver: 'ilse', title: 'La route aux ossements', goal: 'Ennemis des landes vaincus', need: 10, event: 'kill',
    offer: ['Tu es réveillé. Bien. J’avais parié contre toi, et je déteste gagner ce genre de pari.',
      'Ici, c’est le Dernier Feu. Tous les autres se sont éteints la nuit où la tourbière a avalé la Fonderie.',
      'Depuis, les morts marchent sur la route. Fais-en tomber dix, qu’on puisse aller chercher du bois.'],
    idle: 'La route n’est pas encore sûre. Garde le feu dans ton dos.',
    done: ['Dix de moins. Le feu a tiré plus droit, tout à l’heure. Il sent ces choses-là.', 'Va voir Tibalt, près des caisses. Il a perdu un bras et un troupeau, et il ne se plaint que du troupeau.'],
    reward: { gold: 80, potions: 2 }
  },
  {
    id: 'feux', giver: 'ilse', title: 'Les feux de la route', goal: 'Feux rallumés dans les landes', need: 3, event: 'brazier',
    put: [{ zone: 'landes', kind: 'brazier', count: 3 }],
    offer: ['Il y avait des braseros, le long de la route. Un tous les cent pas. On rentrait de l’un à l’autre, même saoul, même par brouillard.',
      'Prends des braises dans ce seau. Rallumes-en trois. Les morts n’aiment pas ça : ils viendront voir. Laisse-les venir.',
      'Un feu ne sert à rien si personne ne reste devant.'],
    idle: 'Les braseros éteints sont dans les landes. Suis la flèche. Et attends-toi à de la visite.',
    done: ['Je les ai vus d’ici. Un, puis deux, puis trois. Je ne pensais pas que ça me ferait quelque chose.',
      'Quelqu’un, là-dehors, vient peut-être de changer de direction. Tiens, réchauffe-toi. Ce feu-là te connaît, maintenant.'],
    reward: { gold: 100, boon: { name: 'Feux de la route', text: '+15 vie', stats: { hp: 15 } } }
  },
  {
    id: 'registre', giver: 'tibalt', title: 'Sous la tourbe', goal: 'Pages du registre retrouvées', need: 3, event: 'page',
    offer: ['Tu veux savoir ce qui s’est passé ? Moi aussi. J’étais au village le soir où tout a coulé.',
      'Le maître fondeur, Orvain, notait tout dans son registre. Les pages sont restées sur les pupitres, en bas.',
      'Descends dans la Fonderie et rapporte-m’en trois. Je lirai celles que tu n’oses pas lire.'],
    idle: 'Cherche les pupitres éclairés d’une bougie, au premier niveau de la Fonderie.',
    done: ['C’est bien sa main. Regarde : les lignes sont droites, puis elles tombent. Il devenait aveugle en écrivant.',
      'Une cloche pour guider les égarés… et sa fille pour la sonner. Je ne savais pas qu’elle était en bas ce soir-là.'],
    reward: { gold: 120, item: 'ring' }
  },
  {
    id: 'sonneuses', giver: 'ilse', title: 'Les voix fêlées', goal: 'Sonneuses réduites au silence', need: 3, event: 'ringer',
    offer: ['Tu as entendu les cloches, en bas ? Ce sont les apprenties. Elles sonnaient les quarts de travail.',
      'Elles sonnent toujours, alors les ouvriers se relèvent toujours. Personne ne leur a dit que la journée était finie.',
      'Fais-en taire trois. Et fais-le vite : l’une d’elles s’appelait Brune, elle partageait son pain avec moi.'],
    idle: 'Tant qu’elles sonnent, personne ne se repose.',
    done: ['C’est plus calme. Merci.', 'Comment je le sais ? J’étais apprentie, moi aussi. N’en parle pas à Tibalt. Pas encore.'],
    reward: { gold: 150, skill: 1 }
  },
  {
    id: 'brune', giver: 'ilse', title: 'Le pain de Brune', goal: 'Retrouver Brune dans la Fonderie', need: 1, event: 'brune',
    put: [{ zone: 'fonderie1', kind: 'brune', count: 1 }],
    offer: ['Il en reste une. Celle que tu n’as pas entendue, parce qu’elle sonne tout doucement.', 'Brune. On avait douze ans. Elle coupait son pain en deux et elle me donnait toujours le plus gros morceau, en jurant que c’était l’inverse.',
      'Ne la frappe pas tout de suite. Apporte-lui ça. C’est du pain, il est d’aujourd’hui. Et écoute ce qu’elle veut.'],
    idle: 'Brune est au premier niveau de la Fonderie. Ses ouvriers la gardent. Elle, elle ne te fera rien.',
    done: ['Tu l’as vue. Elle a mangé ?', { if: 'brune:repos', lines: ['Elle a posé sa cloche d’elle-même ? … Elle a toujours été la plus raisonnable de nous deux.', 'C’est sa clochette. Je la mets au-dessus de ma couche. Si elle sonne, c’est que je rêve.'] },
      { if: 'brune:veille', lines: ['Elle veut sonner encore. Pour prévenir, cette fois, pas pour réveiller. C’est tout elle, ça : trouver du travail dans une tombe.', 'Alors on n’est plus toutes seules à veiller. Tu l’entendras, en bas, quand il y aura du danger.'] },
      'Merci d’avoir porté le pain.'],
    reward: { gold: 180, skill: 1 }
  },
  {
    id: 'orvain', giver: 'tibalt', title: 'Le Fondeur aveugle', goal: 'Endormir Orvain', need: 1, event: 'boss',
    offer: ['Il est toujours là, au second niveau. Il a mis la dernière braise du four dans sa poitrine pour la sauver de l’eau.',
      'Il ne voit plus. Il ne sait pas que ses ouvriers sont morts. Il attend la coulée, et il frappe ce qui le dérange.',
      'Près de lui, il y a son premier creuset. Le tout petit, celui de ses débuts. Rapporte-le, et je t’apprendrai à t’en servir.'],
    idle: 'Quand son four s’ouvre, il ne peut plus se protéger. C’est là qu’il faut frapper.',
    done: ['Le voilà… Regarde ces trois mains. La sienne, celle de sa femme, celle de sa fille. Il disait qu’on ne porte pas le feu seul.',
      'Je l’installe ici. Il se nourrit de larmes de fonte : les champions en portent, et tu en tireras en fondant ton butin.',
      'Attise un objet pour voir. Doucement. La fonte est rancunière.'],
    reward: { gold: 250, tears: 6, crucible: true }
  },
  {
    id: 'coulee', giver: 'ilse', title: 'La dernière coulée', goal: 'Attiser un objet au Creuset', need: 1, event: 'temper',
    offer: ['Il s’est rallumé, tu sais. En bas. Il se rallume chaque nuit.', 'Mais avant qu’on en parle, sers-toi de son creuset. Je veux voir s’il chauffe encore.'],
    idle: 'Le Creuset est près de Tibalt. Attise un objet, n’importe lequel.',
    done: ['Il chauffe. Alors il faut que je te dise : la cloche s’est fêlée parce que j’ai sonné trop tôt. Je suis sa fille.',
      'La nuit de l’inondation, il m’a mise dehors avec un seau de braises. Ce feu, là, derrière moi, c’est le sien.',
      'S’il s’éteint pour de bon, le nôtre s’éteint aussi. Alors on ne le tue pas. On l’endort, nuit après nuit, jusqu’à ce que je trouve comment refondre cette cloche.',
      'Son battant manque. Quelqu’un l’a emporté bien plus loin que la tourbière. Repose-toi. On en aura besoin.'],
    reward: { gold: 300, tears: 10, unique: 'Anneau du Dernier Feu' }
  },
  {
    id: 'sel', giver: 'ilse', title: 'Le goût du sel', goal: 'Créatures de la grève vaincues', need: 12, event: 'coast',
    offer: ['J’ai trouvé qui a pris le battant. Maëlys, la gardienne du phare. Elle est venue la nuit de la fêlure, trempée, et elle l’a emporté sans un mot.',
      'La mer l’a gardée depuis. La route descend jusqu’à la Grève aux Épaves, je t’ai marqué le chemin.',
      'Commence par te faire de la place. Là-bas, regarde qui protège qui avant de frapper.'],
    idle: 'Les pleureuses voilent leurs voisins de brume. Fais-les taire en premier.',
    done: ['Tu sens le sel et la vase. Mets-toi près du feu.', 'Quand j’étais petite, on voyait le phare d’ici. Un point, puis rien, puis un point. Je comptais pour m’endormir.'],
    reward: { gold: 350, tears: 5, potions: 3 }
  },
  {
    id: 'brume', giver: 'ilse', title: 'Les chants de brume', goal: 'Pleureuses réduites au silence', need: 4, event: 'weeper',
    offer: ['Les pleureuses attendaient les bateaux. Elles chantaient pour que les équipages retrouvent le port quand la brume mangeait la lumière.',
      'Puis la lumière s’est arrêtée, et elles ont continué. Maintenant leur chant cache au lieu de guider.', 'Quatre, et la brume devrait se lever assez pour que tu trouves la cale où Maëlys s’est enfermée.'],
    idle: 'Suis la flèche sur la grève, elle mène à la cale du Grand Retour.',
    done: ['On entend mieux la mer, sans elles. Ce n’est pas forcément mieux.', 'Descends voir Maëlys. Et souviens-toi qu’elle non plus, personne ne l’a relevée de son quart.'],
    reward: { gold: 250, skill: 1 }
  },
  {
    id: 'gardienne', giver: 'ilse', title: 'La Gardienne sans phare', goal: 'Vaincre Maëlys', need: 1, event: 'keeper',
    offer: ['Son phare s’est éteint le même soir que la cloche. Alors elle a mis la lanterne à la place de sa tête, et elle est descendue chercher les noyés un par un.',
      'Quand elle allume, le faisceau brûle. Tourne avec lui. C’est aussi le seul moment où elle ne se protège pas.', 'Rapporte le battant. Je veux lui dire que la cloche va sonner.'],
    idle: 'Si elle appelle une pleureuse, occupe-toi d’elle d’abord.',
    done: ['Il est plus lourd que dans mon souvenir. Regarde, là : mon prénom, à l’intérieur. Je l’avais gravé avec les autres.',
      'Elle l’avait pris pour appeler ses marins. Une cloche sans battant, un phare sans lumière. On a tous attendu que quelqu’un d’autre sonne.',
      'Tibalt prépare le moule. Il manque encore du bronze, et un endroit assez haut pour qu’on l’entende jusqu’à la mer. Mais ce soir, on a le battant. Assieds-toi.'],
    reward: { gold: 600, tears: 20, unique: 'Cloche Muette' }
  },
  {
    id: 'bronze', giver: 'tibalt', title: 'Le bronze des donneurs', goal: 'Éclats de la vieille cloche', need: 3, event: 'bronze',
    put: [{ zone: 'landes', kind: 'bronze', count: 1, once: 'landes' }, { zone: 'fonderie2', kind: 'bronze', count: 1, once: 'fonderie2' }, { zone: 'greve', kind: 'bronze', count: 1, once: 'greve' }],
    offer: ['J’ai le battant, j’ai le moule, j’ai une main. Il me manque ce qu’on met dedans.', 'La vieille cloche a éclaté en trois. Le souffle a tout envoyé en l’air : un morceau dans les landes, un au fond de la Fonderie, un jusque sur la grève.',
      'On ne fera pas du bronze neuf. C’étaient des clés, des casseroles, une alliance. Je veux celui-là, avec les noms dessus.', 'Tu ne seras pas seul à le chercher. Tout ce qui est mort ici est mort en l’entendant : ils tournent autour.'],
    idle: 'Un éclat dans les landes, un au second niveau de la Fonderie, un sur la grève. La flèche t’y mène.',
    done: ['Pose-les là. Doucement. Tu entends ? Ils se répondent encore.', 'Regarde, ici : « Tibalt, une main ». J’avais donné le gant de la mauvaise. C’était une blague. Elle a mal vieilli.',
      'Je coule ce soir. Il reste à trouver où la pendre. Ilse dit qu’il n’y a qu’un endroit assez haut, et qu’il est au milieu de l’eau.'],
    reward: { gold: 450, tears: 12, item: 'weapon' }
  },
  {
    id: 'mousse', giver: 'ilse', title: 'Le mousse du Grand Retour', goal: 'Délivrer Perrin et le conduire au phare', need: 1, event: 'perrin',
    put: [{ zone: 'ile', kind: 'captive', count: 1 }],
    offer: ['Le Phare noir. C’est là qu’il faut la pendre. On l’entendra des landes jusqu’au large.', 'Il y a une barque sur la grève. Elle flotte à peu près. L’île, elle, n’est plus à personne : des naufrageurs s’y sont installés, avec de fausses lanternes.',
      'Il y avait un mousse au phare, Perrin. Dix ans, et la clé autour du cou. S’il est vivant, il est là-bas. S’il est là-bas, il a peur.', 'Trouve-le, et marche à sa vitesse. On n’est pas pressés à ce point.'],
    idle: 'Prends la barque sur la grève, ou la route de l’île. Perrin est chez les naufrageurs. Reste près de lui jusqu’au phare.',
    done: ['Il est vivant ? Assis dans la cuisine du phare, à manger des biscuits ? … Laisse-moi une minute.', 'Bon. Le phare est ouvert, alors. Et Perrin dit qu’il y a quelqu’un, tout en haut, qui n’aime pas la lumière.'],
    reward: { gold: 400, tears: 8, potions: 4, skill: 1 }
  },
  {
    id: 'eteigneur', giver: 'ilse', title: 'Celui qui voulait la nuit', goal: 'Vaincre l’Éteigneur', need: 1, event: 'snuffer',
    offer: ['Il s’appelle Corvin. Il éteignait les lampes à l’aube : c’était son métier, et il le faisait bien.', 'La nuit de la fêlure, tout s’est éteint d’un coup. Il n’avait plus rien à faire. Il a dormi pour la première fois depuis dix ans. Depuis, il s’assure que ça dure.',
      'Il souffle tout ce qui brille. Dans le noir, tu ne lui feras rien. Là-haut, il y a quatre braseros : rallume-les, encore et encore. C’est la lumière qui le blesse, pas toi.'],
    idle: 'Rallume les braseros en passant tout près. Plus il y a de lumière, plus il est fragile.',
    done: ['On l’a vu d’ici. Une étincelle, tout en haut. Puis plus rien, puis encore une étincelle. J’ai recommencé à compter sans m’en rendre compte.', 'Pauvre Corvin. Personne ne lui a jamais dit que la nuit revenait toute seule.',
      'La cloche est prête. Tibalt l’a sortie du moule ce matin, et il n’a pas dit un mot de la journée. C’est bon signe.'],
    reward: { gold: 700, tears: 20, unique: 'Capuchon de Corvin' }
  },
  {
    id: 'note', giver: 'ilse', title: 'La première note', goal: 'Sonner la cloche au pied du phare', need: 1, event: 'note',
    put: [{ zone: 'ile', kind: 'belfry', count: 1 }],
    offer: ['Elle est là-bas. Perrin et Tibalt l’ont montée au pied du phare, entre deux grains. Trois jours qu’elle refroidit. J’ai compté. Trois.',
      'Quand elle sonnera, tout ce qui dort ici va se lever une dernière fois. Les os, les noyés, les naufrageurs. Ils ont attendu ce son plus longtemps que nous.', 'Il faudra qu’elle sonne jusqu’au bout. Tant qu’elle sonne, tiens-toi entre eux et elle. Prends des potions. Prends-en trop.'],
    idle: 'La cloche attend au pied du Phare noir. Prépare-toi bien : il n’y aura qu’une première fois.',
    done: ['Tu l’as entendue, toi aussi ? Elle est un peu basse. Mon père aurait râlé une semaine. Et puis il l’aurait écoutée tous les soirs.',
      '@orvain … Petite ? C’est toi qui sonnes ?', 'C’est moi, papa. J’ai attendu trois jours, cette fois.', '@orvain Alors la journée est finie. Dis aux ouvriers qu’ils peuvent rentrer.',
      { if: 'note:ilse', lines: ['Tu m’as laissé la corde. Tu ne sauras jamais ce que ça vaut.'] }, { if: 'note:heros', lines: ['Tu l’as sonnée mieux que moi. Plus doucement. Moi, je tape toujours trop fort.'] },
      'Viens voir. Le phare tourne. Un point, puis rien, puis un point… et là-bas, derrière la mer. Tu le vois ?', '@tibalt Un autre feu. Il nous répond.', 'Alors on n’était pas les derniers. Repose-toi. Demain, il faudra aller voir qui tient l’autre bout de la nuit.'],
    reward: { gold: 1000, tears: 30, unique: 'Première Note', act: 1 }
  }
];

// Quêtes secondaires, à mener dans l'ordre que l'on veut. after : étape qui les rend possibles ; class : réservée à une classe.
export const SIDES = [
  {
    id: 'troupeau', after: 'route', giver: 'tibalt', title: 'Le troupeau de Tibalt', goal: 'Moutons des landes vaincus', need: 6, event: 'sheep',
    offer: ['Les moutons ? C’étaient les miens. Leur suif graissait nos moules, leur laine bouchait nos oreilles.',
      'Ils ont brouté la cendre tombée des cheminées. Ils ne dorment plus et ils mordent.',
      'Rends-leur le repos. Six suffiront pour que j’arrête de les entendre. Laisse Grisou tranquille, lui, il est resté poli.'],
    idle: 'Je les entends encore, la nuit. Surtout celui qui bêle faux.',
    done: ['Merci. Le silence, c’est comme le métal : ça se coule lentement.', 'Tiens. Je portais ça à la forge. Ça protège la tête, à défaut de la remplir.'],
    reward: { gold: 60, item: 'helm' }
  },
  {
    id: 'bouee', after: 'sel', giver: 'tibalt', title: 'La bouée-cloche', goal: 'Sonnez la bouée, battez 3 vagues', need: 1, event: 'buoy',
    offer: ['Sur la grève, il y a une vieille bouée avec une cloche dessus. C’est moi qui l’ai moulée. Mon seul travail qui flotte.',
      'Si tu la sonnes, la mer répond. Trois vagues, et pas d’eau. Mais elle rend toujours quelque chose à qui tient bon.',
      'Personne ne t’y oblige. C’est juste que j’aimerais savoir si elle sonne encore juste.'],
    idle: 'Bois avant de sonner, pas après.',
    done: ['Un la bémol ? Je m’en doutais. Le moule avait pris l’humidité.', 'Garde ce qu’elle t’a rendu. Moi, j’ai ce que je voulais.'],
    reward: { gold: 200, tears: 8, item: 'amulet' }
  },
  {
    id: 'grisou', after: 'registre', giver: 'tibalt', title: 'Grisou a pris l’air', goal: 'Ramener Grisou au camp', need: 1, event: 'grisou',
    put: [{ zone: 'landes', kind: 'stray', count: 1 }],
    offer: ['Tu n’as pas vu Grisou ? Non ? Moi non plus. C’est bien le problème.', 'Il a senti les autres, dans les landes. Il est parti leur parler. C’est un optimiste.',
      'Ramène-le. Il te suivra si tu ne cours pas trop devant. Reste près de lui, et ouvre une brèche quand il est à côté de toi : il a horreur de marcher pour rien.'],
    idle: 'Un mouton propre, tout seul, l’air poli. Tu ne peux pas le confondre. Ouvre la brèche quand il est près de toi.',
    done: ['Le voilà. Regarde-moi cet air innocent.', 'Il a mangé un morceau de ta cape, non ? C’est qu’il t’aime bien. Tiens, pour la cape.'],
    reward: { gold: 140, item: 'armor', boon: { name: 'Laine de Grisou', text: '+4 défense', stats: { defense: 4 } } }
  },
  {
    id: 'noms', after: 'registre', giver: 'ilse', title: 'Les noms gravés', goal: 'Plaques de donneurs retrouvées', need: 10, event: 'name',
    put: [{ zone: 'landes', kind: 'name', count: 3 }, { zone: 'fonderie1', kind: 'name', count: 1 }, { zone: 'fonderie2', kind: 'name', count: 1 }, { zone: 'greve', kind: 'name', count: 3 }, { zone: 'ile', kind: 'name', count: 2 }],
    offer: ['Mon travail, à la Fonderie, c’était les noms. Chaque donneur avait le sien, gravé à l’intérieur de la cloche. Personne ne devait les lire.', 'Quand elle a éclaté, les noms sont partis avec le reste. Il y en a partout, plantés dans la terre comme des dents.',
      'Si tu en trouves, lis-les. À voix haute, si tu peux. Ça me ferait du bien que quelqu’un les dise.'],
    idle: 'Les plaques sont de petites stèles de bronze. Il y en a dans les landes, dans la Fonderie, sur la grève, et plus loin encore.',
    done: ['Dix. Je les avais tous oubliés, et je les avais tous gravés. Maud, Ansel, la petite Jeanne…', 'On les remettra dans la nouvelle. À l’extérieur, cette fois. Qu’on puisse les toucher.'],
    reward: { gold: 300, skill: 1, boon: { name: 'Noms retrouvés', text: '+8 % de trouvailles', stats: { find: 8 } } }
  },
  {
    id: 'bague', after: 'route', giver: 'odrane', title: 'Une commande particulière', goal: 'Remettre un anneau magique ou rare', need: 1, event: 'hand', wants: { type: 'ring', label: 'un anneau magique ou mieux' },
    offer: ['Toi, tu reviens vivant. C’est une qualité rare chez mes fournisseurs.', 'Il me faut un anneau. Pas du laiton : quelque chose qui a une histoire. Magique, au moins. Je paie mieux que ce qu’il vaut, parce que je n’aime pas mentir aux gens qui portent des armes.'],
    idle: 'Un anneau, bleu ou mieux. Reviens me voir quand il est dans ton sac.',
    done: ['Oh. Oui. Celui-là a été porté longtemps, regarde l’usure, à l’intérieur. Par quelqu’un qui le tournait en réfléchissant.', 'Je te dois un merci et une bourse. Et si tu cherches du travail, demande-moi les contrats. Il y a toujours quelqu’un qui veut quelque chose.'],
    reward: { gold: 220, tears: 4, potions: 2, contracts: true }
  },
  {
    id: 'chasse', after: 'sel', giver: 'odrane', title: 'Trois têtes à prix', goal: 'Légendes du tableau de chasse abattues', need: 3, event: 'trophy',
    offer: ['J’ai trois noms sur un papier. Des gens très différents m’ont payée pour le même papier, c’est dire si ces trois-là sont aimés.', 'Ragoûtant, le grand bélier des tourbières. Dame Fêlure, au fond de la Fonderie. Vieux-Ressac, le crabe aux trois coques, sur la grève.',
      'Tant que le contrat court, je te garantis qu’ils y sont. Ce que je ne garantis pas, c’est toi.'],
    idle: 'Ragoûtant dans les landes, Dame Fêlure dans la Fonderie, Vieux-Ressac sur la grève.',
    done: ['Trois sur trois. J’avais parié sur deux.', 'Tiens. On me l’avait laissé en gage, et le propriétaire ne reviendra pas : tu viens de l’abattre.'],
    reward: { gold: 500, tears: 10, pick: 'unique' }
  },
  {
    id: 'lettre', after: 'sel', giver: 'odrane', title: 'Une bouteille à la mer', goal: 'Retrouver une bouteille sur la grève', need: 1, event: 'letter',
    put: [{ zone: 'greve', kind: 'bottle', count: 1 }],
    offer: ['Tu vas sur la grève, maintenant ? Alors ouvre l’œil. S’il y a une bouteille, avec quelque chose dedans, elle est pour moi.', 'Non, je ne sais pas ce qu’il y a dedans. Ça fait quatre ans que je fouille ce que la mer rend. Tu croyais que je vendais des chapeaux par passion ?'],
    idle: 'Une bouteille. En verre. Avec du papier. Je ne peux pas être plus précise, et crois-moi, je le regrette.',
    done: ['Tu l’as. Je le vois à ta tête. Tu l’as lue ?',
      { choice: [
        ['Lui donner la lettre', 'vraie', ['… « Je ne reviendrai pas, Odrane. Le bateau est bon, c’est moi qui ne le suis pas. Vends ma montre. Ne m’attends pas. »', 'Quatre ans. Il aurait pu écrire plus petit et mettre une excuse.', 'Non, tu as bien fait. J’ai passé quatre ans à attendre un noyé, et c’était juste un lâche. Je me sens plus légère. Je vais baisser mes prix. Ne le répète pas.'], 'Odrane cesse d’attendre : tous ses prix baissent de 25 %.'],
        ['Dire que l’encre a coulé', 'douce', ['Illisible… Tout ? … Même la fin ?', 'Tu mens très mal. C’est gentil. Garde-la, cette lettre. Et prends sa montre avec. Il disait qu’elle portait chance.', 'Moi, je vais continuer à fouiller. On trouve de belles choses, quand on cherche quelqu’un.'], 'Odrane vous confie la montre de Jonas : +12 % de trouvailles.']
      ] }],
    reward: { gold: 150, item: 'amulet' }
  },
  {
    id: 'debout', class: 'barbare', after: 'orvain', giver: 'tibalt', title: 'La pierre debout', goal: 'Tenir l’épreuve de la pierre', need: 1, event: 'trial',
    put: [{ zone: 'landes', kind: 'menhir', count: 1 }],
    offer: ['Tu te bats comme ceux du Nord. Il y en avait un, à la forge, quand j’étais apprenti. Il ne reculait pas. Même devant les portes, il ne reculait pas. Il fallait pousser.', 'Il y a une pierre à eux, dans les landes. Ils s’y mettaient dos à dos, et ils tenaient jusqu’à ce que ça s’arrête. C’était leur façon de prier.',
      'Reste dans le cercle. Quarante secondes. Si tu en sors, la pierre se tait et tu recommences.'],
    idle: 'La pierre debout, dans les landes. Reste dans le cercle, quoi qu’il arrive.',
    done: ['Tu y étais. Tu as de la terre jusqu’aux genoux.', 'Lui, il disait : « On ne tient pas parce qu’on est fort. On est fort parce qu’on a tenu. » Et puis il se cognait dans la porte.'],
    reward: { gold: 250, skill: 1, boon: { name: 'Pied ferme', text: '+8 % de dégâts des compétences, +20 vie', stats: { skill: 8, hp: 20 } } }
  },
  {
    id: 'lentille', class: 'souffleuse', after: 'sel', giver: 'ilse', title: 'Les morceaux d’Aube', goal: 'Éclats de la lentille retrouvés', need: 6, event: 'shard',
    put: [{ zone: 'greve', kind: 'tear', count: 3 }, { zone: 'cale', kind: 'tear', count: 1 }, { zone: 'ile', kind: 'tear', count: 3 }],
    offer: ['Quand la lentille a éclaté, il y en avait partout sur la plage. Les gens disaient que la mer avait gelé.', '— Il en reste.', 'Il en reste. Je n’ai jamais osé en ramasser. Ce n’était pas à moi de le faire.', '— Non. C’est à moi.'],
    idle: 'Ils brillent un peu, la nuit. Tu les entendras avant moi.',
    done: ['— Six. Il en manque des centaines. Mais ces six-là se tiennent.', 'On dirait qu’ils se cherchent.', '— Elle aussi, elle s’endormait en tenant quelque chose.', 'Garde-les sur toi. On les remettra là-haut.'],
    reward: { gold: 250, skill: 1, boon: { name: 'Éclats d’Aube', text: '+10 % de dégâts des compétences, +25 mana', stats: { skill: 10, mana: 25 } } }
  },
  {
    id: 'fanaux', after: 'mousse', giver: 'tibalt', title: 'Les faux feux', goal: 'Lanternes de naufrageurs brisées', need: 4, event: 'lure',
    put: [{ zone: 'ile', kind: 'lure', count: 4 }],
    offer: ['Ces lanternes, sur l’île. C’est du bon travail, ça me fait mal de le dire. Elles imitent le phare. Même rythme, même couleur.', 'Les bateaux y croient, et ils viennent s’ouvrir le ventre sur les rochers. Après, les autres descendent avec leurs crochets.',
      'Casse-m’en quatre. Le bronze ne devrait jamais mentir.'],
    idle: 'De fausses lanternes, au bord de l’île. Leurs gardiens ne sont jamais loin.',
    done: ['Quatre de moins. La mer va avoir faim.', 'J’ai gardé un bout de verre. Il est beau, c’est vrai. C’est souvent comme ça, les menteurs.'],
    reward: { gold: 450, tears: 10, item: 'boots' }
  }
];

export const PAGES = [
  ['Premier jour des brumes', 'La lande se perd dans le gris et les gens avec elle. Le conseil veut une cloche qu’on entende depuis la mer. J’ai dit oui avant de savoir combien elle pèserait.'],
  ['Onzième jour', 'Il nous manque du bronze. Les villageois apportent leurs clés, leurs casseroles, une alliance. Ma fille grave les noms des donneurs à l’intérieur, là où personne ne les lira.'],
  ['Trentième jour', 'Il faut regarder le métal sans ciller pour savoir quand couler. Neuf nuits que je regarde. Les bords du monde ont noirci, mais le cœur du feu est très clair.'],
  ['Jour de la coulée', 'Elle est belle. Je la connais du bout des doigts. Ma fille veut l’essayer ce soir. Je lui ai dit d’attendre trois jours qu’elle refroidisse. Elle a promis comme on promet à cet âge.'],
  ['Même nuit', 'Un seul coup, puis un cri de métal. La fêlure a couru jusque dans le sol et la tourbière est entrée. J’ai mis la petite dans l’escalier avec un seau de braises. J’ai gardé la dernière pour moi.'],
  ['Sans date', 'Les ouvriers sont revenus, puisque j’entends leurs pas. Ils ne parlent plus beaucoup. Nous allons refondre la cloche. Que quelqu’un dise à ma fille que je ne suis pas fâché.']
];

export const TALK = {
  ilse: ['Le feu tient. Toi aussi. C’est une bonne soirée.', 'Quand tu rentres tard, je remets une bûche. Ne t’y habitue pas.'],
  tibalt: ['Un bras de moins, ça fait deux fois moins de vaisselle.', 'Le Creuset aime les mains patientes. Les tiennes feront l’affaire.'],
  odrane: ['J’achète tout, je vends presque tout, et je ne pose qu’une question sur deux.'],
  epilogue: 'Elle sonne tous les soirs, maintenant. Et toutes les nuits, là-bas, l’autre feu répond. On construit un bateau. Tibalt dit qu’il flottera « probablement ».'
};

// Plaques des donneurs, retrouvées une à une.
export const NAMES = [
  ['Maud, laitière', 'A donné sa louche. « Qu’elle sonne clair, j’ai l’oreille dure. »'],
  ['Ansel, passeur', 'A donné la chaîne de sa barque. Il a dû ramer droit, après ça.'],
  ['Jeanne, six ans', 'A donné une cuillère à poupée. Il a fallu lui promettre qu’on l’entendrait.'],
  ['Les frères Costan', 'Ont donné chacun la moitié d’un chandelier. Ils ne se parlaient plus.'],
  ['Le curé', 'A donné la petite cloche de la chapelle. « Elle s’ennuyait. »'],
  ['Berthe, veuve', 'A donné une alliance. Rien d’autre n’est écrit.'],
  ['Un marin de passage', 'A donné un hameçon. C’est tout ce qu’il avait. On l’a gravé comme les autres.'],
  ['Tibalt, mouleur', 'A donné un gant. « Le gauche. Je n’en ai pas l’usage, je suis droitier. »'],
  ['Maëlys, gardienne', 'A donné la clé de rechange du phare. « Je ne la perds jamais. »'],
  ['Orvain, fondeur', 'N’a rien noté. Dessous, une écriture d’enfant : « Papa a tout donné. »']
];
// Souvenirs d'Aube, dans les éclats de la lentille.
export const SHARDS = [
  'Elle dessinait des bateaux sur la buée. Elle leur donnait à tous le même nom : Reviens.',
  'Elle disait que le phare clignait des yeux parce qu’il avait sommeil.',
  'Elle toussait, l’hiver. Alors j’ai soufflé un hiver entier plus chaud que les autres.',
  'Elle voulait savoir où va la lumière quand on l’éteint. Je n’ai pas su répondre.',
  'Son dernier soir, elle m’a demandé de laisser la lampe allumée. J’ai trouvé comment.',
  'Le verre se souvient de la forme du souffle. C’est tout ce que je sais faire de vrai.'
];
// Les quatre feux de la lanterne. Corvin les éteignait toujours dans le même ordre, tiré au sort pour chaque héros :
// refaire sa tournée à l'envers le désarme. Deux carnets, dans les étages, permettent de la reconstituer.
export const FIRES = ['Feu de la Mer', 'Feu de la Route', 'Feu des Tombes', 'Feu du Camp'];
const fire = i => FIRES[i].toLowerCase().replace(/(mer|route|tombes|camp)$/, w => w[0].toUpperCase() + w.slice(1));
export const LOGBOOK = [
  r => ['Carnet du veilleur, première moitié', `« Corvin est monté à l’aube, comme toujours. Il souffle d’abord le ${fire(r[0])}. Puis, sans se presser, le ${fire(r[1])}. Je n’ai jamais osé lui demander pourquoi. »`],
  r => ['Carnet du veilleur, seconde moitié', `« Il garde le ${fire(r[3])} pour la fin. Il dit que c’est lui qui ferme la nuit. Un soir, le petit a rallumé les quatre feux en refaisant sa tournée à l’envers. Corvin s’est assis par terre, et il n’a plus rien soufflé. On aurait dit que l’aube n’avait pas eu lieu. »`]
];
export const LETTER = ['Bouteille à la mer', 'Une écriture pressée. « Je ne reviendrai pas, Odrane. Le bateau est bon, c’est moi qui ne le suis pas. Vends ma montre. Ne m’attends pas. — Jonas »'];
