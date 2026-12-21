/* ================= ART: Mushroom Forest (level 2) ================= */
// Sunset sky, tree layers and fireflies; forest tiles; decorations; the lantern checkpoint;
// the hollow-tree plushie shop; bouncy mushrooms; falling leaves; spore clouds.

function forestTrees(c, W, H, off, baseY, col, size, spacing, seed, shrooms) {
  // one parallax band of round trees (and, if given colours, giant mushrooms)
  c.fillStyle = col; c.fillRect(0, baseY, W, H - baseY);
  const first = Math.floor(off / spacing) - 1, last = Math.floor((off + W) / spacing) + 1;
  for (let i = first; i <= last; i++) {
    const r = mulberry(i * 7919 + seed), a = r(), b = r(), x = i * spacing - off + (a - 0.5) * spacing * 0.6, s = size * (0.7 + b * 0.6);
    if (shrooms && r() < 0.3) {
      c.fillStyle = shrooms[0]; rr(c, x - s * 0.09, baseY - s * 0.74, s * 0.18, s * 0.8, s * 0.07); c.fill();
      c.fillStyle = shrooms[1]; c.beginPath(); c.moveTo(x - s * 0.48, baseY - s * 0.68);
      c.bezierCurveTo(x - s * 0.5, baseY - s * 1.22, x + s * 0.5, baseY - s * 1.22, x + s * 0.48, baseY - s * 0.68);
      c.quadraticCurveTo(x, baseY - s * 0.6, x - s * 0.48, baseY - s * 0.68); c.fill();
      c.fillStyle = shrooms[2]; for (const [dx, dy, k] of [[-0.22, -0.92, 0.07], [0.12, -1.02, 0.06], [0.3, -0.82, 0.05]]) { circ(c, x + dx * s, baseY + dy * s, k * s); c.fill(); }
      c.fillStyle = col;
    } else {
      c.fillRect(x - s * 0.06, baseY - s * 0.7, s * 0.12, s * 0.72);
      c.beginPath();
      for (const [dx, dy, k] of [[0, -0.95, 0.42], [-0.3, -0.72, 0.32], [0.3, -0.74, 0.33], [0.05, -0.62, 0.3]]) { c.moveTo(x + dx * s + k * s, baseY + dy * s); c.arc(x + dx * s, baseY + dy * s, k * s, 0, TAU); }
      c.fill();
    }
  }
}
function drawForestBackground(c, W, H, camX, camY, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#b3a4f2'); g.addColorStop(0.38, '#f7b8d6'); g.addColorStop(0.62, '#ffd9b3'); g.addColorStop(1, '#ffe8c6');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // the low sun, already sleepy
  const sx = W * 0.7, sy = 236 - camY * 0.05;
  const glow = c.createRadialGradient(sx, sy, 40, sx, sy, 200);
  glow.addColorStop(0, 'rgba(255,240,190,0.8)'); glow.addColorStop(1, 'rgba(255,220,190,0)');
  c.fillStyle = glow; c.fillRect(sx - 200, sy - 200, 400, 400);
  c.fillStyle = 'rgba(255,250,228,0.1)';
  for (let i = 0; i < 5; i++) {
    const a = 1.95 + i * 0.24 + Math.sin(t * 0.3 + i) * 0.03, l = 1000;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - 0.05) * l, sy + Math.sin(a - 0.05) * l); c.lineTo(sx + Math.cos(a + 0.05) * l, sy + Math.sin(a + 0.05) * l); c.closePath(); c.fill();
  }
  c.save(); c.translate(sx, sy);
  circ(c, 0, 0, 50); fillStroke(c, '#ffd77e', '#ffab55', 3);
  c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -17, -20, 11, 6, -0.6); c.fill();
  kface(c, 0, 5, 3.2, { closed: true, ink: '#b8641c' });
  c.restore();
  // pink clouds drifting
  const span = 2000;
  for (const [cx, cy, s] of [[120, 80, 1], [650, 135, 0.75], [1150, 60, 1.15], [1600, 115, 0.85]]) {
    const x = ((cx - camX * 0.08 + t * 5) % span + span) % span - 150;
    if (x > W + 150) continue;
    c.fillStyle = 'rgba(255,238,247,0.92)'; cloudShape(c, x, cy - camY * 0.1, s); c.fill();
  }
  // tree layers: far lilac hills, then teal trees with giant mushrooms
  forestTrees(c, W, H, camX * 0.1, 330 - camY * 0.1, '#cdb6ea', 120, 105, 11, null);
  forestTrees(c, W, H, camX * 0.22, 374 - camY * 0.2, '#abd0c2', 150, 150, 23, ['#efe2d6', '#f4a9c6', '#ffe6f0']);
  // fireflies
  const span2 = W + 160;
  for (let i = 0; i < 24; i++) {
    const fx = ((i * 211.7 + Math.sin(t * 0.45 + i * 1.3) * 36 - camX * 0.35) % span2 + span2) % span2 - 80;
    const fy = 90 + (i * 67 % 330) + Math.sin(t * 0.7 + i * 2.3) * 20 - camY * 0.2;
    const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.2 + i * 1.9));
    c.fillStyle = 'rgba(255,250,170,' + (0.3 * a).toFixed(3) + ')'; circ(c, fx, fy, 8); c.fill();
    c.fillStyle = 'rgba(255,255,220,' + (0.95 * a).toFixed(3) + ')'; circ(c, fx, fy, 2.2); c.fill();
  }
  // near bushes (seen through the streams)
  const dx = camX * 0.45, dy = 404 - camY * 0.45;
  c.fillStyle = '#8fc79a'; c.strokeStyle = '#6fae7e'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) { const wx = x + dx; c.lineTo(x, dy + Math.sin(wx * 0.011) * 10 + Math.abs(Math.sin(wx * 0.04)) * -9); }
  c.lineTo(W, H); c.closePath(); c.fill(); c.stroke();
}

