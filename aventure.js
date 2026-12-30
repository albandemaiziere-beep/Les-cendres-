// Ce qui se passe en expédition : lieux des quêtes, embuscades, épreuves, compagnons à protéger, autels, défense de la cloche.
// g : accès au jeu fourni par main.js.
import { FAMILIES, makeEnemy, makeLegend } from './monsters.js';
import { isFloor, isVisible } from './grid.js';
import { moveActor, steer } from './world.js';
import { setBoost } from './data.js';
import { LETTER, LOGBOOK, NAMES, PEOPLE, SHARDS } from './story.js';
import { accept, current, passed, questOf, running, stateOf, tracked } from './quetes.js';

export const zoneKey = w => w.camp ? 'camp' : w.region === 'ile' ? w.grid ? `phare${w.depth}` : 'ile' : w.region === 'cote' ? w.grid ? 'cale' : 'greve' : w.grid ? `fonderie${w.depth}` : 'landes';
const placeOf = zone => zone.startsWith('fonderie') ? 'fonderie' : zone.startsWith('phare') || zone === 'ile' ? 'ile' : ['cale', 'greve'].includes(zone) ? 'greve' : 'landes';
const extraLevel = zone => ({ greve: 2, cale: 3, ile: 3, phare1: 4, phare2: 5, phare3: 6, fonderie2: 1 })[zone] || 0;

// Bienfaits des autels : une minute chacun.
const SHRINES = [
  { name: 'Autel de la braise', text: 'Vos coups brûlent : +35 % de dégâts des compétences et plus de force', stats: c => ({ skill: 35, damage: 5 + Math.round(c.level * 1.2) }), color: '#ff8b36' },
  { name: 'Autel du granit', text: 'Votre peau se durcit : +30 défense', stats: () => ({ defense: 30 }), color: '#b9b2a4' },
  { name: 'Autel du vent', text: 'Le vent vous porte : attaque et marche plus rapides', stats: () => ({ haste: 30, speed: 18 }), color: '#9fd6cc' },
  { name: 'Autel des pies', text: 'Tout ce qui brille vous appelle : +60 % de trouvailles', stats: () => ({ find: 60 }), color: '#e6c45f' },
  { name: 'Autel des veilleurs', text: 'Le mana revient à flots', stats: () => ({ manaRegen: 7 }), color: '#78a9e8' }
];
export const SHRINE_TIME = 60;

// Apparence et rôle de chaque lieu de quête. foes : gardiens qui surgissent quand on y touche.
const SPOTS = {
  brazier: { name: 'Brasero éteint', art: 'brasero_froid', radius: 8, tall: 40, dark: true },
  name: { name: 'Plaque de donneur', art: 'plaque', radius: 10, tall: 36, soft: true },
  bronze: { name: 'Éclat de la vieille cloche', art: 'eclat', radius: 13, tall: 40 },
  bottle: { name: 'Bouteille', art: 'bouteille', radius: 5, tall: 14, soft: true },
  tear: { name: 'Éclat de la lentille', art: 'larme', radius: 6, tall: 26 },
  menhir: { name: 'La pierre debout', art: 'menhir', radius: 17, tall: 62, dark: true },
  stray: { name: 'Grisou', kind: 'stray', radius: 10, tall: 28, dark: true },
  captive: { name: 'Un enfant ligoté', mark: 'ready', art: 'captif', radius: 9, tall: 36, soft: true },
  lure: { name: 'Fausse lanterne', art: 'autel', radius: 14, tall: 46 },
  brune: { name: 'Une sonneuse, à l’écart', kind: 'brune', radius: 10, tall: 56, dark: true },
  belfry: { name: 'La cloche refondue', art: 'cloche', radius: 20, tall: 72 }
};
const AMBUSH = {
  landes: [['squelette', 'squelette', 'squelette', 'charognard'], ['charognard', 'charognard', 'squelette', 'squelette'], ['squelette', 'squelette', 'souffleur', 'squelette']],
  fonderie: [['souffleur', 'gangue', 'squelette', 'squelette'], ['sonneuse', 'squelette', 'squelette', 'souffleur']],
  greve: [['noye', 'noye', 'harponneur', 'pleureuse'], ['crabe', 'noye', 'noye']],
  ile: [['naufrageur', 'naufrageur', 'cormoran', 'cormoran'], ['maree', 'naufrageur', 'naufrageur'], ['maree', 'maree', 'cormoran']]
};
const NOTE_WAVES = [
  ['squelette', 'squelette', 'squelette', 'squelette', 'squelette', 'charognard', 'charognard', 'charognard'], ['souffleur', 'souffleur', 'souffleur', 'squelette', 'squelette', 'squelette', 'gangue'],
  ['noye', 'noye', 'noye', 'noye', 'harponneur', 'harponneur', 'crabe'], ['naufrageur', 'naufrageur', 'naufrageur', 'cormoran', 'cormoran', 'cormoran', 'cormoran'],
  ['maree', 'maree', 'maree', 'noye', 'noye', 'harponneur', 'pleureuse'], ['naufrageur', 'gangue', 'gangue', 'crabe', 'naufrageur', 'maree', 'maree', 'sonneuse']
];
const pick = list => list[Math.floor(Math.random() * list.length)];

