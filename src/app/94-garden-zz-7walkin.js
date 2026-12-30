/* ============================================================
   WALK IN AND YOU GO. No key is needed for any way indoors: push against a door, a ladder or the way out for a fifth of a second and you are through it.
   And the floor of a city room can go up and down (P.rise, src/vale3d/67b-city-2arise.js): what that means for feet.
     wknZones(R, S)            the ways of this room: [{ id, box: [x0, x1, y0, y1] (its pixels), dirs: 'n' 'e' 'w' 's' (which way you push), go(), level }]
     wknPush(s, vx, vy, dt)    each step you take by the keys (94-garden-game-3rooms.js); true: you went through
     gardenRise(R, S)          the plan of a room whose floor is not flat, or null
     gardenRiseStep(P, a, q)   from a towards q as far as feet go: along the edge of a drop, never over it
     gardenRiseWalk(P, x, y, go)   a click on another level: there by the steps
   A way is armed only once you have stood outside it, so you never bounce back through the door you came in by, and a knock that is refused says its line once.
   ============================================================ */
const _wkn = { S: null, L: [], at: 0, state: new Map(), t: 0, id: '' }, WKN_PUSH = .2;
const _wknC = () => (window.Vale3D && Vale3D.rooms3) || null;
function gardenRise(R, S) { const P = R && R.city && S && S.P; return P && P.rise && _wknC() ? P : null; }
/** How high the floor is at a place of the room (its pixels). */
function gardenRiseY(P, x, y) { const C = _wknC(), q = C.toRoom(P, x, y); return C.floorY(P, q.x, q.z); }
function gardenRisePace(P, M) { const C = _wknC(), q = C.toRoom(P, M.x, M.y); return C.paceAt(P, q.x, q.z); }
function gardenRiseStep(P, a, q) {
  const C = _wknC(), at = (x, y) => C.toRoom(P, x, y), can = (x, y, X, Y) => { const p = at(x, y), r = at(X, Y); return C.canStep(P, p.x, p.z, r.x, r.z); }; let x = a.x, y = a.y; const d = Math.hypot(q.x - x, q.y - y), n = Math.max(1, Math.ceil(d / 3)), dx = (q.x - x) / n, dy = (q.y - y) / n; if (d < 1e-4) return { x, y };
  // caught on the corner of a stair's foot or of an arch: a little to the side, if it goes on from there
  const aside = (far) => { const sx = Math.abs(dx) >= Math.abs(dy), v = Math.hypot(dx, dy); for (let k = 3; k <= far; k += 3) for (const g of [-1, 1]) { const X = sx ? x : x + g * k, Y = sx ? y + g * k : y; if (!can(X, Y, sx ? X + dx : X, sx ? Y : Y + dy)) continue; const nx = sx ? x : x + g * Math.min(k, v), ny = sx ? y + g * Math.min(k, v) : y; if (!can(x, y, nx, ny)) continue; x = nx; y = ny; return true; } return false; };
  for (let i = 0; i < n; i++) { if (can(x, y, x + dx, y + dy)) { x += dx; y += dy; } else if (Math.abs(dx) > 1e-4 && can(x, y, x + dx, y)) x += dx; else if (Math.abs(dy) > 1e-4 && aside(9)) continue; else if (Math.abs(dy) > 1e-4 && can(x, y, x, y + dy)) y += dy; else if (!aside(27)) break; } return { x, y };
}
/** Both at once: round what stands there, and along the edges. No step ends deeper inside a thing than it began (more than a hair): or one stands wedged between a chair and a wall, with no way back. */
const _wknDeep = (p) => { const h = _grmHold(p.x, p.y); return Math.hypot(h.x - p.x, h.y - p.y); };
/** How long you have been held up on the way to M.tx, M.ty: standing still, or pushing to and fro and getting no nearer (that counts half). */
function _grmHeld(M, x0, y0, dt) {
  const d = Math.hypot(M.tx - M.x, M.ty - M.y), k = M.tx * 7919 + M.ty, still = Math.hypot(M.x - x0, M.y - y0) < .1; if (M.heldK !== k || d > M.heldD + 30) { M.heldK = k; M.heldD = d + 1; }
  if (d < M.heldD - .1) { M.heldD = d; if (!still) return M.stuck = 0; } return M.stuck = (M.stuck || 0) + (still ? dt : dt / 2);
}
function gardenRoomFeet(a, q) {
  const P = gardenRise(_grm.R, _grm.S); if (!P) return _grmClamp(q.x, q.y); const most = Math.max(1, _wknDeep(a) + .01);
  for (const t of [q, { x: q.x, y: a.y }, { x: a.x, y: q.y }]) { const c = _grmClamp(t.x, t.y), r = gardenRiseStep(P, a, c), e = _grmClamp(r.x, r.y), n = Math.hypot(e.x - r.x, e.y - r.y) < .5 ? r : gardenRiseStep(P, a, e); if (_wknDeep(n) <= most) return n; }
  return { x: a.x, y: a.y };
}
/** What a way on foot goes round, k of its size; what lies beyond the floor is wall. */
function _wknSolid(P, k, more) { const C = _wknC(), F = _grmFloorOf(), B = _grmBlocksOf().map(b => { const c = b.map((v, i) => i > 1 && i < 4 ? v * k + (more ? i > 2 ? 3.5 : 5 : 0) : v); return more && more.some(q => _grmInBlock(c, q.x, q.y)) ? b : c; }); for (const f of _grm.S.folk || []) if (!/lie|sleep/.test(f.pose)) B.push([f.x, f.y, 38 * (f.up ? 1 : .8), 24 * (f.up ? 1 : .8)]); return (x, z) => { const p = C.toPx(P, x, z); if (p.x < F.x0 - 1 || p.x > F.x1 + 1) return true; for (const [bx, by, rx, ry, box] of B) { const a = (p.x - bx) / rx, b = (p.y - by) / ry; if (box ? Math.abs(a) < 1 && Math.abs(b) < 1 : a * a + b * b < 1) return true; } return false; }; }
function gardenRiseWalk(P, x, y, go) {
  const C = _wknC(), M = _grm.me, F = _grm.R.floor, a = C.toRoom(P, M.x, M.y), b = C.toRoom(P, Math.max(F.x0, Math.min(F.x1, x)), Math.max(F.y0, Math.min(F.y1, y))), go1 = (k, more) => C.route(P, a.x, a.z, b.x, b.z, _wknSolid(P, k, more)), off = (Q) => { const e = Q && Q[Q.length - 1]; return e ? Math.hypot(e.x - b.x, e.z - b.z) : 9; };
  /* (rather round a thing with a hand to spare than through a crack beside it: all but what you stand at or go to. The crack only where nothing else leads there) */ let L = go1(1, [M, { x, y }]); if (off(L) > .02) { const T = go1(1) || go1(.96); if (off(L) > off(T) + .08) L = T; } if (!L) return false;
  L = L.map(p => { const q = C.toPx(P, p.x, p.z); return { x: Math.max(F.x0, Math.min(F.x1, q.x)), y: Math.max(F.y0, Math.min(F.y1, q.y)) }; });   /* (never a corner in the wall) */ let i = 0; const next = () => { const p = L[i++], last = i >= L.length; M.tx = p.x; M.ty = p.y; M.go = last ? go || null : next; M.keyed = false; M.stuck = 0; _grmSend(p.x, p.y); }; next(); return true;
}
/** Is that on the floor you are on? (What stands on the landing is not in reach from under it.) */
function gardenSameFloor(p) { const P = gardenRise(_grm.R, _grm.S), M = _grm.me; return !P || !M || Math.abs(gardenRiseY(P, p.x, p.y) - gardenRiseY(P, M.x, M.y)) < .5; }

