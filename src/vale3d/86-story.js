/* ============================================================
   THE UNDERSTORY, in the round: the scene player's stage hand out of doors. src/app/94-garden-zz-story-3player.js says what happens; this
   puts people there, moves the camera and the light, and gives everything back at the end.
     V.story.begin(id) .place({x, y}) .hide() .end()         begin once, place as often as the scene moves, hide while it is indoors
     .cast(who, x, y, pose) .off(who) .pose(who, pose) .go(who, x, y, secs) .face(who, target | x) .talk(who | null | 'all') .me(pose)
     .cam(shot, who | null, {x, y} | null, secs)             wide close low hands two up over far fixed
     .light(hour) .lamp(on) .shake() .head(who) -> {x, y}    head: canvas pixels, for the words
   x and y are cells from the place. Anyone sent into deep water or into a wall stands at the nearest dry, open spot instead.
   Outside a scene it only stands the story's homeless people (usStandList) where they belong, when they are near. Nothing else runs.
   ============================================================ */
{
const T = V.story = {}, X = { on: 0, shown: 0, id: '', c: null, cast: new Map(), shot: null, hour: null, h0: null, talk: null, lamp: null, stand: new Map(), key: null, keyAt: new THREE.Vector3() };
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
const dry = (x, y) => V.waterY(x, y) <= V.stand(x, y) + .12;
const trunk = (x, y, r, lo, hi) => { const g = V.height(x, y); return { min: { x: x - r, y: g + lo, z: y * ZS - r }, max: { x: x + r, y: g + hi, z: y * ZS + r } }; };
/** What stands about here, looked up again only when the place moves. */
function near(x, z) { const N = X.near; if (N && Math.abs(N.x - x) < 9 && Math.abs(N.z - z) < 9 && N.n === V.world.items.size) return N.L; const L = []; for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || b.max.y - b.min.y < .5 || b.max.x - b.min.x > 14 || b.max.x < x - 16 || b.min.x > x + 16 || b.max.z < z - 16 || b.min.z > z + 16) continue; L.push(b); } for (const [a, c] of V.treeSites || []) if (Math.abs(a - x) < 14 && Math.abs(c * ZS - z) < 14) L.push(trunk(a, c, .4, -1, 3)); X.near = { x, z, L, n: V.world.items.size }; return L; }
/** Room for a scene: where the asked-for point is a jetty's end or a thicket, the nearest open ground. */
function room(p) {
  const sc = (x, y) => { let n = 0; for (const dx of [-3, -1.5, 0, 1.5, 3]) for (const dy of [-1, .4, 2]) if (open(x + dx, y + dy)) n++; return n / 15; }, s0 = sc(p.x, p.y); if (s0 >= .7) return { x: p.x, y: p.y };
  let best = { x: p.x, y: p.y }, bs = s0; for (let d = 1.5; d <= 13 && bs < .85; d += 1.5) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d / ZS, q = sc(x, y) - d * .022; if (q > bs + .02) { bs = q; best = { x, y }; } } return best;
}
/** A way there that keeps its feet dry: straight, or round by one other point. */
function way(x0, y0, x1, y1) {
  const leg = (a, b, c, d) => { const n = Math.ceil(Math.hypot(c - a, d - b) / .5); for (let i = 1; i < n; i++) if (!dry(a + (c - a) * i / n, b + (d - b) * i / n)) return false; return true; }; if (leg(x0, y0, x1, y1)) return [[x0, y0], [x1, y1]];
  let best = null, bl = 1e9; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = (x0 + x1) / 2 + i, y = (y0 + y1) / 2 + j, l = Math.hypot(x - x0, y - y0) + Math.hypot(x1 - x, y1 - y); if (l < bl && dry(x, y) && leg(x0, y0, x, y) && leg(x, y, x1, y1)) { bl = l; best = [x, y]; } } return best ? [[x0, y0], best, [x1, y1]] : [[x0, y0], [x1, y1]];
}
/** Dry, open ground nearest to where the scene asked for. */
function open(x, y) {
  if (!dry(x, y)) return false; const z = y * ZS;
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
function where(k) { if (k === 'me' || k == null) { const m = meAt(); return { x: m[0], y: m[1], tall: 1 }; } const r = X.cast.get(k), J = r && r.a && r.a.J && r.a.J.head; if (J) J.getWorldPosition(hd); return r ? { head: J ? [hd.x, hd.y, hd.z] : null, x: r.x, y: r.y, yaw: r.yaw, tall: r.a && r.a.o && r.a.o.tall || .95, up: r.lift || 0, r } : null; }
/** You stay where you are when that is close by and out of the way; otherwise you are given a place to watch from. */
function meAt() { if (!X.me) { const dx = _gw.px - X.c.x, dy = _gw.py - X.c.y; X.me = Math.hypot(dx, dy) < 5 && dy > .6 && open(_gw.px, _gw.py) ? [_gw.px, _gw.py] : spot(X.c.x - .9, X.c.y + 2.3, null); } return X.me; }

/* ---------- the camera ---------- */
const at = new THREE.Vector3(), eye = new THREE.Vector3(), a0 = new THREE.Vector3(), e0 = new THREE.Vector3(), a1 = new THREE.Vector3(), e1 = new THREE.Vector3(), pv = new THREE.Vector3();
T.cam = (shot, who, p, secs) => { const cut = calm() || !X.shot || !X.framed; X.shot = { shot, who: who || null, p: p || null, secs: Math.max(.5, secs || 3), t: 0, k: cut ? 1 : 0, best: null }; a0.copy(at); e0.copy(eye); };
/** Is anything solid between the subject and a camera there? How far out it stays clear. */
function clear(x, h, z, yaw, pitch, dist) { const cp = Math.cos(pitch), dx = Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = Math.cos(yaw) * cp, L = []; for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || it.kind === 'fixed' || b.max.y - b.min.y < .7 || Math.abs((b.min.x + b.max.x) / 2 - x) > dist + 6 || Math.abs((b.min.z + b.max.z) / 2 - z) > dist + 6 || b.max.y < h - .4) continue; const o = x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z; L.push([b, o ? b.min.y + (b.max.y - b.min.y) * .5 : b.min.y]); }
  for (const [a, c] of V.treeSites || []) if (Math.abs(a - x) < dist + 3 && Math.abs(c * ZS - z) < dist + 3) { const b = trunk(a, c, 1.35, .9, 4.8); L.push([b, b.min.y]); }
  for (let s = .5; s <= dist; s += .3) { const u = x + dx * s, v = h + dy * s, w = z + dz * s; if (v < V.height(u, w / ZS) + .25) return s; for (const [b, y0] of L) if (u > b.min.x - .2 && u < b.max.x + .2 && w > b.min.z - .2 && w < b.max.z + .2 && v > y0 && v < b.max.y + .15) return s; } return dist; }
