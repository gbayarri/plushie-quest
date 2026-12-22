/* ================= THE PLUSHIE ROOM: a reward for collecting all 20 plushies ================= */
// Her bedroom. Drag the plushies (and her) anywhere: they settle on the floor, the bed, the shelves, the window sill,
// the bean bag or the toy box. Change the wallpaper, the rug and the lights. Everything is saved.
// Cues, a rag doll, hides in the toy box until someone opens it; from then on she is one more toy of the room.
const ROOM_WALLS = 5, ROOM_RUGS = 4;
const allPlushieIds = () => LEVEL_PLAN.reduce((a, l) => a.concat(l.plush), []);
const hasAllPlushies = () => allPlushieIds().every(id => save.plushies.includes(id));
const R = { toys: [], girl: null, drag: null, cursor: { x: 340, y: 300 }, kb: false, cheerT: 0, bubble: null, span: null, box: { st: 'still', t: 0 } };
// sizes in the room. px: her picture (held: while carried); up: its middle above the ground; hw, h: what a finger can grab; talk: the bubble above the ground; sh: shadow
const TOY = { px: 52, held: 58, up: 24, hw: 26, h: 54, talk: 66, sh: 20, glow: 32 }, CUES = { px: 76, held: 84, up: 35, hw: 34, h: 84, talk: 96, sh: 25, glow: 46 };
const toySize = o => o.id === 'cues' ? CUES : TOY;
const roomFolk = () => R.toys.filter(o => !o.inBox).concat([R.girl]);   // everyone who can be seen and grabbed
const roomSpan = () => [SAFE.l, viewW - SAFE.r];   // the part of the room clear of a phone's notch: furniture and buttons stay inside

