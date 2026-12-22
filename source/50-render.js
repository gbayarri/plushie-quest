/* ================= RENDER: world ================= */
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
let viewW = 960, scale = 1;
const SAFE = { l: 0, r: 0, t: 0, b: 0 };   // phones: the notch and home-bar margins (logical px); the picture fills them, the HUD and buttons stay inside

function text(c, s, x, y, size, col, o) {
  o = o || {};
  c.font = (o.w || 700) + ' ' + size + 'px ' + FONT; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.ol !== false) { c.lineJoin = 'round'; c.lineWidth = o.olw || Math.max(3, size * 0.22); c.strokeStyle = o.ol || '#fff'; c.strokeText(s, x, y); }
  c.fillStyle = col; c.fillText(s, x, y);
}
function drawWater(c, w, x0, x1, t) {
  const top = w.waterY, wc = (G.th && G.th.water) || ['rgba(110,215,245,0.92)', 'rgba(40,140,205,0.97)'];
  const g = c.createLinearGradient(0, top, 0, w.pxH);
  g.addColorStop(0, wc[0]); g.addColorStop(1, wc[1]);
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x0, w.pxH);
  for (let x = x0; x <= x1; x += 8) c.lineTo(x, top + Math.sin(x * 0.05 + t * 3) * 3);
  c.lineTo(x1, top + Math.sin(x1 * 0.05 + t * 3) * 3); c.lineTo(x1, w.pxH); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath();
  for (let x = x0; x <= x1; x += 8) { const y = top + Math.sin(x * 0.05 + t * 3) * 3; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
  c.stroke();
  if (G.th && G.th.foam) {
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(150,180,240,0.8)'; c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let x = x0 + 6; x < x1 - 4; x += 13) { const r = 4 + ((x * 7) % 5), y = top + Math.sin(x * 0.05 + t * 3) * 3 - 1; circ(c, x, y, r); c.fill(); c.stroke(); }
  }
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
  for (let x = x0 + 14; x < x1 - 10; x += 46) { const y = top + 18 + Math.sin(x + t * 2) * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y); c.stroke(); }
}
function playerLook() {
  const P = G.P; let pose = 'idle', face = 'happy';
  if (P.faintT > 0) { pose = 'faint'; face = 'faint'; }
  else if (P.sinkT > 0) { pose = 'hurt'; face = 'wow'; }
  else if (P.hurtT > 0) { pose = 'hurt'; face = 'hurt'; }
  else if (!P.onGround) pose = P.vy < 0 || P.hop ? 'jump' : 'fall';   // walking off a ledge: 'fall'
  else if (Math.abs(P.vx) > 12) pose = 'run';
  else if (P.scared) pose = 'scared';
  else if (P.idleT > 1.5) pose = 'win';
  if (P.scared && face === 'happy') face = 'scared';
  else if (P.joyT > 0 && face === 'happy') face = 'wow';
  if (G.state === 'clear') { if (G.clearT > 1.2) { pose = 'win'; face = 'happy'; } else { pose = 'run'; face = 'happy'; } }
  if (G.overlay) face = 'wow';
  return { pose, face };
}
function drawBubble(c, x, y, s) {
  c.font = '700 15px ' + FONT;
  const w = c.measureText(s).width + 20, h = 28;
  rr(c, x - w / 2, y - h, w, h, 12); fillStroke(c, '#ffffff', '#c4527e', 2);
  c.beginPath(); c.moveTo(x - 6, y - 1); c.lineTo(x, y + 8); c.lineTo(x + 6, y - 1); c.closePath(); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = '#c4527e'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y + 8); c.lineTo(x + 6, y); c.stroke();
  c.fillStyle = '#c4527e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y - h / 2 + 1);
}
function drawParticles(c) {
  for (const p of G.particles) {
    const a = clamp(p.life / (p.max || 1), 0, 1);
    c.globalAlpha = p.kind === 'confetti' ? 1 : a;
    if (p.kind === 'sparkle') drawSparkle(c, p.x, p.y, p.size * (0.5 + a), p.col);
    else if (p.kind === 'heart') { heartPath(c, p.x, p.y, p.size * 1.2); c.fillStyle = p.col; c.fill(); }
    else if (p.kind === 'bubble') { circ(c, p.x, p.y, p.size); fillStroke(c, 'rgba(255,255,255,0.35)', '#8fcff0', 1.5); }
    else if (p.kind === 'confetti') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
    else if (p.kind === 'splash') { circ(c, p.x, p.y, p.size * 0.8); c.fillStyle = p.col; c.fill(); }
    else if (p.kind === 'dust') { circ(c, p.x, p.y, p.size * (1.6 - a)); c.fillStyle = p.col; c.fill(); }
    else if (p.kind === 'star') { starPath(c, p.x, p.y, p.size * 1.4, p.size * 0.6, p.rot); c.fillStyle = p.col; c.fill(); }
    else if (p.kind === 'text') text(c, p.txt, p.x, p.y, 18, p.col);
    else if (p.kind === 'helmet') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot * 2.2); c.scale(p.dir || 1, 1); c.translate(2, 24); helmetShape(c, G.t, false); c.restore(); }
  }
  c.globalAlpha = 1;
}
function renderWorld(c) {
  const w = G.w, P = G.P, t = G.t;
  const sh = G.shake > 0 ? (Math.random() - 0.5) * 10 * G.shake : 0;
  const camX = Math.round((G.camX + sh) * scale) / scale, camY = Math.round(G.camY * scale) / scale;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  drawBackground(c, viewW, VIEW_H, camX, camY, t, G.def.theme);
  c.translate(-camX, -camY);
  const vis = (x, m) => x > camX - (m || 120) && x < camX + viewW + (m || 120);
  for (const d of w.decor) if (vis(d.x, 220)) DECOR[d.kind](c, d.x, d.y, t, d.s, d.extra);
  for (const ch of w.checks) if (vis(ch.x)) G.th.check(c, ch, t);
  if (vis(w.goalX, 300)) G.th.goal(c, w.goalX, w.goalY, t);
  // tiles
  const x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(w.W - 1, Math.floor((camX + viewW) / T) + 1);
  const y0 = Math.max(0, Math.floor(camY / T)), y1 = Math.min(w.H - 1, Math.floor((camY + VIEW_H) / T));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * w.W + x, ty = w.tiles[i];
    if (!ty) continue;
    if (ty === TILE.GIFT) { drawGift(c, x * T, y * T, w.gifts.get(i), t); continue; }
    if (ty === TILE.MELT || ty === TILE.GATE) continue;
    const tc = tileCanvas(ty, w.masks[i], w.vars[i] & 3, G.def.theme);
    c.drawImage(tc, x * T, y * T, tc.width / tileScale, tc.height / tileScale);
  }
  for (const s of w.springs) if (vis(s.x)) G.th.spring(c, s.x, s.y, s.sq, t);
  for (const mt of w.melts) if (vis(mt.x)) { const k = mt.state === 'gone' ? 0 : mt.state === 'melting' ? 1 - mt.t / 0.8 * 0.55 : mt.form; drawMeltCloud(c, mt.x, mt.y, k, t, mt.state === 'melting' ? mt.t / 0.8 : 0); }
  for (const z of w.winds) drawWind(c, z, t, camX, viewW);
  for (const gt of w.gates) if (vis(gt.x * T)) drawGate(c, gt.x * T, gt.y0 * T, (gt.y1 - gt.y0 + 1) * T, gt.lift);
  for (const g of G.goo) if (vis(g.x)) drawGoo(c, g);
  for (const lf of w.leaves) if (vis(lf.x) && lf.y < w.pxH) { if (lf.kind === 'bubble') drawBubbleRaft(c, lf, t); else drawLeafRaft(c, lf); }
  for (const it of w.items) if (!it.taken && vis(it.x)) ITEM_DRAW[it.type](c, it.x, it.y + Math.sin(t * 3 + it.ph) * 3, 1, t + it.ph, it.v);
  for (const m of w.enemies) {
    if (m.hidden || !vis(m.x)) continue;
    if (w.foe === 'shroom') { drawShroomEnemy(c, m, P); continue; }
    if (w.foe === 'mucus') { drawMucusEnemy(c, m, P); continue; }
    if (w.foe === 'pigeon') { drawPigeonEnemy(c, m, P); continue; }
    if (!m.alive) { if (m.dead > 0) { c.globalAlpha = clamp(m.dead / 0.3, 0, 1); drawMussel(c, m.x + m.w / 2, m.y + m.h + 1, 1, { kind: m.kind, facing: m.dir, dead: true, squash: 1 - m.dead, t: m.t }); c.globalAlpha = 1; } continue; }
    const look = (P.x > m.x ? 1 : -1) * m.dir;
    if (m.kind === 'leap') drawMussel(c, m.x + m.w / 2, m.y + m.h, 1, { kind: 'leap', facing: 1, rot: Math.atan2(m.vy, Math.abs(m.vx) + 1) * (m.vx >= 0 ? 1 : 1), open: m.open, t: m.t, noFeet: true });
    else {
      drawMussel(c, m.x + m.w / 2, m.y + m.h + 1, 1, { kind: m.kind, facing: m.dir, open: m.open, t: m.t, walking: m.onGround && Math.abs(m.vx) > 1, look, squash: m.kind === 'hop' && m.onGround && m.timer < 0.2 ? 0.25 : 0, helmet: m.armor > 0 });
    }
  }
  for (const f of G.flyers) ITEM_DRAW[f.type](c, f.x, f.y, 0.9, t, f.v || 0);
  for (const s of G.spores) if (vis(s.x)) drawSpore(c, s, t);
  if (w.boss) drawBoss(c, w.boss, P, t, w);
  for (const k of G.inkBlobs) drawInkBlob(c, k, t);
  for (const d of w.drips) if (vis(d.x)) drawTapDrip(c, d, t);
  // player
  const look = playerLook();
  if (P.onGround && P.faintT <= 0) { c.fillStyle = 'rgba(120,70,40,0.18)'; ell(c, P.x + P.w / 2, P.y + P.h, 14, 3.5); c.fill(); }
  const blink = P.inv > 0 && P.faintT <= 0 && Math.floor(t * 18) % 2 === 0;
  drawHero(c, P.x + P.w / 2, P.y + P.h + 1, 1, { facing: P.facing, pose: look.pose, face: look.face, phase: P.runPh, t, squash: P.squash, capSquish: P.capSq, alpha: blink ? 0.4 : 1, turn: G.state === 'play' && P.faintT <= 0 && P.sinkT <= 0 ? P.turn : undefined });
  for (const [a, b] of w.pits) if (vis(a * T, viewW) || vis((b + 1) * T, viewW)) (G.th.sea === 'clouds' ? drawCloudSea : drawWater)(c, w, a * T, (b + 1) * T, t);
  for (const k of G.inkClouds) drawInkCloud(c, k, t);
  if (w.boss && w.boss.sayT > 0 && w.boss.say) drawBubble(c, w.boss.x, w.boss.y - 70, w.boss.say);
  drawParticles(c);
  if (P.sayT > 0 && P.faintT <= 0) drawBubble(c, P.x + P.w / 2, P.y - 16, P.say);
  c.setTransform(1, 0, 0, 1, 0, 0);
}

