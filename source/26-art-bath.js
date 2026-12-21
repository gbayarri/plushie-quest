/* ================= ART: Bubble Bath Palace (level 3) ================= */
// Tiled walls with arched windows and marble columns; floor, wet floor, wall tiles, towels on golden rails, foam;
// decorations; the shower checkpoint; the palace shop; the bouncy bath puff; rising bubbles; sticky trails; taps and drips.

function bathColumn(c, x, top, base) {
  const w = 40;
  c.fillStyle = '#fffafd'; c.fillRect(x - w / 2, top + 26, w, base - top - 46);
  c.strokeStyle = 'rgba(200,170,220,0.55)'; c.lineWidth = 2;
  c.beginPath(); for (const k of [-10, 0, 10]) { c.moveTo(x + k, top + 30); c.lineTo(x + k, base - 24); } c.stroke();
  c.fillStyle = 'rgba(210,190,235,0.35)'; c.fillRect(x + w / 2 - 8, top + 26, 8, base - top - 46);
  rr(c, x - w / 2 - 10, top, w + 20, 28, 8); fillStroke(c, '#fffafd', '#d4b8e6', 2);
  c.strokeStyle = '#f2c45a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 - 4, top + 22); c.lineTo(x + w / 2 + 4, top + 22); c.stroke();
  rr(c, x - w / 2 - 8, base - 22, w + 16, 22, 6); fillStroke(c, '#fffafd', '#d4b8e6', 2);
}
function drawBathBackground(c, W, H, camX, camY, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#ffe6f2'); g.addColorStop(0.7, '#f3e4ff'); g.addColorStop(1, '#e8ddff');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // wall tiles
  const s = 48, o1 = (camX * 0.12) % s;
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2;
  c.beginPath();
  for (let x = -o1; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H); }
  for (let y = 12 - camY * 0.12; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
  // arched windows with sky, marble columns between them, bunting (parallax 0.25)
  const off = camX * 0.25, span = 560, top = 70 - camY * 0.1;
  for (let i = Math.floor(off / span) - 1; i <= Math.floor((off + W) / span) + 1; i++) {
    const cx = i * span - off + 200, ww = 160, wh = 250;
    c.save();
    c.beginPath(); c.moveTo(cx - ww / 2, top + wh); c.lineTo(cx - ww / 2, top + ww / 2); c.arc(cx, top + ww / 2, ww / 2, Math.PI, TAU); c.lineTo(cx + ww / 2, top + wh); c.closePath();
    const sg = c.createLinearGradient(0, top, 0, top + wh); sg.addColorStop(0, '#8fd6ff'); sg.addColorStop(1, '#dcf4ff');
    c.fillStyle = sg; c.fill();
    c.save(); c.clip();
    c.fillStyle = '#ffffff'; cloudShape(c, cx - 30 + Math.sin(t * 0.2 + i) * 12, top + 130, 0.6); c.fill(); cloudShape(c, cx + 40 + Math.sin(t * 0.15 + i * 2) * 10, top + 70, 0.45); c.fill();
    c.restore();
    c.beginPath(); c.moveTo(cx - ww / 2, top + wh); c.lineTo(cx - ww / 2, top + ww / 2); c.arc(cx, top + ww / 2, ww / 2, Math.PI, TAU); c.lineTo(cx + ww / 2, top + wh); c.closePath();
    c.lineWidth = 8; c.strokeStyle = '#f2c45a'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#c4902a'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, top + 6); c.lineTo(cx, top + wh); c.moveTo(cx - ww / 2, top + 150); c.lineTo(cx + ww / 2, top + 150); c.stroke();
    rr(c, cx - ww / 2 - 12, top + wh - 4, ww + 24, 12, 4); fillStroke(c, '#fff6fb', '#d9a8c4', 2);
    c.restore();
    bathColumn(c, cx + span / 2, top - 30, 420 - camY * 0.25);
    // bunting between the columns
    const x0 = cx + span / 2 - span, x1 = cx + span / 2, by = 26 - camY * 0.1;
    c.strokeStyle = '#d9a8c4'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, by); c.quadraticCurveTo((x0 + x1) / 2, by + 60, x1, by); c.stroke();
    const fl = ['#ffb3cf', '#fff1a6', '#bfe6ff', '#d6c8ff'];
    for (let k = 1; k < 16; k++) {
      const u = k / 16, fx = x0 + (x1 - x0) * u, fy = by + 4 * 60 * u * (1 - u) * 0.5 + 2;
      c.fillStyle = fl[k % 4]; c.beginPath(); c.moveTo(fx - 7, fy); c.lineTo(fx + 7, fy); c.lineTo(fx, fy + 14); c.closePath(); c.fill();
    }
  }
  // little bubbles drifting up (scenery only)
  const span2 = W + 100;
  for (let i = 0; i < 18; i++) {
    const bx = ((i * 157.3 - camX * 0.4 + Math.sin(t * 0.8 + i) * 14) % span2 + span2) % span2 - 50;
    const by = H - ((t * (16 + (i % 5) * 5) + i * 71) % (H + 40)) - camY * 0.2;
    const r = 4 + (i % 4) * 2.5;
    circ(c, bx, by, r); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(160,190,235,0.45)'; c.stroke();
  }
  // a band of pink tiles low on the wall (seen over the baths)
  const wy = 392 - camY * 0.45;
  c.fillStyle = '#f7c6dc'; c.fillRect(0, wy, W, H - wy);
  c.fillStyle = '#ffe9a6'; c.fillRect(0, wy - 6, W, 6);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath();
  const o3 = (camX * 0.45) % 30; for (let x = -o3; x < W; x += 30) { c.moveTo(x, wy); c.lineTo(x, H); } c.moveTo(0, wy + 30); c.lineTo(W, wy + 30); c.stroke();
}

