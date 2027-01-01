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
const _ctl = { iso: '', plan: null, days: new Map(), legs: new Map(), G: null, routes: new Map(), now: new Map(), about: new Map(), prow: new Map(), shown: new Map(), pass: null, ids: null, i: 0, wet: null };

/* ---------- the clock ---------- */
function cityClock() {
  _ctyNews();
  const V = typeof window !== 'undefined' && window.Vale3D, now = typeof _gdNow === 'function' ? _gdNow() : 0; let c = _ctl.ck; const abroad = typeof _gdv !== 'undefined' && !!_gdv.on;
  // the garden's hour goes by whole minutes: the seconds are put on here, or everybody would stand still for a minute and then jump. On a visit it is the day and hour of the friend's town.
  if (!c || now < c.n || now - c.n > 2000 || Math.floor(now / 6e4) !== Math.floor(c.n / 6e4) || c.abroad !== abroad) {
    let iso = '2026-01-01', h = 12; try { const p = gardenParts(now); iso = p.iso; h = p.hh + p.mi / 60; } catch (e) { h = 12; }
    c = _ctl.ck = { n: now, iso, abroad, m: Math.round(h * 60) * 60 };
  }
  let s = c.m + now % 6e4 / 1000; if (V && V.hour != null && !V.cine) s = ((V.hour % 24) + 24) % 24 * 3600; const w = V && V.weather; return { iso: c.iso, s, wet: w === 'rain' ? 1 : 0, snow: w === 'snow' ? 1 : 0 };
}

/* ---------- the streets as a net to walk on ----------
   Its corners stand on the map's own ground (the walking field and the things of its list, not your garden's), so every player has the same net.
   Making it takes a while: cityTick does it a little at a time; whoever asks before it is done gets it finished there and then. */
