/* ============================================================
   NOBODY STANDS IN ANYBODY. Whoever stands, waits or sits says where they want to be; whoever was there first keeps the place and the next one stops
   a step beside them, on open ground. Worked out only when somebody comes, moves on or changes place, from those within a step or two (a grid of cells),
   never everybody against everybody. Who gives way is settled by rank, by who came first and by name, so a friend's screen says the same.
     V.apart(key, x, z, o)      -> {x, z, stand}  the place that is theirs (world x, z). stand: 1, their seat is taken, they stand beside it
                                o: {rank: 0 never moves .. 3, since: when they came (s), seat: 1, yaw: the way they look THERE, by their day:
                                the same on every page. Never the way they are turned just now (they turn to whoever plays); without it, a way by their name}
     V.apartGo(key)             they have left
     V.apartFrom(q, P, x, z)    a step away from the players P [[x, z]..] for somebody at x, z: q.x, q.z
   ============================================================ */
{
const AP = { M: new Map(), G: new Map(), stat: { asked: 0, moved: 0 } }, STEP = .88, NEAR = .74, SEATS = .42, cell = (x, z) => Math.floor(x) * 4096 + Math.floor(z), foot = (x, z) => typeof _ctyFoot !== 'function' || _ctyFoot(x, z / ZS);
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
const first = (a, b) => a.rank !== b.rank ? a.rank < b.rank : a.since !== b.since ? a.since < b.since : a.key < b.key;
const each = (x, z, fn) => { const i = Math.floor(x), j = Math.floor(z); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const L = AP.G.get(a * 4096 + b); if (L) for (const c of L) if (fn(c)) return true; } return false; };
const off = (c) => { const L = AP.G.get(c.cell); if (L) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); if (!L.length) AP.G.delete(c.cell); } }, on = (c) => { c.cell = cell(c.x, c.z); const L = AP.G.get(c.cell); if (L) L.push(c); else AP.G.set(c.cell, [c]); };
/** Those who come after c and are near it look again when they are next asked. */
const wake = (c, x, z) => each(x, z, o => { if (o !== c && !first(o, c)) o.old = 1; });
const own = (h) => h % 628 / 100;
const taken = (c, x, z, seat) => each(x, z, o => o !== c && first(o, c) && Math.hypot(o.x - x, o.z - z) < (seat && o.seat && !o.stand ? SEATS : NEAR));
/* beside them first (which side is their own), then behind, then further off; the way they look comes last */
const ROUND = [1.57, -1.57, 2.36, -2.36, 3.14, .9, -.9, 0];
function settle(c) {
  c.old = 0; const x0 = c.x, z0 = c.z, s0 = c.stand; let x = c.wx, z = c.wz, stand = 0; if (c.rank && taken(c, x, z, c.seat)) { const s = c.h % 2 ? 1 : -1, a = c.yaw == null ? own(c.h) : c.yaw; let hit = false; for (const d of [STEP, STEP * 1.45, STEP * 2]) { for (const q of ROUND) { const X = c.wx + Math.sin(a + q * s) * d, Z = c.wz + Math.cos(a + q * s) * d; if (taken(c, X, Z, 0) || !foot(X, Z) || !foot((X + c.wx * 2) / 3, (Z + c.wz * 2) / 3) && !c.seat) continue; x = X; z = Z; hit = true; break; } if (hit) break; } if (hit) { AP.stat.moved++; stand = c.seat ? 1 : 0; } }
  c.stand = stand; if (x !== x0 || z !== z0 || c.cell == null || s0 !== stand) { if (c.cell != null) { off(c); wake(c, x0, z0); } c.x = x; c.z = z; on(c); wake(c, x, z); }
}
V.apart = function (key, x, z, o) {
  let c = AP.M.get(key); const since = o && o.since || 0, seat = o && o.seat ? 1 : 0, rank = o && o.rank != null ? o.rank : 3; if (!c) { c = { key, x, z, h: hash(key), cell: null }; AP.M.set(key, c); c.wx = NaN; } if (o && o.yaw != null) c.yaw = o.yaw;
  if (c.wx !== x || c.wz !== z || c.since !== since || c.seat !== seat || c.rank !== rank) { c.wx = x; c.wz = z; c.since = since; c.seat = seat; c.rank = rank; c.old = 1; } if (c.old) { AP.stat.asked++; settle(c); } return c;
};
V.apartGo = (key) => { const c = AP.M.get(key); if (!c) return; AP.M.delete(key); off(c); wake(c, c.x, c.z); };
V.apartClear = (head) => { for (const k of [...AP.M.keys()]) if (k.startsWith(head)) V.apartGo(k); };
/** Everybody who plays and is out in the open, where they stand: [[x, z]..], made once a picture. */
const SEAT0 = { rank: -1, seat: 1 }; let pf = -1; const PL = []; V.players = () => { if (pf === V.frame) return PL; pf = V.frame; PL.length = 0; const add = (k, x, y, sat) => { const z = y * ZS; if (sat) V.apart(k, x, z, SEAT0); else if (AP.M.has(k)) V.apartGo(k); PL.push([x, z]); }; if (typeof _gw !== 'undefined' && Number.isFinite(_gw.px)) add('me', _gw.px, _gw.py, typeof gartActSeatHeld === 'function' && gartActSeatHeld()); if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, F] of _gll.actors) if (!F.me) { if (!F.away && !F.rm && Number.isFinite(F.x)) add('w' + k, F.x, F.y, /^(sit|lie)$/.test(F.actId || '')); else V.apartGo('w' + k); } return PL; };
/** Somebody of the story or the vale, who has a place of their own in the game's own book: r.ax, r.az is how far beside it they stand now (eased). fixed: they sit or work and stay. */
V.apartEase = function (r, key, x, z, dt, o) {
  let tx = 0, tz = 0; if (o.go) V.apartGo(key); else { const c = V.apart(key, x, z, { rank: o.fixed ? 0 : 1 }); if (!o.fixed) { const q = V.apartFrom(r.aq || (r.aq = {}), V.players(), c.x, c.z, own(c.h), key); tx = c.x + q.x - x; tz = c.z + q.z - z; } } const k = r.ax == null ? 1 : 1 - Math.exp(-dt * 3); r.ax = (r.ax || 0) + (tx - (r.ax || 0)) * k; r.az = (r.az || 0) + (tz - (r.az || 0)) * k; if (Math.abs(r.ax) + Math.abs(r.az) < .002) r.ax = r.az = 0; return r;
};
/** A step away from whoever plays: straight back from them, or as near to that as there is room. Nothing (0, 0) when nobody is near. */
V.apartFrom = function (q, P, x, z, yaw, key) {
  q.x = q.z = 0; let p = null, b = STEP + .08; for (const o of P) { const d = Math.hypot(o[0] - x, o[1] - z); if (d < b) { b = d; p = o; } } if (!p) { q.k = 0; q.n = 0; return q; } if (Math.abs(p[0] - q.px) + Math.abs(p[1] - q.pz) < .02) { if (++q.n === 45) q.k = 0; } else q.n = 0; q.px = p[0]; q.pz = p[1]; /* (whoever plays stands still: the side is chosen anew, by where they stand and not by the way they came, so that every page chooses the same) */ const a = b < .06 ? (yaw || 0) + Math.PI : Math.atan2(x - p[0], z - p[1]), me = key && AP.M.get(key), k = q.k || 0;
  for (const e of [k, 0, .8, -.8, 1.57, -1.57, 2.3, -2.3]) { const X = p[0] + Math.sin(a + e) * (STEP + .04), Z = p[1] + Math.cos(a + e) * (STEP + .04); if (!foot(X, Z) || each(X, Z, o => o !== me && Math.hypot(o.x - X, o.z - Z) < .5)) continue; const w = b > STEP ? (STEP + .08 - b) / .08 : 1; q.k = e; q.x = (X - x) * w; q.z = (Z - z) * w; return q; } return q;
};
V.apart.all = AP;
}