/* ---------- tiles ---------- */
function paintTileBath(c, type, mask, v) {
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8;
  if (type === TILE.SAND || type === TILE.WET || type === TILE.ROCK) {
    const wet = type === TILE.WET, wall = type === TILE.ROCK;
    c.save(); cornerClip(c, mask, 13); c.save(); c.clip();
    if (wall) {
      c.fillStyle = '#c3e4fb'; c.fillRect(-1, -1, T + 2, T + 2);
      c.fillStyle = '#ddf0ff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j + v) % 3 === 0) c.fillRect(i * 10 + 1, j * 10 + 1, 8, 8);
      c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k <= T; k += 10) { c.moveTo(k, -1); c.lineTo(k, T + 1); c.moveTo(-1, k); c.lineTo(T + 1, k); } c.stroke();
    } else {
      const a = wet ? '#d2f0fd' : '#fff7fb', b = wet ? '#b4e3f8' : '#ffdbe9';
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? b : a; c.fillRect(i * 20 - (i ? 0 : 1), j * 20 - (j ? 0 : 1), 21, 21); }
      c.strokeStyle = wet ? 'rgba(120,190,230,0.55)' : 'rgba(220,170,195,0.65)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(20, -1); c.lineTo(20, T + 1); c.moveTo(-1, 20); c.lineTo(T + 1, 20); c.stroke();
      if (wet) {
        c.fillStyle = 'rgba(255,255,255,0.6)';
        const sx = 6 + v * 5; c.beginPath(); c.moveTo(sx, 18); c.lineTo(sx + 10, 8); c.lineTo(sx + 14, 8); c.lineTo(sx + 4, 18); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(sx + 8, 34); c.lineTo(sx + 14, 28); c.lineTo(sx + 16, 28); c.lineTo(sx + 10, 34); c.closePath(); c.fill();
      }
    }
    if (!up) {
      c.fillStyle = wall ? '#ffffff' : '#fff0c2'; c.fillRect(-1, -1, T + 2, 5);
      c.fillStyle = wall ? '#e2f2ff' : '#f2c45a'; c.fillRect(-1, 4, T + 2, 2);
      if (wet) {
        c.fillStyle = 'rgba(140,210,255,0.75)'; ell(c, 13 + v * 4, 2.6, 10, 2.2); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.95)'; ell(c, 10 + v * 4, 2.1, 3, 0.9); c.fill();
        c.fillStyle = 'rgba(140,210,255,0.85)'; ell(c, 30 - v * 3, 9, 1.6, 2.2); c.fill();
      }
    }
    if (!dn) { c.fillStyle = 'rgba(150,100,150,0.14)'; c.fillRect(0, T - 5, T, 5); }
    c.restore();
    forestOutline(c, mask, wall ? '#6a9ac4' : wet ? '#5f9fca' : '#c48aa8', wall ? '#6a9ac4' : '#c4902a');
    c.restore();
  } else if (type === TILE.BOARD) {
    // a towel hanging over a golden rail
    const x0 = lf ? -2 : 1, x1 = rt ? T + 2 : T - 1, tx0 = x0 + (lf ? 0 : 3), tx1 = x1 - (rt ? 0 : 3);
    c.fillStyle = v % 2 ? '#ffc4dc' : '#ffb8d4'; c.fillRect(tx0, 5, tx1 - tx0, 11);
    c.fillStyle = '#ffffff'; c.fillRect(tx0, 10, tx1 - tx0, 2.6);
    c.fillStyle = 'rgba(217,122,166,0.35)'; c.fillRect(tx0, 14, tx1 - tx0, 2);
    c.strokeStyle = '#d97aa6'; c.lineWidth = 1; c.beginPath();
    for (let x = tx0 + 1.5; x < tx1; x += 3) { c.moveTo(x, 16); c.lineTo(x, 19); }
    c.stroke();
    if (!lf) { c.strokeStyle = '#d97aa6'; c.beginPath(); c.moveTo(tx0, 5); c.lineTo(tx0, 16); c.stroke(); }
    if (!rt) { c.strokeStyle = '#d97aa6'; c.beginPath(); c.moveTo(tx1, 5); c.lineTo(tx1, 16); c.stroke(); }
    rr(c, x0, 1, x1 - x0, 5, 2.5); fillStroke(c, '#ffd86a', '#c4902a', 1.4);
    if (!lf) { circ(c, x0 + 1, 3.5, 3.4); fillStroke(c, '#ffd86a', '#c4902a', 1.2); }
    if (!rt) { circ(c, x1 - 1, 3.5, 3.4); fillStroke(c, '#ffd86a', '#c4902a', 1.2); }
  } else if (type === TILE.CLOUD) {
    // a clump of bath foam
    const bub = [];
    for (let x = (lf ? -4 : 8); x <= (rt ? T + 4 : T - 8); x += 9) bub.push(x);
    c.beginPath();
    bub.forEach((x, i) => { const r = 8 + ((i + v) % 3) * 1.6; c.moveTo(x + r, 12); c.arc(x, 12, r, 0, TAU); });
    c.rect(lf ? -2 : 6, 10, T - (lf ? -2 : 6) - (rt ? -2 : 6), 10);
    c.lineWidth = 3.4; c.strokeStyle = '#a8d0f0'; c.stroke(); c.fillStyle = '#ffffff'; c.fill();
    c.fillStyle = 'rgba(205,232,255,0.95)'; c.fillRect(lf ? 0 : 7, 16, T - (lf ? 0 : 7) - (rt ? 0 : 7), 5);
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,150,205,0.55)';
    bub.forEach((x, i) => { if ((i + v) % 2) { c.beginPath(); c.arc(x, 12, 5, -2.4, -1.2); c.stroke(); } });
    if (v === 1 && lf && rt) kface(c, T / 2, 13, 0.8, { closed: true, ink: '#5a8ab8' });
  }
}

