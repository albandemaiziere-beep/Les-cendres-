// La Souffleuse de verre : perles, verre déposé, vitrification, chagrin et colère.
// « g » donne accès au jeu : { world, player, character, focus } et aux fonctions communes de main.js.
import { derive } from './data.js';
import { skillAt } from './skills.js';
import { isFloor, isVisible } from './grid.js';
import { aimAt, nearest, CONE } from './visee.js';

export const GLASS = {
  need: 3, needBoss: 6,        // couches pour vitrifier
  keep: 6, vitrified: 5,       // durée des couches, puis de l'état vitrifié
  slow: 0.45, shatter: 1.35, splash: 0.4, splashRadius: 72,
  griefHurt: 130, griefShatter: 10, griefFade: 2, rage: 8, rageDamage: 1.25,
  breath: 1.6, mistPower: 0.32, mistTick: 0.5, decoyPower: 0.5
};
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createGlass(g) {
  const me = { grief: 0, rage: 0, skin: 0, skinFree: 0, breath: null, tears: 0 };
  let later = []; // gestes différés du Reflet
  const active = () => g.character.class === 'souffleuse';
  const near = (o, r) => g.world.enemies.filter(e => e.alive && isVisible(g.world, e) && gap(e, o) < r + e.radius);
  const need = e => e.boss ? GLASS.needBoss : GLASS.need;
  const ring = (o, radius, life = 0.4) => g.world.rings.push({ x: o.x, y: o.y, radius, age: 0, life, cold: !(me.rage > 0) });
  function hit(e, power, skill = true, raw = false) {
    const h = g.roll(power * (me.rage > 0 ? GLASS.rageDamage : 1), skill);
    if (e.vitrified > 0 && derive(g.character).dawn) h.amount = Math.round(h.amount * 1.25);
    g.damageEnemy(e, h.amount, h.critical, '#c8f1ff', raw);
    return h;
  }
  function vitrify(e) { if (!e.alive || e.vitrified > 0) return; e.glass = need(e); e.vitrified = e.boss ? 4 : GLASS.vitrified; e.glazed = true; g.sound('vitrifie', e, { gap: 120 }); }
  function addGlass(e, n = 1) {
    if (!e.alive || e.vitrified > 0) return;
    e.glass = (e.glass || 0) + n + (me.rage > 0 ? 1 : 0); e.glassTime = GLASS.keep;
    if (e.glass >= need(e)) vitrify(e);
  }
  // L'ennemi vitrifié éclate et blesse ses voisins, qui reçoivent une couche.
  function shatter(e, bonus = 0) {
    e.glass = 0; e.vitrified = 0; ring(e, GLASS.splashRadius, 0.35); g.sound('eclat', e);
    const around = near(e, GLASS.splashRadius).filter(o => o !== e);
    hit(e, GLASS.shatter + bonus);
    for (const o of around) { hit(o, GLASS.splash + bonus * 0.4); addGlass(o, 1); }
    feel(GLASS.griefShatter);
  }
  const strike = (e, power, layers, skill) => {
    const ready = e.vitrified > 0, h = hit(e, power, skill);
    if (!e.alive) return;
    if (ready && (skill || h.critical)) shatter(e); else addGlass(e, layers);
  };

  /* ---------- Chagrin et colère ---------- */
  function feel(amount) {
    if (me.rage > 0 || !active()) return;
    me.grief = Math.min(100, me.grief + amount);
    if (me.grief < 100) return;
    me.rage = me.rageFull = GLASS.rage + derive(g.character).rageTime; me.tears = 0; ring(g.player, 130, 0.6); g.play('colere'); g.say('Ses larmes s’embrasent : la colère !');
    for (const e of near(g.player, 110)) { hit(e, 0.6); addGlass(e, 1); }
  }
  // Part d'un coup payée en mana. Renvoie ce qui touche vraiment la vie.
  function absorb(damage) {
    const rank = g.character.skills.peau || 0;
    let left = damage;
    const d = derive(g.character), raging = me.rage > 0;
    if (rank && (!raging || d.calmSkin) && me.skin <= 0) {
      const s = skillAt('peau', rank), want = damage * s.share * (raging ? 0.5 : 1), cost = me.skinFree > 0 ? 0 : 0.7;
      const taken = cost ? Math.min(want, g.player.mana / cost) : want;
      g.player.mana -= taken * cost; left -= taken;
      if (taken < want) { // plus de mana : la peau casse
        me.skin = 6; ring(g.player, 85); g.play('eclat', { rate: 0.8 });
        for (const e of near(g.player, 80)) { hit(e, 0.8); addGlass(e, 1); }
      }
    }
    feel(left / derive(g.character).maxHp * GLASS.griefHurt);
    return Math.max(0, Math.round(left));
  }

  /* ---------- Gestes ---------- */
  function bolt(from, dir, fields) { g.world.bolts.push({ x: from.x + dir.x * 14, y: from.y + dir.y * 14, dir, speed: 330, left: 0.9, layers: 1, power: 1, skill: false, ...fields }); }
  const toward = (from, e) => { const d = gap(from, e) || 1; return { x: (e.x - from.x) / d, y: (e.y - from.y) / d }; };
  function pearl(e) { bolt(g.player, toward(g.player, e), { target: e, power: 0.5, hot: me.rage > 0 }); g.play('perle'); }
  function drop(s, from, e, factor) {
    const split = derive(g.character).tripleDrop && e.vitrified > 0;
    bolt(from, toward(from, e), { target: e, power: s.power * factor, layers: 2, skill: true, burn: s.burn, big: true, speed: 300, left: 1.3 });
    if (split) near(e, 130).filter(o => o !== e).slice(0, 2).forEach(o => bolt(from, toward(from, o), { target: o, power: s.power * factor * 0.7, layers: 2, skill: true, burn: s.burn, speed: 300, left: 1.5 }));
  }
  function fan(s, from, dir, factor) {
    const back = derive(g.character).twinWave;
    for (const side of back ? [1, -1] : [1]) for (let i = -3; i <= 3; i++) {
      const a = Math.atan2(dir.y, dir.x) + i / 3 * CONE, d = { x: Math.cos(a) * side, y: Math.sin(a) * side };
      g.world.shards.push({ x: from.x + d.x * 12, y: from.y + d.y * 12, dir: d, left: (me.rage > 0 ? s.range * 1.25 : s.range) / 380, hot: me.rage > 0 });
    }
    for (const e of near(from, me.rage > 0 ? s.range * 1.25 : s.range)) {
      const t = toward(from, e), dot = t.x * dir.x + t.y * dir.y;
      if (dot > Math.cos(CONE + 0.12) || (back && -dot > Math.cos(CONE + 0.12)) || gap(from, e) < 22) strike(e, s.power * factor, 1, true);
    }
  }
  function crack(s, from, factor) {
    ring(from, s.range, 0.55); g.play('felure');
    const mists = g.world.mists; g.world.mists = [];
    for (const m of mists) ring(m, m.r * 1.3, 0.4);
    for (const e of near(from, s.range)) {
      const misty = mists.filter(m => gap(m, e) < m.r + e.radius).length;
      if (e.vitrified > 0) shatter(e, (s.power + Math.min(3, misty) * 0.5) * factor);
      else if (e.glass > 0 || misty) { hit(e, (0.35 * (e.glass || 0) + Math.min(3, misty) * 0.5 + 0.2) * factor); e.glass = 0; }
    }
    if (derive(g.character).crackSkin) { me.skin = 0; me.skinFree = 5; }
  }
  const evolved = rank => rank >= 5 && me.rage > 0;

  // Lance une compétence déjà payée. Renvoie false si elle n'a pas pu partir.
  function cast(id, s) {
    const p = g.player, copy = g.world.decoy;
    if (id === 'goutte') {
      const e = target(s.range); if (!e) return false;
      p.dir = toward(p, e); g.swing(e); drop(s, p, e, 1); g.play('goutteVerre');
      if (copy) later.push({ wait: 0.25, go: () => { const o = nearest(g.world, copy, s.range); if (o) drop(s, copy, o, GLASS.decoyPower); } });
    } else if (id === 'eventail') {
      const dir = aimAt(g.world, p, g.focus, s.range); p.dir = dir; g.swing();
      if (evolved(g.character.skills.eventail)) { me.breath = { left: GLASS.breath, tick: 0 }; g.play('vapeur'); g.say('Vapeur de verre !'); }
      else { fan(s, p, dir, 1); g.play('eventail'); }
      if (copy) later.push({ wait: 0.25, go: () => fan(s, copy, aimAt(g.world, { ...copy, dir }, null, s.range), GLASS.decoyPower) });
    } else if (id === 'felure') {
      g.swing(); crack(s, p, 1);
      if (copy && derive(g.character).longMirror) later.push({ wait: 0.45, go: () => crack(s, copy, GLASS.decoyPower) });
    } else if (id === 'bulle') {
      const e = target(s.range); if (!e) return false;
      p.dir = toward(p, e); g.swing(e); g.play('bulle');
      const more = derive(g.character).twinBubble ? near(e, 170).filter(o => o !== e && !(o.bubble > 0)).slice(0, 1) : [];
      for (const o of [e, ...more]) {
        if (o.boss) { o.chill = s.hold; addGlass(o, 2); continue; }
        o.bubble = s.hold; o.stun = Math.max(o.stun || 0, s.hold); o.charge = null;
      }
    } else if (id === 'reflet') {
      const d = derive(g.character), time = s.hold + (d.longMirror ? 3 : 0);
      g.world.decoy = { x: p.x, y: p.y, dir: { ...p.dir }, hp: d.maxHp * s.hold / 8, left: time, life: time, look: p.look, flash: 0, radius: 9 };
      ring(p, 45); g.play('reflet');
    }
    return true;
  }
  const target = range => g.focus?.alive && gap(g.focus, g.player) < range + g.focus.radius && isVisible(g.world, g.focus) ? g.focus : nearest(g.world, g.player, range);
  function breakDecoy() {
    const c = g.world.decoy; g.world.decoy = null; ring(c, 80); g.sound('eclat', c, { rate: 0.92 });
    for (const e of near(c, 78)) { hit(e, 0.9); addGlass(e, 2); }
  }

  /* ---------- Chaque image ---------- */
  function update(dt) {
    const w = g.world, p = g.player;
    w.bolts ||= []; w.shards ||= []; w.mists ||= []; w.tears ||= [];
    if (!active()) return;
    me.skin = Math.max(0, me.skin - dt); me.skinFree = Math.max(0, me.skinFree - dt);
    for (const l of later) if ((l.wait -= dt) <= 0 && w.decoy) l.go();
    later = later.filter(l => l.wait > 0);

    if (me.rage > 0) { if ((me.rage -= dt) <= 0) { me.rage = 0; me.grief = 0; g.play('apaisement'); g.say('Le silence retombe.'); } }
    else if (!w.enemies.some(e => e.awake && e.alive && gap(e, p) < 320)) me.grief = Math.max(0, me.grief - GLASS.griefFade * dt);

    // Larmes : dès la moitié de la jauge, elles tombent et coupent.
    if ((me.grief >= 50 || me.rage > 0) && !w.camp && (me.tears -= dt) <= 0) {
      me.tears = me.rage > 0 ? 0.28 : 0.6; const a = Math.random() * 6.3;
      w.tears.push({ x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, left: 4, hot: me.rage > 0 }); if (w.tears.length > 22) w.tears.shift(); if (Math.random() < 0.5) g.play('larme', { gain: 0.35 });
    }
    if (derive(g.character).glassTrail && p.moving && !w.tears.some(t => t.trail && gap(t, p) < 24)) w.tears.push({ x: p.x, y: p.y, left: 3, trail: true });
    for (const t of w.tears) {
      t.left -= dt;
      for (const e of w.enemies) if (e.alive && gap(e, t) < 12 + e.radius) {
        if (t.trail) { e.chill = Math.max(e.chill || 0, 0.4); continue; }
        t.left = 0; hit(e, t.hot ? 0.4 : 0.25); if (t.hot) { g.ignite(e, 0.15); addGlass(e, 0); } break;
      }
    }
    w.tears = w.tears.filter(t => t.left > 0);

    for (const b of w.bolts) {
      b.left -= dt;
      if (b.target?.alive) b.dir = toward(b, b.target);
      b.x += b.dir.x * b.speed * dt; b.y += b.dir.y * b.speed * dt;
      if (!isFloor(w, b.x, b.y)) { b.left = 0; continue; }
      const e = b.target?.alive ? (gap(b, b.target) < b.target.radius + 9 ? b.target : null) : w.enemies.find(o => o.alive && gap(b, o) < o.radius + 9);
      if (!e) continue;
      b.left = 0; if (b.burn) g.ignite(e, b.burn); g.leech(strikePower(b)); strike(e, b.power, b.layers, b.skill);
    }
    w.bolts = w.bolts.filter(b => b.left > 0);
    for (const s of w.shards) { s.left -= dt; s.x += s.dir.x * 380 * dt; s.y += s.dir.y * 380 * dt; if (!isFloor(w, s.x, s.y)) s.left = 0; }
    w.shards = w.shards.filter(s => s.left > 0);

    // Vapeur de verre : elle souffle devant elle sans pouvoir courir.
    if (me.breath) {
      me.breath.left -= dt; p.dir = aimAt(w, p, g.focus, 260); p.swing = Math.max(p.swing, p.swingTime * 0.45);
      if ((me.breath.tick -= dt) <= 0) { me.breath.tick = 0.14; const a = Math.atan2(p.dir.y, p.dir.x) + (Math.random() - 0.5) * 0.5; w.mists.push({ x: p.x + Math.cos(a) * 26, y: p.y + Math.sin(a) * 26, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, r: 20, left: 4.5 }); }
      if (me.breath.left <= 0) me.breath = null;
    }
    for (const m of w.mists) {
      m.left -= dt; const x = m.x + m.vx * dt, y = m.y + m.vy * dt;
      if (isFloor(w, x, y)) { m.x = x; m.y = y; } else m.vx = m.vy = 0;
      m.vx *= 1 - 1.7 * dt; m.vy *= 1 - 1.7 * dt; m.r = Math.min(44, m.r + 26 * dt);
    }
    w.mists = w.mists.filter(m => m.left > 0);

    for (const e of w.enemies) {
      if (!e.alive) continue;
      if (e.chill > 0) e.chill -= dt;
      if (e.bubble > 0 && (e.bubble -= dt) <= 0) { ring(e, 40, 0.3); vitrify(e); }
      if (e.vitrified > 0) { if ((e.vitrified -= dt) <= 0) e.glass = 0; }
      else if (e.glass > 0 && (e.glassTime -= dt) <= 0) e.glass = 0;
      if (w.mists.length && (e.misted = (e.misted || 0) - dt) <= 0 && w.mists.some(m => gap(m, e) < m.r + e.radius)) { // inspirée : ni carapace ni voile n'arrêtent la vapeur
        e.misted = GLASS.mistTick; hit(e, GLASS.mistPower, true, true); addGlass(e, 1);
      }
    }
    const c = w.decoy;
    if (c) { c.left -= dt; c.flash = Math.max(0, c.flash - dt); if (c.left <= 0 || c.hp <= 0) breakDecoy(); }
  }
  const strikePower = b => g.roll(b.power, b.skill).amount;

  return {
    me, active, pearl, cast, absorb, update, evolved,
    enrage() { if (!(me.rage > 0)) { me.grief = 99.9; feel(1); } },
    reset() { Object.assign(me, { grief: 0, rage: 0, skin: 0, skinFree: 0, breath: null, tears: 0 }); later = []; },
    clear(w) { w.bolts = []; w.shards = []; w.mists = []; w.tears = []; w.decoy = null; me.breath = null; later = []; },
    pace: e => e.vitrified > 0 || e.chill > 0 ? (e.boss ? 0.75 : GLASS.slow) : 1,
    // Qui ce monstre poursuit-il ? Le Reflet attire ceux qui en sont plus proches. Les boss ne s'y trompent pas.
    prey: e => { const c = g.world.decoy; return c && !e.boss && gap(e, c) < gap(e, g.player) * 1.4 ? c : g.player; }
  };
}
