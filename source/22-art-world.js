/* ================= ART: tiles (cached per type/neighbours/scale) ================= */
const TILE = { EMPTY: 0, SAND: 1, ROCK: 2, BOARD: 3, CLOUD: 4, GIFT: 5, WET: 6, MELT: 7, GATE: 8 };
const tileCache = new Map();
let tileScale = 1;
function tileCanvas(type, mask, v, theme) {
  theme = theme || 'beach';
  const key = theme + '|' + type + '|' + mask + '|' + v + '|' + tileScale;
  let cv = tileCache.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  const px = Math.ceil(T * tileScale) + 2;
  cv.width = px; cv.height = px;
  const c = cv.getContext('2d');
  c.scale(tileScale, tileScale);
  (theme === 'forest' ? paintTileForest : theme === 'bath' ? paintTileBath : theme === 'candy' ? paintTileCandy : theme === 'castle' ? paintTileCastle : paintTile)(c, type, mask, v);
  tileCache.set(key, cv);
  return cv;
}
function cornerClip(c, mask, r) {
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8;
  const tl = (!up && !lf) ? r : 0, tr = (!up && !rt) ? r : 0, br = (!dn && !rt) ? r : 0, bl = (!dn && !lf) ? r : 0;
  // grow 1px into connected neighbours (right, down) so tiles overlap and no seams show
  const R = rt ? T + 1.2 : T, B = dn ? T + 1.2 : T;
  c.beginPath();
  c.moveTo(tl, 0); c.lineTo(R - tr, 0); if (tr) c.quadraticCurveTo(R, 0, R, tr);
  c.lineTo(R, B - br); if (br) c.quadraticCurveTo(R, B, R - br, B);
  c.lineTo(bl, B); if (bl) c.quadraticCurveTo(0, B, 0, B - bl);
  c.lineTo(0, tl); if (tl) c.quadraticCurveTo(0, 0, tl, 0);
  c.closePath();
}
function paintTile(c, type, mask, v) {
  const rnd = mulberry(v * 7919 + type * 131 + mask * 17);
  const up = mask & 1, rt = mask & 2, dn = mask & 4, lf = mask & 8;
  if (type === TILE.SAND || type === TILE.ROCK) {
    const sand = type === TILE.SAND;
    const ol = sand ? '#c98f4e' : '#5f5888';
    c.save();
    cornerClip(c, mask, 13);
    c.save(); c.clip();
    c.fillStyle = sand ? '#f8d89f' : '#aaa3d3'; c.fillRect(-1, -1, T + 2, T + 2);
    // speckles
    for (let i = 0; i < (sand ? 7 : 4); i++) {
      const x = 3 + rnd() * (T - 6), y = (up ? 2 : 10) + rnd() * (T - (up ? 4 : 12));
      c.fillStyle = sand ? (rnd() < 0.25 ? '#ffb3c6' : '#e0ab68') : 'rgba(255,255,255,0.35)';
      if (sand) { circ(c, x, y, 1 + rnd() * 1.1); c.fill(); }
      else { c.strokeStyle = 'rgba(80,70,130,0.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4 + rnd() * 4, y + rnd() * 4 - 2); c.stroke(); }
    }
    if (!sand && rnd() < 0.6) { c.fillStyle = 'rgba(255,255,255,0.25)'; ell(c, 8 + rnd() * 20, 14 + rnd() * 16, 6, 3.5); c.fill(); }
    if (!up) {
      // top crust
      c.fillStyle = sand ? '#fff2d0' : '#dcd7f5';
      c.beginPath(); c.moveTo(-1, -1); c.lineTo(T + 1, -1); c.lineTo(T + 1, 6);
      for (let x = T; x >= 0; x -= 5) c.lineTo(x, 6 + Math.sin(x * 0.7 + v) * 1.6 + 1.5);
      c.closePath(); c.fill();
      if (sand) { c.fillStyle = 'rgba(255,170,190,0.9)'; if (rnd() < 0.35) { ell(c, 10 + rnd() * 20, 3.5, 2.2, 1.3); c.fill(); } }
    }
    if (!dn) { c.fillStyle = sand ? 'rgba(190,120,60,0.25)' : 'rgba(60,50,110,0.25)'; c.fillRect(0, T - 6, T, 6); }
    c.restore();
    // outline on exposed sides only
    c.strokeStyle = ol; c.lineWidth = 2.4; c.lineCap = 'round';
    const r = 13;
    c.beginPath();
    if (!up) { c.moveTo(!lf ? r : -1, 1.2); c.lineTo(!rt ? T - r : T + 1, 1.2); }
    if (!rt) { c.moveTo(T - 1.2, !up ? r : -1); c.lineTo(T - 1.2, !dn ? T - r : T + 1); }
    if (!dn) { c.moveTo(!lf ? r : -1, T - 1.2); c.lineTo(!rt ? T - r : T + 1, T - 1.2); }
    if (!lf) { c.moveTo(1.2, !up ? r : -1); c.lineTo(1.2, !dn ? T - r : T + 1); }
    c.stroke();
    c.beginPath();
    if (!up && !lf) { c.moveTo(1.2, r); c.quadraticCurveTo(1.2, 1.2, r, 1.2); }
    if (!up && !rt) { c.moveTo(T - r, 1.2); c.quadraticCurveTo(T - 1.2, 1.2, T - 1.2, r); }
    if (!dn && !rt) { c.moveTo(T - 1.2, T - r); c.quadraticCurveTo(T - 1.2, T - 1.2, T - r, T - 1.2); }
    if (!dn && !lf) { c.moveTo(r, T - 1.2); c.quadraticCurveTo(1.2, T - 1.2, 1.2, T - r); }
    c.stroke();
    c.restore();
  } else if (type === TILE.BOARD) {
    rr(c, lf ? -2 : 1, 2, T + (lf ? 2 : -1) + (rt ? 2 : -1), 12, lf || rt ? 3 : 5);
    fillStroke(c, '#dca06a', '#8f5a2e', 1.8);
    c.fillStyle = '#efbd85'; c.fillRect(lf ? 0 : 4, 4, T - (lf ? 0 : 4) - (rt ? 0 : 4), 3);
    c.strokeStyle = '#a96f3d'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(T / 2, 3); c.lineTo(T / 2, 13); c.stroke();
    c.fillStyle = '#7a4a24'; for (const x of [6, T / 2 - 5, T / 2 + 5, T - 6]) { circ(c, x, 10, 1.1); c.fill(); }
    if (!lf || !rt) { // posts at the ends
      const px = !lf ? 5 : T - 9;
      rr(c, px, 13, 5, 10, 2); fillStroke(c, '#b9804c', '#7a4a24', 1.2);
    }
  } else if (type === TILE.CLOUD) {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#9fd0f0'; c.lineWidth = 2;
    const puffs = [];
    for (let x = (lf ? -6 : 8); x <= (rt ? T + 6 : T - 8); x += 11) puffs.push(x);
    c.beginPath();
    for (const x of puffs) { c.moveTo(x + 11, 11); c.arc(x, 11, 11, 0, TAU); }
    c.rect(lf ? -2 : 5, 9, T - (lf ? -2 : 5) - (rt ? -2 : 5), 12);
    c.stroke(); c.fill();
    c.fillStyle = '#e6f4ff'; c.fillRect(lf ? 0 : 6, 17, T - (lf ? 0 : 6) - (rt ? 0 : 6), 5);
    if (v === 1 && lf && rt) kface(c, T / 2, 11, 0.8, { closed: true, ink: '#6a8fb8' });
  }
}

/* ================= ART: background (screen space) ================= */
const FAR_CLOUDS = [[60, 70, 1.1, 1], [420, 130, 0.8, 0], [760, 60, 1.25, 0], [1120, 150, 0.9, 1], [1500, 85, 1.05, 0], [1880, 125, 0.85, 1]];
function cloudShape(c, x, y, s) {
  c.beginPath();
  for (const [dx, dy, r] of [[-30, 6, 16], [-12, -6, 21], [12, -10, 24], [34, 2, 17], [8, 10, 18], [-18, 12, 14]]) { c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
}
function drawBackground(c, W, H, camX, camY, t, theme) {
  if (theme === 'forest') { drawForestBackground(c, W, H, camX, camY, t); return; }
  if (theme === 'bath') { drawBathBackground(c, W, H, camX, camY, t); return; }
  if (theme === 'candy') { drawCandyBackground(c, W, H, camX, camY, t); return; }
  if (theme === 'castle') { drawCastleBackground(c, W, H, camX, camY, t); return; }
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7fd2ff'); g.addColorStop(0.5, '#c6efff'); g.addColorStop(0.68, '#ffe6f1'); g.addColorStop(1, '#ffe6f1');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // sun with a face
  const sx = W - 130, sy = 92 - camY * 0.05;
  c.save(); c.translate(sx, sy);
  c.save(); c.rotate(t * 0.15); c.fillStyle = 'rgba(255,214,80,0.45)';
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-7, -52); c.lineTo(0, -72); c.lineTo(7, -52); c.closePath(); c.fill(); }
  c.restore();
  circ(c, 0, 0, 46); fillStroke(c, '#ffe46b', '#ffb83a', 3);
  c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -16, -20, 11, 6, -0.6); c.fill();
  kface(c, 0, 4, 3.2, { closed: true, ink: '#a86a10' });
  c.restore();
  // far clouds
  const span = 2200;
  for (const [cx, cy, s, face] of FAR_CLOUDS) {
    let x = ((cx - camX * 0.12 + t * 6) % span + span) % span - 150;
    if (x > W + 150) continue;
    const y = cy - camY * 0.1;
    c.fillStyle = '#ffffff'; cloudShape(c, x, y, s); c.fill();
    c.fillStyle = 'rgba(160,205,240,0.35)'; c.beginPath(); c.rect(x - 50 * s, y + 8 * s, 100 * s, 30 * s); c.save(); cloudShape(c, x, y, s); c.clip(); c.fill(); c.restore();
    if (face) kface(c, x + 4 * s, y + 2 * s, 1.1 * s, { closed: true, ink: '#7ca3c9' });
  }
  // sea at the horizon
  const hy = 330 - camY * 0.2;
  const sg = c.createLinearGradient(0, hy, 0, H);
  sg.addColorStop(0, '#8be3f5'); sg.addColorStop(1, '#3db2dd');
  c.fillStyle = sg; c.fillRect(0, hy, W, H - hy);
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(0, hy, W, 2);
  // islands, lighthouse and a boat (parallax 0.2)
  const px = camX * 0.2;
  for (let k = -1; k < Math.ceil(W / 900) + 1; k++) {
    const base = k * 900 - (px % 900);
    c.fillStyle = '#a9e2c1'; c.beginPath(); c.ellipse(base + 200, hy + 2, 120, 24, 0, Math.PI, TAU); c.fill();
    c.fillStyle = '#ffe6b8'; c.beginPath(); c.ellipse(base + 200, hy + 2, 128, 7, 0, Math.PI, TAU); c.fill();
    // lighthouse
    const lx = base + 640, ly = hy;
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(lx - 10, ly); c.lineTo(lx - 7, ly - 52); c.lineTo(lx + 7, ly - 52); c.lineTo(lx + 10, ly); c.closePath(); c.fill();
    c.fillStyle = '#ff7f9f'; for (let b = 0; b < 3; b++) { const y0 = ly - 10 - b * 16; c.fillRect(lx - 9 + b, y0, 18 - b * 2, 7); }
    c.fillStyle = '#ffe46b'; c.fillRect(lx - 6, ly - 62, 12, 10); c.fillStyle = '#ff7f9f'; c.beginPath(); c.moveTo(lx - 9, ly - 62); c.lineTo(lx, ly - 70); c.lineTo(lx + 9, ly - 62); c.fill();
    if (((t * 0.8) % 2) < 1) { c.fillStyle = 'rgba(255,240,150,0.35)'; c.beginPath(); c.moveTo(lx, ly - 57); c.lineTo(lx + 70, ly - 70); c.lineTo(lx + 70, ly - 44); c.closePath(); c.fill(); }
    // little sailboat
    const bx = base + 430 + Math.sin(t * 0.3 + k) * 30, by = hy + 14 + Math.sin(t * 2 + k) * 1.5;
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(bx, by - 6); c.lineTo(bx, by - 34); c.lineTo(bx + 20, by - 8); c.closePath(); c.fill();
    c.fillStyle = '#ffb3c8'; c.beginPath(); c.moveTo(bx - 2, by - 6); c.lineTo(bx - 2, by - 26); c.lineTo(bx - 14, by - 8); c.closePath(); c.fill();
    c.fillStyle = '#ff6f9f'; c.beginPath(); c.moveTo(bx - 16, by - 5); c.lineTo(bx + 22, by - 5); c.lineTo(bx + 15, by + 2); c.lineTo(bx - 10, by + 2); c.closePath(); c.fill();
  }
  // sparkles on the sea
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const rx = ((i * 137.5 - camX * 0.3) % (W + 60) + W + 60) % (W + 60) - 30, ry = hy + 12 + (i * 53 % 90);
    const l = 6 + Math.sin(t * 2 + i) * 4;
    if (l > 3) { c.beginPath(); c.moveTo(rx - l, ry); c.lineTo(rx + l, ry); c.stroke(); }
  }
  // near dunes (parallax 0.45)
  const dx = camX * 0.45, dy = 392 - camY * 0.45;
  c.fillStyle = '#ffeec8'; c.strokeStyle = '#f3d49a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) { const wx = x + dx; c.lineTo(x, dy + Math.sin(wx * 0.006) * 18 + Math.sin(wx * 0.017) * 6); }
  c.lineTo(W, H); c.closePath(); c.fill(); c.stroke();
  // beach-grass tufts on the dunes
  c.strokeStyle = '#9fd68a'; c.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const wx = i * 211 + 40, x = ((wx - dx) % (W + 200) + W + 200) % (W + 200) - 100, ww = x + dx;
    const y = dy + Math.sin(ww * 0.006) * 18 + Math.sin(ww * 0.017) * 6 + 2;
    for (let b = -2; b <= 2; b++) { c.beginPath(); c.moveTo(x + b * 2, y); c.quadraticCurveTo(x + b * 4, y - 10, x + b * 6 + Math.sin(t * 2 + i) * 2, y - 16 + Math.abs(b) * 3); c.stroke(); }
  }
}

