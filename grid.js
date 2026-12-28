// Cases du donjon : murs, vision et chemins. Un monde à ciel ouvert n'a pas de « grid ».
export const CELL = 64;
const SIGHT = 6;

export const cellIndex = (w, x, y) => {
  const i = Math.round(x / CELL), j = Math.round(y / CELL);
  return i < 0 || j < 0 || i >= w.size || j >= w.size ? -1 : j * w.size + i;
};
export const isFloor = (w, x, y) => { if (!w.grid) return true; const c = cellIndex(w, x, y); return c >= 0 && w.grid[c] === 1; };
export const isVisible = (w, o) => { if (!w.grid) return true; const c = cellIndex(w, o.x, o.y); return c >= 0 && w.visible[c] === 1; };
export const isSeen = (w, o) => { if (!w.grid) return true; const c = cellIndex(w, o.x, o.y); return c >= 0 && w.seen[c] === 1; };

// Empêche un acteur d'entrer dans un mur, en le laissant glisser le long.
export function collideGrid(w, a, px, py, radius) {
  if (!isFloor(w, a.x, a.y)) {
    if (isFloor(w, a.x, py)) a.y = py;
    else if (isFloor(w, px, a.y)) a.x = px;
    else if (isFloor(w, px, py)) { a.x = px; a.y = py; }
    else {
      const i = Math.round(a.x / CELL), j = Math.round(a.y / CELL);
      let best = Infinity, spot = null;
      for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) {
        const d = Math.hypot(x * CELL - a.x, y * CELL - a.y);
        if (d < best && isFloor(w, x * CELL, y * CELL)) { best = d; spot = { x: x * CELL, y: y * CELL }; }
      }
      if (spot) Object.assign(a, spot);
    }
  }
  const i = Math.round(a.x / CELL), j = Math.round(a.y / CELL), half = CELL / 2;
  for (let y = j - 1; y <= j + 1; y++) for (let x = i - 1; x <= i + 1; x++) {
    if (isFloor(w, x * CELL, y * CELL)) continue;
    const nx = Math.max(x * CELL - half, Math.min(a.x, x * CELL + half));
    const ny = Math.max(y * CELL - half, Math.min(a.y, y * CELL + half));
    const dx = a.x - nx, dy = a.y - ny, d = Math.hypot(dx, dy);
    if (d > 0.001 && d < radius) { a.x = nx + dx / d * radius; a.y = ny + dy / d * radius; }
  }
}

// Recalcule ce que voit le héros et la distance de chaque case jusqu'à lui.
export function updateVision(w, player, force = false) {
  if (!w.grid) return;
  const here = cellIndex(w, player.x, player.y);
  if (here < 0 || (here === w.lastCell && !force)) return;
  w.lastCell = here; w.visible.fill(0);
  const n = w.size, ci = here % n, cj = (here - ci) / n;
  const lit = [];
  for (let a = 0; a < 96; a++) {
    const dx = Math.cos(a / 96 * Math.PI * 2), dy = Math.sin(a / 96 * Math.PI * 2);
    for (let d = 0; d <= SIGHT; d += 0.4) {
      const i = Math.round(ci + dx * d), j = Math.round(cj + dy * d);
      if (i < 0 || j < 0 || i >= n || j >= n || !w.grid[j * n + i]) break;
      if (!w.visible[j * n + i]) { w.visible[j * n + i] = 1; lit.push([i, j]); }
    }
  }
  for (const [i, j] of lit) for (let y = j - 1; y <= j + 1; y++) for (let x = i - 1; x <= i + 1; x++) {
    if (x < 0 || y < 0 || x >= n || y >= n) continue;
    const c = y * n + x;
    if (!w.grid[c]) w.visible[c] = 1;
    if (w.visible[c]) w.seen[c] = 1;
  }
  w.flow = distances(w.grid, n, here);
}

export function distances(grid, n, start) {
  const out = new Int16Array(n * n).fill(-1), queue = [start]; out[start] = 0;
  for (let q = 0; q < queue.length; q++) {
    const c = queue[q], i = c % n;
    for (const [d, ok] of [[-1, i > 0], [1, i < n - 1], [-n, c >= n], [n, c < n * n - n]]) {
      if (ok && grid[c + d] && out[c + d] < 0) { out[c + d] = out[c] + 1; queue.push(c + d); }
    }
  }
  return out;
}

// Direction à suivre pour rejoindre le héros en contournant les murs.
export function pathDirection(w, e, player) {
  const dx = player.x - e.x, dy = player.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (!w.grid || !w.flow || d < CELL * 1.2) return { x: dx / d, y: dy / d };
  const c = cellIndex(w, e.x, e.y), n = w.size;
  if (c < 0 || w.flow[c] < 0) return { x: dx / d, y: dy / d };
  let best = c;
  for (const k of [c - 1, c + 1, c - n, c + n]) if (w.flow[k] >= 0 && w.flow[k] < w.flow[best]) best = k;
  const tx = (best % n) * CELL - e.x, ty = Math.floor(best / n) * CELL - e.y, t = Math.hypot(tx, ty) || 1;
  return { x: tx / t, y: ty / t };
}
