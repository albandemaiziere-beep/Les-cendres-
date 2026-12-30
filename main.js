import { xpToNext, derive, appearance, setBoost, BAG_MAX } from './data.js';
import { STAT_LABELS, TYPE_LABELS, SLOTS, CLASS_LABELS, uniquesFor, ownerOf, setLootClass, baseOf, rollItem, makeUnique, piecesFor, rollPiece, setSeen, wearableAt, PIECES } from './items.js';
import { CHAPTERS, FIRES, LOGBOOK, NAMES, PEOPLE, QUESTS, PAGES, SHARDS, TALK } from './story.js';
import { accept, advance, allSides, chapterOf, chaptersDone, current, drawContract, finish, forGiver, known, markOf, passed, questOf, running, sidesOf, stateOf, tracked } from './quetes.js';
import { createAdventure, zoneKey } from './aventure.js';
import { MAX_TEMPER, TEMPER_COST, IMPRINT_COST, UNLOCK, meltValue, recastCost, temperGain, temper, recast, imprint, FUSION, fusionOdds, fuse } from './forge.js';
import { unlock, play, setTheme, setVolume, volume } from './audio.js';
import { SKILLS, attributesOf, MAX_RANK, POINTS_PER_LEVEL, skillAt, lockReason, learn, freshBuild } from './skills.js';
import { loadCharacter, saveCharacter, isTesting, setTesting, copyRealCharacter, heroes, selectHero, createHero, deleteHero, MAX_HEROES } from './persistence.js';
import { CLASSES, classOf } from './classes.js';
import { cheats, sections } from './essai.js';
import { adviseBuild } from './conseil.js';
import { createGlass } from './verre.js';
import { SEATS, lateScene, moodOf, owesTalk, vowOf } from './choix.js';
import { BOSS_WORDS, REACTIONS, chatter, epilogue, isaureName, linesFor, makePeace } from './isaure.js';
import { load, loadAll } from './sprites.js';
import { FAMILIES, FURNACE, LEGENDS, TRAITS, HARD, makeEnemy, setHard } from './monsters.js';
import { createDungeon } from './dungeon.js';
import { DASH, LINE, aimAt, nearest, pickFocus, zoneOf } from './visee.js';
import { isFloor, isVisible, isSeen, updateVision, pathDirection } from './grid.js';
import { createWorld, createCoast, createIsle, dropLoot, openChest, spawnEnemy, moveActor, separate, steer } from './world.js';
import { SETS, DUOS, bonusTexts, duosWorn, piecesWorn } from './panoplies.js';
import { createCamp, rollStock, buyPrice, sellPrice, POTION_PRICE, DEATH_GOLD_LOSS, BAG_STEP, BAG_PRICES, ARRIVAL, CAMP_BREACH, CRUCIBLE } from './camp.js';
import { decorate } from './lumiere.js';
import { worldToScreen, screenToWorldDirection, render } from './renderer.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const HINT = 'Touchez un ennemi pour l’attaquer.';
const REACH = 42;
const LETTER_DISCOUNT = 0.75; // Odrane, si elle connaît la vérité
const EASY_DAMAGE = 0.7; // mode facile : les ennemis frappent 30 % moins fort
const STRIDE = 98; // distance parcourue en deux foulées
const POTION_DELAY = 6;

let W = 0, H = 0;
let character = loadCharacter();
let world = null, player = null, target = null, lootTarget = null;
let keys = {}, last = 0, attackTimer = 0, spawnTimer = 0, toast = 0, selected = null;
let camp = null, field = null, expedition = [], placeTarget = null, travel = null, afterDeath = null, trade = null;
let potionWait = 0;
let chosen = null, focus = null, armed = 0, held = null, zoneTimer = 0; // visée : voir visee.js
setLootClass(character.class); setSeen(() => character.found);
let queued = null, chosenSkill = classOf(character).first, cooldowns = {};
let prey = null; // ce que poursuit le monstre en train de réfléchir : le héros, ou un Reflet
const stick = { x: 0, y: 0, active: false };

// Qualité graphique : « auto » passe en léger si l'appareil peine.
const QUALITY_STORE = 'les-cendres-image-v1';
let graphics = 'auto', quality = 1, slow = 0, frames = 0, frameSum = 0;
try { graphics = localStorage.getItem(QUALITY_STORE) || 'auto'; } catch { /* réglage par défaut */ }
quality = graphics === 'leger' ? 0 : 1;
function setGraphics(mode) {
  graphics = mode; quality = mode === 'leger' ? 0 : 1; slow = 0; sharp = true;
  try { localStorage.setItem(QUALITY_STORE, mode); } catch { /* réglage non conservé */ }
  resize(); for (const b of document.querySelectorAll('[data-image]')) b.classList.toggle('on', b.dataset.image === mode);
}
let sharp = true, planAt = null, planAge = 0;
function watchSpeed(ms) {
  if (graphics !== 'auto' || !quality || ms > 250) return;
  frameSum += ms; if (++frames < 90) return;
  const mean = frameSum / frames; slow = mean > 27 ? slow + 1 : 0; frames = frameSum = 0;
  if (mean > 19 && sharp) { sharp = false; slow = 0; resize(); return; } // d'abord une image un peu moins fine, éclairage intact
  if (slow >= 2) { quality = 0; resize(); say('Graphismes allégés pour rester fluide. À changer dans les réglages.'); }
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, quality ? (sharp ? 2 : 1.6) : 1.4);
  planAt = null;
  W = innerWidth; H = innerHeight;
  canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();
// Position de la carte du donjon, sous le panneau du héros.
// Mesurée une fois par seconde : lire la page à chaque image oblige l'iPhone à refaire sa mise en page.
function mapSpot() {
  if (planAt && ++planAge < 60) return planAt;
  const r = document.querySelector('.top .panel').getBoundingClientRect(); planAge = 0;
  return planAt = { x: r.left, y: r.bottom + (H > W ? 58 : 10) };
}
// N'écrit dans la page que si la valeur a changé.
const shown = new Map();
function put(key, value, write) { if (shown.get(key) !== value) { shown.set(key, value); write(value); } }

const persist = () => saveCharacter(character);
const paused = () => ['inventoryOverlay', 'heroOverlay', 'tradeOverlay', 'soundOverlay', 'talkOverlay', 'journalOverlay', 'forgeOverlay', 'travelOverlay', 'testOverlay', 'rosterOverlay', 'actOverlay'].some(id => !$(id).classList.contains('hidden'));
function say(text) { shown.delete('message'); $('message').textContent = text; toast = 2.7; }
// Joue un son à l'endroit où il se produit, par rapport au héros.
function sound(name, o = null, options = {}) {
  const at = o && player ? { x: (o.x - o.y - player.x + player.y) * 0.72, y: (o.x + o.y - player.x - player.y) * 0.36 } : null;
  play(name, { at, ...options });
}
const HIT_SOUND = { squelette: 'impactOs', charognard: 'impactLaine', souffleur: 'impactFonte', gangue: 'impactRoche', sonneuse: 'impactTissu', fondeur: 'impactFonte', noye: 'impactTissu', harponneur: 'impactTissu', crabe: 'impactCoque', pleureuse: 'impactTissu', gardienne: 'impactFonte', naufrageur: 'impactTissu', cormoran: 'impactPlume', maree: 'impactVase', eteigneur: 'impactFonte' };
const DEATH_SOUND = { squelette: 'mortSquelette', charognard: 'mortCharognard', souffleur: 'mortSouffleur', gangue: 'mortGangue', sonneuse: 'mortSonneuse', fondeur: 'mortFondeur', noye: 'mortNoye', harponneur: 'mortNoye', crabe: 'mortCrabe', pleureuse: 'mortPleureuse', gardienne: 'mortGardienne', naufrageur: 'mortNaufrageur', cormoran: 'mortCormoran', maree: 'mortMaree', eteigneur: 'mortEteigneur' };
const IDLE_SOUND = { squelette: 'cliquetis', charognard: 'belement', souffleur: 'ronflement', gangue: 'grondement', sonneuse: 'murmure', noye: 'gargouillis', harponneur: 'gargouillis', crabe: 'pinces', pleureuse: 'plainte', naufrageur: 'sifflet', cormoran: 'cri', maree: 'bouillon' };
function updateTheme() { setTheme(world.camp ? 'camp' : world.boss?.alive && world.boss.awake ? 'boss' : world.region === 'ile' ? (world.grid ? 'phare' : 'ile') : world.region === 'cote' ? (world.grid ? 'cale' : 'greve') : world.grid ? 'donjon' : 'landes'); }
function floatText(x, y, text, color, big = false) { world.effects.push({ x, y, text, color, big, age: 0 }); }

/* ---------- Voyages ---------- */
function startGame() {
  unlock();
  const d = derive(character);
  player = { x: 0, y: 0, hp: d.maxHp, mana: d.maxMana, dir: { x: 1, y: 0 }, dash: null, pull: null, slow: 0, free: 0, echo: 0, wind: 0, heal: 0, healRate: 0, swing: 0, flash: 0, step: 0, swingTime: 0.3, moving: false, dying: 0, look: appearance(character) };
  camp = createCamp(); field = null; expedition = []; cooldowns = {}; glass.reset(); adventure.reset(); setHard(character.hard);
  if (!character.stock) { character.stock = rollStock(character.level); persist(); }
  $('menu').classList.add('hidden');
  enterCamp('Touchez la route pour partir en expédition.');
}

function enter(next, x, y) {
  world = next; world.corpses ||= []; decorate(world);
  Object.assign(player, { x, y, dash: null, pull: null, slow: 0, echo: 0 }); world.fires = []; glass.clear(world);
  target = lootTarget = placeTarget = queued = chosen = focus = held = null; attackTimer = spawnTimer = 0;
  world.waves = []; world.rings = []; world.shots = []; world.hazards = []; world.effects = [];
  $('zone').textContent = world.name;
  $('returnBtn').classList.toggle('hidden', !!world.camp);
  updateVision(world, player, true); standing = passageUnder();
  adventure.stage(); ensureQuarry(); updateHud(); updateTheme();
  world.reveal = character.choices.brune === 'veille';
}

// Un passage se prend aussi en marchant dedans, mais jamais celui sur lequel on vient d'arriver.
const PASSAGES = new Set(['up', 'down', 'breach', 'gate']);
let standing = null;
const passageUnder = (extra = 0) => world.places.find(p => PASSAGES.has(p.kind) && !(p.opening > 0) && Math.hypot(p.x - player.x, p.y - player.y) < p.radius + 20 + extra) || null;
function crossPassage() {
  const at = passageUnder(standing ? 10 : 0);
  if (at && at !== standing && !travel) { standing = at; placeTarget = null; interact(at); } else if (!at) standing = null;
}

// Une quête en cours trouve toujours de quoi être menée à bien, même dans un lieu déjà nettoyé.
const QUARRY = { brisant: ['naufrageur', 'ile', false], ringer: ['sonneuse', 'landes', true], weeper: ['pleureuse', 'cote'], sheep: ['charognard', 'landes', false], coast: ['noye', 'cote'], kill: ['squelette', 'landes', false] };
function ensureQuarry() {
  if (world.camp) return;
  const zone = zoneKey(world), place = zone.startsWith('fonderie') ? 'fonderie' : zone;
  for (const { q, s } of running(character)) stock(QUARRY[q.event], q.need - s.count, e => q.event === 'kill' || q.event === 'coast' || e.type === QUARRY[q.event]?.[0]);
  const k = character.contract; // un contrat trouve lui aussi son gibier
  if (k?.event === 'hunt' && HUNT_PLACE[k.type] === place) stock([k.type, world.region || 'landes', undefined], Math.min(6, k.need - k.count), e => e.type === k.type);
}
const HUNT_PLACE = { squelette: 'landes', charognard: 'landes', souffleur: 'fonderie', gangue: 'fonderie', sonneuse: 'fonderie', noye: 'greve', harponneur: 'greve', crabe: 'greve', naufrageur: 'ile', cormoran: 'ile', maree: 'ile' };
function stock(rule, need, matches) {
  if (!rule || (world.region || 'landes') !== rule[1] || (rule[2] !== undefined && !!world.grid !== rule[2])) return;
  let missing = need - world.enemies.filter(e => e.alive && !e.minion && matches(e)).length;
  for (let tries = 0; missing > 0 && tries < 400; tries++) {
    const a = Math.random() * 6.283, d = 330 + Math.random() * 500, x = world.grid ? Math.random() * world.size * 64 : player.x + Math.cos(a) * d, y = world.grid ? Math.random() * world.size * 64 : player.y + Math.sin(a) * d;
    if (Math.hypot(x - player.x, y - player.y) < 300) continue;
    if (world.grid ? ![[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]].every(([i, j]) => isFloor(world, x + i, y + j)) : Math.hypot(x, y) > world.radius - 60) continue;
    world.enemies.push(makeEnemy(rule[0], x, y, character.level + (rule[1] === 'ile' ? 3 : rule[1] === 'cote' ? 2 : 0), Math.random)); load(rule[0]); missing--;
  }
}

function enterCamp(text) {
  const brought = world && !world.camp && adventure.leave(), d = derive(character);
  Object.assign(player, { hp: d.maxHp, mana: d.maxMana, heal: 0, dying: 0 });
  camp.places = camp.places.filter(p => p.kind !== 'breach');
  if (field) camp.places.push({ kind: 'breach', name: 'Retour à l’expédition', ...CAMP_BREACH, radius: 0 });
  declined = false; adventure.reset(); enter(camp, ARRIVAL.x, ARRIVAL.y); refreshCamp(); say(brought ? 'Grisou trotte jusqu’à sa place, l’air de rien. Allez voir Tibalt.' : text);
}

const COAST_SHEETS = ['greve', 'mer', 'planches', 'noye', 'harponneur', 'crabe', 'pleureuse'];
const ISLE_SHEETS = ['ecueil', 'mer', 'naufrageur', 'cormoran', 'maree', 'noye', 'harponneur', 'pleureuse', 'perrin'];
const coastOpen = () => passed(character, 'coulee');
const isleOpen = () => passed(character, 'bronze') && (character.quest.index > QUESTS.findIndex(q => q.id === 'mousse') || character.quest.state !== 'offer');
// Départ du camp : la route se divise à mesure que l'histoire avance.
function openTravel() {
  if (!coastOpen() && !character.bossKills) { play('passage'); travel = () => newExpedition(); return; }
  const go = (id, dest) => { $(id).onclick = () => { hide('travelOverlay'); play('passage'); travel = () => newExpedition(dest); }; };
  go('goLandes', 'landes'); go('goFonderie', 'fonderie'); go('goCote', 'cote'); go('goIle', 'ile');
  $('goFonderie').disabled = !character.bossKills; $('goCote').disabled = !coastOpen(); $('goIle').disabled = !isleOpen();
  stopStick(); keys = {}; show('travelOverlay');
}

function newExpedition(dest = 'landes') {
  loadAll(['decor2', ...(dest === 'cote' ? COAST_SHEETS : dest === 'ile' ? ISLE_SHEETS : [])]);
  expedition = [dest === 'cote' ? createCoast(character.level) : dest === 'ile' ? createIsle(character.level) : createWorld(character.level)]; field = expedition[0];
  if (dest === 'cote' && isleOpen()) { const b = { x: Math.cos(0.6) * 720, y: Math.sin(0.6) * 720 }; field.places.push({ kind: 'boat', name: 'Barque vers l’île du Phare noir', art: 'barque', tall: 40, radius: 22, ...b }); }
  character.stock = rollStock(character.level); persist();
  const at = field.start || { x: 0, y: 0 };
  enter(field, at.x, at.y); say(dest === 'ile' ? adventure.towerOpen() ? 'La barque racle les rochers. Au-dessus de vous, le phare ne brille pas.' : 'Un enfant appelle à l’aide, du côté des naufrageurs. C’est peut-être lui qui a la clé du phare.' : dest === 'cote' ? 'Le vent sent le sel. La flèche mène à la cale.' : 'Les landes ont changé. La flèche mène à la Fonderie.');
  if (dest === 'fonderie') changeDepth(1);
}

// Passe d'un niveau de l'expédition à l'autre : 0 = landes, puis la Fonderie.
function changeDepth(step) {
  const depth = (world.depth || 0) + step;
  const region = world.region || 'landes';
  if (region === 'ile') loadAll(['carreaux', 'eteigneur']); else if (depth === 1) load(region === 'cote' ? 'gardienne' : 'fondeur');
  expedition[depth] ||= createDungeon(depth, character.level + (region === 'ile' ? 3 : region === 'cote' ? 2 : 0), character.pages, Math.random, region);
  const next = expedition[depth], stairs = next.places.find(p => p.kind === (step > 0 ? 'up' : 'down'));
  play('passage'); field = next; enter(next, stairs.x + 40, stairs.y + 40);
  say(next.boss?.alive ? region === 'ile' ? 'Il fait noir comme sous une pierre. Quelqu’un respire.' : region === 'cote' ? 'Quelque part dans la cale, une lampe grésille.' : 'Une chaleur lourde monte du creuset…' : next.name);
}

const dropBreach = () => { for (const w of expedition) if (w) w.places = w.places.filter(p => p.kind !== 'breach'); };
function addBreach(x, y, opening) {
  dropBreach();
  const breach = { kind: 'breach', name: 'Vers le camp', x, y, radius: 0, opening };
  world.places.push(breach); field = world; return breach;
}

// La brèche s'ouvre sous les pieds du héros, qui la prend s'il ne bouge pas.
function openBreach() {
  if (!world || world.camp || paused() || player.dying > 0) return;
  placeTarget = addBreach(player.x, player.y, 2); target = lootTarget = queued = null;
  standing = placeTarget; play('breche'); say('La brèche s’ouvre… restez près d’elle.');
}

function interact(place) {
  if (adventure.interact(place)) return;
  if (place.kind === 'merchant') { if (markOf(character, 'odrane') || handable()) talkTo('odrane'); else openTrade('shop'); }
  else if (place.kind === 'stash') openTrade('stash');
  else if (place.kind === 'npc') talkTo(place.who);
  else if (place.kind === 'pet') { sound('belement', place, { rate: 1.25 }); say('Grisou vous regarde avec beaucoup de politesse.'); }
  else if (place.kind === 'crucible') openForge();
  else if (place.kind === 'page') readPage(place);
  else if (place.kind === 'gate') openTravel();
  else if (place.kind === 'buoy') ringBuoy(place)
  else if (place.kind === 'boat') { play('vague'); travel = () => newExpedition('ile'); }
  else if (place.kind === 'down' && place.art === 'phare' && !adventure.towerOpen()) { sound('impactFonte', place, { rate: 0.7 }); adventure.seekKey(); say('Porte fermée à clé. Perrin, le mousse, a la clé : les naufrageurs le retiennent dans leur camp. Suivez la flèche, délivrez-le et ramenez-le ici.'); toast = 7; }
  else if (place.kind === 'down') travel = () => changeDepth(1);
  else if (place.kind === 'up') travel = () => changeDepth(-1);
  else if (place.kind === 'chest') { if (!place.opened) { progress('chest'); openChest(world, place, character.level, derive(character).find); if (place.rich) for (let i = 0; i < 3; i++) world.loot.push({ x: place.x + 40 - i * 34, y: place.y + 48, kind: 'item', item: rollItem(character.level + 3, Math.random, i ? 1 : 5) }); sound('coffre', place); say('Le coffre cède.'); } }
  else if (world.camp) travel = () => {
    play('passage');
    const { x, y } = field.places.find(p => p.kind === 'breach') || field.places.find(p => p.kind === 'up') || field.start || { x: 0, y: 0 }; dropBreach();
    enter(field, x, y); say('La brèche se referme derrière vous.');
  };
  else travel = () => { play('passage'); enterCamp('Vous êtes au camp. La brèche vous attend.'); };
}

