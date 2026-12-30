/* ============================================================
   THE UNDERSTORY, in the round: the scene player's stage hand out of doors. src/app/94-garden-zz-story-3player.js says what happens; this
   puts people there, moves the camera and the light, and gives everything back at the end.
     V.story.begin(id) .place({x, y}) .hide() .end()         begin once, place as often as the scene moves, hide while it is indoors
     .cast(who, x, y, pose) .off(who) .pose(who, pose) .go(who, x, y, secs) .face(who, target | x) .talk(who | null | 'all') .me(pose)
     .cam(shot, who | null, {x, y} | null, secs)             wide close low hands two up over far fixed turning (what moves on the thing here: a wheel, a sail)
     .room(back)  the same, indoors (86b-story-rooms.js)   .afloat(back, {x, y})  the same, in a boat on the nearest open water   .kind(back) which of them a back is
     .light(hour) .lamp(on) .shake() .head(who) -> {x, y}    head: canvas pixels, for the words
   x and y are cells from the place. Anyone sent into deep water or into a wall stands at the nearest dry, open spot instead.
   Outside a scene it only stands the story's homeless people (usStandList) where they belong, when they are near. Nothing else runs.
   ============================================================ */
{
const T = V.story = {}, X = { on: 0, shown: 0, id: '', c: null, cast: new Map(), shot: null, hour: null, h0: null, talk: null, lamp: null, stand: new Map(), gone: new Set(), key: null, keyAt: new THREE.Vector3() };
const calm = () => { try { return typeof gardenMotionOn === 'function' && !gardenMotionOn(); } catch (e) { return false; } };
const STAND_IN = { pigeon: 'duck', coot: 'duck', owl: 'duck' }, yawTo = (ax, ay, bx, by) => Math.atan2(bx - ax, (by - ay) * ZS);
/* Four ways of standing the garden had no use for before. */
Object.assign(V.POSES, {
  cry: { f(A, t) { const q = Math.sin(t * 5) * .5 + .5; A.tx = .3 + q * .04; A.hx = .5; A.aRx = -1.35; A.fR = -1.9; A.aRz = .12; A.aLx = -.35; A.fL = -.7; A.bob = q * .012; A.eye = .2; } },
  row: { still: 1, f(A, t) { const q = Math.sin(t * 1.7); A.hipY = -.16; A.lLx = A.lRx = -1.45; A.sL = A.sR = 1.2; A.tx = .1 - q * .3; A.aLx = A.aRx = -1.05 + q * .35; A.fL = A.fR = -.55 - q * .5; } },
  pull: { f(A, t) { const q = Math.sin(t * 2.3); A.tx = -.28 - q * .08; A.aLx = A.aRx = -1.15; A.fL = A.fR = -.35 - q * .2; A.lLx = -.45; A.lRx = .2; A.sL = .5; A.hx = .12; } },
  cook: { f(A, t) { A.tx = .16; A.hx = .22; A.aRx = -.95 + Math.sin(t * 2.6) * .1; A.aRz = -.1 + Math.cos(t * 2.6) * .16; A.fR = -.75; A.aLx = -.6; A.fL = -.9; } },
});
const poseOf = (p) => p === 'run' || p === 'half' ? 'idle' : p === 'down' ? 'crouch' : p === 'lantern' ? 'show' : V.POSES[p] ? p : V.poseName(p);

/* ---------- the people ---------- */
function make(who) {
  const c = typeof _usData === 'function' && _usData().cast[who]; if (!c) return null;
  try { if (c.folk && V.FOLK && V.FOLK[c.folk]) return V.folkNew(c.folk); return new V.Actor(V.folkSpec(STAND_IN[c.sp] || c.sp, c.c, who)); } catch (e) { console.warn('[story 3D] ' + who, e); return null; }
}
const gnd = (x, y) => (X.set ? X.set.floor ? X.set.floor(x, y * ZS) : 0 : V.stand(x, y)), wat = (x, y) => (X.set ? -9 : V.waterY(x, y)), hgt = (x, y) => (X.set ? gnd(x, y) : V.height(x, y));   // (indoors the floor is flat, but for a stage or a platform: set.floor(x, z); and there is no water)
const dry = (x, y) => wat(x, y) <= gnd(x, y) + .12;
const trunk = (x, y, r, lo, hi) => { const g = V.height(x, y); return { min: { x: x - r, y: g + lo, z: y * ZS - r }, max: { x: x + r, y: g + hi, z: y * ZS + r } }; };
/** What stands about here, looked up again only when the place moves. */
function near(x, z) { if (X.set) return X.set.boxes; const N = X.near; if (N && Math.abs(N.x - x) < 9 && Math.abs(N.z - z) < 9 && N.n === V.world.items.size) return N.L; const L = []; for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || b.max.y - b.min.y < .5 || b.max.x - b.min.x > 14 || b.max.x < x - 16 || b.min.x > x + 16 || b.max.z < z - 16 || b.min.z > z + 16) continue; L.push(b); } for (const [a, c] of V.treeSites || []) if (Math.abs(a - x) < 14 && Math.abs(c * ZS - z) < 14) L.push(trunk(a, c, .4, -1, 3)); X.near = { x, z, L, n: V.world.items.size }; return L; }
/** Room for a scene: where the asked-for point is a jetty's end or a thicket, the nearest open ground. */
function room(p) { if (V.stand(p.x, p.y) > Math.max(V.height(p.x, p.y), V.waterY(p.x, p.y)) + .15) return { x: p.x, y: p.y };   // (a pier or a bridge was meant: there it is)
  const sc = (x, y) => { let n = 0; for (const dx of [-3, -1.5, 0, 1.5, 3]) for (const dy of [-1, .4, 2]) if (open(x + dx, y + dy)) n++; else if (Math.abs(dx) < 2) n -= .8; return n / 15; }   /* (the middle of the set matters most) */, s0 = sc(p.x, p.y); if (s0 >= .7) return { x: p.x, y: p.y };
  let best = { x: p.x, y: p.y }, bs = s0; for (let d = 1.5; d <= 13 && bs < .85; d += 1.5) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d / ZS, q = sc(x, y) - d * .022; if (q > bs + .02) { bs = q; best = { x, y }; } } return best;
}
/** A way there that keeps its feet dry: straight, or round by one other point. */
function way(x0, y0, x1, y1) {
  const leg = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) / .5); for (let i = 1; i < n; i++) if (!dry(a + (c - a) * i / n, b + (d - b) * i / n)) return false; return true; }; if (leg(x0, y0, x1, y1)) return [[x0, y0], [x1, y1]];
  let best = null, bl = 1e9; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = (x0 + x1) / 2 + i, y = (y0 + y1) / 2 + j, l = Math.hypot(x - x0, y - y0) + Math.hypot(x1 - x, y1 - y); if (l < bl && dry(x, y) && leg(x0, y0, x, y) && leg(x, y, x1, y1)) { bl = l; best = [x, y]; } } return best ? [[x0, y0], best, [x1, y1]] : [[x0, y0], [x1, y1]];
}
/** Dry, open ground nearest to where the scene asked for. */
function open(x, y) {
  if (!dry(x, y)) return false; const z = y * ZS; if (X.set && (Math.abs(x) > X.set.W - .35 || z < .35 - X.set.D || z > X.set.D - .1)) return false;
  if (!X.set && gnd(x, y) > Math.max(V.height(x, y), wat(x, y)) + .15) return typeof gardenFeetFree !== 'function' || gardenFeetFree(x, y, .12);   // (on a pier or a bridge: where feet may stand, with room for a snout before the rail)
  for (const b of near(x, z)) { if (x > b.min.x - .1 && x < b.max.x + .1 && z > b.min.z - .1 && z < b.max.z + .1) return false; }
  return true;
}
function spot(x, y, me) {
  const free = (a, b) => { for (const r of X.cast.values()) if (r !== me && Math.hypot(r.x - a, r.y - b) < .55) return false; return open(a, b); };
  if (free(x, y)) return [x, y]; for (let r = .4; r < 4.4; r += .4) for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r / ZS; if (free(u, v)) return [u, v]; } return [x, y];
}
const wet = (p) => p === 'swim' || p === 'row';
function put(r) { const s = wet(r.pose) ? [X.c.x + r.ox, X.c.y + r.oy] : spot(X.c.x + r.ox, X.c.y + r.oy, r); r.x = s[0]; r.y = s[1]; r.go = null; r.px = null; if (r.a) r.a.gy = null; }
T.cast = (who, x, y, pose) => { if (!X.c) return; let r = X.cast.get(who); if (!r) { r = { who, a: make(who) }; X.cast.set(who, r); } r.ox = x; r.oy = y; r.pose = pose || 'idle'; r.at = null; put(r); r.yaw = yawTo(r.x, r.y, X.c.x, X.c.y + 2.6); if (r.a) { r.a.yaw = r.yaw; r.a.root.visible = false; } };
T.off = (who) => { const r = X.cast.get(who); if (r) { if (r.a) r.a.remove(); X.cast.delete(who); } };
T.pose = (who, p) => { const r = X.cast.get(who); if (r) { const w = wet(r.pose); r.pose = p || 'idle'; if (w !== wet(r.pose)) put(r); } };
T.go = (who, x, y, secs) => { const r = X.cast.get(who); if (!r || !X.c) return; r.ox = x; r.oy = y; const to = wet(r.pose) ? [X.c.x + x, X.c.y + y] : spot(X.c.x + x, X.c.y + y, r); r.at = null; if (!(secs > .05)) { r.x = to[0]; r.y = to[1]; r.go = null; return; } const P = way(r.x, r.y, to[0], to[1]), l = []; let sum = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) * ZS); l.push(d); sum += d; } r.go = { P, l, sum, at: 0, d: secs }; };
T.make = make; T.way = way; T.open = open;   // (for the nights: 87-nights.js)
T.face = (who, to) => { const r = X.cast.get(who); if (r && who !== to) r.at = to; };
T.talk = (who) => { X.talk = who || null; };
T.me = (p) => { if (p === 'lantern') { V.lanternOn = true; X.lit = 1; } X.meGo = p === 'lantern' ? 'show' : poseOf(p); X.meT = p === 'lantern' ? 1e9 : 3.2; };
const hd = new THREE.Vector3();
/** Behind a counter there is a board to stand on, for whoever would be no more than a head on it: how high. */
const stool = (r) => { const k = r.x.toFixed(2) + ',' + r.y.toFixed(2); if (r.stk !== k) { r.stk = k; r.sth = 0; const m = r.a.m, neck = m ? (r.a.o.leg + r.a.o.headY) * (r.a.root.scale.y || 1) : .75, z = r.y * ZS; for (const b of X.set.boxes) if (b.max.y > .6 && b.max.y < 1.2 && r.x > b.min.x - .1 && r.x < b.max.x + .1 && b.max.z > z + .1 && b.min.z < z + .8) r.sth = clamp(b.max.y + .3 - neck, 0, .42); } return r.sth; };
const crownOf = (w) => w.r.a.root.position.y + V.headTop(w.r.a) - .06;
function where(k) { if (k === 'me' || k == null) { const m = meAt(); return { x: m[0], y: m[1], tall: 1, gy: X.boats ? X.boats.gy : null }; } const r = X.cast.get(k), J = r && r.a && r.a.J && r.a.J.head; if (J) J.getWorldPosition(hd); return r ? { head: J ? [hd.x, hd.y, hd.z] : null, gy: r.gy, x: r.x, y: r.y, yaw: r.yaw, tall: r.a && r.a.o && r.a.o.tall || .95, up: r.lift || 0, r } : null; }
/** You stay where you are when that is close by and out of the way; otherwise you are given a place to watch from. */
function meAt() { if (!X.me) { const dx = _gw.px - X.c.x, dy = _gw.py - X.c.y; X.me = Math.hypot(dx, dy) < 5 && dy > .6 && open(_gw.px, _gw.py) ? [_gw.px, _gw.py] : spot(X.c.x - .9, X.c.y + 2.3, null); } return X.me; }

