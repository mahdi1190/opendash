/* ============================================================
   THE FACES OF THE HILLS. Wherever the ground is too steep to walk it is living rock: one body of stone, laid down in beds of uneven
   thickness, broken by upright joints into buttresses and blocks, hollowed under its hard beds, with real ledges and overhangs. It is worked
   out from the land's own heights and the numbers of the place alone (no chance in it), so every player stands before the same stone.
     how     the ground's surface is pushed outward by D(place, height); the skin where that stands is made of small faces a tile at a time,
             by the helper beside the page (09-work.js, job 'cliff'), or here in slices when there is none
     V.cragTop(x, y)   how high the stone comes at x, y (map cells), or -Infinity: climbers go over exactly this (94-garden-zz-7leap.js)
     V.cliffAt(x, y)   how much of a cliff stands there, 0..1       V.cliffRoom(i, j)   where a tile's stone may come (feet, water, ways, houses)
   ============================================================ */
const CLIFF = { T: 16, ST: [.2, .5], most: .82, beds: null };
{
const T = CLIFF.T, G = .5, GN = Math.round(T / G) + 9, GO = 2;   /* (the room grid: a value every half cell, two cells more on every side) */
/* the beds, from under the sea to over the summit: thick hard ones that stand out, thin soft ones the weather has eaten */
const BY0 = -8, BED = (() => { const R = rng('beds'), at = [], out = [], ton = []; let y = BY0, soft = false; while (y < 90) { const th = soft ? .16 + R() * .16 : R() < .3 ? .75 + R() * .6 : .34 + R() * .4; at.push(y); out.push(soft ? -.2 - R() * .3 : R()); ton.push(R()); y += th; soft = !soft && R() < .42; } at.push(y); const ix = new Uint16Array(Math.ceil((y - BY0) * 10) + 2); for (let i = 0, b = 0; i < ix.length; i++) { while (b < out.length - 1 && at[b + 1] <= BY0 + i / 10) b++; ix[i] = b; } return { at, out, ton, ix }; })();
const bedOf = (y) => { let b = BED.ix[clamp((y - BY0) * 10 | 0, 0, BED.ix.length - 1)]; while (b < BED.out.length - 1 && BED.at[b + 1] <= y) b++; return b; };
/* cells of a broken plan: how far p is from the crack beside it (units), and a number of its own for the block */
let vE = 0, vI = 0; const vor = (x, z, s, k) => { x /= s; z /= s; const i = Math.floor(x), j = Math.floor(z); let a = 9, b = 9, ai = 0, aj = 0; for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++) { const h = hash2(p + k * 131, q - k * 57), h2 = hash2(p - k * 77 + 991, q + k * 39), dx = p + .12 + h * .76 - x, dz = q + .12 + h2 * .76 - z, d = dx * dx + dz * dz; if (d < a) { b = a; a = d; ai = p; aj = q; } else if (d < b) b = d; } vE = (Math.sqrt(b) - Math.sqrt(a)) * s * .5; vI = hash2(ai * 7 + k * 13 + 5, aj * 11 - k * 3); return vI; };
const hNow = (x, z) => V.height(x, z / ZS);

