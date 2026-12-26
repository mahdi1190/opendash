/* ============================================================
   THE FISH IN THE WATER, OUT OF DOORS. Every bite comes from a fish you can see (src/app/94-garden-fish-6school.js), so every fish of that list near the view is
   drawn here: a dark shape just under the surface, its tail beating, its length the fish's own. Also a friend's line and float.
     V.shoal        the list as drawn: Map of the fish's number -> { x, z, yaw, a }
   Indoors the same fish are real models (67-rooms.js).
   ============================================================ */
{
const MAX = 28, N = 13, SH = V.shoal = new Map();
/** One flat fish: a strip of N cross-pieces from the nose (x = .5) to the end of the tail (x = -.5). The shape is worked out in the shader from how thin the fish is. */
const strip = () => { const p = [], ix = []; for (let i = 0; i < N; i++) for (const s of [-1, 1]) p.push(i / (N - 1), s, 0); for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
const THIN = { eel: .035, pike: .075, slim: .09, torpedo: .095, needle: .05, loach: .06, herring: .08, newt: .07 };
let me = null, at, put, thin = new Map();
function make() {
  const g = strip(), at2 = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), pu = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); at = at2; put = pu; at.setUsage(THREE.DynamicDrawUsage); put.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', at); g.setAttribute('aPut', put); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uTime: U.uTime, uNight: U.uNight },
    vertexShader: `attribute vec4 aAt, aPut; varying float vS, vA; uniform float uTime;
      void main() { float u = position.x, L = aPut.x, th = aPut.y; float body = pow(max(sin(3.14159 * pow(min(u / .8, 1.), .72)), 0.), .8) * th, tail = smoothstep(.76, 1., u) * th * 1.15 * step(.045, th); float w = max(max(body, tail), th * .16 * step(.05, u) * step(u, .9));
        w += th * .7 * smoothstep(.09, .0, abs(u - .34)) * step(.06, th); float x = (.5 - u) * L, z = position.y * w * L + sin(aPut.w - u * 5.) * .11 * L * u * u;
        float c = cos(aAt.w), s = sin(aAt.w); vec4 q = viewMatrix * vec4(aAt.x + x * c + z * s, aAt.y, aAt.z - x * s + z * c, 1.); vS = position.y; vA = aPut.z; gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying float vS, vA; uniform float uNight; void main() { float e = 1. - smoothstep(.55, 1., abs(vS)); gl_FragColor = vec4(mix(vec3(.015, .09, .14), vec3(.01, .03, .07), uNight), vA * mix(.35, 1., e)); }` });
  me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 3; S.scene.add(me);
}
const thinOf = (id) => { let q = thin.get(id); if (q == null) { let s = ''; try { const d = gardenFishDef(id), l = d && (d.look || d.art || d.o); s = l && l.s || ''; } catch (e) { s = ''; } q = THIN[s] || .125; thin.set(id, q); } return q; };
/** How long the shape is, in cells: a minnow can still be seen, a monster is as long as a person is tall. */
const long = (cm) => clamp(.3 + Math.pow(Math.max(4, cm || 20), .62) * .062, .4, 1.9);
function fishes(dt, t) {
  const seen = new Set(); let n = 0; const fx = U.uFocus.value.x, fz = U.uFocus.value.z, far = 15 + S.cam.dist * .8;
  if (typeof _gfs !== 'undefined' && !V.underground) for (const f of _gfs.list.values()) {
    const x = f.sx == null ? f.x : f.sx, y = f.sy == null ? f.y : f.sy; if (n >= MAX || !Number.isFinite(x) || x > GARDEN_WORLD.roomX - 1 || Math.abs(x - fx) > far || Math.abs(y * ZS - fz) > far) continue; const z = y * ZS, wy = V.waterY(x, y); seen.add(f.u);
    let q = SH.get(f.u); if (!q) SH.set(f.u, q = { x, z, yaw: -(f.heading || 0), a: 0, ph: (f.u * 7.3) % 6.28, sp: 0, dip: 0 }); const L = long(f.cm), hooked = f.st === 4, F = hooked ? lineOf(f.to) : null, tx = F ? F.x : x, tz = F ? F.z : z, dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz), s = d / Math.max(dt, .001); q.sp += (Math.min(s, 6) - q.sp) * Math.min(1, dt * 4);
    let want = q.yaw; if (hooked) want = q.yaw + Math.sin(t * 7 + q.ph) * .5; else if (f.st === 1 || f.st === 2 || f.st === 3) { const l = lineOf(f.to); if (l && Math.hypot(l.x - x, l.z - z) > .12) want = Math.atan2(-(l.z - z), l.x - x); } else if (d > .004) want = Math.atan2(-dz, dx); let e = want - q.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); q.yaw += e * (1 - Math.exp(-dt * (f.st === 5 ? 12 : 5)));
    const k = 1 - Math.exp(-dt * 10); if (d > 4) { q.x = tx; q.z = tz; } else { q.x += dx * k; q.z += dz * k; } q.ph += dt * (hooked ? 22 : 4 + q.sp * 5); const nose = f.st === 2 || f.st === 3 || hooked ? L * .5 : 0;   // (at the float it is the nose that touches, not the middle)
    q.a += ((f.st === 5 ? 0 : .74) - q.a) * Math.min(1, dt * (f.st === 5 ? 1.6 : 2)); const c = Math.cos(q.yaw), sn = Math.sin(q.yaw); at.setXYZW(n, q.x - c * nose, wy + .014, q.z + sn * nose, q.yaw); put.setXYZW(n, L, thinOf(f.id), q.a * (V.iceAt(q.x, q.z / ZS) ? .4 : 1) * clamp((wy - V.height(q.x, q.z / ZS)) / .12, 0, 1), -q.ph); n++;
  }
  for (const k of [...SH.keys()]) if (!seen.has(k)) SH.delete(k);
  me.geometry.instanceCount = n; me.visible = n > 0; if (n) { at.needsUpdate = put.needsUpdate = true; }
}
/** Where slot w's float is (0 is this computer's own when nobody else is about). */
function lineOf(w) {
  const mine = typeof _gfsSlot === 'function' ? _gfsSlot() : 0, F = _gw.fishing; if ((w == null || w === mine) && F && F.bx != null) return { x: F.bx, z: F.by * ZS };
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A.w === w && A.fish) return { x: A.fish.bx, z: A.fish.by * ZS }; return F && F.bx != null ? { x: F.bx, z: F.by * ZS } : null;
}
/* ---------- a friend's line ---------- */
const FL = new Map(), tp = new THREE.Vector3();
function floats(dt, t) {
  const seen = new Set(); if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) {
    const F = A.fish, r = LV.friends.get(k); if (!F || F.bx == null || A.away || !r || !r.a.root.visible) continue; seen.add(k); let q = FL.get(k);
    if (!q) { const b = new Kit('bob'); b.ball(.055, '#f7f1e4', { y: -.02 }); b.ball(.056, '#3f78c8', { y: 0, sy: .8 }); b.cyl(.012, .008, .1, '#3f78c8', { y: .04 }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48), 3)); q = { bob: V.mesh(b, mats.actor), line: new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#f5f2e8', transparent: true, opacity: .7 })), st: '', t: 0, nx: 0 }; q.line.frustumCulled = false; S.actors.add(q.bob, q.line); FL.set(k, q); }
    if (q.st !== F.state || q.bx !== F.bx || q.by !== F.by) { if (F.state === 'bite' || F.state === 'reel') V.splash(F.bx, F.by * ZS, .7); if (F.state === 'land') V.splash(F.bx, F.by * ZS, 1.6); q.st = F.state; q.t = 0; q.nx = 0; q.bx = F.bx; q.by = F.by; } q.t += dt;
    r.yaw = Math.atan2(F.bx - A.x, (F.by - A.y) * ZS); const h = r.a.held && r.a.held.R, R = V.rodTip; r.a.root.updateWorldMatrix(true, true); if (h && R) h.localToWorld(tp.set(R[0], R[1], R[2])); else { r.a.J.handR.getWorldPosition(tp); tp.y += .7; }
    let x = F.bx, z = F.by * ZS, y = V.waterY(F.bx, F.by) + Math.sin(t * 2.4 + 1) * .012, sag = .22; if (F.state === 'cast' && q.t < .7) { const u = clamp((q.t - .15) / .5, 0, 1); x = lerp(tp.x, x, u); z = lerp(tp.z, z, u); y = lerp(tp.y, y, u * u) + Math.sin(u * Math.PI) * 1.1; if (u >= 1 && !q.hit) { q.hit = 1; V.ring(F.bx, F.by * ZS, .14); } } else if (F.state === 'bite') { y -= .05 + Math.sin(t * 22) * .03; sag = .08; } else if (F.state === 'reel') { x += Math.sin(t * 2.3) * .3; z += Math.cos(t * 1.9) * .2; sag = .015; if (q.t > q.nx) { q.nx = q.t + .45; V.ring(x, z, .13); } } else q.hit = 0;
    q.bob.position.set(x, y, z); q.bob.visible = q.line.visible = F.state !== 'land'; const P = q.line.geometry.attributes.position; for (let i = 0; i < 16; i++) { const u = i / 15; P.setXYZ(i, lerp(tp.x, x, u), lerp(tp.y, y + .08, u) - Math.sin(u * Math.PI) * sag, lerp(tp.z, z, u)); } P.needsUpdate = true;
  }
  for (const [k, q] of FL) if (!seen.has(k)) { S.actors.remove(q.bob, q.line); q.line.geometry.dispose(); q.line.material.dispose(); FL.delete(k); }
}
V.parts.push({ name: 'shoal', build() { SH.clear(); FL.clear(); make(); }, frame(dt, t) { if (typeof _gw === 'undefined' || !V.playing || !me) { if (me) me.visible = false; return; } fishes(dt, t); floats(dt, t); } });
}
