/* ============================================================
   THE MODEL KIT. Everything solid in the vale is built from a few soft shapes and becomes ONE mesh with colours in its corners,
   so a whole cottage is a single draw. Colours are plain hex; the kit shades each piece a little (darker at the foot, a touch of
   variation) so nothing looks flat.
     const k = new Kit('seed'); k.box(...); k.group({x,y,z,ry}, () => {...}); const geo = k.build();
   y is up, -z is away from the camera (north), +z is toward it. Units: 1 = one cell across.
   ============================================================ */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _n3 = new THREE.Matrix3(), _w = new THREE.Vector3();
class Kit {
  constructor(seed) { this.P = []; this.N = []; this.C = []; this.G = []; this.I = []; this.R = rng(seed || 'kit'); this.m = new THREE.Matrix4(); this.stack = []; this.glow = 0; this.foot = 0; this.shade = .24; this.vary = .05; }
  /** Everything made inside fn is moved, turned (radians) and scaled by o {x,y,z,rx,ry,rz,s,sx,sy,sz}. */
  group(o, fn) { this.stack.push(this.m.clone()); this.m.multiply(this._mat(o)); fn(this); this.m = this.stack.pop(); return this; }
  _mat(o) { const s = o.s || 1; return new THREE.Matrix4().compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set((o.sx || 1) * s, (o.sy || 1) * s, (o.sz || 1) * s)); }
  /** Any arrays of corners (pos, nor, idx) in colour c. o also takes x,y,z,rx,ry,rz,s and glow (0..1, lit after dark), flat, vary. */
  raw(pos, nor, idx, c, o) {
    o = o || {}; const base = this.P.length / 3; _m.copy(this.m).multiply(this._mat(o)); _n3.getNormalMatrix(_m); const col = _c.set(c), v = 1 + (this.R() - .5) * 2 * (o.vary == null ? this.vary : o.vary), r = col.r * v, g = col.g * v, b = col.b * v, glow = o.glow || 0; let lo = 1e9, hi = -1e9;
    const st = this.P.length; for (let i = 0; i < pos.length; i += 3) { _w.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(_m); this.P.push(_w.x, _w.y, _w.z); if (_w.y < lo) lo = _w.y; if (_w.y > hi) hi = _w.y; _w.set(nor[i], nor[i + 1], nor[i + 2]).applyMatrix3(_n3).normalize(); this.N.push(_w.x, _w.y, _w.z); }
    const sh = o.shade == null ? this.shade : o.shade, top = o.top ? _c.set(o.top).clone() : null; for (let i = st; i < this.P.length; i += 3) { const t = hi > lo ? (this.P[i + 1] - lo) / (hi - lo) : 1, k = 1 - sh * (1 - t) * (1 - t); if (top) this.C.push(lerp(r, top.r, t) * k, lerp(g, top.g, t) * k, lerp(b, top.b, t) * k); else this.C.push(r * k, g * k, b * k); this.G.push(glow); }
    const flip = _m.determinant() < 0; for (let i = 0; i < idx.length; i += 3) flip ? this.I.push(base + idx[i], base + idx[i + 2], base + idx[i + 1]) : this.I.push(base + idx[i], base + idx[i + 1], base + idx[i + 2]); return this;
  }
  geo(g, c, o) { const p = g.getAttribute('position').array, n = g.getAttribute('normal').array, ix = g.index ? g.index.array : Array.from({ length: p.length / 3 }, (_, i) => i); return this.raw(p, n, ix, c, o); }
  /** A soft-edged block standing on y (its foot), centred on x, z. r = edge roundness. */
  box(w, h, d, c, o) {
    o = o || {}; const r = Math.min(o.r == null ? Math.min(w, h, d) * .16 : o.r, w / 2, h / 2, d / 2), P = [], N = [], I = [], f = [[0, 1, 2, 1], [0, 1, 2, -1], [2, 1, 0, 1], [2, 1, 0, -1], [0, 2, 1, 1], [0, 2, 1, -1]], S = [w / 2, h / 2, d / 2];
    for (const [a, b, n, sg] of f) { const base = P.length / 3; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = [0, 0, 0], q = (k, t) => [-S[k], -S[k] + r, S[k] - r, S[k]][t]; v[a] = q(a, i); v[b] = q(b, j); v[n] = sg * S[n]; const inn = v.map((x, k) => clamp(x, -S[k] + r, S[k] - r)), e = v.map((x, k) => x - inn[k]), l = Math.hypot(...e) || 1, u = r > 0 ? e.map(x => x / l) : [0, 0, 0]; if (!(r > 0)) u[n] = sg; P.push(inn[0] + u[0] * r, inn[1] + u[1] * r + h / 2, inn[2] + u[2] * r); if (!(r > 0)) { P[P.length - 3] = v[0]; P[P.length - 2] = v[1] + h / 2; P[P.length - 1] = v[2]; } N.push(...u); }
      const wind = (n === 2 ? 1 : a === 2 ? -1 : -1) * sg; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const p = base + j * 4 + i, q = p + 1, s = p + 4, t = s + 1; wind > 0 ? I.push(p, q, t, p, t, s) : I.push(p, t, q, p, s, t); } }
    return this.raw(P, N, I, c, o);
  }
  /** A shape turned on its axis: pts [[radius, y], ...] from the foot up. Smooth. */
  turn(pts, c, o) { o = o || {}; const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.0001, p[0]), p[1])), o.seg || 12); return this.geo(g, c, o); }
  cyl(r0, r1, h, c, o) { o = o || {}; const b = Math.min(o.r == null ? .02 : o.r, h * .4, r0 || 9, r1 || 9) || 0; return this.turn([[0, 0], [Math.max(0, r0 - b), 0], [r0, b], [r1, h - b], [Math.max(0, r1 - b), h], [0, h]], c, o); }
  cone(r, h, c, o) { return this.turn([[0, 0], [r * .96, 0], [r, h * .04], [r * .5, h * .52], [0, h]], c, o); }
  ball(r, c, o) { o = o || {}; return this.geo(new THREE.SphereGeometry(r, o.seg || 14, o.rows || 10), c, o); }
  /** A lumpy ball: rocks, bushes, dough, clouds. lump 0..1, flat = squash of its underside. */
  lump(r, c, o) { o = o || {}; const g = new THREE.IcosahedronGeometry(r, o.det == null ? 2 : o.det), m = THREE.mergeVertices(g.deleteAttribute('uv') && (g.deleteAttribute('normal'), g)), p = m.getAttribute('position'), s = this.R() * 90, a = o.lump == null ? .25 : o.lump; for (let i = 0; i < p.count; i++) { _w.fromBufferAttribute(p, i); const n = _w.clone().normalize(), k = 1 + (fbm(n.x * 1.7 + s, n.y * 1.7 + n.z * 1.9 + s, 3) - .5) * 2 * a; _w.multiplyScalar(k); if (o.flat && _w.y < 0) _w.y *= 1 - o.flat; p.setXYZ(i, _w.x, _w.y, _w.z); } let q = m; if (o.facet) q = m.toNonIndexed(); q.computeVertexNormals(); return this.geo(q, c, o); }
  /** A limb along points [[x,y,z],...] with a radius at each (or one). */
  tube(pts, rad, c, o) {
    o = o || {}; const seg = o.seg || 7, n = pts.length, P = [], N = [], I = [], up = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(.3, .1, 1).normalize(), b = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)]; t.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(); b.crossVectors(t, a).normalize(); if (!b.lengthSq()) b.set(1, 0, 0); a.crossVectors(b, t).normalize(); const r = Array.isArray(rad) ? rad[i] : rad; for (let j = 0; j < seg; j++) { const u = j / seg * TAU; up.copy(a).multiplyScalar(Math.cos(u)).addScaledVector(b, Math.sin(u)); P.push(pts[i][0] + up.x * r, pts[i][1] + up.y * r, pts[i][2] + up.z * r); N.push(up.x, up.y, up.z); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const p = i * seg + j, q = i * seg + (j + 1) % seg; I.push(p, p + seg, q, q, p + seg, q + seg); }
    for (const [i, sg] of [[0, -1], [n - 1, 1]]) { const r = Array.isArray(rad) ? rad[i] : rad; if (r < .012) continue; const base = P.length / 3, p = pts[i], q = pts[i ? n - 2 : 1]; t.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize(); P.push(p[0] + t.x * r * .5, p[1] + t.y * r * .5, p[2] + t.z * r * .5); N.push(t.x, t.y, t.z); for (let j = 0; j < seg; j++) { const u = i * seg + j, v = i * seg + (j + 1) % seg; sg > 0 ? I.push(u, base, v) : I.push(u, v, base); } }
    return this.raw(P, N, I, c, o);
  }
  /** A flat shape (points in x,y) with thickness d, standing up, facing +z. */
  slab(pts, d, c, o) { o = o || {}; const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), b = o.bevel == null ? .015 : o.bevel; const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -d / 2); return this.geo(g, c, o); }
  /** One sheet of cloth or paper through a grid of points rows[j][i] = [x,y,z]. Two-sided. */
  sheet(rows, c, o) { const P = [], N = [], I = [], h = rows.length, w = rows[0].length, g = new THREE.BufferGeometry(); for (const r of rows) for (const p of r) P.push(p[0], p[1], p[2]); for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.getAttribute('normal').array; void N; this.raw(P, n, I, c, o); return this.raw(P, Array.from(n, x => -x), I.map((_, i) => I[i - i % 3 + 2 - i % 3]), c, o); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.G, 1)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}
