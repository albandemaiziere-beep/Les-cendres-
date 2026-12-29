// Lecture des bruitages (sons.mp3, découpé selon sons.json), ambiances et musique générative.
const STORE = 'les-cendres-son-v1';
export const volume = { effets: 0.8, musique: 0.5 };
try { Object.assign(volume, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { /* réglages par défaut */ }

const FIXED = new Set(['felure', 'colere', 'apaisement', 'rare', 'unique', 'niveau', 'quete', 'corde', 'archet', 'choeur', 'enclume', 'fusion', 'fusionRate']);
const LOUD = {
  impactPlume: 0.6, impactVase: 0.7, sifflet: 0.34, cri: 0.4, bouillon: 0.38, souffleNoir: 0.95, lance: 0.4, huile: 0.72, mortEteigneur: 1, mortNaufrageur: 0.7, mortCormoran: 0.6, mortMaree: 0.7,
  perle: 0.42, goutteVerre: 0.6, eventail: 0.55, eclat: 0.72, vitrifie: 0.34, felure: 0.95, bulle: 0.55, reflet: 0.5, larme: 0.3, colere: 1, apaisement: 0.55, vapeur: 0.8, blesseIsaure: 0.6, mortIsaure: 0.95,
  pasTerre: 0.26, pasPierre: 0.2, elan: 0.34, elanLourd: 0.45, toucher: 0.3, or: 0.45, vendre: 0.5, belement: 0.6, gargouillis: 0.42, pinces: 0.36, plainte: 0.42, corne: 1, mortGardienne: 1, fusion: 1, vague: 0.7, cliquetis: 0.3, ronflement: 0.35,
  grondement: 0.45, murmure: 0.4, sansMana: 0.45, blesse: 0.65, objet: 0.55, boire: 0.6, page: 0.6, critique: 0.85, fracas: 1, unique: 1, rugissement: 1, mortFondeur: 1
};
const LOOPS = { camp: ['feu', 0.4], landes: ['vent', 0.34], greve: ['mer', 0.42], cale: ['cale', 0.5], ile: ['mer', 0.5], phare: ['vent', 0.42], donjon: ['fonderie', 0.5], boss: ['fonderie', 0.55] };
const ECHO = { camp: 0, landes: 0.03, greve: 0.03, cale: 0.16, ile: 0.04, phare: 0.26, donjon: 0.22, boss: 0.2 };
const buffers = {}, lastPlayed = {}, lastVariant = {};
let ctx = null, master, effects, music, echo, ambience = null, theme = null, beat = 0, nextBeat = 0, voices = 0;

// Le fichier est demandé dès l'ouverture ; il est décodé après le premier toucher.
const files = Promise.all([fetch('./sons.mp3').then(r => r.arrayBuffer()), fetch('./sons.json').then(r => r.json())]).catch(() => null);
async function decode() {
  const loaded = await files;
  if (!loaded) return;
  const whole = await new Promise((ok, no) => { const p = ctx.decodeAudioData(loaded[0], ok, no); p?.catch?.(no); });
  const data = whole.getChannelData(0), rate = whole.sampleRate;
  // Un clic repère, placé à 0,2 s, compense le décalage ajouté par le décodeur.
  let click = 0, peak = 0;
  for (let i = 0; i < rate * 0.42; i++) if (Math.abs(data[i]) > peak) { peak = Math.abs(data[i]); click = i; }
  const shift = click / rate - 0.2;
  for (const [name, parts] of Object.entries(loaded[1])) buffers[name] = parts.map(([start, length]) => {
    const from = Math.max(0, Math.round((start + shift) * rate)), n = Math.round(length * rate), b = ctx.createBuffer(1, n, rate);
    b.copyToChannel(data.subarray(from, from + n), 0); return b;
  });
  if (theme) startAmbience();
}
function variant(name) {
  const list = buffers[name];
  if (!list) return null;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastVariant[name]) i = (i + 1) % list.length;
  lastVariant[name] = i; return list[i];
}

// À appeler depuis un toucher : iOS refuse le son sans geste de l'utilisateur.
export function unlock() {
  if (!ctx) {
    const Context = self.AudioContext || self.webkitAudioContext;
    if (!Context) return;
    try { ctx = new Context(); } catch { return; }
    master = ctx.createDynamicsCompressor(); master.threshold.value = -15; master.ratio.value = 5; master.attack.value = 0.004; master.connect(ctx.destination);
    effects = ctx.createGain(); music = ctx.createGain(); echo = ctx.createGain();
    effects.connect(master); music.connect(master);
    const room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.2), impulse = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = impulse.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { low += (Math.random() * 2 - 1 - low) * 0.28; d[i] = low * (1 - i / n) ** 3.4; } }
    room.buffer = impulse; echo.connect(room); room.connect(effects);
    applyVolume(); setInterval(schedule, 120); decode().catch(error => console.warn('Sons indisponibles', error));
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
addEventListener('pointerdown', () => { if (ctx && ctx.state !== 'running') unlock(); });

function applyVolume() { if (ctx) { effects.gain.value = volume.effets ** 1.6 * 1.15; music.gain.value = volume.musique ** 1.6 * 0.8; } }
export function setVolume(kind, value) {
  volume[kind] = value; applyVolume();
  try { localStorage.setItem(STORE, JSON.stringify(volume)); } catch { /* réglage non conservé */ }
}

// at : position à l'écran relative au héros, pour situer le son.
export function play(name, { at = null, gain = 1, rate = 1, gap = 45 } = {}) {
  if (!ctx || ctx.state !== 'running' || !volume.effets) return;
  const now = performance.now();
  if (now - (lastPlayed[name] || 0) < gap || voices > 26) return;
  const sample = variant(name);
  if (!sample) return;
  lastPlayed[name] = now;
  const source = ctx.createBufferSource(), level = ctx.createGain();
  source.buffer = sample;
  source.playbackRate.value = rate * (FIXED.has(name) ? 1 : 0.92 + Math.random() * 0.16);
  level.gain.value = gain * (LOUD[name] ?? 0.75) * (at ? 1 / (1 + (Math.hypot(at.x, at.y) / 260) ** 2) : 1);
  source.connect(level);
  let end = level;
  if (at && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = Math.max(-0.8, Math.min(0.8, at.x / 420)); level.connect(end); }
  end.connect(effects); end.connect(echo);
  voices++; source.onended = () => { voices--; }; source.start();
}

export function setTheme(name) {
  if (theme === name) return;
  theme = name; beat = 0;
  if (ctx) { nextBeat = ctx.currentTime + 0.6; startAmbience(); }
}
function startAmbience() {
  const [name, level] = LOOPS[theme], t = ctx.currentTime;
  echo.gain.setTargetAtTime(ECHO[theme], t, 0.4);
  if (ambience?.name === name || !buffers[name]) return;
  if (ambience) { ambience.level.gain.setTargetAtTime(0, t, 0.5); ambience.source.stop(t + 3); }
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffers[name][0]; source.loop = true; gain.gain.value = 0; gain.gain.setTargetAtTime(level * 0.6, t, 0.9);
  source.connect(gain); gain.connect(effects); source.start(); ambience = { name, source, level: gain };
}

/* ---------- Musique ---------- */
// Notes en demi-tons depuis le la 220 Hz. Le camp suit une grille ; ailleurs, le hasard choisit dans un mode.
const CAMP = [[-7, 0, 5, 9], [-9, -2, 3, 7], [-12, -5, 0, 3], [-14, -2, 5, 8], [-7, 0, 5, 9], [-4, 3, 8, 12], [-12, 0, 3, 7], [-5, 2, 7, 10]];
const WILD = [-12, -7, -5, -4, 0, 2, 3, 7, 8], DEEP = [-24, -23, -19, -17, -12, -11];
const THEMES = { camp: 0.36, landes: 0.62, greve: 0.58, cale: 0.76, donjon: 0.8, ile: 0.66, phare: 0.84, boss: 0.27 };
const ROOT = { corde: 12, archet: 12, choeur: 12 }; // échantillons joués à 110 Hz
const pick = list => list[Math.floor(Math.random() * list.length)];

function note(name, time, semitone = 0, level = 0.5) {
  const sample = variant(name);
  if (!sample) return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = sample; s.playbackRate.value = 2 ** ((semitone + (ROOT[name] || 0)) / 12); g.gain.value = level;
  s.connect(g); g.connect(music); s.start(time);
}
const PLAYERS = {
  camp(t, b) { // valse lente en 6 temps
    const chord = CAMP[Math.floor(b / 6) % CAMP.length], step = b % 6;
    if (step === 0) { note('corde', t, chord[0] - 12, 0.6); if (b % 12 === 0) note('archet', t, chord[0] - 12, 0.2); }
    if (step !== 0 && Math.random() < 0.7) note('corde', t, chord[1 + (step * 2 + Math.floor(b / 6)) % 3] - 12, 0.32);
    if (step % 2 === 0 && b % 48 >= 24 && Math.random() < 0.55) note('corde', t + 0.02, pick(chord.slice(1)), 0.22);
    if (b % 48 === 24) note('choeur', t, chord[1] - 12, 0.12);
  },
  landes(t, b) {
    if (b % 12 === 0) note('archet', t, pick([-24, -19, -17]), 0.32);
    if (b % 24 === 14) note('choeur', t, pick([-12, -9, -7]), 0.2);
    if (Math.random() < 0.18) { const n = pick(WILD) - 5; note('corde', t, n, 0.36); if (Math.random() < 0.4) note('corde', t + 0.31, n + pick([-2, 3, 5]), 0.2); }
    if (b % 32 === 20) { note('tambour', t, -5, 0.4); note('tambour', t + 0.35, -7, 0.25); }
  },
  greve(t, b) { // houle lente : une basse, un chant au loin, quelques cordes qui montent et redescendent
    if (b % 14 === 0) note('archet', t, pick([-22, -17, -15]), 0.32);
    if (b % 28 === 9) note('choeur', t, pick([-10, -7, -5, -3]), 0.26);
    const s = b % 28; if (s < 7 && b % 56 < 28) note('corde', t, [-10, -5, -3, 2, -3, -5, -10][s] + (b % 112 < 56 ? 0 : 2), 0.3);
    if (Math.random() < 0.05) note('goutte', t, 0, 0.12);
  },
  cale(t, b) {
    if (b % 10 === 0) note('archet', t, pick([-26, -25, -22, -19]), 0.38);
    if (b % 20 === 11) note('choeur', t, pick([-15, -14, -10]), 0.28);
    if (b % 7 === 0) note('tambour', t, -10, 0.45);
    if (Math.random() < 0.12) note('goutte', t + Math.random() * 0.4, pick([0, 3, 7]), 0.22);
    if (Math.random() < 0.07) note('corde', t, pick([-22, -19, -15, -14]), 0.34);
  },
  ile(t, b) { // deux notes de phare, très loin, et des cordes qui hésitent
    if (b % 16 === 0) note('archet', t, pick([-24, -21, -17]), 0.32);
    if (b % 16 === 4 || b % 16 === 7) note('choeur', t, b % 32 < 16 ? -5 : -7, 0.2);
    if (b % 4 === 2 && Math.random() < 0.6) note('corde', t, pick([-12, -9, -5, -4, 0, 3]), 0.3);
    if (Math.random() < 0.05) note('goutte', t, pick([0, 5]), 0.14);
    if (b % 32 === 24) note('tambour', t, -9, 0.4);
  },
  phare(t, b) { // un escalier : les notes montent, puis tout retombe
    const s = b % 24; if (s % 3 === 0) note('corde', t, -24 + [0, 3, 5, 7, 10, 12, 15, 3][s / 3], 0.34);
    if (b % 12 === 0) note('archet', t, pick([-24, -23, -19]), 0.36); if (b % 24 === 13) note('choeur', t, pick([-16, -12, -11]), 0.26);
    if (b % 8 === 0) note('tambour', t, -9, 0.42); if (Math.random() < 0.05) note('enclume', t, -12, 0.13);
  },
  donjon(t, b) {
    if (b % 9 === 0) note('archet', t, pick(DEEP) - 2, 0.38);
    if (b % 18 === 9) note('choeur', t, pick([-17, -16, -12]), 0.26);
    if (b % 8 === 0) { note('tambour', t, -8, 0.55); note('tambour', t + 0.3, -10, 0.34); }
    if (Math.random() < 0.09) note('goutte', t + Math.random() * 0.5, pick([0, 2, 5]), 0.2);
    if (Math.random() < 0.06) note('enclume', t, pick([-17, -12, -7]), 0.16);
    if (Math.random() < 0.08) note('corde', t, pick(DEEP), 0.34);
  },
  boss(t, b) {
    const s = b % 16;
    if ([0, 3, 6, 10, 12].includes(s)) note('tambour', t, s === 0 ? -5 : -1, s === 0 ? 1 : 0.75);
    if ([4, 11, 14, 15].includes(s)) note('cadre', t, 0, 0.45);
    if (s === 0) note('enclume', t, b % 32 ? -7 : -12, 0.35);
    if (s % 2 === 0) note('corde', t, [-24, -24, -23, -24, -17, -18, -23, -21][(s / 2 + Math.floor(b / 32)) % 8], 0.55);
    if (b % 16 === 0) note('archet', t, pick([-24, -23]), 0.4);
    if (b % 32 === 16) note('choeur', t, pick([-12, -11, -5]), 0.4);
  }
};
function schedule() {
  if (!theme || ctx.state !== 'running' || !buffers.corde) return;
  if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.05;
  while (nextBeat < ctx.currentTime + 0.3) { if (volume.musique) PLAYERS[theme](nextBeat, beat); beat++; nextBeat += THEMES[theme]; }
}
