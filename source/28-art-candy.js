/* ================= ART: Candy Clouds (level 4) ================= */
// Pastel sky with a rainbow, candy mountains and a balloon; cake ground, chocolate blocks, candy canes,
// cotton-candy clouds and clouds that melt; decorations; the pinwheel checkpoint; the cake castle shop;
// the marshmallow spring; the cloud sea below; wind blowers and their gusts.

function drawCandyBackground(c, W, H, camX, camY, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#9fd8ff'); g.addColorStop(0.45, '#d9ccff'); g.addColorStop(0.75, '#ffd6ec'); g.addColorStop(1, '#ffe9f2');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // a big soft rainbow far away
  const rx = W * 0.55 - camX * 0.04, ry = 430 - camY * 0.05;
  c.save(); c.globalAlpha = 0.5; c.lineCap = 'butt';
  ['#ff9fb8', '#ffc98a', '#fff1a0', '#a8eab8', '#9fd4ff', '#c9b0ff'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 16; c.beginPath(); c.arc(rx, ry, 330 - i * 16, Math.PI, TAU); c.stroke(); });
  c.restore();
  // sparkly stars
  for (let i = 0; i < 16; i++) {
    const sx = ((i * 233.7 - camX * 0.06) % (W + 40) + W + 40) % (W + 40) - 20, sy = 30 + (i * 53 % 200);
    const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2 + i * 1.7));
    drawSparkle(c, sx, sy, 3 + a * 3, 'rgba(255,255,255,' + a.toFixed(2) + ')');
  }
  // a hot-air balloon drifting
  const bx = ((900 - camX * 0.1 + t * 8) % (W + 300) + W + 300) % (W + 300) - 150, by = 120 + Math.sin(t * 0.6) * 10 - camY * 0.1;
  c.save(); c.translate(bx, by); c.lineJoin = 'round';
  c.strokeStyle = '#a0788c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, 18); c.lineTo(-7, 40); c.moveTo(14, 18); c.lineTo(7, 40); c.stroke();
  c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-34, 10, -30, -34, 0, -34); c.bezierCurveTo(30, -34, 34, 10, 0, 30); c.closePath();
  fillStroke(c, '#ffb3cf', '#d9578a', 2);
  c.save(); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-8, -40, 16, 80); c.restore();
  c.strokeStyle = '#d9578a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-34, 10, -30, -34, 0, -34); c.bezierCurveTo(30, -34, 34, 10, 0, 30); c.stroke();
  rr(c, -8, 38, 16, 11, 3); fillStroke(c, '#e7ae73', '#9a6a3a', 1.4);
  kface(c, 0, -6, 1, { closed: true, ink: '#8c2a4a' });
  c.restore();
  // candy mountains: ice-cream scoops on cones (parallax 0.15)
  const off = camX * 0.15, span = 420, base = 360 - camY * 0.15;
  for (let i = Math.floor(off / span) - 1; i <= Math.floor((off + W) / span) + 1; i++) {
    const x = i * span - off + 120, r = mulberry(i * 31 + 7), s = 0.8 + r() * 0.5;
    const cols = [['#ffd1e4', '#ff9fc6'], ['#d9f2d9', '#a8dcb0'], ['#e6dcff', '#bba8f0'], ['#fff0c2', '#f2cf7a']][Math.abs(i) % 4];
    c.fillStyle = 'rgba(240,200,160,0.7)'; c.beginPath(); c.moveTo(x - 46 * s, base); c.lineTo(x, base + 120 * s); c.lineTo(x + 46 * s, base); c.closePath(); c.fill();
    c.fillStyle = cols[0]; c.beginPath(); c.arc(x, base - 4 * s, 56 * s, Math.PI, TAU); c.fill();
    c.fillStyle = cols[1]; for (let k = -2; k <= 2; k++) { circ(c, x + k * 22 * s, base - 2, 13 * s); c.fill(); }
  }
  // soft cloud banks drifting (parallax 0.3)
  const off2 = camX * 0.3, span2 = 360;
  for (let i = Math.floor(off2 / span2) - 1; i <= Math.floor((off2 + W) / span2) + 1; i++) {
    const x = i * span2 - off2 + Math.sin(t * 0.2 + i) * 10, y = 300 + (Math.abs(i) % 3) * 26 - camY * 0.3;
    c.fillStyle = 'rgba(255,255,255,0.75)'; cloudShape(c, x, y, 1.1); c.fill();
  }
}

