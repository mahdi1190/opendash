/* ============================================================
   YOU ARE NEVER LOST FROM SIGHT. Whatever comes between the lens and you, of any kind, is noticed in the finished picture itself: six small
   dots over your body are asked of the graphics card, "is anything in front of this?" The answer comes a picture or two later and nobody
   waits for it, so it costs next to nothing and there is no list of kinds to keep: walls, towers, roofs of bridges, crowns, your own things.
     hidden for a moment      a gap with clean sides opens in it (uHole, 20-kit.js), whatever it is; four times a second six specks of it are drawn
                              for the length of one picture (uAsk), and as long as the dots still find them the gap stays: so nothing flickers while you walk along
     hidden all the same      (the ground itself, a thing that cannot thin) you show through as a soft light shape
     friends                  show through as a soft shape too, always
   It is so in a scene at a door too (V.shot): an awning over the way does not lie across your face.
   Houses with rooms and trees go their own way first (92-cam-open.js, 79-fade.js).
     V.seen  { on, hid, cov, open, k }   on: false leaves everything to the old ways;  hid / cov: how many of the six are out of sight / have something before them
   ============================================================ */
{
const DOTS = [[-.07, .98], [.07, .98], [-.09, .74], [.09, .74], [0, .56], [0, .40]], N = DOTS.length, NEAR = .55, SN = V.seen = { on: true, hid: 0, cov: 0, open: false, k: 0, asked: 0, ms: 0 };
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
  if (state === 2) { if (answers()) { state = 0; wait = SN.open ? 13 : 2; } else if (++wait > 60) { state = 0; wait = 0; } } else if (state === 1) { state = 2; wait = 0; U.uAsk.value = 0; for (const m of dots) m.visible = false; }
  if (state === 0 && --wait <= 0) { if (on) { const c = Math.cos(S.cam.yaw), s = Math.sin(S.cam.yaw), h = me.root.scale.y, low = S.cam.low ? 1 : .92; feet.copy(U.uHead.value); for (let i = 0; i < N * 2; i++) { const d = DOTS[i % N], m = dots[i]; m.position.set(feet.x + c * d[0], feet.y + d[1] * h * low, feet.z - s * d[0]); m.updateMatrix(); m.matrixWorldNeedsUpdate = true; m.visible = true; if (i < N) { const px = S.r.getPixelRatio() * (S.quality || 1); v1.copy(m.position).project(S.camera); U.uDots.value[i].set((v1.x + 1) / 2 * S.w * px, (v1.y + 1) / 2 * S.h * px); } } U.uAsk.value = 1; for (const q of Q) q.did = false; state = 1; } else { SN.hid = SN.cov = 0; wait = 6; } }
  /* what follows from it: hidden for a moment, and the wall opens; when nothing at all is before you any more, it shuts again */
  const lost = on && SN.hid >= 4; if (lost) { hidT += dt; clearT = 0; } else { hidT = 0; if (SN.cov <= 1) clearT += dt; else clearT = 0; }
  const turning = V.opened && V.opened.some(B => B.k < 1 && B.until > V.t); if (!on || !SN.on || V.underground || onRoof()) SN.open = false; else if (!SN.open) { SN.open = hidT > (turning ? .34 : .12); if (SN.open && V.camForce && V.camForce()) { SN.open = false; hidT = 0; } } else if (clearT > .35) SN.open = false;
  const to = on && SN.on && hidT > .3 ? 1 : 0; SN.k = clamp(SN.k + (to ? dt / .22 : lost ? 0 : -dt / .25), 0, 1); shape.me.uniforms.uK.value = SN.k * .85; const v = on ? veil('me', me, shape.me) : null, o = who.get('me'); if (v) v.visible = SN.k > .01; else if (o) o.m.visible = false;
  if (V.frame % 10 === 3 && V.live.friends) { const F = V.live.friends; for (const k of [...who.keys()]) if (k !== 'me' && !F.has(k)) { who.get(k).m.removeFromParent(); who.delete(k); } for (const [k, f] of F) { const m = veil(k, f.a, shape.all); if (m) { const p = f.a.root.position; m.visible = SN.on && on && Math.hypot(p.x - feet.x, p.z - feet.z) < 30; } } }
  SN.ms = SN.ms * .98 + (performance.now() - t0) * .02;
} });
/** How far off, along the ground, the thing is that hides p: what the picture says goes before what the boxes say. */
{ const h0 = V.hidden; V.hidden = (p) => { if (onRoof()) return 0; const o = h0(p); return SN.open ? Math.min(o || 9, .45) : o; }; }
}
