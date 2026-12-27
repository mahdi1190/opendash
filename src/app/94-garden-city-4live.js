/* ============================================================
   THE PEOPLE OF THE CITY, 4: THE DAY. Where everybody is at any minute, worked out from the plan, the date and the weather alone: a friend's
   screen works out the same, so nobody's place is ever sent. Nothing of it is saved.
     cityAt(id, T)          {room, stand, act} indoors, or {x, y, dx, dy, sp, pose, prop} out of doors. T: a cityClock()
     cityWhere(id)          the same for now, from the last round (a little old, never by more than a second or two)
     cityIn(roomId)         who is in a room now: [{id, stand, act}]
     cityOut(x, y, r)       who is out of doors within r cells: [{id, x, y, ...}]
     cityClock()            {iso, s: seconds of the day, wet, snow}
   A day (CITY_DAYS) is a list of [hour, act, place, stand?]. place: home, work (their shop), use:<a|b> (the nearest house of that use), or
   out:<errand|stroll|haul|sweep|round|play>, which is made of many small walks: a door, a stall, a bench, two words with somebody, on again.
   The streets are read from the plan (lines, places, spots), never named.
   ============================================================ */
const CITY_DAYS = Object.freeze({
  homework: [[0, 'sleep', 'home', 'bed'], [6.6, 'warm', 'home', 'fire'], [7.4, 'work', 'home', 'work'], [10.6, 'errand', 'out:errand'], [11.9, 'work', 'home', 'work'], [13, 'eat', 'home', 'sit'], [13.7, 'work', 'home', 'work'], [16.4, 'stroll', 'out:stroll'], [17.7, 'cook', 'home', 'fire'], [18.8, 'read', 'home', 'easy'], [22.4, 'sleep', 'home', 'bed']],
  shop: [[0, 'sleep', 'home', 'bed'], [6.5, 'warm', 'home', 'fire'], [7.2, 'sweep', 'out:sweep'], [7.8, 'serve', 'work', 'counter'], [18.1, 'errand', 'out:errand'], [19, 'cook', 'home', 'fire'], [20, 'read', 'home', 'easy'], [22.6, 'sleep', 'home', 'bed']],
  tavern: [[0, 'serve', 'work', 'counter'], [.8, 'sleep', 'home', 'bed'], [8.8, 'warm', 'home', 'fire'], [9.5, 'sweep', 'out:sweep'], [10, 'serve', 'work', 'counter']],
  office: [[0, 'sleep', 'home', 'bed'], [6.7, 'eat', 'home', 'sit'], [7.7, 'work', 'use:land-office|bank|post|police|school|hospital|printer|library', 'idle'], [12.1, 'errand', 'out:errand'], [13.1, 'work', 'use:land-office|bank|post|police|school|hospital|printer|library', 'idle'], [17, 'stroll', 'out:stroll'], [18.4, 'cook', 'home', 'fire'], [19.6, 'drink', 'use:tavern|inn|cafe', 'sit'], [21.4, 'read', 'home', 'easy'], [22.7, 'sleep', 'home', 'bed']],
  scholar: [[0, 'read', 'home', 'work'], [1.2, 'sleep', 'home', 'bed'], [8.9, 'eat', 'home', 'sit'], [9.8, 'read', 'use:library|bookshop|cafe', 'sit'], [12, 'stroll', 'out:stroll'], [13.4, 'work', 'home', 'work'], [17.2, 'errand', 'out:errand'], [18.4, 'drink', 'use:cafe|tea|tavern', 'sit'], [20.2, 'work', 'home', 'work']],
  dock: [[0, 'sleep', 'home', 'bed'], [4.8, 'warm', 'home', 'fire'], [5.6, 'haul', 'out:haul'], [11.6, 'eat', 'use:tavern|inn|cafe', 'sit'], [12.6, 'haul', 'out:haul'], [17, 'drink', 'use:tavern|inn', 'sit'], [19.6, 'cook', 'home', 'fire'], [20.6, 'read', 'home', 'easy'], [21.6, 'sleep', 'home', 'bed']],
  house: [[0, 'sleep', 'home', 'bed'], [5.4, 'warm', 'home', 'fire'], [8.4, 'sweep', 'out:sweep'], [9, 'errand', 'out:errand'], [11, 'cook', 'home', 'fire'], [12.6, 'eat', 'home', 'sit'], [13.4, 'window', 'home', 'window'], [15, 'stroll', 'out:stroll'], [16.6, 'read', 'home', 'easy'], [18.2, 'cook', 'home', 'fire'], [19.4, 'window', 'home', 'window'], [21.6, 'sleep', 'home', 'bed']],
  idle: [[0, 'read', 'home', 'easy'], [.8, 'sleep', 'home', 'bed'], [9.6, 'eat', 'home', 'sit'], [11, 'stroll', 'out:stroll'], [13, 'read', 'home', 'easy'], [15.4, 'drink', 'use:tea|cafe|hotel', 'sit'], [17, 'stroll', 'out:stroll'], [18.2, 'window', 'home', 'window'], [20, 'read', 'home', 'easy']],
  wander: [[0, 'drink', 'use:tavern|inn', 'sit'], [.7, 'sleep', 'home', 'bed'], [8.2, 'stroll', 'out:stroll'], [10.4, 'read', 'home', 'easy'], [11.4, 'errand', 'out:errand'], [14, 'drink', 'use:cafe|tea|tavern', 'sit'], [15.6, 'stroll', 'out:stroll'], [18, 'warm', 'home', 'fire'], [19.6, 'drink', 'use:tavern|inn', 'sit']],
  night: [[0, 'round', 'out:round'], [5.8, 'warm', 'home', 'fire'], [6.6, 'sleep', 'home', 'bed'], [14, 'eat', 'home', 'sit'], [15, 'errand', 'out:errand'], [16.4, 'work', 'home', 'work'], [19, 'drink', 'use:tavern|inn|cafe', 'sit'], [21, 'round', 'out:round']],
  parish: [[0, 'sleep', 'home', 'bed'], [6, 'eat', 'home', 'sit'], [7, 'round', 'out:round'], [10, 'work', 'home', 'work'], [12, 'errand', 'out:errand'], [13.2, 'round', 'out:round'], [16, 'work', 'home', 'work'], [18, 'cook', 'home', 'fire'], [19, 'read', 'home', 'easy'], [21.8, 'sleep', 'home', 'bed']],
  market: [[0, 'sleep', 'home', 'bed'], [5, 'warm', 'home', 'fire'], [5.8, 'haul', 'out:haul'], [7.6, 'sell', 'out:sell'], [14.6, 'haul', 'out:haul'], [15.6, 'warm', 'home', 'fire'], [17, 'errand', 'out:errand'], [18.4, 'drink', 'use:tavern|inn', 'sit'], [20, 'read', 'home', 'easy'], [21.4, 'sleep', 'home', 'bed']],
  field: [[0, 'sleep', 'home', 'bed'], [4.8, 'warm', 'home', 'fire'], [5.6, 'haul', 'out:haul'], [11.8, 'eat', 'home', 'sit'], [13, 'haul', 'out:haul'], [17.2, 'sweep', 'out:sweep'], [17.8, 'cook', 'home', 'fire'], [19, 'drink', 'use:tavern|inn', 'sit'], [20.4, 'read', 'home', 'easy'], [21.4, 'sleep', 'home', 'bed']],
  child: [[0, 'sleep', 'home', 'bed'], [7, 'eat', 'home', 'sit'], [8, 'play', 'out:play'], [9, 'work', 'use:school|library', 'sit'], [12, 'play', 'out:play'], [13, 'eat', 'home', 'sit'], [14, 'work', 'use:school|library', 'sit'], [15.6, 'play', 'out:play'], [18.4, 'eat', 'home', 'sit'], [19.2, 'window', 'home', 'window'], [20.4, 'sleep', 'home', 'bed']],
});
const _ctl = { iso: '', plan: null, days: new Map(), legs: new Map(), G: null, routes: new Map(), now: new Map(), about: new Map(), prow: new Map(), pass: null, ids: null, i: 0, wet: null };

