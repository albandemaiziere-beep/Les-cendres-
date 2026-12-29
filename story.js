// Histoire, quêtes et registre des Cendres. Textes et récompenses se modifient ici.
export const PEOPLE = {
  ilse: { name: 'Ilse, veilleuse du feu', portrait: 0 },
  tibalt: { name: 'Tibalt, mouleur à la retraite', portrait: 1 },
  odrane: { name: 'Odrane, chineuse', portrait: 2 }
};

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
    id: 'troupeau', giver: 'tibalt', title: 'Le troupeau de Tibalt', goal: 'Moutons des landes vaincus', need: 6, event: 'sheep',
    offer: ['Les moutons ? C’étaient les miens. Leur suif graissait nos moules, leur laine bouchait nos oreilles.',
      'Ils ont brouté la cendre tombée des cheminées. Ils ne dorment plus et ils mordent.',
      'Rends-leur le repos. Six suffiront pour que j’arrête de les entendre. Laisse Grisou tranquille, lui, il est resté poli.'],
    idle: 'Je les entends encore, la nuit. Surtout celui qui bêle faux.',
    done: ['Merci. Le silence, c’est comme le métal : ça se coule lentement.', 'Tiens. Je portais ça à la forge. Ça protège la tête, à défaut de la remplir.'],
    reward: { gold: 60, item: 'helm' }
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
    id: 'orvain', giver: 'tibalt', title: 'Le Fondeur aveugle', goal: 'Orvain vaincu', need: 1, event: 'boss',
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
    id: 'coulee', giver: 'ilse', title: 'La dernière coulée', goal: 'Objet attisé au Creuset', need: 1, event: 'temper',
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
    id: 'bouee', giver: 'tibalt', title: 'La bouée-cloche', goal: 'Sonnez la bouée, battez 3 vagues', need: 1, event: 'buoy',
    offer: ['Sur la grève, il y a une vieille bouée avec une cloche dessus. C’est moi qui l’ai moulée. Mon seul travail qui flotte.',
      'Si tu la sonnes, la mer répond. Trois vagues, et pas d’eau. Mais elle rend toujours quelque chose à qui tient bon.',
      'Personne ne t’y oblige. C’est juste que j’aimerais savoir si elle sonne encore juste.'],
    idle: 'Bois avant de sonner, pas après.',
    done: ['Un la bémol ? Je m’en doutais. Le moule avait pris l’humidité.', 'Garde ce qu’elle t’a rendu. Moi, j’ai ce que je voulais.'],
    reward: { gold: 200, tears: 8, item: 'amulet' }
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
    id: 'gardienne', giver: 'ilse', title: 'La Gardienne sans phare', goal: 'Maëlys vaincue', need: 1, event: 'keeper',
    offer: ['Son phare s’est éteint le même soir que la cloche. Alors elle a mis la lanterne à la place de sa tête, et elle est descendue chercher les noyés un par un.',
      'Quand elle allume, le faisceau brûle. Tourne avec lui. C’est aussi le seul moment où elle ne se protège pas.', 'Rapporte le battant. Je veux lui dire que la cloche va sonner.'],
    idle: 'Si elle appelle une pleureuse, occupe-toi d’elle d’abord.',
    done: ['Il est plus lourd que dans mon souvenir. Regarde, là : mon prénom, à l’intérieur. Je l’avais gravé avec les autres.',
      'Elle l’avait pris pour appeler ses marins. Une cloche sans battant, un phare sans lumière. On a tous attendu que quelqu’un d’autre sonne.',
      'Tibalt prépare le moule. Il manque encore du bronze, et un endroit assez haut pour qu’on l’entende jusqu’à la mer. Mais ce soir, on a le battant. Assieds-toi.'],
    reward: { gold: 600, tears: 20, unique: 'Cloche Muette' }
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
  epilogue: 'Tibalt cherche du bronze, et moi je cherche une hauteur. En attendant, endors ceux qui veillent encore, en bas comme sur la grève. Doucement, si tu peux.'
};
