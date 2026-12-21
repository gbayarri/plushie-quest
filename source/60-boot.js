/* ================= BOOT: sizing, events, loop ================= */
function resize() {
  const touch = document.body.classList.contains('touch');
  const portrait = innerHeight > innerWidth * 1.05;
  document.body.classList.toggle('portrait', touch && portrait);
  let aw = Math.max(200, innerWidth - 40), ah = Math.max(160, innerHeight - 52);
  if (touch) {   // phones and tablets: the whole screen inside the notch-safe area, no frame (in portrait the buttons go below)
    const cs = getComputedStyle(document.getElementById('wrap')), pad = k => parseFloat(cs[k]) || 0;
    aw = Math.max(200, innerWidth - pad('paddingLeft') - pad('paddingRight'));
    ah = Math.max(160, innerHeight - pad('paddingTop') - pad('paddingBottom') - (portrait ? 200 : 0));
  }
  viewW = clamp(Math.round(VIEW_H * aw / ah), 680, 1280);
  const cssH = Math.min(ah, aw * VIEW_H / viewW), cssW = cssH * viewW / VIEW_H;
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(cssW * dpr)); cv.height = Math.max(1, Math.round(cssH * dpr));
  scale = cv.width / viewW;
  const ts = Math.round(scale * 50) / 50;
  if (ts !== tileScale) { tileScale = ts; tileCache.clear(); }
  plushCache.clear();
}
function toLogical(e) {
  const r = cv.getBoundingClientRect();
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
// in tilt mode a tap outside the game picture jumps too (the empty space under it in portrait), but not on the drop button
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
  if (e.code === 'Enter') input.anyPressed = true;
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
addEventListener('blur', () => { for (const k in keyState) keyState[k] = false; pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
addEventListener('resize', resize);
// touch buttons
function bindTouch(id, key, onPress) {
  const el = document.getElementById(id), ids = new Set();
  const upd = () => { const on = ids.size > 0; if (key) { if (key === 'jump' && on && !touchState.jump) input.jumpPressed = true; touchState[key] = on; } el.classList.toggle('on', on); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); audio.init(); ids.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (x) { } if (onPress) onPress(); upd(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, e => { ids.delete(e.pointerId); upd(); });
}
bindTouch('tl', 'left'); bindTouch('tr', 'right'); bindTouch('td', 'down'); bindTouch('tj', 'jump', () => { if (G.state !== 'play') input.anyPressed = true; });
addEventListener('touchstart', () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); } }, { passive: true });
if (matchMedia && matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
const touchUI = () => document.body.classList.contains('touch');

/* ---------- tilt to run (an option on phones and tablets; the buttons stay the default) ---------- */
const canAskTilt = () => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
function tiltOf(e) {
  // left-right tilt of the screen as the player sees it, whichever way the phone is turned
  const a = screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (+window.orientation || 0);
  if (a === 90) return e.beta;
  if (a === 270 || a === -90) return -e.beta;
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

let lastT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
  pollInput();
  if (save.tilt && tilt.listen && !tilt.ok && now - tilt.listen > 2500) setTilt(false, 'No tilt sensor found here');
  if (isMenu() && input.padPressed && G.buttons.length) activate(G.buttons[G.sel]); // gamepad A on menus
  else if (G.state === 'room' && input.padPressed) roomAction();
  try { update(dt); render(); }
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
window.__pq = { G, playerLook, tilt, tiltAxis, toggleTilt, setTilt, input, touchState, PHYS, stepPlay, startLevel, makeWorld, LEVELS, save, render, update, drawHero, drawMussel, ITEM_DRAW, drawPlushie, collect, T, HEROES, PLUSHIES, LEVEL_PLAN, THEMES, drawShroom, openMap, levelUnlocked, SONGS, drawLeafRaft, drawSpore, drawBouncyShroom, drawSpring, DECOR, audio, drawMucus, drawBubbleRaft, drawPuff, drawTapDrip, drawGoo, checkShower, drawPigeon, drawMarshmallow, drawMeltCloud, checkPinwheel, drawCakeShop, drawWind, drawCloudSea, drawCuttle, drawKnightHelmet, drawJelly, checkPearlLamp, drawRoyalShop, drawGate, drawInkCloud, openRoom, R, roomLayout, roomRestY, hasAllPlushies, roomAction, roomDown, roomMove, roomUp, keyState };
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