function _ctyGraph() {
  _ctyNews(); const C = cityPlan(); if (_ctl.G && _ctl.G.C === C) return _ctl.G; if (!_ctl.make || _ctl.make.C !== C) { _ctl.make = _ctyNet(C); _ctl.make.C = C; } for (;;) { const q = _ctl.make.next(); if (q.done) { _ctl.make = null; _ctl.routes.clear(); return _ctl.G = q.value; } }
}
/** Some of the net, ms at a time: is it done? */
function _ctyReady(ms) { const C = cityPlan(); if (_ctl.G && _ctl.G.C === C) { if (_ctq.C === C && _ctq.L) return true; if (!_ctq.make || _ctq.of !== C) { _ctq.make = _ctyPostsMake(C); _ctq.of = C; } const t0 = performance.now(); do { if (_ctq.make.next().done) return true; } while (performance.now() - t0 < ms); return false; } if (!_ctl.make || _ctl.make.C !== C) { _ctl.make = _ctyNet(C); _ctl.make.C = C; } const t0 = performance.now(); do { const q = _ctl.make.next(); if (q.done) { _ctl.make = null; _ctl.routes.clear(); _ctl.G = q.value; return false; } } while (performance.now() - t0 < ms); return false; }
function* _ctyNet(C) {
  const N = [], cell = new Map(), key = (x, y) => Math.floor(x / 6) * 4096 + Math.floor(y / 6), add = (x, y, w, s) => { const i = N.length; N.push({ x, y, w, s, to: [], c: i }); const k = key(x, y); (cell.get(k) || cell.set(k, []).get(k)).push(i); return i; };
  const root = (i) => { while (N[i].c !== i) i = N[i].c = N[N[i].c].c; return i; }, link = (a, b) => { if (a === b || N[a].to.some(t => t[0] === b)) return; const d = Math.hypot(N[a].x - N[b].x, (N[a].y - N[b].y) * .8); N[a].to.push([b, d]); N[b].to.push([a, d]); N[root(a)].c = root(b); };
  const near = (x, y, r) => { const out = [], q = Math.ceil(r / 6), cx = Math.floor(x / 6), cy = Math.floor(y / 6); for (let i = cx - q; i <= cx + q; i++) for (let j = cy - q; j <= cy + q; j++) for (const n of cell.get(i * 4096 + j) || []) { const d = Math.hypot(N[n].x - x, N[n].y - y); if (d <= r) out.push([d, n]); } return out.sort((a, b) => a[0] - b[0]); };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, H = new Map();
  for (const l of C.lots || []) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of l.poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } const h = { P: l.poly, x0, y0, x1, y1 }; for (let i = Math.floor(x0 / 6); i <= Math.floor(x1 / 6); i++) for (let j = Math.floor(y0 / 6); j <= Math.floor(y1 / 6); j++) { const k = i * 4096 + j; (H.get(k) || H.set(k, []).get(k)).push(h); } }
  const more = _ctyKept(C) ? 0 : .06;   // (the net that is kept is written down in rounded numbers: made with a little more room than it is walked with)
  const solid = (x, y) => (H.get(key(x, y)) || []).some(h => x > h.x0 && x < h.x1 && y > h.y0 && y < h.y1 && inside(h.P, x, y)), Q4 = 4, W4 = 1540, seen = new Uint8Array(W4 * W4), open = (x, y, m, e) => _ctyMap(x, y, m || .2, e) && !solid(x, y) /* (just there: rounded to a quarter of a cell a way went through the edge of a lamp or a bin) */, openQ = (x, y) => { const i = Math.round(y * Q4) * W4 + Math.round(x * Q4), v = seen[i]; if (v) return v === 1; const o = _ctyMap(Math.round(x * Q4) / Q4, Math.round(y * Q4) / Q4, .2, more) && !solid(x, y); seen[i] = o ? 1 : 2; return o; };   // (asked again and again: kept by the quarter of a cell)
  const clear = (ax, ay, bx, by, m) => { const l = Math.hypot(bx - ax, by - ay), n = Math.ceil(l / .15); let i = 1, e = n; if (n > 1) { const h = Math.ceil(.7 / l * n); if (!open(ax, ay, m, more)) i += h; if (!open(bx, by, m, more)) e -= h; }   /* (who leans on a wall or stands at a stall steps away from it first) */ for (; i < e; i++) if (!open(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, m, more)) return false; return true; };
  /** Round whatever is in the way: the corners of a short way over the ground from a to b, both left out. null: there is none near. */
  const round = (ax, ay, bx, by, lim) => {
    const S = 1024, k0 = Math.round(ay * 2) * S + Math.round(ax * 2), k1 = Math.round(by * 2) * S + Math.round(bx * 2), F = new Map([[k0, -1]]), D = new Map([[k0, 0]]), Q = [[[k0, 0]]], est = (k) => Math.hypot((k % S) / 2 - bx, (Math.floor(k / S) / 2 - by) * .8); let n = 0, hit = k0 === k1; Q.length = 1; const b0 = est(k0); let bi = 0;
    while (!hit) { while (bi < Q.length && !(Q[bi] && Q[bi].length)) bi++; if (bi >= Q.length || ++n > lim) return null; const [k, d] = Q[bi].pop(); if (d > D.get(k)) continue; if (k === k1) { hit = true; break; } const x = k % S, y = Math.floor(k / S); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { if (!u && !v) continue; const q = (y + v) * S + x + u, e = d + Math.hypot(u * .5, v * .4); if (D.has(q) && D.get(q) <= e) continue; if (q !== k1 && !openQ((x + u) / 2, (y + v) / 2)) continue; if (!clear(k === k0 ? ax : x / 2, k === k0 ? ay : y / 2, q === k1 ? bx : (x + u) / 2, q === k1 ? by : (y + v) / 2)) continue;   /* (each step from where they really are, all along it) */ D.set(q, e); F.set(q, k); const b = Math.max(0, Math.round((e + est(q) - b0) * 4)); (Q[b] = Q[b] || []).push([q, e]); if (b < bi) bi = b; } }
    let P = [[bx, by]]; for (let k = F.get(k1); k != null && k >= 0 && k !== k0; k = F.get(k)) P.push([(k % S) / 2, Math.floor(k / S) / 2]); P.push([ax, ay]); P.reverse(); const out = [P[0]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 14); while (j > i + 1 && !clear(P[i][0], P[i][1], P[j][0], P[j][1])) j--; out.push(P[j]); i = j; } return out.slice(1, -1);
  };
  const way = (a, b, lim) => { if (clear(N[a].x, N[a].y, N[b].x, N[b].y)) { link(a, b); return true; } const P = round(N[a].x, N[a].y, N[b].x, N[b].y, lim || 700); if (!P) return false; let l = a; for (const p of P) { const i = add(p[0], p[1], 1.2, N[a].s); link(l, i); l = i; } link(l, b); return true; };
  /** The nearest bit of open ground, not far. */
  const spot = (x, y, r) => { if (open(x, y, .3, more)) return [x, y]; for (let d = .35; d <= r; d += .35) for (let i = 0; i < 12; i++) { const X = x + Math.cos(i * TAU_ / 12) * d, Y = y + Math.sin(i * TAU_ / 12) * d; if (open(X, Y, .3, more)) return [X, Y]; } return open(x, y, .2, more) ? [x, y] : null; }, TAU_ = Math.PI * 2;
  const kept = _ctyKept(C); if (kept) { const n = kept.net.n, l = kept.net.l; for (let i = 0; i < n.length; i += 4) { add(n[i], n[i + 1], n[i + 2], n[i + 3]); if (i % 800 === 0) yield; } for (let i = 0; i < l.length; i += 2) { link(l[i], l[i + 1]); if (i % 400 === 0) yield; } }
  let si = 0; if (!kept) for (const s of C.streets || []) { let last = -1; const L = s.line; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[i + 1], n = b ? Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)) : 1; for (let j = 0; j < n; j++) { const u = j / n, p = spot(b ? a[0] + (b[0] - a[0]) * u : a[0], b ? a[1] + (b[1] - a[1]) * u : a[1], Math.min(1.8, (s.w || 3) / 2)); if (!p) continue; const id = add(p[0], p[1], s.w || 3, si); if (last >= 0) way(last, id); last = id; yield; } } si++; }
  // across the open floors
  let pi = 0; if (!kept) for (const p of C.places || []) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p.poly) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } const mine = [], st = Math.max(2.6, Math.min(5, Math.sqrt((x1 - x0) * (y1 - y0)) / 6)); for (let y = y0 + st / 2; y < y1; y += st) for (let x = x0 + st / 2; x < x1; x += st) if (inside(p.poly, x, y)) { const q = spot(x, y, st * .4); if (q) mine.push(add(q[0], q[1], st * .6, -1 - pi)); } yield; for (const i of mine) { for (const [d, j] of near(N[i].x, N[i].y, st * 1.5)) if (j !== i && clear(N[i].x, N[i].y, N[j].x, N[j].y)) link(i, j); yield; } pi++; }
  // where two streets meet
  if (!kept) for (let i = 0, m = N.length; i < m; i++) { let n = 0; for (const [d, j] of near(N[i].x, N[i].y, 8)) if (N[j].s !== N[i].s && d < (N[i].w + N[j].w) / 2 + 1.4 && n < 3 && clear(N[i].x, N[i].y, N[j].x, N[j].y)) { link(i, j); n++; } yield; }
  // and pieces of the net that lie near one another and still have no way across: round the corner, if there is one
  if (!kept) for (let i = 0, m = N.length; i < m; i++) { let n = 0; for (const [d, j] of near(N[i].x, N[i].y, 9)) { if (n > 3) break; if (root(i) === root(j)) continue; n++; way(i, j, 900); } yield; }
  const G = { C, N, near, clear, solid, open, round, root, on: new Map() }, size = new Map(); for (let i = 0; i < N.length; i++) { const r = root(i); size.set(r, (size.get(r) || 0) + 1); } G.big = (i) => size.get(root(i)) || 0; if (kept) for (const q of kept.on) G.on.set(q[0], q.length > 1 ? { n: q[1], P: q[2] } : null); return G;
}
/** Is this spot free to stand on, with m to spare at the edges, as everything stands just now (what is built in this garden, the stalls of the day)? For a step aside on the spot. (Without the map, in a tool, everything is.) */
function _ctyFoot(x, y, m, more) { if (typeof _m6Data !== 'function' || GARDEN_WORLD.v < 7) return true; const L = _m6Data(), k = Math.min(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1; if (x < 1 || y < 1 || x > k || y > k) return false; return _m6In(L, 0, x, y) >= (m || .17) && !_m6Hit(L, 0, x, y, .17 + (more || 0), .11 + (more || 0)); }
/** The same by the map alone, with its trees: not what a garden has built or felled, nor what stands in the street for a day. Everybody's walks and stops are worked out from this, whenever and wherever they are:
 *  a page that worked some out in its own garden, and then came to a friend's, had people walking other streets than the friend saw. */
function _ctyMap(x, y, m, more) {
  if (typeof _m6Data !== 'function' || GARDEN_WORLD.v < 7) return true; const L = _m6Data(), k = Math.min(GARDEN_WORLD.cols, GARDEN_WORLD.rows) - 1; if (x < 1 || y < 1 || x > k || y > k) return false; if (_m6Sdf(L.base || L.full, x, y) < (m || .17)) return false;
  const l = L.at[0][Math.floor(y) * GARDEN_WORLD.cols + Math.floor(x)], z = y * .8, g = (.17 + .11 * .8 + (more || 0) * 1.8) / 2 + .02, on = (b) => { const dx = x - b.x, dz = z - b.z; return b.round ? dx * dx + dz * dz < (Math.max(b.hx, b.hz) + g) ** 2 : Math.abs(dx * b.c - dz * b.s) < b.hx + g && Math.abs(dx * b.s + dz * b.c) < b.hz + g; };
  if (l) for (const b of l) if (!b.fo && on(b)) return false; if (typeof _fosFell !== 'undefined' && _fosFell.size) for (const b of _fosFellAt().get(Math.floor(y) * GARDEN_WORLD.cols + Math.floor(x)) || []) if (on(b)) return false; return true;
}
/** The 3D side has set the map's trees out (again): whatever was worked out before that is worked out anew, or it would stay as the page happened to find it. */
function _ctyNews() {
  const k = typeof _fos !== 'undefined' && _fos.grew || 0; if (_ctl.grew === k) return; _ctl.grew = k; _ctl.G = _ctl.make = _ctl.job = null; for (const M of [_ctl.legs, _ctl.about, _ctl.routes]) M.clear(); _ctyWalls = new WeakMap(); _ctyDoorPts = new WeakMap(); _ctyCors.H = null; _cta.of = null; Object.assign(_ctq, { C: null, L: null, make: null, of: null });
}
function _ctyOpen(x, y) { return _ctyMap(x, y) && !_ctyGraph().solid(x, y); }
/** The makings below come in two forms: the one with a star stops now and then (cityTick goes on with it in the next picture), the plain one runs it to its end. */
const _ctyRun = (g) => { for (;;) { const q = g.next(); if (q.done) return q.value; } };
/** The corner of the net a point belongs to, and the way there: {n, P: corners between}, or null when there is no way. */
const _ctyOn = (x, y) => _ctyRun(_ctyOnBy(x, y));
function* _ctyOnBy(x, y) {
  const G = _ctyGraph(), k = Math.round(x * 4) * 4096 + Math.round(y * 4), had = G.on.get(k); if (had !== undefined) return had; const kx = Math.round(x * 100) * 65536 + Math.round(y * 100), own = G.onx || (G.onx = new Map()), had1 = own.get(kx); if (had1 !== undefined) return had1;   /* (kept for this very point: by the quarter of a cell the one who asked first answered for the next, and on two pages it is not the same one who asks first) */ const L = G.near(x, y, 12), N = G.N; let r = null; for (let i = 0; i < L.length && i < 10 && !r; i++) if (G.big(L[i][1]) > 11 && G.clear(x, y, N[L[i][1]].x, N[L[i][1]].y)) r = { n: L[i][1], P: [] };
  for (let i = 0, t = 0; i < L.length && t < 3 && !r; i++) if (G.big(L[i][1]) > 11) { t++; yield; const P = G.round(x, y, N[L[i][1]].x, N[L[i][1]].y, 900); if (P) r = { n: L[i][1], P }; } own.set(kx, r); if (!_ctyKept(G.C)) G.on.set(k, r); return r;   // (what the build keeps, 94-garden-city-0solve.js, is by the quarter)
}
/** From corner to corner, the shortest way: a list of corners, or null. Kept both ways round. */
function* _ctyViaBy(a, b) {
  if (a > b) { const L = yield* _ctyViaBy(b, a); return L && L.slice().reverse(); }   // (always looked for from the same end: of two ways as long as one another everybody finds the same)
  const G = _ctyGraph(), k = a * 65536 + b, had = _ctl.routes.get(k); if (had !== undefined) return had; const N = G.N, n = N.length; if (!G.D) { G.D = new Float32Array(n); G.F = new Int32Array(n); G.M = new Int32Array(n); G.Z = new Int32Array(n); G.t = 0; } const D = G.D, F = G.F, M = G.M, Z = G.Z, B = N[b], K = [], I = []; let t = ++G.t; const est = (m) => Math.hypot(N[m].x - B.x, (N[m].y - B.y) * .8);
  const push = (v, m) => { let i = K.length; K.push(v); I.push(m); while (i) { const p = (i - 1) >> 1; if (K[p] <= v) break; K[i] = K[p]; I[i] = I[p]; i = p; } K[i] = v; I[i] = m; }, pop = () => { const r = I[0], v = K.pop(), m = I.pop(), l = K.length; if (l) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= l) break; if (c + 1 < l && K[c + 1] < K[c]) c++; if (v <= K[c]) break; K[i] = K[c]; I[i] = I[c]; i = c; } K[i] = v; I[i] = m; } return r; };
  const begin = () => { K.length = I.length = 0; D[a] = 0; M[a] = t; F[a] = -1; push(est(a), a); }; begin(); let ok = false, went = 0; while (K.length) { if (++went % 120 === 0) { yield; if (G.t !== t) { t = ++G.t; begin(); } }   /* (another search used the same tables meanwhile: from the start) */ const m = pop(); if (m === b) { ok = true; break; } if (Z[m] === t) continue; Z[m] = t; const to = N[m].to; for (let i = 0; i < to.length; i++) { const q = to[i][0], d = D[m] + to[i][1]; if (M[q] !== t || d < D[q]) { M[q] = t; D[q] = d; F[q] = m; push(d + est(q), q); } } }
  let L = null; if (ok) { L = []; for (let m = b; m >= 0; m = F[m]) L.push(m); L.reverse(); } if (_ctl.routes.size > 6000) _ctl.routes.clear(); _ctl.routes.set(k, L); return L;
}
/** The way from one point to another, along the streets: [[x, y, w]], or null where there is none. */
const _ctyRoute = (ax, ay, bx, by) => _ctyRun(_ctyRouteBy(ax, ay, bx, by));
function* _ctyRouteBy(ax, ay, bx, by) {
  const G = _ctyGraph(), N = G.N, A = [ax, ay, .4], B = [bx, by, .4]; if (Math.hypot(ax - bx, ay - by) < 6 && G.clear(ax, ay, bx, by)) return [A, B]; const a = yield* _ctyOnBy(ax, ay); yield; const b = yield* _ctyOnBy(bx, by); if (!a || !b) return null; yield; const pa = a.P.map(p => [p[0], p[1], .4]), pb = b.P.map(p => [p[0], p[1], .4]).reverse(); const L = a.n === b.n ? [a.n] : yield* _ctyViaBy(a.n, b.n); return L ? [A, ...pa, ...L.map(n => [N[n].x, N[n].y, N[n].w]), ...pb, B] : null;
}
/** That way for one walker: on their own side of the street wherever there is room, else in its middle. {P: [[x, y, l]], l} with l the length walked so far, in units; null: no way. */
const _ctyWalk = (ax, ay, bx, by, lane) => _ctyRun(_ctyWalkBy(ax, ay, bx, by, lane));
function* _ctyWalkBy(ax, ay, bx, by, lane) {
  const R = yield* _ctyRouteBy(ax, ay, bx, by); if (!R) return null; yield; const G = _ctyGraph(), n = R.length, O = R.map((r, i) => i && i < n - 1 ? lane * Math.max(0, r[2] / 2 - .75) : 0), at = (i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = (b[1] - a[1]) * .8, m = Math.hypot(dx, dy) || 1; return [R[i][0] - dy / m * O[i], R[i][1] + dx / m * O[i] / .8]; }, Q = R.map((r, i) => at(i));
  for (let i = 1; i < n - 1; i++) for (let t = 0; t < 3 && O[i] && !G.open(Q[i][0], Q[i][1]); t++) { O[i] = t > 1 ? 0 : O[i] * .55; Q[i] = at(i); }
  for (let t = 0; t < 3; t++) { yield; let bad = 0; for (let i = 1; i < n; i++) if ((O[i] || O[i - 1]) && !G.clear(Q[i - 1][0], Q[i - 1][1], Q[i][0], Q[i][1])) { bad = 1; for (const j of [i - 1, i]) { O[j] = t ? 0 : O[j] * .4; Q[j] = at(j); if (O[j] && !G.open(Q[j][0], Q[j][1])) { O[j] = 0; Q[j] = at(j); } } } if (!bad) break; }
  const P = []; let l = 0; for (const [x, y] of Q) { const q = P[P.length - 1]; if (q) { const d = Math.hypot(x - q[0], (y - q[1]) * .8); if (d < .05 && P.length > 1) continue; l += d; } P.push([x, y, l]); } return { P, l };
}