/* ---------- tiles ---------- */
function forestOutline(c, mask, col, top) {
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8, r = 13;
  c.lineWidth = 2.4; c.lineCap = 'round';
  c.strokeStyle = top; c.beginPath();
  if (!up) { c.moveTo(!lf ? r : -1, 1.2); c.lineTo(!rt ? T - r : T + 1, 1.2); }
  if (!up && !lf) { c.moveTo(1.2, r); c.quadraticCurveTo(1.2, 1.2, r, 1.2); }
  if (!up && !rt) { c.moveTo(T - r, 1.2); c.quadraticCurveTo(T - 1.2, 1.2, T - 1.2, r); }
  c.stroke();
  c.strokeStyle = col; c.beginPath();
  if (!rt) { c.moveTo(T - 1.2, !up ? r : -1); c.lineTo(T - 1.2, !dn ? T - r : T + 1); }
  if (!dn) { c.moveTo(!lf ? r : -1, T - 1.2); c.lineTo(!rt ? T - r : T + 1, T - 1.2); }
  if (!lf) { c.moveTo(1.2, !up ? r : -1); c.lineTo(1.2, !dn ? T - r : T + 1); }
  if (!dn && !rt) { c.moveTo(T - 1.2, T - r); c.quadraticCurveTo(T - 1.2, T - 1.2, T - r, T - 1.2); }
  if (!dn && !lf) { c.moveTo(r, T - 1.2); c.quadraticCurveTo(1.2, T - 1.2, 1.2, T - r); }
  c.stroke();
}
function paintTileForest(c, type, mask, v) {
  const rnd = mulberry(v * 7919 + type * 131 + mask * 17 + 5);
  const up = mask & 1, rt = mask & 2, lf = mask & 8, dn = mask & 4;
  if (type === TILE.SAND || type === TILE.ROCK) {
    const soil = type === TILE.SAND;
    c.save();
    cornerClip(c, mask, 13);
    c.save(); c.clip();
    c.fillStyle = soil ? '#cf976a' : '#c7bcae'; c.fillRect(-1, -1, T + 2, T + 2);
    for (let i = 0; i < (soil ? 6 : 4); i++) {
      const x = 4 + rnd() * (T - 8), y = (up ? 3 : 15) + rnd() * (T - (up ? 6 : 18));
      if (soil) { c.fillStyle = rnd() < 0.3 ? '#e6b98c' : '#ad7650'; ell(c, x, y, 1.5 + rnd() * 1.4, 1 + rnd(), rnd() * 3); c.fill(); }
      else { c.strokeStyle = 'rgba(100,80,60,0.32)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4 + rnd() * 4, y + rnd() * 4 - 2); c.stroke(); }
    }
    if (soil && rnd() < 0.35) { const x = 6 + rnd() * 24, y = (up ? 18 : 20) + rnd() * 12; c.strokeStyle = '#94603e'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 4, x + 10, y + 1); c.stroke(); }
    if (!soil && rnd() < 0.6) { c.fillStyle = 'rgba(255,255,255,0.25)'; ell(c, 8 + rnd() * 20, 16 + rnd() * 14, 6, 3.5); c.fill(); }
    if (!up) {
      // grass (or moss) on top, with a soft scalloped fringe
      c.fillStyle = soil ? '#86cf6a' : '#9ad67c';
      c.beginPath(); c.moveTo(-1, -1); c.lineTo(T + 1, -1); c.lineTo(T + 1, 8);
      for (let x = T; x >= -1; x -= 5) c.lineTo(x, 8.5 + Math.abs(Math.sin(x * 0.63 + v)) * 3);
      c.closePath(); c.fill();
      c.fillStyle = soil ? '#b4ea8e' : '#c6f0a4'; c.fillRect(-1, -1, T + 2, 3.6);
      if (rnd() < 0.3) {
        const fx = 8 + rnd() * 24; c.fillStyle = rnd() < 0.5 ? '#ffffff' : '#ffb3cf';
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(c, fx + Math.cos(a) * 1.8, 4 + Math.sin(a) * 1.8, 1.3); c.fill(); }
        c.fillStyle = '#ffd84a'; circ(c, fx, 4, 1); c.fill();
      }
    }
    if (!dn) { c.fillStyle = soil ? 'rgba(90,50,30,0.25)' : 'rgba(90,70,50,0.22)'; c.fillRect(0, T - 6, T, 6); }
    c.restore();
    forestOutline(c, mask, soil ? '#7a4f35' : '#7a6650', '#4f8a3c');
    c.restore();
  } else if (type === TILE.BOARD) {
    // a mossy branch to stand on
    const x0 = lf ? -2 : 2, x1 = rt ? T + 2 : T - 2;
    rr(c, x0, 3, x1 - x0, 12, lf || rt ? 4 : 6); fillStroke(c, '#bd875a', '#6b4428', 1.8);
    c.strokeStyle = '#94643e'; c.lineWidth = 1.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0 + 5, 9); c.lineTo(x0 + 14, 9.5); c.moveTo(T / 2 + 2, 11.5); c.lineTo(T / 2 + 11, 11); c.stroke();
    c.fillStyle = '#9ad67c';
    c.beginPath(); c.moveTo(x0 + 2, 6);
    for (let x = x0 + 2; x <= x1 - 2; x += 4) c.lineTo(x, 2.6 + Math.sin(x * 0.8 + v) * 1.1);
    c.lineTo(x1 - 2, 6); c.closePath(); c.fill();
    if (!lf || !rt) { const ex = !lf ? x0 + 1.5 : x1 - 1.5; ell(c, ex, 9, 3.2, 6); fillStroke(c, '#ecc394', '#6b4428', 1.4); c.strokeStyle = '#bd875a'; c.lineWidth = 0.8; ell(c, ex, 9, 1.4, 2.8); c.stroke(); }
    if (v === 2) { c.save(); c.translate(T * 0.62, 4); c.rotate(-0.7); ell(c, 0, -4, 3, 5.5); fillStroke(c, '#7fcf6a', '#3f8a3a', 1); c.restore(); }
  } else if (type === TILE.CLOUD) {
    // a fluffy clump of leaves high in the trees
    const puffs = [];
    for (let x = (lf ? -6 : 8); x <= (rt ? T + 6 : T - 8); x += 11) puffs.push(x);
    c.beginPath();
    for (const x of puffs) { c.moveTo(x + 11, 12); c.arc(x, 12, 11, 0, TAU); }
    c.rect(lf ? -2 : 5, 10, T - (lf ? -2 : 5) - (rt ? -2 : 5), 12);
    c.lineWidth = 4; c.strokeStyle = '#3f8a3a'; c.stroke(); c.fillStyle = '#7fcf6a'; c.fill();
    c.fillStyle = '#a5e38a'; for (const x of puffs) { ell(c, x - 2, 7, 5, 3, -0.3); c.fill(); }
    c.fillStyle = '#62b25a'; c.fillRect(lf ? 0 : 6, 18, T - (lf ? 0 : 6) - (rt ? 0 : 6), 4);
    if (v === 1 && lf && rt) kface(c, T / 2, 13, 0.8, { closed: true, ink: '#2f6a2a' });
    if (v === 3) { c.fillStyle = '#ff6f7f'; circ(c, 12, 16, 2.4); c.fill(); circ(c, 16.5, 18, 2.4); c.fill(); }
  }
}

