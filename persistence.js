import {SAVE_KEY,OLD_SAVE_KEY,freshCharacter} from './data.js';
export function loadCharacter(){
  try{
    const current=localStorage.getItem(SAVE_KEY);if(current)return normalize(JSON.parse(current));
    const old=localStorage.getItem(OLD_SAVE_KEY);if(old){const legacy=JSON.parse(old);const c=freshCharacter();c.level=legacy.level||1;c.xp=legacy.xp||0;c.gold=legacy.gold||0;c.potions=legacy.potions??2;c.baseDamage=Math.max(18,(legacy.damage||18)-((c.level-1)*2));c.baseHp=Math.max(100,(legacy.maxHp||100)-((c.level-1)*12));saveCharacter(c);return c;}
  }catch(error){console.warn('Sauvegarde illisible : nouveau personnage.',error)}
  return freshCharacter();
}
function normalize(c){const base=freshCharacter();return {...base,...c,inventory:Array.isArray(c.inventory)?c.inventory.slice(0,10):base.inventory,equipment:{...base.equipment,...c.equipment}}}
export function saveCharacter(character){try{localStorage.setItem(SAVE_KEY,JSON.stringify(character));return true}catch(error){console.error('Échec de sauvegarde',error);return false}}
