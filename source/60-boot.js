/* ================= BOOT: sizing, events, loop ================= */
// the notch and home-bar margins of the screen (CSS px), read from a hidden probe that the CSS pads with them
function readSafe() {
  const cs = getComputedStyle(document.getElementById('sa')), v = k => parseFloat(cs[k]) || 0;
  return { t: v('paddingTop'), r: v('paddingRight'), b: v('paddingBottom'), l: v('paddingLeft') };
}
let rotOn = false;   // a phone or tablet held upright: the game is drawn a quarter turn round, so it stays landscape
function resize() {
  const touch = document.body.classList.contains('touch'), W = innerWidth, H = innerHeight;
  // phones and tablets always play landscape, like a game app: held upright, the picture turns (turn the phone to play)
  const rot = touch && H > W * 1.05;
  if (rot !== rotOn) { rotOn = rot; tilt.raw = null; tilt.zero = null; }
  document.body.classList.toggle('rot', rot);
  const ws = document.getElementById('wrap').style;
  if (rot) { ws.width = H + 'px'; ws.height = W + 'px'; ws.transform = 'translate(' + W + 'px,0) rotate(90deg)'; }
  else { ws.width = ''; ws.height = ''; ws.transform = ''; }
  let aw = Math.max(200, W - 40), ah = Math.max(160, H - 52), ins = { t: 0, r: 0, b: 0, l: 0 };
  if (touch) {   // edge to edge: the notch and the home bar only push the HUD and the buttons in
    const s = readSafe();
    ins = rot ? { t: s.r, r: s.b, b: s.l, l: s.t } : s;
    aw = rot ? H : W; ah = rot ? W : H;
  }
  viewW = clamp(Math.round(VIEW_H * aw / ah), 680, touch ? 1500 : 1280);
  const cssH = Math.min(ah, aw * VIEW_H / viewW), cssW = cssH * viewW / VIEW_H;
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(cssW * dpr)); cv.height = Math.max(1, Math.round(cssH * dpr));
  scale = cv.width / viewW;
  const ts = Math.round(scale * 50) / 50;
  if (ts !== tileScale) { tileScale = ts; tileCache.clear(); }
  plushCache.clear();
  // the margins that fall on the picture: logical px for the HUD and menus, CSS px for the touch buttons
  const ox = (aw - cssW) / 2, oy = (ah - cssH) / 2, k = VIEW_H / cssH;
  const m = { l: Math.max(0, ins.l - ox), r: Math.max(0, ins.r - ox), t: Math.max(0, ins.t - oy), b: Math.max(0, ins.b - oy) };
  SAFE.l = m.l * k; SAFE.r = m.r * k; SAFE.t = m.t * k; SAFE.b = m.b * k;
  const tp = document.getElementById('touch').style;
  tp.setProperty('--sl', m.l + 'px'); tp.setProperty('--sr', m.r + 'px'); tp.setProperty('--sb', m.b + 'px');
}
function toLogical(e) {
  const r = cv.getBoundingClientRect();
  // turned a quarter: the picture's x runs down the screen and its y runs right to left
  if (rotOn) return { x: (e.clientY - r.top) / r.height * viewW, y: (r.right - e.clientX) / r.width * VIEW_H };
  return { x: (e.clientX - r.left) / r.width * viewW, y: (e.clientY - r.top) / r.height * VIEW_H };
}
function isMenu() { return G.state === 'title' || G.state === 'paused' || G.state === 'shelf' || G.state === 'map' || G.state === 'ending' || (G.state === 'clear' && G.clearT >= 1.7); }
function activate(b) { if (!b || b.off) return; audio.init(); audio.play('select'); input.jumpPressed = false; b.act(); }
cv.addEventListener('pointerdown', e => {
  audio.init();
  cv.focus({ preventScroll: true });
  G.shiftClick = !!e.shiftKey;
  const p = toLogical(e);
  for (let i = G.buttons.length - 1; i >= 0; i--) { const b = G.buttons[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { if (!b.hidden) G.sel = i; activate(b); e.preventDefault(); return; } }
  if (G.state === 'room') { roomDown(p); try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); return; }
  input.anyPressed = true;
  if (save.tilt && G.state === 'play') { tapIds.add(e.pointerId); if (!touchState.jump) input.jumpPressed = true; touchState.jump = true; e.preventDefault(); }
});
const tapIds = new Set();   // fingers on the screen in tilt mode: jump while any is down (longer = higher)
// in tilt mode a tap outside the game picture jumps too (bars beside it on an odd screen), but not on the down button
document.getElementById('wrap').addEventListener('pointerdown', e => {
  if (!save.tilt || G.state !== 'play' || e.target === cv || (e.target.closest && e.target.closest('.tb'))) return;
  audio.init(); tapIds.add(e.pointerId); if (!touchState.jump) input.jumpPressed = true; touchState.jump = true; e.preventDefault();
});
const tapUp = e => { if (tapIds.delete(e.pointerId) && !tapIds.size) touchState.jump = false; };
cv.addEventListener('pointermove', e => { if (G.state === 'room') roomMove(toLogical(e)); });
addEventListener('pointerup', e => { tapUp(e); if (G.state === 'room') roomUp(); });
addEventListener('pointercancel', e => { tapUp(e); if (G.state === 'room') roomUp(); });
addEventListener('keydown', e => {
  audio.init();
  G.shiftClick = !!e.shiftKey;
  const a = KEYMAP[e.code];
  if (a) { if (a === 'jump' && !keyState[e.code]) input.jumpPressed = true; keyState[e.code] = true; e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === 'KeyM') { audio.setMusic(!save.music); return; }
  if (e.code === 'Enter' || G.state === 'intro') input.anyPressed = true;   // the level card: any key starts
  if (G.state === 'play' && (e.code === 'KeyP' || e.code === 'Escape')) { pauseGame(); e.preventDefault(); return; }
  if (G.state === 'room') {
    if (e.code === 'Escape') leaveRoom(); else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') roomAction();
    e.preventDefault(); return;
  }
  if (isMenu()) {
    const n = G.buttons.length;
    if (!n) return;
    if (e.code === 'ArrowDown' || e.code === 'ArrowRight' || e.code === 'KeyS' || e.code === 'KeyD' || e.code === 'Tab') { G.sel = (G.sel + 1) % n; audio.play('select'); e.preventDefault(); }
    else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft' || e.code === 'KeyW' || e.code === 'KeyA') { G.sel = (G.sel - 1 + n) % n; audio.play('select'); e.preventDefault(); }
    else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') { activate(G.buttons[G.sel]); e.preventDefault(); }
    else if (e.code === 'Escape' || e.code === 'KeyP') { if (G.state === 'paused') resumeGame(); else if (G.state === 'shelf') { if (G.confirmReset) { G.confirmReset = false; G.sel = 1; } else shelfBack(); } else if (G.state === 'map') { G.state = 'title'; G.sel = 0; } else if (G.state === 'ending') openMap(); }
  }
});
addEventListener('keyup', e => { keyState[e.code] = false; });
// sound on iPhone and iPad: it can only start when a finger lifts, on a click or on a key (not when a finger touches down)
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => audio.unlock(), true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) audio.init(); });
addEventListener('blur', () => { for (const k in keyState) keyState[k] = false; pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
addEventListener('resize', resize);
// touch buttons
function bindTouch(id, key, onPress) {
  const el = document.getElementById(id), ids = new Set();
  const upd = () => { const on = ids.size > 0; if (key) { if (key === 'jump' && on && !touchState.jump) input.jumpPressed = true; touchState[key] = on; } el.classList.toggle('on', on); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); audio.init(); ids.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (x) { } if (G.state === 'intro') input.anyPressed = true; if (onPress) onPress(); upd(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, e => { ids.delete(e.pointerId); upd(); });
}
bindTouch('tl', 'left'); bindTouch('tr', 'right'); bindTouch('td', 'down', () => { input.dropPressed = true; }); bindTouch('tj', 'jump', () => { if (G.state !== 'play') input.anyPressed = true; });
addEventListener('touchstart', () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); } }, { passive: true });
if (matchMedia && matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
const touchUI = () => document.body.classList.contains('touch');

/* ---------- tilt to run (an option on phones and tablets; the buttons stay the default) ---------- */
const canAskTilt = () => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
function tiltOf(e) {
  // left-right tilt of the screen as the player sees it, whichever way the phone is turned
  let a = screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (+window.orientation || 0);
  if (rotOn) a += 90;   // the picture turned a quarter on an upright screen: the phone is held as when the screen turns itself
  a = ((a % 360) + 360) % 360;
  if (a === 90) return e.beta;
  if (a === 270) return -e.beta;
  if (a === 180) return -e.gamma;
  return e.gamma;
}
addEventListener('deviceorientation', e => {
  if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;
  const v = tiltOf(e);
  if (tilt.raw === null) tilt.raw = v; else tilt.raw += (v - tilt.raw) * 0.35;
  tilt.ok = true;
  if (tilt.zero === null) tilt.zero = tilt.raw;
});
const recenter = () => setTimeout(() => { tilt.raw = null; tilt.zero = null; }, 250);   // turned around: the next reading is "level"
addEventListener('orientationchange', recenter);
addEventListener('orientationchange', () => setTimeout(resize, 300));   // some phones report the new size late
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', recenter);
function toast(msg, t) { G.toast = msg; G.toastT = t || 2.6; }
function setTilt(on, msg) {
  save.tilt = !!on; writeSave();
  document.body.classList.toggle('tilt', !!on);
  tiltCenter(); tilt.listen = on ? performance.now() : 0;
  toast(msg || (on ? 'Tilt to run, tap anywhere to jump' : 'The buttons are back'));
}
function askTilt() {   // iPhone and iPad ask first, and only when a tap ends
  tilt.ask = false;
  DeviceOrientationEvent.requestPermission()
    .then(r => { if (r !== 'granted') setTilt(false, 'Tilt was not allowed'); else if (save.tilt) tilt.listen = performance.now(); else setTilt(true); })
    .catch(() => setTilt(false, 'Tilt works when the game has its own page'));
}
function toggleTilt() {
  if (save.tilt) setTilt(false);
  else if (canAskTilt()) tilt.ask = true;   // the question comes on the click that follows this tap
  else setTilt(true);
}
cv.addEventListener('click', () => { if (tilt.ask) askTilt(); });

// phones and tablets: the buttons show only while playing, and the down button only where it does something (on a board)
const tdEl = document.getElementById('td');
let uiPlaying = null, uiDrop = null, dropSeen = -1e9;
function syncTouchUI(now) {
  const playing = (G.state === 'play' && !G.overlay) || G.state === 'intro', P = G.P;   // hidden while a plushie is shown
  if (playing !== uiPlaying) { uiPlaying = playing; document.body.classList.toggle('playing', playing); }
  if (G.state === 'play' && P && G.w && P.onGround) {
    const tx = Math.floor((P.x + P.w / 2) / T), ty = Math.floor((P.y + P.h + 1) / T);
    if (onewayAt(G.w, tx, ty) && !solidAt(G.w, tx, ty)) dropSeen = now;
  }
  const drop = playing && (now - dropSeen < 400 || touchState.down);   // stays a moment, so it does not flicker between boards
  if (drop !== uiDrop) { uiDrop = drop; tdEl.classList.toggle('show', drop); }
}
let lastT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
  pollInput();
  if (save.tilt && tilt.listen && !tilt.ok && now - tilt.listen > 2500) setTilt(false, 'No tilt sensor found here');
  if (isMenu() && input.padPressed && G.buttons.length) activate(G.buttons[G.sel]); // gamepad A on menus
  else if (G.state === 'room' && input.padPressed) roomAction();
  try { update(dt); render(); syncTouchUI(now); }
  catch (err) { console.error(err); }
  clearPresses();
}
function start(data) {
  loadSave(data || {});
  HERO = save.hero;
  if (save.tilt) { document.body.classList.add('tilt'); if (canAskTilt()) tilt.ask = true; else tilt.listen = performance.now(); }
  resize();
  if (document.fonts && document.fonts.load) document.fonts.load('700 40px Fredoka').catch(() => { });
  requestAnimationFrame(frame);
}
window.__pq = { G, playerLook, tilt, tiltAxis, tiltOf, toggleTilt, setTilt, input, touchState, SAFE, readSafe, resize, toLogical, isRot: () => rotOn, PHYS, stepPlay, startLevel, makeWorld, LEVELS, save, render, update, drawHero, drawMussel, ITEM_DRAW, drawPlushie, collect, T, HEROES, PLUSHIES, LEVEL_PLAN, THEMES, drawShroom, openMap, levelUnlocked, SONGS, drawLeafRaft, drawSpore, drawBouncyShroom, drawSpring, DECOR, audio, drawMucus, drawBubbleRaft, drawPuff, drawTapDrip, drawGoo, checkShower, drawPigeon, drawMarshmallow, drawMeltCloud, checkPinwheel, drawCakeShop, drawWind, drawCloudSea, drawCuttle, drawKnightHelmet, drawJelly, checkPearlLamp, drawRoyalShop, drawGate, drawInkCloud, openRoom, R, roomLayout, roomRestY, hasAllPlushies, roomAction, roomDown, roomMove, roomUp, keyState };
// home-screen app: on its own https page (GitHub Pages) a service worker keeps a copy, so it also plays offline
try {
  if ('serviceWorker' in navigator && window.isSecureContext && window.top === window && /^https?:$/.test(location.protocol))
    addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { }); });
} catch (e) { /* inside a frame: nothing to do */ }
window.claude?.hot?.snapshot?.(() => ({ save: JSON.parse(JSON.stringify(save)) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
</script>
</body>
</html>
