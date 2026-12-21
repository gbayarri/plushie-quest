/* ================= GAME: world, entities, physics ================= */
const G = {
  state: 'title', t: 0, def: null, w: null, P: null, camX: 0, camY: 0, count: 0, awarded: 0, combo: 0, lastCollect: -9,
  particles: [], flyers: [], spores: [], goo: [], inkBlobs: [], inkClouds: [], inkSplat: null, overlay: null, time: 0, bonked: 0, hits: 0, tries: 0, sel: 0, buttons: [], shake: 0, fade: 0
};
const SOLID_T = [0, 1, 1, 0, 0, 1, 1, 0, 1];     // floor, rock, gift and wet floor are solid
const ONEWAY_T = [0, 0, 0, 1, 1, 0, 0, 1, 0];    // boards and clouds: land on them from above

function makeWorld(def) {
  const L = def.build(), W = L.W, H = L.H, fam = (THEMES[def.theme] || THEMES.beach).foe;
  const tiles = new Uint8Array(W * H), masks = new Uint8Array(W * H), vars = new Uint8Array(W * H);
  const code = { '#': TILE.SAND, R: TILE.ROCK, '=': TILE.BOARD, '~': TILE.CLOUD, G: TILE.GIFT, W: TILE.WET, M: TILE.MELT };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tiles[y * W + x] = code[L.grid[y][x]] || 0;
  const rnd = mulberry(1234);
  const grp = t => t === TILE.WET ? TILE.SAND : t;   // the wet floor joins the floor seamlessly
  const same = (x, y, t) => (x < 0 || x >= W || y >= H) ? true : (y < 0 ? false : grp(tiles[y * W + x]) === grp(t));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = tiles[y * W + x]; vars[y * W + x] = Math.floor(rnd() * 4);
    if (!t) continue;
    masks[y * W + x] = (same(x, y - 1, t) ? 1 : 0) | (same(x + 1, y, t) ? 2 : 0) | (same(x, y + 1, t) ? 4 : 0) | (same(x - 1, y, t) ? 8 : 0);
  }
  const gifts = new Map();
  for (const k in L.giftData) { const [x, y] = k.split(',').map(Number); gifts.set(y * W + x, { x, y, count: L.giftData[k].count, heart: L.giftData[k].heart, bump: 0 }); }
  const groundTop = (tx, fromRow) => { for (let y = Math.max(0, fromRow || 0); y < H; y++) { const t = tiles[y * W + tx]; if (SOLID_T[t] || ONEWAY_T[t]) return y * T; } return H * T; };
  const w = {
    W, H, tiles, masks, vars, gifts, pxW: W * T, pxH: H * T, waterY: 12 * T + 14,
    items: L.items.map((it, i) => ({ x: (it.x + 0.5) * T, y: (it.y + 0.5) * T, type: it.type, v: i % 3, taken: false, ph: rnd() * 6 })),
    enemies: L.enemies.map(e => makeEnemy(e, fam)), foe: fam,
    leaves: [].concat(
      ...(L.leaves || []).map((sp, si) => Array.from({ length: sp.n || 4 }, (_, k) => ({ kind: 'leaf', sx: (sp.x + 0.5) * T, k, n: sp.n || 4, col: (si + k) % 4, w: 68, top: -40, bottom: 12 * T + 14 + 60, x: 0, y: 0, dx: 0, dy: 0, tilt: 0 }))),
      ...(L.bubbles || []).map(sp => Array.from({ length: sp.n || 3 }, (_, k) => ({ kind: 'bubble', sx: (sp.x + 0.5) * T, k, n: sp.n || 3, w: 54, top: sp.top * T, bottom: 12 * T + 14 + 12, speed: 50, x: 0, y: 0, dx: 0, dy: 0, tilt: 0, prog: 0 })))),
    winds: (L.winds || []).map(z => ({ x0: z.x0, x1: z.x1, dir: z.dir, by: (z.by || 3) * T, on: z.on || 1.6, off: z.off || 1.1, phase: z.phase || 0, k: 0, puff: 0 })),
    drips: (L.taps || []).map(tp => ({ x: (tp.x + 0.5) * T, y0: tp.y * T + 10, y: tp.y * T + 10, vy: 0, state: 'hang', grow: Math.random(), wob: 0, wait: 0 })),
    springs: L.springs.map(s => ({ x: (s.x + 0.5) * T, y: groundTop(s.x, 1), sq: 0 })),
    checks: L.checks.map(c => ({ x: (c.x + 0.5) * T, y: groundTop(c.x, 1), on: false, open: 0 })),
    decor: L.decor.map(d => ({ kind: d.kind, x: d.x * T, y: d.y * T, s: d.s, extra: d.extra })),
    start: { x: L.start[0] * T + 8, y: L.start[1] * T + T - 58 },
    goalX: (L.goal + 0.5) * T, goalY: groundTop(L.goal, 1)
  };
  // pits: column spans with no ground at the bottom row → water drawn in front
  w.pits = []; let p0 = -1;
  for (let x = 0; x <= W; x++) { const open = x < W && !tiles[(H - 1) * W + x]; if (open && p0 < 0) p0 = x; if (!open && p0 >= 0) { w.pits.push([p0, x - 1]); p0 = -1; } }
  for (const lf of w.leaves) placeLeaf(lf, 0);
  // the throne room: gates that close behind her and open when the cuttlefish is happy again
  w.gates = (L.gates || []).map(gt => ({ x: gt.x, y0: gt.y0, y1: gt.y1, role: gt.role, closed: !!gt.closed, lift: gt.closed ? 0 : (gt.y1 - gt.y0 + 1) * T }));
  for (const gt of w.gates) if (gt.closed) for (let y = gt.y0; y <= gt.y1; y++) tiles[y * W + gt.x] = TILE.GATE;
  w.arena = L.arena || null;
  w.boss = L.boss ? { x: (L.boss.x + 0.5) * T, y: 12 * T + 60, hoverY: 6.2 * T, lowY: 8.3 * T, state: 'sleep', t: 0, anim: 0, hp: 3, inv: 0, started: false, opened: false, say: '', sayT: 0 } : null;
  // clouds that melt once she stands on them, and come back a little later
  w.melts = []; w.meltAt = new Map();
  for (let i = 0; i < W * H; i++) if (tiles[i] === TILE.MELT) { const mt = { i, x: (i % W) * T, y: Math.floor(i / W) * T, state: 'ok', t: 0, back: 0, form: 1 }; w.melts.push(mt); w.meltAt.set(i, mt); }
  w.total = (w.boss ? 9 : 0) + w.enemies.filter(m => m.carry).length + w.items.length + w.enemies.length + [...gifts.values()].reduce((a, g) => a + (g.heart ? 0 : g.count), 0);
  return w;
}
const FOE_SIZE = { mussel: { walk: [28, 20], hop: [28, 20], leap: [28, 20], knight: [28, 20] }, shroom: { walk: [28, 28], hop: [26, 32], puff: [32, 28] }, mucus: { slide: [32, 20], wobble: [32, 30] }, pigeon: { strut: [30, 30], flap: [32, 26], dive: [30, 28], thief: [32, 26] } };
function makeEnemy(e, fam) {
  const sz = (FOE_SIZE[fam] || FOE_SIZE.mussel)[e.kind] || [28, 20];
  const m = { kind: e.kind, w: sz[0], h: sz[1], cool: 0.4 + Math.random(), puff: 0, puffT: 0, after: 0, vx: 0, vy: 0, dir: -1, alive: true, dead: 0, t: Math.random() * 5, open: 0, onGround: false, hidden: false, timer: 0.6 + Math.random() };
  m.x = (e.x + 0.5) * T - m.w / 2; m.y = (e.y + 1) * T - m.h;
  m.x0 = m.x - e.range * T; m.x1 = m.x + e.range * T;
  if (e.kind === 'leap') { m.hidden = true; m.homeY = 13 * T; m.y = m.homeY; m.timer = 0.8 + Math.random() * 1.5; }
  if (e.kind === 'flap' || e.kind === 'thief') { m.fly = true; m.by = (e.y + 0.5) * T - m.h / 2; m.y = m.by; m.t = Math.random() * 3; }
  if (e.kind === 'dive') { m.fly = true; m.px = m.x; m.py = m.y; m.state = 'perch'; m.cool = 0.5; }
  if (e.kind === 'thief') m.carry = 'cupcake';
  if (e.kind === 'knight') m.armor = 1;
  return m;
}
const tileAt = (w, tx, ty) => (tx < 0 || tx >= w.W) ? TILE.SAND : (ty < 0 || ty >= w.H) ? 0 : w.tiles[ty * w.W + tx];
const solidAt = (w, tx, ty) => SOLID_T[tileAt(w, tx, ty)] === 1;
const onewayAt = (w, tx, ty) => ONEWAY_T[tileAt(w, tx, ty)] === 1;

