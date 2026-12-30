import { WORLD_RADIUS } from './data.js';
import { rollItem, makeUnique, rollPiece, wearableAt } from './items.js';
import { makeEnemy, makeLegend, followers, pickFamily, coastPack, ISLE_PACKS } from './monsters.js';
import { collideGrid, isFloor } from './grid.js';
import { DUNGEON_NAME } from './dungeon.js';

let seed = 1;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function wildEnemy(x, y, level) {
  const type = pickFamily({ squelette: 6, charognard: 4, souffleur: level >= 3 ? 1.5 : 0 }, random);
  return makeEnemy(type, x, y, level, random, random() < 0.09);
}

function addPack(world, enemy) { world.enemies.push(enemy, ...followers(enemy, random)); }

export function createWorld(level = 1) {
  seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  const world = { seed, name: 'Landes grises', radius: WORLD_RADIUS, places: [], enemies: [], scenery: [], loot: [], effects: [], waves: [], rings: [], shots: [], hazards: [] };
  for (let i = 0; i < 70; i++) {
    const a = random() * Math.PI * 2, r = 80 + random() * (WORLD_RADIUS - 100);
    const rock = random() < 0.5;
    world.scenery.push({
      x: Math.cos(a) * r, y: Math.sin(a) * r,
      type: rock ? 'rock' : 'deadTree', radius: rock ? 13 : 8, size: 0.85 + random() * 0.5
    });
  }
  for (let i = 0; i < 14; i++) {
    const a = random() * Math.PI * 2, r = 250 + random() * 420;
    addPack(world, wildEnemy(Math.cos(a) * r, Math.sin(a) * r, level));
  }
  // L'entrée du donjon, toujours loin du départ et dégagée.
  const a = random() * Math.PI * 2, r = 400 + random() * 180;
  const entrance = { kind: 'down', name: DUNGEON_NAME, x: Math.cos(a) * r, y: Math.sin(a) * r, radius: 0 };
  world.places.push(entrance); world.objective = entrance;
  if (random() < 0.45) { const b = a + 1.5 + random() * 3; addPack(world, makeLegend('landes', Math.cos(b) * 420, Math.sin(b) * 420, level, random)); }
  world.scenery = world.scenery.filter(s => Math.hypot(s.x - entrance.x, s.y - entrance.y) > 75);
  return world;
}

// La Grève aux Épaves, bordée par la mer.
export const COAST_LEVEL = 2;
export function createCoast(level = 1) {
  seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  level += COAST_LEVEL;
  const radius = 800, world = { seed, name: 'Grève aux Épaves', region: 'cote', ground: 'greve', shore: 'mer', radius, places: [], enemies: [], scenery: [], loot: [], effects: [], waves: [], rings: [], shots: [], hazards: [] };
  const put = (type, count, r0, size) => { for (let i = 0; i < count; i++) { const a = random() * 6.283, r = 110 + Math.sqrt(random()) * (radius - 150); world.scenery.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, type, radius: r0, size: size + random() * 0.25 }); } };
  put('epave', 8, 27, 1); put('etrave', 8, 19, 1); put('rochemer', 26, 15, 0.9); put('pieux', 18, 12, 0.9); put('tonneaux', 8, 14, 0.95);
  const a = random() * 6.283, b = a + 2 + random() * 2.2;
  const hold = { kind: 'down', name: 'Cale du Grand Retour', art: 'cale', x: Math.cos(a) * 600, y: Math.sin(a) * 600, radius: 30 };
  const buoy = { kind: 'buoy', name: 'Bouée-cloche : sonnez pour défier la mer', x: Math.cos(b) * 470, y: Math.sin(b) * 470, radius: 17 };
  world.places.push(hold, buoy); world.objective = hold;
  world.scenery = world.scenery.filter(s => world.places.every(p => Math.hypot(s.x - p.x, s.y - p.y) > 125));
  for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283 + random() * 0.4, r = 270 + random() * 430; world.enemies.push(...coastPack(Math.cos(g) * r, Math.sin(g) * r, level, random)); }
  if (random() < 0.5) { const g = b + 1.5; addPack(world, makeLegend('greve', Math.cos(g) * 520, Math.sin(g) * 520, level, random)); }
  return world;
}

