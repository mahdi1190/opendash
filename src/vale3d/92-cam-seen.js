/* ============================================================
   YOU ARE NEVER LOST FROM SIGHT. Whatever comes between the lens and you, of any kind, is noticed in the finished picture itself: six small
   dots over your body are asked of the graphics card, "is anything in front of this?" The answer comes a picture or two later and nobody
   waits for it, so it costs next to nothing and there is no list of kinds to keep: walls, towers, roofs of bridges, crowns, your own things.
     hidden for a moment      a round window opens softly in it over you (uHole, 20-kit.js), whatever it is; twice a second six specks of it are drawn
                              for the length of one picture (uAsk), and as long as the dots still find them the window stays, and two seconds longer: so nothing flickers while you walk along
                              the thing itself stays, and so does its shadow. Under a roof, and where houses hide the street all round you, the window is wide: you see the way you walk
     hidden all the same      (the ground itself, a thing that cannot thin) you show through as a soft light shape
     friends                  show through as a soft shape too, always
   The lens goes out of the way first (92-cam-open.js, 92-cam-pick.js). It is so in a scene at a door too (V.shot): an awning over the way does not lie across your face.
     V.hidden(p)   over 0: the window is wanted (a room of a story says 0)      V.holeAt()   lays the window, once a picture, after the lens
     V.holeOver(x, y, z)   0 to 1: how much of a floor over your head, at that place, the window has taken away. Who stands or sits on it goes with it (the upper deck of a ship), nobody hangs in the air
     V.passes(node, ...parts)   a thing that drives: it goes thin while it is between the lens and you
     V.seen  { on, hid, cov, open, k }   on: false leaves everything to the old ways;  hid / cov: how many of the six are out of sight / have something before them
   ============================================================ */
{
const DOTS = [[-.07, .98], [.07, .98], [-.09, .74], [.09, .74], [0, .56], [0, .40]], N = DOTS.length, NEAR = .45, SN = V.seen = { on: true, hid: 0, cov: 0, open: false, k: 0, asked: 0, ms: 0 };
let gl = null, r = null, Q = [], state = 0, wait = 0, dots = null, ray = null, hidT = 0, clearT = 0, shape = null; const who = new Map(), feet = new THREE.Vector3();
/* nearer to the lens by NEAR, at the same place in the picture: so grass at your feet and your own arms do not count */
const FORE = `vec4 fore(vec4 p){ return vec4(p.xyz * (1. - ${NEAR} / max(${NEAR + .2}, length(p.xyz))), 1.); }\n`;
function make(scene) {
  const g = new THREE.PlaneGeometry(2, 2), mat = (f) => new THREE.ShaderMaterial({ uniforms: { uRes: U.uRes }, vertexShader: 'uniform vec2 uRes;' + FORE + 'void main(){ vec4 c = projectionMatrix * fore(modelViewMatrix * vec4(0., 0., 0., 1.)); c.xy += position.xy * 3.5 * 2. / uRes * c.w; gl_Position = c; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }', depthFunc: f, depthWrite: false, colorWrite: false, fog: false }), M = [mat(THREE.LessEqualDepth), mat(THREE.GreaterDepth)];
  dots = []; for (let i = 0; i < N * 2; i++) { const m = new THREE.Mesh(g, M[i < N ? 0 : 1]); m.name = 'seen'; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.renderOrder = 60; m.raycast = () => {}; m.visible = false; m.userData.shared = m.userData.soon = true;
    m.onBeforeRender = () => { if (state !== 1 || Q[i].on || Q[i].did || !gl) return; gl.beginQuery(gl.ANY_SAMPLES_PASSED, Q[i].q); Q[i].on = true; }; m.onAfterRender = () => { if (Q[i].on) { gl.endQuery(gl.ANY_SAMPLES_PASSED); Q[i].on = false; Q[i].did = true; } }; scene.add(m); dots.push(m); }
  ray = (k) => new THREE.ShaderMaterial({ uniforms: { uK: k, uSkyCol: U.uSkyCol }, vertexShader: 'varying vec3 vN, vP;\n#include <common>\n#include <skinning_pars_vertex>\n' + FORE + 'void main(){\n#include <skinbase_vertex>\n#include <beginnormal_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 p = modelViewMatrix * vec4(transformed, 1.); vP = p.xyz; vN = normalMatrix * objectNormal; gl_Position = projectionMatrix * fore(p); }',
    fragmentShader: 'uniform float uK; varying vec3 vN, vP; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(mix(vec3(.16, .27, .42), vec3(1.25, 1.1, .82), smoothstep(.35, .75, f)), uK * mix(.62, 1., smoothstep(.3, .75, f))); }', depthFunc: THREE.GreaterDepth, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false });
  shape = { me: ray({ value: 0 }), all: ray({ value: .9 }) };
}
/** Through a door (66-inside.js): nobody asks these parts in a room, and a friend's shape went in with their body and showed through every desk. */
SN.rest = () => { for (const o of who.values()) o.m.visible = false; };
/** The soft shape of somebody, for where they are out of sight: their own body again, drawn only where something is before it. */
function veil(id, a, mat) { const o = who.get(id), b = a && a.mesh; if (o && o.b === b) return o.m; if (o) { o.m.removeFromParent(); who.delete(id); } if (!b || !b.skeleton) return null; const m = new THREE.SkinnedMesh(b.geometry, mat); m.bind(b.skeleton, b.bindMatrix); m.boundingSphere = b.boundingSphere; m.boundingBox = b.boundingBox; m.castShadow = m.receiveShadow = false; m.renderOrder = 59; m.raycast = () => {}; m.userData.shared = true; b.parent.add(m); who.set(id, { b, m }); return m; }
/** Up on a house the lens goes over the ridge (V.riseFor): no hole in the slates you stand on. */
const onRoof = () => typeof _tops !== 'undefined' && _tops.on && !!V.cityAt && !!V.cityAt(U.uHead.value.x, U.uHead.value.z);
/** The last answers, when they are there. */
function answers() { for (const q of Q) if (q.did && !gl.getQueryParameter(q.q, gl.QUERY_RESULT_AVAILABLE)) return false; let hid = 0, cov = 0; for (let i = 0; i < N; i++) { const seen = Q[i].did && gl.getQueryParameter(Q[i].q, gl.QUERY_RESULT), over = Q[i + N].did && gl.getQueryParameter(Q[i + N].q, gl.QUERY_RESULT); if (over) { cov++; if (!seen) hid++; } } SN.hid = hid; SN.cov = cov; SN.asked++; return true; }
V.parts.push({ name: 'seen', build(S1) { gl = null; r = null; Q = []; state = 0; who.clear(); SN.open = false; SN.k = 0; hidT = clearT = 0; make(S1.scene); }, frame(dt) {
  const t0 = performance.now(), me = V.live.me, on = V.playing && (!V.cine || V.cine === VB.cine) && !(V.inside && V.inside.on) && !!me && me.root.visible && !(V.sky && V.sky.gazing) && V.frame > 6;
  if (S.r !== r) { r = S.r; gl = r && r.getContext(); if (!gl || !gl.createQuery) { gl = null; return; } Q = dots.map(() => ({ q: gl.createQuery(), on: false, did: false })); state = 0; }
  if (!gl) return;
  if (state === 2) { if (answers()) { state = 0; wait = SN.open ? 24 : 2; } else if (++wait > 60) { state = 0; wait = 0; } } else if (state === 1) { state = 2; wait = 0; U.uAsk.value = 0; for (const m of dots) m.visible = false; }
  if (state === 0 && --wait <= 0) { if (on) { const c = Math.cos(S.cam.yaw), s = Math.sin(S.cam.yaw), h = me.root.scale.y, low = S.cam.low ? 1 : .92; feet.copy(U.uHead.value); for (let i = 0; i < N * 2; i++) { const d = DOTS[i % N], m = dots[i]; m.position.set(feet.x + c * d[0], feet.y + d[1] * h * low, feet.z - s * d[0]); m.updateMatrix(); m.matrixWorldNeedsUpdate = true; m.visible = true; if (i < N) { const px = S.r.getPixelRatio() * (S.quality || 1); v1.copy(m.position).project(S.camera); U.uDots.value[i].set((v1.x + 1) / 2 * S.w * px, (v1.y + 1) / 2 * S.h * px); } } U.uAsk.value = 1; for (const q of Q) q.did = false; state = 1; } else { SN.hid = SN.cov = 0; wait = 6; } }
  /* what follows from it: hidden for a moment, and the wall opens; when nothing at all is before you any more, it shuts again */
  const lc = S.camera.position, lost = on && Math.hypot(lc.x - feet.x, lc.y - feet.y - .8, lc.z - feet.z) > 1.25 /* (so near, only your own hair is before you) */ && (SN.hid >= 4 || SN.cov >= N);   /* (between bare twigs a speck of you always shows: all six covered counts too) */ if (lost) { hidT += dt; clearT = 0; } else { hidT = SN.cov > 2 ? Math.max(0, hidT - dt * .5) : 0; /* (a gap between two leaves as you go by is no free view) */ if (SN.cov <= 1) clearT += dt; else clearT = 0; }
  if (!on || !SN.on || onRoof()) SN.open = false; else if (!SN.open) SN.open = hidT > .14; else if (clearT > 2) SN.open = false;
  const to = on && SN.on && hidT > .3 ? 1 : 0; SN.k = clamp(SN.k + (to ? dt / .22 : lost ? 0 : -dt / .25), 0, 1); shape.me.uniforms.uK.value = SN.k * .85; const v = on ? veil('me', me, shape.me) : null, o = who.get('me'); if (v) v.visible = SN.k > .01 && !V.talkLens; else if (o) o.m.visible = false;
  if (V.frame % 10 === 3 && V.live.friends) { const F = V.live.friends; for (const k of [...who.keys()]) if (k !== 'me' && !F.has(k)) { who.get(k).m.removeFromParent(); who.delete(k); } for (const [k, f] of F) { const m = veil(k, f.a, shape.all); if (m) { const p = f.a.root.position; m.visible = SN.on && on && !V.talkLens /* (in the picture of a talk nobody is out of sight) */ && Math.hypot(p.x - feet.x, p.z - feet.z) < 30; } } }
  SN.ms = SN.ms * .98 + (performance.now() - t0) * .02;
} });
/* THE WALL YOU HOLD ON TO, STAND AT OR HAVE BEHIND YOU STAYS SHUT. A plane with you and the lens both before it hides nothing of you, nor does anything beyond it (92 lays up to three, 20-kit.js keeps them shut).
   The wall climbed on is known; the others are felt for by one short level ray a picture, eight ways round in turn, and only while the window is open. A wall that lies between you and the lens has the lens behind its plane: it opens as ever. */
const PL = [0, 1, 2].map(() => ({ n: new THREE.Vector3(), d: 0, k: 0, on: false })), FELT = Array(8).fill(null), FAR9 = 4.5; let turn = 0, earthT = -9, earthy = false;
const same = (p, q) => p.n.x * q.nx + p.n.y * q.ny + p.n.z * q.nz > .96 && Math.abs(p.d - q.d) < .3;
function walls(me, dt, on) {
  const O = U.uHoleO.value; if (!on) { FELT.fill(null); PL.forEach((p, i) => { p.k = 0; p.on = false; O.setComponent(i, 0); }); return; }
  const W = V.wall, c = S.camera.position, y = me.y + .75, cl = typeof gardenClimbing === 'function' && gardenClimbing() && _lp.r.cl, L = []; if (!W || !W.ray) return;
  /* what counts: the body wholly before it and the lens too (d: n . p of the plane) */ const take = (nx, ny, nz, d, far) => { const b = nx * me.x + ny * y + nz * me.z - d, l = nx * c.x + ny * c.y + nz * c.z - d; if (l > .15 && b > -.05) L.push({ nx, ny, nz, d, far, to: sstep(.15, .5, l) }); };
  if (cl && cl.N) { const n = cl.N; take(n[0], n[1], n[2], n[0] * cl.h[0] + n[1] * cl.h[1] + n[2] * cl.h[2] - .2, -1); }
  { const a = turn * Math.PI / 4, q = W.ray(me.x, y, me.z, Math.sin(a), 0, Math.cos(a), FAR9); FELT[turn] = q && !q.back && q.d > .04 && Math.abs(q.ny) < .7 ? { nx: q.nx, ny: q.ny, nz: q.nz, d: q.nx * q.x + q.ny * q.y + q.nz * q.z } : null; turn = (turn + 1) % 8; }
  for (const f of FELT) if (f) take(f.nx, f.ny, f.nz, f.d, f.nx * me.x + f.ny * y + f.nz * me.z - f.d); L.sort((a, b) => a.far - b.far);
  const want = []; for (const q of L) { if (want.length > 2) break; if (!want.some(w => w.nx * q.nx + w.ny * q.ny + w.nz * q.nz > .96)) want.push(q); }
  for (const p of PL) { const q = p.k > 0 && want.find(w => same(p, w)); if (q) { q.has = true; p.n.set(q.nx, q.ny, q.nz); p.d = q.d; p.to = q.to; } else p.to = 0; } for (const q of want) if (!q.has) { const p = PL.find(p => p.k <= 0 && !p.to); if (p) { p.n.set(q.nx, q.ny, q.nz); p.d = q.d; p.to = q.to; } }
  const quick = U.uHoleK.value < .15; PL.forEach((p, i) => { p.k = quick ? p.to : p.k + clamp(p.to - p.k, -dt / .3, dt / .2); U.uHoleP.value[i].set(p.n.x, p.n.y, p.n.z, p.d); O.setComponent(i, p.k); });
}
/** Only earth between you and the lens: no window helps there, it would open the wall before the earth for nothing. */
function earthOnly(me) { if (V.t < earthT && V.t > earthT - 1) return earthy; earthT = V.t + .2; earthy = false; const W = V.wall, c = S.camera.position; if (V.underground || !W || !W.land) return false; for (let i = 1; i < 10 && !earthy; i++) { const k = i / 10, x = lerp(me.x, c.x, k), z = lerp(me.z, c.z, k); earthy = W.land(x, z) > lerp(me.y + 1.3, c.y, k) + .1; } return earthy; }
/** The window over you: where, how wide, how far open. Wide under a roof (a covered bridge, an arcade, a market hall, a gallery): there you need to see the way you walk. */
/* (on board: under the roof of a car or a cabin, or under a deck) */ const roofed = () => { const O = typeof gardenFloorOn === 'function' && gardenFloorOn(), F = O && O.R.floor[O.part]; return !!F && (F.slabs ? F.slabs.some(b => b[4] > O.ry + 1 && O.lx > b[0] && O.lx < b[1] && O.lz > b[2] && O.lz < b[3]) : F.top > 1.6); };
const HP = new THREE.Vector3(), WIDE = 1.75; let roof = 0, roofT = 0, under = false;
/** Houses between the lens and the street all round you (a lane with a row of houses on your side of the picture): then the window is as wide as under a roof, so you see where you go and the lens need not move. Asked five times a second, and only while the window is open:
    six points round you on the street, four of them behind houses for .4 s make it wide, two or fewer for 1.2 s narrow again. */
const pent = { on: false, bad: 0, good: 0 }, shutIn = (me) => { if (S.cam.low || V.underground || !(V.hidden(me) > 0)) { pent.bad = 0; if (U.uHoleK.value <= 0) pent.on = false; return pent.on; } let m = 0; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; if (V.wallBetween(me.x + Math.cos(a) * 2.6, me.y + .6, me.z + Math.sin(a) * 2.6)) m++; } pent.bad = m >= 4 ? pent.bad + .2 : 0; pent.good = m <= 2 ? pent.good + .2 : 0; if (pent.bad > .3) pent.on = true; else if (pent.good > 1.1) pent.on = false; return pent.on; };
/** In your own house: a cupboard you put before the lens hides you, and there the lens stands still. me: { x, z } (null: no window, while you furnish); items: Map of { g, box, p }. Eight times a second four rays to the body;
    three of them stopped for a quarter of a second opens the window, one or none for a second shuts it. The outdoor lens takes uHead and uHoleK back by itself, the frame after you leave. */
