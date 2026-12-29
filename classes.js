// Les classes jouables : départ, branches de compétences, planches de dessin.
// ready: false annonce une classe à l'accueil sans la rendre jouable.
export const CLASSES = {
  barbare: {
    label: 'Barbare', title: 'Le Barbare', ready: true, text: 'La force. Au contact, encaisse et fonce.',
    hp: 100, hpLevel: 12, damage: 18, mana: 30, manaLevel: 2, regen: 1.6, reach: 0, attributes: {},
    branches: ['Fournaise', 'Rempart'], first: 'braise', art: { body: 'heros', weapon: 'arme', helm: 'casque', bare: 0 }
  },
  souffleuse: {
    label: 'Souffleuse de verre', title: 'La Souffleuse de verre', ready: true, text: 'La magie. À distance, fragile, dangereuse en colère.',
    hp: 64, hpLevel: 7, damage: 15, mana: 50, manaLevel: 3, regen: 2.4, reach: 190,
    // Son verre obéit à l'esprit plus qu'au bras.
    attributes: { force: { text: '+0,2 dégât par point', damage: 0.2 }, esprit: { text: '+0,4 dégât, +2 mana, récupération accrue', damage: 0.4, mana: 2, manaRegen: 0.05 } },
    branches: ['Verre', 'Souffle'], first: 'goutte', art: { body: 'isaure', weapon: 'canne', helm: 'voile', bare: 1 }
  }
};
export const classOf = character => CLASSES[character.class] || CLASSES.barbare;