// L'Île du Phare noir : un camp de naufrageurs, des rochers, et la tour.
export const ISLE_LEVEL = 3;
export function createIsle(level = 1) {
  seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  level += ISLE_LEVEL;
  const radius = 690, world = { seed, name: 'Île du Phare noir', region: 'ile', ground: 'ecueil', shore: 'mer', radius, places: [], enemies: [], scenery: [], loot: [], effects: [], waves: [], rings: [], shots: [], hazards: [] };
  const a = random() * 6.283, polar = (g, r) => ({ x: Math.cos(g) * r, y: Math.sin(g) * r });
  world.start = polar(a + Math.PI, 560);
  const tower = { kind: 'down', name: 'Le Phare noir', art: 'phare', tall: 170, sea: true, ...polar(a, 330), radius: 40 };
  world.places.push(tower); world.objective = world.tower = tower;
  world.scenery.push({ ...polar(a + Math.PI + 0.1, 612), type: 'barque', radius: 24, size: 1 });
  // Trois campements autour d'un feu.
  world.camps = [1.35, -1.35, 2.35].map(g => polar(a + g + random() * 0.3, 400));
  for (const c of world.camps) {
    world.scenery.push({ ...c, type: 'fire', radius: 17, size: 0.9 }, { x: c.x - 80, y: c.y - 30, type: 'tent', radius: 32, size: 0.85 }, { x: c.x + 25, y: c.y - 85, type: 'tonneaux', radius: 14, size: 1 }, { x: c.x - 40, y: c.y + 78, type: 'crates', radius: 17, size: 0.85 });
    world.enemies.push(...coastPack(c.x + 60, c.y + 60, level, random, [['naufrageur', 'naufrageur', 'naufrageur'], ['naufrageur', 'naufrageur', 'harponneur']]));
  }
  const put = (type, count, r0, size) => { for (let i = 0; i < count; i++) world.scenery.push({ ...polar(random() * 6.283, 90 + Math.sqrt(random()) * (radius - 120)), type, radius: r0, size: size + random() * 0.3, loose: true }); };
  put('menhir', 13, 17, 0.85); put('rochemer', 22, 15, 0.9); put('rock', 14, 13, 0.9); put('epave', 4, 27, 0.95); put('pieux', 9, 12, 0.9);
  world.scenery = world.scenery.filter(s => !s.loose || [...world.places, ...world.camps, world.start].every(p => Math.hypot(s.x - p.x, s.y - p.y) > 120));
  for (let i = 0; i < 8; i++) { const p = polar(i / 8 * 6.283 + random() * 0.5, 190 + random() * 400); if (Math.hypot(p.x - world.start.x, p.y - world.start.y) > 260) world.enemies.push(...coastPack(p.x, p.y, level, random, ISLE_PACKS)); }
  if (random() < 0.5) addPack(world, makeLegend('ile', world.camps[1].x + 70, world.camps[1].y, level, random));
  return world;
}

export function spawnEnemy(world, level, player) {
  // Toujours hors de vue du joueur et dans les limites de la zone.
  for (let i = 0; i < 12; i++) {
    const a = random() * Math.PI * 2, r = 420 + random() * 160;
    const x = player.x + Math.cos(a) * r, y = player.y + Math.sin(a) * r;
    if (Math.hypot(x, y) < world.radius - 40) {
      if (world.region === 'ile') { world.enemies.push(...coastPack(x, y, level + ISLE_LEVEL, random, ISLE_PACKS)); return; }
      if (world.region === 'cote') { world.enemies.push(...coastPack(x, y, level + COAST_LEVEL, random)); return; }
      addPack(world, wildEnemy(x, y, level)); return; }
  }
}

// Un objet sur dix est trop fort pour maintenant : 2 à 4 niveaux d'avance, à garder dans le sac. Les autres se portent tout de suite.
function findItem(level, hero, luck, find) {
  if (random() < 0.09 + Math.min(luck, 2) * 0.03) { const ahead = hero + 2 + Math.floor(random() * 3), item = rollItem(Math.max(level, ahead), random, luck, find); if (item.quality !== 'normal' && item.quality !== 'unique') item.need = ahead; return item; }
  return wearableAt(rollItem(level, random, luck, find), hero);
}
// perks : statistiques du héros ; firstBandeau : le Bandeau d'Orvain n'a pas encore été trouvé.
export function dropLoot(world, enemy, level, perks = {}, firstBandeau = false) {
  const find = perks.find || 0, hero = perks.hero || level;
  const { x, y, champion } = enemy;
  if (enemy.minion) return;
  const gold = () => world.loot.push({ x: x - 9, y: y - 5, kind: 'gold', amount: 5 + Math.floor(random() * (14 + level * 3)) });
  if (enemy.boss) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2, spot = { x: x + Math.cos(a) * 55, y: y + Math.sin(a) * 55 };
      if (i < 3) world.loot.push({ ...spot, kind: 'item', item: i === 0 && enemy.type === 'fondeur' && (firstBandeau || random() < 0.25) ? makeUnique('Bandeau d’Orvain', random) : i === 1 && random() < 0.4 && rollPiece(level, random) || findItem(level + 3, hero, 1, find) });
      else if (i < 5) world.loot.push({ ...spot, kind: 'gold', amount: 60 + level * 12 });
      else world.loot.push({ ...spot, kind: 'potion' });
    }
    return;
  }
  if (enemy.legend) for (let i = 0; i < 2; i++) world.loot.push({ x: x + 30 - i * 60, y: y - 22, kind: 'item', item: findItem(level + 2, hero, 4, find) });
  if (champion) {
    gold();
    world.loot.push({ x: x + 9, y: y + 5, kind: 'item', item: findItem(level, hero, 1, find) });
    return;
  }
  if (perks.ramBane && enemy.type === 'charognard') gold();
  const roll = random();
  if (roll < 0.45) gold();
  else if (roll < 0.6) world.loot.push({ x, y, kind: 'potion' });
  else if (roll < 0.85) world.loot.push({ x, y, kind: 'item', item: findItem(level, hero, 0, find) });
}