/* ---------- decorations (world space, x,y = bottom centre) ---------- */
Object.assign(DECOR, {
  column(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    bathColumn(c, 0, -190, 0);
    c.restore();
  },
  plant(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    for (const [a, l] of [[-0.9, 30], [-0.35, 38], [0.2, 36], [0.75, 30], [-0.05, 26]]) {
      c.save(); c.translate(0, -24); c.rotate(a + Math.sin(t * 1.4 + a * 3) * 0.04);
      ell(c, 0, -l / 2, 8, l / 2); fillStroke(c, '#7fd17a', '#3f8a3a', 1.6);
      c.strokeStyle = '#4f9a48'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -l + 4); c.stroke();
      c.restore();
    }
    c.beginPath(); c.moveTo(-15, -26); c.lineTo(15, -26); c.lineTo(11, 0); c.lineTo(-11, 0); c.closePath(); fillStroke(c, '#ffb3cf', '#c4527e', 1.8);
    rr(c, -17, -30, 34, 7, 3); fillStroke(c, '#ffc9dd', '#c4527e', 1.6);
    kface(c, 0, -12, 0.75, { closed: true, ink: '#8c2a4a' });
    c.restore();
  },
  shampoo(c, x, y, t, s, col) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    const cl = col === 'blue' ? ['#bfe6ff', '#5a9ac8'] : ['#d6c8ff', '#7a62c8'];
    rr(c, -13, -46, 26, 46, 9); fillStroke(c, cl[0], cl[1], 1.8);
    rr(c, -5, -54, 10, 9, 2); fillStroke(c, '#ffffff', cl[1], 1.4);
    c.strokeStyle = cl[1]; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -54); c.lineTo(0, -60); c.lineTo(9, -60); c.stroke();
    rr(c, -9, -34, 18, 18, 5); c.fillStyle = '#ffffff'; c.fill();
    heartPath(c, 0, -25, 5); c.fillStyle = '#ff8fb8'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; rr(c, -10, -42, 4, 30, 2); c.fill();
    c.restore();
  },
  candles(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, -2, 26, 5); fillStroke(c, '#ffe9a6', '#c4902a', 1.4);
    for (const [dx, h, col] of [[-12, 26, '#ffd1e3'], [2, 36, '#fff4d6'], [14, 20, '#d6c8ff']]) {
      rr(c, dx - 5, -h - 2, 10, h, 3); fillStroke(c, col, '#c49aac', 1.3);
      const f = 1 + Math.sin(t * 9 + dx) * 0.12;
      c.save(); c.translate(dx, -h - 6); c.scale(f, 1 / f);
      c.fillStyle = 'rgba(255,220,120,0.35)'; circ(c, 0, -2, 7); c.fill();
      c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(4, -2, 0, 2); c.quadraticCurveTo(-4, -2, 0, -9); c.fillStyle = '#ffb83a'; c.fill();
      c.restore();
    }
    c.restore();
  },
  towels(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    [['#bfe6ff', '#5a9ac8'], ['#ffc4dc', '#c4527e'], ['#fff1a6', '#c49a1a'], ['#d6c8ff', '#7a62c8']].forEach(([f, o], i) => {
      rr(c, -20 + (i % 2) * 2, -12 - i * 11, 40, 12, 5); fillStroke(c, f, o, 1.4);
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-16 + (i % 2) * 2, -6 - i * 11); c.lineTo(16 + (i % 2) * 2, -6 - i * 11); c.stroke();
    });
    c.restore();
  },
  tub(c, x, y, t, s) {
    // a claw-foot bathtub full of foam
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    for (const fx of [-40, 40]) { c.beginPath(); c.moveTo(fx - 6, -12); c.quadraticCurveTo(fx, 2, fx + (fx < 0 ? -8 : 8), 0); c.lineTo(fx + (fx < 0 ? -2 : 2), -12); c.closePath(); fillStroke(c, '#ffd86a', '#c4902a', 1.4); }
    blobs(c, [[-34, -52, 14], [-14, -58, 16], [8, -56, 15], [28, -52, 13], [-22, -44, 12], [18, -46, 12]], '#ffffff', '#a8d0f0', 3);
    c.beginPath(); c.moveTo(-58, -48); c.quadraticCurveTo(-56, -6, -30, -8); c.lineTo(30, -8); c.quadraticCurveTo(56, -6, 58, -48); c.closePath();
    fillStroke(c, '#ffffff', '#c48aa8', 2.2);
    c.fillStyle = 'rgba(255,190,215,0.5)'; c.fillRect(-50, -24, 100, 6);
    rr(c, -62, -52, 124, 8, 4); fillStroke(c, '#fff6fb', '#c48aa8', 2);
    kface(c, 0, -32, 1.1, { closed: true, ink: '#a06080' });
    c.restore();
  }
});
function checkShower(c, ch, t) {
  // a standing shower: it turns on when she gets there
  c.save(); c.translate(ch.x, ch.y); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#c4902a'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -98); c.quadraticCurveTo(0, -114, 18, -112); c.stroke();
  c.strokeStyle = '#ffd86a'; c.lineWidth = 3.6; c.stroke();
  rr(c, -11, -5, 22, 6, 3); fillStroke(c, '#ffd86a', '#c4902a', 1.4);
  if (ch.on) {
    c.fillStyle = 'rgba(140,200,255,0.75)';
    for (let i = 0; i < 9; i++) { const ph = (t * 1.6 + i * 0.111) % 1, dx = 14 + (i % 4) * 4.5 + ph * (i % 2 ? 6 : -2); ell(c, dx, -100 + ph * 90, 1.4, 3); c.fill(); }
  }
  c.save(); c.translate(22, -106); c.rotate(0.4);
  ell(c, 0, 0, 13, 7.5); fillStroke(c, ch.on ? '#ffe9a6' : '#f2e6c8', '#c4902a', 1.8);
  c.fillStyle = '#c4902a'; for (const hx of [-6, -2, 2, 6]) { circ(c, hx, 4.2, 0.9); c.fill(); }
  c.restore();
  kface(c, 21, -107, 0.6, { closed: !ch.on, ink: '#8a5a10' });
  if (ch.on) { heartPath(c, -12, -116 + Math.sin(t * 3) * 3, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.4); }
  c.restore();
}
function drawPalaceShop(c, x, y, t) {
  // the plushie shop: a little pink palace with a dome
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  // dome and spire
  c.beginPath(); c.moveTo(-78, -176); c.bezierCurveTo(-82, -262, 82, -262, 78, -176); c.closePath();
  fillStroke(c, '#ffc4dc', '#c4527e', 2.6);
  c.save(); c.clip(); c.strokeStyle = '#ffe9a6'; c.lineWidth = 3;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) { c.beginPath(); c.moveTo(k * 40, -240); c.quadraticCurveTo(k * 110, -210, k * 100, -176); c.stroke(); }
  c.restore();
  c.strokeStyle = '#c4902a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -240); c.lineTo(0, -268); c.stroke();
  heartPath(c, 0, -274, 8); fillStroke(c, '#ffd86a', '#c4902a', 1.6);
  // body and columns
  rr(c, -96, -180, 192, 180, 10); fillStroke(c, '#fff6fb', '#c4527e', 2.4);
  c.fillStyle = '#ffe3ee'; for (let i = 0; i < 6; i++) c.fillRect(-90 + i * 32, -174, 16, 168);
  rr(c, -96, -180, 192, 180, 10); c.strokeStyle = '#c4527e'; c.lineWidth = 2.4; c.stroke();
  for (const px of [-82, 82]) { rr(c, px - 9, -168, 18, 168, 4); fillStroke(c, '#ffffff', '#d4b8e6', 1.8); rr(c, px - 13, -176, 26, 10, 3); fillStroke(c, '#ffe9a6', '#c4902a', 1.4); }
  rr(c, -100, -186, 200, 12, 5); fillStroke(c, '#ffe9a6', '#c4902a', 2);
  // door with a heart
  c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -58); c.arc(0, -58, 24, Math.PI, TAU); c.lineTo(24, 0); c.closePath(); fillStroke(c, '#ffb3cf', '#c4527e', 2.2);
  heartPath(c, 0, -52, 9); fillStroke(c, '#ff6f9f', '#c4527e', 1.4);
  circ(c, 14, -34, 2.3); c.fillStyle = '#ffe46b'; c.fill();
  // round windows with plushies
  for (const [wx, id] of [[-50, 'penguin'], [50, 'seal']]) { circ(c, wx, -96, 20); fillStroke(c, '#d7f3ff', '#c4527e', 2.4); drawPlushie(c, id, wx, -95, 28); }
  // sign
  rr(c, -70, -166, 140, 40, 18); fillStroke(c, '#ffe46b', '#c49a1a', 2.4);
  c.fillStyle = '#c4527e'; c.font = '700 23px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plushies', 0, -145);
  // bubbles floating up around it
  for (let i = 0; i < 6; i++) { const ph = (t * 0.35 + i / 6) % 1, bx = (i % 2 ? 1 : -1) * (104 + (i % 3) * 10) + Math.sin(t * 2 + i) * 5, by = -20 - ph * 220; c.globalAlpha = 1 - ph * 0.8; circ(c, bx, by, 5 + (i % 3) * 2); fillStroke(c, 'rgba(255,255,255,0.4)', '#9fcff0', 1.4); }
  c.globalAlpha = 1;
  c.restore();
}
function drawPuff(c, x, y, sq, t) {
  // a fluffy pink bath puff that bounces her up; x,y = bottom centre
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(120,70,40,0.15)'; ell(c, 0, -1, 24, 3.5); c.fill();
  c.scale(1 + sq * 0.3, 1 - sq * 0.45); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, -25, 5, 7, 0, Math.PI * 0.85, Math.PI * 2.15);
  c.strokeStyle = '#d9578a'; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.stroke();
  blobs(c, [[-13, -9, 9], [0, -12, 11], [13, -9, 9], [-7, -16, 8.5], [7, -16.5, 8.5], [0, -6, 10]], '#ffb8d6', '#d9578a', 3);
  c.strokeStyle = 'rgba(217,87,138,0.35)'; c.lineWidth = 1;
  for (const [dx, dy, r] of [[-12, -8, 5], [12, -8, 5], [-4, -18, 4], [6, -4, 4]]) { c.beginPath(); c.arc(dx, dy, r, 0.3, 2.4); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -8, -18, 4, 2, -0.4); c.fill(); ell(c, 9, -14, 2, 1, -0.4); c.fill();
  kface(c, 0, -10, 0.75, { closed: sq > 0.2, ink: '#8c2a4a' });
  c.restore();
}
function drawBubbleRaft(c, b, t) {
  // a big soap bubble rising from the bath; b.y = top of the bubble, where she stands
  const r = b.w / 2, wob = b.prog > 0.8 ? Math.sin(t * 34) * (b.prog - 0.8) * 5 : 0;
  c.save(); c.translate(b.x, b.y + r); c.scale(1 + wob * 0.06, 1 - wob * 0.06);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.55, 'rgba(225,242,255,0.32)'); g.addColorStop(0.85, 'rgba(255,205,240,0.36)'); g.addColorStop(1, 'rgba(185,225,255,0.65)');
  circ(c, 0, 0, r); c.fillStyle = g; c.fill(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(110,170,225,0.95)'; c.stroke();
  c.lineWidth = 3; c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,160,215,0.65)'; c.beginPath(); c.arc(0, 0, r - 4.5, 0.25, 1.25); c.stroke();
  c.strokeStyle = 'rgba(150,235,200,0.55)'; c.beginPath(); c.arc(0, 0, r - 4.5, 1.35, 2.1); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.95)'; ell(c, -r * 0.42, -r * 0.45, r * 0.24, r * 0.12, -0.6); c.fill(); circ(c, r * 0.46, -r * 0.18, 2.4); c.fill();
  kface(c, 0, r * 0.18, 0.9, { closed: true, ink: '#5a8ab8' });
  c.restore();
}
function drawGoo(c, g) {
  const a = clamp(g.life / 1.2, 0, 1) * 0.9;
  c.save(); c.globalAlpha = a;
  ell(c, g.x, g.y - 1.6, g.w / 2, 3.6); c.fillStyle = '#a8e67e'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#5fa83a'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.65)'; ell(c, g.x - g.w * 0.18, g.y - 3.1, g.w * 0.12, 0.9); c.fill();
  c.restore();
}
function dropShape(c, x, y, rx, ry) {
  // a mucus drop; x,y = centre of its round part
  c.beginPath(); c.moveTo(x, y - ry * 1.5);
  c.quadraticCurveTo(x + rx * 1.1, y - ry * 0.3, x + rx, y + ry * 0.15);
  c.arc(x, y + ry * 0.15, rx, 0, Math.PI);
  c.quadraticCurveTo(x - rx * 1.1, y - ry * 0.3, x, y - ry * 1.5); c.closePath();
  fillStroke(c, '#a8e67e', '#4f9a2e', 1.4);
  c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, x - rx * 0.4, y - ry * 0.05, rx * 0.25, ry * 0.2, -0.3); c.fill();
}
function drawTapDrip(c, d, t) {
  // a golden tap on a pipe from above, and its drip of mucus
  const x = d.x, ty = d.y0 - 14;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - 16, -30); c.lineTo(x - 16, ty - 8); c.quadraticCurveTo(x - 16, ty, x - 6, ty); c.lineTo(x, ty);
  c.strokeStyle = '#c4902a'; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#ffd86a'; c.lineWidth = 6.5; c.stroke();
  rr(c, x - 6, ty - 4, 12, 12, 3); fillStroke(c, '#ffd86a', '#c4902a', 1.4);
  c.strokeStyle = '#c4902a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 16, ty - 22); c.lineTo(x - 16, ty - 30); c.moveTo(x - 23, ty - 30); c.lineTo(x - 9, ty - 30); c.stroke();
  circ(c, x - 16, ty - 30, 3.2); fillStroke(c, '#ff8fb8', '#c4527e', 1.2);
  if (d.state === 'hang' || d.state === 'wobble') {
    const k = d.grow, wob = d.state === 'wobble' ? Math.sin(t * 40) * 1.6 : 0;
    if (k > 0.05) dropShape(c, x + wob, d.y0 + 1 + 5 * k, 2 + 3.5 * k, 2 + 5 * k);
  } else if (d.state === 'fall') dropShape(c, x, d.y, 5.5, 9);
  c.restore();
}
