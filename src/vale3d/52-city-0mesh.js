/* ============================================================
   THE CITY'S HOUSES, 0: THE WRITER AND ITS MATERIAL. A house is written straight into small typed arrays (40 bytes a corner), in the frame of the wall
   it hangs on: u along the wall (to the right for somebody facing it), y up, w out of the wall. One house is one draw, all its materials together.
     M.at(frame)                 the wall that follows        M.use(colour, 'surface', strength)   what the next pieces are made of
     M.box(u0,u1,y0,y1,w0,w1,b)  a block, its front edges rounded by b     M.mould(...)  a moulding     M.wall(...)  a wall with openings
     M.pane(...)                 a window with a room behind it            M.turn, M.tube, M.quad, M.tri
   Every corner knows its lot: V.cityLots.row(i) holds how far each of its forms is shown and at what height it is cut open.
   ============================================================ */
{
const CT = V.cityMake = {}, S9 = V.SURF, REP = V.SURF_REP, cc = new THREE.Color(), cols = new Map();
/** '#hex' -> [r, g, b] bytes, the square root of the light (the shader squares them again) */
const rgb = CT.rgb = (c) => { if (Array.isArray(c)) return c; let q = cols.get(c); if (!q) { cc.set(c); q = [cc.r, cc.g, cc.b].map(v => Math.round(255 * Math.sqrt(clamp(v, 0, 1)))); cols.set(c, q); } return q; };
/** a colour made lighter (k > 1) or darker, a little warmer or colder */
CT.tint = (c, k, w) => { const q = rgb(c), s = Math.sqrt(k); return [clamp(q[0] * s * (1 + (w || 0)), 0, 255), clamp(q[1] * s, 0, 255), clamp(q[2] * s * (1 - (w || 0)), 0, 255)]; };
CT.mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t); };
/** The frame of a wall from a to b ([x, z]), foot at height y: seen from outside, a is on the left. */
CT.frame = (a, b, y) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; return { x: a[0], z: a[1], y: y || 0, ux, uz, nx: -uz, nz: ux, L: l, lean: 0, sag: 0, y0: 0, top: 1 }; };
CT.sub = (F, u, w, y) => Object.assign({}, F, { x: F.x + F.ux * u + F.nx * w, z: F.z + F.uz * u + F.nz * w, y: F.y + (y || 0), du: (F.du || 0) + u });
/** the same frame, turned by a round its up axis at (u, w) */
CT.spin = (F, u, w, a, y) => { const c = Math.cos(a), s = Math.sin(a), G = CT.sub(F, u, w, y), ux = F.ux * c - F.nx * s, uz = F.uz * c - F.nz * s; return Object.assign(G, { ux, uz, nx: -uz, nz: ux }); };
const PANE = S9.pane, SIGN = S9.sign, GRAIN = new Set([S9.timber, S9.plank, S9.paint, S9.bark]);

