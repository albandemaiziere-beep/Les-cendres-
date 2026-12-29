import {STASH_SIZE} from './camp.js';
import {freshBuild} from './skills.js';
import {SAVE_KEY,OLD_SAVE_KEY,freshCharacter,BAG_SIZE,BAG_MAX} from './data.js';
const TEST_KEY=SAVE_KEY+'-essai',TEST_FLAG='les-cendres-essai-v1';
let testing=false;try{testing=localStorage.getItem(TEST_FLAG)==='1'}catch{/* mode normal */}
export const isTesting=()=>testing;
const slot=()=>testing?TEST_KEY:SAVE_KEY;
// Le mode test a sa propre sauvegarde ; le vrai personnage n'est lu que pour être copié.
export function setTesting(on){testing=on;try{localStorage.setItem(TEST_FLAG,on?'1':'0');if(on&&!localStorage.getItem(TEST_KEY))copyRealCharacter()}catch{/* sauvegarde indisponible */}}
export function copyRealCharacter(){try{const real=localStorage.getItem(SAVE_KEY);if(real)localStorage.setItem(TEST_KEY,real);else localStorage.removeItem(TEST_KEY)}catch{/* sauvegarde indisponible */}}
export function loadCharacter(){
  try{
    const current=localStorage.getItem(slot());if(current)return normalize(JSON.parse(current));
    const old=testing?null:localStorage.getItem(OLD_SAVE_KEY);if(old){const legacy=JSON.parse(old);const c=freshCharacter();c.level=legacy.level||1;c.xp=legacy.xp||0;c.gold=legacy.gold||0;c.potions=legacy.potions??2;c.baseDamage=Math.max(18,(legacy.damage||18)-((c.level-1)*2));c.baseHp=Math.max(100,(legacy.maxHp||100)-((c.level-1)*12));Object.assign(c,freshBuild(c.level));saveCharacter(c);return normalize(c);}
  }catch(error){console.warn('Sauvegarde illisible : nouveau personnage.',error)}
  return normalize(freshCharacter());
}
function normalize(c){const base=freshCharacter();const build=c.attributes&&c.skills?{}:freshBuild(c.level||1);return {...base,...c,...build,inventory:Array.isArray(c.inventory)?Array.from({length:Math.min(BAG_MAX,Math.max(BAG_SIZE,c.inventory.length))},(_,i)=>c.inventory[i]||null):base.inventory,stash:Array.from({length:STASH_SIZE},(_,i)=>c.stash?.[i]||null),stock:Array.isArray(c.stock)?c.stock:null,quest:{...base.quest,...c.quest},found:Array.isArray(c.found)?c.found:[],equipment:{...base.equipment,...c.equipment}}}
export function saveCharacter(character){try{localStorage.setItem(slot(),JSON.stringify(character));return true}catch(error){console.error('Échec de sauvegarde',error);return false}}