/* ---------- Mode test ---------- */
let speedSum = 0, speedCount = 0, speedWorst = 0;
function showSpeed(ms) {
  $('speed').classList.toggle('hidden', !cheats.speed);
  if (!cheats.speed || ms > 1000) return;
  speedSum += ms; speedCount++; speedWorst = Math.max(speedWorst, ms);
  if (speedSum < 500) return;
  $('speed').textContent = `${Math.round(1000 * speedCount / speedSum)} images/s · pire ${Math.round(speedWorst)} ms · ${quality ? 'élevés' : 'légers'}`;
  speedSum = speedCount = speedWorst = 0;
}
function testGo(place) {
  if (place === 'camp') { if (!world.camp) addBreach(player.x, player.y, 0); enterCamp('Retour au camp.'); return; }
  const coast = ['greve', 'bouee', 'cale', 'maelys'].includes(place), isle = ['ile', 'phare', 'corvin'].includes(place);
  newExpedition(isle ? 'ile' : coast ? 'cote' : place === 'landes' ? 'landes' : 'fonderie');
  if (place === 'phare' || place === 'corvin') changeDepth(1);
  if (place === 'corvin') { changeDepth(1); changeDepth(1); }
  if (place === 'orvain' || place === 'cale' || place === 'maelys') changeDepth(1);
  const beside = (o, gap) => { player.x = o.x + gap; player.y = o.y + gap; moveActor(world, player, 0, 0, 9); updateVision(world, player, true); };
  if (place === 'orvain' || place === 'maelys' || place === 'corvin') beside(world.boss, 105);
  if (place === 'bouee') { const buoy = world.places.find(p => p.kind === 'buoy'); world.enemies = world.enemies.filter(e => Math.hypot(e.x - buoy.x, e.y - buoy.y) > 330); beside(buoy, 45); }
}
const testApi = {
  character: () => character, go: testGo,
  give: item => { const kept = character.inventory.includes(null); if (kept) { character.inventory[character.inventory.indexOf(null)] = item; return `${item.name} est dans le sac.`; } return 'Sac plein.'; },
  levels: n => { for (let i = 0; i < n; i++) gainXp(xpToNext(character.level) - character.xp); return `Niveau ${character.level}.`; },
  heal: () => { const d = derive(character); player.hp = d.maxHp; player.mana = d.maxMana; cooldowns = {}; },
  rage: () => glass.enrage(),
  spawn: (type, champion = false) => {
    if (world.camp) return say('Pas de monstres au camp.');
    const e = makeEnemy(type, player.x, player.y, character.level, Math.random, champion), a = Math.random() * Math.PI * 2;
    moveActor(world, e, Math.cos(a) * 60, Math.sin(a) * 60, e.radius); moveActor(world, e, Math.cos(a) * 45, Math.sin(a) * 45, e.radius);
    e.awake = true; e.stun = 0.6; load(type); world.enemies.push(e);
  }
};
let testTab = 0;
function renderTest(note = '') {
  const box = $('testBody'), tabs = document.createElement('div'), row = document.createElement('div'), all = sections(testApi);
  $('testNote').textContent = note || 'Copie de votre héros : rien ici ne touche à votre vraie partie.';
  tabs.className = 'tabs'; row.className = 'tools';
  all.forEach(([title], i) => { const t = document.createElement('button'); t.className = 'ui-btn' + (i === testTab ? ' on' : ''); t.textContent = title.split(' ')[0] === 'Quête' || i === 2 ? 'Quêtes' : title; t.onclick = () => { testTab = i; renderTest(); }; tabs.append(t); });
  const [title, buttons] = all[testTab], head = document.createElement('div'); head.className = 'section-label'; head.textContent = title;
  for (const b of buttons) {
    const button = document.createElement('button'); button.className = 'ui-btn' + (b.on ? ' on' : ''); button.textContent = b.label;
    button.onclick = () => { const text = b.run(); persist(); updateHud(); updateQuest(); if (b.keep) renderTest(typeof text === 'string' ? text : ''); else hide('testOverlay'); };
    row.append(button);
  }
  box.replaceChildren(tabs, head, row);
}
function openTest() { if (!world) return; stopStick(); keys = {}; renderTest(); show('testOverlay'); }
function syncMode() {
  const mode = character.hard ? '2' : character.easy ? '1' : '0', open = character.acts.length > 0 || isTesting();
  for (const b of document.querySelectorAll('[data-easy]')) { b.classList.toggle('on', b.dataset.easy === mode); if (b.dataset.easy === '2') { b.disabled = !open; b.textContent = open ? 'Difficile' : 'Difficile (après l’acte I)'; } }
  $('testToggle').textContent = $('menuTest').textContent = isTesting() ? 'Quitter le mode test' : 'Mode test'; $('testToggle').classList.toggle('on', isTesting());
}
function switchCharacter() { // recharge le bon personnage, puis revient au camp
  character = loadCharacter(); setLootClass(character.class); chosenSkill = classOf(character).first; selected = null;
  $('testBtn').classList.toggle('hidden', !isTesting()); $('speed').classList.add('hidden');
  syncMode();
  updateSlots(); if (world) startGame(); else updateHud();
  updateQuest();
}

/* ---------- Choix du héros ---------- */
let newClass = 'barbare', deleting = null;
function openRoster() { if (world) persist(); hide('soundOverlay'); stopStick(); keys = {}; deleting = null; $('newName').value = ''; renderRoster(); show('rosterOverlay'); }
function playHero() { hide('rosterOverlay'); switchCharacter(); if (!world) startGame(); }
function renderRoster(note = '') {
  const list = heroes(), box = $('rosterList'); box.replaceChildren(); $('rosterNote').textContent = note;
  const el = (tag, text, cls = '') => { const n = document.createElement(tag); n.textContent = text; n.className = cls; return n; };
  for (const h of list) {
    const row = el('div', '', 'hero-row' + (h.active ? ' on' : '')), text = el('div', ''), label = CLASSES[h.class]?.label || CLASSES.barbare.label;
    text.append(el('strong', h.name || label), el('div', `${h.name ? `${label} · ` : ''}Niveau ${h.level} · ${h.gold} or · acte I : ${h.quest} quête${h.quest > 1 ? 's' : ''} sur ${CHAPTERS.length}${h.hard ? ' · Difficile' : ''}`, 'sub'));
    const play = el('button', 'Jouer', 'ui-btn'); play.onclick = () => { selectHero(h.id); playHero(); };
    row.append(text, play);
    if (list.length > 1) { // deux appuis pour supprimer
      const sure = deleting === h.id, del = el('button', sure ? 'Supprimer pour toujours' : 'Supprimer', 'ui-btn' + (sure ? ' danger' : ''));
      del.onclick = () => {
        if (!sure) { deleting = h.id; renderRoster(`${h.name || label}, niveau ${h.level} : appuyez encore pour supprimer ce héros et tout ce qu’il porte.`); return; }
        deleting = null; const current = h.active, done = deleteHero(h.id);
        if (done && current) { setTesting(false); switchCharacter(); }
        renderRoster(done ? 'Héros supprimé.' : 'Suppression impossible.');
      };
      row.append(del);
    }
    box.append(row);
  }
  const full = list.length >= MAX_HEROES, picks = $('classList'); picks.replaceChildren();
  for (const [id, c] of Object.entries(CLASSES)) {
    const b = el('button', '', 'ui-btn class-pick' + (id === newClass ? ' on' : '')); b.append(el('strong', c.label), el('div', c.text, 'sub'));
    b.disabled = !c.ready; b.onclick = () => { newClass = id; deleting = null; renderRoster(); }; picks.append(b);
  }
  $('createHero').disabled = $('newName').disabled = full; $('createHero').textContent = full ? `${MAX_HEROES} héros au maximum` : 'Créer et jouer';
}

/* ---------- La bouée-cloche : trois vagues, puis un coffre ---------- */
function ringBuoy(place) {
  sound('cloche', place, { rate: 0.8 });
  if (place.rung) { say('La bouée-cloche s’est tue.'); return; }
  if (world.event) { say('Finissez d’abord ce combat.'); return; }
  place.rung = true; place.name = 'Bouée-cloche, muette'; adventure.ringBuoy(place, BUOY_WAVES); say('La mer répond ! Battez trois vagues de noyés pour gagner un coffre.');
}
const BUOY_WAVES = [['noye', 'noye', 'noye', 'harponneur'], ['crabe', 'crabe', 'pleureuse', 'harponneur'], ['noye', 'noye', 'crabe', 'pleureuse', 'harponneur', 'noye']];

/* ---------- Quêtes et dialogues ---------- */
const show = id => $(id).classList.remove('hidden'), hide = id => $(id).classList.add('hidden');

// Tout ce qui est accompli est retenu, même avant qu'un habitant ne le demande.
const PAST = { boss: () => character.bossKills, keeper: () => character.keeperKills, snuffer: () => character.snufferKills, page: () => character.pages, trophy: () => character.trophies.filter(t => /^(Ragoûtant|Dame Fêlure|Vieux-Ressac)/.test(t)).length,
  temper: () => [...character.inventory, ...Object.values(character.equipment)].some(i => i?.temper) ? 1 : 0 };
// Ce qu'il faut chercher sur place une fois la quête acceptée ne compte pas d'avance.
const already = q => q.id === 'mousse' ? character.towerKey ? 1 : 0 : q.put || q.wants ? 0 : Math.max(character.deeds[q.event] || 0, PAST[q.event]?.() || 0);
const firstName = who => PEOPLE[who].name.split(',')[0];
function progress(event, amount = 1, what = null) {
  character.deeds[event] = (character.deeds[event] || 0) + amount;
  for (const { q } of running(character)) if (q.event === event) {
    const s = advance(character, q, amount);
    if (s.state === 'ready') { play('quete'); say(`${q.title} : retournez voir ${firstName(q.giver)}.`); }
    else if (stateOf(character, q) !== character.quest || character.track) say(`${q.goal} : ${s.count} / ${q.need}`);
  }
  const k = character.contract;
  if (k && k.count < k.need && k.event === event && (!k.type || k.type === what)) {
    if (++k.count >= k.need) { play('quete'); say('Contrat rempli : passez voir Odrane.'); }
  }
  persist(); updateQuest();
}
const lineOf = ({ q, s }) => s.state === 'offer' ? `Parlez à ${firstName(q.giver)}` : s.state === 'ready' ? `Retournez voir ${firstName(q.giver)}` : q.need > 1 ? `${q.goal} : ${s.count} / ${q.need}` : q.goal;
function questLine() { const t = tracked(character); return t ? lineOf(t) : 'Journal'; }
function updateQuest() { $('questText').textContent = questLine(); refreshCamp(); if (world && !world.camp) adventure.aim(); }
function refreshCamp() {
  if (!camp) return;
  const mood = moodOf(character); camp.cold = mood === 'froid'; camp.beacon = character.acts.includes(1);
  for (const p of camp.places) if (SEATS[p.who]) [p.x, p.y] = SEATS[p.who][mood] || SEATS[p.who][''];
  for (const p of camp.places) if (p.kind === 'npc') p.mark = p.who === 'ilse' && owesTalk(character) ? 'ready' : markOf(character, p.who);
  const contract = character.contract, trader = camp.places.find(p => p.kind === 'merchant'); trader.mark = markOf(character, 'odrane') || (handable() || (contract && contract.count >= contract.need) ? 'ready' : null);
  const lost = running(character).some(e => e.q.id === 'grisou'), pet = camp.places.find(p => p.kind === 'pet'); // Grisou est parti se promener
  if (lost && pet) camp.places.splice(camp.places.indexOf(pet), 1); else if (!lost && !pet) camp.places.push({ kind: 'pet', name: 'Grisou', x: -66, y: -14, radius: 12 });
  if (character.crucible && !camp.places.some(p => p.kind === 'crucible')) camp.places.push({ ...CRUCIBLE });
}

// Objet du sac qui répond à une commande d'Odrane.
const WORTH = { magique: 1, rare: 2, unique: 3, essentiel: 4 };
const bagMatch = (type, least) => character.inventory.map((item, i) => [item, i]).filter(([item]) => item?.type === type && (WORTH[item.quality] || 0) >= least && item.quality !== 'essentiel').sort((a, b) => WORTH[a[0].quality] - WORTH[b[0].quality])[0]?.[1] ?? -1;
const order = () => running(character).find(e => e.q.wants)?.q;
let declined = false; // objet refusé pendant cette halte : Odrane n'insiste pas
const handable = () => { const q = order(); return !declined && !!q && bagMatch(q.wants.type, 1) >= 0; };

function talkTo(who) {
  if (who === 'ilse' && owesTalk(character)) return speak(who, lateScene(linesFor(character, questOf('coulee'), 'done')), null, 'D’accord', 'coulee');
  const [ready] = forGiver(character, who, 'ready'), [offer] = forGiver(character, who, 'offer'), wait = forGiver(character, who, 'active');
  const after = () => { if (who === 'odrane' && !paused()) openTrade('shop'); };
  if (ready) return speak(who, linesFor(character, ready.q, 'done'), () => reward(ready.q), 'Terminer', ready.q.id);
  if (who === 'odrane' && !offer && handable()) {
    const q = order(), i = bagMatch(q.wants.type, 1), item = character.inventory[i];
    return speak(who, [`Tu as ce qu’il me faut, on dirait. Tu me laisses « ${item.name} » ?`, { choice: [['Remettre l’objet', 'oui', [], `${item.name} quitte votre sac.`], ['Le garder', 'non', ['Comme tu veux. Je ne bouge pas.'], 'Vous pourrez en rapporter un autre.']] }],
      () => { if (character.choices.commande !== 'oui') { declined = true; refreshCamp(); return after(); } character.inventory[i] = null; advance(character, q, 1); persist(); speak(who, linesFor(character, q, 'done'), () => reward(q), 'Terminer', q.id); }, 'Au revoir', 'commande');
  }
  if (offer) return speak(who, linesFor(character, offer.q, 'offer'), () => {
    const q = offer.q, s = accept(character, q, already(q)); play('quete'); say(`Nouvelle quête : ${q.title}.`); persist(); updateQuest();
    if (s.state === 'ready') return speak(who, ['Attends… c’est déjà fait ? Alors tu mérites ce qui suit.', ...linesFor(character, q, 'done')], () => reward(q), 'Terminer', q.id);
    if (forGiver(character, who, 'offer').length) say(`${q.title} : c’est noté. ${firstName(who)} a encore quelque chose à vous dire.`);
  }, 'Accepter');
  if (who === 'ilse' && !current(character) && moodOf(character) === 'froid') return speak(who, makePeace(character), null, 'Au revoir', 'gardienne');
  if (wait.length && Math.random() < 0.7) return speak(who, linesFor(character, wait[Math.floor(Math.random() * wait.length)].q, 'idle'), after);
  if (who === 'ilse' && !current(character)) return speak(who, [epilogue(character, TALK.epilogue)]);
  const lines = chatter(character, who, TALK[who]); speak(who, [lines[Math.floor(Math.random() * lines.length)]], after);
}

/* ---------- Contrats d'Odrane ---------- */
const contractsOpen = () => passed(character, 'bague');
function talkContract() {
  hide('tradeOverlay'); trade = null; const k = character.contract;
  if (!k) { const next = drawContract(character); return speak('odrane', [next.text, `Paiement : ${next.gold} or, ${next.tears} larmes${next.prize ? ', et une belle pièce pour le troisième contrat' : ''}.`], () => { character.contract = next; persist(); play('quete'); say(`Contrat : ${next.goal}.`); ensureQuarry(); updateQuest(); }, 'Accepter'); }
  const at = k.event === 'hand' ? bagMatch(k.type, 2) : -1, done = k.count >= k.need || at >= 0;
  if (!done) return speak('odrane', [`${k.goal} : ${k.count} sur ${k.need}. Je ne suis pas pressée. Le client, si.`, { choice: [['Continuer', 'oui', [], 'Vous gardez ce contrat.'], ['Renoncer', 'non', ['Dommage. J’en trouverai un autre pour toi.'], 'Le contrat est abandonné, sans pénalité.']] }], () => { if (character.choices.contrat === 'non') { character.contract = null; persist(); updateQuest(); } }, 'Au revoir', 'contrat');
  const pay = () => {
    if (at >= 0) character.inventory[at] = null;
    character.gold += k.gold; character.tears += k.tears; character.contracts++; character.contract = null;
    const extra = k.prize ? give(Math.random() < 0.5 && rollPiece(character.level) || rollItem(character.level + 2, Math.random, 1, 0, { type: ['weapon', 'armor', 'helm', 'boots', 'ring', 'amulet'][Math.floor(Math.random() * 6)], quality: 'rare' })) : null;
    gainXp(Math.round(xpToNext(character.level) * 0.18)); play('vendre'); persist(); updateHud(); updateQuest(); say(`Contrat payé : ${k.gold} or, ${k.tears} larmes${extra ? `, ${extra}` : ''}.`);
  };
  speak('odrane', [at >= 0 ? `« ${character.inventory[at].name} ». Le client va pleurer de joie, ou d’autre chose. Je le prends.` : 'Propre et rapide. J’aime bien travailler avec toi. Tu ne poses pas de questions, et tu ne saignes pas sur mes tapis.'], pay, 'Être payé');
}

