/* ================= ART: cute things (with faces) ================= */
function kface(c, x, y, s, o) {
  o = o || {};
  const ink = o.ink || '#4a2530';
  c.fillStyle = ink;
  if (o.closed) {
    c.strokeStyle = ink; c.lineWidth = 1.1 * s; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 3.6 * s, y + 0.6 * s, 1.6 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.beginPath(); c.arc(x + 3.6 * s, y + 0.6 * s, 1.6 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  } else {
    ell(c, x - 3.6 * s, y, 1.25 * s, 1.5 * s); c.fill(); ell(c, x + 3.6 * s, y, 1.25 * s, 1.5 * s); c.fill();
    c.fillStyle = '#fff'; circ(c, x - 3.2 * s, y - 0.6 * s, 0.45 * s); c.fill(); circ(c, x + 4 * s, y - 0.6 * s, 0.45 * s); c.fill();
  }
  c.strokeStyle = ink; c.lineWidth = 1 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 0.9 * s, y + 1.6 * s, 0.95 * s, 0.1, Math.PI - 0.1); c.arc(x + 0.9 * s, y + 1.6 * s, 0.95 * s, 0.1, Math.PI - 0.1); c.stroke();
  c.fillStyle = 'rgba(255,100,130,0.45)'; ell(c, x - 6 * s, y + 1.8 * s, 1.7 * s, 1 * s); c.fill(); ell(c, x + 6 * s, y + 1.8 * s, 1.7 * s, 1 * s); c.fill();
}
function starPath(c, x, y, R, r, rot) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}
function drawSparkle(c, x, y, r, col) {
  c.fillStyle = col || '#fff';
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
}
const ITEM_DRAW = {
  star(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2.2) * 0.12);
    c.lineJoin = 'round';
    starPath(c, 0, 1, 14 * s, 7.4 * s, 0); c.lineWidth = 4 * s; c.strokeStyle = '#e39a00'; c.stroke();
    const g = c.createLinearGradient(0, -14 * s, 0, 14 * s); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#ffc21a');
    c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -4 * s, -6 * s, 2.2 * s, 1.3 * s, -0.6); c.fill();
    kface(c, 0, 2 * s, 0.85 * s, { closed: (t % 3) > 2.8 });
    c.restore();
  },
  soap(c, x, y, s, t, v) {
    const cols = [['#bff0ff', '#7ccff0', '#4aa6cf'], ['#ffd1e6', '#ff9cc7', '#e0679f'], ['#e3d4ff', '#b9a0ff', '#8a6ad8']][v % 3];
    c.save(); c.translate(x, y); c.rotate(-0.08 + Math.sin(t * 2) * 0.05);
    rr(c, -13 * s, -8 * s, 26 * s, 17 * s, 6 * s); c.fillStyle = cols[1]; c.fill();
    rr(c, -13 * s, -10 * s, 26 * s, 16 * s, 6 * s); fillStroke(c, cols[0], cols[2], 1.6 * s);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-9 * s, -7 * s); c.lineTo(-3 * s, -7 * s); c.stroke();
    kface(c, 0, -2 * s, 0.75 * s);
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.8 + k / 3) % 1, bx = (-6 + k * 6) * s + Math.sin(t * 3 + k) * 2 * s, by = (-13 - ph * 12) * s;
      c.globalAlpha = 1 - ph; circ(c, bx, by, (1.6 + k * 0.5) * s); fillStroke(c, 'rgba(255,255,255,0.5)', cols[2], 0.8 * s);
    }
    c.restore();
  },
  mushroom(c, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t * 3) * 0.5);
    rr(c, -6.5 * s, -2 * s, 13 * s, 13 * s, 5 * s); fillStroke(c, '#fff4df', '#a0694a', 1.4 * s);
    kface(c, 0, 4 * s, 0.6 * s);
    c.beginPath(); c.moveTo(-14 * s, 0); c.bezierCurveTo(-15 * s, -16 * s, 15 * s, -16 * s, 14 * s, 0); c.quadraticCurveTo(0, 3 * s, -14 * s, 0); c.closePath();
    fillStroke(c, '#f2453d', '#9c1d18', 1.5 * s);
    c.save(); c.clip(); c.fillStyle = '#fff';
    for (const [dx, dy, r] of [[-7, -6, 2.6], [3, -9, 2.2], [9, -3, 2], [-1, -2, 1.6], [-11, -1, 1.5]]) { circ(c, dx * s, dy * s, r * s); c.fill(); }
    c.restore();
    c.restore();
  },
  shell(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2.5) * 0.1);
    c.beginPath(); c.moveTo(0, 9 * s);
    for (let i = 0; i <= 6; i++) { const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 6; c.lineTo(Math.cos(a) * 14 * s, -2 * s + Math.sin(a) * 12 * s); }
    c.closePath();
    c.save(); c.clip();
    c.fillStyle = '#ffc7d6'; c.fillRect(-16 * s, -16 * s, 32 * s, 28 * s);
    c.strokeStyle = '#ff92b0'; c.lineWidth = 1.4 * s;
    for (let i = 0; i < 6; i++) { const a = Math.PI + 0.45 + i * (Math.PI - 0.9) / 5; c.beginPath(); c.moveTo(0, 9 * s); c.lineTo(Math.cos(a) * 16 * s, -2 * s + Math.sin(a) * 16 * s); c.stroke(); }
    c.restore();
    c.beginPath(); c.moveTo(0, 9 * s);
    for (let i = 0; i <= 6; i++) { const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 6; c.lineTo(Math.cos(a) * 14 * s, -2 * s + Math.sin(a) * 12 * s); }
    c.closePath(); c.strokeStyle = '#c0567a'; c.lineWidth = 1.5 * s; c.lineJoin = 'round'; c.stroke();
    rr(c, -5 * s, 6 * s, 10 * s, 5 * s, 2 * s); fillStroke(c, '#ffb0c8', '#c0567a', 1.2 * s);
    kface(c, 0, -2 * s, 0.6 * s, { ink: '#6a2440' });
    c.restore();
  },
  pearl(c, x, y, s, t) {
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(-3 * s, -4 * s, 1, 0, 0, 10 * s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f3e9ff'); g.addColorStop(1, '#c9b5ec');
    circ(c, 0, 0, 9 * s); fillStroke(c, g, '#9a83c9', 1.4 * s);
    c.fillStyle = 'rgba(255,190,230,0.5)'; ell(c, 3 * s, 3 * s, 4 * s, 2.5 * s, -0.6); c.fill();
    kface(c, 0, 1 * s, 0.5 * s, { closed: true, ink: '#6b4f9c' });
    drawSparkle(c, 6 * s, -7 * s, (2.5 + Math.sin(t * 6) * 1) * s);
    c.restore();
  },
  heart(c, x, y, s, t) {
    const p = 1 + Math.sin(t * 6) * 0.06;
    c.save(); c.translate(x, y); c.scale(p * s, p * s);
    heartPath(c, 0, 0, 13); c.lineWidth = 3; c.strokeStyle = '#d63a6c'; c.stroke(); c.fillStyle = '#ff6f9f'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, -5, -5, 2.6, 1.6, -0.6); c.fill();
    kface(c, 0, 0, 0.6, { ink: '#6a1030' });
    c.restore();
  }
};
function heartPath(c, x, y, r) {
  c.beginPath();
  c.moveTo(x, y + r * 0.85);
  c.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.95, y - r * 0.95, x, y - r * 0.4);
  c.bezierCurveTo(x + r * 0.95, y - r * 0.95, x + r * 1.25, y + r * 0.05, x, y + r * 0.85);
  c.closePath();
}