/* ---------- tiles ---------- */
function paintTileCandy(c, type, mask, v) {
  const rnd = mulberry(v * 7919 + type * 131 + mask * 17 + 21);
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8;
  if (type === TILE.SAND || type === TILE.ROCK) {
    const cake = type === TILE.SAND;
    c.save(); cornerClip(c, mask, 13); c.save(); c.clip();
    if (cake) {
      c.fillStyle = '#ffe2ad'; c.fillRect(-1, -1, T + 2, T + 2);
      c.fillStyle = 'rgba(225,170,110,0.55)'; for (let i = 0; i < 6; i++) { circ(c, 3 + rnd() * (T - 6), (up ? 16 : 3) + rnd() * (T - (up ? 18 : 6)), 0.9 + rnd() * 0.8); c.fill(); }
      c.fillStyle = '#fff6ea'; c.fillRect(-1, 26, T + 2, 5);                       // cream layer
      c.fillStyle = 'rgba(255,150,190,0.35)'; c.fillRect(-1, 31, T + 2, 2);
    } else {
      c.fillStyle = '#a8674a'; c.fillRect(-1, -1, T + 2, T + 2);
      rr(c, 5, 5, T - 10, T - 10, 4); c.fillStyle = '#bd7d5c'; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)'; rr(c, 8, 8, T - 22, 5, 2.5); c.fill();
      c.strokeStyle = 'rgba(80,40,25,0.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(T, 0); c.lineTo(T - 5, 5); c.moveTo(0, T); c.lineTo(5, T - 5); c.stroke();
    }
    if (!up) {
      if (cake) {
        // pink frosting with drips and sprinkles
        c.fillStyle = '#ffb3cf';
        c.beginPath(); c.moveTo(-1, -1); c.lineTo(T + 1, -1); c.lineTo(T + 1, 8);
        for (let x = T; x >= -1; x -= 8) { const d = 3 + ((x * 7 + v * 13) % 9); c.quadraticCurveTo(x - 2, 8 + d, x - 4, 8 + d * 0.6); c.quadraticCurveTo(x - 6, 8, x - 8, 8); }
        c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-1, 1, T + 2, 2);
        const sp = ['#ffffff', '#fff1a0', '#a8e6ff', '#c9b0ff', '#a8eab8'];
        for (let i = 0; i < 5; i++) { c.save(); c.translate(4 + rnd() * (T - 8), 3 + rnd() * 4); c.rotate(rnd() * 3); c.fillStyle = sp[i]; c.fillRect(-2, -0.7, 4, 1.4); c.restore(); }
      } else {
        c.fillStyle = '#c98a68'; c.fillRect(-1, -1, T + 2, 4);
      }
    }
    if (!dn) { c.fillStyle = cake ? 'rgba(200,120,80,0.2)' : 'rgba(60,30,20,0.25)'; c.fillRect(0, T - 5, T, 5); }
    c.restore();
    forestOutline(c, mask, cake ? '#c4887a' : '#5e3424', cake ? '#d9578a' : '#5e3424');
    c.restore();
  } else if (type === TILE.BOARD) {
    // a candy cane bar to stand on
    const x0 = lf ? -2 : 2, x1 = rt ? T + 2 : T - 2;
    c.save(); rr(c, x0, 2, x1 - x0, 11, lf || rt ? 3 : 5.5); c.fillStyle = '#ffffff'; c.fill(); c.clip();
    c.fillStyle = '#ff7f9f'; for (let x = -20; x < T + 20; x += 12) { c.beginPath(); c.moveTo(x, 13); c.lineTo(x + 6, 13); c.lineTo(x + 14, 2); c.lineTo(x + 8, 2); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x0, 4, x1 - x0, 2);
    c.restore();
    rr(c, x0, 2, x1 - x0, 11, lf || rt ? 3 : 5.5); c.strokeStyle = '#c4527e'; c.lineWidth = 1.6; c.stroke();
    if (lf && rt) { c.fillStyle = '#c4527e'; c.fillRect(x0 - 1, 2.8, 2, 0); }
  } else if (type === TILE.CLOUD) {
    // a cotton-candy cloud (it stays)
    const puffs = [];
    for (let x = (lf ? -6 : 8); x <= (rt ? T + 6 : T - 8); x += 11) puffs.push(x);
    c.beginPath();
    for (const x of puffs) { c.moveTo(x + 11, 11); c.arc(x, 11, 11, 0, TAU); }
    c.rect(lf ? -2 : 5, 9, T - (lf ? -2 : 5) - (rt ? -2 : 5), 12);
    c.lineWidth = 3.4; c.strokeStyle = '#e88ab8'; c.stroke(); c.fillStyle = '#ffd6ea'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; for (const x of puffs) { ell(c, x - 3, 6, 5, 2.6, -0.3); c.fill(); }
    c.fillStyle = '#ffbcdc'; c.fillRect(lf ? 0 : 6, 17, T - (lf ? 0 : 6) - (rt ? 0 : 6), 5);
    if (v === 1 && lf && rt) kface(c, T / 2, 12, 0.8, { closed: true, ink: '#b0407a' });
  }
}
// a melting cloud: drawn on its own (k = 0..1 how much is left), x,y = tile top-left
function drawMeltCloud(c, x, y, k, t, shake) {
  if (k <= 0.02) return;
  c.save(); c.translate(x + T / 2 + (shake ? Math.sin(t * 50) * 1.5 * shake : 0), y + 12);
  c.scale(0.5 + 0.5 * k, k); c.globalAlpha = Math.min(1, 0.3 + k);
  c.beginPath();
  for (const [dx, dy, r] of [[-11, 1, 9], [0, -3, 11], [11, 1, 9]]) { c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); }
  c.lineWidth = 3; c.strokeStyle = '#d97ab0'; c.stroke(); c.fillStyle = '#ffc4e1'; c.fill();
  c.fillStyle = 'rgba(255,255,255,0.75)'; ell(c, -6, -6, 4, 2, -0.3); c.fill();
  if (shake) { c.fillStyle = '#ffc4e1'; for (const dx of [-7, 2, 9]) { ell(c, dx, 10 + shake * 4, 1.8, 2.5 + shake * 3); c.fill(); } }
  kface(c, 0, 1, 0.65, { closed: !shake, ink: '#a03a70' });
  c.restore();
}

