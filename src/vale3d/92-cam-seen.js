/* ============================================================
   YOU ARE NEVER LOST FROM SIGHT. Whatever comes between the lens and you, of any kind, is noticed in the finished picture itself: six small
   dots over your body are asked of the graphics card, "is anything in front of this?" The answer comes a picture or two later and nobody
   waits for it, so it costs next to nothing and there is no list of kinds to keep: walls, towers, roofs of bridges, crowns, your own things.
     hidden for a moment      a round window opens softly in it over you (uHole, 20-kit.js), whatever it is; twice a second six specks of it are drawn
                              for the length of one picture (uAsk), and as long as the dots still find them the window stays, and two seconds longer: so nothing flickers while you walk along
                              the thing itself stays, and so does its shadow. Under a roof the window is wide: you see the way you walk
     hidden all the same      (the ground itself, a thing that cannot thin) you show through as a soft light shape
     friends                  show through as a soft shape too, always
   The lens goes out of the way first (92-cam-open.js, 92-cam-pick.js). It is so in a scene at a door too (V.shot): an awning over the way does not lie across your face.
     V.hidden(p)   over 0: the window is wanted (a room of a story says 0)      V.holeAt()   lays the window, once a picture, after the lens
     V.seen  { on, hid, cov, open, k }   on: false leaves everything to the old ways;  hid / cov: how many of the six are out of sight / have something before them
   ============================================================ */
{
const DOTS = [[-.07, .98], [.07, .98], [-.09, .74], [.09, .74], [0, .56], [0, .40]], N = DOTS.length, NEAR = .45, SN = V.seen = { on: true, hid: 0, cov: 0, open: false, k: 0, asked: 0, ms: 0 };
let gl = null, r = null, Q = [], state = 0, wait = 0, dots = null, ray = null, hidT = 0, clearT = 0, shape = null; const who = new Map(), feet = new THREE.Vector3();
/* nearer to the lens by NEAR, at the same place in the picture: so grass at your feet and your own arms do not count */
const FORE = `vec4 fore(vec4 p){ return vec4(p.xyz * (1. - ${NEAR} / max(${NEAR + .2}, length(p.xyz))), 1.); }\n`;
function make(scene) {
  const g = new THREE.PlaneGeometry(2, 2), mat = (f) => new THREE.ShaderMaterial({ uniforms: { uRes: U.uRes }, vertexShader: 'uniform vec2 uRes;' + FORE + 'void main(){ vec4 c = projectionMatrix * fore(modelViewMatrix * vec4(0., 0., 0., 1.)); c.xy += position.xy * 3.5 * 2. / uRes * c.w; gl_Position = c; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }', depthFunc: f, depthWrite: false, colorWrite: false, fog: false }), M = [mat(THREE.LessEqualDepth), mat(THREE.GreaterDepth)];
  dots = []; for (let i = 0; i < N * 2; i++) { const m = new THREE.Mesh(g, M[i < N ? 0 : 1]); m.name = 'seen'; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.renderOrder = 60; m.raycast = () => {}; m.visible = false; m.userData.shared = true;
    m.onBeforeRender = () => { if (state !== 1 || Q[i].on || Q[i].did || !gl) return; gl.beginQuery(gl.ANY_SAMPLES_PASSED, Q[i].q); Q[i].on = true; }; m.onAfterRender = () => { if (Q[i].on) { gl.endQuery(gl.ANY_SAMPLES_PASSED); Q[i].on = false; Q[i].did = true; } }; scene.add(m); dots.push(m); }
  ray = (k) => new THREE.ShaderMaterial({ uniforms: { uK: k, uSkyCol: U.uSkyCol }, vertexShader: 'varying vec3 vN, vP;\n#include <common>\n#include <skinning_pars_vertex>\n' + FORE + 'void main(){\n#include <skinbase_vertex>\n#include <beginnormal_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 p = modelViewMatrix * vec4(transformed, 1.); vP = p.xyz; vN = normalMatrix * objectNormal; gl_Position = projectionMatrix * fore(p); }',
    fragmentShader: 'uniform float uK; varying vec3 vN, vP; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(mix(vec3(.16, .27, .42), vec3(1.25, 1.1, .82), smoothstep(.35, .75, f)), uK * mix(.62, 1., smoothstep(.3, .75, f))); }', depthFunc: THREE.GreaterDepth, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false });
  shape = { me: ray({ value: 0 }), all: ray({ value: .9 }) };
}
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
  const lost = on && (SN.hid >= 4 || SN.cov >= N);   /* (between bare twigs a speck of you always shows: all six covered counts too) */ if (lost) { hidT += dt; clearT = 0; } else { hidT = 0; if (SN.cov <= 1) clearT += dt; else clearT = 0; }
  if (!on || !SN.on || onRoof()) SN.open = false; else if (!SN.open) SN.open = hidT > .2; else if (clearT > 2) SN.open = false;
  const to = on && SN.on && hidT > .3 ? 1 : 0; SN.k = clamp(SN.k + (to ? dt / .22 : lost ? 0 : -dt / .25), 0, 1); shape.me.uniforms.uK.value = SN.k * .85; const v = on ? veil('me', me, shape.me) : null, o = who.get('me'); if (v) v.visible = SN.k > .01; else if (o) o.m.visible = false;
  if (V.frame % 10 === 3 && V.live.friends) { const F = V.live.friends; for (const k of [...who.keys()]) if (k !== 'me' && !F.has(k)) { who.get(k).m.removeFromParent(); who.delete(k); } for (const [k, f] of F) { const m = veil(k, f.a, shape.all); if (m) { const p = f.a.root.position; m.visible = SN.on && on && Math.hypot(p.x - feet.x, p.z - feet.z) < 30; } } }
  SN.ms = SN.ms * .98 + (performance.now() - t0) * .02;
} });
/** The window over you: where, how wide, how far open. Wide under a roof (a covered bridge, an arcade, a market hall, a gallery): there you need to see the way you walk. */
/* (on board: under the roof of a car or a cabin, or under a deck) */ const roofed = () => { const O = typeof gardenFloorOn === 'function' && gardenFloorOn(), F = O && O.R.floor[O.part]; return !!F && (F.slabs ? F.slabs.some(b => b[4] > O.ry + 1 && O.lx > b[0] && O.lx < b[1] && O.lz > b[2] && O.lz < b[3]) : F.top > 1.6); };
const HP = new THREE.Vector3(), WIDE = 1.75; let roof = 0, roofT = 0, under = false;
/** In your own house: a cupboard you put before the lens hides you, and there the lens stands still. me: { x, z } (null: no window, while you furnish); items: Map of { g, box, p }. Eight times a second four rays to the body;
    three of them stopped for a quarter of a second opens the window, one or none for a second shuts it. The outdoor lens takes uHead and uHoleK back by itself, the frame after you leave. */
