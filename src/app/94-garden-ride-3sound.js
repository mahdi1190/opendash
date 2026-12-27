/* ============================================================
   THE RIDES, heard: made with the garden's own sound tools (94-garden-0sound.js), and heard from where they are.
     gardenRideSfx(name, x, z, far, o)     x, z in units; far = how far it carries; quieter with distance, left or right of you
   ============================================================ */
Object.assign(_gsSfx, {
  rdstep: (c, o, t) => { _gsTone(c, o, t, { f: 150, f2: 92, a: .003, d: .1, peak: .13 }); _gsHiss(c, o, t, { f: 520, f2: 300, q: .8, a: .003, d: .08, peak: .06 }); _gsTone(c, o, t + .13, { f: 128, f2: 84, a: .003, d: .09, peak: .1 }); },
  rdping: (c, o, t) => { _gsBell(c, o, t, 1318, .07, .7, 0); },
  rdchuff: (c, o, t, R, x) => { const g = x.g, q = x.k || 0; _gsHiss(c, o, t, { type: 'bandpass', f: 620 + q * 260 + R() * 80, f2: 240, q: .7, a: .012, d: .2 - q * .07, peak: .2 * g, pan: x.p }); _gsHiss(c, o, t, { type: 'lowpass', f: 210, f2: 90, q: .6, a: .01, d: .16, peak: .2 * g, pan: x.p }); },
  rdhiss: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'highpass', f: 2600, f2: 3400, q: .4, a: .08, d: 1.5, peak: .05 * x.g, pan: x.p }); _gsHiss(c, o, t, { type: 'bandpass', f: 900, f2: 500, q: .5, a: .05, d: .9, peak: .05 * x.g, pan: x.p }); },
  // three pipes a sixth and a fourth apart, a breath before they speak, and a droop as the cord is let go
  rdwhistle: (c, o, t, R, x) => { for (const [at, d] of x.long ? [[0, .34], [.5, 1.25]] : [[0, .5]]) { for (const [f, p] of [[587, .055], [740, .045], [880, .04]]) { _gsTone(c, o, t + at, { f: f * .97, f2: f * 1.004, type: 'triangle', a: .05, d, peak: p * x.g, pan: x.p, lp: 3200 }); _gsTone(c, o, t + at + d * .72, { f: f, f2: f * .94, type: 'triangle', a: .03, d: .24, peak: p * .5 * x.g, pan: x.p, lp: 2400 }); } _gsHiss(c, o, t + at, { type: 'bandpass', f: 2400, f2: 1900, q: .8, a: .03, d: d + .1, peak: .035 * x.g, pan: x.p }); } },
  rdbell: (c, o, t, R, x) => { for (let i = 0; i < (x.n || 3); i++) _gsBell(c, o, t + i * .42, 932, .1 * x.g, 1.5, x.p); },
  rdding: (c, o, t, R, x) => { _gsBell(c, o, t, x.k ? 1174 : 1046, .05 * x.g, .5, x.p); },
  rdjoint: (c, o, t, R, x) => { for (const [d, p] of [[0, 1], [.1, .8]]) { _gsTone(c, o, t + d, { f: 220, f2: 150, a: .002, d: .05, peak: .055 * p * x.g, pan: x.p }); _gsHiss(c, o, t + d, { type: 'bandpass', f: 1500, f2: 900, q: 1.1, a: .002, d: .04, peak: .05 * p * x.g, pan: x.p }); } },
  rdhorn: (c, o, t, R, x) => { for (const [f, p] of [[146.8, .09], [220, .06], [293.7, .03]]) _gsTone(c, o, t, { f: f * .97, f2: f, type: 'sawtooth', a: .12, d: 1.5, peak: p * x.g, pan: x.p, lp: 700 }); _gsHiss(c, o, t, { type: 'bandpass', f: 700, f2: 500, q: .6, a: .08, d: 1.4, peak: .03 * x.g, pan: x.p }); },
  rdpaddle: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'bandpass', f: 480 + R() * 160, f2: 900, q: .5, a: .04, d: .2, peak: .07 * x.g, pan: x.p }); _gsHiss(c, o, t + .05, { type: 'lowpass', f: 300, f2: 160, q: .5, a: .03, d: .2, peak: .07 * x.g, pan: x.p }); },
  rdburn: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'lowpass', f: 900, f2: 700, q: .5, a: .05, d: .42, peak: .13 * x.g, pan: x.p }); _gsHiss(c, o, t, { type: 'bandpass', f: 160, f2: 130, q: .7, a: .05, d: .42, peak: .16 * x.g, pan: x.p }); },
  rdvent: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'highpass', f: 1500, f2: 900, q: .4, a: .12, d: .5, peak: .03 * x.g, pan: x.p }); },
  rdcreak: (c, o, t, R, x) => { const f = 260 + R() * 90; _gsTone(c, o, t, { f, f2: f * 1.18, type: 'sawtooth', a: .05, d: .22, peak: .012 * x.g, pan: x.p, bp: 900, q: 4 }); _gsTone(c, o, t + .2, { f: f * 1.1, f2: f * .9, type: 'sawtooth', a: .04, d: .16, peak: .009 * x.g, pan: x.p, bp: 800, q: 4 }); },
  rdpost: (c, o, t, R, x) => { for (let i = 0; i < 4; i++) _gsTone(c, o, t + i * .075, { f: 190 - i * 8, f2: 140, a: .002, d: .06, peak: .07 * x.g, pan: x.p }); _gsHiss(c, o, t, { type: 'bandpass', f: 700, f2: 400, q: .8, a: .02, d: .34, peak: .05 * x.g, pan: x.p }); },
  rdhum: (c, o, t, R, x) => { _gsTone(c, o, t, { f: 98, f2: 99, type: 'triangle', a: .3, d: .9, peak: .03 * x.g, pan: x.p, lp: 420 }); },
  rdwave: (c, o, t, R, x) => { const k = x.k || .4; _gsHiss(c, o, t, { type: 'bandpass', f: 420 + k * 500, f2: 260 + k * 200, q: .5, a: .06, d: .34 + k * .2, peak: (.05 + k * .09) * x.g, pan: x.p }); _gsHiss(c, o, t + .06, { type: 'highpass', f: 2200, f2: 1600, q: .4, a: .05, d: .3, peak: (.01 + k * .035) * x.g, pan: x.p }); },
  rdbump: (c, o, t, R, x) => { _gsTone(c, o, t, { f: 118, f2: 58, a: .004, d: .26, peak: .2 * x.g, pan: x.p }); _gsTone(c, o, t + .04, { f: 240, f2: 170, type: 'triangle', a: .01, d: .2, peak: .06 * x.g, pan: x.p }); _gsHiss(c, o, t + .02, { type: 'bandpass', f: 800, f2: 400, q: .5, a: .01, d: .4, peak: .13 * x.g, pan: x.p }); },
});
function gardenRideSfx(name, x, z, far, o) {
  try { const V = window.Vale3D, me = _ride.me, cx = me ? me.x : _gw.px, cz = me ? me.z : _gw.py * RIDE_ZS, d = Math.hypot(x - cx, z - cz); if (d > far || V && V.underground) return false; const yaw = V && V.stage ? V.stage.cam.yaw || 0 : 0, r = (x - cx) * Math.cos(yaw) - (z - cz) * Math.sin(yaw), g = (1 - d / far) ** 1.7; if (g < .02) return false; return gardenSfx(name, Object.assign({ g, p: Math.max(-.8, Math.min(.8, r / (d * .8 + 6))) }, o)); } catch (e) { return false; }
}
