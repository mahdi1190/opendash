/* ============================================================
   THINGS TO DO OUT OF DOORS, the shared part: where in a town they are played, the board that offers them, rounds in the open air on the
   venue games' engine (94-garden-x-venue-2core.js), and one small message for what is no round (gl:vn 'pl').
     playTowns()          one square a town, found by what stands there: [{ i, id, name, x, y (its middle), bx, by (the board), posts }]; [] until the streets are known
     playHere(r)          the one I am in, or null
     playAdd(id, row)     something the board offers: { words, on(T) -> shown?, run(T) }
     playTell(k, a)       to everybody here: _play.on[k](who, a) runs on every other page (who: their slot). Whole numbers only, twelve at most
     playHidden(w)        is this player somebody else just now? Then nothing may give them away: no figure, no label, no mark on the map
   A game played out here has `out: 1` in VENUE_GAMES, rounds called 'out-<game>:<town>', and impl.out(R, me, dt) every frame (src/vale3d/79-zz-play.js).
   Nothing here knows a place: posts and spots are found by their kind.
   ============================================================ */
const PLAY = Object.freeze({ r: 13, far: 15.5, board: 1.7, call: 34 });
const _play = { C: null, L: [], on: {}, offer: [], said: '', hid: null };
const _plD = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * .8);
const PLAY_POSTS = Object.freeze(['read', 'buy', 'pump', 'gaze', 'hear', 'wait', 'lean', 'chat']);
/** How far (units) a place is from what already stands in the streets: tram stops and tracks, stalls, tables, a stage. Under 0: in the way. */
/** Under the roof of one of the town's great buildings (an arcade is open to walk in, but nobody lights a fire there): how far outside it, units. */
function _plyMark(x, y) { const C = cityPlan(); let d = 99; for (const m of C && C.marks || []) { if (!m.foot || Math.abs(m.at[0] - x) > 40 || Math.abs(m.at[1] - y) > 40) continue; const a = (m.turn || 0) * Math.PI / 180, dx = x - m.at[0], dz = (y - m.at[1]) * .8, u = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) - m.foot[0] / 2, v = Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) - m.foot[1] / 2; d = Math.min(d, Math.max(u, v)); } return d; }
/** Where a person may stand about: free ground, under the sky, off the rails. (Beside a stall is fine: playRoom is for things, this is for people.) */
function _plRails(x, y) { const M = window.GardenIslandLayout && window.GardenIslandLayout.data || {}; let d = 99; for (const [L, k] of [[M.tram && M.tram.line, 1.7], [M.rail && M.rail.line, 2.4]]) for (let i = 1; L && i < L.length; i++) { if (Math.min(Math.abs(L[i][0] - x), Math.abs(L[i - 1][0] - x)) > 30 || Math.min(Math.abs(L[i][1] - y), Math.abs(L[i - 1][1] - y)) > 30) continue; const ax = L[i - 1][0], ay = L[i - 1][1] * .8, bx = L[i][0] - ax, by = L[i][1] * .8 - ay, u = Math.max(0, Math.min(1, ((x - ax) * bx + (y * .8 - ay) * by) / (bx * bx + by * by || 1))); d = Math.min(d, Math.hypot(ax + bx * u - x, ay + by * u - y * .8) - k); } return d; }
/** On (or within .6 of) one of the great stairs. */
const _plStair = (x, y) => (cityPlan() && cityPlan().stairs || []).some(s => { const ax = s.from[0], ay = s.from[1] * .8, bx = s.to[0] - ax, by = s.to[1] * .8 - ay, u = Math.max(0, Math.min(1, ((x - ax) * bx + (y * .8 - ay) * by) / (bx * bx + by * by || 1))); return Math.hypot(ax + bx * u - x, ay + by * u - y * .8) < s.w / 2 + .6; });
/** On (or within .6 of) a way down out of the street, or up from it: an undercroft's stair, a cellar's hatch, a well. (A bar's counter stood across one.) */
function _plDown(x, y) {
  const T = window.GardenIslandLayout && window.GardenIslandLayout.data && window.GardenIslandLayout.data.things; if (!T || !T.rows) return false;
  if (_play.dT !== T) { _play.dT = T; _play.dn = T.rows.filter(r => !r[4] && ((T.kind || {})[T.kinds[r[0]]] || {}).cat === 'link').map(r => { const a = -(r[3] || 0) * Math.PI / 180; return { x: r[1], z: r[2] * .8, c: Math.cos(a), s: Math.sin(a), F: T.kind[T.kinds[r[0]]].foot || [-.6, .6, -.6, .6] }; }); }
  for (const w of _play.dn) { const dx = x - w.x, dz = y * .8 - w.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue; const u = dx * w.c - dz * w.s, v = dx * w.s + dz * w.c; if (u > w.F[0] - .6 && u < w.F[1] + .6 && v > w.F[2] - .6 && v < w.F[3] + .6) return true; } return false;
}
const playStand = (x, y, m) => !_plStair(x, y) && !_plDown(x, y) && _ctyGraph().open(x, y, m == null ? .35 : m) && _plRails(x, y) > 0 && _plyMark(x, y) > .3;
/** The open middle of a town: near its square, where the most people could stand round you. { x, y, n: how much of a disc of 7 is free (0 to 1) } */
function* _plOpenMake(T) {
  const R = 20, F = new Map(), k = (i, j) => i * 64 + j; let b = null, bs = -1e9; for (let i = -R; i <= R; i++) { yield; for (let j = -R; j <= R; j++) if (i * i + j * j <= R * R) F.set(k(i, j), playStand(T.x + i, T.y + j / .8) ? 1 : 0); }
  for (let i = -13; i <= 13; i++) { yield; for (let j = -13; j <= 13; j++) { if (i * i + j * j > 169 || !F.get(k(i, j))) continue; let n = 0, all = 0; for (let p = -7; p <= 7; p++) for (let q = -7; q <= 7; q++) if (p * p + q * q <= 49) { all++; n += F.get(k(i + p, j + q)) || 0; } const v = n / all - Math.hypot(i, j) * .008 + (playRoom(T.x + i, T.y + j / .8) > .8 ? .06 : 0); if (v > bs) { bs = v; b = { x: T.x + i, y: T.y + j / .8, n: n / all }; } } }
  return b || { x: T.x, y: T.y, n: 0 };
}
/** Is a round place r units wide each way free from its middle to its rim? (Only its rim asked, a lamp or a bench in the middle of it was missed.) */
function playDisc(x, y, r) { const G = _ctyGraph(), o = G.open; if (!o(x, y, .15)) return false; if (r > .5) for (let a = 0; a < 12; a++) if (G.solid(x + Math.cos(a * .5236) * (r + .45), y + Math.sin(a * .5236) * (r + .45) / .8)) return false; /* (a house leans out over its foot) */ for (let k = Math.ceil(r / .34), i = k; i > 0; i--) { const d = r * i / k, n = Math.max(4, Math.ceil(d * 18)); for (let a = 0; a < n; a++) { const u = a / n * Math.PI * 2; if (!o(x + Math.cos(u) * d, y + Math.sin(u) * d / .8, .15)) return false; } } return true; }
const playOpen = (T) => T.open || (T.open = playSolve('open.' + T.i, () => _plOpenMake(T)));
function playRoom(x, y) {
  const M = window.GardenIslandLayout && window.GardenIslandLayout.data || {}; let d = _plyMark(x, y); if (_play.rm !== M) { _play.rm = M; _play.rs = (M.static || []).filter(s => s.kind !== 'city-door' && Number.isFinite(s.x)); } const seg = (L, k) => { for (let i = 1; L && i < L.length; i++) { if (Math.min(Math.abs(L[i][0] - x), Math.abs(L[i - 1][0] - x)) > 40 || Math.min(Math.abs(L[i][1] - y), Math.abs(L[i - 1][1] - y)) > 40) continue; const ax = L[i - 1][0], ay = L[i - 1][1] * .8, bx = L[i][0] - ax, by = L[i][1] * .8 - ay, u = Math.max(0, Math.min(1, ((x - ax) * bx + (y * .8 - ay) * by) / (bx * bx + by * by || 1))); d = Math.min(d, Math.hypot(ax + bx * u - x, ay + by * u - y * .8) - k); } };
  if (M.tram) { seg(M.tram.line, 2); for (const s of M.tram.stops || []) d = Math.min(d, _plD(s[1], s[2], x, y) - 5.2); } if (M.rail) seg(M.rail.line, 2.6); for (const s of _play.rs) if (Math.abs(s.x - x) < 9 && Math.abs(s.y - y) < 9) d = Math.min(d, _plD(s.cx == null ? s.x + (s.w || 1) / 2 : s.cx, s.cy == null ? s.y + (s.h || 1) / 2 : s.cy, x, y) - 1.4 - (s.w || 1) * .5); const C = cityPlan(); if (C) for (const s of C.spots || []) if (Math.abs(s.at[0] - x) < 9 && Math.abs(s.at[1] - y) < 9 && /^(market-row|cafe|tables|stage|playground|queue)$/.test(s.kind)) d = Math.min(d, _plD(s.at[0], s.at[1], x, y) - Math.min(3.4, (s.r || 3) * .7)); return d;
}
/** The place a town's own plan gives its board or its bicycles (a spot of that kind near its middle), or null: then one is looked for. */
const _plSpot = (C, kind, x, y) => { let b = null, bd = 16; for (const s of C.spots || []) if (s.kind === kind) { const d = _plD(s.at[0], s.at[1], x, y); if (d < bd) { bd = d; b = s; } } return b; };
function playTowns() {
  let C = null; try { C = cityPlan(); } catch (e) { return []; } if (!C || _ctq.C !== C || !_ctq.L || !_ctl.G) return []; if (_play.C === C) return _play.L;
  // (a town at a time, two thousandths of a second a picture: all of them at once stopped the picture just after the garden opened. Until they are known there are none, as before the streets are known)
  const now = performance.now(); if (!_play.job || _play.jobC !== C) { _play.C = null; _play.jobC = C; _play.job = _plTownsMake(C); } else if (now - _play.jobT < 6) return []; let q; do q = _play.job.next(); while (!q.done && performance.now() - now < 2); _play.jobT = performance.now(); if (!q.done) return [];
  _play.job = _play.jobC = null; _play.C = C; _play.L = q.value || []; _plSolid(); return _play.L;
}
function* _plTownsMake(C) {
  const Q = _ctq.L.filter(p => PLAY_POSTS.includes(p.k)), out = [];
  for (const [i, t] of (C.towns || []).entries()) {
    yield; const G = _ctyGraph();
    const mine = (C.spots || []).filter(s => /^(gathering|market-row|tables|cafe|busker|queue)$/.test(s.kind) && _plD(s.at[0], s.at[1], t.at[0], t.at[1]) < 60 && !(C.towns || []).some(o => o !== t && _plD(s.at[0], s.at[1], o.at[0], o.at[1]) < _plD(s.at[0], s.at[1], t.at[0], t.at[1]))).map(s => s.at).concat([t.at]); let b = null, bs = 0;
    for (const a of mine) { const N = Q.filter(p => _plD(p.x, p.y, a[0], a[1]) < PLAY.r), s = new Set(N.map(p => p.k)).size * 4 + Math.min(16, N.length); if (N.length > 2 && s > bs) { bs = s; b = { a, N }; } } if (!b) continue;
    const ok = (x, y, m) => G.open(x, y, m), mid = b.N.slice().sort((p, q) => _plD(p.x, p.y, ...b.a) - _plD(q.x, q.y, ...b.a))[0].g; let bx = mid[0], by = mid[1], bd = 1e9; const own = _plSpot(C, 'board', ...b.a); if (own) [bx, by] = own.at; else for (let n = 0; n < 240; n++) { if (n % 24 === 23) yield; const u = n * 2.4, r = 1.2 + n * .045, x = b.a[0] + Math.cos(u) * r, y = b.a[1] + Math.sin(u) * r / .8; if (!ok(x, y, .55) || !ok(x, y + 1.1, .3)) continue; const near = Math.min(...b.N.map(p => _plD(p.x, p.y, x, y))), room = playRoom(x, y), d = r + (near < 1.5 ? 6 : 0) + (room < .8 ? 8 + Math.min(6, .8 - room) * 2 : 0); if (d < bd) { bd = d; bx = x; by = y; } }
    out.push({ i, id: t.id, name: t.name, x: mid[0], y: mid[1], bx, by, posts: b.N });
  }
  if (typeof _bkRack === 'function') for (const T of out) { yield; const was = _play.C; _play.C = C; try { _bkRack(T); } finally { _play.C = was; } }   // (their racks are asked for by _plSolid: known by then)
  return out;
}
/** The board and the bicycle rack of every town stand in the way like anything else: all their places first, then the bodies, so everybody's stand in the same spots. */
function _plSolid() {
  if (typeof foSolids !== 'function') return; const L = _play.L.map(T => [T, typeof _bkRack === 'function' ? _bkRack(T) : null]), box = (x, y, dz, hx, hz, h) => ({ x, z: y * .8 + dz, hx, hz, c: 1, s: 0, round: false, h });
  for (const [T, r] of L) foSolids('play.' + T.i, [box(T.bx, T.by, .04, .78, .07, 1.4)].concat(r ? [box(r.x, r.y, -.08, .98, .3, 1)] : []));
}
const playTown = (i) => playTowns().find(t => t.i === i) || null;
function playHere(r) { if (typeof _gw === 'undefined' || !_gw.on || typeof gardenLayer === 'function' && gardenLayer() || typeof _grm !== 'undefined' && _grm.on) return null; let b = null, d = r || PLAY.r; for (const t of playTowns()) { const q = _plD(_gw.px, _gw.py, t.x, t.y); if (q < d) { d = q; b = t; } } return b; }
/** The outdoor round I am in. */
const playRound = () => { const R = vnBusy(); return R && VENUE_GAMES[R.g].out ? R : null; };
const _plTownOf = (R) => playTown(Number(R.i.split(':')[1]));
function playHidden(w) { for (const R of _vn.on.values()) { const I = _vn.impl[R.g]; if (I.hid && R.ph === 'play' && R.st && I.hid(R) === w) return true; } return false; }

