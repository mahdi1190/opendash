/* ============================================================
   THE RIDES, what they share: things swept along a line, steam, people of the town in the seats, the seat rule.
   The sums (where a train is now) are src/app/94-garden-ride-0rules.js; getting on and off is -1core.js. Here it is only drawn.
     V.SEATS[kind] = { n, at(j, T, out) -> {x, y, z, ry, rx?, rz?, pose}, off }     in the vehicle's own space: +z forward, +x its left
     V.rideClock()                everybody's seconds
     RK.sweep(k, f, s0, s1, step, prof, c, o)     a profile [[x, y]...] drawn along f(s) -> {x, z, h, yaw}
     RK.puff(x, y, z, size, kind, vx, vz)         a ball of steam (0), smoke (1), low steam (2): one draw for all there is
     RK.sit(kind of ride, R, car)                 the town's own passengers, by the hash of the trip: the same people on every screen
   ============================================================ */
const RK = V.rideKit = { jobs: [], parts: [], boats: [], T: 0 };
{
const SEATS = V.SEATS = V.SEATS || {}; V.rideClock = () => gardenRideClock(); V.rideStep = () => gardenRideStep();
RK.calm = () => typeof gardenMotionOn === 'function' && !gardenMotionOn();
RK.ground = (x, y) => V.height(x, y); RK.wet = (x, y) => { const h = V.height(x, y), w = V.waterY(x, y); return w > h + .03 ? w : null; };
RK.far = (x, z) => { const f = U.uFocus.value; return Math.hypot(x - f.x, z - f.z); };
/** A thing put where the sums say. */
RK.put = (g, q) => { g.position.set(q.x, q.y, q.z); g.rotation.set(-(q.pitch || 0), q.yaw, q.roll || 0, 'YXZ'); return g; };
/** Work done a slice at a time, never more than a few milliseconds of one frame: fn may be a generator, it goes on where it yielded. */
RK.job = (fn, x, z) => { RK.jobs.push({ fn, x, z }); };
/* A model writes down its pieces when it is asked for; they are cut later, a few milliseconds a frame, nearest first. Its mesh is there at once and empty. */
const PIECES = ['box', 'brick', 'turn', 'cyl', 'cone', 'ball', 'lump', 'tube', 'slab', 'sheet', 'geo', 'raw'], NONE = new THREE.BufferGeometry(); NONE.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); NONE.setAttribute('normal', new THREE.Float32BufferAttribute([], 3)); /* (with it: else the card is asked for a program of its own, a second long, to draw nothing) */ NONE.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
RK.kit = (seed) => { const k = new Kit(seed); k.eco = .006; k.dust = .16; k.F = []; let hold = k.todo = []; k.later = (fn) => { hold.push([fn, null, k.m.clone(), k.vary, k.shade, k.surf]); return k; }; for (const n of PIECES) k[n] = (...a) => k.todo ? (k.todo.push([n, a, k.m.clone(), k.vary, k.shade, k.surf]), k) : Kit.prototype[n].apply(k, a); return k; };
function* pour(k) { const T = k.todo || []; k.todo = null; let t = performance.now(); for (const q of T) { k.m = q[2]; k.vary = q[3]; k.shade = q[4]; k.surf = q[5]; if (q[1]) Kit.prototype[q[0]].apply(k, q[1]); else q[0](k); if (performance.now() - t > 2) { yield; t = performance.now(); } } yield; return V.markPack ? yield* V.markPack(k) : k.build(); }
const fill = (k, m) => { const p = () => m.position; RK.job(function* () { const g = k.made9 || (k.made9 = yield* pour(k)); V.spent(k); if (m.dead) { g.dispose(); return; } m.geometry = g; V.noDust(m); }); RK.jobs[RK.jobs.length - 1].at = p; return m; };
/** Its lens may open it, snow never lies on it: what people sit in and hold. */
let dry = null; RK.dry = () => dry || (dry = V.detail && V.detail.mat ? V.detail.mat('ridedry', { fDecl: V.GLSL_HOLE, fColor: V.HOLE_CUT + ' v3Dry = 1.;' }) : V.mats.solid);
/** It stands still and stops whoever walks into it (84a-solid.js); a platform's height is stepped up on. */
RK.firm = (m, what) => { m.userData.solid = what; m.userData.step = .36; return m; };
RK.mesh = (k, mat, o) => fill(k, V.mesh(NONE, mat || V.mats.solid, o));
/** Each of them by itself: one in trouble never stops the others (94-garden-live-0guard.js). */
/* (and what is well out of the picture, and so far off that nobody waits for it here, runs on in every fourth one, with the seconds of all four) */
const about = (p) => RK.far(p.x, p.z) < 66 || V.inEye(p.x, p.y + 3, p.z, 28), away = (l) => { const m = l.meshes && l.meshes[0] ? l.meshes : null, p = l.eq || (l.hull || l.bk || l.m || {}).position; return m ? !about(m[0].c.position) && !about(m[1].c.position) : !!p && p.x !== undefined && !about(p); };
RK.each = (L, run, dt0) => { let i = 0; for (const l of L) if (!gardenRests(l)) try { let dt = dt0; i++; if (V.lean && !V.covered) { dt = l.owe9 = (l.owe9 || 0) + dt0; if ((V.frame + i) % 4 && away(l)) continue; l.owe9 = 0; } run(l, dt); } catch (e) { gardenStumbles(l, e, 'drawing a ' + (l.R && l.R.kind || 'ride')); } };
/** Free for somebody on foot, whatever you are doing yourself (for a swimmer it is the water that is free). */
RK.foot = (x, y) => { const s = _ght.swim; _ght.swim = null; try { return _gwFree(x, y); } finally { _ght.swim = s; } };
/** The plank from a small boat's side to the bank while she lies there: a floor that is there for a while (94-garden-ride-4floor.js).
    o: { x: half her width, y: her boards, z: how far along, stop(i): { x, z }, dry(x, z): how high the bank is there, null for water, late: seconds before it is laid }
    rect(q, g): that piece of floor, or null;  draw(m, q, g): the model (RK.plank) where it lies. */