const RW = { t: 0, hid: 0, bad: 0, good: 0, open: false, ray: new THREE.Raycaster(), a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), box: new THREE.Box3(), hit: new THREE.Vector3() }, RH = [.2, .45, .7, .92];
V.roomWindow = (me, items, dt, t) => {
  const K = U.uHoleK, c = S.camera; dt = Math.min(.1, dt || 0); if (RW.last == null || t - RW.last > .5 || t < RW.last) { RW.open = false; RW.bad = RW.good = RW.t = RW.hid = 0; K.value = 0; } RW.last = t; walls(null, 0, false); if (!me || me.x == null) RW.open = false;
  else {
    if ((RW.t -= dt) <= 0) { RW.t = .125; RW.hid = 0; const near = []; for (const it of items.values()) if (it.box && it.p && it.p.hp !== 'wall' && it.p.hp !== 'rug' && it.p.hp !== 'string' && it.box.max.z > me.z + .1) near.push(it);
      if (near.length) for (const h of RH) { RW.b.set(me.x, h, me.z); RW.d.copy(RW.b).sub(c.position); const l = RW.d.length() - .22; RW.ray.set(c.position, RW.d.normalize()); RW.ray.far = l; for (const it of near) if (RW.ray.ray.intersectBox(it.box, RW.hit) && RW.ray.intersectObject(it.g, true).length) { RW.hid++; break; } } }
    if (RW.hid >= 3) { RW.bad += dt; RW.good = 0; } else { RW.bad = 0; RW.good = RW.hid <= 1 ? RW.good + dt : 0; } if (RW.bad > .25) RW.open = true; else if (RW.good > 1) RW.open = false; }
  K.value = clamp(K.value + (RW.open ? dt / .3 : -dt / .6), 0, 1); if (K.value <= 0 || !me) return; U.uHead.value.y = 0;
  const px = S.r.getPixelRatio() * (S.quality || 1), P = c.projectionMatrix.elements; HP.set(me.x, .72, me.z).applyMatrix4(c.matrixWorldInverse); const d = Math.max(.3, -HP.z); U.uHole.value.set((HP.x * P[0] / d + 1) / 2 * S.w * px, (HP.y * P[5] / d + 1) / 2 * S.h * px, d, 1.15 * P[5] * S.h * px / 2 / d);
};
const HQ = new THREE.Vector3(); V.holeOver = (x, y, z) => {   /* (the same sum as HOLE_CUT in 20-kit.js, for one point) */
  const k = U.uHoleK.value, H = U.uHole.value; if (H.w * k < .5 || y < U.uHead.value.y + .8) return 0; const c = S.camera, P = c.projectionMatrix.elements, px = S.r.getPixelRatio() * (S.quality || 1); HQ.set(x, y, z).applyMatrix4(c.matrixWorldInverse); const d = -HQ.z, hd = H.z - d; if (d < .1 || hd < .36) return 0;
  return 1 - sstep(.75, 1.05, Math.hypot((HQ.x * P[0] / d + 1) / 2 * S.w * px - H.x, (HQ.y * P[5] / d + 1) / 2 * S.h * px - H.y) / (H.w * k * lerp(.5, 1, sstep(.36, 2, hd))));
};
V.holeAt = () => {
  const K = U.uHoleK, H = U.uHole.value, me = U.uHead.value, dt = Math.min(.1, V.dt || 0), ride = typeof _m6 !== 'undefined' && _m6.ride; if (V.sky && V.sky.gazing || ride && ride.m && ride.m.cage) { K.value = 0; walls(null, 0, false); return; }   /* (in the cage of a lift its own bars are not in your way) */
  if (V.t > roofT || V.t < roofT - 1) { roofT = V.t + .2; const c = V.coverAt && V.coverAt(me.x, me.z, me.y + 1), t = c == null && !V.underground && typeof gardenGroundTop === 'function' ? gardenGroundTop(me.x, me.z / ZS, 2) : c; under = !S.cam.low && (t != null && t > me.y + 1.2 || roofed() || shutIn(me)); }
  roof += ((typeof gardenBuildOn === 'function' && gardenBuildOn() ? 2.4 : under ? 1 : 0) /* (building: the ground all round you, not only yourself) */ - roof) * (1 - Math.exp(-dt * 3)); const go = V.hidden(me) > 0 && !earthOnly(me); walls(me, dt, go || K.value > 0); K.value = clamp(K.value + (go ? dt / .22 : -dt / .6), 0, 1);
  const px = S.r.getPixelRatio() * (S.quality || 1), P = S.camera.projectionMatrix.elements; HP.set(me.x, me.y + .72, me.z).applyMatrix4(S.camera.matrixWorldInverse); const d = Math.max(.3, -HP.z); H.set((HP.x * P[0] / d + 1) / 2 * S.w * px, (HP.y * P[5] / d + 1) / 2 * S.h * px, d, Math.min(S.h * px * (.46 + .34 * roof), WIDE * (1 + .9 * roof) * P[5] * S.h * px / 2 / d));
};
/* WHAT DRIVES BETWEEN THE LENS AND YOU (a tram, a train, a cart, a boat) is as long as the picture is wide: the round window would leave you a hole in a wall that rushes by. So all of it goes thin while it is
   between you, a fifth of a second before it comes and until it has passed. Never what you are in or on yourself. V.passes(node, ...): said once by whoever makes a thing that drives; the first leads, the others are parts of it that keep its pace. */