// move a box through the tiles; returns hit flags
function moveBox(w, e, dx, dy, opts) {
  const res = { wall: 0, ground: false, ceil: null };
  if (dx) {
    e.x += dx;
    const top = Math.floor(e.y / T), bot = Math.floor((e.y + e.h - 0.01) / T);
    if (dx > 0) { const tx = Math.floor((e.x + e.w - 0.01) / T); for (let ty = top; ty <= bot; ty++) if (solidAt(w, tx, ty)) { e.x = tx * T - e.w; res.wall = 1; break; } }
    else { const tx = Math.floor(e.x / T); for (let ty = top; ty <= bot; ty++) if (solidAt(w, tx, ty)) { e.x = (tx + 1) * T; res.wall = -1; break; } }
  }
  if (dy) {
    const prevBot = e.y + e.h;
    e.y += dy;
    const l = Math.floor((e.x + 0.01) / T), r = Math.floor((e.x + e.w - 0.01) / T);
    if (dy > 0) {
      const ty = Math.floor((e.y + e.h - 0.01) / T);
      for (let tx = l; tx <= r; tx++) {
        if (solidAt(w, tx, ty) || (onewayAt(w, tx, ty) && prevBot <= ty * T + 0.5 && !(opts && opts.drop))) { e.y = ty * T - e.h; res.ground = true; break; }
      }
    } else {
      const ty = Math.floor(e.y / T);
      let best = null, bd = 1e9;
      for (let tx = l; tx <= r; tx++) if (solidAt(w, tx, ty)) { const d = Math.abs((tx + 0.5) * T - (e.x + e.w / 2)); if (d < bd) { bd = d; best = tx; } }
      if (best !== null) { e.y = (ty + 1) * T; res.ceil = [best, ty]; }
    }
  }
  return res;
}
// falling leaves: each spawner keeps a few leaves drifting down over a stream, on a loop
const LEAF_SPEED = 44;
function placeLeaf(lf, time) {
  const len = lf.bottom - lf.top;
  if (lf.kind === 'bubble') {
    // bubbles rise from the bath and pop at the top, then a new one starts at the bottom
    const prog = (time * lf.speed + lf.k * len / lf.n) % len;
    lf.prog = prog / len; lf.y = lf.bottom - prog;
    lf.x = lf.sx + Math.sin(time * 1.6 + lf.k * 2.3 + lf.sx * 0.01) * 6; lf.tilt = 0;
    return;
  }
  const ph = time * 1.1 + lf.k * 2.1 + lf.sx * 0.013;
  lf.y = lf.top + ((time * LEAF_SPEED + lf.k * len / lf.n) % len);
  lf.x = lf.sx + Math.sin(ph) * 12; lf.tilt = Math.cos(ph) * 0.07;
}
function updateLeaves() {
  for (const lf of G.w.leaves) {
    const px = lf.x, py = lf.y; placeLeaf(lf, G.time);
    lf.dx = lf.x - px; lf.dy = lf.y - py;
    if (Math.abs(lf.dy) > 40) {
      if (lf.kind === 'bubble' && px > G.camX - 60 && px < G.camX + viewW + 60) { burst(px, py + lf.w / 2, 'bubble', 10, '#e3f4ff'); audio.play('pop'); }
      lf.dx = 0; lf.dy = 0; if (G.P.leaf === lf) G.P.leaf = null;
    }
  }
}
// spore clouds from puffballs: they drift up, grow, and hurt while they last
function updateSpores(dt) {
  const P = G.P;
  for (const s of G.spores) {
    s.t += dt; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - 0.6 * dt; s.r = Math.min(26, 8 + s.t * 40);
    if (s.life > 0.35 && s.t > 0.1 && P.faintT <= 0 && P.sinkT <= 0 && P.inv <= 0) {
      const nx = clamp(s.x, P.x, P.x + P.w), ny = clamp(s.y, P.y + 6, P.y + P.h);
      if (Math.hypot(nx - s.x, ny - s.y) < s.r * 0.72) hurtPlayer(s.x);
    }
  }
  G.spores = G.spores.filter(s => s.life > 0);
}
// sticky trails left by sliding mucus, and drips falling from the taps
function gooUnder(P) {
  const cx = P.x + P.w / 2, fb = P.y + P.h;
  for (const g of G.goo) if (g.life > 0.4 && Math.abs(cx - g.x) < g.w / 2 + 6 && Math.abs(fb - g.y) < 4) return true;
  return false;
}
function updateGoo(dt) { for (const g of G.goo) g.life -= dt; if (G.goo.length && G.goo[0].life <= 0) G.goo = G.goo.filter(g => g.life > 0); }
function updateDrips(dt) {
  const w = G.w, P = G.P, pcx = P.x + P.w / 2;
  for (const d of w.drips) {
    if (d.state === 'hang') {
      d.grow = Math.min(1, d.grow + dt * 1.4);
      if (d.grow >= 1 && P.faintT <= 0 && P.sinkT <= 0 && Math.abs(pcx - d.x) < 75 && P.y > d.y0) { d.state = 'wobble'; d.wob = 0.4; }
    } else if (d.state === 'wobble') {
      d.wob -= dt; if (d.wob <= 0) { d.state = 'fall'; d.vy = 0; d.y = d.y0 + 6; }
    } else if (d.state === 'fall') {
      d.vy = Math.min(900, d.vy + 1500 * dt); d.y += d.vy * dt;
      const tx = Math.floor(d.x / T), ty = Math.floor((d.y + 9) / T);
      let splat = d.y > w.waterY || solidAt(w, tx, ty) || (onewayAt(w, tx, ty) && d.y + 9 - d.vy * dt <= ty * T + 1);
      if (!splat && P.faintT <= 0 && P.sinkT <= 0 && overlap(P, { x: d.x - 5, y: d.y - 8, w: 10, h: 16 })) { hurtPlayer(d.x); splat = true; }
      if (splat) { burst(d.x, Math.min(d.y + 6, w.waterY), 'splash', 6, '#a8e67e'); d.state = 'wait'; d.wait = 1.4; d.grow = 0; }
    } else { d.wait -= dt; if (d.wait <= 0) d.state = 'hang'; }
  }
}
// wind gusts: each zone blows for a while, rests, puffs up its cheeks, and blows again
function updateWinds() {
  for (const z of G.w.winds) {
    const cyc = z.on + z.off, ph = (G.time + z.phase) % cyc;
    z.k = ph < z.on ? Math.min(1, ph / 0.2) * Math.min(1, (z.on - ph) / 0.2) : 0;
    z.puff = ph >= cyc - 0.5 ? (ph - (cyc - 0.5)) / 0.5 : ph < z.on ? Math.max(0, 1 - ph / 0.4) : 0;
  }
}
function windAt(P) {
  const cx = P.x + P.w / 2;
  for (const z of G.w.winds) if (z.k > 0 && cx >= z.x0 * T && cx <= (z.x1 + 1) * T) return z.dir * z.k;
  return 0;
}
function updateMelts(dt) {
  const w = G.w, P = G.P;
  for (const mt of w.melts) {
    if (mt.state === 'melting') { mt.t += dt; if (mt.t >= 0.8) { mt.state = 'gone'; mt.back = 3; w.tiles[mt.i] = 0; burst(mt.x + T / 2, mt.y + 12, 'dust', 7, '#ffc4e1'); if (mt.x > G.camX - 40 && mt.x < G.camX + viewW + 40) audio.play('pop'); } }
    else if (mt.state === 'gone') { mt.back -= dt; if (mt.back <= 0 && !overlap(P, { x: mt.x, y: mt.y, w: T, h: T })) { mt.state = 'ok'; mt.form = 0; w.tiles[mt.i] = TILE.MELT; } }
    else if (mt.form < 1) mt.form = Math.min(1, mt.form + dt * 3);
  }
}
// gates of the throne room
function setGate(gt, closed) {
  const w = G.w; gt.closed = closed;
  for (let y = gt.y0; y <= gt.y1; y++) w.tiles[y * w.W + gt.x] = closed ? TILE.GATE : 0;
}
function updateGates(dt) {
  for (const gt of G.w.gates) { const full = (gt.y1 - gt.y0 + 1) * T, target = gt.closed ? 0 : full; gt.lift += clamp(target - gt.lift, -dt * 600, dt * 220); }
}
// the cuttlefish: swims, warns (red stripes), squirts ink, then is dizzy and can be bounced on; three bounces and it is happy
function updateBoss(dt) {
  const w = G.w, b = w.boss; if (!b) return;
  const P = G.P, pcx = P.x + P.w / 2, A = w.arena;
  const poolL = A.poolX0 * T, poolR = (A.poolX1 + 1) * T;
  b.anim += dt; b.inv = Math.max(0, b.inv - dt); b.sayT -= dt;
  if (!b.started) {
    if (pcx > (A.x0 + 1.5) * T && P.faintT <= 0) {
      b.started = true; b.state = 'rise'; b.t = 0;
      for (const gt of w.gates) if (gt.role === 'in') setGate(gt, true);
      b.say = 'Who goes there?'; b.sayT = 2.2;
      audio.stopMusic(); audio.song = SONGS.boss; audio.startMusic();
    }
    return;
  }
  b.t += dt;
  if (b.state === 'rise') { b.y += (b.hoverY - b.y) * Math.min(1, dt * 2.5); if (b.t > 1.6) { b.state = 'swim'; b.t = 0; b.tx = poolR - 30; } }
  else if (b.state === 'swim') {
    if (Math.abs(b.x - b.tx) < 6) b.tx = b.tx > (poolL + poolR) / 2 ? poolL + 30 : poolR - 30;
    const sp = b.hp === 3 ? 85 : b.hp === 2 ? 105 : 125;
    b.x += Math.sign(b.tx - b.x) * Math.min(Math.abs(b.tx - b.x), sp * dt);
    b.y += (b.hoverY + Math.sin(b.anim * 2) * 14 - b.y) * Math.min(1, dt * 4);
    if (b.t > (b.hp === 3 ? 3.2 : 2.4)) { b.state = 'warn'; b.t = 0; }
  } else if (b.state === 'warn') {
    b.y += (b.hoverY - b.y) * Math.min(1, dt * 4);
    if (b.t > 1.0) {
      const sx = b.x, sy = b.y + 24, fly = clamp(Math.hypot(pcx - sx, P.y + P.h / 2 - sy) / 230, 0.75, 1.25);   // a lob, high enough to clear the ledges
      const tx = pcx + P.vx * fly * 0.5, ty = P.y + P.h * 0.45;
      G.inkBlobs.push({ x: sx, y: sy, vx: (tx - sx) / fly, vy: (ty - sy) / fly - 0.5 * INK_G * fly, t: 0, trail: [] });
      audio.play('squirt'); b.state = 'dizzy'; b.t = 0; b.say = ''; 
    }
  } else if (b.state === 'dizzy') {
    const tx = clamp(pcx, poolL + 40, poolR - 40);
    b.x += (tx - b.x) * Math.min(1, dt * 1.1); b.y += (b.lowY - b.y) * Math.min(1, dt * 3);
    if (b.t > 2.8) { b.state = 'swim'; b.t = 0; }
  } else if (b.state === 'hit') {
    b.y += (b.hoverY - b.y) * Math.min(1, dt * 3);
    if (b.t > 0.9) {
      if (b.hp > 0) { b.state = 'swim'; b.t = 0; }
      else { b.state = 'happy'; b.t = 0; b.say = 'Thank you! I was just a bit lonely...'; b.sayT = 4; audio.play('plushie'); }
    }
  } else if (b.state === 'happy') {
    b.y += (b.hoverY - 26 - b.y) * Math.min(1, dt * 2); b.x += ((poolL + poolR) / 2 - b.x) * Math.min(1, dt * 1.5);
    if (b.t > 1.4 && !b.opened) {
      b.opened = true;
      for (const gt of w.gates) setGate(gt, false);     // both gates open: the way on, and the way back
      audio.stopMusic(); audio.song = SONGS[G.th.song] || SONGS.beach; audio.startMusic();
    }
    if (b.t > 4.2 && b.sayT <= 0 && !b.said2) { b.said2 = true; b.say = "Let's be friends!"; b.sayT = 3; }
  }
  // touching it
  const box = { x: b.x - 52, y: b.y - 36, w: 104, h: 64 };
  if (b.state !== 'happy' && b.state !== 'rise' && P.faintT <= 0 && P.sinkT <= 0 && overlap(P, box)) {
    if (P.vy > 40 && P.prevY + P.h <= box.y + 18) {
      P.y = box.y - P.h; P.coyote = 0;
      if (b.state === 'dizzy' && b.inv <= 0) {
        b.hp--; b.inv = 1; b.state = 'hit'; b.t = 0;
        P.vy = -(input.jump ? PHYS.stompHoldV : PHYS.stompV); P.hop = true;
        audio.play('stomp'); burst(b.x, box.y + 6, 'star', 10, '#ffe46b');
        for (let k = 0; k < 3; k++) G.flyers.push({ type: 'pearl', x: b.x + (k - 1) * 22, y: box.y, vy: -300 - k * 40, t: 0 });
        floatText(b.x, box.y - 30, b.hp > 0 ? 'Ouch!' : 'Okay, okay!', '#c4527e');
      } else { P.vy = -PHYS.stompV * 0.85; P.hop = true; audio.play('bump'); floatText(b.x, box.y - 30, 'Not now!', '#5b6fd6'); }
    } else if (b.state === 'swim' || b.state === 'warn') hurtPlayer(b.x);
  }
  if ((b.state === 'swim' || b.state === 'warn') && Math.abs(pcx - b.x) < 130 && Math.abs(P.y + P.h / 2 - b.y) < 110) P.scared = true;
}
// the ink: a ball thrown at her. If it hits, she loses a heart and ink splashes over the screen for a moment
// (she can hardly see); if it misses, it just leaves a harmless splat where it lands.
const INK_G = 520;
function updateInk(dt) {
  const w = G.w, P = G.P;
  for (const k of G.inkBlobs) {
    k.t += dt; k.vy += INK_G * dt; k.x += k.vx * dt; k.y += k.vy * dt;
    k.trail.push([k.x, k.y]); if (k.trail.length > 7) k.trail.shift();
    const tx = Math.floor(k.x / T), ty = Math.floor((k.y + 10) / T);
    if (P.faintT <= 0 && P.sinkT <= 0 && overlap(P, { x: k.x - 13, y: k.y - 13, w: 26, h: 26 })) {
      k.done = true; const hurtNow = P.inv <= 0; hurtPlayer(k.x); burst(k.x, k.y, 'splash', 14, '#3a2a5a');
      if (hurtNow) { G.inkSplat = makeInkSplat(); P.say = "I can't see!"; P.sayT = 1.8; P.sayCd = 3; }
    } else if (k.y > w.waterY) { k.done = true; burst(k.x, w.waterY, 'splash', 10, '#4a3a7a'); audio.play('splash'); }
    else if (solidAt(w, tx, ty) || onewayAt(w, tx, ty) && k.vy > 0 && k.y + 10 - k.vy * dt <= ty * T + 2) {
      k.done = true; burst(k.x, ty * T, 'splash', 10, '#3a2a5a');
      G.inkClouds.push({ x: k.x, y: ty * T, t: 0, life: 2.4 });                       // a splat on the floor
    } else if (k.t > 3) k.done = true;
  }
  G.inkBlobs = G.inkBlobs.filter(k => !k.done);
  for (const k of G.inkClouds) { k.t += dt; k.life -= dt; }
  G.inkClouds = G.inkClouds.filter(k => k.life > 0);
  if (G.inkSplat) { G.inkSplat.t += dt; if (G.inkSplat.t > G.inkSplat.life) G.inkSplat = null; }
}
function makeInkSplat() {
  // big ink blots over the screen, mostly around the middle where she is
  const blots = [];
  for (let i = 0; i < 5; i++) blots.push({ x: 0.15 + Math.random() * 0.7, y: 0.18 + Math.random() * 0.6, r: 50 + Math.random() * 42, seed: Math.random() * 10, drips: [Math.random(), Math.random(), Math.random()] });
  return { t: 0, life: 2.2, blots };
}
function supported(w, x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); return solidAt(w, tx, ty) || onewayAt(w, tx, ty); }

