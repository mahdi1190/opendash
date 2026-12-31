/* ============================================================
   WALLS AND THE CAMERA. Nothing is taken away for the lens: no house opens, no stall steps aside, no tree goes. The lens moves.
     along the street  it comes in along its arm and stops at the wall behind it, at the ground, under a deck
     looking down      it looks for a better height and a wider glass (92-cam-pick.js), so that it stands over the roofs and never inside a house
     both              a wall that comes at it too quickly for that: it slides along its face (V.camSlide), by as much as it would stand in it
   Whoever is hidden all the same is seen through one soft window (92-cam-seen.js).
     V.camBoxes.add(id, [{ poly: [[x, z], ...], y0, y1, top? }, ...], { lot })   upright prisms, units (up: it hangs over something; roof: see over()); .remove(id)
     V.camLot(lotId) -> a small number for that lot      V.wallBetween(x, y, z)   is there a house between the lens and that point?
   Things of the map and of yours are found by themselves; the houses of the city say where they stand.
   ============================================================ */
{
const C = S.cam, CELL = 8, R = .28, BX = new Map(), GR = new Map(), LOT = new Map(), TS = [], q3 = new THREE.Vector3(), W3 = V.world; let mark = 0;
V.camLot = (id) => { if (id == null || id === '') return 0; let n = LOT.get(id); if (!n) LOT.set(id, n = LOT.size + 1); return n; };

/* ---------- prisms ---------- */
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
/** The outline moved out by r (in, when r is less than 0). p goes round with area > 0. */
function grow(p, r) { const n = p.length, out = []; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ax = (b[1] - a[1]) / l1, az = -(b[0] - a[0]) / l1, bx = (c[1] - b[1]) / l2, bz = -(c[0] - b[0]) / l2, k = r / Math.max(.35, 1 + ax * bx + az * bz); out.push([b[0] + (ax + bx) * k, b[1] + (az + bz) * k]); } return out; }
const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
function prism(r) { let p = r.poly.map(q => [q[0], q[1]]); if (area(p) < 0) p.reverse(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { p, g: grow(p, R), up: r.up, rf: r.roof, y0: r.y0, y1: r.y1, top: r.top == null ? r.y1 + Math.min(3, Math.min(x1 - x0, z1 - z0) * .4) : r.top, x0, x1, z0, z1 }; }
/** How high it stands at (x, z), for a lens that keeps m away: a house up to its own slopes (roof: { k: how steep, h: from eave to ridge, e: its eaves, [x, z, inward x, inward z] each }), anything else a good half of what is over y1. */
function over(r, x, z, m) { const f = r.rf; if (!f) return r.y1 + (r.top - r.y1) * .55 + m; let d = f.h / f.k; for (const [a, b, u, v] of f.e) d = Math.min(d, (x - a) * u + (z - b) * v); return r.y1 + Math.max(0, d) * f.k + m * Math.hypot(1, f.k); }
/** Where a line from o along the unit d first is inside a prism (outline p, heights a to b), up to L; -1: nowhere. */
function meet(p, a, b, ox, oy, oz, dx, dy, dz, L) {
  let t0 = 0, t1 = L; if (Math.abs(dy) < 1e-6) { if (oy < a || oy > b) return -1; } else { let u = (a - oy) / dy, v = (b - oy) / dy; if (u > v) { const s = u; u = v; v = s; } t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return -1; }
  let n = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[i][0] - p[j][0], ez = p[i][1] - p[j][1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const wx = p[j][0] - ox, wz = p[j][1] - oz, s = (wx * dz - wz * dx) / D; if (s < 0 || s >= 1) continue; const t = (wx * ez - wz * ex) / D; if (t > 0) TS[n++] = t; }
  let ins = inPoly(p, ox, oz); if (ins && t0 <= 0) return 0; for (let i = 1; i < n; i++) { const v = TS[i]; let j = i - 1; while (j >= 0 && TS[j] > v) { TS[j + 1] = TS[j]; j--; } TS[j + 1] = v; }
  let from = 0; for (let i = 0; i <= n; i++) { const to = i < n ? TS[i] : 1e9; if (ins) { const u = Math.max(from, t0), v = Math.min(to, t1); if (u <= v) return u; } from = to; ins = !ins; } return -1;
}
const cells = (b, f) => { for (let i = Math.floor((b.x0 - .5) / CELL); i <= Math.floor((b.x1 + .5) / CELL); i++) for (let j = Math.floor((b.z0 - .5) / CELL); j <= Math.floor((b.z1 + .5) / CELL); j++) f(i * 4096 + j); };
function put(B) { BX.set(B.id, B); for (const r of B.rows) cells(r, k => { let s = GR.get(k); if (!s) GR.set(k, s = new Set()); s.add(B); }); }
function drop(id) { const B = BX.get(id); if (!B) return; BX.delete(id); for (const r of B.rows) cells(r, k => { const s = GR.get(k); if (s) { s.delete(B); if (!s.size) GR.delete(k); } }); B.gone = true; }
V.camBoxes = {
  map: BX, add(id, rows, o) { drop(id); o = o || {}; put({ id, rows: rows.map(prism), lot: V.camLot(o.lot), lotId: o.lot, st: o.st, box: o.box, big: true }); }, remove: drop,
  /** Every one whose ground touches the box (x0..x1, z0..z1). */
  about(x0, z0, x1, z1, f) { mark++; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const s = GR.get(i * 4096 + j); if (s) for (const B of s) if (B.mark !== mark) { B.mark = mark; f(B); } } }
};