/* ---------- the clock ---------- */
function cityClock() {
  let iso = '', h = 12; const V = typeof window !== 'undefined' && window.Vale3D; try { iso = _gdToday(); } catch (e) { iso = '2026-01-01'; }
  try { h = V && V.hour != null && !V.cine ? V.hour : _gsHour(); } catch (e) { h = 12; }
  let wet = 0, snow = 0; try { const w = V && V.weather; wet = w === 'rain' ? 1 : 0; snow = w === 'snow' ? 1 : 0; } catch (e) { wet = 0; } return { iso, s: ((h % 24) + 24) % 24 * 3600, wet, snow };
}

/* ---------- the streets as a net to walk on ---------- */
function _ctyGraph() {
  const C = cityPlan(); if (_ctl.G && _ctl.G.C === C) return _ctl.G; const N = [], cell = new Map(), key = (x, y) => Math.floor(x / 6) + ',' + Math.floor(y / 6), add = (x, y, w, s) => { const i = N.length; N.push({ x, y, w, s, to: [] }); const k = key(x, y); (cell.get(k) || cell.set(k, []).get(k)).push(i); return i; }, link = (a, b) => { if (a === b || N[a].to.some(t => t[0] === b)) return; const d = Math.hypot(N[a].x - N[b].x, (N[a].y - N[b].y) * .8); N[a].to.push([b, d]); N[b].to.push([a, d]); };
  const near = (x, y, r) => { const out = [], q = Math.ceil(r / 6), cx = Math.floor(x / 6), cy = Math.floor(y / 6); for (let i = cx - q; i <= cx + q; i++) for (let j = cy - q; j <= cy + q; j++) for (const n of cell.get(i + ',' + j) || []) { const d = Math.hypot(N[n].x - x, N[n].y - y); if (d <= r) out.push([d, n]); } return out.sort((a, b) => a[0] - b[0]); };
  (C.streets || []).forEach((s, si) => { let last = -1; const L = s.line; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[i + 1], n = b ? Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)) : 1; for (let j = 0; j < n; j++) { const u = j / n, id = add(b ? a[0] + (b[0] - a[0]) * u : a[0], b ? a[1] + (b[1] - a[1]) * u : a[1], s.w || 3, si); if (last >= 0) link(last, id); last = id; } } });
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, houses = [], H = new Map();
  for (const l of C.lots || []) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of l.poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } const h = { P: l.poly, x0, y0, x1, y1 }; houses.push(h); for (let i = Math.floor(x0 / 6); i <= Math.floor(x1 / 6); i++) for (let j = Math.floor(y0 / 6); j <= Math.floor(y1 / 6); j++) { const k = i + ',' + j; (H.get(k) || H.set(k, []).get(k)).push(h); } }
  const solid = (x, y) => (H.get(key(x, y)) || []).some(h => x > h.x0 && x < h.x1 && y > h.y0 && y < h.y1 && inside(h.P, x, y)), clear = (ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .7); for (let i = 1; i < n; i++) if (solid(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; };
  // where two streets meet, and across the open floors
  for (let i = 0; i < N.length; i++) { let n = 0; for (const [d, j] of near(N[i].x, N[i].y, 8)) if (N[j].s !== N[i].s && d < (N[i].w + N[j].w) / 2 + 1.4 && n < 3 && clear(N[i].x, N[i].y, N[j].x, N[j].y)) { link(i, j); n++; } }
  (C.places || []).forEach((p, pi) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p.poly) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } const mine = [], st = Math.max(2.6, Math.min(5, Math.sqrt((x1 - x0) * (y1 - y0)) / 6)); for (let y = y0 + st / 2; y < y1; y += st) for (let x = x0 + st / 2; x < x1; x += st) if (inside(p.poly, x, y) && !solid(x, y) && _ctyOpen(x, y)) mine.push(add(x, y, st * .6, -1 - pi)); for (const i of mine) for (const [d, j] of near(N[i].x, N[i].y, st * 1.5)) if (j !== i && clear(N[i].x, N[i].y, N[j].x, N[j].y)) link(i, j); });
  _ctl.routes.clear(); return _ctl.G = { C, N, near, clear, solid, on: new Map() };
}
/** Is this spot of the real ground free to stand on? (Without a garden round it, in a tool, everything is.) */
function _ctyOpen(x, y) { try { return typeof _gwFree !== 'function' || typeof _gw === 'undefined' || !_gw.on || GARDEN_WORLD.v < 7 || !!_gwFree(x, y); } catch (e) { return true; } }
/** The corner of the net a point belongs to. */
function _ctyOn(x, y) { const G = _ctyGraph(), k = Math.round(x * 4) + ',' + Math.round(y * 4), had = G.on.get(k); if (had !== undefined) return had; const L = G.near(x, y, 14), N = G.N; let r = L.length ? L[0][1] : -1; for (let i = 0; i < L.length && i < 10; i++) if (G.clear(x, y, N[L[i][1]].x, N[L[i][1]].y)) { r = L[i][1]; break; } G.on.set(k, r); return r; }
/** From corner to corner, the shortest way: a list of corners, or null. Kept both ways round. */
function _ctyVia(a, b) {
  const G = _ctyGraph(), k = a * 65536 + b, had = _ctl.routes.get(k); if (had !== undefined) return had; const N = G.N, n = N.length; if (!G.D) { G.D = new Float32Array(n); G.F = new Int32Array(n); G.M = new Int32Array(n); G.Z = new Int32Array(n); G.t = 0; } const D = G.D, F = G.F, M = G.M, Z = G.Z, t = ++G.t, B = N[b], K = [], I = [], est = (m) => Math.hypot(N[m].x - B.x, (N[m].y - B.y) * .8);
  const push = (v, m) => { let i = K.length; K.push(v); I.push(m); while (i) { const p = (i - 1) >> 1; if (K[p] <= v) break; K[i] = K[p]; I[i] = I[p]; i = p; } K[i] = v; I[i] = m; }, pop = () => { const r = I[0], v = K.pop(), m = I.pop(), l = K.length; if (l) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= l) break; if (c + 1 < l && K[c + 1] < K[c]) c++; if (v <= K[c]) break; K[i] = K[c]; I[i] = I[c]; i = c; } K[i] = v; I[i] = m; } return r; };
  D[a] = 0; M[a] = t; F[a] = -1; push(est(a), a); let ok = false; while (K.length) { const m = pop(); if (m === b) { ok = true; break; } if (Z[m] === t) continue; Z[m] = t; const to = N[m].to; for (let i = 0; i < to.length; i++) { const q = to[i][0], d = D[m] + to[i][1]; if (M[q] !== t || d < D[q]) { M[q] = t; D[q] = d; F[q] = m; push(d + est(q), q); } } }
  let L = null; if (ok) { L = []; for (let m = b; m >= 0; m = F[m]) L.push(m); L.reverse(); } if (_ctl.routes.size > 6000) _ctl.routes.clear(); _ctl.routes.set(k, L); _ctl.routes.set(b * 65536 + a, L && L.slice().reverse()); return L;
}
/** The way from one point to another, along the streets: [[x, y, w]], or a straight line where there are none. */
function _ctyRoute(ax, ay, bx, by) {
  const G = _ctyGraph(), N = G.N, a = _ctyOn(ax, ay), b = _ctyOn(bx, by), A = [ax, ay, .4], B = [bx, by, .4]; if (a < 0 || b < 0 || a === b || Math.hypot(ax - bx, ay - by) < 5 && G.clear(ax, ay, bx, by)) return [A, B]; const L = _ctyVia(a, b); return L ? [A, ...L.map(n => [N[n].x, N[n].y, N[n].w]), B] : [A, B];
}
/** That way for one walker: on their own side, corners taken a little early. {P: [[x, y, l]], l} with l the length walked so far, in units. */
function _ctyWalk(ax, ay, bx, by, lane) {
  const R = _ctyRoute(ax, ay, bx, by), P = []; let l = 0; for (let i = 0; i < R.length; i++) { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], dx = b[0] - a[0], dy = (b[1] - a[1]) * .8, n = Math.hypot(dx, dy) || 1, o = i && i < R.length - 1 ? lane * Math.max(.3, R[i][2] / 2 - .75) : 0; let x = R[i][0] - dy / n * o, y = R[i][1] + dx / n * o / .8; if (o && !_ctyOpen(x, y)) { x = R[i][0]; y = R[i][1]; } const q = P[P.length - 1]; if (q) l += Math.hypot(x - q[0], (y - q[1]) * .8); P.push([x, y, l]); }
  return { P, l };
}