/* ---------- the camera ---------- */
const at = new THREE.Vector3(), eye = new THREE.Vector3(), a0 = new THREE.Vector3(), e0 = new THREE.Vector3(), a1 = new THREE.Vector3(), e1 = new THREE.Vector3(), pv = new THREE.Vector3();
T.cam = (shot, who, p, secs) => { const cut = calm() || !X.shot || !X.framed; X.shot = { shot, who: who || null, p: p || null, secs: Math.max(.5, secs || 3), t: 0, k: cut ? 1 : 0, best: null }; a0.copy(at); e0.copy(eye); };
/** Is anything solid between the subject and a camera there? How far out it stays clear. */
function clear(x, h, z, yaw, pitch, dist) { if (X.set) { const Q = X.set, c = Math.cos(pitch); for (let s = .4; s <= dist; s += .15) { const u = x + Math.sin(yaw) * c * s, v = h + Math.sin(pitch) * s, w = z + Math.cos(yaw) * c * s; if (Math.abs(u) > Q.W - .2 || w < .2 - Q.D || v > Q.H - .15 || v < .2) return s - .15; if (s > .7) for (const b of Q.boxes) if (v < b.max.y + .1 && u > b.min.x - .1 && u < b.max.x + .1 && w > b.min.z - .1 && w < b.max.z + .1) return s - .15; } return dist; } const deck = V.stand(x, z / ZS) > V.height(x, z / ZS) + .15, cp = Math.cos(pitch), dx = Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = Math.cos(yaw) * cp, L = []; for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || it.kind === 'fixed' || b.max.y - b.min.y < .7 || Math.abs((b.min.x + b.max.x) / 2 - x) > dist + 6 || Math.abs((b.min.z + b.max.z) / 2 - z) > dist + 6 || b.max.y < h - .4 || (deck || b.max.x - b.min.x > 5.5) && x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z) continue; const o = x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z; L.push([b, o ? b.min.y + (b.max.y - b.min.y) * .5 : b.min.y]); }
  for (const [a, c] of V.treeSites || []) if (Math.abs(a - x) < dist + 3 && Math.abs(c * ZS - z) < dist + 3) { const b = trunk(a, c, 1.35, .9, 4.8); L.push([b, b.min.y]); }
  for (let s = .5; s <= dist; s += .3) { const u = x + dx * s, v = h + dy * s, w = z + dz * s; const y1 = V.height(u, w / ZS); if (v < y1 + .25) return s; if (!deck) { const y2 = V.stand(u, w / ZS); if (y2 > y1 + .15 && v > y2 - .3 && v < y2 + 1.2) return s; }   /* (the rail of a landing stage) */ for (const [b, y0] of L) if (u > b.min.x - .2 && u < b.max.x + .2 && w > b.min.z - .2 && w < b.max.z + .2 && v > y0 && v < b.max.y + .15) return s; } return dist; }