function newPlayer(w) {
  return { x: w.start.x, y: w.start.y, w: 24, h: 58, vx: 0, vy: 0, onGround: false, facing: 1, coyote: 0, buffer: 0, inv: 0, hurtT: 0, hearts: 3,
    runPh: 0, turn: 0, squash: 0, capSq: 0, scared: false, scaredT: 0, say: '', sayT: 0, sayCd: 0, dropT: 0, dropBuf: 0, prevY: w.start.y, leaf: null, idleT: 0, cheered: false, joyT: 0, sinkX: 0, safe: { x: w.start.x, y: w.start.y }, respawn: { x: w.start.x, y: w.start.y }, sinkT: 0, faintT: 0, winT: 0, airT: 0 };
}

function startLevel(i) {
  tiltCenter();
  const def = LEVELS[i];
  G.li = i; G.def = def; G.th = THEMES[def.theme] || THEMES.beach;
  G.w = makeWorld(def); G.P = newPlayer(G.w); G.spores = []; G.goo = []; G.inkBlobs = []; G.inkClouds = []; G.inkSplat = null;
  G.count = 0; G.awarded = 0; G.combo = 0; G.time = 0; G.bonked = 0; G.hits = 0; G.tries = 0; G.won = [];
  G.particles = []; G.flyers = []; G.overlay = null; G.camX = 0; G.camY = 0; G.acc = 0;
  G.state = 'intro'; G.introT = 0;
  audio.stopMusic(); audio.song = SONGS[G.th.song] || SONGS.beach; audio.startMusic();
}