const PASS = new Map(), pI = new THREE.Matrix4(), pM = new THREE.Matrix4(), pB = new THREE.Box3(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), po = new THREE.Vector3();
V.passes = (n, ...more) => { if (n) PASS.set(n, { all: [n, ...more.filter(Boolean)], k: 0, box: null, t: -9, x: null, z: 0, vx: 0, vz: 0 }); };
const boxOf = (n, r) => { r.t = V.t; n.updateWorldMatrix(true, true); pI.copy(n.matrixWorld).invert(); const B = new THREE.Box3(), go = (o) => { if (!o.visible || o.isSkinnedMesh) return; if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.union(pB.copy(o.geometry.boundingBox).applyMatrix4(pM.multiplyMatrices(pI, o.matrixWorld))); } for (const c of o.children) go(c); }; for (const o of r.all) { if (o !== n) o.updateWorldMatrix(true, true); go(o); } r.box = B.isEmpty() ? null : B; };
const cuts = (b, p, q, m) => { let a = 0, z = 1; for (const n of ['x', 'y', 'z']) { const d = q[n] - p[n], lo = b.min[n] - m - p[n], hi = b.max[n] + m - p[n]; if (Math.abs(d) < 1e-6) { if (lo > 0 || hi < 0) return false; continue; } const u = Math.min(lo / d, hi / d), v = Math.max(lo / d, hi / d); a = Math.max(a, u); z = Math.min(z, v); if (a > z) return false; } return true; };
V.parts.push({ name: 'passing', build() { for (const [n, r] of PASS) { let o = n; while (o.parent) o = o.parent; if (r.had && o !== S.scene) PASS.delete(n); } }, frame(dt) {
  const me = U.uHead.value, c = S.camera.position, on = SN.on && V.playing && !V.underground && !(V.inside && V.inside.on) && (!V.cine || V.cine === VB.cine) && !(V.photo && V.photo.on);
  for (const [n, r] of PASS) {
    if (!n.parent) { if (r.had) { for (const o of r.all) V.melt.veil(o, 0); PASS.delete(n); } continue; } r.had = true; const p = n.position, near = on && n.visible && Math.min(Math.hypot(p.x - me.x, p.z - me.z), Math.hypot(p.x - c.x, p.z - c.z)) < 22; let hit = false;
    if (near) { if (V.t > r.t + 3 || V.t < r.t) boxOf(n, r); const h = Math.min(.1, dt) || .016; if (r.x != null) { const q = 1 - Math.exp(-h * 8); r.vx += (clamp((p.x - r.x) / h, -20, 20) - r.vx) * q; r.vz += (clamp((p.z - r.z) / h, -20, 20) - r.vz) * q; } r.x = p.x; r.z = p.z;
      if (r.box && Math.max(r.box.max.x - r.box.min.x, r.box.max.z - r.box.min.z) > 1.6) { n.updateWorldMatrix(true, false); pI.copy(n.matrixWorld).invert(); po.set(me.x, me.y + .7, me.z).applyMatrix4(pI); const B = r.box, mine = po.x > B.min.x - .1 && po.x < B.max.x + .1 && po.z > B.min.z - .1 && po.z < B.max.z + .1 && po.y > B.min.y; if (!mine) for (const t of [0, .2]) { pa.set(c.x - r.vx * t, c.y, c.z - r.vz * t).applyMatrix4(pI); for (const u of [.35, 1.15]) { pb.set(me.x - r.vx * t, me.y + u, me.z - r.vz * t).applyMatrix4(pI); if (cuts(B, pa, pb, .12)) { hit = true; break; } } if (hit) break; } } }
    else { r.x = null; r.vx = r.vz = 0; } const k = clamp(r.k + (hit ? dt / .2 : -dt / .35), 0, 1); if (k !== r.k || k) { r.k = k; for (const o of r.all) V.melt.veil(o, k * .625); }
  }
} });
}