/** What a place is about: the nearest thing of a size to be looked at. */
function thingAt(x, y) { let b = null, bd = 2.4; for (const it of V.world.items.values()) { const q = it.box; if (!q || it.flat || it.kind === 'fixed') continue; const h = q.max.y - q.min.y, w = q.max.x - q.min.x; if (h < .3 || h > 3.2 || w > 4) continue; const d = Math.hypot((q.min.x + q.max.x) / 2 - x, (q.min.z + q.max.z) / 2 - y * ZS); if (d < bd) { bd = d; b = it; } } return b; }
/** The moving part of the nearest thing that has one, seen from its own side. */
function works() { const c = X.asked || X.c; let b = null, bd = 9; for (const it of V.world.items.values()) { if (!it.parts || !it.box) continue; for (const p of it.parts) { const n = p.node || p.mesh; if (!n || !n.getWorldPosition) continue; const d = Math.hypot((it.box.min.x + it.box.max.x) / 2 - c.x, (it.box.min.z + it.box.max.z) / 2 - c.y * ZS) - (it.box.max.x - it.box.min.x) * .5; if (d < bd) { bd = d; b = { n, it }; } } } if (!b) return null; b.n.getWorldPosition(pv); const mx = (b.it.box.min.x + b.it.box.max.x) / 2, mz = (b.it.box.min.z + b.it.box.max.z) / 2, side = Math.sign(pv.x - mx) || 1; return { x: pv.x, y: pv.y, z: pv.z, yaw: side * .85, mz }; }
function frameShot(q) {
  if (q.shot === 'turning' && !X.set) { const w = q.works === undefined ? q.works = works() : q.works; if (w) { const k = calm() ? 0 : Math.min(1, q.t / 6), y = w.yaw + Math.sin(q.t * .13) * .05, d = 6.4 - k * .6, p = .1; a1.set(w.x, w.y - .3, w.z); e1.set(w.x + Math.sin(y) * Math.cos(p) * d, w.y - .3 + Math.sin(p) * d, w.z + Math.cos(y) * Math.cos(p) * d); return; } }
  if (X.set) {   // indoors: a thing is one of the room's marks, and a place far off is seen from the window
    const M = X.set.marks, m = q.p ? M.win : q.who && q.who !== 'me' && !X.cast.has(q.who) ? M[q.who] || M.here : !q.who && /close|hands|over/.test(q.shot) ? M.here : null, k = calm() ? 0 : Math.min(1, q.t / Math.max(5, q.secs)), e = k * k * (3 - 2 * k);
    if (m) { const d = m.d * (q.shot === 'hands' ? .85 : 1) * (1 - .1 * e), y = m.yaw + (calm() ? 0 : Math.sin(q.t * .15) * .04), cp = Math.cos(m.p); a1.set(m.x, m.y, m.z); e1.set(m.x + Math.sin(y) * cp * d, m.y + Math.sin(m.p) * d, m.z + Math.cos(y) * cp * d); return; }
    if (/wide|far|fixed/.test(q.shot) || !q.who && q.shot !== 'two') { const r = q.who && where(q.who), x = r ? r.x * .5 : 0, d = (q.shot === 'fixed' ? 4.7 : 6.1) * (q.shot === 'fixed' ? 1 : 1 - .06 * e); a1.set(x, q.shot === 'fixed' ? .88 : 1.02, -.5); e1.set(x + (q.shot === 'fixed' ? .25 : Math.sin(q.t * .12) * .25 + .3), 1.45, d - .5); return; }
  }
  const w = q.p ? { x: q.p.x, y: q.p.y, tall: 1, thing: 1 } : q.who ? where(q.who) || { x: X.c.x, y: X.c.y, tall: 1 } : X.asked && /close|hands/.test(q.shot) ? { x: X.asked.x, y: X.asked.y, tall: 1, thing: 1 } : { x: X.c.x, y: X.c.y, tall: 1, thing: 1 }, g = (w.gy != null ? w.gy : X.boats ? X.boats.gy == null ? V.waterY(w.x, w.y) : X.boats.gy : gnd(w.x, w.y)) + (w.up || 0), front = clamp(Math.atan2(Math.sin(w.yaw || 0), Math.cos(w.yaw || 0)), -1.25, 1.25);
  if (!q.who && !q.p && X.asked && /wide|fixed|far/.test(q.shot)) { let n = 1, sx = X.c.x, sy = X.c.y; for (const r of X.cast.values()) if (Math.abs(r.x - X.c.x) < 6) { sx += r.x * 2; sy += r.y * 2; n += 2; } if (n > 1) { w.x = sx / n; w.y = sy / n; } }   // (a wide picture is of the people in it)
  let x = w.x, z = w.y * ZS, h = g + .8, yaw = 0, pitch = X.boats ? .16 : .3, dist = X.boats ? 6 : 8.5;
  if (w.head && /close|low/.test(q.shot)) { x = w.head[0]; z = w.head[2]; } const it = !X.set && !X.boats && w.thing && /close|hands/.test(q.shot) ? thingAt(w.x, w.y) : null;   // (a shot of a thing looks at the thing itself)
  if (it) { const b = it.box; x = (b.min.x + b.max.x) / 2; z = b.max.z; h = lerp(b.min.y, b.max.y, .55); yaw = .3; pitch = .22; dist = clamp(Math.max(b.max.x - b.min.x, b.max.y - b.min.y) * 1.9, 1.7, 5); if (q.shot === 'close') { pitch = .12; dist *= 1.25; } } else
  if (q.shot === 'close') { h = w.head ? crownOf(w) - .3 : g + w.tall * (w.thing ? .6 : .92); yaw = front + .38; pitch = .1; dist = w.thing ? 3.4 : 3; }   // (room over the hat for the words)
  else if (q.shot === 'low') { h = g + w.tall * .7; yaw = front - .5; pitch = .03; dist = 3.6; }
  else if (q.shot === 'hands') { h = g + w.tall * .55; yaw = front + .25; pitch = .42; dist = 1.9; }
  else if (q.shot === 'two') { let o = null, bd = 9; for (const r of X.cast.values()) if (r.who !== q.who) { const d = Math.hypot(r.x - w.x, r.y - w.y); if (d < bd) { bd = d; o = r; } } const m = o || { x: meAt()[0], y: meAt()[1] }, gap = o ? Math.min(6, Math.hypot(m.x - w.x, (m.y - w.y) * ZS)) : .6, mix = o ? .5 : .12; x = lerp(w.x, m.x, mix); z = lerp(w.y, m.y, mix) * ZS;   /* (alone with you: the picture is theirs) */ h = g + .75; yaw = .22; pitch = .13; dist = 2.9 + gap * .95; }
  else if (q.shot === 'far') { h = g + 1; pitch = .3; dist = 17; } else if (q.shot === 'fixed') { h = g + .8; pitch = .16; dist = 6.5; }
  else if (q.shot === 'over') {   // from behind the people, out to the thing they are looking at
    const cx = X.c.x, cz = X.c.y * ZS, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, far = l > 3; if (far) { const gy = V.stand(cx, X.c.y); a1.set(cx + dx / l * Math.min(l, 14), Math.max(gy, V.waterY(w.x, w.y)) + .9, cz + dz / l * Math.min(l, 14)); if (!q.best) { const yb = Math.atan2(-dx, -dz); let bd = -9; for (const a of [0, .3, -.3, .6, -.6, .95, -.95]) for (const p of [.14, .3, .5]) { const d = clear(cx, gy + 1.3, cz, yb + a, p, 5.4), sc = d - Math.abs(a) * 1.2 - p; if (sc > bd) { bd = sc; q.best = [yb + a, p, Math.max(2.2, d)]; } } } const [ya, pi, bk] = q.best, c = Math.cos(pi) * bk; e1.set(cx + Math.sin(ya) * c, gy + 1.3 + Math.sin(pi) * bk, cz + Math.cos(ya) * c); return; } pitch = .2; dist = 7;
  } else if (q.shot === 'up') { const gy = V.stand(x, w.y); e1.set(x + .4, gy + .9, z + 5.4); a1.set(x, gy + 4.6, z - 3); return; }
  if (!q.best) { let bd = -9; for (const a of [0, .4, -.4, .8, -.8, 1.3, -1.3]) for (const p of [0, .16, .34]) { const d = clear(x, h, z, yaw + a, pitch + p, dist), s = d - Math.abs(a) * .7 - p * 1.6; if (s > bd + .01) { bd = s; q.best = [a, p, Math.max(1.5, d)]; } } }
  if (q.best[2] < 2.4 && dist > 3) q.best = [.12, .1, dist * .75];   // (hemmed in on every side: better a leaf in the picture than a picture of the ground)
  yaw += q.best[0]; pitch += q.best[1]; dist = Math.min(dist, q.best[2]); const still = calm() || q.shot === 'fixed'; if (!still) { const k = Math.min(1, q.t / Math.max(4, q.secs)); dist *= 1 - .07 * k * k * (3 - 2 * k); yaw += Math.sin(q.t * .16) * .035; }
  a1.set(x, h, z); const cp = Math.cos(pitch); e1.set(x + Math.sin(yaw) * cp * dist, h + Math.sin(pitch) * dist, z + Math.cos(yaw) * cp * dist);
}
function cine(dt) {
  const q = X.shot || (X.shot = { shot: 'wide', who: null, p: null, secs: 3, t: 0, k: 1 }); q.t += dt; frameShot(q); if (q.k < 1 && (X.set ? a0.distanceTo(a1) > 1.3 : e0.distanceTo(e1) > 16)) q.k = 1;   /* (indoors a new subject is a cut, not a swoop past the furniture) */ q.k = Math.min(1, q.k + dt / Math.min(1.5, q.secs)); V.lens(32, .5); const k = q.k * q.k * (3 - 2 * q.k); if (q.set) { const e = 1 - Math.exp(-dt * 7); at.lerp(a1, e); eye.lerp(e1, e); } else { at.lerpVectors(a0, a1, k); eye.lerpVectors(e0, e1, k); q.set = q.k >= 1; } if (q.set) { a0.copy(at); e0.copy(eye); }
  if (X.set) { X.framed = 1; if (eye.y < .3) eye.y = .3; S.camera.position.copy(eye); if (X.sh > 0) { X.sh -= dt; S.camera.position.y += Math.sin(V.t * 47) * X.sh * .06; } S.camera.lookAt(at); S.camera.updateMatrixWorld(); U.uFocus.value.set(at.x, 0, at.z); lens(q); V.storyRoomIn(X.set, V.hour == null ? 12 : V.hour, dt, V.t, [...[...X.cast.values()].map(r => r.a), V.live.me]); return; }
  const far = Math.max(5, eye.distanceTo(at)); S.cam.want = far; S.cam.dist = far; V.aim(at.x, at.z / ZS, dt, !X.framed || Math.hypot(S.cam.x - at.x, S.cam.z - at.z) > 12); X.framed = 1;
  const floor = Math.max(V.stand(eye.x, eye.z / ZS), V.waterY(eye.x, eye.z / ZS)) + .35; if (eye.y < floor) eye.y = floor; S.camera.position.copy(eye); if (X.sh > 0) { X.sh -= dt; const s = X.sh * .09; S.camera.position.x += Math.sin(V.t * 61) * s; S.camera.position.y += Math.sin(V.t * 47) * s; } S.camera.lookAt(at); V.lens(32, .5); S.camera.updateMatrixWorld();
  lens(q); if (X.boats && X.boats.mist) { const f = S.scene.fog; f.near = 1.5; f.far = 30; f.color.set('#c9cfd0'); S.scene.background.set('#c9cfd0'); }
}
/** Nobody stands in front of the lens. */
function lens(q) {
  for (const r of X.cast.values()) if (r.a) r.a.root.visible = r.a.root.position.distanceTo(S.camera.position) > (r.who === q.who ? 1 : 1.9); if (V.live.me) { const m = V.live.me.root; pv.copy(m.position); pv.y += .8; const d = pv.distanceTo(S.camera.position); m.visible = q.who === 'me' || d > 1.3 && !(d < eye.distanceTo(at) - .3 && /close|low|hands|two/.test(q.shot)); }
}