/* ---------- decorations (world space, x,y = bottom centre) ---------- */
function blobs(c, list, fill, stroke, lw) {
  // overlapping circles with one clean outline (stroke first, then fill on top)
  c.beginPath();
  for (const [dx, dy, r] of list) { c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); }
  c.lineWidth = lw || 4; c.strokeStyle = stroke; c.stroke(); c.fillStyle = fill; c.fill();
}
Object.assign(DECOR, {
  tree(c, x, y, t, s, face) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-14, -5, -12, -22); c.lineTo(-10, -122); c.lineTo(10, -122); c.lineTo(12, -22); c.quadraticCurveTo(14, -5, 28, 0); c.closePath();
    fillStroke(c, '#bd875a', '#6b4428', 2);
    c.strokeStyle = '#94643e'; c.lineWidth = 1.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, -30); c.quadraticCurveTo(-6, -60, -3, -92); c.moveTo(5, -48); c.quadraticCurveTo(7, -72, 4, -104); c.stroke();
    if (face) kface(c, 0, -50, 1.1, { closed: true, ink: '#5a3218' });
    c.translate(Math.sin(t * 1.2 + x * 0.01) * 1.5, 0);
    blobs(c, [[0, -152, 46], [-38, -128, 34], [38, -130, 36], [-18, -112, 30], [22, -110, 30], [2, -180, 30]], '#7fcf7a', '#3f8a3a', 4);
    c.fillStyle = '#a5e38a'; for (const [dx, dy, r] of [[-12, -170, 14], [-46, -136, 10], [28, -146, 12]]) { ell(c, dx, dy, r, r * 0.6, -0.4); c.fill(); }
    c.fillStyle = '#ff7f8f'; for (const [dx, dy] of [[20, -120], [-30, -112], [8, -150], [-8, -128]]) { circ(c, dx, dy, 3.2); c.fill(); }
    c.restore();
  },
  bush(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    blobs(c, [[-14, -10, 12], [0, -16, 15], [14, -10, 12]], '#6fc46a', '#3f8a3a', 3.5);
    c.fillStyle = '#9ad67c'; ell(c, -4, -24, 6, 3.5, -0.3); c.fill();
    c.fillStyle = '#ff6f8a'; for (const [dx, dy] of [[-12, -9], [6, -15], [14, -7]]) { circ(c, dx, dy, 2.6); c.fill(); }
    c.restore();
  },
  fern(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    for (const k of [-1.1, -0.55, 0, 0.55, 1.1]) {
      c.save(); c.rotate(k * 0.55 + Math.sin(t * 1.5 + k * 2 + x) * 0.04);
      ell(c, 0, -13, 3.6, 13); fillStroke(c, k === 0 ? '#8fdc78' : '#76cc66', '#3f8a3a', 1.2);
      c.strokeStyle = '#4f9a48'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -24); c.stroke();
      c.restore();
    }
    c.restore();
  },
  flower(c, x, y, t, s, col) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#4f9a48'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2, -7, 0, -14); c.stroke();
    ell(c, 4, -6, 3.5, 1.8, -0.5); c.fillStyle = '#7fcf6a'; c.fill();
    c.translate(0, -16); c.rotate(Math.sin(t * 2 + x) * 0.1);
    c.fillStyle = col || '#ffb3cf'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ell(c, Math.cos(a) * 4, Math.sin(a) * 4, 3.4, 2.6, a); c.fill(); }
    circ(c, 0, 0, 2.6); c.fillStyle = '#ffd84a'; c.fill();
    c.restore();
  },
  lantern(c, x, y, t, s, on) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -3, -92, 6, 92, 2); fillStroke(c, '#bd875a', '#6b4428', 1.4);
    c.strokeStyle = '#6b4428'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -88); c.quadraticCurveTo(10, -95, 22, -90); c.stroke();
    c.translate(22, -90); c.rotate(Math.sin(t * 1.8 + x * 0.02) * 0.08);
    c.strokeStyle = '#6b4428'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 8); c.stroke();
    if (on) { const gl = c.createRadialGradient(0, 22, 4, 0, 22, 50); gl.addColorStop(0, 'rgba(255,235,150,0.7)'); gl.addColorStop(1, 'rgba(255,235,150,0)'); c.fillStyle = gl; c.fillRect(-50, -28, 100, 100); }
    ell(c, 0, 22, 12, 14); fillStroke(c, on ? '#ffd27a' : '#d9c8ea', on ? '#c9781e' : '#8a74a8', 1.8);
    c.strokeStyle = on ? 'rgba(200,120,30,0.5)' : 'rgba(120,100,160,0.45)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-6, 10); c.quadraticCurveTo(-10, 22, -6, 34); c.moveTo(6, 10); c.quadraticCurveTo(10, 22, 6, 34); c.stroke();
    rr(c, -6, 6, 12, 4, 1.5); fillStroke(c, '#b9845a', '#6b4428', 1); rr(c, -6, 34, 12, 4, 1.5); fillStroke(c, '#b9845a', '#6b4428', 1);
    kface(c, 0, 22, 0.75, { closed: !on, ink: on ? '#8a4a10' : '#5a4a7a' });
    c.restore();
  },
  stump(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-21, 0); c.quadraticCurveTo(-15, -4, -15, -12); c.lineTo(-15, -26); c.lineTo(15, -26); c.lineTo(15, -12); c.quadraticCurveTo(15, -4, 21, 0); c.closePath();
    fillStroke(c, '#bd875a', '#6b4428', 1.8);
    ell(c, 0, -26, 15, 5); fillStroke(c, '#efc99a', '#6b4428', 1.6);
    c.strokeStyle = '#c99a6a'; c.lineWidth = 1; ell(c, 0, -26, 9, 3); c.stroke(); ell(c, 0, -26, 4, 1.4); c.stroke();
    c.fillStyle = '#9ad67c'; ell(c, -10, -4, 6, 2.5); c.fill();
    c.restore();
  },
  log(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -36, -22, 72, 22, 11); fillStroke(c, '#bd875a', '#6b4428', 1.8);
    c.strokeStyle = '#94643e'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, -14); c.lineTo(-6, -14); c.moveTo(4, -8); c.lineTo(22, -8); c.stroke();
    ell(c, 30, -11, 6, 10); fillStroke(c, '#efc99a', '#6b4428', 1.4); c.strokeStyle = '#c99a6a'; c.lineWidth = 1; ell(c, 30, -11, 3, 5); c.stroke();
    c.fillStyle = '#9ad67c'; ell(c, -14, -22, 10, 3); c.fill();
    c.restore();
  },
  shroomhouse(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    rr(c, -22, -52, 44, 52, 12); fillStroke(c, '#fff1dc', '#a0694a', 2);
    rr(c, -8, -26, 16, 26, 8); fillStroke(c, '#ffb3cf', '#c4527e', 1.6);
    circ(c, 4, -13, 1.5); c.fillStyle = '#c4527e'; c.fill();
    circ(c, 12, -36, 5); fillStroke(c, '#ffe9a6', '#a0694a', 1.4);
    c.strokeStyle = '#a0694a'; c.lineWidth = 1; c.beginPath(); c.moveTo(7, -36); c.lineTo(17, -36); c.moveTo(12, -41); c.lineTo(12, -31); c.stroke();
    c.beginPath(); c.moveTo(-44, -46); c.bezierCurveTo(-46, -100, 46, -100, 44, -46); c.quadraticCurveTo(0, -38, -44, -46); c.closePath();
    fillStroke(c, '#ff7f9f', '#c4527e', 2.2);
    c.save(); c.clip(); c.fillStyle = '#fff'; for (const [dx, dy, r] of [[-24, -62, 7], [2, -76, 8], [24, -58, 6], [-6, -54, 4], [34, -72, 4]]) { circ(c, dx, dy, r); c.fill(); } c.restore();
    kface(c, -8, -62, 0.9, { closed: true, ink: '#8c2a4a' });
    c.restore();
  },
  bigshroom(c, x, y, t, s) {
    // a big friendly mushroom (scenery)
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    rr(c, -10, -62, 20, 62, 8); fillStroke(c, '#fff4df', '#a0694a', 2);
    kface(c, 0, -26, 1, { closed: true, ink: '#6a3a20' });
    c.beginPath(); c.moveTo(-40, -56); c.bezierCurveTo(-42, -106, 42, -106, 40, -56); c.quadraticCurveTo(0, -48, -40, -56); c.closePath();
    fillStroke(c, '#ffb27a', '#c2662a', 2.2);
    c.save(); c.clip(); c.fillStyle = '#fff3d6'; for (const [dx, dy, r] of [[-20, -72, 6], [6, -86, 7], [24, -66, 5], [-4, -62, 3.5]]) { circ(c, dx, dy, r); c.fill(); } c.restore();
    c.restore();
  }
});
function checkLantern(c, ch, t) {
  DECOR.lantern(c, ch.x, ch.y, t, 1, ch.on);
  if (ch.on) { heartPath(c, ch.x - 8, ch.y - 108 + Math.sin(t * 3) * 3, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.4); }
}
function drawTreeShop(c, x, y, t) {
  // the plushie shop, inside a big hollow tree
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  blobs(c, [[0, -300, 80], [-80, -262, 60], [82, -264, 62], [-40, -326, 54], [46, -326, 56], [-112, -222, 40], [114, -226, 42]], '#7fcf7a', '#3f8a3a', 5);
  c.fillStyle = '#a5e38a'; for (const [dx, dy, r] of [[-30, -344, 22], [40, -304, 18], [-90, -272, 14], [96, -240, 12]]) { ell(c, dx, dy, r, r * 0.6, -0.4); c.fill(); }
  c.fillStyle = '#ff7f8f'; for (const [dx, dy] of [[-60, -240], [70, -280], [10, -350], [-100, -210], [110, -200]]) { circ(c, dx, dy, 4); c.fill(); }
  c.beginPath(); c.moveTo(-106, 0); c.quadraticCurveTo(-70, -10, -66, -42); c.lineTo(-58, -236); c.lineTo(58, -236); c.lineTo(66, -42); c.quadraticCurveTo(70, -10, 106, 0); c.closePath();
  fillStroke(c, '#c38d60', '#6b4428', 2.6);
  c.strokeStyle = '#9c6b44'; c.lineWidth = 1.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-46, -30); c.quadraticCurveTo(-50, -110, -44, -200); c.moveTo(48, -60); c.quadraticCurveTo(52, -130, 46, -214); c.moveTo(-8, -110); c.quadraticCurveTo(-6, -150, -10, -190); c.stroke();
  // door
  rr(c, -25, -82, 50, 82, 25); fillStroke(c, '#ffb3cf', '#c4527e', 2.2);
  heartPath(c, 0, -54, 9); fillStroke(c, '#ff6f9f', '#c4527e', 1.4);
  circ(c, 14, -36, 2.3); c.fillStyle = '#ffe46b'; c.fill();
  // round windows with plushies
  for (const [wx, id] of [[-34, 'redpanda'], [34, 'hedgehog']]) { circ(c, wx, -146, 21); fillStroke(c, '#d7f3ff', '#6b4428', 2.6); drawPlushie(c, id, wx, -145, 30); }
  // the sign, hanging from the canopy
  c.strokeStyle = '#6b4428'; c.lineWidth = 2; c.beginPath(); c.moveTo(-44, -244); c.lineTo(-44, -222); c.moveTo(44, -244); c.lineTo(44, -222); c.stroke();
  rr(c, -72, -224, 144, 44, 18); fillStroke(c, '#ffe46b', '#c49a1a', 2.4);
  c.fillStyle = '#c4527e'; c.font = '700 24px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plushies', 0, -201);
  DECOR.lantern(c, -100, 0, t, 0.8, true);
  for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.57; drawSparkle(c, Math.cos(a) * 96, -196 + Math.sin(a * 1.3) * 30, 4 + Math.sin(t * 5 + i) * 2, '#fff7b0'); }
  c.restore();
}
function drawBouncyShroom(c, x, y, sq, t) {
  // a friendly mushroom that bounces her up; x,y = bottom centre
  c.save(); c.translate(x, y); c.scale(1 + sq * 0.3, 1 - sq * 0.4); c.lineJoin = 'round';
  rr(c, -7, -12, 14, 12, 5); fillStroke(c, '#fff4df', '#a0694a', 1.6);
  kface(c, 0, -6.5, 0.55, { closed: sq > 0.2, ink: '#6a3a20' });
  c.beginPath(); c.moveTo(-22, -10); c.bezierCurveTo(-24, -31, 24, -31, 22, -10); c.quadraticCurveTo(0, -6, -22, -10); c.closePath();
  fillStroke(c, '#5fd6cf', '#1f8f88', 2);
  c.save(); c.clip(); c.fillStyle = '#fff'; for (const [dx, dy, r] of [[-11, -17, 3.6], [3, -22, 4], [13, -15, 3], [-2, -13, 2]]) { circ(c, dx, dy, r); c.fill(); } c.restore();
  c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -12, -22, 4, 1.8, -0.4); c.fill();
  c.restore();
}

