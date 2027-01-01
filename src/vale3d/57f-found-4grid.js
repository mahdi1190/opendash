/* ============================================================
   THE GRID AND WHAT LIES ON IT, for build mode (94-garden-found-5mode.js, -5grid.js).
     V.found.grid(at, o)            a quiet grid on the ground round a point (cells), gone with distance; o.half: the half cells too; o.y: on a floor of that height; null takes it away
     V.found.mark(id, M)            an outline and its soft fill, lying on the ground: M = {polys: [[[x, y], ...], ...], c: 'good' | 'bad' | 'look', y (a height of its own), quad: [[x, up, z] x 4] (on a wall), cells: [[x, y], ...] (whole cells, one edge round them all)}; null takes it away
     V.found.model(key, make, at)   the thing in your hand, seen through: made once for a key, then only moved. at = {x, y (cells), up, ry, s, ok}
     V.found.run(row)               a fence as it would stand, seen through        V.found.through(group, ok)   any model of your own, the same way
     V.found.thingModel(kind, v, w) V.found.itemModel(key)   what V.found.model can be given: a kind of the catalogue; what stands in the garden now
     V.found.madeModel(c, at)       a sign, a flag or a statue somebody made, the same way
     V.found.seen(key, on)          something of the garden's own (decor:, plant:, prop:) out of sight while it is in your hand
   One small mesh each, made again only when the cell or the outline changes; moving the pointer inside a cell costs nothing.
   ============================================================ */
{
const css = {}, tone = (n) => css[n] || (css[n] = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#fff1c9')), TONES = { good: '--gx-good', bad: '--gx-bad', look: '--gx-outline' };
const H9 = new Map(), ground = (x, y) => V.surf(x, y); FOUND.ground.on(() => H9.clear());
/* ---------- the grid ---------- */
const R9 = 11, N9 = R9 * 4 + 1, reach = { value: R9 }; let GR = null;
const gridMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uAt: { value: new THREE.Vector2() }, uHalf: { value: 0 }, uIn: { value: 0 }, uR: reach, uC: { value: tone('--gx-outline') } },
  vertexShader: 'varying vec2 vC; void main(){ vC = vec2(position.x, position.z / ' + ZS.toFixed(3) + '); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vC; uniform vec2 uAt; uniform float uHalf, uIn, uR; uniform vec3 uC;
    float rule(vec2 c, vec2 d, float s, float w){ vec2 g = abs(fract(c / s + .5) - .5) * s; vec2 a = (1. - smoothstep(d * max(0., w - .6), d * (w + .6), g)) * clamp(1.4 - d * 3.2 / s, 0., 1.); return max(a.x, a.y); }
    void main(){ vec2 d = fwidth(vC), q = vC - uAt; q.y *= ${ZS.toFixed(3)}; float f = 1. - smoothstep(uR * .22, uR * .92, length(q)); f *= f * uIn; if (f < .004) discard;
      float a = rule(vC, d, 1., .5) * .42, b = uHalf * rule(vC, d, .5, .4) * .17, core = max(a, b), dark = max(rule(vC, d, 1., 1.4) * .22, uHalf * rule(vC, d, .5, 1.) * .07), al = core + dark * (1. - core);
      gl_FragColor = vec4(uC * core / max(al, .001), al * f);
      #include <colorspace_fragment>
    }` });
FOUND.grid = (at, o) => {
  if (!at || !S.things) { if (GR) { GR.m.removeFromParent(); GR.m.geometry.dispose(); GR.m.material.dispose(); GR = null; } H9.clear(); return; } o = o || {}; const fix = o.y == null ? null : o.y;
  if (!GR) { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N9 * N9 * 3), 3).setUsage(THREE.DynamicDrawUsage)); for (let j = 0; j < N9 - 1; j++) for (let i = 0; i < N9 - 1; i++) { const a = j * N9 + i; I.push(a, a + N9, a + 1, a + 1, a + N9, a + N9 + 1); } g.setIndex(I); const m = new THREE.Mesh(g, gridMat()); m.frustumCulled = false; m.renderOrder = 28; m.name = 'build grid'; m.raycast = () => {}; GR = { m, cx: 1e9, cy: 1e9, fix: undefined, t: V.t }; }
  if (GR.m.parent !== S.things) S.things.add(GR.m); const cx = Math.floor(at.x), cy = Math.floor(at.y); if (cx !== GR.cx || cy !== GR.cy || fix !== GR.fix || !H9.size) { GR.cx = cx; GR.cy = cy; GR.fix = fix; if (H9.size > 60000) H9.clear(); const p = GR.m.geometry.attributes.position, A = p.array; let n = 0; for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) { const x = cx - R9 + i / 2, y = cy - R9 + j / 2, k = (y * 2) * 16384 + x * 2; let h = fix; if (h == null) { h = H9.get(k); if (h === undefined) H9.set(k, h = ground(x, y)); } A[n++] = x; A[n++] = h + .035; A[n++] = y * ZS; } if (!H9.size) H9.set(-1, 0); p.needsUpdate = true; }
  const u = GR.m.material.uniforms; u.uAt.value.set(at.x, at.y); u.uHalf.value = o.half ? 1 : 0; u.uIn.value = V.calm && V.calm() ? 1 : Math.min(1, u.uIn.value + (V.dt || .016) * 4);
};
/* ---------- outlines ---------- */
const MK = new Map(); let markMat = null, faintMat = null;   // (faint: what a tree or a roof stands in front of still shows)
const flatMat = () => markMat || (markMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }));
function markGeo(M) {
  const P = [], C = [], I = [], c = tone(TONES[M.c] || TONES.look), at = M.y == null ? (x, y) => ground(x, y) + .05 : () => M.y + .02, v = (x, y, k, a) => { P.push(x, at(x, y), y * ZS); C.push(c.r * k, c.g * k, c.b * k, a); return P.length / 3 - 1; };
  if (M.quad) { const Q = M.quad, w3 = (p, k, a) => { P.push(p[0], p[1], p[2]); C.push(c.r * k, c.g * k, c.b * k, a); return P.length / 3 - 1; }, f = Q.map(p => w3(p, 1, .2)); I.push(f[0], f[1], f[2], f[0], f[2], f[3]); const m = [0, 1, 2].map(e => (Q[0][e] + Q[2][e]) / 2), inn = (p, k) => p.map((q, e) => { const d = m[e] - q, l = Math.hypot(m[0] - p[0], m[1] - p[1], m[2] - p[2]) || 1; return q + d / l * k; }); for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], q = [w3(a, 1, .95), w3(b, 1, .95), w3(inn(b, .09), 1, .95), w3(inn(a, .09), 1, .95)]; I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
  const strip = (p, q, w, k, a, e) => { const dx = q[0] - p[0], dz = (q[1] - p[1]) * ZS, l = Math.hypot(dx, dz); if (l < .001) return; const ux = dx / l, uz = dz / l, n = Math.max(1, Math.ceil(l / .4)); let last = null; for (let s = 0; s <= n; s++) { const t = -e + (l + e * 2) * s / n, X = p[0] + ux * t, Z = p[1] * ZS + uz * t, r = [v(X - uz * w / 2, (Z + ux * w / 2) / ZS, k, a), v(X + uz * w / 2, (Z - ux * w / 2) / ZS, k, a)]; if (last) I.push(last[0], last[1], r[0], r[0], last[1], r[1]); last = r; } };
  if (M.cells) { const on = new Set(M.cells.map(q => q[0] + ',' + q[1])), E9 = []; for (const [x, y] of M.cells) { const q = [v(x, y, 1, .24), v(x + 1, y, 1, .24), v(x, y + 1, 1, .24), v(x + 1, y + 1, 1, .24)]; I.push(q[0], q[2], q[1], q[1], q[2], q[3]); for (const [a, b, c1, d] of [[0, -1, [x, y], [x + 1, y]], [0, 1, [x, y + 1], [x + 1, y + 1]], [-1, 0, [x, y], [x, y + 1]], [1, 0, [x + 1, y], [x + 1, y + 1]]]) if (!on.has((x + a) + ',' + (y + b))) E9.push([c1, d]); } for (const [w, k, a] of [[.15, .12, .42], [.075, 1, .98]]) for (const [p, q] of E9) strip(p, q, w, k, a, w / 2); }
  for (const L9 of M.polys || []) {
    if (M.fill !== false) { const T9 = THREE.ShapeUtils.triangulateShape(L9.map(p => new THREE.Vector2(p[0], p[1])), []), a9 = M.fill || .22, cut = (a, b, d, n) => { const l = (p, q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * ZS), e = [l(a, b), l(b, d), l(d, a)], m = Math.max(...e); if (n > 9 || m < .8) { I.push(v(a[0], a[1], 1, a9), v(b[0], b[1], 1, a9), v(d[0], d[1], 1, a9)); return; } const i = e.indexOf(m), [p, q, r] = i === 0 ? [a, b, d] : i === 1 ? [b, d, a] : [d, a, b], h = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; cut(p, h, r, n + 1); cut(h, q, r, n + 1); }; for (const t of T9) cut(L9[t[0]], L9[t[1]], L9[t[2]], M.y == null ? 0 : 9); }
    for (const [w, k, a] of [[.15, .12, .42], [.075, 1, .98]]) for (let i = 0; i < L9.length; i++) strip(L9[i], L9[(i + 1) % L9.length], w, k, a, L9.length > 12 ? 0 : w / 2);
  }
  if (!I.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}
FOUND.mark = (id, M) => { const was = MK.get(id), sig = M ? JSON.stringify(M) : ''; if ((was ? was.sig : '') === sig) return; if (was) { was.m.removeFromParent(); was.m.geometry.dispose(); MK.delete(id); } if (!M || !S.things) return; const g = markGeo(M); if (!g) return; const m = new THREE.Mesh(g, flatMat()); m.renderOrder = 31; m.name = 'build mark'; m.raycast = () => {}; if (!faintMat) { faintMat = flatMat().clone(); faintMat.depthTest = false; faintMat.opacity = .3; } const f = new THREE.Mesh(g, faintMat); f.renderOrder = 30; f.raycast = () => {}; m.add(f); S.things.add(m); MK.set(id, { sig, m, M }); };
FOUND.marked = (id) => { const q = MK.get(id); return q ? q.M : null; };   // what is drawn there now (94-garden-found-9two.js tells it)
FOUND.markOff = () => { for (const k of [...MK.keys()]) if (!k.startsWith('fr')) FOUND.mark(k, null); };   // (a friend's own outline stays: 57j-hands.js)
FOUND.ground.on(() => { for (const q of MK.values()) q.sig = '-'; });   // (the ground moved under them: made again when next asked)
/* ---------- seen through ---------- */
const THRU = new Map(), red = new THREE.Color('#ff8f7a');
/** The same surface, seen through: the program is the thing's own, so leaves stay leaves and paint stays paint. */
const through = (m) => { let q = THRU.get(m); if (!q) { q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.transparent = true; q.opacity = .86; q.depthWrite = true; q.userData.c0 = q.color ? q.color.clone() : null; THRU.set(m, q); } return q; };
const dress = (g) => { const L9 = []; g.traverse(n => { const l = n.userData.leaves; if (l) L9.push([n, l]); }); for (const [n, l] of L9) { delete n.userData.leaves; for (const m of l) n.add(m); } g.traverse(n => { n.matrixAutoUpdate = true; if (!n.isMesh) return; n.material = Array.isArray(n.material) ? n.material.map(through) : through(n.material); n.castShadow = n.receiveShadow = false; n.renderOrder = 33; n.raycast = () => {}; }); return g; };
const tint = (g, ok) => g.traverse(n => { if (n.isMesh) for (const m of [].concat(n.material)) if (m.userData.c0) m.color.copy(m.userData.c0).multiply(ok ? tint.w : red); }); tint.w = new THREE.Color('#ffffff');
const undress = (g) => { g.removeFromParent(); g.traverse(n => { if (n.isMesh && !n.userData.shared && n.geometry) n.geometry.dispose(); }); };
FOUND.through = (g, ok) => { if (!g.userData.thru) { dress(g); g.userData.thru = 1; } if (g.userData.ok !== ok) { g.userData.ok = ok; tint(g, ok); } return g; };
let M9 = null;
FOUND.model = (key, make, at) => {
  if (M9 && M9.key !== key) { if (M9.g) undress(M9.g); M9 = null; } if (!key || !S.things) return; if (!M9) { let q = null; try { q = make(); } catch (e) { console.warn('[build] no model for ' + key, e); } const g = q ? new THREE.Group() : null; if (g) { g.add(dress(q)); g.name = 'build ghost'; } M9 = { key, g, ok: null }; }
  const g = M9.g; if (!g) return; g.visible = !!at; if (!at) return; if (!g.parent) S.things.add(g); g.position.set(at.x, at.up, at.y * ZS); g.rotation.set(0, at.ry || 0, 0); g.scale.setScalar(at.s || 1); g.updateMatrixWorld(true); const ok = at.ok !== false; if (M9.ok !== ok) { M9.ok = ok; tint(g, ok); }
};
FOUND.thingModel = (kind, v, w) => { const K = FOUND.kindOf(kind); if (!K) return null; if (K.as === 'tree') { const g = FOUND.modelOf(kind); if (g) g.traverse(n => { n.userData.shared = true; }); return g; } return build(kind, Object.assign({ w: K.w, d: K.d }, K.opt, w ? { w } : null, { v: v || 0, seed: kind, id: kind })).g; };
FOUND.itemModel = (key) => { const it = W3.items.get(key); if (!it) return null; const g = it.node.clone(true); let n = 0; g.traverse(q => { q.userData = Object.assign({}, q.userData, { shared: true }); if (q.isMesh && q.material !== V.mats.ghost) n++; }); g.position.set(0, 0, 0); g.scale.setScalar(1); g.visible = true; return n ? g : null; };
FOUND.decorModel = (def, v, r, id) => { const g = build(def.id, { w: def.w || 1, d: (def.h || 1) * ZS, v: v || 0, seed: id || def.id, id: def.id, r: r || 0 }).g; return g; };
FOUND.plantModel = (def, stage, v) => plantMesh({ def, stage, variant: v || 0, ripe: false, dry: false, x: 0, y: 0 });
FOUND.propModel = (p) => { const id = [p.id, p.art, 'ld-' + p.art, p.kind].find(q => q && V.has(q)); return id ? build(id, { w: p.w, d: p.h * ZS, seed: p.id, id: p.id }).g : null; };
FOUND.seen = (key, on) => { const it = W3.items.get(key), c = W3.cards.get(key); if (it) it.node.visible = on !== false; if (c) c.root.visible = on !== false; };
/** A sign, a flag or a statue somebody made, seen through: c its row of the design, at = {x, y, ok}; null takes it away. */
let C9 = null;
FOUND.madeModel = (c, at) => { const key = c ? JSON.stringify([c[0], c.slice(3)]) : ''; if (C9 && C9.key !== key) { C9.card.remove(); C9 = null; } if (!c || !at || !S.actors) return; if (!C9) C9 = { key, card: new Card(gardenDesignMadeArt(c, 0)) }; const q = C9.card; q.at(at.x, at.y); if (q.mat) { q.mat.transparent = true; q.mat.opacity = .72; q.mat.color.copy(at.ok === false ? red : tint.w); } };
FOUND.toneOf = (n) => '#' + tone(TONES[n]).getHexString();
/* ---------- a fence as it would stand ---------- */
let F9 = null;
FOUND.run = (row, ok) => {
  if (F9 && F9.row !== row) { undress(F9.g); F9 = null; } if (!row || !S.things) return; if (!F9) { const o = foLine(row), T9 = o && FO_LINE[o.kind], K = V.street.K['fo-' + (o && o.kind)]; if (!T9 || T9.as !== 'piece' || !K) return; const g = new THREE.Group(), mesh = new Map(), P = o.pts.map(p => [p[0] / 100, p[1] / 100]); if (o.fl.includes('o')) P.push(P[0]);
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = (b[0] - a[0]), dz = (b[1] - a[1]) * ZS, L9 = Math.hypot(dx, dz), n = Math.max(1, Math.round(L9 / 1.6)), l = L9 / n, w = Math.ceil(l * 10 - .2) / 10; if (L9 < .2) continue; if (!mesh.has(w)) mesh.set(w, V.mesh(V.make('fo-' + o.kind, { w, d: K.d, v: o.v, id: 'g', seed: 'g' }))); for (let q = 0; q < n; q++) { const u = [lerp(a[0], b[0], q / n), lerp(a[1], b[1], q / n)], z = [lerp(a[0], b[0], (q + 1) / n), lerp(a[1], b[1], (q + 1) / n)], x = (u[0] + z[0]) / 2, y = (u[1] + z[1]) / 2, m = mesh.get(w).clone(); m.position.set(x, V.height(x, y), y * ZS); m.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(V.height(z[0], z[1]) - V.height(u[0], u[1]), l)); g.add(m); } } dress(g); S.things.add(g); g.updateMatrixWorld(true); F9 = { row, g, ok: null }; }
  if (F9.ok !== ok) { F9.ok = ok; tint(F9.g, ok); }
};
/* ---------- signs, flags and statues somebody made (94-garden-zz-8build2-land.js): their drawing, stood up ---------- */
let wrapped = false; const madeCards = () => { const d = typeof gardenDesignShown === 'function' ? gardenDesignShown() : null, P = typeof gardenDesignLandProps === 'function' ? gardenDesignLandProps() : []; P.forEach((p, i) => { const key = 'made:' + p.id; if (!d || !d.c || !d.c[i] || W3.cards.has(key)) return; const c = new Card(gardenDesignMadeArt(d.c[i], 0)); c.kind = 'prop'; c.id = p.id; c.x = p.x + .5; c.y = p.y + .8; W3.cards.set(key, c); }); };
V.parts.push({ name: 'build grid', build() {
  GR = M9 = F9 = C9 = null; MK.clear(); H9.clear(); THRU.clear(); if (wrapped) return; wrapped = true;
  const f = V.syncWorld; V.syncWorld = function () { const r = f.apply(this, arguments); try { madeCards(); } catch (e) { /* no design here */ } return r; };
} });
}
