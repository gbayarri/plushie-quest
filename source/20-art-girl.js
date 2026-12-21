/* ================= ART: the heroes (every girl shares one rig) ================= */
// A hero = colours + proportions + face style + hat + hair. Only one for now; add more to HEROES later
// (a character pick screen would set HERO and save.hero). Units = world px at scale 1, origin at her feet.
const TURQ = '#35d3c7', TURQ_D = '#12958d', PLUM = '#5c2634';
const CAP_DOTS = [[-0.2, 0.16], [0.4, 0.2], [-0.68, 0.36], [0.04, 0.4], [0.78, 0.46], [-0.88, 0.74], [0.9, 0.8]];
const HEROES = {
  capgirl: {
    name: 'Cap girl', lw: 1.6, hat: 'showercap', hairStyle: 'long',
    col: {
      ol: PLUM, skin: '#d99158', hair: '#553019', hairOl: PLUM, cap: '#f24a42', capOl: PLUM, band: '#dc362f',
      hood: '#ea4a4e', hoodSh: '#d03a42', hoodOl: PLUM, string: '#fff7f0', jean: '#5f8bd8', jeanSh: '#4a74bf', jeanOl: PLUM,
      shoe: '#ffffff', shoeFar: '#e9e9f2', shoeOl: PLUM, sole: TURQ, lace: TURQ_D
    },
    face: { cy: -32.4, rx: 16, ry: 13.6, u: 1.06, fx: 0.6, eyes: 'arc', mouth: 'tiny', eyeDx: 7.6, eyeY: 3.0, eyeR: 2.5, eyeLw: 1.7, cheekDx: 10.8, cheekY: 6.6, cheekR: 2.7, mouthY: 5.0, mouthW: 2.1, mouthD: 2.4 },
    cap: { ib: 18, iby: -33.4, ob: 22, oby: -32.2, W: 24, top: -56, rim: -43, band: 2.4, dots: CAP_DOTS, dotR: 2.8 },
    hair: { ox: 19.2, by: -12.5 },
    body: { tTop: -20.6, tBot: -8, tsw: 7.2, thw: 9.4, shX: 7.6, shY: -18.2, armL: 6.8, armW: 5.4, handR: 2.9, hipX: 3.7, hipY: -8.6, legL: 5.2, legW: 7, shoeW: 9.6, shoeH: 5.4, fistK: 1 }
  }
};
let HERO = 'capgirl';
// how much she turns to the side (towards where she goes) in each pose; 0 = looking at us
const TURN_OF = { run: 1, jump: 0.85, fall: 0.85, hurt: 0.4 };

function bez(p0, p1, p2, p3, t) { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }

