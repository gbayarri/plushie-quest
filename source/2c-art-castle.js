/* ================= ART: Mussel Castle (level 5) ================= */
// Night sky with a sleepy moon, the sea and far towers; stone floor, coral blocks, wooden ledges, pearly shell
// platforms and iron gates; decorations; the pearl-lamp checkpoint; the royal shop; the bouncy jellyfish; the moat.

function drawCastleBackground(c, W, H, camX, camY, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a2f6e'); g.addColorStop(0.5, '#5a4f9e'); g.addColorStop(0.78, '#a77fc0'); g.addColorStop(1, '#d9a8d0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stars, twinkling
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 97.3 - camX * 0.04) % (W + 20) + W + 20) % (W + 20) - 10, sy = (i * 41.7) % 300;
    const a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 1.6 + i * 2.3));
    c.fillStyle = 'rgba(255,250,220,' + a.toFixed(2) + ')'; circ(c, sx, sy, i % 7 ? 1.3 : 2.2); c.fill();
    if (i % 11 === 0) drawSparkle(c, sx, sy, 3 + a * 3, 'rgba(255,250,220,' + (a * 0.9).toFixed(2) + ')');
  }
  // a shooting star now and then
  const sp = (t * 0.25) % 1;
  if (sp < 0.12) { const k = sp / 0.12, x0 = W * 0.2 + k * 260, y0 = 60 + k * 90; c.strokeStyle = 'rgba(255,250,220,' + (1 - k).toFixed(2) + ')'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - 50, y0 - 18); c.stroke(); }
  // the moon, sleepy
  const mx = W * 0.78, my = 110 - camY * 0.05;
  const mg = c.createRadialGradient(mx, my, 30, mx, my, 150); mg.addColorStop(0, 'rgba(255,245,200,0.5)'); mg.addColorStop(1, 'rgba(255,245,200,0)');
  c.fillStyle = mg; c.fillRect(mx - 150, my - 150, 300, 300);
  circ(c, mx, my, 44); fillStroke(c, '#fff6c8', '#f2d98a', 3);
  c.fillStyle = 'rgba(230,210,150,0.5)'; circ(c, mx - 14, my - 12, 7); c.fill(); circ(c, mx + 16, my + 10, 5); c.fill();
  kface(c, mx, my + 6, 3, { closed: true, ink: '#a08a4a' });
  // the sea at night with a moon path
  const hy = 330 - camY * 0.2;
  const sg = c.createLinearGradient(0, hy, 0, H); sg.addColorStop(0, '#4a5aa8'); sg.addColorStop(1, '#2a3a7a');
  c.fillStyle = sg; c.fillRect(0, hy, W, H - hy);
  c.fillStyle = 'rgba(255,245,200,0.6)';
  for (let i = 0; i < 9; i++) { const y = hy + 6 + i * 10, w = 50 - i * 3 + Math.sin(t * 2 + i) * 8; c.fillRect(mx - w / 2, y, w, 2.5); }
  // far castle towers on the islands (parallax 0.15)
  const off = camX * 0.15, span = 520;
  for (let i = Math.floor(off / span) - 1; i <= Math.floor((off + W) / span) + 1; i++) {
    const x = i * span - off + 180, base = hy + 2;
    c.fillStyle = '#3e3a7e';
    c.beginPath(); c.ellipse(x, base, 120, 18, 0, Math.PI, TAU); c.fill();
    for (const [dx, h, w] of [[-50, 90, 26], [0, 130, 32], [46, 100, 26]]) {
      c.fillRect(x + dx - w / 2, base - h, w, h);
      c.beginPath(); c.moveTo(x + dx - w / 2 - 4, base - h); c.lineTo(x + dx, base - h - 34); c.lineTo(x + dx + w / 2 + 4, base - h); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,230,150,' + (0.55 + Math.sin(t * 2 + i + dx) * 0.2).toFixed(2) + ')'; rr(c, x + dx - 4, base - h + 24, 8, 12, 4); c.fill(); c.fillStyle = '#3e3a7e';
    }
  }
  // near dunes in the dark (parallax 0.45)
  const dx = camX * 0.45, dy = 400 - camY * 0.45;
  c.fillStyle = '#7a6aa8'; c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) { const wx = x + dx; c.lineTo(x, dy + Math.sin(wx * 0.006) * 16 + Math.sin(wx * 0.017) * 5); }
  c.lineTo(W, H); c.closePath(); c.fill();
}