/* ---------- one person's day ---------- */
const _ctyDoorPt = (h) => { const d = h.door; return [d.x + d.nx * .7, d.y + d.ny * .7 / .8]; };
function _ctyHomeOf(id) { const r = cityResident(id); if (!r) return null; if (r.made) { const m = /^m-(.+)-\d$/.exec(id), h = cityHome(m[1]); return h && h.kind === 'shop' ? (cityHomes().find(q => q.keeper === id) || h) : h; } return cityHome(_cty.rows.get(id)._home || _cty.rows.get(id)._shop); }
function _ctyShopOf(id) { const r = cityResident(id); if (!r) return null; if (r.made) { const h = cityHome(/^m-(.+)-\d$/.exec(id)[1]); return h && h.kind === 'shop' ? h : null; } return cityHome(_cty.rows.get(id)._shop); }
/** The nearest house of a use, its room if it has one; one person keeps to the same one. */
function _ctyUse(list, id, H) {
  const want = list.split('|'), all = cityHomes().filter(h => h.kind === 'shop'), [x, y] = _ctyDoorPt(H); for (const u of want.slice().sort((a, b) => gardenHash(id + a) - gardenHash(id + b))) { let best = null, bd = 60; for (const h of all) if (h.use === u) { const d = Math.hypot(h.door.x - x, h.door.y - y) + gardenHash(id + h.id) % 9; if (d < bd) { bd = d; best = h; } } if (best) return best; } return null;
}
/** The day as blocks: [{t0, t1 (seconds), act, room, home (the place's row), stand, out}] */
function _ctyDay(id, T) {
  const k = id + '|' + T.iso + '|' + (T.wet || T.snow ? 1 : 0); let D = _ctl.days.get(k); if (D) return D; if (_ctl.iso !== T.iso) { _ctl.iso = T.iso; _ctl.days.clear(); _ctl.legs.clear(); }
  const r = cityResident(id), H = _ctyHomeOf(id); if (!r || !H) return null; const shop = _ctyShopOf(id), base = shop && /^(night-cafe|casino|inn)$/.test(shop.use) ? 'tavern' : r.day && CITY_DAYS[r.day.base] ? r.day.base : 'house', R = _ctyRand('day|' + id + '|' + T.iso), dow = new Date(T.iso + 'T12:00:00Z').getUTCDay(), shift = Math.round((R() - .5) * 1500); let rows = CITY_DAYS[base].map(q => q.slice());
  if (dow === 0 && !/tavern|night|child/.test(base)) rows = CITY_DAYS.house.map(q => q.slice());   // (Sunday: the shutters stay down)
  if (r.day && r.day.evening) { const L = r.day.evening, w = L.reduce((a, q) => a + q[1], 0); let z = R() * w, p = 'home'; for (const q of L) { z -= q[1]; if (z <= 0) { p = q[0]; break; } } const i = rows.findIndex(q => q[0] >= 19.4 && q[0] < 21); if (i >= 0) rows[i] = p === 'tavern' ? [rows[i][0], 'drink', 'use:tavern|inn|cafe', 'sit'] : p === 'wander' ? [rows[i][0], 'stroll', 'out:stroll'] : rows[i]; }
  const B = rows.map(([h, act, place, stand]) => { let t0 = h * 3600 + (h ? shift : 0), room = H, out = ''; if (place === 'work') room = shop || H; else if (place.startsWith('use:')) { room = _ctyUse(place.slice(4), id, H) || H; if (room === H) { act = 'read'; stand = 'easy'; } } else if (place.startsWith('out:')) { out = place.slice(4); if ((T.wet || T.snow) && /stroll|errand|sweep|play/.test(out) && R() < .55) { out = ''; act = 'window'; stand = 'window'; } } return { t0, act, h: room, room: room.id, stand: stand || 'idle', out }; });
  B.forEach((b, i) => { b.i = i; b.t1 = i < B.length - 1 ? B[i + 1].t0 : 86400; b.k = k + '|' + i; }); _ctl.days.set(k, B); return B;
}
/** What is about where somebody lives, looked up once: shops, stalls, seats, corners to walk to. */
function _ctyAbout(id, p) {
  let A = _ctl.about.get(id); if (A) return A; const G = _ctyGraph(), C = G.C, near = (r, f) => (C.spots || []).filter(s => f(s) && Math.hypot(s.at[0] - p[0], s.at[1] - p[1]) < r), shops = cityHomes().filter(h => h.kind === 'shop' && Math.hypot(h.door.x - p[0], h.door.y - p[1]) < 46);
  A = { shops, nodes: G.near(p[0], p[1], 34).map(q => q[1]), haul: near(70, s => /crane|slip|nets|yard|market-row|gate/.test(s.kind)), sit: near(44, s => /cafe|tables|gathering|busker|queue/.test(s.kind)), stalls: near(50, s => s.kind === 'market-row'), kids: near(40, s => /gathering|yard|busker/.test(s.kind)), depot: shops.filter(h => /chandler|cooper|smithy|fishmonger|grocer|tavern|inn|butcher|wine|bakery/.test(h.use)) }; _ctl.about.set(id, A); return A;
}
/** A place to stand by a spot of the plan: along a stall's front, or round the edge of anything else, facing in; the k-th of eight. */
function _ctyBy(s, k) {
  const G = _ctyGraph(), n = 8, a = (s.turn || 0) * Math.PI / 180, r = s.r || 2; let x = s.at[0], y = s.at[1], fx = x, fy = y; for (let j = 0; j < 6; j++) { if (s.kind === 'market-row') { const u = ((k + j) % n / (n - 1) - .5) * 1.7 * r, f = (k % 2 ? 1 : -1) * 1.5; x = s.at[0] + Math.cos(a) * u - Math.sin(a) * f; y = s.at[1] + (Math.sin(a) * u + Math.cos(a) * f) / .8; fx = x + Math.sin(a) * f; fy = y - Math.cos(a) * f / .8; } else { const q = a + k / n * Math.PI * 2 + j * .5, d = Math.min(r, 3) * (.72 + (j % 3) * .2); x = s.at[0] + Math.cos(q) * d; y = s.at[1] + Math.sin(q) * d / .8; } if (!G.solid(x, y) && _ctyOpen(x, y)) break; } return { p: [x, y], fx, fy };
}
/** What a stretch of the day is made of: [{t0, t1, W: walk} | {t0, t1, x, y, fx, fy: looking at, pose, room, stand, prop}]. Out of doors it is cut in
 *  quarter hours that do not need each other: each begins where the last one ends, at a place its own number gives. */
