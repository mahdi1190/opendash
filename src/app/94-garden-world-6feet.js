/* ============================================================
   YOUR OWN FEET, out of doors. What stops them is what you see: the models themselves (V.solid.touch, src/vale3d/84aa-touch.js), the ground's own edges with no building on it (GardenFeet7.land,
   tools/make-feet-v7.mjs), land that is still shut, and the inside of a house. Under a third of a metre you step over a thing, over your head you pass under it.
   The folk, pets, routes and a page without the 3D go by the map's list (94-garden-world-1map6.js), and so do you wherever a shape is not known yet.
     gardenFeetOn()               are the real shapes in use where you are?
     gardenFeetFree(x, y, m)      may your feet be here (cells)? m: with that much room to spare (less than 0: that much may overlap)
     gardenFeetMove(dx, dy)       your own step in cells, along whatever is in the way: moved or not; null: not known here, go by the map
     gardenFeetOut(dt)            standing inside something: a little of the way out. True while you are being taken
     gardenPushing()              { x, y (where you touch it, cells), nx, nz (the way out of it, units), it (what it is, or null for the ground), t (how long, seconds) } or null
   ============================================================ */
const WF = Object.freeze({ r: .15, land: .144, sub: .07, step: .34, core: .28, tread: .4, fall: 1.2 });
const _wf = { D: null, L: null, full: null, push: null, now: 0, cores: { of: null, n: -1, last: null, at: new Map() }, by: { n: -1, t: -9, at: new Map() }, out: null, decks: { x: 1e9, y: 0, t: 0, L: [] }, round: null, rounded: null, went: { gx: 0, gz: 0, ux: 0, uz: 0, at: -9, shut: false }, got: { d: 9, nx: 0, nz: 0, x: 0, z: 0, it: null } };
function gardenFeetOn() {
  if (!GARDEN_MAP6 || _m6.pl || _gw.px >= GARDEN_WORLD.roomX - 1 || !window.GardenVale3D || !GardenVale3D.on()) return false; const V = window.Vale3D, S = V && V.solid; return !!(S && S.touch && V.playing && V.world.items.size && _gw.grid && !_gw.grid.liquid);
}
/* ---------- the ground ---------- */
/** What the ground lets through where a building hides it: added to the map's own field. */
function _wfMore() { if (_wf.D) return _wf.D; let D = null; try { D = window.GardenFeet7 && GardenFeet7.land ? gardenIslandUnpack(GardenFeet7.land, M6_N * M6_N) : null; } catch (e) { D = null; } return (_wf.D = D || new Uint8Array(M6_N * M6_N)); }
/** How far inside the edge of the ground (cells), as _m6Sdf, with no building in it. */
function _wfGround(x, y) {
  const L = _m6Data(), F = L.sdf[0], D = _wfMore(); if (_wf.L !== L) { _wf.L = L; _wf.full = typeof _fos !== 'undefined' && _fos.L === L && _fos.full || L.full.slice(); } const O = _wf.full; let u = x * 2 - .5, v = y * 2 - .5; if (u < 0 || v < 0 || u >= M6_N - 1 || v >= M6_N - 1) return -1;
  const i = u | 0, j = v | 0, k = j * M6_N + i; u -= i; v -= j; const at = n => (F[n] === O[n] ? F[n] + D[n] : F[n]); return ((at(k) * (1 - u) + at(k + 1) * u) * (1 - v) + (at(k + M6_N) * (1 - u) + at(k + M6_N + 1) * u) * v - 128) / 60;
}
/** The same for good, whatever has been put up since: the stone of the cliffs keeps clear of it (V.cliffRoom, src/vale3d/32-cliff.js), alike for everybody. */
function _wfEver(x, y) {
  const F = _m6Data().full, D = window.GardenFeet7 ? _wfMore() : null, u = x * 2 - .5, v = y * 2 - .5; if (u < 0 || v < 0 || u >= M6_N - 1 || v >= M6_N - 1) return -1;
  const i = u | 0, j = v | 0, k = j * M6_N + i, a = u - i, b = v - j, at = n => F[n] + (D ? D[n] : 0); return ((at(k) * (1 - a) + at(k + 1) * a) * (1 - b) + (at(k + M6_N) * (1 - a) + at(k + M6_N + 1) * a) * b - 128) / 60;
}
/** Land you may not set foot on yet. */
function _wfShut(x, y, r) { const h = _gw.grid && _gw.grid.hard, W = GARDEN_WORLD; if (!h) return false; for (let cy = Math.floor(y - r); cy <= Math.floor(y + r); cy++) for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++) if (cx < 0 || cy < 0 || cx >= W.cols || cy >= W.rows || h[cy * W.cols + cx] === 1) return true; return false; }
function _wfLand(x, y, m) { const need = WF.land + (m || 0); return (_wfGround(x, y) >= need || _m6OnPier(x, y, GW_FOOT.x, GW_FOOT.y) || _m6OnIce(_m6Data(), x, y, GW_FOOT.x, GW_FOOT.y)) && !_wfShut(x, y, GW_FOOT.y) && gardenWonderWalkFine(x, y, GW_FOOT.y); }
/* ---------- the inside of a house: walls are thin, and nobody walks through a doorway into an empty shell ---------- */
function _wfCores() {
  const C = _wf.cores, T = window.Vale3D.cityTown, Q = T ? T.lots : null; if (!Q) return C.at; if (C.of === Q && C.n === Q.length && C.last === Q[Q.length - 1]) return C.at; C.of = Q; C.n = Q.length; C.last = Q[Q.length - 1]; C.at = new Map(); const CT = Vale3D.cityMake;
  for (const q of Q) { const P = CT.grow(q.Q, q.Q.map((_, e) => (q.kind[e] === 'party' ? .02 : -WF.core) - (e === 0 && q.arc ? q.arc.d : 0))), L = []; if (q.pass && P.length === 4) { const l = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 1, w = (q.pass.w / 2 + .3) / l, cut = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], a = Math.max(0, q.pass.u - w), b = Math.min(1, q.pass.u + w); if (a > .05) L.push([P[0], cut(P[0], P[1], a), cut(P[3], P[2], a), P[3]]); if (b < .95) L.push([cut(P[0], P[1], b), P[1], P[2], cut(P[3], P[2], b)]); } else L.push(P);
    for (const p of L) { const X = p.map(v => v[0]), Z = p.map(v => v[1]), o = { p, it: { key: 'lot:' + q.id, kind: 'house', lot: q } }; for (let j = Math.floor((Math.min(...Z) - .3) / 2); j <= Math.floor((Math.max(...Z) + .3) / 2); j++) for (let i = Math.floor((Math.min(...X) - .3) / 2); i <= Math.floor((Math.max(...X) + .3) / 2); i++) { const k = i * 4096 + j; (C.at.get(k) || C.at.set(k, []).get(k)).push(o); } } }
  return C.at;
}
/** The nearest thing within r of a closed outline: distance (under 0 inside it) and the way out. */
function _wfPoly(P, x, z, r, G, it, more) {
  let on = false, bd = 1e9, bx = 0, bz = 0; for (let i = 0, n = P.length, j = n - 1; i < n; j = i++) { const a = P[j], b = P[i], ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l)), px = a[0] + ex * t, pz = a[1] + ez * t, d = (x - px) ** 2 + (z - pz) ** 2; if (d < bd) { bd = d; bx = px; bz = pz; } if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) on = !on; }
  const d = Math.sqrt(bd), S = on ? -d : d, D = S - (more || 0); if (D >= r || D >= G.d) return; G.d = D; G.x = bx; G.z = bz; G.nx = d > 1e-6 ? (x - bx) / S : 1; G.nz = d > 1e-6 ? (z - bz) / S : 0; G.it = it;
}
function _wfBox(b, x, z, r, G, it) {
  const dx = x - b.x, dz = z - b.z; if (b.round) { const l = Math.hypot(dx, dz) || 1e-6, R = Math.max(b.hx, b.hz), d = l - R; if (d < r && d < G.d) { G.d = d; G.nx = dx / l; G.nz = dz / l; G.x = b.x + G.nx * R; G.z = b.z + G.nz * R; G.it = it; } return; }
  const u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c, ou = Math.abs(u) - b.hx, ov = Math.abs(v) - b.hz; let nu, nv, d; if (ou > 0 && ov > 0) { d = Math.hypot(ou, ov); nu = ou / d * Math.sign(u); nv = ov / d * Math.sign(v); } else if (ou > ov) { d = ou; nu = Math.sign(u) || 1; nv = 0; } else { d = ov; nu = 0; nv = Math.sign(v) || 1; }
  if (d >= r || d >= G.d) return; G.d = d; G.nx = nu * b.c + nv * b.s; G.nz = -nu * b.s + nv * b.c; G.x = x - G.nx * d; G.z = z - G.nz * d; G.it = it;
}
/* ---------- the map's own list, for what has no hard shape of its own (a hedge, a bush) or is not standing yet (never the walls measured for the folk, walls-v7.json, nor a box marked shape, put there for the folk: here the models themselves are asked) ---------- */
/** What stands in the 3D world by the spot it stands on: which rows of the list have a model there. */
function _wfStands() { const V = window.Vale3D, B = _wf.by, n = V.world.items.size; if (B.n === n && V.t - B.t < 1 && V.t >= B.t) return B.at; B.n = n; B.t = V.t; B.at.clear(); for (const it of V.world.items.values()) if (it.node && it.sig !== 'far') { const k = Math.floor(it.x) * 4096 + Math.floor(it.y * .8); (B.at.get(k) || B.at.set(k, []).get(k)).push(it); } return B.at; }
function _wfSeen(b) {
  const V = window.Vale3D, at = _wfStands(); if (b.sawAt === at && V.t - b.sawT < 1 && V.t >= b.sawT) return b.saw; b.sawAt = at; b.sawT = V.t; b.saw = false; if (/^tree-(?!grate)|^great-oak|^big-trunk/.test(b.kind)) { for (const s of V.forest ? V.forest.sites : []) if (!s.q.o.low && Math.abs(s.x - b.x) < .5 && Math.abs(s.z - b.z) < .5) { b.saw = !!(s.on && s.q.ready); break; } return b.saw; }
  const R = Math.ceil(Math.max(b.hx, b.hz)) + 1; for (let j = Math.floor(b.z) - R; j <= Math.floor(b.z) + R; j++) for (let i = Math.floor(b.x) - R; i <= Math.floor(b.x) + R; i++) for (const it of at.get(i * 4096 + j) || []) if ((b.id ? it.id === b.id : it.model === b.kind && Math.hypot(it.x - b.x, it.y * .8 - b.z) < Math.max(b.hx, b.hz) + .4) && !V.soft(it)) return (b.saw = true); return false;
}
/** On a landmark's upper floor or its stair: you do not walk off the open side of it (Space, or over the brink of it hand by hand, 94-garden-zz-7climb.js). */
function _wfHigh(x, z, h) { const V = window.Vale3D, q = V.markStep ? V.markStep(x, z, h) : null; return q != null && Math.abs(q - h) < .3; }
/** On a landmark's stair, or at its foot. */
function _wfStair(x, z, h) { const V = window.Vale3D; return !!(V.markStair && V.markStair(x, z, h)); }
function _wfNear(x, z, h, r) {
  const G = _wf.got, W = GARDEN_WORLD, y = z / .8; G.d = 9; G.it = null; const S = window.Vale3D.solid, t = S.touch(x, z, h + (_wfStair(x, z, h) ? WF.tread : 0), r); const all = !S.sure; /* (something here is not sorted yet: what is known, and every box of the list with it, so nothing is ever open for a moment) */ if (t) { G.d = t.d; G.nx = t.nx; G.nz = t.nz; G.x = t.x; G.z = t.z; G.it = t.it; }
  for (const o of _wfCores().get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || []) _wfPoly(o.p, x, z, r, G, o.it, all ? WF.core : 0);   /* (a front that is not sorted yet: the whole outline of the house) */
  const l = _m6Data().at[0][Math.floor(y) * W.cols + Math.floor(x)]; if (l) for (const b of l) if (all || b.kind !== 'wall-drawn' && !b.shape && !_wfSeen(b)) _wfBox(b, x, z, r, G, b.it9 || (b.it9 = { key: 'body:' + (b.id || b.kind), kind: b.kind, model: b.kind, body: b }));
  const O = _gw.solids; if (O && O.list.length) { const ix = O.ixN === O.at.size ? O.ix : _gwSolidIx(O), cx = Math.floor(x), cy = Math.floor(y); for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) for (const q of ix[j * W.cols + i] || []) { if (!q.trunk9) { const tree = /^tree trunk/.test(q.src || ''); q.trunk9 = { on: tree, b: { x: (q.x0 + q.x1) / 2, z: (q.y0 + q.y1) * .4, hx: Math.min(q.x1 - q.x0, .5) / 2, hz: 0, round: true }, it: { key: 'own:' + (q.src || ''), kind: 'tree' } }; } if (q.trunk9.on) _wfBox(q.trunk9.b, x, z, r, G, q.trunk9.it); } }   /* (what you have placed stops you by its own model; a tree you planted by its trunk) */
  return G;
}
/** How high the feet stand at (x, y), or are about to: the ground, or a deck that begins within a foot of here and lifts you on to it. */
const _wfRing = [[.2, 0], [.14, .14], [0, .2], [-.14, .14], [-.2, 0], [-.14, -.14], [0, -.2], [.14, -.14]];
function _wfDecks(x, y) { const V = window.Vale3D, D = _wf.decks; if (Math.abs(x - D.x) > 2 || Math.abs(y - D.y) > 2 || V.t - D.t > .5 || V.t < D.t) { D.x = x; D.y = y; D.t = V.t; D.L = V.decks.filter(d => x > d.x - 2.4 && x < d.x + d.w + 2.4 && y > d.y - 2.4 && y < d.y + d.h + 2.4); } return D.L; }
const _wfTops = new Float64Array(8);
function _wfFloor(x, y) { const h = window.Vale3D.stand(x, y, 0); let m = h, n = 0; for (const d of _wfDecks(x, y)) if (x > d.x - .2 && x < d.x + d.w + .2 && y > d.y - .25 && y < d.y + d.h + .25) for (let i = 0; i < 8; i++) { const X = x + _wfRing[i][0], Y = y + _wfRing[i][1] / .8; if (X < d.x || Y < d.y || X > d.x + d.w || Y > d.y + d.h) continue; const q = d.top(X, Y); if (q > m && q < h + .8) m = q; if (q > h + .3) { if (!n++) _wfTops.fill(-99); if (q > _wfTops[i]) _wfTops[i] = q; } }
  if (n > 1) for (let i = 0; i < 4; i++) { const a = _wfTops[i], b = _wfTops[i + 4]; if (a > -90 && b > -90 && Math.abs(a - b) < .3) m = Math.max(m, Math.min(a, b)); }   /* (a crack between two decks, narrower than a foot is long: the foot goes over it) */
  return m === m && m != null ? m : 0; }