/* ---------- tiles ---------- */
function paintTileCastle(c, type, mask, v) {
  const rnd = mulberry(v * 7919 + type * 131 + mask * 17 + 33);
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8;
  if (type === TILE.SAND || type === TILE.ROCK) {
    const stone = type === TILE.SAND;
    c.save(); cornerClip(c, mask, 13); c.save(); c.clip();
    if (stone) {
      // pale lilac castle stones in rows of bricks
      c.fillStyle = '#c9bde6'; c.fillRect(-1, -1, T + 2, T + 2);
      c.strokeStyle = 'rgba(110,90,160,0.45)'; c.lineWidth = 1.4; c.beginPath();
      c.moveTo(-1, 20); c.lineTo(T + 1, 20);
      const o = (v % 2) * 20; c.moveTo(o + 10, 0); c.lineTo(o + 10, 20); c.moveTo((o + 30) % 40, 20); c.lineTo((o + 30) % 40, T);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(1, 2, 8, 2); c.fillRect(22, 22, 8, 2);
    } else {
      // pink coral blocks with little holes
      c.fillStyle = '#ff9fb8'; c.fillRect(-1, -1, T + 2, T + 2);
      c.fillStyle = 'rgba(200,70,110,0.35)'; for (let i = 0; i < 7; i++) { circ(c, 4 + rnd() * (T - 8), 4 + rnd() * (T - 8), 1.2 + rnd() * 1.4); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 3; i++) { circ(c, 4 + rnd() * (T - 8), 4 + rnd() * (T - 8), 1.6); c.fill(); }
    }
    if (!up) {
      c.fillStyle = stone ? '#e4dcf6' : '#ffc4d4'; c.fillRect(-1, -1, T + 2, 5);
    }
    if (!dn) { c.fillStyle = 'rgba(40,30,80,0.22)'; c.fillRect(0, T - 5, T, 5); }
    c.restore();
    forestOutline(c, mask, stone ? '#6a5a9a' : '#c44e7e', stone ? '#6a5a9a' : '#c44e7e');
    c.restore();
  } else if (type === TILE.BOARD) {
    // a wooden ledge with a golden trim
    const x0 = lf ? -2 : 1, x1 = rt ? T + 2 : T - 1;
    rr(c, x0, 2, x1 - x0, 12, lf || rt ? 3 : 5); fillStroke(c, '#b98a6a', '#6a4430', 1.8);
    c.fillStyle = '#d9a982'; c.fillRect(x0 + 3, 4, x1 - x0 - 6, 3);
    c.fillStyle = '#ffd86a'; c.fillRect(x0 + (lf ? 0 : 3), 11, x1 - x0 - (lf ? 0 : 3) - (rt ? 0 : 3), 2);
    c.strokeStyle = '#8a5e40'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(T / 2, 3); c.lineTo(T / 2, 13); c.stroke();
    if (!lf || !rt) { const px = !lf ? 5 : T - 9; rr(c, px, 13, 5, 9, 2); fillStroke(c, '#a07a5a', '#6a4430', 1.2); }
  } else if (type === TILE.CLOUD) {
    // a pearly scallop shell to stand on
    c.save(); c.translate(T / 2, 4);
    c.beginPath(); c.moveTo(-(lf ? T / 2 + 2 : 17), 0); c.lineTo(rt ? T / 2 + 2 : 17, 0);
    c.quadraticCurveTo(rt ? T / 2 + 2 : 18, 12, rt ? T / 2 : 10, 16); c.lineTo(lf ? -T / 2 : -10, 16); c.quadraticCurveTo(lf ? -T / 2 - 2 : -18, 12, -(lf ? T / 2 + 2 : 17), 0); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, 16); g.addColorStop(0, '#fff6fb'); g.addColorStop(1, '#f2c4dc');
    fillStroke(c, g, '#b06a9a', 1.8);
    c.strokeStyle = 'rgba(176,106,154,0.5)'; c.lineWidth = 1.1; c.beginPath(); for (const k of [-12, -4, 4, 12]) { c.moveTo(k, 1); c.lineTo(k * 0.7, 15); } c.stroke();
    c.fillStyle = 'rgba(200,235,255,0.6)'; ell(c, -6, 4, 5, 1.6); c.fill();
    if (v === 1 && lf && rt) kface(c, 0, 8, 0.7, { closed: true, ink: '#8a3a6a' });
    c.restore();
  }
}
// an iron gate with shells, x,y = top-left of its column, h = height in px; lift = how far it has gone up
function drawGate(c, x, y, h, lift) {
  c.save(); c.beginPath(); c.rect(x - 4, y, T + 8, h); c.clip();
  c.translate(0, -lift);
  c.fillStyle = 'rgba(40,30,70,0.55)'; c.fillRect(x + 2, y, T - 4, h);
  c.strokeStyle = '#6a6a9a'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); for (const bx of [8, 20, 32]) { c.moveTo(x + bx, y); c.lineTo(x + bx, y + h - 6); } c.stroke();
  c.strokeStyle = '#9a9ac8'; c.lineWidth = 2; c.beginPath(); for (const bx of [8, 20, 32]) { c.moveTo(x + bx - 1, y); c.lineTo(x + bx - 1, y + h - 8); } c.stroke();
  c.strokeStyle = '#6a6a9a'; c.lineWidth = 4; c.beginPath(); for (let yy = y + 30; yy < y + h - 10; yy += 60) { c.moveTo(x + 2, yy); c.lineTo(x + T - 2, yy); } c.stroke();
  for (const bx of [8, 20, 32]) { c.beginPath(); c.moveTo(x + bx - 4, y + h - 8); c.lineTo(x + bx, y + h); c.lineTo(x + bx + 4, y + h - 8); c.closePath(); fillStroke(c, '#9a9ac8', '#5a5a8a', 1.2); }
  for (let yy = y + 30; yy < y + h - 10; yy += 60) { c.save(); c.translate(x + T / 2, yy); c.scale(0.5, 0.5); ITEM_DRAW.shell(c, 0, 0, 1, 0); c.restore(); }
  c.restore();
}