class Mk {
  constructor(n) { this.n = 0; this.m = 0; this.cap = 0; this.icap = 0; this.grow(n || 8192, (n || 8192) * 2); this.lot = 0; this.gl = 0; this.dry = 0; this.c = [128, 128, 128]; this.s = 0; this.k = 255; this.F = null; this.ou = 0; this.ov = 0; }
  grow(n, m) { const g = (T, k, old) => { const a = new T(n * k); if (old) a.set(old); return a; }; if (n > this.cap) { this.P = g(Float32Array, 3, this.P); this.N = g(Int8Array, 4, this.N); this.C = g(Uint8Array, 4, this.C); this.S = g(Int16Array, 4, this.S); this.X = g(Uint16Array, 4, this.X); this.cap = n; } if (m > this.icap) { const a = new Uint32Array(m); if (this.I) a.set(this.I); this.I = a; this.icap = m; } }
  room(v, i) { if (this.n + v > this.cap || this.m + i > this.icap) this.grow(Math.max(this.cap, (this.n + v) * 1.6 | 0), Math.max(this.icap, (this.m + i) * 1.6 | 0)); }
  at(F) { this.F = F; return this; }
  use(c, s, k) { this.c = rgb(c); this.s = s ? S9[s] : S9.plain; this.k = k == null ? 255 : Math.round(k * 255); this.rep = 2048 / (REP[this.s] || 1); return this; }
  /** One corner: place and way it faces in the wall's frame, place on its surface in units. */
  v(u, y, w, nu, ny, nw, su, sv) {
    if (this.n + 1 > this.cap) this.room(64, 0); const i = this.n++, F = this.F, j = i * 4; if (F.sag) y += F.sag * Math.sin(clamp((u + (F.du || 0)) / F.top, 0, 1) * Math.PI) * clamp((y + F.y - F.y0) / 3, 0, 1.4); if (F.lean) u += F.lean * (y + F.y - F.y0);
    const P = this.P, N = this.N, S = this.S, C = this.C, X = this.X; P[i * 3] = F.x + F.ux * u + F.nx * w; P[i * 3 + 1] = F.y + y; P[i * 3 + 2] = F.z + F.uz * u + F.nz * w; N[j] = 127 * (F.ux * nu + F.nx * nw); N[j + 1] = 127 * ny; N[j + 2] = 127 * (F.uz * nu + F.nz * nw);
    let a = su * this.rep, b = sv * this.rep; S[j] = a > 32000 || a < -32000 ? a % 2048 : a; S[j + 1] = b > 32000 || b < -32000 ? b % 2048 : b; S[j + 2] = this.s; S[j + 3] = this.k; C[j] = this.c[0]; C[j + 1] = this.c[1]; C[j + 2] = this.c[2]; C[j + 3] = 255; X[j] = this.lot; X[j + 1] = this.gl; X[j + 2] = this.dry; return i;
  }
  t(a, b, c) { if (this.m + 3 > this.icap) this.room(0, 256); const I = this.I; I[this.m++] = a; I[this.m++] = b; I[this.m++] = c; return this; }
  q(a, b, c, d) { return this.t(a, b, c).t(a, c, d); }
  /** A flat piece, corners counter-clockwise as seen: [u, y, w] each. uv: [[su, sv]...] in units, or by itself. */
  quad(a, b, c, d, uv, nn) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nn) [nx, ny, nz] = nn;
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), f = uv ? null : az >= ax && az >= ay ? p => [p[0], p[1]] : ax >= ay ? p => [p[2], p[1]] : p => [p[0], p[2]], T = uv || [f(a), f(b), f(c), f(d)], o = this.ou, e = this.ov, i = this.v(a[0], a[1], a[2], nx, ny, nz, T[0][0] + o, T[0][1] + e); this.v(b[0], b[1], b[2], nx, ny, nz, T[1][0] + o, T[1][1] + e); this.v(c[0], c[1], c[2], nx, ny, nz, T[2][0] + o, T[2][1] + e); this.v(d[0], d[1], d[2], nx, ny, nz, T[3][0] + o, T[3][1] + e); return this.q(i, i + 1, i + 2, i + 3);
  }
  tri(a, b, c, uv) { return this.quad(a, b, c, c, uv && [uv[0], uv[1], uv[2], uv[2]]); }
  /** A block. b: how round its front edges are (0 = sharp). skip: letters of sides nobody sees: l r t d (down) f k (back; left out unless 'K'). */
  box(u0, u1, y0, y1, w0, w1, b, skip) {
    skip = skip || ''; const has = (c) => skip.indexOf(c) < 0, D0 = u1 - u0, D1 = y1 - y0, D2 = w1 - w0, g = GRAIN.has(this.s), o = g ? hash2(this.n, 3) * 3 : 0, o2 = g ? hash2(this.n, 7) * 3 : 0; b = b ? Math.min(b, D0 * .45, D1 * .45, D2 * .9) : 0;
    const turnF = g && D0 > D1, turnS = g && D2 > D1, turnT = g && D0 > D2, F = (x, y) => turnF ? [y + o, x + o2] : [x + o, y + o2], Sd = (w, y) => turnS ? [y + o, w + o2] : [w + o, y + o2], Tp = (x, w) => turnT ? [w + o, x + o2] : [x + o, w + o2], V9 = (x, y, w, a, c, d, t) => this.v(x, y, w, a, c, d, t[0], t[1]);
    if (has('f')) { const x0 = u0 + b, x1 = u1 - b, z0 = y0 + b, z1 = y1 - b; if (!b) { const i = V9(x0, z0, w1, 0, 0, 1, F(x0, z0)); V9(x1, z0, w1, 0, 0, 1, F(x1, z0)); V9(x1, z1, w1, 0, 0, 1, F(x1, z1)); V9(x0, z1, w1, 0, 0, 1, F(x0, z1)); this.q(i, i + 1, i + 2, i + 3); }
      else { const wb = w1 - b, i = V9(x0, z0, w1, 0, 0, 1, F(x0, z0)); V9(x1, z0, w1, 0, 0, 1, F(x1, z0)); V9(x1, z1, w1, 0, 0, 1, F(x1, z1)); V9(x0, z1, w1, 0, 0, 1, F(x0, z1)); V9(x0, y0, wb, 0, -1, 0, F(x0, y0)); V9(x1, y0, wb, 0, -1, 0, F(x1, y0)); V9(u1, z0, wb, 1, 0, 0, F(u1, z0)); V9(u1, z1, wb, 1, 0, 0, F(u1, z1)); V9(x1, y1, wb, 0, 1, 0, F(x1, y1)); V9(x0, y1, wb, 0, 1, 0, F(x0, y1)); V9(u0, z1, wb, -1, 0, 0, F(u0, z1)); V9(u0, z0, wb, -1, 0, 0, F(u0, z0));
        this.q(i, i + 1, i + 2, i + 3).q(i + 4, i + 5, i + 1, i).q(i + 1, i + 6, i + 7, i + 2).q(i + 3, i + 2, i + 8, i + 9).q(i + 11, i, i + 3, i + 10).t(i + 1, i + 5, i + 6).t(i + 2, i + 7, i + 8).t(i + 3, i + 9, i + 10).t(i, i + 11, i + 4); } }
    const wb = has('f') ? w1 - b : w1; if (has('r')) { const i = V9(u1, y0 + b, wb, 1, 0, 0, Sd(-wb, y0)); V9(u1, y0, w0, 1, 0, 0, Sd(-w0, y0)); V9(u1, y1, w0, 1, 0, 0, Sd(-w0, y1)); V9(u1, y1 - b, wb, 1, 0, 0, Sd(-wb, y1)); this.q(i, i + 1, i + 2, i + 3); }
    if (has('l')) { const i = V9(u0, y0, w0, -1, 0, 0, Sd(w0, y0)); V9(u0, y0 + b, wb, -1, 0, 0, Sd(wb, y0)); V9(u0, y1 - b, wb, -1, 0, 0, Sd(wb, y1)); V9(u0, y1, w0, -1, 0, 0, Sd(w0, y1)); this.q(i, i + 1, i + 2, i + 3); }
    if (has('t')) { const i = V9(u0 + b, y1, wb, 0, 1, 0, Tp(u0, -wb)); V9(u1 - b, y1, wb, 0, 1, 0, Tp(u1, -wb)); V9(u1, y1, w0, 0, 1, 0, Tp(u1, -w0)); V9(u0, y1, w0, 0, 1, 0, Tp(u0, -w0)); this.q(i, i + 1, i + 2, i + 3); }
    if (has('d')) { const i = V9(u0, y0, w0, 0, -1, 0, Tp(u0, w0)); V9(u1, y0, w0, 0, -1, 0, Tp(u1, w0)); V9(u1 - b, y0, wb, 0, -1, 0, Tp(u1, wb)); V9(u0 + b, y0, wb, 0, -1, 0, Tp(u0, wb)); this.q(i, i + 1, i + 2, i + 3); }
    if (!has('K')) { const i = V9(u1, y0, w0, 0, 0, -1, F(-u1, y0)); V9(u0, y0, w0, 0, 0, -1, F(-u0, y0)); V9(u0, y1, w0, 0, 0, -1, F(-u0, y1)); V9(u1, y1, w0, 0, 0, -1, F(-u1, y1)); this.q(i, i + 1, i + 2, i + 3); } return this;
  }
  /** A beam from (u0, y0) to (u1, y1) lying on the wall, t thick, w0..w1 out. */
  beam(u0, y0, u1, y1, t, w0, w1, b) {
    const l = Math.hypot(u1 - u0, y1 - y0) || 1, dx = (u1 - u0) / l, dy = (y1 - y0) / l, px = -dy * t / 2, py = dx * t / 2, o = hash2(this.n, 3) * 3, o2 = hash2(this.n, 9) * 3, c = b ? Math.min(b, t * .4, w1 - w0) : 0, ix = -dy * (t / 2 - c), iy = dx * (t / 2 - c);
    const A = [[u0 - ix, y0 - iy], [u1 - ix, y1 - iy], [u1 + ix, y1 + iy], [u0 + ix, y0 + iy]], uv = [[0 + o, o2], [o, o2 + l], [o + t, o2 + l], [o + t, o2]]; let i = this.n; A.forEach((p, k) => this.v(p[0], p[1], w1, 0, 0, 1, uv[k][0], uv[k][1])); this.q(i, i + 1, i + 2, i + 3);
    for (const s of [-1, 1]) { const sx = px * s, sy = py * s, nx = -dy * s, ny = dx * s; i = this.n; const m = (x, y, w, sv, su) => this.v(x, y, w, nx, ny, 0, su + o, sv + o2); m(u0 + ix * s, y0 + iy * s, w1, 0, 0); m(u1 + ix * s, y1 + iy * s, w1, l, 0); if (c) { m(u0 + sx, y0 + sy, w1 - c, 0, c); m(u1 + sx, y1 + sy, w1 - c, l, c); } m(u0 + sx, y0 + sy, w0, 0, w1 - w0); m(u1 + sx, y1 + sy, w0, l, w1 - w0); for (let j = 0; j < (c ? 2 : 1); j++) { const a = i + j * 2; if (s > 0) this.q(a, a + 1, a + 3, a + 2); else this.q(a, a + 2, a + 3, a + 1); } if (c) for (const e of [0, 1]) { this.N[(i + e) * 4] = (this.N[(i + e) * 4] + 127 * this.F.nx) * .7; this.N[(i + e) * 4 + 1] *= .7; this.N[(i + e) * 4 + 2] = (this.N[(i + e) * 4 + 2] + 127 * this.F.nz) * .7; } }
    return this;
  }
  /** A moulding along the wall: prof [[w, y]...] from below upwards. m0, m1: how much longer it gets per unit of w at each end (1 at a square corner). Ends are closed when they do not meet another. */
  mould(u0, u1, y, prof, m0, m1, open) {
    const n = prof.length, i0 = this.n; let s = 0; m0 = m0 || 0; m1 = m1 || 0;
    for (let k = 0; k < n - 1; k++) { const a = prof[k], b = prof[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, nw = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, i = this.n; this.v(u0 - a[0] * m0, y + a[1], a[0], 0, ny, nw, u0, s); this.v(u1 + a[0] * m1, y + a[1], a[0], 0, ny, nw, u1, s); this.v(u1 + b[0] * m1, y + b[1], b[0], 0, ny, nw, u1, s + l); this.v(u0 - b[0] * m0, y + b[1], b[0], 0, ny, nw, u0, s + l); this.q(i, i + 1, i + 2, i + 3); s += l; } void i0;
    if (!open) for (const [u, m, sg] of [[u0, -m0, -1], [u1, m1, 1]]) { if (Math.abs(m) > .3) continue; const i = this.n; let cy = 0; for (const p of prof) cy += p[1] / n; this.v(u, y + cy, 0, sg, 0, 0, 0, cy); for (const p of prof) this.v(u + p[0] * m, y + p[1], p[0], sg, 0, 0, p[0], p[1]); for (let k = 0; k < n - 1; k++) if (sg > 0) this.t(i, i + 2 + k, i + 1 + k); else this.t(i, i + 1 + k, i + 2 + k); } return this;
  }
  /** A wall from u0 to u1 between y0 and top(u), with openings: [{u0, u1, y0, y1, arch (its rise), d (how deep it is cut)}]. brk: where the top bends. */
  wall(u0, u1, y0, top, holes, brk, o) {
    o = o || {}; const f = typeof top === 'function' ? top : () => top, w = o.w || 0, X = [u0, u1], H = holes || []; for (const b of brk || []) X.push(b); for (const h of H) { X.push(h.u0, h.u1); if (h.arch) { const n = o.arc || 8; for (let i = 1; i < n; i++) X.push(h.u0 + (h.u1 - h.u0) * (i / n)); } } if (o.step) for (let x = u0 + o.step; x < u1 - .1; x += o.step) X.push(x);
    X.sort((a, b) => a - b); const Q = []; for (const x of X) if (x >= u0 - 1e-4 && x <= u1 + 1e-4 && (!Q.length || x - Q[Q.length - 1] > 1e-3)) Q.push(x); const e = 1e-4;
    for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], mid = (a + b) / 2; let lo0 = y0, lo1 = y0; const C = H.filter(h => h.u0 < mid && h.u1 > mid).sort((p, q) => p.y0 - q.y0), t0 = f(a + e), t1 = f(b - e), put = (p0, p1, q0, q1) => { if (q0 - p0 < 1e-3 && q1 - p1 < 1e-3) return; const n = this.n, S = o.uv || 0; this.v(a, p0, w, 0, 0, 1, a + S, p0); this.v(b, p1, w, 0, 0, 1, b + S, p1); this.v(b, q1, w, 0, 0, 1, b + S, q1); this.v(a, q0, w, 0, 0, 1, a + S, q0); this.q(n, n + 1, n + 2, n + 3); };
      for (const h of C) { put(lo0, lo1, Math.min(h.y0, t0), Math.min(h.y0, t1)); lo0 = CT.archY(h, a); lo1 = CT.archY(h, b); } if (t0 > lo0 || t1 > lo1) put(lo0, lo1, Math.max(t0, lo0), Math.max(t1, lo1)); }
    if (!o.flat) for (const h of H) this.reveal(h, h.d == null ? .16 : h.d, w, o.arc || 8); return this;
  }
  /** The sides of an opening, going d into the wall. */
  reveal(h, d, w, n) {
    w = w || 0; const i0 = h.y0, a = CT.archY(h, h.u0), b = CT.archY(h, h.u1); if (d <= 0) return this; this.quad([h.u0, i0, w], [h.u0, i0, w - d], [h.u0, a, w - d], [h.u0, a, w], [[0, i0], [d, i0], [d, a], [0, a]], [1, 0, 0]); this.quad([h.u1, i0, w - d], [h.u1, i0, w], [h.u1, b, w], [h.u1, b, w - d], [[0, i0], [d, i0], [d, b], [0, b]], [-1, 0, 0]);
    if (!h.nosill) this.quad([h.u0, i0, w], [h.u1, i0, w], [h.u1, i0, w - d], [h.u0, i0, w - d], null, [0, 1, 0]); if (h.nohead) return this; if (!h.arch) return this.quad([h.u0, h.y1, w - d], [h.u1, h.y1, w - d], [h.u1, h.y1, w], [h.u0, h.y1, w], null, [0, -1, 0]);
    n = n || 8; const k0 = this.n, cu = (h.u0 + h.u1) / 2, hw = (h.u1 - h.u0) / 2; for (let i = 0; i <= n; i++) { const u = h.u0 + (h.u1 - h.u0) * i / n, y = CT.archY(h, u), t = (u - cu) / hw, l = Math.hypot(t * h.arch, hw) || 1; this.v(u, y, w - d, -t * h.arch / l, -hw / l, 0, 0, u); this.v(u, y, w, -t * h.arch / l, -hw / l, 0, d, u); if (i) { const k = k0 + i * 2; this.q(k - 2, k, k + 1, k - 1); } } return this;
  }
  /** A window with a room behind it: glass at depth w. pat: 0 bare (its bars are built), 1 casement, 2 sash, 3 lattice, 4 big shop pane, 5 tripartite. The colour in use is its frame's. h.arch as in the wall. */
  pane(h, w, pat, seed, room) {
    const cu = (h.u0 + h.u1) / 2, s0 = this.s, r0 = this.rep, k0 = this.k, g0 = this.gl, d0 = this.dry; this.s = PANE; this.rep = 2048 / 8; this.k = pat + 16 * (room || 0); this.gl = Math.floor(seed * 255); this.dry = clamp(Math.round((h.u1 - h.u0) * 50), 1, 255); const n = h.arch ? 6 : 1, i0 = this.n, X = [];
    for (let i = 0; i <= n; i++) { const u = h.u0 + (h.u1 - h.u0) * i / n; X.push(u); this.v(u, h.y0, w, 0, 0, 1, u - cu, 0); this.v(u, CT.archY(h, u), w, 0, 0, 1, u - cu, CT.archY(h, u) - h.y0); } const hh = clamp(Math.round((h.y1 - h.y0) * 50), 1, 255); for (let i = i0; i < this.n; i++) this.X[i * 4 + 3] = hh; for (let i = 0; i < n; i++) { const a = i0 + i * 2; this.q(a, a + 2, a + 3, a + 1); }
    this.s = s0; this.rep = r0; this.k = k0; this.gl = g0; this.dry = d0; return this;
  }
  /** Something turned on a lathe, standing at (u, y, w): prof [[r, y]...]. half: only the side away from the wall. */
  turn(u, y, w, prof, seg, half, ang) {
    const n = prof.length, i0 = this.n, S = half ? Math.ceil(seg / 2) : seg, A = half ? Math.PI : TAU, m = S + 1; for (let j = 0; j <= S; j++) { const a = (half ? 0 : ang || 0) + A * j / S, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < n; k++) { const p = prof[k], q = prof[Math.max(0, k - 1)], r = prof[Math.min(n - 1, k + 1)], l = Math.hypot(r[1] - q[1], r[0] - q[0]) || 1, nr = (r[1] - q[1]) / l, ny = -(r[0] - q[0]) / l; this.v(u + c * p[0], y + p[1], w + s * p[0], c * nr, ny, s * nr, a * (prof[0][0] + .05), p[1]); } } void m;
    for (let j = 0; j < S; j++) for (let k = 0; k < n - 1; k++) { const a = i0 + j * n + k; this.q(a + n, a, a + 1, a + n + 1); } return this;
  }
  /** A pipe or rope through points [[u, y, w]...]. */
  tube(pts, r, seg, c1) {
    const n = pts.length, i0 = this.n, D = [0, 0, 0], A = [0, 0, 0], B = [0, 0, 0]; let s = 0; for (let i = 0; i < n; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; for (let k = 0; k < 3; k++) D[k] = b[k] - a[k]; let l = Math.hypot(...D) || 1; for (let k = 0; k < 3; k++) D[k] /= l; const up = Math.abs(D[1]) > .9 ? [0, 0, 1] : [0, 1, 0]; A[0] = up[1] * D[2] - up[2] * D[1]; A[1] = up[2] * D[0] - up[0] * D[2]; A[2] = up[0] * D[1] - up[1] * D[0]; l = Math.hypot(...A) || 1; for (let k = 0; k < 3; k++) A[k] /= l; B[0] = D[1] * A[2] - D[2] * A[1]; B[1] = D[2] * A[0] - D[0] * A[2]; B[2] = D[0] * A[1] - D[1] * A[0]; if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
      for (let j = 0; j <= seg; j++) { const t = TAU * j / seg, co = Math.cos(t), si = Math.sin(t), x = A[0] * co + B[0] * si, y = A[1] * co + B[1] * si, z = A[2] * co + B[2] * si; this.v(p[0] + x * r, p[1] + y * r, p[2] + z * r, x, y, z, j / seg * TAU * r, s); } } const m = seg + 1; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i0 + i * m + j; this.q(a, a + 1, a + m + 1, a + m); } void c1; return this;
  }
  /** A leaning sheet of leaves or petals: n little blades round (u, y, w), r big, spread over (su, sy, sw). */
  leaves(u, y, w, su, sy, sw, n, r, cs, seed) {
    for (let i = 0; i < n; i++) { const a = hash2(seed + i, 1), b = hash2(seed + i, 2), c = hash2(seed + i, 3), t = hash2(seed + i, 4) * TAU, q = r * (.6 + .8 * hash2(seed + i, 5)), x = u + (a - .5) * su, z = w + (c - .5) * sw, h = y + (b - .5) * sy, co = Math.cos(t) * q, si = Math.sin(t) * q; this.c = rgb(cs[Math.floor(hash2(seed + i, 6) * cs.length)]); const lx = (a - .5) * 1.1, ly = .55 + b * .5, lz = .55, l = Math.hypot(lx, ly, lz), i0 = this.n, tl = (hash2(seed + i, 7) - .3) * q * .9; this.v(x - co, h - si, z, lx / l, ly / l, lz / l, 0, 0); this.v(x + si * .55, h - co * .55, z + tl, lx / l, ly / l, lz / l, 0, 0); this.v(x + co, h + si, z + tl * .6, lx / l, ly / l, lz / l, 0, 0); this.v(x - si * .55, h + co * .55, z + tl * .3, lx / l, ly / l, lz / l, 0, 0); this.q(i0, i0 + 1, i0 + 2, i0 + 3); } return this;
  }
  /** Lettering: a strip of the sign sheet on a flat piece. r: {u0, v0, u1, v1} of the sheet. tone 0 gold, 1 cream, 2 dark, 3 the picture's own shape in white */
  sign(u0, u1, y0, y1, w, r, tone, back) { const s0 = this.s, k0 = this.k, R = this.rep; this.s = SIGN; this.k = tone || 0; this.rep = 2048 * 8; if (!back) this.quad([u0, y0, w], [u1, y0, w], [u1, y1, w], [u0, y1, w], [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1]]); else this.quad([u1, y0, w], [u0, y0, w], [u0, y1, w], [u1, y1, w], [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1]]); this.s = s0; this.k = k0; this.rep = R; return this; }
  /** side(fn): what fn writes in the frame of a sign that stands out from the wall at u: its own u goes outwards. */
  out(u, y, fn) { const F = this.F, G = CT.spin(F, u, 0, Math.PI / 2, y); G.lean = 0; G.sag = 0; this.F = G; fn(this); this.F = F; return this; }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.n, A = (T, a, k, nm) => new THREE.BufferAttribute(a.slice(0, n * k), k, nm); g.setAttribute('position', A(0, this.P, 3)); g.setAttribute('normal', A(0, this.N, 4, true)); g.setAttribute('color', A(0, this.C, 4, true)); g.setAttribute('srf', A(0, this.S, 4)); g.setAttribute('xt', A(0, this.X, 4)); g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(this.I.subarray(0, this.m)) : this.I.slice(0, this.m), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  clear() { this.n = this.m = 0; return this; }
}
CT.Mk = Mk;
/** How high an opening is at u. */
CT.archY = (h, u) => { if (!h.arch) return h.y1; const t = clamp((u - (h.u0 + h.u1) / 2) / ((h.u1 - h.u0) / 2), -1, 1); return h.y1 - h.arch + h.arch * (h.point ? 1 - Math.pow(Math.abs(t), 1.5) : Math.sqrt(Math.max(0, 1 - t * t))); };