/* ================= ART: plushies ================= */
// Each drawn around (0,0), about 64 units tall, standing on y = 30.
function stitch(c, x0, y0, x1, y1, col) { c.save(); c.setLineDash([2, 2]); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
function plushTag(c, x, y) { c.save(); c.translate(x, y); c.rotate(0.2); rr(c, -3, -4, 7, 9, 1.5); fillStroke(c, '#fff', '#c9a', 0.8); heartPath(c, 0.5, 0.5, 2); c.fillStyle = '#ff6f9f'; c.fill(); c.restore(); }
function dotEyes(c, x0, x1, y, r) {
  for (const x of [x0, x1]) { c.fillStyle = '#2a1a1a'; ell(c, x, y, r, r * 1.15); c.fill(); c.fillStyle = '#fff'; circ(c, x + r * 0.35, y - r * 0.4, r * 0.38); c.fill(); }
}
function cheeks(c, x0, x1, y, r) { c.fillStyle = 'rgba(255,110,140,0.45)'; ell(c, x0, y, r, r * 0.6); c.fill(); ell(c, x1, y, r, r * 0.6); c.fill(); }
const PLUSH_DRAW = {
  kitty(c) {
    // Gati: a cream kitty with soft gray tabby stripes
    const ol = '#7a5446', fur = '#fff6ec', sh = '#f1dccb', gray = '#9d969e';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // fills a shape, paints the stripes inside it, then draws its outline on top
    const striped = (path, stripes, lw) => {
      path(); c.fillStyle = fur; c.fill();
      c.save(); path(); c.clip(); c.strokeStyle = gray;
      for (const [x0, y0, x1, y1, w] of stripes) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
      c.restore();
      path(); c.strokeStyle = ol; c.lineWidth = lw; c.stroke();
    };
    striped(() => { c.beginPath(); c.moveTo(16, 22); c.bezierCurveTo(34, 22, 34, 0, 26, -2); c.bezierCurveTo(30, 6, 28, 14, 18, 15); c.closePath(); },
      [[21, 13, 23.5, 25, 2.8], [26, 10, 34, 15.5, 2.8], [25.5, 4, 34, 2, 2.8]], 1.6);
    striped(() => ell(c, 0, 16, 19, 15), [[-20, 9, -12.5, 11.5, 2.6], [-20, 16, -12, 17.5, 2.6], [20, 9, 12.5, 11.5, 2.6], [20, 16, 12, 17.5, 2.6]], 1.8);
    ell(c, 0, 19, 11, 9); c.fillStyle = sh; c.fill();
    ell(c, -9, 28, 6.5, 4); fillStroke(c, fur, ol, 1.5); ell(c, 9, 28, 6.5, 4); fillStroke(c, fur, ol, 1.5);
    for (const ex of [-22, 22]) { c.beginPath(); c.moveTo(ex * 0.95, -14); c.lineTo(ex * 0.82, -33); c.lineTo(ex * 0.3, -22); c.closePath(); fillStroke(c, fur, ol, 1.8); c.beginPath(); c.moveTo(ex * 0.82, -18); c.lineTo(ex * 0.76, -28); c.lineTo(ex * 0.45, -21); c.closePath(); c.fillStyle = '#ffb3c8'; c.fill(); }
    // the tabby "M" on her forehead and stripes on her cheeks
    striped(() => ell(c, 0, -8, 24, 19), [[-8, -28, -6, -20, 2.5], [-1.5, -28.5, -1.5, -19.5, 2.6], [5, -28, 3.6, -20, 2.5],
      [-25, -14, -19.5, -12.5, 2.4], [-25, -9, -20, -8.5, 2.4], [25, -14, 19.5, -12.5, 2.4], [25, -9, 20, -8.5, 2.4]], 1.8);
    dotEyes(c, -9, 9, -8, 2.8); cheeks(c, -15, 15, -2, 3.5);
    c.fillStyle = '#ff8fab'; c.beginPath(); c.moveTo(-2, -3.5); c.lineTo(2, -3.5); c.lineTo(0, -1.5); c.closePath(); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.arc(-2, -1.2, 2, 0.2, Math.PI - 0.2); c.arc(2, -1.2, 2, 0.2, Math.PI - 0.2); c.stroke();
    c.lineWidth = 0.9; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 17, -4); c.lineTo(k * 27, -6); c.moveTo(k * 17, -1); c.lineTo(k * 27, 0); c.stroke(); }
    // red polka-dot bow, like her cap
    c.save(); c.translate(14, -24); c.rotate(0.3);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 9, -8, k * 10, 0); c.quadraticCurveTo(k * 9, 8, 0, 0); fillStroke(c, '#ee3a33', '#8c1613', 1.2); }
    c.fillStyle = '#fff'; circ(c, -6, -1, 1.2); c.fill(); circ(c, 6, 1, 1.2); c.fill();
    circ(c, 0, 0, 2.6); fillStroke(c, '#d62a24', '#8c1613', 1);
    c.restore();
    stitch(c, 0, 8, 0, 26, '#d8b9a8'); plushTag(c, -17, 18);
  },
  capybara(c) {
    const ol = '#5e3b22', fur = '#c99363', lt = '#ddb184';
    c.lineJoin = 'round'; c.lineCap = 'round';
    ell(c, 0, 14, 25, 17); fillStroke(c, fur, ol, 1.8);
    for (const fx of [-14, -5, 6, 15]) { rr(c, fx - 4, 24, 8, 7, 3); fillStroke(c, '#b07c4f', ol, 1.4); }
    rr(c, -21, -24, 42, 32, 15); fillStroke(c, fur, ol, 1.8);
    ell(c, -15, -22, 4.5, 3.6); fillStroke(c, '#a8754a', ol, 1.4); ell(c, 15, -22, 4.5, 3.6); fillStroke(c, '#a8754a', ol, 1.4);
    rr(c, -13, -9, 26, 15, 8); fillStroke(c, lt, ol, 1.4);
    c.fillStyle = '#3a2416'; ell(c, -4, -5, 1.5, 1); c.fill(); ell(c, 4, -5, 1.5, 1); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, 1); c.quadraticCurveTo(0, 3, 3, 1); c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.arc(-10, -13, 2.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(10, -13, 2.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    cheeks(c, -15, 15, -6, 3);
    // a little orange on its head
    circ(c, 3, -30, 7); fillStroke(c, '#ffa630', '#c0661a', 1.4);
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, 0.5, -32.5, 2, 1.2, -0.5); c.fill();
    c.beginPath(); c.moveTo(3, -37); c.quadraticCurveTo(10, -42, 13, -37); c.quadraticCurveTo(8, -35, 3, -37); fillStroke(c, '#6cc86a', '#2f7d3a', 1);
    stitch(c, -12, 16, 12, 16, '#a87a52'); plushTag(c, 21, 14);
  },
  axolotl(c) {
    const ol = '#b4466f', pk = '#ffbad3', dk = '#ff7fae';
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(12, 20); c.quadraticCurveTo(32, 18, 30, 4); c.quadraticCurveTo(24, 14, 10, 12); c.closePath(); fillStroke(c, pk, ol, 1.6);
    c.beginPath(); c.moveTo(14, 18); c.quadraticCurveTo(28, 16, 29, 6); c.strokeStyle = dk; c.lineWidth = 2; c.stroke();
    ell(c, 0, 17, 16, 13); fillStroke(c, pk, ol, 1.8);
    ell(c, 0, 20, 9, 7); c.fillStyle = '#ffd7e5'; c.fill();
    for (const k of [-1, 1]) { ell(c, k * 9, 28, 5.5, 3.6); fillStroke(c, pk, ol, 1.4); ell(c, k * 15, 14, 3.5, 5.5, k * 0.5); fillStroke(c, pk, ol, 1.4); }
    // gills
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = -0.55 + i * 0.5, bx = k * 24, by = -12 + i * 7;
        c.save(); c.translate(bx, by); c.rotate(k * a);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 8, -3, k * 13, 0); c.quadraticCurveTo(k * 8, 4, 0, 1.5); c.closePath(); fillStroke(c, dk, ol, 1.3);
        c.fillStyle = '#ff9cc2'; for (let j = 1; j < 4; j++) { circ(c, k * j * 3.4, -1.6, 1.4); c.fill(); }
        c.restore();
      }
    }
    ell(c, 0, -8, 25, 17); fillStroke(c, pk, ol, 1.8);
    dotEyes(c, -12, 12, -10, 2.6); cheeks(c, -16, 16, -3, 3.4);
    c.strokeStyle = ol; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-9, -3); c.quadraticCurveTo(0, 5, 9, -3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, -8, -19, 5, 2.4, -0.2); c.fill();
    stitch(c, -8, 24, 8, 24, '#e597b4'); plushTag(c, -15, 21);
  },
  otter(c) {
    const ol = '#553521', fur = '#9a6a46', lt = '#f1dcc0';
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, 24); c.quadraticCurveTo(-34, 26, -30, 12); c.quadraticCurveTo(-24, 20, -12, 16); c.closePath(); fillStroke(c, fur, ol, 1.6);
    ell(c, 0, 14, 19, 17); fillStroke(c, fur, ol, 1.8);
    ell(c, 0, 16, 12, 11); c.fillStyle = '#b98a62'; c.fill();
    for (const k of [-1, 1]) { ell(c, k * 9, 29, 6, 3.4); fillStroke(c, '#7d5235', ol, 1.4); }
    // a closed mussel held on the tummy (sea otters love them)
    c.save(); c.translate(0, 12); c.scale(0.5, 0.5); drawMussel(c, 0, 10, 1, { kind: 'walk', dead: false, noFeet: true, open: 0, t: 0 }); c.restore();
    for (const k of [-1, 1]) { ell(c, k * 9, 11, 4.4, 3.4, k * 0.4); fillStroke(c, fur, ol, 1.4); }
    ell(c, 0, -10, 21, 17); fillStroke(c, fur, ol, 1.8);
    for (const k of [-1, 1]) { circ(c, k * 18, -21, 4); fillStroke(c, fur, ol, 1.4); }
    ell(c, 0, -5, 15, 10); c.fillStyle = lt; c.fill();
    ell(c, -6, -2, 6.5, 5); c.fill(); ell(c, 6, -2, 6.5, 5); c.fill();
    dotEyes(c, -8, 8, -11, 2.5); cheeks(c, -14, 14, -4, 3);
    c.fillStyle = '#3a2216'; ell(c, 0, -5.5, 3.2, 2.2); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.1; c.beginPath(); c.arc(-1.8, -2.6, 1.8, 0.2, Math.PI - 0.2); c.arc(1.8, -2.6, 1.8, 0.2, Math.PI - 0.2); c.stroke();
    c.lineWidth = 0.8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 8, -2); c.lineTo(k * 17, -3); c.moveTo(k * 8, 0); c.lineTo(k * 17, 1); c.stroke(); }
    stitch(c, -10, 24, 10, 24, '#7a5234'); plushTag(c, 16, 20);
  },
  avocado(c) {
    const ol = '#3d5a28', skin = '#5f9a3c', flesh = '#d6ec88', core = '#eef7b2';
    c.lineJoin = 'round'; c.lineCap = 'round';
    const pear = (k, oy) => {
      c.beginPath(); c.moveTo(0, -34 * k + oy);
      c.bezierCurveTo(14 * k, -34 * k + oy, 17 * k, -16 * k + oy, 22 * k, oy);
      c.bezierCurveTo(28 * k, 16 * k + oy, 22 * k, 31 * k + oy, 0, 31 * k + oy);
      c.bezierCurveTo(-22 * k, 31 * k + oy, -28 * k, 16 * k + oy, -22 * k, oy);
      c.bezierCurveTo(-17 * k, -16 * k + oy, -14 * k, -34 * k + oy, 0, -34 * k + oy); c.closePath();
    };
    for (const k of [-1, 1]) { ell(c, k * 10, 30, 6, 3.6); fillStroke(c, skin, ol, 1.5); ell(c, k * 24, 6, 4, 6, k * 0.5); fillStroke(c, skin, ol, 1.5); }
    pear(1, 0); fillStroke(c, skin, ol, 1.8);
    pear(0.82, 2.5); const g = c.createRadialGradient(0, 12, 4, 0, 4, 28); g.addColorStop(0, core); g.addColorStop(1, flesh); c.fillStyle = g; c.fill();
    c.strokeStyle = '#a9c95c'; c.lineWidth = 1; c.stroke();
    circ(c, 0, 14, 10.5); fillStroke(c, '#a8682f', '#6b3f1a', 1.6);
    c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -3.5, 10, 3.2, 2, -0.5); c.fill();
    dotEyes(c, -7, 7, -9, 2.3); cheeks(c, -12, 12, -3.5, 2.8);
    c.strokeStyle = ol; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-2.6, -4.2); c.quadraticCurveTo(0, -1.8, 2.6, -4.2); c.stroke();
    plushTag(c, 18, 20);
  },
  nigiri(c) {
    const ol = '#6a4a3a';
    c.lineJoin = 'round'; c.lineCap = 'round';
    rr(c, -27, -3, 54, 33, 13); fillStroke(c, '#ffffff', ol, 1.8);
    c.fillStyle = '#eceff4';
    for (const [x, y, r] of [[-20, 6, 0.4], [-9, 25, -0.3], [3, 4, 0.2], [20, 9, -0.5], [-22, 20, 0.6], [24, 24, 0.3], [-1, 27, -0.2], [12, 26, 0.5]]) { ell(c, x, y, 2.6, 1.3, r); c.fill(); }
    rr(c, -30, -19, 60, 19, 8); fillStroke(c, '#ffd84a', '#b9841a', 1.8);
    c.fillStyle = 'rgba(230,140,30,0.3)'; ell(c, -4, -17, 22, 2.2); c.fill();
    c.strokeStyle = '#efb52c'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-26, -11); c.quadraticCurveTo(0, -9.5, 26, -11); c.moveTo(-26, -5.5); c.quadraticCurveTo(0, -4, 26, -5.5); c.stroke();
    rr(c, 9, -21, 11, 52, 3); fillStroke(c, '#2f4a37', '#1c2c21', 1.4);
    c.strokeStyle = 'rgba(140,190,150,0.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(12, -18); c.lineTo(12, 27); c.stroke();
    dotEyes(c, -15, -1, 11, 2.3); cheeks(c, -21, 5, 17, 2.8);
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.arc(-9.6, 15.5, 1.6, 0.2, Math.PI - 0.2); c.arc(-6.4, 15.5, 1.6, 0.2, Math.PI - 0.2); c.stroke();
    plushTag(c, -24, 24);
  },
  appa(c) {
    const ol = '#6b5a4a', fur = '#fbf7ef', sh = '#ece2d0', brown = '#8b5a2b';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // big flat tail with the brown arrow, behind
    c.save(); c.translate(31, 6); c.rotate(0.45);
    rr(c, -8, -14, 16, 28, 8); fillStroke(c, fur, ol, 1.6);
    c.fillStyle = brown; c.beginPath(); c.moveTo(-5, -4); c.lineTo(0, 5); c.lineTo(5, -4); c.lineTo(2.2, -4); c.lineTo(2.2, -13); c.lineTo(-2.2, -13); c.lineTo(-2.2, -4); c.closePath(); c.fill();
    c.restore();
    // fluffy body
    c.beginPath();
    for (let i = 0; i <= 16; i++) { const a = Math.PI * 0.95 + i * (Math.PI * 1.1) / 16, r = 1 + (i % 2 ? 0.05 : 0); c.lineTo(Math.cos(a) * 31 * r, 12 + Math.sin(a) * 18 * r); }
    c.bezierCurveTo(30, 30, -30, 30, -31, 14); c.closePath(); fillStroke(c, fur, ol, 1.8);
    c.fillStyle = sh; ell(c, 4, 22, 20, 6); c.fill();
    for (const fx of [-21, -8, 7, 20]) { rr(c, fx - 5, 22, 10, 10, 4.5); fillStroke(c, fur, ol, 1.5); c.fillStyle = '#d9cdb8'; c.fillRect(fx - 4, 29, 8, 2); }
    // horns and head
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-2 + k * 13, -18); c.quadraticCurveTo(-2 + k * 22, -22, -2 + k * 21, -31); c.quadraticCurveTo(-2 + k * 17, -24, -2 + k * 9, -20); c.closePath(); fillStroke(c, '#e8c9a0', ol, 1.4); }
    ell(c, -2, -6, 23, 17); fillStroke(c, fur, ol, 1.8);
    for (const [x, y, r] of [[-9, -21, 4.5], [-3, -23, 5], [3, -21, 4.5]]) { circ(c, x, y, r); fillStroke(c, fur, ol, 1.3); }
    c.fillStyle = fur; ell(c, -3, -18, 9, 4); c.fill();
    // the brown arrow over his head, pointing down to his nose
    c.fillStyle = brown; c.beginPath(); c.moveTo(-5, -24); c.lineTo(1, -24); c.lineTo(1, -14); c.lineTo(4.5, -14); c.lineTo(-2, -6.5); c.lineTo(-8.5, -14); c.lineTo(-5, -14); c.closePath(); c.fill();
    dotEyes(c, -12, 8, -6, 2.1); cheeks(c, -17, 13, 1, 3);
    c.fillStyle = '#7a6a5a'; ell(c, -4.5, 0, 1.3, 0.9); c.fill(); ell(c, 0.5, 0, 1.3, 0.9); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-11, 3); c.quadraticCurveTo(-2, 10, 7, 3); c.stroke();
    plushTag(c, -26, 18);
  },
  chick(c) {
    const ol = '#a8701c', yel = '#ffd83d', yelL = '#fff1a6', org = '#ff9b22', orgD = '#c76a12';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // little orange feet
    for (const k of [-1, 1]) {
      c.save(); c.translate(k * 9, 29.5);
      c.beginPath(); c.moveTo(-5.5, 2.5); c.quadraticCurveTo(-5, -3, 0, -3.5); c.quadraticCurveTo(5, -3, 5.5, 2.5);
      c.quadraticCurveTo(3.8, 4.4, 2.4, 2.6); c.quadraticCurveTo(0, 4.8, -2.4, 2.6); c.quadraticCurveTo(-3.8, 4.4, -5.5, 2.5); c.closePath();
      fillStroke(c, org, orgD, 1.4); c.restore();
    }
    // a tuft of baby fluff on top
    for (const [x, a, l] of [[-3.8, -0.5, 10], [0.4, 0.04, 13.5], [4.6, 0.6, 9.5]]) {
      c.save(); c.translate(x, -17); c.rotate(a);
      c.beginPath(); c.moveTo(-2.6, 2); c.quadraticCurveTo(-3.6, -l * 0.6, 0.9, -l); c.quadraticCurveTo(1.4, -l * 0.5, 2.6, 2); c.closePath();
      fillStroke(c, yel, ol, 1.4); c.restore();
    }
    // one round fluffy ball: head and body together, no wings yet
    ell(c, 0, 6, 24, 24.5); fillStroke(c, yel, ol, 1.8);
    c.fillStyle = yelL; ell(c, 0, 18, 13, 8.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -11, -8, 6, 3.2, -0.5); c.fill();
    dotEyes(c, -8.5, 8.5, -1, 2.7); cheeks(c, -14.5, 14.5, 6, 3.4);
    // small pointy beak, a little open
    c.beginPath(); c.moveTo(-4.2, 3.2); c.quadraticCurveTo(0, 1.4, 4.2, 3.2); c.lineTo(0, 7.4); c.closePath(); fillStroke(c, org, orgD, 1.2);
    c.beginPath(); c.moveTo(-2.6, 6.2); c.lineTo(2.6, 6.2); c.lineTo(0, 9.4); c.closePath(); fillStroke(c, '#ff8a1a', orgD, 1.1);
    stitch(c, 0, 13, 0, 27, '#e5b84a'); plushTag(c, 17, 21);
  },
  porquicorn(c) {
    const ol = '#6b3a5e', pink = '#f7b6d2', pinkD = '#ee95bd', wing = '#f1f0ff';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // feathery wings behind
    for (const k of [-1, 1]) {
      c.save(); c.scale(k, 1);
      c.beginPath(); c.moveTo(12, -8); c.bezierCurveTo(20, -26, 34, -32, 42, -24);
      c.quadraticCurveTo(41, -18, 35, -17); c.quadraticCurveTo(37, -11, 30, -10); c.quadraticCurveTo(30, -4, 22, -3); c.closePath();
      fillStroke(c, wing, ol, 1.6);
      c.strokeStyle = '#c9c2ec'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(18, -9); c.quadraticCurveTo(26, -18, 36, -21); c.moveTo(19, -6); c.quadraticCurveTo(25, -11, 31, -13); c.stroke();
      c.restore();
    }
    // curly tail
    c.strokeStyle = ol; c.lineWidth = 3.6; c.beginPath(); c.arc(26, 12, 4, Math.PI * 1.1, Math.PI * 2.6); c.stroke();
    c.strokeStyle = pinkD; c.lineWidth = 1.8; c.beginPath(); c.arc(26, 12, 4, Math.PI * 1.1, Math.PI * 2.6); c.stroke();
    for (const fx of [-14, -5, 5, 14]) { rr(c, fx - 4, 24, 8, 8, 3.5); fillStroke(c, pinkD, ol, 1.4); c.fillStyle = '#b8708f'; c.fillRect(fx - 3, 29.5, 6, 1.8); }
    // ears, body, horn
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 8, -16); c.lineTo(k * 19, -24); c.lineTo(k * 19, -11); c.closePath(); fillStroke(c, pink, ol, 1.6); c.fillStyle = pinkD; c.beginPath(); c.moveTo(k * 12, -16); c.lineTo(k * 17.5, -21); c.lineTo(k * 17.5, -14); c.closePath(); c.fill(); }
    ell(c, 0, 7, 25, 22); fillStroke(c, pink, ol, 1.8);
    c.fillStyle = 'rgba(255,255,255,0.4)'; ell(c, -11, -6, 6, 3, -0.5); c.fill();
    c.beginPath(); c.moveTo(-5, -12); c.lineTo(0, -40); c.lineTo(5, -12); c.closePath(); fillStroke(c, '#ffe066', ol, 1.6);
    c.save(); c.beginPath(); c.moveTo(-5, -12); c.lineTo(0, -40); c.lineTo(5, -12); c.closePath(); c.clip();
    c.strokeStyle = '#d9a21e'; c.lineWidth = 1.4; for (let y = -34; y < -12; y += 5.5) { c.beginPath(); c.moveTo(-6, y + 3); c.lineTo(6, y - 1.5); c.stroke(); }
    c.restore();
    // face: small eyes with little brows, big snout
    dotEyes(c, -10, 10, -2, 2.1); cheeks(c, -17, 17, 7, 3.2);
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-12, -7.5); c.lineTo(-8.5, -8.5); c.moveTo(12, -7.5); c.lineTo(8.5, -8.5); c.stroke();
    ell(c, 0, 9, 9, 6.6); fillStroke(c, '#f49cc2', ol, 1.6);
    c.fillStyle = ol; ell(c, -3, 9, 1.3, 2); c.fill(); ell(c, 3, 9, 1.3, 2); c.fill();
    c.beginPath(); c.moveTo(-2.5, 18.5); c.quadraticCurveTo(0, 20.5, 2.5, 18.5); c.stroke();
    plushTag(c, -19, 19);
  }
};
const plushCache = new Map();
function plushCanvas(id, px, sil) {
  const key = id + ':' + Math.round(px) + ':' + (sil ? 1 : 0);
  let cv = plushCache.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  const sz = Math.max(8, Math.ceil(px * 1.35));
  cv.width = sz; cv.height = sz;
  const c = cv.getContext('2d'), k = px / 72;
  c.translate(sz / 2, sz / 2); c.scale(k, k);
  (PLUSH_DRAW[id] || PLUSH_DRAW.kitty)(c);
  if (sil) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(120,70,110,0.55)'; c.fillRect(0, 0, sz, sz); }
  if (plushCache.size > 200) plushCache.clear();
  plushCache.set(key, cv);
  return cv;
}
// draws plushie centred at x,y with visual height ~px
function drawPlushie(c, id, x, y, px, sil) {
  const scale = c.getTransform ? Math.hypot(c.getTransform().a, c.getTransform().b) : 1;
  const real = px * scale, cv = plushCanvas(id, real, sil), w = cv.width / scale;
  c.drawImage(cv, x - w / 2, y - w / 2, w, w);
}

