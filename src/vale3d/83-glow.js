/* ============================================================
   THE OUTLINE of what you can click. What a row of gartActNearby is about is found among the models, drawn once more by itself into a small picture of its own (with its own
   material, so it sways, walks and opens as it does in the world), and a thin line is laid round that shape over the finished picture. Nothing is drawn while nothing is lit.
     V.light(hot, near)        what the pointer is on and what is in reach: things from V.thingOf (each frame; null, [] for none)
     V.thingOf(row)            { key, kind, box, small, nodes() } or null: the model, person, pet, tree, loose ball, door or patch of ground a row is about
     V.hitThing(things, sx, sy, slack)   which of them is under a point of the picture (slack: a near miss in pixels still counts), or null
   ============================================================ */
{
  const ST = V.street, HOT = { th: null, k: 0 }, NEAR = { L: [], k: 0 }, B0 = new THREE.Box3(), B1 = new THREE.Box3(), P0 = new THREE.Vector3(), M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), RC = new THREE.Raycaster(), N2 = new THREE.Vector2();
  /* ---------- the thing a row is about ---------- */
  const flat = () => V.mats.flatPlate || (V.mats.flatPlate = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }));
  const still = (m) => { m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.shared = true; return m; };
  let doorGeo = null, discGeo = null;
  const door = () => { if (doorGeo) return doorGeo; const w = .34, h = 1.32, r = .07, s = new THREE.Shape(); s.moveTo(-w, .02); s.lineTo(-w, h - r); s.quadraticCurveTo(-w, h, -w + r, h); s.lineTo(w - r, h); s.quadraticCurveTo(w, h, w, h - r); s.lineTo(w, .02); return (doorGeo = new THREE.ShapeGeometry(s)); };
  const disc = () => discGeo || (discGeo = new THREE.CircleGeometry(.42, 40).rotateX(-Math.PI / 2));
  /** A street thing is drawn in its page: the same shape by itself, at the same fineness. */
  const pool = [];
  function pageShape(rec, i) {
    const s = rec.page && rec.sh.g[rec.l]; if (!s) return null; const R = rec.page.m.getGeometryRangeAt(s.id), G = rec.page.m.geometry; if (!R) return null; let m = pool[i]; if (!m) { m = pool[i] = still(new THREE.Mesh(new THREE.BufferGeometry(), V.mats.streetOne)); } const g = m.geometry; m.material = V.mats.streetOne; if (g.index !== G.index) g.setIndex(G.index); for (const k in G.attributes) if (g.attributes[k] !== G.attributes[k]) g.setAttribute(k, G.attributes[k]); g.setDrawRange(R.start, R.count); m.matrix.copy(rec.mat); m.matrixWorld.copy(rec.mat); return m;
  }
  let recs = null, recN = -1; const recOf = (g) => { if (recN !== ST.live.length || !recs) { recs = new WeakMap(); recN = ST.live.length; for (const r of ST.live) if (r.g) recs.set(r.g, r); } return recs.get(g) || (recN = -1, null); };
  function itemThing(it) {
    const s = it.box.getSize(P0), big = Math.max(s.x, s.y, s.z), rec = it.node && it.node.children.some(c => c.userData.pool) ? recOf(it.node) : null;
    return { key: 'i:' + it.key, kind: 'item', it, box: it.box, small: big < 1.2, big: big > 3.6, at: it, nodes(add) { if (!it.node.parent || !it.node.visible) return; if (rec) { const m = pageShape(rec, add.n = (add.n || 0) + 1); if (m) add(m); } add(it.node); } };
  }
  function bodyThing(key, a, w, h) { return { key, kind: 'body', small: true, get box() { const p = a.root.position; B1.min.set(p.x - w, p.y, p.z - w); B1.max.set(p.x + w, p.y + h, p.z + w); return B1; }, nodes(add) { if (a.root.visible) add(a.root); } }; }
  const keys = (r) => { const a = String(r.src != null ? r.src : r.id), b = String(r.id), out = []; for (const q of a.startsWith('b2:') ? [a.slice(3)] : [a, b]) for (const k of ['prop:', 'decor:', 'plant:', 'thing:', 'map:']) out.push(k + q); return out; };
  /** A city house's door by the lot a row names, or by where the row stands. */
  function lotDoor(r) {
    if (!V.cityDoor) return null; const of = (id) => { const c = V.cityDoor(id); if (c) c.id = id; return c; }; let c = r.src ? of(r.src) : null; if (c || !r.open && !IN.test(r.words || '')) return c;
    for (const [i, j] of [[0, -.7], [0, -1.4], [0, .7], [-.8, 0], [.8, 0]]) { const q = V.cityAt(r.x + i, (r.y + j) * ZS); if (q && (c = of(q.lot.id)) && Math.hypot(c.x - r.x, (c.y - r.y) * ZS) < 1.5) return c; } return null;
  }
  /** Where a door is on its wall: the nearest wall round the spot, looked for from the side you stand on. */
  function doorAt(r) {
    const c = lotDoor(r), L = c && c.door; if (L && L.at) return { lot: c.id, x: L.at[0] + L.n[0] * .05, z: L.at[1] + L.n[1] * .05, y: L.y, w: L.w, h: L.h, a: Math.atan2(-L.n[1], -L.n[0]), real: 1 }; /* (the leaf itself, back in its frame) */ if (c) return { lot: c.id, x: c.x + c.n[0] * .03, z: c.y * ZS + c.n[1] * .03, y: c.h, w: c.w, h: c.high, a: Math.atan2(-c.n[1], -c.n[0]) };
    const D = V.doorNear && V.doorNear(r.x, r.y, 1.7); if (D) return { x: D.at[0] + D.n[0] * .03, z: D.at[1] + D.n[1] * .03, y: D.y, w: D.w, h: D.h, a: Math.atan2(-D.n[1], -D.n[0]), real: 1 };
    const x = r.x, y = r.y, px = _gw.px, py = _gw.py, dx = px - x, dz = (py - y) * ZS, l = Math.hypot(dx, dz) || 1, fx = x + dx / l * .5, fy = y + dz / l * .5 / ZS; let best = null;
    if (V.wallAt) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; let q = null; try { q = V.wallAt(fx, fy, a, .9, 1.5); } catch (e) { return null; } if (!q) continue; const hx = fx + Math.cos(a) * q.d, hz = fy * ZS + Math.sin(a) * q.d, d = Math.hypot(hx - x, hz - y * ZS); if (!best || d < best.d) best = { d, x: hx, z: hz, a: q.a == null ? a : q.a }; }
    const a = best && best.d < 1.1 ? best.a : Math.atan2(-dz, -dx); return { x: best && best.d < 1.1 ? best.x - Math.cos(a) * .05 : x, z: best && best.d < 1.1 ? best.z - Math.sin(a) * .05 : y * ZS, a };
  }
  const doors = new Map();
  function doorThing(r) {
    let m = doors.get(r.key); if (!m || !m.userData.real && performance.now() - m.userData.t > 1500) { const q = doorAt(r); if (!q) return null; m = still(new THREE.Mesh(door(), flat())); m.userData.real = q.real; m.userData.lot = q.lot; m.userData.t = performance.now(); m.matrix.compose(P0.set(q.x, q.y != null ? q.y : V.stand(q.x, q.z / ZS, V.underground ? 1 : 0), q.z), Q0.setFromAxisAngle(UP, Math.atan2(-Math.cos(q.a), -Math.sin(q.a))), q.w ? S0.set(q.w / .68 * 1.08, q.h / 1.32 * 1.03, 1) : ONE); m.matrixWorld.copy(m.matrix); if (doors.size > 60) doors.clear(); doors.set(r.key, m); m.userData.box = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix).expandByScalar(.06); }
    return { key: 'd:' + r.key, kind: 'door', lot: m.userData.lot, box: m.userData.box, small: true, nodes(add) { add(m); } };
  }
  function spotThing(r) {
    const m = r._disc || (r._disc = still(new THREE.Mesh(disc(), flat()))), wet = /water|fish|swim/.test(String(r.src) + r.act), y = wet && V.waterY ? V.waterY(r.x, r.y) : V.stand(r.x, r.y, V.underground ? 1 : 0); m.matrix.makeTranslation(r.x, y + .03, r.y * ZS); m.matrixWorld.copy(m.matrix); const b = new THREE.Box3(new THREE.Vector3(r.x - .42, y - .05, r.y * ZS - .42), new THREE.Vector3(r.x + .42, y + .08, r.y * ZS + .42)); return { key: 's:' + r.key, kind: 'spot', box: b, small: true, faint: true, nodes(add) { add(m); } };
  }
  const trees = new Map();
  function treeThing(r) {
    const k = r.x.toFixed(1) + ',' + r.y.toFixed(1); let t = trees.get(k); if (t === undefined) { t = null; let bd = .9; if (V.forest) for (const s of V.forest.sites) { const d = Math.hypot(s.x - r.x, s.z - r.y * ZS); if (d < bd && s.q.T && !s.q.T.low) { bd = d; t = s; } } if (trees.size > 200) trees.clear(); trees.set(k, t); }
    if (!t || !t.set) return null; const g = V.stand(r.x, r.y, 0), b = new THREE.Box3(new THREE.Vector3(t.x - .4, g, t.z - .4), new THREE.Vector3(t.x + .4, g + 2, t.z + .4));
    return { key: 't:' + k, kind: 'tree', box: b, small: false, faint: true, big: true, nodes(add) { let L = t.mine; if (!L) { L = t.mine = t.set.whole().slice(0, 1).map(p => still(new THREE.Mesh(p.geo, p.mat))); } for (const m of L) { m.matrix.fromArray(t.m); m.matrixWorld.copy(m.matrix); add(m); } } };
  }
  function looseThing(r) {
    const o = r.loose, m = V.physMesh && V.physMesh(o.kind); if (!m) return null; const one = o._lit || (o._lit = still(new THREE.Mesh(m.geometry, m.material))), R = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere), q = R.radius;
    return { key: 'l:' + o.id, kind: 'loose', small: true, get box() { B1.min.set(o.dx - q, o.dh - q, o.dz - q); B1.max.set(o.dx + q, o.dh + q, o.dz + q); return B1; }, nodes(add) { if (o.dx == null) return; one.matrix.compose(P0.set(o.dx, o.dh, o.dz), Q0.set(o.q[0], o.q[1], o.q[2], o.q[3]), ONE); one.matrixWorld.copy(one.matrix); add(one); } };
  }
  const HOLD = /^(cross|sea|fixed)$/;
  /** The smallest thing standing round a spot. */
  function round(r, most, pad) { const e = pad || .12, x = r.x, z = r.y * ZS; let best = null, bv = 1e9; for (const it of V.world.items.values()) { const b = it.box; if (!b || it.flat || HOLD.test(it.kind) || x < b.min.x - e || x > b.max.x + e || z < b.min.z - e || z > b.max.z + e || !it.node.visible) continue; const s = Math.max(b.max.x - b.min.x, b.max.z - b.min.z); if (s < bv && s < most) { bv = s; best = it; } } return best; }
  const IN = /^(Go in|Step in|Go out|Enter|Open the door|Knock|Look in|Climb down|Go down|Way out|Leave)/;
  V.thingOf = (r) => {
    if (!r) return null; const I = V.world.items, L = V.live;
    if (r.loose) { const t = looseThing(r); if (t) return t; }
    if (V.street3) { const q = V.street3.M.get(r.src); if (q) return q.a ? bodyThing('c:' + r.src, q.a, .26, 1.42) : { key: 'c:' + r.src, kind: 'body', small: true, get box() { const y = q.hg == null ? V.stand(q.x, q.y) : q.hg; B1.min.set(q.x - .26, y, q.y * ZS - .26); B1.max.set(q.x + .26, y + 1.42, q.y * ZS + .26); return B1; }, nodes() { } }; }   // (somebody in the street; one of the far crowd has a place and no body of their own)
    if (r.folk && !r.knock) { const f = L.folk.get(r.folk); if (f) return bodyThing('f:' + r.folk, f.a, .26, 1.42); }
    if (r.act === 'friend') { const w = String(r.key).split(':')[1]; for (const [k, f] of L.friends) if (String(k) === w || f.w != null && String(f.w) === w) return bodyThing('p:' + k, f.a, .26, 1.42); }
    if (r.kind === 'folk' || r.stranger != null || r.body) { for (const id of [r.src, r.id, r.body]) { const f = L.folk.get(id); if (f) return bodyThing('f:' + id, f.a, .26, 1.42); } }
    if (V.litOf) for (const f of V.litOf) { const t = f(r); if (t) return t; }   // (parts of the world that know their own rows: a hook each)
    const door = r.kind === 'room' || r.house || r.knock || r.door || IN.test(r.words || '');
    if (!door) for (const k of keys(r)) { const it = I.get(k); if (it && it.box) return itemThing(it); }
    if (r.open) for (const k of keys(r)) { const it = I.get(k); if (it && it.box && Math.max(it.box.max.x - it.box.min.x, it.box.max.z - it.box.min.z) < 3.2) return itemThing(it); }   // (a stall, a bench: the whole of it)
    if (door || r.open) {
      if (lotDoor(r) || V.doorNear && V.doorNear(r.x, r.y, 1.7)) return doorThing(r); let it = null; for (const k of keys(r)) it = it || I.get(k);   // (no door to be seen: the whole of what it is in, a hide, a stump, a stone)
      if (!it && r.kind === 'room' && typeof GRM_ROOMS !== 'undefined') { const q = GRM_ROOMS.find(q => 'room:' + q.id === r.id); it = q && q.at && I.get('prop:' + q.at); } it = it && it.box ? it : round(r, 9, .5); return it ? itemThing(it) : doorThing(r);
    }
    for (const [s, q] of L.sprites) if (s.id === r.id || s.id === r.src || s.id === r.key) return bodyThing('s:' + s.id, q.a, .28, Math.max(.35, q.a.h || .5));
    if (r.src === 'tree') return treeThing(r);
    if (r.water || /^water/.test(String(r.src || ''))) return spotThing(r);
    { let best = null, bd = .3; for (const [s, q] of L.sprites) { const d = Math.hypot(s.x - r.x, (s.y - r.y) * ZS); if (d < bd) { bd = d; best = [s, q]; } } if (best) return bodyThing('s:' + best[0].id, best[1].a, .28, Math.max(.35, best[1].a.h || .5)); }
    const it = !/^cv:/.test(r.key) && round(r, 4.5) || /^cv:board/.test(r.key) && [...I.values()].find(q => q.box && /notice|poster/.test(q.key) && Math.hypot((q.box.min.x + q.box.max.x) / 2 - r.x, (q.box.min.z + q.box.max.z) / 2 - r.y * ZS) < 1.6); return it ? itemThing(it) : spotThing(r);
  };
  /** Any model of its own (a stone to lift, a tram): the place is asked for once a frame. */
  V.nodeThing = (key, g, o) => ({ key, kind: 'node', small: true, get box() { return B1.setFromObject(g); }, nodes(add) { if (g.visible) add(g); }, ...o });
  V.itemThing = itemThing; V.bodyThing = bodyThing;
  /** Which of these city houses (their lots) is at this place in the picture, by its front or its roof; or ''. (Houses between you and the camera are cut open, so they are looked through.) */
  V.lotUnder = (sx, sy, of) => {
    if (!V.cityAt) return ''; RC.setFromCamera(N2.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2), S.camera); const o = RC.ray.origin, d = RC.ray.direction, far = o.distanceTo(P0.set(_gw.px, o.y, _gw.py * ZS)) + 40;
    for (let t = 0; t < far; t += .2) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (Math.hypot(x - _gw.px, z - _gw.py * ZS) > 12) continue; const g = V.height(x, z / ZS); if (y < g + .05) return ''; const q = V.cityAt(x, z); if (q && of.includes(q.lot.id) && y < V.cityRoof(x, z)) return q.lot.id; } return '';
  };
  /* ---------- the pointer ---------- */
  V.hitThing = (list, sx, sy, slack) => {
    if (!list.length) return null; RC.setFromCamera(N2.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2), S.camera); const R = RC.ray, one = 2 * Math.tan(S.camera.fov * Math.PI / 360) / S.h; let best = null, bs = 1e9;
    for (const t of list) {
      B0.copy(t.box); if (!R.intersectBox(B0, P0)) { if (!t.small) continue; const c = B0.getCenter(P0), d = c.distanceTo(R.origin); B0.expandByScalar(d * one * (slack || 0)); if (!R.intersectBox(B0, P0)) continue; const s = R.origin.distanceTo(P0) + 1.2; if (s < bs) { bs = s; best = t; } continue; }
      let s = R.origin.distanceTo(P0); if (t.kind === 'item') { let h = null, n = 0; t.it.node.traverse(m => { if (m.isMesh && m.geometry) n += (m.geometry.index ? m.geometry.index.count : 0); }); if (n < 90000) { try { h = RC.intersectObject(t.it.node, true)[0]; } catch (e) { h = null; } if (h) s = h.distance; else if (t.small) s += .5; else if (!t.big) s += 2; else continue; } } else if (t.kind === 'spot') s += 4; else if (t.kind === 'door') s += .1; if (s < bs) { bs = s; best = t; }
    } return best;
  };
  /* ---------- the picture ---------- */
  V.light = (hot, near) => { HOT.want = hot || null; NEAR.want = near || []; };
  let rt = null, quad = null; const ink = new THREE.Color();
  function made() {
    if (rt && (rt.width !== AIR.w || rt.height !== AIR.h)) { rt.dispose(); rt = null; } if (!rt) { rt = new THREE.WebGLRenderTarget(AIR.w, AIR.h, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(AIR.w, AIR.h, THREE.UnsignedIntType); }
    if (!quad) quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tM: { value: null }, tD: { value: null }, nf: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() }, ink: { value: new THREE.Vector3(1, .95, .79) }, k: { value: 0 }, R: { value: 2 }, dark: { value: .3 }, box: { value: new THREE.Vector4() } }, vertexShader: FS_V, fragmentShader: `varying vec2 vUv; uniform sampler2D tM, tD; uniform vec2 nf, px; uniform vec3 ink; uniform float k, R, dark; uniform vec4 box;
      float lin(float d){ return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); } float zm = 1e9;
      float hit(vec2 u){ if (u.x < box.x || u.y < box.y || u.x > box.z || u.y > box.w) return 0.; float d = texture2D(tM, u).x; if (d >= 1.) return 0.; float z = lin(d); if (lin(texture2D(tD, u).x) < z - .05 - .012 * z) return 0.; zm = min(zm, z); return 1.; }
      void main(){ if (texture2D(tM, vUv).x < 1.) discard; float a = 0., b = 0., c = 0.; for (int i = 0; i < 10; i++) { float t = float(i) * .62831853; vec2 d = vec2(cos(t), sin(t)) * px; a += hit(vUv + d * R * .55); b += hit(vUv + d.yx * R); c += hit(vUv + d * R * 2.1); }
        if (a + b + c < .5) discard; float z = lin(texture2D(tD, vUv).x); if (z < zm - .22 - .02 * zm) discard; float l = smoothstep(.01, .2, (a + b) / 20.), s = smoothstep(0., .4, c / 10.) * dark; float al = l + (1. - l) * s; gl_FragColor = vec4(mix(vec3(.06, .04, .02), ink, l / max(al, .001)), al * k); }` }));
    return true;
  }
  /** The program of the line asked for while the curtain is down (89-ready.js): the first thing you came near stopped the picture for a tenth of a second. */
  V.lightAhead = () => { if (quad || !S.r || !AIR.rt) return; const r = S.r, was = r.getRenderTarget(), tm = r.toneMapping; made(); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(null); try { r.compile(quad, AIR.cam); } finally { r.setRenderTarget(was); r.toneMapping = tm; } };
  /** The part of the picture some things cover: [x, y, w, h] from 0 to 1, from the bottom left. */
  const R4 = [0, 0, 1, 1]; function cover(L) { let x0 = 1, y0 = 1, x1 = -1, y1 = -1; for (const t of L) { B0.copy(t.kind === 'tree' ? t.box.clone().expandByScalar(4) : t.box); for (let i = 0; i < 8; i++) { P0.set(i & 1 ? B0.max.x : B0.min.x, i & 2 ? B0.max.y + .1 : B0.min.y, i & 4 ? B0.max.z : B0.min.z).applyMatrix4(S.camera.matrixWorldInverse); if (P0.z > -.1) { R4[0] = R4[1] = 0; R4[2] = R4[3] = 1; return R4; } P0.applyMatrix4(S.camera.projectionMatrix); x0 = Math.min(x0, P0.x); x1 = Math.max(x1, P0.x); y0 = Math.min(y0, P0.y); y1 = Math.max(y1, P0.y); } } const mx = 24 / S.w, my = 24 / S.h; x0 = clamp(x0 / 2 + .5 - mx, 0, 1); x1 = clamp(x1 / 2 + .5 + mx, 0, 1); y0 = clamp(y0 / 2 + .5 - my, 0, 1); y1 = clamp(y1 / 2 + .5 + my, 0, 1); if (x1 - x0 < .001 || y1 - y0 < .001) return null; R4[0] = x0; R4[1] = y0; R4[2] = x1 - x0; R4[3] = y1 - y0; return R4; }
  const cols = [];
  function ring(L, k, wide, dark) {
    const c = cover(L); if (!c) return; const r = S.r, sc = S.scene, C = S.camera, was = sc.children, bg = sc.background, au = sc.matrixWorldAutoUpdate, sm = r.shadowMap, nu = sm.needsUpdate, W = rt.width, H = rt.height, x = Math.floor(c[0] * W), y = Math.floor(c[1] * H), w = Math.ceil(c[2] * W), h = Math.ceil(c[3] * H), add = (n) => { cols.push(n); }; cols.length = 0; for (const n of was) if (n.isLight || n === S.sun.target) cols.push(n); const l0 = cols.length; add.n = L === NEAR.L ? 8 : 0; for (const t of L) { try { t.nodes(add); } catch (e) { /* it has just gone */ } } if (cols.length === l0) return;
    if (V.readyAlone && !V.readyAlone(cols.slice(l0))) return;
    if (V.inside && V.inside.on) { const T = new Set(cols), N = []; sc.traverseVisible(n => { if (!n.isLight || T.has(n)) return; for (let o = n.parent; o; o = o.parent) if (T.has(o)) return; N.push(n); }); for (const n of N) cols.push(n); }   // (a room's lamps hang in the room, not in the scene: with fewer lamps than the room's own picture every surface was a new program, and the card stood still for half a second)
    const ac = r.autoClear, tm = r.toneMapping; try { sc.children = cols; sc.background = null; sc.matrixWorldAutoUpdate = false; sm.needsUpdate = false; C.layers.mask |= V.PAGED; r.autoClear = true; rt.scissorTest = true; rt.scissor.set(x, y, w, h); r.setRenderTarget(rt); r.render(sc, C); } finally { C.layers.mask &= ~V.PAGED; sc.children = was; sc.background = bg; sc.matrixWorldAutoUpdate = au; sm.needsUpdate = nu; }
    const Q = quad.material.uniforms; Q.tM.value = rt.depthTexture; Q.tD.value = AIR.rt.depthTexture; Q.nf.value.set(C.near, C.far); Q.px.value.set(1 / S.w, 1 / S.h); Q.k.value = k; Q.R.value = wide; Q.box.value.set((x + 1) / W, (y + 1) / H, (x + w - 1) / W, (y + h - 1) / H); Q.dark.value = dark;
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(null); r.setScissor(c[0] * S.w, c[1] * S.h, c[2] * S.w, c[3] * S.h); r.setScissorTest(true); r.render(quad, AIR.cam); r.setScissorTest(false); r.autoClear = ac; r.toneMapping = tm;
  }
  /** The lines come and go softly, once a picture (indoors too, where the world's own parts are not asked). */
  let last = -1; function fade(dt) {
    const calm = typeof VB !== 'undefined' && VB.calm(), up = calm ? 1 : dt * 9, off = calm ? 1 : dt * 11, w = HOT.want; if (last === V.frame) return; last = V.frame; if (!V.playing && !(V.inside && V.inside.on)) { HOT.k = NEAR.k = 0; return; }
    if (w && HOT.th && w.key === HOT.th.key) { if (HOT.th !== w) { HOT.th = w; HOT.L = null; } HOT.k = Math.min(1, HOT.k + up); } else if (w) { HOT.th = w; HOT.L = null; HOT.k = Math.min(1, up); } else HOT.k = Math.max(0, HOT.k - off);
    if (NEAR.want && NEAR.want.length) { NEAR.L = NEAR.want; NEAR.k = Math.min(1, NEAR.k + up * .5); } else NEAR.k = Math.max(0, NEAR.k - off); if (quad) { ink.getRGB(P0, THREE.SRGBColorSpace); quad.material.uniforms.ink.value.set(P0.r, P0.g, P0.b); }
  }
  const present = V.present; let where = null; V.present = function () { if (present() === true) return true; if (where !== S.scene) { where = S.scene; HOT.th = HOT.want = HOT.L = null; NEAR.want = []; NEAR.L = []; HOT.k = NEAR.k = 0; }   // (through a door: the line that was fading round something outside is not drawn in the room, whose lamps made a new program of everything in it, most of a second)
    fade(V.dt || .016); if (HOT.k <= .01 && NEAR.k <= .01 || V.photo && V.photo.taking || S.plain) return; try { made(); if (NEAR.k > .01 && NEAR.L.length) ring(NEAR.L, NEAR.k * .34, 1.25, 0); if (HOT.k > .01 && HOT.th) ring(HOT.L || (HOT.L = [HOT.th]), HOT.k * .96, 2.1, .34); } catch (e) { if (!V.light.bad) { V.light.bad = 1; console.error('[garden 3D] outline', e); } } };
  V.parts.push({ name: 'outline', build() { rt = quad = null; doorGeo = discGeo = null; doors.clear(); trees.clear(); pool.length = 0; HOT.th = HOT.want = null; HOT.k = NEAR.k = 0; NEAR.L = []; const c = getComputedStyle(document.documentElement).getPropertyValue('--gx-outline').trim(); if (c) ink.set(c); } });
}