RK.gang = (o) => {
  const C = new Map(), L = [0, 0, 0, 0, 0, null], M = [L], late = o.late || (() => 0), by = (q) => q.stop < 0 ? 0 : Math.min(sstep(.4, 1.6, q.stood - late(q)), sstep(.1, 1.1, q.left));
  const at = (q, g) => { const p = o.stop(q.stop), c = Math.cos(g.yaw), n = Math.sin(g.yaw), sd = (p.x - g.x) * c - (p.z - g.z) * n < 0 ? -1 : 1, k = q.stop * 2 + (sd > 0 ? 1 : 0), r = C.get(k); if (r && Math.hypot(r.x - g.x, r.z - g.z) < .06 && (r.X || V.t - r.t < 1)) return r.X ? r : null; const b = { sd, X: 0, h: 0, t: V.t, x: g.x, z: g.z }; C.set(k, b); for (let x = o.x + .1; x < 3.4; x += .1) { const h = o.dry(g.x + c * sd * x + n * o.z, g.z - n * sd * x + c * o.z); if (h != null && Math.abs(h - g.y - o.y) < 1.4) { b.X = x + .2; b.h = h; return b; } } return null; };
  return {
    rect(q, g) { if (by(q) < .93) return null; const b = at(q, g); if (!b) return null; const y = b.h + .03 - g.y; L[2] = o.z - .19; L[3] = o.z + .19; if (b.sd > 0) { L[0] = o.x - .17; L[1] = b.X; L[4] = o.y; L[5] = { up: [0, y], gate: [1, 0] }; } else { L[0] = -b.X; L[1] = .17 - o.x; L[4] = y; L[5] = { up: [0, o.y], gate: [-1, 0] }; } return M; },
    draw(m, q, g) { const u = by(q), b = u > .02 ? at(q, g) : null; m.visible = !!b; if (!b) return; const c = Math.cos(g.yaw), n = Math.sin(g.yaw), a = b.sd * (o.x - .1), e = b.sd * b.X, y0 = g.y + o.y + .02, y1 = b.h + .02, l = Math.abs(e - a); m.position.set(g.x + c * a + n * o.z, y0, g.z - n * a + c * o.z); m.rotation.set(-Math.atan2(y1 - y0, l), Math.atan2(c * b.sd, -n * b.sd), 0, 'YXZ'); m.scale.set(.72, 1, Math.max(.05, Math.hypot(l, y1 - y0) * u)); },
  };
};
RK.many = (fn, n, mat) => { const k = RK.kit('ride-many'); fn(k); const m = new THREE.InstancedMesh(NONE, mat || V.mats.solid, n); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.things.add(m); return fill(k, m); };
RK.sweep = (k, f, s0, s1, step, prof, c, o) => {
  if (k.todo && k.later) return k.later((q) => RK.sweep(q, f, s0, s1, step, prof, c, o));
  const n = Math.max(1, Math.ceil((s1 - s0) / step)), P = [], N = [], I = [], q = {}, m = prof.length; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; f(s, q); const cx = Math.cos(q.yaw), sx = Math.sin(q.yaw), pr = typeof prof[0] === 'function' ? prof[0](s, q) : prof; for (let j = 0; j < pr.length - 1; j++) { const a = pr[j], b = pr[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (const p of [a, b]) { P.push(q.x + p[0] * cx, q.h + p[1], q.z - p[0] * sx); N.push(nx * cx, ny, -nx * sx); } } }
  const w = P.length / 3 / (n + 1); for (let i = 0; i < n; i++) for (let j = 0; j < w; j += 2) { const a = i * w + j, b = a + 1, d = a + w, e = d + 1; I.push(a, b, d, b, e, d); } void m; return k.raw(P, N, I, c, Object.assign({ shade: 0 }, o));
};
/** Set down across the line: everything made in fn stands at f(s), x across, z along. */
RK.at = (k, f, s, o, fn) => { const q = f(s, {}); return k.group(Object.assign({ x: q.x, y: q.h, z: q.z, ry: q.yaw }, o), fn); };

