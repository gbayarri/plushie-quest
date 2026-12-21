/* ================= ART: knight mussels and the cuttlefish (level 5) ================= */
// a little knight helmet, drawn in a mussel's own coordinates (it rides on the top shell, so it opens and
// closes with it); it jiggles with each step, the plume bounces, and a glint slides over it now and then
function helmetShape(c, t, walking) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  const j = walking ? Math.sin(t * 14) : Math.sin(t * 3) * 0.4;
  c.translate(-3, -18); c.rotate(j * 0.07); c.translate(3, 18);
  const sw = Math.sin(t * 7) * 1.6 + j * 2;
  c.beginPath(); c.moveTo(-3, -31); c.quadraticCurveTo(-10 + sw, -43 - Math.abs(j) * 1.5, -19 + sw * 1.2, -37 + j); c.quadraticCurveTo(-11, -37, -6, -30); c.closePath();
  fillStroke(c, '#ff7f9f', '#c4527e', 1.2);
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, -32); c.quadraticCurveTo(-10 + sw * 0.6, -38, -15 + sw, -36); c.stroke();
  const dome = () => { c.beginPath(); c.moveTo(-16.5, -15.5); c.quadraticCurveTo(-15, -31.5, 0, -31.5); c.quadraticCurveTo(10.5, -31.5, 12.5, -21.5); c.lineTo(3, -19.5); c.closePath(); };
  dome(); const hg = c.createLinearGradient(0, -32, 0, -16); hg.addColorStop(0, '#f2f4fc'); hg.addColorStop(1, '#b4bcde');
  fillStroke(c, hg, '#4a5280', 1.5);
  c.strokeStyle = '#8a92c0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15.5, -19); c.quadraticCurveTo(-2, -22.5, 11.5, -21.5); c.stroke();
  c.fillStyle = '#4a5280'; for (const rx of [-11, -4, 3]) { circ(c, rx, -20.6, 0.95); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.8)'; ell(c, -7, -27.5, 4, 1.5, -0.3); c.fill();
  const gl = (t * 0.7) % 3;
  if (gl < 0.6) { c.save(); dome(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; const gx = -20 + gl / 0.6 * 36; c.beginPath(); c.moveTo(gx, -14); c.lineTo(gx + 8, -34); c.stroke(); c.restore(); }
  c.restore();
}
function drawKnightHelmet(c, x, y, facing, t, squash) {
  c.save(); c.translate(x, y); c.scale(facing || 1, 1);
  if (squash) c.scale(1 + squash * 0.3, 1 - squash * 0.45);
  helmetShape(c, t, false);
  c.restore();
}
// the cuttlefish; x,y = centre of its body. o.mode: swim | warn | dizzy | happy | rise; o.hurt flashes it
function drawCuttle(c, x, y, o) {
  const t = o.t || 0, mode = o.mode || 'swim', sc = o.scale || 1;
  c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  if (mode === 'dizzy') c.rotate(Math.sin(t * 3) * 0.08);
  const pal = mode === 'warn' ? { a: '#ff7a7a', b: '#e0484f', ol: '#8a1a2a', fin: '#ffb0a8' }
    : mode === 'dizzy' ? { a: '#ffc4dc', b: '#ff9fc6', ol: '#a03a6a', fin: '#ffe0ee' }
    : mode === 'happy' ? { a: '#ffd1e4', b: '#ffb3cf', ol: '#a03a6a', fin: '#fff0f6' }
    : { a: '#c9b4f5', b: '#9a84e0', ol: '#4a3a8a', fin: '#e6dcff' };
  // arms and two long tentacles, swaying
  const armCol = pal.b;
  for (let i = 0; i < 8; i++) {
    const ax = -26 + i * 7.4, sw = Math.sin(t * 3 + i * 0.8) * 5;
    c.strokeStyle = pal.ol; c.lineWidth = 9; c.beginPath(); c.moveTo(ax, 24); c.quadraticCurveTo(ax + sw * 0.5, 40, ax + sw, 52 - Math.abs(i - 3.5) * 3); c.stroke();
    c.strokeStyle = armCol; c.lineWidth = 6; c.stroke();
  }
  for (const k of [-1, 1]) {
    const sw = Math.sin(t * 2.2 + k) * 8;
    c.strokeStyle = pal.ol; c.lineWidth = 5; c.beginPath(); c.moveTo(k * 10, 26); c.quadraticCurveTo(k * 18 + sw, 52, k * 14 + sw, 70); c.stroke();
    c.strokeStyle = armCol; c.lineWidth = 3; c.stroke();
    ell(c, k * 14 + sw, 72, 4.5, 6); fillStroke(c, armCol, pal.ol, 1.4);
  }
  // the frilly fin all around, rippling
  c.beginPath();
  for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = 1 + Math.sin(a * 9 + t * 8) * 0.045; c.lineTo(Math.cos(a) * 70 * r, -4 + Math.sin(a) * 42 * r); }
  c.closePath(); fillStroke(c, pal.fin, pal.ol, 1.6);
  // the body, with moving colour waves like a real cuttlefish
  ell(c, 0, -4, 60, 36);
  const g = c.createLinearGradient(0, -40, 0, 32); g.addColorStop(0, pal.a); g.addColorStop(1, pal.b);
  c.fillStyle = o.hurt ? '#ffffff' : g; c.fill();
  c.save(); ell(c, 0, -4, 60, 36); c.clip();
  if (mode === 'warn') {
    c.fillStyle = 'rgba(120,10,30,' + (0.35 + 0.3 * Math.abs(Math.sin(t * 14))).toFixed(2) + ')';
    for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(k * 16 - 6, -44); c.lineTo(k * 16 + 4, -44); c.lineTo(k * 16 + 14, 36); c.lineTo(k * 16 + 4, 36); c.closePath(); c.fill(); }
  } else if (mode === 'swim' || mode === 'rise') {
    for (let k = 0; k < 5; k++) { const yy = -44 + ((t * 30 + k * 18) % 90); c.fillStyle = k % 2 ? 'rgba(255,170,220,0.35)' : 'rgba(150,240,220,0.3)'; c.beginPath(); c.ellipse(0, yy, 64, 6, 0, 0, TAU); c.fill(); }
  } else {
    c.fillStyle = 'rgba(255,255,255,0.35)'; for (const [dx, dy] of [[-30, -16], [24, -20], [-8, 8], [36, 6]]) { circ(c, dx, dy, 4); c.fill(); }
  }
  c.restore();
  ell(c, 0, -4, 60, 36); c.strokeStyle = pal.ol; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -26, -26, 14, 5, -0.3); c.fill();
  // face
  const look = (o.look || 0) * 2.5;
  for (const k of [-1, 1]) {
    const ex = k * 22, ey = 2;
    if (mode === 'happy') { c.strokeStyle = pal.ol; c.lineWidth = 2.6; c.beginPath(); c.arc(ex, ey + 3, 7, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); continue; }
    if (mode === 'dizzy') {
      circ(c, ex, ey, 11); fillStroke(c, '#ffffff', pal.ol, 1.8);
      c.strokeStyle = pal.ol; c.lineWidth = 1.6; c.beginPath(); for (let a = 0; a < 14; a += 0.35) c.lineTo(ex + Math.cos(a + t * 9 * k) * a * 0.62, ey + Math.sin(a + t * 9 * k) * a * 0.62); c.stroke();
      continue;
    }
    circ(c, ex, ey, 11); fillStroke(c, '#ffffff', pal.ol, 1.8);
    // the W-shaped pupil of a cuttlefish
    c.save(); c.translate(ex + look, ey + 1); c.fillStyle = '#2a1840';
    c.beginPath(); c.moveTo(-6.5, -3); c.quadraticCurveTo(-5, 4, -2.6, 4); c.quadraticCurveTo(-1, 4, 0, 0.5); c.quadraticCurveTo(1, 4, 2.6, 4); c.quadraticCurveTo(5, 4, 6.5, -3); c.quadraticCurveTo(0, -1, -6.5, -3); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; circ(c, -3, -1.6, 1.3); c.fill(); c.restore();
    if (mode === 'warn') { c.strokeStyle = pal.ol; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - k * 12, ey - 15); c.lineTo(ex + k * 6, ey - 10); c.stroke(); }
  }
  c.fillStyle = mode === 'warn' ? 'rgba(255,60,60,0.45)' : 'rgba(255,120,170,0.5)'; ell(c, -36, 12, 6, 3.4); c.fill(); ell(c, 36, 12, 6, 3.4); c.fill();
  c.strokeStyle = pal.ol; c.lineWidth = 2.2;
  if (mode === 'happy') { c.beginPath(); c.arc(0, 14, 7, 0.2, Math.PI - 0.2); c.stroke(); }
  else if (mode === 'dizzy') { ell(c, 0, 18, 4, 5); c.fillStyle = pal.ol; c.fill(); }
  else if (mode === 'warn') { ell(c, 0, 18, 5.5, 4); c.fillStyle = '#5a1020'; c.fill(); }
  else { c.beginPath(); c.arc(0, 22, 5, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
  // stars or hearts around its head
  if (mode === 'dizzy') for (let i = 0; i < 3; i++) { const a = t * 3 + i * TAU / 3; c.save(); c.translate(Math.cos(a) * 46, -52 + Math.sin(a) * 10); starPath(c, 0, 0, 8, 3.6, t); fillStroke(c, '#ffe46b', '#c49a1a', 1.2); c.restore(); }
  if (mode === 'happy') for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; c.globalAlpha = 1 - ph; heartPath(c, -40 + i * 26, -50 - ph * 40, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.2); } c.globalAlpha = 1;
  c.restore();
}
// a ball of ink in flight (with a little trail), the splat it leaves when it misses,
// and the ink over the screen when it hits her
function drawInkBlob(c, b, t) {
  c.save();
  b.trail.forEach(([x, y], i) => { c.fillStyle = 'rgba(42,30,74,' + (0.12 + i * 0.07).toFixed(2) + ')'; circ(c, x, y, 3 + i * 1.3); c.fill(); });
  c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx));
  c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, r = (14 + Math.sin(a * 3 + t * 24) * 2) * (Math.cos(a) > 0 ? 1.15 : 0.95); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); } c.closePath();
  fillStroke(c, '#3a2a5a', '#160c2a', 2);
  c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, 3, -5, 4.5, 2, -0.3); c.fill();
  c.restore();
}
function drawInkCloud(c, k, t) {
  // a flat splat on the floor that fades away
  const a = Math.min(1, k.life / 0.8) * 0.85, g = Math.min(1, k.t * 8);
  c.save(); c.globalAlpha = a; c.translate(k.x, k.y);
  c.fillStyle = '#2a1e4a';
  ell(c, 0, -1.5, 26 * g, 5 * g); c.fill();
  for (const [dx, r] of [[-30, 4], [28, 3.4], [-18, 2.6], [36, 2.2]]) { circ(c, dx * g, -2, r * g); c.fill(); }
  c.fillStyle = 'rgba(180,160,240,0.4)'; ell(c, -6 * g, -3, 8 * g, 1.4 * g); c.fill();
  c.restore();
}
function drawInkScreen(c, s, W, H) {
  // ink in her eyes: big blots with drips over the screen, fading at the end
  const fade = Math.min(1, (s.life - s.t) / 0.7), grow = Math.min(1, s.t * 10);
  c.save(); c.globalAlpha = 0.93 * fade;
  for (const bl of s.blots) {
    const x = bl.x * W, y = bl.y * H, r = bl.r * grow;
    c.fillStyle = '#251a40';
    c.beginPath();
    for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, k = 1 + 0.18 * Math.sin(a * 5 + bl.seed) + 0.1 * Math.sin(a * 9 + bl.seed * 2); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); }
    c.closePath(); c.fill();
    bl.drips.forEach((d, i) => { const dx = x + (d - 0.5) * r * 1.2, len = 20 + s.t * (40 + d * 60); rr(c, dx - 5, y + r * 0.6, 10, len, 5); c.fill(); circ(c, dx, y + r * 0.6 + len, 7); c.fill(); });
    c.fillStyle = 'rgba(180,160,240,0.35)'; ell(c, x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.1, -0.5); c.fill();
  }
  c.restore();
}
