/* ================= ART: pigeons (level 4 enemies) ================= */
// x,y = bottom centre, facing right when o.facing = 1. o: kind (strut/flap/dive/thief), t, walking, fly, dive,
// flee (bounced: it flutters away), carry (an item it holds), look
function pigeonWing(c, a, col, ol, bars) {
  c.save(); c.rotate(a);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -14, -20, -16); c.quadraticCurveTo(-17, -12, -21, -10); c.quadraticCurveTo(-16, -7, -19, -4); c.quadraticCurveTo(-10, -2, 0, 0); c.closePath();
  fillStroke(c, col, ol, 1.3);
  if (bars) { c.strokeStyle = 'rgba(70,75,120,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, -5); c.lineTo(-11, -9); c.moveTo(-9, -3); c.lineTo(-15, -6); c.stroke(); }
  c.restore();
}
function drawPigeon(c, x, y, sc, o) {
  const f = o.facing || 1, t = o.t || 0, ol = '#4a4f75', body = '#c5c9e0', dark = '#9ea4c8';
  const flying = o.fly || o.flee || o.dive;
  c.save(); c.translate(x, y); c.scale(sc * f, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.flee) c.rotate(-0.45 + Math.sin(t * 20) * 0.08);
  else if (o.dive) c.rotate(0.45);
  const hb = o.walking ? Math.sin(t * 12) * 2.6 : 0, bob = o.walking ? Math.abs(Math.sin(t * 12)) * 1.2 : 0;
  c.translate(0, -bob);
  const flap = o.flee ? Math.sin(t * 34) : Math.sin(t * 16);
  // the cupcake it is carrying away
  if (o.carry) { c.save(); c.scale(f, 1); ITEM_DRAW[o.carry](c, 2 * f, 8, 0.62, t); c.restore(); }
  // back wing when flying
  if (flying) { c.save(); c.translate(-1, -16); pigeonWing(c, o.dive ? 0.4 : -0.5 - flap * 0.8, dark, ol, false); c.restore(); }
  // feet
  if (!flying) {
    c.strokeStyle = '#e06a8a'; c.lineWidth = 2;
    for (const fx of [-4, 4]) { c.beginPath(); c.moveTo(fx, -4); c.lineTo(fx, -1); c.moveTo(fx - 2.5, -0.5); c.lineTo(fx + 2.5, -0.5); c.stroke(); }
  }
  // tail
  c.beginPath(); c.moveTo(-9, -14); c.lineTo(-22, -11); c.lineTo(-21, -5); c.lineTo(-8, -8); c.closePath(); fillStroke(c, '#8a90b8', ol, 1.3);
  c.fillStyle = '#5a5f88'; c.beginPath(); c.moveTo(-19.5, -11.4); c.lineTo(-22, -11); c.lineTo(-21, -5); c.lineTo(-18.5, -5.6); c.closePath(); c.fill();
  // body and belly
  ell(c, -1, -12, 13, 9.5); fillStroke(c, body, ol, 1.5);
  c.fillStyle = '#e8eaf5'; ell(c, 3, -8.5, 8, 5); c.fill();
  // folded wing with two dark bars (or the front wing when flying)
  if (flying) { c.save(); c.translate(-2, -15); pigeonWing(c, o.dive ? 0.25 : -0.2 - flap * 0.9, '#b1b7d8', ol, true); c.restore(); }
  else { ell(c, -4, -13, 9, 5.5, -0.15); fillStroke(c, '#aab0d2', ol, 1.2); c.strokeStyle = 'rgba(70,75,120,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, -11); c.lineTo(-2, -13); c.moveTo(-9, -8.5); c.lineTo(-3, -10.5); c.stroke(); }
  // shiny neck
  c.save(); c.translate(hb, 0);
  const ng = c.createLinearGradient(2, -24, 10, -14); ng.addColorStop(0, '#a8e6c8'); ng.addColorStop(1, '#c9a8f0');
  ell(c, 6, -18, 6, 5.5); c.fillStyle = ng; c.fill();
  // head
  circ(c, 8, -24, 6.5); fillStroke(c, body, ol, 1.4);
  ell(c, 6, -18.5, 5.6, 2.4); c.fillStyle = ng; c.fill();
  // beak with its little white bump
  c.beginPath(); c.moveTo(13.5, -25.5); c.quadraticCurveTo(18.5, -24.5, 19, -22.6); c.quadraticCurveTo(16, -22.2, 13.5, -23); c.closePath(); fillStroke(c, '#f2c4b8', '#8a6a6a', 1);
  c.fillStyle = '#6a5a6a'; ell(c, 18.2, -23, 1, 0.8); c.fill();
  c.fillStyle = '#ffffff'; ell(c, 14, -25.6, 1.6, 1); c.fill();
  // eye: bright, a bit mischievous; dizzy when it flees
  const look = (o.look || 0) * 0.5;
  if (o.flee) {
    c.strokeStyle = ol; c.lineWidth = 1.3; c.beginPath(); c.moveTo(8.5, -27); c.lineTo(11, -25); c.lineTo(8.5, -23); c.stroke();
  } else {
    circ(c, 10, -25, 2.3); fillStroke(c, '#ffb36a', ol, 0.8);
    c.fillStyle = '#1d1430'; circ(c, 10.3 + look, -25, 1.25); c.fill();
    c.fillStyle = '#fff'; circ(c, 10.8 + look, -25.7, 0.45); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.5; c.beginPath(); c.moveTo(7, -28.6); c.lineTo(12.2, -27.6); c.stroke();
  }
  c.fillStyle = 'rgba(255,130,170,0.5)'; ell(c, 8.2, -20.6, 2.2, 1.2); c.fill();
  c.restore();
  c.restore();
}