// topic : quête dont on garde la réponse, si le dialogue propose un choix.
function speak(who, lines, after = null, last = 'Au revoir', topic = null) {
  const queue = [...lines], next = $('talkNext'), other = $('talkLater'), close = () => hide('talkOverlay');
  stopStick(); keys = {};
  const portrait = (n, name) => { $('portrait').style.backgroundPosition = `${-n * 120}px 0`; $('speaker').textContent = name; };
  const step = () => {
    const line = queue.shift();
    if (line === undefined) { close(); after?.(); return; }
    if (line.choice) {
      const glassy = glass.active(); if (glassy) portrait(3, `${isaureName(character)}, souffleuse de verre`); else $('speaker').textContent = 'Votre réponse';
      $('speech').replaceChildren(...line.choice.map(([label, , , hint]) => { const p = document.createElement('div'), b = document.createElement('b'); p.className = 'option'; b.textContent = label; p.append(b, ` : ${hint}`); return p; }));
      next.classList.remove('on');
      line.choice.forEach(([label, key, more], i) => {
        const b = i ? other : next; b.textContent = label; b.classList.remove('hidden');
        b.disabled = true; setTimeout(() => { b.disabled = false; }, 800); // évite un choix par accident en enchaînant les répliques
        b.onclick = () => {
          if (topic) character.choices[topic] = key;
          const gift = CHOICE_BOONS[`${topic}:${key}`]; if (gift) character.boons[topic] = gift;
          persist(); updateHud(); refreshCamp(); play('quete');
          const vow = topic === 'coulee' && vowOf(character); if (vow) say(`${vow.name} : ${vow.text}.`);
          queue.unshift(...more); step();
        };
      });
      return;
    }
    const angry = line.startsWith('—! '), mine = angry || line.startsWith('— ');
    if (mine) { portrait(angry ? 4 : 3, `${isaureName(character)}, souffleuse de verre`); play('larme', { gain: 0.8 }); } else { const by = line.startsWith('@') ? line.slice(1, line.indexOf(' ')) : who; portrait(PEOPLE[by].portrait, PEOPLE[by].name); }
    $('speech').textContent = mine ? line.slice(angry ? 3 : 2) : line.startsWith('@') ? line.slice(line.indexOf(' ') + 1) : line;
    next.classList.add('on'); next.textContent = queue.length ? 'Continuer' : last; next.onclick = step;
    other.textContent = 'Plus tard'; other.onclick = close; other.classList.toggle('hidden', last !== 'Accepter');
  };
  step(); show('talkOverlay');
}

// Ce que certaines réponses apportent pour toujours.
const CHOICE_BOONS = {
  'brune:repos': { name: 'Clochette de Brune', text: '+12 vie, +1 mana par seconde', stats: { hp: 12, manaRegen: 1 } },
  'brune:veille': { name: 'Brune veille', text: '+10 défense, champions visibles sur la carte', stats: { defense: 10 } },
  'lettre:vraie': { name: 'Franchise', text: 'prix d’Odrane réduits de 25 %', stats: {} },
  'lettre:douce': { name: 'Montre de Jonas', text: '+12 % de trouvailles', stats: { find: 12 } }
};
function give(item) {
  wearableAt(item, character.level);
  const free = character.inventory.indexOf(null);
  if (wearIfFree(item)) { /* porté aussitôt */ }
  else if (free >= 0) character.inventory[free] = item;
  else camp.loot.push({ x: player.x + 26, y: player.y + 12, kind: 'item', item });
  noteFound(item); return item.name;
}
function reward(q) {
  const r = q.reward, got = [];
  if (r.gold) { character.gold += r.gold; got.push(`${r.gold} or`); }
  if (r.potions) { character.potions += r.potions; got.push(`${r.potions} potions`); }
  if (r.tears) { character.tears += r.tears; got.push(`${r.tears} larmes de fonte`); }
  if (r.skill) { character.skillPoints += r.skill; got.push('1 point de compétence'); }
  if (r.item) got.push(give(rollItem(character.level + 1, Math.random, 0, 0, { type: r.item, quality: 'rare' })));
  if (r.unique) got.push(give(makeUnique(r.unique)));
  if (r.pick) { const pool = uniquesFor().filter(u => u.min <= character.level + 2), fresh = pool.filter(u => !character.found.includes(u.name)), list = fresh.length ? fresh : pool; got.push(give(makeUnique(list[Math.floor(Math.random() * list.length)].name))); }
  if (r.crucible) { character.crucible = true; got.push('le Creuset'); }
  if (r.contracts) got.push('les contrats d’Odrane');
  if (r.boon) { character.boons[q.id] = r.boon; got.push(`${r.boon.name} (${r.boon.text})`); }
  finish(character, q); gainXp(Math.round(xpToNext(character.level) * (CHAPTERS.some(k => k.steps.includes(q.id)) ? 0.35 : 0.25)));
  play(r.unique ? 'unique' : 'niveau'); persist(); updateHud(); updateQuest(); say(`Reçu : ${got.join(', ')}.`); toast = 4;
  const k = CHAPTERS.find(o => o.steps.at(-1) === q.id);
  if (r.act) endAct(r.act); else if (k && current(character)) announce(`Quête accomplie : ${k.title}`, `Acte I, ${chaptersDone(character)} sur ${CHAPTERS.length}`);
}
// Grand titre qui passe à l'écran.
function announce(title, sub) { const box = $('banner'); box.replaceChildren(Object.assign(document.createElement('strong'), { textContent: title }), Object.assign(document.createElement('span'), { textContent: sub })); box.classList.remove('show'); void box.offsetWidth; box.classList.add('show'); }
function endAct(n) {
  if (!character.acts.includes(n)) character.acts.push(n);
  persist(); refreshCamp(); syncMode(); play('unique');
  const sides = allSides(character), done = sides.filter(q => passed(character, q.id)).length;
  $('actText').replaceChildren(...[
    'La cloche sonne. Le phare répond. Et derrière la mer, un autre feu vient de s’allumer.',
    `${heroName()}, niveau ${character.level}. Quêtes secondaires : ${done} sur ${sides.length}. Plaques de donneurs : ${character.names.length} sur ${NAMES.length}. Pages du registre : ${character.pages} sur ${PAGES.length}.`,
    'Le mode Difficile est ouvert : ennemis plus forts, champions plus nombreux, butin plus riche. Vous pouvez aussi finir vos quêtes, chasser les légendes et remplir les contrats d’Odrane.'
  ].map(t => Object.assign(document.createElement('p'), { textContent: t })));
  show('actOverlay');
}

function readPage(place) {
  if (place.opened || character.pages >= PAGES.length) return;
  place.opened = true; character.pages++; play('page'); progress('page'); persist(); openJournal(character.pages - 1);
}
function openJournal(page = null) {
  if (!world) return;
  stopStick(); keys = {};
  const box = $('journal'); box.replaceChildren();
  const add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; box.append(e); return e; };
  const entry = i => { add('strong', PAGES[i][0], 'item-rare'); add('p', PAGES[i][1]); if (glass.active()) add('p', `${isaureName(character)} : « ${REACTIONS[i]} »`, 'props'); };
  if (Array.isArray(page)) { add('div', page[0], 'sub'); add('strong', page[1][0], 'item-rare'); add('p', page[1][1]); }
  else if (page !== null) { add('div', `Registre d'Orvain, page ${page + 1} sur ${PAGES.length}`, 'sub'); entry(page); }
  else journalPages(add, entry);
  show('journalOverlay'); box.parentElement.scrollTop = 0;
}

let journalTab = 0;
function journalPages(add, entry) {
  const tabs = add('div', '', 'tabs'), names = ['Quêtes', 'Secondaires', 'Découvertes'];
  names.forEach((t, i) => { const b = document.createElement('button'); b.className = 'ui-btn' + (i === journalTab ? ' on' : ''); b.textContent = t; b.onclick = () => { journalTab = i; openJournal(); }; tabs.append(b); });
  const follow = tracked(character)?.q.id;
  const card = e => {
    const box = add('div', '', 'quest-card'), text = document.createElement('div'), put = (tag, t, cls = '') => text.append(Object.assign(document.createElement(tag), { textContent: t, className: cls }));
    put('strong', e.q.title, 'item-rare'); put('div', lineOf(e)); if (e.s.state === 'active' && e.q.idle) put('div', [linesFor(character, e.q, 'idle')].flat()[0], 'sub'); box.append(text);
    if (e.s.state !== 'offer') { const b = document.createElement('button'); b.className = 'ui-btn' + (follow === e.q.id ? ' on' : ''); b.textContent = follow === e.q.id ? 'Suivie' : 'Suivre'; b.onclick = () => { character.track = e.q.id; persist(); updateQuest(); openJournal(); }; box.append(b); }
  };
  const list = known(character);
  if (journalTab === 0) {
    const now = chapterOf(character), done = chaptersDone(character);
    add('div', `Acte I : ${done} quête${done > 1 ? 's' : ''} sur ${CHAPTERS.length}`, 'section-label');
    const main = list.find(e => e.main); if (main) card(main); // ce qu'il faut faire maintenant, tout en haut
    CHAPTERS.forEach((k, i) => {
      const all = k.steps.every(id => passed(character, id)), here = i === now && current(character);
      add('div', `${all ? '✓' : here ? '▸' : '·'} ${all || i <= now ? k.title : '…'}`, all ? 'chapter done' : here ? 'chapter now' : 'chapter');
      if (here) { for (const id of k.steps) if (passed(character, id)) add('div', `✓ ${questOf(id).title}`, 'sub step'); const left = k.steps.length - k.steps.indexOf(current(character).id) - 1; if (left) add('div', `Encore ${left} étape${left > 1 ? 's' : ''} ensuite`, 'sub step'); }
    });
    if (!current(character)) add('p', 'La cloche sonne, le phare tourne, et un autre feu répond derrière la mer. La suite viendra.');
    if (character.contract) { const k = character.contract; add('div', 'Contrat d’Odrane', 'section-label'); add('p', `${k.goal} : ${k.count} / ${k.need}. Paiement : ${k.gold} or, ${k.tears} larmes.`); }
  } else if (journalTab === 1) {
    const sides = list.filter(e => !e.main), all = allSides(character), done = all.filter(q => passed(character, q.id));
    add('div', `Quêtes secondaires accomplies : ${done.length} / ${all.length}`, 'sub');
    for (const e of [...sides.filter(e => e.s.state !== 'offer'), ...sides.filter(e => e.s.state === 'offer')]) card(e);
    if (!sides.length) add('p', 'Rien pour l’instant. L’histoire en apportera d’autres.');
    for (const q of done) add('div', `✓ ${q.title}`, 'sub step');
  } else {
    const boons = Object.values(character.boons); add('div', 'Bienfaits durables', 'section-label'); if (!boons.length) add('p', 'Certaines quêtes laissent une trace pour toujours.', 'sub'); for (const b of boons) add('div', `${b.name} : ${b.text}`, 'props');
    add('div', 'Panoplies', 'section-label');
    for (const [id, set] of Object.entries(SETS)) if (!set.class || set.class === character.class) add('div', `${set.name} (${setProgress(id)}) : ${setPieces(id).map(p => character.found.includes(p.name) ? p.name : '???').join(' · ')}`, 'props');
    add('div', `Duos découverts : ${character.duos.length} / ${DUOS.length}`, 'section-label'); add('div', 'Certains objets uniques se répondent quand on les porte ensemble.', 'sub'); for (const d of DUOS) if (character.duos.includes(d.id)) add('div', `${d.name} (${d.items.join(' et ')}) : ${d.text}`, 'props');
    const legends = Object.values(LEGENDS).flat(); add('div', `Tableau de chasse : ${character.trophies.length} / ${legends.length}`, 'section-label'); add('div', legends.map(l => character.trophies.includes(l.name) ? l.name.split(',')[0] : '???').join(' · '), 'props');
    add('div', `Contrats remplis : ${character.contracts}`, 'sub');
    add('div', `Plaques de donneurs : ${character.names.length} / ${NAMES.length}`, 'section-label'); for (const i of character.names) add('div', `${NAMES[i][0]}. ${NAMES[i][1]}`, 'props');
    if (character.lampRound && character.lampClues?.length) { add('div', 'La tournée de Corvin', 'section-label'); for (const i of character.lampClues) add('div', LOGBOOK[i](character.lampRound)[1], 'props'); }
    if (character.shards) { add('div', 'Souvenirs d’Aube', 'section-label'); for (const t of SHARDS.slice(0, character.shards)) add('div', t, 'props'); }
    add('div', `Registre d'Orvain : ${character.pages} / ${PAGES.length} pages`, 'section-label');
    for (let i = 0; i < character.pages; i++) entry(i);
    if (!character.pages) add('p', 'Aucune page retrouvée.', 'sub');
  }
}

/* ---------- Le Creuset ---------- */
let confirming = null, fusing = null;
function openForge() { fusing = null; selected = null; confirming = null; stopStick(); keys = {}; renderForge(); show('forgeOverlay'); }
function renderForge(note = '') {
  $('forgeTears').textContent = `Larmes de fonte : ${character.tears}`;
  const first = fusing !== null ? character.inventory[fusing] : null;
  if (fusing !== null && !first) fusing = null;
  const redraw = () => { confirming = null; renderForge(); };
  $('forgeWorn').replaceChildren(...SLOTS.map(key => slotButton(character.equipment[key], TYPE_LABELS[key], { where: 'worn', key }, redraw)));
  $('forgeBag').replaceChildren(...character.inventory.map((item, key) => slotButton(item, 'Vide', { where: 'bag', key }, redraw)));
  if (first) { // pendant une fusion, seuls les objets de même qualité restent disponibles
    for (const b of $('forgeWorn').children) b.disabled = true;
    [...$('forgeBag').children].forEach((b, i) => { b.disabled = i === fusing || character.inventory[i]?.quality !== first.quality; if (i === fusing) b.classList.add('selected'); });
  }
  const add = detailPanel('forgeDetails');
  const from = selected && (selected.where === 'bag' ? character.inventory : character.equipment), item = from?.[selected.key];
  if (note) add('div', note, 'item-unique');
  if (first) {
    const second = selected?.where === 'bag' && selected.key !== fusing ? character.inventory[selected.key] : null, { cost } = FUSION[first.quality];
    add('strong', titleOf(first), `item-${first.quality}`); add('div', second ? `et ${titleOf(second)}` : `Choisissez un second objet ${first.quality}.`, second ? `item-${second.quality}` : 'sub');
    for (const [q, chance] of Object.entries(fusionOdds(first.quality, character.essentialBonus))) add('div', q === first.quality ? (q === 'unique' ? `${chance} % : un des deux est rendu` : `${chance} % : un autre objet ${q}`) : `${chance} % : ${q}`, `item-${q}`);
    if (first.quality === 'unique') add('div', `Essentiel réservé à votre classe : ${CLASS_LABELS[character.class]}. Chaque échec ajoute 15 % à la tentative suivante.`, 'sub');
    add('div', 'Les deux objets sont consumés, avec leur attisage et leur empreinte.', 'sub');
    const b = add('button', `Fusionner : ${cost} larme${cost > 1 ? 's' : ''}`, 'ui-btn on'); b.disabled = !second || character.tears < cost;
    b.onclick = () => {
      const from = first.quality, made = fuse(first, second, character), better = ['normal', 'magique', 'rare', 'unique', 'essentiel'];
      character.tears -= cost; character.inventory[fusing] = made; character.inventory[selected.key] = null;
      selected = { where: 'bag', key: fusing }; fusing = null;
      noteFound(made);
      const up = better.indexOf(made.quality) > better.indexOf(from);
      play(up ? 'fusion' : 'fusionRate'); if (up && ['unique', 'essentiel'].includes(made.quality)) play('unique');
      progress('fuse'); persist(); updateHud(); renderForge(`${up ? 'La fonte a pris' : 'La fonte a refroidi trop vite'} : ${made.name}, ${made.quality}.`);
    };
    add('button', 'Annuler', 'ui-btn').onclick = () => { selected = { where: 'bag', key: fusing }; fusing = null; renderForge(); };
    return;
  }
  if (!item) {
    add('div', 'Choisissez un objet à travailler.');
    add('div', `Procédés connus : attiser, fondre, fusionner${character.bossKills >= UNLOCK.recast ? ', refondre' : ''}${character.bossKills >= UNLOCK.imprint ? ', couler une empreinte' : ''}.`, 'sub');
    if (character.bossKills < UNLOCK.imprint) add('div', 'Endormir Orvain à nouveau révélera d’autres procédés.', 'sub');
    return;
  }
  add('strong', titleOf(item), `item-${tint(item)}`); add('div', itemLines(item).join(' · '), 'props');
  // Une action qui détruit demande deux touchers.
  const action = (id, label, cost, run, destroys = false) => {
    const b = add('button', confirming === id ? 'Confirmer ?' : `${label}${cost ? ` : ${cost} larmes` : ''}`, 'ui-btn' + (confirming === id ? ' on' : ''));
    b.disabled = character.tears < cost;
    b.onclick = () => {
      if (destroys && confirming !== id) { confirming = id; return renderForge(); }
      confirming = null; character.tears -= cost; const text = run(); play('coulee');
      const d = derive(character); player.hp = Math.min(player.hp, d.maxHp); player.mana = Math.min(player.mana, d.maxMana);
      persist(); updateHud(); renderForge(text);
    };
  };
  const heat = item.temper || 0;
  if (heat < MAX_TEMPER) { const g = temperGain(item); action('temper', `Attiser (${STAT_LABELS[g.key](g.amount)})`, Math.max(1, TEMPER_COST[heat] - (vowOf(character)?.cheapTemper || 0)), () => { temper(item); progress('temper'); return `${titleOf(item)} rougeoie.`; }); }
  else add('div', 'Attisé au maximum.', 'sub');
  if (character.bossKills >= UNLOCK.recast && (item.quality === 'magique' || item.quality === 'rare')) {
    action('recast', heat ? 'Refondre (perd son attisage)' : 'Refondre ses propriétés', recastCost(item), () => { from[selected.key] = recast(item, character.level); return 'Le métal a pris une autre forme.'; }, true);
  }
  if (character.bossKills >= UNLOCK.imprint && item.quality === 'rare' && !item.imprint) {
    const sources = character.inventory.map((u, i) => [u, i]).filter(([u]) => u?.quality === 'unique' && !u.set && u.type === item.type);
    for (const [u, i] of sources) action(`imprint${i}`, `Couler l'empreinte de ${u.name}, qui sera détruit`, IMPRINT_COST, () => { imprint(item, u); character.inventory[i] = null; return `Le pouvoir de ${u.name} vit désormais ici.`; }, true);
    if (!sources.length) add('div', 'Avec un unique du même type dans le sac, vous pourriez couler son empreinte ici.', 'sub');
  }
  if (selected.where === 'bag' && FUSION[item.quality]) { const b = add('button', 'Fusionner avec…', 'ui-btn'); b.disabled = !character.inventory.some((o, i) => o && i !== selected.key && o.quality === item.quality); b.onclick = () => { fusing = selected.key; selected = null; renderForge(); }; }
  const value = meltValue(item);
  if (value && selected.where === 'bag') action('melt', `Fondre, rend ${value} larme${value > 1 ? 's' : ''}`, 0, () => { from[selected.key] = null; character.tears += value; selected = null; return `+${value} larme${value > 1 ? 's' : ''} de fonte.`; }, true);
}

/* ---------- Marchande et coffre ---------- */
function openTrade(mode) {
  trade = mode; selected = null; stopStick(); keys = {};
  renderTrade(); $('tradeOverlay').classList.remove('hidden');
}
function closeTrade() { $('tradeOverlay').classList.add('hidden'); selected = null; }