/* ---------- Mushroom Forest: cute things and its two new plushies ---------- */
Object.assign(ITEM_DRAW, {
  acorn(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2.4) * 0.1); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-10 * s, -3 * s); c.bezierCurveTo(-11 * s, 10 * s, -3 * s, 14 * s, 0, 15 * s); c.bezierCurveTo(3 * s, 14 * s, 11 * s, 10 * s, 10 * s, -3 * s); c.closePath();
    fillStroke(c, '#f2b872', '#a0632e', 1.5 * s);
    c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -5.5 * s, 2 * s, 1.8 * s, 3.4 * s, 0.2); c.fill();
    kface(c, 0, 5 * s, 0.62 * s, { ink: '#5a2e10' });
    c.beginPath(); c.moveTo(-12.5 * s, -2 * s); c.bezierCurveTo(-13 * s, -13 * s, 13 * s, -13 * s, 12.5 * s, -2 * s); c.quadraticCurveTo(0, 1.5 * s, -12.5 * s, -2 * s); c.closePath();
    fillStroke(c, '#9a6236', '#5e3818', 1.5 * s);
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,220,170,0.45)'; c.lineWidth = 1 * s;
    for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(k * 4 * s - 6 * s, -14 * s); c.lineTo(k * 4 * s + 6 * s, 0); c.moveTo(k * 4 * s + 6 * s, -14 * s); c.lineTo(k * 4 * s - 6 * s, 0); c.stroke(); }
    c.restore();
    c.strokeStyle = '#5e3818'; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -10.5 * s); c.quadraticCurveTo(1 * s, -15 * s, 4 * s, -16 * s); c.stroke();
    c.restore();
  },
  strawberry(c, x, y, s, t) {
    c.save(); c.translate(x, y + s); c.rotate(Math.sin(t * 2.2 + 1) * 0.1); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 14 * s);
    c.bezierCurveTo(-9 * s, 10 * s, -14 * s, 1 * s, -12.5 * s, -5 * s);
    c.bezierCurveTo(-11 * s, -11 * s, 11 * s, -11 * s, 12.5 * s, -5 * s);
    c.bezierCurveTo(14 * s, 1 * s, 9 * s, 10 * s, 0, 14 * s); c.closePath();
    const g = c.createLinearGradient(0, -10 * s, 0, 14 * s); g.addColorStop(0, '#ff7584'); g.addColorStop(1, '#ee3450');
    fillStroke(c, g, '#a8182e', 1.5 * s);
    c.fillStyle = '#ffeaa0';
    for (const [dx, dy] of [[-9, -2], [9, -2], [-6, 7], [6, 7], [0, 11], [-10, 3], [10, 3], [-4, -6], [4, -6]]) { ell(c, dx * s, dy * s, 0.85 * s, 1.25 * s); c.fill(); }
    kface(c, 0, 2 * s, 0.6 * s, { ink: '#5a0a18' });
    c.fillStyle = '#6fd17a'; c.strokeStyle = '#2f8a46'; c.lineWidth = 1.1 * s;
    for (const a of [-1.3, -0.65, 0, 0.65, 1.3]) { c.save(); c.translate(0, -8 * s); c.rotate(a); ell(c, 0, -2.6 * s, 2 * s, 4 * s); c.fill(); c.stroke(); c.restore(); }
    c.strokeStyle = '#2f8a46'; c.lineWidth = 1.8 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -9 * s); c.lineTo(1 * s, -14 * s); c.stroke();
    c.restore();
  },
  clover(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * 0.12); c.lineJoin = 'round';
    c.strokeStyle = '#3f9a4a'; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 2 * s); c.quadraticCurveTo(2 * s, 10 * s, 6 * s, 14 * s); c.stroke();
    for (let i = 0; i < 4; i++) {
      c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4);
      heartPath(c, 0, -7.2 * s, 7.4 * s); fillStroke(c, i % 2 ? '#86df72' : '#70d266', '#2f8a46', 1.4 * s);
      c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, -2.5 * s, -9 * s, 1.8 * s, 1.1 * s, -0.4); c.fill();
      c.restore();
    }
    kface(c, 0, 0.4 * s, 0.5 * s, { ink: '#1f5a2a' });
    c.restore();
  },
  goodshroom(c, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t * 3) * 0.5);
    rr(c, -6.5 * s, -2 * s, 13 * s, 13 * s, 5 * s); fillStroke(c, '#fff4df', '#a0694a', 1.4 * s);
    kface(c, 0, 4 * s, 0.6 * s);
    c.beginPath(); c.moveTo(-14 * s, 0); c.bezierCurveTo(-15 * s, -16 * s, 15 * s, -16 * s, 14 * s, 0); c.quadraticCurveTo(0, 3 * s, -14 * s, 0); c.closePath();
    fillStroke(c, '#ff8fbf', '#c4407e', 1.5 * s);
    c.save(); c.clip(); c.fillStyle = '#fff';
    for (const [dx, dy, r] of [[-7, -6, 2.6], [3, -9, 2.2], [9, -3, 2], [-1, -2, 1.6], [-11, -1, 1.5]]) { circ(c, dx * s, dy * s, r * s); c.fill(); }
    c.restore();
    drawSparkle(c, 11 * s, -12 * s, (2.2 + Math.sin(t * 5) * 0.8) * s, '#fffbe0');
    c.restore();
  }
});
Object.assign(PLUSH_DRAW, {
  redpanda(c) {
    const ol = '#6b2e1a', fur = '#e8743a', dark = '#5e2c20', wh = '#fff6ec';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // ringed tail curling up on the right, behind the body
    [[30, -8, 6.5], [29, -1, 7], [26, 6, 7.5], [22, 13, 8], [17, 19, 8]].forEach(([sx, sy, r], i) => { ell(c, sx, sy, r, r * 0.9); fillStroke(c, i % 2 ? '#f7c79a' : fur, ol, 1.4); });
    // ears
    for (const k of [-1, 1]) {
      c.beginPath(); c.moveTo(k * 8, -21); c.quadraticCurveTo(k * 20, -46, k * 25, -19); c.closePath(); fillStroke(c, wh, ol, 1.6);
      c.beginPath(); c.moveTo(k * 11, -21); c.quadraticCurveTo(k * 19.5, -39, k * 22, -20); c.closePath(); c.fillStyle = dark; c.fill();
    }
    // body, arms, feet
    ell(c, 0, 17, 18, 14); fillStroke(c, fur, ol, 1.8);
    c.fillStyle = dark; ell(c, 0, 22, 10, 7.5); c.fill();
    for (const k of [-1, 1]) { ell(c, k * 15, 15, 5, 8, k * -0.35); fillStroke(c, dark, ol, 1.4); }
    for (const k of [-1, 1]) { ell(c, k * 9, 29, 6.5, 4); fillStroke(c, dark, ol, 1.5); }
    // head with the white mask
    ell(c, 0, -8, 24, 19); fillStroke(c, fur, ol, 1.8);
    c.fillStyle = wh;
    ell(c, -9, -17, 4.5, 3, -0.2); c.fill(); ell(c, 9, -17, 4.5, 3, 0.2); c.fill();
    ell(c, 0, -1, 10, 7); c.fill();
    ell(c, -17, -3, 6, 5.5); c.fill(); ell(c, 17, -3, 6, 5.5); c.fill();
    c.strokeStyle = '#b8482a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-9, -6); c.quadraticCurveTo(-11, -1, -10, 4); c.moveTo(9, -6); c.quadraticCurveTo(11, -1, 10, 4); c.stroke();
    dotEyes(c, -9, 9, -9, 2.7); cheeks(c, -17, 17, -1, 3);
    c.fillStyle = '#3a1a14'; c.beginPath(); c.moveTo(-3, -3.5); c.lineTo(3, -3.5); c.lineTo(0, -0.5); c.closePath(); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.arc(-2, 0, 2, 0.2, Math.PI - 0.2); c.arc(2, 0, 2, 0.2, Math.PI - 0.2); c.stroke();
    plushTag(c, -17, 21);
  },
  hedgehog(c) {
    const ol = '#6b4a35', spk = '#a87a5a', spkL = '#c99a74', spkD = '#7d5638', face = '#f6e3c8';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // spiky coat over the top and the sides
    const n = 22, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    c.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = a0 + (a1 - a0) * i / (n * 2), r = i % 2 ? 24 : 32; c.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); }
    c.quadraticCurveTo(0, 40, Math.cos(a0) * 32, 4 + Math.sin(a0) * 32); c.closePath();
    fillStroke(c, spk, spkD, 1.6);
    c.strokeStyle = spkL; c.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) { const a = Math.PI * 0.95 + i * Math.PI * 1.1 / 8; c.beginPath(); c.moveTo(Math.cos(a) * 17, 4 + Math.sin(a) * 17); c.lineTo(Math.cos(a) * 25, 4 + Math.sin(a) * 25); c.stroke(); }
    for (const k of [-1, 1]) { ell(c, k * 10, 30, 6, 3.6); fillStroke(c, '#f2cfb0', ol, 1.4); }
    ell(c, 0, 10, 20, 20); fillStroke(c, face, ol, 1.8);
    for (const k of [-1, 1]) { ell(c, k * 15, -8, 4.6, 4.2); fillStroke(c, face, ol, 1.4); ell(c, k * 15, -8, 2.3, 2.1); c.fillStyle = '#ffb3c8'; c.fill(); }
    ell(c, 0, 9, 7, 5.5); fillStroke(c, '#fff1e0', ol, 1.2);
    circ(c, 0, 6.5, 2.6); c.fillStyle = '#3a2418'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; circ(c, -0.8, 5.7, 0.8); c.fill();
    dotEyes(c, -8, 8, 1, 2.5); cheeks(c, -13, 13, 9, 3.2);
    c.strokeStyle = ol; c.lineWidth = 1.1; c.beginPath(); c.arc(-1.6, 11.8, 1.6, 0.2, Math.PI - 0.2); c.arc(1.6, 11.8, 1.6, 0.2, Math.PI - 0.2); c.stroke();
    // a little apple stuck on the spikes
    circ(c, 17, -19, 6); fillStroke(c, '#ff5a6a', '#b8323a', 1.4);
    c.strokeStyle = '#6b4428'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(17, -24); c.lineTo(18, -28); c.stroke();
    ell(c, 21, -27, 3, 1.6, -0.5); c.fillStyle = '#7fcf6a'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, 15, -21, 1.8, 1.1, -0.5); c.fill();
    stitch(c, 0, 18, 0, 28, '#d8b9a8'); plushTag(c, -18, 22);
  }
});