/** What a place is about: the nearest thing of a size to be looked at. */
function thingAt(x, y) { let b = null, bd = 2.4; for (const it of V.world.items.values()) { const q = it.box; if (!q || it.flat || it.kind === 'fixed') continue; const h = q.max.y - q.min.y, w = q.max.x - q.min.x; if (h < .3 || h > 3.2 || w > 4) continue; const d = Math.hypot((q.min.x + q.max.x) / 2 - x, (q.min.z + q.max.z) / 2 - y * ZS); if (d < bd) { bd = d; b = it; } } return b; }
function frameShot(q) {
  const w = q.p ? { x: q.p.x, y: q.p.y, tall: 1, thing: 1 } : q.who ? where(q.who) || { x: X.c.x, y: X.c.y, tall: 1 } : { x: X.c.x, y: X.c.y, tall: 1, thing: 1 }, g = V.stand(w.x, w.y) + (w.up || 0), front = clamp(Math.atan2(Math.sin(w.yaw || 0), Math.cos(w.yaw || 0)), -1.25, 1.25);
  let x = w.x, z = w.y * ZS, h = g + .8, yaw = 0, pitch = .3, dist = 8.5;
  if (w.head && /close|low/.test(q.shot)) { x = w.head[0]; z = w.head[2]; } const it = w.thing && /close|hands/.test(q.shot) ? thingAt(w.x, w.y) : null;   // (a shot of a thing looks at the thing itself)
  if (it) { const b = it.box; x = (b.min.x + b.max.x) / 2; z = b.max.z; h = lerp(b.min.y, b.max.y, .55); yaw = .3; pitch = .22; dist = clamp(Math.max(b.max.x - b.min.x, b.max.y - b.min.y) * 1.9, 1.7, 5); if (q.shot === 'close') { pitch = .12; dist *= 1.25; } } else
  if (q.shot === 'close') { h = w.head ? w.head[1] : g + w.tall * (w.thing ? .6 : .92); yaw = front + .38; pitch = .1; dist = w.thing ? 3.4 : 2.7; }
  else if (q.shot === 'low') { h = g + w.tall * .7; yaw = front - .5; pitch = .03; dist = 3.6; }
  else if (q.shot === 'hands') { h = g + w.tall * .55; yaw = front + .25; pitch = .42; dist = 1.9; }
  else if (q.shot === 'two') { let o = null, bd = 9; for (const r of X.cast.values()) if (r.who !== q.who) { const d = Math.hypot(r.x - w.x, r.y - w.y); if (d < bd) { bd = d; o = r; } } const m = o || { x: meAt()[0], y: meAt()[1] }, gap = Math.min(6, Math.hypot(m.x - w.x, (m.y - w.y) * ZS)); x = (w.x + m.x) / 2; z = (w.y + m.y) / 2 * ZS; h = g + .75; yaw = .22; pitch = .13; dist = 2.9 + gap * .95; }
  else if (q.shot === 'far') { h = g + 1; pitch = .3; dist = 17; } else if (q.shot === 'fixed') { h = g + .8; pitch = .16; dist = 6.5; }
  else if (q.shot === 'over') {   // from behind the people, out to the thing they are looking at
    const cx = X.c.x, cz = X.c.y * ZS, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, far = l > 3; if (far) { const gy = V.stand(cx, X.c.y); a1.set(cx + dx / l * Math.min(l, 14), Math.max(gy, V.waterY(w.x, w.y)) + .9, cz + dz / l * Math.min(l, 14)); if (!q.best) { const yb = Math.atan2(-dx, -dz); let bd = -9; for (const a of [0, .3, -.3, .6, -.6, .95, -.95]) for (const p of [.14, .3, .5]) { const d = clear(cx, gy + 1.3, cz, yb + a, p, 5.4), sc = d - Math.abs(a) * 1.2 - p; if (sc > bd) { bd = sc; q.best = [yb + a, p, Math.max(2.2, d)]; } } } const [ya, pi, bk] = q.best, c = Math.cos(pi) * bk; e1.set(cx + Math.sin(ya) * c, gy + 1.3 + Math.sin(pi) * bk, cz + Math.cos(ya) * c); return; } pitch = .2; dist = 7;
  } else if (q.shot === 'up') { const gy = V.stand(x, w.y); e1.set(x + .4, gy + .9, z + 5.4); a1.set(x, gy + 4.6, z - 3); return; }
  if (!q.best) { let bd = -9; for (const a of [0, .4, -.4, .8, -.8, 1.3, -1.3]) for (const p of [0, .16, .34]) { const d = clear(x, h, z, yaw + a, pitch + p, dist), s = d - Math.abs(a) * .7 - p * 1.6; if (s > bd + .01) { bd = s; q.best = [a, p, Math.max(1.5, d)]; } } }
  yaw += q.best[0]; pitch += q.best[1]; dist = Math.min(dist, q.best[2]); const still = calm() || q.shot === 'fixed'; if (!still) { const k = Math.min(1, q.t / Math.max(4, q.secs)); dist *= 1 - .07 * k * k * (3 - 2 * k); yaw += Math.sin(q.t * .16) * .035; }
  a1.set(x, h, z); const cp = Math.cos(pitch); e1.set(x + Math.sin(yaw) * cp * dist, h + Math.sin(pitch) * dist, z + Math.cos(yaw) * cp * dist);
}
function cine(dt) {
  const q = X.shot || (X.shot = { shot: 'wide', who: null, p: null, secs: 3, t: 0, k: 1 }); q.t += dt; frameShot(q); if (q.k < 1 && e0.distanceTo(e1) > 16) q.k = 1; q.k = Math.min(1, q.k + dt / Math.min(1.5, q.secs)); const k = q.k * q.k * (3 - 2 * q.k); if (q.set) { const e = 1 - Math.exp(-dt * 7); at.lerp(a1, e); eye.lerp(e1, e); } else { at.lerpVectors(a0, a1, k); eye.lerpVectors(e0, e1, k); q.set = q.k >= 1; } if (q.set) { a0.copy(at); e0.copy(eye); }
  const far = Math.max(5, eye.distanceTo(at)); S.cam.want = far; S.cam.dist = far; V.aim(at.x, at.z / ZS, dt, !X.framed || Math.hypot(S.cam.x - at.x, S.cam.z - at.z) > 12); X.framed = 1;
  const floor = Math.max(V.stand(eye.x, eye.z / ZS), V.waterY(eye.x, eye.z / ZS)) + .35; if (eye.y < floor) eye.y = floor; S.camera.position.copy(eye); if (X.sh > 0) { X.sh -= dt; const s = X.sh * .09; S.camera.position.x += Math.sin(V.t * 61) * s; S.camera.position.y += Math.sin(V.t * 47) * s; } S.camera.lookAt(at); S.camera.updateMatrixWorld();
  // nobody stands in front of the lens
  for (const r of X.cast.values()) if (r.a) r.a.root.visible = r.a.root.position.distanceTo(S.camera.position) > (r.who === q.who ? 1 : 1.9); if (V.live.me) { const m = V.live.me.root; pv.copy(m.position); pv.y += .8; const d = pv.distanceTo(S.camera.position); m.visible = q.who === 'me' || d > 1.3 && !(d < eye.distanceTo(at) - .3 && /close|low|hands|two/.test(q.shot)); }
}

