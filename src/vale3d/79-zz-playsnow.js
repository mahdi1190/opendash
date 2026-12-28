/* ============================================================
   SNOWBALLS, the picture (the throwing: src/app/94-garden-zz-9play-4snow.js): the balls, the way one will fly, hats that come off, snowmen that lose their heads,
   the walls of the two forts and the villagers behind them.
     V.gamekit.folk(key, look, {x, y, yaw, sp, pose}, dt) -> Actor | null     somebody the rules move, made in slices, gone when no longer asked for
     V.gamekit.folkOf(key)   V.gamekit.actorOf(slot | 'me')   V.gamekit.hatOff(actor, seed)
   ============================================================ */
{
const PL = V.gamekit, SN = '#eef3f8', SH = '#d5e0ec', M4 = new THREE.Matrix4(), P3 = new THREE.Vector3(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3();
/* ---------- bodies the rules move ---------- */
const FOLK = new Map(); let turn = 0;
PL.folkOf = (key) => { const r = FOLK.get(key); return r && r.a || null; };
PL.actorOf = (w) => (w === 'me' ? LV.me : (LV.friends.get(w) || {}).a || null);
PL.folk = (key, look, B, dt) => {
  if (Math.hypot(B.x - U.uFocus.value.x, B.y * ZS - U.uFocus.value.z) > 48) return null; let r = FOLK.get(key); if (!r) FOLK.set(key, r = { g: V.residentSteps(look || _ctyPassRow('k-play-' + key).look, key) }); r.turn = turn;
  if (r.g) { const ms = V.mayTake('street folk', 2, 2), t0 = performance.now(); if (ms) { do { const q = r.g.next(); if (q.done) { r.a = q.value; r.g = null; break; } } while (performance.now() - t0 < ms); V.took(t0); } } const a = r.a; if (!a) return null;
  const g = B.ground == null ? V.stand(B.x, B.y, 0) : B.ground; a.set({ x: B.x, y: B.y, yaw: B.yaw || 0, speed: B.sp || 0, pose: B.pose || (B.sp > .1 ? 'walk' : 'idle'), lift: B.lift || 0, ground: g, look: 0 }); a.gy = g; a.frame(dt, V.t); return a;
};
/* ---------- hats ---------- */
const HATS = [];
PL.hatOff = (a, n) => {
  if (!a || !a._hat || !a.J || !a.J.hat || a._bare) return false; let m; try { a.root.updateMatrixWorld(true); m = V.hatOf(a._hat); a.J.hat.matrixWorld.decompose(m.position, m.quaternion, m.scale); } catch (e) { return false; }
  const u = (Number(n) || 0) * 2.4 + a.yaw + Math.PI, x = m.position; a._bare = 1; S.actors.add(m); HATS.push({ a, m, vx: Math.sin(u) * 1.5, vz: Math.cos(u) * 1.5, vy: 3.4, s: 5 + ((Number(n) || 0) % 3), t: 0, x: x.x, z: x.z }); return true;
};
function hats(dt) {
  for (let i = HATS.length - 1; i >= 0; i--) { const h = HATS[i], p = h.m.position; h.t += dt; if (!h.down) { h.vy -= 9 * dt; p.x += h.vx * dt; p.z += h.vz * dt; p.y += h.vy * dt; h.m.rotateX(h.s * dt); h.m.rotateZ(h.s * .6 * dt); const g = V.stand(p.x, p.z / ZS, 0) + .03; if (p.y < g && h.vy < 0) { p.y = g; h.down = 1; h.m.rotation.set(.12, h.m.rotation.y, .1); V.fx('snow', { x: p.x, y: g, z: p.z, n: 4 }); } }
    if (h.a.J && h.a.J.hat) h.a.J.hat.scale.setScalar(.0001); const gone = !h.a.root.parent; if (h.t > 7 || gone) { S.actors.remove(h.m); if (!h.m.userData.shared) h.m.geometry.dispose(); h.a._bare = 0; if (h.a.J && h.a.J.hat) h.a.J.hat.scale.setScalar(1); if (!gone && h.t > 7) { h.a.gesture && h.a !== LV.me && h.a.gesture('readup', .1); } HATS.splice(i, 1); } }
}
/* ---------- the balls, and the way one will fly ---------- */
const BALL = k => { k.lump(.085, SN, { det: 2, lump: .1 }); }; let balls = null, dots = null, held = null; const MAX = 42;
function ballsFrame(t) {
  const L = _sno.balls; if (!balls) { if (!L.length) return; const m = PL.prop('ball', BALL); balls = new THREE.InstancedMesh(m.geometry, mats.actor, MAX); balls.frustumCulled = false; balls.castShadow = true; S.actors.add(balls); } balls.visible = L.length > 0; balls.count = Math.min(MAX, L.length);
  for (let i = 0; i < balls.count; i++) { const b = L[i]; Q4.setFromAxisAngle(P3.set(1, 0, 0), b.t * 9); M4.compose(P3.set(b.x, b.h, b.y * ZS), Q4, S3.setScalar(1)); balls.setMatrixAt(i, M4); if ((b.puff || 0) < t) { b.puff = t + .05; V.fx('snow', { x: b.x, y: b.h, z: b.y * ZS, n: 1, up: .1, out: .1 }); } } if (balls.count) balls.instanceMatrix.needsUpdate = true;
}
function aim() {
  const A = gardenSnowAim(); if (!A || !A.P.length) { if (dots) dots.visible = false; return; } if (!dots) { dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.034, 8, 6), new THREE.MeshBasicMaterial({ color: '#e2703a', transparent: true, opacity: .92, depthWrite: false, fog: false }), 24); dots.frustumCulled = false; dots.renderOrder = 8; S.actors.add(dots); }
  dots.visible = true; dots.count = Math.min(24, A.P.length); for (let i = 0; i < dots.count; i++) { M4.makeScale(1, 1, 1).scale(S3.setScalar(1.15 - i * .02)); M4.setPosition(A.P[i][0], A.P[i][1], A.P[i][2]); dots.setMatrixAt(i, M4); } dots.instanceMatrix.needsUpdate = true; const e = A.P[A.P.length - 1]; if ((aim.t = (aim.t || 0) - 1) <= 0) { aim.t = 5; V.mark('ring', { x: e[0], z: e[2], size: .3, c: '#e2703a', a: .8, life: .16, grow: 0 }); }
}
function inHand() { const a = LV.me, on = _sno.n > 0 && a && a.J && a.J.handR; if (!on) { if (held && held.parent) held.parent.remove(held); return; } if (!held) { held = PL.prop('ball', BALL); held.position.set(0, -.07, .05); } if (held.parent !== a.J.handR) a.J.handR.add(held); }
/* ---------- snowmen ---------- */
const COAL = '#26282c';
const MAN = [k => { k.lump(.52, SN, { det: 2, lump: .09, flat: .5, y: .03, sx: 1.1, sy: .3, shade: .1 }); k.lump(.36, SN, { det: 2, lump: .07, y: .3, sy: .93, shade: .16 }); },
  (k, v) => { k.lump(.265, SN, { det: 2, lump: .07, y: .73, sy: .95, shade: .14 }); for (let i = 0; i < 3; i++) k.ball(.024, COAL, { y: .63 + i * .09, z: .256 - Math.abs(i - 1) * .008, seg: 8, rows: 6 }); for (const s of [-1, 1]) { const y = .8 + (v % 3 - 1) * .05 * s; k.tube([[s * .22, .78, 0], [s * .4, y + .06, .03], [s * .56, y + .16, .06]], .014, '#5a4232', { seg: 6 }); k.tube([[s * .5, y + .12, .05], [s * .57, y + .1, .1]], .008, '#5a4232', { seg: 5 }); k.tube([[s * .5, y + .12, .05], [s * .52, y + .22, .04]], .008, '#5a4232', { seg: 5 }); } },
  (k, v) => { const C = ['#8f2f33', '#2f5a63', '#8a6a24', '#4b3f6b'][v % 4]; k.lump(.19, SN, { det: 2, lump: .06, y: 1.08, shade: .12 }); for (const s of [-1, 1]) k.ball(.022, COAL, { x: s * .066, y: 1.13, z: .172, seg: 8, rows: 6 }); k.tube([[0, 1.075, .17], [.006, 1.07, .27], [.012, 1.05, .36]], .02, '#c96f2c', { seg: 7 }); for (let i = -2; i <= 2; i++) k.ball(.0125, COAL, { x: i * .035, y: 1.0 + Math.abs(i) * .012 * (v % 5 ? 1 : -1), z: .172 - Math.abs(i) * .006, seg: 6, rows: 5 });
    const R = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; R.push([Math.sin(a) * .185, .925 + Math.cos(a) * .012, Math.cos(a) * .185]); } k.tube(R, .042, C, { seg: 8 }); k.slab([[-.045, -.26], [.045, -.26], [.05, 0], [-.05, 0]], .03, C, { x: .1, y: .92, z: .21, bevel: .01 });
    if (v % 2) { k.cyl(.2, .2, .02, '#2a2523', { y: 1.23, seg: 20 }); k.cyl(.125, .135, .2, '#2a2523', { y: 1.335, seg: 18 }); k.cyl(.137, .137, .035, C, { y: 1.262, seg: 18 }); } else { k.lump(.17, C, { det: 2, lump: .05, y: 1.2, sy: .62 }); k.ball(.05, '#efe6d4', { y: 1.33, seg: 9, rows: 7 }); } }];
