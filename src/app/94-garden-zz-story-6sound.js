/* ============================================================
   THE UNDERSTORY, ITS SOUNDS (3.7): every @snd line in the scenes, made with the garden's own instruments (94-garden-0sound.js).
     US_SND[name](c, out, t, R)    once
     US_BED[name](c, out)          goes on until the place changes, everyone is cleared, or the scene closes; returns its loops
   The laugh is the sound the whole story turns on: a room of people, and then not. 'laughstop' cuts it dead, and the night with it.
   Indoors the garden's own ambience is behind a wall.
   ============================================================ */
const US_WALLS = new Set(['cellar', 'hall', 'museum', 'office', 'postoffice', 'window', 'bakery']);
const _uss = { out: null, beds: new Map(), wall: false };
const US_SND = {
  oars: (c, o, t, R) => { for (const [i, at] of [0, 1.5].entries()) { const p = i ? 0.35 : -0.35; _gsTone(c, o, t + at, { type: 'triangle', f: 128, f2: 96, a: 0.004, d: 0.09, peak: 0.12, pan: p, lp: 700 }); _gsHiss(c, o, t + at + 0.16, { f: 620, f2: 1250, q: 0.7, a: 0.16, d: 0.75, peak: 0.1, pan: p }); for (let k = 0; k < 5; k++) _gsTone(c, o, t + at + 0.95 + k * 0.09 + R() * 0.05, { f: _gsJ(R, 1250, 0.3), f2: 1900, d: 0.03, peak: 0.02, pan: p }); } },
  ripple: (c, o, t, R) => { for (let k = 0; k < 7; k++) _gsTone(c, o, t + k * 0.11 + R() * 0.06, { f: _gsJ(R, 640, 0.35), f2: 1150, a: 0.006, d: 0.09, peak: 0.032 * (1 - k * 0.1), pan: R() - 0.5 }); _gsHiss(c, o, t, { f: 700, q: 0.8, a: 0.2, d: 0.9, peak: 0.04 }); },
  bell: (c, o, t) => { for (const [at, k] of [[0, 1], [0.42, 0.8], [0.8, 1], [1.24, 0.75]]) { _gsBell(c, o, t + at, 932, 0.085 * k, 1.5, 0.1); _gsHiss(c, o, t + at, { type: 'highpass', f: 4200, d: 0.02, peak: 0.05 * k, pan: 0.1 }); } },
  belldown: (c, o, t) => { _gsBell(c, o, t, 932, 0.05, 0.22, 0.1); _gsTone(c, o, t + 0.34, { type: 'triangle', f: 210, f2: 150, a: 0.002, d: 0.1, peak: 0.12, pan: 0.1 }); _gsBell(c, o, t + 0.36, 910, 0.018, 0.12, 0.1); _gsTone(c, o, t + 0.52, { type: 'triangle', f: 190, f2: 150, a: 0.002, d: 0.07, peak: 0.05, pan: 0.1 }); },
  tune: (c, o, t) => _usTune(c, o, t, [523, 587, 659, 784, 659, 587], 0.04),
  tunewhole: (c, o, t) => _usTune(c, o, t, [523, 587, 659, 784, 659, 587, 523], 0.05),
  chisel: (c, o, t, R) => { for (let i = 0; i < 9; i++) { const at = t + i * 0.52 + (i > 5 ? 0.35 : 0), k = i === 8 ? 1.25 : 1; _gsTone(c, o, at, { type: 'triangle', f: _gsJ(R, 2350, 0.03), f2: 2100, a: 0.001, d: 0.07, peak: 0.05 * k }); _gsTone(c, o, at, { f: 240, f2: 170, a: 0.001, d: 0.05, peak: 0.1 * k }); _gsHiss(c, o, at + 0.02, { f: 3600, q: 1, a: 0.002, d: 0.09, peak: 0.05 * k }); } _gsHiss(c, o, t + 5.6, { f: 1500, f2: 700, q: 0.6, a: 0.12, d: 0.7, peak: 0.07 }); },
  tap: (c, o, t) => { for (const at of [0, 0.5, 1]) { _gsTone(c, o, t + at, { type: 'triangle', f: 330, f2: 230, a: 0.001, d: 0.07, peak: 0.13 }); _gsHiss(c, o, t + at, { f: 1700, q: 1.3, a: 0.001, d: 0.025, peak: 0.1 }); } },
  click: (c, o, t) => { _gsHiss(c, o, t, { f: 3300, q: 2, a: 0.001, d: 0.018, peak: 0.34 }); _gsTone(c, o, t + 0.012, { type: 'triangle', f: 760, f2: 420, a: 0.001, d: 0.07, peak: 0.2 }); _gsTone(c, o, t + 0.015, { f: 135, f2: 90, a: 0.002, d: 0.12, peak: 0.16 }); },
  latch: (c, o, t) => { for (const [at, k, p] of [[0, 1, -0.2], [0.75, 0.7, 0.4]]) { _gsHiss(c, o, t + at, { f: 2900, q: 2, a: 0.001, d: 0.02, peak: 0.18 * k, pan: p }); _gsTone(c, o, t + at + 0.02, { type: 'triangle', f: 640, f2: 420, a: 0.001, d: 0.06, peak: 0.1 * k, pan: p }); _gsTone(c, o, t + at + 0.2, { type: 'sawtooth', f: 150, f2: 235, a: 0.05, d: 0.35, peak: 0.018 * k, lp: 900, pan: p }); } },
  doors: (c, o, t, R) => { for (let i = 0; i < 9; i++) { const at = t + i * 0.42 + R() * 0.3, p = R() * 1.4 - 0.7, k = 0.5 + R() * 0.5; _gsHiss(c, o, at, { f: 2600, q: 2, a: 0.001, d: 0.02, peak: 0.1 * k, pan: p }); _gsTone(c, o, at + 0.12, { type: 'sawtooth', f: _gsJ(R, 150, 0.25), f2: _gsJ(R, 230, 0.2), a: 0.05, d: 0.4, peak: 0.016 * k, lp: 800, pan: p }); _gsTone(c, o, at + 0.5, { f: 105, f2: 75, a: 0.004, d: 0.12, peak: 0.1 * k, pan: p }); } },
  lampon: (c, o, t) => { _gsHiss(c, o, t, { f: 2800, q: 1, a: 0.002, d: 0.05, peak: 0.09 }); _gsHiss(c, o, t + 0.06, { type: 'lowpass', f: 500, f2: 1100, a: 0.09, d: 0.42, peak: 0.11 }); },
  lampoff: (c, o, t) => _gsHiss(c, o, t, { type: 'lowpass', f: 1300, f2: 260, a: 0.02, d: 0.28, peak: 0.12 }),
  woodpigeon: (c, o, t) => { for (const [at, f, d] of [[0, 415, 0.24], [0.34, 455, 0.52], [0.98, 420, 0.42], [1.55, 440, 0.24], [1.88, 412, 0.3]]) { _gsTone(c, o, t + at, { f, f2: f * 0.94, a: 0.05, d, peak: 0.06, pan: -0.5 }); _gsHiss(c, o, t + at, { f: 480, q: 3, a: 0.05, d, peak: 0.05, pan: -0.5 }); } },
  blackbird: (c, o, t, R) => _usBird(c, o, t, R, 0.5, 11),
  onebird: (c, o, t, R) => _usBird(c, o, t, R, -0.4, 4),
  skylark: (c, o, t, R) => { for (let i = 0; i < 46; i++) { const f = 2700 + R() * 1700; _gsTone(c, o, t + i * 0.075 + R() * 0.02, { f, f2: f * (R() < 0.5 ? 1.22 : 0.84), a: 0.004, d: 0.055, peak: 0.03 * Math.sin((i + 1) / 47 * Math.PI), pan: 0.2 }); } },
  strap: (c, o, t, R) => { for (let i = 0; i < 6; i++) _gsTone(c, o, t + i * 0.72, { type: 'sawtooth', f: _gsJ(R, i % 2 ? 175 : 210, 0.05), f2: i % 2 ? 230 : 160, a: 0.05, d: 0.26, peak: 0.1, bp: 620, q: 3 }); },
  clock: (c, o, t) => { for (let i = 0; i < 12; i++) { _gsHiss(c, o, t + i * 0.5, { f: i % 2 ? 2500 : 3100, q: 5, a: 0.001, d: 0.022, peak: 0.13, pan: 0.45 }); _gsTone(c, o, t + i * 0.5, { type: 'triangle', f: i % 2 ? 900 : 1150, a: 0.001, d: 0.025, peak: 0.03, pan: 0.45 }); } },
  iron: (c, o, t) => { for (const [at, f] of [[0, 178], [0.55, 164], [1.1, 171], [1.65, 160]]) { _gsTone(c, o, t + at, { type: 'square', f, f2: f * 0.96, a: 0.03, d: 0.42, peak: 0.05, bp: 900, q: 1.5 }); _gsBell(c, o, t + at + 0.4, 517, 0.03, 0.4); _gsHiss(c, o, t + at, { f: 1900, q: 1.4, a: 0.05, d: 0.34, peak: 0.06 }); } },
  wheel: (c, o, t, R) => { _gsTone(c, o, t, { type: 'sawtooth', f: 62, f2: 47, a: 0.3, d: 2.2, peak: 0.09, lp: 420 }); for (let i = 0; i < 5; i++) _gsTone(c, o, t + 0.2 + i * 0.4, { type: 'sawtooth', f: _gsJ(R, 118, 0.15), f2: 92, a: 0.06, d: 0.34, peak: 0.035, bp: 500, q: 4 }); _gsHiss(c, o, t + 0.9, { f: 380, f2: 1000, q: 0.5, a: 1.6, d: 4.2, peak: 0.13 }); for (let i = 0; i < 6; i++) _gsTone(c, o, t + 2 + i * 0.62, { type: 'triangle', f: 98, f2: 74, a: 0.004, d: 0.12, peak: 0.12 }); },
  hatch: (c, o, t, R) => { _gsTone(c, o, t, { type: 'sawtooth', f: 44, f2: 36, a: 0.5, d: 3.6, peak: 0.12, lp: 260 }); _gsHiss(c, o, t + 0.2, { type: 'lowpass', f: 260, f2: 620, q: 0.6, a: 1.4, d: 4.4, peak: 0.24 }); for (let i = 0; i < 4; i++) _gsTone(c, o, t + 0.4 + i * 0.7 + R() * 0.2, { type: 'sawtooth', f: _gsJ(R, 96, 0.2), f2: 70, a: 0.1, d: 0.5, peak: 0.04, bp: 340, q: 5 }); },
  thread: (c, o, t) => { for (const at of [0, 0.9, 1.8]) { _gsHiss(c, o, t + at, { f: 3400, f2: 5200, q: 1.5, a: 0.03, d: 0.09, peak: 0.1 }); _gsHiss(c, o, t + at + 0.1, { f: 2400, q: 3, a: 0.001, d: 0.02, peak: 0.24 }); } },
  step: (c, o, t) => { _gsTone(c, o, t, { f: 118, f2: 70, a: 0.003, d: 0.14, peak: 0.2 }); _gsHiss(c, o, t, { type: 'lowpass', f: 1300, a: 0.003, d: 0.07, peak: 0.14 }); },
  bun: (c, o, t) => { for (const [at, k] of [[0, 1], [0.26, 0.6], [0.45, 0.4], [0.58, 0.28], [0.68, 0.2]]) { _gsTone(c, o, t + at, { f: 190, f2: 120, a: 0.002, d: 0.08, peak: 0.16 * k, pan: at * 0.6 }); _gsHiss(c, o, t + at, { type: 'lowpass', f: 900, a: 0.002, d: 0.05, peak: 0.1 * k, pan: at * 0.6 }); } },
  paper: (c, o, t, R) => { for (let i = 0; i < 9; i++) _gsHiss(c, o, t + i * 0.1 + R() * 0.08 + (i > 5 ? 0.45 : 0), { f: _gsJ(R, 3400, 0.4), q: 0.9, a: 0.01, d: 0.05 + R() * 0.08, peak: 0.05 + R() * 0.07 }); },
  laugh: (c, o, t, R) => _usLaughs(c, o, t, R, 9, 3.4, 1),
  laughs: (c, o, t, R) => _usLaughs(c, o, t, R, 4, 1.7, 0.7),
};
/** Six notes, and later the seventh: a plain old piano, one finger. */
function _usTune(c, o, t, L, k) { let at = 0; L.forEach((f, i) => { const d = i === L.length - 1 ? 2.4 : i === 2 ? 0.95 : 0.7; for (const [m, q, l] of [[1, 1, 1.9], [2.003, 0.34, 1.1], [3.01, 0.13, 0.6], [4.03, 0.06, 0.35]]) _gsTone(c, o, t + at, { type: m === 1 ? 'triangle' : 'sine', f: f / 2 * m, a: 0.005, d: d + l, peak: k * 1.7 * q, lp: 3200 }); _gsHiss(c, o, t + at, { type: 'lowpass', f: 800, a: 0.002, d: 0.03, peak: k * 0.6 }); at += d; }); }
/** A blackbird: a few round fluted notes and a scratchy end. */
function _usBird(c, o, t, R, pan, n) { let at = 0; for (let i = 0; i < n; i++) { const f = [1720, 2050, 1840, 2310, 1950][Math.floor(R() * 5)], d = 0.1 + R() * 0.16; _gsTone(c, o, t + at, { f, f2: f * (R() < 0.5 ? 1.12 : 0.9), a: 0.015, d, peak: 0.045, pan }); at += d + 0.03 + (i % 4 === 3 ? 0.55 : 0); } }
/** People laughing: each a voice of their own, ha by ha, falling and picking up again. Never a machine: nobody keeps time. */
function _usLaughs(c, o, t, R, n, len, k) {
  for (let v = 0; v < n; v++) {
    const f0 = [128, 146, 172, 118, 236, 205, 262, 156, 224][v % 9], pan = (v / Math.max(1, n - 1)) * 1.3 - 0.65, F = f0 > 190 ? 1050 : 760; let at = R() * 0.35, j = 0;
    while (at < len) { const run = Math.max(0.55, 1.25 - j * 0.07), d = 0.09 + R() * 0.05; _gsTone(c, o, t + at, { type: 'sawtooth', f: f0 * run * (1 + R() * 0.05), f2: f0 * run * 0.86, a: 0.018, d, peak: 0.24 * k, bp: F, q: 2.2, pan }); _gsHiss(c, o, t + at, { f: F * 1.6, q: 1, a: 0.012, d: d * 0.8, peak: 0.07 * k, pan }); at += d + 0.055 + R() * 0.04; if (++j > 5 + R() * 5) { _gsHiss(c, o, t + at, { f: 1500, q: 0.8, a: 0.09, d: 0.2, peak: 0.06 * k, pan }); at += 0.28 + R() * 0.3; j = 0; } }
  }
}
/* the ones that go on. make(kind of filter…) returns a gain that is already running */
const US_BED = {
  rain: (B) => { B.noise('bandpass', 3200, 0.5, 0.045); B.noise('lowpass', 700, 0.5, 0.05); B.now(0.16, (c, o, t, R) => _gsTone(c, o, t, { f: _gsJ(R, 1300, 0.4), f2: 700, d: 0.03, peak: 0.022 * R(), pan: R() * 1.6 - 0.8 })); },
  rainhard: (B) => { B.noise('bandpass', 2600, 0.4, 0.11); B.noise('lowpass', 600, 0.5, 0.14); B.now(0.07, (c, o, t, R) => _gsHiss(c, o, t, { f: _gsJ(R, 1900, 0.5), q: 2, a: 0.001, d: 0.03, peak: 0.05 * R(), pan: R() * 1.6 - 0.8 })); },
  wind: (B) => { const g = B.noise('bandpass', 340, 1.6, 0.12); B.sway(g.f.frequency, 0.11, 130); B.sway(g.g.gain, 0.07, 0.05); const h = B.noise('bandpass', 1100, 7, 0.03); B.sway(h.f.frequency, 0.09, 260); },
  bunting: (B) => { const g = B.noise('bandpass', 420, 1.1, 0.06); B.sway(g.f.frequency, 0.09, 140); B.now(0.34, (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * 0.05 + R() * 0.03, { f: _gsJ(R, 1500, 0.3), q: 1, a: 0.006, d: 0.05, peak: 0.035 * R(), pan: R() - 0.5 }); }); },
  water: (B) => { const g = B.noise('bandpass', 620, 1, 0.05); B.sway(g.g.gain, 0.23, 0.03); B.now(0.5, (c, o, t, R) => _gsTone(c, o, t, { f: _gsJ(R, 720, 0.4), f2: 1200, a: 0.006, d: 0.08, peak: 0.03 * R(), pan: R() - 0.5 })); },
  drips: (B) => { B.noise('lowpass', 210, 0.6, 0.06); B.now(1.15, (c, o, t, R) => { const f = [520, 690, 830, 1040][Math.floor(R() * 4)], p = R() * 1.4 - 0.7; for (const [at, k] of [[0, 1], [0.19, 0.35], [0.37, 0.14]]) _gsTone(c, o, t + at, { f, f2: f * 1.7, a: 0.002, d: 0.1, peak: 0.1 * k, pan: p }); }); },
  bees: (B) => { for (const [f, p] of [[176, -0.3], [203, 0.35]]) B.hum(f, p, 0.024); },
  bee: (B) => { B.hum(212, 0.5, 0.032); B.now(1.9, (c, o, t, R) => { _gsHiss(c, o, t, { f: 2100, q: 2, a: 0.001, d: 0.02, peak: 0.09, pan: 0.5 }); }); },
  morning: (B) => { B.hum(188, 0.4, 0.008); B.now(1.7, (c, o, t, R) => _usBird(c, o, t, R, R() * 1.4 - 0.7, 2 + Math.floor(R() * 4))); },
  talking: (B) => { B.swell(7); const P = [118, 136, 152, 171, 196, 214, 238, 127]; B.now(0.085, (c, o, t, R) => { const f = P[Math.floor(R() * 8)], d = 0.1 + R() * 0.16; _gsTone(c, o, t, { type: 'sawtooth', f, f2: f * (0.86 + R() * 0.24), a: 0.03, d, peak: 0.17 * (0.4 + R() * 0.6), bp: _gsJ(R, 640, 0.4), q: 2, pan: R() * 1.7 - 0.85 }); if (R() < 0.18) _gsHiss(c, o, t, { f: 3600, q: 1, a: 0.01, d: 0.06, peak: 0.014, pan: R() * 1.6 - 0.8 }); }); },
};
function _usBus(c) { if (!_uss.out || _uss.c !== c) { _uss.c = c; _uss.out = c.createGain(); _uss.out.connect(_gsn.g.fx); } return _uss.out; }
/** Make bed `name` on context c into `out`; the returned stop(seconds) fades it away. */
function _usBedMake(name, c, out, live) {   // (live: keep adding to it; otherwise six seconds of it, to be measured)
  const g = c.createGain(), nodes = [], ticks = []; g.gain.value = 0; g.connect(out); g.gain.setTargetAtTime(1, c.currentTime, 0.6);
  const osc = (f, to, k) => { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.value = k; o.connect(v); v.connect(to); o.start(); nodes.push(o); return o; };
  const B = {
    noise: (type, f, q, k) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = _gsNoiseLong(c); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = k; s.connect(b); b.connect(v); v.connect(g); s.start(c.currentTime, Math.random() * 8); nodes.push(s); return { f: b, g: v }; },
    sway: (param, hz, k) => osc(hz, param, k),
    swell: (s) => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(1, c.currentTime, s / 2); },
    hum: (f, pan, k) => { const v = c.createGain(), b = c.createBiquadFilter(), o = c.createOscillator(); b.type = 'bandpass'; b.frequency.value = f * 3; b.Q.value = 1.2; o.type = 'sawtooth'; o.frequency.value = f; o.connect(b); b.connect(v); v.gain.value = k; v.connect(_gsPan(c, g, pan)); o.start(); nodes.push(o); osc(0.31 + pan * 0.1, o.frequency, f * 0.07); osc(5.3, o.frequency, f * 0.015); osc(0.17, v.gain, k * 0.6); },
    now: (every, fn) => { const B = {}, run = (span) => _gsBeats(B, 'us' + every, every, c.currentTime, (at, R) => fn(c, g, at, R), span);   /* (by the garden's clock, 94-garden-0sound.js: the same creak for everybody in the scene) */ if (live) { run(0.9); ticks.push(setInterval(() => { if (c.state === 'running') run(0.9); }, 300)); } else run(6); },
  };
  US_BED[name](B);
  return (s) => { for (const k of ticks) clearInterval(k); const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, s / 3); for (const n of nodes) try { n.stop(t + s + 0.2); } catch (e) { /* stopped */ } setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone */ } }, (s + 0.5) * 1000); };
}
function _usBeds(off) { for (const stop of _uss.beds.values()) stop(off); _uss.beds.clear(); }
/** Say a cue. True when it was made here (or when the game's sounds are off, which is an answer too). */
function usSound(name) {
  if (typeof _gsAllowed !== 'function') return false; if (!_gsAllowed() || !_gsPrefs().fx) return true;
  const c = _gsnCtx(); if (!c || !_gsn.g) return true; const o = _usBus(c), t = c.currentTime;
  if (name === 'laughstop') { o.gain.setTargetAtTime(0, t, 0.012); _uss.out = null; setTimeout(() => { try { o.disconnect(); } catch (e) { /* gone */ } }, 900); _usBeds(0.1); gardenHush(3.2); _gsLog('story:laughstop'); return true; }
  if (US_BED[name]) { if (name === 'rainhard' && _uss.beds.has('rain')) { _uss.beds.get('rain')(2); _uss.beds.delete('rain'); } if (!_uss.beds.has(name)) _uss.beds.set(name, _usBedMake(name, c, o, true)); _gsLog('story:' + name); return true; }
  if (!US_SND[name]) return false; US_SND[name](c, o, t + 0.02, gardenRand('us|' + name + '|' + (_usp.R ? _usp.R.sc.id + _usp.R.at : 0))); _gsLog('story:' + name); return true;
}
/** No music under a scene: the score is what is in the room. */
function _usMusic(on) { const G = _gsn.g, c = _gsn.ac; _gsn.musRest = on ? 1 : 0; if (G && c && G.music) { G.music.gain.cancelScheduledValues(c.currentTime); G.music.gain.setTargetAtTime(on && _gsPrefs().amb ? 1 : 0, c.currentTime, on ? 1.6 : 0.5); } }
/** The garden heard from indoors: behind a wall. */
function _usWall(on) { on = !!on; if (_uss.wall === on) return; _uss.wall = on; const G = _gsn.g, c = _gsn.ac; _gsn.ambRest = on ? 0.16 : 1; if (G && c) G.amb.gain.setTargetAtTime(_gsPrefs().amb ? _gsn.ambRest : 0, c.currentTime, 0.25); }
{
  const cue = _usCue, scenery = _usScenery, close = _usRunClose;
  _usCue = function (R, name) { try { if (usSound(name)) return; } catch (e) { console.error('[story sound]', e); } return cue(R, name); };   // eslint-disable-line no-func-assign
  _usScenery = function (R) { const r = scenery(R); try { const k = R.place + '|' + R.back; if (_uss.at !== k) { if (_uss.at) _usBeds(1.2); _uss.at = k; _usMusic(false); } _usWall(US_WALLS.has(R.back)); } catch (e) { /* quiet */ } return r; };   // eslint-disable-line no-func-assign
  _usRunClose = function () { try { _usBeds(1.6); _uss.at = ''; _usWall(false); _usMusic(true); } catch (e) { /* quiet */ } return close(); };   // eslint-disable-line no-func-assign
}