/* ---------- light ---------- */
T.light = (h) => { const now = X.hour == null ? S.light ? S.light.h : 12 : X.hour; X.h0 = calm() || !X.framed ? null : { a: now, b: h, k: 0 }; X.hour = h; if (!X.h0 && X.shown) V.hour = h; };
/** The lamp that stands in the lake: the nearest lamp the world knows there, or one lit for the scene. */
T.lamp = (on) => {
  if (!on) { if (X.lamp) X.lamp.on = 0; if (X.glow) X.glow.visible = false; return; } const p = typeof usStoryPlace === 'function' && usStoryPlace('lamp-19'), x = p && p.ok ? p.x : X.c ? X.c.x : 0, y = p && p.ok ? p.y : X.c ? X.c.y - 8 : 0; let q = X.lamp;
  if (!q) { q = V.lamps.find(l => Math.hypot(l.x - x, l.y - y) < 1.2); if (!q) { q = V.lamp(x, y, 1.6, '#ffc873', 11); q.mine = 1; } q.was = q.on; X.lamp = q; } q.on = 1;
  if (!X.glow) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d', { willReadFrequently: true }), g = c.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.18, 'rgba(255,206,120,.75)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); X.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); X.glow.scale.setScalar(1.9); S.scene.add(X.glow); }
  X.glow.position.set(q.x, q.mine ? Math.max(V.height(q.x, q.y), V.waterY(q.x, q.y)) + q.h : V.height(q.x, q.y) + q.h, q.y * ZS); X.glow.visible = true;
};
T.shake = () => { X.sh = .5; };
T.water = () => {};   // the level itself belongs to the map, which hears 'opendash:story-water'

