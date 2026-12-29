import {STASH_SIZE} from './camp.js';
import {freshBuild} from './skills.js';
import {migrate,chaptersDone} from './quetes.js';
import {SAVE_KEY,OLD_SAVE_KEY,freshCharacter,freshHero,BAG_SIZE,BAG_MAX} from './data.js';
const TEST_FLAG='les-cendres-essai-v1',HEROES_KEY='les-cendres-heros-v1';
export const MAX_HEROES=6;

/* Plusieurs héros : chacun a sa propre sauvegarde. Le premier garde la clé d'origine,
   si bien qu'une partie commencée avant la version 1.4 n'est ni déplacée ni modifiée. */
const keyOf=id=>id===1?SAVE_KEY:`${SAVE_KEY}-heros${id}`;
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
function readRoster(){
  try{const r=JSON.parse(read(HEROES_KEY));const ids=[...new Set(r.ids)].filter(n=>Number.isInteger(n)&&n>0);if(ids.length)return {ids,active:ids.includes(r.active)?r.active:ids[0],next:Math.max(r.next||2,...ids.map(n=>n+1))}}catch{/* première fois */}
  return {ids:[1],active:1,next:2};
}
let roster=readRoster();
const saveRoster=()=>{try{localStorage.setItem(HEROES_KEY,JSON.stringify(roster));return true}catch{return false}};
export const heroes=()=>roster.ids.map(id=>{
  let c=null;try{c=JSON.parse(read(keyOf(id)))}catch{/* sauvegarde illisible */}
  return {id,active:id===roster.active,name:c?.name||'',class:c?.class||'barbare',level:c?.level||1,gold:c?.gold||0,quest:c?chaptersDone(normalize(c)):0,hard:!!c?.hard};
});
export function selectHero(id){if(!roster.ids.includes(id))return false;setTesting(false);roster.active=id;saveRoster();return true}
// Crée un héros et le choisit. Renvoie false si la liste est pleine ou si rien ne peut être enregistré.
export function createHero(fields){
  if(roster.ids.length>=MAX_HEROES)return false;
  const id=roster.next,before=roster;
  try{localStorage.setItem(keyOf(id),JSON.stringify(freshHero(fields.class,fields.name)))}catch{return false}
  roster={ids:[...roster.ids,id],active:id,next:id+1};
  if(!saveRoster()){roster=before;try{localStorage.removeItem(keyOf(id))}catch{/* rien à faire */}return false}
  setTesting(false);return true;
}
export function deleteHero(id){
  if(roster.ids.length<2||!roster.ids.includes(id))return false;
  const ids=roster.ids.filter(n=>n!==id);roster={...roster,ids,active:roster.active===id?ids[0]:roster.active};
  if(!saveRoster())return false;
  try{localStorage.removeItem(keyOf(id));localStorage.removeItem(keyOf(id)+'-essai')}catch{/* déjà retiré de la liste */}
  return true;
}

// Le mode test a sa propre sauvegarde, par héros ; le vrai personnage n'est lu que pour être copié.
let testing=read(TEST_FLAG)==='1';
export const isTesting=()=>testing;
const realKey=()=>keyOf(roster.active),testKey=()=>realKey()+'-essai',slot=()=>testing?testKey():realKey();
export function setTesting(on){testing=on;try{localStorage.setItem(TEST_FLAG,on?'1':'0');if(on&&!localStorage.getItem(testKey()))copyRealCharacter()}catch{/* sauvegarde indisponible */}}
export function copyRealCharacter(){try{const real=localStorage.getItem(realKey());if(real)localStorage.setItem(testKey(),real);else localStorage.removeItem(testKey())}catch{/* sauvegarde indisponible */}}
export function loadCharacter(){
  try{
    const current=localStorage.getItem(slot());if(current)return normalize(JSON.parse(current));
    const old=testing||roster.active!==1?null:localStorage.getItem(OLD_SAVE_KEY);if(old){const legacy=JSON.parse(old);const c=freshCharacter();c.level=legacy.level||1;c.xp=legacy.xp||0;c.gold=legacy.gold||0;c.potions=legacy.potions??2;c.baseDamage=Math.max(18,(legacy.damage||18)-((c.level-1)*2));c.baseHp=Math.max(100,(legacy.maxHp||100)-((c.level-1)*12));Object.assign(c,freshBuild(c.level));saveCharacter(c);return normalize(c);}
  }catch(error){console.warn('Sauvegarde illisible : mise de côté.',error);try{localStorage.setItem(slot()+'-illisible',localStorage.getItem(slot()))}catch{/* rien à faire */}}
  return normalize(freshCharacter());
}
function normalize(c){c=migrate({...c});const base=freshCharacter();const build=c.attributes&&c.skills?{}:freshBuild(c.level||1);return {...base,...c,...build,deeds:c.deeds&&typeof c.deeds==='object'?c.deeds:{},inventory:Array.isArray(c.inventory)?Array.from({length:Math.min(BAG_MAX,Math.max(BAG_SIZE,c.inventory.length))},(_,i)=>c.inventory[i]||null):base.inventory,stash:Array.from({length:STASH_SIZE},(_,i)=>c.stash?.[i]||null),stock:Array.isArray(c.stock)?c.stock:null,quest:{...base.quest,...c.quest},sides:{...c.sides},missed:c.missed||[],boons:{...c.boons},trophies:c.trophies||[],names:c.names||[],acts:c.acts||[],found:Array.isArray(c.found)?c.found:[],equipment:{...base.equipment,...c.equipment}}}
export function saveCharacter(character){try{localStorage.setItem(slot(),JSON.stringify(character));return true}catch(error){console.error('Échec de sauvegarde',error);return false}}