/* ---------- one person's day ---------- */
let _ctyDoorPts = new WeakMap();
/** Where somebody stands who has just come out: before the door, on open ground. */
const _ctyDoorPt = (h) => { const d = h.door, had = _ctyDoorPts.get(d); if (had) return had; let p = [d.x + d.nx * .7, d.y + d.ny * .7 / .8]; out: for (const a of [.7, .9, .55, 1.15, 1.45, 1.8]) for (const b of [0, .3, -.3, .6, -.6]) { const x = d.x + d.nx * a - d.ny * b, y = d.y + (d.ny * a + d.nx * b) / .8; if (_ctyMap(x, y)) { p = [x, y]; break out; } } _ctyDoorPts.set(d, p); return p; };
function _ctyHomeOf(id) { const r = cityResident(id); if (!r) return null; if (r.made) { const m = /^m-(.+)-\d$/.exec(id), h = cityHome(m[1]); return h && h.kind === 'shop' ? (cityHomes().find(q => q.keeper === id) || h) : h; } return cityHome(_cty.rows.get(id)._home || _cty.rows.get(id)._shop); }
function _ctyShopOf(id) { const r = cityResident(id); if (!r) return null; if (r.made) { const h = cityHome(/^m-(.+)-\d$/.exec(id)[1]); return h && h.kind === 'shop' ? h : null; } return cityHome(_cty.rows.get(id)._shop); }
/** The nearest house of a use, its room if it has one; one person keeps to the same one. */
function _ctyUse(list, id, H) {
  const want = list.split('|'), all = cityHomes().filter(h => h.kind === 'shop'), [x, y] = _ctyDoorPt(H); for (const u of want.slice().sort((a, b) => gardenHash(id + a) - gardenHash(id + b))) { let best = null, bd = 60; for (const h of all) if (h.use === u) { const d = Math.hypot(h.door.x - x, h.door.y - y) + gardenHash(id + h.id) % 9; if (d < bd) { bd = d; best = h; } } if (best) return best; } return null;
}
/** The day as blocks: [{t0, t1 (seconds), act, room, home (the place's row), stand, out}] */
function _ctyDay(id, T) {
  const k = id + '|' + T.iso + '|' + (T.wet || T.snow ? 1 : 0); let D = _ctl.days.get(k); if (D) return D; if (_ctl.iso !== T.iso) { _ctl.iso = T.iso; _ctl.days.clear(); _ctl.legs.clear(); }
  const r = cityResident(id), H = _ctyHomeOf(id); if (!r || !H) return null; const shop = _ctyShopOf(id), base = shop && (/^(night-cafe|casino|inn)$/.test(shop.use) || r.made && /^(cafe|tavern)$/.test(shop.use)) ? 'tavern' : r.day && CITY_DAYS[r.day.base] ? r.day.base : 'house', R = _ctyRand('day|' + id + '|' + T.iso), dow = new Date(T.iso + 'T12:00:00Z').getUTCDay(), shift = Math.round((R() - .5) * 1500); let rows = CITY_DAYS[base].map(q => q.slice());
  if (dow === 0 && !/tavern|night|child/.test(base)) rows = CITY_DAYS.house.map(q => q.slice());   // (Sunday: the shutters stay down)
  if (shop && (CITY_SHOPS[shop.use] || {}).always && shop.who[0] === id) rows = [[0, 'sell', 'work', 'counter']];   // (one of the shops a garden cannot do without)
  if (r.day && r.day.evening) { const L = r.day.evening, w = L.reduce((a, q) => a + q[1], 0); let z = R() * w, p = 'home'; for (const q of L) { z -= q[1]; if (z <= 0) { p = q[0]; break; } } const i = rows.findIndex(q => q[0] >= 19.4 && q[0] < 21); if (i >= 0) rows[i] = p === 'tavern' ? [rows[i][0], 'drink', 'use:tavern|inn|cafe', 'sit'] : p === 'wander' ? [rows[i][0], 'stroll', 'out:stroll'] : rows[i]; }
  // an evening is not always a book: some go out to where there is a fire and company, the rest mend, write, drink something, or sit
  { const q = _ctyRand('eve|' + id + '|' + T.iso), z = q(), i = rows.findIndex(q => q[0] >= 18.4 && /^(read|window)$/.test(q[1]) && q[2] === 'home'); if (i >= 0) { const h = rows[i][0]; rows[i] = z < .34 && base !== 'tavern' ? [Math.min(h, 19.4 + q() * 1.2), 'drink', 'use:tavern|inn|cafe', 'sit'] : z < .5 ? rows[i] : z < .64 ? [h, 'mend', 'home', 'easy'] : z < .76 ? [h, 'write', 'home', 'sit'] : z < .87 ? [h, 'drink', 'home', 'easy'] : z < .94 ? [h, 'warm', 'home', 'fire'] : [h, 'rest', 'home', 'easy']; if (i && rows[i][0] <= rows[i - 1][0] + .3) rows[i][0] = rows[i - 1][0] + .3; }
    const n = rows.findIndex(q => q[0] >= 11 && q[0] < 14.2 && q[1] === 'eat' && q[2] === 'home'); if (n >= 0 && q() < .4) rows[n] = [rows[n][0], 'eat', 'use:cafe|inn|tavern|tea', 'sit']; }
  const B = rows.map(([h, act, place, stand]) => { let t0 = h * 3600 + (h ? shift : 0), room = H, out = ''; if (place === 'work') room = shop || H; else if (place.startsWith('use:')) { room = _ctyUse(place.slice(4), id, H) || H; if (room === H) { act = 'read'; stand = 'easy'; } } else if (place.startsWith('out:')) { out = place.slice(4); if ((T.wet || T.snow) && /stroll|errand|sweep|play/.test(out) && R() < .55) { out = ''; act = 'window'; stand = 'window'; } } return { t0, act, h: room, room: room.id, stand: stand || 'idle', out }; });
  B.forEach((b, i) => { b.i = i; b.t1 = i < B.length - 1 ? B[i + 1].t0 : 86400; b.k = k + '|' + i; }); _ctl.days.set(k, B); return B;
}
/** What is about where somebody lives, looked up once: shops, stalls, seats, corners to walk to. */
function _ctyAbout(id, p) {
  let A = _ctl.about.get(id); if (A) return A; const G = _ctyGraph(), C = G.C, near = (r, f) => (C.spots || []).filter(s => f(s) && Math.hypot(s.at[0] - p[0], s.at[1] - p[1]) < r), shops = cityHomes().filter(h => h.kind === 'shop' && Math.hypot(h.door.x - p[0], h.door.y - p[1]) < 46);
  A = { shops, nodes: _ctyCorners(G.near(p[0], p[1], 34).map(q => q[1]).filter(q => G.big(q) > 11), G), by: cityHomes().filter(h => h.door && h.door.nx != null && Math.hypot(h.door.x - p[0], h.door.y - p[1]) < 46), haul: _ctyGoods().goods.filter(t => Math.hypot(t.x - p[0], t.y - p[1]) < 60), sit: near(44, s => /cafe|tables|gathering|busker|queue/.test(s.kind) && _ctyHas(s)), stalls: _ctyGoods().stalls.filter(t => Math.hypot(t.x - p[0], t.y - p[1]) < 50), kids: near(40, s => /gathering|yard|busker|playground/.test(s.kind) && _ctyHas(s)), depot: shops.filter(h => /chandler|cooper|smithy|fishmonger|grocer|tavern|inn|butcher|wine|bakery/.test(h.use)) }; _ctl.about.set(id, A); return A;
}
/** A place to stand by a spot of the plan: along a stall's front, or round the edge of anything else, facing in; the k-th of eight. */
function _ctyBy(s, k) {
  const G = _ctyGraph(), n = 8, a = (s.turn || 0) * Math.PI / 180, r = s.r || 2; let x = s.at[0], y = s.at[1], fx = x, fy = y; for (let i = 0; i < 28; i++) { const j = i % 14, row = s.kind === 'market-row'; if (row) { const u = ((k + j) % n / (n - 1) - .5) * 1.7 * r, f = (k % 2 ? 1 : -1) * 1.5; x = s.at[0] + Math.cos(a) * u - Math.sin(a) * f; y = s.at[1] + (Math.sin(a) * u + Math.cos(a) * f) / .8; fx = x + Math.sin(a) * f; fy = y - Math.cos(a) * f / .8; } else { const q = a + k / n * Math.PI * 2 + j * .5, d = Math.min(r, 3) * (.72 + (j % 5) * .2); x = s.at[0] + Math.cos(q) * d; y = s.at[1] + Math.sin(q) * d / .8; } if (G.open(x, y, .2, row || i > 13 ? 0 : .3) && !_ctyWay(x, y)) return { p: [x, y], fx, fy }; } return null;   /* (first with room for the stools round a table, which are no part of its body; where there is none, as close as they can) */
}
/* ---------- what they stop for ----------
   Nobody stops out in the open looking at nothing. Whoever waits does it by a house, the wall behind them and the street before them; before a shop some look
   in at its window. Whoever fetches something fetches it from where goods lie, and buys at a stall's own front. All from the kinds on the map. */
