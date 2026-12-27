/* ============================================================
   STREET THINGS, the engine: lamps, benches, stalls, signs, goods. Hundreds stand in view, so none of them is a mesh of its own: every shape is laid
   into one of a few big pages (BatchedMesh) and a whole street of furniture is drawn in one or two calls, at three levels of detail.
     ST.kind(id, 'w d h flags', { ...options }, (k, o) => ...)     a kind the map can place like any other (71-map.js putRow -> V.poolBuild)
         flags: round | free (no body) | wall (its back is at z = 0, it hangs on or leans against a wall) | span (w can be any length) | face
         options: n (how many hands made it: seeded shapes), v (how many versions, row.v), lamp [height, colour, reach], parts (o) => moving parts,
                  use {...} (V.USE), named (the row's name is written on it), bend (how far from true, .012), age (weather, .5), see (how far off it is drawn, x), foot
         k is an SKit: k.l is the level of detail (0 near, 1 street, 2 far). Small pieces go by themselves at 1 and 2.
     V.streetAdd(kind, { x, y, z, ry, rx, s, v, w, name, id }) -> { show(on), move(at), drop() }    in world units, for houses, bridges and rooms: no map row needed
     V.street.K[id]    the list, with sizes                      V.make(id) still gives a plain kit of the same thing (for rooms, hands and pictures)
   ============================================================ */
{
const ST = V.street = { K: {}, live: [], shapes: new Map(), pages: [], jobs: [], made: 0 };
const h32 = (t) => { let h = 2166136261; t = String(t); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h ^ (h >>> 13)) >>> 0; };
/* what a piece is made of: [its surface in KIT's pictures (21-detail.js), how strongly it shows, how much more it shines than that surface] */
const STUFF = ST.stuff = { wood: ['timber', .9, 0], paint: ['paint', .5, .08], enamel: ['smooth', .6, .34], iron: ['iron', .55, .1], brass: ['brass', .8, .2], stone: ['stone', .9, 0], clay: ['terracotta', .9, 0], glaze: ['smooth', .6, .42], cloth: ['cloth', .7, 0], straw: ['basket', .8, 0], glass: ['smooth', .3, .5], food: ['smooth', .8, .12], wet: ['smooth', .4, .75], leaf: ['none', 1, 0], paper: ['plain', 1, 0], snow: ['plain', 1, 0] };
const _v = new THREE.Vector3(), _M = new THREE.Matrix4(), _C = new THREE.Color(), _D = new THREE.Color('#6d6656'), _F = new THREE.Frustum(), _B = new THREE.Sphere();

