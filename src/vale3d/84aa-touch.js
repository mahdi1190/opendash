/* ============================================================
   WHERE FEET MEET THINGS. What stands between the knee and the top of the head, by the real shape of every thing near you (84a-solid.js), laid flat: small squares of ground, each with
   the outlines that cross that height over it. Made as you come to them, kept while nothing there changes. The walker (94-garden-world-6feet.js) slides along these.
     V.solid.touch(x, z, h, r)     the nearest thing within r of an upright body at (x, z) with its feet at height h: { d (from its middle), x, z, nx, nz (the way out), it }, or null
     V.solid.sure                  after touch: were all the shapes there known? (if not, ask the map's own list instead)
     V.solid.lines(x, z, h, r, f)  f(ax, az, bx, bz, it): the outlines there, for drawing them
   Under KNEE you step over a thing (a stone stops the foot from SHIN up: a foot does not go into stone; a heap of small ones is walked over); over HEAD you pass under it. A tree's roots are stepped over up to ROOT, and its trunk is taken as one round body: no nooks between the ribs of its foot.
   ============================================================ */
{
const SOL = V.solid, SQ = .5, KNEE = .24, SHIN = .16, ROOT = .45, HEAD = .98, STEP = .05, REACH = .24, squares = new Map(), A9 = new Float64Array(64), B9 = new Float64Array(64), st9 = new Int32Array(96); SOL.sure = true; SOL.squares = squares; SOL.room = 700; SOL.made9 = 0; SOL.lines9 = 0;
/** From how high up a thing is in the way of a foot: a stone from the shin, everything else and a heap of small stones from the knee. */
const footOf = (it) => (it && it.step || it && it.kind === 'rock' && !it.loose ? SHIN : KNEE);
/* the numbers a square was made from: who stands there, and where */
const markOf = (o) => { const m = o.m.elements; return (o.g.id * 7919 + Math.round(m[12] * 97) * 31 + Math.round(m[13] * 97) * 57 + Math.round(m[14] * 97) * 131 + Math.round(m[0] * 211) * 17 + Math.round((m[8] || 0) * 211) * 13) % 2147483647; };
/** The part of a triangle between two heights, as a flat outline in B9: how many corners. */
function band(n, y0, y1) {
  let A = A9, B = B9; for (let s = 0; s < 2; s++) { const h = s ? y1 : y0, k = s ? -1 : 1; let m = 0; for (let i = 0; i < n; i++) { const p = i * 3, q = (i + 1) % n * 3, a = (A[p + 1] - h) * k, b = (A[q + 1] - h) * k; if (a >= 0) { B[m * 3] = A[p]; B[m * 3 + 1] = A[p + 1]; B[m * 3 + 2] = A[p + 2]; m++; } if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); B[m * 3] = A[p] + (A[q] - A[p]) * t; B[m * 3 + 1] = h; B[m * 3 + 2] = A[p + 2] + (A[q + 2] - A[p + 2]) * t; m++; } } n = m; if (!n) return 0; const w = A; A = B; B = w; } if (A !== B9) B9.set(A.subarray(0, n * 3)); return n;
}
/** A trunk between two heights, as one body with no hollows: its corners, round it. */
function trunk(o, T, h) {
  const M = o.trunk9 || (o.trunk9 = new Map()), key = Math.round(h * 20); let H = M.get(key); if (H) return H; const m = o.m.elements, S = o.g.stem9, P = T.P, I = T.I, Q = []; for (let t = 0; t < I.length; t += 3) { if (!S[I[t]]) continue; let lo = 1e9, hi = -1e9; for (let c = 0; c < 3; c++) { const p = I[t + c] * 3, X = P[p], Y = P[p + 1], Z = P[p + 2], y = m[1] * X + m[5] * Y + m[9] * Z + m[13]; A9[c * 3] = m[0] * X + m[4] * Y + m[8] * Z + m[12]; A9[c * 3 + 1] = y; A9[c * 3 + 2] = m[2] * X + m[6] * Y + m[10] * Z + m[14]; if (y < lo) lo = y; if (y > hi) hi = y; } if (lo > h + HEAD || hi < h + KNEE + .06) continue; const n = band(3, h + KNEE + .06, h + HEAD); for (let c = 0; c < n; c++) Q.push([B9[c * 3], B9[c * 3 + 2]]); }
  Q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); H = []; const side = (L) => { const K = []; for (const p of L) { while (K.length > 1 && (K[K.length - 1][0] - K[K.length - 2][0]) * (p[1] - K[K.length - 2][1]) - (K[K.length - 1][1] - K[K.length - 2][1]) * (p[0] - K[K.length - 2][0]) <= 0) K.pop(); K.push(p); } K.pop(); return K; }; if (Q.length > 2) for (const p of [...side(Q), ...side(Q.reverse())]) H.push(p[0], p[1]); M.set(key, H); return H;
}
function make(q, i, j, h) {
  const x = (i + .5) * SQ, z = (j + .5) * SQ, R = SQ / 2 + REACH, y0 = h + KNEE, y1 = h + HEAD, x0 = x - R, x1 = x + R, z0 = z - R, z1 = z + R, L = [], F = [], its = [], seen = new Set(); let sum = 0, all = true;
  const line = (ax, az, bx, bz, n) => { /* cut to the square, dropped when it was laid already */ let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; for (const [p, w] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (Math.abs(p) < 1e-9) { if (w < 0) return; continue; } const t = w / p; if (p < 0) { if (t > t1) return; if (t > t0) t0 = t; } else { if (t < t0) return; if (t < t1) t1 = t; } }
    const a = ax + dx * t0, b = az + dz * t0, c = ax + dx * t1, d = az + dz * t1, A = Math.round((a - x0) * 80), B = Math.round((b - z0) * 80), C = Math.round((c - x0) * 80), D = Math.round((d - z0) * 80), k = A < C || A === C && B <= D ? ((A * 128 + B) * 128 + C) * 128 + D : ((C * 128 + D) * 128 + A) * 128 + B; if (seen.has(k)) return; seen.add(k); L.push(a, b, c, d, n); };
  const whole = SOL.each(x, z, R, (o, T) => {
    if (o.door || y1 < o.y0 || h + footOf(o.it) > o.y1 || o.it && o.it.moves) return; sum = (sum + markOf(o)) % 2147483647; if (!T) { all = false; return; } if (!T.n) return; let n = its.indexOf(o.it); if (n < 0) n = its.push(o.it) - 1;
    const y9 = h + footOf(o.it); let a0 = x0, b0 = y9, c0 = z0, a1 = x1, b1 = y1, c1 = z1; const m = o.m.elements, v = o.inv.elements; if (!o.plain) { const X = (x0 + x1) / 2, Y = (y9 + y1) / 2, Z = (z0 + z1) / 2, ex = R, ey = (y1 - y9) / 2, u = v[0] * X + v[4] * Y + v[8] * Z + v[12], w = v[1] * X + v[5] * Y + v[9] * Z + v[13], e = v[2] * X + v[6] * Y + v[10] * Z + v[14], p = Math.abs(v[0]) * ex + Math.abs(v[4]) * ey + Math.abs(v[8]) * ex, r = Math.abs(v[1]) * ex + Math.abs(v[5]) * ey + Math.abs(v[9]) * ex, s = Math.abs(v[2]) * ex + Math.abs(v[6]) * ey + Math.abs(v[10]) * ex; a0 = u - p; a1 = u + p; b0 = w - r; b1 = w + r; c0 = e - s; c1 = e + s; }
    const stem = o.g.stem9; if (stem) { const H = trunk(o, T, h); for (let u = 0, c = H.length; u < c; u += 2) line(H[u], H[u + 1], H[(u + 2) % c], H[(u + 3) % c], n); if (H.length) F.push(H, n); }
    const N = T.N, P = T.P, I = T.I; let sp = 0; st9[sp++] = 0; while (sp) { const q9 = st9[--sp], e = q9 * 6; if (N[e] > a1 || N[e + 3] < a0 || N[e + 1] > b1 || N[e + 4] < b0 || N[e + 2] > c1 || N[e + 5] < c0) continue; if (!T.K[q9]) { st9[sp++] = T.L[q9]; st9[sp++] = T.L[q9] + 1; continue; }
      for (let k = T.L[q9], f = k + T.K[q9]; k < f; k++) { const t = T.T[k] * 3; if (stem && stem[I[t]]) continue; for (let c = 0; c < 3; c++) { const p = (I ? I[t + c] : t + c) * 3, X = P[p], Y = P[p + 1], Z = P[p + 2]; if (o.plain) { A9[c * 3] = X; A9[c * 3 + 1] = Y; A9[c * 3 + 2] = Z; } else { A9[c * 3] = m[0] * X + m[4] * Y + m[8] * Z + m[12]; A9[c * 3 + 1] = m[1] * X + m[5] * Y + m[9] * Z + m[13]; A9[c * 3 + 2] = m[2] * X + m[6] * Y + m[10] * Z + m[14]; } }
        if (A9[0] < x0 && A9[3] < x0 && A9[6] < x0 || A9[0] > x1 && A9[3] > x1 && A9[6] > x1 || A9[2] < z0 && A9[5] < z0 && A9[8] < z0 || A9[2] > z1 && A9[5] > z1 && A9[8] > z1) continue; const c = band(3, stem ? h + ROOT : y9, y1); if (!c) continue;
        let S2 = 0, far = 0, fa = 0, fb = 0; for (let u = 0; u < c; u++) { const p = u * 3, w = (u + 1) % c * 3; S2 += B9[p] * B9[w + 2] - B9[w] * B9[p + 2]; for (let y = u + 1; y < c; y++) { const d = (B9[p] - B9[y * 3]) ** 2 + (B9[p + 2] - B9[y * 3 + 2]) ** 2; if (d > far) { far = d; fa = p; fb = y * 3; } } } if (far < 1.5e-4) { line(B9[0], B9[2], B9[0] + .005, B9[2], n); continue; }
        if (Math.abs(S2) < 2 * .006 * Math.sqrt(far)) { line(B9[fa], B9[fa + 2], B9[fb], B9[fb + 2], n); continue; }   /* (a wall: one line) */
        for (let u = 0; u < c; u++) { const p = u * 3, w = (u + 1) % c * 3; line(B9[p], B9[p + 2], B9[w], B9[w + 2], n); } const f9 = []; for (let u = 0; u < c; u++) f9.push(B9[u * 3], B9[u * 3 + 2]); F.push(f9, n); } }
  });
  q.L = Float32Array.from(L); q.F = F; q.its = its; q.sum = sum; q.ok = whole && all; q.t = V.t; SOL.made9++; SOL.lines9 += L.length / 5; return q;
}
const sumOf = (i, j, h) => { let s = 0, all = true; const w = SOL.each((i + .5) * SQ, (j + .5) * SQ, SQ / 2 + REACH, (o, T) => { if (o.door || h + HEAD < o.y0 || h + footOf(o.it) > o.y1 || o.it && o.it.moves) return; s = (s + markOf(o)) % 2147483647; if (!T) all = false; }); return w && all ? s : -1; };
/** Something came or went (V.world.items): every square is looked at again before it is used. */
let gen = 0, size = -1, sizeT = 0; SOL.stir = () => { gen++; SOL.anew(); };
function square(i, j, k) {
  const n = V.world.items.size; if (n !== size && (V.t - sizeT > .1 || V.t < sizeT)) { size = n; sizeT = V.t; SOL.stir(); } const key = (i * 4096 + j) * 2048 + (k + 512), h = k * STEP; let q = squares.get(key);
  if (q) { if (q.gen === gen && V.t - q.look < .5 && V.t >= q.look || q.look === V.t) return q; q.gen = gen; q.look = V.t; if (q.ok) { const s = sumOf(i, j, h); if (s === q.sum || s < 0) return q; /* (something new there is not sorted yet: as it was, till it is) */ } make(q, i, j, h); return q; }
  if (squares.size > SOL.room) { let c = 0; for (const o of squares.keys()) { squares.delete(o); if (++c > 200) break; } } q = make({ look: V.t, gen }, i, j, h); squares.set(key, q); return q;
}
const OUT = { d: 0, x: 0, z: 0, nx: 0, nz: 0, it: null, inside: false };
SOL.touch = (x, z, h, r) => {
  SOL.sure = true; let bd = r * r, hit = false; const k = Math.round(h / STEP), o = OUT; o.inside = false; o.it = null;
  /* (each square knows what lies up to REACH beyond it: the one you stand on is enough) */ const q = square(Math.floor(x / SQ), Math.floor(z / SQ), k); if (!q.ok) SOL.sure = false; const L = q.L;
  for (let i = 0; i < L.length; i += 5) { const ax = L[i], az = L[i + 1], ex = L[i + 2] - ax, ez = L[i + 3] - az, px = x - ax, pz = z - az, l = ex * ex + ez * ez; let t = l > 1e-12 ? (px * ex + pz * ez) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - ex * t, dz = pz - ez * t, d = dx * dx + dz * dz; if (d < bd) { bd = d; hit = true; o.nx = dx; o.nz = dz; o.x = ax + ex * t; o.z = az + ez * t; o.it = q.its[L[i + 4]]; } }
  if (!hit) { return null; } const d = Math.sqrt(bd); o.d = d; if (d > 1e-6) { o.nx /= d; o.nz /= d; } else { o.nx = 1; o.nz = 0; } return o;
};
/** Is (x, z) over the flat of something (a table top, a bank of goods) at that height? */
SOL.within = (x, z, h) => { const q = square(Math.floor(x / SQ), Math.floor(z / SQ), Math.round(h / STEP)); for (let i = 0; i < q.F.length; i += 2) { const f = q.F[i]; let on = false; for (let a = 0, n = f.length / 2, b = n - 1; a < n; b = a++) { const u = f[a * 2 + 1], v = f[b * 2 + 1]; if ((u > z) !== (v > z) && x < (f[b * 2] - f[a * 2]) * (z - u) / (v - u) + f[a * 2]) on = !on; } if (on) return q.its[q.F[i + 1]]; } return null; };
SOL.lines = (x, z, h, r, f) => { const k = Math.round(h / STEP); for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const q = squares.get((i * 4096 + j) * 2048 + (k + 512)) || square(i, j, k); for (let e = 0; e < q.L.length; e += 5) f(q.L[e], q.L[e + 1], q.L[e + 2], q.L[e + 3], q.its[q.L[e + 4]]); } };
}