/* ---------- the board ---------- */
const playAdd = (id, row) => { _play.offer.push(Object.assign({ id }, row)); };
function _plMenu(T) { _vnh.pick = { menu: _play.offer.filter(o => !o.on || o.on(T)).slice(0, 9).map(o => ({ words: typeof o.words === 'function' ? o.words(T) : o.words, run: () => o.run(T) })), title: 'What is on in ' + T.name, out: [T.bx, T.by], at: performance.now() }; gardenSfx('open'); vnHud(); }
/** Pick how to play g here (the engine's own strip). */
function playPick(T, g) { const i = 'out-' + g + ':' + T.i, had = vnRound(i); if (had && had.ph !== 'end') { vnJoin(i); return; } _vnh.pick = { i, g, out: [T.bx, T.by], at: performance.now() }; vnHud(); }
const playCompany = () => { if (typeof _gll === 'undefined') return false; for (const A of _gll.actors.values()) if (!A.me && !A.away ) return true; return false; };   /* (wherever they are: the line asks them, and Join brings them) */
function gardenBoardRows(px, py) {
  const out = []; if (_vnh.pick || vnBusy() || _lp.r) return out; for (const T of playTowns()) { const d = _plD(px, py, T.bx, T.by); if (d > PLAY.board) continue; const R = [..._vn.on.values()].find(q => VENUE_GAMES[q.g].out && _plTownOf(q) === T && q.ph !== 'end' && vnMe(q) < 0), open = R && vnRoom(R), id = 'play-board:' + T.i, s = { x: T.bx, y: T.by };
    if (open) out.push({ act: id + 'j', key: id + 'j', id: id + 'j', src: id + 'j', kind: 'room', x: T.bx, y: T.by, stand: s, pri: 9, words: `Join ${vnName(R, Math.max(0, R.seats.findIndex(q => q.w >= 0)))}: ${VENUE_GAMES[R.g].name}`, run: () => vnJoin(R.i) }); out.push({ act: id, key: id, id, src: id, kind: 'room', x: T.bx, y: T.by, stand: s, pri: 8, words: 'See what is on', run: () => _plMenu(T) }); } return out;
}
{ /* eslint-disable no-func-assign */
  const v0 = gardenVenueActRows; gardenVenueActRows = function (px, py) { const L = v0(px, py); try { L.push(...gardenBoardRows(px, py)); for (const f of _play.rows || []) L.push(...f(px, py)); } catch (e) { console.error('[play]', e); } return L; };
  const n0 = gartActNearby; gartActNearby = function () { return playRound() || _vnh.pick && _vnh.pick.out ? [] : n0.apply(this, arguments); };
  /* eslint-enable no-func-assign */ }
