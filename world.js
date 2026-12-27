import {ITEM_TEMPLATES} from './data.js';
let seed=1;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
export function createWorld(level=1){
  seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;
  const enemies=[];for(let i=0;i<10;i++){const a=random()*Math.PI*2,r=155+random()*330;const hp=34+level*5;enemies.push({id:i,x:Math.cos(a)*r,y:Math.sin(a)*r,hp,maxHp:hp,alive:true,type:random()<.28?'charognard':'squelette',speed:14+random()*9,cooldown:random()})}
  const scenery=[];for(let i=0;i<55;i++){const a=random()*Math.PI*2,r=80+random()*620;scenery.push({x:Math.cos(a)*r,y:Math.sin(a)*r,type:random()<.55?'rock':'deadTree'})}
  return {seed,enemies,scenery,loot:[],elapsed:0};
}
export function createDrop(x,y){
  const roll=random();if(roll<.58)return {x,y,kind:'gold',amount:5+Math.floor(random()*18),taken:false};
  if(roll<.76)return {x,y,kind:'potion',taken:false};
  const template=ITEM_TEMPLATES[Math.floor(random()*ITEM_TEMPLATES.length)];
  return {x,y,kind:'item',taken:false,item:{...template,id:`${Date.now()}-${Math.floor(random()*1e6)}`}};
}
export function spawnEnemy(world,level){const a=random()*Math.PI*2,r=330+random()*120,hp=34+level*5;world.enemies.push({id:Date.now()+Math.random(),x:Math.cos(a)*r,y:Math.sin(a)*r,hp,maxHp:hp,alive:true,type:random()<.28?'charognard':'squelette',speed:14+random()*9,cooldown:1});}