const _CTY_GOODS = /^(barrels?-(?!organ)|crates-|yard-(sacks|barrels)|ld-(barrels|churn|woodhut|woodshed)|hand-cart|sack-barrow|cart$|fish-crates|baskets$|log-(pile|stack)|woodpile|haystack|rope-coil|net-winch)/, _ctyGds = { T: null, goods: [], stalls: [] };
let _ctyWalls = new WeakMap();
/** The places to stop at by one house: [[x, y], with f: the point they look at]. */
function _ctyWallBy(h) {
  let L = _ctyWalls.get(h); if (L) return L; L = []; const d = h.door, G = _ctyGraph(); if (d && d.nx != null) for (const e of [.2, 0]) if (!L.length) for (const s of [1, -1]) { const k = .95 + gardenHash('st' + h.id + s) % 5 / 10, look = h.kind === 'shop' && s > 0; for (const o of [.42, .55, .7]) { const p = [d.x + d.nx * o - d.ny * s * k, d.y + (d.ny * o + d.nx * s * k) / .8]; if (!G.open(p[0], p[1], .2, e) || _ctyWay(p[0], p[1])) continue; const w = look ? -1 : 1; p.f = [p[0] + d.nx * w, p[1] + d.ny * w / .8]; L.push(p); break; } }   /* (first with an elbow's room to whatever stands there: a table's stools are no part of its body) */ _ctyWalls.set(h, L); return L;
}
/** The nearest of them to (x, y) among the houses H: one of the first few, by the number n; null when there is none within r. */
function _ctyStopBy(H, x, y, n, r) { const L = []; for (const h of H) { const d = Math.hypot(h.door.x - x, h.door.y - y); if (d < (r || 9)) L.push([d, h]); } L.sort((a, b) => a[0] - b[0]); const Q = []; for (const [, h] of L) { for (const p of _ctyWallBy(h)) Q.push(p); if (Q.length > 4) break; } return Q.length ? Q[n % Q.length] : null; }
/** Of the corners one can walk to, those with a house to stop by (all of them where there is none at all). */
const _ctyCors = { H: null, M: new Map() };
function _ctyCorners(L, G) { const H = cityHomes(); if (_ctyCors.H !== H) { _ctyCors.H = H; _ctyCors.M.clear(); } const Q = L.filter(i => { let v = _ctyCors.M.get(i); if (v == null) { const m = G.N[i]; _ctyCors.M.set(i, v = !!_ctyStopBy(H.filter(h => h.door && h.door.nx != null && Math.abs(h.door.x - m.x) < 13 && Math.abs(h.door.y - m.y) < 13), m.x, m.y, 0, 13)); } return v; }); return Q.length ? Q : L; }
/** Goods and stalls on the map: {x, y, a: the way it is turned, r: how far its edge is}. */
function _ctyGoods() {
  const D = typeof gardenIslandData === 'function' && GARDEN_WORLD.v >= 7 ? gardenIslandData() : null, T = D && D.things; if (!T) return _ctyGds; if (_ctyGds.T === T) return _ctyGds; _ctyGds.T = T; _ctyGds.goods = []; _ctyGds.stalls = [];
  for (const q of T.rows) { if (q[4]) continue; const k = T.kinds[q[0]], K = T.kind[k], stall = /^stall-(?!empty)/.test(k); if (!stall && !_CTY_GOODS.test(k)) continue; const F = K && K.foot || [-.4, .4, -.4, .4]; (stall ? _ctyGds.stalls : _ctyGds.goods).push({ x: q[1], y: q[2], a: (q[3] || 0) * Math.PI / 180, r: Math.max(Math.abs(F[0]), F[1], Math.abs(F[2]), F[3]) }); } return _ctyGds;
}
/** Is there anything at a spot of the plan to stand round (a fountain, a stall, tables)? One where nothing stands is no place to stop. */
const _ctyFull = new WeakMap(), _ctyHas = (s) => { let v = _ctyFull.get(s); if (v == null) { const D = typeof gardenIslandData === 'function' && GARDEN_WORLD.v >= 7 ? gardenIslandData() : null, T = D && D.things; v = !T || T.rows.some(q => !q[4] && Math.hypot(q[1] - s.at[0], (q[2] - s.at[1]) * .8) < 1.4 && (T.kind[T.kinds[q[0]]] || {}).h > .55); _ctyFull.set(s, v); } return v; };
/** What there is to look at from a spot: [x, y] of the nearest thing of some height within two steps, else of whatever else stands there, else where they looked already. By what is drawn, so it is the same for everybody. */
const _ctySeen = { T: null, M: new Map() };
function _ctySee(x, y, fx, fy) {
  const D = typeof gardenIslandData === 'function' && GARDEN_WORLD.v >= 7 ? gardenIslandData() : null, T = D && D.things; if (!T) return [fx, fy];
  if (_ctySeen.T !== T) { _ctySeen.T = T; _ctySeen.M.clear(); for (const q of T.rows) { const K = T.kind[T.kinds[q[0]]] || {}; if (q[4] || !(K.h > .55)) continue; const F = K.foot || [-.3, .3, -.3, .3], k = Math.floor(q[1] / 4) * 1024 + Math.floor(q[2] / 4); (_ctySeen.M.get(k) || _ctySeen.M.set(k, []).get(k)).push([q[1], q[2], Math.min(1.2, Math.max(Math.abs(F[0]), F[1], Math.abs(F[2]), F[3]))]); } }
  let b = null, bd = 2; const i = Math.floor(x / 4), j = Math.floor(y / 4); for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const q of _ctySeen.M.get(u * 1024 + v) || []) { const d = Math.hypot(q[0] - x, (q[1] - y) * .8) - q[2]; if (d < bd) { bd = d; b = q; } }
  if (b) return [b[0], b[1]];
  // nothing of that kind: whatever else stands there (a landmark, a house, water), told by where one cannot walk; close by a house one has it behind one and looks out
  const G = _ctyGraph(); for (let r = .5; r < 3.1; r += .35) for (let k = 0; k < 12; k++) { const c = Math.cos(k * Math.PI / 6) * r, d = Math.sin(k * Math.PI / 6) * r / .8; if (G.open(x + c, y + d)) continue; const w = r < 1.1 && _ctyMap(x + c, y + d, .2) ? -1 : 1; return [x + c * w, y + d * w]; }
  return [fx, fy];
}
/** Where to stand at it: before a stall's counter, or by goods on whichever side is free, facing it; null when nobody gets there. */
function _ctyAt(t, stall, n) {
  const G = _ctyGraph(); for (let j = 0; j < 8; j++) { const k = (n + j) % 8, u = stall ? (k % 4 - 1.5) * .52 : Math.sin(k * Math.PI / 4) * (t.r + .42), v = stall ? 1.28 + (k >> 2) * .5 : Math.cos(k * Math.PI / 4) * (t.r + .42), c = Math.cos(t.a), s = Math.sin(t.a), x = t.x + u * c + v * s, y = t.y + (v * c - u * s) / .8; if (G.open(x, y) && !_ctyWay(x, y)) return { p: [x, y], fx: stall ? t.x + u * c : t.x, fy: stall ? t.y - u * s / .8 : t.y }; } return null;
}
/** What a stretch of the day is made of: [{t0, t1, W: walk} | {t0, t1, x, y, fx, fy: looking at, pose, room, stand, prop}]. Out of doors it is cut in
 *  quarter hours that do not need each other: each begins where the last one ends, at a place its own number gives. */