/* ---------- indoors, and afloat ---------- */
T.kind = (b) => (V.storyRooms && V.storyRooms(b) ? 'room' : b === 'sea' || b === 'mist' ? 'boat' : '');
T.room = (b) => { const q = V.storyRoom(b); if (!q) return false; const same = X.shown && X.set === q; ashore(); X.set = q; X.back = b; X.c = { x: 0, y: 0 }; X.asked = null; X.key = null; X.shown = 1; if (!same) { X.me = null; X.framed = 0; X.shot = null; for (const r of X.cast.values()) put(r); } V.cine = cine; if (X.hour != null) V.hour = X.hour; return true; };
/** Open water by a place, with the place behind it: deep, not frozen, room all round. */
/* Where a boat lies: by the map alone (its water, its ground, and the footprint of everything it sets down), never by what this page happens to have loaded. A pier that came a moment later stood in the boat,
   and two pages took two places. There is water all round for a boat's length and its oars, and the picture's side of it is open. What keeps to a way over the water (the rafts on their chains, the steamer, the
   ferry) is no footprint: the whole of its way is kept clear, as wide as it is (WAYS: half its width, corners and paddle boxes too). */
const WAYS = { raft: 1.55, ship: 2.1 };
function sound(p, r0, r1, room) {
  const D = window.GardenIslandLayout && GardenIslandLayout.data || {}, B = []; for (const s of D.static || []) { const w = s.w || 1, h = s.h || 1, x = s.cx == null ? s.x + w / 2 : s.cx, y = s.cy == null ? s.y + h / 2 : s.cy; if (s.layer || Math.abs(x - p.x) > r1 + 16 || Math.abs(y - p.y) > r1 + 18 || s.kind === 'city-door') continue; const q = Math.max(w, h) / 2, a = s.turn && s.turn % 180 ? 1 : 0; B.push([Math.min(s.x == null ? x - w / 2 : s.x, x - (a ? q : w / 2)), Math.max((s.x == null ? x - w / 2 : s.x) + w, x + (a ? q : w / 2)), Math.min(s.y == null ? y - h / 2 : s.y, y - (a ? q : h / 2)), Math.max((s.y == null ? y - h / 2 : s.y) + h, y + (a ? q : h / 2))]); }
  const G = [], lane = (l, w) => { for (let i = 1; i < (l || []).length; i++) { const a = l[i - 1], c = l[i]; if (Math.min(Math.abs(a[0] - p.x), Math.abs(c[0] - p.x)) < r1 + 24 && Math.min(Math.abs(a[1] - p.y), Math.abs(c[1] - p.y)) < r1 + 24) G.push([a[0], a[1] * ZS, c[0] - a[0], (c[1] - a[1]) * ZS, w]); } };
  for (const r of D.rides || []) if (r.kind === 'ferry-raft') lane(r.way, WAYS.raft); for (const r of [].concat(D.steamer || [], D.ferries || [])) lane(r.line, WAYS.ship);
  const off = (x, y, m) => { for (const b of B) if (x > b[0] - m && x < b[1] + m && y > b[2] - m / ZS && y < b[3] + m / ZS) return false; for (const g of G) { const u = x - g[0], v = y * ZS - g[1], k = clamp((u * g[2] + v * g[3]) / (g[2] * g[2] + g[3] * g[3] || 1), 0, 1); if (Math.hypot(u - g[2] * k, v - g[3] * k) < g[4] + m) return false; } return true; }, deep = (x, y) => V.waterY(x, y) - V.height(x, y) > .45 && !(V.iceAt && V.iceAt(x, y)) && off(x, y, .5), all = (x, y, r, n) => { for (let j = 0; j < n; j++) { const c = j / n * TAU; if (!deep(x + Math.cos(c) * r, y + Math.sin(c) * r / ZS)) return false; } return true; };
  let b = null, bs = -99; for (const need of [2.6, 1.9, 1.3]) { for (let d = r0; d <= r1; d += 1.5) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!deep(x, y) || !all(x, y, need, 12) || !all(x, y, need / 2, 6)) continue; let n = 0; for (let j = 0; j < 8; j++) { const c = j / 8 * TAU; if (deep(x + Math.cos(c) * room, y + Math.sin(c) * room / ZS)) n++; }
    let see = 0; const w0 = V.waterY(x, y); for (const w of [0, .35, -.35]) for (let k = 2; k <= 6.5; k += .5) { const u = x + Math.sin(w) * k, v = y + Math.cos(w) * k / ZS; if (V.height(u, v) > w0 + .5 + k * .14 || !off(u, v, .3)) break; see += .4; } const s = n + Math.sin(a) * 1.5 - d * .07 + see; if (s > bs) { bs = s; b = { x, y }; } } if (b) return b; } return b; }
