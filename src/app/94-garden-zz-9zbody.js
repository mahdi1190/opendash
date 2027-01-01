/* ============================================================
   GARDEN, THE SOUND OF BODIES (3.7): what hands and feet do makes the sound of doing it. Landings sound of what you land on, climbing
   scuffs hand over hand, roofs clatter, and a clap is heard when the hands meet. The same for friends and villagers near you, quieter
   with distance and from their side.
     gardenBodySound(name, k, pan, surface)   one of _BODY_SFX; k: how loud, 0..1.5
     gardenBodySurface(x, y)                  what is underfoot there, roofs and ice included (a name of _gsSteps)
   What they are doing is read off the drawn figures (src/vale3d/79-body-sound.js), so it cannot drift from the picture.
   ============================================================ */
Object.assign(_gsSteps, {
  tile: (c, o, t, R, k, p) => { const f = _gsJ(R, 610, 0.12); _gsTone(c, o, t, { type: 'triangle', f, f2: f * 0.9, a: 0.002, d: 0.045, peak: 0.07 * k, pan: p }); _gsTone(c, o, t + 0.035 + R() * 0.02, { type: 'triangle', f: f * 1.31, f2: f * 1.2, a: 0.002, d: 0.035, peak: 0.04 * k, pan: p }); _gsHiss(c, o, t, { f: 2300, q: 1.2, a: 0.002, d: 0.05, peak: 0.08 * k, pan: p }); },
  ice: (c, o, t, R, k, p) => { _gsHiss(c, o, t, { type: 'highpass', f: 4200, a: 0.012, d: _gsJ(R, 0.13, 0.2), peak: 0.05 * k, pan: p }); _gsTone(c, o, t, { f: _gsJ(R, 1450, 0.1), f2: 900, a: 0.002, d: 0.03, peak: 0.025 * k, pan: p }); },
  stone: (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: _gsJ(R, 120, 0.1), f2: 84, a: 0.003, d: 0.055, peak: 0.12 * k, pan: p }); _gsHiss(c, o, t, { f: _gsJ(R, 2100, 0.2), q: 1.4, a: 0.002, d: 0.035, peak: 0.12 * k, pan: p }); },
});
const _BODY_SFX = {
  land: (c, o, t, R, k, p, s) => { _gsStep(c, o, t, s, R, 1.25 * k, p - 0.06); _gsStep(c, o, t + 0.028, s, R, 1.05 * k, p + 0.06); if (k > 0.75) _gsTone(c, o, t, { f: 92, f2: 48, a: 0.004, d: 0.12, peak: 0.12 * (k - 0.5), pan: p }); },
  mutter: (c, o, t, R, k, p) => _gsTone(c, o, t, { f: 118 + R() * 46, f2: 104 + R() * 30, type: 'triangle', a: 0.02, d: 0.13 + R() * 0.08, peak: 0.045 * k, pan: p }),
  foot: (c, o, t, R, k, p, s) => _gsStep(c, o, t, s, R, k, p),
  scuff: (c, o, t, R, k, p) => { _gsHiss(c, o, t, { f: _gsJ(R, 1250, 0.25), f2: 700, q: 0.9, a: 0.02, d: 0.13, peak: 0.075 * k, pan: p }); if (R() < 0.4) for (let i = 0; i < 3; i++) _gsHiss(c, o, t + 0.1 + R() * 0.2, { f: _gsJ(R, 3100, 0.3), q: 3, a: 0.002, d: 0.02, peak: 0.04 * k, pan: p }); },
  heave: (c, o, t, R, k, p) => _gsHiss(c, o, t, { type: 'lowpass', f: 900, q: 0.6, a: 0.05, d: 0.24, peak: 0.1 * k, pan: p }),
  whoosh: (c, o, t, R, k, p) => _gsHiss(c, o, t, { f: 520, f2: 1500, q: 0.8, a: 0.07, d: 0.2, peak: 0.07 * k, pan: p }),
  clap: (c, o, t, R, k, p) => { _gsHiss(c, o, t, { f: _gsJ(R, 1500, 0.12), q: 1.1, a: 0.001, d: 0.045, peak: 0.26 * k, pan: p }); _gsHiss(c, o, t + 0.009, { f: 2700, q: 0.9, a: 0.001, d: 0.03, peak: 0.13 * k, pan: p }); },
  slap: (c, o, t, R, k, p) => { _gsHiss(c, o, t, { f: 1050, q: 1, a: 0.001, d: 0.06, peak: 0.24 * k, pan: p }); _gsTone(c, o, t, { f: 210, f2: 130, a: 0.002, d: 0.05, peak: 0.08 * k, pan: p }); },
  pat: (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: 150, f2: 95, a: 0.003, d: 0.07, peak: 0.12 * k, pan: p }); _gsHiss(c, o, t, { type: 'lowpass', f: 1100, q: 0.6, a: 0.003, d: 0.06, peak: 0.1 * k, pan: p }); },
  puff: (c, o, t, R, k, p) => _gsHiss(c, o, t, { f: 1150, f2: 760, q: 1.6, a: 0.05, d: 0.26, peak: 0.045 * k, pan: p }),
  servo: (c, o, t, R, k, p) => { const f = R() < 0.5 ? 310 : 390; _gsTone(c, o, t, { type: 'square', f, f2: f * 1.5, a: 0.01, d: 0.16, peak: 0.022 * k, pan: p, lp: 1700 }); _gsTone(c, o, t + 0.18, { type: 'square', f: 150, a: 0.002, d: 0.03, peak: 0.03 * k, pan: p, lp: 900 }); },
  strum: (c, o, t, R, k, p) => { const r = [196, 220, 261.6, 293.7][Math.floor(R() * 4)]; for (const [i, m] of [1, 1.5, 2].entries()) _gsTone(c, o, t + i * 0.008, { type: 'triangle', f: r * m, a: 0.004, d: 0.16, peak: 0.03 * k, pan: p, lp: 1500 }); },
  mwah: (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: 900, f2: 1750, a: 0.004, d: 0.05, peak: 0.06 * k, pan: p }); _gsHiss(c, o, t + 0.04, { f: 3200, q: 1.2, a: 0.002, d: 0.03, peak: 0.05 * k, pan: p }); },
  stroke: (c, o, t, R, k, p) => { _gsHiss(c, o, t, { f: _gsJ(R, 900, 0.2), f2: 480, q: 0.6, a: 0.08, d: 0.3, peak: 0.085 * k, pan: p }); for (let i = 0; i < 3; i++) _gsTone(c, o, t + 0.12 + R() * 0.25, { f: _gsJ(R, 1500, 0.35), f2: 2300, d: 0.022, peak: 0.018 * k, pan: p }); },
  carve: (c, o, t, R, k, p) => _gsHiss(c, o, t, { type: 'highpass', f: 3000, a: 0.06, d: 0.3, peak: 0.032 * k, pan: p }),
  /* (a note of a tune: s is '<note>,<eighths>') */
  whistle: (c, o, t, R, k, p, s) => { const [n, l] = String(s).split(',').map(Number), f = 784 * 2 ** ((n || 0) / 12), d = 0.17 * (l || 1); _gsTone(c, o, t, { type: 'sine', f: f * 0.965, fm: f * 0.992, f2: f, a: 0.035, d, peak: 0.075 * k, pan: p }); _gsTone(c, o, t + 0.02, { type: 'sine', f: f * 2.002, f2: f * 2, a: 0.04, d: d * 0.7, peak: 0.006 * k, pan: p }); _gsHiss(c, o, t, { type: 'bandpass', f, q: 7, a: 0.03, d: d * 0.8, peak: 0.022 * k, pan: p }); },
  munch: (c, o, t, R, k, p) => { for (let i = 0; i < 2; i++) _gsHiss(c, o, t + i * 0.07, { f: _gsJ(R, 1700, 0.25), q: 1.6, a: 0.004, d: 0.035, peak: 0.07 * k, pan: p }); },
};
Object.assign(_BODY_SFX, {   // (loose things meeting something: 94-garden-phys-2world.js)
  'knock-leather': (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: _gsJ(R, 168, 0.08), f2: 92, a: 0.002, d: 0.1, peak: 0.24 * k, pan: p }); _gsHiss(c, o, t, { f: 900, q: 0.9, a: 0.001, d: 0.035, peak: 0.1 * k, pan: p }); },
  'knock-air': (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: _gsJ(R, 255, 0.08), f2: 170, type: 'triangle', a: 0.003, d: 0.14, peak: 0.17 * k, pan: p }); },
  'knock-wood': (c, o, t, R, k, p) => { const f = _gsJ(R, 410, 0.16); _gsTone(c, o, t, { f, f2: f * 0.82, type: 'triangle', a: 0.001, d: 0.055, peak: 0.24 * k, pan: p }); _gsHiss(c, o, t, { f: 1700, q: 1.2, a: 0.001, d: 0.025, peak: 0.12 * k, pan: p }); },
  'knock-barrel': (c, o, t, R, k, p) => { const f = _gsJ(R, 128, 0.08); _gsTone(c, o, t, { f, f2: f * 0.8, a: 0.002, d: 0.2, peak: 0.3 * k, pan: p }); _gsTone(c, o, t, { f: f * 2.7, f2: f * 2.2, type: 'triangle', a: 0.001, d: 0.07, peak: 0.1 * k, pan: p }); _gsHiss(c, o, t, { f: 1200, q: 1, a: 0.001, d: 0.03, peak: 0.08 * k, pan: p }); },
  'knock-tin': (c, o, t, R, k, p) => { const f = _gsJ(R, 760, 0.1); for (const [i, m] of [1, 1.52, 2.41].entries()) _gsTone(c, o, t + i * 0.002, { f: f * m, f2: f * m * 0.985, a: 0.001, d: 0.22 - i * 0.05, peak: 0.075 * k / (i + 1), pan: p }); _gsHiss(c, o, t, { f: 3400, q: 1, a: 0.001, d: 0.03, peak: 0.08 * k, pan: p }); },
  'knock-cloth': (c, o, t, R, k, p) => { _gsHiss(c, o, t, { type: 'lowpass', f: 620, q: 0.5, a: 0.004, d: 0.13, peak: 0.24 * k, pan: p }); _gsTone(c, o, t, { f: 84, f2: 58, a: 0.004, d: 0.08, peak: 0.14 * k, pan: p }); },
  'knock-gourd': (c, o, t, R, k, p) => { const f = _gsJ(R, 196, 0.1); _gsTone(c, o, t, { f, f2: f * 0.7, a: 0.002, d: 0.09, peak: 0.28 * k, pan: p }); _gsHiss(c, o, t, { type: 'lowpass', f: 1100, q: 0.6, a: 0.002, d: 0.05, peak: 0.1 * k, pan: p }); },
  'knock-wicker': (c, o, t, R, k, p) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * 0.012 + R() * 0.01, { f: _gsJ(R, 2300, 0.3), q: 2.4, a: 0.001, d: 0.02, peak: 0.08 * k, pan: p }); },
  'knock-snow': (c, o, t, R, k, p) => { _gsHiss(c, o, t, { type: 'lowpass', f: 1500, q: 0.4, a: 0.003, d: 0.11, peak: 0.2 * k, pan: p }); for (let i = 0; i < 3; i++) _gsHiss(c, o, t + 0.03 + R() * 0.08, { f: _gsJ(R, 3000, 0.3), q: 2, a: 0.001, d: 0.02, peak: 0.04 * k, pan: p }); },
  plop: (c, o, t, R, k, p) => { _gsTone(c, o, t, { f: 240, fm: 130, f2: 520, a: 0.003, d: 0.14, peak: 0.2 * k, pan: p }); _gsHiss(c, o, t + 0.01, { f: 1500, f2: 700, q: 0.7, a: 0.006, d: 0.24, peak: 0.18 * k, pan: p }); },
});
const _bdy = { n: 0, at: 0 };
function gardenBodySound(name, k, pan, surface) {
  try {
    const f = _BODY_SFX[name]; if (!f || !(k > 0.05) || !_gsAllowed() || !_gsPrefs().fx) return false;
    const now = performance.now(); if (now - _bdy.at > 200) { _bdy.at = now; _bdy.n = 0; } if (++_bdy.n > 6) return false;   // (a crowd clapping is a crowd, not forty claps)
    const c = _gsnCtx(); if (!c || !_gsn.g) return false; f(c, _gsn.g.fx, c.currentTime + 0.008, Math.random, Math.min(1.5, k), Math.max(-0.8, Math.min(0.8, pan || 0)), surface || 'grass'); _gsLog('body:' + name + (name === 'land' || name === 'foot' ? ':' + surface : '')); return true;
  } catch (e) { return false; }
}
{
  const ground = _gsSurface;
  _gsSurface = function (x, y) {   // eslint-disable-line no-func-assign
    try { if (_tops.on && Math.hypot(_tops.x - x - 0.5, _tops.y - y - 0.5) < 1.5) return _tops.g - _lpH(_tops.x, _tops.y, 0) > 1.7 ? 'tile' : 'wood'; } catch (e) { /* on the ground */ }
    return gardenBodySurface(x + 0.5, y + 0.5, ground);
  };
}
function gardenBodySurface(x, y, ground) {
  const V = window.Vale3D;
  try { if (V && typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6) { if (V.iceAt && V.iceAt(x, y)) return 'ice'; const s = ground ? ground(Math.floor(x), Math.floor(y)) : _gsSurface(Math.floor(x), Math.floor(y)); return s !== 'wood' && V.U && V.U.uSnow.value > 0.45 && !gardenLayer() ? 'snow' : s; } } catch (e) { /* the plain answer */ }
  return ground ? ground(Math.floor(x), Math.floor(y)) : 'grass';
}
/** Everything living goes quiet for s seconds (the frogs stop). */
function gardenHush(s) { const G = _gsn.g, c = _gsn.ac; if (!G || !c) return; const t = c.currentTime; G.amb.gain.setTargetAtTime(0.03, t, 0.1); G.amb.gain.setTargetAtTime(_gsPrefs().amb ? _gsn.ambRest || 1 : 0, t + s, 1.2); }
