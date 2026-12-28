import {STASH_SIZE} from './camp.js';
import {freshBuild} from './skills.js';
import {SAVE_KEY,OLD_SAVE_KEY,freshCharacter,BAG_SIZE,BAG_MAX} from './data.js';
export function loadCharacter(){
  try{
    const current=localStorage.getItem(SAVE_KEY);if(current)return normalize(JSON.parse(current));
    const old=localStorage.getItem(OLD_SAVE_KEY);if(old){const legacy=JSON.parse(old);const c=freshCharacter();c.level=legacy.level||1;c.xp=legacy.xp||0;c.gold=legacy.gold||0;c.potions=legacy.potions??2;c.baseDamage=Math.max(18,(legacy.damage||18)-((c.level-1)*2));c.baseHp=Math.max(100,(legacy.maxHp||100)-((c.level-1)*12));Object.assign(c,freshBuild(c.level));saveCharacter(c);return normalize(c);}
  }catch(error){console.warn('Sauvegarde illisible : nouveau personnage.',error)}
  return normalize(freshCharacter());
}
function normalize(c){const base=freshCharacter();const build=c.attributes&&c.skills?{}:freshBuild(c.level||1);return {...base,...c,...build,inventory:Array.isArray(c.inventory)?Array.from({length:Math.min(BAG_MAX,Math.max(BAG_SIZE,c.inventory.length))},(_,i)=>c.inventory[i]||null):base.inventory,stash:Array.from({length:STASH_SIZE},(_,i)=>c.stash?.[i]||null),stock:Array.isArray(c.stock)?c.stock:null,quest:{...base.quest,...c.quest},found:Array.isArray(c.found)?c.found:[],equipment:{...base.equipment,...c.equipment}}}
export function saveCharacter(character){try{localStorage.setItem(SAVE_KEY,JSON.stringify(character));return true}catch(error){console.error('Échec de sauvegarde',error);return false}}