function drawShroomEnemy(c, m, P) {
  const bx = m.x + m.w / 2, by = m.y + m.h + 1;
  if (!m.alive) { if (m.dead > 0) { c.globalAlpha = clamp(m.dead / 0.3, 0, 1); drawShroom(c, bx, by, 1, { kind: m.kind, facing: m.dir, dead: true, t: m.t }); c.globalAlpha = 1; } return; }
  const look = (P.x > m.x ? 1 : -1) * m.dir;
  drawShroom(c, bx, by, 1, { kind: m.kind, facing: m.dir, t: m.t, walking: m.onGround && Math.abs(m.vx) > 1, look, squash: m.kind === 'hop' && m.onGround && m.timer < 0.2 ? 0.3 : 0, air: !m.onGround, puff: m.puff, after: m.after });
}

function drawMucusEnemy(c, m, P) {
  const bx = m.x + m.w / 2, by = m.y + m.h + 1;
  if (!m.alive) { if (m.dead > 0) { c.globalAlpha = clamp(m.dead / 0.3, 0, 1); drawMucus(c, bx, by, 1, { kind: m.kind, facing: m.dir, dead: true, t: m.t }); c.globalAlpha = 1; } return; }
  const look = (P.x > m.x ? 1 : -1) * m.dir;
  drawMucus(c, bx, by, 1, { kind: m.kind, facing: m.dir, t: m.t, look, squash: m.kind === 'wobble' && m.onGround && m.timer < 0.2 ? 0.3 : 0, air: !m.onGround });
}