/** The round stone every lump starts from, by fineness (corners shared), made once. */
const ICO = [], ico = (d) => { if (ICO[d]) return ICO[d]; const g = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = THREE.mergeVertices(g); return ICO[d] = { p: Array.from(m.getAttribute('position').array), i: Array.from(m.index.array) }; };
/* ---------- the kit, taught what a street needs ---------- */
class SKit extends V.Kit {
  constructor(seed, l) { super(seed); this.l = l || 0; this.vary = .035; this.shade = .14; this.WV = []; this.FN = []; this.CR = []; this.stuff = 'wood'; this.min = [0, .05, .17][this.l]; this.wv = null; }
  /** Everything in fn is made of this stuff. */
  as(m, fn) { const w = this.stuff; this.stuff = m; fn(this); this.stuff = w; return this; }
  /** Only at the levels of detail from a to b. */
  at(a, b, fn) { if (this.l >= a && this.l <= b) fn(this); return this; }
  near(fn) { return this.at(0, 0, fn); }
  raw(pos, nor, idx, c, o) {
    o = o || {}; if (this.min && !o.keep) { let a = 1e9, b = 1e9, d = 1e9, e = -1e9, f = -1e9, g = -1e9; for (let i = 0; i < pos.length; i += 3) { a = Math.min(a, pos[i]); e = Math.max(e, pos[i]); b = Math.min(b, pos[i + 1]); f = Math.max(f, pos[i + 1]); d = Math.min(d, pos[i + 2]); g = Math.max(g, pos[i + 2]); } if (Math.hypot(e - a, f - b, g - d) * (o.s || 1) * Math.max(o.sx || 1, o.sy || 1, o.sz || 1) < this.min) { this.R(); return this; } }
    const S = STUFF[o.m || this.stuff] || STUFF.wood, st = this.P.length, n = pos.length / 3, ho = this._how, tube = o._tube || o._ring; if (S[0] === 'cloth' && !tube) this._how = 'cloth'; super.raw(pos, nor, idx, c, Object.assign({}, o, { surf: o.surf || S[0], rough: o.rough == null ? S[1] : o.rough })); this._how = ho;
    const w = this.wv; for (let i = 0; i < n; i++) { this.FN.push(o.gloss == null ? S[2] : o.gloss, 0, 0, o.dry ? 1 : 0); if (w) { const k = clamp(w.top == null ? 1 : (w.top - this.P[st + i * 3 + 1]) / (w.len || 1), 0, 1), e = w.pow ? Math.pow(k, w.pow) : k; this.WV.push(w.d[0] * e, w.d[1] * e, w.d[2] * e, w.ph || 0); } else this.WV.push(0, 0, 0, 0); this.CR.push(w && w.keep ? 1 : 0); }
    return this;
  }
  /** Everything in fn hangs from height top and moves in the wind: d = how far its foot goes [x, y, z] (at most .5), len = from top to foot, ph = its own beat 0..1. */
  sway(o, fn) { const w = this.wv; this.wv = o; fn(this); this.wv = w; return this; }
  /** Everything in fn is bent round an upright drum of radius r: x runs along its face, z stands off it. */
  curl(r, fn) { const w = this.m, st = this.P.length; this.m = new THREE.Matrix4(); this.bent = 1; fn(this); this.bent = 0; this.m = w; const nm = new THREE.Matrix3().getNormalMatrix(w); for (let i = st; i < this.P.length; i += 3) { const a = this.P[i] / r, s = Math.sin(a), c = Math.cos(a), R = r + this.P[i + 2], x = this.N[i], z = this.N[i + 2]; _v.set(s * R, this.P[i + 1], c * R).applyMatrix4(w); this.P[i] = _v.x; this.P[i + 1] = _v.y; this.P[i + 2] = _v.z; _v.set(x * c + z * s, this.N[i + 1], z * c - x * s).applyMatrix3(nm).normalize(); this.N[i] = _v.x; this.N[i + 1] = _v.y; this.N[i + 2] = _v.z; } return this; }
  /* shapes with fewer corners the further off they are seen */
  box(w, h, d, c, o) { o = o || {}; if (this.l > 1 && !o.soft) return this.brick(w, h, d, c, o); return super.box(w, h, d, c, Object.assign({ lite: 1, r: Math.min(.014, Math.min(w, h, d) * .22) }, o)); }
  brick(w, h, d, c, o) { if (!this.bent || w < .07 || o && o.rz) return super.brick(w, h, d, c, o); const n = Math.min(8, Math.ceil(w / .06)), x = o && o.x || 0; for (let i = 0; i < n; i++) super.brick(w / n, h, d, c, Object.assign({}, o, { x: x + ((i + .5) / n - .5) * w, vary: 0 })); return this; }
  turn(pts, c, o) { o = Object.assign({}, o); if (o.seg === 4) return super.turn(pts, c, o); let R = 0; for (const p of pts) if (p[0] > R) R = p[0]; o.seg = Math.max(5, Math.round(Math.min(o.seg || 14, 6 + R * (o.s || 1) * 110) * [1, .62, .42][this.l])); return super.turn(pts, c, o); }
  cyl(r0, r1, h, c, o) { return super.cyl(r0, r1, h, c, Object.assign({ r: Math.min(.01, h * .3) }, o)); }
  ball(r, c, o) { o = Object.assign({}, o); const q = r * (o.s || 1); o.seg = Math.max(q < .02 ? 4 : 5, Math.round(Math.min(o.seg || 11, 4 + q * 110) * [1, .6, .5][this.l])); o.rows = Math.max(3, Math.round(Math.min(o.rows || 8, 3 + q * 70) * [1, .6, .5][this.l])); return super.ball(r, c, o); }
  lump(r, c, o) { o = Object.assign({ det: 2 }, o); o.det = Math.max(0, Math.min(o.det, 2 - this.l + (o.det > 2 ? 1 : 0))); if (o.facet) return super.lump(r, c, o); const B = ico(o.det), n = B.p.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), s = this.R() * 90, a = o.lump == null ? .25 : o.lump, I = B.i;
    for (let i = 0; i < n * 3; i += 3) { const x = B.p[i], y = B.p[i + 1], z = B.p[i + 2], k = r * (1 + (fbm(x * 1.7 + s, y * 1.7 + z * 1.9 + s, 3) - .5) * 2 * a); P[i] = x * k; P[i + 1] = y * k * (o.flat && y < 0 ? 1 - o.flat : 1); P[i + 2] = z * k; }
    for (let i = 0; i < I.length; i += 3) { const A = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3, ux = P[b] - P[A], uy = P[b + 1] - P[A + 1], uz = P[b + 2] - P[A + 2], vx = P[d] - P[A], vy = P[d + 1] - P[A + 1], vz = P[d + 2] - P[A + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [A, b, d]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } }
    for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return this.raw(P, N, I, c, o); }
  tube(pts, rad, c, o) { o = Object.assign({}, o); const s = [1, .7, .5][this.l], fat = Array.isArray(rad) ? Math.max(...rad) : rad; if (fat < .012) o.seg = Math.min(o.seg || 7, fat < .006 ? 3 : 5); o.seg = Math.max(3, Math.round((o.seg || 7) * s)); if (this.l && pts.length > 4) { const n = Math.max(3, Math.round(pts.length * s)), P = [], Q = Array.isArray(rad) ? [] : rad; for (let i = 0; i < n; i++) { const j = Math.round(i * (pts.length - 1) / (n - 1)); P.push(pts[j]); if (Array.isArray(rad)) Q.push(rad[j]); } pts = P; rad = Q; } return super.tube(pts, rad, c, o); }
  slab(pts, d, c, o) { return super.slab(pts, d, c, Object.assign({ bevel: this.l ? 0 : Math.min(.008, d * .2) }, o)); }
  /** A square bar from a to b, w wide and d deep. */
  beam(a, b, w, d, c, o) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z); return this.group({ x: a[0], y: a[1], z: a[2], rx: Math.atan2(z, y), rz: -Math.asin(clamp(x / l, -1, 1)) }, () => this.box(w, l, d, c, o)); }
  rod(a, b, r, c, o) { return this.tube([a, b], r, c, Object.assign({ seg: 6 }, o)); }
  /** A ring lying flat (o.rx = 90 degrees stands it up). */
  ring(R, r, c, o) { o = o || {}; const f = [1, .6, .42][this.l], g = new THREE.TorusGeometry(R, r, Math.max(4, Math.round((o.rs || 6) * f)), Math.max(7, Math.round((o.seg || 22) * f)), o.arc || TAU); if (!o.up) g.rotateX(Math.PI / 2); return this.geo(g, c, o); }
  /** A scroll of flat iron in x, y: from the wall at 0,0 along to (l, 0) with a curl at each end. dir -1 curls downward. */
  scroll(l, r, c, o) { o = o || {}; const q = o.dir || 1, P = [], N = 9, t = o.t || .011; for (let i = N; i >= 1; i--) { const a = i / N * 4.4, e = r * (1 - i / N * .72); P.push([r * .2 + Math.sin(a) * e * .9, q * (r - Math.cos(a) * e), 0]); } P.push([r * .5, 0, 0], [l * .5, -q * r * (o.belly == null ? .3 : o.belly), 0], [l - r * .6, 0, 0]); for (let i = 1; i <= N; i++) { const a = i / N * 4.4, e = r * .8 * (1 - i / N * .72); P.push([l - r * .3 - Math.sin(-a) * e * .9 * 1, q * (r * .8 - Math.cos(a) * e), 0]); } return this.tube(P, t, c, Object.assign({ seg: 5 }, o)); }
  /** Cloth over f(u, v) -> [x, y, z], nu by nv; c one colour or stripes across u. */
  cloth(nu, nv, f, c, o) { const s = [1, .6, .4][this.l], q = Array.isArray(c) ? c : [c]; nv = Math.max(1, Math.round(nv * s)); const per = Math.max(1, Math.round(nu * s / q.length / (o && o.rep || 1))), bands = Math.max(1, (o && o.rep || 1) * q.length); return this.as('cloth', () => { for (let b = 0; b < (q.length > 1 ? bands : 1); b++) { const n = q.length > 1 ? per : Math.max(1, Math.round(nu * s)), u0 = q.length > 1 ? b / bands : 0, u1 = q.length > 1 ? (b + 1) / bands : 1; this.sheet(Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => f(lerp(u0, u1, i / n), j / nv))), q[b % q.length], Object.assign({ vary: .02, shade: .1, along: 0 }, o)); } }); }
  /** Snow that comes with the winter: a soft pillow lying flush in the top (cx, cz, w by d at height y) and swelling out of it as the snow falls. round: 1 for round tops. */
  cap(x, y, z, w, d, h, o) { o = o || {}; const n = this.l > 1 ? 2 : 4, P = [], N = [], I = [], W = this.wv; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { let u = i / n * 2 - 1, v = j / n * 2 - 1; if (o.round) { const m = Math.max(Math.abs(u), Math.abs(v)), l = Math.hypot(u, v) || 1; u *= m / l; v *= m / l; } P.push(u * w / 2, 0, v * d / 2); N.push(u * .7, 1, v * .7); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } const at = this.WV.length; this.wv = null; this.raw(P, N, I, '#e9f0fb', Object.assign({ x, y: y - .012, z, m: 'snow', keep: 1, vary: 0, shade: 0 }, o)); this.wv = W; for (let i = 0; i < P.length / 3; i++) { const u = P[i * 3] / (w / 2 || 1), v = P[i * 3 + 2] / (d / 2 || 1), e = o.round ? Math.hypot(u, v) : Math.max(Math.abs(u), Math.abs(v)); this.WV[at + i * 4 + 1] = .014 + h * (1 - Math.pow(Math.min(1, e), 4) * .82) * (.85 + .3 * noise(P[i * 3] * 5 + x * 3, P[i * 3 + 2] * 5 + z)); this.WV[at + i * 4 + 3] = 1; } return this; }
  /** Painted lettering, h high, its foot at y, facing +z: broad down strokes, narrow cross strokes, two triangles a stroke. */
  words(t, h, c, o) {
    if (!V.words || this.l > 1) return this; const P = [], N = [], I = [], X = [[0, 0, 0]], b = h * (o && o.bold || 1), F = { R: () => this.R(), group(q, fn) { const a = X[X.length - 1]; q = q || {}; X.push([a[0] + (q.x || 0), a[1] + (q.y || 0), a[2] + (q.rz || 0) * .5]); fn(F); X.pop(); }, tube(p) { const [x, y, z] = X[X.length - 1], cs = Math.cos(z), sn = Math.sin(z); for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, w = b * lerp(.055, .1, Math.abs(dy) / L), e = b * .045, ex = dx / L * e, ey = dy / L * e, nx = -dy / L * w, ny = dx / L * w, k = P.length / 3, z0 = .003 + i % 2 * .0004; for (const [a, d] of [[u[0] - ex + nx, u[1] - ey + ny], [u[0] - ex - nx, u[1] - ey - ny], [v[0] + ex - nx, v[1] + ey - ny], [v[0] + ex + nx, v[1] + ey + ny]]) { P.push(x + a * cs - d * sn, y + a * sn + d * cs, z0); N.push(0, 0, 1); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); } } };
    V.words(F, String(t).toUpperCase(), h, c, {}); return P.length ? this.raw(P, N, I, c, Object.assign({ vary: 0, shade: 0, m: 'paper', keep: 1 }, o)) : this;
  }
  /** Bend, weather, and the soft dark in corners; then the packed shape. slices() is the same work in small bites. */
  done(q) { this.pour(); const it = this.slices(q); for (;;) { const s = it.next(); if (s.done) return s.value; } }
  *slices(q) {
    const P = this.P, n = P.length / 3; if (!n) return null; const s = h32(q.key || 'x') % 977, R = rng('bend' + s), b = q.bend == null ? .012 : q.bend, lx = (R() - .5) * 2 * b, lz = (R() - .5) * 1.2 * b;
    if (b) for (let i = 0; i < P.length; i += 3) { if (i % 9000 === 8997) yield 0; const y = Math.max(0, P[i + 1]), e = b * .7 * Math.min(1, y * 2); P[i] += lx * y + (noise(y * 1.7 + s, 3.1) - .5) * 2 * e; P[i + 2] += lz * y + (noise(y * 1.4 + s, 9.7) - .5) * 2 * e; }
    const A = q.age == null ? .5 : q.age, C = this.C, N = this.N; for (let i = 0; i < n; i++) { if (i % 1200 === 1199) yield 0; if (this.G[i] > .2 || this.WV[i * 4 + 3] === 1) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], w = fbm(x * 3.1 + s, y * 2.7 + z * 2.3, 3), foot = q.wall ? 0 : Math.max(0, 1 - y / .22) * .34 * A, k = 1 + (w - .5) * .3 * A; for (let c = 0; c < 3; c++) C[i * 3 + c] = lerp(C[i * 3 + c] * k, (c ? c > 1 ? _D.b : _D.g : _D.r) * .5, foot); }
    yield 0; for (let i = 0; i < n; i++) if (this.G[i] < .05 && this.WV[i * 4 + 3] !== 1) { const a = i * 3, g = C[a] * .3 + C[a + 1] * .59 + C[a + 2] * .11; for (let c = 0; c < 3; c++) C[a + c] = lerp(C[a + c], g, .2); }
    yield 0; yield* this.soften(q.ao == null ? .6 : q.ao); void N; yield 0;
    const g = new THREE.BufferGeometry(), u16 = new Uint16Array(n * 4), n8 = new Int8Array(n * 4), w8 = new Int8Array(n * 4), f8 = new Uint8Array(n * 4), lim = (v) => Math.max(-127, Math.min(127, Math.round(v * 127)));
    for (let i = 0; i < n; i++) { if (i % 6000 === 5999) yield 0; for (let c = 0; c < 3; c++) { u16[i * 4 + c] = Math.min(65535, Math.max(0, C[i * 3 + c] * 65535)); n8[i * 4 + c] = lim(N[i * 3 + c]); w8[i * 4 + c] = lim(this.WV[i * 4 + c] * 2); f8[i * 4 + c] = this.FN[i * 4 + c] * 255; } u16[i * 4 + 3] = 65535; w8[i * 4 + 3] = this.WV[i * 4 + 3] === 1 ? 127 : lim(this.WV[i * 4 + 3] * .9); f8[i * 4 + 3] = clamp(this.FN[i * 4 + 3], 0, 1) * 255; }
    yield 0; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(n8, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(u16, 4, true)); g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(this.G), 1)); g.setAttribute('wave', new THREE.BufferAttribute(w8, 4, true)); g.setAttribute('fin', new THREE.BufferAttribute(f8, 4, true)); yield 0; const S4 = this.S4 || []; while (S4.length < n * 4) S4.push(0, 0, 0, 0); g.setAttribute('srf', new THREE.BufferAttribute(Int16Array.from(S4, v => clamp(v, -32767, 32767)), 4)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); yield 0; g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  /** The soft dark where things meet, and which corners have a roof over them (no snow lies there): looked up once in a coarse grid of what is solid. */
  *soften(amt) {
    const P = this.P, N = this.N, I = this.I, n = P.length / 3, lo = [1e9, 0, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const a = i % 3; if (P[i] < lo[a]) lo[a] = P[i]; if (P[i] > hi[a]) hi[a] = P[i]; } const c = clamp(Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 44, .028, .11), D = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / c) + 3), X = D[0], Y = D[1], on = new Uint8Array(X * Y * D[2]), at = (x, y, z) => { const i = ((x - lo[0]) / c + 1) | 0, j = ((y - lo[1]) / c + 1) | 0, k = ((z - lo[2]) / c + 1) | 0; return i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= D[2] ? -1 : (k * Y + j) * X + i; };
    for (let i = 0; i < I.length; i += 3) { if (i % 900 === 899 || i % 900 === 0 && i) yield 0; if (this.WV[I[i] * 4 + 3] === 1) continue; const a = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3, L = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[a] - P[d], P[a + 1] - P[d + 1], P[a + 2] - P[d + 2]), Math.hypot(P[b] - P[d], P[b + 1] - P[d + 1], P[b + 2] - P[d + 2])), m = Math.min(60, Math.ceil(L / c * 1.3)); for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const p = u / m, q = v / m, r = 1 - p - q, e = at(P[a] * r + P[b] * p + P[d] * q, P[a + 1] * r + P[b + 1] * p + P[d + 1] * q, P[a + 2] * r + P[b + 2] * p + P[d + 2] * q); if (e >= 0) on[e] = 1; } }
    const K = SKit.DIR || (SKit.DIR = Array.from({ length: 12 }, (_, i) => { const y = 1 - (i + .5) / 6, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; })); for (let i = 0; i < n; i++) { if (i % 250 === 249) yield 0; const a = i * 3, x = P[a] + N[a] * c * 1.5, y = P[a + 1] + N[a + 1] * c * 1.5, z = P[a + 2] + N[a + 2] * c * 1.5;
      if (this.G[i] > .3) this.FN[i * 4 + 3] = 1;   // (no snow on a flame or a lit pane)
      if (N[a + 1] > .25 && this.FN[i * 4 + 3] < 1) { let roof = 0; for (let h = c * 2.2; y + h < hi[1] + c; h += c) { const e = at(x, y + h, z); if (e >= 0 && on[e]) { roof = 1; break; } } this.FN[i * 4 + 3] = roof; } if (this.G[i] > .3 || this.WV[i * 4 + 3] === 1 || !amt) continue;
      let s = 0, W = 0; for (const q of K) { const f = q[0] * N[a] + q[1] * N[a + 1] + q[2] * N[a + 2]; if (f < .08) continue; W += f; for (let t = 0, l = c * .7; t < 5; t++, l += c * (1 + t * .5)) { const e = at(x + q[0] * l, y + q[1] * l, z + q[2] * l); if (y + q[1] * l < 0 || e >= 0 && on[e]) { s += f * (1 - t / 6); break; } } } const k = 1 - amt * s / (W || 1); this.C[a] *= k; this.C[a + 1] *= lerp(k, 1, .06); this.C[a + 2] *= lerp(k, 1, .13); }
  }
}
ST.Kit = SKit;