/* ---------- one upright line of the world: everything about it that does not change with the height ---------- */
const Q = { x: 0, z: 0, nx: 0, nz: 0, r: 0, room: 0, a: 0, h: 0, but: 0, mE: 0, mI: 0, wy: 0, bed: -1, blk: 0, bE: 0, cave: 0, tone: 0, D: 0, dy: 0, big: 1 };
/** Is there rock at x, z (units)? rm: the tile's room (V.cliffRoom), x0 y0 its first cell. Fills Q. */
function column(x, z, rm, x0, y0) {
  const y = z / ZS; let u = (x - x0 + GO) / G, v = (y - y0 + GO) / G; if (u < 0 || v < 0 || u >= GN - 1 || v >= GN - 1) return false; const i = u | 0, j = v | 0, k = (j * GN + i) * 2, n = GN * 2; u -= i; v -= j; const w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, a = (rm[k] * w0 + rm[k + 2] * w1 + rm[k + n] * w2 + rm[k + n + 2] * w3) / 255; if (a < .02) return false;
  const h = hNow(x, z), e = .3, f = .95, sx = (hNow(x + e, z) - hNow(x - e, z)) / (2 * e), sz = (hNow(x, z + e) - hNow(x, z - e)) / (2 * e), hx1 = hNow(x + f, z), hx0 = hNow(x - f, z), hz1 = hNow(x, z + f), hz0 = hNow(x, z - f), gx = (hx1 - hx0) / (2 * f) + sx * .35, gz = (hz1 - hz0) / (2 * f) + sz * .35, g = Math.hypot(gx, gz); if (g < .3) return false;
  const dg = f * .7071, d1 = Math.abs(hNow(x + dg, z + dg) - hNow(x - dg, z - dg)), d2 = Math.abs(hNow(x + dg, z - dg) - hNow(x - dg, z + dg)), st = Math.max(Math.hypot(sx, sz), Math.abs(hx1 - h) / f, Math.abs(h - hx0) / f, Math.abs(hz1 - h) / f, Math.abs(h - hz0) / f, Math.max(d1, d2) / (2 * f)), r = sstep(1.02, 1.5, st + (noise(x * .21 + 9, z * .21) - .5) * .7) * a; if (r < .03) return false;
  Q.x = x; Q.z = z; Q.nx = -gx / g; Q.nz = -gz / g; Q.r = r; Q.a = a; Q.h = h; Q.room = (rm[k + 1] * w0 + rm[k + 3] * w1 + rm[k + n + 1] * w2 + rm[k + n + 3] * w3) / 127.5 - 1.03;   /* (how far from where feet go: the stone may stand right up to there, and no further) */
  const drop = Math.max(hx1, hx0, hz1, hz0, h) - Math.min(hx1, hx0, hz1, hz0, h); Q.big = clamp(drop / 2.3, .3, 1); Q.top = Math.max(hx1, hx0, hz1, hz0, h, hNow(x - Q.nx * 1.4, z - Q.nz * 1.4));
  vor(x + (noise(x * .5, z * .5) - .5) * .7, z, 3.1, 1); Q.mE = vE; Q.mI = vI; Q.but = .30 * vI + .16 * noise(x * .33 + 40, z * .33); Q.wy = (noise(x * .085 + 7, z * .085) - .5) * 1.5 + (noise(x * .6, z * .6 + 3) - .5) * .14 + x * .035 - z * .022; Q.bed = -1; return true;
}
/** How far the stone stands out of the hill at height y of the line in Q (units). Also how hollow it is there: Q.cave 0..1. */
function outAt(y) {
  const Y = y + Q.wy, b = bedOf(Y); if (b !== Q.bed) { Q.bed = b; const th = BED.at[b + 1] - BED.at[b]; vor(Q.x + b * 3.7, Q.z - b * 2.3, th > .7 ? 1.9 : th > .33 ? 1.15 : .8, 2 + b % 9); Q.bE = vE; Q.bI = vI; Q.th = th; const h2 = vI * 7.13 % 1; Q.lost = h2 > .84 ? 1 : 0; }
  const th = Q.th, t = (Y - BED.at[b]) / th, o = BED.out[b]; let d = .13 + Q.but + (o > 0 ? o * .24 : o * .32) + (Q.lost ? -.20 : Q.bI * .22), cave = o < 0 ? .75 : 0;
  { const up = Math.max(0, t - (1 - .13 / th)) * th / .13; d -= up * up * .12; }   /* (its upper edge is worn round) */ if (o > 0) { const lo = Math.max(0, .17 / th - t) * th / .17; d -= lo * lo * .11; cave = Math.max(cave, lo * .8); }   /* (and it is hollow under its lower one) */
  { const c = Q.mI > .3 ? sstep(.20, .03, Q.mE) : 0; d -= c * .34; cave = Math.max(cave, c); } { const c = sstep(.10, .02, Q.bE); d -= c * .11; cave = Math.max(cave, c * .7); }
  const over = y - Q.h, low = sstep(1.0, .0, y - Q.h) * .10; d += low * (noise(Q.x * 1.3, Q.z * 1.3 + y) - .2); d *= .25 + .75 * Q.big; Q.cave = cave; Q.tone = BED.ton[b] * .55 + Q.bI * .45;
  d = Math.max(.07, d); /* (what would stand out less keeps back from the edge by as much, or the whole foot of the wall would be cut off along one line) */ const back = clamp((.80 - d) * .62, 0, .42), room = clamp((Q.room - back) * 5, 0, 1) * CLIFF.most + (over > 2 ? .34 * sstep(2, 2.7, over) : 0); return Math.max(.08, Math.min(d, room));   /* (never behind the skin of the ground itself) */
}
/* below nought inside the stone: the ground's own surface, moved out by so much */
const solid = (y) => { const d = outAt(y) * Math.min(1, .15 + Q.r * 1.25);   /* (where the stone gives out it lies down into the ground, not torn off) */ return y - hNow(Q.x - Q.nx * d, Q.z - Q.nz * d) + .035 + (1 - Q.r) * .9; };