/* ---------- the ways ---------- */
function wknZones(R, S) {
  const F = R.floor || GRM.floor, D = GRM.door, L = [], out = () => GardenNativeRooms.leave();
  if (R.play === 'house') {
    if (S.move || S.carry) return L; const sh = S.shell || HOUSE_SHELL, d = sh.door, Y = sh.way, m = sh.hatch ? 40 : 14;
    L.push({ id: 'left', box: [0, Math.max(d.x1 - 6, sh.stand.x + 18), 0, (sh.hatch ? sh.stand.y : F.y0) + m], dirs: 'nw', go: () => _hsBack(R, S) }); if (Y) L.push({ id: 'way', box: [Y.x0 + 4, Y.x1 + 60, 0, F.y0 + (Y.kind === 'ladder' ? 26 : 14)], dirs: Y.kind === 'ladder' ? 'ne' : 'n', go: () => _hsOn(R, S) }); return L;
  }
  if (R.play === 'museum') { for (const t of _p1muThings(R, S)) if (t.kind === 'door' || t.kind === 'way') L.push({ id: t.kind, box: t.kind === 'door' ? [0, 108, 0, F.y0 + 16] : [852, 960, 0, F.y0 + 16], dirs: t.kind === 'door' ? 'nw' : 'ne', go: () => _p1muDo(R, S, t) }); else if (t.kind === 'arch' && t.open) L.push({ id: t.id, box: [t.box.x0 + 14, t.box.x1 - 14, 0, F.y0 + 14], dirs: 'n', go: () => _p1muDo(R, S, t) }); return L; }
  if (R.city && S.P) {
    const C = _wknC(), P = S.P; if (!C) return L; for (const w of P.ways || []) { const b = w.wall === 'b', p = C.toPx(P, b ? w.x : P.W / 2 - .3, b ? C.BK + .4 : w.z); L.push({ id: 'way:' + w.id, box: b ? [p.x - 34, p.x + 34, 0, F.y0 + 14] : [F.x1 - 14, 990, p.y - 27, p.y + 27], dirs: b ? 'n' : 'e', level: P.rise ? C.wayY(P, w) : null, go: () => CITY_PLAY.act(R, S, 'way:' + w.id) }); }
    L.push({ id: 'door', box: [0, F.x0 + 12, D.y - 30, D.y + 30], dirs: 'w', level: P.rise ? 0 : null, go: out }); return L;
  }
  if (F.x0 <= 84) L.push({ id: 'door', box: [0, F.x0 + 12, D.y - 34, D.y + 34], dirs: 'w', go: out }); return L;
}
const _wknBusy = (R, S) => (typeof _ctr !== 'undefined' && _ctr.going) || (typeof _hs !== 'undefined' && _hs.going) || (typeof _p1mu !== 'undefined' && _p1mu.going) || S.use || S.move || S.carry || _grm.carry || _grm.fu;
function wknPush(s, vx, vy, dt) {
  const R = _grm.R, S = _grm.S, M = _grm.me; if (!R || !S || !M || s.music) return false; const now = s.time; if (_wkn.S !== S || now - _wkn.at > .5) { if (_wkn.S !== S) { _wkn.state = new Map(); _wkn.id = ''; _wkn.t = 0; } _wkn.S = S; _wkn.at = now; try { _wkn.L = wknZones(R, S); } catch (e) { _wkn.L = []; if (!_wkn.bad) { _wkn.bad = 1; console.error('[walk in]', e); } } }
  const inBox = (z, m) => M.x > z.box[0] - m && M.x < z.box[1] + m && M.y > z.box[2] - m && M.y < z.box[3] + m && (z.level == null || Math.abs(gardenRiseY(S.P, M.x, M.y) - z.level) < .25); let hit = null;
  for (const z of _wkn.L) { if (!inBox(z, 10)) { _wkn.state.set(z.id, 1); continue; } if (_wkn.state.get(z.id) !== 1 || !inBox(z, 0)) continue; if (z.dirs.includes('n') && vy < -.6 || z.dirs.includes('s') && vy > .6 || z.dirs.includes('w') && vx < -.6 || z.dirs.includes('e') && vx > .6) hit = z; }
  if (!hit || _wknBusy(R, S)) { _wkn.t = 0; _wkn.id = ''; return false; } if (_wkn.id !== hit.id) { _wkn.id = hit.id; _wkn.t = 0; } _wkn.t += dt; if (_wkn.t < WKN_PUSH) return false;
  _wkn.state.set(hit.id, 0); _wkn.t = 0; _wkn.id = ''; hit.go(); return s.dead || _grm.S !== S;
}
/** Every tenth of a second while you stand or are led: which ways you are outside of (a room you walk about in by clicks arms them too). */
function wknStill(s) { if (!s.music && _grm.me && _wkn.S === _grm.S) wknPush(s, 0, 0, 0); else if (!s.music && _grm.me) wknPush(s, 0, 0, 0); }