/* ---------- steam and smoke: one cloud, its puffs flown by the card ---------- */
const PN = 260; let puffs = null, pi = 0, pA = null, pB = null, pC = null, last = 0;
RK.puff = (x, y, z, size, kind, vx, vz) => { if (!puffs) return; const i = pi = (pi + 1) % PN; pA.setXYZW(i, x, y, z, V.t); pB.setXYZW(i, size, kind, Math.random(), 1); pC.setXY(i, vx || 0, vz || 0); for (const a of [pA, pB, pC]) { a.addUpdateRange(i * a.itemSize, a.itemSize); a.needsUpdate = true; } last = V.t; puffs.visible = true; };
const puffBuild = () => {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); pA = new THREE.InstancedBufferAttribute(new Float32Array(PN * 4).fill(-99), 4); pB = new THREE.InstancedBufferAttribute(new Float32Array(PN * 4), 4); pC = new THREE.InstancedBufferAttribute(new Float32Array(PN * 2), 2); g.setAttribute('aA', pA); g.setAttribute('aB', pB); g.setAttribute('aV', pC); g.instanceCount = PN;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uWind: U.uWind, uNight: U.uNight, uSunCol: U.uSunCol, uSkyCol: U.uSkyCol }, vertexShader: `attribute vec4 aA, aB; attribute vec2 aV; uniform float uTime; uniform vec2 uWind; varying vec2 vU; varying float vA, vS, vK;
    void main(){ float life = aB.y > 1.5 ? 1.3 : aB.y > .5 ? 5. : 3.4, u = (uTime - aA.w) / life, r = aB.z; vec4 e = vec4(0.); vA = 0.; vU = uv; vS = r; vK = aB.y; if (u >= 0. && u < 1. && aB.w > 0.) { float t = uTime - aA.w, up = aB.y > 1.5 ? .25 : 1.; vec3 p = aA.xyz; p.y += up * (1.5 * (1. - exp(-t * 1.6)) + .34 * t); p.xz += aV * (1. - exp(-t * 1.5)) * .66 + uWind * t * t * .11 + vec2(sin(t * 1.3 + r * 40.), cos(t * 1.1 + r * 23.)) * .13 * t; float s = aB.x * (.55 + 2.6 * (1. - exp(-t * .9))); e = viewMatrix * vec4(p, 1.); float a = r * 6.3 + t * (r - .5), c = cos(a), q = sin(a); e.xy += mat2(c, q, -q, c) * position.xy * s; vA = smoothstep(0., .05, u) * pow(1. - u, 1.6); } gl_Position = vA > 0. ? projectionMatrix * e : vec4(2., 2., 2., 1.); }`,
    fragmentShader: `varying vec2 vU; varying float vA, vS, vK; uniform float uNight; uniform vec3 uSunCol, uSkyCol; void main(){ vec2 q = vU * 2. - 1.; float an = atan(q.y, q.x), d = length(q) + sin(an * 3. + vS * 19.) * .09 + sin(an * 5. - vS * 31.) * .05; float a = smoothstep(1., .2, d) * vA * (vK > .5 && vK < 1.5 ? .42 : .62); if (a < .012) discard; vec3 day = mix(vec3(.93, .93, .94), vec3(1., .97, .92) * (.7 + .3 * uSunCol), .5 + .5 * q.y); if (vK > .5 && vK < 1.5) day *= vec3(.62, .61, .62); gl_FragColor = vec4(mix(day, vec3(.17, .19, .28), uNight * .86), a); }` });
  puffs = new THREE.Mesh(g, m); puffs.frustumCulled = false; puffs.renderOrder = 5; puffs.visible = false; S.scene.add(puffs);
};