let selling = null; // objet précieux dont la vente attend une confirmation
function growBag() {
  while (character.inventory.length < BAG_MAX) { character.inventory.push(null); if (character.inventory.length % BAG_STEP === 0) break; }
  persist();
}

function renderTrade(note = '') {
  const shop = trade === 'shop', other = shop ? character.stock : character.stash;
  $('contractBtn').classList.toggle('hidden', !shop || !contractsOpen()); $('contractBtn').onclick = talkContract; $('contractBtn').classList.toggle('on', !character.contract || character.contract.count >= character.contract.need);
  $('tradeTitle').textContent = shop ? 'Odrane, chineuse' : 'Coffre';
  $('tradeGold').textContent = `${character.gold.toLocaleString('fr-FR')} or`;
  $('otherTitle').textContent = shop ? 'À vendre' : 'Au coffre';
  $('otherGrid').replaceChildren(...other.map((item, key) => slotButton(item, shop ? 'Vendu' : 'Vide', { where: 'other', key }, renderTrade)));
  $('bagTitle').textContent = `Votre sac : ${character.inventory.filter(Boolean).length} / ${character.inventory.length}`;
  $('tradeBag').replaceChildren(...character.inventory.map((item, key) => slotButton(item, 'Vide', { where: 'bag', key }, renderTrade)));

  if (selected?.where !== 'bag' || character.inventory[selected.key] !== selling) selling = null;
  const add = detailPanel('tradeDetails'), info = $('tradeDetails').firstChild;
  $('tradeBag').querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
  const from = selected && (selected.where === 'bag' ? character.inventory : other), item = from?.[selected.key];
  if (item) {
    describe(add, item);
    const mine = selected.where === 'bag', to = mine ? other : character.inventory;
    const price = shop ? (mine ? sellPrice(item) : Math.round(buyPrice(item) * (character.choices.lettre === 'vraie' ? LETTER_DISCOUNT : 1))) : 0;
    const label = !shop ? (mine ? 'Déposer' : 'Reprendre') : mine ? `Vendre ${price} or` : `Acheter ${price} or`;
    const full = !(shop && mine) && !to.includes(null), poor = shop && !mine && character.gold < price;
    if (note) info.prepend(Object.assign(document.createElement('div'), { textContent: note, className: 'sub' }));
    const precious = shop && mine && ['unique', 'essentiel'].includes(item.quality), button = add('button', precious && selling === item ? 'Confirmer la vente ?' : label, 'ui-btn on'); button.disabled = full || poor;
    if (full) add('div', mine ? 'Le coffre est plein.' : 'Votre sac est plein.', 'sub');
    else if (poor) add('div', `Il vous manque ${price - character.gold} or.`, 'sub');
    button.onclick = () => {
      if (precious && selling !== item) { selling = item; return renderTrade('Pièce précieuse : touchez encore pour la vendre.'); }
      selling = null; const place = selected.key; from[place] = null;
      if (shop && mine) { // l'objet vendu reste rachetable s'il y a de la place
        const free = other.indexOf(null); if (free >= 0) other[free] = item;
      } else to[to.indexOf(null)] = item;
      if (shop) character.gold += mine ? price : -price;
      play(shop ? 'vendre' : 'objet');
      selected = null; persist(); updateHud();
      if (shop && mine) { // on enchaîne : l'objet suivant du sac se présente tout seul
        const order = [...from.keys()], next = [...order.slice(place + 1), ...order.slice(0, place).reverse()].find(i => from[i]);
        if (next !== undefined) selected = { where: 'bag', key: next };
      }
      renderTrade(!shop ? `${item.name} : c'est fait.` : `${item.name} ${mine ? 'vendu' : 'acheté'}.`);
    };
    if (shop && !mine && canWear(item) && !full && !poor) add('button', 'Acheter et équiper', 'ui-btn').onclick = () => {
      button.onclick(); const i = character.inventory.indexOf(item); if (i >= 0) equipItem(i); selected = null; selling = null; renderTrade(`${item.name} acheté et équipé.`);
    };
  } else add('div', note || (shop ? 'Touchez un objet pour l’acheter ou le vendre.' : 'Touchez un objet pour le déplacer.'), 'sub');
  if (shop) {
    const potion = add('button', `Potion ${POTION_PRICE} or`, 'ui-btn'); potion.disabled = character.gold < POTION_PRICE;
    const normals = character.inventory.filter(i => i?.quality === 'normal');
    if (normals.length && !item) {
      const total = normals.reduce((t, i) => t + sellPrice(i), 0);
      add('button', `Vendre ${normals.length > 1 ? `les ${normals.length} objets normaux` : 'l’objet normal'} : ${total} or`, 'ui-btn').onclick = () => {
        character.inventory = character.inventory.map(i => i?.quality === 'normal' ? null : i);
        character.gold += total; play('vendre'); selected = null; persist(); updateHud(); renderTrade(`Vendu pour ${total} or.`);
      };
    }
    const size = character.inventory.length, cost = BAG_PRICES[size];
    if (cost && !item) {
      const grow = add('button', `Sac à ${size + BAG_STEP} places : ${cost} or`, 'ui-btn'); grow.disabled = character.gold < cost;
      grow.onclick = () => { character.gold -= cost; play('equiper'); growBag(); updateHud(); renderTrade(`Votre sac compte ${character.inventory.length} places.`); };
    }
    potion.onclick = () => { character.gold -= POTION_PRICE; character.potions++; play('potionPrise'); persist(); updateHud(); renderTrade(`Potion achetée. Vous en avez ${character.potions}.`); };
  }
}

/* ---------- Interface ---------- */
const heroName = () => character.name || classOf(character).label;
function updateHud() {
  if (player) player.look = appearance(character);
  const d = derive(character), hp = player ? player.hp : d.maxHp;
  $('stats').textContent = `${heroName()} · Niveau ${character.level}`;
  $('gold').textContent = `${character.gold.toLocaleString('fr-FR')} or`;
  $('potionCount').textContent = character.potions;
  $('hpbar').style.width = Math.max(0, Math.min(100, hp / d.maxHp * 100)) + '%';
  $('hptext').textContent = `${Math.max(0, Math.ceil(hp))} / ${d.maxHp}`;
  updateMana(d);
  const points = character.skillPoints + character.attributePoints;
  $('heroBadge').textContent = points; $('heroBadge').classList.toggle('hidden', !points);
  $('xpbar').style.width = character.xp / xpToNext(character.level) * 100 + '%';
  $('saveinfo').textContent = `${isTesting() ? 'Mode test · ' : ''}${character.easy ? 'Facile · ' : character.hard ? 'Difficile · ' : ''}${heroName()} · Niveau ${character.level} · ${character.gold} pièces d'or`;
}

function updateMana(d = derive(character)) {
  const mana = player ? player.mana : d.maxMana;
  put('manabar', Math.round(Math.min(100, mana / d.maxMana * 100)) + '%', v => { $('manabar').style.width = v; });
  put('manatext', `${Math.floor(mana)} / ${d.maxMana}`, v => { $('manatext').textContent = v; });
  character.slots.forEach((id, i) => {
    const button = $('skill' + i), s = id && SKILLS[id];
    button.classList.toggle('off', !s || (mana < s.cost && !(player?.free > 0)));
    put(`cd${i}`, s ? (Math.max(0, cooldowns[id] || 0) / s.cooldown).toFixed(2) : '0', v => button.style.setProperty('--cd', v));
  });
}

const iconSvg = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SKILLS[id].icon}" fill="currentColor" fill-rule="evenodd"/></svg>`;
function updateSlots() {
  character.slots.forEach((id, i) => {
    $('skill' + i).innerHTML = id ? iconSvg(id) : `<span>${i + 1}</span>`;
    $('skill' + i).setAttribute('aria-label', id ? SKILLS[id].name : `Emplacement ${i + 1} vide`);
  });
}

function itemLines(item) {
  return Object.keys(STAT_LABELS).filter(k => item[k]).map(k => STAT_LABELS[k](item[k]));
}

const tint = item => item.set ? 'panoplie' : item.quality;
const titleOf = item => item.temper ? `${item.name} +${item.temper}` : item.name;

function slotButton(item, label, ref, redraw = renderInventory) {
  const button = document.createElement('button');
  button.className = 'slot' + (item ? ` item-${tint(item)} full` : ' empty');
  if (selected && selected.where === ref.where && selected.key === ref.key) button.classList.add('selected');
  if (item) {
    const icon = document.createElement('i'), n = baseOf(item).icon;
    icon.className = 'icon'; icon.style.backgroundPosition = `${-(n % 8) * 48}px ${-Math.floor(n / 8) * 48}px`;
    button.append(icon); button.setAttribute('aria-label', item.name);
    if (item.temper) { const t = document.createElement('b'); t.textContent = `+${item.temper}`; button.append(t); }
    const better = ref.where !== 'worn' && verdict(item), locked = item.need > character.level && forClass(item);
    if (locked) { const m = document.createElement('em'); m.className = 'lock'; m.textContent = `niv. ${item.need}`; button.append(m); button.classList.add('locked'); }
    else if (better) { const m = document.createElement('em'); m.className = better > 0 ? 'up' : 'down'; m.textContent = better > 0 ? '▲' : '▼'; button.append(m); }
  } else button.textContent = label;
  button.disabled = !item;
  button.onclick = () => { selected = trade && redraw === renderTrade && button.classList.contains('selected') ? null : ref; redraw(); }; // au commerce, un second toucher referme
  return button;
}

// Remplit un panneau de détail : le texte d'un côté, les boutons toujours visibles de l'autre.
function detailPanel(id) {
  const info = document.createElement('div'), acts = document.createElement('div'); info.className = 'info'; acts.className = 'acts';
  $(id).replaceChildren(info, acts);
  return (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; (tag === 'button' ? acts : info).append(e); return e; };
}

/* Comparaison : le héros tel qu'il serait avec l'objet, contre ce qu'il est maintenant. */
const COMPARED = { damage: ['Dégâts'], critical: ['Critique', ' %'], haste: ['Vitesse d’attaque', ' %'], skill: ['Compétences', ' %'], defense: ['Défense'], maxHp: ['Vie'], maxMana: ['Mana'], manaRegen: ['Mana par seconde'], speed: ['Déplacement', ' %'], leech: ['Vie volée', ' %'], find: ['Trouvailles', ' %'] };
const COVERED = new Set(['damage', 'critical', 'haste', 'skill', 'defense', 'hp', 'mana', 'manaRegen', 'speed', 'leech', 'find']);
const wearing = (item, slot) => derive({ ...character, equipment: { ...character.equipment, [slot]: item } });
const slotsFor = item => item.type === 'ring' ? character.equipment.ring && character.equipment.ring2 ? ['ring', 'ring2'] : [character.equipment.ring ? 'ring2' : 'ring'] : [item.type];
const forClass = item => { const owner = ownerOf(item); return !owner || owner === character.class; };
const canWear = item => forClass(item) && !(item.need > character.level);
const rating = d => d.damage * (1 + d.critical / 100) * (1 + d.haste / 200) * (1 + d.skill / 250) * (1 + d.leech / 60) * d.maxHp * (20 + d.defense) * (1 + (d.maxMana + d.manaRegen * 15) / 400) * (1 + d.speed / 200);
const powersOf = item => item ? Object.keys(STAT_LABELS).filter(k => item[k] && !COVERED.has(k)).map(k => STAT_LABELS[k](item[k])) : [];
const number = v => String(Math.round(v * 10) / 10).replace('.', ',');
// 1 : meilleur, -1 : moins bon, 0 : équivalent, null : ne se porte pas.
function verdict(item) {
  if (!forClass(item)) return null;
  const now = rating(derive(character)), best = Math.max(...slotsFor(item).map(slot => rating(wearing(item, slot)) / now));
  const worn = slotsFor(item).map(slot => character.equipment[slot]);
  if (item.set && !slotsFor(item).some(slot => character.equipment[slot]?.set)) { const kept = piecesWorn(wornNow())[item.set]; if (kept && best > 0.85) return 1; } // une pièce de plus vaut mieux que ses chiffres
  if (Math.abs(best - 1) < 0.01) return worn.some(w => !w) || powersOf(item).length > Math.min(...worn.map(w => powersOf(w).length)) ? 1 : 0;
  return best > 1 ? 1 : -1;
}
function compare(add, item) {
  const now = derive(character);
  for (const [i, slot] of slotsFor(item).entries()) {
    const worn = character.equipment[slot], then = wearing(item, slot), rows = [];
    add('div', worn ? `À la place de ${titleOf(worn)}${slotsFor(item).length > 1 ? ` (anneau ${i + 1})` : ''}` : 'Emplacement libre', 'versus');
    for (const [key, [label, unit = '']] of Object.entries(COMPARED)) {
      const gain = Math.round((then[key] - now[key]) * 10) / 10;
      if (gain) rows.push([gain > 0, `${label} ${number(now[key])} → ${number(then[key])}${unit}`, `${gain > 0 ? '+' : '−'}${number(Math.abs(gain))}`]);
    }
    const box = add('div', '', 'gains');
    for (const [up, text, gain] of rows) { const row = document.createElement('div'), b = document.createElement('b'); row.className = up ? 'up' : 'down'; row.textContent = text; b.textContent = gain; row.append(b); box.append(row); }
    if (!rows.length) box.textContent = 'Mêmes statistiques.';
    const kit = list => bonusTexts(list.filter(Boolean), character.duos), had = [...powersOf(worn), ...kit(Object.values(character.equipment))], has = [...powersOf(item), ...kit(Object.values({ ...character.equipment, [slot]: item }))];
    for (const p of has.filter(x => !had.includes(x))) add('div', `Gagne : ${p}`, 'up');
    for (const p of had.filter(x => !has.includes(x))) add('div', `Perd : ${p}`, 'down');
  }
}

// La comparaison vient en premier : c'est elle qui aide à décider.
function describe(add, item, versus = true) {
  add('strong', titleOf(item), `item-${tint(item)}`);
  const owner = ownerOf(item); if (owner && (item.class || owner !== character.class)) add('div', `Réservé : ${CLASS_LABELS[owner]}`, item.class ? 'item-essentiel' : 'sub');
  if (item.need > 1) add('div', `Niveau ${item.need} requis${item.need > character.level ? ` (vous êtes niveau ${character.level})` : ''}`, item.need > character.level ? 'down' : 'sub');
  if (versus && forClass(item)) compare(add, item);
  add('div', `${TYPE_LABELS[item.type]} · ${item.quality === 'unique' || item.base === item.name ? '' : `${item.base || item.name} · `}${item.set ? 'pièce de panoplie' : item.quality}`, versus ? 'sub versus' : 'sub');
  if (item.imprint) add('div', `Empreinte : ${item.imprint}`, 'item-unique');
  add('div', itemLines(item).join(' · '), 'props');
  if (item.set) {
    const set = SETS[item.set], worn = wornNow(), count = piecesWorn(worn)[item.set] || 0;
    add('div', `${set.name} : ${count} portée${count > 1 ? 's' : ''} sur ${setPieces(item.set).length}`, 'item-panoplie');
    for (const p of setPieces(item.set)) add('div', `${worn.some(w => w.base === p.name) ? '✓' : '·'} ${p.name}`, worn.some(w => w.base === p.name) ? 'item-panoplie' : 'sub');
    for (const [n, b] of Object.entries(set.bonus)) add('div', `${n} pièces : ${b.text}`, count >= n ? 'item-panoplie' : 'sub');
  }
  for (const d of DUOS) if (character.duos?.includes(d.id) && d.items.includes(item.base)) add('div', `Duo « ${d.name} » avec ${d.items.find(n => n !== item.base)} : ${d.text}`, 'item-essentiel');
}

const ORDER = ['essentiel', 'unique', 'rare', 'magique', 'normal'];
function sortBag() {
  const size = character.inventory.length;
  const items = character.inventory.filter(Boolean).sort((a, b) => ORDER.indexOf(a.quality) - ORDER.indexOf(b.quality) || SLOTS.indexOf(a.type) - SLOTS.indexOf(b.type) || baseOf(a).icon - baseOf(b).icon);
  character.inventory = Array.from({ length: size }, (_, i) => items[i] || null);
  selected = null; persist(); play('objet'); renderInventory();
}

function renderInventory() {
  const d = derive(character);
  $('equipStats').textContent = `Dégâts ${d.damage} · Critique ${d.critical} % · Défense ${d.defense} · Vie ${d.maxHp} · Mana ${d.maxMana}`;
  $('equipment').replaceChildren(...SLOTS.map(key => slotButton(character.equipment[key], TYPE_LABELS[key], { where: 'worn', key })));
  $('invTitle').textContent = `Sac : ${character.inventory.filter(Boolean).length} / ${character.inventory.length}`;
  $('invGrid').replaceChildren(...character.inventory.map((item, key) => slotButton(item, 'Vide', { where: 'bag', key })));

  $('bagGold').textContent = `${character.gold.toLocaleString('fr-FR')} or`;
  const add = detailPanel('details');
  const item = selected && (selected.where === 'bag' ? character.inventory[selected.key] : character.equipment[selected.key]);
  if (!item) {
    add('div', 'Touchez un objet pour le comparer à ce que vous portez.', 'sub');
    add('div', '▲ meilleur   ▼ moins bon', 'sub');
    add('div', `Objets uniques découverts : ${uniquesFor().filter(u => character.found.includes(u.name)).length} / ${uniquesFor().length}`, 'item-unique');
    add('div', uniquesFor().map(u => character.found.includes(u.name) ? u.name : '???').join(' · '), 'sub');
    return;
  }

  describe(add, item, selected.where === 'bag');
  if (selected.where === 'bag') {
    const both = canWear(item) && item.type === 'ring' && character.equipment.ring && character.equipment.ring2;
    if (both) for (const [slot, n] of [['ring', 1], ['ring2', 2]]) add('button', `Remplacer l'anneau ${n}`, 'ui-btn on').onclick = () => equipItem(selected.key, slot);
    else { const b = add('button', 'Équiper', 'ui-btn on'); b.disabled = !canWear(item); if (item.need > character.level) b.textContent = `Niveau ${item.need} requis`; b.onclick = () => equipItem(selected.key); }
    add('button', 'Jeter', 'ui-btn').onclick = () => discardItem(selected.key);
  } else add('button', 'Retirer', 'ui-btn').onclick = () => {
    const free = character.inventory.indexOf(null);
    if (free < 0) { say('Sac plein.'); play('sansMana'); return; }
    character.inventory[free] = item; character.equipment[selected.key] = null; selected = null;
    const now = derive(character); player.hp = Math.min(player.hp, now.maxHp); player.mana = Math.min(player.mana, now.maxMana);
    play('equiper'); persist(); updateHud(); renderInventory();
  };
}