function roomLayout(W) {
  const a = SAFE.l, b = W - SAFE.r, wx = a + Math.round((b - a) * 0.31);
  const L = {
    a, b,
    floorTop: 408, floorBot: 546,
    bed: { x0: a + 30, x1: a + 296, top: 336, front: 432 },
    shelf1: { x0: b - 306, x1: b - 48, y: 196 }, shelf2: { x0: b - 306, x1: b - 48, y: 292 },
    win: { x0: wx, x1: wx + 150, y0: 70, y1: 250 },
    bag: { x: b - 236, top: 452, front: 508, w: 112 },
    box: { x0: b - 142, x1: b - 40, top: 460, front: 522 }
  };
  L.surfaces = [
    { x0: L.bed.x0 + 12, x1: L.bed.x1 - 12, y: L.bed.top, front: L.bed.front },
    { x0: L.shelf1.x0 + 4, x1: L.shelf1.x1 - 4, y: L.shelf1.y, front: L.shelf1.y + 14 },
    { x0: L.shelf2.x0 + 4, x1: L.shelf2.x1 - 4, y: L.shelf2.y, front: L.shelf2.y + 14 },
    { x0: L.win.x0 - 8, x1: L.win.x1 + 8, y: L.win.y1 + 8, front: L.win.y1 + 18 },
    { x0: L.bag.x - L.bag.w / 2 + 16, x1: L.bag.x + L.bag.w / 2 - 16, y: L.bag.top, front: L.bag.front },
    { x0: L.box.x0 + 6, x1: L.box.x1 - 6, y: L.box.top, front: L.box.front }
  ];
  return L;
}
// where something dropped at (x, y) comes to rest
function roomRestY(L, x, y) {
  for (const s of L.surfaces) if (x >= s.x0 && x <= s.x1 && y >= s.y - 4 && y <= s.front) return s.y;   // on top of it
  if (y >= L.floorTop) return Math.min(y, L.floorBot);
  let best = null;
  for (const s of L.surfaces) if (x >= s.x0 && x <= s.x1 && s.y >= y && (!best || s.y < best)) best = s.y;   // falls onto it
  return best !== null ? best : L.floorTop + 6;
}
function roomTidyPositions(W) {
  const L = roomLayout(W), ids = allPlushieIds(), pos = {};
  ids.forEach((id, i) => {
    const k = i % 5;
    if (i < 5) pos[id] = [L.shelf1.x0 + 28 + k * ((L.shelf1.x1 - L.shelf1.x0 - 56) / 4), L.shelf1.y];
    else if (i < 10) pos[id] = [L.shelf2.x0 + 28 + k * ((L.shelf2.x1 - L.shelf2.x0 - 56) / 4), L.shelf2.y];
    else if (i < 15) pos[id] = [L.bed.x0 + 40 + k * ((L.bed.x1 - L.bed.x0 - 80) / 4), L.bed.top];
    else pos[id] = [L.a + (L.b - L.a) * 0.1 + k * ((L.b - L.a) * 0.62 / 4), 530 - (k % 2) * 14];
  });
  pos.cues = [(L.box.x0 + L.box.x1) / 2, L.box.top];   // on top of her toy box
  return pos;
}
function openRoom(preview) {
  G.state = 'room'; G.sel = -1; R.preview = !!preview; R.drag = null; R.bubble = null; R.cheerT = 0;
  const sr = save.room || {}, tidy = roomTidyPositions(viewW), sp = sr.toys || {}, [a, b] = roomSpan(), fx = f => a + f * (b - a);
  R.span = [a, b];
  R.box = { st: sr.cues ? 'still' : 'hide', t: -0.9, beat: -1 };
  R.toys = allPlushieIds().concat(sr.cues ? ['cues'] : []).map(id => { const p = sp[id] ? [fx(sp[id][0]), sp[id][1]] : tidy[id]; return { id, x: p[0], y: p[1], ty: p[1], vy: 0, hop: 0 }; });
  const gp = sr.girl ? [fx(sr.girl[0]), sr.girl[1]] : [fx(0.56), 486];
  R.girl = { girl: true, x: gp[0], y: gp[1], ty: gp[1], vy: 0, hop: 0 };
  R.cursor = { x: (a + b) / 2, y: 360 };
  audio.stopMusic(); audio.song = SONGS.forest; audio.startMusic();
}
function saveRoom() {
  const [a, b] = roomSpan(), f = x => +((x - a) / (b - a)).toFixed(5), toys = {};   // a fraction of the way across the room
  for (const o of R.toys) if (o.id !== 'cues' || !R.preview) toys[o.id] = [f(o.x), Math.round(o.ty)];   // a peek does not spoil the surprise
  save.room = Object.assign({}, save.room, { toys, girl: [f(R.girl.x), Math.round(R.girl.ty)] });
  writeSave();
}
function roomSet(key, v) { save.room = Object.assign({}, save.room, { [key]: v }); writeSave(); }
function leaveRoom() { saveRoom(); audio.stopMusic(); openMap(); }
function roomTidy() {
  const tidy = roomTidyPositions(viewW);
  for (const o of R.toys) { o.x = tidy[o.id][0]; o.ty = tidy[o.id][1]; o.y = o.ty - 120 - Math.random() * 80; o.vy = 0; o.vx = 0; }
  const [a, b] = roomSpan(); R.girl.x = a + (b - a) * 0.56; R.girl.ty = 486; R.girl.y = 486;
  audio.play('check'); saveRoom();
}
// the things she can grab, topmost first
function roomHit(x, y) {
  for (const o of roomFolk().sort((a, b) => a.ty - b.ty).reverse()) {   // the order they are drawn in, from the front
    const hw = o.girl ? 24 : toySize(o).hw, h = o.girl ? 116 : toySize(o).h;
    if (x >= o.x - hw && x <= o.x + hw && y >= o.y - h && y <= o.y + 4) return o;
  }
  return null;
}
function roomGrab(o, x, y, kb) { R.drag = { o, offx: o.x - x, offy: o.y - y, sx: x, sy: y, moved: false, kb }; o.held = true; o.vy = 0; o.vx = 0; audio.play('select'); }
function roomDrop() {
  const d = R.drag; if (!d) return;
  const o = d.o; o.held = false; R.drag = null;
  if (!d.moved && !d.kb) {
    // a tap: it does a happy little hop and says who it is
    o.hop = 0.45; audio.play('heart');
    R.bubble = { o, txt: o.girl ? 'Hi!' : PLUSHIES[o.id].says || PLUSHIES[o.id].name, t: 1.8 };
    burst(o.x, o.y - 40, 'heart', 3, '#ff8fb8');
    return;
  }
  const L = roomLayout(viewW);
  const m = o.girl ? 24 : toySize(o).hw - 2; o.x = clamp(o.x, L.a + m, L.b - m);
  o.ty = roomRestY(L, o.x, o.y);
  if (!o.girl) R.cheerT = 1.1;
  saveRoom();
}
function roomDown(p) { R.kb = false; R.cursor = { x: p.x, y: p.y }; const o = roomHit(p.x, p.y); if (o) roomGrab(o, p.x, p.y, false); else if (boxHit(p.x, p.y)) openToyBox(); }
function roomMove(p) {
  if (!R.drag || R.drag.kb) return;
  const d = R.drag; d.o.x = p.x + d.offx; d.o.y = p.y + d.offy;
  if (Math.hypot(p.x - d.sx, p.y - d.sy) > 6) d.moved = true;
}
function roomUp() { if (R.drag && !R.drag.kb) roomDrop(); }
// keyboard / gamepad: a little hand moves around; the action key picks up, drops, or presses a button
function roomAction() {
  if (!R.kb) { R.kb = true; R.cursor = { x: viewW / 2, y: 330 }; audio.play('select'); return; }
  if (R.drag) { R.drag.moved = true; roomDrop(); audio.play('pop'); return; }
  const c = R.cursor;
  for (let i = G.buttons.length - 1; i >= 0; i--) { const b = G.buttons[i]; if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) { activate(b); return; } }
  const o = roomHit(c.x, c.y);
  if (o) { roomGrab(o, c.x, c.y, true); R.drag.offx = 0; R.drag.offy = o.girl ? 50 : toySize(o).up - 2; }
  else if (boxHit(c.x, c.y)) openToyBox();
}