/** The stone of one tile, made of small faces: a maker that may be left at any yield. -> { pos, nor, cl, n } | null (none there). cl: how far under the grass, how hollow, how far over the ground, the block's own tone. */
CLIFF.make = function* (ti, tj, lod, rm) {
  const s = CLIFF.ST[lod], x0 = ti * T, y0 = tj * T, z0 = y0 * ZS, NX = Math.round(T / s), NZ = Math.round(T * ZS / s), W = NX + 5, D = NZ + 5, cols = new Array(W * D).fill(null), ox = x0 - 2 * s, oz = z0 - 2 * s; let any = 0;
  /* the lines of the world that have rock in them; each keeps its values from the lowest to the highest place its surface can be */
  for (let j = 0; j < D; j++) { if (j % 3 === 2) yield; for (let i = 0; i < W; i++) { const x = ox + i * s, z = oz + j * s; if (!column(x, z, rm, x0, y0)) continue; let lo = Q.h, hi = Q.h; for (const m of [.35, .7, 1.05]) { const h = hNow(x - Q.nx * m, z - Q.nz * m); if (h < lo) lo = h; if (h > hi) hi = h; } { const h = hNow(x + Q.nx * s, z + Q.nz * s); if (h < lo) lo = h; } const a = Math.floor((lo - 1) / s) - 1, b = Math.ceil((hi + .1) / s) + 1, f = new Float32Array(b - a + 1); for (let k = 0; k <= b - a; k++) f[k] = solid((a + k) * s); cols[j * W + i] = { a, b, f }; any++; } }
  if (!any) return null;
  const at = (c, k) => k < c.a ? -1 : k > c.b ? 1 : c.f[k - c.a], vid = new Map(), P = [], N3 = (i, j, k) => (k + 200) * W * D + j * W + i, E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], q = new Float64Array(8);
  for (let j = 0; j < D - 1; j++) { if (j % 4 === 3) yield; for (let i = 0; i < W - 1; i++) { const c0 = cols[j * W + i], c1 = cols[j * W + i + 1], c2 = cols[(j + 1) * W + i], c3 = cols[(j + 1) * W + i + 1]; if (!c0 || !c1 || !c2 || !c3) continue; const lo = Math.min(c0.a, c1.a, c2.a, c3.a), hi = Math.max(c0.b, c1.b, c2.b, c3.b);
    for (let k = lo; k < hi; k++) { q[0] = at(c0, k); q[1] = at(c1, k); q[2] = at(c2, k); q[3] = at(c3, k); q[4] = at(c0, k + 1); q[5] = at(c1, k + 1); q[6] = at(c2, k + 1); q[7] = at(c3, k + 1); let m = 0; for (let e = 0; e < 8; e++) if (q[e] < 0) m++; if (!m || m === 8) continue; let n = 0, px = 0, py = 0, pz = 0; for (const [a, b] of E) { if (q[a] < 0 === q[b] < 0) continue; const t = q[a] / (q[a] - q[b]); px += (a & 1) + ((b & 1) - (a & 1)) * t; pz += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; py += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } vid.set(N3(i, j, k), P.length / 3); P.push(ox + (i + px / n) * s, (k + py / n) * s, oz + (j + pz / n) * s); } } }
  /* a face across every edge of the lattice that goes from stone into air */
  const I = [], own = [], quad = (a, b, c, d, flip, o) => { if (a == null || b == null || c == null || d == null) return; if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); own.push(o, o); };
  for (let j = 1; j < D - 1; j++) { if (j % 4 === 3) yield; for (let i = 1; i < W - 1; i++) { const c = cols[j * W + i]; if (!c) continue; const cx = cols[j * W + i + 1], cz = cols[(j + 1) * W + i], o = i >= 2 && i < NX + 2 && j >= 2 && j < NZ + 2 ? 1 : 0; for (let k = c.a - 1; k <= c.b + 1; k++) { const f = at(c, k) < 0, V0 = (a, b, d) => vid.get(N3(a, b, d));
    if (cx && f !== at(cx, k) < 0) quad(V0(i, j - 1, k - 1), V0(i, j, k - 1), V0(i, j - 1, k), V0(i, j, k), f, o); if (cz && f !== at(cz, k) < 0) quad(V0(i - 1, j, k - 1), V0(i, j, k - 1), V0(i - 1, j, k), V0(i, j, k), !f, o); if (f !== at(c, k + 1) < 0) quad(V0(i - 1, j - 1, k), V0(i, j - 1, k), V0(i - 1, j, k), V0(i, j, k), f, o); } } }
  yield; const nt = I.length / 3, nv = P.length / 3; if (!nt) return null;
  /* broken stone: a face runs smooth into those that lie nearly as it does and meets the others at an edge */
  const FN = new Float32Array(nt * 3), first = new Int32Array(nv).fill(-1), next = new Int32Array(I.length); let mine = 0; for (let f = 0; f < nt; f++) { const a = I[f * 3] * 3, b = I[f * 3 + 1] * 3, c = I[f * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; FN[f * 3] = uy * vz - uz * vy; FN[f * 3 + 1] = uz * vx - ux * vz; FN[f * 3 + 2] = ux * vy - uy * vx; for (let e = 0; e < 3; e++) { const v = I[f * 3 + e]; next[f * 3 + e] = first[v]; first[v] = f * 3 + e; } if (own[f]) mine++; }
  if (!mine) return null; yield; const A = new Uint8Array(nv * 4), pos = new Float32Array(mine * 9), nor = new Int8Array(mine * 12), cl = new Uint8Array(mine * 12);
  for (let v = 0; v < nv; v++) { if (v % 500 === 499) yield; const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (!column(x, z, rm, x0, y0)) { A[v * 4] = 90; A[v * 4 + 2] = 40; A[v * 4 + 3] = 120; continue; } outAt(y); A[v * 4] = clamp((Q.top - y) / 2, 0, 1) * 255; A[v * 4 + 1] = clamp(Q.cave, 0, 1) * 255; A[v * 4 + 2] = clamp((y - Q.h) / 2.5, 0, 1) * 255; A[v * 4 + 3] = clamp(Q.tone, 0, 1) * 255; }
  yield; let o = 0; for (let f = 0; f < nt; f++) { if (!own[f]) continue; const fx = FN[f * 3], fy = FN[f * 3 + 1], fz = FN[f * 3 + 2], fl = Math.hypot(fx, fy, fz) || 1; for (let e = 0; e < 3; e++, o++) { const v = I[f * 3 + e]; let nx = 0, ny = 0, nz = 0; for (let c = first[v]; c >= 0; c = next[c]) { const g = (c / 3 | 0) * 3, gx = FN[g], gy = FN[g + 1], gz = FN[g + 2], gl = Math.hypot(gx, gy, gz); if (gx * fx + gy * fy + gz * fz > .72 * gl * fl) { nx += gx; ny += gy; nz += gz; } } const nl = Math.hypot(nx, ny, nz) || 1; pos[o * 3] = P[v * 3] - x0; pos[o * 3 + 1] = P[v * 3 + 1]; pos[o * 3 + 2] = P[v * 3 + 2] - z0; nor[o * 4] = nx / nl * 127; nor[o * 4 + 1] = ny / nl * 127; nor[o * 4 + 2] = nz / nl * 127; cl.set(A.subarray(v * 4, v * 4 + 4), o * 4); } }
  return { pos, nor, cl, n: o };
};