const playRows = (f) => { (_play.rows || (_play.rows = [])).push(f); };
/* a friend has begun something: say so once, with a way to join */
vnOn((R, what) => {
  if (!VENUE_GAMES[R.g].out || what !== 'seat' && what !== 'open' || R.ph !== 'open' || vnMe(R) >= 0 || _play.said === R.i + R.r) return; const T = _plTownOf(R), s = R.seats.findIndex(q => q.w >= 0); if (!T || s < 0) return; _play.said = R.i + R.r;
  askElse('play', R.g + '_' + T.i, () => { if (vnMe(R) < 0 && R.ph === 'open') gardenToast(`${vnName(R, s)} would like a game: ${VENUE_GAMES[R.g].name}, in ${T.name}.`, { icon: VENUE_GAMES[R.g].icon, timeout: 14000, action: { label: 'Join', run: () => playJoin(R.i) } }); });
});
function playJoin(i) { const R = vnRound(i); if (!R) return; const T = _plTownOf(R); vnJoin(i); if (T && _plD(_gw.px, _gw.py, T.x, T.y) > PLAY.far) playPut(T.x, T.y); }
/** Stand me there, on open ground, with the picture dipping dark. */
{ /* eslint-disable no-func-assign */
  const go0 = gardenLinkGo; gardenLinkGo = function (l) { if (l && !gardenLayer() && _plOut()) { if (!(_play.stairT > _vnNow())) { _play.stairT = _vnNow() + 6000; if (typeof gardenToast === 'function') gardenToast('Not in the middle of a game. The stairs will still be there.', { icon: 'door-open' }); } return true; } return go0(l); };
  /* eslint-enable no-func-assign */ }
