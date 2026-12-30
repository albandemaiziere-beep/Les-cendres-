// Éclairage : une petite carte de lumière, recalculée à chaque image, multiplie la scène.
// Chaque source y dépose sa couleur ; les murs du donjon arrêtent celle du héros.
import { CELL, isFloor, isSeen, isVisible } from './grid.js';

// Lumière ambiante de chaque lieu (ce que l'on voit sans aucune source).
const AMBIENT = { camp: [104, 88, 92], campFroid: [48, 60, 104], landes: [94, 102, 126], greve: [108, 124, 134], donjon: [30, 29, 40], cale: [36, 33, 36], ile: [84, 98, 122], phare: [30, 32, 44] };
const TORCH = [255, 214, 160], FIRE = [255, 146, 62], EMBER = [255, 104, 34], SEA = [150, 235, 215], CANDLE = [255, 188, 104];
const zoneOf = w => w.camp ? w.cold ? 'campFroid' : 'camp' : w.region === 'ile' ? (w.grid ? 'phare' : 'ile') : w.region === 'cote' ? (w.grid ? 'cale' : 'greve') : w.grid ? 'donjon' : 'landes';

// type : [couleur, rayon, hauteur, force, étincelles]
const SOURCES = {
  fire: [FIRE, 330, 14, 1.15, 9], crucible: [FIRE, 170, 24, 0.8, 4], pillar: [EMBER, 95, 34, 0.55, 0],
  brasero: [FIRE, 235, 30, 1, 6], bougies: [CANDLE, 120, 10, 0.75, 0], barque: [SEA, 110, 24, 0.5, 0], cloche: [CANDLE, 200, 36, 0.8, 0], creuset: [FIRE, 150, 20, 0.8, 3]
};
const PLACES = {
  merchant: [CANDLE, 105, 16, 0.7], gate: [CANDLE, 190, 40, 0.8], crucible: [FIRE, 170, 20, 0.9], page: [CANDLE, 85, 18, 0.7], carnet: [CANDLE, 110, 18, 0.9],
  bronze: [EMBER, 130, 20, 0.8], tear: [SEA, 110, 18, 0.9], bottle: [SEA, 60, 8, 0.5], name: [CANDLE, 75, 14, 0.5], lure: [CANDLE, 190, 30, 0.9], belfry: [CANDLE, 210, 36, 0.9], shrine: [SEA, 130, 30, 0.75], captive: [CANDLE, 90, 14, 0.6],
  breach: [EMBER, 200, 34, 1], buoy: [SEA, 140, 46, 0.7]
};

const FADE = [[0, 1], [0.12, 0.86], [0.3, 0.5], [0.52, 0.2], [0.76, 0.05], [1, 0]];
let torchFill = null;
function torchGradient() {
  if (!torchFill) { torchFill = lm.createRadialGradient(0, 0, 0, 0, 0, 64); for (const [at, k] of FADE) torchFill.addColorStop(at, `rgba(${TORCH.join()},${k})`); }
  return torchFill;
}

// Tache de lumière pré-dessinée par couleur.
const spots = new Map();
function spot(color) {
  const key = color.join();
  if (!spots.has(key)) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, k] of FADE) g.addColorStop(at, `rgba(${key},${k})`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); spots.set(key, c);
  }
  return spots.get(key);
}

const map = document.createElement('canvas'), lm = map.getContext('2d');
let lamps = [];
export const resetLamps = () => { lamps = []; };
// Lanterne murale signalée par le dessin des murs.
export const addLamp = (x, y, sea) => lamps.push({ x, y, color: sea ? SEA : CANDLE, r: 165, k: 0.85 });

// Portée d'un faisceau, arrêté par le premier mur.
export function beamReach(world, from, angle, length) {
  let d = 20;
  while (d < length && isFloor(world, from.x + Math.cos(angle) * d, from.y + Math.sin(angle) * d)) d += 8;
  return Math.min(d, length);
}

