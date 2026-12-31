/* ============================================================
   LOST UP HIGH. Things that went up and never came down: a ball, a
   kite, somebody's boot. A few lie about on the roofs, walls and
   ledges every day, in other places the next; you see one turning
   and glinting from the ground, and climbing up fetches it. A few
   coins each, and the first of each kind is a keepsake with its
   story (the same shelf and the same honest ledger as the finds
   underneath: 94-garden-zz-8depth-6finds.js). Any thing tall and
   flat enough can hold one: they are chosen from the shapes of
   things (V.topOf), never by name, and are the same on every
   screen. src/vale3d/87-aloft.js draws them.
   ============================================================ */
const GAL_KEEP = Object.freeze([
  { id: 'lost-shuttlecock', name: 'A shuttlecock', c: '#f2ece0', kind: 'alshuttle', story: ['Real goose feathers, bound on with thread. Somebody hit it too well and went in for their tea.'] },
  { id: 'lost-ball', name: 'A cricket ball', c: '#a03428', kind: 'alball', story: ['Six and out. The stitching has gone green, so the game must have ended a good while ago.', 'Nobody ever wrote down the score.'] },
  { id: 'paper-kite', name: 'A paper kite', c: '#c8783a', kind: 'alkite', story: ['Brown paper, two canes and a tail of rag bows. It flew very well, once.'] },
  { id: 'one-boot', name: 'One good boot', c: '#6a4630', kind: 'alboot', story: ['A left boot, hardly worn. Nobody in the vale admits to throwing it.', 'Nobody has asked for it back, either, which you find more interesting.'] },
  { id: 'jackdaw-spoon', name: 'A jackdaw’s spoon', c: '#c4ccd2', kind: 'alspoon', story: ['A silver teaspoon with somebody’s initials on it, hidden under a ridge tile with great care.', 'A jackdaw thought it was the best thing in the world. You can see the bird’s point.'] },
  { id: 'paper-dart', name: 'A folded letter', c: '#efe4c8', kind: 'aldart', story: ['A letter folded into a dart and thrown from an upstairs window. Unfolded, it says only: “Tonight, by the water. Burn this.”', 'Nobody burnt it.'] },
  { id: 'gilt-feather', name: 'A gilt feather', c: '#d8a83a', kind: 'alfeather', story: ['A tin feather, gilded on one side: off a weathercock that lost an argument with the wind.'] },
]);
const _gal = { list: [], at: null, t: 0, day: '', spots: new Map() };
for (const k of GAL_KEEP) { GDF_KEEP_ROW.set(k.id, k); try { if (!GL_KEEPSAKE.has(k.id)) GL_KEEPSAKE.set(k.id, Object.freeze({ id: k.id, name: k.name, c: k.c, kind: k.kind, hint: 'Lost up high. Look for something turning on a roof, and climb up to it.', museum: true, depth: true })); } catch (e) { /* the shelf without it */ } }
Object.assign(_GDF_SHAPES, {
  alshuttle(c) { const A = GART; return A.P(A.dk(c, 0.18), 'M-4.6 -10.4L4.6 -10.4L1.7 -3L-1.7 -3z') + A.S(A.dk(c, 0.4), 0.5, 'M-3 -10.4L-1 -3M0 -10.4V-3M3 -10.4L1 -3M-3.6 -7.6H3.6') + A.P('#c89a62', 'M-2 -3.2H2V-1.8C2 0.4 -2 0.4 -2 -1.8z') + _glShine(-0.8, -1.6, 0.5, 0.6, 0.5); },
  alball(c) { const A = GART; return A.P(A.dk(c, 0.35), A.circ(0.2, -4.3, 4.5)) + A.P(c, A.circ(0, -4.7, 4.3)) + A.S('#f0e4cc', 0.6, 'M-3.4 -7.2Q0 -4.4 3.6 -7') + A.S('#f0e4cc', 0.4, 'M-3.8 -6.2Q0 -3.4 4 -6') + _glShine(-1.8, -6.6, 1, 0.8, 0.5); },
  alkite(c) { const A = GART; return A.P(A.dk(c, 0.2), 'M0 -14L5 -8.6L0 -1L-5 -8.6z') + A.P(c, 'M0 -14L5 -8.6L0 -8.6z') + A.P(A.lt(c, 0.3), 'M0 -14L-5 -8.6L0 -8.6z') + A.S('#5a4228', 0.6, 'M0 -14V-1M-5 -8.6H5') + A.S('#3f6a80', 0.8, 'M0 -1Q2.6 0.4 5 -0.8T8.4 -0.4'); },
  alboot(c) { const A = GART; return A.P(A.dk(c, 0.45), 'M-3.6 -0.2H6.6V0.6H-3.6z') + A.P(c, 'M-3.6 -11H1.4V-5.2C3 -4.6 6.4 -4.4 6.4 -1.6V-0.2H-3.6z') + A.P(A.lt(c, 0.2), 'M-3.6 -11H-1.8V-0.6H-3.6z', 0.5) + A.S(A.dk(c, 0.5), 0.6, 'M-0.4 -8.8L1.6 -8.2M-0.4 -7L1.8 -6.4M0 -5.4L2.6 -4.6'); },
  alspoon(c) { const A = GART; return A.S(A.dk(c, 0.3), 1.8, 'M-5.4 -1L2.6 -7.4') + A.S(c, 1.1, 'M-5.4 -1.4L2.6 -7.8') + A.P(A.dk(c, 0.2), A.ell(4.4, -9, 2.9, 2.1)) + A.P(c, A.ell(4.2, -9.4, 2.6, 1.8)) + _glShine(3.4, -9.9, 1, 0.5, 0.7); },
  aldart(c) { const A = GART; return A.P(A.dk(c, 0.22), 'M-7 -5.8L7 -9L-1 -1.6z') + A.P(c, 'M-7 -5.8L7 -9L-2.4 -4.4z') + A.P(A.dk(c, 0.4), 'M-2.4 -4.4L7 -9L-1 -1.6z', 0.6); },
  alfeather(c) { const A = GART; return A.P(A.dk(c, 0.3), 'M-5.4 -0.4C-6 -6 -1 -11.4 5.8 -11.6C5.4 -5.4 1 -0.6 -5.4 -0.4z') + A.P(c, 'M-5.4 -0.8C-5.6 -6 -1 -11 5.4 -11.4C3.4 -7.4 -0.4 -3.4 -5.4 -0.8z') + A.S(A.dk(c, 0.5), 0.5, 'M-6.4 0.4L4.6 -10.6M-2.6 -3.4L-3 -6.4M0 -6L-0.2 -9') + _glShine(0.6, -8.6, 0.8, 0.5, 0.6); },
});
/** Where on a thing something could lie: the flat places at least a storey up that feet can reach, or null. The same on every screen. */
function _galSpot(it, day) {
  const k = it.key + '|' + day + '|' + it.sig; if (_gal.spots.has(k)) return _gal.spots.get(k); if (_gal.spots.size > 400) _gal.spots.clear();
  const b = it.box, L = [], V = window.Vale3D; for (let z = b.min.z + .2; z < b.max.z; z += .35) for (let x = b.min.x + .2; x < b.max.x; x += .35) { const y = z / .8, F = V.footing(x, y); if (!F || F.thin) continue; const up = F.h - V.height(x, y); if (up >= 1.3 && up <= 6.5) L.push([x, y, F.h]); }
  let out = null; const h = _gdqHash(k); for (let i = 0; i < 6 && L.length > 5 && !out; i++) { const [x, y, z] = L[(h + i * 7919) % L.length]; if (_galWayUp(x, y)) out = { x, y, h: z }; } _gal.spots.set(k, out); return out;
}
/** Can you come to it: from the ground, up a side, and along? */
function _galWayUp(x, y) {
  const q = .22, seen = new Set(), key = (i, j) => i + ',' + j, Q = [[0, 0]], F0 = _tpFoot(x, y); if (!F0) return false; const H = new Map([[key(0, 0), F0.h]]); let n = 0;
  while (Q.length && n++ < 500) { const [i, j] = Q.shift(), h = H.get(key(i, j)); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + c); if (seen.has(k)) continue; seen.add(k); const X = x + (i + a) * q, Y = y + (j + c) * q / .8, F = _tpFoot(X, Y); if (F) { if (Math.abs(F.h - h) < TOPS.stepUp * 1.5) { H.set(k, F.h); Q.push([i + a, j + c]); } continue; } if (h - _lpH(X, Y, 0) <= TOPS.high - .1) for (const d of [.1, .4, .8]) if (_gwFree(X + a * d, Y + c * d / .8)) return true; } }
  return false;
}
/** What lies up high near you today: [{ key, id, x, y, h }]. Looked up again as you go, one new thing at a time. */
function gardenAloft(now) {
  const V = window.Vale3D; if (!V || !V.footing || !V.world || gardenLayer()) return []; const day = _gdfToday(), px = _gw.px, py = _gw.py;
  if (_gal.day === day && _gal.at && now - _gal.t < .7) return _gal.list; if (_gal.day !== day) { _gal.spots.clear(); _gal.day = day; } _gal.t = now; _gal.at = [px, py]; const out = []; let fresh = 0;
  for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || !/^(prop|map)$/.test(it.kind) || b.max.y - b.min.y < 1.6 || (b.max.x - b.min.x) * (b.max.z - b.min.z) < 1.6 || b.min.x > px + 24 || b.max.x < px - 24 || b.min.z > py * .8 + 22 || b.max.z < py * .8 - 26 || _gdqDay01('aloft|' + it.key) > .28 || _gdfTookToday('aloft.' + it.key)) continue; if (!_gal.spots.has(it.key + '|' + day + '|' + it.sig) && fresh++) continue; const s = _galSpot(it, day); if (s) out.push({ key: it.key, id: GAL_KEEP[_gdqHash(day + it.key) % GAL_KEEP.length].id, x: s.x, y: s.y, h: s.h }); }
  if (V.roofsAbout && V.roofSpot) for (const q of V.roofsAbout(px, py * .8, 26)) { const key = 'roof:' + q.id; if (_gdqDay01('aloft|' + key) > .13 || _gdfTookToday('aloft.' + key)) continue; const s = V.roofSpot(q, _gdqDay01('at|' + key + day)); if (!s || !V.climbWays(s.x, s.z, 9).length) continue; const row = GAL_KEEP[_gdqHash(key + day) % GAL_KEEP.length]; out.push({ key, id: row.id, x: s.x, y: s.z / .8, h: s.h }); }   // (and on the ridges of the city, where a drainpipe is by)
  return _gal.list = out;
}
/** Yours: true when you came up to it and it is taken. */
function gardenAloftTry(P) {
  const d = Math.hypot(P.x - _gw.px, (P.y - _gw.py) * .8); if (!_tops.on) { if (d < 5.5 && _galMayHint() && gardenAfoot() && P.h - _lpH(_gw.px, _gw.py, 0) > 1.4 && _clNearWall()) _galHint(); return false; } if (d > .55 || Math.abs(_tops.g - P.h) > 1) return false;
  const c = 5 + _gdqHash(_gdfToday() + P.key + 'c') % 6; if (!_gdfPayDay('aloft.' + P.key, c, 2)) return false;
  _gal.list = _gal.list.filter(q => q !== P); const row = GDF_KEEP_ROW.get(P.id), had = _gdfHas(P.id); _gdqSay((had ? 'Another ' + row.name.replace(/^(An?|One|The) /, '').toLowerCase() : row.name) + `, lost up here. +${c} coins.`, 'sparkles'); _gdfKeep(P.id); if (had) try { gardenCatchMoment('keep', P.id, { isNew: false, own: true }); } catch (e) { /* only a moment */ } try { _gdSave(); gardenSfx('sparkle'); } catch (e) { /* quiet */ } return true;
}
/** Your feet are on the ground, and a wall that can be climbed is within a few steps: only then is it true. */
function _clNearWall() { if (!_clFree()) return false; const x = _gw.px, y = _gw.py, g = _lpH(x, y, 0); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = _clAhead(x, y, g + .9, Math.cos(a), Math.sin(a), 3.5); if (q && _clHolds(q) && _clWay(q, g)) return true; } return false; }
/** (whether it could be said at all is asked first, and the wall looked for three times in two seconds: the look costs much) */
function _galMayHint() { const g = _gdfG(), t = performance.now(); if (!g || !g.seen || g.seen['al.hint'] || _gal.said && t - _gal.said < 90000 || t - (_gal.asked || 0) < 600) return false; _gal.asked = t; return true; }
/** Once or twice in your life: how to get up there. */
function _galHint() { const g = _gdfG(), t = performance.now(); if (!g || !g.seen || typeof gardenLayer === 'function' && gardenLayer() === 1 || g.seen['al.hint'] || _gal.said && t - _gal.said < 90000) return; if (_gal.said) g.seen['al.hint'] = _gdfToday(); _gal.said = t; _gdqSay('Something is lying up there. Stand before the wall and press Space to climb it.', 'arrow-up'); }