T.afloat = (b, p) => { const mist = b === 'mist', c = sound(p, mist ? 2 : 11, mist ? 40 : 26, mist ? 1.7 : 3); if (!c || !V.SeaBoat) return false; T.place(p); X.c = c; X.asked = null; X.me = null; X.boats = { mist, L: [], c }; launch('me', c.x - (mist ? 1.5 : 0), c.y + (mist ? .5 : 0), mist ? .5 : 1.15); for (const r of X.cast.values()) put(r); return true; };
function launch(who, x, y, h) { let look = null; try { look = _gseaLookFor('rowing'); } catch (e) { look = null; } const b = new V.SeaBoat('rowing', Object.assign({}, look, { stage: 3, name: '' })); b.root.traverse(n => { if (n.isMesh) n.frustumCulled = false; }); S.scene.add(b.root); const q = { who, b, x, y, h }; X.boats.L.push(q); return q; }
function ashore() { if (!X.boats) return; for (const q of X.boats.L) { S.scene.remove(q.b.root); q.b.root.traverse(n => { if (n.geometry && !(n.userData && n.userData.shared)) n.geometry.dispose(); }); } X.boats = null; for (const r of X.cast.values()) if (r.a) { r.a._sea = null; r.a.root.quaternion.identity(); } if (V.live.me) V.live.me._sea = null; }
const sp0 = new THREE.Vector3(), sq0 = new THREE.Quaternion(), ss0 = new THREE.Vector3(), su0 = new THREE.Vector3();
/** Somebody on a thwart, the way the sea's own boats seat them. */
function seated(a, n, pose, dt, t) { a._sea = n; n.updateWorldMatrix(true, false); n.matrixWorld.decompose(sp0, sq0, ss0); a.set({ x: sp0.x, y: sp0.z / ZS, speed: 0, pose, look: 0, lift: 0, ground: sp0.y }); a.frame(dt, t); su0.set(0, -(a.J.hip.position.y * a.root.scale.y - .07), 0).applyQuaternion(sq0); a.root.quaternion.copy(sq0); a.root.position.copy(sp0).add(su0); return sp0; }
/** In a boat scene everybody who is not swimming is in one: with you, or in their own. Returns who has been seen to. */
function afloat(dt, t) {
  const B = X.boats, done = new Set(), mine = B.L[0], row = mine.b.seats.findIndex(s => s.act === 'row'), rest = mine.b.seats.map((_, i) => i).filter(i => i !== row); let rowing = false;
  for (const r of X.cast.values()) if (r.a && r.pose !== 'swim') { let q = mine, i; if (r.pose === 'idle') { q = B.L.find(o => o.who === r.who) || launch(r.who, X.c.x + r.ox * 1.15, X.c.y + r.oy * 1.6 - 1.2, .25); i = row < 0 ? 0 : row; } else if (r.pose === 'row') { i = row; rowing = true; } else i = rest.pop(); if (i == null) continue; r.seat = [q, i]; done.add(r); }
  const me = V.live.me, mi = rowing ? rest.pop() : row; for (const q of B.L) { const w = V.waterY(q.x, q.y); q.b.root.position.set(q.x, w, q.y * ZS); q.b.root.rotation.y = q.h + Math.sin(t * .21 + q.x) * .04; q.b.frame(dt, t, { v: q === mine && !B.mist ? 1 : 0, turn: 0, row: q === mine ? rowing || B.mist : true, k: .3, rel: 1, swell: B.mist ? .3 : .7, calm: calm(), pad: [] }); }
  for (const r of done) { const p = seated(r.a, r.seat[0].b.seats[r.seat[1]], r.seat[1] === row && r.pose === 'row' ? 'searow' : 'seasit', dt, t); r.x = p.x; r.y = p.z / ZS; r.gy = p.y - .35; r.yaw = r.a.root.rotation.y; const f = su0.set(0, 0, 1).applyQuaternion(sq0); r.yaw = Math.atan2(f.x, f.z); }
  if (me && mi != null) { const p = seated(me, mine.b.seats[mi], 'seasit', dt, t); X.me = [p.x, p.z / ZS]; B.gy = p.y - .35; } return done;
}

