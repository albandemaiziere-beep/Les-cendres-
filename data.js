export const SAVE_KEY = 'les-cendres-character-v02';
export const OLD_SAVE_KEY = 'les-cendres-character-v01';
export const ITEM_TEMPLATES = [
  {name:'Hache ébréchée',type:'weapon',quality:'normal',damage:4,weight:1},
  {name:'Gourdin du veilleur',type:'weapon',quality:'magique',damage:7,weight:1},
  {name:'Manteau rapiécé',type:'armor',quality:'normal',defense:3,weight:1},
  {name:'Cuirasse des cendres',type:'armor',quality:'rare',defense:6,weight:1}
];
export function freshCharacter(){return {level:1,xp:0,gold:0,potions:2,baseDamage:18,baseHp:100,inventory:Array(10).fill(null),equipment:{weapon:null,armor:null}}}
export function xpToNext(level){return 100+level*55}