/* ---------- Bubble Bath Palace: cute things and its three new plushies ---------- */
Object.assign(ITEM_DRAW, {
  duck(c, x, y, s, t) {
    c.save(); c.translate(x, y + 2 * s); c.rotate(Math.sin(t * 2.4) * 0.12); c.lineJoin = 'round';
    ell(c, -1 * s, 4 * s, 13 * s, 8 * s); fillStroke(c, '#ffe14d', '#c99a10', 1.4 * s);
    c.beginPath(); c.moveTo(-11 * s, 0); c.quadraticCurveTo(-16 * s, -6 * s, -12.5 * s, -7.5 * s); c.quadraticCurveTo(-10 * s, -3 * s, -6.5 * s, -1 * s); c.closePath(); fillStroke(c, '#ffe14d', '#c99a10', 1.3 * s);
    circ(c, 5 * s, -6 * s, 7.5 * s); fillStroke(c, '#ffe14d', '#c99a10', 1.4 * s);
    c.beginPath(); c.moveTo(10.5 * s, -7.8 * s); c.quadraticCurveTo(17.5 * s, -8.2 * s, 18 * s, -4.6 * s); c.quadraticCurveTo(15 * s, -2.4 * s, 10.5 * s, -3.6 * s); c.closePath(); fillStroke(c, '#ff9a2e', '#c4601a', 1.2 * s);
    ell(c, -3 * s, 4 * s, 5.5 * s, 3.5 * s, -0.3); fillStroke(c, '#ffd21f', '#c99a10', 1 * s);
    c.fillStyle = '#3a2418'; ell(c, 6.5 * s, -8 * s, 1.3 * s, 1.6 * s); c.fill();
    c.fillStyle = '#ffffff'; circ(c, 6.9 * s, -8.6 * s, 0.5 * s); c.fill();
    c.fillStyle = 'rgba(255,110,140,0.5)'; ell(c, 3.5 * s, -3.6 * s, 2 * s, 1.2 * s); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, 1.5 * s, -10.5 * s, 2.2 * s, 1.1 * s, -0.5); c.fill();
    c.restore();
  },
  bathbomb(c, x, y, s, t, v) {
    const cols = [['#ffd1e4', '#ff9fc6', '#d9578a'], ['#e2d8ff', '#b9a4f5', '#7a62c8'], ['#c9f2ea', '#86dccb', '#3aa898']][(v || 0) % 3];
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * 0.08);
    for (let k = 0; k < 3; k++) { const ph = (t * 1.2 + k / 3) % 1; c.globalAlpha = 1 - ph; circ(c, (-6 + k * 6) * s, (-13 - ph * 10) * s, (1.2 + k * 0.4) * s); fillStroke(c, 'rgba(255,255,255,0.6)', cols[2], 0.7 * s); }
    c.globalAlpha = 1;
    circ(c, 0, 0, 12 * s);
    const g = c.createRadialGradient(-4 * s, -5 * s, 1, 0, 0, 12 * s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, cols[0]); g.addColorStop(1, cols[1]);
    fillStroke(c, g, cols[2], 1.5 * s);
    c.save(); circ(c, 0, 0, 12 * s); c.clip(); c.fillStyle = cols[1]; ell(c, 3 * s, 9 * s, 15 * s, 5 * s, -0.3); c.fill(); c.restore();
    heartPath(c, 6 * s, -5 * s, 2.8 * s); c.fillStyle = '#ffffff'; c.fill();
    c.fillStyle = '#fff3a0'; for (const [dx, dy, a] of [[-7, -6, 0.4], [-2, -9, -0.6], [8, 3, 0.9], [-8, 4, -0.3]]) { c.save(); c.translate(dx * s, dy * s); c.rotate(a); c.fillRect(-1.6 * s, -0.6 * s, 3.2 * s, 1.2 * s); c.restore(); }
    kface(c, -0.5 * s, 1.5 * s, 0.6 * s, { ink: '#5a2040' });
    c.restore();
  },
  sponge(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(-0.06 + Math.sin(t * 2.3) * 0.06);
    rr(c, -12 * s, -9 * s, 24 * s, 18 * s, 6 * s); fillStroke(c, '#ffe066', '#c49a1a', 1.5 * s);
    c.fillStyle = '#f2c43a'; for (const [dx, dy, r] of [[-7.5, -5, 1.6], [6.5, -6, 1.3], [8, 4, 1.7], [-8, 5, 1.2], [1, 6.5, 1], [-1.5, -7, 0.9]]) { ell(c, dx * s, dy * s, r * s, r * 0.8 * s); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, -5 * s, -6.8 * s, 3 * s, 1 * s); c.fill();
    kface(c, 0, -0.5 * s, 0.65 * s, { ink: '#7a5a10' });
    c.restore();
  }
});
Object.assign(PLUSH_DRAW, {
  penguin(c) {
    const ol = '#2a3350', body = '#3f4f7c', wh = '#fffaf2', org = '#ffa53a', orgD = '#c46a14';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { ell(c, k * 9, 30, 7, 3.6); fillStroke(c, org, orgD, 1.4); }
    for (const k of [-1, 1]) { c.save(); c.translate(k * 22, 8); c.rotate(k * 0.5); ell(c, 0, 0, 5, 12); fillStroke(c, body, ol, 1.6); c.restore(); }
    c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(22, -34, 27, -6, 25, 12); c.bezierCurveTo(23, 30, -23, 30, -25, 12); c.bezierCurveTo(-27, -6, -22, -34, 0, -34); c.closePath();
    fillStroke(c, body, ol, 1.8);
    c.fillStyle = 'rgba(255,255,255,0.18)'; ell(c, -10, -24, 7, 3.5, -0.5); c.fill();
    c.fillStyle = wh;
    c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(4, -25, 18, -24, 17, -10); c.bezierCurveTo(17, 0, 10, 4, 0, 4); c.bezierCurveTo(-10, 4, -17, 0, -17, -10); c.bezierCurveTo(-18, -24, -4, -25, 0, -14); c.closePath(); c.fill();
    ell(c, 0, 14, 15, 13); c.fill();
    dotEyes(c, -7.5, 7.5, -10, 2.6); cheeks(c, -12, 12, -4, 3);
    c.beginPath(); c.moveTo(-3.6, -5.5); c.lineTo(3.6, -5.5); c.lineTo(0, -1.5); c.closePath(); fillStroke(c, org, orgD, 1);
    // a little pink bow tie
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 6); c.lineTo(k * 6, 2.5); c.lineTo(k * 6, 9.5); c.closePath(); fillStroke(c, '#ff8fb8', '#c4527e', 1); }
    circ(c, 0, 6, 1.6); fillStroke(c, '#ff6f9f', '#c4527e', 0.8);
    stitch(c, 0, 12, 0, 26, '#d8c8b8'); plushTag(c, 19, 20);
  },
  seal(c) {
    const ol = '#8a97ad', dark = '#2a2833';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { c.save(); c.translate(17 + k * 5, 27); c.rotate(k * 0.6); ell(c, 0, 0, 4, 7); fillStroke(c, '#e3e9f2', ol, 1.4); c.restore(); }
    ell(c, 0, 4, 27, 25);
    const g = c.createRadialGradient(-8, -10, 4, 0, 4, 28); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e4ebf5');
    fillStroke(c, g, ol, 1.8);
    for (const k of [-1, 1]) { c.save(); c.translate(k * 20, 20); c.rotate(k * -0.7); ell(c, 0, 0, 5, 9.5); fillStroke(c, '#eef2f8', ol, 1.4); c.restore(); }
    dotEyes(c, -10, 10, -4, 3.4);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#c9d2e0'; c.lineWidth = 1;
    ell(c, -4.4, 7.5, 5.4, 4.4); c.fill(); c.stroke(); ell(c, 4.4, 7.5, 5.4, 4.4); c.fill(); c.stroke();
    c.fillStyle = '#b9c3d3'; for (const [dx, dy] of [[-6, 7], [-3.5, 9.5], [-7, 9.6], [6, 7], [3.5, 9.5], [7, 9.6]]) { circ(c, dx, dy, 0.7); c.fill(); }
    ell(c, 0, 3.6, 3, 2.1); c.fillStyle = dark; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; circ(c, -0.9, 3, 0.7); c.fill();
    cheeks(c, -17, 17, 5, 3.2);
    plushTag(c, -21, 20);
  },
  duckling(c) {
    // a white duckling in a little blue polka-dot shower cap, ready for its bath
    const ol = '#9a8a7a', wh = '#ffffff', org = '#ffa53a', orgD = '#c46a14';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) {
      c.save(); c.translate(k * 9, 30);
      c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-5, -3, 0, -3.5); c.quadraticCurveTo(5, -3, 6, 2); c.quadraticCurveTo(3, 4, 0, 2.5); c.quadraticCurveTo(-3, 4, -6, 2); c.closePath();
      fillStroke(c, org, orgD, 1.3); c.restore();
    }
    ell(c, 2, 14, 20, 15); fillStroke(c, wh, ol, 1.8);
    for (const k of [-1, 1]) { ell(c, k * 19, 12, 5, 8.5, k * -0.4); fillStroke(c, '#f3efe8', ol, 1.4); }
    circ(c, 0, -9, 17); fillStroke(c, wh, ol, 1.8);
    // the shower cap
    c.beginPath(); c.moveTo(-17, -12); c.bezierCurveTo(-19, -36, 19, -36, 17, -12); c.quadraticCurveTo(0, -8, -17, -12); c.closePath();
    fillStroke(c, '#9fd8ff', '#3a8fc4', 1.6);
    c.save(); c.clip(); c.fillStyle = '#ffffff'; for (const [dx, dy] of [[-9, -24], [2, -28], [11, -21], [-2, -17], [-13, -16]]) { circ(c, dx, dy, 2.2); c.fill(); } c.restore();
    c.strokeStyle = '#3a8fc4'; c.lineWidth = 1.2; c.fillStyle = '#c9ecff';
    for (let i = 0; i < 7; i++) { const fx = -15 + i * 5; c.beginPath(); c.arc(fx, -11.5 + Math.abs(fx) * 0.05, 2.6, 0, Math.PI); c.fill(); c.stroke(); }
    dotEyes(c, -6.5, 6.5, -5, 2.4); cheeks(c, -11, 11, 1, 3);
    c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(0, -3, 7, 0); c.quadraticCurveTo(9, 4.5, 0, 5.5); c.quadraticCurveTo(-9, 4.5, -7, 0); c.closePath();
    fillStroke(c, org, orgD, 1.3);
    c.strokeStyle = orgD; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-5, 2.5); c.quadraticCurveTo(0, 3.8, 5, 2.5); c.stroke();
    plushTag(c, 18, 21);
  }
});