function drawPigeonEnemy(c, m, P) {
  const bx = m.x + m.w / 2, by = m.y + m.h + 1;
  if (!m.alive) { if (m.dead > 0) { c.globalAlpha = clamp(m.dead / 0.6, 0, 1); drawPigeon(c, bx, by, 1, { kind: m.kind, facing: m.dir, flee: true, t: m.t }); c.globalAlpha = 1; } return; }
  const look = (P.x > m.x ? 1 : -1) * m.dir;
  drawPigeon(c, bx, by, 1, { kind: m.kind, facing: m.dir, t: m.t, walking: m.kind === 'strut' && m.onGround && Math.abs(m.vx) > 1, fly: m.kind === 'flap' || m.kind === 'thief' || (m.kind === 'dive' && m.state !== 'perch'), dive: m.kind === 'dive' && m.state === 'dive', carry: m.carry, look });
}

function drawBoss(c, b, P, t, w) {
  if (!b.started) { drawCuttle(c, b.x, w.waterY + 32, { mode: 'swim', t }); return; }
  const mode = b.state === 'warn' ? 'warn' : b.state === 'dizzy' || b.state === 'hit' ? 'dizzy' : b.state === 'happy' ? 'happy' : 'swim';
  drawCuttle(c, b.x, b.y, { mode, t, look: P.x + P.w / 2 > b.x ? 1 : -1, hurt: b.state === 'hit' && Math.floor(t * 20) % 2 === 0 });
}

/* ================= RENDER: HUD & screens ================= */
function pill(c, x, y, w, h) { rr(c, x, y, w, h, h / 2); fillStroke(c, 'rgba(255,255,255,0.88)', '#ff8fb3', 3); }
function drawHUD(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const P = G.P, def = G.def;
  const L = SAFE.l, RE = viewW - SAFE.r;   // the left and right edges, clear of a phone's notch
  // hearts
  pill(c, L + 12, 10, 124, 44);
  for (let i = 0; i < 3; i++) {
    heartPath(c, L + 38 + i * 36, 32, 12);
    if (i < P.hearts) fillStroke(c, '#ff5f95', '#c4326a', 2.4); else fillStroke(c, 'rgba(255,200,220,0.5)', '#e8a0bb', 2.2);
  }
  // plushie slots for this level (right), cute things and progress (middle)
  const sx = RE - 12 - 4 * 40 - 56;
  const avail = sx - 18 - 146 - L, cw = Math.min(300, avail), cx = L + 146 + (avail - cw) / 2, bw = cw - 150;
  pill(c, cx, 10, cw, 44);
  ITEM_DRAW.star(c, cx + 26, 32, 0.95, G.t);
  text(c, String(G.count), cx + 64, 33, 24, '#c4326a', { ol: false });
  const nextI = G.awarded, N = def.N;
  if (nextI < def.plush.length) {
    const prog = (G.count - nextI * N) / N, bx = cx + 96;
    rr(c, bx, 25, bw, 15, 7.5); fillStroke(c, '#ffe3ee', '#ffb3cc', 2);
    if (prog > 0) { rr(c, bx, 25, Math.max(15, bw * prog), 15, 7.5); c.fillStyle = '#ff7fab'; c.fill(); }
    text(c, (G.count - nextI * N) + '/' + N, bx + bw / 2, 33, 12, '#7a2a4a', { ol: 'rgba(255,255,255,0.9)', olw: 3 });
    drawPlushie(c, def.plush[nextI], cx + cw - 28, 31, 32, true);
  } else text(c, 'All plushies won!', cx + 96 + bw / 2 + 10, 33, 15, '#c4326a', { ol: false });
  pill(c, sx - 8, 10, 4 * 40 + 14, 44);
  for (let i = 0; i < def.plush.length; i++) {
    const won = G.won.includes(def.plush[i]);
    drawPlushie(c, def.plush[i], sx + 18 + i * 40, 32, won ? 36 : 30, !won);
  }
  // pause button
  rr(c, RE - 52, 10, 42, 44, 14); fillStroke(c, 'rgba(255,255,255,0.88)', '#ff8fb3', 3);
  c.fillStyle = '#ff6f9f'; rr(c, RE - 39, 22, 6, 20, 3); c.fill(); rr(c, RE - 29, 22, 6, 20, 3); c.fill();
  G.buttons = [{ x: RE - 60, y: 2, w: 58, h: 60, act: pauseGame, hidden: true }];   // a little bigger than drawn, for fingers
}
function panel(c, w, h, title) {
  const x = viewW / 2 - w / 2, y = VIEW_H / 2 - h / 2;
  c.fillStyle = 'rgba(255,170,200,0.45)'; c.fillRect(0, 0, viewW, VIEW_H);
  rr(c, x, y + 8, w, h, 28); c.fillStyle = '#e7648f'; c.fill();
  rr(c, x, y, w, h, 28); fillStroke(c, '#fff7fa', '#ff8fb3', 4);
  c.save(); rr(c, x + 8, y + 8, w - 16, h - 16, 22); c.setLineDash([6, 6]); c.strokeStyle = '#ffc2d6'; c.lineWidth = 2; c.stroke(); c.restore();
  if (title) text(c, title, viewW / 2, y + 44, 36, '#ff4f8f', { ol: '#fff', olw: 8 });
  return { x, y };
}
function button(c, b, i) {
  const sel = G.sel === i;
  rr(c, b.x, b.y + 5, b.w, b.h, b.h / 2); c.fillStyle = b.off ? '#d9c6cf' : '#d94e7f'; c.fill();
  rr(c, b.x, b.y + (sel ? 2 : 0), b.w, b.h, b.h / 2); fillStroke(c, b.off ? '#efe4e9' : (sel ? '#ff5f95' : '#ff7fab'), sel ? '#ffffff' : '#d94e7f', sel ? 4 : 2.5);
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + (sel ? 3 : 1), b.size || 22, b.off ? '#a08894' : '#ffffff', { ol: b.off ? false : '#c43a6c', olw: 5 });
}
function menuButtons(c, list) {
  G.buttons = list;
  G.sel = clamp(G.sel, 0, list.length - 1);
  list.forEach((b, i) => button(c, b, i));
}