/* ---------- hat: the shower cap. dr moves the face opening forward when she turns, dout moves the back ---------- */
function capPath(c, P, dr, dout) {
  const H = P.oby - P.top, W = P.W, t = P.top, ry = P.iby - P.rim, m = (P.ob + P.ib) / 2, low = Math.max(P.oby, P.iby) + 2, o = dout;
  c.beginPath();
  c.moveTo(-P.ob + o, P.oby);
  c.bezierCurveTo(-W * 1.08 + o, P.oby - H * 0.2, -W * 1.08 + o, P.oby - H * 0.77, -W * 0.56 + o, t + H * 0.11);
  c.bezierCurveTo(-W * 0.26 + o, t - H * 0.037, W * 0.26 + o, t - H * 0.037, W * 0.56 + o, t + H * 0.11);
  c.bezierCurveTo(W * 1.08 + o, P.oby - H * 0.77, W * 1.08 + o, P.oby - H * 0.2, P.ob + o, P.oby);
  c.quadraticCurveTo(m + (o + dr) / 2, low, P.ib + dr, P.iby);
  c.bezierCurveTo(P.ib + 0.4 + dr, P.iby - ry * 0.4, P.ib * 0.66 + dr, P.rim, dr, P.rim);
  c.bezierCurveTo(-P.ib * 0.66 + dr, P.rim, -P.ib - 0.4 + dr, P.iby - ry * 0.4, -P.ib + dr, P.iby);
  c.quadraticCurveTo(-m + (o + dr) / 2, low, -P.ob + o, P.oby);
  c.closePath();
}
function rimPoints(P, n, dr) {
  const pts = [], ry = P.iby - P.rim;
  for (let i = 0; i <= n; i++) {
    const tt = i / n, left = tt < 0.5, u = left ? tt * 2 : (tt - 0.5) * 2;
    pts.push(left ? [bez(-P.ib, -P.ib - 0.4, -P.ib * 0.66, 0, u) + dr, bez(P.iby, P.iby - ry * 0.4, P.rim, P.rim, u)]
      : [bez(0, P.ib * 0.66, P.ib + 0.4, P.ib, u) + dr, bez(P.rim, P.rim, P.iby - ry * 0.4, P.iby, u)]);
  }
  return pts;
}
function drawShowerCap(c, S, squish, tn) {
  const P = S.cap, C = S.col, lw = S.lw, H = P.oby - P.top, dr = tn * 3.2, dout = -tn * 1.2;
  c.save();
  if (squish) { c.translate(0, P.rim); c.scale(1 + squish * 0.08, 1 - squish * 0.14); c.translate(0, -P.rim); }
  capPath(c, P, dr, dout); c.fillStyle = C.cap; c.fill();
  c.save(); capPath(c, P, dr, dout); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.22)'; ell(c, -P.W * 0.42 + dout, P.top + H * 0.2, P.W * 0.34, H * 0.1, -0.5); c.fill();
  c.fillStyle = '#fff';
  for (const [u, v] of P.dots) { ell(c, u * P.W + tn * 3, P.top + v * H, P.dotR * 1.04, P.dotR * 0.94); c.fill(); }
  c.restore();
  capPath(c, P, dr, dout); c.strokeStyle = C.capOl; c.lineWidth = lw * 1.08; c.stroke();
  // the elastic band along the face opening
  const pts = rimPoints(P, 24, dr);
  const line = () => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  line(); c.strokeStyle = C.capOl; c.lineWidth = P.band + lw * 1.3; c.stroke();
  line(); c.strokeStyle = C.band; c.lineWidth = P.band; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 0.7;
  c.beginPath(); pts.slice(6, 19).forEach(([x, y], i) => i ? c.lineTo(x, y - 0.5) : c.moveTo(x, y - 0.5)); c.stroke();
  c.restore();
}
const HATS = { showercap: drawShowerCap };

/* ---------- hair ---------- */
function hairLong(c, S, sw, wave) {
  // long hair behind her: from under the cap down to the chest
  const h = S.hair, top = S.cap.rim + 4, ox = h.ox, by = h.by;
  c.beginPath();
  c.moveTo(-ox + 1.5, top);
  c.bezierCurveTo(-ox - 1.2, top + 8, -ox - 1.4 + sw * 0.3, by - 11, -ox + 0.6 + sw, by - 3 + wave);
  c.quadraticCurveTo(-ox + 1.2 + sw, by + 1.2 + wave, -ox + 5 + sw * 0.9, by + wave * 0.5);
  c.quadraticCurveTo(-ox * 0.45 + sw * 0.8, by - 2.6, sw * 0.7, by - 1);
  c.quadraticCurveTo(ox * 0.45 + sw * 0.8, by - 2.6, ox - 5 + sw * 0.9, by - wave * 0.5);
  c.quadraticCurveTo(ox - 1.2 + sw, by + 1.2 - wave, ox - 0.6 + sw, by - 3 - wave);
  c.bezierCurveTo(ox + 1.4 + sw * 0.3, by - 11, ox + 1.2, top + 8, ox - 1.5, top);
  c.closePath();
}
const HAIRS = { long: hairLong };