/* ---------- the toy box: Cues hides in it ---------- */
// R.box.st: hide (the lid moves, she looks out), open (she pops up and says her name), shut (she has jumped out), still; R.box.t: seconds since then
const LID_ROUND = 4.2, LID_JUMP = 1.9;
// how the lid moves while she hides, over and over: it rattles, lifts for her to look left and right, and falls shut
function lidMove() {
  const B = R.box, n = Math.floor(B.t / LID_ROUND), u = B.t - n * LID_ROUND;
  if (B.st !== 'hide' || B.t < 0) return { up: 0, tilt: 0 };
  if (u < 1) { const s = Math.sin(u * TAU * 2); return { up: Math.abs(s) * 11, tilt: s * 0.05 }; }
  if (u >= 3.02) return { up: u < 3.2 ? Math.sin((u - 3.02) / 0.18 * Math.PI) * 4 : 0, tilt: 0 };
  const e = clamp((u - 1.25) / 0.25, 0, 1), k = u < 2.9 ? e * e * (3 - 2 * e) : 1 - Math.pow((u - 2.9) / 0.12, 2), v = clamp((u - 1.5) / 1.4, 0, 1);
  return { up: k * (32 + Math.sin(v * TAU * 2) * 1.5), tilt: k * 0.07 * (n % 2 ? -1 : 1), look: clamp(Math.sin(v * TAU) * -1.6, -1, 1), blink: v > 0.45 && v < 0.54 };
}
function boxHit(x, y) {   // the toy box can be opened, and the point is on it, on its lid or on her
  const B = R.box, b = roomLayout(viewW).box;
  return (B.st === 'hide' || B.st === 'open') && x >= b.x0 - 12 && x <= b.x1 + 12 && y >= b.top - (B.st === 'open' ? 96 : 50) && y <= b.front + 8;
}
function openToyBox() {
  const B = R.box, b = roomLayout(viewW).box;
  if (B.st === 'open') { B.t = Math.max(B.t, LID_JUMP - 0.15); return; }   // tapped again: out she jumps
  let n = 0;   // whoever stood on the lid hops down beside the box (0.61 s in the air)
  for (const o of roomFolk()) if (!o.held && o.ty === b.top && o.x > b.x0 && o.x < b.x1) { o.ty = 540; o.vy = -420; o.vx = (b.x0 - 34 - 44 * n++ - o.x) / 0.61; }
  const o = { id: 'cues', x: (b.x0 + b.x1) / 2, y: b.top + 70, ty: b.top, vy: 0, hop: 0, inBox: true, z: 1.2 };
  R.toys.push(o); R.box = { st: 'open', t: 0, o };
  if (!R.preview) { roomSet('cues', true); saveRoom(); }
  audio.play('spring');
}
function updateToyBox(dt) {
  const B = R.box; if (B.st === 'still') return;
  B.t += dt;
  if (B.st === 'hide') {   // knocks with the lid, only the first few times
    if (B.t < 0) return;
    const n = Math.floor(B.t / LID_ROUND), u = B.t - n * LID_ROUND, beat = n * 5 + (u < 1 ? Math.floor(u * 4) : u < 3.02 ? 3 : 4);
    if (beat !== B.beat) { B.beat = beat; if (n < 3) audio.play('knock', beat % 5 === 4); }
  } else if (B.st === 'open') {   // up like a jack-in-the-box, a wave, a little crouch and a jump
    const o = B.o, b = roomLayout(viewW).box, s = Math.max(0, B.t - 0.05), k = 1 - Math.exp(-7 * s) * Math.cos(14 * s), c = clamp((B.t - LID_JUMP) / 0.15 + 1, 0, 1);
    o.x = (b.x0 + b.x1) / 2; o.ty = b.top; o.y = b.top + 12 + 58 * (1 - k) + Math.sin(c * Math.PI) * 9;
    if (!B.said && B.t > 0.2) {
      B.said = true; R.bubble = { o, txt: PLUSHIES.cues.says, t: 2.9 }; R.cheerT = 2.6; audio.play('plushie');
      for (const k of [-1, 1]) { burst(o.x + k * 52, b.top - 46, 'sparkle', 6, '#fff3a0'); burst(o.x + k * 52, b.top - 46, 'heart', 4, '#ff8fb8'); for (const col of ['#ffe46b', '#9fd4ff', '#ff8fb8', '#a8eab8']) burst(o.x + k * 56, b.top - 60, 'confetti', 3, col); }
    }
    if (B.t >= LID_JUMP) { o.inBox = false; o.y = b.top - 1; o.vy = -480; B.st = 'shut'; B.t = 0; audio.play('jump'); }
  } else if (!B.thud && B.t > 0.18) { B.thud = true; audio.play('knock', true);
  } else if (B.t > 0.7) { B.st = 'still'; saveRoom(); }   // everyone has landed
}
function updateRoom(dt) {
  const span = roomSpan();
  if (R.span && (R.span[0] !== span[0] || R.span[1] !== span[1])) {   // the screen changed size or turned: keep things in proportion
    const [a, b] = R.span, k = (span[1] - span[0]) / (b - a); for (const o of R.toys.concat([R.girl])) o.x = span[0] + (o.x - a) * k; R.span = span;
    const L = roomLayout(viewW); for (const o of R.toys.concat([R.girl])) { o.ty = roomRestY(L, o.x, o.ty); }
  }
  const up = keyState.ArrowUp || keyState.KeyW, mv = (input.right ? 1 : 0) - (input.left ? 1 : 0), mvy = (input.down ? 1 : 0) - (up ? 1 : 0);
  if ((mv || mvy) && !R.kb) { R.kb = true; R.cursor = { x: viewW / 2, y: 330 }; }
  if (mv || mvy) { R.cursor.x = clamp(R.cursor.x + mv * 380 * dt, SAFE.l + 8, viewW - SAFE.r - 8); R.cursor.y = clamp(R.cursor.y + mvy * 380 * dt, 8, VIEW_H - SAFE.b - 8); }
  if (R.drag && R.drag.kb) { const o = R.drag.o; o.x = R.cursor.x + R.drag.offx; o.y = R.cursor.y + R.drag.offy; }
  updateToyBox(dt);
  for (const o of roomFolk()) {
    o.hop = Math.max(0, o.hop - dt); if (o.z) o.z = Math.max(1, o.z - dt * 0.4);
    if (o.held) continue;
    if (o.y < o.ty || o.vy < 0) {
      o.vy += 1800 * dt; o.y += o.vy * dt; if (o.vx) o.x += o.vx * dt;
      if (o.y >= o.ty) { o.y = o.ty; o.vx = 0; if (o.vy > 260) { o.vy = -o.vy * 0.28; audio.play('pop'); burst(o.x, o.y, 'dust', 4, '#ffffff'); } else o.vy = 0; }
    } else o.y = o.ty;
  }
  R.cheerT -= dt; if (R.bubble) { R.bubble.t -= dt; if (R.bubble.t <= 0) R.bubble = null; }
  updateParticles(dt);
}

