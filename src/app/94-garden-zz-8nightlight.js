/* ============================================================
   THE LIGHT. Most nights there is a light where nobody should be:
   under the lake, walking, or going from one old stone to another
   with no one you can see holding it. It keeps to its way. Come
   too close, any of you, and it goes out, and stays out a while.
   Whatever was there leaves something behind, once a night.
   Where it walks is found in the shape of the land and the day's
   own number, so every screen has the same light in the same place
   at the same moment, and no place is named here.
   src/vale3d/87-nightlight.js draws it.
   ============================================================ */
const GNL = Object.freeze({ from: 21, to: 5, see: 24, near: 5.2, pace: .62, back: 45, far: 15 });
const GNL_KEEP = Object.freeze([
  { id: 'lane-glass', name: 'A lamp glass', c: '#dfe8e6', kind: 'nlglass', story: ['The glass chimney off a small lamp, bobbing where the light went out. It is clean. The rim is still warm.', 'Nobody has lit a lamp down there in years. Everyone says so, all at once, before you have asked.'] },
  { id: 'spent-match', name: 'A spent match', c: '#c8a878', kind: 'nlmatch', story: ['A match burnt right down to where the fingers were, and dropped.', 'There are nine more in the grass. Whoever it was stood here a good while, facing the houses.'] },
]);
for (const k of GNL_KEEP) { GDF_KEEP_ROW.set(k.id, k); try { if (!GL_KEEPSAKE.has(k.id)) GL_KEEPSAKE.set(k.id, Object.freeze({ id: k.id, name: k.name, c: k.c, kind: k.kind, hint: k.id === 'lane-glass' ? 'After dark, watch the lake.' : 'After dark, watch the old stones.', museum: true, depth: true })); } catch (e) { /* the shelf without it */ } }
Object.assign(_GDF_SHAPES, {
  nlglass(c) { const A = GART; return A.P(A.dk(c, .12), 'M-3 -.4H3L2.4 -2.6C4.4 -4.6 4 -7.4 2 -9L1.6 -12.6H-1.6L-2 -9C-4 -7.4 -4.4 -4.6 -2.4 -2.6z') + A.P('#ffffff', 'M-2.2 -.8L-1.6 -2.8C-3.2 -4.8 -2.8 -7 -1.4 -8.6L-1 -12H-.2V-.8z', .6) + A.P('#5a4a3a', 'M-1.4 -12.9H1.6L1.5 -11.4C.6 -10.9 -.6 -11 -1.4 -11.6z', .4) + _glShine(1.4, -6.4, .5, 1.6, .6); },
  nlmatch(c) { const A = GART; return A.S(A.dk(c, .35), 1.7, 'M-6 -1L.6 -6') + A.S(c, 1.1, 'M-6 -1.3L.4 -6.1') + A.S('#2a221c', 1.5, 'M.4 -6.1Q3.4 -8 4.4 -11') + A.P('#15110e', A.circ(4.5, -11.3, 1.15)); },
});
const _gnl = { day: '', way: null, tries: 0, out: 0, lit: false, seen: '', at: null };
/** The night it is now: its day (the evening's), and how far into it, in seconds; null by day. */
function _gnlNight() {
  const h = _gsHour(); if (h < GNL.from && h >= GNL.to) return null; const s = Math.floor((_gdNow() / 1000) % 1e7); let d = _gdfToday(); if (h < GNL.to) { try { const q = new Date(d + 'T12:00:00Z'); q.setUTCDate(q.getUTCDate() - 1); d = q.toISOString().slice(0, 10); } catch (e) { /* today will do */ } } return { d, s: s + (_gdNow() / 1000) % 1 };
}
/** Its way tonight: under the water, or between two old stones. */
function _gnlWay(day) {
  const W = GARDEN_WORLD, h0 = _gdqHash('light|' + day), r = (i) => (_gdqHash(i + '|light|' + day + '|' + i * 7) % 10000) / 10000; if (h0 % 5 === 4) return 0;
  if (h0 % 5 < 3) {   // the longest straight way through deep water that a few tries can find
    let best = null; for (let i = 0; i < 700; i++) { const x = 12 + r(i) * (W.cols - 24), y = 12 + r(i + 1000) * (W.rows - 24); if (!_ghtWet(x, y) || _ghtDeck6(x, y) || !_gnlLake(x, y)) continue; const a = r(i + 2000) * Math.PI, c = Math.cos(a), s = Math.sin(a) / .8; const run = (k) => { let d = 0; while (d < 13 && _gnlLake(x + c * k * (d + .6), y + s * k * (d + .6)) && !_ghtDeck6(x + c * k * d, y + s * k * d)) d += .5; return d; }; const p = run(1), q = run(-1); if (p + q >= 7 && (!best || p + q > best.L)) best = { k: 'under', L: p + q, a: [x - c * q, y - s * q], b: [x + c * p, y + s * p] }; if (best && best.L > 20) break; }
    if (best) return best;
  }
  const T = _vfrWorks().slice().filter(t => /^(grave|small-stone|standing-stone|ruin-wall|way-cairn|ld-cross)$/.test(t.kind) && !_lpShut(t.x, t.y)).sort((a, b) => a.id < b.id ? -1 : 1); const D6 = _m6Data(); if (T.length < 2) return null;
  for (let i = 0; i < 60; i++) { const a = T[_gdqHash(day + 'a' + i) % T.length], b = T[_gdqHash(day + 'b' + i) % T.length], L = Math.hypot(a.x - b.x, (a.y - b.y) * .8); if (L < 9 || L > 26) continue; let ok = true; for (let d = 1.5; d < L - 1.5 && ok; d += 1) { const x = a.x + (b.x - a.x) * d / L, y = a.y + (b.y - a.y) * d / L; ok = !_ghtWet(x, y) && !_lpShut(x, y) && !_m6Hit(D6, 0, x, y, .4, .3); } if (ok) return { k: 'stones', L: L - 3, a: [a.x + (b.x - a.x) * 1.5 / L, a.y + (b.y - a.y) * 1.5 / L], b: [b.x - (b.x - a.x) * 1.5 / L, b.y - (b.y - a.y) * 1.5 / L] }; } return null;
}
const _gnlLake = (x, y) => { try { const V = Vale3D; return V.land.freshDist(x, y) < -.8 && Math.abs(V.waterY(x + 1, y) - V.waterY(x - 1, y)) + Math.abs(V.waterY(x, y + 1) - V.waterY(x, y - 1)) < .06; } catch (e) { return false; } };
/** The light, now: { k: 'under' or 'stones', x, y, on } or null. Also where it is noticed, where it goes out, and what it leaves. */
function gardenNightLight() {
  const V = window.Vale3D; if (!V || !V.playing || !V.world || !V.world.items.size || gardenLayer()) return null; const N = _gnlNight(); if (!N) { _gnl.lit = false; return null; }
  if (_gnl.day !== N.d) { const t = performance.now(); if (t < (_gnl.next || 0)) return null; _gnl.next = t + 4000; const w = _gnlWay(N.d); if (w == null && _gnl.tries++ < 5) return null; _gnl.day = N.d; _gnl.way = w || null; _gnl.tries = 0; _gnl.out = 0; } const w = _gnl.way; if (!w) return null;
  // there and back, standing a little at each end
  const turn = 7, go = w.L / GNL.pace, T = 2 * (go + turn), s = N.s % T, u = s < go ? s / go : s < go + turn ? 1 : s < 2 * go + turn ? 1 - (s - go - turn) / go : 0, sw = Math.sin(N.s * .31) * .5 * Math.min(1, u * 6, (1 - u) * 6), dx = w.b[0] - w.a[0], dy = (w.b[1] - w.a[1]) * .8, l = Math.hypot(dx, dy) || 1, x = w.a[0] + (w.b[0] - w.a[0]) * u - dy / l * sw, y = w.a[1] + (w.b[1] - w.a[1]) * u + dx / l * sw / .8;
  let near = Math.hypot(x - _gw.px, (y - _gw.py) * .8); const mine = near; if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (Number.isFinite(A.x) && !A.pl) near = Math.min(near, Math.hypot(x - A.x, (y - A.y) * .8)); const t = performance.now();
  if (_gnl.out) { if (near < GNL.far) _gnl.out = Math.max(_gnl.out, t - GNL.back * 500); if (t - _gnl.out > GNL.back * 1000 && near >= GNL.far) _gnl.out = 0; else return { k: w.k, x: _gnl.at[0], y: _gnl.at[1], on: 0 }; }
  _gnl.at = [x, y]; const G = _gdfG(), said = G && G.seen; if (mine < GNL.see && _gnl.seen !== N.d && _gwInView(x, y, 0)) { _gnl.seen = N.d; _gdqSay(w.k === 'under' ? said && said['nl.under'] ? 'The light is on under the water again.' : 'There is a light on under the water. It is moving.' : said && said['nl.stones'] ? 'That lantern is out again.' : 'Somebody is out there with a lantern.', 'moon'); if (said) said['nl.' + w.k] = N.d; }
  if (near < GNL.near) { _gnl.out = t; try { gardenSfx('snuff'); } catch (e) { /* quiet */ } if (mine < GNL.near + 6) _gnlLeft(w.k, N.d); return { k: w.k, x, y, on: 0 }; } return { k: w.k, x, y, on: 1 };
}
/** It has gone out near you: what it leaves, once a night. */
function _gnlLeft(k, day) {
  const id = k === 'under' ? 'lane-glass' : 'spent-match'; if (_gdfTookToday('nightlight')) { _gdqSay('It has gone out.', 'moon'); return; }
  setTimeout(() => { try { const c = 9 + _gdqHash(day + 'c') % 6; if (!_gdfPayDay('nightlight', c, 4)) return; const had = _gdfHas(id); _gdqSay(had ? `Out, as if somebody had heard you. +${c} coins.` : k === 'under' ? `Out. Something comes up where it was. +${c} coins.` : `Out. There is something in the grass. +${c} coins.`, 'moon'); if (!had) setTimeout(() => _gdfKeep(id), 1500); _gdSave(); } catch (e) { /* nothing left */ } }, 1100);
}
Object.assign(_gsSfx, { snuff: (c, o, t) => { _gsHiss(c, o, t, { f: 1800, f2: 300, q: .6, a: .01, d: .32, peak: .07 }); _gsTone(c, o, t + .12, { f: 196, f2: 185, a: .3, d: 2.4, peak: .035 }); _gsTone(c, o, t + .12, { f: 207.7, f2: 196, a: .5, d: 2.2, peak: .022 }); } });
