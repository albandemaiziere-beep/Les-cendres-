import { drawLight, resetLamps, addLamp, beamReach } from './lumiere.js';
import { TRAITS } from './monsters.js';
import { baseOf } from './items.js';
import { drawFigure, drawDecor, drawTile, drawIcon, drawStain, direction } from './sprites.js';
import { CELL, isSeen, isVisible } from './grid.js';

export function worldToScreen(x, y, w, h, cameraX = 0, cameraY = 0) {
  const dx = x - cameraX;
  const dy = y - cameraY;

  return {
    x: w / 2 + (dx - dy) * 0.72,
    y: h / 2 + (dx + dy) * 0.36
  };
}

// Convertit une direction écran (joystick) en direction du monde isométrique.
export function screenToWorldDirection(sx, sy) {
  const a = sx / 0.72, b = sy / 0.36;
  const x = (a + b) / 2, y = (b - a) / 2;
  const length = Math.hypot(x, y) || 1;
  const strength = Math.min(1, Math.hypot(sx, sy));
  return { x: x / length * strength, y: y / length * strength };
}

function tileVariation(x, y, seed) {
  let n = Math.floor(x / 64) * 374761393
        + Math.floor(y / 64) * 668265263
        + seed * 1442695041;

  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);

  return (n >>> 0) % 5;
}

