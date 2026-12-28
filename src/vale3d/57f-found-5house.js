/* ============================================================
   HOUSES PLAYERS PUT UP, IN THE WORLD. A row h.<id> becomes a LOT (foHouseLot, 94-garden-found-7house.js) and stands in the city's own machine (V.cityTown.add), so it is drawn, batched,
   lit, cut open for the camera and seen from afar exactly like a house of the map.
     V.found.houseH(v)            the height its ground is levelled to: the middle of its front, as the ground lies there
     V.found.houseUp(key, v)      called by 57f-found-2rows.js           V.found.houseGround(key, v)   its level ground and the gravel at its foot
     V.found.houseHand(v, ok)     the house in your hand (null: none)    V.found.houseModel(plan id)   for the catalogue's pictures
   While the builders are at it (foHouseDone(v) < 1) the walls rise course by course behind scaffolding.
   ============================================================ */
{
const LV = FOUND.live, HU = new Map(), rad = Math.PI / 180, CI = V.cityTown, LT = V.cityLots; let dying = new Set();
FOUND.houseH = (v) => { const P = foHousePoly(v), at = (x, y) => FOUND.base(x, y) + _foLv('h', Math.floor(x), Math.floor(y)) * .2, a = P[0], b = P[1], nx = Math.sin(-v.t * rad), nz = Math.cos(v.t * rad); let s = 0, n = 0; for (const t of [.2, .5, .5, .8]) { s += at(a[0] + (b[0] - a[0]) * t + nx * .5, a[1] + (b[1] - a[1]) * t + nz * .5 / ZS); n++; } return Math.round(s / n * 100) / 100; };
FOUND.houseGround = (k, v) => { const poly = foHousePoly(v), h = FOUND.houseH(v), a = -v.t * rad; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return { sig: '@' + h, pad: { poly, h, foot: { x: v.x / 100, z: v.y / 125, hx: v.w / 200, hz: v.d / 200, c: Math.cos(a), s: Math.sin(a), surface: 'gravel' } }, box: [x0 - 2, y0 - 2 / ZS, x1 + 2, y1 + 2 / ZS] }; };
/** The walls that stop feet: all of it, except the walk under an arcade. */
const bodies = (v, h) => { const o = foOpts(v.op), a = -v.t * rad, c = Math.cos(a), s = Math.sin(a), back = o.arcade ? 1.5 : 0, hz = v.d / 200 - back / 2, X = v.x / 100, Z = v.y / 125, out = []; const put = (lx, lz, hx, hz2, q) => { const cc = Math.cos(a + (q || 0)), ss = Math.sin(a + (q || 0)); out.push({ x: X + lx * c + lz * s, z: Z - lx * s + lz * c, hx, hz: hz2, c: cc, s: ss, round: false, h: h }); }; if (!v.sh) put(0, -back / 2, v.w / 200 - .02, hz - .02); else { const P = foHousePoly(Object.assign({}, v, { t: 0, x: 0, y: 0 })).map(p => [p[0], p[1] * ZS]); if (back) for (const i of [0, 1]) P[i][1] -= back; for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); put((p[0] + q[0]) / 2 + dz / l * .3, (p[1] + q[1]) / 2 - dx / l * .3, l / 2 - .02, .3, Math.atan2(-dz, dx)); } } return out; };
FOUND.houseUp = (k, v) => {
  if (!CI.mats) return null; const h = FOUND.houseH(v), sig = JSON.stringify([v.x, v.y, v.t, v.w, v.d, v.f, v.st, v.tn, v.ro, v.us, v.lo, v.nm, v.dr, v.op, v.sh, h]); let H = HU.get(k); if (H && H.sig === sig && CI.by.get(foLotId(k))) { dying.delete(k); H.v = v; } else { const q = CI.add(foHouseLot(k, v, h)); if (!q) return null; if (H) scaffoldOff(H); H = { sig, q, h, v, up: null }; HU.set(k, H); dying.delete(k); }
  const box = [1e9, 1e9, -1e9, -1e9]; for (const p of foHousePoly(v)) { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); } return { drop: () => dying.add(k), y: h, high: H.q.ridge, box, H: { h: { show: (on) => { const G = HU.get(k); if (G) LT.gone(G.q.i, on ? 0 : 1); } } }, bodies: bodies(v, H.q.top) };
};
/* ---------- the builders ---------- */
const scaffoldOff = (H) => { if (H.up) for (const s of H.up) s.drop(); H.up = null; };
function scaffoldOn(H) { const Q = H.q.Q, out = []; for (let e = 0; e < Q.length; e++) { if (H.q.kind[e] === 'party') continue; const a = Q[e], b = Q[(e + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / 3)), w = l / n; for (let f = 0; f < Math.min(3, Math.ceil((H.q.top - .4) / 4.3)); f++) for (let i = 0; i < n; i++) { const t = (i + .5) * w, x = a[0] + ux * t - uz * .1, z = a[1] + uz * t + ux * .1, s = V.streetAdd('scaffold', { x, y: H.h + f * 4.35, z, ry: Math.atan2(-uz, ux), w: Math.round(w * 10) / 10, id: H.q.id + e + i + f }); if (s) out.push(s); } } H.up = out; }
/* ---------- in your hand ---------- */
let hand = null, job = null, want = ''; const fake = (v) => foHouseLot('hand', Object.assign({}, v, { x: 0, y: 0, t: 0 }), 0);
FOUND.houseHand = (v, ok) => {
  if (!v) { if (hand) { hand.removeFromParent(); hand.geometry.dispose(); hand = null; } job = null; want = ''; FOUND.mark('it', null); return; }
  const sig = JSON.stringify([v.w, v.d, v.f, v.st, v.tn, v.ro, v.us, v.lo, v.nm, v.dr, v.op, v.sh]); if (sig !== want && !(job && V.t - job.t < .05)) { want = sig; job = { t: V.t, g: CI.model(fake(v), 0) }; } if (job) { const t0 = performance.now(); let r; do r = job.g.next(); while (!r.done && performance.now() - t0 < 4); if (V.took) { V.mayTake('found hand', 4); V.took(t0); } if (r.done) { if (hand) { hand.removeFromParent(); hand.geometry.dispose(); } hand = r.value; S.scene.add(hand); job = null; } }
  const h = FOUND.houseH(v), P = foHousePoly(v), a = P[0], b = P[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], fx = -Math.sin(v.t * rad), fz = Math.cos(v.t * rad); if (hand) { hand.position.set(v.x / 100, h, v.y / 125); hand.rotation.y = -v.t * rad; hand.updateMatrixWorld(true); hand.visible = true; } if (hand) FOUND.through(hand, ok, .84); const r3 = (q) => [+q[0].toFixed(3), +q[1].toFixed(3)]; FOUND.mark('it', { polys: [P, [[m[0] - fz * .45 + fx * .35, m[1] + (fx * .45 + fz * .35) / ZS], [m[0] + fx * 1, m[1] + fz * 1 / ZS], [m[0] + fz * .45 + fx * .35, m[1] + (-fx * .45 + fz * .35) / ZS]]].map(q => q.map(r3)), c: ok ? 'good' : 'bad' });   // (the arrow: its front)
};
FOUND.houseSteps = function* (id) { const p = FO_PLAN[id], g = p && CI.mats && CI.model(foHouseLot('pic', foPlanRow(p), 0), 1); if (!g) return null; const m = yield* g; m.rotation.y = .5; return m; };
FOUND.houseModel = (id) => { const g = FOUND.houseSteps(id); for (;;) { const r = g.next(); if (r.done) return r.value; } };
let hitT = 0;
V.parts.push({ name: 'found houses', build() { HU.clear(); dying.clear(); hand = job = null; want = ''; }, frame() {
  if (dying.size) { const D = dying; dying = new Set(); for (const k of D) { const H = HU.get(k); if (H) { scaffoldOff(H); CI.drop(foLotId(k)); HU.delete(k); } } }
  for (const H of HU.values()) { const d = foHouseDone(H.v); if (d >= 1) { if (H.rise) { H.rise = 0; LT.cut(H.q.i, null); scaffoldOff(H); if (V.puff) V.puff(H.q.c[0], H.h, H.q.c[1]); } continue; } H.rise = 1; if (!H.up) scaffoldOn(H); LT.cut(H.q.i, H.h + .1 + d * (H.q.ridge + .6)); const f = U.uFocus.value; if (V.t > hitT && Math.hypot(f.x - H.q.c[0], f.z - H.q.c[1]) < 26) { hitT = V.t + .45 + Math.random() * .5; if (typeof gardenSfx === 'function') gardenSfx('craft'); } }   // random-ok: the rhythm of a hammer
} });
}