function openInventory() { if (!world) return; checkDuos(); selected = null; renderInventory(); $('inventoryOverlay').classList.remove('hidden'); stopStick(); keys = {}; }
function closeInventory() { $('inventoryOverlay').classList.add('hidden'); }

/* ---------- Fiche du héros ---------- */
function renderHero() {
  const d = derive(character);
  $('heroStats').textContent = `Dégâts ${d.damage} · Critique ${d.critical} % · Vitesse +${d.haste} % · Défense ${d.defense} · Vie ${d.maxHp} · Mana ${d.maxMana}${vowOf(character) ? ` · ${vowOf(character).name} : ${vowOf(character).text}` : ''}`;
  $('attrTitle').textContent = `Attributs — ${character.attributePoints} à répartir`;
  $('skillTitle').textContent = `Compétences — ${character.skillPoints} à répartir`;
  $('attributes').replaceChildren(...Object.entries(attributesOf(character)).map(([id, a]) => {
    const row = document.createElement('div'); row.className = 'attr';
    row.innerHTML = `<div><b>${a.name} ${character.attributes[id]}</b><small>${a.text}</small></div>`;
    const plus = document.createElement('button'); plus.className = 'ui-btn'; plus.textContent = '+';
    plus.setAttribute('aria-label', `Augmenter ${a.name}`); plus.disabled = !character.attributePoints;
    plus.onclick = () => { character.attributePoints--; character.attributes[id]++; refreshHero(); };
    row.append(plus); return row;
  }));
  const { branches } = classOf(character); $('branchA').textContent = branches[0]; $('branchB').textContent = branches[1];
  for (const [branch, el] of [[branches[0], 'treeFire'], [branches[1], 'treeGuard']]) {
    $(el).replaceChildren(...Object.entries(SKILLS).filter(([, s]) => s.branch === branch).map(([id, s]) => {
      const rank = character.skills[id] || 0, node = document.createElement('button');
      node.className = 'node' + (rank ? ' known' : lockReason(character, id) ? ' locked' : ' ready') + (chosenSkill === id ? ' selected' : '');
      node.innerHTML = `${iconSvg(id)}<span>${s.name}<small>${rank ? `Rang ${rank} / ${MAX_RANK}` : `Niveau ${s.level}`}</small></span>`;
      node.onclick = () => { chosenSkill = id; renderHero(); };
      return node;
    }));
  }
  const id = chosenSkill, rank = character.skills[id] || 0, s = skillAt(id, Math.max(1, rank)), reason = lockReason(character, id);
  const box = $('skillDetails'), info = document.createElement('div'), acts = document.createElement('div'); info.className = 'info'; acts.className = 'acts'; box.replaceChildren(info, acts);
  info.innerHTML = `<strong>${s.name}</strong><div>${s.description}</div>`
    + (s.passive ? '' : `<div class="sub">${s.cost} mana · recharge ${String(s.cooldown).replace('.', ',')} s</div>`)
    + (rank && rank < MAX_RANK ? `<div class="sub">Rang ${rank + 1} : ${skillAt(id, rank + 1).description}</div>` : '')
    + (reason ? `<div class="sub">${reason}</div>` : '');
  const button = (text, action, on) => {
    const b = document.createElement('button'); b.className = 'ui-btn' + (on ? ' on' : ''); b.textContent = text; b.onclick = action; acts.append(b);
  };
  if (!reason) button(rank ? 'Améliorer' : 'Apprendre', () => { learn(character, id); updateSlots(); refreshHero(); });
  if (rank && !s.passive) character.slots.forEach((old, i) => button(`Bouton ${i + 1}`, () => {
    const from = character.slots.indexOf(id);
    if (from >= 0) character.slots[from] = old;
    character.slots[i] = id; updateSlots(); refreshHero();
  }, old === id));
}
function refreshHero() { persist(); updateHud(); renderHero(); }
function openHero() { if (!world) return; $('heroTitle').textContent = character.name ? `${character.name}, ${classOf(character).label}` : classOf(character).title; $('buildNote').textContent = ''; askEasy = false; $('bestBuild').textContent = character.easy || isTesting() ? 'Répartir au mieux' : 'Répartir au mieux (facile)'; renderHero(); $('heroOverlay').classList.remove('hidden'); stopStick(); keys = {}; }
function closeHero() { $('heroOverlay').classList.add('hidden'); }
// Mode facile (et mode test) : le jeu place tous les points au mieux pour la classe et l'équipement.
let askEasy = false;
function placeBest() {
  if (!character.easy && !isTesting()) {
    if (!askEasy) { askEasy = true; $('bestBuild').textContent = 'Passer en facile et répartir'; $('buildNote').textContent = 'Réservé au mode facile. Touchez encore pour changer de difficulté.'; return; }
    character.easy = true; character.hard = false; setHard(false); syncMode();
  }
  askEasy = false; $('bestBuild').textContent = 'Répartir au mieux';
  Object.assign(character, adviseBuild(character));
  const d = derive(character); player.hp = Math.min(player.hp, d.maxHp); player.mana = Math.min(player.mana, d.maxMana);
  const first = Object.keys(character.skills)[0]; if (first) chosenSkill = first;
  updateSlots(); refreshHero(); play('objet');
  $('buildNote').textContent = 'Points répartis selon votre niveau et votre équipement.';
}
$('closeAct').onclick = () => hide('actOverlay');
function resetBuild() {
  Object.assign(character, freshBuild(character.level));
  const d = derive(character); player.hp = Math.min(player.hp, d.maxHp); player.mana = Math.min(player.mana, d.maxMana);
  updateSlots(); refreshHero();
}

/* ---------- Objets ---------- */
function equipItem(index, slot = null) {
  const item = character.inventory[index];
  if (!item) return;
  const owner = ownerOf(item);
  if (owner && owner !== character.class) { say(`Réservé : ${CLASS_LABELS[owner]}.`); play('sansMana'); return; }
  if (item.need > character.level) { say(`${item.name} : niveau ${item.need} requis.`); play('sansMana'); return; }
  slot ||= item.type === 'ring' && character.equipment.ring ? 'ring2' : item.type;
  if (!(slot in character.equipment)) return;
  character.inventory[index] = character.equipment[slot];
  character.equipment[slot] = item;
  const d = derive(character); player.hp = Math.min(player.hp, d.maxHp); player.mana = Math.min(player.mana, d.maxMana);
  selected = { where: 'worn', key: slot };
  play('equiper'); persist(); updateHud(); renderInventory(); say(`${item.name} équipé.`); checkDuos();
}

// Un emplacement libre se remplit tout seul, si le héros peut porter l'objet.
function wearIfFree(item) {
  if (!canWear(item)) return false;
  const slot = item.type === 'ring' ? ['ring', 'ring2'].find(k => !character.equipment[k]) : character.equipment[item.type] ? null : item.type;
  if (!slot || !(slot in character.equipment)) return false;
  character.equipment[slot] = item; return true;
}
// Note un unique ou une pièce de panoplie. Vrai si c'est une première.
function noteFound(item) { if (item.quality !== 'unique' || character.found.includes(item.name)) return false; character.found.push(item.name); return true; }
const setPieces = id => PIECES.filter(p => p.set === id);
const setProgress = id => `${setPieces(id).filter(p => character.found.includes(p.name)).length} sur ${setPieces(id).length}`;
const wornNow = () => Object.values(character.equipment).filter(Boolean);
// Deux objets qui se répondent : la découverte se fait en les portant.
function checkDuos() {
  character.duos ||= [];
  for (const d of duosWorn(wornNow())) if (!character.duos.includes(d.id)) { character.duos.push(d.id); play('unique'); announce(`Duo découvert : ${d.name}`, d.text); persist(); }
}

function discardItem(index) {
  const item = character.inventory[index];
  if (!item) return;
  character.inventory[index] = null; selected = null;
  world.loot.push({ x: player.x, y: player.y, kind: 'item', item, ignored: true, heard: true }); play('chuteObjet');
  persist(); renderInventory(); say(`${item.name} jeté au sol.`);
}

function pickup(drop) {
  if (drop.kind === 'gold') { character.gold += drop.amount; play('or'); floatText(drop.x, drop.y, `+${drop.amount} or`, '#e6c45f'); }
  else if (drop.kind === 'potion') { character.potions++; play('potionPrise'); say('Potion récupérée.'); }
  else {
    const { item } = drop, worn = wearIfFree(item), index = worn ? -1 : character.inventory.findIndex(x => !x);
    // « ignored » évite de répéter l'alerte tant que l'on reste sur l'objet.
    if (!worn && index < 0) { drop.ignored = true; play('sansMana'); say('Sac plein. Jetez un objet pour faire de la place.'); return; }
    if (!worn) character.inventory[index] = item;
    play(worn ? 'equiper' : 'objet');
    const fresh = noteFound(item), wait = item.need > character.level ? ` Niveau ${item.need} requis.` : '';
    say(fresh && item.set ? `${item.name} ! ${SETS[item.set].name}, pièce ${setProgress(item.set)}.${wait}` : fresh ? `${item.name} ! Objet unique ${uniquesFor().filter(u => character.found.includes(u.name)).length} / ${uniquesFor().length}.${wait}` : worn ? `${item.name} ramassé et équipé.` : `${item.name} ramassé.${wait}`);
    if (worn) checkDuos();
  }
  drop.taken = true; persist(); updateHud();
}

/* ---------- Combat ---------- */
function gainXp(amount) {
  character.xp += amount;
  while (character.xp >= xpToNext(character.level)) {
    character.xp -= xpToNext(character.level); character.level++;
    character.skillPoints++; character.attributePoints += POINTS_PER_LEVEL;
    const d = derive(character); player.hp = d.maxHp; player.mana = d.maxMana;
    floatText(player.x, player.y, `Niveau ${character.level}`, '#ffd98a', true);
    play('niveau'); const ready = character.inventory.filter(i => i?.need === character.level && forClass(i));
    say(ready.length ? `Niveau ${character.level} atteint. Vous pouvez maintenant porter : ${ready.map(i => i.name).join(', ')}.` : `Niveau ${character.level} atteint. Ouvrez Héros pour progresser.`);
  }
}

function roll(power = 1, skill = false) {
  const d = derive(character), critical = Math.random() * 100 < d.critical;
  return { critical, amount: Math.round(d.damage * power * (skill ? 1 + d.skill / 100 : 1) * (0.85 + Math.random() * 0.3) * (critical ? 2 : 1)) };
}

function damageEnemy(enemy, amount, critical = false, color = '#f3ead6', raw = false) {
  if (!enemy.alive) return;
  if (isTesting() && cheats.strong) amount *= 20;
  const perks = derive(character);
  if (perks.ramBane && enemy.type === 'charognard') amount *= 2;
  if (perks.powers.includes('undertow') && !raw) { if (enemy.numb > 0) amount = Math.round(amount * 1.2); enemy.numb = 2.5; }
  const trait = TRAITS[enemy.trait], shell = FAMILIES[enemy.type].shell;
  if (enemy.veiled && !raw) { amount = Math.max(1, Math.round(amount * 0.3)); color = '#9fd6cc'; }
  if (shell && !raw && !(enemy.stun > 0)) { amount = Math.max(1, Math.round(amount * shell)); color = '#b8a89a'; }
  if (trait?.armor && !raw) amount = Math.max(1, Math.round(amount * trait.armor));
  if (enemy.boss) {
    amount = Math.max(1, Math.round(amount * (1 + perks.bossDamage / 100) * (enemy.type === 'eteigneur' ? LIGHT[litCount()] : enemy.open > 0 ? FURNACE.open : FURNACE.closed)));
    if (enemy.type === 'eteigneur' ? litCount() < 2 : !(enemy.open > 0)) color = '#9a938a';
  }
  sound(HIT_SOUND[enemy.type], enemy, { gain: color === '#ff9a4a' ? 0.25 : 1 });
  if (critical) sound('critique', enemy);
  enemy.flash = 0.12; enemy.hp -= amount;
  floatText(enemy.x, enemy.y, critical ? `${amount} !` : amount, critical ? '#ffb13d' : color, critical);
  if (enemy.hp > 0) return;
  enemy.alive = false;
  world.corpses.push({ type: enemy.type, x: enemy.x, y: enemy.y, dir: enemy.dir, champion: enemy.champion, legend: enemy.legend, scale: enemy.scale, age: 0 });
  if (target === enemy) target = null;
  if (chosen === enemy) chosen = null;
  sound(DEATH_SOUND[enemy.type], enemy);
  dropLoot(world, enemy, character.level + (character.hard ? 2 : 0), { ...perks, hero: character.level, find: perks.find + (character.hard ? HARD.find : 0) }, !character.found.includes('Bandeau d’Orvain'));
  if (perks.killHeal) player.hp = Math.min(perks.maxHp, player.hp + perks.killHeal);
  if (perks.fireDeath && enemy.burn > 0) {
    world.rings.push({ x: enemy.x, y: enemy.y, radius: 75, age: 0, life: 0.35 }); sound('braise', enemy);
    for (const e of [...world.enemies]) if (e.alive && isVisible(world, e) && Math.hypot(e.x - enemy.x, e.y - enemy.y) < 75 + e.radius) damageEnemy(e, Math.round(perks.damage * perks.fireDeath / 100));
  }
  if (perks.powers.includes('vigil') && world.fires.length < 14) world.fires.push({ x: enemy.x, y: enemy.y, left: 6 });
  if (perks.powers.includes('burst') && (enemy.vitrified > 0 || enemy.glazed)) {
    world.rings.push({ x: enemy.x, y: enemy.y, radius: 85, age: 0, life: 0.4, cold: true }); sound('eclat', enemy, { rate: 0.8 });
    for (const e of [...world.enemies]) if (e.alive && isVisible(world, e) && Math.hypot(e.x - enemy.x, e.y - enemy.y) < 85 + e.radius) damageEnemy(e, Math.round(perks.damage * 0.7 * (1 + perks.skill / 100)), false, '#c8f1ff');
  }
  gainXp(enemy.minion ? 6 : enemy.xp);
  if (trait?.blast) hazard(enemy.x, enemy.y, 85, 0.9, enemy.damage * 1.5);
  const tears = enemy.boss ? 4 : enemy.legend ? 4 : enemy.champion ? 1 : 0;
  if (tears) { character.tears += tears; floatText(enemy.x + 18, enemy.y - 18, `+${tears} larme${tears > 1 ? 's' : ''}`, '#ffb066'); }
  if (enemy.champion && !enemy.minion) progress('champion');
  if (enemy.legend && !character.trophies.includes(enemy.name)) { character.trophies.push(enemy.name); if (/^(Ragoûtant|Dame Fêlure|Vieux-Ressac)/.test(enemy.name)) progress('trophy'); }
  if (!enemy.minion) { progress('hunt', 1, enemy.type); if (world.region === 'cote') progress('coast'); else if (!world.grid && !world.region) progress('kill'); if (enemy.type === 'pleureuse') progress('weeper'); if (enemy.type === 'charognard') progress('sheep'); if (enemy.type === 'sonneuse') progress('ringer'); }
  if (enemy.champion) say(`${enemy.name} est tombé !`);
  if (FAMILIES[enemy.type].splits && !enemy.half) for (const s of [-1, 1]) { // la marée noire se divise
    const half = makeEnemy(enemy.type, enemy.x + s * 16, enemy.y - s * 10, enemy.level, Math.random);
    Object.assign(half, { half: true, minion: true, awake: true, stun: 0.5, scale: 0.62, radius: 9, hp: Math.round(half.hp * 0.32), damage: half.damage * 0.6, speed: half.speed * 1.5 }); half.maxHp = half.hp; world.enemies.push(half);
  }
  if (enemy.type === 'eteigneur') {
    character.snufferKills++; character.lampRound = null; character.lampClues = []; world.vigil = 0; progress('snuffer'); for (const e of world.enemies) if (e.minion && e.alive) e.alive = false;
    for (const b of world.braziers || []) { b.lit = true; b.type = 'brasero'; } world.shots = []; world.hazards = []; world.night = 0; updateTheme(); addBreach(enemy.x, enemy.y, 1.5);
    say('« C’est déjà le matin ? » Les quatre feux se rallument d’eux-mêmes.'); toast = 5;
  } else if (enemy.type === 'gardienne') {
    character.keeperKills++; progress('keeper');
    for (const e of world.enemies) if (e.minion && e.alive) e.alive = false;
    world.shots = []; world.hazards = []; updateTheme(); addBreach(enemy.x, enemy.y, 1.5);
    say('La lampe s’éteint. Le battant roule jusqu’à vos pieds.');
  } else if (enemy.boss) {
    character.bossKills++;
    progress('boss');
    const gift = character.bossKills === 1 && character.inventory.length < BAG_MAX;
    if (gift) growBag();
    for (const e of world.enemies) if (e.minion && e.alive) e.alive = false;
    world.shots = []; world.hazards = []; updateTheme();
    addBreach(enemy.x, enemy.y, 1.5);
    say(gift ? 'Orvain s’éteint. Sa besace agrandit votre sac de 5 places !' : character.crucible && character.bossKills === UNLOCK.recast ? 'Orvain s’endort. Nouveau procédé au Creuset : refondre.' : character.crucible && character.bossKills === UNLOCK.imprint ? 'Orvain s’endort. Nouveau procédé au Creuset : couler une empreinte.' : 'Orvain s’endort. La Fonderie se tait… pour ce soir.');
  }
  persist(); updateHud();
}

// Corvin : plus il y a de braseros allumés, plus il est fragile.
const LIGHT = [0.06, 0.3, 0.65, 1.1, 1.6];
const litCount = () => (world.braziers || []).filter(b => b.lit).length;
function ignite(enemy, power) { if (FAMILIES[enemy.type].oily) power *= 2; enemy.burn = 3; enemy.burnDamage = Math.max(1, Math.round(derive(character).damage * power * (1 + derive(character).skill / 100))); }

function startSwing(at) {
  player.swingTime = 0.34 / (1 + derive(character).haste / 200); player.swing = player.swingTime; if (!glass.active()) play(player.look.weapon === 2 ? 'elanLourd' : 'elan'); if (glass.active()) player.swing = player.swingTime *= 1.25;
  if (at) { const dx = at.x - player.x, dy = at.y - player.y, d = Math.hypot(dx, dy) || 1; player.dir = { x: dx / d, y: dy / d }; }
  player.facing = at ? player.dir : null;
}