function _ctyLegs(id, B, i, s) {
  const b = B[i], n = b.out ? Math.max(1, Math.round((b.t1 - b.t0) / 900)) : 1, dt = (b.t1 - b.t0) / n, j = Math.max(0, Math.min(n - 1, Math.floor((s - b.t0) / dt))), k = b.k + '|' + j, had = _ctl.legs.get(k); if (had) return had; if (_ctl.legs.size > 3000) _ctl.legs.clear();
  const make = _ctyLegsMake(id, B, i, s, b, n, dt, j, k); if (_ctl.soft) { _ctl.job = make; return _CTY_WAIT; } for (;;) { const q = make.next(); if (q.done) return q.value; }
}
/** (cityTick's own rounds never work one out in one go: they get this instead, and the making of it goes on a little every picture.) */
const _CTY_WAIT = Object.freeze([]);
function* _ctyLegsMake(id, B, i, s, b, n, dt, j, k) {
  const L = [], prev = B[i ? i - 1 : B.length - 1], next = B[(i + 1) % B.length], r = b.who || cityResident(id), pass = !!b.who, R0 = _ctyRand('pace|' + id), pace = (r.age < 14 ? 1.9 : r.age > 66 ? .82 : 1.12) * (.9 + R0() * .22) * (b.out === 'round' ? .85 : b.out === 'haul' ? .92 : 1), side = R0() < .82 ? 1 : -1, lane = side * (.35 + R0() * .6), R = _ctyRand('legs|' + k), pick = (A) => A[Math.floor(R() * A.length)];
  const go = function* (t, p, q, prop, pose) { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < .1) return t; const W = yield* _ctyWalkBy(p[0], p[1], q[0], q[1], lane); if (!W) { L.push({ t0: t, t1: t + 40, room: 'street', stand: '' }); return t + 40; } const d = W.l / pace; L.push({ t0: t, t1: t + d, W, sp: pace, prop, pose }); return t + d; }, stay = (t, d, p, o) => { L.push(Object.assign({ t0: t, t1: t + d, x: p[0], y: p[1] }, o)); return t + d; }, done = () => { _ctl.legs.set(k, L); return L; };
  if (!b.out) { if (prev.h.lot !== b.h.lot && b.t0 > 1) yield* go(b.t0, _ctyDoorPt(prev.h), _ctyDoorPt(b.h)); return done(); }
  const G = _ctyGraph(), out = b.out, home = b.at || _ctyDoorPt(_ctyHomeOf(id)), A = _ctyAbout(id, home), work = _ctyShopOf(id) || (pass ? null : _ctyHomeOf(id)), stall = out === 'sell' && _ctyPosts() && _ctq.mind && _ctq.mind.get(id) || null, corner = (x) => { const m = G.N[A.nodes[gardenHash(id + '|' + b.k + '|' + x) % A.nodes.length]]; return m ? _ctyStopBy(A.by, m.x, m.y, gardenHash(id + 'w' + x), 13) || _ctyAside(m.x, m.y) : home; };
  const mind = stall ? [stall.g[0], stall.g[1], stall.fx, stall.fz / .8] : null;
  const anchor = (x) => pass ? _ctyDoorPt(A.shops[gardenHash(b.k + x) % A.shops.length]) : x <= 0 ? _ctyDoorPt(prev.h) : x >= n ? _ctyDoorPt(next.h) : out === 'sweep' ? _ctyDoorPt(work) : mind && out === 'sell' ? mind.slice(0, 2) : corner(x);
  yield; let t = b.t0 + j * dt, at = anchor(j); const t1 = t + dt, end = anchor(j + 1), homeAt = [null, 0], home1 = function* () { if (homeAt[0] !== at) { const W = yield* _ctyWalkBy(at[0], at[1], end[0], end[1], lane); homeAt[0] = at; homeAt[1] = W ? W.l / pace : 40; } return t1 - homeAt[1] - 1; }; if (pass) t = stay(t, R() * 60, at, { room: 'street', stand: '' });
  if (out === 'sweep') { const d = work.door, D = _ctyDoorPt(work); t = yield* go(t, at, D, 'broom'); at = D; while (t < t1 - 40) { const v = R(), u = (v < .5 ? -1 : 1) * (.8 + (v * 2 % 1) * .5) /* (to either side of the door, never right before it) */, q = [D[0] - d.ny * u + d.nx * .3, D[1] + (d.nx * u + d.ny * .3) / .8]; if (G.clear(at[0], at[1], q[0], q[1]) && G.open(q[0], q[1])) { L.push({ t0: t, t1: t + 2, W: _ctyLine(at, q), sp: .6, prop: 'broom' }); at = q; t += 2; } t = stay(t, 9 + R() * 16, at, { pose: R() < .8 ? 'sweep' : 'idle', prop: 'broom', fx: at[0] + d.nx, fy: at[1] + d.ny }); } }
  else if (mind) { const q = mind.slice(0, 2), S = [stall.x, stall.y], hop = Math.max(.05, _ctyLine(q, S).l); t = yield* go(t, at, q); at = q; L.push({ t0: t, t1: t + hop / .7, W: _ctyLine(q, S), sp: .7 }); t += hop / .7; const off = (yield* home1()) - hop / .7; while (t < off - 10) t = stay(t, 14 + R() * 30, S, { tight: 1, pose: pick(['counter', 'idle', 'talk', 'beckon', 'idle']), fx: S[0] + mind[2], fy: S[1] + mind[3] }); L.push({ t0: t, t1: t + hop / .7, W: _ctyLine(S, q), sp: .7 }); t += hop / .7; }
  else {
    const bag = out === 'errand' ? R() < .6 ? 'basket' : '' : out === 'round' && !pass ? 'lantern' : ''; let load = 0;
    const far = (p) => !p || t + (Math.hypot(p[0] - at[0], (p[1] - at[1]) * .8) + Math.hypot(p[0] - end[0], (p[1] - end[1]) * .8)) * 1.15 / pace > t1 - 12;   // (no use setting out for it)
    for (let q = 0; q < 18; q++) {
      yield; const till = (yield* home1()); if (t > till - 20) break; const z = R(), l0 = L.length, t00 = t, at0 = at;
      if (out === 'haul') { load = !load; const w = load && A.haul.length ? _ctyAt(pick(A.haul), false, Math.floor(R() * 8)) : A.depot.length ? { p: _ctyAside(..._ctyDoorPt(pick(A.depot)).slice(0, 2)) } : { p: corner(q + 'h' + j) }; if (!w || far(w.p)) { load = !load; continue; } const prop = load ? '' : id.length % 3 ? 'sack' : 'crate'; t = yield* go(t, at, w.p, prop, prop ? 'load' : ''); at = w.p; t = stay(t, 8 + R() * 14, at, { pose: load ? 'lift' : pick(['idle', 'stretch', 'look']), fx: w.fx, fy: w.fy }); }
      else if (out === 'errand' && z < .5 && A.shops.length) { const h = pick(A.shops), p = _ctyDoorPt(h); if (far(p)) continue; t = yield* go(t, at, p, bag); at = p; t = stay(t, 30 + R() * 60, p, { room: h.id, stand: 'door', act: 'shop' }); }
      else if (out === 'errand' && z < .86 && A.stalls.length) { const w = _ctyAt(pick(A.stalls), true, Math.floor(R() * 8)); if (!w || far(w.p)) continue; t = yield* go(t, at, w.p, bag); at = w.p; t = stay(t, 14 + R() * 26, at, { pose: pick(['look', 'talk', 'idle', 'point']), fx: w.fx, fy: w.fy, prop: bag }); }
      else if (out === 'play' && A.kids.length) { const w = _ctyBy(A.kids[gardenHash(id + j) % A.kids.length], Math.floor(R() * 8)); if (!w || far(w.p)) continue; t = yield* go(t, at, w.p); at = w.p; t = stay(t, 4 + R() * 12, at, { pose: pick(['idle', 'cheer', 'ground', 'talk']), fx: w.fx, fy: w.fy }); }
      else if (out === 'stroll' && z < .45 && A.sit.length) { const w = _ctyBy(pick(A.sit), Math.floor(R() * 8)); if (!w || far(w.p)) continue; t = yield* go(t, at, w.p); at = w.p; const see = _ctySee(at[0], at[1], w.fx, w.fy); t = stay(t, 24 + R() * 60, at, { pose: pick(['idle', 'look', 'look', 'listen']), fx: see[0], fy: see[1] }); }
      else { const w = corner(q + 'c' + j); if (far(w)) continue; t = yield* go(t, at, w, bag); at = w; if (R() < .55) { const see = at.f || _ctySee(at[0], at[1], at[0] + R() - .5, at[1] + R() - .5); t = stay(t, 5 + R() * (out === 'round' ? 22 : 14), at, { pose: pick(['look', 'idle', 'stretch', 'look']), prop: bag, fx: see[0], fy: see[1] }); } }
      const lost = L[l0] && L[l0].room === 'street'; /* (no way there: another place then, and nobody is gone from the street meanwhile) */ if (lost || t > (yield* home1())) { L.length = l0; t = t00; at = at0; if (lost) { if (out === 'haul') load = !load; continue; } if ((yield* home1()) - t > 90) continue; break; }   // (too far to be back in time: not that one)
    }
    yield; let w = (yield* home1()); if (w > t + 8) { const a = at.f ? at : w > t + 14 && _ctyStopBy(A.by, at[0], at[1], gardenHash(id + 'e' + j), 13) || _ctyAside(at[0], at[1]); if (a[0] !== at[0] || a[1] !== at[1]) { t = yield* go(t, at, a, bag); at = a; w = (yield* home1()); } }   /* (who waits does it beside a door, not in it) */ if (w > t + 1) { const see = at.f || _ctySee(at[0], at[1], at[0] + R() - .5, at[1] + .6); t = stay(t, w - t, at, { pose: pick(['idle', 'look', 'think']), prop: bag, fx: see[0], fy: see[1] }); }
  }
  t = yield* go(t, at, end, L.length && L[L.length - 1].prop === 'basket' ? 'basket' : ''); if (pass) stay(t, 200, end, { room: 'street', stand: '' }); return done();
}
/* ---------- passers-by: people of no address, in from the country, off the tram, on their way through ---------- */
/** How full the streets are at an hour, 0 to 1. wet: how much the weather keeps people in (rain 1, snow a little). */
/** How full the towns are altogether: 1 crowded (some 75 within 20 units on the main square at noon), .25 about 30; residents keep their days. The same number for everybody, or friends would not see the same people. */
const CITY_FULL = { n: .5 };
const _ctyBusy = (h, wet) => { const K = [[0, .1], [2, .02], [5, .05], [7, .45], [9, .8], [12, 1], [14, .8], [17, 1], [19, .75], [21, .5], [23, .22], [24, .1]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= h) i++; const [a, u] = K[i], [b, v] = K[i + 1]; return (u + (v - u) * (h - a) / (b - a)) * (1 - .55 * (wet || 0)); };
const _ctyWet = (T) => T.wet ? 1 : T.snow ? .25 : 0;
/** One of them for every home, near that home. */
function _ctyPass() { const H = cityHomes(); if (_ctl.pass && _ctl.pass.H === H) return _ctl.pass; const L = [], n = H.length; H.forEach((h, i) => { L.push({ id: 'p-' + h.id, h, u: ((i * 7919) % n + .5) / n }); }); L.H = H; return _ctl.pass = L; }
const _CTY_PASS = ['errand', 'stroll', 'errand', 'haul', 'stroll', 'errand', 'round'];
function _ctyPassRow(id) { if (id.startsWith('s-')) return _ctyPostRow(id); let r = _ctl.prow.get(id); if (r) return r; const q = _ctyRand(id), she = q() < .5, h = cityHome(id.slice(2)); r = { id, made: 1, pass: 1, name: 'A passer-by', age: 20 + Math.floor(q() * 55), trade: 'passing', temper: Object.keys(CITY_TEMPER)[Math.floor(q() * 8)], look: _ctyLook(q, ['docker', 'keeper', 'clerk', 'widow', 'gentry', 'student'][Math.floor(q() * 6)], h ? h.tags : new Set(), false, she) }; _ctl.prow.set(id, r); return r; }
function _ctyPostRow(id) { let r = _ctl.prow.get(id); if (r) return r; const q = _ctyRand(id), she = q() < .5, P = _ctyPosts()[+id.split('-')[1]], h = P ? P.D[0][2] : null, W = CITY_POSTS[P ? P.k : 'sit'].wear; r = { id, made: 1, pass: 1, name: 'A passer-by', age: 21 + Math.floor(q() * 54), trade: 'passing', temper: Object.keys(CITY_TEMPER)[Math.floor(q() * 8)], look: _ctyLook(q, W[Math.floor(q() * W.length)], h ? h.tags : new Set(), false, she) }; _ctl.prow.set(id, r); return r; }
function _ctyPassLegs(P, T) { const off = P.off == null ? P.off = gardenHash('q' + P.id) % 900 : P.off, j = Math.floor((T.s + off) / 900), t0 = Math.max(0, j * 900 - off), t1 = Math.min(86400, j * 900 + 900 - off); if (t1 - t0 < 120 || P.u > CITY_FULL.n * _ctyBusy(Math.max(0, Math.min(24, (j * 900 + 450 - off) / 3600)), _ctyWet(T))) return null; const who = _ctyPassRow(P.id), at = _ctyDoorPt(P.h); if (!_ctyAbout(P.id, at).shops.length) return null; const b = { t0, t1, out: _CTY_PASS[gardenHash(P.id + j + T.iso) % _CTY_PASS.length], k: P.id + '|' + T.iso + '|' + j, who, at, act: 'pass' }; return _ctyLegs(P.id, [b], 0, T.s); }
function _ctyLine(a, b) { return { P: [[a[0], a[1], 0], [b[0], b[1], Math.hypot(b[0] - a[0], (b[1] - a[1]) * .8)]], l: Math.hypot(b[0] - a[0], (b[1] - a[1]) * .8) }; }
/** The part of a stretch that is going on now, as a place. */
function _ctyFind(L, T, act) {
  let lo = 0, hi = L.length - 1, g = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t1 < T.s) lo = m + 1; else if (L[m].t0 > T.s) hi = m - 1; else { g = L[m]; break; } } if (!g) return null; if (g.room) return { room: g.room, stand: g.stand, act: g.act };
  if (!g.W) return { x: g.x, y: g.y, dx: g.fx == null ? 0 : g.fx - g.x, dy: g.fy == null ? 1 : g.fy - g.y, sp: 0, pose: g.pose, prop: g.prop || '', act, seat: g.seat || 0, tight: g.tight || 0 }; const P = g.W.P, d = Math.min(g.W.l, (T.s - g.t0) * g.sp); let a = 0, z = P.length - 1; while (z - a > 1) { const m = (a + z) >> 1; if (P[m][2] <= d) a = m; else z = m; } const p = P[a], q = P[z], u = q[2] > p[2] ? (d - p[2]) / (q[2] - p[2]) : 0;
  if (g.back) return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, dx: g.fx - q[0], dy: g.fy - q[1], sp: g.sp, pose: '', prop: g.prop || '', act }; return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, dx: q[0] - p[0], dy: q[1] - p[1], sp: g.sp, pose: g.pose || '', prop: g.prop || '', act };
}
/** The stretch of time somebody is in, for whoever draws them picture by picture: {who, L, act, k}, or null when they are indoors or nowhere. For a post (s-12) `who` is the one who has it now. */
function cityLegs(id, T) {
  { const i = id.indexOf('~'); if (i > 0) { const c = cityLegs(id.slice(0, i), T); return c && Object.assign({}, c, { who: id }); } }   // (somebody who is out with them: 45e-together.js)
  if (id.startsWith('p-')) { let P = (_ctl.pmap || (_ctl.pmap = new Map())).get(id); if (!P) { const h = cityHome(id.slice(2)); if (!h) return null; P = _ctyPass().find(p => p.id === id) || { id, h, u: 0 }; _ctl.pmap.set(id, P); } const L = _ctyPassLegs(P, T); return L === _CTY_WAIT ? null : L ? { who: id, L, act: 'pass' } : null; }
  if (id.startsWith('s-')) { const m = id.split('-'), P = _ctyPosts()[+m[1]]; if (!P) return null; const q = _ctySlot(P, T); return q && (m.length < 3 || q.who === id) ? q : null; }
  const B = _ctyDay(id, T); if (!B) return null; let i = B.length - 1; while (i > 0 && B[i].t0 > T.s) i--; const L = _ctyLegs(id, B, i, T.s); return L.length ? { who: id, L, act: B[i].act } : null;
}
/** Where somebody is at a moment. */
function cityAt(id, T) {
  const c0 = id.startsWith('p-') || id.startsWith('s-') ? cityLegs(id, T) : undefined; if (c0 !== undefined) return c0 ? _ctyFind(c0.L, T, c0.act) : null; const B = _ctyDay(id, T); if (!B) return null; let i = B.length - 1; while (i > 0 && B[i].t0 > T.s) i--; const b = B[i], g = _ctyFind(_ctyLegs(id, B, i, T.s), T, b.act); if (g) return g; const n = b.out ? B[(i + 1) % B.length] : b; return { room: n.room, stand: n.stand, act: n.act };
}