/* ---------- one material for all of it: KIT's surfaces, and what a street needs besides: wind, a shine of its own, snow that swells and knows a roof, light through an awning ---------- */
const V_DECL = 'attribute vec4 wave, fin; varying vec4 vFin; varying float vSnowy;';
const V_BEGIN = `vFin = fin; vSnowy = step(.99, wave.w);
  #ifdef USE_BATCHING
    vec3 wo = batchingMatrix[3].xyz;
  #elif defined(USE_INSTANCING)
    vec3 wo = instanceMatrix[3].xyz;
  #else
    vec3 wo = modelMatrix[3].xyz;
  #endif
  if (vSnowy > .5) transformed += wave.xyz * .5 * uSnow; else if (dot(wave.xyz, wave.xyz) > 1e-6) { float wq = uTime * 1.9 + dot(wo.xz, vec2(1.7, 2.3)) + wave.w * 14.; transformed += wave.xyz * .5 * (sin(wq) * .62 + sin(wq * 2.27 + 1.) * .3) * (.3 + uGust); }`;
const F_AFTER = `v3Sp = max(v3Sp, vFin.x); v3Sh = mix(v3Sh, 46., step(.2, vFin.x)); v3Rf = max(v3Rf, vFin.x * .4);
  if (vSnowy > .5) { if (uSnow < .02) discard; diffuseColor.rgb = mix(vec3(.72, .79, .90), vec3(.93, .955, .99), smoothstep(.25, .8, normalize(vWn).y)) * (.94 + .10 * n1(vWp.xz * .09)) * snowLit(); v3Sp = .1; v3Rf = 0.; v3Mt = 0.; }`;
