// Visée : quel ennemi est désigné, et quelle zone une compétence toucherait maintenant.
import { isFloor, isVisible } from './grid.js';
export const SIGHT = 280;        // distance à laquelle un ennemi est désigné d'office
export const LINE = 24;          // demi-largeur de l'onde et de la ruée
export const CONE = 0.62;         // demi-angle de l'Éventail
export const DASH = { speed: 560, time: 0.28 };
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const seen = (world, e) => e?.alive && isVisible(world, e);

export function nearest(world, from, range) {
  let best = null;
  for (const e of world.enemies) if (seen(world, e)) { const d = gap(e, from); if (d < range) { range = d; best = e; } }
  return best;
}

// L'ennemi touché du doigt reste désigné tant qu'il est en vue. Sinon le plus proche,
// en gardant le précédent si l'écart est faible, pour que la marque ne saute pas.
export function pickFocus(world, player, chosen, previous) {
  if (seen(world, chosen) && gap(chosen, player) < SIGHT * 1.3) return chosen;
  const close = nearest(world, player, SIGHT);
  if (close && previous !== close && seen(world, previous) && gap(previous, player) < Math.min(SIGHT, gap(close, player) * 1.25)) return previous;
  return close;
}

// Direction vers l'ennemi désigné s'il est à portée, sinon vers le plus proche, sinon droit devant.
export function aimAt(world, player, focus, range) {
  const e = seen(world, focus) && gap(focus, player) < range + focus.radius ? focus : nearest(world, player, range);
  if (!e) return player.dir;
  const d = gap(e, player) || 1;
  return { x: (e.x - player.x) / d, y: (e.y - player.y) / d };
}

function line(world, player, dir, length, hits) {
  let reach = 0;
  for (; reach <= length; reach += 8) {
    const x = player.x + dir.x * reach, y = player.y + dir.y * reach;
    if (!isFloor(world, x, y)) break;
    for (const e of world.enemies) if (e.alive && Math.hypot(e.x - x, e.y - y) < LINE + e.radius) hits.add(e);
  }
  return { dir, length: Math.min(length, reach) };
}

// Zone touchée si la compétence partait maintenant : { lines | radius, hits }.
export function zoneOf(id, s, world, player, focus, twin = false) {
  const hits = new Set();
  if (id === 'onde') {
    const d = aimAt(world, player, focus, s.range);
    const lines = (twin ? [0, 0.4, -0.4] : [0]).map(a => line(world, player, { x: d.x * Math.cos(a) - d.y * Math.sin(a), y: d.x * Math.sin(a) + d.y * Math.cos(a) }, s.range, hits));
    return { lines, hits };
  }
  if (id === 'ruee') return { lines: [line(world, player, aimAt(world, player, focus, s.range), DASH.speed * DASH.time, hits)], hits };
  if (id === 'cercle') { for (const e of world.enemies) if (seen(world, e) && gap(e, player) <= s.radius + e.radius) hits.add(e); return { radius: s.radius, hits }; }
  if (id === 'eventail') {
    const dir = aimAt(world, player, focus, s.range);
    for (const e of world.enemies) if (seen(world, e) && gap(e, player) < s.range + e.radius) { const d = gap(e, player) || 1; if (d < 22 || ((e.x - player.x) * dir.x + (e.y - player.y) * dir.y) / d > Math.cos(CONE + 0.12)) hits.add(e); }
    return { cone: { dir, range: s.range }, hits };
  }
  if (id === 'felure') { for (const e of world.enemies) if (seen(world, e) && (e.vitrified > 0 || e.glass > 0) && gap(e, player) < s.range + e.radius) hits.add(e); return { radius: s.range, hits }; }
  if (id === 'reflet') { for (const e of world.enemies) if (seen(world, e) && gap(e, player) < SIGHT) hits.add(e); return { radius: 45, hits }; }
  if (id === 'braise' || id === 'goutte' || id === 'bulle') { const e = seen(world, focus) && gap(focus, player) < s.range ? focus : nearest(world, player, s.range); if (e) hits.add(e); return { radius: s.range, hits }; }
  return null;
}
