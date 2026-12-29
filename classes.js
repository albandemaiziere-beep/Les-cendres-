// Les classes jouables. « ready: false » : annoncée à l'accueil, pas encore jouable.
export const CLASSES = {
  barbare: { label: 'Barbare', title: 'Le Barbare', ready: true, text: 'La force. Au contact, encaisse et fonce.' },
  souffleuse: { label: 'Souffleuse de verre', title: 'La Souffleuse de verre', ready: false, text: 'La magie. Verre, souffle et larmes. En préparation.' }
};
export const classOf = character => CLASSES[character.class] || CLASSES.barbare;