// Contour éclairé par la torche du héros, arrêté par les murs. Il est gardé en mémoire
// et n'est recalculé que si le héros a vraiment bougé.
let outline = null;
function torchOutline(world, player) {
  if (outline && outline.world === world && Math.hypot(outline.x - player.x, outline.y - player.y) < 5) return outline.points;
  const points = [];
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
    let d = 12;
    while (d < 460 && isFloor(world, player.x + cx * d, player.y + cy * d)) d += 12;
    d = Math.min(460, d + CELL * 0.75); // le mur touché est éclairé
    points.push({ x: player.x + cx * d, y: player.y + cy * d });
  }
  outline = { world, x: player.x, y: player.y, points };
  return points;
}

function collect(world, player, project, w, h) {
  const list = [...lamps], t = performance.now() / 1000;
  const put = (o, [color, r, lift, k], seed = 0) => {
    const p = project(o);
    if (p.x < -r || p.x > w + r || p.y < -r || p.y > h + r) return;
    const flicker = 1 + 0.05 * Math.sin(t * 9 + seed) + 0.04 * Math.sin(t * 23 + seed * 2.3);
    list.push({ x: p.x, y: p.y - lift, color, r: r * flicker, k: k * flicker });
  };
  for (const s of [...world.scenery, ...(world.deco || [])]) if (SOURCES[s.type] && isSeen(world, s)) put(s, SOURCES[s.type], s.x);
  for (const p of world.places) if (isSeen(world, p) && !p.opened) { const own = PLACES[p.what || p.kind]; if (own) put(p, own, p.x); else if (p.art && !p.dark) put(p, [SEA, 170, 30, 0.75]); }
  for (const o of world.pools || []) put(o, [FIRE, 130, 8, 0.9 * Math.min(1, o.left)], o.x);
  if (world.dawn && world.tower) put(world.tower, [CANDLE, 420, 150, 1.2 * world.dawn]);
  for (const s of world.shots) if (!s.harpoon && isVisible(world, s)) put(s, [FIRE, 100, 16, 0.9]);
  for (const b of world.bolts || []) put(b, [FIRE, b.big ? 110 : 70, 22, 0.8]);
  for (let i = 0; i < (world.mists || []).length; i += 3) put(world.mists[i], [EMBER, 120, 14, 0.55 * Math.min(1, world.mists[i].left)]);
  if (world.decoy) put(world.decoy, [SEA, 120, 26, 0.7]);
  if (player.rage > 0) put(player, [EMBER, 210, 24, 0.9]);
  for (const r of world.rings) put(r, [r.cold ? SEA : FIRE, r.radius * 2.4, 6, 1.2 * (1 - r.age / r.life)]);
  for (const q of world.waves) put(q, [FIRE, 130, 8, 0.8]);
  for (const f of world.fires || []) put(f, [EMBER, 95, 8, 0.7 * Math.min(1, f.left)], f.x);
  for (const z of world.hazards) if (!z.mark && z.age >= z.delay) put(z, [FIRE, z.radius * 2.6, 6, 1]);
  for (const l of world.loot) if (['rare', 'unique', 'essentiel'].includes(l.item?.quality) && isSeen(world, l)) put(l, [l.item.quality === 'rare' ? CANDLE : l.item.quality === 'unique' ? EMBER : SEA, 80, 10, 0.7]);
  for (const e of world.enemies) if (e.alive && isVisible(world, e)) {
    if (e.burn > 0) put(e, [FIRE, 105, 18, 0.8], e.x);
    if (e.vitrified > 0 || e.bubble > 0) put(e, [SEA, 70, 20, 0.55], e.x);
    if (e.type === 'naufrageur') put(e, [SEA, 80, 22, 0.55]); else if (e.type === 'eteigneur') put(e, [EMBER, 70, 40, 0.4]);
    if (e.type === 'souffleur') put(e, [EMBER, 75, 26, 0.6]); else if (e.type === 'gangue') put(e, [EMBER, 65, 20, 0.5]);
    else if (e.type === 'fondeur') put(e, [FIRE, e.open > 0 ? 260 : 120, 40, e.open > 0 ? 1.3 : 0.6]); else if (e.type === 'gardienne') put(e, [SEA, e.open > 0 ? 260 : 150, 80, e.open > 0 ? 1.2 : 0.7]);
  }
  if (player.heal > 0) put(player, [FIRE, 170, 20, 0.6]);
  return list;
}