/* (what lies under an awning is lit through the cloth and off the street) */
const F_LIGHT = 'outgoingLight += diffuseColor.rgb * min(vFin.w, 1.) * step(vGlow, .01) * mix(vec3(.2, .17, .13), vec3(.012), uNight);'
  /* and lamplight comes back up off the paving, so the back of a thing in a lit street is dim, not black */
  + ' if (uLampOn > .004) outgoingLight += diffuseColor.rgb * RECIPROCAL_PI * lampSoft(texture2D(tLampA, (vWp.xz - uLampBox.xy) * uLampBox.zw).rgb) * uLampOn * vec3(.34, .27, .2) * (.75 - .5 * normalize(vWn).y);';
const SNOWS = 'if (sno > .004 && low > .5) {';
const surface = (key) => { const m = V.detail.mat(key, { vDecl: V_DECL, vBegin: V_BEGIN, fDecl: 'varying vec4 vFin; varying float vSnowy;' + V.GLSL_HOLE, fColor: V.HOLE_CUT, fAfter: F_AFTER, fLight: F_LIGHT, glow: '.22 + 2.7 * uNight' }), b = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { b(s, r); if (!s.fragmentShader.includes(SNOWS)) console.warn('[street] the snow line in 21-detail.js has changed'); s.fragmentShader = s.fragmentShader.replace(SNOWS, 'if (sno > .004 && low > .5 && vFin.w < .5) {'); }; return m; };
/** For the pages, for a mesh of its own (a clock's hand, a crane's arm), and a stand-in nobody sees: its shape is what feet, seats and rays meet. */
V.mats.street = surface('street'); V.mats.streetOne = surface('street-one'); V.mats.ghost = new THREE.MeshBasicMaterial({ visible: false });