/* ---------- decorations (world space, x,y = bottom centre) ---------- */
Object.assign(DECOR, {
  lolly(c, x, y, t, s, h) {
    // a lollipop tree; h = its height in px (a pigeon may sit on top)
    s = s || 1; h = h || 110; c.save(); c.translate(x, y); c.lineJoin = 'round';
    rr(c, -3, -h + 20, 6, h - 20, 3); fillStroke(c, '#ffffff', '#c49aac', 1.4);
    c.strokeStyle = '#ffb3cf'; c.lineWidth = 2; for (let yy = -h + 26; yy < -4; yy += 9) { c.beginPath(); c.moveTo(-3, yy); c.lineTo(3, yy - 4); c.stroke(); }
    c.save(); c.translate(0, -h); c.scale(s, s);
    circ(c, 0, 0, 22); fillStroke(c, '#ffd1e4', '#d9578a', 2);
    c.strokeStyle = '#ff7fab'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 14; a += 0.25) c.lineTo(Math.cos(a + t * 0.5) * a * 1.45, Math.sin(a + t * 0.5) * a * 1.45); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -8, -10, 5, 2.6, -0.6); c.fill();
    c.restore(); c.restore();
  },
  gumdrops(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    for (const [dx, col, ol] of [[-12, '#ff9fb8', '#c4527e'], [10, '#a8e6c8', '#3f9a6a'], [-1, '#c9b0ff', '#7a62c8']]) {
      c.beginPath(); c.moveTo(dx - 10, 0); c.quadraticCurveTo(dx - 11, -19, dx, -19); c.quadraticCurveTo(dx + 11, -19, dx + 10, 0); c.closePath(); fillStroke(c, col, ol, 1.4);
      c.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 5; k++) { circ(c, dx - 6 + ((k * 7) % 12), -4 - ((k * 5) % 13), 0.9); c.fill(); }
    }
    c.restore();
  },
  cottontree(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, -60); c.lineTo(6, 0); c.closePath(); fillStroke(c, '#fff1d6', '#c49a7a', 1.4);
    blobs(c, [[0, -78, 26], [-20, -66, 18], [20, -66, 18], [0, -100, 18]], '#ffc4e1', '#d97ab0', 3);
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -8, -92, 7, 3.5, -0.4); c.fill();
    c.restore();
  },
  rainbow(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'butt';
    ['#ff9fb8', '#ffc98a', '#fff1a0', '#a8eab8', '#9fd4ff', '#c9b0ff'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 40 - i * 5, Math.PI, TAU); c.stroke(); });
    blobs(c, [[-38, -2, 8], [-28, 0, 6]], '#ffffff', '#c9d8f0', 2.5); blobs(c, [[38, -2, 8], [28, 0, 6]], '#ffffff', '#c9d8f0', 2.5);
    c.restore();
  },
  balloon(c, x, y, t, s, col) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    const sw = Math.sin(t * 1.5 + x * 0.01) * 4;
    c.strokeStyle = '#a0788c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw, -30, sw * 0.6, -58); c.stroke();
    c.save(); c.translate(sw * 0.6, -70); heartPath(c, 0, 0, 13); fillStroke(c, col || '#ff8fb8', '#c4527e', 1.6);
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -5, -5, 3, 1.6, -0.6); c.fill(); c.restore();
    c.restore();
  },
  icecream(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-14, -34); c.lineTo(0, 0); c.lineTo(14, -34); c.closePath(); fillStroke(c, '#f2c48a', '#b8803a', 1.6);
    c.strokeStyle = 'rgba(184,128,58,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, -32); c.lineTo(4, -10); c.moveTo(9, -32); c.lineTo(-4, -10); c.stroke();
    circ(c, 0, -42, 14); fillStroke(c, '#c9f0dc', '#4fa87a', 1.6);
    circ(c, 0, -60, 12); fillStroke(c, '#ffd1e4', '#d9578a', 1.6);
    circ(c, 2, -74, 4); fillStroke(c, '#ff5a6a', '#b8323a', 1.2);
    kface(c, 0, -42, 0.7, { closed: true, ink: '#2f7a5a' });
    c.restore();
  }
});
function checkPinwheel(c, ch, t) {
  // a pinwheel on a candy-cane pole: it spins once she passes
  c.save(); c.translate(ch.x, ch.y); c.lineJoin = 'round';
  rr(c, -3, -96, 6, 96, 3); fillStroke(c, '#ffffff', '#c4527e', 1.4);
  c.save(); rr(c, -3, -96, 6, 96, 3); c.clip(); c.fillStyle = '#ff7f9f'; for (let y = -100; y < 0; y += 12) { c.beginPath(); c.moveTo(-4, y); c.lineTo(4, y - 5); c.lineTo(4, y + 1); c.lineTo(-4, y + 6); c.closePath(); c.fill(); } c.restore();
  c.save(); c.translate(0, -100); c.rotate(ch.on ? t * 6 : 0.3);
  const cols = ch.on ? ['#ff8fb8', '#fff1a0', '#9fd4ff', '#a8eab8'] : ['#e6dce4', '#f2eef0', '#e6dce4', '#f2eef0'];
  for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.quadraticCurveTo(14, -20, 16, -6); c.closePath(); fillStroke(c, cols[i], ch.on ? '#c4527e' : '#b8a8b4', 1.4); c.restore(); }
  circ(c, 0, 0, 4); fillStroke(c, '#ffe46b', '#c49a1a', 1.2);
  c.restore();
  if (ch.on) { heartPath(c, 18, -122 + Math.sin(t * 3) * 3, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.4); }
  c.restore();
}
function drawCakeShop(c, x, y, t) {
  // the plushie shop: a three-tier cake castle
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  const tier = (w, h, yb, col, frost) => {
    rr(c, -w / 2, yb - h, w, h, 10); fillStroke(c, col, '#c4887a', 2.4);
    c.fillStyle = frost; c.beginPath(); c.moveTo(-w / 2 + 4, yb - h + 2);
    for (let xx = -w / 2 + 4; xx <= w / 2 - 4; xx += 16) { c.lineTo(xx + 8, yb - h + 2); c.quadraticCurveTo(xx + 12, yb - h + 18, xx + 16, yb - h + 2); }
    c.lineTo(w / 2 - 4, yb - h - 4); c.lineTo(-w / 2 + 4, yb - h - 4); c.closePath(); c.fill();
    rr(c, -w / 2 - 3, yb - h - 6, w + 6, 9, 4.5); fillStroke(c, frost, '#d9578a', 1.6);
  };
  tier(200, 110, 0, '#ffe2ad', '#ffb3cf');
  tier(150, 70, -110, '#fff0d6', '#c9f0dc');
  tier(96, 56, -180, '#ffe2ad', '#ffd1e4');
  // cherries and candles on top
  for (const dx of [-30, 0, 30]) { rr(c, dx - 3, -262, 6, 22, 2); fillStroke(c, '#c9b0ff', '#7a62c8', 1.2); const f = 1 + Math.sin(t * 9 + dx) * 0.15; c.save(); c.translate(dx, -268); c.scale(f, 1 / f); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(4, -1, 0, 2); c.quadraticCurveTo(-4, -1, 0, -8); c.fillStyle = '#ffb83a'; c.fill(); c.restore(); }
  for (const dx of [-60, 60]) { circ(c, dx, -186, 6); fillStroke(c, '#ff5a6a', '#b8323a', 1.4); }
  // door and windows
  c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -54); c.arc(0, -54, 24, Math.PI, TAU); c.lineTo(24, 0); c.closePath(); fillStroke(c, '#ffb3cf', '#c4527e', 2.2);
  heartPath(c, 0, -48, 9); fillStroke(c, '#ff6f9f', '#c4527e', 1.4);
  circ(c, 14, -30, 2.3); c.fillStyle = '#ffe46b'; c.fill();
  for (const [wx, id] of [[-62, 'bunny'], [62, 'sheep']]) { circ(c, wx, -58, 19); fillStroke(c, '#d7f3ff', '#c4527e', 2.4); drawPlushie(c, id, wx, -57, 27); }
  rr(c, -66, -152, 132, 38, 18); fillStroke(c, '#ffe46b', '#c49a1a', 2.4);
  c.fillStyle = '#c4527e'; c.font = '700 22px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plushies', 0, -132);
  for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.57; drawSparkle(c, Math.cos(a) * 110, -150 + Math.sin(a * 1.3) * 40, 4 + Math.sin(t * 5 + i) * 2, '#fff7b0'); }
  c.restore();
}
function drawMarshmallow(c, x, y, sq, t) {
  // a big squishy marshmallow that bounces her up; x,y = bottom centre
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(160,90,120,0.15)'; ell(c, 0, -1, 22, 3.5); c.fill();
  c.scale(1 + sq * 0.3, 1 - sq * 0.45); c.lineJoin = 'round';
  rr(c, -19, -22, 38, 22, 9); fillStroke(c, '#ffe0ee', '#d97ab0', 2);
  ell(c, 0, -22, 19, 5); fillStroke(c, '#fff4fa', '#d97ab0', 1.8);
  c.fillStyle = 'rgba(255,170,210,0.45)'; rr(c, -19, -10, 38, 5, 2.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, -9, -23, 6, 1.6); c.fill();
  kface(c, 0, -12, 0.75, { closed: sq > 0.2, ink: '#a03a70' });
  c.restore();
}
function drawCloudSea(c, w, x0, x1, t) {
  // the soft clouds far below: falling in costs a heart
  const top = w.waterY - 4;
  const g = c.createLinearGradient(0, top, 0, w.pxH); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffd6ea');
  c.fillStyle = g; c.fillRect(x0, top + 6, x1 - x0, w.pxH - top);
  c.beginPath();
  for (let x = x0 + 8; x < x1 + 8; x += 22) { const y = top + 6 + Math.sin(x * 0.05 + t * 1.2) * 3; const r = 13 + ((x * 3) % 7); c.moveTo(x + r, y); c.arc(Math.min(x, x1 - 6), y, r, Math.PI, TAU); }
  c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = 'rgba(232,160,200,0.7)'; c.lineWidth = 2; c.stroke();
  c.fillRect(x0, top + 6, x1 - x0, 8);
}
// a wind blower cloud and its gusts: z = { x0, x1, dir, on (blowing now), k (0..1 strength), y }
function drawWind(c, z, t, camX, viewW) {
  const left = z.x0 * T, right = (z.x1 + 1) * T, bx = z.dir > 0 ? left - 10 : right + 10, by = z.by;
  if (z.k > 0.05) {
    c.save(); c.globalAlpha = z.k * 0.8; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const lane = 70 + (i * 61) % 380, len = 60 + (i % 3) * 30, sp = 420 + (i % 4) * 60;
      let px = ((t * sp + i * 157) % (right - left + len)); px = z.dir > 0 ? left + px - len : right - px + len;
      if (px < left - len || px > right + len || px < camX - 100 || px > camX + viewW + 100) continue;
      c.beginPath(); c.moveTo(px, lane); c.quadraticCurveTo(px + z.dir * len * 0.5, lane - 6, px + z.dir * len, lane); c.stroke();
    }
    c.restore();
  }
  // the blower: a cloud with puffed cheeks
  c.save(); c.translate(bx, by); c.scale(z.dir > 0 ? 1 : -1, 1);
  const p = 1 + z.puff * 0.12;
  c.scale(p, p);
  blobs(c, [[-22, 4, 16], [0, -6, 22], [20, 4, 16], [-4, 10, 15]], '#ffffff', '#b9c8f0', 3);
  c.fillStyle = '#4a5a8a';
  if (z.k > 0.5) { c.strokeStyle = '#4a5a8a'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(-6, -2, 2.4, Math.PI * 1.15, Math.PI * 1.85); c.arc(8, -2, 2.4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else { ell(c, -6, -2, 1.8, 2.2); c.fill(); ell(c, 8, -2, 1.8, 2.2); c.fill(); }
  c.fillStyle = 'rgba(255,140,180,0.55)'; ell(c, -12, 6, 4 + z.puff * 2, 2.6 + z.puff); c.fill(); ell(c, 14, 6, 4 + z.puff * 2, 2.6 + z.puff); c.fill();
  c.fillStyle = '#4a5a8a'; ell(c, 20, 6, z.k > 0.5 ? 3 : 2, z.k > 0.5 ? 3.5 : 1.2); c.fill();
  c.restore();
}