/* ---------- the page's side: where stone may come, what is asked for, what is shown ---------- */
const rooms = new Map(); let ways = null;
/** Where a tile's stone may come: two numbers every half cell (how much of it; how far from the nearest place feet go, .5 at the edge), so that it never stands where feet, water, ways, houses or things of the map are. */
V.cliffRoom = (i, j) => {
  const k = i + ',' + j; let R = rooms.get(k); if (R) return R; R = new Uint8Array(GN * GN * 2); if (!ways) ways = gardenLinks().flatMap(l => l.a.layer === 0 || l.b.layer === 0 ? [[l.a.x, l.a.y, l.b.x, l.b.y]] : []); const x0 = i * T - GO, y0 = j * T - GO, x1 = x0 + GN * G, y1 = y0 + GN * G, near = ways.filter(w => Math.min(w[0], w[2]) < x1 + 2 && Math.max(w[0], w[2]) > x0 - 2 && Math.min(w[1], w[3]) < y1 + 2 && Math.max(w[1], w[3]) > y0 - 2), foot = (x, y) => typeof _m6Sdf === 'function' ? _m6Sdf(_m6Data().sdf[0], x, y) : -1; let some = 0;
  for (let b = 0; b < GN; b++) for (let a = 0; a < GN; a++) { const x = x0 + a * G, y = y0 + b * G, h = V.height(x, y), g = Math.max(Math.abs(V.height(x + .8, y) - h), Math.abs(V.height(x - .8, y) - h), Math.abs(V.height(x, y + 1) - h), Math.abs(V.height(x, y - 1) - h)); { const n = (b * GN + a) * 2; R[n + 1] = clamp(.5 - foot(x, y) * .5, 0, 1) * 255; } if (g < .62) continue; const m = V.maskAt(x, y), fr = L.freshDist(x, y); let w = sstep(.12, .55, Math.min(m.hard, m.soft)) * sstep(.3, .95, fr); if (w <= 0 || V.busy(x, y, .5)) continue; for (const [p, q, c, d] of near) { const u = c - p, v = d - q, t = clamp(((x - p) * u + (y - q) * v) / (u * u + v * v || 1), 0, 1); w *= sstep(1.0, 1.9, Math.hypot(p + u * t - x, q + v * t - y)); } R[(b * GN + a) * 2] = w * 255; if (w > .1) some++; }
  R.some = some; rooms.set(k, R); return R;
};
const lineAt = (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T), R = V.cliffRoom(i, j); return R.some && column(x, y * ZS, R, i * T, j * T); };
V.cliffAt = (x, y) => lineAt(x, y) ? Q.r : 0;
V.cragTop = (x, y) => { if (!lineAt(x, y)) return -Infinity; let y1 = Q.h; for (const m of [.3, .6, .9, 1.2]) y1 = Math.max(y1, hNow(Q.x - Q.nx * m, Q.z - Q.nz * m)); let a = y1 + .06, fa = solid(a); if (fa < 0) return a; for (let b = a - .09; b > Q.h - .1; b -= .09) { const f = solid(b); if (f < 0) return b + (a - b) * f / (f - fa); a = b; fa = f; } return Q.h; };
/** Which way the cliff at x, y faces: [x, z] outward, or null. */
V.cliffFace = (x, y) => lineAt(x, y) ? [Q.nx, Q.nz] : null;

