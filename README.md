# Les Cendres — Prototype 0.2

Prototype indépendant d'action-RPG isométrique, testable dans Safari iOS et les navigateurs modernes.

## Lancer
Ouvrir `index.html` depuis un serveur HTTPS pour un test fiable dans Safari sur iPhone. Aucun serveur de jeu n'est nécessaire.

## Commandes
- Joystick à gauche : déplacement.
- Toucher un ennemi : sélection, approche et attaque automatiques.
- Toucher un objet au sol ou marcher dessus : ramassage.
- Bouton Inventaire : ouvrir le sac et équiper une arme ou une armure.
- Potion rouge : restaure jusqu'à 45 points de vie.

## Sauvegarde de type Diablo II
Le personnage persiste entre les expéditions : niveau, expérience, or, potions, inventaire et équipement. Une nouvelle expédition recrée la zone et les ennemis. Le prototype ne sauvegarde pas encore la position dans le monde, les quêtes, les compétences ou les waypoints.

La version 0.2 migre automatiquement les données simples de la sauvegarde 0.1 vers le nouveau format.

## Architecture
- `src/main.js` : boucle de jeu, orchestration, contrôles et règles de combat.
- `src/data.js` : données de base et progression.
- `src/world.js` : création du monde, ennemis et butin.
- `src/renderer.js` : rendu isométrique.
- `src/persistence.js` : chargement, migration et sauvegarde locale.

## Contenu de la tranche 0.2
- Génération d'une nouvelle expédition et placement procédural des ennemis/décors.
- Ciblage tactile et approche automatique.
- Butin : or, potions, armes et armures.
- Inventaire de 10 cases et équipement arme/armure.
- Dégâts et défense calculés à partir de l'équipement.
- Progression et migration de sauvegarde.

## Limites connues
- Les sprites restent des formes temporaires dessinées par le moteur. Aucun sprite animé final n'est intégré.
- Le monde est un terrain de test sans vraie navigation par tuiles ni collisions avec le décor.
- Pas encore d'arbre de compétences, d'attributs distribuables, de durabilité, de qualité complète des objets, de marchand, de coffre, de donjon ou de boss.
- Sauvegarde locale à l'appareil uniquement ; aucun cloud ni multijoueur.
- Test sur iPhone physique à effectuer.