function burst(x, y, kind, n, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, sp = 60 + Math.random() * 160;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'splash' ? 220 : 40), life: 0.5 + Math.random() * 0.5, max: 1, kind, col, size: 3 + Math.random() * 4, rot: Math.random() * TAU });
  }
}
function floatText(x, y, txt, col) { G.particles.push({ x, y, vx: 0, vy: -60, life: 0.9, max: 0.9, kind: 'text', txt, col: col || '#ff4f8f' }); }

function collect(x, y, type) {
  G.count++;
  G.combo = (G.t - G.lastCollect < 0.7) ? G.combo + 1 : 0; G.lastCollect = G.t;
  audio.play('collect', G.combo);
  burst(x, y, 'sparkle', 6, '#fff3a0'); burst(x, y, 'heart', 2, '#ff8fb8');
  const N = G.def.N;
  if (G.awarded < G.def.plush.length && G.count >= (G.awarded + 1) * N) {
    const id = G.def.plush[G.awarded++];
    G.won.push(id);
    const isNew = !save.plushies.includes(id);
    if (isNew) { save.plushies.push(id); writeSave(); }
    G.overlay = { kind: 'plushie', id, t: 0, isNew };
    audio.play('plushie');
  }
}

function hurtPlayer(fromX) {
  const P = G.P;
  if (P.inv > 0 || P.faintT > 0) return;
  P.hearts--; G.hits++;
  P.inv = 1.6; P.hurtT = 0.45;
  P.vx = (P.x + P.w / 2 < fromX ? -1 : 1) * 230; P.vy = -380;
  audio.play('hurt'); G.shake = 0.25;
  burst(P.x + P.w / 2, P.y + 20, 'star', 6, '#ffe46b');
  if (P.hearts <= 0) faint();
}
function faint() {
  const P = G.P;
  P.hearts = 0; P.faintT = 2.3; P.vx = 0; P.vy = -300; P.inv = 0; P.leaf = null; G.inkSplat = null;
  audio.play('faint');
}
function respawnAt(pt, full) {
  const P = G.P;
  P.x = pt.x; P.y = pt.y; P.vx = 0; P.vy = 0; P.inv = 1.6; P.sinkT = 0; P.faintT = 0; P.hurtT = 0; P.leaf = null;
  if (full) { P.hearts = 3; G.tries++; }
  G.camX = clamp(P.x - viewW / 2, 0, G.w.pxW - viewW);
  for (const m of G.w.enemies) if (m.alive && Math.abs(m.x - P.x) < 140 && m.kind !== 'leap' && m.kind !== 'puff' && m.kind !== 'dive') m.x = m.x < P.x ? Math.min(m.x, P.x - 150) : Math.max(m.x, P.x + 150);
}