/* ---------- light ---------- */
T.light = (h) => { const now = X.hour == null ? S.light ? S.light.h : 12 : X.hour; X.h0 = calm() || !X.framed ? null : { a: now, b: h, k: 0 }; X.hour = h; if (!X.h0 && X.shown) V.hour = h; };
/** The lamp that stands in the lake: the nearest lamp the world knows there, or one lit for the scene. */
T.lamp = (on) => {
  if (!on) { if (X.lamp) X.lamp.on = 0; if (X.glow) X.glow.visible = false; return; } const p = typeof usStoryPlace === 'function' && usStoryPlace('lamp-19'), x = p && p.ok ? p.x : X.c ? X.c.x : 0, y = p && p.ok ? p.y : X.c ? X.c.y - 8 : 0; let q = X.lamp;
  if (!q) { q = V.lamps.find(l => Math.hypot(l.x - x, l.y - y) < 1.2); if (!q) { q = V.lamp(x, y, 1.6, '#ffc873', 11); q.mine = 1; } q.was = q.on; X.lamp = q; } q.on = 1;
  if (!X.glow) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.18, 'rgba(255,206,120,.75)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); X.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); X.glow.scale.setScalar(1.9); S.scene.add(X.glow); }
  X.glow.position.set(q.x, Math.max(V.height(q.x, q.y), V.waterY(q.x, q.y)) + q.h, q.y * ZS); X.glow.visible = true;
};
T.shake = () => { X.sh = .5; };
T.water = () => {};   // the level itself belongs to the map, which hears 'opendash:story-water'

