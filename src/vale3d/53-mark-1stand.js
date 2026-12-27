/* ============================================================
   HOW A LANDMARK STANDS: cut in slices so the picture never stops, in three depths of detail, with its lamps, its moving parts, and
   a far form that is there from everywhere.
     V.mark(id, {foot, h, door, solids, tops, cam, build: [(k, o) => ..., ...], parts(o), ...})   a kind of landmark (a kind of the map too)
     V.MARKS[id]                  what is written down for it: sizes, floors to walk on, boxes for the camera
     V.markRun(key, x, y, z, ry, spec, o)   one that is no row of the map (a length of wall, a quay): stands until V.markEnd(key)
     MK.sub(id, spec, o, x, y, z)  a moving part that is itself cut in slices and depths; o.many: so many of the same, set by stand.inst
     spec.partsNear               the parts belong to depths 0 and 1 only; depth 2 has all of it standing still
     V.markBoxes(id, o)           [{x, y, z, hx, hy, hz, ry}] what the lens may not enter, in the landmark's own space
   ============================================================ */
{
  V.PARTS = V.PARTS || {}; const MARKS = V.MARKS = {}, STORE = new Map(), JOBS = [], STANDS = new Set(), RUNS = new Map(), FAR = new Map(), LIT = new Map(), MK = V.MK;
  /* every surface of the kit, and glass that is dark by day and warm after dark, one room brighter than the next; coloured glass keeps its colours */
  /* (nk: looking down, a wall or a tower right under the lens goes from further off, and what is set into it with it: from inside, only the backs of its slits were left) */
  let mat = null; const MAT = V.markMat = () => mat || (mat = V.detail ? V.detail.mat('mark', { fDecl: GLSL_HOLE, fColor: HOLE_CUT + ' if (uNearCut > 0.) { float nk = smoothstep(.34, .48, (cameraPosition.y - uHead.y) / uNearCut); v3Cut = min(v3Cut, smoothstep(.2 + .18 * nk, .3 + .18 * nk, 1. / gl_FragCoord.w / uNearCut)); if (v3Cut < .02) discard; } if (vGlow < -.5) v3Dry = 1.;', glow: 'li == ' + V.SURF.glass + ' || vGlow < 0. ? 0. : .25 + 2.6 * uNight', fLight: 'if (li == ' + V.SURF.glass + ' && vGlow > .02) { vec3 g0 = diffuseColor.rgb; float gm = max(g0.r, max(g0.g, g0.b)), gs = 1. - min(g0.r, min(g0.g, g0.b)) / max(gm, .001), room = n2(floor(vWp.xz * .42 + vWp.y * .21) * .173); vec3 warm = vec3(1., .56, .22) * (.34 + .5 * room) * (1. - .35 * vSrf.y); outgoingLight += mix(warm, g0 / max(gm, .05) * .75, smoothstep(.5, .75, gs)) * vGlow * uNight; }' }) : mats.solid);
  const calm = V.markCalm = () => { try { return typeof gardenMotionOn === 'function' && !gardenMotionOn(); } catch (e) { return false; } };
  /* ---------- cutting ---------- */
  let part = '';
  /** The finished kit as one shape, the long lists turned over a few at a time. */
  function* pack(k) { const g = new THREE.BufferGeometry(), n = k.P.length / 3; let t = performance.now(); const put = function* (name, from, T, size, m) { const a = new T(n * size), e = Math.min(a.length, from.length); for (let i = 0; i < e; i++) { a[i] = m ? clamp(from[i], -32767, 32767) : from[i]; if (!(i & 2047) && performance.now() - t > 2.2) { yield; t = performance.now(); } } g.setAttribute(name, new THREE.BufferAttribute(a, size)); }; yield* put('position', k.P, Float32Array, 3); yield* put('normal', k.N, Float32Array, 3); yield* put('color', k.C, Float32Array, 3); yield* put('glow', k.G, Float32Array, 1); if (k.S4) yield* put('srf', k.S4, Int16Array, 4, 1); const I = new (n > 65535 ? Uint32Array : Uint16Array)(k.I.length); for (let i = 0; i < I.length; i++) { I[i] = k.I[i]; if (!(i & 4095) && performance.now() - t > 2.2) { yield; t = performance.now(); } } g.setIndex(new THREE.BufferAttribute(I, 1)); yield; g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
  V.markPack = pack;
  /** All the stages of one landmark at one depth of detail, a breath between each. Leaves {geo, lights, smoke}. */
  function* cut(id, spec, o, l) {
    const k = new Kit(id + (o.v || 0)); k.lod = l; k.vary = .02; k.shade = .06; k.S4 = V.SURF ? [] : undefined; for (const fn of spec.build) { part = fn.name; const g = fn(k, o); if (g && g.next) yield* g; yield; } part = 'crook'; if (spec.crook) yield* crookIn(k, spec.crook, { lean: spec.lean });
    if (l < 2 && spec.ao !== 0) { yield; part = 'shade'; yield* MK.ao(k, spec.ao == null ? .6 : spec.ao, (spec.cell || .16) * (l ? 1.7 : 1), { floor: spec.floor }); } yield; if (spec.covers) { let t = performance.now(); const P = k.P, G = k.G, C2 = spec.covers; for (let i = 0; i < G.length; i++) { if (!G[i]) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (const c of C2) if (c.r ? x * x + z * z < c.r * c.r && y < c.top : Math.abs(x - c[0]) < c[2] && Math.abs(z - c[1]) < c[3] && y < c[4]) { G[i] = -1; break; } } if (!(i & 4095) && performance.now() - t > 2.2) { yield; t = performance.now(); } } } part = 'pack'; const g = yield* pack(k); g.userData.shared = true; yield; return { geo: g, lights: k.lights || [], smoke: k.smoke, tri: k.I.length / 3, at: V.t };
  }
  const keyOf = (id, spec, o) => id + '/' + (spec.key ? spec.key(o) : (o.w ? (+o.w).toFixed(2) : '') + '/' + (o.v || 0));
  /** The shape asked for, or null while it is being cut. now: at once, whatever it takes. */
  function shape(id, spec, o, l, now, d) {
    const key = keyOf(id, spec, o) + '#' + l; let q = STORE.get(key); if (q && q.geo) { q.at = V.t; return q; } if (now) { const g = cut(id, spec, o, l); let r = g.next(); while (!r.done) r = g.next(); STORE.set(key, r.value); return r.value; }
    if (!q) { q = { job: cut(id, spec, o, l), key, l, d: d || 0, w: performance.now(), ms: 0, big: 0 }; STORE.set(key, q); JOBS.push(q); } else { const t = performance.now(); if (t - q.w > 400) { q.d = d || 0; q.w = t; } else q.d = Math.min(q.d, d || 0); } return null;
  }
  /* What stands beside the walker comes first, whatever its depth: its street form before the far forms of things across the valley. Distances are asked for anew, so a jump turns the order round. */
  const rank = (q) => q.d + (q.l === 0 ? 24 : q.l === 1 ? 5 : 0);
  V.markWork = (ms) => { if (!JOBS.length) return 0; ms = V.mayTake('marks', ms); if (!ms) return JOBS.length; const t0 = performance.now(); JOBS.sort((a, b) => rank(a) - rank(b)); while (JOBS.length && performance.now() - t0 < ms) { const q = JOBS[0], t = performance.now(); let r; try { r = q.job.next(); } catch (e) { console.warn('[vale3d] mark ' + q.key, e); JOBS.shift(); STORE.set(q.key, { geo: null, dead: 1 }); continue; } const e = performance.now() - t; q.ms += e; if (e > q.big) { q.big = e; q.where = part; } if (r.done) { JOBS.shift(); r.value.ms = q.ms; r.value.big = q.big; r.value.where = q.where; STORE.set(q.key, r.value); } } V.took(t0); return JOBS.length; };
  /** What has been cut: [key, triangles, ms, longest slice, in which piece]. */
  V.markCost = () => [...STORE].filter(([, q]) => q.geo).map(([k, q]) => [k, q.tri, Math.round(q.ms || 0), +(q.big || 0).toFixed(1), q.where]);

  /* ---------- standing ---------- */
  const _v = new THREE.Vector3(), _b = new THREE.Box3(), _f = new THREE.Frustum(), _fm = new THREE.Matrix4();
  /** How near each depth of detail begins; less on small machines. */
  const reach = () => { const g = typeof GFX === 'undefined' ? 'high' : GFX.at; return g === 'low' ? [0, 34] : g === 'medium' ? [14, 48] : g === 'ultra' ? [40, 120] : [27, 80]; };
  class Stand {
    /** node: the group it lives in (already placed). base: a coarse mesh somebody else made, hidden once ours is there. */
    constructor(node, id, spec, o, base) { this.node = node; this.id = id; this.spec = spec; this.o = o; this.base = base; this.m = [null, null, null]; this.l = -1; this.next = 0; this.live = null; this.box = null; STANDS.add(this); }
    make(l, d, now) { if (this.m[l]) return true; const q = shape(this.id, this.spec, this.o, l, now, d); if (!q) return false; const n = this.o.many, m = n ? new THREE.InstancedMesh(q.geo, MAT(), n) : new THREE.Mesh(q.geo, MAT()); if (n) { m.instanceMatrix = this.inst || (this.inst = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16).setUsage(THREE.DynamicDrawUsage)); m.frustumCulled = false; } m.castShadow = m.receiveShadow = true; m.userData.shared = true; m.matrixAutoUpdate = false; m.visible = false; this.node.add(m); m.updateMatrixWorld(true); this.m[l] = m; if (!this.box) { if (this.spec.bounds) this.box = new THREE.Box3(new THREE.Vector3(...this.spec.bounds.slice(0, 3)), new THREE.Vector3(...this.spec.bounds.slice(3))); else { q.geo.computeBoundingBox(); this.box = q.geo.boundingBox; } } if (q.smoke) this.node.userData.smoke = q.smoke; this.lamps(q); return true; }
    /** the shade at its foot and the dry places under its roofs, told to the ground */
    ground() {
      if (this.told || !/^run:/.test(this.key || '') && !this.base) return; const T = this.told = [], s = this.spec, e = this.node.matrixWorld.elements, put = (fn, L, top) => { const k = 'mark:' + this.key + ':' + T.length; fn(k, L.map(([x, z]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]), top); T.push([fn, k]); }, box = (x, z, a, b, r) => { const c = Math.cos(r || 0), n = Math.sin(r || 0); return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c + v * n, z - u * n + v * c]); }, ring = (x, z, r) => { const L = []; for (let i = 0; i < 12; i++) L.push([x + Math.cos(i / 12 * TAU) * r, z + Math.sin(i / 12 * TAU) * r]); return L; };
      if (V.foot && !this.base && MARKS[s.id] === s && s.feet !== 0) { const f = s.foot; for (const q of s.feet || s.solids || [[(f[0] + f[1]) / 2, (f[2] + f[3]) / 2, (f[1] - f[0]) / 2 - .06, (f[3] - f[2]) / 2 - .06]]) put(V.foot, Array.isArray(q) ? box(...q) : q.r ? ring(q.x, q.z, q.r) : box(q.x, q.z, q.hx, q.hz, q.ry)); }
      if (V.shelter) for (const c of s.covers || []) put(V.shelter, c.r ? ring(0, 0, c.r) : box(c[0], c[1], c[2], c[3]), e[13] + (c.r ? c.top : c[4]));
    }
    lamps(q) { this.ground(); const k = this.key || this.node.uuid; if (LIT.has(k) || !q.lights.length || !V.lamp) return; const L = []; this.node.updateWorldMatrix(true, false); for (const [x, y, z, c, r] of q.lights) { _v.set(x, y, z).applyMatrix4(this.node.matrixWorld); const X = _v.x, Y = _v.z / ZS; L.push(V.lamp(X, Y, Math.max(.5, Math.min(3.2, _v.y - V.height(X, Y))), c, r)); } LIT.set(k, L); }
    /** Which depth for a lens at c; true when it changed. */
    see(c, t) {
      if (t < this.next) return; this.next = t + .13 + Math.random() * .05; if (!this.box) { if (!this.make(2, this.node.getWorldPosition(_v).distanceTo(c))) return; } const R = reach(); this.node.updateWorldMatrix(true, false); _b.copy(this.box).applyMatrix4(this.node.matrixWorld); const d = this.d = _b.distanceToPoint(c); let l = d > R[1] * (this.l === 2 ? 1 : 1.12) ? 2 : d > R[0] * (this.l === 1 ? 1 : 1.12) || !R[0] ? 1 : 0;
      if (l < 2) this.make(1, d); if (!l) { if (this.m[1]) this.make(0, d); } while (l < 2 && !this.m[l]) l++; const near = this.spec.partsNear; if (near && l < 2) { if (!this.live) this.liven(); if (this.parts.some(p => p.stand && p.stand.l < 0)) l = 2; } if (l === 2) this.make(2, d); if (l !== this.l && this.m[l]) { this.l = l; this.m.forEach((m, i) => { if (m) m.visible = i === l; }); if (this.base) this.base.visible = false; }
      if (this.spec.parts && !this.live && !near && (d < 45 || this.spec.partsFar)) this.liven(); if (this.live) this.live.visible = near ? this.l < 2 : d < 60 || !!this.spec.partsFar;
    }
    liven() { this.live = new THREE.Group(); this.live.userData.noTop = !this.spec.partTops; this.parts = []; this.node.add(this.live); try { for (const p of this.spec.parts(this.o, this)) { const n = p.mesh.isObject3D ? p.mesh : V.mesh(p.mesh, MAT()); if (p.at) n.position.set(...p.at); if (p.ry) n.rotation.y = p.ry; this.live.add(n); n.updateMatrixWorld(true); this.parts.push(Object.assign({ node: n }, p)); } } catch (e) { console.warn('[vale3d] parts of ' + this.id, e); } }
    frame(dt, t) { if (this.parts && this.live.visible) for (const p of this.parts) if (p.frame) p.frame(dt, t, p.node, this); if (this.spec.frame) this.spec.frame(this, dt, t); }
    end() { STANDS.delete(this); for (const [fn, k] of this.told || []) fn(k, null); if (this.live) this.live.traverse(n => { if (n.geometry && !n.userData.shared) n.geometry.dispose(); }); }
  }
  V.Stand = Stand; V.stands = STANDS;
  MK.sub = (id, spec, o, x, y, z) => { const g = new THREE.Group(), at = [x || 0, y || 0, z || 0]; g.position.set(...at); g.userData.noTop = true; return { mesh: g, at, stand: new Stand(g, id, Object.assign({ id, far: 0 }, spec), o || {}) }; };
  /** A kind of landmark, and so a kind the map can lay. */
  V.mark = (id, spec) => {
    spec.id = id; spec.far = spec.far == null ? (spec.h || 0) > 5 : spec.far; MARKS[id] = spec; const fix = spec.opts || ((o) => o);
    V.model(id, (k, o) => { o = fix(o || {}); k.lod = 2; k.vary = .02; k.shade = .06; for (const fn of spec.build) { const g = fn(k, o); if (g && g.next) for (const q of g) void q; } if (spec.crook) k.crook(spec.crook, { lean: spec.lean }); });
    V.PARTS[id] = (o) => { const g = new THREE.Group(), p = fix(o || {}); let s = null; return [{ mesh: g, frame(dt, t, n) { if (!s) { const base = n.parent.children.find(q => q.isMesh); s = n.userData.stand = new Stand(n, id, spec, p, base); let u = n; while (u.parent && u.parent !== S.things) u = u.parent; for (const it of W3.items.values()) if (it.node === u) { s.key = it.key; break; } } void dt; } }]; };
  };
  /** A stand by the key of its map row. */
  V.markAt = (key) => { for (const s of STANDS) if (s.key === key) return s; return null; };
  V.markRun = (key, x, y, z, ry, spec, o) => { const old = RUNS.get(key); if (old) V.markEnd(key); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; g.updateMatrixWorld(true); g.matrixAutoUpdate = false; V.standIn(g); const s = new Stand(g, spec.id || key, spec, o || {}); s.key = 'run:' + key; RUNS.set(key, s); return s; };
  /* a run cut for one place only (a wall, a bridge, a length of rail) takes its shape with it, so that the next one laid under its key is cut anew */
  V.markEnd = (key) => { const s = RUNS.get(key); if (!s) return; RUNS.delete(key); s.end(); s.node.removeFromParent(); for (const q of LIT.get(s.key) || []) { const j = V.lamps.indexOf(q); if (j >= 0) V.lamps.splice(j, 1); } LIT.delete(s.key); if (MARKS[s.spec.id] === s.spec) return; const k = keyOf(s.id, s.spec, s.o); for (const q of STANDS) if (q.id === s.id && keyOf(q.id, q.spec, q.o) === k) return; for (const l of [0, 1, 2]) { const q = STORE.get(k + '#' + l); if (!q) continue; if (q.geo) q.geo.dispose(); const j = JOBS.indexOf(q); if (j >= 0) JOBS.splice(j, 1); STORE.delete(k + '#' + l); } };
  /** Boxes for the lens, in the landmark's own space. */
  V.markBoxes = (id, o) => { const s = MARKS[id]; if (!s) return []; const c = typeof s.cam === 'function' ? s.cam(o || {}) : s.cam; if (c) return c.map(([x, y0, z, hx, y1, hz, ry]) => ({ x, y: (y0 + y1) / 2, z, hx, hy: (y1 - y0) / 2, hz, ry: ry || 0 })); const f = s.foot; return [{ x: (f[0] + f[1]) / 2, y: s.h * .4, z: (f[2] + f[3]) / 2, hx: (f[1] - f[0]) / 2, hy: s.h * .4, hz: (f[3] - f[2]) / 2, ry: 0 }]; };

  /* ---------- from everywhere: the far form of every landmark on the map, while the map has not laid the thing itself ---------- */
  let farAt = -1, farRows = null; function farForms(t) {
    if (t < farAt) return; farAt = t + .5; if (!V.map6 || !V.map6.rows) return; if (farRows !== V.map6.rows) { for (const q of FAR.values()) q.g.removeFromParent(); FAR.clear(); farRows = V.map6.rows; for (const q of farRows) { const s = MARKS[q.kind]; if (s && s.far) FAR.set(q.key, { q, s, g: null }); } }
    const c = S.camera.position; for (const [key, f] of FAR) { const it = W3.items.get(key), d = Math.hypot(f.q.x - c.x, f.q.z - c.z), on = !it && d < 420 && !V.underground && !f.q.floor; if (on && !f.g) { const p = { id: f.q.id }; if (f.q.w) { p.w = f.q.w; p.d = f.q.foot[3] - f.q.foot[2]; } if (f.q.v != null) p.v = f.q.v; const q = shape(f.q.kind, f.s, (f.s.opts || (o => o))(p), 2, false, d); if (!q) continue; const m = new THREE.Mesh(q.geo, MAT()); m.userData.shared = m.userData.noTop = true; m.castShadow = false; m.receiveShadow = true; m.position.set(f.q.x, seatOf(f.q).y, f.q.z); m.rotation.y = -f.q.turn * Math.PI / 180; m.updateMatrixWorld(true); m.matrixAutoUpdate = false; V.standIn(m); f.g = m; } if (f.g) f.g.visible = on; }
  }
  /* shapes nobody has stood near for a while are let go (the far ones stay) */
  let sweepAt = 60; function forget(t) { if (t < sweepAt) return; sweepAt = t + 20; const used = new Set(); for (const s of STANDS) for (const m of s.m) if (m) used.add(m.geometry); for (const [k, q] of STORE) if (q.geo && !k.endsWith('#2') && !used.has(q.geo) && t - q.at > 60) { q.geo.dispose(); STORE.delete(k); } }
  V.parts.push({ name: 'marks', build() { const L = V.setLight; if (!L.marks) { V.setLight = function (h, s) { V.clock = h; return L.call(this, h, s); }; V.setLight.marks = 1; } }, frame(dt, t) {
    const c = S.camera && S.camera.position; if (!c) return; for (const s of STANDS) { let u = s.node; while (u.parent && u.parent !== S.scene) u = u.parent; if (!u.parent) { s.end(); continue; } const f = U.uFocus.value, e = s.node.matrixWorld.elements; s.off = s.node.visible === false; if (Math.abs(e[12] - f.x) + Math.abs(e[14] - f.z) > 260) continue; s.see(c, t); s.frame(dt, t); }
    if (V.map6) farForms(t); V.markWork(V.frame < 3 ? 60 : 3); forget(t);
  } });
  /** While the way in is covered: everything close by, whole. */
  V.markReady = (ms) => !V.markWork(ms);
}