function drawIntro(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const def = G.def, a = Math.min(1, G.introT * 4);
  c.globalAlpha = a;
  const { x, y } = panel(c, 520, 360, 'Level ' + def.n);
  text(c, def.name, viewW / 2, y + 88, 30, '#7a2a4a', { ol: false });
  text(c, 'Catch cute things. Every ' + def.N + ' wins a plushie!', viewW / 2, y + 128, 18, '#7a2a4a', { ol: false, w: 600 });
  def.plush.forEach((id, i) => { const px = viewW / 2 - 165 + i * 110; drawPlushie(c, id, px, y + 190, 62, !save.plushies.includes(id)); text(c, String((i + 1) * def.N), px, y + 238, 16, '#c4326a', { ol: false }); });
  G.th.introFoe(c, x + 60, y + 300, G.t);
  text(c, G.th.watch, viewW / 2 + 20, y + 284, 18, '#5b6fd6', { ol: false });
  if (G.introT > 0.6) {   // how to start (it also starts by itself after 30 seconds)
    c.globalAlpha = Math.min(1, (G.introT - 0.6) * 4);   // solid, gently breathing (a blink would be hard to read)
    text(c, touchUI() ? 'Tap anywhere to start' : 'Click or press any key to start', viewW / 2, y + 334, 21 + Math.sin(G.t * 4) * 0.8, '#ff4f8f', { ol: '#ffffff', olw: 6 });
  }
  c.globalAlpha = 1;
}
function drawAward(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const o = G.overlay, k = Math.min(1, o.t * 3), cx = viewW / 2, cy = VIEW_H / 2 + 10;
  c.fillStyle = 'rgba(255,160,200,' + (0.55 * k) + ')'; c.fillRect(0, 0, viewW, VIEW_H);
  c.save(); c.translate(cx, cy - 20); c.rotate(o.t * 0.6);
  for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.fillStyle = i % 2 ? 'rgba(255,255,255,0.55)' : 'rgba(255,240,160,0.55)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-40 * k, -360); c.lineTo(40 * k, -360); c.closePath(); c.fill(); }
  c.restore();
  const bounce = 1 + Math.sin(o.t * 7) * 0.04, sz = 190 * (0.3 + 0.7 * k) * bounce;
  drawPlushie(c, o.id, cx, cy - 20, sz);
  for (let i = 0; i < 6; i++) { const a = o.t * 2 + i * TAU / 6; drawSparkle(c, cx + Math.cos(a) * 130, cy - 20 + Math.sin(a) * 100, 8 + Math.sin(o.t * 8 + i) * 4, '#fffbe0'); }
  text(c, o.isNew ? 'New plushie!' : 'Plushie!', cx, 62, 46, '#ff4f8f', { ol: '#fff', olw: 10 });
  const pl = PLUSHIES[o.id];
  text(c, pl.name, cx, VIEW_H - 92 - SAFE.b, 30, '#7a2a4a', { ol: '#fff', olw: 8 });
  if (pl.note) text(c, pl.note, cx, VIEW_H - 58 - SAFE.b, 18, '#5b6fd6', { ol: '#fff', olw: 5 });
  drawHero(c, cx - 210, cy + 120, 2.4, { pose: 'cheer', face: 'wow', t: G.t, facing: 1 });
  if (o.t > 1) text(c, touchUI() ? 'Tap to go on' : 'Press jump to go on', cx, VIEW_H - 22 - SAFE.b, 16, '#ffffff', { ol: '#c4326a', olw: 4 });
}
function drawPause(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  // on phones and tablets the menu also switches tilt to run (two columns so it still fits a short screen)
  const tu = touchUI(), { x, y } = panel(c, tu ? 560 : 360, tu ? 322 : 380, 'Paused');
  const bx = viewW / 2 - 130, b = [
    { label: 'Resume', act: resumeGame },
    { label: 'Restart level', act: () => startLevel(G.li) },
    { label: 'Music: ' + (save.music ? 'on' : 'off'), act: () => audio.setMusic(!save.music) },
    { label: 'Sounds: ' + (save.sfx ? 'on' : 'off'), act: () => audio.setSfx(!save.sfx) },
    { label: 'Level map', act: openMap }
  ];
  if (tu) b.push({ label: 'Tilt to run: ' + (save.tilt ? 'on' : 'off'), act: toggleTilt });
  menuButtons(c, b.map((o, i) => tu ? Object.assign(o, { x: viewW / 2 - 258 + (i % 2) * 262, y: y + 84 + Math.floor(i / 2) * 76, w: 254, h: 60 })
    : Object.assign(o, { x: bx, y: y + 84 + i * 58, w: 260, h: 48 })));
}
function fmtTime(s) { const m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); }
function drawClear(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  if (G.clearT < 1.7) { G.buttons = []; return; }
  const def = G.def, w = G.w;
  const { x, y } = panel(c, 560, 450, 'Level clear!');
  text(c, def.name, viewW / 2, y + 84, 20, '#7a2a4a', { ol: false, w: 600 });
  ITEM_DRAW.star(c, viewW / 2 - 92, y + 128, 1.3, G.t);
  text(c, G.count + ' / ' + w.total, viewW / 2 + 10, y + 130, 34, '#c4326a', { ol: false });
  text(c, 'cute things', viewW / 2, y + 160, 15, '#7a2a4a', { ol: false, w: 500 });
  def.plush.forEach((id, i) => { const px = viewW / 2 - 165 + i * 110, won = G.won.includes(id); drawPlushie(c, id, px, y + 214, won ? 72 : 56, !won); text(c, won ? PLUSHIES[id].short : String((i + 1) * def.N), px, y + 262, 14, won ? '#c4326a' : '#a07a8e', { ol: false }); });
  const nm = w.enemies.length;
  text(c, G.th.foeName + ' bonked: ' + G.bonked + ' / ' + nm + '     Time: ' + fmtTime(G.time) + '     Bumps: ' + G.hits, viewW / 2, y + 296, 15, '#5b6fd6', { ol: false, w: 600 });
  const nextLv = LEVEL_PLAN.find(lv => lv.n === def.n + 1), ni = LEVELS.findIndex(L => L.n === def.n + 1);
  text(c, nextLv ? 'Next: Level ' + nextLv.n + ', ' + nextLv.name + (ni < 0 ? ' (coming soon)' : '') : 'That was the last level!', viewW / 2, y + 322, 14, '#a07a8e', { ol: false, w: 500 });
  const bx = viewW / 2 - 255, by = y + 352;
  menuButtons(c, ni >= 0 ? [
    { x: bx, y: by, w: 160, h: 52, label: 'Next level', act: () => startLevel(ni), size: 20 },
    { x: bx + 175, y: by, w: 160, h: 52, label: 'Play again', act: () => startLevel(G.li), size: 20 },
    { x: bx + 350, y: by, w: 160, h: 52, label: 'Level map', act: openMap, size: 20 }
  ] : !nextLv ? [
    { x: bx, y: by, w: 160, h: 52, label: 'The end party', act: () => { G.state = 'ending'; G.sel = 0; G.endT = 0; audio.play('win'); }, size: 20 },
    { x: bx + 175, y: by, w: 160, h: 52, label: 'Play again', act: () => startLevel(G.li), size: 20 },
    { x: bx + 350, y: by, w: 160, h: 52, label: 'Level map', act: openMap, size: 20 }
  ] : [
    { x: bx, y: by, w: 160, h: 52, label: 'Play again', act: () => startLevel(G.li), size: 20 },
    { x: bx + 175, y: by, w: 160, h: 52, label: 'Plushie shelf', act: () => { G.state = 'shelf'; G.sel = 0; G.from = 'clear'; }, size: 20 },
    { x: bx + 350, y: by, w: 160, h: 52, label: 'Level map', act: openMap, size: 20 }
  ]);
}
function drawGroundStrip(c, camX) {
  const y = VIEW_H - 80;
  const off = ((camX % T) + T) % T;
  for (let x = -off - T; x < viewW + T; x += T) {
    const tc1 = tileCanvas(TILE.SAND, 2 | 4 | 8, Math.abs(Math.floor((x + camX) / T)) % 4), tc2 = tileCanvas(TILE.SAND, 1 | 2 | 4 | 8, 1);
    c.drawImage(tc1, x, y, tc1.width / tileScale, tc1.height / tileScale);
    c.drawImage(tc2, x, y + T, tc2.width / tileScale, tc2.height / tileScale);
  }
}
function drawTitle(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const camX = G.t * 30;
  drawBackground(c, viewW, VIEW_H, camX, 0, G.t);
  drawGroundStrip(c, camX);
  const gy = VIEW_H - 80;
  const wide = viewW >= 900;
  if (wide) { DECOR.palm(c, viewW - 70, gy, G.t, 1.1); DECOR.parasol(c, 70, gy, G.t, 1.1, 1); }
  // title
  const ty = 92;
  c.save(); c.translate(viewW / 2, ty); c.rotate(-0.03);
  text(c, 'Plushie Quest', 0, 6, 74, '#e7648f', { ol: false });
  text(c, 'Plushie Quest', 0, 0, 74, '#ff5f95', { ol: '#ffffff', olw: 16 });
  c.restore();
  heartPath(c, viewW / 2 + 250, ty - 34, 14 + Math.sin(G.t * 4) * 1.5); fillStroke(c, '#ff6f9f', '#c4326a', 2.5);
  drawSparkle(c, viewW / 2 - 260, ty - 30, 10 + Math.sin(G.t * 5) * 3, '#fff7b0');
  text(c, 'Catch cute things, win plushies, and watch out for the mussels!', viewW / 2, ty + 58, 18, '#7a2a4a', { ol: 'rgba(255,255,255,0.85)', olw: 6, w: 600 });
  // the girl, thumbs up
  const gx = wide ? viewW / 2 - 220 : 110, s = wide ? 3.0 : 2.6;
  c.fillStyle = 'rgba(160,90,60,0.18)'; ell(c, gx, gy + 2, 52, 10); c.fill();
  drawHero(c, gx, gy + 2, s, { pose: 'win', face: 'happy', t: G.t, facing: 1 });
  // plushies on the sand
  const ids = LEVELS[0].plush;
  const ps = wide ? 82 : 92, p0 = wide ? viewW / 2 + 70 : 250;
  ids.forEach((id, i) => { const px = p0 + i * ps, py = gy - 30 + Math.sin(G.t * 3 + i) * 2; drawPlushie(c, id, px, py, 70, false); });
  if (wide) drawMussel(c, viewW - 36, gy + 1, 1.5, { kind: 'walk', facing: -1, open: (Math.sin(G.t * 6) + 1) / 2, t: G.t, walking: false });
  const bw = 230, bx = viewW / 2 - bw / 2 + 40, by = 228;
  menuButtons(c, [
    { x: bx, y: by, w: bw, h: 60, label: 'Play', act: openMap, size: 30 },
    { x: bx, y: by + 74, w: bw, h: 50, label: 'Plushie shelf', act: () => { G.state = 'shelf'; G.sel = 0; G.from = 'title'; } },
    { x: bx + bw + 14, y: by + 74, w: 50, h: 50, label: save.music ? '\u266B' : '\u00D7', act: () => audio.setMusic(!save.music), size: 24 },
    ...(touchUI() ? [{ x: bx, y: by + 136, w: bw, h: 44, label: 'Tilt to run: ' + (save.tilt ? 'on' : 'off'), act: toggleTilt, size: 19 }] : [])
  ]);
  text(c, touchUI() ? (save.tilt ? 'Tilt to run  ·  tap anywhere to jump  ·  on a board, a down button drops her through' : 'Buttons at the bottom move and jump  ·  on a board, a down button drops her through') : 'Arrows or A D to move  ·  Space or Up to jump  ·  Down to drop  ·  P to pause  ·  M for music', viewW / 2, VIEW_H - 22 - SAFE.b, 15, '#7a4a2a', { ol: 'rgba(255,240,200,0.9)', olw: 5, w: 600 });
}
function drawShelf(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = '#ffe3ee'; c.fillRect(0, 0, viewW, VIEW_H);
  c.fillStyle = '#ffd3e3'; for (let x = 0; x < viewW; x += 60) c.fillRect(x, 0, 30, VIEW_H);
  text(c, 'Plushie shelf', viewW / 2, 40, 40, '#ff4f8f', { ol: '#fff', olw: 9 });
  const owned = save.plushies.length;
  text(c, owned + ' of 20 plushies', viewW / 2, 74, 16, '#7a2a4a', { ol: false, w: 600 });
  const rowH = 88, top = 92, left = Math.max(16 + Math.max(SAFE.l, SAFE.r), viewW / 2 - 430), lw = 220, sw = Math.min(150, (viewW - left * 2 - lw) / 4);
  LEVEL_PLAN.forEach((lv, r) => {
    const y = top + r * rowH, built = LEVELS.some(L => L.n === lv.n);
    rr(c, left + lw - 14, y + 60, sw * 4 + 22, 16, 7); fillStroke(c, '#e7ae73', '#9a6a3a', 2);
    text(c, 'Level ' + lv.n, left + 8, y + 18, 15, '#c4326a', { ol: false, align: 'left' });
    text(c, lv.name, left + 8, y + 40, 19, '#7a2a4a', { ol: false, align: 'left' });
    text(c, built ? 'a plushie every ' + lv.N : 'coming soon', left + 8, y + 62, 13, '#a07a8e', { ol: false, align: 'left', w: 600 });
    lv.plush.forEach((id, i) => {
      const px = left + lw + sw * i + sw / 2, py = y + 30;
      const pl = PLUSHIES[id] || { short: id };
      if (built) { const has = save.plushies.includes(id); drawPlushie(c, id, px, py, has ? 66 : 56, !has); text(c, has ? pl.short : String((i + 1) * lv.N), px, y + 68, 12, '#ffffff', { ol: '#9a6a3a', olw: 3 }); }
      else { drawGift(c, px - T / 2, py - T / 2 + 4, { count: 1, heart: (i + r) % 2 === 1, bump: 0 }, G.t * 0.3); text(c, pl.short, px, y + 68, 12, '#ffffff', { ol: '#9a6a3a', olw: 3 }); }
    });
  });
  if (G.resetMsgT > 0) { G.resetMsgT -= 1 / 60; text(c, G.resetMsg, viewW / 2, VIEW_H - 22 - SAFE.b, 17, '#c4327a', { ol: '#ffffff', olw: 6 }); }
  if (!G.confirmReset) {
    menuButtons(c, [
      { x: 16 + SAFE.l, y: 14, w: 110, h: 44, label: 'Back', act: shelfBack, size: 20 },
      { x: viewW - 126 - SAFE.r, y: 14, w: 110, h: 44, label: 'Reset', act: () => { G.confirmReset = true; G.sel = 2; }, size: 20 }
    ]);
    return;
  }
  // are you sure?
  const { y } = panel(c, 470, 330, 'Reset?');
  text(c, 'Remove plushies: they all go back to the shops,', viewW / 2, y + 84, 16, '#7a2a4a', { ol: false, w: 600 });
  text(c, 'and you can win them again. The levels stay open.', viewW / 2, y + 106, 16, '#7a2a4a', { ol: false, w: 600 });
  text(c, 'Start over: plushies, levels and your room, like new.', viewW / 2, y + 132, 16, '#7a2a4a', { ol: false, w: 600 });
  const bx = viewW / 2 - 140;
  menuButtons(c, [
    { x: bx, y: y + 158, w: 280, h: 46, label: 'Remove plushies', act: () => resetProgress(false), size: 20 },
    { x: bx, y: y + 212, w: 280, h: 46, label: 'Start over', act: () => resetProgress(true), size: 20 },
    { x: bx, y: y + 266, w: 280, h: 46, label: 'Cancel', act: () => { G.confirmReset = false; G.sel = 1; }, size: 20 }
  ]);
}
function resetProgress(all) {
  save.plushies = [];
  if (all) { save.best = {}; delete save.room; }
  else if (save.room) { delete save.room.cues; if (save.room.toys) delete save.room.toys.cues; }   // Cues hides in the toy box again
  writeSave();
  G.confirmReset = false; G.sel = 0;
  G.resetMsg = all ? 'Everything is new again. Have fun!' : 'All the plushies went back to the shops. Go and win them again!'; G.resetMsgT = 3.5;
  audio.play('faint');
}
function shelfBack() { G.confirmReset = false; G.state = G.from === 'clear' ? 'clear' : G.from === 'map' ? 'map' : 'title'; G.sel = G.from === 'map' ? G.mapSel || 0 : 0; }