function attack(enemy) {
  if (attackTimer > 0) return;
  const d = derive(character);
  attackTimer = (glass.active() ? 0.72 : 0.58) / (1 + d.haste / 100); startSwing(enemy);
  if (glass.active()) { glass.pearl(enemy); return; }
  let hit;
  if (queued === 'braise' && pay('braise')) {
    const s = skillAt('braise', character.skills.braise);
    hit = roll(s.power, true); ignite(enemy, s.burn);
    if (d.braiseSplash) for (const e of [...world.enemies]) if (e !== enemy && e.alive && isVisible(world, e) && Math.hypot(e.x - enemy.x, e.y - enemy.y) < 78 + e.radius) { ignite(e, s.burn); damageEnemy(e, Math.round(hit.amount * d.braiseSplash / 100)); } sound('braise', enemy);
    world.rings.push({ x: enemy.x, y: enemy.y, radius: 34, age: 0, life: 0.25 });
  } else hit = roll();
  queued = null;
  if (d.leech) player.hp = Math.min(d.maxHp, player.hp + hit.amount * d.leech / 100);
  damageEnemy(enemy, hit.amount, hit.critical);
  if (d.bash && enemy.alive && Math.random() * 100 < d.bash) { enemy.stun = enemy.boss ? 0.2 : 1; sound('impactRoche', enemy); }
  updateHud();
}

const glass = createGlass({
  get world() { return world; }, get player() { return player; }, get character() { return character; }, get focus() { return focus; },
  roll, damageEnemy, ignite, sound, play, say, swing: startSwing,
  leech(amount) { const d = derive(character); if (d.leech) player.hp = Math.min(d.maxHp, player.hp + amount * d.leech / 100); }
});
const adventure = createAdventure({
  get world() { return world; }, get player() { return player; }, get character() { return character; },
  play, sound, progress, speak, load, say: (text, time) => { say(text); if (time) toast = time; }, busy: () => toast > 0,
  note: (key, text) => put(key, text, v => { $('message').textContent = v; }), letter: (head, page) => openJournal([head, page]),
  refresh: () => { const d = derive(character); player.hp = Math.min(player.hp, d.maxHp); updateHud(); }, damage: damageEnemy, hurt: hurtPlayer, breach: (x, y) => addBreach(x, y, 1.5),
  heal: k => { const d = derive(character); player.hp = Math.min(d.maxHp, player.hp + d.maxHp * k); player.mana = d.maxMana; updateHud(); }
});
// Jauge de chagrin, qui se vide pendant la colère.
function updateGrief() {
  const on = glass.active(), { grief, rage } = glass.me;
  put('griefOn', on, v => $('griefBox').classList.toggle('hidden', !v));
  if (!on) return;
  put('rage', rage > 0, v => $('griefBox').classList.toggle('rage', v));
  put('grief', `${Math.round(rage > 0 ? rage / (glass.me.rageFull || 8) * 100 : grief)}%`, v => { $('griefbar').style.width = v; });
  player.rage = rage; player.grief = grief;
}

/* ---------- Compétences ---------- */
function pay(id) {
  if ((cooldowns[id] || 0) > 0 || (player.mana < SKILLS[id].cost && !(player.free > 0))) return false;
  if (!(player.free > 0)) player.mana -= SKILLS[id].cost; cooldowns[id] = SKILLS[id].cooldown * (id === 'ruee' || id === 'bulle' ? 1 - derive(character).dashHaste / 100 : 1); return true;
}

function castCircle(s, factor = 1) {
  play('cercle', { rate: factor < 1 ? 1.2 : 1 });
  world.rings.push({ x: player.x, y: player.y, radius: s.radius, age: 0, life: 0.45 });
  for (const e of [...world.enemies]) {
    const dx = e.x - player.x, dy = e.y - player.y, d = Math.hypot(dx, dy) || 1;
    if (!e.alive || d > s.radius + e.radius || !isVisible(world, e)) continue;
    if (!['heavy', 'charger'].includes(e.ai) && !e.boss) moveActor(world, e, dx / d * 45, dy / d * 45, e.radius);
    ignite(e, s.burn); const h = roll(s.power * factor, true); damageEnemy(e, h.amount, h.critical);
  }
}

function useSkill(slot) {
  if (!world || paused() || travel || player.dying > 0) return;
  const id = character.slots[slot];
  if (!id) { openHero(); return; }
  if ((cooldowns[id] || 0) > 0) return;
  if (player.mana < SKILLS[id].cost && !(player.free > 0)) { play('sansMana'); return say('Pas assez de mana.'); }
  const s = skillAt(id, character.skills[id]);
  if (id === 'braise') {
    if (queued === 'braise') { queued = null; return; } // second appui : on désarme
    const [e] = zoneOf(id, s, world, player, focus).hits;
    if (!e) return say('Aucun ennemi à portée.');
    queued = 'braise'; armed = 6; lootTarget = placeTarget = null;
    if (!steering()) target = e;
    return;
  }
  if (glass.active()) {
    if (glass.cast(id, s) === false) return say('Aucun ennemi à portée.');
    pay(id); lootTarget = placeTarget = null; attackTimer = Math.max(attackTimer, 0.35); updateHud(); return;
  }
  pay(id);
  if (id === 'onde') {
    const dir = aimAt(world, player, focus, s.range); player.dir = dir; startSwing();
    play('onde');
    for (const a of derive(character).twinWave ? [0, 0.4, -0.4] : [0]) {
      const turned = { x: dir.x * Math.cos(a) - dir.y * Math.sin(a), y: dir.x * Math.sin(a) + dir.y * Math.cos(a) };
      world.waves.push({ x: player.x, y: player.y, dir: turned, left: s.range, power: s.power, hit: new Set() });
    }
  } else if (id === 'cercle') {
    startSwing(); castCircle(s); if (derive(character).twinCircle) player.echo = 0.65;
  } else if (id === 'souffle') {
    play('souffle'); player.heal = 5; if (derive(character).breathFree) { player.free = 5; say('Le souffle porte vos gestes : compétences gratuites.'); } player.healRate = derive(character).maxHp * s.heal / 5;
  } else if (id === 'ruee') {
    play('ruee'); player.dash = { dir: aimAt(world, player, focus, s.range), left: DASH.time, power: s.power, stun: s.stun, hit: new Set() };
    target = lootTarget = null;
  }
  updateHud();
}

// Désigne l'ennemi visé et dit aux boutons s'ils toucheraient quelqu'un maintenant.
const twinned = id => id === 'onde' && derive(character).twinWave;
function updateAim(dt) {
  focus = pickFocus(world, player, chosen, focus);
  if (queued && (armed -= dt) <= 0) queued = null;
  if (held && (paused() || player.dying > 0)) held = null;
  if (held) held.time += dt;
  const id = held?.time > 0.12 && character.slots[held.slot];
  world.preview = id ? zoneOf(id, skillAt(id, character.skills[id]), world, player, focus, twinned(id)) : null;
  if ((zoneTimer -= dt) > 0) return;
  zoneTimer = 0.1;
  character.slots.forEach((id, i) => {
    const button = $('skill' + i), s = id && skillAt(id, character.skills[id]);
    const useful = s && (id === 'souffle' ? player.hp < derive(character).maxHp || derive(character).breathFree : zoneOf(id, s, world, player, focus, twinned(id)).hits.size > 0);
    button.classList.toggle('ready', !!useful); button.classList.toggle('armed', !!id && queued === id);
  });
}

function updateSkills(dt) {
  const d = derive(character);
  player.mana = Math.min(d.maxMana, player.mana + d.manaRegen * dt);
  potionWait = Math.max(0, potionWait - dt); put('potion', (potionWait / POTION_DELAY).toFixed(2), v => $('potion').style.setProperty('--cd', v));
  for (const id in cooldowns) cooldowns[id] = Math.max(0, cooldowns[id] - dt);
  player.free = Math.max(0, player.free - dt); player.wind = Math.max(0, player.wind - dt); player.slow = Math.max(0, player.slow - dt);
  if (player.echo > 0 && (player.echo -= dt) <= 0 && character.skills.cercle) castCircle(skillAt('cercle', character.skills.cercle), 0.6);
  for (const f of world.fires) { f.left -= dt; for (const e of world.enemies) if (e.alive && !(e.burn > 2) && Math.hypot(e.x - f.x, e.y - f.y) < 24 + e.radius) ignite(e, 0.3); }
  world.fires = world.fires.filter(f => f.left > 0);
  if (player.heal > 0) { player.heal -= dt; player.hp = Math.min(d.maxHp, player.hp + player.healRate * dt); updateHud(); }
  for (const w of world.waves) {
    const step = Math.min(w.left, 340 * dt);
    w.x += w.dir.x * step; w.y += w.dir.y * step; w.left -= step;
    if (!isFloor(world, w.x, w.y)) { w.left = 0; continue; }
    for (const e of world.enemies) if (e.alive && !w.hit.has(e) && Math.hypot(e.x - w.x, e.y - w.y) < LINE + e.radius) {
      w.hit.add(e); const h = roll(w.power, true); damageEnemy(e, h.amount, h.critical);
    }
  }
  world.waves = world.waves.filter(w => w.left > 0);
  for (const r of world.rings) r.age += dt;
  world.rings = world.rings.filter(r => r.age < r.life);
  if (d.powers.length) updateKit(d, dt);
  glass.update(dt); updateGrief(); updateMana(d);
}

// Pouvoirs de panoplie et de duo qui agissent dans la durée.
function updateKit(d, dt) {
  if (d.powers.includes('vigil') && (player.warmth = (player.warmth || 0) - dt) <= 0) {
    player.warmth = 0.5; const by = o => Math.hypot(o.x - player.x, o.y - player.y) < 80;
    if (player.hp < d.maxHp && (world.fires.some(by) || world.scenery.some(o => (o.type === 'fire' || o.type === 'brasero') && by(o)))) { player.hp = Math.min(d.maxHp, player.hp + d.maxHp * 0.015); updateHud(); }
  }
  if (d.powers.includes('pere') && (player.toll = (player.toll || 0) - dt) <= 0) {
    const close = world.enemies.filter(e => e.alive && e.awake && isVisible(world, e) && Math.hypot(e.x - player.x, e.y - player.y) < 130 + e.radius);
    if (close.length) {
      player.toll = 9; play('cloche', { rate: 0.8 }); world.rings.push({ x: player.x, y: player.y, radius: 140, age: 0, life: 0.6 });
      for (const e of close) { const l = Math.hypot(e.x - player.x, e.y - player.y) || 1; e.stun = Math.max(e.stun || 0, e.boss ? 0.3 : 1.1); if (!e.boss) moveActor(world, e, (e.x - player.x) / l * 46, (e.y - player.y) / l * 46, e.radius); }
    }
  }
}

function updateDash(dt) {
  const { dash } = player, lastFire = world.fires[world.fires.length - 1];
  if (derive(character).dashFire && !(lastFire && Math.hypot(lastFire.x - player.x, lastFire.y - player.y) < 26)) world.fires.push({ x: player.x, y: player.y, left: 3 });
  moveActor(world, player, dash.dir.x * DASH.speed * dt, dash.dir.y * DASH.speed * dt, 9);
  for (const e of world.enemies) if (e.alive && !dash.hit.has(e) && Math.hypot(e.x - player.x, e.y - player.y) < LINE + e.radius) {
    dash.hit.add(e); e.stun = dash.stun * (e.boss ? 0.25 : 1); const h = roll(dash.power, true); damageEnemy(e, h.amount, h.critical);
  }
  if ((dash.left -= dt) <= 0) player.dash = null;
}

function hurtPlayer(power, attacker = null) {
  if (travel || player.dying > 0 || (isTesting() && cheats.invincible)) return;
  if (character.easy) power *= EASY_DAMAGE;
  const { defense, thorns: spikes, secondWind, powers } = derive(character), thorns = powers.includes('troupeau') ? spikes * 2 : spikes;
  if (powers.includes('passage') && Math.random() < 1 / 6) { floatText(player.x, player.y, 'Traversé', '#b9d6e8'); play('elan', { rate: 1.3 }); return; }
  let damage = Math.max(1, Math.round(power * (0.85 + Math.random() * 0.3) * 20 / (20 + defense)));
  if (glass.active()) damage = glass.absorb(damage);
  player.hp -= damage; player.flash = 0.15; play(glass.active() ? player.hp <= 0 ? 'mortIsaure' : 'blesseIsaure' : player.hp <= 0 ? 'mortHeros' : 'blesse', { gap: 160 });
  if (thorns && attacker) { damageEnemy(attacker, thorns, false, '#c9d98a'); if (powers.includes('troupeau')) attacker.stun = Math.max(attacker.stun || 0, attacker.boss ? 0.15 : 0.6); }
  floatText(player.x, player.y, `-${damage}`, '#ff7a66');
  if (player.hp <= 0 && secondWind && !(player.wind > 0)) {
    player.hp = derive(character).maxHp * secondWind / 100; player.wind = 60; play('cercle'); say('La Peau du Dernier Feu vous retient.');
    world.rings.push({ x: player.x, y: player.y, radius: 90, age: 0, life: 0.5 });
  }
  if (player.hp <= 0) {
    const lost = Math.ceil(character.gold * DEATH_GOLD_LOSS);
    player.dying = 1.6; player.hp = 0; target = lootTarget = placeTarget = queued = null;
    afterDeath = () => {
      character.gold -= lost; field = null; expedition = []; persist();
      enterCamp(`Vous êtes tombé${glass.active() ? 'e' : ''}. On vous ramène au camp, ${lost} or en moins.`);
    };
  }
  updateHud();
}

/* ---------- Boucle de jeu ---------- */
function walk(dx, dy, speed, dt, goal = null) {
  if (player.slow > 0) speed *= 0.6;
  if (glass.me.breath) speed *= 0.35;
  const x = player.x, y = player.y;
  const dir = steer(world, player, { x: dx, y: dy }, 9, { enemies: world.enemies, goal, dt }), l = Math.hypot(dir.x, dir.y);
  if (l > 0.01) player.dir = { x: dir.x / l, y: dir.y / l };
  moveActor(world, player, dir.x * speed * dt, dir.y * speed * dt, 9);
  const moved = Math.hypot(player.x - x, player.y - y), before = player.step;
  // Un cycle = deux foulées. Plus on va vite, plus la foulée s'allonge : la cadence, elle, change peu.
  player.step += moved / (STRIDE * (speed / 145) ** 0.6);
  // Le pied droit touche le sol au début du cycle, le gauche à la moitié.
  const foot = Math.floor(player.step * 2);
  if (Math.floor(before * 2) !== foot) play(world.grid && world.look !== 'bois' ? 'pasPierre' : 'pasTerre', { rate: foot % 2 ? 0.95 : 1.03, gain: (speed < 120 ? 0.75 : 1) * (glass.active() ? 0.45 : 1) }), glass.active() && foot % 2 && play('larme', { gain: 0.16, rate: 0.9 }); // elle marche sans bruit : on entend son verre
  player.moving = moved > 8 * dt;
}

function walkTo(point, range, dt) {
  const dx = point.x - player.x, dy = point.y - player.y, d = Math.hypot(dx, dy);
  if (d <= range) return true;
  walk(dx / d, dy / d, Math.min(145 * (1 + derive(character).speed / 100), d / dt), dt, point);
  return false;
}

const steering = () => Math.hypot(stick.x, stick.y) > 0.12 || ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'q', 'a', 'd', 'z', 'w', 's'].some(k => keys[k]);
const reach = () => classOf(character).reach || REACH - 14;
// À distance, il faut aussi voir la cible.
const strikeRange = e => (classOf(character).reach && !isVisible(world, e) ? 20 : reach()) + e.radius;
function updatePlayer(dt) {
  player.moving = false;
  attackTimer -= dt;
  player.swing = Math.max(0, player.swing - dt); player.flash = Math.max(0, player.flash - dt);
  if (player.dash) { player.pull = null; updateDash(dt); return; }
  if (player.pull) { const p = player.pull; moveActor(world, player, p.x * dt, p.y * dt, 9); if ((p.left -= dt) <= 0) player.pull = null; return; }
  let sx = stick.x, sy = stick.y;
  if (keys.arrowleft || keys.q || keys.a) sx--;
  if (keys.arrowright || keys.d) sx++;
  if (keys.arrowup || keys.z || keys.w) sy--;
  if (keys.arrowdown || keys.s) sy++;
  if (Math.hypot(sx, sy) > 0.12) {
    const dir = screenToWorldDirection(sx, sy);
    walk(dir.x, dir.y, 145 * (1 + derive(character).speed / 100), dt); target = lootTarget = placeTarget = null; crossPassage();
    // Coup armé : il part en marchant, dès qu'un ennemi est à portée d'arme.
    if (queued) {
      const near = e => e?.alive && isVisible(world, e) && Math.hypot(e.x - player.x, e.y - player.y) <= strikeRange(e) + 4;
      const e = near(focus) ? focus : near(nearest(world, player, 80)) ? nearest(world, player, 80) : null;
      if (e) attack(e);
    }
    if (player.swing > 0 && player.facing) player.dir = player.facing; // on regarde ce qu'on frappe
  } else if (target?.alive) {
    if (walkTo(target, strikeRange(target), dt)) {
      attack(target);
    }
  } else if (queued && focus && Math.hypot(focus.x - player.x, focus.y - player.y) < SKILLS.braise.range) target = focus; // joystick lâché : il va frapper
  else if (reach() > REACH && focus?.awake && !lootTarget && !placeTarget && isVisible(world, focus) && Math.hypot(focus.x - player.x, focus.y - player.y) < strikeRange(focus)) attack(focus); // immobile, elle souffle sur l'ennemi désigné
  else if (lootTarget) {
    if (lootTarget.taken) lootTarget = null;
    else if (walkTo(lootTarget, 34, dt)) { lootTarget.ignored = false; pickup(lootTarget); lootTarget = null; }
  }
  else if (placeTarget) {
    const place = placeTarget;
    if (walkTo(place, place.radius + 24, dt) && !(place.opening > 0)) { placeTarget = null; interact(place); }
  }
}