/* ---------- the town's own passengers: a few sitters made once from the vale's people, drawn many at a time ---------- */
const SIT = 9, CAP = 26, dolls = []; let seated = 0;
/** An actor, sat down and still, as one plain model. */
function* bake(a) {
  a.root.updateMatrixWorld(true); const P = [], C = [], G = [], I = [], v = new THREE.Vector3(), inv = new THREE.Matrix4().copy(a.root.matrixWorld).invert(), L = []; a.root.traverse(m => L.push(m)); for (const m of L) {
    if (!m.isMesh || !m.visible || !m.geometry.attributes.color) continue; let on = true; for (let p = m; p && p !== a.root; p = p.parent) if (!p.visible) on = false; if (!on) continue; yield; const g = m.geometry, b = P.length / 3, n = g.attributes.position.count, col = g.attributes.color, gl = g.attributes.glow; for (let i = 0; i < n; i++) { if (i % 300 === 299) yield; m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); P.push(v.x, v.y, v.z); C.push(col.getX(i), col.getY(i), col.getZ(i)); G.push(gl ? gl.getX(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); else for (let i = 0; i < n; i++) I.push(b + i); };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(G, 1)); g.setIndex(I); yield; g.computeVertexNormals(); yield; return g;
}
const LOOKS = [['man', 31, { hat: 'bowler', style: 'coat', main: '#4f4a44', prop: 'umbrella', trim: '#8c4a34' }], ['man', 32, { hat: 'wide', style: 'dress', main: '#5d4a63', prop: 'basket', trim: '#d29a28' }], ['man', 33, { hat: 'cap', style: 'waistcoat', main: '#7a5236', prop: 'pie', trim: '#2f7590', fur: '#a8714b' }], ['man', 34, { hat: 'straw', style: 'dress', main: '#3f5d54', prop: 'book', trim: '#a8486a', fur: '#8f5f3f' }], ['man', 35, { hat: 'cap', style: 'coat', main: '#3c5262', prop: 'none', trim: '#6f8a3a', fur: '#6e4a34' }], ['man', 36, { hat: 'wide', style: 'coat', main: '#6b3a34', prop: 'stick', trim: '#d0b070', fur: '#e0b08c' }], ['badger', 3], ['hen', 4], ['fox', 12]];
function* doll(i) { let a = null; try { a = new Actor(V.folkSpec(LOOKS[i][0], LOOKS[i][2] || null, 'rider' + LOOKS[i][1]), true); a.root.visible = false; while (!a.building.next().done) yield; a.building = null; a.root.removeFromParent(); /* (off the stage till the shape is taken: whoever stands there out of the picture has all that hangs on the joints put away, 92b-still.js, and a badger was left without its snout) */ yield; for (let n = 0; n < 12; n++) { a.set({ x: 0, y: 0, yaw: 0, speed: 0, pose: 'sit', lift: 0, ground: 0 }); a.frame(.2, 3 + i); if (n % 3 === 2) yield; } a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.root.visible = true; if (a.bodies) a.mesh.geometry = a.bodies[1]; const g = yield* bake(a), m = new THREE.InstancedMesh(g, V.mats.actor, CAP); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aGo', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1)); S.actors.add(m); dolls.push(m); } catch (e) { console.warn('[ride] rider', e); } finally { if (a) a.remove(); } }
const _M = new THREE.Matrix4(), _P = new THREE.Vector3(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S = new THREE.Vector3(), _st = {};
/** Seats filled for this trip: every stop some get off and some get on. Never your seat, never a friend's; and there is always room left. */
RK.LOOKS = LOOKS; RK.dolls = () => dolls.length;
/** The last one put down goes with the deck under them, where the round window takes it away over your head (V.holeOver). */
const thin = (m, q) => { const A = m.geometry.attributes.aGo, i = m.count - 1, k = V.holeOver ? V.holeOver(q.x, q.y - .36, q.z) : 0; if (A.array[i] !== k) { A.array[i] = k; A.needsUpdate = true; } };
/** One of them, sat on a seat (gardenRideSeat): which look, and turned a little. */
RK.doll = (look, q, turn) => { const m = dolls[look]; if (!m || m.count >= CAP || RK.quietRiders) return false; _M.compose(_P.set(q.x, q.y - .345, q.z), _Q.setFromEuler(_E.set(-(q.pitch || 0), q.yaw + (turn || 0), q.roll || 0, 'YXZ')), _S.setScalar(1)); m.setMatrixAt(m.count++, _M); thin(m, q); seated++; const d = RK.far(q.x, q.z); if (d < RK.sitNear) RK.sitNear = d; return true; };
RK.sit = (R, car, tripOf, full, d) => {
  if (R.folk && R.floor) { RK.folk(R, car, d); return; }   /* (they get on and off by themselves: 56r-ride-7folk.js) */
  if (!dolls.length || d > 62 || RK.quietRiders) return; const W = gardenRideWho(R, car), mine = _ride.on && _ride.on.R === R && _ride.on.car === car ? _ride.on.seat : -1; if (mine >= 0) W.set(mine, 1);
  for (let k = 0; k < R.seats; k++) { const P = R.parts[R.parts.length - 1 - R.parts.slice().reverse().findIndex(p => p.from <= k)]; if (P.crew) continue; const trip = tripOf(k), seed = hash2(k * 13 + car * 101 + 7, trip); if (seed > full) continue; if (W.has(k)) continue; let near = false; if (mine >= 0) near = Math.abs(mine - k) === 1 && P.from <= mine && mine < P.from + P.n && hash2(k, trip + 5) < .5; if (near) continue; const q = gardenRideSeat(R, car, k, _st); if (!q || q.pose !== 'sit') continue; const m = dolls[Math.floor(hash2(k + 31, trip + car * 7) * dolls.length)]; if (m.count >= CAP) continue; _M.compose(_P.set(q.x, q.y - .345, q.z), _Q.setFromEuler(_E.set(-q.pitch, q.yaw + (hash2(k, trip) - .5) * .3, q.roll, 'YXZ')), _S.setScalar(.94 + hash2(k, 3) * .1)); m.setMatrixAt(m.count++, _M); thin(m, q); seated++; { const d = RK.far(q.x, q.z); if (d < RK.sitNear) RK.sitNear = d; } }
};

/* ---------- letters, posts, lamps that several rides use ---------- */
RK.words = (k, t, h, c, o) => { try { if (V.words) V.words(k, String(t).toUpperCase(), h, c, o); } catch (e) { /* a plain board */ } };
/** A name on two legs, read from either side. */
RK.board = (k, t, o) => k.group(o || {}, () => { const w = Math.max(1.1, String(t).length * .145 + .3); for (const s of [-1, 1]) { k.box(.07, 1.45, .07, '#f0e7d3', { x: s * (w / 2 - .06), r: .012 }); k.ball(.055, '#f0e7d3', { x: s * (w / 2 - .06), y: 1.5, seg: 8, rows: 6 }); } k.box(w, .36, .045, '#2f4a3c', { y: .98, r: .012 }); for (const s of [0, Math.PI]) k.group({ y: 1.09, ry: s }, () => { RK.words(k, t, .17, '#f6eed9', { z: .03 }); }); k.box(w + .06, .035, .07, '#f0e7d3', { y: 1.34, r: .008 }); k.box(w + .06, .035, .07, '#f0e7d3', { y: .95, r: .008 }); });
RK.lamp = (k, o) => k.group(o || {}, () => { k.cyl(.085, .06, .12, '#2e3a36', { seg: 10 }); k.cyl(.034, .028, 1.75, '#2e3a36', { y: .1, seg: 8 }); k.tube([[0, 1.8, 0], [0, 1.98, .02], [0, 2.02, .16], [0, 1.95, .26]], .016, '#2e3a36', { seg: 6 }); k.turn([[0, .1], [.12, .02], [.13, 0], [.05, .08]], '#2e3a36', { y: 1.86, z: .26, seg: 10 }); k.ball(.062, '#ffe3ab', { y: 1.84, z: .26, glow: 2.2, seg: 8, rows: 6, vary: 0 }); });
const _wl = []; RK.lampAt = (x, z, h) => { const l = V.lamp ? V.lamp(x, z / ZS, h || 1.8, '#ffc777', 6) : null; if (l) _wl.push(l); return l; };

/* ---------- once a frame ---------- */
const JOB = 4; RK.ms = 0; RK.max = 0;
V.parts.push({ name: 'ride-kit', build() { RK.jobs.length = 0; RK.now = null; dolls.length = 0; puffBuild(); for (let i = 0; i < SIT; i++) { RK.job(function* () { yield* doll(i); }); RK.jobs[RK.jobs.length - 1].late = 1; } for (const p of RK.parts) if (p.build) p.build(); }, frame(dt, t) {
  if (!V.playing || typeof _gw === 'undefined') return; const t0 = performance.now(); RK.T = gardenRideClock();
  if (RK.jobs.length || RK.now) { const f = U.uFocus.value, nw = V.justOpened(), no = nw ? 45 : 20; /* (the garden has just opened: what has no place yet is not taken for something beside you, and what is far off waits for what is near) */ let b = 0; if (!RK.now) { let bd = 1e9; for (let i = 0; i < RK.jobs.length; i++) { const j = RK.jobs[i], p = j.at && j.at(), d = j.late ? 60 : p ? (p.x || p.z ? Math.hypot(p.x - f.x, p.z - f.z) + 1 : no + 5) : j.x == null ? no : Math.hypot(j.x - f.x, j.z - f.z); if (d < bd) { bd = d; b = i; } } RK.jobs[b].near = bd < 45; } const may = nw && !(RK.now || RK.jobs[b]).near && V.nearWanted && V.nearWanted() ? 0 : Math.max(V.mayTake('rides', JOB, 3), (RK.now || RK.jobs[b]).near ? JOB : 0), j = may ? RK.now || RK.jobs.splice(b, 1)[0] : null, lg = RK.log || (RK.log = []); if (j) { do { const tj = performance.now(); let go = false; try { const r = j.it ? j.it.next() : j.fn(); if (r && typeof r.next === 'function') { j.it = r; go = true; } else go = !!(j.it && !r.done); } catch (e) { console.error('[ride job]', e); go = false; } const e = performance.now() - tj; if (e > (j.big || 0)) j.big = e; RK.now = go ? j : null; if (!go && j.big > 3 && lg.length < 200) lg.push([Math.round(j.big * 10) / 10, String(j.fn).slice(0, 90)]); } while (RK.now && performance.now() - t0 < may); V.took(t0); } }   // (on the purse of all who build, but for what stands near: beside it, a passenger was sewn in the same picture as a tree, a walker and a wall)
  const t1 = performance.now(); for (const m of dolls) m.count = 0; seated = 0; RK.sitNear = 1e9; for (const p of RK.parts) { try { p.frame(dt, t); } catch (e) { gardenStumbles(p, e, 'rides: ' + p.name); } } for (const m of dolls) { m.visible = m.count > 0; m.castShadow = RK.sitNear < 26 && !(_ride.on && _ride.on.R.kind === 'balloon'); if (m.count) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; } }
  if (puffs && puffs.visible) { if (V.t - last > 5.2) puffs.visible = false; } const e = performance.now() - t1; RK.ms = lerp(RK.ms, e, .04); RK.max = Math.max(RK.max * .995, e); RK.job1 = Math.max((RK.job1 || 0) * .99, t1 - t0); RK.seated = seated;
} });
void SEATS;
}