function drawGround(ctx, w, h, cameraX, cameraY, { radius, camp, ground, shore }) {
  const size = CELL, ci = Math.round(cameraX / size), cj = Math.round(cameraY / size);
  const reach = Math.ceil((w / 46 + h / 23) / 2) + 2, sheet = camp ? 'camp' : ground || 'landes', time = performance.now() / 1000;
  for (let j = cj - reach; j <= cj + reach; j++) for (let i = ci - reach; i <= ci + reach; i++) {
    const far = Math.hypot(i, j) * size, wet = far > radius + 40;
    if (wet && !shore) continue;
    const p = worldToScreen(i * size, j * size, w, h, cameraX, cameraY);
    if (wet) {
      if (p.x < -50 || p.x > w + 50 || p.y < -30 || p.y > h + 30) continue;
      const swell = Math.sin(time * 1.1 + i * 0.9 + j * 1.3) * 3;
      drawTile(ctx, shore, p.x, p.y + swell, i, j);
      if (far < radius + 125) { ctx.globalAlpha = 0.16 + 0.14 * Math.sin(time * 1.1 + i + j); ctx.fillStyle = '#dfeae6'; ctx.beginPath(); ctx.ellipse(p.x, p.y + swell, 44, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      continue;
    }
    if (p.x > -50 && p.x < w + 50 && p.y > -26 && p.y < h + 26) drawTile(ctx, sheet, p.x, p.y, i, j);
  }
}

function shadow(ctx, w, h) {
  ctx.fillStyle = '#0b0b0999';
  ctx.beginPath(); ctx.ellipse(0, 2, w, h, 0, 0, Math.PI * 2); ctx.fill();
}

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}

const VARIANTS = { rock: ['rock0', 'rock1'], deadTree: ['tree0', 'tree1'] };
function drawScenery(ctx, p, s, dim) {
  const names = VARIANTS[s.type], name = names ? names[Math.abs(Math.round(s.x + s.y)) % 2] : s.type;
  drawDecor(ctx, name, p.x, p.y, s.size * (names ? 1.15 : 1), dim);
  if (s.type === 'fire') { ctx.save(); ctx.translate(p.x, p.y); drawFire(ctx); ctx.restore(); }
}

function drawFire(ctx) {
  const t = performance.now() / 130;
  for (const [c, w, h] of [['#d9541e', 12, 40], ['#ff9a35', 8, 28], ['#ffdf8a', 4, 15]]) {
    shape(ctx, c, [[-w, -2], [-w * 0.7, -h * 0.5], [Math.sin(t) * 4, -h - Math.sin(t * 1.7) * 5], [w * 0.7, -h * 0.45], [w, -2]]);
  }
}

function drawMark(ctx, p, mark) {
  overlay.push(() => {
    ctx.save(); ctx.translate(p.x, p.y);
    const y = -80 + Math.sin(performance.now() / 260) * 3, big = mark === 'ready' ? 1.3 : 1;
    shape(ctx, '#3a1408', [[0, y - 13 * big], [8 * big, y], [0, y + 13 * big], [-8 * big, y]]);
    shape(ctx, mark === 'ready' ? '#ffd36e' : '#ff8b36', [[0, y - 9 * big], [5 * big, y], [0, y + 9 * big], [-5 * big, y]]);
    ctx.restore();
  });
}

// Compagnon à protéger : Grisou, Perrin, ou la cloche.
function drawAlly(ctx, p, a) {
  if (a.sprite) drawFigure(ctx, a.sprite, p.x, p.y, direction(a.dir), 'walk', a.moving ? a.step : 0, a.scale || 1, a.flash > 0 ? 'rgba(255,70,40,0.5)' : null);
  overlay.push(() => {
    const y = p.y - (a.still ? 84 : a.kind === 'perrin' ? 52 : 34), wide = a.still ? 40 : 17;
    ctx.fillStyle = '#100d0b'; ctx.fillRect(p.x - wide - 1, y, wide * 2 + 2, 6); ctx.fillStyle = a.hp < a.maxHp * 0.35 ? '#e0703a' : '#7fae6a'; ctx.fillRect(p.x - wide, y + 1, wide * 2 * Math.max(0, a.hp / a.maxHp), 4);
    ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#0c0a08'; ctx.strokeText(a.name, p.x, y - 5); ctx.fillStyle = '#d6e3b8'; ctx.fillText(a.name, p.x, y - 5);
  });
}

function drawPlace(ctx, p, place, active) {
  if (['page', 'quest', 'carnet'].includes(place.kind) && place.opened) return;
  ctx.save(); ctx.translate(p.x, p.y);
  let top = -52;
  if (active) { ctx.strokeStyle = '#f0c070'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 1, 26, 13, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (place.kind === 'merchant') {
    top = -58; drawDecor(ctx, 'merchant', 0, 0); if (place.mark) drawMark(ctx, p, place.mark);
  } else if (place.figure) {
    top = -place.tall - 6; drawFigure(ctx, place.figure === 'stray' ? 'charognard' : 'sonneuse', 0, 0, 1, 'walk', 0, place.figure === 'stray' ? 0.7 : 1);
  } else if (place.art) {
    if (place.mark) drawMark(ctx, p, place.mark);
    top = -(place.tall || 72) - 6; drawDecor(ctx, place.art, 0, 0, 1, place.kind === 'shrine' && place.opened);
  } else if (place.kind === 'buoy') {
    top = -64; ctx.rotate(Math.sin(performance.now() / 900) * 0.05); drawDecor(ctx, 'bouee', 0, 0);
  } else if (place.kind === 'down' || place.kind === 'up') {
    top = -36;     shape(ctx, '#5b554f', [[-40, 0], [0, -20], [40, 0], [0, 20]]);
    const down = place.kind === 'down' && !place.climb;
    for (let i = 0; i < 4; i++) shape(ctx, (down ? ['#3b3632', '#2c2826', '#1d1a1a', '#0d0b0c'] : ['#6b645b', '#80776b', '#978c7c', '#b1a48f'])[i], [[-31 + i * 8, 0], [i * 4 - 0, -15 + i * 2], [31, 0], [i * 4, 15 - i * 2]]);
    if (down) { ctx.fillStyle = '#ff7a2455'; ctx.beginPath(); ctx.ellipse(12, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (place.kind === 'stash' || place.kind === 'chest') {
    top = -34; drawDecor(ctx, place.opened ? 'chestopen' : 'chest', 0, 0);
  } else if (place.kind === 'npc') {
    top = -58; drawDecor(ctx, place.who, 0, 0);
    if (place.mark) drawMark(ctx, p, place.mark);
  } else if (place.kind === 'pet') {
    top = -34; drawFigure(ctx, 'charognard', 0, 0, 1, 'walk', 0, 0.7);
  } else if (place.kind === 'crucible') {
    top = -42; drawDecor(ctx, 'creuset', 0, 0);
  } else if (place.kind === 'page' || place.kind === 'carnet') {
    top = -32; if (!place.opened) drawDecor(ctx, 'registre', 0, 0);
  } else if (place.kind === 'gate') {
    top = -24; drawDecor(ctx, 'gate', 0, 0);
  } else {
    // Brèche : une fente de braise dans l'air.
    const k = place.opening > 0 ? 1 - place.opening / 2 : 1, t = performance.now() / 200;
    top = -78; ctx.scale(k, 0.3 + 0.7 * k);
    ctx.fillStyle = '#ff7a2433'; ctx.beginPath(); ctx.ellipse(0, 2, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    const slit = (w, h, c) => shape(ctx, c, [[0, -h], [w + Math.sin(t) * 2, -h * 0.62], [w * 0.6, -h * 0.3], [0, 4], [-w * 0.7, -h * 0.35], [-w + Math.sin(t * 1.3) * 2, -h * 0.66]]);
    slit(17, 70, '#c2461b'); slit(11, 60, '#ff9d3f'); slit(6, 46, '#2a0f08');
  }
  ctx.restore();
  if (place.kind === 'shrine' && place.opened) return;
  overlay.push(() => {
    ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
    const width = ctx.measureText(place.name).width + 12;
    ctx.fillStyle = '#0c0a08b8'; ctx.fillRect(p.x - width / 2, p.y + top - 14, width, 19);
    ctx.fillStyle = '#ecd6a6'; ctx.fillText(place.name, p.x, p.y + top);
  });
}

function drawHero(ctx, p, player) {
  const dir = direction(player.dir), { armor, weapon, helm, art } = player.look;
  let anim = 'idle', progress = performance.now() / 260;
  if (player.dying > 0) { anim = 'death'; progress = Math.min(1, (1.6 - player.dying) / 0.7); }
  else if (player.swing > 0) { anim = 'attack'; progress = 1 - player.swing / player.swingTime; }
  else if (player.moving) { anim = 'walk'; progress = player.step * 8; }
  const tint = player.flash > 0 ? 'rgba(255,70,40,0.5)' : player.rage > 0 ? `rgba(255,120,40,${0.2 + 0.07 * Math.sin(performance.now() / 90)})` : null;
  // De dos, l'arme est dessinée avec sa partie cachée déjà découpée.
  drawFigure(ctx, `${art.body}${armor}`, p.x, p.y, dir, anim, progress, 1, tint);
  if (helm) drawFigure(ctx, `${art.helm}${helm}`, p.x, p.y, dir, anim, progress, 1, tint);
  if (weapon) drawFigure(ctx, `${art.weapon}${weapon}`, p.x, p.y, dir, anim, progress, 1, player.flash > 0 ? tint : null);
}

/* ---------- Souffleuse de verre ---------- */
function drawDecoy(ctx, p, c) {
  const dir = direction(c.dir), { armor, weapon, art } = c.look;
  ctx.globalAlpha = 0.45 + 0.4 * Math.min(1, c.left);
  drawFigure(ctx, `${art.body}${armor}`, p.x, p.y, dir, 'idle', 1, 1, c.flash > 0 ? 'rgba(255,255,255,0.8)' : 'rgba(130,215,235,0.72)');
  drawFigure(ctx, `${art.weapon}${weapon}`, p.x, p.y, dir, 'idle', 1, 1, 'rgba(130,215,235,0.72)');
  ctx.globalAlpha = 1;
}
function drawBolt(ctx, p, b) {
  const r = b.big ? 7 : 4, y = p.y - 24, a = Math.atan2((b.dir.x + b.dir.y) * 0.36, (b.dir.x - b.dir.y) * 0.72);
  ctx.save(); ctx.translate(p.x, y); ctx.rotate(a);
  shape(ctx, b.hot || b.big ? '#ff7a2488' : '#8fdcf088', [[-r * 4.5, 0], [0, -r], [0, r]]);
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.3, r * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function drawGlassFloor(ctx, world, project) {
  for (const t of world.tears || []) {
    const p = project(t), k = Math.min(1, t.left);
    ctx.globalAlpha = (t.trail ? 0.5 : 0.95) * k; const c = t.hot ? '#ffb45c' : '#bff0fb';
    shape(ctx, c, [[p.x - 5, p.y + 1], [p.x - 1, p.y - 6], [p.x + 3, p.y + 1]]); shape(ctx, t.hot ? '#ff7a24' : '#6fb9cd', [[p.x + 1, p.y + 2], [p.x + 5, p.y - 3], [p.x + 7, p.y + 2]]);
  }
  for (const s of world.shards || []) {
    const p = project(s), q = project({ x: s.x - s.dir.x * 20, y: s.y - s.dir.y * 20 });
    ctx.globalAlpha = 0.9; ctx.strokeStyle = s.hot ? '#ffb45c' : '#c8f4ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q.x, q.y - 18); ctx.lineTo(p.x, p.y - 18); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
let vapourImage = null;
function vapour() {
  if (vapourImage) return vapourImage;
  const c = vapourImage = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,214,150,0.55)'); g.addColorStop(0.45, 'rgba(214,226,226,0.36)'); g.addColorStop(1, 'rgba(150,215,230,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 8 + (i * 17 % 44); x.fillStyle = i % 3 ? 'rgba(235,252,255,0.9)' : 'rgba(255,205,130,0.95)'; x.fillRect(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2, 2); }
  return c;
}
function drawVapour(ctx, p, m) {
  const r = m.r * 1.5, t = performance.now() / 900 + m.x;
  ctx.save(); ctx.globalAlpha = Math.min(1, m.left) * 0.85; ctx.translate(p.x, p.y - 20); ctx.rotate(Math.sin(t) * 0.5); ctx.drawImage(vapour(), -r, -r * 0.75, r * 2, r * 1.5); ctx.restore();
}
// Couches de verre, bulle et éclat vitrifié d'un ennemi.
function drawGlassState(ctx, p, e, top, scale) {
  if (e.bubble > 0) {
    const r = (e.radius * 1.5 + 18) * scale, y = p.y - top * 0.5, t = performance.now() / 400;
    ctx.strokeStyle = 'rgba(200,245,255,0.95)'; ctx.fillStyle = 'rgba(150,220,240,0.2)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, y, r + Math.sin(t) * 1.5, r + Math.cos(t) * 1.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x - r * 0.15, y, r * 0.75, Math.PI * 1.05, Math.PI * 1.4); ctx.stroke();
  }
  if (e.glass > 0 || e.vitrified > 0) overlay.push(() => {
    const n = e.boss ? 6 : 3, lit = e.vitrified > 0;
    for (let i = 0; i < n; i++) { const x = p.x + (i - (n - 1) / 2) * 9, y = p.y - (e.boss ? 120 : top) - (e.boss ? 0 : 7) + (e.boss ? 0 : 14); shape(ctx, '#0c0a08', [[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]]); shape(ctx, lit ? '#ffffff' : i < e.glass ? '#8fe0f2' : '#2c3a40', [[x, y - 3.5], [x + 3.5, y], [x, y + 3.5], [x - 3.5, y]]); }
  });
}

const GLAZE = 'rgba(165,235,250,0.62)';
const CHAMPION = 'rgba(70,125,235,0.38)', LEGEND = 'rgba(225,60,30,0.34)', HIT = 'rgba(255,240,215,0.6)';
const barHeight = { naufrageur: 70, cormoran: 58, maree: 44, noye: 66, harponneur: 70, crabe: 46, pleureuse: 70, squelette: 58, charognard: 48, souffleur: 60, gangue: 66, sonneuse: 74 };

function drawCorpse(ctx, p, c) {
  ctx.globalAlpha = Math.min(1, Math.max(0, (14 - c.age) / 3));
  drawFigure(ctx, c.type, p.x, p.y, direction(c.dir), 'death', c.age / 0.55, c.scale || 1, c.legend ? LEGEND : c.champion ? CHAMPION : null);
  ctx.globalAlpha = 1;
}

// Nappe de brume dessinée une seule fois, puis recopiée.
let mistImage = null;
function mist() {
  if (mistImage) return mistImage;
  const c = mistImage = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(186,204,204,0.17)'); g.addColorStop(1, 'rgba(186,204,204,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return c;
}

// Noms et jauges, dessinés après la lumière pour rester lisibles.
let overlay = [];
let labels = [];
function drawEnemy(ctx, p, enemy, targeted) {
  const scale = enemy.scale || 1, ring = enemy.boss ? 50 : 19 * scale;
  if (targeted || enemy.champion) {
    ctx.strokeStyle = targeted ? '#f0c070' : enemy.legend ? '#ff7a4a' : '#6d9be0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, ring, ring / 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (enemy.veiled) { // voile des pleureuses
    const t = performance.now() / 700; ctx.strokeStyle = 'rgba(170,225,215,0.75)'; ctx.fillStyle = 'rgba(150,205,200,0.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 20 * scale, (20 + Math.sin(t) * 2) * scale, (32 + Math.cos(t) * 2) * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  const attacking = enemy.animTime > 0;
  const lift = enemy.bubble > 0 ? 12 + Math.sin(performance.now() / 300) * 3 : 0;
  drawFigure(ctx, enemy.type, p.x, p.y - lift, direction(enemy.dir), attacking ? 'attack' : 'walk',
    attacking ? 1 - enemy.animTime / enemy.animLength : enemy.step * 1.4, scale,
    enemy.flash > 0 ? HIT : enemy.vitrified > 0 ? GLAZE : enemy.numb > 0 ? 'rgba(80,170,190,0.28)' : enemy.legend ? LEGEND : enemy.champion ? CHAMPION : null);
  if (enemy.boss && enemy.open > 0) {
    // Four ouvert ou lampe allumée : la lueur signale le moment de frapper.
    const lift = enemy.type === 'gardienne' ? 82 : 45, g = ctx.createRadialGradient(p.x, p.y - lift, 4, p.x, p.y - lift, 62);
    g.addColorStop(0, 'rgba(255,190,90,0.75)'); g.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = g; ctx.fillRect(p.x - 62, p.y - lift - 62, 124, 124);
  }
  ctx.save(); ctx.translate(p.x, p.y);
  const top = (barHeight[enemy.type] || 100) * scale;
  if (enemy.burn > 0) for (const [x, h] of [[-7, 9], [0, 14], [7, 10]]) {
    const f = h + Math.sin(enemy.burn * 18 + x) * 3;
    shape(ctx, '#ff8a2ecc', [[x - 4, -12], [x, -12 - f], [x + 4, -12]]);
  }
  if (enemy.stun > 0) {
    ctx.fillStyle = '#ffe08a';
    for (let i = 0; i < 3; i++) { const a = enemy.stun * 6 + i * 2.1; ctx.fillRect(Math.cos(a) * 11 - 1.5, 4 - top + Math.sin(a) * 4, 3, 3); }
  }
  ctx.restore();
  drawGlassState(ctx, p, enemy, top, scale);
  if (!enemy.boss) overlay.push(() => drawNameplate(ctx, p, enemy, targeted, top));
}

function drawNameplate(ctx, p, enemy, targeted, top) {
  ctx.save(); ctx.translate(p.x, p.y);
  if (!enemy.boss && (targeted || enemy.champion)) {
    const trait = enemy.trait ? TRAITS[enemy.trait].text : '';
    ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#0c0a08';
    ctx.font = `${enemy.legend ? 'bold 15' : '13'}px Georgia, serif`;
    // Les noms trop proches s'empilent au lieu de se recouvrir.
    const half = ctx.measureText(enemy.name).width / 2 + 4, tall = trait ? 31 : 17;
    let y = -top - 6;
    for (let tries = 0; tries < 6; tries++) {
      const hit = labels.find(l => Math.abs(l.x - p.x) < l.half + half && p.y + y > l.top && p.y + y - tall < l.bottom);
      if (!hit) break;
      y = hit.top - p.y - 2;
    }
    labels.push({ x: p.x, half, top: p.y + y - tall, bottom: p.y + y });
    const write = (text, color, at) => { ctx.fillStyle = color; ctx.strokeText(text, 0, at); ctx.fillText(text, 0, at); };
    write(enemy.name, enemy.legend ? '#ff9a5c' : enemy.champion ? '#9dc0f2' : '#eadfc8', y - (trait ? 14 : 0));
    if (trait) { ctx.font = '13px Georgia, serif'; write(trait, '#d9b98a', y); }
  }
  if (!enemy.boss && (targeted || enemy.hp < enemy.maxHp)) {
    ctx.fillStyle = '#100d0b'; ctx.fillRect(-14, -top, 28, 4);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-13, 1 - top, 26 * Math.max(0, enemy.hp / enemy.maxHp), 2);
  }
  ctx.restore();
}

const QUALITY_COLORS = { normal: '#e8d8b8', magique: '#78a9e8', rare: '#e6c45f', unique: '#ff8f45', essentiel: '#7fe6d6', panoplie: '#8fd86a' };
let tags = []; // étiquettes d'objets déjà posées : elles s'empilent au lieu de se recouvrir

function drawLoot(ctx, p, loot) {
  ctx.save(); ctx.translate(p.x, p.y); shadow(ctx, 8, 4);
  if (loot.kind === 'gold') {
    ctx.fillStyle = '#d4ae45';
    for (const [x, y] of [[-4, 0], [3, 1], [0, -3]]) { ctx.beginPath(); ctx.ellipse(x, y, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (loot.kind === 'potion') {
    ctx.fillStyle = '#b8372f'; ctx.beginPath(); ctx.arc(0, -4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cdbf9f'; ctx.fillRect(-2, -13, 4, 5);
  } else {
    const color = QUALITY_COLORS[loot.item.set ? 'panoplie' : loot.item.quality];
    if (['rare', 'unique', 'essentiel'].includes(loot.item.quality)) {
      // Colonne de lumière : un bel objet se voit de loin.
      const h = loot.item.quality === 'rare' ? 85 : 130, beam = ctx.createLinearGradient(0, 0, 0, -h);
      beam.addColorStop(0, color + 'aa'); beam.addColorStop(1, color + '00');
      ctx.fillStyle = beam; ctx.fillRect(-5, -h, 10, h);
    }
    drawIcon(ctx, baseOf(loot.item).icon, 0, -6, 30);
    overlay.push(() => {
      ctx.font = '12px Georgia, serif'; ctx.textAlign = 'center';
      const width = ctx.measureText(loot.item.name).width + 10;
      let y = p.y - 40, up = 0;
      while (up < 5 && tags.some(t => Math.abs(t.x - p.x) < (t.w + width) / 2 && Math.abs(t.y - y) < 18)) { y -= 18; up++; }
      tags.push({ x: p.x, y, w: width }); loot.stack = up;
      ctx.fillStyle = '#0c0a08c4'; ctx.fillRect(p.x - width / 2, y, width, 17);
      ctx.fillStyle = color; ctx.fillText(loot.item.name, p.x, y + 13);
    });
  }
  ctx.restore();
}

// Sol et murs du donjon. Les murs côté spectateur restent bas pour ne rien cacher.
function drawDungeon(ctx, w, h, world, player, project, actors) {
  const n = world.size, W = CELL * 0.72, H = CELL * 0.36;
  const ci = Math.round(player.x / CELL), cj = Math.round(player.y / CELL), reach = Math.ceil((w / W + h / H) / 2) + 2;
  const floor = (i, j) => i >= 0 && j >= 0 && i < n && j < n && world.grid[j * n + i];
  for (let j = Math.max(0, cj - reach); j <= Math.min(n - 1, cj + reach); j++) for (let i = Math.max(0, ci - reach); i <= Math.min(n - 1, ci + reach); i++) {
    const c = j * n + i;
    if (!world.seen[c]) continue;
    const p = project({ x: i * CELL, y: j * CELL });
    if (p.x < -60 || p.x > w + 60 || p.y < -40 || p.y > h + 80) continue;
    const lit = world.visible[c], v = tileVariation(i * 64, j * 64, world.seed);
    if (world.grid[c]) {
      drawTile(ctx, world.ground || 'dalles', p.x, p.y, i, j, !lit);
      if (!world.look && v === 0 && (i * 7 + j * 3) % 4 === 0) { // veine de braise
        ctx.strokeStyle = lit ? '#d9601f' : '#4a2414'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(p.x - 22, p.y + 2); ctx.lineTo(p.x - 7, p.y - 4); ctx.lineTo(p.x + 4, p.y + 5); ctx.lineTo(p.x + 24, p.y - 2); ctx.stroke();
      }
      continue;
    }
    const hides = floor(i - 1, j) || floor(i, j - 1) || floor(i - 1, j - 1);
    const name = world.look === 'bois' ? `cloison${hides ? 2 + v % 2 : v === 0 ? 1 : 0}` : `${world.look === 'phare' ? 'mur' : 'wall'}${(hides ? 3 : 0) + (v === 0 && !hides ? 2 : v % 2)}`;
    if (name === 'wall2' || name === 'mur2') addLamp(p.x + 24, p.y - 20, false); else if (name === 'cloison1') addLamp(p.x + 26, p.y - 26, true);
    actors.push({ depth: (i + j) * CELL, draw: () => drawDecor(ctx, name, p.x, p.y, 1, !lit) });
  }
}

function drawHarpoon(ctx, p, from, s) {
  ctx.strokeStyle = '#b9ab8a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(from.x, from.y - 26); ctx.quadraticCurveTo((from.x + p.x) / 2, (from.y + p.y) / 2 - 8, p.x, p.y - 22); ctx.stroke();
  const a = Math.atan2((s.dx + s.dy) * 0.36, (s.dx - s.dy) * 0.72);
  ctx.save(); ctx.translate(p.x, p.y - 22); ctx.rotate(a); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-26, -1.5, 28, 3); shape(ctx, '#cdd2d3', [[14, 0], [1, -5], [4, 0], [1, 5]]); ctx.restore();
}

function drawShot(ctx, p) {
  ctx.fillStyle = '#ff6a1f66'; ctx.beginPath(); ctx.arc(p.x, p.y - 16, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc56b'; ctx.beginPath(); ctx.arc(p.x, p.y - 16, 5, 0, Math.PI * 2); ctx.fill();
}

const plan = { canvas: document.createElement('canvas'), world: null, count: 0 };
function drawMap(ctx, world, player, at) {
  const n = world.size, s = 2.1, ox = at.x + n * s, oy = at.y;
  const dot = (x, y, color, size) => { ctx.fillStyle = color; ctx.fillRect(ox + (x - y) * s - size / 2, oy + (x + y) * s / 2 - size / 2, size, size); };
  // Le plan est dessiné une fois, puis seulement quand le héros découvre de nouvelles cases.
  if (plan.world !== world || plan.count !== world.seenCount) {
    const c2 = plan.canvas, pw = Math.ceil(n * s * 2 + 6), ph = Math.ceil(n * s + 6);
    if (plan.world !== world) { c2.width = pw * 2; c2.height = ph * 2; }
    const x = c2.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, pw, ph); x.fillStyle = '#8d8274';
    for (let c = 0; c < n * n; c++) if (world.seen[c] && world.grid[c]) { const i = c % n, j = Math.floor(c / n); x.fillRect(n * s + (i - j) * s - 1.3 + 3, (i + j) * s / 2 - 1.3 + 3, 2.6, 2.6); }
    Object.assign(plan, { world, count: world.seenCount, w: pw, h: ph });
  }
  ctx.globalAlpha = 0.8;
  ctx.drawImage(plan.canvas, ox - n * s - 3, oy - 3, plan.w, plan.h);
  for (const p of world.places) if (isSeen(world, p) && !p.opened) dot(p.x / CELL, p.y / CELL, p.kind === 'chest' ? '#e6c45f' : p.kind === 'page' || p.kind === 'carnet' ? '#e8dcc0' : '#ff8b36', 5);
  if (world.reveal) for (const e of world.enemies) if (e.alive && e.champion) dot(e.x / CELL, e.y / CELL, e.legend ? '#ff5a3a' : '#7fb0ff', 5);
  for (const b of world.braziers || []) if (isSeen(world, b)) dot(b.x / CELL, b.y / CELL, b.lit ? '#ffb347' : '#5a5148', 5);
  if (world.ally) dot(world.ally.x / CELL, world.ally.y / CELL, '#a9d98a', 5);
  dot(player.x / CELL, player.y / CELL, '#ffffff', 5);
  ctx.globalAlpha = 1;
}

// Flèche au bord de l'écran vers l'objectif hors champ.
function drawArrow(ctx, w, h, p) {
  if (p.x > 30 && p.x < w - 30 && p.y > 30 && p.y < h - 10) return;
  const a = Math.atan2(p.y - h / 2, p.x - w / 2), d = Math.min(w, h) * 0.36;
  ctx.save(); ctx.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); ctx.rotate(a);
  shape(ctx, '#0c0a08', [[15, 0], [-10, -12], [-5, 0], [-10, 12]]);
  shape(ctx, '#ff9d3f', [[11, 0], [-7, -8], [-3, 0], [-7, 8]]);
  ctx.restore();
}

function drawBossBar(ctx, w, h, boss) {
  const width = Math.min(300, w - 60), x = (w - width) / 2, y = w > h ? h - 24 : h - 210;
  ctx.fillStyle = '#0c0a08d9'; ctx.fillRect(x - 6, y - 24, width + 12, 38);
  ctx.fillStyle = '#3a1712'; ctx.fillRect(x, y, width, 8);
  ctx.fillStyle = '#d9501f'; ctx.fillRect(x, y, width * Math.max(0, boss.hp / boss.maxHp), 8);
  ctx.font = '14px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f0d3a0'; ctx.fillStyle = boss.open > 0 ? '#ffb347' : '#f0d3a0'; ctx.fillText(boss.type === 'eteigneur' ? `Corvin l’Éteigneur · feux allumés : ${boss.lights || 0} sur 4` : boss.open > 0 ? boss.type === 'gardienne' ? 'Lampe allumée : frappez !' : 'Four ouvert : frappez !' : boss.name, w / 2, y - 7);
}

// Effets au sol des compétences.
function drawGroundFx(ctx, world, player, project) {
  if (world.aura) { const p = project(player), k = 1 + 0.06 * Math.sin(performance.now() / 240); ctx.globalAlpha = 0.5; ctx.strokeStyle = world.aura; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 25 * k, 12.5 * k, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  if (world.mark) { // cercle de l'épreuve
    const m = world.mark, p = project(m); ctx.lineWidth = 3; ctx.strokeStyle = m.on ? '#e9c27a' : '#8a5a48'; ctx.fillStyle = m.on ? '#e9c27a1c' : '#8a5a4814'; ctx.beginPath(); ctx.ellipse(p.x, p.y, m.r * 1.02, m.r * 0.51, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff0c0'; ctx.beginPath(); ctx.ellipse(p.x, p.y, m.r * 1.02, m.r * 0.51, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * m.k); ctx.stroke();
  }
  for (const o of world.pools || []) { // huile en feu
    const p = project(o), k = Math.min(1, o.left), t = performance.now() / 90;
    ctx.globalAlpha = 0.75 * k; ctx.fillStyle = '#1b1210'; ctx.beginPath(); ctx.ellipse(p.x, p.y, o.r * 1.02, o.r * 0.51, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.4 * k; ctx.fillStyle = '#ff7a24'; ctx.beginPath(); ctx.ellipse(p.x, p.y, o.r * 0.86, o.r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = k;
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = o.r * 0.75 * Math.sqrt((i + 0.5) / 7), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.5, h = 13 + Math.sin(t + i * 2) * 5; shape(ctx, i % 2 ? '#ffa23e' : '#ff7a24', [[x - 5, y], [x, y - h], [x + 5, y]]); }
    ctx.globalAlpha = 1;
  }
  for (const z of world.hazards) {
    const p = project(z), k = Math.min(1, z.age / z.delay), hot = z.age >= z.delay;
    if (z.from && !hot) { const a = project(z.from), x = a.x + (p.x - a.x) * k, y = a.y + (p.y - a.y) * k - 30 - Math.sin(k * Math.PI) * 60; ctx.globalAlpha = 1; ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 2, y - 9, 4, 5); }
    ctx.globalAlpha = hot ? 0.8 : 0.5; ctx.fillStyle = hot ? '#ffb04d' : '#a32a1a55'; ctx.strokeStyle = '#ff5a2e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, z.radius * 1.02, z.radius * 0.51, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (!hot) { ctx.fillStyle = '#ff5a2e88'; ctx.beginPath(); ctx.ellipse(p.x, p.y, z.radius * 1.02 * k, z.radius * 0.51 * k, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const f of world.fires || []) {
    const p = project(f), k = Math.min(1, f.left);
    ctx.globalAlpha = 0.45 * k; ctx.fillStyle = '#ff7a24'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 21, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = k;
    for (const x of [-9, 0, 9]) { const h = 13 + Math.sin(performance.now() / 70 + x + f.x) * 5; shape(ctx, '#ffa23e', [[p.x + x - 4, p.y], [p.x + x, p.y - h], [p.x + x + 4, p.y]]); }
  }
  ctx.globalAlpha = 1;
  const beam = world.boss?.alive && world.boss.beam;
  if (beam) for (const side of [0, Math.PI]) { // faisceau de la Gardienne
    const from = project(world.boss), arc = [];
    for (const d of [-beam.width, -beam.width / 2, 0, beam.width / 2, beam.width]) { const reach = beamReach(world, world.boss, beam.angle + side + d, beam.length), q = project({ x: world.boss.x + Math.cos(beam.angle + side + d) * reach, y: world.boss.y + Math.sin(beam.angle + side + d) * reach }); arc.push([q.x, q.y]); }
    const g = ctx.createRadialGradient(from.x, from.y, 10, from.x, from.y, 330), heat = beam.warn > 0 ? 0.28 : 0.85;
    g.addColorStop(0, `rgba(255,246,205,${heat})`); g.addColorStop(1, 'rgba(255,215,130,0.06)'); shape(ctx, g, [[from.x, from.y], ...arc]);
  }
  drawGlassFloor(ctx, world, project);
  for (const ring of world.rings) {
    const p = project(ring), k = ring.age / ring.life, size = ring.radius * (0.3 + 0.7 * k);
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = ring.cold ? '#a8ecfb' : '#ff8b36'; ctx.lineWidth = 7 * (1 - k) + 2; ctx.fillStyle = ring.cold ? '#7fd0e633' : '#ff6a1f33';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, size * 1.02, size * 0.51, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  for (const w of world.waves) {
    for (let i = 0; i < 6; i++) {
      const p = project({ x: w.x - w.dir.x * i * 11, y: w.y - w.dir.y * i * 11 });
      ctx.globalAlpha = 0.75 - i * 0.12; ctx.fillStyle = i < 2 ? '#ffb45c' : '#8f8375';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 7, 25 - i * 2, 14 - i, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (player.dash) for (let i = 1; i < 6; i++) {
    const p = project({ x: player.x - player.dash.dir.x * i * 13, y: player.y - player.dash.dir.y * i * 13 });
    ctx.globalAlpha = 0.5 - i * 0.08; ctx.fillStyle = '#e0a25e'; ctx.fillRect(p.x - 7, p.y - 32, 14, 32);
  }
  if (player.heal > 0) {
    const p = project(player); ctx.globalAlpha = 0.35 + Math.sin(player.heal * 8) * 0.12; ctx.fillStyle = '#e9a04c';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 28, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Zone touchée par la compétence dont on tient le bouton : orange si elle touche, grise sinon.
function drawPreview(ctx, zone, player, project) {
  const color = zone.hits.size ? '255,150,60' : '170,165,155';
  ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${color},0.9)`; ctx.fillStyle = `rgba(${color},0.2)`;
  for (const { dir, length } of zone.lines || []) {
    ctx.beginPath();
    for (const [along, side] of [[0, -24], [length, -24], [length, 24], [0, 24]]) {
      const q = project({ x: player.x + dir.x * along - dir.y * side, y: player.y + dir.y * along + dir.x * side }); ctx.lineTo(q.x, q.y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (zone.cone) {
    const { dir, range } = zone.cone, base = Math.atan2(dir.y, dir.x), o = project(player); ctx.beginPath(); ctx.moveTo(o.x, o.y);
    for (let i = -6; i <= 6; i++) { const a = base + i / 6 * 0.62, q = project({ x: player.x + Math.cos(a) * range, y: player.y + Math.sin(a) * range }); ctx.lineTo(q.x, q.y); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (zone.radius) { const p = project(player); ctx.beginPath(); ctx.ellipse(p.x, p.y, zone.radius * 1.02, zone.radius * 0.51, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#ffd98a';
  for (const e of zone.hits) { const p = project(e), r = e.radius * 1.5 + 6; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r / 2, 0, 0, Math.PI * 2); ctx.stroke(); }
}

function drawEffects(ctx, effects, project) {
  ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#0c0a08';
  for (const e of effects) {
    const p = project(e);
    ctx.globalAlpha = Math.min(1, (0.9 - e.age) * 3);
    ctx.font = `bold ${e.big ? 22 : 15}px Georgia, serif`;
    ctx.strokeText(e.text, p.x, p.y - 44 - e.age * 34);
    ctx.fillStyle = e.color; ctx.fillText(e.text, p.x, p.y - 44 - e.age * 34);
  }
  ctx.globalAlpha = 1;
}

// Le phare rallumé : deux grands faisceaux qui tournent au-dessus de l'île.
function drawBeam(ctx, w, h, p, k) {
  const t = performance.now() / 1700, x = p.x, y = p.y - 158, l = (w + h) * 0.9;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const side of [0, Math.PI]) {
    const a = t + side, reach = 0.35 + 0.65 * Math.abs(Math.cos(a)), g = ctx.createLinearGradient(x, y, x + Math.cos(a) * l * reach, y + Math.sin(a) * l * 0.42);
    g.addColorStop(0, `rgba(255,246,205,${0.62 * k})`); g.addColorStop(1, 'rgba(255,230,170,0)'); shape(ctx, g, [[x, y], [x + Math.cos(a - 0.09) * l, y + Math.sin(a - 0.09) * l * 0.45], [x + Math.cos(a + 0.09) * l, y + Math.sin(a + 0.09) * l * 0.45]]);
  }
  const halo = ctx.createRadialGradient(x, y, 2, x, y, 80); halo.addColorStop(0, `rgba(255,250,220,${k})`); halo.addColorStop(1, 'rgba(255,235,180,0)'); ctx.fillStyle = halo; ctx.fillRect(x - 80, y - 80, 160, 160); ctx.restore();
}
// Vu du camp, après l'acte I : un point, puis rien, puis un point.
function drawFar(ctx, w, h) {
  const t = (performance.now() / 1000) % 5, k = t < 1.4 ? Math.sin(t / 1.4 * Math.PI) : 0; if (k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(w * 0.82, -40, 4, w * 0.82, -40, Math.max(w, h) * 0.75);
  g.addColorStop(0, `rgba(255,244,205,${0.5 * k})`); g.addColorStop(0.3, `rgba(190,215,235,${0.14 * k})`); g.addColorStop(1, 'rgba(150,190,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
}

export function render(ctx, w, h, player, world, target, place, map, quality = 1) {
  ctx.fillStyle = '#060607';
  ctx.fillRect(0, 0, w, h);

  // La caméra suit le joueur.
  const project = o => worldToScreen(o.x, o.y, w, h, player.x, player.y);
  if (!world.grid) drawGround(ctx, w, h, player.x, player.y, world);

  labels = []; overlay = []; resetLamps();
  const actors = [];
  if (world.grid) drawDungeon(ctx, w, h, world, player, project, actors);
  if (quality) for (const q of world.stains || []) if (isSeen(world, q)) {
    const p = project(q), r = q.size;
    if (p.x > -r && p.x < w + r && p.y > -r && p.y < h + r) drawStain(ctx, q.k, p.x, p.y, r, q.flip);
  }
  drawGroundFx(ctx, world, player, project);

  const add = (o, draw, under = 0) => {
    const p = project(o);
    if (p.x < -110 || p.x > w + 110 || p.y < -60 || p.y > h + 130) return;
    actors.push({ depth: o.x + o.y - under, draw: () => draw(p) });
  };
  for (const c of world.corpses) if (isVisible(world, c)) add(c, p => drawCorpse(ctx, p, c), 24);
  for (const s of world.scenery) if (isSeen(world, s)) add(s, p => drawScenery(ctx, p, s, !isVisible(world, s)));
  for (const d of world.deco || []) if (isSeen(world, d)) add(d, p => drawDecor(ctx, d.type, p.x, p.y, d.size, !isVisible(world, d)), 6);
  tags = [];
  for (const l of world.loot) if (!l.taken && isSeen(world, l)) add(l, p => drawLoot(ctx, p, l));
  for (const e of world.enemies) if (e.alive && isVisible(world, e)) add(e, p => drawEnemy(ctx, p, e, e === target));
  for (const o of world.places) if (isSeen(world, o)) add(o, p => drawPlace(ctx, p, o, o === place));
  add(player, p => drawHero(ctx, p, player));
  for (const b of world.braziers || []) if (b.name && isVisible(world, b)) add({ x: b.x + 1, y: b.y + 1 }, p => overlay.push(() => { // nom du feu, doré s'il est juste
    ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#0c0a08'; ctx.strokeText(b.name, p.x, p.y - 44); ctx.fillStyle = b.good ? '#ffd36e' : '#b9ad98'; ctx.fillText(b.name, p.x, p.y - 44);
  }));
  if (world.ally) add(world.ally, p => drawAlly(ctx, p, world.ally));
  if (world.decoy) add(world.decoy, p => drawDecoy(ctx, p, world.decoy));
  for (const b of world.bolts || []) add(b, p => drawBolt(ctx, p, b));
  for (const m of world.mists || []) add(m, p => drawVapour(ctx, p, m), -20);

  for (const s of world.shots) if (isVisible(world, s)) add(s, p => s.harpoon ? drawHarpoon(ctx, p, project(s.from), s) : drawShot(ctx, p));

  // Du plus éloigné au plus proche.
  actors.sort((a, b) => a.depth - b.depth);
  for (const actor of actors) actor.draw();

  if (world.shore && quality) { // nappes de brume
    const t = performance.now() / 1000;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 317 + t * (9 + i * 2) - player.x * 0.5) % (w + 520) + w + 520) % (w + 520) - 260, y = ((i * 211 - player.y * 0.3) % (h + 260) + h + 260) % (h + 260) - 130;
      ctx.drawImage(mist(), x - 250, y - 250, 500, 500);
    }
  }

  if (world.boss?.type === 'eteigneur') world.boss.lights = world.braziers.filter(b => b.lit).length;
  drawLight(ctx, w, h, world, player, project, quality);
  if (world.dawn && world.tower) drawBeam(ctx, w, h, project(world.tower), world.dawn);
  if (world.beacon) drawFar(ctx, w, h);
  if (world.preview) drawPreview(ctx, world.preview, player, project);
  for (const draw of overlay) draw();

  drawEffects(ctx, world.effects, project);
  if (world.grid) drawMap(ctx, world, player, map);
  if (world.objective) drawArrow(ctx, w, h, project(world.objective));
  if (world.boss?.alive && world.boss.awake) drawBossBar(ctx, w, h, world.boss);
}