/** From h up to k in one step: is that more than a step? The edge of a quay, a platform or a terrace and the side of a bridge stop you alike: you get up at their steps or their ends, or you hop or climb. (Only at the very end of a bridge, walking along it, a sill is let pass.) */
function _wfSide(x, y, h, k, ux, uz) { if (!(k - h > WF.step)) return false; for (const d of _wfDecks(x, y)) { if (!d.along || k - h > .6 || Math.abs(d.along[0] * ux + d.along[1] * uz) < .7) continue; for (const [a, b] of _wfRing) { const X = x + a, Y = y + b / .8; if (X < d.x || Y < d.y || X > d.x + d.w || Y > d.y + d.h) continue; if (Math.abs(d.top(X, Y) - k) < .01) return false; } } return true; }
function gardenFeetFree(x, y, m) { if (!gardenFeetOn()) return _gwFree0(x, y, m); const G = _wfNear(x, y * .8, _wfFloor(x, y), WF.r + (m || 0)); if (!G) return _gwFree0(x, y, m); return G.d > 8 && _wfLand(x, y, m) && !(typeof gardenBeastBlocks === 'function' && gardenBeastBlocks(x, y)); }
/** Just over the edge of a pier: the way back on to it. */
const _wfpv = { x: 0, z: 0 };
function _wfPier(x, y) { let bd = .3, hit = null; for (const p of _gardenPierDecksNow()) { const X = Math.max(p.x + GW_FOOT.x, Math.min(p.x + p.w - GW_FOOT.x, x)) - x, Z = (Math.max(p.y - .4 + GW_FOOT.y, Math.min(p.y + p.h - GW_FOOT.y, y)) - y) * .8, d = Math.hypot(X, Z); if (d > 0 && d < bd) { bd = d; _wfpv.x = X; _wfpv.z = Z; hit = _wfpv; } } return hit; }
/* ---------- the step ---------- */
/** Out of whatever (x, z) overlaps, the nearest first: where that leaves you, or null when it cannot be done. */
const _wfMet = Object.assign([], { n: 0 }); /* (the ways out of all that this step touched) */
const _wfHere = { x: 0, z: 0, n: 0, k: 0, cx: 0, cz: 0, nx: 0, nz: 0, it: null, land: false };
function _wfClear(x, z, h, ux, uz, r) {
  const p = _wfHere; p.n = 0; p.k = 0; p.it = null; p.land = false; const met = (nx, nz, X, Z, it, land) => { const k = -(ux * nx + uz * nz); if (k > p.k) { p.k = k; p.cx = X; p.cz = Z; p.nx = nx; p.nz = nz; p.it = it; p.land = land; } p.n++; for (let i = 0; i < _wfMet.n; i++) if (_wfMet[i][0] * nx + _wfMet[i][1] * nz > .8) return; if (_wfMet.n < 4) _wfMet[_wfMet.n++] = [nx, nz]; };
  for (let i = 0; i < 7; i++) {
    let ok = true; const G = _wfNear(x, z, h, r); if (!G) return null; if (G.d < r - 1e-4) { ok = false; const d = r - G.d + 2e-4; met(G.nx, G.nz, G.x, G.z, G.it, false); x += G.nx * d; z += G.nz * d; }
    const y = z / .8, g = _wfGround(x, y); if (g < WF.land && !_m6OnPier(x, y, GW_FOOT.x, GW_FOOT.y) && !_m6OnIce(_m6Data(), x, y, GW_FOOT.x, GW_FOOT.y)) { const E = .04, a = _wfGround(x + E, y) - _wfGround(x - E, y), b = (_wfGround(x, y + E) - _wfGround(x, y - E)) / .8, l = Math.hypot(a, b); const q = _wfPier(x, y); if (q) { ok = false; const l = Math.hypot(q.x, q.z), nx = q.x / l, nz = q.z / l; met(nx, nz, x - nx * r, z - nz * r, null, true); x += q.x * 1.0001; z += q.z * 1.0001; } else if (l > 1e-5) { ok = false; const nx = a / l, nz = b / l, d = Math.min(.2, (WF.land - g + .002) / (l / (2 * E))); met(nx, nz, x - nx * r, z - nz * r, null, true); x += nx * d; z += nz * d; } }
    if (ok) break; if (i === 6) return null;
  }
  p.x = x; p.z = z; return p;
}
function _wfSay(p, dt) { const o = _wf.push, now = performance.now(); if (!p || !(p.k > .3)) { return; } const same = o && now - o.at < 180 && (o.nx * p.nx + o.nz * p.nz > .5 || o.it && o.it === p.it); _wf.push = { x: p.cx, y: p.cz / .8, nx: p.nx, nz: p.nz, it: p.it, t: same ? o.t + dt : 0, at: now }; }
function gardenPushing() { const o = _wf.push; return o && performance.now() - o.at < 120 ? o : null; }
/** Caught in the nook beside a doorstep, a bay or a pillar, or against the side of a doorway, while you walk along a front: out of it as far as a doorway is deep, and on. The way that needs, or null in a corner that is one. */
const _wfWays = [], _wfFelt = { x: 0, z: 0, at: -9e9 };
function _wfRound(x, z, ux, uz) {
  if (_m6.aim) return null;   /* (pressed squarely at a door: in there, not round it) */ const N = _wfMet, h = _wfFloor(x, z / .8), up = (X, Z) => _wfFloor(X, Z / .8) - h > WF.step, W = _wfWays; W.length = 0;   /* (round a corner, never up on to what the corner is of) */
  if (N.n < 2) { const now = performance.now(), Q = _wfFelt; if (now - Q.at < 300 && Math.hypot(x - Q.x, z - Q.z) < .05) return null; Q.x = x; Q.z = z; Q.at = now; for (let i = 0; i < 8; i++) _wfClear(x + Math.cos(i * Math.PI / 4) * .12, z + Math.sin(i * Math.PI / 4) * .12, h, 0, 0, WF.r); }   /* (held by a slanting frame alone: feel for what else is close about you) */
  for (let i = 0; i < N.n; i++) for (let j = 0; j < N.n; j++) { if (i === j) continue; const A = N[i], B = N[j], s = A[0] * -B[1] + A[1] * B[0] < 0 ? -1 : 1; const p = A[0] + B[0] * .4, q = A[1] + B[1] * .4, l = Math.hypot(p, q) || 1; W.push([A[0], A[1], B], [-B[1] * s, B[0] * s, B], [p / l, q / l, B]); }   /* (straight away from the one, along the other's own face, or a little off it: a frame may slant either way) */
  for (const far of [1, 0]) {   /* (first a way that leads right past it, the shortest one; else one that leads on a little) */
    let best = null; for (const [ax, az, B] of W) {
      const k = ux * ax + uz * az, gx = ux - k * ax, gz = uz - k * az, l = Math.hypot(gx, gz); if (l < .4 || k > .3 || (gx * B[0] + gz * B[1]) / l > -.5) continue; const on = (X, Z, e) => gardenFeetFree(X + gx / l * e, (Z + gz / l * e) / .8, -.005) && !up(X + gx / l * e, Z + gz / l * e);
      for (let d = .07; d <= (best ? best.out - .1 : far ? 1.05 : .5); d += .07) { const X = x + ax * d, Z = z + az * d; if (!gardenFeetFree(X, Z / .8, -.01) || up(X, Z)) break; if (on(X, Z, .1) && on(X, Z, .22) && (!far || on(X, Z, .36) && on(X, Z, .5))) { best = { ax, az, gx: gx / l, gz: gz / l, ux, uz, out: d + .07, on: far ? .4 : .24 }; break; } }
    }
    if (best) return best;
  }
  return null;
}
/** Held at the end of a bench or a trough by a slide that goes to and fro: is it past it within half a step to one side? The nearer side, or null (a corner that is one). */
function _wfPast(x, z, ux, uz) {
  const h = _wfFloor(x, z / .8), fine = (X, Z) => gardenFeetFree(X, Z / .8, -.005) && _wfFloor(X, Z / .8) - h <= WF.step, shut = [false, false];
  for (let d = .05; d <= .45; d += .05) for (const i of [0, 1]) { const a = i ? uz : -uz, b = i ? -ux : ux, X = x + a * d, Z = z + b * d; if (shut[i] || (shut[i] = !fine(X, Z))) continue; if ([.1, .22, .4].every(k => fine(X + ux * k, Z + uz * k))) return { ax: a, az: b, gx: ux, gz: uz, ux, uz, out: d + .05, on: .3 }; }
  return null;
}
function gardenFeetMove(dx, dy) {
  if (!gardenFeetOn()) return null; const x0 = _gw.px, z0 = _gw.py * .8, dz = dy * .8, L = Math.hypot(dx, dz); if (!(L > 1e-7)) return false; const ux = dx / L, uz = dz / L, n = Math.max(1, Math.ceil(L / WF.sub)), now = performance.now(), dt = Math.min(.1, (now - _wf.now) / 1000); _wf.now = now; let x = x0, z = z0, hit = null; _wfMet.n = 0;
  if (!_wfNear(x, z, _wfFloor(x, z / .8), WF.r)) return null;
  const O = _wf.round; if (O) { if (now - O.at > 250 || O.ux * ux + O.uz * uz < .95) _wf.round = _wf.rounded = null; else if (O.out < -.1 || O.on < 0) _wf.round = null; else { O.at = now; for (const [a, b, w] of [[O.gx, O.gz, 'on'], [O.ax, O.az, 'out']]) { const X = x + a * L, Z = z + b * L; if (!gardenFeetFree(X, Z / .8, -.01) || _wfSide(X, Z / .8, _wfFloor(x, z / .8), _wfFloor(X, Z / .8), a, b)) continue; O[w] -= L; _gw.px = X; _gw.py = Z / .8; _gw.lastStep = null; return true; } _wf.round = null; } }
  for (let i = 0; i < n; i++) {
    const h = _wfFloor(x, z / .8), was = _wfNear(x, z, h, WF.r) ? _wf.got.d : 9, sx = dx / n, sz = dz / n, alive = (X, Z) => typeof gardenBeastBlocks === 'function' && gardenBeastBlocks(X, Z / .8) || typeof gardenFolkBlocks === 'function' && gardenFolkBlocks(X, Z / .8), ok = (X, Z) => _wfLand(X, Z / .8, -.004) && !alive(X, Z); let to = null;
    for (const [a, b] of [[sx, sz], [sx, 0], [0, sz]]) { if (!a && !b) continue; const p = _wfClear(x + a, z + b, h, ux, uz, WF.r); if (p && p.k > (hit ? hit.k : 0)) hit = { k: p.k, cx: p.cx, cz: p.cz, nx: p.nx, nz: p.nz, it: p.it }; if (p && ok(p.x, p.z)) { const X = p.x, Z = p.z, k = _wfFloor(X, Z / .8); if (_wfSide(X, Z / .8, h, k, ux, uz) || h - k > WF.fall && _wfHigh(x, z, h)) { if (!hit) hit = { k: .9, cx: x + ux * WF.r, cz: z + uz * WF.r, nx: -ux, nz: -uz, it: null }; continue; } if (Math.abs(k - h) < .02 || _wfNear(X, Z, k, WF.r) && (_wf.got.d > WF.r - .012 || _wf.got.d > was)) { to = [X, Z]; break; } } if (!hit) hit = { k: .9, cx: x + ux * WF.r, cz: z + uz * WF.r, nx: -ux, nz: -uz, it: null }; }
    if (alive(x + sx, z + sz)) { /* (an animal or somebody stands there: round them, on the side that turns you least, and on that side to the end) */
      const S = _wf.side, by = S && now - S.at < 400 ? S.by : 0; let p = null; for (const g of [.4, .8, 1.15, 1.5, 1.9]) { for (const q of by ? [by] : [1, -1]) { const c = Math.cos(g), k = Math.sin(g) * q, X = x + sx * c - sz * k, Z = z + sz * c + sx * k, e = _wfFloor(X, Z / .8); if (ok(X, Z) && _wfNear(X, Z, e, WF.r) && _wf.got.d > WF.r - .012 && !_wfSide(X, Z / .8, h, e, ux, uz) && h - e < WF.fall) { p = [X, Z, q]; break; } } if (p) break; }
      if (p) { to = [p[0], p[1]]; if (hit && !hit.it) hit = null; _wf.side = { by: p[2], at: now }; } else if (by) _wf.side = null;
    }
    if (!to) break; const gx = to[0] - x, gz = to[1] - z, s = L / n; if (!(_wf.side && _wf.side.at === now) && gx * ux + gz * uz < -s * .02 && Math.hypot(gx, gz) < s * 1.5) break;   /* (never back the way you came, unless something is moving you out) */ x = to[0]; z = to[1];
  }
  _wfSay(hit, dt); const gx = x - x0, gz = z - z0, m = Math.hypot(gx, gz), w = _wf.went, same = now - w.at < 250 && w.ux * ux + w.uz * uz > .97; w.at = now; w.ux = ux; w.uz = uz;
  const V9 = _wf.rounded, once = !(V9 && now - V9.at < 1500 && V9.ux * ux + V9.uz * uz > .9 && Math.hypot(x0 - V9.x, z0 - V9.z) < .3); w.slow = !same || m > L * .7 ? 0 : m < L * .3 || w.shut ? (w.slow || 0) + 1 : w.slow || 0;   /* (a step later: the door you press at has the first word, gardenDoorInto) */ if (once && (w.slow > 1 && m < L * .7 && _wfMet.n && (_wf.round = _wfRound(x0, z0, ux, uz)) || same && w.shut && m >= L * .1 && (_wf.round = _wfPast(x0, z0, ux, uz)))) { /* (once at each spot: twice is a corner) */ _wf.rounded = { x: x0, z: z0, ux, uz, at: now }; _wf.round.at = now; w.shut = false; w.gx = w.gz = 0; return true; }
  if (hit && typeof gardenClimbStay === 'function' && gardenClimbStay(x0, z0 / .8, x, z / .8, ux, uz)) return false;   /* (a wall you are about to take hold of: still) */
  if (m < L * .1 || same && (w.shut && m < L * .7 || w.gx * gx + w.gz * gz < 0)) { w.shut = true; return false; }   /* (in a corner between two walls: still, not to and fro) */ w.shut = false; w.gx = gx; w.gz = gz; _gw.px = x; _gw.py = z / .8; _gw.lastStep = null; return true;
}
/* ---------- standing in something ---------- */
function _wfNearest(x, y, R) { { const f = typeof gardenNearestAway === 'function' ? gardenNearestAway(x, y, R) : null; if (f) return f; } let best = null, bd = 1e9; for (let a = 0; a < 24; a++) { const c = Math.cos(a * Math.PI / 12), s = Math.sin(a * Math.PI / 12); for (let d = .1; d <= R && d < bd; d += .1) if (gardenFeetFree(x + c * d, y + s * d / .8, .01)) { bd = d; best = { x: x + c * d, y: y + s * d / .8 }; break; } } return best; }
/** A hair behind the face of a house's wall (a jump against it): in front of it again. By the wall alone the way out would be further in. Null in a doorway, under an arcade, in a passage: nothing is between you and the street there. */
function _wfBehind(x, z, h) {
  for (const o of _wfCores().get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || []) {
    const q = o.it.lot, Q = q.Q; let on = false, bd = .3, bx = 0, bz = 0; if (q.arc) continue; for (let i = 0, n = Q.length, j = n - 1; i < n; j = i++) { const a = Q[j], b = Q[i], ex = b[0] - a[0], ez = b[1] - a[1]; if ((a[1] > z) !== (b[1] > z) && x < ex * (z - a[1]) / ez + a[0]) on = !on; if (q.kind[j] === 'party') continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))), px = a[0] + ex * t, pz = a[1] + ez * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; bx = px; bz = pz; } }
    if (!on || bd >= .3 || bd < .01) continue; const nx = (bx - x) / bd, nz = (bz - z) / bd, w = window.Vale3D.solid.ray(x, h + .75, z, nx, 0, nz, bd + .12, it => it.kind !== 'house'); if (!w) continue;
    for (const k of [.03, .12, .25, .4, .6, .85, 1.1]) { const X = bx + nx * (WF.r + k), Y = (bz + nz * (WF.r + k)) / .8; if (gardenFeetFree(X, Y, 0)) return { x: X, y: Y }; }
  }
  return null;
}
function gardenFeetOut(dt) { if (typeof _ght !== 'undefined' && (_ght.swim || _ght.lv || _ght.climb)) return null;   /* (the water, a floor above or a ladder has you) */
  const x = _gw.px, y = _gw.py, W = GARDEN_WORLD; let O = _wf.out; if (O && Math.hypot(x - O.x, (y - O.y) * .8) > 6) O = _wf.out = null;
  if (!O) { const z = y * .8, h = _wfFloor(x, y), G = _wfNear(x, z, h, WF.r); if (!G) return null; const d9 = G.d, back = d9 < WF.r - .004 && G.it && G.it.kind === 'house' ? _wfBehind(x, z, h) : null, inside = back || d9 < .06 || window.Vale3D.solid.within(x, z, h + (_wfStair(x, z, h) ? WF.tread : 0)), dry = _wfLand(x, y, -.05); if (!inside && dry) { if (d9 < WF.r - .004 || !_wfLand(x, y, -.006)) { const p = _wfClear(x, z, h, 0, 0, WF.r); if (p) { const ex = p.x - x, ez = p.z - z, l = Math.hypot(ex, ez), s = Math.min(1, 2.4 * dt / (l || 1)); _gw.px += ex * s; _gw.py += ez * s / .8; } } return false; } const f = back || _wfNearest(x, y, 4); if (!f) return null; O = _wf.out = f; }
  const ex = O.x - x, ey = O.y - y, l = Math.hypot(ex, ey * .8), s = 5 * dt; _gw.spd = 0; if (_gw.path.length) _gw.replan = true; if (l <= s) { _gw.px = O.x; _gw.py = O.y; _wf.out = null; } else { _gw.px += ex / l * s; _gw.py += ey / l * s; } if (Math.abs(ex) * W.cellW > 4) _gw.face = ex > 0 ? 1 : -1; return true;
}