/* ---------- Candy Clouds: cute things and its three new plushies ---------- */
Object.assign(ITEM_DRAW, {
  candy(c, x, y, s, t, v) {
    const cols = [['#ff9fc6', '#d9578a'], ['#ffe27a', '#c99a10'], ['#9fdcff', '#3a8fc4']][(v || 0) % 3];
    c.save(); c.translate(x, y); c.rotate(-0.25 + Math.sin(t * 2.3) * 0.12); c.lineJoin = 'round';
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 8 * s, 0); c.lineTo(k * 16 * s, -6 * s); c.quadraticCurveTo(k * 13 * s, 0, k * 16 * s, 6 * s); c.closePath(); fillStroke(c, cols[0], cols[1], 1.3 * s); }
    circ(c, 0, 0, 9.5 * s); fillStroke(c, cols[0], cols[1], 1.5 * s);
    c.save(); circ(c, 0, 0, 9.5 * s); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.2 * s; for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo((k - 8) * s, 9 * s); c.lineTo((k + 8) * s, -9 * s); c.stroke(); } c.restore();
    c.save(); c.rotate(0.25); kface(c, 0, 1 * s, 0.6 * s, { ink: '#5a2040' }); c.restore();
    c.restore();
  },
  cupcake(c, x, y, s, t) {
    c.save(); c.translate(x, y + 2 * s); c.rotate(Math.sin(t * 2.2) * 0.08); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-10 * s, 0); c.lineTo(10 * s, 0); c.lineTo(7.5 * s, 11 * s); c.lineTo(-7.5 * s, 11 * s); c.closePath(); fillStroke(c, '#9fdcff', '#3a8fc4', 1.4 * s);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2 * s; c.beginPath(); for (const k of [-5, 0, 5]) { c.moveTo(k * s, 1 * s); c.lineTo(k * 0.8 * s, 10 * s); } c.stroke();
    blobs(c, [[-6 * s, -2 * s, 6 * s], [6 * s, -2 * s, 6 * s], [0, -6 * s, 7.5 * s], [0, -12 * s, 4.5 * s]], '#ffc4dc', '#d9578a', 2.4 * s);
    c.fillStyle = '#fff3a0'; for (const [dx, dy, a] of [[-5, -5, 0.5], [3, -9, -0.4], [6, -3, 1]]) { c.save(); c.translate(dx * s, dy * s); c.rotate(a); c.fillRect(-1.6 * s, -0.6 * s, 3.2 * s, 1.2 * s); c.restore(); }
    circ(c, 1.5 * s, -16.5 * s, 3 * s); fillStroke(c, '#ff5a6a', '#b8323a', 1.1 * s);
    kface(c, 0, 5 * s, 0.55 * s, { ink: '#1f4a6a' });
    c.restore();
  },
  lollipop(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2.2) * 0.12); c.lineCap = 'round';
    c.strokeStyle = '#c49aac'; c.lineWidth = 3.4 * s; c.beginPath(); c.moveTo(0, 4 * s); c.lineTo(0, 16 * s); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2 * s; c.stroke();
    circ(c, 0, -3 * s, 11 * s); fillStroke(c, '#ffe0f0', '#d9578a', 1.5 * s);
    c.strokeStyle = '#ff7fab'; c.lineWidth = 2.6 * s; c.beginPath(); for (let a = 0; a < 12.5; a += 0.3) c.lineTo(Math.cos(a) * a * 0.78 * s, -3 * s + Math.sin(a) * a * 0.78 * s); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, -4 * s, -8 * s, 2.6 * s, 1.4 * s, -0.5); c.fill();
    c.restore();
  },
  macaron(c, x, y, s, t, v) {
    const cols = [['#ffc4dc', '#d9578a'], ['#c9f0dc', '#3f9a6a'], ['#e2d8ff', '#7a62c8']][(v || 0) % 3];
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * 0.08);
    rr(c, -12 * s, -9 * s, 24 * s, 8 * s, 4 * s); fillStroke(c, cols[0], cols[1], 1.4 * s);
    rr(c, -11 * s, -2 * s, 22 * s, 4 * s, 2 * s); fillStroke(c, '#fffaf0', '#c9b8a8', 1 * s);
    rr(c, -12 * s, 1.5 * s, 24 * s, 8 * s, 4 * s); fillStroke(c, cols[0], cols[1], 1.4 * s);
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -5 * s, -6.5 * s, 4 * s, 1.2 * s); c.fill();
    kface(c, 0, 5.2 * s, 0.5 * s, { ink: '#5a2040' });
    c.restore();
  }
});
// a green leaf that grows up from (x, y): angle a, length l, half width w, its tip bent sideways by b
const LEAF = { ol: '#2f7038', dark: '#55ab4c', mid: '#7dcd60', light: '#a5e27e' };
function plushLeaf(c, x, y, a, l, w, b, fill) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.moveTo(-w * 0.75, 2);
  c.bezierCurveTo(-w * 1.25, -l * 0.35, -w * 0.55 + b * 0.2, -l * 0.8, b, -l);
  c.bezierCurveTo(w * 0.8 + b * 0.4, -l * 0.72, w * 1.25, -l * 0.35, w * 0.75, 2);
  c.closePath(); fillStroke(c, fill, LEAF.ol, 1.5);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -l * 0.3); c.quadraticCurveTo(b * 0.1, -l * 0.55, b * 0.55, -l * 0.78); c.stroke();
  c.restore();
}
// a carrot for an ear: it follows the curve P0..P3 from the head (its thin tip) to its thick round end, where the leaves grow.
// w = half its width; lines = its little creases: [where along it, which side, how long]
function carrotEar(c, P0, P1, P2, P3, w, lines) {
  const ol = '#b85f16', N = 44;
  const at = t => { const u = 1 - t, q = i => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]; return [q(0), q(1)]; };
  const dir = t => { const u = 1 - t, q = i => 3 * u * u * (P1[i] - P0[i]) + 6 * u * t * (P2[i] - P1[i]) + 3 * t * t * (P3[i] - P2[i]), x = q(0), y = q(1), n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
  const half = t => w * (0.42 + 0.58 * Math.sin(Math.min(1, t / 0.72) * Math.PI / 2)) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.8) / 0.2, 2))) : 1);
  const side = (t, k) => { const p = at(t), d = dir(t), h = half(t); return [p[0] - d[1] * h * k, p[1] + d[0] * h * k]; };
  const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const p = side(i / N, -1); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = N; i >= 0; i--) { const p = side(i / N, 1); c.lineTo(p[0], p[1]); } c.closePath(); };
  const e = at(0.97), ed = dir(0.97), ea = Math.atan2(ed[0], -ed[1]);
  for (const [da, l, lw, col] of [[-0.6, 10, 2.9, LEAF.dark], [0.6, 10, 2.9, LEAF.dark], [0, 13, 3.3, LEAF.light]]) plushLeaf(c, e[0], e[1], ea + da, l, lw, da * 3, col);
  path(); c.fillStyle = '#ff9d3c'; c.fill();
  c.save(); path(); c.clip();
  c.strokeStyle = '#dd7a22'; c.lineWidth = 1.5;
  for (const [t, k, len] of lines) { const p = at(t), a = side(t, k), d = dir(t), b = [a[0] + (p[0] - a[0]) * len, a[1] + (p[1] - a[1]) * len]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 - d[0] * 1.4, (a[1] + b[1]) / 2 - d[1] * 1.4, b[0], b[1]); c.stroke(); }
  const p = at(0.8), d = dir(0.8), h = half(0.8); c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, p[0] + d[1] * h * 0.5, p[1] - d[0] * h * 0.5, 1.5, 3.4, Math.atan2(d[0], -d[1])); c.fill();
  c.restore();
  path(); c.strokeStyle = ol; c.lineWidth = 1.7; c.stroke();
}
Object.assign(PLUSH_DRAW, {
  bunny(c) {
    // Lola: the ears are two carrots, one up and one folded
    const ol = '#a07a86', fur = '#fff8f4', pink = '#ffc4d6', k0 = 0.87;
    c.save(); c.translate(0, 30 * (1 - k0)); c.scale(k0, k0);   // a little smaller, so the tall ears fit in the picture
    c.lineJoin = 'round'; c.lineCap = 'round';
    carrotEar(c, [-8, -18], [-10, -28], [-13, -37], [-14.5, -45], 8.2, [[0.3, -1, 0.9], [0.44, 1, 1], [0.6, -1, 1], [0.74, 1, 0.9]]);
    carrotEar(c, [8, -16], [10, -47], [27, -48], [31, -25], 8, [[0.26, -1, 0.9], [0.42, -1, 0.62], [0.58, -1, 0.62], [0.74, -1, 0.8]]);
    ell(c, 0, 18, 17, 13); fillStroke(c, fur, ol, 1.8);
    for (const k of [-1, 1]) { ell(c, k * 9, 29, 6.5, 4); fillStroke(c, fur, ol, 1.5); ell(c, k * 9, 29.5, 3, 1.8); c.fillStyle = pink; c.fill(); }
    for (const k of [-1, 1]) { ell(c, k * 12, 14, 4.5, 6, k * 0.3); fillStroke(c, fur, ol, 1.3); }
    ell(c, 0, -6, 21, 17); fillStroke(c, fur, ol, 1.8);
    dotEyes(c, -8, 8, -7, 2.6); cheeks(c, -13, 13, -1, 3.2);
    c.fillStyle = '#ff8fab'; ell(c, 0, -2.5, 2.2, 1.6); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, 0.5); c.arc(-1.6, 0.5, 1.6, 0, Math.PI * 0.9); c.moveTo(0, 0.5); c.arc(1.6, 0.5, 1.6, Math.PI, Math.PI * 0.1, true); c.stroke();
    stitch(c, 0, 13, 0, 27, '#e0c8c8');
    // a pink bow where the folded ear starts
    c.save(); c.translate(12, -21); c.rotate(0.4); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 7, -6, k * 8, 0); c.quadraticCurveTo(k * 7, 6, 0, 0); fillStroke(c, '#ff8fb8', '#c4527e', 1.1); } circ(c, 0, 0, 2); fillStroke(c, '#ff6f9f', '#c4527e', 0.8); c.restore();
    plushTag(c, -16, 21);
    c.restore();
  },
  sheep(c) {
    const ol = '#9a8a8a', wool = '#fffdf8', face = '#f2dcd2';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { rr(c, k * 9 - 4, 20, 8, 12, 4); fillStroke(c, '#e8d2c8', ol, 1.4); }
    blobs(c, [[0, 6, 20], [-16, 0, 12], [16, 0, 12], [-14, 16, 11], [14, 16, 11], [0, -12, 14], [-10, -10, 10], [10, -10, 10]], wool, ol, 3.4);
    c.fillStyle = 'rgba(235,225,240,0.8)'; for (const [dx, dy] of [[-10, 8], [8, 14], [12, -2], [-4, -14]]) { c.beginPath(); c.arc(dx, dy, 3.5, 0.3, 2.6); c.strokeStyle = 'rgba(200,190,210,0.8)'; c.lineWidth = 1; c.stroke(); }
    for (const k of [-1, 1]) { c.save(); c.translate(k * 14, -2); c.rotate(k * 0.6); ell(c, 0, 0, 7, 3.6); fillStroke(c, face, ol, 1.3); c.restore(); }
    ell(c, 0, 2, 12, 13); fillStroke(c, face, ol, 1.6);
    blobs(c, [[-6, -10, 5], [0, -12, 6], [6, -10, 5]], wool, ol, 2.4);
    dotEyes(c, -5, 5, 0, 2.2); cheeks(c, -8.5, 8.5, 6, 2.6);
    c.fillStyle = '#c48a8a'; ell(c, 0, 7, 2, 1.3); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.1; c.beginPath(); c.arc(-1.4, 8.5, 1.4, 0.2, Math.PI - 0.2); c.arc(1.4, 8.5, 1.4, 0.2, Math.PI - 0.2); c.stroke();
    plushTag(c, 18, 22);
  },
  panda(c) {
    const ol = '#3a3438', wh = '#ffffff', bk = '#3c3640';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { circ(c, k * 16, -24, 7.5); fillStroke(c, bk, ol, 1.4); }
    ell(c, 0, 17, 18, 14); fillStroke(c, wh, ol, 1.8);
    for (const k of [-1, 1]) { ell(c, k * 15, 15, 5.5, 8.5, k * -0.4); fillStroke(c, bk, ol, 1.4); }
    for (const k of [-1, 1]) { ell(c, k * 9, 29, 7, 4.5); fillStroke(c, bk, ol, 1.5); ell(c, k * 9, 29.5, 3, 2); c.fillStyle = '#ffb3c8'; c.fill(); }
    ell(c, 0, -7, 23, 18); fillStroke(c, wh, ol, 1.8);
    for (const k of [-1, 1]) { ell(c, k * 9, -6, 5.5, 7, k * -0.55); c.fillStyle = bk; c.fill(); }
    for (const k of [-1, 1]) { c.fillStyle = '#ffffff'; circ(c, k * 9 + 0.6, -6.5, 1.9); c.fill(); c.fillStyle = '#1a1418'; circ(c, k * 9 + 0.6, -6.2, 1.3); c.fill(); c.fillStyle = '#fff'; circ(c, k * 9 + 1.1, -6.9, 0.5); c.fill(); }
    cheeks(c, -15, 15, 1, 3);
    c.fillStyle = bk; ell(c, 0, 0, 2.6, 1.8); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.arc(-1.6, 2.4, 1.6, 0.2, Math.PI - 0.2); c.arc(1.6, 2.4, 1.6, 0.2, Math.PI - 0.2); c.stroke();
    // a bamboo leaf to nibble
    c.save(); c.translate(-14, 12); c.rotate(-0.6); ell(c, 0, -7, 3, 7.5); fillStroke(c, '#8fdc78', '#3f8a3a', 1.1); c.restore();
    plushTag(c, 17, 21);
  }
});