export function createAdventure(g) {
  let blessing = null;
  const c = () => g.character, w = () => g.world, level = () => c().level + extraLevel(zoneKey(w()));

  /* ---------- Où poser les choses ---------- */
  const clear = (x, y, gap) => [...w().scenery, ...w().places].every(o => Math.hypot(o.x - x, o.y - y) > gap + (o.radius || 0) * (o.size || 1));
  function openSpot(min = 260, gap = 46, from = g.player) {
    const world = w();
    for (let i = 0; i < 500; i++) {
      let x, y;
      if (world.grid) {
        x = Math.floor(Math.random() * world.size) * 64; y = Math.floor(Math.random() * world.size) * 64;
        if (![[0, 0], [34, 0], [-34, 0], [0, 34], [0, -34]].every(([a, b]) => isFloor(world, x + a, y + b))) continue;
      } else { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (world.radius - 90); x = Math.cos(a) * r; y = Math.sin(a) * r; }
      if (Math.hypot(x - from.x, y - from.y) < min * (i < 300 ? 1 : 0.5) || !clear(x, y, gap)) continue;
      if (world.boss?.alive && Math.hypot(x - world.boss.x, y - world.boss.y) < 330) continue;
      return { x, y };
    }
    return null;
  }

  // Ajoute les lieux que les quêtes en cours attendent ici. Rappelé à chaque arrivée.
  function stage() {
    const world = w(), zone = zoneKey(world);
    if (world.camp) return;
    if (!world.dressed) { world.dressed = true; dress(world, zone); }
    for (const { q, s } of running(c())) for (const rule of q.put || []) {
      if (rule.zone !== zone) continue;
      const found = s.got?.[zone] || 0, there = world.places.filter(p => p.quest === q.id && !p.opened).length;
      for (let n = Math.min(rule.count - found, q.need - s.count) - there; n > 0; n--) addSpot(world, q.id, rule.kind);
    }
    // Tant que le phare est fermé, Perrin et sa clé sont sur l'île, que la quête soit acceptée ou non.
    if (zone === 'ile' && !towerOpen() && world.ally?.kind !== 'perrin' && !world.places.some(p => p.what === 'captive' && !p.opened)) addSpot(world, 'mousse', 'captive');
    for (const name of wantedLegends(zone)) if (!world.enemies.some(e => e.alive && e.name.startsWith(name))) {
      const at = openSpot(320, 30); if (at) { const e = makeLegend(placeOf(zone), at.x, at.y, level(), Math.random, name); g.load(e.type); world.enemies.push(e); }
    }
    aim();
  }
  function addSpot(world, quest, kind) {
    const spot = SPOTS[kind]; let at = openSpot(kind === 'tear' || kind === 'name' ? 200 : 260);
    if (kind === 'captive' && world.camps) { const camp = world.camps[2]; at = { x: camp.x + 62, y: camp.y - 22 }; }
    if (kind === 'belfry' && world.tower) at = { x: world.tower.x * 0.62, y: world.tower.y * 0.62 };
    if (kind === 'lure') for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, r = world.radius - 75, p = { x: Math.cos(a) * r, y: Math.sin(a) * r }; if (clear(p.x, p.y, 60) && Math.hypot(p.x - g.player.x, p.y - g.player.y) > 240) { at = p; break; } }
    if (!at) return;
    if (kind === 'belfry') { world.scenery = world.scenery.filter(s => Math.hypot(s.x - at.x, s.y - at.y) > 210 || s.type === 'barque'); world.places = world.places.filter(p => !['shrine', 'chest'].includes(p.kind) || Math.hypot(p.x - at.x, p.y - at.y) > 190); }
    world.places.push({ kind: 'quest', what: kind, quest, ...spot, ...at, ...(spot.kind ? { figure: spot.kind } : {}), kind: 'quest' });
  }
  const HUNT = { landes: 'Ragoûtant', fonderie1: 'Dame Fêlure', fonderie2: 'Dame Fêlure', greve: 'Vieux-Ressac' };
  const wantedLegends = zone => running(c()).some(e => e.q.id === 'chasse') && HUNT[zone] && !c().trophies.some(t => t.startsWith(HUNT[zone])) ? [HUNT[zone]] : [];

  // Rencontres de hasard : autels et coffres gardés.
  function dress(world, zone) {
    if (zone === 'phare3') return;
    const half = { phare1: 0, phare2: 1 }[zone]; // carnets du veilleur : la tournée de Corvin
    if (half !== undefined && !(c().lampClues || []).includes(half)) { const at = openSpot(240); if (at) world.places.push({ kind: 'carnet', name: 'Carnet du veilleur', ...at, radius: 8, half }); }
    for (let n = world.grid ? 1 : 2; n > 0; n--) { const at = openSpot(240); if (at) world.places.push({ kind: 'shrine', ...at, name: 'Autel', art: 'autel', tall: 46, radius: 14, boon: Math.floor(Math.random() * SHRINES.length) }); }
    for (const p of world.places) if (p.kind === 'shrine') p.name = SHRINES[p.boon].name;
    if (!world.grid) for (let n = zone === 'landes' ? 2 : 1; n > 0; n--) {
      const at = openSpot(330, 80); if (!at) continue;
      world.places.push({ kind: 'chest', name: 'Coffre gardé', ...at, radius: 14 });
      pick(AMBUSH[placeOf(zone)]).forEach((type, i) => { const a = i * 1.7; world.enemies.push(makeEnemy(type, at.x + Math.cos(a) * 62, at.y + Math.sin(a) * 62, level(), Math.random, i === 0)); g.load(type); });
    }
  }

  const towerOpen = () => !!c().towerKey || passed(c(), 'mousse') || stateOf(c(), questOf('mousse')).state === 'ready';

  // Ordre dans lequel Corvin éteignait les feux, propre à chaque héros et retiré au sort après sa défaite.
  function lampRound() {
    if (!c().lampRound) { const r = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } c().lampRound = r; c().lampClues = []; }
    return c().lampRound;
  }

  /* ---------- Flèche ---------- */
  function aim() {
    const world = w(); if (world.camp) return;
    if (world.gateway === undefined) world.gateway = world.objective || null;
    const open = world.places.filter(p => p.kind === 'quest' && !p.opened), t = tracked(c());
    const mine = open.filter(p => p.quest === t?.q.id), list = mine.length ? mine : [];
    const near = list.sort((a, b) => Math.hypot(a.x - g.player.x, a.y - g.player.y) - Math.hypot(b.x - g.player.x, b.y - g.player.y))[0];
    const foe = world.event?.foes.filter(f => f.alive).sort((a, b) => Math.hypot(a.x - g.player.x, a.y - g.player.y) - Math.hypot(b.x - g.player.x, b.y - g.player.y))[0];
    if (foe && Math.hypot(foe.x - g.player.x, foe.y - g.player.y) > 230) world.objective = foe; // un gardien traîne au loin
    else if (world.ally?.goal) world.objective = world.ally.goal;
    else if (world.seekKey && !towerOpen() && open.some(p => p.what === 'captive')) world.objective = open.find(p => p.what === 'captive'); // la porte est fermée : d'abord la clé
    else world.objective = near || (world.gateway === world.tower && !towerOpen() && open.find(p => p.what === 'captive')) || (world.grid ? null : world.gateway);
  }

  /* ---------- Combats provoqués ---------- */
  function spawn(types, x, y, r = 190, champion = -1) {
    const world = w();
    return types.map((type, i) => {
      const a = i / types.length * 6.283 + Math.random(), f = makeEnemy(type, x + Math.cos(a) * 24, y + Math.sin(a) * 24, level(), Math.random, i === champion);
      for (let d = 24; d < r; d += 22) moveActor(world, f, Math.cos(a) * 22, Math.sin(a) * 22, f.radius);
      if (!world.grid) { f.x = x + Math.cos(a) * r; f.y = y + Math.sin(a) * r; moveActor(world, f, 0, 0, f.radius); }
      f.awake = f.called = true; f.stun = 0.6; g.load(type); world.enemies.push(f); world.rings.push({ x: f.x, y: f.y, radius: 34, age: 0, life: 0.5 }); return f;
    });
  }
  function start(event) {
    if (w().event) { g.say('Finissez d’abord ce combat.'); return false; }
    w().event = { wave: 0, wait: 0.9, foes: [], gap: 1.2, r: 190, ...event }; return true;
  }
  const remind = (key, text) => { if (!g.busy()) g.note(key, text); };
  function updateEvent(dt) {
    const e = w().event; if (!e) return;
    if (e.hold) return updateHold(e, dt);
    if (e.bell && e.bell.hp <= 0) { fail(e); return; }
    const left = e.foes.filter(f => f.alive).length;
    if (left) { remind('message', `${e.label} : ${e.waves.length > 1 ? `vague ${e.wave} sur ${e.waves.length}, ` : ''}encore ${left} ennemi${left > 1 ? 's' : ''}`); return; }
    if (e.wave && !e.told) { e.told = true; e.between?.(e.wave); }
    if ((e.wait -= dt) > 0) return;
    if (e.wave >= e.waves.length) { w().event = null; e.done?.(); return; }
    const types = e.waves[e.wave++]; e.wait = e.gap; e.told = false;
    g.play(e.sound || 'menace'); if (e.waves.length > 1) g.say(`Vague ${e.wave} sur ${e.waves.length}`);
    e.foes = spawn(types, e.x, e.y, e.r, e.champion && e.wave === e.waves.length ? 0 : -1);
    if (e.last && e.wave === e.waves.length) { const a = Math.random() * 6.283, boss = makeLegend(e.last[0], e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, level(), Math.random, e.last[1]); boss.awake = boss.called = true; g.load(boss.type); w().enemies.push(boss); e.foes.push(boss); }
  }
  // Épreuve : rester dans le cercle jusqu'au bout.
  function updateHold(e, dt) {
    const h = e.hold, inside = Math.hypot(g.player.x - e.x, g.player.y - e.y) < h.r;
    if (inside) h.away = 0;
    else if (h.left < h.time) { // trois secondes pour revenir
      if (!h.away) g.say('Revenez dans le cercle !');
      if ((h.away = (h.away || 0) + dt) > 3) { h.left = h.time; h.away = 0; g.say('La pierre se tait. Revenez dans le cercle pour recommencer.'); }
    }
    w().mark = { x: e.x, y: e.y, r: h.r, k: 1 - h.left / h.time, on: inside };
    if (!inside) return;
    h.left -= dt; remind('message', `${e.label} : tenez encore ${Math.ceil(h.left)} s`);
    e.foes = e.foes.filter(f => f.alive);
    if ((e.wait -= dt) <= 0 && e.foes.length < 6 && h.left > 3) { e.wait = 4.6; e.foes.push(...spawn(pick(AMBUSH[placeOf(zoneKey(w()))]).slice(0, 3), e.x, e.y, 230)); }
    if (h.left <= 0) { w().event = null; w().mark = null; for (const f of e.foes) f.stun = 3; e.done(); }
  }
  function fail(e) {
    const world = w(); world.event = null; world.ally = null;
    for (const f of e.foes) if (f.alive) { f.alive = false; world.rings.push({ x: f.x, y: f.y, radius: 30, age: 0, life: 0.5 }); }
    e.failed?.();
  }

  /* ---------- Compagnons ---------- */
  const befriend = ally => { w().ally = { hp: 1, maxHp: 1, flash: 0, step: 0, dir: { x: 1, y: 1 }, radius: 9, ...ally }; };
  function updateAlly(dt) {
    const world = w(), a = world.ally; if (!a) return;
    a.flash = Math.max(0, a.flash - dt); a.moving = false;
    if (a.hp <= 0 && !a.still) { a.lost?.(); world.ally = null; return; }
    if (a.still) return;
    if (a.hp < a.maxHp && !world.enemies.some(e => e.alive && e.awake && Math.hypot(e.x - a.x, e.y - a.y) < 260)) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.05 * dt);
    const dx = g.player.x - a.x, dy = g.player.y - a.y, d = Math.hypot(dx, dy);
    if (d > 420 && !a.warned) { a.warned = true; g.say(`${a.name} ne vous suit plus. Revenez vers lui.`); } if (d < 200) a.warned = false;
    if (d > 58 && d < 520) {
      const dir = steer(world, a, { x: dx / d, y: dy / d }, 9, { goal: g.player, dt }), v = (d > 130 ? 158 : 118) * (a.pace || 1);
      moveActor(world, a, dir.x * v * dt, dir.y * v * dt, 9); a.dir = dir; a.step += v * dt * 0.075; a.moving = true;
    }
    if (a.half && Math.hypot(a.goal.x - a.x, a.goal.y - a.y) < a.half) { // à mi-chemin, on leur barre la route
      a.half = 0; const k = Math.hypot(a.goal.x - a.x, a.goal.y - a.y); g.play('sifflet'); g.say('Des naufrageurs vous barrent la route ! Protégez Perrin.');
      spawn(['naufrageur', 'naufrageur', 'cormoran', 'maree'], a.x + (a.goal.x - a.x) / k * 150, a.y + (a.goal.y - a.y) / k * 150, 60);
    }
    if (a.goal && Math.hypot(a.goal.x - a.x, a.goal.y - a.y) < (a.goal.radius || 0) + 60) { const done = a.arrived; world.ally = null; done?.(); }
  }
  // Les monstres s'en prennent au plus proche : le héros ou son compagnon.
  function prey(e, base) {
    const a = w().ally; if (!a || a.hp <= 0) return base;
    return Math.hypot(a.x - e.x, a.y - e.y) < Math.hypot(base.x - e.x, base.y - e.y) * (a.still ? 0.95 : 0.7) ? a : base;
  }

  /* ---------- Autels ---------- */
  function bless(place) {
    const s = SHRINES[place.boon]; place.opened = true; blessing = { left: SHRINE_TIME, color: s.color, name: s.name };
    setBoost(s.stats(c())); g.play('rare'); w().rings.push({ x: place.x, y: place.y, radius: 80, age: 0, life: 0.6 }); g.say(`${s.name}. ${s.text}, pendant ${SHRINE_TIME} secondes.`); g.refresh();
  }
  function endBlessing(quiet) { if (!blessing) return; blessing = null; setBoost(null); g.refresh(); if (!quiet) g.say('Le bienfait de l’autel s’éteint.'); }

  /* ---------- Toucher un lieu de quête ---------- */
  // Compte une trouvaille dans ce lieu, pour ne pas la reproposer à la visite suivante.
  function found(place, event, amount = 1) {
    place.opened = true; const q = questOf(place.quest), s = stateOf(c(), q), zone = zoneKey(w());
    if (s.state === 'active') { s.got = { ...s.got, [zone]: (s.got?.[zone] || 0) + 1 }; }
    g.progress(event, amount); aim();
  }
  const guards = (place, label, done, waves = 1) => start({ label, x: place.x, y: place.y, waves: Array.from({ length: waves }, () => pick(AMBUSH[placeOf(zoneKey(w()))])), champion: waves > 1, done });
  const near = place => ({ x: place.x, y: place.y });
  const ACTS = {
    brazier(p) {
      if (!guards(p, 'Le feu attire les morts', () => { found(p, 'brazier'); g.say('Le feu tient. La route est un peu moins noire.'); })) return;
      p.opened = true; w().scenery.push({ ...near(p), type: 'brasero', radius: 8, size: 1.05 }); g.play('braise'); g.play('cercle', { rate: 0.8, gain: 0.6 }); w().rings.push({ ...near(p), radius: 90, age: 0, life: 0.6 });
    },
    name(p) {
      const left = NAMES.map((_, i) => i).filter(i => !c().names.includes(i)), i = left.length ? pick(left) : 0;
      if (!c().names.includes(i)) c().names.push(i);
      found(p, 'name'); g.play('page'); g.letter(`Plaque de donneur, ${c().names.length} sur ${NAMES.length}`, NAMES[i]);
    },
    bronze(p) {
      if (p.freed) { found(p, 'bronze'); g.play('cloche', { rate: 0.7 }); g.say('Éclat de la cloche récupéré. Il est encore tiède.'); return; }
      g.sound('cloche', p, { rate: 0.6 }); guards(p, 'Ils tournaient autour', () => { p.freed = true; p.name = 'Éclat de la cloche : prenez-le'; g.play('rare'); g.say('Plus rien ne le garde. Prenez l’éclat de la cloche.'); }, 2);
    },
    bottle(p) { found(p, 'letter'); g.play('page'); g.letter('Une bouteille à la mer', LETTER); },
    tear(p) { const i = c().shards % SHARDS.length; c().shards++; found(p, 'shard'); g.play('larme'); g.letter(`Éclat de la lentille, ${Math.min(SHARDS.length, c().shards)} sur ${SHARDS.length}`, ['Un souvenir d’Aube', SHARDS[i]]); },
    menhir(p) {
      start({ label: 'La pierre écoute', x: p.x, y: p.y, wait: 1.5, hold: { r: 135, time: 40, left: 40 }, done: () => { found(p, 'trial'); g.play('niveau'); g.say('La pierre a fini d’écouter. Vous n’avez pas reculé.'); } });
      g.play('menace', { rate: 0.7 }); g.say('Restez dans le cercle pendant 40 secondes.');
    },
    stray(p) {
      p.opened = true; g.sound('belement', p, { rate: 1.25 });
      const max = 70 + c().level * 12;
      befriend({ ...near(p), kind: 'grisou', name: 'Grisou', sprite: 'charognard', scale: 0.7, hp: max, maxHp: max, lost: () => { g.sound('belement', g.player, { rate: 1.5 }); p.opened = false; Object.assign(p, openSpot(260) || {}); aim(); g.say('Grisou détale en bêlant. Il ne doit pas être loin.'); } });
      aim(); g.say('Grisou vous suit. Ouvrez la brèche quand il est près de vous.');
    },
    captive(p) {
      const free = () => {
        p.opened = true; const max = 150 + c().level * 22;
        g.speak('perrin', c().class === 'souffleuse'
          ? ['Me touchez pas ! … Oh. Madame Isaure ?'.replace('Isaure', c().name || 'Isaure'), '— Bonsoir, Perrin. Tu as grandi.', 'Vous avez du verre sur la figure. Ils ont pris ma lampe, mais ils ont pas trouvé la clé. Je l’avais dans la chaussure.', '— On rentre. Marche derrière moi.']
          : ['Me touchez pas ! Je mords ! … T’es pas un naufrageur. T’as pas l’odeur.', 'C’est Ilse qui vous envoie ? Celle du feu ? On le voit, de là-haut, son feu. Je lui disais bonne nuit.', 'J’ai encore la clé du phare. Ils ont cherché partout, sauf dans ma chaussure. Vous marchez devant, hein ?'], () => {
          befriend({ ...near(p), kind: 'perrin', name: 'Perrin', sprite: 'perrin', scale: 1, pace: 0.85, hp: max, maxHp: max, goal: w().tower, half: Math.hypot(w().tower.x - p.x, w().tower.y - p.y) * 0.55,
            arrived: () => { c().towerKey = true; const q = questOf('mousse'); if (current(c()) === q && c().quest.state === 'offer') accept(c(), q); found(p, 'perrin'); g.play('rare'); g.speak('perrin', ['On y est ! Attendez… la clé… voilà. Ça grince, c’est normal, ça a toujours grincé.', 'Moi, je reste en bas, dans la cuisine. Il y a un monsieur, tout en haut. Il souffle les lampes. Il m’a pas fait de mal, mais il fait froid quand il passe.', 'Il fait toujours sa tournée pareil. Le veilleur notait tout dans ses carnets, ils doivent traîner là-haut.']); },
            lost: () => { p.opened = false; aim(); g.say('Perrin s’est enfui vers le camp des naufrageurs. Retournez le chercher.'); } });
          aim(); g.say('Perrin vous suit. Conduisez-le jusqu’au phare.');
        }, 'En route');
      };
      if (p.freed) return free();
      guards(p, 'Les naufrageurs défendent leur prise', () => { p.freed = true; free(); }, 2);
    },
    lure(p) {
      if (!guards(p, 'Les gardiens de la fausse lanterne', () => { found(p, 'lure'); g.say('La fausse lanterne ne trompera plus personne.'); })) return;
      p.opened = true; g.sound('eclat', p); g.sound('impactFonte', p); w().rings.push({ ...near(p), radius: 70, age: 0, life: 0.5, cold: true });
    },
    brune(p) {
      const talk = () => g.speak('brune', c().class === 'souffleuse'
        ? ['… Qui… sonne… le quart ?', '— Personne. C’est fini, les quarts. J’ai du pain.', '… Du pain. … Tiens. Le gros… pour toi. Je préfère… le petit.', '— C’est l’inverse, je crois.', '… Ilse dit… toujours ça. Elle va bien ? Alors… qu’est-ce que… je fais ?', bruneChoice('— ')]
        : ['… Qui… sonne… le quart ?', 'Ça sent… le pain. C’est Ilse. Il n’y a qu’elle… qui le brûle… comme ça.', '… Tiens. Le gros… pour toi. Je préfère… le petit.', 'Elle va bien ? … Alors… qu’est-ce que… je fais, maintenant ?', bruneChoice('')], () => { found(p, 'brune'); }, 'Au revoir', 'brune');
      if (p.freed) return talk();
      p.name = 'Brune, sonneuse'; g.sound('cloche', p, { rate: 1.3 }); start({ label: 'Les ouvriers de Brune', x: p.x, y: p.y, r: 130, waves: [['squelette', 'squelette', 'squelette', 'squelette'], ['squelette', 'squelette', 'gangue', 'souffleur']], done: () => { p.freed = true; g.say('Les ouvriers se taisent. Brune vous regarde. Parlez-lui.'); } });
    },
    belfry(p) {
      const ring = () => note(p);
      g.speak('ilse', c().class === 'souffleuse'
        ? ['Perrin t’a donné sa lampe ? C’est la même. Il l’a gardée tout ce temps.', '— Je l’ai mise dans la lentille, avec l’éclat. Il ne manque plus que le bruit.', 'La corde est là. Il faut que quelqu’un donne le premier coup.', noteChoice()]
        : ['Tu es là. Bon. J’ai refait le nœud quatre fois.', 'La corde est là. Il faut que quelqu’un donne le premier coup. Après, elle s’occupe du reste.', noteChoice()], ring, 'Sonner', 'note');
    }
  };
  const bruneChoice = me => ({ choice: [
    ['« Pose ta cloche. »', 'repos', [`${me}… Elle est lourde… oui. Je peux… vraiment ?`.replace('— ', ''), 'Alors… bonne nuit. Dis à Ilse… que le pain… était bon.'], 'Brune s’endort. Sa clochette veille sur vous : +12 vie et +1 mana par seconde.'],
    ['« Sonne pour prévenir. »', 'veille', ['… Prévenir ? … Pas réveiller. Prévenir. C’est… mieux. C’est un vrai travail.', 'Je sonnerai… quand il y aura… quelqu’un de méchant. Va. Je garde.'], 'Brune veille dans la Fonderie : +10 défense, et la carte montre les champions.']
  ] });
  const noteChoice = () => ({ choice: [
    ['Laisser Ilse sonner', 'ilse', ['Moi ? … J’avais dit que je n’y toucherais plus jamais.', 'Trois jours. J’ai attendu trois jours. D’accord. Tiens-toi prêt : ils vont se lever.'], 'Ilse sonne : la cloche se répare deux fois plus vite entre les vagues.'],
    ['Donner le premier coup', 'heros', ['D’accord. Un seul coup, bien rond. Et tu la laisses finir de parler avant d’en donner un autre.', 'Je reste derrière. S’il faut remettre du bois, je saurai faire.'], 'Vous sonnez : chaque coup de cloche frappe les ennemis deux fois plus fort.']
  ] });

  /* ---------- La première note : défendre la cloche ---------- */
  function note(p) {
    const world = w(), max = 480 + c().level * 55, ilse = c().choices.note === 'ilse';
    world.enemies = world.enemies.filter(e => Math.hypot(e.x - p.x, e.y - p.y) > 420);
    p.opened = true; world.scenery.push({ ...near(p), type: 'cloche', radius: 20, size: 1 });
    befriend({ ...near(p), still: true, kind: 'cloche', name: 'La cloche', hp: max, maxHp: max, radius: 20 }); aim();
    const toll = () => {
      g.play('cloche', { rate: 0.5 }); g.play('cloche', { rate: 1, gain: 0.5 }); for (const r of [120, 230, 340]) world.rings.push({ ...near(p), radius: r, age: 0, life: 0.9 + r / 500 });
      for (const e of [...world.enemies]) if (e.alive && Math.hypot(e.x - p.x, e.y - p.y) < 340) { const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; e.stun = Math.max(e.stun, 0.8); moveActor(world, e, (e.x - p.x) / d * 60, (e.y - p.y) / d * 60, e.radius); g.damage(e, Math.round((12 + c().level * 5) * (ilse ? 1 : 2))); }
    };
    toll();
    start({ label: 'La première note', x: p.x, y: p.y, r: 300, waves: NOTE_WAVES, champion: true, wait: 2.4, gap: 2.6, sound: 'menace', bell: world.ally, last: ['ile', 'Mère Brisant'], tick: 0,
      each: dt => { world.event.tick += dt; if (world.event.tick > 7) { world.event.tick = 0; toll(); } },
      between: n => { const a = world.ally; if (a) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * (ilse ? 0.3 : 0.15)); g.heal(0.25); if (n < NOTE_WAVES.length) g.say(['Elle sonne encore. Tenez bon.', 'On l’entend depuis les landes.', 'La mer s’est arrêtée pour écouter.', 'Le Phare noir tremble. Quelque chose y brille.', 'Une dernière fois !'][n - 1]); },
      failed: () => { world.scenery = world.scenery.filter(s => s.type !== 'cloche'); p.opened = false; aim(); g.play('mortGardienne'); g.say('La cloche se tait. Il faudra recommencer : reposez-vous, puis touchez-la de nouveau.'); },
      done: () => { world.ally = null; world.dawn = 0.01; toll(); g.play('niveau'); g.play('unique'); found(p, 'note'); g.say('Le Phare noir s’est rallumé. Retournez voir Ilse.', 8); g.breach(p.x + 46, p.y + 46); } });
  }

  return {
    stage, aim, prey, spawn, get blessing() { return blessing; },
    reset() { endBlessing(true); }, testNote: note,
    towerOpen, lampRound, seekKey() { w().seekKey = true; aim(); },
    interact(place) { if (place.kind === 'shrine') { if (!place.opened) bless(place); return true; }
      if (place.kind === 'carnet') { if (!place.opened) { place.opened = true; const r = lampRound(); c().lampClues = [...new Set([...(c().lampClues || []), place.half])].sort(); g.progress('carnet'); g.play('page'); g.letter(`Carnet du veilleur, ${c().lampClues.length} sur 2`, LOGBOOK[place.half](r)); } return true; }
      if (place.kind !== 'quest') return false; if (!place.opened) ACTS[place.what](place); return true; },
    // Le héros quitte l'expédition : Grisou rentre s'il est à côté de lui.
    leave() { const a = w()?.ally; if (a?.kind === 'grisou' && Math.hypot(a.x - g.player.x, a.y - g.player.y) < 190) { w().ally = null; g.progress('grisou'); return true; } return false; },
    ringBuoy(place, waves) { start({ label: 'Appel de la bouée', x: place.x, y: place.y, r: 230, wait: 1.5, sound: 'vague', champion: true, waves, done: () => { w().places.push({ kind: 'chest', name: 'Coffre rendu par la mer', x: place.x + 50, y: place.y + 50, radius: 14, rich: true }); g.progress('buoy'); g.play('rare'); g.say('La mer se retire et laisse un coffre près de la bouée. Ouvrez-le !', 5); } }); },
    update(dt) {
      const world = w(); if (world.camp) return;
      world.aura = blessing?.color;
      if (world.event?.each) world.event.each(dt);
      updateEvent(dt); updateAlly(dt);
      if (world.dawn) world.dawn = Math.min(1, world.dawn + dt / 5);
      if (blessing && (blessing.left -= dt) <= 0) endBlessing();
      if ((world.aimAt = (world.aimAt || 0) - dt) <= 0) { world.aimAt = 0.8; aim(); }
      for (const p of world.pools || []) { p.left -= dt; if (!(world.scald > 0) && !g.player.dash && Math.hypot(p.x - g.player.x, p.y - g.player.y) < p.r) { world.scald = 0.65; g.hurt(p.damage); } }
      world.scald = Math.max(0, (world.scald || 0) - dt); // plusieurs flaques ne brûlent pas plus qu'une seule
      if (world.pools) world.pools = world.pools.filter(p => p.left > 0);
    }
  };
}
