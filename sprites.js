// Planches de figurines pré-rendues : chargement et affichage.
// Une ligne par direction (8), une colonne par image d'animation.
const HERO = { w: 160, h: 184, ax: 80, ay: 136, den: 1.75, idle: [0, 4], walk: [4, 8], attack: [12, 6], death: [18, 6] };
const ISAURE = { ...HERO, w: 188, ax: 94 };
const monster = (w, h, ay, den = 1.75) => ({ w, h, ax: w / 2, ay, den, walk: [0, 6], attack: [6, 5], death: [11, 5] });
export const SHEETS = {
  isaure0: ISAURE, isaure1: ISAURE, isaure2: ISAURE, canne1: ISAURE, canne2: ISAURE, canne3: ISAURE,
  voile1: ISAURE, voile2: ISAURE, voile3: ISAURE, voile4: ISAURE, voile5: ISAURE, voile6: ISAURE,
  heros0: HERO, heros1: HERO, heros2: HERO, arme1: HERO, arme2: HERO, arme3: HERO,
  casque1: HERO, casque2: HERO, casque3: HERO, casque4: HERO, casque5: HERO, casque6: HERO,
  squelette: monster(136, 150, 110), charognard: monster(136, 112, 78), souffleur: monster(128, 136, 102),
  gangue: monster(144, 152, 110), sonneuse: monster(136, 168, 128), fondeur: monster(220, 220, 162, 1.5),
  noye: monster(140, 156, 114), harponneur: monster(168, 160, 118), crabe: monster(168, 128, 84),
  pleureuse: monster(140, 160, 118), gardienne: monster(240, 230, 168, 1.4)
};
// Décor : x, y, largeur, hauteur, hauteur du point d'appui (densité 2).
const DECOR = {"gate":[0,0,240,244,176],"wall0":[242,0,196,220,172],"wall1":[440,0,196,220,172],"wall2":[638,0,196,220,172],"cloison0":[0,246,196,220,172],"cloison1":[198,246,212,220,172],"cale":[412,246,240,192,132],"tent":[654,246,208,184,128],"pillar":[864,246,104,184,152],"epave":[0,468,224,184,128],"etrave":[226,468,184,176,128],"tree0":[412,468,144,168,140],"tree1":[558,468,144,168,140],"bouee":[704,468,120,152,116],"merchant":[826,468,120,144,116],"ilse":[0,654,120,144,116],"tibalt":[122,654,128,144,116],"wall3":[252,654,196,132,84],"wall4":[450,654,196,132,84],"wall5":[648,654,196,132,84],"cloison2":[0,800,196,132,84],"cloison3":[198,800,196,132,84],"pieux":[396,800,120,124,92],"rochemer":[518,800,128,120,84],"rock1":[648,800,112,116,88],"crates":[762,800,120,116,84],"crucible":[884,800,120,116,84],"chestopen":[0,934,104,112,76],"creuset":[106,934,128,112,80],"brasero":[236,934,84,112,88],"stake":[322,934,68,100,76],"rock0":[392,934,112,96,68],"chest":[506,934,104,92,64],"tonneaux":[612,934,104,92,64],"fire":[718,934,136,88,52],"registre":[856,934,96,88,64],"bougies":[954,934,60,64,48],"herbe0":[0,1048,68,60,44],"herbe1":[70,1048,68,60,44],"racines":[140,1048,104,60,34],"os":[246,1048,84,56,32],"gravats":[332,1048,84,56,36],"coquilles":[418,1048,76,48,28],"champignons":[496,1048,56,48,32]};

const images = {};
export function load(name) {
  if (images[name]) return images[name].ready;
  const image = new Image(), entry = images[name] = { image, ok: false };
  entry.ready = new Promise(done => {
    image.onload = () => { entry.ok = true; done(); };
    image.onerror = () => { console.warn('Image manquante :', name); done(); };
  });
  image.src = `./spr-${name}.webp`;
  return entry.ready;
}
const get = name => { load(name); return images[name].ok ? images[name].image : null; };
export const loadAll = names => Promise.all(names.map(load));

// Copie assombrie d'une planche, pour les zones déjà vues du donjon.
const dark = {};
function darkened(name) {
  const image = get(name);
  if (!image || dark[name]) return dark[name];
  const c = dark[name] = document.createElement('canvas'); c.width = image.width; c.height = image.height;
  const x = c.getContext('2d'); x.drawImage(image, 0, 0);
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(9,8,12,0.68)'; x.fillRect(0, 0, c.width, c.height);
  return c;
}

const tintCanvas = document.createElement('canvas');
tintCanvas.width = tintCanvas.height = 240;
const tintCtx = tintCanvas.getContext('2d');

export const direction = d => ((Math.round(Math.atan2(d.y, d.x) / (Math.PI / 4)) % 8) + 8) % 8;

// progress : 0 à 1 pour « attack » et « death », numéro d'image pour les boucles.
export function drawFigure(ctx, name, x, y, dir, anim, progress, scale = 1, tint = null) {
  const s = SHEETS[name], image = get(name);
  if (!image) return;
  const [first, count] = s[anim] || s.walk;
  const loop = anim === 'walk' || anim === 'idle';
  const frame = first + (loop ? Math.floor(progress) % count : Math.min(count - 1, Math.floor(progress * count)));
  const k = scale / s.den;
  let source = image, sx = frame * s.w, sy = dir * s.h;
  if (tint) {
    tintCtx.globalCompositeOperation = 'source-over'; tintCtx.clearRect(0, 0, 240, 240);
    tintCtx.drawImage(image, sx, sy, s.w, s.h, 0, 0, s.w, s.h);
    tintCtx.globalCompositeOperation = 'source-atop'; tintCtx.fillStyle = tint; tintCtx.fillRect(0, 0, s.w, s.h);
    source = tintCanvas; sx = sy = 0;
  }
  ctx.drawImage(source, sx, sy, s.w, s.h, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
}

export function drawDecor(ctx, name, x, y, scale = 1, dim = false) {
  const image = dim ? darkened('decor') : get('decor');
  if (!image) return;
  const [sx, sy, w, h, ay] = DECOR[name], k = scale / 2;
  ctx.drawImage(image, sx, sy, w, h, x - w * k / 2, y - ay * k, w * k, h * k);
}

// Tache au sol (planche de 6 taches de 256 × 128).
export function drawStain(ctx, k, x, y, r, flip) {
  const image = get('taches');
  if (!image) return;
  if (!flip) { ctx.drawImage(image, k * 256, 0, 256, 128, x - r, y - r / 2, r * 2, r); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(image, k * 256, 0, 256, 128, -r, -r / 2, r * 2, r); ctx.restore();
}

export function drawTile(ctx, name, x, y, i, j, dim = false) {
  const image = dim ? darkened(name) : get(name);
  if (image) ctx.drawImage(image, (i & 7) * 200, (j & 7) * 104, 200, 104, x - 50, y - 26, 100, 52);
}

// Icône d'objet, au sol ou dans l'inventaire (grille de 8 colonnes, 96 px).
export function drawIcon(ctx, icon, x, y, size) {
  const image = get('icones');
  if (image) ctx.drawImage(image, icon % 8 * 96, Math.floor(icon / 8) * 96, 96, 96, x - size / 2, y - size / 2, size, size);
}