/* ---------- Mussel Castle: cute things and its three new plushies ---------- */
Object.assign(ITEM_DRAW, {
  starfish(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(0.2 + Math.sin(t * 2) * 0.12); c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 6 : 14) * s; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.lineWidth = 3.4 * s; c.strokeStyle = '#d9603a'; c.stroke(); c.fillStyle = '#ffa06a'; c.fill();
    c.fillStyle = '#ffd2b4'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; circ(c, Math.cos(a) * 8 * s, Math.sin(a) * 8 * s, 1.1 * s); c.fill(); }
    c.rotate(-0.2); kface(c, 0, 0.6 * s, 0.55 * s, { ink: '#7a2a10' });
    c.restore();
  },
  seaglass(c, x, y, s, t, v) {
    const cols = [['#bff2ea', '#5fc4b4'], ['#e2d8ff', '#9a84e0'], ['#ffd6e6', '#e07aa6']][(v || 0) % 3];
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2.2) * 0.1); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-6 * s, -11 * s); c.lineTo(7 * s, -11 * s); c.quadraticCurveTo(13 * s, -9 * s, 12 * s, 0); c.lineTo(9 * s, 9 * s); c.quadraticCurveTo(0, 13 * s, -9 * s, 9 * s); c.lineTo(-12 * s, -1 * s); c.quadraticCurveTo(-12 * s, -9 * s, -6 * s, -11 * s); c.closePath();
    const g = c.createLinearGradient(-10 * s, -10 * s, 10 * s, 10 * s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, cols[0]); g.addColorStop(1, cols[1]);
    c.globalAlpha = 0.95; fillStroke(c, g, cols[1], 1.5 * s); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,0.8)'; ell(c, -4 * s, -6 * s, 3.4 * s, 1.5 * s, -0.5); c.fill();
    kface(c, 0, 1.5 * s, 0.55 * s, { ink: '#2a4a5a' });
    drawSparkle(c, 9 * s, -10 * s, (2 + Math.sin(t * 6) * 0.8) * s);
    c.restore();
  }
});
Object.assign(PLUSH_DRAW, {
  pineapple(c) {
    // Pinyi: a yellow pineapple on holiday, with a flower on one side and one arm waving
    const ol = '#a06c14', yel = '#ffdc48', ink = '#7a4a10';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { ell(c, k * 8.5, 30, 5.6, 3.5); fillStroke(c, yel, ol, 1.5); }
    ell(c, -20.5, 13, 3.6, 6, 0.6); fillStroke(c, yel, ol, 1.5); ell(c, 21.5, 4, 3.6, 6.4, 0.9); fillStroke(c, yel, ol, 1.5);
    // the crown: tall leaves at the back, long ones falling to the sides, small light ones in front
    for (const [x, a, l, w, b, col] of [[-3, -0.42, 30, 4.8, -9, 'mid'], [3, 0.42, 30, 4.8, 9, 'mid'], [0, 0, 31, 5, 3, 'mid'], [-8, -1.12, 27, 4.8, -13, 'dark'], [8, 1.12, 27, 4.8, 13, 'dark'], [-5, -0.74, 23, 4.8, -8, 'light'], [5, 0.74, 23, 4.8, 8, 'light'], [0, -0.06, 19, 5, -2, 'light']]) plushLeaf(c, x, -9, a, l, w, b, LEAF[col]);
    const body = () => { c.beginPath(); c.moveTo(0, -13); c.bezierCurveTo(12, -13, 18, -5, 19, 8); c.bezierCurveTo(20, 23, 13, 31, 0, 31); c.bezierCurveTo(-13, 31, -20, 23, -19, 8); c.bezierCurveTo(-18, -5, -12, -13, 0, -13); c.closePath(); };
    body(); c.fillStyle = yel; c.fill();
    // a stitched diamond net that follows the round body and fades out behind the face
    c.save(); body(); c.clip();
    c.strokeStyle = '#e09a20'; c.lineWidth = 1.3; c.setLineDash([2.4, 2.4]);
    for (const s of [-1, 1]) for (let k = -5; k <= 5; k++) {
      c.beginPath(); let on = false;
      for (let v = -1.55; v <= 1.56; v += 0.05) {
        const u = (k + 0.5) * 0.62 + s * v * 0.8; if (Math.abs(u) > 1.52) { on = false; continue; }
        const x = 19.5 * Math.sin(u) * Math.pow(Math.max(0, Math.cos(v * 0.97)), 0.42), y = 9 + 22 * Math.sin(v);
        on ? c.lineTo(x, y) : c.moveTo(x, y); on = true;
      }
      c.stroke();
    }
    c.setLineDash([]);
    c.save(); c.translate(0, 10); c.scale(1, 0.62); const g = c.createRadialGradient(0, 0, 9.35, 0, 0, 17); g.addColorStop(0, yel); g.addColorStop(1, yel + '00'); c.fillStyle = g; circ(c, 0, 0, 17); c.fill(); c.restore();
    c.restore();
    body(); c.strokeStyle = ol; c.lineWidth = 1.8; c.stroke();
    c.save(); c.translate(-9.5, -12.5); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5 - 0.3); ell(c, 0, -4.4, 3.1, 4); fillStroke(c, '#ff8fb8', '#c4527e', 1.1); c.restore(); } circ(c, 0, 0, 2.1); fillStroke(c, '#ffe26a', '#c9862a', 0.9); c.restore();
    dotEyes(c, -6.8, 6.8, 8, 2.6); cheeks(c, -12.4, 12.4, 13.6, 3.3);
    c.beginPath(); c.moveTo(-3, 11.6); c.quadraticCurveTo(0, 12.4, 3, 11.6); c.quadraticCurveTo(2.6, 16.2, 0, 16.2); c.quadraticCurveTo(-2.6, 16.2, -3, 11.6); c.closePath(); fillStroke(c, '#d8506a', ink, 1.2);
    plushTag(c, 14, 24);
  },
  koala(c) {
    const ol = '#5a5a6a', fur = '#b8b8c8', light = '#e8e8f2';
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const k of [-1, 1]) { circ(c, k * 22, -16, 12); fillStroke(c, fur, ol, 1.7); circ(c, k * 22, -15, 7); c.fillStyle = light; c.fill(); }
    ell(c, 0, 18, 18, 14); fillStroke(c, fur, ol, 1.8);
    ell(c, 0, 21, 11, 9); c.fillStyle = light; c.fill();
    for (const k of [-1, 1]) { ell(c, k * 9, 30, 6.5, 4); fillStroke(c, fur, ol, 1.4); }
    // hugging a eucalyptus leaf
    c.save(); c.translate(0, 14); c.rotate(-0.5); ell(c, 0, 0, 4.5, 11); fillStroke(c, '#8fd0a8', '#3f8a5a', 1.2); c.strokeStyle = '#3f8a5a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); c.restore();
    for (const k of [-1, 1]) { ell(c, k * 9, 15, 5, 4.4, k * 0.5); fillStroke(c, fur, ol, 1.3); }
    ell(c, 0, -6, 22, 18); fillStroke(c, fur, ol, 1.8);
    dotEyes(c, -10, 10, -8, 2.4); cheeks(c, -15, 15, 1, 3);
    ell(c, 0, -1, 6, 8); c.fillStyle = '#4a4458'; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -2, -5, 2, 1.4); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 9, 2.4, 0.3, Math.PI - 0.3); c.stroke();
    plushTag(c, 18, 21);
  },
  dino(c) {
    const ol = '#3f8a6a', skin = '#9ee6c4', belly = '#e6fff2', spike = '#ff9fc0';
    c.lineJoin = 'round'; c.lineCap = 'round';
    // tail curling out to the right, behind
    c.beginPath(); c.moveTo(14, 22); c.quadraticCurveTo(36, 26, 34, 6); c.quadraticCurveTo(32, 14, 18, 12); c.closePath(); fillStroke(c, skin, ol, 1.6);
    // back spikes peeking out around the head and body
    for (const [sx, sy, a] of [[-12, -30, -0.5], [0, -34, 0], [12, -30, 0.5], [21, -18, 1.0], [25, -2, 1.4]]) { c.save(); c.translate(sx, sy); c.rotate(a); c.beginPath(); c.moveTo(-5, 3); c.lineTo(0, -8); c.lineTo(5, 3); c.closePath(); fillStroke(c, spike, '#c4527e', 1.3); c.restore(); }
    ell(c, 0, 17, 18, 14); fillStroke(c, skin, ol, 1.8);
    ell(c, 0, 20, 11, 9.5); c.fillStyle = belly; c.fill();
    c.strokeStyle = 'rgba(63,138,106,0.35)'; c.lineWidth = 1; for (const yy of [15, 20, 25]) { c.beginPath(); c.moveTo(-8, yy); c.lineTo(8, yy); c.stroke(); }
    for (const k of [-1, 1]) { ell(c, k * 10, 30, 7, 4); fillStroke(c, skin, ol, 1.4); for (const tx of [-3, 0, 3]) { circ(c, k * 10 + tx, 32.5, 1.1); c.fillStyle = '#ffffff'; c.fill(); } }
    for (const k of [-1, 1]) { ell(c, k * 15, 10, 4, 3, k * 0.6); fillStroke(c, skin, ol, 1.2); }
    ell(c, 0, -10, 22, 18); fillStroke(c, skin, ol, 1.8);
    ell(c, 0, -2, 13, 7); c.fillStyle = belly; c.fill();
    dotEyes(c, -9, 9, -12, 2.6); cheeks(c, -15, 15, -5, 3.2);
    c.fillStyle = ol; ell(c, -3, -4, 1, 0.8); c.fill(); ell(c, 3, -4, 1, 0.8); c.fill();
    c.strokeStyle = ol; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -2, 4, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-2.5, 1.3); c.lineTo(-1, 3.4); c.lineTo(0.3, 1.6); c.closePath(); c.fill();
    plushTag(c, -18, 21);
  }
});