/* ---------- the list ---------- */
const FLAG = /^(round|free|wall|span|face|any|way|shore|water|over)$/;
ST.kind = (id, size, opt, fn) => {
  if (!fn) { fn = opt; opt = {}; } const t = size.trim().split(/\s+/), [w, d, h] = t.map(Number), f = new Set(t.slice(3)); for (const q of f) if (!FLAG.test(q)) throw Error(id + ': ' + q);
  const K = ST.K[id] = Object.assign({ id, w, d, h, n: 1, cat: 'street' }, opt, { fn, wall: f.has('wall'), span: f.has('span'), body: f.has('round') ? 'round' : f.has('free') || f.has('over') ? 'none' : 'box', on: ['any', 'way', 'shore', 'water'].find(q => f.has(q)) || 'land', face: f.has('face') || f.has('wall') ? 1 : 0, over: f.has('over') }); if (!K.foot) K.foot = K.wall ? [-w / 2, w / 2, 0, d] : [-w / 2, w / 2, -d / 2, d / 2];
  V.MODELS[id] = (k, o) => { const s = make(K, o || {}, k instanceof SKit ? k.l : 0); into(k, s); }; if (K.parts) V.PARTS[id] = K.parts; if (K.use) (V.USE = V.USE || {})[id] = K.use; return K;
};
/** The kinds again after the older files have said theirs: what is made here wins. */
ST.own = () => { for (const K of Object.values(ST.K)) { V.MODELS[K.id] = K.model || (K.model = V.MODELS[K.id]); if (K.parts) V.PARTS[K.id] = K.parts; else delete V.PARTS[K.id]; if (K.use) V.USE[K.id] = Object.assign(V.USE[K.id] || {}, K.use); } };
const wOf = (K, o) => (K.span && o.w ? Math.round(o.w * 10) / 10 : K.w), keyOf = (K, o) => K.id + '|' + (K.v ? ((o.v || 0) % K.v + K.v) % K.v : 0) + '|' + (K.n > 1 ? h32(o.id || o.seed || '') % K.n : 0) + '|' + (K.span ? wOf(K, o) : '') + '|' + (K.named ? o.name || '' : '');
/* A kind's fn only says what it wants: every piece is written down with the place and stuff it had at that moment and made afterwards, a few at a time, so a stall of fruit never stops the picture. */
const HELD = ['m', 'stuff', 'wv', 'shade', 'vary', 'min', 'surf', '_how', '_pane'];
for (const n of ['raw', 'geo', 'box', 'brick', 'turn', 'cyl', 'ball', 'lump', 'tube', 'slab', 'ring', 'scroll', 'cloth', 'cap', 'words', 'curl', 'stones', 'tiles', 'window', 'door', 'thatch']) { const f = SKit.prototype[n]; if (!f) continue; SKit.prototype[n] = function (...a) { if (!this.todo) return f.apply(this, a); const h = HELD.map(q => this[q]); h[0] = this.m.clone(); this.todo.push([f, a, h]); return this; }; }
SKit.prototype.pour = function (ms) { const T = this.todo; if (!T) return true; const was = HELD.map(q => this[q]), t0 = ms ? performance.now() : 0; this.todo = null; let i = this.at0 || 0; for (; i < T.length; i++) { const [f, a, h] = T[i]; HELD.forEach((q, j) => { this[q] = h[j]; }); f.apply(this, a); if (ms && performance.now() - t0 > ms) { i++; break; } } HELD.forEach((q, j) => { this[q] = was[j]; }); if (i < T.length) { this.todo = T; this.at0 = i; return false; } this.at0 = 0; return true; };
const say = (K, o, l) => { const key = keyOf(K, o), k = new SKit(key, l); k.key = key; k.todo = []; K.fn(k, { w: wOf(K, o), d: K.d, h: K.h, v: K.v ? ((o.v || 0) % K.v + K.v) % K.v : 0, n: K.n > 1 ? h32(o.id || o.seed || '') % K.n : 0, name: o.name || '', id: K.id }); return k; };
const make = (K, o, l) => { const k = say(K, o, l); k.pour(); return k; };
ST.make = make;
/** A finished street shape poured into a plain kit (rooms, hands, cards). */
const into = (k, s) => { const base = k.P.length / 3, nm = new THREE.Matrix3().getNormalMatrix(k.m); { const m = k.m.elements, q = nm.elements, P = s.P, N = s.N, C = s.C, kP = k.P, kN = k.N, kC = k.C; for (let i = 0, n = P.length; i < n; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], c = N[i + 2]; kP.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]); const u = q[0] * a + q[3] * b + q[6] * c, v = q[1] * a + q[4] * b + q[7] * c, w = q[2] * a + q[5] * b + q[8] * c, l = 1 / (Math.sqrt(u * u + v * v + w * w) || 1); kN.push(u * l, v * l, w * l); kC.push(C[i], C[i + 1], C[i + 2]); } } for (const g of s.G) k.G.push(g); for (let i = 0; i < s.I.length; i += 3) if (s.WV[s.I[i] * 4 + 3] !== 1) k.I.push(base + s.I[i], base + s.I[i + 1], base + s.I[i + 2]); if (k instanceof SKit) { for (const v of s.WV) k.WV.push(v); for (const v of s.FN) k.FN.push(v); for (const v of s.CR) k.CR.push(v); } else if (k.S4 && s.S4) for (const v of s.S4) k.S4.push(v); };
const geoIn = function* (K, o, l) { const k = say(K, o, l); ST.made++; yield 0; while (!k.pour(1)) yield 0; yield 0; return yield* k.slices({ key: k.key, bend: K.bend, age: K.age, ao: l > 1 ? .35 : K.ao, wall: K.wall }); }, whole = (it) => { for (;;) { const s = it.next(); if (s.done) return s.value; } };
/** A moving part of a street kind, its origin at its hinge: part([x, y, z], { spin, sway, use, frame, name }, k => ...). */
let partsOf = null;   // (while a thing is made a little at a time: the parts it has already)
ST.part = (at, more, fn, q) => { const Z = partsOf, had = Z && Z.pm[Z.pi]; if (Z && !had && Z.pi && performance.now() > Z.until) throw V.PAUSE; const k = had ? null : new SKit('part', 0); if (k) fn(k); const g = had || k.done(Object.assign({ key: 'part', bend: 0, age: .3 }, q)); if (Z) Z.pm[Z.pi++] = g; const m = new THREE.Mesh(g, V.mats.streetOne); m.castShadow = m.receiveShadow = true; return Object.assign({ mesh: m, at }, more); };