/* ---------- falling leaves (platforms) and spore clouds ---------- */
const LEAF_COLS = [['#ffb45a', '#c26a1e', '#e8923a'], ['#ff8f70', '#b8432a', '#e06a4a'], ['#ffe07a', '#c9a21e', '#e8c24a'], ['#9ad67c', '#3f8a3a', '#6cb85a']];
function drawLeafRaft(c, lf) {
  // x,y = middle of the surface she stands on
  const col = LEAF_COLS[lf.col], hw = lf.w / 2;
  c.save(); c.translate(lf.x, lf.y + 5); c.rotate(lf.tilt || 0); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-hw, 0);
  c.bezierCurveTo(-hw * 0.6, -10, hw * 0.5, -9, hw, 0);
  c.bezierCurveTo(hw * 0.5, 9, -hw * 0.6, 10, -hw, 0);
  c.closePath(); fillStroke(c, col[0], col[1], 2);
  c.strokeStyle = col[2]; c.lineWidth = 1.3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-hw + 4, 0); c.lineTo(hw - 3, 0);
  for (let k = -2; k <= 2; k++) { const vx = k * hw * 0.3; c.moveTo(vx - 2, 0); c.lineTo(vx + hw * 0.16, -5.5); c.moveTo(vx - 2, 0); c.lineTo(vx + hw * 0.16, 5.5); }
  c.stroke();
  c.strokeStyle = col[1]; c.lineWidth = 2; c.beginPath(); c.moveTo(-hw, 0); c.quadraticCurveTo(-hw - 5, -1, -hw - 8, -4); c.stroke();
  c.restore();
}
function drawSpore(c, s, t) {
  const a = clamp(s.life / 0.5, 0, 1) * Math.min(1, s.t * 5);
  c.save(); c.globalAlpha = 0.88 * a;
  c.beginPath();
  for (const [dx, dy, k] of [[-0.5, 0.1, 0.55], [0, -0.35, 0.6], [0.5, 0, 0.55], [0.1, 0.35, 0.5], [-0.2, -0.05, 0.65]]) { const r = s.r * k; c.moveTo(s.x + dx * s.r + r, s.y + dy * s.r); c.arc(s.x + dx * s.r, s.y + dy * s.r, r, 0, TAU); }
  c.lineWidth = 3; c.strokeStyle = '#a58ad0'; c.stroke(); c.fillStyle = '#dccaf2'; c.fill();
  c.fillStyle = '#8a6ab8';
  for (let i = 0; i < 7; i++) { const b = i * 2.4 + t * 1.5; circ(c, s.x + Math.cos(b) * s.r * 0.55, s.y + Math.sin(b * 1.3) * s.r * 0.42, 1.7); c.fill(); }
  c.restore();
}