function updatePlayer(dt) {
  const w = G.w, P = G.P;
  P.prevY = P.y;
  if (P.faintT > 0) {
    P.faintT -= dt; P.vy += PHYS.g * 0.5 * dt; P.y += P.vy * dt * 0.4;
    if (P.faintT <= 0) respawnAt(P.respawn, true);
    return;
  }
  if (P.sinkT > 0) {
    P.sinkT -= dt; P.y += 40 * dt; P.x += (P.sinkX - P.x) * Math.min(1, dt * 14);
    if (P.sinkT <= 0) { if (P.hearts <= 0) faint(); else respawnAt(P.safe, false); }
    return;
  }
  if (P.leaf) {
    P.x += P.leaf.dx; P.y += P.leaf.dy; P.prevY = P.y;
    // a rising bubble never pushes her into a ceiling: she slips off instead
    if (P.leaf.dy < 0 && (solidAt(w, Math.floor((P.x + 4) / T), Math.floor(P.y / T)) || solidAt(w, Math.floor((P.x + P.w - 4) / T), Math.floor(P.y / T)))) { P.y -= P.leaf.dy; P.prevY = P.y; P.leaf = null; }
  }
  const ctl = P.hurtT <= 0.2;
  let dir = ctl ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0, amt = 1;
  if (ctl && !dir && input.axis) { dir = Math.sign(input.axis); amt = Math.abs(input.axis); }   // tilt: a little tilt, a slow walk
  // wet floor: she slides; sticky trails: she slows down
  const slip = P.onGround && !P.leaf && tileAt(w, Math.floor((P.x + P.w / 2) / T), Math.floor((P.y + P.h + 2) / T)) === TILE.WET;
  const wasSticky = P.sticky; P.sticky = P.onGround && G.goo.length > 0 && gooUnder(P);
  if (P.sticky && !wasSticky && P.sayCd <= 0) { P.say = 'So sticky!'; P.sayT = 1.2; P.sayCd = 4; }
  const runMax = PHYS.run * (P.sticky ? 0.45 : 1) * amt, fr = PHYS.fric * (slip ? 0.07 : 1);
  // wind: faster with it, slower against it, and it pushes her when she does nothing
  const wind = w.winds.length ? windAt(P) : 0;
  const hi = runMax + (wind > 0 ? 100 : 140) * wind, lo = -runMax + (wind > 0 ? 140 : 100) * wind;
  if (dir) {
    const acc = P.onGround ? PHYS.accG * (slip ? 0.3 : 1) : PHYS.accA;
    if (Math.sign(P.vx) === -dir && P.onGround) P.vx += dir * fr * dt;
    P.vx += dir * acc * dt; P.vx = clamp(P.vx, lo, hi); P.facing = dir;
  } else if (P.onGround) {
    if (wind) P.vx += (wind * 90 - P.vx) * Math.min(1, dt * 4);
    else { const d = fr * dt; P.vx = Math.abs(P.vx) <= d ? 0 : P.vx - Math.sign(P.vx) * d; }
  } else P.vx *= (1 - 0.6 * dt);
  if (wind && !P.onGround) P.vx = clamp(P.vx + wind * 520 * dt, lo, hi);
  if (slip && Math.abs(P.vx) > 120 && Math.random() < 0.25) burst(P.x + P.w / 2, P.y + P.h - 2, 'splash', 1, '#bfe6ff');
  if (P.onGround) P.coyote = PHYS.coyote; else P.coyote -= dt;
  P.buffer -= dt;
  if (ctl && P.buffer > 0 && P.coyote > 0) {
    if (input.down && P.onGround && onewayAt(w, Math.floor((P.x + P.w / 2) / T), Math.floor((P.y + P.h + 1) / T))) { P.dropT = 0.22; }
    else { P.vy = -PHYS.jumpV; P.hop = true; audio.play('jump'); P.squash = -0.6; burst(P.x + P.w / 2, P.y + P.h, 'dust', 4, '#fff2d0'); }
    P.coyote = 0; P.buffer = 0;
  }
  const ftx = Math.floor((P.x + P.w / 2) / T), fty = Math.floor((P.y + P.h + 1) / T), onBoard = P.onGround && onewayAt(w, ftx, fty) && !solidAt(w, ftx, fty);
  // a key or a stick drops her through a board when held a moment; the down button on phones drops her at once, on a tap
  if (onBoard && P.dropT <= 0 && ((input.down && P.downHeld > 0.18) || (ctl && P.dropBuf > 0))) { P.dropT = 0.22; P.dropBuf = 0; }
  P.dropBuf -= dt;
  P.downHeld = input.down ? (P.downHeld || 0) + dt : 0;
  P.dropT -= dt;
  if (P.vy >= 0) P.boing = false;
  const grav = (P.vy < 0 && ((input.jump && ctl) || P.boing)) ? PHYS.gHold : PHYS.g;
  P.vy = Math.min(PHYS.maxFall, P.vy + grav * dt);
  const wasGround = P.onGround;
  const rx = moveBox(w, P, P.vx * dt, 0);
  if (rx.wall) P.vx = 0;
  const ry = moveBox(w, P, 0, P.vy * dt, { drop: P.dropT > 0 });
  P.onGround = false;
  if (ry.ground) { if (!wasGround && P.vy > 200) { P.squash = Math.min(1, P.vy / 900); burst(P.x + P.w / 2, P.y + P.h, 'dust', 3, '#fff2d0'); } P.vy = 0; P.onGround = true; }
  let onLeaf = null;
  if (!ry.ground && P.vy >= 0 && P.dropT <= 0 && w.leaves.length) {
    const fb = P.y + P.h, pb = P.prevY + P.h;
    for (const lf of w.leaves) if (lf.y > 20 && pb <= lf.y + 3 && fb >= lf.y && P.x + P.w > lf.x - lf.w / 2 + 6 && P.x < lf.x + lf.w / 2 - 6) { onLeaf = lf; break; }
    if (onLeaf) { if (!wasGround && P.vy > 200) P.squash = Math.min(1, P.vy / 900); P.y = onLeaf.y - P.h; P.vy = 0; P.onGround = true; }
  }
  P.leaf = onLeaf;
  if (P.onGround) P.hop = false;   // a hop keeps the jump pose (fist up) until she lands
  if (P.onGround && !P.leaf && w.melts.length) {
    const ty = Math.floor((P.y + P.h + 1) / T);
    for (const fx of [P.x + 3, P.x + P.w - 3]) { const mt = w.meltAt.get(ty * w.W + Math.floor(fx / T)); if (mt && mt.state === 'ok') { mt.state = 'melting'; mt.t = 0; } }
  }
  if (ry.ceil) {
    P.vy = Math.max(P.vy, 60); P.capSq = 1;
    const [tx, ty] = ry.ceil, gft = w.gifts.get(ty * w.W + tx);
    if (gft && gft.count > 0) {
      gft.count--; gft.bump = 0.18;
      const fx = (tx + 0.5) * T, fy = ty * T - 6;
      if (gft.heart) G.flyers.push({ type: 'heart', x: fx, y: fy, vy: -260, t: 0 });
      else G.flyers.push({ type: G.th.giftItems[(tx + gft.count) % 4], x: fx, y: fy, vy: -320, t: 0, v: gft.count });
      audio.play('bump');
    } else audio.play('bump');
  }
  if (P.x < 0) P.x = 0;
  if (P.x + P.w > w.pxW) P.x = w.pxW - P.w;
  // run animation
  if (P.onGround && Math.abs(P.vx) > 10) P.runPh += Math.abs(P.vx) * dt * 0.07; else if (P.onGround) P.runPh = 0;
  // she turns to the side while she runs or jumps, and back to us when she stops
  const turnTo = P.hurtT > 0 ? 0.4 : (!P.onGround || Math.abs(P.vx) > 12) ? (P.onGround ? 1 : 0.85) : 0;
  P.turn += (turnTo - P.turn) * Math.min(1, dt * 14);
  // standing still for a moment: she turns to us with a thumbs up, "Come on!"
  const still = P.onGround && !P.leaf && Math.abs(P.vx) < 5 && P.hurtT <= 0 && !input.left && !input.right && !input.jump && !input.down;
  P.idleT = still ? P.idleT + dt : 0;
  if (!still) P.cheered = false;
  else if (P.idleT > 1.6 && !P.cheered && !P.scared && P.sayCd <= 0) { P.say = 'Come on!'; P.sayT = 1.6; P.sayCd = 3; P.cheered = true; }
  P.joyT -= dt;
  P.squash *= Math.pow(0.0005, dt); P.capSq = Math.max(0, P.capSq - dt * 6);
  P.inv -= dt; P.hurtT -= dt;
  P.airT = P.onGround ? 0 : P.airT + dt;
  // safe spot for after a splash
  const meltAt = x => tileAt(w, Math.floor(x / T), Math.floor((P.y + P.h + 2) / T)) === TILE.MELT;
  if (P.onGround && supported(w, P.x + 2, P.y + P.h + 2) && supported(w, P.x + P.w - 2, P.y + P.h + 2) && !meltAt(P.x + 2) && !meltAt(P.x + P.w - 2)) {
    let bad = false;   // never come back on a cloud that melts
    for (const m of w.enemies) if (m.alive && (!m.hidden || m.kind === 'leap') && Math.abs(m.x - P.x) < 150) bad = true;
    for (const s of w.springs) if (Math.abs(s.x - (P.x + P.w / 2)) < 60) bad = true;
    if (!bad) { P.safe.x = P.x; P.safe.y = P.y; }
  }
  // water
  if (P.y + P.h > w.waterY + 26) {
    P.sinkT = 0.7; P.hearts--; G.hits++; P.vx = 0; P.vy = 0; P.leaf = null;
    // sink well inside the water, so her hair and arms never stick out over the bank
    const cx = P.x + P.w / 2, pit = w.pits.find(([a, b]) => cx >= a * T - 4 && cx <= (b + 1) * T + 4);
    if (pit) { const lo = pit[0] * T + 14, hi = (pit[1] + 1) * T - P.w - 14; P.sinkX = lo <= hi ? clamp(P.x, lo, hi) : (pit[0] + pit[1] + 1) * T / 2 - P.w / 2; } else P.sinkX = P.x;
    audio.play('splash'); burst(P.x + P.w / 2, w.waterY, 'splash', 16, G.th.splash || '#bfefff');
  }
  // springs
  for (const s of w.springs) {
    const fb = P.y + P.h, cxp = P.x + P.w / 2;
    if (P.vy >= 0 && Math.abs(cxp - s.x) < 19 && fb >= s.y - 18 && fb <= s.y + 1 && (P.prevY + P.h <= s.y - 8 || P.onGround)) {
      P.y = s.y - 16 - P.h; P.vy = -PHYS.springV; P.hop = true; P.boing = true; s.sq = 1; P.onGround = false; P.coyote = 0;
      audio.play('spring'); burst(s.x, s.y - 14, 'sparkle', 6, '#ffffff');
      P.joyT = 0.8; if (P.sayCd <= 0) { P.say = 'Wheee!'; P.sayT = 1; P.sayCd = 4; }
    }
  }
  // checkpoints
  for (const c of w.checks) if (!c.on && P.x + P.w / 2 > c.x - 8) {
    c.on = true; audio.play('check'); burst(c.x, c.y - 100, 'sparkle', 12, '#fff3a0'); floatText(c.x, c.y - 120, 'Checkpoint!', '#ff4f8f');
    P.respawn = { x: c.x - P.w / 2, y: c.y - P.h };
  }
  // goal
  if (P.x + P.w / 2 >= w.goalX - 30) { G.state = 'clear'; G.clearT = 0; P.vx = 0; audio.play('win'); audio.stopMusic(); saveBest(); }
}

