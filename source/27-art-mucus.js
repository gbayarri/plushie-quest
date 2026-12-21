/* ================= ART: mucus blobs (level 3 enemies) ================= */
const MUCUS_COLS = {
  slide: { a: '#bdf08e', b: '#82cf58', ol: '#3f8a2a' },
  wobble: { a: '#dcf28c', b: '#a8d24a', ol: '#5c7c18' }
};
// x,y = bottom centre. o: kind (slide/wobble), facing, t, squash, air, dead, look
function drawMucus(c, x, y, sc, o) {
  const kind = o.kind || 'slide', col = MUCUS_COLS[kind] || MUCUS_COLS.slide, f = o.facing || 1, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(sc * f, sc);
  if (o.dead) c.scale(1.35, 0.4);
  else if (o.squash) c.scale(1 + o.squash * 0.3, 1 - o.squash * 0.4);
  else if (o.air) c.scale(0.9, 1.12);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const tall = kind === 'wobble', H = tall ? 29 : 19, Wd = tall ? 16 : 17.5;
  // a jelly body with a wobbly top and little drips along the bottom
  c.beginPath();
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI + (i / 22) * Math.PI, wob = Math.sin(a * 3 + t * (tall ? 7 : 5)) * (tall ? 1.5 : 1);
    c.lineTo(Math.cos(a) * (Wd + wob), -1.5 + Math.sin(a) * (H - 1.5 + wob));
  }
  for (let xx = Wd; xx > -Wd; xx -= 7) c.quadraticCurveTo(xx - 3.5, 3 + Math.sin(xx + t * 3) * 0.8, xx - 7, 0);
  c.closePath();
  const g = c.createLinearGradient(0, -H, 0, 0); g.addColorStop(0, col.a); g.addColorStop(1, col.b);
  fillStroke(c, g, col.ol, 1.7);
  c.fillStyle = 'rgba(255,255,255,0.65)'; ell(c, -Wd * 0.45, -H * 0.68, Wd * 0.22, H * 0.1, -0.5); c.fill(); circ(c, -Wd * 0.12, -H * 0.84, 1.4); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1; circ(c, Wd * 0.45, -H * 0.28, 2.2); c.stroke(); circ(c, -Wd * 0.28, -H * 0.22, 1.4); c.stroke();
  // sniffly face: droopy eyes, a wobbly frown, a snot bubble
  const ey = -H * 0.5, ex = 1.5, look = (o.look || 0) * 0.6;
  c.strokeStyle = col.ol; c.fillStyle = col.ol;
  if (o.dead) {
    c.lineWidth = 1.5;
    for (const dx of [-4.5, 4.5]) { c.beginPath(); c.moveTo(ex + dx - 2, ey - 2); c.lineTo(ex + dx + 2, ey + 2); c.moveTo(ex + dx + 2, ey - 2); c.lineTo(ex + dx - 2, ey + 2); c.stroke(); }
  } else {
    for (const dx of [-4.5, 4.5]) {
      ell(c, ex + dx + look, ey + 0.4, 1.7, 1.9); c.fill();
      c.fillStyle = '#ffffff'; circ(c, ex + dx + look + 0.5, ey - 0.2, 0.55); c.fill(); c.fillStyle = col.ol;
      c.lineWidth = 1.4; c.beginPath(); c.moveTo(ex + dx - 2.7, ey - 1.6); c.quadraticCurveTo(ex + dx, ey - 2.6, ex + dx + 2.7, ey - 1.2); c.stroke();
    }
    c.fillStyle = 'rgba(255,140,170,0.45)'; ell(c, ex - 8, ey + 3, 2.2, 1.2); c.fill(); ell(c, ex + 8, ey + 3, 2.2, 1.2); c.fill();
    c.lineWidth = 1.3; c.beginPath(); c.moveTo(ex - 3, ey + 5.6); c.quadraticCurveTo(ex - 1.5, ey + 4.2, ex, ey + 5.2); c.quadraticCurveTo(ex + 1.5, ey + 4.2, ex + 3, ey + 5.6); c.stroke();
    const sb = 1.6 + (Math.sin(t * 2.2) + 1) * 2.1;
    circ(c, ex + 5.5 + sb * 0.6, ey + 3.4, sb); fillStroke(c, 'rgba(225,255,205,0.6)', 'rgba(80,150,50,0.85)', 1);
    c.fillStyle = 'rgba(255,255,255,0.8)'; circ(c, ex + 5 + sb * 0.6, ey + 2.4, sb * 0.25); c.fill();
  }
  c.restore();
}