const RW = { t: 0, hid: 0, bad: 0, good: 0, open: false, ray: new THREE.Raycaster(), a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), box: new THREE.Box3(), hit: new THREE.Vector3() }, RH = [.15, .55, .95, 1.25];
V.roomWindow = (me, items, dt, t) => {
  const K = U.uHoleK, c = S.camera; dt = Math.min(.1, dt || 0); if (RW.last == null || t - RW.last > .5 || t < RW.last) { RW.open = false; RW.bad = RW.good = RW.t = RW.hid = 0; K.value = 0; } RW.last = t; if (!me || me.x == null) RW.open = false;
  else {
    if ((RW.t -= dt) <= 0) { RW.t = .125; RW.hid = 0; const near = []; for (const it of items.values()) if (it.box && it.p && it.p.hp !== 'wall' && it.p.hp !== 'rug' && it.p.hp !== 'string' && it.box.max.z > me.z + .1) near.push(it);
      if (near.length) for (const h of RH) { RW.b.set(me.x, h, me.z); RW.d.copy(RW.b).sub(c.position); const l = RW.d.length() - .22; RW.ray.set(c.position, RW.d.normalize()); RW.ray.far = l; for (const it of near) if (RW.ray.ray.intersectBox(it.box, RW.hit) && RW.ray.intersectObject(it.g, true).length) { RW.hid++; break; } } }
    if (RW.hid >= 3) { RW.bad += dt; RW.good = 0; } else { RW.bad = 0; RW.good = RW.hid <= 1 ? RW.good + dt : 0; } if (RW.bad > .25) RW.open = true; else if (RW.good > 1) RW.open = false; }
  K.value = clamp(K.value + (RW.open ? dt / .3 : -dt / .6), 0, 1); if (K.value <= 0 || !me) return; U.uHead.value.y = 0;
  const px = S.r.getPixelRatio() * (S.quality || 1), P = c.projectionMatrix.elements; HP.set(me.x, .72, me.z).applyMatrix4(c.matrixWorldInverse); const d = Math.max(.3, -HP.z); U.uHole.value.set((HP.x * P[0] / d + 1) / 2 * S.w * px, (HP.y * P[5] / d + 1) / 2 * S.h * px, d, 1.15 * P[5] * S.h * px / 2 / d);
};
V.holeAt = () => {
  const K = U.uHoleK, H = U.uHole.value, me = U.uHead.value, dt = Math.min(.1, V.dt || 0), ride = typeof _m6 !== 'undefined' && _m6.ride; if (V.sky && V.sky.gazing || ride && ride.m && ride.m.cage) { K.value = 0; return; }   /* (in the cage of a lift its own bars are not in your way) */
  if (V.t > roofT || V.t < roofT - 1) { roofT = V.t + .2; const c = V.coverAt && V.coverAt(me.x, me.z, me.y + 1), t = c == null && !V.underground && typeof gardenGroundTop === 'function' ? gardenGroundTop(me.x, me.z / ZS, 2) : c; under = !S.cam.low && (t != null && t > me.y + 1.2 || roofed()); }
  roof += ((under ? 1 : 0) - roof) * (1 - Math.exp(-dt * 3)); const go = V.hidden(me) > 0; K.value = clamp(K.value + (go ? dt / .3 : -dt / .6), 0, 1);
  const px = S.r.getPixelRatio() * (S.quality || 1), P = S.camera.projectionMatrix.elements; HP.set(me.x, me.y + .72, me.z).applyMatrix4(S.camera.matrixWorldInverse); const d = Math.max(.3, -HP.z); H.set((HP.x * P[0] / d + 1) / 2 * S.w * px, (HP.y * P[5] / d + 1) / 2 * S.h * px, d, Math.min(S.h * px * .8, WIDE * (1 + .9 * roof) * P[5] * S.h * px / 2 / d));
};
}