/* ---------- beginning and ending ---------- */
T.begin = (id) => { if (X.on) T.end(); X.on = 1; X.id = id; X.lan = V.lanternOn; X.framed = 0; };
T.place = (p) => { ashore(); for (const q of X.gone) q.visible = true; X.gone.clear(); if (X.set) { X.set = null; X.asked = null; } X.key = null; const same = X.shown && X.asked && Math.hypot(p.x - X.asked.x, p.y - X.asked.y) < .1; X.asked = { x: p.x, y: p.y }; if (!same || !X.c) X.c = room(p); X.me = null; X.shown = 1; if (!same) { X.framed = 0; X.shot = null; for (const r of X.cast.values()) put(r); } V.cine = cine; if (X.hour != null) V.hour = X.hour; };
T.hide = () => { for (const q of X.gone) q.visible = true; X.gone.clear(); if (!X.shown) return; ashore(); X.set = null; X.shown = 0; if (V.cine === cine) V.cine = null; V.hour = null; X.h0 = null; X.framed = 0; for (const r of X.cast.values()) if (r.a) r.a.root.visible = false; if (X.glow) X.glow.visible = false; };
T.end = () => {
  const dip = X.shown && (X.set || X.hour != null || [...X.cast.values()].some(r => r.a)), was = X.shown;   // (somebody or the light changes with the last picture: that is a cut, and the garden comes up out of the dark. Otherwise the camera glides home)
  T.hide(); for (const k of [...X.cast.keys()]) T.off(k); if (V.storyRoomsOff) V.storyRoomsOff(); if (X.lamp) { X.lamp.on = X.lamp.was; if (X.lamp.mine) { const i = V.lamps.indexOf(X.lamp); if (i >= 0) V.lamps.splice(i, 1); } X.lamp = null; } if (X.glow) { S.scene.remove(X.glow); X.glow.material.map.dispose(); X.glow.material.dispose(); X.glow = null; }
  if (X.lit) V.lanternOn = X.lan; X.lit = 0; X.on = 0; X.shot = null; X.hour = null; X.talk = null; X.meGo = null; X.me = null; X.c = X.asked = X.near = null; X.sh = 0; for (const r of V.live.folk.values()) if (r.a && r.a.root) r.a.root.visible = true; if (V.live.me) V.live.me.root.visible = true;
  if (typeof _gw !== 'undefined' && Number.isFinite(_gw.px)) { const q = V.followAt(true); V.aim(q.x, q.y, .016, !was || !!dip, q.at); if (dip) V.dawn(.55); }
};
T.head = (who) => { if (!X.shown) return null; const w = where(who); if (!w) return null; if (w.head) pv.set(w.head[0], crownOf(w), w.head[2]); else pv.set(w.x, gnd(w.x, w.y) + w.tall * 1.22, w.y * ZS); pv.project(S.camera); return pv.z > 1 ? null : { x: (pv.x + 1) / 2 * S.w, y: (1 - pv.y) / 2 * S.h }; };
T.on = () => !!X.shown;