/* ================= ART: decorations & objects (world space, x,y = bottom centre) ================= */
const DECOR = {
  palm(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.lineCap = 'round';
    const top = [-14, -150];
    const tx = k => Math.sin(k * 1.4) * -16, tw = k => 11 - k * 4;
    c.beginPath();
    for (let i = 0; i <= 10; i++) { const k = i / 10; c.lineTo(tx(k) - tw(k), -k * 150); }
    for (let i = 10; i >= 0; i--) { const k = i / 10; c.lineTo(tx(k) + tw(k), -k * 150); }
    c.closePath(); fillStroke(c, '#d39a5e', '#8a5a2e', 1.8);
    c.strokeStyle = '#a8703c'; c.lineWidth = 1.6;
    for (let i = 1; i < 10; i++) { const k = i / 10; c.beginPath(); c.moveTo(tx(k) - tw(k) + 1, -k * 150 + 2); c.quadraticCurveTo(tx(k), -k * 150 - 3, tx(k) + tw(k) - 1, -k * 150 + 2); c.stroke(); }
    const sw = Math.sin(t * 1.3) * 0.05;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.62 + sw;
      c.save(); c.translate(top[0], top[1]); c.rotate(a + Math.PI / 2);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(28, -22, 62, 4 + Math.abs(i - 2.5) * 6); c.quadraticCurveTo(30, -4, 0, 6); c.closePath();
      fillStroke(c, i % 2 ? '#6fd17a' : '#55bf68', '#2f8a46', 1.6);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(4, 2); c.quadraticCurveTo(30, -10, 56, 4); c.stroke();
      c.restore();
    }
    for (const [cx, cy] of [[-22, -144], [-8, -140], [-16, -134]]) { circ(c, cx, cy, 7); fillStroke(c, '#9b6232', '#5e3818', 1.4); }
    kface(c, -16, -134, 0.45, { closed: true, ink: '#3a1c08' });
    c.restore();
  },
  parasol(c, x, y, t, s, open) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -2, -96, 4, 96, 2); fillStroke(c, '#f4f4f4', '#a6869a', 1.2);
    if (open === false) {
      c.beginPath(); c.moveTo(0, -116); c.bezierCurveTo(13, -100, 12, -78, 3, -62); c.lineTo(-3, -62); c.bezierCurveTo(-12, -78, -13, -100, 0, -116); c.closePath(); fillStroke(c, '#ff8fb8', '#c4527e', 1.6);
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-1, -112); c.bezierCurveTo(5, -98, 4, -80, 1, -64); c.stroke();
      c.strokeStyle = '#c4527e'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, -104); c.bezierCurveTo(-4, -92, -3, -80, -2, -66); c.stroke();
      rr(c, -8, -86, 16, 5, 2.5); fillStroke(c, '#ffe46b', '#c49a1a', 1);
    } else {
      const sp = open === undefined ? 1 : open;
      c.save(); c.translate(0, -96); c.scale(0.25 + 0.75 * sp, 0.4 + 0.6 * sp);
      const R = 54, xs = [-54, -36, -18, 0, 18, 36, 54];
      for (let i = 0; i < 6; i++) {
        const xa = xs[i], xb = xs[i + 1], ya = 8 - Math.cos(xa / R * 1.3) * 4, yb = 8 - Math.cos(xb / R * 1.3) * 4;
        c.beginPath(); c.moveTo(0, -30);
        c.quadraticCurveTo(xa * 0.75, -30 + (ya + 30) * 0.15, xa, ya);
        c.quadraticCurveTo((xa + xb) / 2, Math.max(ya, yb) + 8, xb, yb);
        c.quadraticCurveTo(xb * 0.75, -30 + (yb + 30) * 0.15, 0, -30);
        c.closePath(); fillStroke(c, i % 2 ? '#ffffff' : '#ff7fab', '#c4527e', 1.4);
      }
      circ(c, 0, -31, 4); fillStroke(c, '#ffe46b', '#c49a1a', 1.2);
      c.restore();
    }
    c.restore();
  },
  castle(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    const sd = '#f5cf8e', ol = '#b9813f';
    rr(c, -34, -34, 68, 34, 5); fillStroke(c, sd, ol, 1.8);
    for (const tx of [-26, 26]) { rr(c, tx - 11, -58, 22, 58, 4); fillStroke(c, sd, ol, 1.8); for (let k = -1; k <= 1; k++) { rr(c, tx + k * 7 - 3, -64, 6, 8, 2); fillStroke(c, sd, ol, 1.4); } }
    rr(c, -13, -70, 26, 36, 4); fillStroke(c, '#f9d99f', ol, 1.8);
    c.strokeStyle = ol; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, -90); c.stroke();
    c.beginPath(); c.moveTo(0, -90); c.lineTo(15 + Math.sin(t * 5) * 2, -85); c.lineTo(0, -80); c.closePath(); fillStroke(c, '#ff6f9f', '#c4527e', 1.2);
    rr(c, -7, -16, 14, 16, 7); c.fillStyle = '#c9934f'; c.fill();
    for (const [wx, wy] of [[-26, -42], [26, -42], [0, -54]]) { rr(c, wx - 3, wy - 4, 6, 8, 3); c.fillStyle = '#c9934f'; c.fill(); }
    ITEM_DRAW.shell(c, -48, -6, 0.55, 0);
    c.restore();
  },
  sign(c, x, y, t, s, txt) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, -3, -54, 6, 54, 2); fillStroke(c, '#c88a54', '#7a4a24', 1.4);
    c.beginPath(); c.moveTo(-26, -66); c.lineTo(18, -66); c.lineTo(30, -55); c.lineTo(18, -44); c.lineTo(-26, -44); c.closePath(); fillStroke(c, '#e7ae73', '#7a4a24', 1.8);
    c.fillStyle = '#7a3a2a'; c.font = '600 13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt || 'GO!', -2, -54.5);
    heartPath(c, 22, -55, 4); c.fillStyle = '#ff6f9f'; c.fill();
    c.restore();
  },
  starfish(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y - 7 * s); c.rotate(0.3); c.lineJoin = 'round';
    starPath(c, 0, 0, 12 * s, 5.5 * s, 0); fillStroke(c, '#ff9e6b', '#c9572a', 1.6 * s);
    c.fillStyle = '#ffd0b0'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; circ(c, Math.cos(a) * 6 * s, Math.sin(a) * 6 * s, 1 * s); c.fill(); }
    kface(c, 0, 0.5 * s, 0.45 * s, { closed: true, ink: '#7a2a10' });
    c.restore();
  },
  bucket(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-12, -22); c.lineTo(12, -22); c.lineTo(9, 0); c.lineTo(-9, 0); c.closePath(); fillStroke(c, '#8fd8ff', '#3a8fc4', 1.6);
    c.strokeStyle = '#3a8fc4'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -22, 12, Math.PI, TAU); c.stroke();
    rr(c, 10, -30, 4, 26, 2); fillStroke(c, '#ffe46b', '#c49a1a', 1.2); ell(c, 12, -2, 6, 4); fillStroke(c, '#ffe46b', '#c49a1a', 1.2);
    c.restore();
  },
  ball(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y - 12 * s);
    circ(c, 0, 0, 12 * s); c.fillStyle = '#fff'; c.fill();
    const cols = ['#ff6f9f', '#ffe46b', '#7fd0ff'];
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 12 * s, i * TAU / 3 + 0.3, i * TAU / 3 + 1.3); c.closePath(); c.fillStyle = cols[i]; c.fill(); }
    circ(c, 0, 0, 12 * s); c.strokeStyle = '#a86a8a'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, -4 * s, -5 * s, 3 * s, 2 * s, -0.5); c.fill();
    c.restore();
  },
  weed(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.strokeStyle = '#4fbf86'; c.lineWidth = 3 * s; c.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 5 * s, 0); c.bezierCurveTo(k * 5 * s + Math.sin(t * 2 + k) * 6, -12 * s, k * 8 * s - Math.sin(t * 2 + k) * 6, -20 * s, k * 6 * s, -(28 - Math.abs(k) * 6) * s); c.stroke(); }
    c.restore();
  },
  grass(c, x, y, t, s) {
    s = s || 1; c.save(); c.translate(x, y); c.strokeStyle = '#7fcf7a'; c.lineWidth = 2 * s; c.lineCap = 'round';
    for (let b = -2; b <= 2; b++) { c.beginPath(); c.moveTo(b * 2.5 * s, 0); c.quadraticCurveTo(b * 4 * s, -9 * s, (b * 6 + Math.sin(t * 2 + b) * 1.5) * s, -(16 - Math.abs(b) * 3) * s); c.stroke(); }
    c.restore();
  },
  shop(c, x, y, t) {
    // the plushie shop at the end of the level
    c.save(); c.translate(x, y);
    rr(c, -80, -120, 160, 120, 8); fillStroke(c, '#fff3f7', '#c4527e', 2.4);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffd3e3' : '#fff3f7'; c.fillRect(-78 + i * 19.5, -118, 19.5, 116); }
    rr(c, -80, -120, 160, 120, 8); c.strokeStyle = '#c4527e'; c.lineWidth = 2.4; c.stroke();
    // door
    rr(c, -22, -74, 44, 74, 20); fillStroke(c, '#ffb3cf', '#c4527e', 2);
    heartPath(c, 0, -46, 9); fillStroke(c, '#ff6f9f', '#c4527e', 1.4);
    circ(c, 13, -34, 2.2); c.fillStyle = '#ffe46b'; c.fill();
    // windows with plushies
    for (const [wx, id] of [[-52, 'kitty'], [52, 'axolotl']]) { rr(c, wx - 18, -88, 36, 34, 8); fillStroke(c, '#d7f3ff', '#c4527e', 2); drawPlushie(c, id, wx, -70, 26); }
    // awning
    for (let i = 0; i < 9; i++) {
      const ax = -92 + i * 20.5;
      c.beginPath(); c.moveTo(ax, -122); c.lineTo(ax + 20.5, -122); c.lineTo(ax + 20.5, -104); c.arc(ax + 10.25, -104, 10.25, 0, Math.PI); c.closePath();
      fillStroke(c, i % 2 ? '#ffffff' : '#ff6f9f', '#c4527e', 1.6);
    }
    // sign
    rr(c, -70, -170, 140, 44, 18); fillStroke(c, '#ffe46b', '#c49a1a', 2.4);
    c.fillStyle = '#c4527e'; c.font = '700 24px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plushies', 0, -147);
    drawPlushie(c, 'capybara', 62, -176, 30);
    for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.57; drawSparkle(c, Math.cos(a) * 92, -150 + Math.sin(a * 1.3) * 30, 4 + Math.sin(t * 5 + i) * 2, '#fff7b0'); }
    c.restore();
  }
};
function drawGift(c, x, y, g, t) {
  // x,y = top-left of the tile
  const b = g.bump > 0 ? Math.sin((1 - g.bump / 0.18) * Math.PI) * 9 : 0;
  c.save(); c.translate(x + T / 2, y + T / 2 - b);
  const open = g.count <= 0;
  const body = g.heart ? '#ffd3e6' : '#c9ecff', dark = g.heart ? '#e0679f' : '#4aa6cf';
  if (open) {
    rr(c, -17, -14, 34, 31, 6); fillStroke(c, '#f2e8ef', '#b59aac', 2);
    c.strokeStyle = '#d5c2cf'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -6); c.lineTo(17, -6); c.stroke();
    kface(c, 0, 4, 0.7, { closed: true, ink: '#9a7a8e' });
  } else {
    const p = 1 + Math.sin(t * 4 + x) * 0.03;
    c.scale(p, p);
    rr(c, -18, -12, 36, 30, 6); fillStroke(c, body, dark, 2);
    rr(c, -20, -18, 40, 10, 4); fillStroke(c, body, dark, 2);
    c.fillStyle = '#ff6f9f'; c.fillRect(-4, -18, 8, 36); c.fillStyle = 'rgba(255,111,159,0.9)';
    c.strokeStyle = '#c4527e'; c.lineWidth = 1.4;
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(k * 12, -30, k * 13, -20); c.quadraticCurveTo(k * 8, -16, 0, -18); c.fill(); c.stroke(); }
    circ(c, 0, -18, 3); fillStroke(c, '#ff6f9f', '#c4527e', 1.2);
    kface(c, -9.5, 5, 0.6, { ink: '#3a5a7a' });
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -12, -6, 3, 1.6); c.fill();
  }
  c.restore();
}
function drawSpring(c, x, y, sq, t) {
  // a pink flamingo float lying on the sand: land on it to bounce high; x,y = bottom centre
  const pink = '#ff8fb8', pinkL = '#ffc4dc', ol = '#c4527e';
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(120,70,40,0.18)'; ell(c, 0, -1.5, 25, 4); c.fill();
  c.scale(1 + sq * 0.25, 1 - sq * 0.45);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // neck rising from the back of the ring (drawn first, so the ring hides its base)
  const bob = Math.sin(t * 2.4) * 1.2 - sq * 3, hx = 12, hy = -47 + bob;
  c.beginPath(); c.moveTo(13, -11); c.bezierCurveTo(25, -22, 5, -33, hx, hy + 3);
  c.strokeStyle = ol; c.lineWidth = 9.5; c.stroke(); c.strokeStyle = pink; c.lineWidth = 6.3; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(17.5, -22); c.quadraticCurveTo(14, -29, 10.5, -32); c.stroke();
  // little wings on both sides of the ring
  for (const k of [-1, 1]) {
    // a soft wing lying on the ring, its feathers fanned out backwards
    c.save(); c.translate(k * 15, -15); c.scale(k, 1);
    c.beginPath(); c.moveTo(-2, 2); c.quadraticCurveTo(0, -8, 11, -9.5);
    c.quadraticCurveTo(12.5, -6, 9.5, -5); c.quadraticCurveTo(11, -2, 7.5, -1.2); c.quadraticCurveTo(8, 2, 4, 2.4); c.closePath();
    fillStroke(c, pinkL, ol, 1.5);
    c.strokeStyle = 'rgba(196,82,126,0.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(1, 0); c.quadraticCurveTo(4, -4, 9, -6.5); c.moveTo(2, 1.4); c.quadraticCurveTo(4.5, -1, 7, -2.6); c.stroke();
    c.restore();
  }
  // the ring: a puffy pink tube with a hole showing the sand
  ell(c, 0, -10, 24, 10); fillStroke(c, pink, ol, 2.2);
  ell(c, 0, -12.5, 11.5, 4.2); c.fillStyle = '#e46b9c'; c.fill();
  c.save(); ell(c, 0, -12.5, 11.5, 4.2); c.clip(); c.fillStyle = '#f6d6a0'; ell(c, 0, -10.2, 10.5, 3.3); c.fill(); c.restore();
  ell(c, 0, -12.5, 11.5, 4.2); c.strokeStyle = ol; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.75)'; ell(c, -12, -5.6, 6, 1.8, 0.12); c.fill(); ell(c, 8, -17.6, 3.4, 1.1, -0.1); c.fill();
  // head, turned to look at her, with a bent beak
  circ(c, hx, hy, 7.6); fillStroke(c, pink, ol, 1.8);
  const beak = () => { c.beginPath(); c.moveTo(hx - 5.5, hy - 2.6); c.quadraticCurveTo(hx - 13.5, hy - 2.4, hx - 14, hy + 4.2); c.lineTo(hx - 11.2, hy + 4.8); c.quadraticCurveTo(hx - 10.4, hy + 1.2, hx - 5.5, hy + 2.6); c.closePath(); };
  beak(); c.fillStyle = '#fff3e6'; c.fill();
  c.save(); beak(); c.clip(); c.fillStyle = '#3a2430'; c.fillRect(hx - 17, hy + 0.9, 8.5, 6); c.restore();
  beak(); c.strokeStyle = ol; c.lineWidth = 1.4; c.stroke();
  c.strokeStyle = '#4a2030'; c.lineWidth = 1.5; c.beginPath(); c.arc(hx - 1.2, hy - 0.4, 1.9, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.fillStyle = 'rgba(255,90,140,0.5)'; ell(c, hx + 0.5, hy + 3.4, 2.4, 1.4); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, hx + 2.6, hy - 4, 2.2, 1.2, -0.4); c.fill();
  c.restore();
}