/* ---------- the things that stand in the world: found as they are built ---------- */
const own = new Map(), lb = new THREE.Box3(), gb = new THREE.Box3(), inv = new THREE.Matrix4(), mm = new THREE.Matrix4(), todo = []; let scanT = 0;
/** What an item is to the camera: nothing (low, thin, flat, a tree, a bridge), a thing, or a house. Measured once, in its own directions. */
function measure(it) {
  it._cam = null; if (V.MARKS && V.MARKS[it.model]) return; /* (a landmark tells its own boxes: 92-cam-cap.js) */ const b = it.box, H = b.max.y - b.min.y; if (!it.node || it.flat || /^(cross|sea|plant)$/.test(it.kind) || H < 1.15 || (b.max.x - b.min.x) * (b.max.z - b.min.z) > 1100 || /^(viaduct|lift-cage)/.test(it.model || '')) return; const n = it.node; n.updateWorldMatrix(true, true); inv.copy(n.matrixWorld).invert(); lb.makeEmpty(); let tree = false;
  n.traverse(m => { if (!m.isMesh || !m.geometry || tree) return; if (m.geometry.userData.crown) { tree = true; return; } const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); gb.copy(g.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, m.matrixWorld)); if (gb.max.y - gb.min.y > .02) lb.union(gb); }); if (tree || lb.isEmpty()) return;
  const w = lb.max.x - lb.min.x, d = lb.max.z - lb.min.z; if (Math.min(w, d) < .34 || Math.max(w, d) < .7) return; const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, up = b.max.y - Math.max(b.min.y, V.height(cx, cz / ZS), V.waterY(cx, cz / ZS)), big = up > 2.3 && Math.min(w, d) > 1.9, e = big ? Math.min(.3, Math.min(w, d) * .1) : 0, P = []; for (const [x, z] of [[lb.min.x + e, lb.min.z + e], [lb.max.x - e, lb.min.z + e], [lb.max.x - e, lb.max.z - e], [lb.min.x + e, lb.max.z - e]]) { q3.set(x, 0, z).applyMatrix4(n.matrixWorld); P.push([q3.x, q3.z]); }
  q3.set((lb.min.x + lb.max.x) / 2, 0, (lb.min.z + lb.max.z) / 2).applyMatrix4(n.matrixWorld); const g0 = Math.max(b.min.y, V.height(q3.x, q3.z / ZS)); it._cam = { id: 'it:' + it.key, rows: [prism({ poly: P, y0: g0, y1: big ? g0 + (b.max.y - g0) * .82 : b.max.y, top: b.max.y })], lot: 0, big, it };
}
function scan() { const f = U.uFocus.value, r = 26 + C.dist * 1.3; for (const [k, it] of own) if (W3.items.get(k) !== it) { own.delete(k); if (it._cam) drop(it._cam.id); } todo.length = 0; for (const [k, it] of W3.items) if (!own.has(k) && it.box && Math.abs(it.box.min.x + it.box.max.x - f.x * 2) < r * 2 && Math.abs(it.box.min.z + it.box.max.z - f.z * 2) < r * 2) todo.push(k); }