V.Kit = Kit;

/* ---------- the shared materials ---------- */
/* Things between you and the camera melt away round you: a soft, dithered hole that follows your head on the screen. */
const HOLE = { uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uRes: { value: new THREE.Vector2(1, 1) } }; Object.assign(U, HOLE);
const GLSL_HOLE = 'uniform vec4 uHole; uniform vec2 uRes; float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }\n';
const HOLE_CUT = `if (uHole.w > 0. && gl_FragCoord.z < uHole.z) { float hd = length((gl_FragCoord.xy - uHole.xy) / uHole.w); if (ign(gl_FragCoord.xy) > smoothstep(.55, 1.15, hd) + .08) discard; }`;
V.HOLE_CUT = HOLE_CUT; V.GLSL_HOLE = GLSL_HOLE;
const GLOW_V = 'attribute float glow; varying float vGlow;', GLOW_B = 'vGlow = glow;';
const mats = V.mats = {};
mats.solid = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'solid', vDecl: GLOW_V, vBegin: GLOW_B, fDecl: 'varying float vGlow;' + GLSL_HOLE, fColor: HOLE_CUT + ' diffuseColor.rgb *= .93 + .14 * n2(vWp.xz * .31 + vWp.y * .43);', fLight: 'outgoingLight += diffuseColor.rgb * vGlow * (.25 + 2.6 * uNight);' });
mats.actor = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'actor', noSnow: true, rim: .55, vDecl: GLOW_V, vBegin: GLOW_B, fDecl: 'varying float vGlow;', fLight: 'outgoingLight += diffuseColor.rgb * vGlow * (.25 + 2.6 * uNight);' });
/** A mesh from a kit or a geometry, casting and catching shadows. */
V.mesh = (g, mat, o) => { const m = new THREE.Mesh(g instanceof Kit ? g.build() : g, mat || mats.solid); m.castShadow = !(o && o.noCast); m.receiveShadow = true; return m; };