const C = V.cliffs = { on: new Map(), made: 0, ms: 0, job: null, mat: null }, key = (i, j, l) => i + '/' + j + '/' + l;
const show = (t, l, d) => { t.wait[l] = 0; if (!d || !d.n) { t.mesh[l] = 0; return; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 4, true)); g.setAttribute('cl', new THREE.BufferAttribute(d.cl, 4, true)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, C.mat || (C.mat = V.rockMat(1))); m.position.set(t.i * T, 0, t.j * T * ZS); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.castShadow = !l; m.receiveShadow = true; m.raycast = () => {}; m.visible = false; m.userData.noTop = true; S.things.add(m); t.mesh[l] = m; C.made++; };
const dropMesh = (t, l) => { const m = t.mesh[l]; if (m && m.geometry) { m.removeFromParent(); m.geometry.dispose(); } t.mesh[l] = null; };
let lastX = 1e9, lastZ = 0, todo = [];
V.parts.push({ name: 'cliffs', build() { rooms.clear(); ways = null; C.on.clear(); C.job = null; C.mat = null; todo = []; lastX = 1e9; }, frame() {
  const f = U.uFocus.value, e = S.camera.position, mx = (f.x + e.x) / 2, mz = (f.z + e.z) / 2, H = V.helpers && V.helpers.land, by = H && !H.over ? H : null;
  /* what is near: worked out again when you have gone on a little; the near ones fine, the others with bigger faces, as far as the air is clear */
  if (Math.abs(mx - lastX) + Math.abs(mz - lastZ) > 3) { lastX = mx; lastZ = mz; const nb = V.nearBy(), fine = 25 * Math.max(.8, nb), far = Math.min(S.scene.fog ? S.scene.fog.far : 150, GFX.at === 'low' ? 60 : GFX.at === 'medium' ? 95 : 150) + 9; todo = []; const seen = new Set(), n = Math.ceil(far / (T * ZS)) + 1, ci = Math.floor(mx / T), cj = Math.floor(mz / ZS / T);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { if (i < -2 || j < -2 || i > 25 || j > 25) continue; const d = Math.hypot(Math.max(0, Math.abs((i + .5) * T - mx) - T / 2), Math.max(0, Math.abs((j + .5) * T * ZS - mz) - T * ZS / 2)); if (d > far) continue; const k = i + ',' + j; seen.add(k); let t = C.on.get(k); if (!t) C.on.set(k, t = { i, j, mesh: [null, null], wait: [0, 0], fine: false, d }); t.d = d; t.fine = d < fine + (t.fine ? 6 : 0); if (t.mesh[1] === null && !t.wait[1]) todo.push([d + (d < fine ? 40 : 0), t, 1]); if (t.fine && t.mesh[0] === null && !t.wait[0]) todo.push([d, t, 0]); if (!t.fine && t.mesh[0] && d > fine + 14) dropMesh(t, 0); }
    for (const [k, t] of C.on) if (!seen.has(k) && t.d < 1e9) { if (Math.hypot((t.i + .5) * T - mx, (t.j + .5) * T * ZS - mz) > far + 40) { dropMesh(t, 0); dropMesh(t, 1); C.on.delete(k); } else for (const m of t.mesh) if (m) m.visible = false; }
    todo.sort((a, b) => b[0] - a[0]); }
  /* asked of the helper, a few at a time; without one a slice of the work is done here */
  let out = 0; for (const t of C.on.values()) for (const l of [0, 1]) if (t.wait[l]) { const d = by && V.baked('cliff:' + key(t.i, t.j, l)); if (d) show(t, l, d); else if (by) out++; else if (!C.job) t.wait[l] = 0; }
  if (todo.length && (by ? out < 6 : !C.job)) { const ms = V.mayTake('cliffs', 2.5), t0 = performance.now(); if (ms) { while (todo.length && (by ? out < 6 : !C.job)) { const [, t, l] = todo.pop(), R = V.cliffRoom(t.i, t.j); if (!R.some) t.mesh[0] = t.mesh[1] = 0; else if (t.mesh[l] === null && !t.wait[l]) { t.wait[l] = 1; if (by) { by.ask({ job: 'cliff', k: key(t.i, t.j, l), i: t.i, j: t.j, l, room: R }); out++; } else C.job = { t, l, g: CLIFF.make(t.i, t.j, l, R) }; } if (performance.now() - t0 > ms) break; } V.took(t0); } }
  if (C.job) { const ms = V.mayTake('cliffs', 3), t0 = performance.now(); if (ms) { for (;;) { const r = C.job.g.next(); if (r.done) { show(C.job.t, C.job.l, r.value); C.job = null; break; } if (performance.now() - t0 > ms) break; } V.took(t0); } }
  for (const t of C.on.values()) { const a = t.mesh[0], b = t.mesh[1], v = !V.underground; if (a) a.visible = v && t.fine; if (b) b.visible = v && !(t.fine && a !== null); }
  C.left = todo.length + out;
}, end() { C.on.clear(); } });
}