/** Am I in one of the open-air games. */
function _plOut() { const R = playRound(); return !!(R && R.ph === 'play' && vnMe(R) >= 0 && /^out-/.test(R.i)); }
/** Whatever you are in the middle of ends here (a glide, a slide, a climb, a leap), and the friend hears it: else it goes on by itself and puts you down where it would have ended. */
function _plLetGo() { const R = _lp.r; if (!R || R.kind === 'shift') return; try { if (R.fly) _glTell(R.fly, 1); else if (R.sled) _sdTell(R.sled, 1); } catch (e) { /* alone */ } _lp.r = null; _lp.carry = 0; }
function playPut(x, y, secs) { const on = _lp.r && _lp.r.kind === 'bike' ? _lp.r : null; if (on) { if (on.bike) _bkOff(); else _bkDown(); } else _plLetGo(); try { Vale3D.dawn(secs || .7); } catch (e) { /* flat */ } if (gardenLayer() || _m6.ride) { _m6.ride = null; gardenLayerGo(0, x, y); } let p = { x, y }; try { if (!_gwFree(x, y)) p = _gwNearestFreePt(x, y, 6) || p; } catch (e) { /* as it is */ } _gw.path = []; _gw.then = null; _gw.hold = null; _gw.px = p.x; _gw.py = p.y; _gw.gq = null; _gw.reach = null; try { _gwSaveSoon(); } catch (e) { /* later */ } }

