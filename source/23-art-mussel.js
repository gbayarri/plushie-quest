/* ================= ART: mussels ================= */
const MUSSEL_COLS = {
  walk: { a: '#1f2a52', b: '#4c5fae', line: 'rgba(150,170,255,0.45)', ol: '#0f1530' },
  hop: { a: '#3a1f5c', b: '#8d63cf', line: 'rgba(220,180,255,0.45)', ol: '#1d0d33' },
  leap: { a: '#173f52', b: '#3f93b8', line: 'rgba(170,240,255,0.5)', ol: '#0b2230' },
  knight: { a: '#2a2350', b: '#6a5ab8', line: 'rgba(200,190,255,0.45)', ol: '#120d2a' }
};
function musselHalf(c, top) {
  c.beginPath();
  c.moveTo(-17, -9);
  if (top) { c.bezierCurveTo(-12, -21.5, 8, -24, 17.5, -11.5); c.quadraticCurveTo(14, -9.6, 16.5, -9.6); }
  else { c.bezierCurveTo(-12, 1.5, 8, 3.2, 17.5, -7.5); c.quadraticCurveTo(14, -9.4, 16.5, -9.6); }
  c.lineTo(-17, -9); c.closePath();
}
// x,y = bottom centre; open 0..1; f facing (1 = mouth to the right)
function drawMussel(c, x, y, sc, o) {
  const kind = o.kind || 'walk', col = MUSSEL_COLS[kind], f = o.facing || 1, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(sc * f, sc);
  if (o.rot) c.rotate(o.rot);
  if (o.squash) c.scale(1 + o.squash * 0.3, 1 - o.squash * 0.45);
  const open = o.dead ? 0 : clamp(o.open || 0, 0, 1), ang = -open * 0.42;
  // feet
  if (!o.dead && !o.noFeet) {
    const st = Math.sin(t * 14) * (o.walking ? 1 : 0);
    c.fillStyle = '#ffb07a'; c.strokeStyle = '#b8582a'; c.lineWidth = 1;
    ell(c, -6, -1.6 - Math.max(0, st) * 2.2, 3.4, 2.2); c.fill(); c.stroke();
    ell(c, 6, -1.6 - Math.max(0, -st) * 2.2, 3.4, 2.2); c.fill(); c.stroke();
  }
  // byssus beard
  c.strokeStyle = '#9b7a45'; c.lineWidth = 1.1; c.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const bx = -11 + k * 2.4; c.beginPath(); c.moveTo(bx, -5); c.quadraticCurveTo(bx - 2 + Math.sin(t * 6 + k) * 1.2, -2, bx - 1, 1); c.stroke(); }
  const grad = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, col.b); g.addColorStop(1, col.a); return g; };
  // bottom half
  musselHalf(c, false); fillStroke(c, grad(-12, 2), col.ol, 1.3);
  // the open mouth: a dark inside with a soft pink tongue, all kept inside the opening
  if (open > 0.05) {
    const hx = -17, hy = -9, fx = 16.5, fy = -9.6, ca = Math.cos(ang), sa = Math.sin(ang);
    const tfx = hx + (fx - hx) * ca - (fy - hy) * sa, tfy = hy + (fx - hx) * sa + (fy - hy) * ca;
    c.save();
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); c.quadraticCurveTo(fx + 2.5, (fy + tfy) / 2, tfx, tfy); c.closePath();
    const mg = c.createLinearGradient(hx, 0, fx, 0); mg.addColorStop(0, '#2e0a1e'); mg.addColorStop(1, '#7a2448');
    c.fillStyle = mg; c.fill(); c.clip();
    const tg = c.createLinearGradient(0, -15, 0, -8); tg.addColorStop(0, '#ffa6c0'); tg.addColorStop(1, '#e0587e');
    ell(c, 7.5, -9.3, 7.2, 1.2 + open * 3.4, -0.04); c.fillStyle = tg; c.fill();
    c.strokeStyle = 'rgba(150,30,70,0.55)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(4.5, -9.7 - open * 1.5); c.quadraticCurveTo(7.5, -9.4 - open * 2.4, 10.5, -9.7 - open * 1.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, 5.2, -9.8 - open * 2.4, 1.9, 0.7); c.fill();
    c.restore();
  }
  // top half (rotates around hinge)
  c.save(); c.translate(-17, -9); c.rotate(ang); c.translate(17, 9);
  musselHalf(c, true); fillStroke(c, grad(-23, -9), col.ol, 1.3);
  c.save(); musselHalf(c, true); c.clip();
  c.strokeStyle = col.line; c.lineWidth = 1;
  for (let r = 8; r <= 32; r += 6) { c.beginPath(); c.arc(-17, -9, r, -1.05, -0.08); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -17.5); c.quadraticCurveTo(-1, -21.5, 7, -20); c.stroke();
  c.restore();
  if (open > 0.25 && !o.dead) {
    // two little rounded teeth under the top shell
    const k = Math.min(1, (open - 0.25) * 2);
    c.fillStyle = '#ffffff'; c.strokeStyle = col.ol; c.lineWidth = 0.7;
    for (const tx of [10, 13.6]) { c.beginPath(); c.moveTo(tx - 1.7, -9.9); c.quadraticCurveTo(tx - 1.5, -9.9 + 3.3 * k, tx, -9.8 + 3.5 * k); c.quadraticCurveTo(tx + 1.5, -9.9 + 3.3 * k, tx + 1.7, -9.9); c.closePath(); c.fill(); c.stroke(); }
  }
  if (o.helmet) helmetShape(c, t, o.walking);
  // eye
  if (o.dead) {
    c.strokeStyle = '#fff'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(3, -19.5); c.lineTo(9, -14.5); c.moveTo(9, -19.5); c.lineTo(3, -14.5); c.stroke();
  } else {
    circ(c, 6, -16.6, 4.4); fillStroke(c, '#fff', col.ol, 1);
    const look = o.look || 0;
    c.fillStyle = '#111'; circ(c, 7.3 + look * 0.6, -16.2, 2.1); c.fill();
    c.fillStyle = '#fff'; circ(c, 7.9 + look * 0.6, -17, 0.7); c.fill();
    c.strokeStyle = col.ol; c.lineWidth = 2.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1, -22.4); c.lineTo(10.8, -20.2); c.stroke();
    c.fillStyle = 'rgba(255,120,150,0.35)'; ell(c, 11.5, -12.8, 2.2, 1.2); c.fill();
  }
  c.restore();
  c.restore();
}