/* ---------- drawing ---------- */
function roomWallpaper(c, W, H, style) {
  const bg = ['#ffe3ee', '#fff1f6', '#ebe6ff', '#fff0f4', '#d6f0ff'][style];
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  if (style === 0) { c.fillStyle = '#ffd1e2'; for (let x = 0; x < W; x += 52) c.fillRect(x, 0, 26, H); }
  else if (style === 1) { c.fillStyle = '#ffc4da'; for (let y = 24, r = 0; y < H; y += 46, r++) for (let x = (r % 2) * 26 + 12; x < W; x += 52) { circ(c, x, y, 6); c.fill(); } }
  else if (style === 2) { for (let y = 26, r = 0; y < H; y += 54, r++) for (let x = (r % 2) * 30 + 16; x < W; x += 60) { starPath(c, x, y, 7, 3.2, 0); c.fillStyle = r % 2 ? '#fff6b0' : '#ffffff'; c.fill(); } }
  else if (style === 3) { c.fillStyle = '#ffb3c8'; for (let y = 26, r = 0; y < H; y += 50, r++) for (let x = (r % 2) * 28 + 14; x < W; x += 56) { heartPath(c, x, y, 6); c.fill(); } }
  else { c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { cloudShape(c, (i * 173) % (W + 100) - 20, 40 + (i * 97) % 300, 0.55); c.fill(); } }
}
function drawRoomWindow(c, L, night, t) {
  const { x0, x1, y0, y1 } = L.win, w = x1 - x0;
  c.save();
  rr(c, x0, y0, w, y1 - y0, 20); c.clip();
  const g = c.createLinearGradient(0, y0, 0, y1);
  if (night) { g.addColorStop(0, '#2a2f6e'); g.addColorStop(1, '#6a5aa8'); } else { g.addColorStop(0, '#8fd6ff'); g.addColorStop(1, '#dff5ff'); }
  c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0);
  if (night) {
    circ(c, x0 + w * 0.7, y0 + 44, 18); fillStroke(c, '#fff6c8', '#f2d98a', 2); kface(c, x0 + w * 0.7, y0 + 46, 1.3, { closed: true, ink: '#a08a4a' });
    for (let i = 0; i < 9; i++) { const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2 + i * 2.1)); c.fillStyle = 'rgba(255,250,220,' + a.toFixed(2) + ')'; circ(c, x0 + 12 + (i * 37) % (w - 24), y0 + 18 + (i * 53) % 120, 1.6); c.fill(); }
  } else {
    circ(c, x0 + w * 0.72, y0 + 42, 17); fillStroke(c, '#ffe46b', '#ffb83a', 2);
    c.fillStyle = '#ffffff'; cloudShape(c, x0 + 40 + Math.sin(t * 0.3) * 8, y0 + 110, 0.5); c.fill();
  }
  c.restore();
  rr(c, x0, y0, w, y1 - y0, 20); c.lineWidth = 8; c.strokeStyle = '#ffffff'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#d9a8c4'; c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + w / 2, y0); c.lineTo(x0 + w / 2, y1); c.moveTo(x0, (y0 + y1) / 2); c.lineTo(x1, (y0 + y1) / 2); c.stroke();
  // curtains
  for (const k of [-1, 1]) {
    const cx = k < 0 ? x0 - 6 : x1 + 6;
    c.beginPath(); c.moveTo(cx, y0 - 14); c.quadraticCurveTo(cx + k * 30, y0 + 40, cx + k * 4, y1 + 6); c.lineTo(cx - k * 26, y1 + 6); c.quadraticCurveTo(cx - k * 6, (y0 + y1) / 2, cx - k * 30, y0 - 14); c.closePath();
    fillStroke(c, '#ff9fc6', '#d9578a', 2);
    rr(c, cx - k * 22 - 5, (y0 + y1) / 2 + 10, 10, 5, 2.5); fillStroke(c, '#ffe46b', '#c49a1a', 1);
  }
  rr(c, x0 - 16, y0 - 20, w + 32, 7, 3.5); fillStroke(c, '#e7ae73', '#9a6a3a', 1.4);
  rr(c, x0 - 10, y1 + 4, w + 20, 10, 4); fillStroke(c, '#fff6fb', '#d9a8c4', 1.6);
}
function drawRoomFurniture(c, L, W, t, night, rug) {
  // wall frames with the five levels
  const frames = [[L.a + 70, 108], [L.a + 148, 92], [L.a + 226, 112], [L.b - 236, 92], [L.b - 120, 104]];
  frames.forEach(([fx, fy], i) => { c.save(); c.translate(fx, fy); circ(c, 0, 0, 30); fillStroke(c, '#ffffff', '#e7ae73', 5); c.scale(0.5, 0.5); drawMapStop(c, i + 1, t, true); c.restore(); });
  // fairy lights along the top
  c.strokeStyle = '#9a8a9a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 18); for (let x = 0; x <= W; x += 60) c.quadraticCurveTo(x + 30, 34, x + 60, 18); c.stroke();
  const bulbs = ['#ff8fb8', '#ffe46b', '#9fd4ff', '#a8eab8'];
  for (let x = 30, i = 0; x < W; x += 60, i++) {
    if (night) { const gl = c.createRadialGradient(x, 30, 1, x, 30, 18); gl.addColorStop(0, 'rgba(255,240,200,0.8)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gl; c.fillRect(x - 18, 12, 36, 36); }
    ell(c, x, 30, 4, 5.5); c.fillStyle = bulbs[i % 4]; c.fill();
  }
  // shelves
  for (const sh of [L.shelf1, L.shelf2]) {
    rr(c, sh.x0, sh.y, sh.x1 - sh.x0, 12, 4); fillStroke(c, '#f2c48a', '#b8803a', 2);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(sh.x0 + 6, sh.y + 2, sh.x1 - sh.x0 - 12, 2);
    for (const bx of [sh.x0 + 24, sh.x1 - 24]) { c.beginPath(); c.moveTo(bx - 6, sh.y + 12); c.lineTo(bx + 6, sh.y + 12); c.lineTo(bx, sh.y + 28); c.closePath(); fillStroke(c, '#e7ae73', '#9a6a3a', 1.2); }
  }
  // floor and baseboard
  const fg = c.createLinearGradient(0, 380, 0, VIEW_H); fg.addColorStop(0, '#e3b98e'); fg.addColorStop(1, '#f2d1ac');
  c.fillStyle = fg; c.fillRect(0, 380, W, VIEW_H - 380);
  c.strokeStyle = 'rgba(160,100,60,0.3)'; c.lineWidth = 1.5; c.beginPath(); for (let y = 404; y < VIEW_H; y += 30) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
  c.fillStyle = '#ffffff'; c.fillRect(0, 372, W, 10); c.fillStyle = '#e8d0dc'; c.fillRect(0, 380, W, 3);
  // the rug
  c.save(); c.translate((L.a + L.b) / 2, 486); c.scale(1, 0.32);
  const rugCols = [['#ffc4dc', '#ff9fc6', '#ffffff'], ['#ffd6a8', '#ffb3cf', '#bfe6ff'], ['#9fb8f0', '#7a92e0', '#fff1a0'], ['#c9f0dc', '#ffffff', '#86dcb4']][rug];
  circ(c, 0, 0, 200); c.fillStyle = rugCols[0]; c.fill(); c.lineWidth = 10; c.strokeStyle = rugCols[1]; c.stroke();
  if (rug === 0) { c.fillStyle = rugCols[2]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; heartPath(c, Math.cos(a) * 140, Math.sin(a) * 140, 16); c.fill(); } }
  else if (rug === 1) { ['#ff9fb8', '#ffc98a', '#fff1a0', '#a8eab8', '#9fd4ff'].forEach((col, i) => { circ(c, 0, 0, 160 - i * 30); c.lineWidth = 14; c.strokeStyle = col; c.stroke(); }); }
  else if (rug === 2) { c.fillStyle = rugCols[2]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; starPath(c, Math.cos(a) * 130, Math.sin(a) * 130, 22, 10, 0); c.fill(); } starPath(c, 0, 0, 40, 18, 0); c.fill(); }
  else { c.save(); circ(c, 0, 0, 195); c.clip(); c.fillStyle = rugCols[2]; for (let x = -200; x < 200; x += 50) for (let y = -200; y < 200; y += 50) if (((x + y) / 50) % 2 === 0) c.fillRect(x, y, 50, 50); c.restore(); }
  c.restore();
  // the bed
  const b = L.bed;
  rr(c, b.x0, b.top - 110, 36, 200, 12); fillStroke(c, '#f2c48a', '#b8803a', 2.2);
  heartPath(c, b.x0 + 18, b.top - 78, 9); c.fillStyle = '#ff8fb8'; c.fill();
  rr(c, b.x0 + 14, b.top - 10, b.x1 - b.x0 - 14, 70, 12); fillStroke(c, '#ffffff', '#d9a8c4', 2);
  rr(c, b.x0 + 70, b.top - 6, b.x1 - b.x0 - 70, b.front - b.top - 10, 14); fillStroke(c, '#ffb3cf', '#d9578a', 2.2);
  c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { heartPath(c, b.x0 + 96 + (i % 3) * 64, b.top + 22 + Math.floor(i / 3) * 34, 7); c.fill(); }
  ell(c, b.x0 + 62, b.top - 4, 26, 14); fillStroke(c, '#ffffff', '#d9a8c4', 2);
  rr(c, b.x1 - 10, b.top - 40, 24, b.front - b.top + 40, 10); fillStroke(c, '#f2c48a', '#b8803a', 2.2);
  for (const lx of [b.x0 + 18, b.x1 + 2]) { rr(c, lx - 6, b.front - 4, 12, 12, 3); fillStroke(c, '#e7ae73', '#9a6a3a', 1.4); }
  // bean bag
  const bg = L.bag;
  c.beginPath(); c.moveTo(bg.x - bg.w / 2, bg.front); c.quadraticCurveTo(bg.x - bg.w / 2 - 10, bg.top - 4, bg.x - 10, bg.top - 10); c.quadraticCurveTo(bg.x + bg.w / 2 + 6, bg.top - 12, bg.x + bg.w / 2, bg.front); c.closePath();
  fillStroke(c, '#c9b0ff', '#7a62c8', 2.2);
  c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, bg.x - 22, bg.top + 6, 20, 7, -0.3); c.fill();
  kface(c, bg.x, bg.front - 22, 1.1, { closed: true, ink: '#5a3a9a' });
  // lamp and plant
  const lx = L.b - 24;
  rr(c, lx - 2, 300, 4, 108, 2); fillStroke(c, '#c49a7a', '#8a6a4a', 1);
  if (night) { const gl = c.createRadialGradient(lx, 300, 4, lx, 300, 110); gl.addColorStop(0, 'rgba(255,230,160,0.55)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = gl; c.fillRect(lx - 110, 190, 220, 220); }
  c.beginPath(); c.moveTo(lx - 20, 304); c.lineTo(lx + 20, 304); c.lineTo(lx + 12, 276); c.lineTo(lx - 12, 276); c.closePath(); fillStroke(c, night ? '#fff1a0' : '#ffd6e6', '#c49a7a', 1.6);
  DECOR.plant(c, L.a + 318, 436, t, 0.9);
}
// the toy box, with its lid shut, lifted by Cues, or standing open behind her. lit: the keyboard's heart is on it
function drawToyBox(c, b, t, lit) {
  const B = R.box, w = b.x1 - b.x0, cx = (b.x0 + b.x1) / 2, ol = '#3a8fc4', m = lidMove();
  const open = B.st === 'open' ? Math.min(1, B.t / 0.16) : B.st === 'shut' ? Math.max(0, 1 - B.t / 0.18) : 0;
  if (lit) { rr(c, b.x0 - 9, b.top - 11, w + 18, b.front - b.top + 16, 13); c.fillStyle = 'rgba(255,250,210,0.95)'; c.fill(); }
  if (open) {
    const h = 12 + 42 * open;
    rr(c, b.x0 - 4, b.top + 2 - h, w + 8, h, 7); fillStroke(c, '#c9ecff', ol, 2);
    rr(c, b.x0 + 3, b.top + 9 - h, w - 6, h - 6, 5); c.fillStyle = '#8accf2'; c.fill();
    c.fillStyle = '#2f77a8'; c.fillRect(b.x0 + 2, b.top - 4, w - 4, 12);
    if (B.st === 'open') {
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.02 + 0.12 * i), r = 58 + (i * 7) % 5 * 5; drawSparkle(c, cx + Math.cos(a) * r, b.top - 34 + Math.sin(a) * r * 0.8, (5 + (i * 3) % 4) * (0.7 + 0.3 * Math.sin(t * 7 + i * 2)) * open, i % 2 ? '#fff7b0' : '#ffd0e4'); }
      c.save(); c.beginPath(); c.rect(b.x0 - 60, b.top - 200, w + 120, 202); c.rect(b.x0 + 2, b.top, w - 4, b.front - b.top - 2); c.clip(); drawCues(c, B.o, t); c.restore();
    }
  } else if (m.up > 5) {   // the dark gap under the lid, and her in it
    const y = b.top - m.up, under = (x0, x1, y1) => { c.beginPath(); c.moveTo(x0, y + m.tilt * (x0 - cx)); c.lineTo(x1, y + m.tilt * (x1 - cx)); c.lineTo(x1, y1); c.lineTo(x0, y1); c.closePath(); };
    under(b.x0 + 3, b.x1 - 3, b.top + 4); c.fillStyle = '#2f77a8'; c.fill();
    c.save(); under(b.x0 - 30, b.x1 + 30, b.front - 4); c.clip();
    c.translate(cx, b.top + 21 - m.up); cuesPigtails(c, 28, -3, 'hang', 0.55 + 0.45 * clamp((m.up - 14) / 14, 0, 1)); cuesHead(c, 28, m); cuesBobbles(c, 28, -3); c.restore();
  }
  rr(c, b.x0, b.top, w, b.front - b.top, 8); fillStroke(c, '#9fdcff', ol, 2.2);
  if (!open) { c.save(); c.translate(cx, b.top - m.up); c.rotate(m.tilt); rr(c, -w / 2 - 4, -6, w + 8, 12, 5); fillStroke(c, '#c9ecff', ol, 2); c.restore(); }
  c.fillStyle = '#ff8fb8'; starPath(c, cx, (b.top + b.front) / 2 + 4, 12, 5.5, 0); c.fill();
  if (m.up > 20) [[-40, -58, '#fff7b0'], [42, -54, '#ffd0e4'], [4, -66, '#fff7b0']].forEach(([x, y, col], i) => drawSparkle(c, cx + x, b.top + y, 5 + 2.5 * Math.sin(t * 7 + i * 2), col));
}
// Cues out of the box, or standing in it: big shiny eyes and a wave while she says her name
function drawCues(c, o, t) {
  const z = o.z || 1, says = R.bubble && R.bubble.o === o, px = o.held ? CUES.held : CUES.px * z;
  drawPlushie(c, says ? (Math.floor(t * 5) % 2 ? 'cuesHi' : 'cuesHi2') : 'cues', o.x, o.y - CUES.up * z, px);
}
// the little house on the map
function drawRoomIcon(c, open, t) {
  c.lineJoin = 'round';
  rr(c, -34, -16, 68, 52, 8); fillStroke(c, '#ffe0ec', '#c4527e', 2.2);
  c.beginPath(); c.moveTo(-44, -12); c.lineTo(0, -46); c.lineTo(44, -12); c.closePath(); fillStroke(c, '#ff8fb8', '#c4527e', 2.2);
  heartPath(c, 0, -22, 7); fillStroke(c, '#ffffff', '#c4527e', 1.2);
  rr(c, -10, 8, 20, 28, 9); fillStroke(c, '#ffb3cf', '#c4527e', 1.6);
  for (const wx of [-22, 22]) { rr(c, wx - 7, 0, 14, 12, 4); fillStroke(c, open ? '#fff3a0' : '#d7f3ff', '#c4527e', 1.4); }
  if (open) for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * 1.57; drawSparkle(c, Math.cos(a) * 52, -6 + Math.sin(a) * 34, 4 + Math.sin(t * 5 + i) * 2, '#fff7b0'); }
  else { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-46, -48, 92, 86); drawLock(c, 0, 8); }
}
function drawRoom(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const W = viewW, sr = save.room || {}, night = !!sr.night, L = roomLayout(W), t = G.t;
  roomWallpaper(c, W, 380, (sr.wall || 0) % ROOM_WALLS);
  drawRoomWindow(c, L, night, t);
  drawRoomFurniture(c, L, W, t, night, (sr.rug || 0) % ROOM_RUGS);
  // everyone, back to front; what the heart points at glows
  const hover = R.kb && !R.drag ? roomHit(R.cursor.x, R.cursor.y) : null, onBox = R.kb && !R.drag && !hover && boxHit(R.cursor.x, R.cursor.y);
  const all = roomFolk().concat([{ box: true, ty: L.box.top - 0.5 }]).sort((a, b) => (a.held ? 1 : 0) - (b.held ? 1 : 0) || a.ty - b.ty), lid = lidMove();
  for (const o of all) {
    if (o.box) { drawToyBox(c, L.box, t, onBox); continue; }
    const ride = lid.up && !o.held && o.ty === L.box.top && o.x > L.box.x0 && o.x < L.box.x1 && o.y >= o.ty ? lid.tilt * (o.x - (L.box.x0 + L.box.x1) / 2) - lid.up : 0;   // standing on the lid
    c.save(); c.translate(0, ride);
    const S = toySize(o), hop = o.hop > 0 ? Math.sin((1 - o.hop / 0.45) * Math.PI) * 20 : 0, lifted = o.held || o.y < o.ty - 2;
    if (!o.held) { c.fillStyle = 'rgba(90,50,40,0.14)'; ell(c, o.x, o.ty + 1, o.girl ? 26 : S.sh, 4); c.fill(); }
    if (o === hover) {
      const hh = o.girl ? 64 : S.glow, gl = c.createRadialGradient(o.x, o.y - hh, 4, o.x, o.y - hh, hh + 14);
      gl.addColorStop(0, 'rgba(255,250,210,0.9)'); gl.addColorStop(1, 'rgba(255,250,210,0)');
      c.fillStyle = gl; c.fillRect(o.x - hh - 14, o.y - 2 * hh - 14, 2 * hh + 28, 2 * hh + 28);
    }
    if (o.girl) {
      const pose = o.held ? 'fall' : R.cheerT > 0 ? 'cheer' : lifted ? 'jump' : 'win';
      drawHero(c, o.x, o.y + 1 - hop, 1.9, { pose, face: o.held ? 'wow' : 'happy', t, facing: 1 });
    } else {
      if (o.held) { c.translate(o.x, o.y - S.up); c.rotate(Math.sin(t * 8) * 0.08); c.translate(-o.x, -(o.y - S.up)); }
      if (o.id === 'cues') { c.translate(0, -hop); drawCues(c, o, t); } else drawPlushie(c, o.id, o.x, o.y - S.up - hop, o.held ? S.held : S.px);
    }
    c.restore();
  }
  if (night) { c.fillStyle = 'rgba(40,30,90,0.28)'; c.fillRect(0, 0, W, VIEW_H); }
  drawParticles(c);
  if (R.bubble) { const o = R.bubble.o; drawBubble(c, o.x, o.y - (o.girl ? 128 : toySize(o).talk * (o.z || 1)), R.bubble.txt); }
  // the little hand for keyboard and gamepad
  if (R.kb) { const pz = 1 + Math.sin(t * 6) * 0.08; c.save(); c.translate(R.cursor.x, R.cursor.y); c.scale(pz, pz); heartPath(c, 0, 0, 12); fillStroke(c, R.drag ? '#ff5f95' : '#ffffff', '#c4527e', 2.4); c.restore(); }
  // buttons
  const bw = Math.min(124, (L.b - L.a - 150) / 4 - 8), by = 10;
  const list = [
    { x: L.a + 12, y: by, w: 96, h: 42, label: 'Back', act: leaveRoom, size: 18 },
    { x: L.b - 4 * (bw + 8) - 4, y: by, w: bw, h: 42, label: 'Wallpaper', act: () => roomSet('wall', ((save.room && save.room.wall) || 0) + 1), size: 16 },
    { x: L.b - 3 * (bw + 8) - 4, y: by, w: bw, h: 42, label: 'Rug', act: () => roomSet('rug', ((save.room && save.room.rug) || 0) + 1), size: 16 },
    { x: L.b - 2 * (bw + 8) - 4, y: by, w: bw, h: 42, label: night ? 'Day' : 'Night', act: () => roomSet('night', !night), size: 16 },
    { x: L.b - (bw + 8) - 4, y: by, w: bw, h: 42, label: 'Tidy up', act: roomTidy, size: 16 }
  ];
  G.sel = R.kb ? list.findIndex(b => R.cursor.x >= b.x && R.cursor.x <= b.x + b.w && R.cursor.y >= b.y && R.cursor.y <= b.y + b.h) : -1;
  G.buttons = list; list.forEach((b, i) => button(c, b, i));
  if (R.kb) {
    const hint = R.drag ? 'Arrows: carry it  ·  Space: put it down' : hover ? 'Space: pick up ' + (hover.girl ? 'the girl' : PLUSHIES[hover.id].name) : onBox ? 'Space: open the toy box' : 'Arrows: move the heart  ·  Space on a plushie: pick it up';
    c.font = '700 15px ' + FONT; const hw = c.measureText(hint).width / 2 + 18;
    rr(c, W / 2 - hw, VIEW_H - 62 - SAFE.b, hw * 2, 30, 15); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill();
    text(c, hint, W / 2, VIEW_H - 47 - SAFE.b, 15, '#c4327a', { ol: false, w: 700 });
  }
  text(c, R.preview ? 'Plushie room (a peek: it opens for real with all 20 plushies)' : 'My plushie room', W / 2, VIEW_H - 16 - SAFE.b, 15, '#7a2a4a', { ol: 'rgba(255,255,255,0.85)', olw: 5, w: 600 });
}