/* ---------- what I have done, for the achievements (71-ach-pack-b7-vale.js) ---------- */
/** One more of k (n more). shared: a friend standing by counts it too. */
const PLAY_SHARE = Object.freeze(['sm.n', 'ev.light', 'ev.boat']);
function playCount(k, n, shared) { const W = _wdG(); W[k] = Math.round(((Number(W[k]) || 0) + (n || 1)) * 10) / 10; _wdSave(); if (shared && PLAY_SHARE.includes(k)) playTell('did', [PLAY_SHARE.indexOf(k), _gw.px * 80, _gw.py * 80]); }
function gardenPlayFacts() {
  try { const W = _wdG(), n = (k) => Number(W[k]) || 0; let e = 0, ek = 0, s = 0; for (const q of EVE) { const v = n('ev.n.' + q.id); e += v; if (v) ek++; } for (const q of SHIFTS) if (n('sh.' + q.id)) s++;
    return { 'garden.eves': e, 'garden.eveKinds': ek, 'garden.batteries': n('ev.light'), 'garden.wishes': n('ev.boat'), 'garden.snowHits': n('sn.hit'), 'garden.snowmen': n('sm.n'), 'garden.bikeKm': n('bk.m') / 1000, 'garden.bikeTwoKm': n('bk.two') / 1000, 'garden.courierRounds': n('vn.courier'), 'garden.eggsWhole': n('cr.eggs'), 'garden.shiftKinds': s, 'garden.crowdHid': n('cr.hid'), 'garden.crowdFound': n('cr.found') };
  } catch (e) { return {}; }
}