function updateEnemies(dt) {
  const w = G.w, P = G.P, pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
  let scared = false;
  for (const m of w.enemies) {
    m.t += dt;
    if (!m.alive) { m.dead -= dt; if (m.flee) { m.x += m.dir * 80 * dt; m.y -= 200 * dt; m.t += dt; } continue; }
    const mcx = m.x + m.w / 2;
    if (m.kind === 'leap') {
      if (m.hidden) { m.timer -= dt; if (m.timer <= 0) { m.hidden = false; m.vy = -820; m.vx = (Math.random() < 0.5 ? -1 : 1) * 18; m.y = w.waterY - 4; if (m.x > G.camX - 40 && m.x < G.camX + viewW + 40) audio.play('eek'); burst(mcx, w.waterY, 'splash', 8, '#bfefff'); } }
      else {
        m.vy += 1900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.dir = m.vx >= 0 ? 1 : -1;
        if (m.vy > 0 && m.y > w.waterY + 10) { m.hidden = true; m.timer = 1.2 + Math.random() * 1.4; m.y = m.homeY; burst(mcx, w.waterY, 'splash', 8, '#bfefff'); }
      }
      m.open = 0.5 + Math.sin(m.t * 12) * 0.5;
    } else if (m.fly) {
      if (m.kind === 'flap' || m.kind === 'thief') {
        m.x += m.dir * (m.kind === 'thief' ? 75 : 60) * dt;
        if (m.x >= m.x1) { m.x = m.x1; m.dir = -1; } else if (m.x <= m.x0) { m.x = m.x0; m.dir = 1; }
        m.y = m.by + Math.sin(m.t * 2.4) * 26;
      } else if (m.kind === 'dive') {
        m.cool -= dt;
        if (m.state === 'perch') {
          m.dir = pcx > mcx ? 1 : -1;
          if (m.cool <= 0 && P.faintT <= 0 && P.sinkT <= 0 && Math.abs(pcx - mcx) < 170 && pcy > m.y + 50) {
            const dx = pcx - mcx, dy = pcy - (m.y + m.h / 2), d = Math.hypot(dx, dy) || 1;
            m.state = 'dive'; m.vx = dx / d * 300; m.vy = dy / d * 300; m.diveT = 0;
          }
        } else if (m.state === 'dive') {
          m.diveT += dt; m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.diveT > 1.1 || solidAt(w, Math.floor(mcx / T), Math.floor((m.y + m.h) / T)) || m.y > w.waterY - 40) m.state = 'back';
        } else {
          const dx = m.px - m.x, dy = m.py - m.y, d = Math.hypot(dx, dy);
          if (d < 4) { m.x = m.px; m.y = m.py; m.state = 'perch'; m.cool = 1.8; }
          else { m.x += dx / d * 170 * dt; m.y += dy / d * 170 * dt; m.dir = dx > 0 ? 1 : -1; }
        }
      }
    } else {
      m.vy = Math.min(900, m.vy + 1900 * dt);
      if (m.kind === 'walk' || m.kind === 'slide' || m.kind === 'strut' || m.kind === 'knight') {
        const sp = m.kind === 'slide' ? 30 : m.kind === 'strut' ? 36 : m.kind === 'knight' ? 38 : 42;
        m.vx = m.dir * sp;
        const ahead = m.dir > 0 ? m.x + m.w + 2 : m.x - 2;
        if (m.onGround && (!supported(w, ahead, m.y + m.h + 4) || (m.dir > 0 ? m.x >= m.x1 : m.x <= m.x0))) { m.dir *= -1; m.vx = m.dir * sp; }
        if (m.kind === 'slide' && m.onGround) {
          m.gooT = (m.gooT || 0) - dt;
          if (m.gooT <= 0) { m.gooT = 0.22; G.goo.push({ x: mcx, y: m.y + m.h, w: 24, life: 4.5 }); if (G.goo.length > 160) G.goo.shift(); }
        }
      } else if (m.kind === 'hop' || m.kind === 'wobble') {
        if (m.onGround) { m.vx = 0; m.timer -= dt; if (m.timer <= 0) { m.dir = pcx > mcx ? 1 : -1; const ahead = m.dir > 0 ? m.x + m.w + 24 : m.x - 24; m.vy = m.kind === 'wobble' ? -500 : -560; m.vx = supported(w, ahead, m.y + m.h + 4) ? m.dir * 55 : 0; m.timer = 1 + Math.random() * 0.6; } }
      }
      else if (m.kind === 'puff') {
        m.vx = 0; m.cool -= dt; m.after = Math.max(0, m.after - dt);
        if (m.puffT > 0) {
          m.puffT -= dt; m.puff = clamp(1 - m.puffT / 0.6, 0, 1);
          if (m.puffT <= 0) {
            m.puff = 0; m.after = 0.35; m.cool = 2.4;
            G.spores.push({ x: mcx + m.dir * 6, y: m.y - 4, vx: m.dir * 34, vy: -30, r: 8, t: 0, life: 2.1 });
            if (m.x > G.camX - 40 && m.x < G.camX + viewW + 40) { audio.play('sneeze'); floatText(mcx, m.y - 34, 'Achoo!', '#8a6ab8'); }
          }
        } else if (m.cool <= 0 && P.faintT <= 0 && Math.abs(pcx - mcx) < 170 && Math.abs(pcy - (m.y + m.h / 2)) < 150) { m.puffT = 0.6; m.dir = pcx > mcx ? 1 : -1; }
      }
      const r1 = moveBox(w, m, m.vx * dt, 0); if (r1.wall) m.dir *= -1;
      const r2 = moveBox(w, m, 0, m.vy * dt); m.onGround = r2.ground; if (r2.ground) m.vy = 0;
      if (m.y > w.pxH) { m.alive = false; m.dead = 0; }
      const near = Math.abs(pcx - mcx) < 140;
      m.open = (Math.sin(m.t * (near ? 11 : 5)) + 1) / 2;
    }
    if (m.hidden) continue;
    // she notices mussels that are close
    const dx = pcx - mcx, dy = pcy - (m.y + m.h / 2);
    if (Math.abs(dx) < 100 && Math.abs(dy) < 64) scared = true;     // only when it is really close
    // contact
    if (P.faintT <= 0 && P.sinkT <= 0 && overlap(P, { x: m.x + 2, y: m.y + 2, w: m.w - 4, h: m.h - 2 })) {
      if (P.vy > 40 && P.prevY + P.h <= m.y + 12) {
        if (m.armor > 0) {
          m.armor = 0; P.vy = -(input.jump ? PHYS.stompHoldV : PHYS.stompV); P.hop = true; P.y = m.y - P.h; P.coyote = 0;
          audio.play('clank'); burst(mcx, m.y - 6, 'star', 6, '#d6dcef'); floatText(mcx, m.y - 14, 'Clank!', '#5b6fd6');
          G.particles.push({ kind: 'helmet', x: mcx, y: m.y - 2, vx: (P.x + P.w / 2 < mcx ? 1 : -1) * 110, vy: -360, life: 1.2, max: 1.2, rot: 0, size: 1, dir: m.dir });
          continue;
        }
        m.alive = false; m.dead = 0.5; G.bonked++;
        if (w.foe === 'pigeon') { m.flee = true; m.dead = 1.4; m.dir = P.x + P.w / 2 < mcx ? 1 : -1; }
        P.vy = -(input.jump ? PHYS.stompHoldV : PHYS.stompV); P.hop = true; P.y = m.y - P.h; P.coyote = 0;
        audio.play('stomp'); burst(mcx, m.y + 8, w.foe === 'shroom' ? 'sparkle' : 'bubble', 10, w.foe === 'shroom' ? '#efe2ff' : '#d9f3ff');
        G.flyers.push({ type: G.th.drop, x: mcx, y: m.y, vy: -300, t: 0 });
        if (m.carry) { G.flyers.push({ type: m.carry, x: mcx, y: m.y + 14, vy: -220, t: 0 }); m.carry = null; }
        floatText(mcx, m.y - 10, 'Bonk!', '#5b6fd6');
      } else hurtPlayer(mcx);
    }
  }
  P.scared = scared;
  if (scared) { P.scaredT += dt; if (P.scaredT < dt * 1.5 && P.sayCd <= 0) { P.say = G.th.says[Math.floor(Math.random() * G.th.says.length)]; P.sayT = 1.5; P.sayCd = 5; audio.play('eek'); } }
  else P.scaredT = 0;
  P.sayT -= dt; P.sayCd -= dt;
}