/* ---------- beginning and ending ---------- */
T.begin = (id) => { if (X.on) T.end(); X.on = 1; X.id = id; X.lan = V.lanternOn; X.framed = 0; };
T.place = (p) => { X.key = null; const same = X.shown && X.asked && Math.hypot(p.x - X.asked.x, p.y - X.asked.y) < .1; X.asked = { x: p.x, y: p.y }; if (!same || !X.c) X.c = room(p); X.me = null; X.shown = 1; if (!same) { X.framed = 0; X.shot = null; for (const r of X.cast.values()) put(r); } V.cine = cine; if (X.hour != null) V.hour = X.hour; };
T.hide = () => { if (!X.shown) return; X.shown = 0; if (V.cine === cine) V.cine = null; V.hour = null; X.h0 = null; X.framed = 0; for (const r of X.cast.values()) if (r.a) r.a.root.visible = false; if (X.glow) X.glow.visible = false; };
T.end = () => {
  T.hide(); for (const k of [...X.cast.keys()]) T.off(k); if (X.lamp) { X.lamp.on = X.lamp.was; if (X.lamp.mine) { const i = V.lamps.indexOf(X.lamp); if (i >= 0) V.lamps.splice(i, 1); } X.lamp = null; } if (X.glow) { S.scene.remove(X.glow); X.glow.material.map.dispose(); X.glow.material.dispose(); X.glow = null; }
  if (X.lit) V.lanternOn = X.lan; X.lit = 0; X.on = 0; X.shot = null; X.hour = null; X.talk = null; X.meGo = null; X.me = null; X.c = X.asked = X.near = null; X.sh = 0; for (const r of V.live.folk.values()) if (r.a && r.a.root) r.a.root.visible = true; if (V.live.me) V.live.me.root.visible = true;
  if (typeof _gw !== 'undefined' && Number.isFinite(_gw.px)) V.aim(_gw.px, _gw.py - .35, .016, true);
};
T.head = (who) => { if (!X.shown) return null; const w = where(who); if (!w) return null; if (w.head) pv.set(w.head[0], w.head[1] + .3 * w.tall, w.head[2]); else pv.set(w.x, V.stand(w.x, w.y) + w.tall * 1.22, w.y * ZS); pv.project(S.camera); return pv.z > 1 ? null : { x: (pv.x + 1) / 2 * S.w, y: (1 - pv.y) / 2 * S.h }; };
T.on = () => !!X.shown;