const drawSpot = (c, l, scale, k) => { c.globalAlpha = Math.min(1, k); c.drawImage(spot(l.color), (l.x - l.r) * scale, (l.y - l.r * 0.66) * scale, l.r * 2 * scale, l.r * 1.32 * scale); };

export function drawLight(ctx, w, h, world, player, project, quality) {
  const scale = quality ? 0.34 : 0.2, mw = Math.ceil(w * scale), mh = Math.ceil(h * scale);
  if (map.width !== mw || map.height !== mh) { map.width = mw; map.height = mh; }
  const zone = zoneOf(world), lights = collect(world, player, project, w, h), t = performance.now() / 1000;
  lm.globalCompositeOperation = 'source-over'; lm.globalAlpha = 1; lm.fillStyle = `rgb(${AMBIENT[zone].map((v, i) => Math.min(255, Math.round(v * (world.night > 0 ? 0.35 : 1) + (world.dawn || 0) * [80, 62, 34][i]))).join()})`; lm.fillRect(0, 0, mw, mh);
  lm.globalCompositeOperation = 'lighter';

  const flicker = 1 + 0.025 * Math.sin(t * 8.3) + 0.02 * Math.sin(t * 19.7), hero = project(player);
  const torch = { x: hero.x, y: hero.y - 14, color: TORCH, r: (world.camp ? 230 : world.night > 0 ? 210 : world.grid ? 440 : 400) * flicker };
  if (world.grid) {
    // On remplit la forme avec un dégradé au lieu de découper l'image (clip) : bien plus léger sur iPhone.
    lm.beginPath();
    for (const o of torchOutline(world, player)) { const p = project(o); lm.lineTo(p.x * scale, (p.y - 10) * scale); }
    lm.closePath(); lm.fillStyle = torchGradient();
    for (const [size, k] of [[1, 1], [0.72, 0.85]]) {
      const r = torch.r * size * scale / 64; lm.globalAlpha = k;
      lm.setTransform(r, 0, 0, r * 0.66, torch.x * scale, torch.y * scale); lm.fill();
    }
    lm.setTransform(1, 0, 0, 1, 0, 0);
  } else { drawSpot(lm, torch, scale, world.camp ? 0.5 : 1); drawSpot(lm, { ...torch, r: torch.r * 0.72 }, scale, world.camp ? 0.25 : 0.85); }
  if (world.grid) drawSpot(lm, { ...torch, y: torch.y - 30, r: torch.r * 0.72 }, scale, 0.3); // lumière diffuse sur les murs
  for (const l of lights) drawSpot(lm, l, scale, l.k);
  const beam = world.boss?.alive && world.boss.beam;
  if (beam && !(beam.warn > 0)) for (const side of [0, Math.PI]) {
    const from = project(world.boss), reach = d => beamReach(world, world.boss, beam.angle + side + d, beam.length); lm.globalAlpha = 0.85; lm.fillStyle = 'rgb(255,240,200)'; lm.beginPath(); lm.moveTo(from.x * scale, from.y * scale);
    for (const d of [-beam.width, beam.width]) { const q = project({ x: world.boss.x + Math.cos(beam.angle + side + d) * reach(d), y: world.boss.y + Math.sin(beam.angle + side + d) * reach(d) }); lm.lineTo(q.x * scale, q.y * scale); }
    lm.closePath(); lm.fill();
  }

  ctx.save(); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(map, 0, 0, w, h);
  // Halo additif : l'air s'illumine près des flammes.
  ctx.globalCompositeOperation = 'lighter';
  for (const l of lights) drawSpot(ctx, { ...l, r: l.r * 0.5 }, 1, l.k * 0.3);
  if (quality) drawSparks(ctx, world, project, w, h, t);
  ctx.restore();
}