function updateItems(dt) {
  const w = G.w, P = G.P;
  for (const it of w.items) {
    if (it.taken) continue;
    if (Math.abs(it.x - (P.x + P.w / 2)) < 25 && Math.abs(it.y - (P.y + P.h / 2)) < 42) { it.taken = true; collect(it.x, it.y, it.type); }
  }
  for (const f of G.flyers) {
    f.t += dt;
    if (f.t < 0.35) { f.vy += 900 * dt; f.y += f.vy * dt; }
    else {
      const tx = P.x + P.w / 2, ty = P.y + P.h / 2, dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy), sp = 300 + f.t * 900;
      if (d < 18 || P.faintT > 0) { f.done = true; if (f.type === 'heart') { P.hearts = Math.min(3, P.hearts + 1); audio.play('heart'); floatText(tx, ty - 40, '+1', '#ff4f8f'); } else collect(f.x, f.y, f.type); }
      else { f.x += dx / d * sp * dt; f.y += dy / d * sp * dt; }
    }
  }
  G.flyers = G.flyers.filter(f => !f.done);
  for (const g of w.gifts.values()) g.bump = Math.max(0, g.bump - dt);
  for (const s of w.springs) s.sq = Math.max(0, s.sq - dt * 4);
  for (const c of w.checks) if (c.on) c.open = Math.min(1, c.open + dt * 3);
}