/* ---------- into the rooms, once all of it has been read ---------- */
/* eslint-disable no-func-assign */
Promise.resolve().then(function walkIn() {
  if (typeof CITY_PLAY === 'undefined') return; const spots0 = CITY_PLAY.spots;
  // on a floor of heights a thing is where it stands, not down in front of the room: at = its own place; x, y so that a click ends there (the rooms walk to y + 26)
  CITY_PLAY.spots = function (R, S) {
    const out = spots0.call(this, R, S), P = gardenRise(R, S), C = _wknC(); if (!P) return out;
    for (const q of out) { const id = String(q.id), k = id.slice(id.indexOf(':') + 1); let p = null;
      if (id.startsWith('who:')) { const f = S.folk.find(o => o.id === k); p = f && { x: f.x, y: f.y }; } else if (id.startsWith('way:')) { const w = (P.ways || []).find(o => o.id === k); p = w && C.toPx(P, w.wall === 'b' ? w.x : P.W / 2 - .4, w.wall === 'b' ? C.BK + .5 : w.z); } else if (id.startsWith('use:') && id !== 'use:up') { const u = (P.uses || []).find(o => o.id === k); p = u && C.toPx(P, u.X, u.Z); } else if (id.startsWith('gadget:')) { const g = (P.gadgets || []).find(o => o.key === k), row = g && C.GADGETS[g.id]; p = g && C.toPx(P, g.x, g.z + (row && row.at === 'floor' ? row.size[1] / 2 + .2 : .4)); } else { const b = (P.items || []).find(i => i.key === id), a = b && C.place(P, b); p = a && C.toPx(P, a.x, a.z); }
      if (p) { q.at = { x: p.x, y: Math.max(412, p.y) }; q.x = p.x; q.y = q.at.y - 26; } }
    return out;
  };
  // and a friend beside you in the doorway stands on the same floor
  { const f = gardenRoomSpawnAt; gardenRoomSpawnAt = function (sp) { const P = gardenRise(_grm.R, _grm.S); if (!P) return f(sp); const q = f(sp), a = _grmClamp(sp.x, sp.y); return Math.abs(gardenRiseY(P, a.x, a.y) - gardenRiseY(P, sp.x, sp.y)) < .25 ? gardenRiseStep(P, a, q) : gardenRiseStep(P, sp, q); }; }
});