function _ctyLegs(id, B, i, s) {
  const b = B[i], n = b.out ? Math.max(1, Math.round((b.t1 - b.t0) / 900)) : 1, dt = (b.t1 - b.t0) / n, j = Math.max(0, Math.min(n - 1, Math.floor((s - b.t0) / dt))), k = b.k + '|' + j, had = _ctl.legs.get(k); if (had) return had; if (_ctl.legs.size > 1500) _ctl.legs.clear();
  const L = [], prev = B[i ? i - 1 : B.length - 1], next = B[(i + 1) % B.length], r = b.who || cityResident(id), pass = !!b.who, R0 = _ctyRand('pace|' + id), pace = (r.age < 14 ? 1.9 : r.age > 66 ? .82 : 1.12) * (.9 + R0() * .22) * (b.out === 'round' ? .85 : b.out === 'haul' ? .92 : 1), side = R0() < .82 ? 1 : -1, lane = side * (.35 + R0() * .6), R = _ctyRand('legs|' + k), pick = (A) => A[Math.floor(R() * A.length)];
  const go = (t, p, q, prop, pose) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < .1) return t; const W = _ctyWalk(p[0], p[1], q[0], q[1], lane), d = W.l / pace; L.push({ t0: t, t1: t + d, W, sp: pace, prop, pose }); return t + d; }, stay = (t, d, p, o) => { L.push(Object.assign({ t0: t, t1: t + d, x: p[0], y: p[1] }, o)); return t + d; }, done = () => { _ctl.legs.set(k, L); return L; };
  if (!b.out) { if (prev.h.lot !== b.h.lot && b.t0 > 1) go(b.t0, _ctyDoorPt(prev.h), _ctyDoorPt(b.h)); return done(); }
  const G = _ctyGraph(), out = b.out, home = b.at || _ctyDoorPt(_ctyHomeOf(id)), A = _ctyAbout(id, home), work = _ctyShopOf(id) || (pass ? null : _ctyHomeOf(id)), stall = out === 'sell' && A.stalls.length ? A.stalls[gardenHash(id) % A.stalls.length] : null, corner = (x) => { const m = G.N[A.nodes[gardenHash(id + '|' + b.k + '|' + x) % A.nodes.length]]; return m ? [m.x, m.y] : home; };
  let mind = null; if (stall) { const a = (stall.turn || 0) * Math.PI / 180, u = ((gardenHash(id + 'u') % 5) / 4 - .5) * 1.5 * (stall.r || 4); mind = [stall.at[0] + Math.cos(a) * u - Math.sin(a) * .95, stall.at[1] + (Math.sin(a) * u + Math.cos(a) * .95) / .8, Math.sin(a), -Math.cos(a) / .8]; }
  const anchor = (x) => pass ? _ctyDoorPt(A.shops[gardenHash(b.k + x) % A.shops.length]) : x <= 0 ? _ctyDoorPt(prev.h) : x >= n ? _ctyDoorPt(next.h) : out === 'sweep' ? _ctyDoorPt(work) : mind && out === 'sell' ? mind.slice(0, 2) : corner(x);
  let t = b.t0 + j * dt, at = anchor(j); const t1 = t + dt, end = anchor(j + 1), home1 = () => t1 - _ctyWalk(at[0], at[1], end[0], end[1], lane).l / pace - 1; if (pass) t = stay(t, R() * 60, at, { room: 'street', stand: '' });
  if (out === 'sweep') { const d = work.door, D = _ctyDoorPt(work); t = go(t, at, D, 'broom'); at = D; while (t < t1 - 40) { const u = (R() - .5) * 2.2, q = [D[0] - d.ny * u + d.nx * .3, D[1] + (d.nx * u + d.ny * .3) / .8]; if (!G.solid(q[0], q[1]) && _ctyOpen(q[0], q[1])) { L.push({ t0: t, t1: t + 2, W: _ctyLine(at, q), sp: .6, prop: 'broom' }); at = q; t += 2; } t = stay(t, 9 + R() * 16, at, { pose: R() < .8 ? 'sweep' : 'idle', prop: 'broom', fx: at[0] + d.nx, fy: at[1] + d.ny }); } }
  else if (mind) { const q = mind.slice(0, 2); t = go(t, at, q); at = q; while (t < home1() - 10) t = stay(t, 14 + R() * 30, q, { pose: pick(['counter', 'idle', 'talk', 'beckon', 'idle']), fx: q[0] + mind[2], fy: q[1] + mind[3] }); }
  else {
    const bag = out === 'errand' ? R() < .6 ? 'basket' : '' : out === 'round' && !pass ? 'lantern' : ''; let load = 0;
    for (let q = 0; q < 24; q++) {
      const till = home1(); if (t > till - 20) break; const z = R(), l0 = L.length, t00 = t, at0 = at;
      if (out === 'haul') { load = !load; const w = load && A.haul.length ? _ctyBy(pick(A.haul), Math.floor(R() * 8)) : A.depot.length ? { p: _ctyDoorPt(pick(A.depot)) } : { p: corner(q + 'h' + j) }, prop = load ? '' : id.length % 3 ? 'sack' : 'crate'; t = go(t, at, w.p, prop, prop ? 'load' : ''); at = w.p; t = stay(t, 8 + R() * 14, at, { pose: load ? 'lift' : pick(['idle', 'stretch', 'talk']), fx: w.fx, fy: w.fy }); }
      else if (out === 'errand' && z < .5 && A.shops.length) { const h = pick(A.shops), p = _ctyDoorPt(h); t = go(t, at, p, bag); at = p; t = stay(t, 30 + R() * 60, p, { room: h.id, stand: 'door', act: 'shop' }); }
      else if (out === 'errand' && z < .86 && A.stalls.length) { const w = _ctyBy(pick(A.stalls), Math.floor(R() * 8)); t = go(t, at, w.p, bag); at = w.p; t = stay(t, 14 + R() * 26, at, { pose: pick(['look', 'talk', 'idle', 'point']), fx: w.fx, fy: w.fy, prop: bag }); }
      else if (out === 'play' && A.kids.length) { const w = _ctyBy(A.kids[gardenHash(id + j) % A.kids.length], Math.floor(R() * 8)); t = go(t, at, w.p); at = w.p; t = stay(t, 4 + R() * 12, at, { pose: pick(['idle', 'cheer', 'ground', 'talk']), fx: w.fx, fy: w.fy }); }
      else if (out === 'stroll' && z < .45 && A.sit.length) { const w = _ctyBy(pick(A.sit), Math.floor(R() * 8)); t = go(t, at, w.p); at = w.p; t = stay(t, 24 + R() * 60, at, { pose: pick(['idle', 'talk', 'look', 'listen']), fx: w.fx, fy: w.fy }); }
      else { const w = corner(q + 'c' + j); t = go(t, at, w, bag); at = w; if (R() < .55) t = stay(t, 5 + R() * (out === 'round' ? 22 : 14), at, { pose: pick(['look', 'idle', 'stretch', 'look']), prop: bag, fx: at[0] + R() - .5, fy: at[1] + R() - .5 }); }
      if (t > home1()) { L.length = l0; t = t00; at = at0; if (home1() - t > 90) continue; break; }   // (too far to be back in time: not that one)
    }
    const w = home1(); if (w > t + 1) t = stay(t, w - t, at, { pose: pick(['idle', 'look', 'talk']), prop: bag, fx: at[0] + R() - .5, fy: at[1] + .6 });
  }
  t = go(t, at, end, L.length && L[L.length - 1].prop === 'basket' ? 'basket' : ''); if (pass) stay(t, 200, end, { room: 'street', stand: '' }); return done();
}
/* ---------- passers-by: people of no address, in from the country, off the tram, on their way through ---------- */
/** How full the streets are at an hour, 0 to 1. */
const _ctyBusy = (h, wet) => { const K = [[0, .1], [2, .02], [5, .05], [7, .45], [9, .8], [12, 1], [14, .8], [17, 1], [19, .75], [21, .5], [23, .22], [24, .1]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= h) i++; const [a, u] = K[i], [b, v] = K[i + 1]; return (u + (v - u) * (h - a) / (b - a)) * (wet ? .4 : 1); };
/** One of them for every other home, near that home. */
function _ctyPass() { const H = cityHomes(); if (_ctl.pass && _ctl.pass.H === H) return _ctl.pass; const L = [], n = H.length; H.forEach((h, i) => { if (i % 2 === 0) L.push({ id: 'p-' + h.id, h, u: ((i * 7919) % n + .5) / n }); }); L.H = H; return _ctl.pass = L; }
const _CTY_PASS = ['errand', 'stroll', 'errand', 'haul', 'stroll', 'errand', 'round'];
function _ctyPassRow(id) { let r = _ctl.prow.get(id); if (r) return r; const q = _ctyRand(id), she = q() < .5, h = cityHome(id.slice(2)); r = { id, made: 1, pass: 1, name: 'A passer-by', age: 20 + Math.floor(q() * 55), trade: 'passing', temper: Object.keys(CITY_TEMPER)[Math.floor(q() * 8)], look: _ctyLook(q, ['docker', 'keeper', 'clerk', 'widow', 'gentry', 'student'][Math.floor(q() * 6)], h ? h.tags : new Set(), false, she) }; _ctl.prow.set(id, r); return r; }
function _ctyPassAt(P, T) { const j = Math.floor(T.s / 900); if (P.u > _ctyBusy((j + .5) / 4, T.wet || T.snow)) return null; const who = _ctyPassRow(P.id), at = _ctyDoorPt(P.h); if (!_ctyAbout(P.id, at).shops.length) return null; const b = { t0: j * 900, t1: j * 900 + 900, out: _CTY_PASS[gardenHash(P.id + j + T.iso) % _CTY_PASS.length], k: P.id + '|' + T.iso + '|' + j, who, at, act: 'pass' }; return _ctyFind(_ctyLegs(P.id, [b], 0, T.s), T); }
function _ctyLine(a, b) { return { P: [[a[0], a[1], 0], [b[0], b[1], Math.hypot(b[0] - a[0], (b[1] - a[1]) * .8)]], l: Math.hypot(b[0] - a[0], (b[1] - a[1]) * .8) }; }
/** The part of a stretch that is going on now, as a place. */
function _ctyFind(L, T, act) {
  let lo = 0, hi = L.length - 1, g = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t1 < T.s) lo = m + 1; else if (L[m].t0 > T.s) hi = m - 1; else { g = L[m]; break; } } if (!g) return null; if (g.room) return { room: g.room, stand: g.stand, act: g.act };
  if (!g.W) return { x: g.x, y: g.y, dx: g.fx == null ? 0 : g.fx - g.x, dy: g.fy == null ? 1 : g.fy - g.y, sp: 0, pose: g.pose, prop: g.prop || '', act }; const P = g.W.P, d = Math.min(g.W.l, (T.s - g.t0) * g.sp); let a = 0, z = P.length - 1; while (z - a > 1) { const m = (a + z) >> 1; if (P[m][2] <= d) a = m; else z = m; } const p = P[a], q = P[z], u = q[2] > p[2] ? (d - p[2]) / (q[2] - p[2]) : 0;
  return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, dx: q[0] - p[0], dy: q[1] - p[1], sp: g.sp, pose: g.pose || '', prop: g.prop || '', act };
}
/** Where somebody is at a moment. */
function cityAt(id, T) {
  if (id.startsWith('p-')) { const h = cityHome(id.slice(2)); return h ? _ctyPassAt(_ctyPass().find(p => p.id === id) || { id, h, u: 0 }, T) : null; } const B = _ctyDay(id, T); if (!B) return null; let i = B.length - 1; while (i > 0 && B[i].t0 > T.s) i--; const b = B[i], g = _ctyFind(_ctyLegs(id, B, i, T.s), T, b.act); if (g) return g; const n = b.out ? B[(i + 1) % B.length] : b; return { room: n.room, stand: n.stand, act: n.act };
}