/* ---------- the arm, along the street ---------- */
/** How far from o along d (unit) the lens may go before a house: L at most. tall: only those it says yes to. */
function cast(ox, oy, oz, dx, dy, dz, L, tall) { let best = L; const x1 = ox + dx * L, z1 = oz + dz * L; V.camBoxes.about(Math.min(ox, x1) - R, Math.min(oz, z1) - R, Math.max(ox, x1) + R, Math.max(oz, z1) + R, B => { if (!B.big || tall && !tall(B)) return; for (const r of B.rows) { if (inPoly(r.p, ox, oz)) continue; const p = C.wallK > .05 || oy > r.y0 && oy < r.y1 && inPoly(r.g, ox, oz) ? r.p : r.g, t = meet(p, r.y0 - (r.up ? 0 : 1), r.y1 + .1, ox, oy, oz, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } }); return best; }
/** The same for the ground and a deck you stand under. Rising ground only lifts the lens (91-cam.js stand()); it stops where the ground would come between. */
function earth(ox, oy, oz, dx, dy, dz, L) { let last = 0, top = -9; const two = C.low && typeof gardenGroundTop === 'function' && !V.underground; for (let s = .3; s < L + .25; s += .35) { const t = Math.min(s, L), x = ox + dx * t, y = oy + dy * t, c = (oz + dz * t) / ZS; const g = V.height(x, c) - oy, k = Math.max(dy, (g + .32) / t); if (t > .5 && (top > k + .02 || k > Math.max(.5, dy + .25))) return Math.max(.5, last); top = Math.max(top, (g + .1) / t); if (two && dy > 0) { const h = gardenGroundTop(x, c, 2); if (h != null && oy < h - .1 && y > h - .5) return Math.max(.5, last); } last = t; } return L; }
let hold = 0, yaw0 = 0, sideK = 0, lowAt = -9;
let pull = 0, sv = 0;
/** Would a lens at (x, y, z) stand in a house, a tower or in its roof, or closer to it than m? */
V.camInside = (x, y, z, m) => { let hit = false; V.camBoxes.about(x - m, z - m, x + m, z + m, B => { if (hit || !B.big || B.hand != null) return; for (const r of B.rows) if (y > r.y0 - .3 && x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m && y < over(r, x, z, m) && inPoly(m < .05 ? r.p : m < .1 ? r.g1 || (r.g1 = grow(r.p, 0.12)) : m < .4 ? r.g : r.g6 || (r.g6 = grow(r.p, .6)), x, z)) { hit = true; return; } }); return hit; };
/* A wall that comes at the lens faster than it can draw in (you have just turned a corner): the lens slides along its face, out by just as much as it would stand in it. That begins with nothing, so nothing jumps; and it glides back when the wall has gone by. */
const SUDDEN = .7, LEAST = 2.2, ASIDE = 1.2, SLQ = 14, SLH = 2.5, SLG = 6, SLMAX = 3.2, SLK = .8, SL0 = .7, SL = { x: 0, z: 0, X: 0, Z: 0, ok: false }, reachOut = (l) => Math.min(SLMAX, l * SLK + SL0, l * 1.3);
/** Is there room beside (x, y, z), no further off than lim? Leaves the step in SL.X, SL.Z. */
function beside(x, y, z, lim) {
  const k0 = Math.min(1, lim * .98 / (Math.hypot(SL.x, SL.z) || 1)); let px = x + SL.x * k0, pz = z + SL.z * k0; for (let n = 0; n < 5; n++) {
    let q = null; V.camBoxes.about(px - .1, pz - .1, px + .1, pz + .1, B => { if (q || !B.big || B.hand != null) return; for (const r of B.rows) if (y > r.y0 - .3 && y < over(r, px, pz, .06) && inPoly(r.g1 || (r.g1 = grow(r.p, .12)), px, pz)) { q = r.g1; return; } }); if (!q) { SL.X = px - x; SL.Z = pz - z; return Math.hypot(SL.X, SL.Z) <= lim && Math.hypot(SL.X - SL.x, SL.Z - SL.z) <= SUDDEN; }
    let b = 1e9, bx = 0, bz = 0; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const ex = q[i][0] - q[j][0], ez = q[i][1] - q[j][1], t = clamp(((px - q[j][0]) * ex + (pz - q[j][1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), cx = q[j][0] + ex * t, cz = q[j][1] + ez * t, d = Math.hypot(cx - px, cz - pz); if (d < b) { b = d; const l = Math.hypot(ex, ez) || 1; bx = cx + ez / l * .004; bz = cz - ex / l * .004; } } if (b > lim) return false; px = bx; pz = bz;
  } return false;
}
/** Every picture, before the arm: what is left of the last step glides home. */
const slideBack = (dt, cut) => { const l = Math.hypot(SL.x, SL.z), k = cut || l < 1e-3 ? 0 : Math.max(0, 1 - Math.min(3, .3 + l * 3) * dt / l); SL.x *= k; SL.z *= k; };
/** Every picture, once the arm is known: the lens p steps aside. Says how far to its right, so that it can look back at you. */
/* The step may have taken it round the corner of a house, so that it sees you through that house, and it would keep to that side for good. Then the nearest way out is looked for afresh, and it glides over to that one, though a corner of the wall is in its way for a moment. (The walls as they are: with your back to one you are not behind it.) */
const roundIt = () => { if (!C.low || Math.hypot(SL.x, SL.z) < SUDDEN) return false; const P = S.camera.position; return Math.hypot(P.x - C.x, P.z - C.z) > .8 && V.wallBetween(C.x, C.y + 1, C.z); };
V.camSlide = (p, len) => { if (!V.underground && V.dt > 0 && roundIt()) { const x = SL.x, z = SL.z, k = 1 - Math.exp(-Math.min(.05, V.dt) * 8); SL.x = SL.z = SL.X = SL.Z = 0; beside(p.x, p.y, p.z, SLMAX); if (Math.hypot(SL.X - x, SL.Z - z) > .1) { SL.x = x + (SL.X - x) * k; SL.z = z + (SL.Z - z) * k; p.x += SL.x; p.z += SL.z; return SL.x * Math.cos(C.yaw) - SL.z * Math.sin(C.yaw); } SL.x = x; SL.z = z; } if (V.underground || !beside(p.x, p.y, p.z, reachOut(len) * SLH + .1)) { SL.x = SL.z = 0; return 0; } SL.x = SL.X; SL.z = SL.Z; p.x += SL.x; p.z += SL.z; return SL.x * Math.cos(C.yaw) - SL.z * Math.sin(C.yaw); };
const SOON = [0, .2, .4, .6, .8];
const LOW = { p: 0, l: 0 }, OUT = { p: 0, l: 0, gp: 0, gl: 0, x: null, z: 0, vx: 0, vz: 0, t: -9, must: 0 };
/** Looking down: the pitch and the length the lens really takes. One motion, never quicker than a walk but under your own hand; it gives way before a house is reached, up or closer, whichever is less; and at once only when it would stand in one otherwise. free: your hand moves it. */
V.camOut = OUT; V.camClear = (T, yaw, pitch, len, dt, cut, free) => {
  slideBack(dt, cut); const o = OUT, s = Math.sin(yaw), k = Math.cos(yaw), aside = (p, l, x, z, lim) => beside(T.x + x + s * Math.cos(p) * l, T.y + Math.sin(p) * l, T.z + z + k * Math.cos(p) * l, lim), at = (p, l, x, z, m) => V.camInside(T.x + x + s * Math.cos(p) * l, T.y + Math.sin(p) * l, T.z + z + k * Math.cos(p) * l, m), d = Math.min(.05, dt || 0); if (cut || o.x == null || !(dt > 0)) { o.gp = o.gl = o.vx = o.vz = 0; o.p = pitch; o.l = len; } else { const q = 1 - Math.exp(-dt * 6); o.vx += (clamp((T.x - o.x) / dt, -14, 14) - o.vx) * q; o.vz += (clamp((T.z - o.z) / dt, -14, 14) - o.vz) * q; } o.x = T.x; o.z = T.z; /* down to street height and up again: what the lens still had to glide (closer, further, higher) is handed over, never dropped */
  if (C.low || V.underground) { if (o.high && !cut) { C.short = C.low ? len - C.arm : C.short; o.gp = o.p - pitch; } o.high = false; o.gl = 0; if (o.len != null && !cut && C.low && C.short > 0) C.short = Math.max(0, C.short - Math.max(0, o.len - len)); o.len = len; o.pp = pitch; { const g = o.gp > 0 ? Math.min(o.gp, Math.max(0, o.p - pitch) + .001) : o.gp, q = d * 4 / Math.max(4, len); o.gp = Math.sign(g) * Math.max(0, Math.abs(g) - q); } o.p = pitch + (C.low ? o.gp : 0); o.l = Math.max(.35, len - Math.min(C.short, len)); LOW.p = o.p; LOW.l = len; return LOW; } o.high = true;
  /* the least way out from (p, l): up, or closer */
  const way = (p, l, x, z, m) => { if (!at(p, l, x, z, m)) return null; for (let n = 1; n < 60; n++) { const e = n * .03; if (l * (1 - e) > 1.5 && !at(p, l * (1 - e), x, z, m)) return [p, l * (1 - e)]; if (p + e * .5 < 1.45 && !at(p + e * .5, l, x, z, m)) return [p + e * .5, l]; } return null; };
  /* one answer that does for the whole second ahead; higher for one moment and closer for the next would be both */
  let gp = 0, gl = 0; { const some = (p, l) => { for (const t of SOON) if (at(p, l, o.vx * t, o.vz * t, .35) && !(ASIDE && aside(p, l, o.vx * t, o.vz * t, ASIDE))) return true; return false; }; if (some(pitch, len)) { let n = 1; for (; n < 30; n++) { const e = n * .03; if (len * (1 - e) > 2.8 && !some(pitch, len * (1 - e))) { gl = len * e; break; } if (pitch + e * .5 < Math.max(.87, pitch + .02) && !some(pitch + e * .5, len)) { gp = e * .5; break; } } if (n === 30) for (const t of SOON) { const q = way(pitch, len, o.vx * t, o.vz * t, .35); if (q) { gp = Math.max(gp, q[0] - pitch); gl = Math.max(gl, len - q[1]); } } } }
  /* (what the lens has come closer or gone up by itself counts: taken off twice, it hung right over your head) */
  if (o.len != null && !cut) { o.gl = Math.max(0, o.gl - Math.max(0, o.len - len)); o.gp = Math.max(0, o.gp - Math.max(0, pitch - o.pp)); } o.len = len; o.pp = pitch;
  if (gp > 0 || gl > 0) { o.gp = Math.max(gp, o.gp - d * .3); o.gl = Math.max(gl, o.gl - d * (gp > 0 && !gl ? 2.4 : 1.2)); o.t = V.t; } else if (V.t - o.t > .3 || V.t < o.t) { o.gp = Math.max(0, o.gp - d * .45); o.gl = Math.max(0, o.gl - d * 3.4); }
  const L = len - o.gl;
  { const a = (pitch + o.gp - o.p) * len, b = L - o.l, n = Math.hypot(a, b), e = free || n < 1e-4 ? 1 : Math.min(1 - Math.exp(-d * 12), 4.8 * d / n); o.p += a / len * e; o.l += b * e; }
  const must = aside(o.p, o.l, 0, 0, reachOut(o.l) * SLH) ? null : way(o.p, o.l, 0, 0, .02); if (must) { o.must++; o.p = must[0]; o.l = must[1]; } return o;
};
/** T: the point looked at, F: from there to the lens (unit), len: how far it would like to be. */
/* (street level ends a little under .44, where 92-cam-pick.js takes a lifted lens to be over the houses: it lifts to just there, and must not be left at your heel) */
V.camArm = (T, F, len, dt, cut) => {
  { const was = C.low; C.low = !V.underground && (C.low ? C.pitch < .432 : C.pitch < .4); if (C.low && !was) lowAt = cut ? -9 : V.t; if (was && !C.low && !cut && !V.underground) { C.short = pull = 0; yaw0 = C.yaw; return Math.max(.35, OUT.l); } } let L = len; const w = dt > 0 ? (C.yaw - yaw0) / dt : 0; yaw0 = C.yaw;
  let soon = len, stay = len; if (C.low) {
    /* along the street: a house that comes between draws the lens in at a walking pace (meanwhile you have your window), and what will come between in a moment already does; only where the lens itself would stand in a house, or in the ground, it stops at once */
    L = earth(T.x, T.y, T.z, F.x, F.y, F.z, len); const o = OUT; let need = 0; for (const t of cut ? [0] : [0, .15, .3, .5, .8, 1.2, 1.6, 2.1]) { const r = cast(T.x + o.vx * t, T.y, T.z + o.vz * t, F.x, F.y, F.z, len), a = len - Math.max(LEAST, r) - Math.max(0, C.short); if (a > 0) need = Math.max(need, a / Math.max(.15, t)); if (t < .9) soon = Math.min(soon, r); if (t < 1.7) stay = Math.min(stay, r); } if (cut) L = Math.min(L, soon); else { const a = len - Math.max(LEAST, Math.min(soon, L)), off = Math.hypot(SL.x, SL.z) / reachOut(len - C.short), go = Math.max(off > 1 ? SLQ : SLG * off, a > C.short ? Math.min(4.6, (a - C.short) * 9) : 0, need > 2 ? Math.min(6, need * 1.1) : 0); sv += (go - sv) * (1 - Math.exp(-dt * 10)); if (go > 0 || sv > .05) { C.short = Math.max(C.short, Math.min(len - LEAST, C.short + sv * dt)); if (go > 0) hold = V.t + .5; } let l = len - C.short, n = 0; const no = (l) => !beside(T.x + F.x * l, T.y + F.y * l, T.z + F.z * l, reachOut(l) * SLH);
      const l0 = l; while (l > .5 && n++ < 40 && no(l)) l -= .25; if (n) for (let k = 0; k < 4 && !no(l + .05); k++) l += .05; if (l < l0 - 1 && Math.hypot(SL.x, SL.z) > SUDDEN) { /* (a house has come between a lens far aside and you: that step is over, it stands before the house at once, never at your heel) */ const x = SL.x, z = SL.z, a = Math.max(.8, Math.min(l0, cast(T.x, T.y, T.z, F.x, F.y, F.z, len))); SL.x = SL.z = 0; if (a > l && !no(a)) l = a; else { SL.x = x; SL.z = z; } } if (n && l < len - C.short - .01) { C.short = len - l; hold = V.t + .5; } }
  }
  else if (!V.underground) { if (C.wantPitch != null) L = earth(T.x, T.y, T.z, F.x, F.y, F.z, len);
  }
  const s = Math.max(0, len - L); if (cut) { C.short = s; pull = 0; } else if (s > C.short && !C.low) { const d = Math.min(.05, dt); pull += (25 * (s - C.short) - 10 * pull) * d; C.short += pull * d; hold = V.t + 1; }   /* (from above it glides in: whatever hides you meanwhile has its window) */ else if (C.short < 0 && s <= 0) pull = 0; else if (s > C.short) { pull = 0; C.short += (s - C.short) * (1 - Math.exp(-dt * (V.t - lowAt < .8 ? 8 * sstep(0, .45, V.t - lowAt) : 26))); hold = V.t + .25; } else if ((pull = 0, V.t > hold)) { const back = Math.max(s, len - Math.min(soon, stay)) - C.short; if (back < 0) C.short += Math.max(-3.4 * dt, back * (1 - Math.exp(-dt * 2.4))) * sstep(0, .6, V.t - hold); }   /* (and out again, no quicker than a walk) */ return Math.max(.35, len - Math.min(C.short, len));
};
/** How much of a step to the side (R, unit) there is room for: over the shoulder, unless a wall is there. */
V.camSideRoom = (T, D, m, dt) => { const l = m > .01 && C.low ? cast(T.x, T.y, T.z, D.x, 0, D.z, m + .1) : m, to = Math.max(0, Math.min(m, l - (l < m + .1 ? .06 : 0))); sideK += (to - sideK) * (1 - Math.exp(-(dt || .016) * (to < sideK ? 22 : 4))); return sideK; };

/** Is a house between the lens and (x, y, z), units? */
V.wallBetween = (x, y, z) => { const P = S.camera.position, dx = P.x - x, dy = P.y - y, dz = P.z - z, l = Math.hypot(dx, dy, dz) || 1; let hit = false; V.camBoxes.about(Math.min(P.x, x), Math.min(P.z, z), Math.max(P.x, x), Math.max(P.z, z), B => { if (hit || !B.big) return; for (const r of B.rows) { if (inPoly(r.p, x, z)) continue; if (meet(r.p, r.y0, r.y1, x, y, z, dx / l, dy / l, dz / l, l) >= 0) { hit = true; return; } } }); return hit; };

/** You look up at something in the sky (yaw, pitch): the way to turn so that the least stands before it. The lens looks up from low behind you (91-cam.js stand()), so next to a house it could end under its floors. The way asked for wins unless another is clearly freer; reach: how far aside it may turn. Asked once, when you begin to look. */
V.skyYaw = (yaw, pitch, reach) => {
  const e = .08 + (pitch - .08) * .35, ce = Math.cos(e), x = C.x, y = C.y + .95, z = C.z, free = (w) => {
    const s = Math.sin(w), k = Math.cos(w), l = Math.max(.35, Math.min(2.4, cast(x, y, z, s * ce, Math.sin(e), k * ce, 2.4))), ox = x + s * ce * l, oz = z + k * ce * l, oy = Math.max(V.height(ox, oz / ZS) + .3, y + Math.sin(e) * l); let n = 0;
    for (const [a, b] of [[0, 0], [0, -.22], [0, .22], [-.4, 0], [.4, 0], [-.3, -.2], [.3, -.2]]) { const c = Math.cos(pitch + b), dx = -Math.sin(w + a) * c, dy = -Math.sin(pitch + b), dz = -Math.cos(w + a) * c; let hit = false; V.camBoxes.about(Math.min(ox, ox + dx * 30), Math.min(oz, oz + dz * 30), Math.max(ox, ox + dx * 30), Math.max(oz, oz + dz * 30), B => { if (hit) return; for (const r of B.rows) if (meet(r.p, r.y0, r.y1, ox, oy, oz, dx, dy, dz, 30) >= 0) { hit = true; return; } }); if (!hit) n++; } return n / 7; };
  let best = yaw, bk = free(yaw); for (const a of [.35, -.35, .7, -.7, 1.05, -1.05]) { if (bk > .8 || Math.abs(a) > reach) break; const k = free(yaw + a); if (k > bk + .2) { bk = k; best = yaw + a; } } return best;
};

let meHid = false, hidLong = 0;
V.parts.push({ name: 'walls', build() { V.camStandsClear(); own.clear(); for (const k of [...BX.keys()]) if (k.startsWith('it:')) drop(k); hold = 0; meHid = false; }, frame() {
  if (V.t > scanT || V.t < scanT - 2) { scanT = V.t + .4; scan(); V.camStands(); } const t0 = performance.now(); while (todo.length && performance.now() - t0 < 1) { const k = todo.pop(), it = W3.items.get(k); if (!it) continue; own.set(k, it); if (it._cam === undefined || it._camN !== it.node || it._camS !== it.sig) { it._camN = it.node; it._camS = it.sig; measure(it); } if (it._cam) { it._cam.gone = false; put(it._cam); } }
  // the lens right at your back in a corner: you are not drawn across it. Only while it really is in your body (its arm may be short and the lens a step aside), and said to be meant (92c-nobody-unseen.js); longer than 2 s goes into the play log
  const me = V.live.me, lim = C.over > .2 ? .57 : meHid ? .8 : .66; /* (from over your head it sees your hat, also under a low awning) */ let no = !!me && !V.cine && !C.up && C.arm < lim; if (no) { const c = S.camera.position, p = me.root.position; no = Math.hypot(c.x - p.x, c.z - p.z, Math.max(0, c.y - p.y - 1, p.y + .15 - c.y)) < lim; } if (me && (no || meHid)) { me.root.visible = !no; meHid = no; } if (no) { me.hidFor = V.t; const was = hidLong; hidLong += V.dt; if (was <= 2 && hidLong > 2) gardenPlayNote('unseen', { who: 'me', why: 'lens in the body', secs: 2 }); } else hidLong = 0;
} });
/** For a scene: how far the lens can stand from (x, y, z) along a direction before a house or the cloth of an awning is between. */
V.shotRoom = (x, y, z, dx, dy, dz, L) => { let best = cast(x, y, z, dx, dy, dz, L); const x1 = x + dx * L, z1 = z + dz * L; if (V.cityHouse) V.camBoxes.about(Math.min(x, x1) - 1.2, Math.min(z, z1) - 1.2, Math.max(x, x1) + 1.2, Math.max(z, z1) + 1.2, B => { if (!B.big) for (const r of B.rows) { if (inPoly(r.g, x, z)) continue; const t = meet(r.g, r.y0, r.top, x, y, z, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } const q = B.lotId != null && V.cityHouse(B.lotId); if (q && q.awn) for (const c of q.awn) { const t = meet(c.P, c.top - .1, c.top + .62, x, y, z, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } }); return best; };
V.camRoom = (x, y, z, dx, dy, dz, L) => Math.min(cast(x, y, z, dx, dy, dz, L), earth(x, y, z, dx, dy, dz, L)); V.camCast = cast; V.camMeet = meet; V.camIn = inPoly; V.camGrow = grow;
}