/* ---------- what is kept of each lot for the shader: row 0: how far its four forms are shown; row 1: cut open at this height (world), 0..1 gone, busy 0..1 (lights), its number's chance ---------- */
const MAXL = 1024, data = new Float32Array(MAXL * 2 * 4), tex = new THREE.DataTexture(data, MAXL, 2, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; for (let i = 0; i < MAXL; i++) { data[(MAXL + i) * 4] = 1e4; data[(MAXL + i) * 4 + 3] = Math.floor(hash2(i, 17) * 512) / 512; } tex.needsUpdate = true;
V.cityLots = { data, tex, MAX: MAXL, show(i, lv, k) { if (data[i * 4 + lv] !== k) { data[i * 4 + lv] = k; tex.needsUpdate = true; } }, cut(i, y) { const v = y == null ? 1e4 : y; if (data[(MAXL + i) * 4] !== v) { data[(MAXL + i) * 4] = v; tex.needsUpdate = true; } }, gone(i, k) { if (data[(MAXL + i) * 4 + 1] !== k) { data[(MAXL + i) * 4 + 1] = k; tex.needsUpdate = true; } } };
U.tLots = { value: tex }; U.tSign = { value: null }; U.uHour = { value: 12 }; U.uBounce = { value: .34 };

/* ---------- the material: V.detail's, with rooms behind the panes, letters on the signs, and the lot's own state ---------- */
const VD = `attribute vec4 xt; varying vec4 vXt; varying float vCutY, vUp; uniform sampler2D tLots; uniform float uLv;`;
const VB9 = ` vColor.rgb *= vColor.rgb; vXt = xt; { bool pn = srf.z == ${PANE}.; vGlow = pn ? 0. : xt.y / 255.; vec4 l0 = texelFetch(tLots, ivec2(int(xt.x), 0), 0), l1 = texelFetch(tLots, ivec2(int(xt.x), 1), 0); vCutY = l1.x; vUp = transformed.y - l1.z; float sh = (uLv < .5 ? l0.x : uLv < 1.5 ? l0.y : uLv < 2.5 ? l0.z : l0.w) * (1. - l1.y); vXt.x = sh; vHs = l1.w; if (sh <= 0.) transformed = vec3(0.); }`;
const FD = `varying vec4 vXt; varying float vCutY, vHs, vUp; uniform sampler2D tSign; uniform float uHour, uLv, uBounce; vec3 v3Em = vec3(0.); float v3Pane = 0.; vec2 v3fw = vec2(.01);
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float aa(float d, float w){ return clamp(.5 - d / max(w, 1e-5), 0., 1.); }
/* the bars of a window, drawn: 1 on the frame */
float bars(vec2 q, vec2 hs, int pat, out float edge){ vec2 px = v3fw * 1.1; float fr = max(aa(hs.x - abs(q.x) - .045, px.x), aa(min(q.y, hs.y * 2. - q.y) - .045, px.y)); edge = min(hs.x - abs(q.x), min(q.y, hs.y * 2. - q.y)); if (pat == 0) return 0.; float b = 0., H = hs.y * 2.; vec2 g;
  if (pat == 4) return fr;
  if (pat == 3) { vec2 r = vec2(q.x + q.y * .62, q.x - q.y * .62) / .105, f = abs(fract(r) - .5), w = vec2((v3fw.x + v3fw.y * .62) / .105); b = max(aa(.5 - f.x - .055, w.x), aa(.5 - f.y - .055, w.y)) * .85; b = max(b, aa(abs(q.x) - .025, px.x)); b *= smoothstep(.9, .3, w.x); return max(fr, b); }
  float nx = pat == 5 ? 6. : max(2., floor(hs.x * 2. / .22 + .5)), ny = max(2., floor(H / .30 + .5)); g = vec2(abs(fract((q.x + hs.x) / (2. * hs.x) * nx + .5) - .5) * 2. * hs.x / nx, abs(fract(q.y / H * ny + .5) - .5) * H / ny); b = max(aa(g.x - .011, px.x), aa(g.y - .011, px.y));
  if (pat == 1) b = max(b, max(aa(abs(q.x) - .035, px.x), aa(abs(q.y - H * .66) - .03, px.y))); if (pat == 2) b = max(b, aa(abs(q.y - H * .5) - .028, px.y)); if (pat == 5) b = max(b, max(aa(abs(abs(q.x) - hs.x * .34) - .035, px.x), aa(abs(q.y - H * .68) - .03, px.y))); return max(fr, b); }
/* the room behind the glass: four walls, a floor, a lamp, what stands there, and the curtains before it */
vec3 roomAt(vec2 q, vec2 hs, vec3 rd, float sd, int kind, float lit, out float cloth){
  float a = h2(vec2(sd, 1.)), b = h2(vec2(sd, 2.)), c = h2(vec2(sd, 3.)), H = hs.y * 2.; vec3 lo = vec3(-max(hs.x + .25, .95 + .5 * a), kind == 2 ? -.35 : -.78, -(1.5 + .9 * b)), hi = vec3(max(hs.x + .25, .95 + .5 * c), H + .28, 0.);
  vec3 wall = a < .2 ? vec3(.42, .22, .14) : a < .4 ? vec3(.20, .27, .24) : a < .6 ? vec3(.46, .36, .20) : a < .8 ? vec3(.24, .26, .36) : vec3(.44, .38, .30), wood = vec3(.16, .085, .045), lampc = c < .75 ? vec3(1., .60, .25) : vec3(1., .74, .46);
  vec3 p = vec3(q, 0.), d = rd; d.z = min(d.z, -.02); vec3 t3 = (mix(lo, hi, step(0., d)) - p) / (d + 1e-5); float t = min(t3.x, min(t3.y, t3.z)); vec3 h = p + d * t, n, k;
  if (t == t3.z) { n = vec3(0., 0., 1.); k = wall * (.92 + .16 * step(.5, fract(h.x * 5.))); float y = h.y - lo.y; k = mix(k, wood * 1.2, step(y, .6)); vec2 m = abs(vec2(h.x - (b - .5) * .8, y - 1.35)); k = mix(k, wood, step(max(m.x * .8, m.y), .24)); k = mix(k, mix(vec3(.5, .45, .3), vec3(.15, .25, .3), step(m.y, .05 + .1 * h2(vec2(floor(h.x * 14.), sd)))), step(max(m.x * .8, m.y), .19));
    if (kind == 1 || c > .55) { float sx = abs(h.x - (c > .5 ? hi.x - .5 : lo.x + .5)); if (sx < .45) { float r = y * 3.6, i = floor(r), bk = floor(h.x * 17.), g = h2(vec2(bk, i + sd)); k = mix(wood, vec3(.12 + .45 * g, .14 + .22 * h2(vec2(bk, i + 2.)), .13 + .16 * (1. - g)), step(fract(r), .45 + .4 * g) * step(.08, fract(r)) * step(y, 1.75)); } } }
  else if (t == t3.y) { n = vec3(0., -sign(d.y), 0.); k = d.y < 0. ? wood * (1.3 + .5 * h2(vec2(floor(h.x * 7.), 3.))) : vec3(.42, .36, .28) * (.7 + .3 * step(.3, fract(h.z * 2.6))); }
  else { n = vec3(-sign(d.x), 0., 0.); k = wall * .8; k = mix(k, wood * 1.1, step(h.y - lo.y, .6)); }
  if (kind == 2) { k = t == t3.y ? vec3(.10, .085, .07) : vec3(.17, .15, .13) * (.7 + .6 * h2(floor(vec2(h.x + h.z, h.y) * vec2(3., 6.)))); if (t == t3.z) { vec2 f = vec2(h.x + .35, h.y - lo.y); float hood = step(abs(f.x), .62 - .25 * smoothstep(1.2, 2.2, f.y)) * step(.55, f.y), fire = step(abs(f.x), .42) * step(.6, f.y) * step(f.y, 1.05 + .12 * sin(f.x * 21. + uTime * 7.) * sin(uTime * 11. + f.x * 9.)); k = mix(k, vec3(.10, .055, .04), hood); k = mix(k, vec3(3.4, 1.1, .22) * (1. - .5 * (f.y - .6) / .5), fire); } k += vec3(.55, .20, .05) * .5 / (.5 + dot(h - vec3(-.35, lo.y + .9, lo.z + .3), h - vec3(-.35, lo.y + .9, lo.z + .3))) * (.9 + .1 * sin(uTime * 13.)); }
  float sway = sin(uTime * .23 + sd * 40.), bx = (b - .5) * 1.1; vec3 L = vec3((a - .5) * .7, hi.y - .42 - .2 * b, lo.z * .55), v = L - h; float at = 1. / (.35 + dot(v, v)), df = .30 + .85 * max(0., dot(n, normalize(v))); vec3 col = k * (lampc * 1.55 * at * df * lit + vec3(.085, .095, .11) * (1. - .6 * uNight) * (.5 + .7 * smoothstep(lo.z, 0., h.z)));
  { float tb = (L.z - p.z) / d.z; vec2 f = (p + d * tb).xy - L.xy; if (tb < t) { float sh = step(abs(f.x), .13 + .10 * clamp(-f.y / .16, 0., 1.) - .0) * step(abs(f.y + .02), .09); col = mix(col, lampc * 2.6, sh * lit); col = mix(col, wood, sh * (1. - lit) * .7); col = mix(col, vec3(.02), step(abs(f.x), .008) * step(.07, f.y)); col += lampc * .32 * lit * smoothstep(.55, 0., length(f)); } }
  { float tb = (lo.z * .72) / d.z; vec2 f = (p + d * tb).xy; if (tb < t) { float tab = step(abs(f.x - bx), .42) * step(abs(f.y - lo.y - .52), .02) + step(abs(abs(f.x - bx) - .36), .02) * step(f.y - lo.y, .52); float plant = step(length((f - vec2(bx + .2, lo.y + .68)) * vec2(1., .8)), .11 + .03 * sin(f.x * 60.)); col = mix(col, wood * (.35 + lit), clamp(tab, 0., 1.)); col = mix(col, vec3(.05, .10, .03) * (.4 + 1.2 * lit), plant * step(.4, a)); } }
  if (lit > .1 && c > .35) { float cy = fract(uTime * (.012 + .01 * a) + sd * 7.), on = step(cy, .26), px = mix(lo.x - .3, hi.x + .3, cy / .26), tb = lo.z * .4 / d.z; vec2 f = (p + d * tb).xy - vec2(px, lo.y); if (on > .5 && tb < t) { float bob = .02 * sin(uTime * 5.); float body = smoothstep(.17, .13, abs(f.x) * (1. + .5 * smoothstep(.6, 1.0, f.y))) * step(f.y, .98 + bob), hd = smoothstep(.115, .095, length((f - vec2(.01, 1.12 + bob)) * vec2(1.15, 1.))); col = mix(col, vec3(.035, .025, .03) * (1. + lit), clamp(body + hd, 0., 1.) * .92); } }
  /* curtains hang just behind the glass */
  vec2 g = (p + d * min(.07 / -d.z, .5)).xy; float open = kind == 2 ? 0. : (b < .16 && lit > .3 ? .98 : .22 + .20 * a), gx = abs(g.x) / hs.x, wv = sin(g.x * 62. + 3. * sin(g.y * 5. + sd * 9.)) * .5 + .5, hang = 1. - open * (1. - .32 * smoothstep(.2, .75, g.y / H) * step(.4, c)); cloth = kind == 1 ? 0. : smoothstep(hang - .02, hang + .02, gx) * step(.12, a); float net = kind == 0 && c < .4 ? step(g.y, H * .52) * .55 : 0.;
  vec3 cc3 = b < .3 ? vec3(.46, .13, .10) : b < .5 ? vec3(.52, .45, .33) : b < .7 ? vec3(.16, .27, .25) : vec3(.52, .36, .14); vec3 cur = cc3 * (.55 + .5 * wv) * (vec3(.16, .17, .18) * (1. - .7 * uNight) + lampc * lit * (.50 + .25 * wv)); col = mix(col, vec3(.60, .57, .50) * (.6 + .4 * wv) * (vec3(.20) * (1. - .7 * uNight) + lampc * lit * .55), net); col = mix(col, cur, cloth); if (kind == 3) col = mix(col, vec3(.3), 0.);
  return col; }
void paneAt(inout vec3 c){
  if (int(vSrf.w * 255. + .5) == 6) { vec2 q = vSrf.xy * 8., p = vXt.zw / 50., g = q / p, id = floor(g), f = abs(fract(g) - vec2(.5, .52)), w = v3fw / p; vec2 k = clamp(.5 - (f - vec2(.27, .29)) / max(w, vec2(1e-4)), 0., 1.); float far = smoothstep(.5, 1.6, max(w.x, w.y)), m = mix(k.x * k.y, .31, far) * step(.0, q.y), h = h2(id + floor(vXt.y + .5) * .13), on = step(h, .55) * uNight * smoothstep(.0, .1, 14.5 * .0 + 1. - step(9.4 + 4.4 * h2(id + 3.7), mod(uHour + 12., 24.))); on = mix(on, .34 * uNight * (1. - step(12.5, mod(uHour + 12., 24.))), far); vec2 b = abs(fract(g * vec2(2., 3.) / vec2(1.)) - .5); c = mix(c, vec3(.055, .06, .066), m * (1. - on)); v3Em = vec3(.80, .46, .18) * (.55 + .6 * h2(id + 9.)) * m * on; v3Pane = m * .55; return; }
  int code = int(vSrf.w * 255. + .5), pat = code % 16, kind = code / 16; vec2 q = vSrf.xy * 8., hs = vXt.zw / 100.; float chance = floor(vHs * 512. + .5) / 512., sd = floor(vXt.y + .5) / 255. + chance * 3.1, edge, b = bars(q, hs, pat, edge); vec3 N = normalize(vWn), T = normalize(vec3(N.z, 0., -N.x)), rd = normalize(vWp - cameraPosition); vec3 r = vec3(dot(rd, T), rd.y, dot(rd, N));
  float hn = mod(uHour + 12., 24.), bed = kind == 1 ? 9.6 : 9.2 + 4.6 * h2(vec2(sd, 5.)), on = h2(vec2(sd, 6. + floor(hn / 1.7 + chance))) < (kind == 1 ? .95 : kind == 2 ? 1. : .60) ? 1. : 0., lit = uNight * on * smoothstep(bed + .05, bed - .02, hn < 6. ? hn + 0. : hn); lit = max(lit, uNight * step(h2(vec2(sd, 8.)), .06));
  if (kind >= 1) lit = max(lit, .22 * (1. - uNight));
  float cloth = 0., far = smoothstep(26., 52., distance(cameraPosition, vWp)); vec3 col = far < .99 ? roomAt(q, hs, r, sd, kind, lit, cloth) : vec3(0.); vec3 mean = mix(vec3(.030, .034, .040), vec3(.62, .36, .15) * (.6 + .6 * h2(vec2(sd, 9.))), lit); col = mix(col, mean, far);
  col *= .55 + .45 * smoothstep(.0, .16, edge); v3Pane = 1. - b; v3Em = col * v3Pane; c *= b; }
`;
const FC = `if (int(vSrf.z + .5) != ${PANE}) v3Dry = vXt.z / 255.; vec2 s0q = dFdx(vSrf.xy) / 8., s1q = dFdy(vSrf.xy) / 8.; v3fw = fwidth(vSrf.xy) * 8.; if (vWp.y > vCutY) discard; if (vXt.x < .995 && ign(gl_FragCoord.xy) > vXt.x) discard; if (int(vSrf.z + .5) == ${PANE}) paneAt(diffuseColor.rgb); else if (int(vSrf.z + .5) == ${SIGN}) { vec4 sg = textureGrad(tSign, vSrf.xy / 8., s0q, s1q); int tn = int(vSrf.w * 255. + .5); diffuseColor.rgb = mix(diffuseColor.rgb, tn == 0 ? vec3(.62, .40, .10) : tn == 1 ? vec3(.72, .66, .50) : tn == 2 ? vec3(.045, .035, .03) : diffuseColor.rgb * .35, sg.r * (tn == 3 ? .55 : 1.)); v3Em = diffuseColor.rgb * uNight * (.10 + .75 * sg.r); }`;
const FA = `if (v3Pane > .01) { v3N = normalize(normalize(vWn) + vec3(sin(vWp.x * 1.7 + vWp.y * 2.3 + vHs * 9.), sin(vWp.y * 1.9 + vWp.z * 1.3), sin(vWp.z * 1.7 + vWp.y * 1.1 + vHs * 7.)) * .014 * v3Pane); v3Sp = mix(v3Sp, 1., v3Pane); v3Sh = mix(v3Sh, 160., v3Pane); v3Rf = mix(v3Rf, .85, v3Pane); v3Mt = 0.; }`;
CT.mat = (lv) => V.detail.mat('city', { uniforms: { uLv: { value: lv } }, vDecl: VD + ' varying float vHs;', vBegin: VB9, fDecl: GLSL_HOLE, fDecl2: FD, fColor: FC + HOLE_CUT, fAfter: FA, fLight: 'outgoingLight += v3Em + diffuseColor.rgb * vec3(1., .58, .28) * uNight * uOut * (1. - v3Pane) * (.30 * exp(-max(vUp, 0.) / 1.3) + .09 * exp(-max(vUp, 0.) / 5.)) * (.75 + .25 * sin(vWp.x * .9 + sin(vWp.z * .7) * 2.)) + diffuseColor.rgb * uSunCol * vec3(1., .92, .80) * uBounce * (1. - uNight) * uOut * (1. - v3Pane) * (.75 - .45 * v3N.y) * (1. - .45 * smoothstep(0., 9., vUp));' });
}