/* ---------- the level map ---------- */
function openMap() {
  G.state = 'map';
  let best = 0; for (let i = 0; i < LEVELS.length; i++) if (levelUnlocked(i)) best = i;
  G.sel = best;
}
function drawLock(c, x, y) {
  c.strokeStyle = '#9a8090'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 6, 8, Math.PI, TAU); c.stroke();
  rr(c, x - 12, y - 6, 24, 19, 5); fillStroke(c, '#c9b3c0', '#9a8090', 2);
  circ(c, x, y + 2, 2.5); c.fillStyle = '#9a8090'; c.fill();
}
function drawMapStop(c, n, t, open) {
  // a round picture of each level, centred at 0,0
  c.save();
  circ(c, 0, 0, 50); c.save(); c.clip();
  const sky = (a, b) => { const g = c.createLinearGradient(0, -50, 0, 50); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-50, -50, 100, 100); };
  if (n === 1) {
    sky('#7fd2ff', '#d6f3ff');
    circ(c, 22, -22, 10); fillStroke(c, '#ffe46b', '#ffb83a', 2);
    c.fillStyle = '#5cc8ec'; c.fillRect(-50, 4, 100, 16);
    c.fillStyle = '#f8d89f'; c.fillRect(-50, 20, 100, 30);
    DECOR.palm(c, -18, 30, t, 0.36);
    drawMussel(c, 20, 32, 0.8, { kind: 'walk', facing: -1, open: (Math.sin(t * 6) + 1) / 2, t });
  } else if (n === 2) {
    sky('#b3a4f2', '#ffd9b3');
    circ(c, 18, -6, 12); fillStroke(c, '#ffd77e', '#ffab55', 2);
    c.fillStyle = '#abd0c2'; c.beginPath(); for (const [dx, dy, r] of [[-40, 14, 16], [-14, 10, 14], [14, 12, 15], [40, 10, 16]]) { c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill();
    c.fillStyle = '#86cf6a'; c.fillRect(-50, 22, 100, 30);
    DECOR.tree(c, -22, 28, t, 0.3);
    drawShroom(c, 18, 30, 0.85, { kind: 'walk', facing: -1, t, walking: true });
  } else if (n === 3) {
    sky('#e3f6ff', '#c9ecff');
    c.strokeStyle = 'rgba(120,180,220,0.35)'; c.lineWidth = 1.2;
    for (let i = -50; i <= 50; i += 14) { c.beginPath(); c.moveTo(i, -50); c.lineTo(i, 50); c.moveTo(-50, i); c.lineTo(50, i); c.stroke(); }
    rr(c, -34, 8, 68, 24, 12); fillStroke(c, '#ffffff', '#8fb8d8', 2);
    for (let i = 0; i < 7; i++) { circ(c, -28 + i * 9, 6 + Math.sin(t * 2 + i) * 2, 6 + (i % 3)); fillStroke(c, 'rgba(255,255,255,0.9)', '#a8d8f0', 1.2); }
    for (const [bx, by, r] of [[-18, -22, 6], [10, -30, 4], [24, -14, 5]]) { circ(c, bx, by + Math.sin(t * 1.5 + bx) * 3, r); fillStroke(c, 'rgba(255,255,255,0.4)', '#8fcff0', 1.4); }
  } else if (n === 4) {
    sky('#ffc9e6', '#fff0f8');
    c.fillStyle = '#ffffff'; cloudShape(c, -14, 20, 0.7); c.fill(); cloudShape(c, -24, -22, 0.45); c.fill();
    rr(c, 14, -4, 4, 40, 2); fillStroke(c, '#ffffff', '#c9a0b8', 1);
    circ(c, 16, -10, 12); fillStroke(c, '#ff9fcf', '#c4527e', 2);
    c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); for (let a = 0; a < 12; a += 0.3) c.lineTo(16 + Math.cos(a) * a * 0.85, -10 + Math.sin(a) * a * 0.85); c.stroke();
  } else {
    sky('#5f63b8', '#b9a6f0');
    circ(c, -22, -24, 8); c.fillStyle = '#fff6d0'; c.fill();
    for (const [sx, sy] of [[10, -32], [28, -18], [-4, -38]]) drawSparkle(c, sx, sy, 3, '#fff7b0');
    c.fillStyle = '#4a3f8e'; c.fillRect(-26, -2, 52, 40); c.fillRect(-26, -16, 8, 20); c.fillRect(18, -16, 8, 20); c.fillRect(-6, -22, 12, 22);
    c.fillStyle = '#ffe9a6'; for (const [wx, wy] of [[-14, 10], [10, 10], [0, -10]]) { rr(c, wx - 3, wy - 4, 6, 8, 3); c.fill(); }
    c.fillStyle = '#3a3070'; c.fillRect(-50, 36, 100, 20);
  }
  if (!open) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-50, -50, 100, 100); }
  c.restore();
  circ(c, 0, 0, 50); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke(); c.lineWidth = 2; c.strokeStyle = open ? '#ff8fb3' : '#d9c6cf'; c.stroke();
  c.restore();
}
function drawMap(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#dff4ff'); g.addColorStop(1, '#ffeaf3');
  c.fillStyle = g; c.fillRect(0, 0, viewW, VIEW_H);
  c.fillStyle = 'rgba(255,255,255,0.65)';
  for (const [cx, cy, s] of [[0.16, 128, 0.8], [0.84, 150, 0.7], [0.5, 470, 0.9]]) { cloudShape(c, viewW * cx + Math.sin(G.t * 0.3 + cx * 5) * 10, cy, s); c.fill(); }
  text(c, 'Choose a level', viewW / 2, 46, 36, '#ff4f8f', { ol: '#fff', olw: 9 });
  const n = LEVEL_PLAN.length, pad = Math.max(80 + Math.max(SAFE.l, SAFE.r), viewW * 0.1), span = viewW - pad * 2;
  const pos = LEVEL_PLAN.map((lv, i) => ({ x: pad + span * i / (n - 1), y: i % 2 ? 330 : 205 }));
  c.save(); c.setLineDash([2, 13]); c.lineCap = 'round'; c.strokeStyle = '#ff9fc0'; c.lineWidth = 7;
  c.beginPath(); pos.forEach((p, i) => { if (!i) c.moveTo(p.x, p.y); else { const q = pos[i - 1], mx = (q.x + p.x) / 2; c.bezierCurveTo(mx, q.y, mx, p.y, p.x, p.y); } }); c.stroke(); c.restore();
  const btns = [];
  LEVEL_PLAN.forEach((lv, i) => {
    const p = pos[i], li = LEVELS.findIndex(L => L.n === lv.n), built = li >= 0, open = built && levelUnlocked(li);
    let sel = false;
    if (built) { sel = G.sel === btns.length; btns.push({ x: p.x - 52, y: p.y - 52, w: 104, h: 104, act: () => startLevel(li), off: !open }); }
    const k = sel ? 1.08 + Math.sin(G.t * 5) * 0.02 : 1;
    c.save(); c.translate(p.x, p.y); c.scale(k, k);
    drawMapStop(c, lv.n, G.t, open);
    if (sel) { circ(c, 0, 0, 57); c.strokeStyle = '#ff5f95'; c.lineWidth = 5; c.stroke(); }
    if (built && !open) drawLock(c, 0, 4);
    c.restore();
    circ(c, p.x - 38, p.y - 38, 15); fillStroke(c, open ? '#ff6f9f' : '#c9b3c0', '#ffffff', 3);
    text(c, String(lv.n), p.x - 38, p.y - 37, 17, '#ffffff', { ol: false });
    text(c, lv.name, p.x, p.y + 72, 17, built ? '#7a2a4a' : '#a07a8e', { ol: 'rgba(255,255,255,0.9)', olw: 5 });
    if (!built) text(c, 'coming soon', p.x, p.y + 94, 13, '#a07a8e', { ol: false, w: 600 });
    else if (!open) text(c, 'Clear level ' + (lv.n - 1) + ' first', p.x, p.y + 94, 13, '#a07a8e', { ol: false, w: 600 });
    else lv.plush.forEach((id, j) => { const has = save.plushies.includes(id); drawPlushie(c, id, p.x - 39 + j * 26, p.y + 98, has ? 26 : 22, !has); });
  });
  G.mapSel = G.sel < btns.length ? G.sel : G.mapSel;
  const sb = btns[G.sel];
  if (sb) { const side = sb.x + sb.w / 2 - 76 < 30 + SAFE.l ? 1 : -1, px = sb.x + sb.w / 2 + side * 76, py = sb.y + sb.h / 2 + 46; c.fillStyle = 'rgba(160,90,60,0.18)'; ell(c, px, py + 1, 16, 4); c.fill(); drawHero(c, px, py, 1, { pose: 'idle', face: 'happy', t: G.t, facing: 1 }); }
  // the plushie room: it opens with all 20 plushies (Shift-click peeks inside, for testing)
  const owned = allPlushieIds().filter(id => save.plushies.includes(id)).length, roomOpen = owned >= 20, hx = viewW - 96 - SAFE.r, hy = 456 - SAFE.b;
  const shake = G.roomShakeT > 0 ? Math.sin(G.t * 40) * 5 * G.roomShakeT : 0, roomSel = G.sel === btns.length;
  c.save(); c.translate(hx + shake, hy); if (roomSel) c.scale(1.08, 1.08); drawRoomIcon(c, roomOpen, G.t); c.restore();
  if (roomSel) { c.save(); c.translate(hx, hy - 4); rr(c, -54, -54, 108, 98, 18); c.strokeStyle = '#ff5f95'; c.lineWidth = 4; c.stroke(); c.restore(); }
  text(c, 'Plushie room', hx, hy + 54, 15, '#7a2a4a', { ol: 'rgba(255,255,255,0.9)', olw: 5 });
  text(c, roomOpen ? 'Open!' : G.roomShakeT > 0 ? 'Collect all 20 plushies!' : owned + ' / 20 plushies', hx - (G.roomShakeT > 0 ? 30 : 0), hy + 72, 12, roomOpen ? '#ff4f8f' : '#a07a8e', { ol: 'rgba(255,255,255,0.9)', olw: 4, w: 600 });
  btns.push({ x: hx - 50, y: hy - 50, w: 100, h: 96, act: () => { if (hasAllPlushies() || G.shiftClick) openRoom(!hasAllPlushies()); else { G.roomShakeT = 1.2; audio.play('bump'); } } });
  const shelfB = { x: viewW - 186 - SAFE.r, y: 14, w: 170, h: 44, label: 'Plushie shelf', act: () => { G.mapSel = G.sel; G.state = 'shelf'; G.from = 'map'; G.sel = 0; }, size: 19 };
  const backB = { x: 16 + SAFE.l, y: 14, w: 110, h: 44, label: 'Back', act: () => { G.state = 'title'; G.sel = 0; }, size: 20 };
  btns.push(shelfB, backB);
  G.buttons = btns; G.sel = clamp(G.sel, 0, btns.length - 1);
  button(c, shelfB, btns.length - 2); button(c, backB, btns.length - 1);
  text(c, document.body.classList.contains('touch') ? 'Tap a level to play' : 'Arrows to choose  ·  Space or Enter to play', viewW / 2, VIEW_H - 22 - SAFE.b, 15, '#7a4a2a', { ol: 'rgba(255,255,255,0.9)', olw: 5, w: 600 });
}
/* ---------- the end: a party with her plushies ---------- */
function drawEnding(c) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  drawCastleBackground(c, viewW, VIEW_H, G.t * 12, 0, G.t);
  const fy = VIEW_H - 96;
  c.fillStyle = '#c9bde6'; c.fillRect(0, fy, viewW, VIEW_H - fy); c.fillStyle = '#e4dcf6'; c.fillRect(0, fy, viewW, 6);
  c.strokeStyle = 'rgba(110,90,160,0.4)'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x < viewW; x += 40) { c.moveTo(x, fy + 6); c.lineTo(x, VIEW_H); } c.moveTo(0, fy + 46); c.lineTo(viewW, fy + 46); c.stroke();
  // bunting
  const fl = ['#ffb3cf', '#fff1a6', '#bfe6ff', '#d6c8ff'];
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(viewW / 2, 90, viewW, 30); c.stroke();
  for (let k = 1; k < 24; k++) { const u = k / 24, x = viewW * u, y = 30 + 4 * 60 * u * (1 - u) * 0.5 + 2; c.fillStyle = fl[k % 4]; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x, y + 16); c.closePath(); c.fill(); }
  if (Math.random() < 0.6) G.particles.push({ x: Math.random() * viewW, y: -10, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 80, life: 6, max: 6, kind: 'confetti', col: ['#ff6f9f', '#ffe46b', '#7fd0ff', '#b9a0ff', '#7fdf9a'][Math.floor(Math.random() * 5)], size: 5, rot: Math.random() * 6 });
  drawParticles(c);
  text(c, 'The end!', viewW / 2, 112, 56, '#ff5f95', { ol: '#ffffff', olw: 12 });
  text(c, 'Thank you for playing!', viewW / 2, 160, 22, '#ffffff', { ol: '#7a2a8a', olw: 6 });
  drawCuttle(c, viewW - 92 - SAFE.r, 220 + Math.sin(G.t * 1.5) * 8, { mode: 'happy', t: G.t, scale: 0.55 });
  // her plushies, five by five on each side; the ones still missing are shadows
  const all = LEVEL_PLAN.flatMap(l => l.plush), owned = all.filter(id => save.plushies.includes(id)).length;
  const sp = Math.min(58, (viewW / 2 - 70) / 5), sz = Math.min(50, sp - 6);
  all.forEach((id, i) => {
    const side = i < 10 ? -1 : 1, j = i % 10, col = j % 5, row = Math.floor(j / 5);
    const px = side < 0 ? viewW / 2 - 70 - sp / 2 - (4 - col) * sp : viewW / 2 + 70 + sp / 2 + col * sp;
    const py = fy - 20 - row * (sz + 18) + Math.sin(G.t * 3 + i) * 2;
    const has = save.plushies.includes(id);
    drawPlushie(c, id, px, py, has ? sz : sz * 0.85, !has);
  });
  drawHero(c, viewW / 2, fy + 2, 2.1, { pose: 'cheer', face: 'happy', t: G.t, facing: 1 });
  text(c, owned === 20 ? 'All 20 plushies! Your plushie room is open!' : 'You have ' + owned + ' of 20 plushies', viewW / 2, 196, 18, '#ffffff', { ol: '#7a2a8a', olw: 5 });
  const eb = [
    { x: 16 + SAFE.l, y: VIEW_H - 62 - SAFE.b, w: 170, h: 46, label: 'Plushie shelf', act: () => { G.state = 'shelf'; G.sel = 0; G.from = 'map'; }, size: 19 },
    { x: viewW - 186 - SAFE.r, y: VIEW_H - 62 - SAFE.b, w: 170, h: 46, label: 'Level map', act: openMap, size: 19 }
  ];
  if (owned === 20) eb.push({ x: viewW / 2 - 95, y: VIEW_H - 62 - SAFE.b, w: 190, h: 46, label: 'Plushie room', act: () => openRoom(false), size: 19 });
  menuButtons(c, eb);
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.state === 'title') drawTitle(ctx);
  else if (G.state === 'shelf') drawShelf(ctx);
  else if (G.state === 'map') drawMap(ctx);
  else if (G.state === 'ending') drawEnding(ctx);
  else if (G.state === 'room') drawRoom(ctx);
  else {
    renderWorld(ctx);
    if (G.inkSplat && G.state !== 'clear') { ctx.setTransform(scale, 0, 0, scale, 0, 0); drawInkScreen(ctx, G.inkSplat, viewW, VIEW_H); }
    if (G.state === 'play' || G.state === 'paused' || G.state === 'intro') drawHUD(ctx);
    if (G.state === 'intro') drawIntro(ctx);
    if (G.state === 'paused') drawPause(ctx);
    if (G.state === 'clear') drawClear(ctx);
    if (G.overlay) drawAward(ctx);
  }
  if (G.toastT > 0) {   // a short message on top of everything (tilt on/off, no sensor)
    G.toastT -= 1 / 60; ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalAlpha = Math.min(1, G.toastT * 3);
    ctx.font = '600 19px ' + FONT; const tw = ctx.measureText(G.toast).width + 44;
    rr(ctx, viewW / 2 - tw / 2, 70, tw, 42, 21); fillStroke(ctx, 'rgba(255,255,255,0.95)', '#ff8fb3', 3);
    text(ctx, G.toast, viewW / 2, 91, 19, '#c4326a', { ol: false });
    ctx.globalAlpha = 1;
  }
}