/* ---------- the small message ---------- */
function playTell(k, a) { a = a.map(n => Math.max(-32768, Math.min(32767, Math.round(n) || 0))); const v = { e: 'pl', i: 'play:0', k, a }; if (vnRole() === 'visit') _vnAsk(v); else { v.w = 0; _vnTell(v); } }
{ /* eslint-disable no-func-assign */
  const h0 = _vnHostHear; _vnHostHear = function (w, fid, v) { if (v.e !== 'pl') return h0(w, fid, v); if (!_play.on[v.k]) return undefined; _vnTell({ e: 'pl', i: 'play:0', w, k: v.k, a: v.a }); _play.on[v.k](w, v.a); return undefined; };
  const g0 = _vnGuestHear; _vnGuestHear = function (v) { if (v.e !== 'pl') return g0(v); if (_play.on[v.k] && v.w !== vnSlot()) _play.on[v.k](v.w || 0, v.a); return undefined; };
  /* eslint-enable no-func-assign */ }

/* ---------- every frame (from the 3D page) ---------- */
function playFrame(dt) {
  const P = _vnh.pick; if (P && P.out && _plD(_gw.px, _gw.py, P.out[0], P.out[1]) > 3) { _vnh.pick = null; vnHud(); }
  const R = playRound(); if (R) { const I = _vn.impl[R.g], t0 = _plTownOf(R), T = t0 && I.mid ? I.mid(R, t0) : t0; if (T && I.stay !== false) { const d = _plD(_gw.px, _gw.py, T.x, T.y); if (d > PLAY.far) { vnLeave(R.i); gardenToast('You walked out of the game. The others play on, and you can come back in.', { icon: 'log-out' }); return; } } if (I.out) I.out(R, vnMe(R), dt); }
  for (const f of _play.each || []) f(dt);
}
/* Set-out work (where the stalls, the lamps and the crane stand) is written as generators, so it can be done a little every frame while somebody walks towards a town. Asked for early, it is finished on the spot: the answer is the same. */
const _plw = { on: new Map(), t: 0 };
function playSolve(key, make) { let g = _plw.on.get(key); if (!g) g = make(); _plw.on.delete(key); let q = g.next(); while (!q.done) q = g.next(); return q.value; }
/** Work for a town somebody is near: f(T) gives null (done, or nothing to do) or [key, make, keep]. */
const playWarm = (f) => { (_play.warm || (_play.warm = [])).push(f); };
function playWarmStep(ms) {
  if (!_play.warm) return; const end = performance.now() + ms; if (!_plw.job) { if (performance.now() - _plw.t < 400) return; _plw.t = performance.now(); const L = playTowns().map(T => ({ T, d: _plD(_gw.px, _gw.py, T.x, T.y) })).filter(q => q.d < 55).sort((a, b) => a.d - b.d); for (const { T } of L) for (const f of _play.warm) { const j = f(T); if (j) { _plw.job = j; if (!_plw.on.has(j[0])) _plw.on.set(j[0], j[1]()); break; } } if (!_plw.job) return; }
  const [key, , keep] = _plw.job, g = _plw.on.get(key); if (!g) { _plw.job = null; return; } while (performance.now() < end) { const q = g.next(); if (q.done) { _plw.on.delete(key); _plw.job = null; keep(q.value); _plw.t = 0; return; } }
}
const playEach = (f) => { (_play.each || (_play.each = [])).push(f); };
playWarm((T) => (T.open ? null : ['open.' + T.i, () => _plOpenMake(T), (o) => { T.open = o; }]));
_play.on.did = (w, a) => { const k = PLAY_SHARE[a[0]]; if (k && a.length > 2 && !gardenLayer() && _plD(a[1] / 80, a[2] / 80, _gw.px, _gw.py) < 14) playCount(k); };
playEach(() => { if (typeof _gw !== 'undefined' && _gw.on) playWarmStep(1.2); });
/** Walking no faster than v units a second, however the keys are held: call it every frame with something to remember by. */
function playPace(M, v, dt) { if (M.x != null) { const dx = _gw.px - M.x, dy = _gw.py - M.y, d = Math.hypot(dx, dy * .8), m = v * Math.max(dt, .004); if (d > m && d < 1.5) { _gw.px = M.x + dx * m / d; _gw.py = M.y + dy * m / d; } } M.vx = M.x == null ? 0 : (_gw.px - M.x) / Math.max(dt, .004); M.vy = M.x == null ? 0 : (_gw.py - M.y) * .8 / Math.max(dt, .004); M.x = _gw.px; M.y = _gw.py; const s = Math.hypot(M.vx, M.vy); M.sp = (M.sp || 0) + (s - (M.sp || 0)) * Math.min(1, dt * 12); if (s > .25) M.yaw = Math.atan2(M.vx, M.vy); return M; }
Object.assign(_gsSfx, {
  plbell: (c, o, t) => { _gsBell(c, o, t, 659, .07, .9, 0); _gsBell(c, o, t + .16, 523, .05, 1.1, 0); },
  plfound: (c, o, t) => { [392, 523, 659, 784].forEach((f, i) => _gsPluck(c, o, t + i * .07, f, .09, .5)); _gsHiss(c, o, t, { type: 'bandpass', f: 1400, q: .6, a: .01, d: .35, peak: .06 }); },
  plwrong: (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 233, f2: 196, a: .01, d: .28, peak: .12, lp: 900 }); _gsTone(c, o, t + .2, { type: 'triangle', f: 185, f2: 155, a: .01, d: .4, peak: .12, lp: 800 }); },
  plaway: (c, o, t) => { [523, 466, 523, 698].forEach((f, i) => _gsPluck(c, o, t + i * .11, f, .08, .45)); },
});