function updateEnemies(dt) {
  const alive = world.enemies = world.enemies.filter(e => e.alive);
  for (const e of alive) {
    if (e.burn > 0) {
      e.burn -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.75; damageEnemy(e, e.burnDamage, false, '#ff9a4a'); if (!e.alive) continue; }
    }
    if (e.stun > 0) { e.stun -= dt; e.flash = Math.max(0, e.flash - dt); continue; }
    e.flash = Math.max(0, e.flash - dt); e.cooldown -= dt;
    prey = adventure.prey(e, glass.prey(e));
    const d = Math.hypot(prey.x - e.x, prey.y - e.y), sees = isVisible(world, e);
    if (!e.awake) {
      if (!(e.hp < e.maxHp || (sees && d < (world.grid ? 300 : 230)))) continue;
      e.awake = true;
      if (e.type === 'charognard') sound('belement', e, { rate: e.legend ? 0.6 : e.champion ? 0.75 : 1, gap: 250 });
      if (e.legend) { sound('rugissement', e, { rate: 1.25 }); say(`${e.name} !`); }
      if (e.boss) { sound(e.type === 'eteigneur' ? 'souffleNoir' : e.type === 'gardienne' ? 'corne' : 'rugissement', e); if (e.type === 'eteigneur') { say('Corvin souffle les braseros. Rallumez-les en passant tout près !'); toast = 5; } updateTheme(); if (glass.active() && BOSS_WORDS[e.type] && e.type !== 'eteigneur') { say(BOSS_WORDS[e.type].replace('Isaure', isaureName(character))); toast = 5; } }
    } else if (!world.grid && d > 480 && !e.called) { e.awake = false; continue; }
    if ((e.voice -= dt) <= 0) { e.voice = 4 + Math.random() * 6; if (IDLE_SOUND[e.type]) sound(IDLE_SOUND[e.type], e, { rate: e.legend ? 0.62 : e.champion ? 0.8 : 1, gap: 400 }); }
    e.veiled = e.ai !== 'support' && alive.some(o => o.ai === 'support' && o.alive && o.awake && !(o.stun > 0) && Math.hypot(o.x - e.x, o.y - e.y) < FAMILIES.pleureuse.veil);
    e.numb = Math.max(0, (e.numb || 0) - dt); e.animTime = Math.max(0, e.animTime - dt); e.open = Math.max(0, e.open - dt);
    if (e.strike > 0) { // coup de mêlée en cours : on peut encore l'esquiver
      if ((e.strike -= dt) <= 0 && d < 30 + e.radius + (prey.still ? prey.radius : 0)) { if (prey !== player) { prey.hp -= e.damage * (prey.still ? 0.6 : 1); prey.flash = 0.15; if (prey.kind) sound(prey.still ? 'impactFonte' : 'impactLaine', e, { gap: 300 }); continue; } hurtPlayer(e.damage, e); if (FAMILIES[e.type].slow) player.slow = FAMILIES[e.type].slow; if (TRAITS[e.trait]?.drain) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * TRAITS[e.trait].drain); }
      continue;
    }
    if (e.charge) { (e.ai === 'diver' ? updateDive : updateCharge)(e, dt); continue; }
    if (e.beam) { updateBeam(e, dt); continue; }
    if (e.opening > 0 && (e.opening -= dt) <= 0) { e.open = FURNACE.time; sound('fourOuvert', e); say('Le four d’Orvain est ouvert : frappez !'); }
    if (e.wind > 0) { e.wind -= dt; continue; } // immobile pendant une frappe annoncée
    BRAINS[e.ai](e, d, sees, dt);
  }
  for (let i = 0; i < alive.length; i++) {
    separate(player, alive[i], 12 + alive[i].radius, alive[i].boss ? 1 : 0);
    for (let j = i + 1; j < alive.length; j++) separate(alive[i], alive[j], alive[i].radius + alive[j].radius + 1, alive[i].boss ? 0 : alive[j].boss ? 1 : 0.5);
  }
  if (world.grid) { for (const e of alive) moveActor(world, e, 0, 0, e.radius); moveActor(world, player, 0, 0, 9); }
}

/* ---------- Comportements des monstres ---------- */
function stepEnemy(e, dt, away = false) {
  const pace = e.speed * glass.pace(e) * (e.numb > 0 ? e.boss ? 0.8 : 0.6 : 1);
  let dir = prey && prey !== player ? pathDirection({}, e, prey) : pathDirection(world, e, player);
  e.dir = dir;
  if (away) { const d = Math.hypot(e.x - prey.x, e.y - prey.y) || 1; dir = { x: (e.x - prey.x) / d, y: (e.y - prey.y) / d }; }
  if (!world.grid) dir = steer(world, e, dir, e.radius, { dt });
  moveActor(world, e, dir.x * pace * dt, dir.y * pace * dt, e.radius);
  e.step += pace * dt * 0.12;
}
function animate(e, length) { e.animTime = e.animLength = length; const a = angleTo(e); e.dir = { x: Math.cos(a), y: Math.sin(a) }; }
function shoot(e, angle, speed = 190) {
  world.shots.push({ x: e.x, y: e.y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, left: 2.2, damage: e.damage });
  sound('crachat', e);
}
const hazard = (x, y, radius, delay, damage) => world.hazards.push({ x, y, radius, age: 0, delay, damage });
const angleTo = e => Math.atan2((prey || player).y - e.y, (prey || player).x - e.x);
function summon(e, count) {
  sound(e.boss ? 'rugissement' : 'cloche', e);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = makeEnemy('squelette', e.x, e.y, e.level, Math.random);
    Object.assign(s, { minion: true, owner: e, awake: true, stun: 0.6 });
    moveActor(world, s, Math.cos(a) * 45, Math.sin(a) * 45, s.radius);
    world.enemies.push(s); world.rings.push({ x: s.x, y: s.y, radius: 26, age: 0, life: 0.5 });
  }
}

// Crabe : fonce en ligne droite, puis reste sonné, carapace ouverte.
function updateCharge(e, dt) {
  const c = e.charge;
  if (c.warn > 0) { c.warn -= dt; return; }
  const x = e.x, y = e.y; moveActor(world, e, c.x * 400 * dt, c.y * 400 * dt, e.radius); c.left -= dt; e.step += dt * 9;
  if (!c.hit && Math.hypot(player.x - e.x, player.y - e.y) < e.radius + 17) { c.hit = true; if (!player.dash) { hurtPlayer(e.damage * 1.3, e); player.pull = { x: c.x * 230, y: c.y * 230, left: 0.18 }; } }
  if (c.left <= 0 || Math.hypot(e.x - x, e.y - y) < 120 * dt) { e.charge = null; e.stun = 1.5; e.cooldown = FAMILIES[e.type].rate; sound('impactCoque', e, { rate: 0.7 }); }
}
// Gardienne : deux faisceaux opposés qui tournent. Elle ne se protège plus pendant ce temps.
function updateBeam(e, dt) {
  const b = e.beam, d = Math.hypot(player.x - e.x, player.y - e.y);
  if (b.warn > 0) { if ((b.warn -= dt) <= 0) { e.open = b.left; say('Sa lampe est allumée : tournez avec le faisceau et frappez !'); } return; }
  b.angle += b.spin * dt; b.tick -= dt; b.left -= dt;
  const gap = Math.abs(Math.sin(Math.atan2(player.y - e.y, player.x - e.x) - b.angle));
  if (d < b.length && b.tick <= 0 && gap < Math.sin(b.width) + 5 / Math.max(20, d) && !player.dash) { b.tick = 0.45; hurtPlayer(e.damage * 0.9); }
  if (b.left <= 0) { e.beam = null; e.cooldown = 1.4; }
}

// Cormoran : pique en ligne droite, puis se pose un instant, essoufflé.
function updateDive(e, dt) {
  const c = e.charge; if (c.warn > 0) { c.warn -= dt; return; }
  moveActor(world, e, c.x * 430 * dt, c.y * 430 * dt, e.radius); c.left -= dt; e.step += dt * 8;
  if (!c.hit && Math.hypot(prey.x - e.x, prey.y - e.y) < e.radius + 15) { c.hit = true; if (prey !== player) { prey.hp -= e.damage; prey.flash = 0.15; } else if (!player.dash) hurtPlayer(e.damage * 1.2, e); }
  if (c.left <= 0) { e.charge = null; e.stun = 0.7; e.cooldown = FAMILIES[e.type].rate * (0.7 + Math.random() * 0.6); }
}
// L'Éteigneur souffle un brasero ; le héros les rallume en passant à côté.
function tendBraziers(e, dt) {
  const goal = [...adventure.lampRound()].reverse(); // sa tournée, à l'envers
  if (world.vigil > 0 && (world.vigil -= dt) <= 0) { for (const b of world.braziers) { snuff(b); b.good = false; } world.round = 0; e.cooldown = Math.max(e.cooldown, 1.2); say('Corvin se relève et souffle les quatre feux.'); }
  world.braziers.forEach((b, i) => {
    b.name = FIRES[i]; b.rest = Math.max(0, b.rest - dt);
    const d = Math.hypot(player.x - b.x, player.y - b.y); if (d > 74) b.near = false;
    if (!b.lit && !b.rest && d < 44) {
      b.lit = true; b.type = 'brasero'; play('braise'); world.rings.push({ x: b.x, y: b.y, radius: 90, age: 0, life: 0.5 }); const n = litCount();
      say(n >= 3 ? `${n} feux allumés : il brûle, frappez !` : `${n} feu${n > 1 ? 'x' : ''} sur 4 : encore de la lumière !`);
      if (n === 4) { e.stun = 2.2; sound('mortEteigneur', e, { gain: 0.6, rate: 1.2 }); say('Quatre feux ! Corvin vacille : frappez !'); }
    }
    if (b.lit && !b.near && d < 44 && !(world.vigil > 0)) { b.near = true; visit(e, b, i, goal); }
  });
}
// Passer près d'un feu allumé compte dans l'ordre, même s'il brûlait déjà.
function visit(e, b, i, goal) {
  const step = world.round || 0;
  if (goal[step] === i) {
    b.good = true; world.round = step + 1; play('cloche', { rate: 0.9 + step * 0.18, gain: 0.7 });
    if (world.round < 4) { say('Une note juste. Corvin tressaille.'); return; }
    world.vigil = 10; e.stun = 4; e.snuffing = false; e.wind = 0; world.hazards = []; world.shots = []; world.night = 0;
    for (const o of world.braziers) { o.lit = true; o.type = 'brasero'; o.good = true; o.rest = 0; world.rings.push({ x: o.x, y: o.y, radius: 110, age: 0, life: 0.8 }); }
    play('niveau'); sound('mortEteigneur', e, { gain: 0.7, rate: 1.2 }); say('« Qui… refait ma tournée ? » Corvin tombe à genoux et n’éteint plus rien. Frappez !'); toast = 5;
  } else if (step && goal[step - 1] !== i) { // repasser au dernier feu juste ne casse rien
    for (const o of world.braziers) o.good = false; world.round = 0; if (goal[0] === i) { b.good = true; world.round = 1; play('cloche', { rate: 0.9, gain: 0.7 }); } else { play('impactFonte', { rate: 0.6, gain: 0.5 }); if (litCount() < 4) say('La note retombe. Ce n’était pas le bon feu.'); }
  }
}
const snuff = b => { b.lit = false; b.type = 'brasero_froid'; b.rest = 3; sound('souffleNoir', b, { gain: 0.8 }); };

const BRAINS = {
  thrower(e, d, sees, dt) { // garde ses distances, et brûle le sol sous vos pieds
    const f = FAMILIES[e.type];
    if (d < 26 + e.radius && e.cooldown > 0.5 && !(e.nip > 0)) { e.nip = 1.3; e.strike = 0.24; animate(e, 0.45); }
    e.nip = Math.max(0, (e.nip || 0) - dt);
    if (!sees || d > f.range) stepEnemy(e, dt); else if (d < 100) stepEnemy(e, dt, true);
    if (sees && d < f.range + 25 && e.cooldown <= 0) { e.cooldown = f.rate * (0.8 + Math.random() * 0.4); e.wind = 0.4; animate(e, 0.7); sound('lance', e); world.hazards.push({ x: prey.x, y: prey.y, radius: 42, age: 0, delay: 0.95, damage: e.damage * 0.85, oil: true, from: { x: e.x, y: e.y } }); }
  },
  diver(e, d, sees, dt) { // tourne autour de sa proie, puis pique
    e.side ||= Math.random() < 0.5 ? -1 : 1; const a = Math.atan2(e.y - prey.y, e.x - prey.x) + e.side * 0.5, gx = prey.x + Math.cos(a) * 150, gy = prey.y + Math.sin(a) * 150, l = Math.hypot(gx - e.x, gy - e.y) || 1;
    if (d > 330 || !sees) stepEnemy(e, dt); else { const v = e.speed * glass.pace(e); moveActor(world, e, (gx - e.x) / l * v * dt, (gy - e.y) / l * v * dt, e.radius); e.dir = { x: (gx - e.x) / l, y: (gy - e.y) / l }; e.step += v * dt * 0.07; }
    if (sees && d < 260 && e.cooldown <= 0) { const g = angleTo(e), x = Math.cos(g), y = Math.sin(g), left = Math.min(0.75, (d + 90) / 430); e.charge = { x, y, left, warn: 0.55, hit: false }; animate(e, 1.1); sound('cri', e, { gap: 200 }); for (let i = 1; i <= 3; i++) world.hazards.push({ x: e.x + x * left * 143 * i, y: e.y + y * left * 143 * i, radius: 17, age: 0, delay: 0.55, damage: 0, mark: true }); }
  },
  snuffer(e, d, sees, dt) {
    if (!world.begun) { world.begun = true; }
    e.open = litCount() >= 3 ? 0.2 : 0;
    if (e.stun > 0) return;
    if (!e.enraged && e.hp < e.maxHp / 2 && !(world.vigil > 0)) {
      e.enraged = true; world.night = 7; e.cooldown = 2.2; for (const b of world.braziers) { snuff(b); b.rest = 2; } sound('souffleNoir', e, { rate: 0.7 }); say('Corvin souffle tout : la grande nuit tombe !'); toast = 4;
      ['maree', 'cormoran', 'cormoran'].forEach((type, i) => { const a = i * 2.1, s = makeEnemy(type, e.x, e.y, e.level, Math.random); Object.assign(s, { minion: true, owner: e, awake: true, stun: 0.8 }); moveActor(world, s, Math.cos(a) * 58, Math.sin(a) * 58, s.radius); world.enemies.push(s); load(type); });
      return;
    }
    if (e.snuffing) { e.snuffing = false; const b = e.mark; if (b?.lit) { snuff(b); if (Math.hypot(player.x - b.x, player.y - b.y) < 60 && !player.dash) hurtPlayer(e.damage * 0.8); } e.cooldown = 1; return; }
    if (d > 62) stepEnemy(e, dt);
    if (e.cooldown > 0 || !sees) return;
    e.cooldown = FAMILIES[e.type].rate * (e.enraged ? 0.78 : 1);
    const lit = world.braziers.filter(b => b.lit), a = angleTo(e), move = e.attackIndex++ % 4;
    if (lit.length && !(world.vigil > 0) && (move === 1 || (move === 3 && lit.length > 1))) { // il vise un feu : on le voit venir
      const b = lit.sort((p, q) => Math.hypot(p.x - e.x, p.y - e.y) - Math.hypot(q.x - e.x, q.y - e.y))[0], g = Math.atan2(b.y - e.y, b.x - e.x);
      e.mark = b; e.snuffing = true; e.wind = 1.25; animate(e, 1.35); e.dir = { x: Math.cos(g), y: Math.sin(g) }; sound('menace', e, { rate: 0.8 }); world.hazards.push({ x: b.x, y: b.y, radius: 56, age: 0, delay: 1.25, damage: 0, mark: true, cold: true });
    } else if (move === 0) { sound('menace', e); e.wind = 0.8; animate(e, 1); hazard(player.x, player.y, 78, 0.8, e.damage * 1.35); if (e.enraged) hazard(e.x, e.y, 95, 1.15, e.damage * 1.2); }
    else if (move === 2) { sound('souffleNoir', e, { rate: 1.3 }); e.wind = 0.6; animate(e, 0.8); for (let i = 0; i < 14; i++) if (i % 5) shoot(e, a + i / 14 * 6.283, 140 + (i % 2) * 45); }
    else { sound('menace', e); e.wind = 0.9; animate(e, 1); for (const s of [-0.34, 0, 0.34]) for (let i = 1; i <= 4; i++) hazard(e.x + Math.cos(a + s) * i * 66, e.y + Math.sin(a + s) * i * 66, 34, 0.55 + i * 0.16, e.damage); }
  },
  harpooner(e, d, sees, dt) {
    const f = FAMILIES[e.type];
    if (e.aiming) { // le harpon part après un temps de visée
      e.aiming = false; const a = angleTo(e);
      if (sees) { world.shots.push({ x: e.x, y: e.y, from: { x: e.x, y: e.y }, harpoon: true, dx: Math.cos(a) * 330, dy: Math.sin(a) * 330, left: 0.95, damage: e.damage }); sound('harpon', e); }
      return;
    }
    if (!sees || d > f.range) stepEnemy(e, dt); else if (d < 110) stepEnemy(e, dt, true);
    if (sees && d < f.range + 15 && d > 60 && e.cooldown <= 0) { e.cooldown = f.rate; e.wind = 0.55; e.aiming = true; animate(e, 1); }
  },
  charger(e, d, sees, dt) {
    if (d > 45) stepEnemy(e, dt);
    if (sees && d < 230 && e.cooldown <= 0) {
      const a = angleTo(e), x = Math.cos(a), y = Math.sin(a), left = Math.min(0.62, (d + 70) / 400);
      e.charge = { x, y, left, warn: 0.7, hit: false }; animate(e, 1.3); sound('menace', e, { rate: 1.3 });
      for (let i = 1; i <= 4; i++) world.hazards.push({ x: e.x + x * left * 100 * i, y: e.y + y * left * 100 * i, radius: 24, age: 0, delay: 0.7, damage: 0, mark: true });
    } else if (d < 24 + e.radius && e.cooldown > 0.6 && !(e.nip > 0)) { e.nip = 1; e.strike = 0.24; animate(e, 0.45); }
    e.nip = Math.max(0, (e.nip || 0) - dt / 1.3);
  },
  support(e, d, sees, dt) { // reste derrière ses alliés, qu'elle voile de brume
    const friend = world.enemies.find(o => o.alive && o !== e && o.ai !== 'support' && Math.hypot(o.x - e.x, o.y - e.y) < 420);
    if (d < 170) stepEnemy(e, dt, true);
    else if (friend && Math.hypot(friend.x - e.x, friend.y - e.y) > 110) { const l = Math.hypot(friend.x - e.x, friend.y - e.y); moveActor(world, e, (friend.x - e.x) / l * e.speed * dt, (friend.y - e.y) / l * e.speed * dt, e.radius); e.step += e.speed * dt * 0.12; }
    else if (d > 260) stepEnemy(e, dt);
    if (e.cooldown <= 0) { e.cooldown = 4.5; if (sees) { animate(e, 1); sound('plainte', e); if (!friend) shoot(e, angleTo(e), 150); } }
  },
  keeper(e, d, sees, dt) {
    if (d > 62) stepEnemy(e, dt);
    if (!e.enraged && e.hp < e.maxHp / 2) {
      e.enraged = true; sound('corne', e); say('Maëlys sonne la relève : ses noyés remontent !');
      ['noye', 'noye', 'pleureuse'].forEach((type, i) => { const a = i * 2.1, s = makeEnemy(type, e.x, e.y, e.level, Math.random); Object.assign(s, { minion: true, owner: e, awake: true, stun: 0.6 }); moveActor(world, s, Math.cos(a) * 58, Math.sin(a) * 58, s.radius); world.enemies.push(s); });
    }
    if (!sees || e.cooldown > 0) return;
    e.cooldown = FAMILIES[e.type].rate * (e.enraged ? 0.8 : 1);
    const move = e.attackIndex++ % 4, a = angleTo(e);
    if (move === 0 || move === 2) { sound('menace', e); e.wind = 0.85; animate(e, 1.05); hazard(player.x, player.y, 80, 0.85, e.damage * 1.4); if (move === 2) for (const s of [-1, 1]) hazard(player.x + Math.cos(a + s * 1.57) * 105, player.y + Math.sin(a + s * 1.57) * 105, 55, 1.15, e.damage); }
    else if (move === 1) { // trois lames d'eau avec un passage
      sound('vague', e); e.wind = 1; animate(e, 1.1); const open = Math.floor(Math.random() * 5);
      for (let r = 1; r <= 3; r++) for (let i = 0; i < 5; i++) if (i !== open) { const g = a + (i - 2) * 0.42; hazard(e.x + Math.cos(g) * r * 92, e.y + Math.sin(g) * r * 92, 40, 0.55 + r * 0.32, e.damage * 1.1); }
    } else { sound('corne', e); animate(e, 1); e.beam = { angle: a + 1.1, spin: (Math.random() < 0.5 ? -1 : 1) * (e.enraged ? 1.15 : 0.95), left: 3.6, warn: 1, tick: 0, width: 0.17, length: 330 }; }
  },
  melee(e, d, sees, dt) {
    const wide = prey.still ? prey.radius : 0;
    if (d > 17 + e.radius + wide) stepEnemy(e, dt);
    if (d < 24 + e.radius + wide && e.cooldown <= 0) { e.cooldown = 1.2; e.strike = 0.24; animate(e, 0.45); }
  },
  ranged(e, d, sees, dt) {
    const f = FAMILIES[e.type];
    if (!sees || d > f.range) stepEnemy(e, dt); else if (d < 95) stepEnemy(e, dt, true);
    if (sees && d < f.range + 20 && e.cooldown <= 0) { e.cooldown = f.rate; animate(e, 0.5); shoot(e, angleTo(e)); }
  },
  heavy(e, d, sees, dt) {
    if (d > 60) stepEnemy(e, dt);
    else if (e.cooldown <= 0) { e.cooldown = FAMILIES[e.type].rate; e.wind = 0.85; animate(e, 1.1); sound('menace', e, { rate: 1.2 }); hazard(prey.x, prey.y, 52, 0.85, e.damage); }
  },
  summoner(e, d, sees, dt) {
    const f = FAMILIES[e.type];
    if (!sees || d > 240) stepEnemy(e, dt); else if (d < 140) stepEnemy(e, dt, true);
    if (sees && e.cooldown <= 0 && world.enemies.filter(o => o.alive && o.owner === e).length < f.minions) {
      e.cooldown = f.rate; e.wind = 0.5; animate(e, 0.7); summon(e, 1);
    }
  },
  boss(e, d, sees, dt) {
    if (d > 60) stepEnemy(e, dt);
    if (!e.enraged && e.hp < e.maxHp / 2) { e.enraged = true; summon(e, 3); say('Orvain frappe l’enclume : les morts répondent !'); }
    if (!sees || e.cooldown > 0) return;
    e.cooldown = FAMILIES[e.type].rate * (e.enraged ? 0.75 : 1);
    // À bout portant, il préfère balayer autour de lui.
    sound('menace', e);
    let move = e.attackIndex++ % 4; const a = angleTo(e);
    if (d < 85 && move !== 3 && Math.random() < 0.5) { move = 3; e.attackIndex = 0; }
    if (move === 0) { e.wind = 0.9; animate(e, 1.1); hazard(player.x, player.y, 78, 0.9, e.damage * 1.3); }
    else if (move === 1) { e.wind = 0.5; animate(e, 0.6); for (let i = 0; i < 12; i++) shoot(e, a + i / 12 * Math.PI * 2, 150); }
    else if (move === 2) { e.wind = 0.8; animate(e, 0.9); for (let i = 1; i <= 5; i++) hazard(e.x + Math.cos(a) * i * 64, e.y + Math.sin(a) * i * 64, 44, 0.5 + i * 0.15, e.damage * 1.1); }
    else {
      // Grand balayage : il faut s'éloigner, puis revenir frapper le four ouvert.
      e.wind = 1 + FURNACE.time; e.open = 0; e.opening = 1; animate(e, 1.2);
      hazard(e.x, e.y, 118, 1, e.damage * 2);
    }
  }
};