export function openChest(world, place, level, find = 0) {
  place.opened = true; place.name = 'Vide';
  world.loot.push({ x: place.x + 34, y: place.y + 8, kind: 'item', item: findItem(level + 1, level, 1, find) });
  world.loot.push({ x: place.x + 8, y: place.y + 36, kind: 'gold', amount: 20 + Math.floor(random() * (20 + level * 5)) });
  if (random() < 0.5) world.loot.push({ x: place.x + 32, y: place.y + 34, kind: 'potion' });
}

// Déplace un acteur en glissant le long des obstacles.
export function moveActor(world, actor, dx, dy, radius) {
  const px = actor.x, py = actor.y;
  actor.x += dx; actor.y += dy;
  const step = Math.hypot(dx, dy);
  for (const o of [...world.scenery, ...world.places]) {
    if (!o.radius) continue;
    const min = o.radius * (o.size || 1) + radius;
    let nx = actor.x - o.x, ny = actor.y - o.y;
    const d = Math.hypot(nx, ny);
    if (d >= min) continue;
    if (d < 0.01) { nx = 1; ny = 0; } else { nx /= d; ny /= d; }
    const side = dx * -ny + dy * nx >= 0 ? 1 : -1;
    actor.x = o.x + nx * min - ny * side * step * 0.7;
    actor.y = o.y + ny * min + nx * side * step * 0.7;
  }
  if (world.grid) { collideGrid(world, actor, px, py, radius); return; }
  const r = Math.hypot(actor.x, actor.y), limit = world.radius - radius;
  if (r > limit) { actor.x *= limit / r; actor.y *= limit / r; }
}

export function separate(a, b, min, share = 0.5) {
  let nx = b.x - a.x, ny = b.y - a.y;
  const d = Math.hypot(nx, ny);
  if (d >= min) return;
  if (d < 0.01) { nx = 1; ny = 0; } else { nx /= d; ny /= d; }
  const push = min - d;
  a.x -= nx * push * share; a.y -= ny * push * share;
  b.x += nx * push * (1 - share); b.y += ny * push * (1 - share);
}

// Dévie une direction pour longer rochers, murs et ennemis au lieu de buter dessus.
export function steer(world, actor, dir, radius, { enemies = [], goal = null, dt = 0 } = {}) {
  const look = 14;
  const solids = [...world.scenery, ...world.places].filter(o => o.radius && o !== goal && Math.hypot(o.x - actor.x, o.y - actor.y) < o.radius * (o.size || 1) + radius + look + 2);
  const foes = enemies.filter(e => e.alive && e !== goal && Math.hypot(e.x - actor.x, e.y - actor.y) < e.radius + radius + look + 4);
  const wallAt = (x, y) => world.grid && !(isFloor(world, x + radius, y) && isFloor(world, x - radius, y) && isFloor(world, x, y + radius) && isFloor(world, x, y - radius));
  const block = (x, y) => {
    for (const o of solids) if (Math.hypot(o.x - x, o.y - y) < o.radius * (o.size || 1) + radius - 0.5) return o;
    for (const e of foes) if (Math.hypot(e.x - x, e.y - y) < e.radius + radius + 1) return e;
    return wallAt(x, y) ? 'wall' : null;
  };
  const strength = Math.hypot(dir.x, dir.y);
  if (strength < 0.01) return dir;
  const turn = a => ({ x: dir.x * Math.cos(a) - dir.y * Math.sin(a), y: dir.x * Math.sin(a) + dir.y * Math.cos(a) });
  const free = a => { const d = turn(a); return !block(actor.x + d.x / strength * look, actor.y + d.y / strength * look); };
  const hit = block(actor.x + dir.x / strength * look, actor.y + dir.y / strength * look);
  actor.sideTime = Math.max(0, (actor.sideTime || 0) - dt);
  if (!hit) return dir;

  let limit = 1.85;
  if (hit === 'wall') {
    // Face à un long mur on glisse simplement ; près d'un angle, on le contourne.
    const nx = dir.x / strength, ny = dir.y / strength;
    const corner = [-1, 1].find(s => !wallAt(actor.x - ny * s * 30 + nx * 22, actor.y + nx * s * 30 + ny * 22) && !wallAt(actor.x - ny * s * 30, actor.y + nx * s * 30));
    if (corner) { actor.side = corner; actor.sideTime = 0.3; } else limit = 1.05;
  } else if (!actor.sideTime) {
    const cross = dir.x * (hit.y - actor.y) - dir.y * (hit.x - actor.x);
    actor.side = cross > 0 ? -1 : 1;
  }
  for (const s of [actor.side || 1, -(actor.side || 1)]) for (let a = 0.3; a <= limit; a += 0.26) {
    if (free(a * s)) { actor.side = s; actor.sideTime = 0.35; return turn(a * s); }
  }
  return dir;
}