/* ---------- every frame of a scene ---------- */
function people(dt, t) {
  const talkAll = X.talk === 'all', sp = X.talk && !talkAll ? where(X.talk) : null, m = meAt();
  for (const r of X.cast.values()) { if (!r.a) continue; let speed = 0, yaw = r.yaw;
    if (r.go) { const g = r.go; speed = g.sum / g.d; g.at = Math.min(g.sum, g.at + speed * dt); let i = 0, u = g.at; while (i < g.l.length - 1 && u > g.l[i]) u -= g.l[i++]; const a = g.P[i], b = g.P[i + 1], k = g.l[i] ? Math.min(1, u / g.l[i]) : 1; r.x = lerp(a[0], b[0], k); r.y = lerp(a[1], b[1], k); if (g.sum > .05) yaw = yawTo(a[0], a[1], b[0], b[1]); if (g.at >= g.sum) r.go = null; }
    else { const o = r.at != null && r.at !== '' ? where(r.at) || (Number.isFinite(Number(r.at)) ? { x: X.c.x + Number(r.at), y: X.c.y } : null) : null; yaw = o ? yawTo(r.x, r.y, o.x, o.y) : yawTo(r.x, r.y, X.c.x, X.c.y + 2.6); }
    r.yaw = yaw; const talking = talkAll || X.talk === r.who, p = r.pose === 'run' && !speed ? 'idle' : poseOf(r.pose), look = !speed && !talking && sp && sp.r !== r ? yawTo(r.x, r.y, sp.x, sp.y) - yaw : talking && !speed ? yawTo(r.x, r.y, m[0], m[1]) - yaw : 0, w = V.waterY(r.x, r.y);
    r.lift = r.pose === 'half' ? -.5 * (r.a.o && r.a.o.tall || 1) : 0; r.a.set({ x: r.x, y: r.y, yaw, speed, pose: talking && p === 'idle' ? 'talk' : p, look: clamp(Math.atan2(Math.sin(look), Math.cos(look)), -.85, .85), lift: r.lift, ground: wet(r.pose) ? Math.max(w - .1, V.height(r.x, r.y)) : Math.max(V.stand(r.x, r.y), w - .3) }); r.a.frame(dt, t); }
  // the real ones are not in two places
  for (const [id, r] of V.live.folk) if (r.a && r.a.root) { let twin = false; for (const k of X.cast.keys()) { const c = _usData().cast[k]; if (c && (c.folk || k) === id) twin = true; } r.a.root.visible = !twin; }
  const me = V.live.me; if (me) { const g = V.stand(m[0], m[1]); if (X.meGo) { me.set({ pose: X.meGo }); X.meT -= dt; if (X.meT <= 0) X.meGo = null; else me.frame(dt, t); } const c = sp || X.c; me.root.position.set(m[0], g, m[1] * ZS); me.root.rotation.y = me.yaw = lerpYaw(X.myYaw == null ? 0 : X.myYaw, yawTo(m[0], m[1], c.x, c.y), dt); X.myYaw = me.yaw; U.uHead.value.set(m[0], g + .75, m[1] * ZS); }
  // after dark a little light goes to whoever is speaking, so that a face can be read
  const n = U.uNight.value, L = X.keyL || (X.keyL = { position: new THREE.Vector3() }), k = sp ? { x: sp.x, y: sp.y } : { x: X.c.x, y: X.c.y }, c = S.camera.position, d = Math.hypot(c.x - k.x, c.z - k.y * ZS) || 1; pv.set(k.x + (c.x - k.x) / d * 1.25 + .5, V.stand(k.x, k.y) + 1.6, k.y * ZS + (c.z - k.y * ZS) / d * 1.25); if (X.key == null) L.position.copy(pv); else L.position.lerpVectors(X.keyAt, pv, 1 - Math.exp(-dt * 4)); X.key = 1; X.keyAt.copy(L.position); U.uCarry.value[3].set(L.position.x, L.position.y, L.position.z, X.lit ? 4 * n : 6.5 * Math.max(0, n - .15));
}
const lerpYaw = (a, b, dt) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * (1 - Math.exp(-dt * 5)); };
/** The story's people who have no house in the vale yet: bodies instead of drawings. */
function standing(dt, t) {
  const L = typeof usStandList === 'function' ? usStandList() : []; if (!L.length && !X.stand.size) return; const f = U.uFocus.value, seen = new Set();
  for (const s of L) { if (Math.hypot(s.x - f.x, s.y * ZS - f.z) > 22 + S.cam.dist) continue; let r = X.stand.get(s.id); if (!r) { if (X.made > t - .4) continue; X.made = t; r = { a: make(s.id) }; X.stand.set(s.id, r); } seen.add(s.id); const card = s.S && V.live.sprites.get(s.S); if (card && card.a.root) card.a.root.visible = !r.a; if (!r.a) continue;
    const near = Math.hypot(s.x - _gw.px, s.y - _gw.py) < 2.4, talking = typeof _wd !== 'undefined' && _wd.talk && _wd.talk.id === s.id; r.a.root.visible = !(X.shown && X.cast.has(s.id)); r.a.set({ x: s.x, y: s.y, yaw: near ? yawTo(s.x, s.y, _gw.px, _gw.py) : .15, speed: 0, pose: talking ? 'talk' : poseOf(s.pose) }); r.a.frame(dt, t); }
  for (const [id, r] of X.stand) if (!seen.has(id)) { if (r.a) r.a.remove(); X.stand.delete(id); }
}
V.parts.push({ name: 'story', build() { X.cast.clear(); X.stand.clear(); X.lamp = X.glow = null; X.on = X.shown = 0; }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !V.playing) return; standing(dt, t); if (!X.shown) return;
  if (X.h0) { X.h0.k = Math.min(1, X.h0.k + dt / 2.2); const k = X.h0.k, d = ((X.h0.b - X.h0.a) % 24 + 36) % 24 - 12; V.hour = (X.h0.a + d * k * k * (3 - 2 * k) + 24) % 24; if (k >= 1) { V.hour = X.h0.b; X.h0 = null; } }
  people(dt, t);
} });
}
