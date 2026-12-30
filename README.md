# Les Cendres — Version 2.3

Prototype indépendant d'action-RPG isométrique, testable dans Safari iOS et les navigateurs modernes.

## Lancer
Ouvrir `index.html` depuis un serveur HTTPS pour un test fiable dans Safari sur iPhone. Aucun serveur de jeu n'est nécessaire.

## Commandes
- Joystick à gauche : déplacement.
- Toucher un ennemi : sélection, approche et attaque automatiques.
- Toucher un objet au sol : le héros va le ramasser. Marcher dessus fonctionne aussi.
- Bouton Inventaire : met le jeu en pause ; voir, comparer, équiper ou jeter un objet.
- Boutons de compétence (3) : visent la cible choisie, sinon l’ennemi le plus proche. Clavier : 1, 2, 3.
- Bouton Héros : attributs et arbre de compétences.
- Au camp : toucher la marchande, le coffre ou la route des landes.
- Bouton Camp : ouvre une brèche de retour ; elle permet aussi de revenir dans l’expédition en cours.
- Potion rouge : restaure jusqu'à 45 points de vie.

## Sauvegarde de type Diablo II
Le personnage persiste entre les expéditions : niveau, expérience, or, potions, inventaire et équipement. Une nouvelle expédition recrée la zone et les ennemis. Les quêtes, le coffre du camp et les points sont gardés ; la position dans le monde ne l'est pas. Chaque héros a sa propre sauvegarde, coffre compris.

La version 0.2 migre automatiquement les données simples de la sauvegarde 0.1 vers le nouveau format.

## Architecture
- `main.js` : boucle de jeu, orchestration, contrôles et règles de combat.
- `data.js` : données de base et progression.
- `sprites.js` et `spr-*.webp` : figurines, décors et sols pré-rendus.
- `items.js` : catalogue des objets, propriétés aléatoires et objets uniques.
- `story.js` : personnages, quêtes et registre d'Orvain.
- `forge.js` : le Creuset.
- `audio.js`, `sons.mp3`, `sons.json` : bruitages, ambiances et musique générative.
- `outils/` : sources des figurines (`s.c`) et des sons (`sons.py`), inutiles pour jouer.
- `essai.js` : mode test, activable dans « Réglages » ; il utilise une copie du héros.
- `classes.js` : liste des classes.
- `conseil.js` : répartition conseillée des points, par classe.
- `choix.js` : choix de l'histoire et leurs conséquences.
- `isaure.js` : dialogues d'Isaure.
- `verre.js` : la Souffleuse de verre.
- `visee.js` : choix de l'ennemi visé et zones touchées.
- `skills.js` : attributs, compétences et leur équilibrage.
- `camp.js` : campement, prix, stock de la marchande.
- `dungeon.js` : génération de la Fonderie engloutie.
- `grid.js` : murs, brouillard et chemins du donjon.
- `monsters.js` : familles de monstres et leur équilibrage.
- `world.js` : création du monde, ennemis et butin.
- `renderer.js` : rendu isométrique.
- `persistence.js` : chargement, migration et sauvegarde locale.

## Nouveautés 2.3
- **Niveau requis** sur les objets trouvés à partir de maintenant. Un objet sur dix environ a 2 à 4 niveaux d'avance. Boutique, forge et récompenses se portent tout de suite ; les anciens objets n'ont pas de limite.
- **Trois panoplies** de quatre pièces (en vert), bonus à 2, 3 et 4 pièces : La dernière veillée (commune), Les restes du Grand Retour (Barbare), L'atelier d'Aube (Souffleuse). Une panoplie commencée revient plus souvent.
- **Quatre duos cachés** entre objets uniques, notés dans le journal une fois découverts.
- Un objet ramassé s'équipe seul si l'emplacement est libre et si le héros peut le porter.
- Ramassage plus large, étiquettes empilées et touchables.
- Chez Odrane, l'objet suivant du sac se sélectionne après une vente ; uniques et Essentiels demandent une confirmation.

Fichier : `panoplies.js` (bonus et duos) ; les pièces sont dans `items.js` (`PIECES`).

## Nouveautés 2.2
- La tournée de Corvin : deux carnets, dans les étages du phare, disent dans quel ordre il éteignait les feux. Les visiter à l'envers le met à genoux dix secondes, sans qu'il puisse rien éteindre. L'ordre est propre à chaque héros et change après chaque victoire. Sans l'ordre, le combat reste gagnable.

## Nouveautés 2.1
- La clé du phare : Perrin est toujours sur l'île tant que la porte est fermée, la flèche le montre, et la porte dit où trouver la clé.