// Étincelles qui montent des feux, sans état : leur position ne dépend que du temps.
function drawSparks(ctx, world, project, w, h, t) {
  ctx.fillStyle = 'rgb(255,170,80)';
  for (const s of [...world.scenery, ...(world.deco || [])]) {
    const source = SOURCES[s.type];
    if (!source?.[4] || !isSeen(world, s)) continue;
    const p = project(s);
    if (p.x < -40 || p.x > w + 40 || p.y < -20 || p.y > h + 90) continue;
    for (let i = 0; i < source[4]; i++) {
      const seed = i * 7.31 + s.x, life = (t * (0.32 + (i % 4) * 0.07) + seed * 0.37) % 1, x = p.x + Math.sin(seed * 5 + life * 6) * (5 + life * 13), y = p.y - source[2] - 8 - life * 78;
      ctx.globalAlpha = (1 - life) * 0.9; const size = 2.2 - life * 1.3; ctx.fillRect(x, y, size, size);
    }
  }
}

/* ---------- Petits décors semés au sol, sans collision ---------- */
const SCATTER = {
  landes: { herbe0: 130, herbe1: 34, os: 16, gravats: 26, racines: 14, champignons: 14, bougies: 5 },
  greve: { coquilles: 64, herbe1: 34, os: 18, gravats: 20, bougies: 4 },
  camp: { herbe0: 24, gravats: 6, bougies: 5 },
  ile: { bruyere: 60, gravats: 30, coquilles: 34, herbe1: 24, os: 12 }, phare: { gravats: 26, coquilles: 14, os: 14, bougies: 18, herbe1: 6 },
  donjon: { gravats: 46, os: 24, bougies: 20 }, cale: { gravats: 12, coquilles: 30, os: 14, bougies: 16, herbe1: 12 }
};
// k : numéro de la tache (boue, mousse, suie, humidité, sable, rouille)
const STAINS = { landes: [0, 1, 0, 3], greve: [3, 4, 0], camp: [0, 2, 0], donjon: [2, 3, 2, 5], cale: [3, 0, 1, 2], ile: [3, 1, 2], phare: [2, 3, 5] };
export function decorate(world) {
  if (world.deco) return;
  const zone = world.camp ? 'camp' : zoneOf(world), random = Math.random, solid = [...world.scenery, ...world.places];
  world.deco = []; world.stains = [];
  const floors = world.grid ? [...world.grid.keys()].filter(c => world.grid[c]) : null;
  const point = edge => {
    if (floors) {
      const c = floors[Math.floor(random() * floors.length)], i = c % world.size, j = Math.floor(c / world.size), wall = [[-1, 0], [0, -1]].find(([a, b]) => !world.grid[(j + b) * world.size + i + a]);
      if (edge && !wall) return null; // les bougies s'adossent aux murs
      return { x: (i + (edge ? wall[0] * 0.3 : random() - 0.5)) * CELL, y: (j + (edge ? wall[1] * 0.3 : random() - 0.5)) * CELL };
    }
    const a = random() * 6.283, r = Math.sqrt(random()) * (world.radius - 25); return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  };
  for (const [type, count] of Object.entries(SCATTER[zone])) for (let n = 0; n < count; n++) {
    const p = point(floors && type === 'bougies');
    if (p && solid.every(s => Math.hypot(s.x - p.x, s.y - p.y) > (s.radius || 6) + 16)) world.deco.push({ ...p, type, size: 0.8 + random() * 0.45 });
  }
  const kinds = STAINS[zone], total = world.grid ? 70 : world.camp ? 10 : 75;
  for (let n = 0; n < total; n++) { const p = point(false); world.stains.push({ ...p, k: kinds[n % kinds.length], size: world.grid ? 45 + random() * 60 : 70 + random() * 105, flip: random() < 0.5 }); }
  // Des braseros pour rythmer les lieux sombres et le camp.
  const fires = world.camp ? [{ x: 92, y: -205 }, { x: -112, y: -172 }, { x: 178, y: 122 }, { x: -168, y: 148 }] : [];
  if (world.grid && !world.braziers) for (let n = 0; n < 7; n++) { const p = point(false); if (solid.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 90) && fires.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 260) && isFloor(world, p.x + 40, p.y) && isFloor(world, p.x - 40, p.y) && isFloor(world, p.x, p.y + 40) && isFloor(world, p.x, p.y - 40)) fires.push(p); }
  for (const p of fires) world.scenery.push({ ...p, type: 'brasero', radius: 8, size: 1 });
}