const manMesh = (i, v) => PL.prop('snowman' + i + (i ? '-' + (v % 12) : ''), k => MAN[i](k, v % 12)), MEN = new Map();
/* snow that has been piled up stops everybody: a snowman, a wall of a fort as high as it still is */
const BOD = new Set(), bod = (k, B) => { if (typeof foSolids !== 'function' || !B && !BOD.delete(k)) return; if (B) BOD.add(k); foSolids(k, B, 1); }; V.leave(() => { for (const k of [...BOD]) bod(k, null); });
function men(dt) {
  const f = U.uFocus.value, seen = new Set(); for (const m of gardenSnowmen()) {
    if (Math.hypot(m.x - f.x, m.y * ZS - f.z) > 60) continue; seen.add(m.k); let r = MEN.get(m.k); if (!r || r.x !== m.x || r.y !== m.y) { if (r) S.actors.remove(r.g); r = { x: m.x, y: m.y, g: new THREE.Group(), L: [0, 1, 2].map(i => manMesh(i, m.look)), hit: m.hit, up: 0 }; r.g.add(...r.L); r.g.position.set(m.x, V.stand(m.x, m.y, 0), m.y * ZS); r.g.rotation.y = m.h; S.actors.add(r.g); MEN.set(m.k, r); r.low = null; }
    if (r.low !== m.hit >= 5) { r.low = m.hit >= 5; bod('sm.' + m.k, [{ x: m.x, z: m.y * ZS, hx: .36, hz: .36, c: 1, s: 0, round: true, h: r.low ? .55 : 1.1 }]); }
    if (r.hit !== m.hit) { if (m.hit > r.hit) r.up = 1; if (r.hit < 3 && m.hit >= 3) r.fall = [2, 0]; r.hit = m.hit; } r.up = Math.max(0, r.up - dt * 2); r.g.rotation.z = Math.sin(r.up * 18) * r.up * .06; if (r.fall) { const h = r.L[r.fall[0]]; r.fall[1] += dt; const u = r.fall[1]; h.position.set(-u * .9, .3 * u - 4.5 * u * u, 0); h.rotation.z = u * 4; if (u > .55) { r.fall = null; h.position.set(0, 0, 0); h.rotation.z = 0; V.fx('snow', { x: m.x - .5, y: r.g.position.y + .1, z: m.y * ZS, n: 16 }); } } r.L[2].visible = m.hit < 3 || !!r.fall; r.L[1].visible = m.hit < 5;
  } for (const [k, r] of MEN) if (!seen.has(k)) { S.actors.remove(r.g); MEN.delete(k); bod('sm.' + k, null); }
  const B = _sno.sm; if (B && B.n) { if (!men.b) { men.b = new THREE.Group(); men.b.add(manMesh(0, 0), manMesh(1, 0)); } men.b.children[1].visible = B.n > 1; men.b.position.set(B.x, V.stand(B.x, B.y, 0), B.y * ZS); if (!men.b.parent) S.actors.add(men.b); } else if (men.b && men.b.parent) S.actors.remove(men.b);
}
/* ---------- the forts ---------- */
const COL = ['#a5383a', '#2c5c82'];
const wallMesh = (s, hw) => PL.prop('fort-' + s + '-' + Math.round(hw * 100), k => { const H = .22 + .1 * s, n = Math.max(2, Math.round(H / .14)), h = H / n; for (let j = 0; j < n; j++) { const m = Math.round(hw * 2 / .3), w = hw * 2 / m, o = j % 2 ? w / 2 : 0; for (let i = 0; i < m + (o ? 1 : 0); i++) { let a = -hw + i * w - o, b = a + w; a = Math.max(-hw, a); b = Math.min(hw, b); if (b - a < .05) continue; if (j === n - 1 && s < 5 && (i * 7 + s * 3) % 3 === 0) continue; k.box(b - a - .012, h - .01, .27 - j * .008, (i + j) % 3 ? SN : SH, { x: (a + b) / 2, y: h * (j + .5), r: .035 }); } } k.lump(hw * .9, SN, { det: 2, lump: .12, sy: .08, sz: .34, y: .01 }); });
const flag = (side) => PL.prop('fortflag' + side, k => { k.tube([[0, 0, 0], [0, .9, 0], [0, 1.75, 0]], .022, '#6a4c34', { seg: 7 }); k.ball(.04, '#d8a63e', { y: 1.78, seg: 9, rows: 6 }); k.slab([[0, 1.32], [.52, 1.4], [.4, 1.53], [.52, 1.66], [0, 1.72]], .014, COL[side], { bevel: .004 }); k.lump(.2, SN, { det: 2, lump: .12, sy: .5 }); });
const FORT = { key: '', g: null, w: [] };
function fort(dt) {
  const R = _fortOn(); if (!R) { if (FORT.g) { FORT.w.forEach((q, i) => bod('fort.' + i, null)); S.actors.remove(FORT.g); FORT.g = null; FORT.w = []; FORT.key = ''; } return; } const k = R.i + '.' + R.r; if (FORT.key !== k) { if (FORT.g) { FORT.w.forEach((q, i) => bod('fort.' + i, null)); S.actors.remove(FORT.g); } FORT.key = k; FORT.g = new THREE.Group(); FORT.w = []; S.actors.add(FORT.g); for (const s of [0, 1]) { const m = flag(s), h = R.F.home(s, 0); m.position.set(h.x, V.stand(h.x, h.y, 0), h.y * ZS); FORT.g.add(m); } }
  R.F.walls.forEach((w, i) => { const s = Math.max(0, R.st.w[i]); if (FORT.w[i] && FORT.w[i].s === s) return; const was = FORT.w[i]; if (was && was.m) FORT.g.remove(was.m); const q = FORT.w[i] = { s, m: null }; bod('fort.' + i, s > 0 ? [{ x: w.x, z: w.y * ZS, hx: w.hw, hz: .14, c: w.c, s: w.s, round: false, h: .22 + .1 * s }] : null); if (s > 0) { q.m = wallMesh(s, w.hw); q.m.position.set(w.x, V.stand(w.x, w.y, 0), w.y * ZS); q.m.rotation.y = -Math.atan2(w.s, w.c); q.m.receiveShadow = true; FORT.g.add(q.m); } if (was && was.s > s) V.fx('snow', { x: w.x, y: V.stand(w.x, w.y, 0) + .4, z: w.y * ZS, n: 22, up: 1, out: 1.2 }); });
  R.seats.forEach((q, n) => { const p = R.st.p[n]; if (q.w >= 0 || !p || !p.x) return; const key = 'fort' + R.r + '.' + n, a = PL.folk(key, null, { x: p.x, y: p.y, yaw: p.yaw, sp: p.sp, pose: p.out > 0 ? 'ground' : p.duck ? 'crouch' : p.sp > 1.8 ? 'run' : p.sp > .1 ? 'walk' : 'idle' }, dt); if (a && (p.k0 == null ? (p.k0 = p.k, false) : p.k > p.k0)) p.k0 = p.k; });
  R.seats.forEach((q, n) => { const p = R.st.p[n], at = _fortAt(R, n); if (at && !(p.out > 0) && (p.ring = (p.ring || 0) - dt) <= 0) { p.ring = .22; V.mark('ring', { x: at.x, z: at.y * ZS, size: .42, c: COL[q.x ? 1 : 0], a: .55, life: .3, grow: 0 }); } });
}
/* a villager's throw comes as a ball with a seat on it */
const seen = new WeakSet(); function throwers() { for (const b of _sno.balls) { if (seen.has(b)) continue; seen.add(b); if (b.w !== -1) continue; if (b.seat >= 0) { const R = _fortOn(), a = R && PL.folkOf('fort' + R.r + '.' + b.seat); if (a) a.gesture('throw', .7); } } }
PL.each((dt, t) => { if (typeof _sno === 'undefined' || typeof LV === 'undefined') return; turn++; fort(dt); throwers(); ballsFrame(t); aim(); inHand(); if (HATS.length) hats(dt); men(dt); });
V.parts.push({ name: 'playfolk', frame() { for (const [k, r] of FOLK) if (turn - r.turn > 3) { if (r.a) r.a.remove(); FOLK.delete(k); } } });
}