## Nouveautés 2.0 : l'acte I est complet
- **Quatre quêtes principales**, faites de 14 étapes à mener dans l'ordre : La route aux ossements, Le Fondeur aveugle, La Gardienne sans phare, La première note.
- **Dix quêtes secondaires** menées en parallèle (neuf par héros, dont une propre à sa classe) : escorte, épreuve, plaques à retrouver, chasse aux légendes, lettre, commande, faux feux… Plusieurs laissent un bienfait durable.
- **Contrats d'Odrane** : sans fin, tirés au sort (bouton « Contrat » de sa boutique, après sa commande).
- **Troisième lieu : l'Île du Phare noir**, puis trois étages de phare. Naufrageurs (huile en feu), cormorans (piqués), marées noires (se divisent, craignent le feu).
- **Boss : Corvin l'Éteigneur.** Il souffle les quatre braseros ; on les rallume en passant tout près. Plus il y a de lumière, plus il est fragile.
- **Fin de l'acte** : défendre la cloche pendant six assauts, puis un épilogue qui dépend des choix. Le mode **Difficile** s'ouvre alors.
- Autels (bienfait d'une minute) et coffres gardés dans les expéditions.
- Journal à trois onglets ; « Suivre » choisit la quête affichée et la flèche.
- Au-delà du niveau 6, monstres et boss grandissent plus vite.

Anciennes parties : ce qui était fait le reste. Les étapes ajoutées avant votre position apparaissent en quêtes secondaires.

Fichiers : `quetes.js` (état des quêtes, reprise des anciennes parties, contrats), `aventure.js` (lieux de quête, embuscades, compagnons, autels, cloche), `story.js` (textes et récompenses). `outils/ile.h` et `outils/ile.py` dessinent l'île.

## Nouveautés 1.8

- L'aveu d'Ilse propose un vrai choix aux deux héros. La réponse change la suite des dialogues, la place des habitants au camp et donne un serment, avantage durable.
  - Barbare : garder son secret (potions 30 % plus efficaces) ou tout dire à Tibalt (attiser coûte une larme de moins).
  - Isaure : laisser parler la colère (elle dure 3 s de plus, le camp se refroidit) ou s'asseoir près d'Ilse (+15 % de vie, Peau de verre à moitié active en colère).
- Isaure en colère peut revenir vers Ilse à la fin de l'histoire.
- Un héros déjà plus avancé retrouve cette scène en parlant à Ilse.

## Nouveautés 1.7

- Isaure a sa voix : dialogues propres, réactions au registre, aveu d'Ilse avec un choix, portraits en larmes et en colère.
- Quatorze bruitages de verre et de souffle, calculés par le studio sonore.

## Nouveautés 1.6

- Menus refaits : la liste d'un côté, le détail et ses boutons de l'autre, sans défiler pour agir.
- Comparaison avec l'équipement porté : gains en vert, pertes en rouge, et repères ▲ ▼ dans les cases.
- Or total sous le nom du héros ; réglage des marges de l'écran.
- Une quête déjà accomplie se termine dès qu'elle est proposée. Un lieu nettoyé se repeuple si la quête en cours l'exige.
- Passages : on peut toucher toute leur image ou marcher dedans. En mode test, « Camp » garde le portail de retour.

## Nouveautés 1.5

- Nouvelle classe jouable : la Souffleuse de verre. Attaque à distance, six compétences, verre déposé puis brisé, chagrin et colère, Vapeur de verre.
- Quatre cannes, deux cannes uniques et six Essentiels. Le butin s'adapte à la classe du héros.
- Répartition conseillée et mode test pour elle.

## Nouveautés 1.4

- Jusqu'à six héros, chacun avec sa sauvegarde : choix, création, nom et suppression depuis l'accueil ou les réglages.
- La partie d'avant la 1.4 reste à sa place et devient le premier héros.
- Le mode test copie le héros choisi.

## Nouveautés 1.3

- Donjons plus fluides : lumière de la torche sans découpage, plan gardé en mémoire, vision et chemins plus légers.
- Qualité « Auto » : un palier intermédiaire (image un peu moins fine, éclairage complet) avant les graphismes légers.
- Bouée-cloche : son principe est écrit à côté d'elle, et le compte des vagues et des ennemis reste affiché.

## Principe des classes

Chaque classe a ses compétences dominantes : on ne cherche pas à égaliser toutes les branches.

## Nouveautés 1.2

- Mode facile : les ennemis frappent 30 % moins fort et un bouton place tous les points au mieux.
- Mode test et réglages accessibles depuis l'accueil.
- Coup de braise : reste armé six secondes en marchant et part dès qu'un ennemi est à portée d'arme.
- L'ennemi visé est toujours marqué, même au joystick.
- Boutons allumés quand la compétence toucherait quelqu'un.
- Garder le doigt sur un bouton montre la zone touchée ; relâcher lance, glisser dehors annule.

## Nouveautés 1.1
- Matières refaites sur toutes les figurines et tous les décors : tissage, rouille, bois veiné, pierre fendue, boue.
- Six sols redessinés, avec taches, herbes, os, gravats, coquillages et bougies semés au hasard.
- Éclairage dynamique (`lumiere.js`) : chaque source éclaire la scène, les murs arrêtent la torche.
- Réglage des graphismes : auto, élevés ou légers.
- Joystick à gauche ou à droite, au choix dans « Réglages ».
- Mode test : téléportation, niveaux, quêtes, butin, monstres et compteur d'images.
- Course du héros refaite : foulée longue, même vitesse, bruit de pas calé sur chaque appui.

## Nouveautés 1.0
- Grève aux Épaves : nouvelle région, ouverte après la quête « La dernière coulée ».
- 4 familles aux rôles complémentaires : noyé (ralentit), harponneur (attire), crabe (charge), pleureuse (voile ses alliés).
- Bouée-cloche (événement facultatif en trois vagues) et Cale du Grand Retour, avec Maëlys, la Gardienne sans phare.
- 4 quêtes, et choix de la destination depuis le camp.
- Fusion au Creuset : deux objets de même qualité, jusqu'aux 6 Essentiels du Barbare. Chances dans `forge.js`.

## Nouveautés 0.9
- Histoire et 6 quêtes, avec Ilse et Tibalt au camp ; journal et 6 pages du registre d'Orvain.
- Le Creuset : attiser, fondre, refondre, couler l'empreinte d'un unique.
- Monstres nommés, champions avec un nom et un trait (véloce, cuirassé, ardent, sangsue, meneur).
- 118 bruitages refaits hors ligne, avec graves, débris, voix et réverbération.

## Nouveautés 0.8
- 44 objets : 32 bases et 12 uniques à pouvoir propre, avec icônes.
- 7 emplacements : arme, armure, casque, bottes, deux anneaux, amulette. Le casque est visible sur le héros.
- 11 propriétés aléatoires, dont vitesse, chance, épines et dégâts de compétence.
- Registre des uniques découverts, tri du sac, retrait d'un équipement.
- Sons, ambiances et musique entièrement synthétisés par le code ; réglages séparés.

## Nouveautés 0.7
- Figurines originales pré-rendues, animées en 8 directions ; arme et armure visibles sur le héros.
- Décors, murs et sols pré-rendus ; les corps restent un moment au sol.
- Le héros longe rochers, murs et ennemis au lieu de buter dessus.
- Sac extensible de 10 à 30 places chez la marchande ; +5 places à la première victoire sur Orvain.
- Vente groupée des objets normaux.
- Orvain résiste four fermé et devient vulnérable après son grand balayage.
- Six secondes entre deux potions.
- Les coups de mêlée ennemis peuvent être esquivés.

## Nouveautés 0.6
- Fonderie engloutie : donjon de 2 niveaux générés, entrée indiquée par une flèche dans les landes.
- Brouillard, ligne de vue, carte automatique, coffres à ouvrir.
- 3 nouvelles familles : souffleur (tir), gangue (frappe annoncée), sonneuse (invocation).
- Boss : Orvain, le Fondeur aveugle.
- Les monstres contournent les murs pour rejoindre le héros.

## Nouveautés 0.5
- Camp du Dernier Feu : lieu sûr où la vie et le mana sont rendus.
- Marchande : achat, vente, rachat et potions ; stock renouvelé à chaque nouvelle expédition.
- Coffre de 20 emplacements, sauvegardé.
- Brèche de retour. En cas de mort : réveil au camp, 10 % de l'or perdu, expédition terminée.

## Nouveautés 0.4
- Interface adaptée au paysage, portrait toujours possible.
- 5 points d'attributs et 1 point de compétence par niveau, redistribuables pendant le prototype.
- Mana et arbre de 6 compétences en 2 branches : Fournaise et Rempart.
- Les personnages des versions précédentes reçoivent les points de leurs niveaux.

## Nouveautés 0.3
- Ciblage tactile corrigé avec la caméra mobile ; joystick aligné sur l'écran.
- Collisions avec le décor, limite de zone, ennemis qui ne se superposent plus.
- Butin à propriétés aléatoires (normal, magique, rare) et ennemis champions.
- Dégâts affichés, coups critiques, vol de vie, vitesse d'attaque.
- Éclairage de torche et silhouettes redessinées.

## Contenu de la tranche 0.2
- Génération d'une nouvelle expédition et placement procédural des ennemis/décors.
- Ciblage tactile et approche automatique.
- Butin : or, potions, armes et armures.
- Inventaire de 10 cases et équipement arme/armure.
- Dégâts et défense calculés à partir de l'équipement.
- Progression et migration de sauvegarde.

## Limites connues
- Pas encore de durabilité, de qualité complète des objets.
- Sauvegarde locale à l'appareil uniquement ; aucun cloud ni multijoueur.
- Test sur iPhone physique à effectuer.

## Idées à garder pour la suite
- Acte II : qui tient l’autre feu, derrière la mer ?
- Essentiels des futures classes (voir « L'être parfait »).
- Une identité propre par zone : palette, décor, sons, ennemis, densité.
- Des groupes de monstres aux rôles complémentaires, qui obligent à choisir sa cible.
- Des détours facultatifs qui valent la peine, et des haltes de voyage rapide entre les zones.
- Autres procédés du Creuset, à découvrir dans le monde.
- Lieux, personnages, monstres et quêtes restent des créations originales.

## Vision : l'être parfait et la voie de l'élévation

Rien de ceci n'est codé. Sauf « La transmission », « L'apprentissage » et « Les marques », décidés, ce sont des pistes à trancher. Les noms marqués * sont provisoires.

L'être parfait réunirait cinq qualités. Chaque classe en incarne une, et la maîtrise mieux que toutes les autres.

| Qualité | Classe | Façon de jouer |
| --- | --- | --- |
| Force | Barbare (existe) | Au contact, encaisse, fonce |
| Magie | [Souffleuse de verre](docs/souffleuse.md)* | À distance, façonne feu et verre en fusion, fragile |
| Sagesse | Lampiste* | Protège et punit par la lumière : zones, boucliers, soins |
| Fourberie | Fossoyeur* | Pièges, malédictions, morts relevés à son service |
| Beauté | Danseuse des cendres* | Grâce et charme : esquive, vitesse, ennemis retournés contre les leurs |

Les archétypes sont classiques ; noms, histoires, compétences et dessins restent propres aux Cendres.

### La voie de l'élévation

- Invisible au départ. Elle n'apparaît qu'après avoir terminé le jeu en mode difficile (à créer).
- Il faut avoir maîtrisé toutes les compétences de sa classe.
- Le héros réunit alors une compétence de chaque autre classe, reçue par transmission, et devient une version ultime de lui-même. Il reste de sa classe : un Barbare élevé ne joue pas comme une Lampiste élevée.
- Le prix doit faire hésiter, et décourager un héros trop peu avancé.

### La transmission (décidé)

- Il faut avoir terminé le jeu avec une classe pour qu'elle puisse transmettre.
- Elle transmet une seule compétence, à une seule autre classe.
- Ce n'est pas un don de maîtrise : l'élève reçoit un apprentissage et doit apprendre la compétence lui-même.

Conséquence : avec cinq classes, un héros n'atteint l'élévation que si les quatre autres, terminées, l'ont toutes choisi comme élève.

### L'apprentissage (décidé)

1. La leçon : le héros qui a terminé le jeu apparaît au camp du Dernier Feu et enseigne son geste. Les héros accomplis peuplent peu à peu le camp.
2. La pratique : la compétence arrive faible et progresse en s'en servant au combat, pas avec des points.
3. L'épreuve : le dernier rang se gagne dans un défi propre à la qualité du maître.
4. L'appropriation : l'élève ne reproduit jamais exactement la compétence du maître, il en crée sa propre version. Tant qu'il n'a pas acquis les compétences de toutes les autres classes, elle reste en dessous de celle du maître. Une fois toutes acquises, son innovation lui permet de dépasser en puissance la compétence maximale du maître.

Lien avec le principe des classes : une classe garde sa domination pendant tout le jeu ; seul un héros élevé peut la dépasser, et avec un geste différent.

### Les marques (décidé)

Chaque classe a une marque qui transforme toute compétence reçue. Cela évite de créer 120 versions une par une.

- Barbare, le poids : frappe plus lourd et ébranle.
- Souffleuse, le verre : laisse des éclats brûlants.
- Lampiste, la lumière : éclaire, révèle et protège.
- Fossoyeur, la terre : revient une seconde fois, plus tard.
- Danseuse, l'élan : s'enchaîne et se fait en mouvement.

### À trancher

- Qui choisit la compétence transmise, et le choix est-il définitif ?
- Terminer une classe une seconde fois permet-il une seconde transmission ?
- Quel prix : or et larmes, un Essentiel sacrifié, des niveaux perdus, une épreuve par qualité ?
- Il n'y a que trois boutons de compétence : en ajouter un, ou obliger à choisir ?
- Combien de classes au total, et dans quel ordre ?