/* ---------- now ---------- */
function _ctyIds() { const C = cityPlan(); if (_ctl.ids && _ctl.plan === C) return _ctl.ids; _ctl.plan = C; const s = new Set(); for (const h of cityHomes()) for (const w of h.who) if (!(h.kind !== 'shop' && h.keeper === w)) s.add(w); for (const h of cityHomes()) for (const w of h.who) s.add(w); _ctl.about.clear(); return _ctl.ids = [...s].concat(_ctyPass().map(p => p.id)); }
/** A few people looked up again; ms: how long it may take. Goes round everybody, over and over. */
function cityTick(ms) { const L = _ctyIds(); if (!L.length) return; const T = cityClock(), t0 = performance.now(); for (let n = 0; n < L.length; n++) { const id = L[_ctl.i = (_ctl.i + 1) % L.length]; _ctl.now.set(id, cityAt(id, T)); if (performance.now() - t0 > (ms || .4)) return; if (T.s % 900 > 780) { cityAt(id, Object.assign({}, T, { s: T.s + 125 })); if (performance.now() - t0 > (ms || .4)) return; } } }   // (the next quarter hour is got ready, one by one, before it comes)
function cityWhere(id) { const T = cityClock(), w = cityAt(id, T); _ctl.now.set(id, w); return w; }
function cityIn(room) { const h = cityHome(room), sure = h ? new Set(h.who.concat(h.keeper || [])) : new Set(), out = []; for (const id of sure) cityWhere(id); for (const [id, w] of _ctl.now) if (w && w.room === room) out.push({ id, stand: w.stand, act: w.act }); return out.sort((a, b) => (sure.has(b.id) ? 1 : 0) - (sure.has(a.id) ? 1 : 0) || (a.id < b.id ? -1 : 1)).slice(0, 7); }
function cityOut(x, y, r) { const T = cityClock(), out = []; for (const [id, w] of _ctl.now) { if (!w || w.room) continue; const d = Math.hypot(w.x - x, (w.y - y) * .8); if (d > r + 6) continue; const q = cityAt(id, T); if (!q || q.room) { _ctl.now.set(id, q); continue; } q.id = id; q.d = Math.hypot(q.x - x, (q.y - y) * .8); if (q.d < r) out.push(q); } return out.sort((a, b) => a.d - b.d); }
/** Is the shop open: somebody is behind the counter. */
function cityOpen(h) { return !!h && h.who.some(id => { const w = cityWhere(id); return w && w.room === h.id; }); }