/* ---------- Cues, the striped rag doll of the plushie room (drawn from a real one; she is not one of the 20) ---------- */
const CU = {
  ol: '#8a5a3a', cl: '#5d4656', skin: '#fff3e4', cap: '#f9e88e', fringe: '#f1d658', felt: '#ffd420', feltL: '#ffe873', feltD: '#f0b90c', feltOl: '#a8780c',
  tie: '#ff93b8', tieOl: '#c4527e', freck: '#f0709b', ink: '#4a2a1c', mouth: '#ea4f86', foot: '#ff95b5',
  bl: '#38a6de', rd: '#e33f64', gr: '#80c25c', mv: '#c67fb4', or: '#f4a63c', pk: '#f9cde1', dk: '#463843', wh: '#fffaf0'
};
// her stripes: [colour, share]
const CU_SWEATER = [['mv', 1.2], ['bl', 2.4], ['rd', 1.9], ['or', 1.9], ['pk', 1.2], ['dk', 0.8], ['wh', 3.6], ['dk', 2.2], ['gr', 2.8], ['mv', 1.9], ['bl', 2.6]];
const CU_SLEEVE = [['mv', 1.8], ['bl', 2.6], ['rd', 2], ['or', 1.9], ['pk', 1.1], ['dk', 0.7], ['wh', 3], ['dk', 1.3]];
const CU_SOCK = [['rd', 1.5], ['gr', 3], ['mv', 2.1], ['dk', 0.8], ['bl', 2.8]];
// her pigtails, strips of felt out of the bobbles: [bend, end, width, colour]
const CU_PIGTAIL = {
  hang: [[[9, -5], [18.5, 8], 2.9, 'feltD'], [[0, 6], [-1.5, 14.5], 2.8, 'feltD'], [[10.5, -3], [17, 14], 3, 'felt'], [[2, 6], [1.6, 18.5], 3, 'felt'], [[9.5, -1], [13.6, 18], 3.1, 'feltL'], [[4, 5], [5.4, 20.5], 3.1, 'feltL'], [[7, 2], [9.6, 20], 3.1, 'felt']],
  fly: [[[5, -13], [16, -13], 2.9, 'feltD'], [[5, 3], [8, 13], 2.9, 'feltD'], [[8, -13], [19.5, -5.5], 3, 'felt'], [[9, 0], [13.5, 11], 3, 'felt'], [[10, -9], [20.6, 2], 3.1, 'feltL'], [[10, -4], [17.8, 7.6], 3.1, 'felt']]
};
const CU_TUFT = [[[-4, -6], [-9, -4.5], 2.2, 'feltD'], [[4, -6], [9.4, -5], 2.2, 'feltD'], [[-3, -7], [-6.4, -9], 2.3, 'felt'], [[3, -7], [7, -9.6], 2.3, 'felt'], [[-1, -6], [-2.4, -11.4], 2.4, 'feltL'], [[1, -6], [2.8, -12.2], 2.4, 'feltL']];
// a strip of felt with a cut end: from A, bending at B, to E
function feltStrip(c, A, B, E, w, col) {
  const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; p.push([u * u * A[0] + 2 * u * t * B[0] + t * t * E[0], u * u * A[1] + 2 * u * t * B[1] + t * t * E[1]]); }
  const a = p[15], b = p[16], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / d, ey = (b[1] - a[1]) / d, lw = 0.95;
  const line = n => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (n) c.lineTo(b[0] + ex * n, b[1] + ey * n); };
  c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
  line(lw); c.strokeStyle = CU.feltOl; c.lineWidth = w + 2 * lw; c.stroke();
  line(0); c.strokeStyle = CU[col]; c.lineWidth = w; c.stroke();
  if (col !== 'feltD') { c.beginPath(); p.slice(3, 14).forEach((q, i) => i ? c.lineTo(q[0] - w * 0.18, q[1]) : c.moveTo(q[0] - w * 0.18, q[1])); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = w * 0.22; c.lineCap = 'round'; c.stroke(); }
  c.restore();
}
// a striped sleeve or sock from (x0,y0) to (x1,y1), w wide; end() draws the hand or the foot, behind it
function stripedTube(c, x0, y0, x1, y1, w, bands, end) {
  const L = Math.hypot(x1 - x0, y1 - y0), tot = bands.reduce((s, b) => s + b[1], 0), tube = () => rr(c, -w * 0.4, -w / 2, L + w * 0.4, w, Math.min(w * 0.4, 3));
  c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  c.save(); c.translate(L, 0); end(); c.restore();
  c.save(); tube(); c.clip(); let x = 0;
  for (const [k, s] of bands) { const bw = s / tot * L; c.fillStyle = CU[k]; c.fillRect(x ? x : -w, -w, bw + (x ? 0.3 : w + 0.3), 2 * w); x += bw; }
  c.restore();
  tube(); c.strokeStyle = CU.cl; c.lineWidth = 1.2; c.stroke();
  c.restore();
}
function cuesPigtails(c, r, y, style, wide) {   // wide: how far out they reach, 1 = all the way
  const m = r / 20, n = m * (wide || 1);
  for (const k of [-1, 1]) for (const [B, E, w, col] of CU_PIGTAIL[style]) feltStrip(c, [k * r, y], [k * (r + B[0] * n), y + B[1] * m], [k * (r + E[0] * n), y + E[1] * m], w * m, col);
}
function cuesBobbles(c, r, y) {
  const m = r / 20;
  for (const k of [-1, 1]) for (const dy of [-3.1, 3.1]) { circ(c, k * r * 1.04, y + dy * m, 3.5 * m); fillStroke(c, CU.tie, CU.tieOl, 1.2); c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, k * r * 1.04 - 1.1 * m, y + (dy - 1.2) * m, 1.1 * m, 0.7 * m, -0.4); c.fill(); }
}
// her head, r big, at 0,0: a yellow cap of hair and the stitched face. o.talk: big shiny eyes and a laughing mouth;
// o.look (-1 to 1) and o.blink move the small eyes
function cuesHead(c, r, o) {
  const m = r / 20;
  for (const [B, E, w, col] of CU_TUFT) feltStrip(c, [0, -r + 2], [B[0] * m, -r + B[1] * m], [E[0] * m, -r + E[1] * m], w * m, col);
  circ(c, 0, 0, r); fillStroke(c, CU.cap, CU.ol, 1.7);
  c.save(); circ(c, 0, 0, r - 0.8); c.clip();
  c.beginPath(); c.moveTo(-r * 1.02, r * 0.1); c.bezierCurveTo(-r * 0.86, -r * 0.22, -r * 0.5, -r * 0.5, -r * 0.12, -r * 0.62); c.bezierCurveTo(r * 0.4, -r * 0.66, r * 0.8, -r * 0.5, r * 1.02, -r * 0.1); c.lineTo(r * 1.1, r * 1.1); c.lineTo(-r * 1.1, r * 1.1); c.closePath();
  fillStroke(c, CU.skin, '#dcb84a', 1.1); c.restore();
  c.save(); c.setLineDash([1.6, 1.6]); c.strokeStyle = 'rgba(190,150,40,0.6)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, -r + 1.5); c.quadraticCurveTo(-r * 0.14, -r * 0.8, -r * 0.12, -r * 0.62); c.stroke(); c.restore();
  // the fringe: a lock combed to one side with a bright stitched edge, and a strand going back to the other pigtail
  feltStrip(c, [r * 0.27, -r * 0.64], [r * 0.74, -r * 0.86], [r * 0.99, -r * 0.24], 3.2 * m, 'felt');
  const lock = () => { c.beginPath(); c.moveTo(-r * 0.2, -r * 0.62); c.quadraticCurveTo(-r * 0.46, -r * 0.4, -r * 0.7, -r * 0.03); c.quadraticCurveTo(-r * 0.06, -r * 0.14, r * 0.32, -r * 0.74); };
  lock(); c.quadraticCurveTo(r * 0.05, -r * 0.74, -r * 0.2, -r * 0.62); c.closePath(); c.fillStyle = CU.fringe; c.fill();
  c.lineJoin = 'round'; c.lineCap = 'round'; lock(); c.strokeStyle = CU.feltOl; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = CU.felt; c.lineWidth = 1.25; c.stroke();
  const big = o.talk ? 1 : 0;
  if (big) dotEyes(c, -r * 0.36, r * 0.36, r * 0.1, r * 0.125);
  else for (const k of [-1, 1]) {   // as they are stitched on the real one
    const x = k * r * 0.2 + (o.look || 0) * r * 0.045;
    if (o.blink) { c.strokeStyle = CU.ink; c.lineWidth = 1.2; c.beginPath(); c.arc(x, -r * 0.01, r * 0.07, 0.2, Math.PI - 0.2); c.stroke(); continue; }
    c.fillStyle = CU.ink; ell(c, x, r * 0.02, r * 0.062, r * 0.088); c.fill(); c.fillStyle = '#fff'; circ(c, x + r * 0.02, -r * 0.015, r * 0.022); c.fill();
  }
  c.strokeStyle = CU.ink; c.lineWidth = 1.2; c.beginPath(); c.arc(0, r * (big ? 0.24 : 0.15), r * (big ? 0.075 : 0.085), 0.15, Math.PI - 0.15); c.stroke();
  if (big) { c.beginPath(); c.moveTo(-r * 0.17, r * 0.42); c.quadraticCurveTo(0, r * 0.47, r * 0.17, r * 0.42); c.quadraticCurveTo(r * 0.15, r * 0.7, 0, r * 0.7); c.quadraticCurveTo(-r * 0.15, r * 0.7, -r * 0.17, r * 0.42); c.closePath(); fillStroke(c, '#f27aa0', '#b83a66', 1.1); }
  else { c.strokeStyle = CU.mouth; c.lineWidth = 1.4; c.beginPath(); c.arc(0, r * 0.5, r * 0.11, 0.2, Math.PI - 0.2); c.stroke(); }
  c.fillStyle = CU.freck; for (const k of [-1, 1]) for (const [fx, fy] of [[0.57, 0.14], [0.43, 0.19], [0.7, 0.26], [0.56, 0.31], [0.42, 0.36], [0.62, 0.43]]) { circ(c, k * r * (fx + big * 0.06), r * (fy + big * 0.1), r * (big ? 0.038 : 0.04)); c.fill(); }
}
// all of her, standing. arm: where her raised hand is while she waves, or nothing when she just stands
function cuesDoll(c, arm) {
  const r = 21, hy = -10.5, by = hy - 2, hand = () => { ell(c, 1.2, 0, 3.85, 3.5); fillStroke(c, CU.skin, CU.ol, 1.4); }, foot = () => { ell(c, 1, 0, 3.4, 5.4); fillStroke(c, CU.foot, CU.tieOl, 1.4); };
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const k of [-1, 1]) stripedTube(c, k * 5.6, 22, k * 6, 28.5, 7.6, CU_SOCK, foot);
  // the sweater, a small bell with curved stripes
  const bell = () => { c.beginPath(); c.moveTo(-7.1, 9); c.bezierCurveTo(-10.9, 13.8, -12.9, 21, -9.9, 23); c.quadraticCurveTo(0, 28.2, 9.9, 23); c.bezierCurveTo(12.9, 21, 10.9, 13.8, 7.1, 9); c.closePath(); }, tot = CU_SWEATER.reduce((s, b) => s + b[1], 0);
  c.save(); bell(); c.clip(); let y = 9;
  for (const [k, s] of CU_SWEATER) { c.beginPath(); c.moveTo(-15, y - 1); c.quadraticCurveTo(0, y + 2.2, 15, y - 1); c.lineTo(15, 31); c.lineTo(-15, 31); c.closePath(); c.fillStyle = CU[k]; c.fill(); y += s / tot * 18; }
  c.restore(); bell(); c.strokeStyle = CU.cl; c.lineWidth = 1.5; c.stroke();
  plushTag(c, 14.5, 28);
  stripedTube(c, -9, 13, -17.5, 20, 6.4, CU_SLEEVE, hand);
  if (!arm) stripedTube(c, 9, 13, 17.5, 20, 6.4, CU_SLEEVE, hand);
  // the crossed collar, black and green
  c.beginPath(); c.moveTo(-7.6, 8.1); c.quadraticCurveTo(-3, 12.2, 2.7, 13.2); c.lineTo(0.8, 8.1); c.closePath(); fillStroke(c, CU.dk, CU.cl, 1.1);
  c.beginPath(); c.moveTo(7.6, 8.1); c.quadraticCurveTo(3.8, 12.6, -3.4, 14); c.lineTo(-5.3, 11); c.quadraticCurveTo(0, 10.2, 3, 7.8); c.closePath(); fillStroke(c, CU.gr, CU.cl, 1.1);
  cuesPigtails(c, r, by, arm ? 'fly' : 'hang');
  if (arm) stripedTube(c, 9, 13, arm[0], arm[1], 6.4, CU_SLEEVE, hand);
  c.save(); c.translate(0, hy); cuesHead(c, r, { talk: !!arm }); c.restore();
  cuesBobbles(c, r, by);
}
// standing with her small stitched eyes; cuesHi and cuesHi2: saying her name and waving, with big shiny eyes
Object.assign(PLUSH_DRAW, { cues: c => cuesDoll(c), cuesHi: c => cuesDoll(c, [23, 3]), cuesHi2: c => cuesDoll(c, [24.5, 9]) });
