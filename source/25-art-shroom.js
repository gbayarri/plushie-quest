/* ================= ART: bad mushrooms (level 2 enemies) ================= */
const SHROOM_COLS = {
  walk: { cap: '#a77ae0', capD: '#7148b0', spot: '#e2d2ff', ol: '#3f2468', stem: '#f3e3d3' },
  hop: { cap: '#cf62b8', capD: '#94398a', spot: '#ffd0f0', ol: '#4e1a48', stem: '#f3e3d3' },
  puff: { cap: '#c9b8e4', capD: '#9a86c4', spot: '#8a74b4', ol: '#4a3870', stem: '#c9b8e4' }
};
// grumpy little face: angry brows, small eyes, a frown; o.squeeze gives > < eyes, o.dead X eyes
function grumpyFace(c, x, y, k, o) {
  const ink = o.ink || '#3a1d2e', look = (o.look || 0) * 0.7 * k;
  c.lineCap = 'round'; c.strokeStyle = ink; c.fillStyle = ink;
  if (o.dead) {
    c.lineWidth = 1.4 * k;
    for (const ex of [-4, 4]) { c.beginPath(); c.moveTo(x + (ex - 1.8) * k, y - 1.8 * k); c.lineTo(x + (ex + 1.8) * k, y + 1.8 * k); c.moveTo(x + (ex + 1.8) * k, y - 1.8 * k); c.lineTo(x + (ex - 1.8) * k, y + 1.8 * k); c.stroke(); }
    return;
  }
  if (o.squeeze) {
    c.lineWidth = 1.4 * k;
    c.beginPath(); c.moveTo(x - 6 * k, y - 1.8 * k); c.lineTo(x - 3 * k, y); c.lineTo(x - 6 * k, y + 1.8 * k);
    c.moveTo(x + 6 * k, y - 1.8 * k); c.lineTo(x + 3 * k, y); c.lineTo(x + 6 * k, y + 1.8 * k); c.stroke();
  } else {
    for (const ex of [-4, 4]) { ell(c, x + ex * k + look, y, 1.5 * k, 1.9 * k); c.fill(); }
    c.fillStyle = '#fff'; for (const ex of [-4, 4]) { circ(c, x + ex * k + look + 0.5 * k, y - 0.7 * k, 0.55 * k); c.fill(); }
    // angry brows, low in the middle
    c.lineWidth = 1.5 * k;
    c.beginPath(); c.moveTo(x - 7 * k, y - 4.4 * k); c.lineTo(x - 2.2 * k, y - 2.8 * k); c.moveTo(x + 7 * k, y - 4.4 * k); c.lineTo(x + 2.2 * k, y - 2.8 * k); c.stroke();
  }
  c.fillStyle = 'rgba(200,110,220,0.4)'; ell(c, x - 6.8 * k, y + 2.6 * k, 2 * k, 1.1 * k); c.fill(); ell(c, x + 6.8 * k, y + 2.6 * k, 2 * k, 1.1 * k); c.fill();
  c.lineWidth = 1.3 * k;
  if (o.mouth === 'o') { c.fillStyle = ink; ell(c, x, y + 4.4 * k, 1.6 * k, 1.9 * k); c.fill(); }
  else { c.beginPath(); c.arc(x, y + 6.4 * k, 2.4 * k, -Math.PI * 0.82, -Math.PI * 0.18); c.stroke(); }
}
// x,y = bottom centre. o: kind (walk/hop/puff), facing, t, walking, squash, air, dead, look, puff (0..1 inflating), after (just sneezed)
function drawShroom(c, x, y, sc, o) {
  const kind = o.kind || 'walk', col = SHROOM_COLS[kind] || SHROOM_COLS.walk, f = o.facing || 1, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(sc * f, sc);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.dead) c.scale(1.25, 0.45);
  else if (o.squash) c.scale(1 + o.squash * 0.3, 1 - o.squash * 0.4);
  else if (o.air && kind === 'hop') c.scale(0.9, 1.12);
  if (kind === 'puff') {
    const p = o.dead ? 0 : (o.puff || 0), shake = p > 0.55 ? Math.sin(t * 70) * 1.3 * p : 0, k = 1 + p * 0.3 - (o.after || 0) * 0.5;
    c.translate(shake, 0); c.scale(k, k);
    c.beginPath(); c.moveTo(-15, 0); c.bezierCurveTo(-20, -10, -15, -28, 0, -28); c.bezierCurveTo(15, -28, 20, -10, 15, 0); c.closePath();
    const g = c.createLinearGradient(0, -28, 0, 0); g.addColorStop(0, '#ddd0f0'); g.addColorStop(1, col.capD);
    fillStroke(c, g, col.ol, 1.6);
    ell(c, 0, -26.5, 4, 1.7); c.fillStyle = col.ol; c.fill();
    c.fillStyle = col.spot; for (const [dx, dy, r] of [[-9, -19, 1.6], [7, -22, 1.3], [11, -12, 1.5], [-12, -8, 1.2], [-3, -24, 1]]) { circ(c, dx, dy, r); c.fill(); }
    if (p > 0.3) { c.fillStyle = 'rgba(255,140,190,' + (p * 0.6).toFixed(2) + ')'; ell(c, -8, -6, 4, 2.6); c.fill(); ell(c, 10, -6, 4, 2.6); c.fill(); }
    grumpyFace(c, 2, -12, 1, { squeeze: p > 0.5, look: o.look, dead: o.dead, ink: col.ol, mouth: (o.after || 0) > 0 ? 'o' : '' });
  } else {
    const tall = kind === 'hop', stemTop = tall ? -24 : -18, bob = o.walking ? Math.abs(Math.sin(t * 9)) * 1.5 : 0;
    if (!o.dead) {
      const st = o.walking ? Math.sin(t * 14) : 0;
      c.fillStyle = col.stem; c.strokeStyle = col.ol; c.lineWidth = 1.2;
      ell(c, -6, -2.2 - Math.max(0, st) * 2, 4.2, 2.6); c.fill(); c.stroke();
      ell(c, 6, -2.2 - Math.max(0, -st) * 2, 4.2, 2.6); c.fill(); c.stroke();
    }
    c.translate(0, -bob);
    rr(c, -9, stemTop, 18, -stemTop - 1.5, 7); fillStroke(c, col.stem, col.ol, 1.5);
    c.fillStyle = 'rgba(160,120,110,0.18)'; rr(c, -8, -7, 16, 5, 3); c.fill();
    const cw = tall ? 15 : 18, chh = tall ? 14 : 14, cb = stemTop + 3;
    c.beginPath(); c.moveTo(-cw, cb); c.bezierCurveTo(-cw - 1, cb - chh * 1.3, cw + 1, cb - chh * 1.3, cw, cb); c.quadraticCurveTo(0, cb + 3.5, -cw, cb); c.closePath();
    const g = c.createLinearGradient(0, cb - chh, 0, cb); g.addColorStop(0, col.cap); g.addColorStop(1, col.capD);
    fillStroke(c, g, col.ol, 1.6);
    c.save(); c.clip(); c.fillStyle = col.spot;
    for (const [dx, dy, r] of [[-8, 0.55, 2.8], [3, 0.85, 3.2], [11, 0.35, 2.2], [-1, 0.25, 1.6]]) { circ(c, dx * cw / 18, cb - dy * chh, r); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, -cw * 0.45, cb - chh * 0.75, 3.5, 1.6, -0.4); c.fill();
    grumpyFace(c, 1.5, stemTop + (tall ? 9.5 : 9.5), tall ? 0.85 : 0.88, { look: o.look, dead: o.dead, ink: col.ol });
  }
  c.restore();
}