function updateParticles(dt) {
  for (const p of G.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'splash' || p.kind === 'confetti' || p.kind === 'star') p.vy += 700 * dt;
    else if (p.kind === 'helmet') p.vy += 1100 * dt;
    else if (p.kind === 'bubble') { p.vy -= 60 * dt; p.vx *= 0.97; }
    else { p.vx *= 0.94; p.vy *= 0.94; }
    p.rot += dt * 4;
  }
  G.particles = G.particles.filter(p => p.life > 0);
  if (G.particles.length > 400) G.particles.splice(0, G.particles.length - 400);
}

function updateCamera(dt) {
  const P = G.P, w = G.w;
  let target = clamp(P.x + P.w / 2 - viewW / 2 + P.facing * 60, 0, Math.max(0, w.pxW - viewW));
  if (w.boss && w.boss.started && !w.boss.opened) {
    const ax0 = w.arena.x0 * T, ax1 = (w.arena.x1 + 1) * T, aw = ax1 - ax0;
    target = aw <= viewW ? ax0 + aw / 2 - viewW / 2 : clamp(target, ax0, ax1 - viewW);
  }
  G.camX += (target - G.camX) * Math.min(1, dt * 5);
  G.camX = clamp(G.camX, 0, Math.max(0, w.pxW - viewW));
  G.camY = clamp(P.y + P.h / 2 - VIEW_H / 2, 0, Math.max(0, w.pxH - VIEW_H));
}

function stepPlay(dt) {
  G.time += dt;
  updateLeaves();
  updateWinds();
  updateMelts(dt);
  updatePlayer(dt);
  if (G.state !== 'play') return;
  updateEnemies(dt);
  updateItems(dt);
  updateSpores(dt);
  updateDrips(dt);
  updateGoo(dt);
  updateBoss(dt);
  updateInk(dt);
  updateGates(dt);
}

function saveBest() {
  const id = G.def.id, b = save.best[id] || {};
  save.best[id] = { count: Math.max(b.count || 0, G.count), time: b.time ? Math.min(b.time, G.time) : G.time, total: G.w.total, plush: Math.max(b.plush || 0, G.awarded) };
  writeSave();
}

function update(dt) {
  G.t += dt; G.roomShakeT = Math.max(0, (G.roomShakeT || 0) - dt);
  G.shake = Math.max(0, G.shake - dt);
  if (G.state === 'play') {
    if (input.pausePressed) { pauseGame(); return; }
    if (G.overlay) {
      G.overlay.t += dt;
      if ((G.overlay.t > 1.0 && (input.jumpPressed || input.anyPressed)) || G.overlay.t > 3.6) G.overlay = null;
      updateParticles(dt);
      return;
    }
    if (input.jumpPressed) G.P.buffer = PHYS.buffer;
    if (input.dropPressed) G.P.dropBuf = 0.2;   // the down button: kept a moment, so a tap just before landing on a board counts
    G.acc = Math.min(0.1, (G.acc || 0) + dt);
    while (G.acc >= STEP && G.state === 'play' && !G.overlay) { stepPlay(STEP); G.acc -= STEP; }
    updateParticles(dt); updateCamera(dt);
  } else if (G.state === 'intro') {
    G.introT += dt; updateParticles(dt);
    // the level card waits up to 30 s, time to read it; a tap, a click or a key starts at once (tilt: "level" = how she holds it now)
    if (G.introT > 0.6 && (input.jumpPressed || input.anyPressed) || G.introT > 30) { G.state = 'play'; tiltCenter(); }
  } else if (G.state === 'clear') {
    G.clearT += dt; const P = G.P;
    const door = G.w.goalX - P.w / 2;
    if (Math.abs(P.x - door) > 2 && G.clearT < 1.2) { P.x += Math.sign(door - P.x) * Math.min(Math.abs(door - P.x), 160 * dt); P.runPh += dt * 10; P.facing = 1; }
    const yr = moveBox(G.w, P, 0, 400 * dt); if (yr.ground) P.onGround = true;
    if (Math.random() < 0.5) G.particles.push({ x: G.camX + Math.random() * viewW, y: G.camY - 10, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 80, life: 3, max: 3, kind: 'confetti', col: ['#ff6f9f', '#ffe46b', '#7fd0ff', '#b9a0ff', '#7fdf9a'][Math.floor(Math.random() * 5)], size: 5, rot: Math.random() * 6 });
    updateParticles(dt); updateCamera(dt);
  } else if (G.state === 'room') {
    if (input.pausePressed) leaveRoom(); else updateRoom(dt);
  } else if (G.state === 'title' || G.state === 'shelf' || G.state === 'paused' || G.state === 'map' || G.state === 'ending') {
    updateParticles(dt);
  }
}
function pauseGame() { if (G.state !== 'play') return; G.state = 'paused'; G.sel = 0; audio.play('pause'); audio.stopMusic(); }
function resumeGame() { G.state = 'play'; G.acc = 0; audio.startMusic(); tiltCenter(); }