function updateDangers(dt) {
  for (const s of world.shots) {
    s.x += s.dx * dt; s.y += s.dy * dt; s.left -= dt;
    if (!isFloor(world, s.x, s.y)) s.left = 0;
    else if (world.decoy && Math.hypot(s.x - world.decoy.x, s.y - world.decoy.y) < 15) { s.left = 0; world.decoy.hp -= s.damage; world.decoy.flash = 0.15; }
    else if (world.ally && Math.hypot(s.x - world.ally.x, s.y - world.ally.y) < 6 + world.ally.radius) { s.left = 0; world.ally.hp -= s.damage * 0.7; world.ally.flash = 0.15; }
    else if (Math.hypot(s.x - player.x, s.y - player.y) < 15) {
      s.left = 0;
      if (!player.dash) {
        hurtPlayer(s.damage);
        if (s.harpoon && !(player.dying > 0)) { const l = Math.hypot(s.from.x - player.x, s.from.y - player.y) || 1, pull = Math.min(150, Math.max(0, l - 40)); player.pull = { x: (s.from.x - player.x) / l * pull / 0.3, y: (s.from.y - player.y) / l * pull / 0.3, left: 0.3 }; target = null; play('chaine'); }
      }
    }
  }
  world.shots = world.shots.filter(s => s.left > 0);
  for (const h of world.hazards) {
    h.age += dt;
    if (h.age >= h.delay && !h.done) { h.done = true; if (h.mark) continue; if (h.oil) { (world.pools ||= []).push({ x: h.x, y: h.y, r: h.radius * 0.85, left: 4, damage: h.damage * 0.35 }); sound('huile', h); } if (world.ally && Math.hypot(h.x - world.ally.x, h.y - world.ally.y) < h.radius + world.ally.radius) { world.ally.hp -= h.damage * 0.5; world.ally.flash = 0.15; } sound('fracas', h, { gain: h.radius / 90, rate: 1.25 - h.radius / 300 }); if (!player.dash && Math.hypot(h.x - player.x, h.y - player.y) < h.radius + 5) hurtPlayer(h.damage); if (world.decoy && Math.hypot(h.x - world.decoy.x, h.y - world.decoy.y) < h.radius + 5) world.decoy.hp -= h.damage; }
  }
  world.hazards = world.hazards.filter(h => h.age < h.delay + 0.2);
}

function update(dt) {
  for (const c of world.corpses) c.age += dt;
  world.corpses = world.corpses.filter(c => c.age < 14);
  if (player.dying > 0) {
    player.dying -= dt; for (const e of world.effects) e.age += dt;
    if (player.dying <= 0) { const go = afterDeath; afterDeath = null; go?.(); }
    return;
  }
  updateAim(dt); updatePlayer(dt); updateVision(world, player); updateSkills(dt); updateEnemies(dt); updateDangers(dt);
  for (const drop of world.loot) {
    if (!drop.heard) { // annonce sonore des chutes, plus marquée pour les beaux objets
      drop.heard = true; const q = drop.item?.quality;
      if (q) sound(q === 'unique' ? 'unique' : q === 'rare' ? 'rare' : 'chuteObjet', q === 'unique' ? null : drop, { gap: 90 });
    }
    const d = Math.hypot(drop.x - player.x, drop.y - player.y);
    if (drop.ignored) { if (d > 70) drop.ignored = false; }
    else if (d < (drop.kind === 'item' ? 48 : 40)) pickup(drop); // sans avoir à marcher pile dessus
  }
  world.loot = world.loot.filter(l => !l.taken);
  for (const e of world.effects) e.age += dt;
  world.effects = world.effects.filter(e => e.age < 0.9);
  for (const p of world.places) if (p.opening > 0) p.opening -= dt;
  if (world.braziers && world.boss?.alive && world.boss.awake) tendBraziers(world.boss, dt); // même quand Corvin prépare un coup ou vacille
  adventure.update(dt); if (world.night > 0) world.night -= dt;
  spawnTimer += dt;
  if (!world.camp && !world.grid && spawnTimer > 7) { spawnTimer = 0; if (!world.event && world.enemies.length < (world.region ? 15 : 11)) spawnEnemy(world, character.level, player); }
  if (toast > 0 && (toast -= dt) <= 0) $('message').textContent = world.camp ? 'Touchez un habitant, le coffre ou la route.' : HINT;
  if (travel) { const go = travel; travel = null; go(); }
}

function loop(time) {
  if (world) watchSpeed(time - last);
  if (isTesting()) showSpeed(time - last);
  const dt = Math.min(0.04, (time - last) / 1000 || 0.001); last = time;
  if (world) {
    if (!paused()) update(dt);
    render(ctx, W, H, player, world, target || focus, placeTarget, mapSpot(), quality);
  }
  requestAnimationFrame(loop);
}

/* ---------- Commandes ---------- */
const stickEl = $('stick'), nub = $('nub');
function setStick(e) {
  const r = stickEl.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const m = Math.min(1, Math.hypot(dx, dy) / 38), a = Math.atan2(dy, dx);
  stick.x = Math.cos(a) * m; stick.y = Math.sin(a) * m;
  nub.style.transform = `translate(${stick.x * 38}px,${stick.y * 38}px)`;
}
function stopStick() { stick.active = false; stick.x = stick.y = 0; nub.style.transform = ''; }
stickEl.addEventListener('pointerdown', e => { stick.active = true; stickEl.setPointerCapture(e.pointerId); setStick(e); });
stickEl.addEventListener('pointermove', e => { if (stick.active) setStick(e); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) stickEl.addEventListener(type, stopStick);

canvas.addEventListener('pointerdown', e => {
  if (!world) return;
  let span = 0; // distance de l'objet retenu
  // tall : hauteur de l'image. On peut toucher l'objet n'importe où entre son pied et son nom.
  const near = (list, lift, max, tall = () => 0) => {
    let best = null;
    for (const o of list) {
      const p = worldToScreen(o.x, o.y, W, H, player.x, player.y), up = p.y - lift - e.clientY;
      const d = span = Math.hypot(p.x - e.clientX, up - Math.max(0, Math.min(tall(o), up)));
      if (d < max) { max = d; best = o; }
    }
    span = max; return best;
  };
  const TALL = { stray: 28, brune: 56, breach: 78, npc: 56, merchant: 56, buoy: 60, crucible: 36, down: 34, up: 34 };
  const place = near(world.places.filter(o => !o.opened && isSeen(world, o)), 12, 46, o => o.tall || (o.art ? 84 : TALL[o.kind] || 20)), placeGap = place ? span : Infinity;
  const enemy = near(world.enemies.filter(o => o.alive && isVisible(world, o)), 18, 38);
  if (enemy && !(PASSAGES.has(place?.kind) && placeGap < span)) { placeTarget = null; target = chosen = enemy; lootTarget = null; return; }
  const drop = !(PASSAGES.has(place?.kind) && placeGap < 14) && near(world.loot.filter(o => isSeen(world, o)), 6, 44, o => o.kind === 'item' ? 38 + (o.stack || 0) * 18 : 16); // l'étiquette se touche aussi
  if (drop) { lootTarget = drop; target = placeTarget = queued = null; return; }
  if (place) { placeTarget = place; target = lootTarget = queued = null; }
});

// « click » n'est pas émis de façon fiable si un autre doigt tient le joystick.
for (const i of [0, 1, 2]) $('skill' + i).addEventListener('pointerdown', e => {
  held = { slot: i, time: 0, pointer: e.pointerId };
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* geste déjà terminé */ }
});
// L'attaque part au relâchement ; glisser le doigt hors du bouton l'annule.
for (const i of [0, 1, 2]) {
  $('skill' + i).addEventListener('pointerup', e => {
    if (held?.slot !== i || held.pointer !== e.pointerId) return;
    held = null; if (world) world.preview = null;
    const r = $('skill' + i).getBoundingClientRect();
    if (e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14) useSkill(i);
  });
  $('skill' + i).addEventListener('pointercancel', () => { held = null; if (world) world.preview = null; });
}
$('potion').addEventListener('pointerdown', () => {
  if (!world || paused() || player.dying > 0) return;
  const max = derive(character).maxHp;
  if (potionWait > 0) return;
  if (!character.potions) return say('Aucune potion disponible.');
  if (player.hp >= max) return say('Votre santé est au maximum.');
  const gain = Math.round(45 * (1 + derive(character).potion / 100));
  character.potions--; potionWait = POTION_DELAY; player.hp = Math.min(max, player.hp + gain); play('boire');
  if (derive(character).powers.includes('service')) { world.rings.push({ x: player.x, y: player.y, radius: 130, age: 0, life: 0.5 }); play('cercle', { gain: 0.7 }); for (const e of [...world.enemies]) if (e.alive && isVisible(world, e) && Math.hypot(e.x - player.x, e.y - player.y) < 130 + e.radius) ignite(e, 0.6); }
  floatText(player.x, player.y, `+${gain}`, '#8fd07a'); persist(); updateHud();
});
$('sortBag').onclick = sortBag;
// Réglages du son, aussi accessibles depuis le menu.
const openSound = () => { unlock(); stopStick(); keys = {}; $('soundOverlay').classList.remove('hidden'); };
$('soundBtn').onclick = $('menuSound').onclick = openSound;
$('closeSound').onclick = () => $('soundOverlay').classList.add('hidden');
$('soundOverlay').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) $('soundOverlay').classList.add('hidden'); });
for (const kind of ['effets', 'musique']) {
  const slider = $(`vol-${kind}`); slider.value = volume[kind] * 100;
  slider.addEventListener('input', () => setVolume(kind, slider.value / 100));
  slider.addEventListener('change', () => { if (kind === 'effets') play('objet'); });
}
// Côté du joystick : les compétences et la potion passent de l'autre côté.
const STICK_STORE = 'les-cendres-joystick-v1';
function setStickSide(side) {
  stopStick(); document.body.classList.toggle('stick-right', side === 'right');
  for (const b of document.querySelectorAll('[data-stick]')) b.classList.toggle('on', b.dataset.stick === side);
  try { localStorage.setItem(STICK_STORE, side); } catch { /* réglage non gardé */ }
}
let stickSide = 'left';
try { stickSide = localStorage.getItem(STICK_STORE) === 'right' ? 'right' : 'left'; } catch { /* réglage par défaut */ }
setStickSide(stickSide);
for (const b of document.querySelectorAll('[data-stick]')) b.onclick = () => setStickSide(b.dataset.stick);
// Marges : certains iPhone cachent les bords sous l'encoche ou les coins arrondis.
const EDGE_STORE = 'les-cendres-marges-v1';
function setEdges(mode) {
  document.body.dataset.edges = mode; planAt = null;
  for (const b of document.querySelectorAll('[data-edge]')) b.classList.toggle('on', b.dataset.edge === mode);
  try { localStorage.setItem(EDGE_STORE, mode); } catch { /* réglage non gardé */ }
}
let edges = 'normales';
try { edges = ['fines', 'larges'].find(m => m === localStorage.getItem(EDGE_STORE)) || edges; } catch { /* réglage par défaut */ }
setEdges(edges);
for (const b of document.querySelectorAll('[data-edge]')) b.onclick = () => setEdges(b.dataset.edge);
for (const b of document.querySelectorAll('[data-image]')) { b.classList.toggle('on', b.dataset.image === graphics); b.onclick = () => setGraphics(b.dataset.image); }
document.addEventListener('click', e => { if (e.target.closest('button')) play('toucher'); });
$('testBtn').onclick = openTest;
$('closeTest').onclick = () => hide('testOverlay');
$('testOverlay').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) hide('testOverlay'); });
$('testToggle').onclick = () => { persist(); setTesting(!isTesting()); hide('soundOverlay'); switchCharacter(); if (world) say(isTesting() ? 'Mode test : ouvrez le bouton Test.' : 'Votre vraie partie est de retour.'); };
$('menuHeroes').onclick = $('changeHero').onclick = openRoster;
$('closeRoster').onclick = () => hide('rosterOverlay');
$('createHero').onclick = () => {
  const name = $('newName').value.replace(/\s+/g, ' ').trim().slice(0, 16);
  $('newName').blur();
  if (createHero({ name, class: newClass })) playHero(); else renderRoster('Création impossible : le navigateur refuse d’enregistrer.');
};
$('testCopy').onclick = () => { copyRealCharacter(); hide('testOverlay'); switchCharacter(); say('Copie de votre héros remise à neuf.'); };
$('testBtn').classList.toggle('hidden', !isTesting()); syncMode();
// Depuis l'accueil : entre directement en mode test et ouvre le panneau, ou en sort.
$('menuTest').onclick = () => { const on = !isTesting(); setTesting(on); switchCharacter(); if (on) { startGame(); openTest(); } };
for (const b of document.querySelectorAll('[data-easy]')) b.onclick = () => { character.easy = b.dataset.easy === '1'; character.hard = b.dataset.easy === '2'; setHard(character.hard); persist(); syncMode(); updateHud(); if (world && !world.camp) say('La difficulté changera pour les ennemis à venir.'); };
$('bestBuild').onclick = placeBest;
$('journalBtn').onclick = () => openJournal();
for (const [button, overlay] of [['closeJournal', 'journalOverlay'], ['closeForge', 'forgeOverlay'], ['closeTravel', 'travelOverlay']]) $(button).onclick = () => hide(overlay);
for (const id of ['journalOverlay', 'forgeOverlay', 'travelOverlay']) $(id).addEventListener('pointerdown', e => { if (e.target === e.currentTarget) hide(id); });
$('heroBtn').onclick = openHero;
$('closeHero').onclick = closeHero;
$('resetBuild').onclick = resetBuild;
$('heroOverlay').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) closeHero(); });
$('inventoryBtn').onclick = openInventory;
$('closeInventory').onclick = closeInventory;
$('inventoryOverlay').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) closeInventory(); });
$('start').onclick = startGame;
$('returnBtn').addEventListener('pointerdown', openBreach);
$('closeTrade').onclick = closeTrade;
$('tradeOverlay').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) closeTrade(); });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.key.toLowerCase()] = true; const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0 && !e.repeat) useSkill(n); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { keys = {}; held = null; stopStick(); });

updateSlots(); updateHud(); updateQuest(); requestAnimationFrame(loop);
const look = appearance(character), art = look.art;
$('start').disabled = $('menuTest').disabled = $('menuHeroes').disabled = true; $('start').textContent = 'Chargement…';
loadAll(['camp', 'landes', 'decor', 'dalles', 'taches', `${art.body}${look.armor}`, ...(look.weapon ? [`${art.weapon}${look.weapon}`] : []), ...(look.helm ? [`${art.helm}${look.helm}`] : []), 'icones', 'portraits', 'squelette', 'charognard']).then(() => {
  $('start').disabled = $('menuTest').disabled = $('menuHeroes').disabled = false; $('start').textContent = 'Rejoindre le camp';
  loadAll(['souffleur', 'gangue', 'sonneuse', ...(coastOpen() ? COAST_SHEETS : []), 'decor2']);
});
