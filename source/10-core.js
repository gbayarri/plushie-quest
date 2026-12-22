/* ================= CORE: constants, helpers, input, audio, save ================= */
const T = 40;                    // tile size (world px)
const VIEW_H = 560;              // logical view height (14 tiles)
const FONT = 'Fredoka, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
const PHYS = {
  run: 265, accG: 1900, accA: 1250, fric: 2300,
  jumpV: 625, gHold: 1150, g: 2450, maxFall: 900,
  coyote: 0.09, buffer: 0.13, stompV: 520, stompHoldV: 680, springV: 830
};
const STEP = 1 / 120;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rr(c, x, y, w, h, r) { // rounded rect path
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.01, r), 0, TAU); }
function fillStroke(c, fill, stroke, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } }
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

/* ---------- save (one viewer's convenience; may be missing) ---------- */
const SAVE_KEY = 'plushieQuest.v1';
const save = { plushies: [], best: {}, music: true, sfx: true, hero: 'capgirl', tilt: false, soundsBack: true };
// plushies that were swapped for another one: whoever won the old one now has the new one, in the same place of the room
const PLUSH_SWAPS = { hamster: 'pineapple' };
function loadSave(snap) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { d = null; }
  if (snap && snap.save) d = d || snap.save;
  if (d && typeof d === 'object') {
    if (Array.isArray(d.plushies)) save.plushies = [...new Set(d.plushies.filter(x => typeof x === 'string').map(id => PLUSH_SWAPS[id] || id))];
    if (d.best && typeof d.best === 'object') save.best = d.best;
    if (typeof d.music === 'boolean') save.music = d.music;
    if (typeof d.sfx === 'boolean') save.sfx = d.sfx;
    // once: music and sounds back on (the first phone version had no sound at all, so an "off" may be left from trying)
    if (!d.soundsBack) { save.music = true; save.sfx = true; }
    if (typeof d.hero === 'string' && HEROES[d.hero]) save.hero = d.hero;
    if (d.room && typeof d.room === 'object') {
      save.room = d.room;
      const toys = d.room.toys;
      if (toys && typeof toys === 'object') for (const old in PLUSH_SWAPS) if (toys[old]) { toys[PLUSH_SWAPS[old]] = toys[PLUSH_SWAPS[old]] || toys[old]; delete toys[old]; }
    }
    if (typeof d.tilt === 'boolean') save.tilt = d.tilt;
  }
}
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage unavailable */ } }

/* ---------- input ---------- */
const input = { left: false, right: false, down: false, jump: false, axis: 0, jumpPressed: false, pausePressed: false, anyPressed: false, dropPressed: false };
// tilt to run (phones and tablets, an option): raw = smoothed tilt in degrees, zero = how she held it when the level started
const tilt = { raw: null, zero: null, ok: false, ask: false, listen: 0 };
function tiltAxis() {
  if (!save.tilt || tilt.raw === null || tilt.zero === null) return 0;
  let d = tilt.raw - tilt.zero; if (d > 180) d -= 360; else if (d < -180) d += 360;
  const m = Math.abs(d);
  return m < 3 ? 0 : Math.sign(d) * Math.min(1, (m - 3) / 12);   // 3 degrees do nothing, full speed at 15
}
function tiltCenter() { tilt.zero = tilt.raw; }
const keyState = {};
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyK: 'jump'
};
const touchState = { left: false, right: false, down: false, jump: false };
let padPrev = { a: false, start: false };
function pollInput() {
  let l = false, r = false, d = false, j = false, start = false, padA = false;
  for (const k in keyState) if (keyState[k]) { const a = KEYMAP[k]; if (a === 'left') l = true; else if (a === 'right') r = true; else if (a === 'down') d = true; else if (a === 'jump') j = true; }
  l = l || touchState.left; r = r || touchState.right; d = d || touchState.down; j = j || touchState.jump;
  let pads = [];
  try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { pads = []; }
  for (const p of pads || []) {
    if (!p) continue;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0, b = i => p.buttons[i] && p.buttons[i].pressed;
    if (ax < -0.4 || b(14)) l = true; if (ax > 0.4 || b(15)) r = true; if (ay > 0.6 || b(13)) d = true;
    if (b(0) || b(1)) { j = true; padA = true; } if (b(9)) start = true;
  }
  const padJump = j && !input.jump;
  if (padJump) input.jumpPressed = true;
  if (start && !padPrev.start) input.pausePressed = true;
  if (padA && !padPrev.a) input.padPressed = true;
  padPrev.start = start; padPrev.a = padA;
  input.left = l; input.right = r; input.down = d; input.jump = j;
  input.axis = tiltAxis();
}
function clearPresses() { input.jumpPressed = false; input.pausePressed = false; input.anyPressed = false; input.padPressed = false; input.dropPressed = false; }