/* ---------- now ---------- */
function _ctyIds() { const C = cityPlan(); if (_ctl.ids && _ctl.plan === C) return _ctl.ids; _ctl.plan = C; const s = new Set(); for (const h of cityHomes()) for (const w of h.who) if (!(h.kind !== 'shop' && h.keeper === w)) s.add(w); for (const h of cityHomes()) for (const w of h.who) s.add(w); _ctl.about.clear(); _ctl.pmap = null; _ctl.base = null; return _ctl.ids = [...s].concat(_ctyPass().map(p => p.id), _ctyPosts().map(p => 's-' + p.i)); }
/** Where somebody's day turns, near enough: the door they live behind, or their post. */
function _ctyBase(id) { let p = (_ctl.base || (_ctl.base = new Map())).get(id); if (p) return p; if (id.startsWith('s-')) p = _ctyPosts()[+id.split('-')[1]]; else { const m = /^m-(.+)-\d$/.exec(id), h = id.startsWith('p-') ? cityHome(id.slice(2)) : m ? cityHome(m[1]) : _ctyHomeOf(id); p = h ? { x: h.door.x, y: h.door.y } : { x: -999, y: -999 }; } _ctl.base.set(id, p); return p; }
const CITY_REACH = 64;   // (how far off, in cells, anybody's day is worked out)
/** Where you are in the city, for who is about: behind a door it is that door. */
function _ctyMid() { const R = typeof _grm !== 'undefined' && _grm.on && _grm.R, d = R && R.city && R.home && R.home.door; if (d) return d; return typeof _gw !== 'undefined' && Number.isFinite(_gw.px) ? { x: _gw.px, y: _gw.py } : { x: 0, y: 0 }; }
/** Everybody within reach of where you are, the nearest first: made again when you have gone some way. */
function _ctyRing(M) {
  const L = _ctyIds(), k = Math.round(M.x / 9) + ',' + Math.round(M.y / 9); if (_ctl.ring && _ctl.ringK === k && _ctl.ringOf === L) return _ctl.ring; const out = [], near = new Set(); for (const id of L) { const b = _ctyBase(id), dx = Math.abs(b.x - M.x), dy = Math.abs(b.y - M.y); if (dx > CITY_REACH || dy > CITY_REACH) continue; out.push([dx * dx + dy * dy * .64, id]); near.add(id); }
  out.sort((a, b) => a[0] - b[0]); for (const id of _ctl.now.keys()) if (!near.has(id)) _ctl.now.delete(id); _ctl.ringK = k; _ctl.ringOf = L; _ctl.i = 0; _ctl.cold = true; return _ctl.ring = out.map(q => q[1]);
}
/** A few people looked up again; ms: how long it may take. Goes round everybody within reach, over and over. */
function cityTick(ms) {
  ms = ms || .4; if (!_ctyReady(ms)) return; const T = cityClock(), t0 = performance.now(), L = _ctyRing(_ctyMid()); if (!L.length) return; if (Math.abs(T.s - (_ctl.tick == null ? T.s : _ctl.tick)) > 400) { _ctl.cold = true; _ctl.i = 0; } _ctl.tick = T.s; const soon = T.s % 900 > 740, left = () => ms - (performance.now() - t0);
  for (let n = 0; n < L.length; n++) { if (_ctl.i >= L.length) { _ctl.i = 0; _ctl.cold = false; } const id = _ctl.lastId = L[_ctl.i], w = _ctySoft(id, T, left); if (w === undefined) return; _ctl.now.set(id, w); if (!_ctl.cold && (soon || id.charCodeAt(0) === 115 || id.charCodeAt(0) === 112 && id.charCodeAt(1) === 45) && _ctySoft(id, Object.assign({}, T, { s: T.s + 145 }), left) === undefined) return; _ctl.i++; if (left() < 0) return; }
}   // (the next quarter hour is got ready, one by one, before it comes)
/** cityAt in slices: undefined while it is not worked out yet (ask again, it goes on from there). */
function _ctySoft(id, T, left) { for (;;) { if (_ctl.job) { while (!_ctl.job.next().done) if (left() < 0) return undefined; _ctl.job = null; if (left() < 0) return undefined; } if (id.charCodeAt(0) === 115 && id.charCodeAt(1) === 45) { const P = _ctyPosts()[+id.split('-')[1]], g = P && _ctySlotSoon(P, T); if (g) { _ctl.job = g; continue; } } _ctl.soft = true; let w; try { w = cityAt(id, T); } finally { _ctl.soft = false; } if (!_ctl.job) return w; } }
function cityWhere(id) { const T = cityClock(), w = cityAt(id, T); _ctl.now.set(id.startsWith('s-') ? id.split('-').slice(0, 2).join('-') : id, w); return w; }
function cityIn(room) { const h = cityHome(room), sure = h ? new Set(h.who.concat(h.keeper || [])) : new Set(), out = []; for (const id of sure) cityWhere(id); for (const [id, w] of _ctl.now) if (w && w.room === room) out.push({ id, stand: w.stand, act: w.act }); return out.sort((a, b) => (sure.has(b.id) ? 1 : 0) - (sure.has(a.id) ? 1 : 0) || (a.id < b.id ? -1 : 1)).slice(0, 7); }
function cityOut(x, y, r) { const T = cityClock(), out = []; for (const [id, w] of _ctl.now) { if (!w || w.room) continue; const d = Math.hypot(w.x - x, (w.y - y) * .8); if (d > r + 6) continue; _ctl.soft = true; let c; const job = _ctl.job; try { c = cityLegs(id, T); } finally { _ctl.soft = false; _ctl.job = job; } const q = c && _ctyFind(c.L, T, c.act); if (!q || q.room) { _ctl.now.set(id, q || null); continue; } q.id = c.who; q.L = c.L; q.d = Math.hypot(q.x - x, (q.y - y) * .8); if (q.d < r) out.push(q); } return out.sort((a, b) => a.d - b.d); }
/** Is the shop open: somebody is behind the counter. */
function cityOpen(h) { return !!h && h.who.some(id => { const w = cityWhere(id); return w && w.room === h.id; }); }