/* ---------- decorations (world space, x,y = bottom centre) ---------- */
Object.assign(DECOR, {
  tower(c, x, y, t, s, h) {
    s = s || 1; h = h || 200; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    rr(c, -34, -h, 68, h, 6); fillStroke(c, '#b8a8e0', '#5a4a8a', 2.2);
    c.strokeStyle = 'rgba(90,74,138,0.35)'; c.lineWidth = 1.2; c.beginPath(); for (let yy = -h + 20; yy < 0; yy += 20) { c.moveTo(-34, yy); c.lineTo(34, yy); } c.stroke();
    for (let k = -2; k <= 2; k++) { rr(c, k * 14 - 6, -h - 14, 12, 16, 2); fillStroke(c, '#b8a8e0', '#5a4a8a', 1.6); }
    c.beginPath(); c.moveTo(-40, -h - 14); c.lineTo(0, -h - 70); c.lineTo(40, -h - 14); c.closePath(); fillStroke(c, '#ff8fb8', '#c4527e', 2);
    c.strokeStyle = '#5a4a8a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -h - 70); c.lineTo(0, -h - 96); c.stroke();
    c.beginPath(); c.moveTo(0, -h - 96); c.lineTo(22 + Math.sin(t * 4 + x) * 3, -h - 90); c.lineTo(0, -h - 82); c.closePath(); fillStroke(c, '#ffe46b', '#c49a1a', 1.2);
    const lit = 0.7 + Math.sin(t * 2.2 + x * 0.1) * 0.2;
    c.beginPath(); c.moveTo(-9, -h * 0.55 + 12); c.lineTo(-9, -h * 0.55); c.arc(0, -h * 0.55, 9, Math.PI, TAU); c.lineTo(9, -h * 0.55 + 12); c.closePath(); c.fillStyle = 'rgba(255,225,140,' + lit.toFixed(2) + ')'; c.fill(); c.strokeStyle = '#5a4a8a'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  },
  lamp(c, x, y, t, s) {
    // a lamp post with a glowing pearl
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -3, -84, 6, 84, 2); fillStroke(c, '#7a7aa8', '#4a4a7a', 1.4);
    const gl = c.createRadialGradient(0, -94, 2, 0, -94, 44); gl.addColorStop(0, 'rgba(255,240,220,0.75)'); gl.addColorStop(1, 'rgba(255,240,220,0)');
    c.fillStyle = gl; c.fillRect(-44, -138, 88, 88);
    circ(c, 0, -94, 9); const pg = c.createRadialGradient(-3, -97, 1, 0, -94, 9); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#f0dcff'); fillStroke(c, pg, '#9a83c9', 1.4);
    c.beginPath(); c.moveTo(-12, -86); c.quadraticCurveTo(0, -80, 12, -86); c.lineTo(9, -83); c.quadraticCurveTo(0, -78, -9, -83); c.closePath(); fillStroke(c, '#ffc4dc', '#c4527e', 1.2);
    c.restore();
  },
  coral(c, x, y, t, s, col) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
    const cl = col || '#ff8fa8';
    c.strokeStyle = '#c44e6e'; c.lineWidth = 8.5;
    const br = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.moveTo(0, -14); c.quadraticCurveTo(-12, -18, -14, -32); c.moveTo(0, -20); c.quadraticCurveTo(12, -24, 13, -40); c.moveTo(0, -26); c.lineTo(-2, -42); };
    br(); c.stroke(); c.strokeStyle = cl; c.lineWidth = 5.5; br(); c.stroke();
    c.restore();
  },
  seaweed(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
    for (const k of [-6, 0, 6]) { c.strokeStyle = '#3f9a7a'; c.lineWidth = 5; c.beginPath(); c.moveTo(k, 0); for (let i = 1; i <= 6; i++) c.lineTo(k + Math.sin(t * 2 + i * 0.9 + k) * 4, -i * 8 - Math.abs(k)); c.stroke(); c.strokeStyle = '#6fd0a8'; c.lineWidth = 2.4; c.stroke(); }
    c.restore();
  },
  banner(c, x, y, t, s) {
    // a hanging banner with a shell; y = where it hangs from
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#c49a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke();
    const sw = Math.sin(t * 1.5 + x) * 2;
    c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.lineTo(15 + sw, 52); c.lineTo(sw, 42); c.lineTo(-15 + sw, 52); c.closePath(); fillStroke(c, '#8f7ad8', '#4a3a8a', 1.6);
    c.save(); c.translate(sw * 0.6, 20); c.scale(0.7, 0.7); ITEM_DRAW.shell(c, 0, 0, 1, 0); c.restore();
    c.restore();
  },
  throne(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-34, 0); c.lineTo(-34, -60); c.quadraticCurveTo(-34, -120, 0, -126); c.quadraticCurveTo(34, -120, 34, -60); c.lineTo(34, 0); c.closePath(); fillStroke(c, '#ffd86a', '#c4902a', 2.4);
    c.save(); c.clip(); c.strokeStyle = 'rgba(196,144,42,0.5)'; c.lineWidth = 2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(0, -20); c.lineTo(k * 14, -130); c.stroke(); } c.restore();
    rr(c, -28, -44, 56, 14, 6); fillStroke(c, '#c96aa8', '#8a3a6a', 1.8);
    circ(c, 0, -104, 8); fillStroke(c, '#f0e6ff', '#9a83c9', 1.4);
    c.restore();
  }
});
function checkPearlLamp(c, ch, t) {
  // a clam on a post: it opens and its pearl lights up when she passes
  c.save(); c.translate(ch.x, ch.y);
  rr(c, -3, -86, 6, 86, 2); fillStroke(c, '#7a7aa8', '#4a4a7a', 1.4);
  const o = ch.on ? ch.open : 0;
  if (ch.on) { const gl = c.createRadialGradient(0, -98, 2, 0, -98, 50); gl.addColorStop(0, 'rgba(255,240,220,0.8)'); gl.addColorStop(1, 'rgba(255,240,220,0)'); c.fillStyle = gl; c.fillRect(-50, -148, 100, 100); }
  c.beginPath(); c.moveTo(-16, -88); c.quadraticCurveTo(0, -78, 16, -88); c.quadraticCurveTo(0, -94, -16, -88); fillStroke(c, '#ffc4dc', '#c4527e', 1.4);
  if (ch.on) { circ(c, 0, -96, 7); const pg = c.createRadialGradient(-2, -98, 1, 0, -96, 7); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#f0dcff'); fillStroke(c, pg, '#9a83c9', 1.2); }
  c.save(); c.translate(-16, -88); c.rotate(-o * 1.1);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -18, 32, 0); c.quadraticCurveTo(16, -6, 0, 0); fillStroke(c, '#ff9fc6', '#c4527e', 1.4);
  c.restore();
  if (ch.on) { heartPath(c, 20, -118 + Math.sin(t * 3) * 3, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.4); }
  c.restore();
}
function drawRoyalShop(c, x, y, t) {
  // the last plushie shop: a little royal tower with a crown
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  rr(c, -92, -190, 184, 190, 10); fillStroke(c, '#e6dcff', '#5a4a8a', 2.6);
  c.strokeStyle = 'rgba(90,74,138,0.3)'; c.lineWidth = 1.2; c.beginPath(); for (let yy = -170; yy < 0; yy += 20) { c.moveTo(-92, yy); c.lineTo(92, yy); } c.stroke();
  for (let k = -3; k <= 3; k++) { rr(c, k * 26 - 9, -206, 18, 18, 3); fillStroke(c, '#e6dcff', '#5a4a8a', 1.8); }
  // a big crown on top
  c.beginPath(); c.moveTo(-50, -206); c.lineTo(-50, -246); c.lineTo(-25, -226); c.lineTo(0, -258); c.lineTo(25, -226); c.lineTo(50, -246); c.lineTo(50, -206); c.closePath(); fillStroke(c, '#ffd86a', '#c4902a', 2.4);
  for (const [cx, cy, col] of [[-50, -248, '#ff8fb8'], [0, -260, '#9fd4ff'], [50, -248, '#a8eab8']]) { circ(c, cx, cy, 6); fillStroke(c, col, '#c4902a', 1.4); }
  // door, windows, sign
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(-26, -60); c.arc(0, -60, 26, Math.PI, TAU); c.lineTo(26, 0); c.closePath(); fillStroke(c, '#ffb3cf', '#c4527e', 2.2);
  heartPath(c, 0, -54, 9); fillStroke(c, '#ff6f9f', '#c4527e', 1.4);
  for (const [wx, id] of [[-56, 'pineapple'], [56, 'koala']]) { circ(c, wx, -84, 19); fillStroke(c, '#fff3c4', '#5a4a8a', 2.4); drawPlushie(c, id, wx, -83, 27); }
  rr(c, -66, -164, 132, 38, 18); fillStroke(c, '#ffe46b', '#c49a1a', 2.4);
  c.fillStyle = '#c4527e'; c.font = '700 22px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plushies', 0, -144);
  for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.26; drawSparkle(c, Math.cos(a) * 112, -150 + Math.sin(a * 1.3) * 50, 4 + Math.sin(t * 5 + i) * 2, '#fff7b0'); }
  c.restore();
}
function drawJelly(c, x, y, sq, t) {
  // a friendly jellyfish that bounces her up; x,y = bottom centre
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(60,40,110,0.2)'; ell(c, 0, -1, 20, 3.4); c.fill();
  c.scale(1 + sq * 0.3, 1 - sq * 0.45); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(200,140,230,0.9)'; c.lineWidth = 2.2;
  for (const k of [-12, -5, 2, 9, 15]) { c.beginPath(); c.moveTo(k, -9); c.quadraticCurveTo(k + Math.sin(t * 4 + k) * 3, -4, k + Math.sin(t * 4 + k + 1) * 2, -1); c.stroke(); }
  c.beginPath(); c.moveTo(-21, -9); c.bezierCurveTo(-22, -30, 22, -30, 21, -9); c.quadraticCurveTo(16, -6, 10, -9); c.quadraticCurveTo(5, -6, 0, -9); c.quadraticCurveTo(-5, -6, -10, -9); c.quadraticCurveTo(-16, -6, -21, -9); c.closePath();
  const g = c.createLinearGradient(0, -28, 0, -8); g.addColorStop(0, '#f7c4ff'); g.addColorStop(1, '#d99af0');
  c.globalAlpha = 0.95; fillStroke(c, g, '#9a5ac8', 2); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -9, -21, 5, 2.4, -0.4); c.fill();
  kface(c, 0, -15, 0.75, { closed: sq > 0.2, ink: '#6a2a8a' });
  c.restore();
}