/* ---------- body parts ---------- */
function drawLeg(c, S, hx, ang, lift, far, shoeK) {
  const B = S.body, C = S.col, L = B.legL - (lift || 0), w = B.legW, lw = S.lw;
  c.save(); c.translate(hx, B.hipY); c.rotate(ang);
  rr(c, -w / 2, -1, w, L + 1, w * 0.43); fillStroke(c, far ? C.jeanSh : C.jean, C.jeanOl, lw);
  if (!far) { c.fillStyle = C.jeanSh; c.fillRect(-w / 2 + lw * 0.5, L - 2.5, w - lw, 1.5); }
  // sneaker: white with a turquoise sole and toe
  c.translate(0, L); c.rotate(-ang * (shoeK === undefined ? 0.6 : shoeK));
  const sw = B.shoeW, sh = B.shoeH, x0 = -sw * 0.4, y0 = -1.2;
  rr(c, x0, y0, sw, sh, sh * 0.46); c.fillStyle = far ? C.shoeFar : C.shoe; c.fill();
  c.save(); rr(c, x0, y0, sw, sh, sh * 0.46); c.clip();
  c.fillStyle = C.sole; c.fillRect(x0, y0 + sh - 1.9, sw, 1.9);
  ell(c, x0 + sw - 0.4, y0 + sh * 0.55, 2.7, sh * 0.7); c.fill();
  c.restore();
  rr(c, x0, y0, sw, sh, sh * 0.46); c.strokeStyle = C.shoeOl; c.lineWidth = lw * 0.9; c.stroke();
  c.fillStyle = C.lace; circ(c, x0 + sw * 0.4, y0 + sh * 0.34, 0.75); c.fill();
  c.restore();
}
// a fist with the thumb up; side = +1 on our right. Thumb on the outside, curled fingers inside.
function thumbFist(c, S, x, y, side) {
  const C = S.col, k = S.body.fistK, lw = Math.min(1.25, S.lw * 0.85);
  c.save(); c.translate(x, y); c.scale(k * side, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  rr(c, -3.2, -3, 6.4, 6.8, 2.5); fillStroke(c, C.skin, C.ol, lw);
  c.save(); c.translate(1.5, -2); c.rotate(0.2);
  rr(c, -1.75, -4.3, 3.5, 5.9, 1.75); fillStroke(c, C.skin, C.ol, lw);
  c.fillStyle = C.skin; c.fillRect(-1.75 + lw * 0.55, -1.7, 3.5 - lw * 1.1, 3.9);   // the thumb grows out of the fist
  c.restore();
  c.strokeStyle = C.ol; c.lineWidth = lw * 0.75;
  c.beginPath();
  for (const fy of [-1.1, 0.6, 2.3]) { c.moveTo(-3.0, fy); c.quadraticCurveTo(-1.9, fy + 0.3, -0.9, fy); }
  c.stroke();
  c.restore();
}
function drawArmTo(c, S, sx, sy, hx, hy, bend, hand, far) {
  const B = S.body, C = S.col;
  const dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1;
  const cx = (sx + hx) / 2 - dy / d * bend, cy = (sy + hy) / 2 + dx / d * bend;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(cx, cy, hx, hy);
  c.strokeStyle = C.hoodOl; c.lineWidth = B.armW + S.lw * 1.7; c.stroke();
  c.strokeStyle = far ? C.hoodSh : C.hood; c.lineWidth = B.armW; c.stroke();
  let ex = hx - cx, ey = hy - cy; const el = Math.hypot(ex, ey) || 1; ex /= el; ey /= el;
  if (hand !== 'none') { circ(c, hx + ex * 1.6, hy + ey * 1.6, B.handR); fillStroke(c, C.skin, C.ol, S.lw * 0.9); }
}
// the jump (the user's sketch): the front arm reaches forward and up under her chin, the back arm stretches out
// behind her. Angles in radians above (front) / below (back) the horizontal, lengths in units, shoulders nudged.
const JUMP_ARMS = { frontA: 0.42, frontL: 10.5, frontDx: 1.4, frontDy: 2.2, backA: 0.22, backL: 17, backDy: 2, bend: 1 };
function drawTorso(c, S, tn) {
  const B = S.body, C = S.col, lw = S.lw, H = B.tBot - B.tTop, mid = (B.tTop + B.tBot) / 2;
  const k = 1 - 0.2 * tn, sw = B.tsw * k, hw = B.thw * k, dx = tn * 2.2;   // a bit narrower from the side; details move to the front
  const path = () => {
    c.beginPath();
    c.moveTo(-sw, B.tTop + 1.5); c.quadraticCurveTo(0, B.tTop - 1.6, sw, B.tTop + 1.5);
    c.quadraticCurveTo(hw + 0.9, mid + 1, hw, B.tBot - 1);
    c.quadraticCurveTo(0, B.tBot + 1.8, -hw, B.tBot - 1);
    c.quadraticCurveTo(-hw - 0.9, mid + 1, -sw, B.tTop + 1.5); c.closePath();
  };
  path(); fillStroke(c, C.hood, C.hoodOl, lw);
  c.save(); path(); c.clip();
  rr(c, -hw * 0.56 + dx, B.tTop + H * 0.46, hw * 1.12 * (1 - 0.25 * tn), H * 0.34, 2.2); fillStroke(c, C.hoodSh, C.hoodOl, lw * 0.7);
  c.restore();
  ell(c, dx * 0.5, B.tTop + 0.6, sw + 1, 3); fillStroke(c, C.hoodSh, C.hoodOl, lw * 0.9);
  c.strokeStyle = C.string; c.lineWidth = 0.95; c.lineCap = 'round'; c.fillStyle = C.string;
  for (const sx of tn > 0.5 ? [2.4] : [-2.4, 2.4]) {
    const x = sx + dx;
    c.beginPath(); c.moveTo(x, B.tTop + 1.8); c.lineTo(x + Math.sign(sx) * 0.5, B.tTop + 6); c.stroke();
    circ(c, x + Math.sign(sx) * 0.5, B.tTop + 6.3, 0.75); c.fill();
  }
}
function drawFace(c, S, face, t, tn) {
  const F = S.face, C = S.col, ol = C.ol;
  c.save(); c.translate(F.fx, F.cy); c.scale(F.u, F.u);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const sh = tn * F.rx * 0.3 / F.u;                       // features slide towards where she looks
  const ex = [-F.eyeDx * (1 - 0.5 * tn) + sh, F.eyeDx * (1 - 0.1 * tn) + sh], er = [1 - 0.22 * tn, 1];
  const ey = F.eyeY, happy = face === 'happy' || face === 'win', R = F.eyeR;
  // cheeks
  const cx = [-F.cheekDx * (1 - 0.5 * tn) + sh, F.cheekDx * (1 - 0.12 * tn) + sh];
  for (let i = 0; i < 2; i++) {
    c.fillStyle = face === 'scared' ? 'rgba(255,140,160,0.28)' : 'rgba(255,100,118,0.5)';
    ell(c, cx[i], F.cheekY, F.cheekR * er[i], F.cheekR * 0.82); c.fill();
  }
  c.strokeStyle = ol; c.fillStyle = ol;
  if (happy && F.eyes === 'dot') {
    for (let i = 0; i < 2; i++) { const x = ex[i]; c.fillStyle = '#2a1a1a'; ell(c, x, ey, 2.2 * er[i], 2.6); c.fill(); c.fillStyle = '#fff'; circ(c, x + 0.8, ey - 1, 0.85); c.fill(); }
  } else if (happy) {
    const ay = ey + R * 0.45;
    for (let i = 0; i < 2; i++) {
      c.lineWidth = F.eyeLw;
      c.save(); c.translate(ex[i], ay); c.scale(er[i], 1);
      c.beginPath(); c.arc(0, 0, R, Math.PI * 1.14, Math.PI * 1.86); c.restore(); c.stroke();
      if (F.eyes === 'lash') {
        const out = i ? 1 : -1, lx = ex[i] + out * R * 0.905 * er[i], ly = ay - R * 0.426;
        c.lineWidth = F.eyeLw * 0.62; c.beginPath();
        c.moveTo(lx, ly); c.lineTo(lx + out * 1.8, ly - 0.3); c.moveTo(lx - out * 0.6, ly - 0.8); c.lineTo(lx + out * 1.1, ly - 1.9);
        c.stroke();
      }
    }
  } else if (face === 'scared') {
    c.lineWidth = Math.max(0.9, F.eyeLw * 0.7);
    c.beginPath(); c.moveTo(ex[0] - 2.8 * er[0], ey - 3.6); c.lineTo(ex[0] + 1.6 * er[0], ey - 5); c.moveTo(ex[1] + 2.8, ey - 3.6); c.lineTo(ex[1] - 1.6, ey - 5); c.stroke();
    const jit = Math.sin(t * 60) * 0.25;
    for (let i = 0; i < 2; i++) {
      ell(c, ex[i] + jit, ey + 0.2, 2.9 * er[i], 3.3); fillStroke(c, '#fff', ol, 0.9);
      c.fillStyle = '#1d0f08'; circ(c, ex[i] + 0.5 * er[i] + jit, ey + 0.5, 1.3); c.fill();
      c.fillStyle = '#fff'; circ(c, ex[i] + 1 * er[i] + jit, ey - 0.2, 0.45); c.fill();
    }
  } else if (face === 'hurt') {
    c.lineWidth = Math.max(1.2, F.eyeLw);
    c.beginPath(); c.moveTo(ex[0] - 2.4 * er[0], ey - 1.8); c.lineTo(ex[0] + 2 * er[0], ey); c.lineTo(ex[0] - 2.4 * er[0], ey + 1.8); c.stroke();
    c.beginPath(); c.moveTo(ex[1] + 2.4, ey - 1.8); c.lineTo(ex[1] - 2, ey); c.lineTo(ex[1] + 2.4, ey + 1.8); c.stroke();
    c.fillStyle = '#8fd3ff'; for (let i = 0; i < 2; i++) { ell(c, ex[i] + (i ? 3.4 : -3.4 * er[0]), ey + 2.4, 0.9, 1.5); c.fill(); }
  } else if (face === 'wow') {
    for (let i = 0; i < 2; i++) {
      ell(c, ex[i], ey, 2.7 * er[i], 3.2); c.fillStyle = '#2a1209'; c.fill();
      c.fillStyle = '#fff'; circ(c, ex[i] + 0.9 * er[i], ey - 1.2, 1.05); c.fill(); circ(c, ex[i] - 0.9 * er[i], ey + 1.2, 0.5); c.fill();
    }
  } else if (face === 'faint') {
    c.lineWidth = 0.9;
    for (let i = 0; i < 2; i++) { c.beginPath(); for (let a = 0; a < 9; a += 0.4) { const r = 0.4 + a * 0.3, px = ex[i] + Math.cos(a + t * 8) * r * er[i], py = ey + Math.sin(a + t * 8) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  }
  // mouth
  const my = F.mouthY, mx = sh * 1.05;
  const openMouth = (w, d) => {
    const p = () => { c.beginPath(); c.moveTo(mx - w, my); c.quadraticCurveTo(mx, my - 0.7, mx + w, my); c.bezierCurveTo(mx + w * 0.95, my + d, mx - w * 0.95, my + d, mx - w, my); c.closePath(); };
    c.save(); p(); c.fillStyle = '#8d2b29'; c.fill(); c.clip(); c.fillStyle = '#f37e7a'; ell(c, mx, my + d * 0.8, w * 0.66, d * 0.36); c.fill(); c.restore();
    p(); c.strokeStyle = ol; c.lineWidth = Math.max(0.9, F.eyeLw * 0.6); c.stroke();
  };
  if (face === 'wow') openMouth(Math.max(3, F.mouthW * 0.9), Math.max(3.6, F.mouthD));
  else if (happy) {
    if (F.mouth === 'curve') { c.strokeStyle = ol; c.lineWidth = F.eyeLw * 0.85; c.beginPath(); c.moveTo(mx - F.mouthW, my); c.quadraticCurveTo(mx, my + F.mouthD, mx + F.mouthW, my); c.stroke(); }
    else openMouth(F.mouthW, F.mouthD);
  } else if (face === 'scared') {
    ell(c, mx, my + 1.6, 2.2, 1.8); c.fillStyle = '#8d2b29'; c.fill(); c.strokeStyle = ol; c.lineWidth = 0.85; c.stroke();
    c.fillStyle = '#fff'; c.fillRect(mx - 1.3, my + 0.1, 2.6, 0.8);
  } else {
    c.strokeStyle = ol; c.lineWidth = 1;
    c.beginPath(); c.moveTo(mx - 3, my + 1); for (let k = 0; k <= 4; k++) c.lineTo(mx - 3 + k * 1.5, my + 1 + (k % 2 ? -0.9 : 0.4)); c.stroke();
  }
  c.restore();
}

/* opts: facing (1/-1), pose: idle|run|jump|fall|hurt|win|scared|faint|cheer, phase (run cycle), face, t (time),
   squash, capSquish, alpha, turn (0 = looks at us, 1 = turned to where she goes; default from the pose), hero */
function drawHero(c, x, y, sc, o) {
  const S = HEROES[o.hero || HERO] || HEROES.capgirl, B = S.body, F = S.face, C = S.col, P = S.cap, lw = S.lw;
  const f = o.facing || 1, pose = o.pose || 'idle', t = o.t || 0, ph = o.phase || 0, face = o.face || 'happy';
  const tn = clamp(o.turn !== undefined ? o.turn : (TURN_OF[pose] || 0), 0, 1);
  c.save(); c.translate(x, y); c.scale(sc * f, sc);
  if (o.squash) c.scale(1 + o.squash * 0.18, 1 - o.squash * 0.2);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // pose: positive leg/arm angles move the foot/hand backwards (away from where she faces)
  let bob = 0, legA = 0, legB = 0, liftA = 0, liftB = 0, armA = 0.3, armB = -0.3, sway = 0, wave = 0, lean = 0, tilt = 0, mode = 'swing', shoeA, shoeB;
  if (pose === 'idle') { bob = Math.sin(t * 3) * 0.5; armA = -0.2 - Math.sin(t * 3) * 0.04; armB = -armA; sway = Math.sin(t * 2) * 0.6; tilt = Math.sin(t * 1.5) * 0.04; }
  else if (pose === 'run') {
    const sn = Math.sin(ph); legA = sn * 0.85; legB = -sn * 0.85; liftA = Math.max(0, -Math.cos(ph)) * 1.8; liftB = Math.max(0, Math.cos(ph)) * 1.8;
    bob = -Math.abs(Math.cos(ph)) * 1.3; armA = 0.15 - sn * 0.7; armB = 0.15 + sn * 0.7; sway = -2.6 - Math.abs(sn) * 1.2; wave = Math.sin(ph * 2) * 1.1; lean = 0.09;
  } else if (pose === 'jump') {
    // a happy leap: front arm forward and up, back arm stretched back, front knee up, back leg down
    legA = -1.35; liftA = 0.8; legB = 0.75; shoeA = 0.9; shoeB = 0.3; sway = -1.6; wave = 2.6; mode = 'spread';
  }
  else if (pose === 'fall') { legA = 0.25; legB = -0.35; armA = -1.9; armB = 1.9; wave = -3; }
  else if (pose === 'hurt') { legA = 0.4; legB = -0.4; armA = -2.6; armB = 2.6; sway = 2; }
  else if (pose === 'scared') { c.translate(Math.sin(t * 50) * 0.35, 0); legA = 0.12; legB = -0.12; mode = 'cheeks'; }
  else if (pose === 'win') { bob = Math.sin(t * 6) * 0.8; tilt = 0.06 + Math.sin(t * 3) * 0.02; mode = 'thumbs'; }
  else if (pose === 'cheer') { armA = -2.7 + Math.sin(t * 9) * 0.25; armB = 2.7 - Math.sin(t * 9) * 0.25; bob = -Math.abs(Math.sin(t * 6)) * 3; legA = 0.15; legB = -0.15; mode = 'front'; }
  else if (pose === 'faint') { c.rotate(-1.35); c.translate(-6, 10); legA = 0.3; armA = -1.2; armB = 1.4; }
  c.rotate(lean);
  // from the side the legs and shoulders come together: one leg/arm is near us, the other one behind
  const hipN = B.hipX * (1 - 0.8 * tn), shN = B.shX * (1 - 0.85 * tn), shY = B.shY + bob * 0.4;
  const chin = F.cy + F.ry;
  const headXf = () => { c.translate(0, bob + chin); c.rotate(tilt); c.translate(0, -chin); };
  c.save(); headXf(); c.translate(-tn * 2.4, 0);
  (HAIRS[S.hairStyle] || hairLong)(c, S, sway, wave); fillStroke(c, C.hair, C.hairOl, lw);
  c.restore();
  const swing = (sx, a, far) => drawArmTo(c, S, sx, shY, sx - Math.sin(a) * B.armL, shY + Math.cos(a) * B.armL, 0, 'hand', far);
  c.save(); c.translate(0, bob * 0.6);
  if (mode === 'swing') swing(-shN + tn * 0.6, armB, tn > 0.3);
  else if (mode === 'spread') {
    const J = o.jumpArms || S.jumpArms || JUMP_ARMS, bx = -shN + tn * 0.6, by = shY + J.backDy, L = J.backL - (0.85 - tn) * 5;
    drawArmTo(c, S, bx, by, bx - Math.cos(J.backA) * L, by + Math.sin(J.backA) * L, J.bend, 'hand', true);
  }
  c.restore();
  drawLeg(c, S, -hipN - tn * 0.3, legB, liftB, tn > 0.3, shoeB);
  drawLeg(c, S, hipN + tn * 0.3, legA, liftA, false, shoeA);
  c.save(); c.translate(0, bob * 0.6); drawTorso(c, S, tn);
  // a near arm that hangs low comes out from under her big head; one raised up goes in front of it
  const nearLow = mode === 'swing' && Math.cos(armA) > 0.2;
  if (nearLow) swing(shN + tn * 0.6, armA, false);
  c.restore();
  // head: face, fringe, hat
  c.save(); headXf();
  ell(c, 0, F.cy, F.rx, F.ry); fillStroke(c, C.skin, C.ol, lw);
  c.save(); ell(c, 0, F.cy, F.rx - lw * 0.4, F.ry - lw * 0.4); c.clip();
  if (face === 'scared') {
    const sg = c.createLinearGradient(0, P.rim, 0, F.cy + 2); sg.addColorStop(0, 'rgba(110,110,230,0.55)'); sg.addColorStop(1, 'rgba(110,110,230,0)');
    c.fillStyle = sg; c.fillRect(-F.rx, P.rim - 2, F.rx * 2, F.cy + 4 - P.rim);
  }
  // centre-parted fringe: a curtain from the parting down to each temple
  c.fillStyle = C.hair; c.strokeStyle = C.hairOl; c.lineWidth = lw * 0.65;
  const px = F.fx * 0.6 + tn * F.rx * 0.32, top = P.rim - 0.5;
  for (const k of [-1, 1]) {
    const ex2 = k * (F.rx + 1), ey2 = F.cy + F.ry * 0.02, reach = (k > 0 ? F.rx - px : F.rx + px) * 0.62;
    const sweep = () => { c.moveTo(px, top); c.quadraticCurveTo(px + k * reach, top + 1.4 * F.u, ex2, ey2); };
    c.beginPath(); sweep(); c.lineTo(k * (F.rx + 3), top - 4); c.closePath(); c.fill();
    c.beginPath(); sweep(); c.stroke();
  }
  drawFace(c, S, face, t, tn);
  c.restore();
  (HATS[S.hat] || drawShowerCap)(c, S, o.capSquish || 0, tn);
  if (face === 'scared') {
    c.save(); c.translate(P.ob + 0.5 - tn * 1.2, P.rim + 3);
    c.beginPath(); c.moveTo(0, -4.4); c.quadraticCurveTo(3.1, 0, 0, 2.1); c.quadraticCurveTo(-3.1, 0, 0, -4.4); c.closePath();
    fillStroke(c, '#aee4ff', '#3d8fd1', 0.8); c.fillStyle = '#fff'; circ(c, -0.7, -0.2, 0.6); c.fill();
    c.restore();
  }
  c.restore();
  // arms in front of everything
  c.save(); c.translate(0, bob * 0.6);
  if (mode === 'thumbs') {
    const fy = B.tTop + (B.tBot - B.tTop) * 0.56, fx = 4.35 * B.fistK;
    for (const k of [-1, 1]) drawArmTo(c, S, k * B.shX, shY, k * (fx + 1.4), fy + 3.4 * B.fistK, -k * 2.4, 'none');
    for (const k of [-1, 1]) thumbFist(c, S, k * fx, fy, k);
  } else if (mode === 'cheeks') {
    const hy = F.cy + F.ry * 0.5 + bob * 0.4;
    for (const k of [-1, 1]) drawArmTo(c, S, k * B.shX, shY, k * (F.rx - 2.6), hy, k * 3.4, 'hand');
  } else if (mode === 'spread') {
    const J = o.jumpArms || S.jumpArms || JUMP_ARMS, ax = shN + tn * 0.6 + J.frontDx * tn, ay = shY + J.frontDy, L = J.frontL - (0.85 - tn) * 4;
    drawArmTo(c, S, ax, ay, ax + Math.cos(J.frontA) * L, ay - Math.sin(J.frontA) * L, J.bend, 'hand', false);
  } else {
    if (mode === 'front') swing(-shN, armB, false);
    if (!nearLow) swing(shN + tn * 0.6, armA, false);
  }
  c.restore();
  c.restore();
}