/* ---------- every frame of a scene ---------- */
function people(dt, t) {
  const talkAll = X.talk === 'all', sp = X.talk && !talkAll ? where(X.talk) : null, m = meAt();
  const sat = X.boats ? afloat(dt, t) : null;
  for (const r of X.cast.values()) { if (!r.a || sat && sat.has(r)) continue; r.gy = r.pose === 'swim' ? Math.max(V.waterY(r.x, r.y) - .5, hgt(r.x, r.y)) : null; let speed = 0, yaw = r.yaw;
    if (r.go) { const g = r.go; speed = g.sum / g.d; g.at = Math.min(g.sum, g.at + speed * dt); let i = 0, u = g.at; while (i < g.l.length - 1 && u > g.l[i]) u -= g.l[i++]; const a = g.P[i], b = g.P[i + 1], k = g.l[i] ? Math.min(1, u / g.l[i]) : 1; r.x = lerp(a[0], b[0], k); r.y = lerp(a[1], b[1], k); if (g.sum > .05) yaw = yawTo(a[0], a[1], b[0], b[1]); if (g.at >= g.sum) r.go = null; }
    else { const o = r.at != null && r.at !== '' ? where(r.at) || (Number.isFinite(Number(r.at)) ? { x: X.c.x + Number(r.at), y: X.c.y } : null) : null; yaw = o ? yawTo(r.x, r.y, o.x, o.y) : X.set && X.set.table && r.pose === 'sit' ? Math.atan2(-r.x, Math.abs(r.x) * .75) : yawTo(r.x, r.y, X.c.x, X.c.y + 2.6); }
    r.yaw = yaw; const talking = talkAll || X.talk === r.who, p = r.pose === 'run' && !speed ? 'idle' : poseOf(r.pose), look = !speed && !talking && sp && sp.r !== r ? yawTo(r.x, r.y, sp.x, sp.y) - yaw : talking && !speed ? yawTo(r.x, r.y, m[0], m[1]) - yaw : 0, w = wat(r.x, r.y);
    r.lift = r.pose === 'half' ? -.5 * (r.a.o && r.a.o.tall || 1) : 0; r.a.set({ x: r.x, y: r.y, yaw, speed, pose: talking && p === 'idle' ? 'talk' : p, look: clamp(Math.atan2(Math.sin(look), Math.cos(look)), -.85, .85), lift: r.lift, ground: wet(r.pose) ? Math.max(w - .1, hgt(r.x, r.y)) : Math.max(gnd(r.x, r.y) + (X.set && !speed && /^(idle|talk|counter|point|think)$/.test(p) ? stool(r) : 0), w - .3) }); r.a.frame(dt, t); }
  // the real ones are not in two places
  for (const [id, r] of V.live.folk) if (r.a && r.a.root) { let twin = false; for (const k of X.cast.keys()) { const c = _usData().cast[k]; if (c && (c.folk || k) === id) twin = true; } const p = r.a.root.position, on = !X.set && Math.hypot(p.x - X.c.x, p.z - X.c.y * ZS) < 7.5; r.a.root.visible = !twin && !on; }   // (and nobody on their rounds walks across the set)
  if (!X.set) for (const r of V.live.sprites.values()) { const q = r && r.a && r.a.root; if (!q || !q.visible || Math.hypot(q.position.x - X.c.x, q.position.z - X.c.y * ZS) > 7.5) continue; q.visible = false; X.gone.add(q); }
  const me = V.live.me; if (me && !X.boats) { const g = gnd(m[0], m[1]); if (X.meGo) { me.set({ pose: X.meGo }); X.meT -= dt; if (X.meT <= 0) X.meGo = null; else me.frame(dt, t); } const c = sp || X.c; me.root.position.set(m[0], g, m[1] * ZS); me.root.rotation.y = me.yaw = lerpYaw(X.myYaw == null ? 0 : X.myYaw, yawTo(m[0], m[1], c.x, c.y), dt); X.myYaw = me.yaw; U.uHead.value.set(m[0], g + .75, m[1] * ZS); }
  // after dark a little light goes to whoever is speaking, so that a face can be read
  const n = U.uNight.value, L = X.keyL || (X.keyL = { position: new THREE.Vector3() }), k = sp ? { x: sp.x, y: sp.y } : { x: X.c.x, y: X.c.y }, c = S.camera.position, d = Math.hypot(c.x - k.x, c.z - k.y * ZS) || 1; pv.set(k.x + (c.x - k.x) / d * 1.25 + .5, gnd(k.x, k.y) + 1.6, k.y * ZS + (c.z - k.y * ZS) / d * 1.25); if (X.key == null) L.position.copy(pv); else L.position.lerpVectors(X.keyAt, pv, 1 - Math.exp(-dt * 4)); X.key = 1; X.keyAt.copy(L.position); U.uCarry.value[3].set(L.position.x, L.position.y, L.position.z, X.lit ? 4 * n : 6.5 * Math.max(0, n - .15));
}
const lerpYaw = (a, b, dt) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * (1 - Math.exp(-dt * 5)); };
/** The story's people who have no house in the vale yet: bodies instead of drawings. */
function standing(dt, t) {
  const L = typeof usStandList === 'function' ? usStandList() : []; if (!L.length && !X.stand.size) return; const f = U.uFocus.value, seen = new Set();
  for (const s of L) { if (Math.hypot(s.x - f.x, s.y * ZS - f.z) > 22 + V.span(.4)) continue; let r = X.stand.get(s.id); if (!r) { if (X.made > t - .4) continue; X.made = t; r = { a: make(s.id) }; X.stand.set(s.id, r); } seen.add(s.id); const card = s.S && V.live.sprites.get(s.S); if (card && card.a.root) card.a.root.visible = !r.a; if (!r.a) continue;
    const near = Math.hypot(s.x - _gw.px, s.y - _gw.py) < 2.4, talking = typeof _wd !== 'undefined' && _wd.talk && _wd.talk.id === s.id; r.a.root.visible = !(X.shown && X.cast.has(s.id)); r.a.set({ x: s.x, y: s.y, yaw: near ? yawTo(s.x, s.y, _gw.px, _gw.py) : .15, speed: 0, pose: talking ? 'talk' : poseOf(s.pose) }); r.a.frame(dt, t); }
  for (const [id, r] of X.stand) if (!seen.has(id)) { if (r.a) r.a.remove(); X.stand.delete(id); }
}
V.parts.push({ name: 'story', build() { X.cast.clear(); X.stand.clear(); X.lamp = X.glow = null; X.on = X.shown = 0; }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !V.playing) return; standing(dt, t); if (!X.shown) return;
  if (X.h0) { X.h0.k = Math.min(1, X.h0.k + dt / 2.2); const k = X.h0.k, d = ((X.h0.b - X.h0.a) % 24 + 36) % 24 - 12; V.hour = (X.h0.a + d * k * k * (3 - 2 * k) + 24) % 24; if (k >= 1) { V.hour = X.h0.b; X.h0 = null; } }
  people(dt, t);
} });
}