/* ---------- audio (Web Audio synth, starts on first gesture) ---------- */
// iPhone and iPad: web sound obeys the silent switch unless the page plays like music does, and it can only start
// when a finger lifts (a finger touching down does not count), so unlock() also runs on every lift, click and key
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari: no such setting */ }
const audio = {
  ctx: null, master: null, mus: null, sfx: null, playing: false, nextT: 0, step: 0, timer: null, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.55; this.master.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = save.music ? 0.16 : 0; this.mus.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = save.sfx ? 0.5 : 0; this.sfx.connect(this.master);
      const len = this.ctx.sampleRate * 0.5, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch (e) { this.ctx = null; }
  },
  unlock() {   // a finger lift, a click or a key: starts the sound, or wakes it after a call or a trip to the home screen
    this.init();
    if (!this.ctx || this.ctx.state === 'running') return;
    try { const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0); } catch (e) { /* nothing to wake */ }
  },
  tone(f0, f1, dur, type, vol, when, dest) {
    if (!this.ctx) return;
    const t = (when || this.ctx.currentTime + 0.02), o = this.ctx.createOscillator(), g = this.ctx.createGain();   // a hair ahead: iPhones render sound in batches
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfx); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, when, dest) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = when || this.ctx.currentTime + 0.02, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 3000; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t); s.stop(t + dur + 0.02);
  },
  play(name, arg) {
    if (!this.ctx || !save.sfx) return;
    const n = this.ctx.currentTime + 0.02;
    switch (name) {
      case 'jump': this.tone(330, 720, 0.16, 'square', 0.12); break;
      case 'collect': { const k = Math.min(arg || 0, 10), b = 880 * Math.pow(2, k / 12); this.tone(b, b, 0.07, 'triangle', 0.3); this.tone(b * 1.5, b * 1.5, 0.12, 'triangle', 0.25, n + 0.06); break; }
      case 'stomp': this.tone(420, 90, 0.16, 'square', 0.25); this.noise(0.12, 0.15, 1200); this.tone(900, 1400, 0.08, 'sine', 0.2, n + 0.1); break;
      case 'hurt': this.tone(880, 260, 0.35, 'sawtooth', 0.18); this.tone(660, 200, 0.35, 'square', 0.08, n + 0.05); break;
      case 'spring': this.tone(200, 900, 0.3, 'sine', 0.35); this.tone(400, 1200, 0.25, 'triangle', 0.12, n + 0.05); break;
      case 'bump': this.tone(160, 120, 0.1, 'square', 0.2); this.noise(0.06, 0.12, 600); break;
      case 'heart': [660, 880, 1320].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.25, n + i * 0.07)); break;
      case 'check': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, f, 0.14, 'triangle', 0.22, n + i * 0.08)); break;
      case 'splash': this.noise(0.45, 0.35, 900); this.tone(500, 120, 0.3, 'sine', 0.2); break;
      case 'eek': this.tone(1200, 1500, 0.08, 'sine', 0.15); this.tone(1500, 1100, 0.12, 'sine', 0.15, n + 0.09); break;
      case 'plushie': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { this.tone(f, f, 0.18, 'triangle', 0.3, n + i * 0.09); this.tone(f * 2, f * 2, 0.1, 'sine', 0.08, n + i * 0.09); }); break;
      case 'win': [523, 587, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, f, i === 6 ? 0.6 : 0.16, 'square', 0.12, n + i * 0.13)); [262, 330, 392, 523].forEach((f, i) => this.tone(f, f, 0.3, 'triangle', 0.2, n + i * 0.22)); break;
      case 'faint': [659, 587, 523, 392].forEach((f, i) => this.tone(f, f * 0.97, 0.22, 'triangle', 0.25, n + i * 0.18)); break;
      case 'pause': this.tone(988, 988, 0.08, 'square', 0.1); this.tone(1319, 1319, 0.1, 'square', 0.1, n + 0.08); break;
      case 'select': this.tone(784, 1046, 0.09, 'triangle', 0.25); break;
      case 'pop': this.tone(1300, 2300, 0.05, 'sine', 0.16); this.noise(0.05, 0.07, 5000); break;
      case 'knock': { const f = arg ? 150 : 235; this.tone(f, f * 0.65, 0.08, 'triangle', arg ? 0.34 : 0.26); this.noise(0.03, 0.05, 900); break; }   // arg: the lid shuts
      case 'clank': this.tone(1800, 1200, 0.08, 'square', 0.12); this.tone(2400, 1600, 0.12, 'triangle', 0.12, n + 0.03); break;
      case 'squirt': this.noise(0.25, 0.25, 700); this.tone(300, 120, 0.25, 'sine', 0.2); break;
      case 'sneeze': this.tone(700, 1100, 0.12, 'sine', 0.12); this.noise(0.3, 0.3, 2600, n + 0.13); this.tone(500, 180, 0.2, 'triangle', 0.1, n + 0.13); break;
    }
  },
  setMusic(on) { save.music = on; writeSave(); if (this.mus) this.mus.gain.setTargetAtTime(on ? 0.16 : 0, this.ctx.currentTime, 0.05); },
  setSfx(on) { save.sfx = on; writeSave(); if (this.sfx) this.sfx.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx.currentTime, 0.05); },
  startMusic() {
    if (!this.ctx || this.playing) return;
    this.playing = true; this.step = 0; this.nextT = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 25);
  },
  stopMusic() { this.playing = false; if (this.timer) clearInterval(this.timer); this.timer = null; },
  schedule() {
    if (!this.ctx || !this.playing) return;
    const S = this.song || SONGS.beach, e8 = 60 / S.bpm / 2; // eighth note
    while (this.nextT < this.ctx.currentTime + 0.12) {
      const s = this.step % 64, bar = s >> 3, t = this.nextT;
      const m = S.steps[s];
      if (m) { const f = 440 * Math.pow(2, (m[0] - 69) / 12), d = m[1] * e8 * 0.92; this.tone(f, f, d, S.lead, S.vol, t, this.mus); this.tone(f * 2, f * 2, d * 0.6, 'triangle', 0.05, t, this.mus); }
      const root = S.roots[bar], pat = S.pat[s & 7];
      const bf = 440 * Math.pow(2, (root + pat - 69) / 12);
      this.tone(bf, bf, e8 * 0.85, 'triangle', 0.32, t, this.mus);
      if (S.soft) { if (s & 1) this.noise(0.03, 0.035, 8000, t, this.mus); }
      else if (s & 1) this.noise(0.04, 0.06, 7000, t, this.mus); else if ((s & 3) === 0) this.noise(0.08, 0.1, 180, t, this.mus);
      this.nextT += e8; this.step++;
    }
  }
};
// Original cheerful tune: [midi note, length in eighths] on a 64-step (8 bar) grid
const MELODY = [
  [76, 1], [79, 1], [84, 2], [83, 1], [79, 1], [81, 2],
  [79, 1], [76, 1], [77, 1], [79, 1], [76, 2], [72, 2],
  [74, 1], [77, 1], [81, 2], [79, 1], [77, 1], [76, 2],
  [74, 1], [76, 1], [77, 1], [74, 1], [79, 4],
  [76, 1], [79, 1], [84, 2], [83, 1], [79, 1], [81, 2],
  [84, 1], [81, 1], [79, 1], [76, 1], [77, 2], [81, 2],
  [79, 1], [77, 1], [76, 1], [74, 1], [76, 1], [77, 1], [74, 2],
  [72, 2], [76, 1], [79, 1], [84, 4]
];
const MELODY_STEPS = (() => { const a = new Array(64).fill(null); let i = 0; for (const n of MELODY) { a[i] = n; i += n[1]; } return a; })();
const BASS_ROOTS = [48, 45, 41, 43, 48, 41, 43, 48];
// A gentle forest tune (original), F major, for level 2
const MELODY2 = [
  [72, 2], [69, 1], [72, 1], [77, 2], [76, 2],
  [74, 2], [72, 2], [69, 4],
  [70, 2], [69, 1], [70, 1], [74, 2], [72, 2],
  [69, 2], [67, 2], [65, 4],
  [72, 2], [69, 1], [72, 1], [77, 2], [79, 2],
  [81, 2], [79, 1], [77, 1], [76, 2], [74, 2],
  [72, 1], [74, 1], [76, 1], [77, 1], [79, 2], [76, 2],
  [77, 6], [72, 2]
];
// A bubbly bath tune (original), C major, for level 3
const MELODY3 = [
  [72, 1], [76, 1], [79, 1], [76, 1], [84, 2], [79, 2],
  [81, 1], [79, 1], [77, 1], [76, 1], [74, 4],
  [71, 1], [74, 1], [77, 1], [74, 1], [83, 2], [79, 2],
  [81, 1], [79, 1], [77, 1], [74, 1], [72, 4],
  [72, 1], [76, 1], [79, 1], [76, 1], [84, 2], [86, 2],
  [88, 2], [86, 1], [84, 1], [83, 2], [81, 2],
  [79, 1], [81, 1], [83, 1], [84, 1], [86, 2], [83, 2],
  [84, 6], [79, 2]
];
// A playful candy tune (original), G major, for level 4
const MELODY4 = [
  [67, 1], [71, 1], [74, 1], [79, 1], [78, 1], [74, 1], [76, 2],
  [74, 2], [71, 1], [72, 1], [74, 4],
  [72, 1], [76, 1], [79, 1], [76, 1], [74, 1], [72, 1], [71, 2],
  [69, 2], [71, 1], [72, 1], [69, 4],
  [67, 1], [71, 1], [74, 1], [79, 1], [81, 1], [79, 1], [78, 2],
  [76, 2], [78, 1], [79, 1], [81, 4],
  [83, 1], [81, 1], [79, 1], [78, 1], [76, 1], [74, 1], [72, 1], [71, 1],
  [69, 2], [74, 2], [67, 4]
];
// A night castle tune (original), A minor, for level 5, and a brisk one for the cuttlefish
const MELODY5 = [
  [69, 2], [72, 1], [76, 1], [74, 2], [72, 2],
  [71, 2], [72, 1], [74, 1], [69, 4],
  [67, 2], [71, 1], [74, 1], [72, 2], [71, 2],
  [69, 2], [68, 2], [64, 4],
  [69, 2], [72, 1], [76, 1], [79, 2], [77, 2],
  [76, 2], [74, 1], [72, 1], [74, 4],
  [72, 1], [74, 1], [76, 1], [77, 1], [76, 2], [72, 2],
  [69, 6], [64, 2]
];
const MELODY6 = [
  [69, 1], [69, 1], [72, 1], [69, 1], [76, 2], [74, 2],
  [72, 1], [74, 1], [72, 1], [71, 1], [69, 4],
  [65, 1], [69, 1], [72, 1], [69, 1], [74, 2], [72, 2],
  [71, 1], [72, 1], [74, 1], [76, 1], [79, 4],
  [81, 1], [79, 1], [76, 1], [79, 1], [81, 2], [76, 2],
  [77, 1], [76, 1], [74, 1], [72, 1], [74, 4],
  [72, 1], [71, 1], [69, 1], [71, 1], [72, 2], [76, 2],
  [75, 2], [76, 2], [69, 4]
];
const stepsOf = mel => { const a = new Array(64).fill(null); let i = 0; for (const n of mel) { a[i] = n; i += n[1]; } return a; };
const SONGS = {
  beach: { steps: MELODY_STEPS, roots: BASS_ROOTS, bpm: 132, lead: 'square', vol: 0.16, pat: [0, 7, 12, 7, 0, 7, 12, 4] },
  castle: { steps: stepsOf(MELODY5), roots: [45, 41, 43, 40, 45, 41, 43, 45], bpm: 116, lead: 'triangle', vol: 0.3, pat: [0, 7, 12, 7, 0, 7, 12, 7], soft: true },
  boss: { steps: stepsOf(MELODY6), roots: [45, 45, 41, 43, 45, 45, 40, 44], bpm: 150, lead: 'square', vol: 0.13, pat: [0, 0, 12, 0, 7, 0, 12, 7] },
  candy: { steps: stepsOf(MELODY4), roots: [43, 43, 48, 50, 43, 48, 50, 43], bpm: 138, lead: 'square', vol: 0.14, pat: [0, 12, 7, 12, 0, 12, 7, 12] },
  bath: { steps: stepsOf(MELODY3), roots: [48, 50, 43, 48, 48, 45, 43, 48], bpm: 124, lead: 'sine', vol: 0.34, pat: [0, 7, 12, 7, 0, 7, 12, 7], soft: true },
  forest: { steps: stepsOf(MELODY2), roots: [41, 38, 46, 48, 41, 38, 48, 41], bpm: 112, lead: 'triangle', vol: 0.3, pat: [0, 12, 7, 12, 0, 12, 7, 12], soft: true }
};