/* ---------- pages ---------- */
const VERTS = 150000, INDEX = 420000;
/** Close shapes have pages of their own: when NEAR of them are full, the one nobody has stood near for longest is given back, so a walk through every town never fills the card. */
const NEAR = 7;
function pageFor(nv, ni, near) {
  for (const p of ST.pages) if (p.near === near && p.m.unusedVertexCount >= nv && p.m.unusedIndexCount >= ni) return p;
  if (near && ST.pages.filter(p => p.near).length >= NEAR) { let o = null; for (const p of ST.pages) if (p.near && !p.n && (!o || p.at < o.at)) o = p; if (o) { for (const sh of ST.shapes.values()) if (sh.g[0] && sh.g[0].p === o) { sh.g[0] = undefined; if (sh.want) sh.want[0] = 0; } if (o.m.parent) o.m.parent.remove(o.m); o.m.dispose(); ST.pages.splice(ST.pages.indexOf(o), 1); ST.freed = (ST.freed || 0) + 1; } }
  const m = new THREE.BatchedMesh(512, Math.max(VERTS, nv), Math.max(INDEX, ni), V.mats.street), p = { m, cap: 512, n: 0, near, at: V.t || 0 }; m.name = 'street page ' + ST.pages.length; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.sortObjects = true; ST.pages.push(p); if (V.stage.scene) V.stage.scene.add(m); return p;
}
/** The shape a thing has at level l, made if it must be. */
function shapeAt(sh, l) { return sh.g[l] || whole(shapeIn(sh, l)); }
function* shapeIn(sh, l) { if (sh.g[l]) return sh.g[l]; const g = yield* geoIn(sh.K, sh.o, l); if (sh.g[l]) return sh.g[l]; const p = pageFor(g.getAttribute('position').count, g.index.count, l === 0); sh.g[l] = { p, id: p.m.addGeometry(g), tris: g.index.count / 3 }; if (l === 2) { sh.proxy = g; g.userData.shared = true; } sh.r = Math.max(sh.r || 0, g.boundingSphere.radius + g.boundingSphere.center.length()); return sh.g[l]; }
ST.level = shapeAt; ST.proxyOf = (sh) => (shapeAt(sh, 2), sh.proxy);
function shapeOf(K, o) { const key = keyOf(K, o); let sh = ST.shapes.get(key); if (!sh) { sh = { key, K, o: { v: o.v, w: o.w, id: o.id, seed: o.seed, name: o.name }, g: [], r: 0 }; ST.shapes.set(key, sh); } return sh; }
/** Called by the map for a kind of ours (71-map.js mapBuild): a group with an unseen stand-in and its moving parts; the page draws the rest. */
V.poolBuild = (kind, o, live) => {
  const K = ST.K[kind]; if (!K || ST.off) return null; const sh = shapeOf(K, o), Z = V.slicing && V.slicing.first ? V.slicing : null; if (Z && !sh.g[2]) { const it = sh.mk || (sh.mk = shapeIn(sh, 2)); for (;;) { if (it.next().done) break; if (performance.now() > Z.until) throw V.PAUSE; } sh.mk = null; } shapeAt(sh, 2); if (Z && K.parts) { Z.pm = Z.pm || []; Z.pi = 0; partsOf = Z; } const g = new THREE.Group(), m = new THREE.Mesh(sh.proxy, V.mats.ghost); m.userData.shared = true; m.userData.pool = kind; m.castShadow = m.receiveShadow = false; g.add(m); let parts = null;
  if (K.parts) { try { parts = K.parts(o); } finally { partsOf = null; } if (Z) Z.pm = null; parts = parts.map(p => { const n = p.mesh; n.position.set(...(p.at || [0, 0, 0])); g.add(n); return Object.assign({}, p, { node: n, r0: n.rotation.clone() }); }); }
  ST.live.push({ K, sh, m, g, live, id: o.id, inst: -1, page: null, l: -1, seen: false, mat: null, t: .94 + h32(o.id || kind) % 100 / 800 }); ST.dirty = true; return { g, parts };
};
V.streetHas = (kind) => !!ST.K[kind] && !!ST.K[kind].named;
V.streetAdd = (kind, a) => { const K = ST.K[kind]; if (!K) return null; const r = { K, sh: shapeOf(K, a), m: null, g: null, inst: -1, page: null, l: -1, on: true, mat: new THREE.Matrix4(), t: .94 + h32(a.id || kind + a.x + a.z) % 100 / 800 }, H = { rec: r, move(q) { r.mat.compose(new THREE.Vector3(q.x || 0, q.y || 0, q.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(q.rx || 0, q.ry || 0, q.rz || 0)), new THREE.Vector3(q.s || 1, q.s || 1, q.s || 1)); r.moved = ST.dirty = true; return H; }, show(on) { r.on = !!on; ST.dirty = true; return H; }, drop() { r.gone = true; ST.dirty = true; } }; ST.live.push(r); return H.move(a); };
const off = (r) => { if (r.inst >= 0) { r.page.m.deleteInstance(r.inst); r.page.n--; r.page.at = V.t || 0; r.inst = -1; r.page = null; r.l = -1; } };
/** Things of the garden may be carried, dropped in or shaken: they are followed. */
const follow = () => { for (const r of ST.live) if (r.live && r.mat && r.g.parent) { const a = r.mat.elements, b = r.m.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-4) { r.mat.copy(r.m.matrixWorld); r.moved = ST.dirty = true; break; } } };
const _p = new THREE.Vector3();
/** Two things fixed to one spot of a wall: the name of the street hangs under the lamp, and a second name under the first. */
let lowRows = null, low = null; const under = (id) => { const rows = V.map6 && V.map6.rows; if (!rows || !id) return 0; if (rows !== lowRows) { lowRows = rows; low = new Map(); const at = new Map(), on = rows.filter(q => q.kind === 'wall-lamp' || q.kind === 'street-name'); for (const q of on.sort((a, b) => (a.kind === 'street-name') - (b.kind === 'street-name'))) { const k = Math.round(q.x * 5) + ',' + Math.round(q.y * 5), d = at.get(k); if (d) low.set(q.id, d); at.set(k, (d || 0) + (q.kind === 'wall-lamp' ? .40 : .235)); } } return low.get(id) || 0; };
/** Who is drawn, and how finely: by how large it stands in the picture. */
ST.refresh = () => {
  const cam = V.stage.camera, f = U.uFocus.value, q = V.gfx && V.gfx.at, k0 = q === 'low' ? .45 : q === 'medium' ? .75 : q === 'ultra' ? 1.35 : 1, L = ST.live; let w = 0;
  for (let i = 0; i < L.length; i++) {
    const r = L[i]; if (r.g) { if (r.g.parent) r.seen = true; else if (r.seen || (r.age = (r.age || 0) + 1) > 400) { off(r); continue; } else { L[w++] = r; continue; } } if (r.gone) { off(r); continue; } L[w++] = r; if (r.g && !r.mat) { r.g.updateMatrixWorld(true); r.mat = r.m.matrixWorld.clone(); if (r.K.id === 'street-name' && !r.live) r.mat.elements[13] -= under(r.id); }
    const e = r.mat.elements, d = _p.set(e[12], e[13] + r.K.h * .5, e[14]).distanceTo(cam.position), big = clamp(Math.sqrt(Math.max(r.K.h, r.K.w) / 1.4), .62, 1.5), far = r.g ? 1e9 : (34 + V.stage.cam.dist * 1.25) * big * (r.K.see || 1), here = r.g ? r.g.visible : r.on !== false && Math.hypot(e[12] - f.x, e[14] - f.z) < far * (r.inst < 0 ? 1 : 1.08); if (!here) { off(r); continue; }
    const a = 17 * k0 * big, b = 40 * k0 * big, h = r.l < 0 ? 1 : 1.12; let l = ST.force != null ? ST.force : d > b * (r.l < 2 ? h : 1 / h) ? 2 : d > a * (r.l < 1 ? h : 1 / h) ? 1 : 0; if (!r.sh.g[l]) { if (!r.sh.want) { r.sh.want = [0, 0, 0]; } if (!r.sh.want[l]) { r.sh.want[l] = 1; ST.jobs.push({ sh: r.sh, l, d }); } l = (l ? [1, 2, 0] : [1, 0, 2]).find(n => r.sh.g[n]); if (l == null) continue; }
    const s = r.sh.g[l]; if (r.inst >= 0 && r.page !== s.p) off(r); if (r.inst < 0) { const P = s.p; if (P.n >= P.cap) { P.cap *= 2; P.m.setInstanceCount(P.cap); } r.inst = P.m.addInstance(s.id); r.page = P; P.n++; P.m.setMatrixAt(r.inst, r.mat); P.m.setColorAt(r.inst, _C.setRGB(r.t, r.t, r.t)); r.l = l; r.moved = false; } else { if (r.l !== l) { r.page.m.setGeometryIdAt(r.inst, s.id); r.l = l; } if (r.moved) { r.page.m.setMatrixAt(r.inst, r.mat); r.moved = false; } }
  } L.length = w; for (const p of ST.pages) p.m.visible = p.n > 0; ST.dirty = false;
};
/** A few milliseconds a frame of shapes still to be made, the nearest first. */
let job = null;
ST.work = (ms) => { if (!job && !ST.jobs.length) return; ms = V.mayTake('street', ms); if (!ms) return; const t0 = performance.now(); while (performance.now() - t0 < ms) { if (!job) { if (!ST.jobs.length) break; if (ST.jobs.length > 1) ST.jobs.sort((a, b) => a.d - b.d); const j = ST.jobs.shift(); job = { j, it: shapeIn(j.sh, j.l) }; } try { if (job.it.next().done) { job = null; ST.dirty = true; } } catch (e) { console.warn('[street] ' + job.j.sh.key, e); job = null; } } V.took(t0); };
/* the light each lamp throws on the ground: the list 80-air.js made knows lamps by their name alone */
const lampsOwn = () => { const rows = V.map6 && V.map6.rows, L = V.lamps; if (!rows || !L || ST.lit === rows) return; ST.lit = rows; const mine = rows.filter(q => ST.K[q.kind]), soon = new Set(); for (const q of mine) { const sh = shapeOf(ST.K[q.kind], q); if (!sh.g[2] && !soon.has(sh)) { soon.add(sh); ST.jobs.push({ sh, l: 2, d: 30 }); } } const at = new Set(mine.map(q => q.x.toFixed(2) + ',' + q.y.toFixed(2))); for (let i = L.length - 1; i >= 0; i--) if (!L[i].floor && at.has(L[i].x.toFixed(2) + ',' + L[i].y.toFixed(2))) L.splice(i, 1); for (const q of mine) { const K = ST.K[q.kind]; if (!K.lamp || q.floor) continue; const a = -(q.turn || 0) * Math.PI / 180, z = K.lamp[3] || 0, n = V.lamp(q.x + Math.sin(a) * z, q.y + Math.cos(a) * z / ZS, K.lamp[0], K.lamp[1], K.lamp[2]); if (K.lamp[4]) n.k = K.lamp[4]; } };
const _was = new THREE.Vector3(1e9, 0, 0); let next = 0;
V.parts.push({ name: 'street', build() { ST.own(); for (const p of ST.pages) p.m.dispose(); ST.pages.length = 0; ST.shapes.clear(); ST.jobs.length = 0; job = null; ST.live = ST.live.filter(r => !r.g); for (const r of ST.live) { r.inst = -1; r.page = null; r.l = -1; r.sh = shapeOf(r.K, r.sh.o); } ST.lit = null; ST.dirty = true; }, frame(dt, t) { lampsOwn(); follow(); ST.work(V.playing ? 3 : 14); const c = V.stage.camera.position; if (ST.dirty || t > next || _was.distanceToSquared(c) > .4) { next = t + .35; _was.copy(c); ST.refresh(); } } });
/** What is drawn now, for the curious. */
ST.count = () => { let n = 0, tris = 0; for (const r of ST.live) if (r.inst >= 0) { n++; tris += r.sh.g[r.l].tris; } return { things: ST.live.length, drawn: n, tris, pages: ST.pages.length, shapes: ST.shapes.size, jobs: ST.jobs.length, verts: ST.pages.map(p => p.m._nextVertexStart) }; };
}
