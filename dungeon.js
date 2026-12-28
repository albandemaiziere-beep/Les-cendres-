// Génération de la Fonderie engloutie : salles, couloirs, coffres, monstres et boss.
import { CELL, distances } from './grid.js';
import { makeEnemy, makeLegend, followers, pickFamily } from './monsters.js';

export const DUNGEON_NAME = 'Fonderie engloutie';
export const LAST_DEPTH = 2;
const LEVELS = {
  1: { name: 'Fonderie, niveau 1', rooms: 8, size: 30, weights: { squelette: 4, charognard: 2, souffleur: 3, gangue: 1, sonneuse: 1 } },
  2: { name: 'Fonderie, niveau 2', rooms: 7, size: 30, weights: { squelette: 3, souffleur: 3, gangue: 2, sonneuse: 1.5 }, boss: 'fondeur' }
};

// pages : pages du registre déjà retrouvées ; chaque niveau en cache jusqu'à trois.
const HOLD = { name: 'Cale du Grand Retour', rooms: 6, size: 28, look: 'bois', props: ['tonneaux', 'pieux'], up: 'Vers la grève', legend: 'greve', weights: { noye: 4, harponneur: 2.5, crabe: 1.5, pleureuse: 1.6 }, boss: 'gardienne' };

export function createDungeon(depth, level, pages = 0, random = Math.random, region = 'landes') {
  const coast = region === 'cote', cfg = coast ? HOLD : LEVELS[depth], n = cfg.size, grid = new Uint8Array(n * n), rooms = [];
  const int = (a, b) => a + Math.floor(random() * (b - a + 1));
  const carve = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i > 0 && j > 0 && i < n - 1 && j < n - 1) grid[j * n + i] = 1; };

  // La première salle d'un niveau à boss est réservée à l'arène.
  for (let tries = 0; rooms.length < cfg.rooms && tries < 600; tries++) {
    const arena = cfg.boss && !rooms.length, w = arena ? 8 : int(4, 6), h = arena ? 8 : int(4, 6);
    const r = { x: int(1, n - w - 2), y: int(1, n - h - 2), w, h, arena };
    if (rooms.some(o => r.x < o.x + o.w + 1 && o.x < r.x + r.w + 1 && r.y < o.y + o.h + 1 && o.y < r.y + r.h + 1)) continue;
    r.cx = r.x + (w >> 1); r.cy = r.y + (h >> 1); rooms.push(r); carve(r.x, r.y, w, h);
  }
  // Chaque salle rejoint la plus proche déjà reliée, plus une boucle.
  const corridor = (a, b) => {
    const flip = random() < 0.5, mx = flip ? a.cx : b.cx, my = flip ? b.cy : a.cy;
    for (const [p, q] of [[a, { cx: mx, cy: my }], [{ cx: mx, cy: my }, b]]) {
      carve(Math.min(p.cx, q.cx), Math.min(p.cy, q.cy), Math.abs(p.cx - q.cx) + 2, Math.abs(p.cy - q.cy) + 2);
    }
  };
  const near = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy);
  for (let i = 1; i < rooms.length; i++) corridor(rooms[i], rooms.slice(0, i).sort((a, b) => near(rooms[i], a) - near(rooms[i], b))[0]);
  if (!cfg.boss) corridor(rooms[0], rooms[rooms.length - 1]);

  const cell = r => r.cy * n + r.cx;
  const far = from => { const d = distances(grid, n, cell(from)); return [...rooms].sort((a, b) => d[cell(b)] - d[cell(a)]); };
  const end = cfg.boss ? rooms[0] : far(rooms[0])[0], start = far(end)[0];
  const at = (i, j) => ({ x: i * CELL, y: j * CELL });

  const world = {
    name: cfg.name, depth, region, look: cfg.look, ground: coast ? 'planches' : 'dalles', seed: int(1, 1e9), radius: Infinity, size: n, grid,
    seen: new Uint8Array(n * n), visible: new Uint8Array(n * n), flow: null, lastCell: -1,
    enemies: [], loot: [], effects: [], waves: [], rings: [], shots: [], hazards: [], scenery: [],
    places: [{ kind: 'up', name: cfg.up || (depth === 1 ? 'Vers les landes' : 'Remonter'), ...at(start.cx, start.cy), radius: 0 }]
  };
  if (cfg.boss) {
    world.boss = makeEnemy(cfg.boss, end.cx * CELL, end.cy * CELL, level + depth, random);
    world.enemies.push(world.boss);
  } else world.places.push({ kind: 'down', name: 'Descendre', ...at(end.cx, end.cy), radius: 0 });

  const quiet = rooms.filter(r => r !== start && r !== end);
  for (const r of quiet.slice().sort(() => random() - 0.5).slice(0, 3)) {
    world.places.push({ kind: 'chest', name: 'Coffre de fonderie', ...at(r.x + 1, r.y + 1), radius: 14 });
  }
  const missing = coast ? 0 : Math.max(0, Math.min(3, depth * 3 - Math.max(pages, depth * 3 - 3)));
  quiet.slice().sort(() => random() - 0.5).slice(0, missing).forEach(r => world.places.push({ kind: 'page', name: 'Registre', ...at(r.x + 1, r.y + r.h - 2), radius: 8 }));
  if (quiet.length && random() < 0.45) { const r = quiet[int(0, quiet.length - 1)]; world.enemies.push(makeLegend(cfg.legend || 'fonderie', r.cx * CELL, r.cy * CELL, level + depth - 1, random)); }
  for (const r of rooms) {
    if (r.arena || (r.w > 4 && r.h > 4 && r !== start)) for (const [i, j] of [[r.w - 2, 1], [r.w - 2, r.h - 2]]) {
      if (random() < 0.7) world.scenery.push({ ...at(r.x + i, r.y + j), type: (cfg.props || ['pillar', 'crucible'])[random() < 0.5 ? 0 : 1], radius: 15, size: 1 });
    }
    if (r === start || r.arena) continue;
    for (let k = int(2, 4); k > 0; k--) {
      const x = (r.x + 1 + random() * (r.w - 2)) * CELL, y = (r.y + 1 + random() * (r.h - 2)) * CELL;
      world.enemies.push(makeEnemy(pickFamily(cfg.weights, random), x, y, level + depth - 1, random, random() < 0.1));
      world.enemies.push(...followers(world.enemies[world.enemies.length - 1], random));
    }
  }
  return world;
}