/* ---------- many of the same thing: every place is kept, only those near the camera are sent to the card ---------- */
const scatters = [];
class Scatter {
  /** parts: [{geo, mat, depth}] drawn together at every site; reach: how far from the focus they are still drawn. */
  constructor(parts, group, o) { o = o || {}; this.sites = []; this.parts = parts; this.group = group; this.reach = o.reach || 60; this.cast = o.cast !== false; this.meshes = null; scatters.push(this); }
  add(x, y, o) { o = o || {}; const s = o.s || 1, h = o.y == null ? V.height(x, y) - (o.sink || 0) : o.y; _m.compose(_p.set(x, h, y * ZS), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1))); this.sites.push({ x, z: y * ZS, m: _m.toArray(), c: o.tint || 1, on: true }); return this.sites[this.sites.length - 1]; }
  done() { const n = this.sites.length; if (!n) return this; this.meshes = this.parts.map(p => { const m = new THREE.InstancedMesh(p.geo, p.mat, n); m.frustumCulled = false; m.castShadow = this.cast && p.cast !== false; m.receiveShadow = true; if (p.depth) m.customDepthMaterial = p.depth; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.count = 0; this.group.add(m); return m; }); this.dirty = true; return this; }
  refresh(fx, fz) { if (!this.meshes) return; let k = 0; const r2 = this.reach * this.reach; for (const s of this.sites) { if (!s.on) continue; const dx = s.x - fx, dz = s.z - fz; if (dx * dx * .55 + dz * dz > r2) continue; for (const m of this.meshes) { m.instanceMatrix.array.set(s.m, k * 16); const a = m.instanceColor.array; a[k * 3] = s.c; a[k * 3 + 1] = s.c; a[k * 3 + 2] = s.c; } k++; } for (const m of this.meshes) { m.count = k; m.visible = k > 0; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, k * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } this.dirty = false; }
}
V.Scatter = Scatter; const _sf = { x: 1e9, z: 1e9 };
V.parts.push({ frame() { const f = U.uFocus.value, moved = Math.abs(f.x - _sf.x) + Math.abs(f.z - _sf.z) > 2.5; if (moved) { _sf.x = f.x; _sf.z = f.z; } const far = Math.max(1, S.cam.dist / 18); for (const s of scatters) if (moved || s.dirty || s._far !== Math.round(far * 4)) { const r = s.reach; s.reach = r * far; s.refresh(f.x, f.z); s.reach = r; s._far = Math.round(far * 4); } } });
