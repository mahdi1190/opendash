/* ============================================================
   HANDS ON THINGS. After the body has struck its pose, each hand is sent to the place on the thing it is holding, wherever that has
   turned to by now, so the hand and the handle never part company. Whoever is too far off leans, then bends their knees, then edges in.
     V.GRIP['<kind>'] = [{ s: 'R' | 'L', on: '<part name>' or none for the thing itself, p: [x, y, z] in that part,
       rim: { r, a, w, ax } instead of p: hand over hand round a wheel of radius r (about ax), each hand keeping within w of its own place a,
       hub + face [side, up, out] instead of p: flat against the near side of something that rolls, measured from its middle toward you,
       tap: { at: [when, ...] or (k) => [when, x, y, z], tool: 'mallet' | 'hammer' } a blow (or a fingertip) landing on p at those moments,
       k: [from, to] the stretch of the use it holds on for, e: elbow out }]          pair: for whoever has the second place
   Told nothing over the wire: the same for you, a friend and a villager.
   ============================================================ */
{
const PI = Math.PI, HP = PI / 2, R = (on, p, o) => Object.assign({ s: 'R', on, p }, o), L = (on, p, o) => Object.assign({ s: 'L', on, p }, o), rimR = (on, rim, o) => Object.assign({ s: 'R', on, rim }, o), rimL = (on, rim, o) => Object.assign({ s: 'L', on, rim }, o);
const both = (on, a, b, o) => [R(on, a, o), L(on, b, o)];
const GRIP = V.GRIP = {
  // ropes and rails to hang on to
  swing: both('seat', [-.295, -.78, .02], [.295, -.78, .02]), 'tree-swing': [R('seat', [0, -1.14, .02]), L('seat', [.01, -1.02, .02])], 'see-saw': both('plank', [-.72, .2, .06], [-.72, .2, -.06]), 'rocking-horse': both('horse', [.27, .72, .1], [.27, .72, -.1]),
  roundabout: both('wheel', [.12, .56, -.74], [-.12, .56, -.74], { sat: 1 }), 'zip-line': both('seat', [0, -.55, .03], [0, -.66, .03]), 'rope-swing': [R('rope', [0, -1.55, .02]), L('rope', [0, -1.7, .02])],
  // won at a game (65r-win-prizes.js)
  'won-carousel': Object.assign(both('wheel', [-.62, .97, .2], [-.86, .97, .2]), { pair: both('wheel', [.62, .97, -.2], [.86, .97, -.2]) }),
  'won-plane': Object.assign(both('plane', [-.17, .44, .52], [.17, .44, .52]), { pair: both('plane', [-.17, .42, -.17], [.17, .42, -.17]) }),
  'won-vase': [], 'won-breaths': [], 'won-clock': [],
  'won-snail': both('snail', [-.15, .7, .6], [.15, .7, .6]), 'won-frogs': [R('key', [.13, .05, 0])], 'won-duck': [R('duck', [0, .42, .07], { k: [.02, .4] })],
  // pulled
  bell: [R('rope', [.01, -.74, .02]), L('rope', [.01, -.86, .02])], 'ships-bell': [R('bell', [.01, -.47, .01])], 'bell-pull': [R('rope', [0, -.7, .05]), L('rope', [0, -.86, .06])], 'pull-chain': [R('chain', [0, -.9, .02])],
  'mill-hoist': [R('rope', [0, 0, 0], { slide: .34 }), L('rope', [0, 0, 0], { slide: .34, off: .5 })], flagpole: [R(null, [.05, .98, .04], { slide: .22 }), L(null, [.05, .98, .04], { slide: .22, off: .5 })],
  lever: both('handle', [0, .74, .02], [.0, .66, .02]), 'lever-bank': [R('lever3', [0, .66, 0], { k: [.3, 1] }), L('lever1', [0, .66, 0], { k: [0, .62] })], 'printing-press': both('lever', [.44, .01, .21], [.54, .01, .255]),
  // turned
  'hand-pump': [R('handle', [.205, -.4, .01]), L('handle', [.19, -.3, .01])], windlass: [R('drum', [.51, .105, -.193])], 'crank-box': [R('handle', [.17, 0, .1])], 'barrel-organ': [R('handle', [.09, .058, -.138])], grindstone: [R('wheel', [.13, 0, .27]), L(null, [-.12, .86, .08])],
  'dock-crane': [R('winch', [0, -.13, .1])], 'moon-dial': [rimR('dial', { r: .27, a: .5, w: .5, z: .02, ax: 'y' })], 'cider-press': [R('bar', [.6, -.42, .1]), L('bar', [.6, -.42, -.08])],
  'ld-pump': [R('handle', [.4, -.5, -.06]), L('handle', [.43, -.38, -.06])], 'water-pump': [R('handle', [.36, -.41, .11]), L('handle', [.35, -.31, .1])],
  mangle: [R('top', [.49, .107, -.157])], 'valve-wheel': [rimR('wheel', { r: .21, a: .3, w: .55 }), rimL('wheel', { r: .21, a: PI - .3, w: .55 })], 'ferry-raft': [rimR('wheel', { r: .3, a: .3, w: .6 }), rimL('wheel', { r: .3, a: PI - .3, w: .6 })],
  'spinning-wheel': [rimR('wheel', { r: .3, a: .35, w: .7 }), L(null, [-.3, .53, .04])], 'potters-wheel': [R(null, [.135, .62, .04]), L(null, [-.135, .62, .04])], 'churn-dasher': both('dasher', [.07, .27, 0], [-.07, .27, 0]),
  'wish-well': [R('handle', [.55, -.17, 0])], 'net-winch': [R('drum', [.52, -.2, 0])], 'lock-paddle': [R('handle', [-.05, -.2, .13])], gramophone: [R('handle', [.12, -.1, 0], { k: [0, .5] })],
  // shoved, lifted, opened
  'barrel-roll': both(null, 0, 0, { hub: [0, .35, 0] }), 'crate-push': both(null, 0, 0, { hub: [0, .37, 0] }), 'mine-cart': both('tub', [-.17, .52, -.47], [.17, .52, -.47]), 'snow-roller': both(null, [.2, .77, .335], [-.2, .77, .335]),
  'crab-pots': [R('lid', [.05, .035, .34], { k: [0, .8] })], 'letter-box': [R('flap', [0, -.075, .03])], 'loose-brick': [R('brick', [.03, .04, .09])], 'carter-post': [R('board', [.27, 0, .02], { k: [0, .4] })], 'fish-scales': [R('panR', [0, -.36, .1], { k: [.05, .5] })],
  'pigeon-loft': [R('shutterR', [-.33, .06, .03], { k: [0, .6] }), L('shutterL', [.33, .06, .03], { k: [0, .55] })], 'dolls-house': [R('front', [.3, .2, .04], { k: [0, .7] })], 'toy-boat': [R('boat', [.05, .12, .1])],
  // struck
  gong: [R('tray', [0, -.48, .05], { tap: { at: [.09], tool: 'mallet' } })], anvil: [R(null, [-.04, .61, .03], { tap: { at: [.22, .5, .78], tool: 'hammer' } })], 'stone-chimes': [R(null, 0, { tap: { on: k => { const i = Math.min(2, Math.floor(k * 3.4)); return [.16 + i * .29, .26 - i * .26, .3, .04]; }, tool: 'mallet' } })],
  'xylo-fence': [R(null, 0, { tap: { on: k => { const i = clamp(Math.round(k * 10 - 1), 0, 9); return [(i + 1) / 10, -.86 + i * .191, .06 + (.82 - i * .043) * .72, .05]; }, tool: 'mallet' } })], handbells: [R(null, 0, { tap: { on: k => { const i = clamp(Math.round(k * 9 - 1), 0, 7); return [(i + 1) / 9, -.56 + i * .16, .7, .1]; } } })],
  // worked at
  loom: [R('shuttle', [.09, .02, .02]), L('beam', [-.2, -.6, .05])], piano: [R('keys1', [.24, .04, .13], { play: 1 }), L('keys2', [-.24, .04, .13], { play: 1, off: .5 })], kiln: [R('door', [.42, .24, .05])], 'peep-box': [R(null, [.3, .8, .2]), L(null, [-.3, .8, .2])],
  telescope: both('tube', [-.05, .1, -.3], [.05, .1, -.2]), 'try-door': [R('door', [0, 0, 0], { knob: 1 })]
};
/* (Faced from the front, face PI, the right hand is at +x; from the back, face 0, at -x.) */
const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3(), _c = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), SPOT = [new THREE.Vector3(), new THREE.Vector3()];
const nodeOf = (it, on) => { if (!on) return it.node; for (const p of it.parts || []) if (p.name === on) return p.node; const m = V.mover && V.mover(it.key, on); return m ? m.node : null; };
/** Where a hand holds on, in the world. k: how far through the use it is. */
function spot(it, g, k, t, out, a) {
  const n = nodeOf(it, g.on); if (!n) return null; const yaw = a.root.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw), sd = g.s === 'L' ? 1 : -1;
  if (g.hub) { n.updateWorldMatrix(true, false); out.set(g.hub[0], g.hub[1], g.hub[2]).applyMatrix4(n.matrixWorld); out.x += fz * .13 * sd - fx * .3; out.z += -fx * .13 * sd - fz * .3; out.y += .2; return out; }
  if (g.tap) { // the blow: up and back, then down on it; the wrist goes with it
    const T = g.tap; let hit = 0; if (T.on) { const q = T.on(k), d = (k - q[0]) * (a.gripSecs || 2.4); out.set(q[1], q[2], q[3]); hit = Math.exp(-((d / (d < 0 ? .07 : .1)) ** 2)); } else { out.set(g.p[0], g.p[1], g.p[2]); for (const w of T.at) { const d = (k - w) * (a.gripSecs || 2.4); hit = Math.max(hit, Math.exp(-((d / (d < 0 ? .07 : .12)) ** 2))); } }
    n.updateWorldMatrix(true, false); out.applyMatrix4(n.matrixWorld); const b = T.tool ? .2 : 0, up = 1 - hit; out.x -= fx * (b + .05 * up); out.z -= fz * (b + .05 * up); out.y += (T.tool ? .07 : 0) + .15 * up; g.wr = T.tool ? lerp(.1, 1.2, hit) : lerp(-.4, .5, hit); return out; }
  if (g.knob) { const b = n.children[1]; if (!b) return null; b.updateWorldMatrix(true, false); return out.set(0, 0, .06).applyMatrix4(b.matrixWorld); }
  if (g.rim) { const q = g.rim, w = q.w, turned = q.ax === 'y' ? n.rotation.y : n.rotation.z, d = turned % (2 * w), c = (d < 0 ? d + 2 * w : d) - w, a = q.a + c - turned; q.ax === 'y' ? out.set(Math.sin(a) * q.r, q.z || 0, Math.cos(a) * q.r) : out.set(Math.cos(a) * q.r, Math.sin(a) * q.r, q.z || .03); n.updateWorldMatrix(true, false); return out.applyMatrix4(n.matrixWorld); }
  out.set(g.p[0], g.p[1], g.p[2]); if (g.on && g.slide) { n.updateWorldMatrix(true, false); _c.setFromMatrixPosition(n.matrixWorld); out.copy(_c); out.y -= .16; } else { n.updateWorldMatrix(true, false); out.applyMatrix4(n.matrixWorld); }
  if (g.slide) { const f = ((t * .9 + (g.off || 0)) % 1), h = f < .62 ? f / .62 : 1 - (f - .62) / .38; out.y -= g.slide * (h * h * (3 - 2 * h)); } if (g.play) out.y += .02 + .025 * Math.sin(t * 13 + (g.off || 0) * 6), out.x += Math.sin(t * 1.7 + (g.off || 0) * 4) * .06; return out;
}
/** The shorter way round to a hold may be over the shoulder in one picture and under it in the next, and a hand that lets go would be back in its pose at once: the arm goes across, a quarter of a second, by the shortest way from where it is seen. */
const ARMS = new Set(), armM = () => ({ t: -9, q: new THREE.Quaternion(), S: new THREE.Quaternion(), f: 0, g: 0, T: -9 });
function ease(a, s, sh, f) {
  const v = (a.armM || (a.armM = { L: armM(), R: armM() }))[s], t = V.t, dt = t - v.t;
  if (dt > 0 && dt < .12) { if (v.q.angleTo(sh.quaternion) > .42 || Math.abs(v.f - f.rotation.x) > .5) v.T = v.t; v.q.copy(sh.quaternion); v.f = f.rotation.x; if (t < v.T + .24) { const b = 1 - sstep(0, .24, v.t - v.T), c = 1 - (1 - sstep(0, .24, t - v.T)) / Math.max(.001, b); sh.quaternion.copy(_r.copy(v.S).slerp(v.q, c)); f.rotation.x = lerp(v.g, v.f, c); } } else if (dt) { v.q.copy(sh.quaternion); v.f = f.rotation.x; }
  v.t = t; v.S.copy(sh.quaternion); v.g = f.rotation.x; ARMS.add(a);
}
const loose = (a) => { const M = a.armM; if (M) for (const s of 'LR') { const v = M[s]; if (v.t < V.t && V.t - v.t < .12) ease(a, s, a.J['arm' + s], a.J['fore' + s]); } };
/** One arm to a point: shoulder, elbow and twist, laid over the pose w of the way. */
const _A = {};
function arm(a, s, T, w, e, wr) {
  const J = a.J, m = a.m, sh = J['arm' + s], al = m.al, sd = s === 'L' ? 1 : -1; J.torso.updateWorldMatrix(true, false); _u.copy(T); J.torso.worldToLocal(_u); _u.sub(sh.position); const D = _u.length() || 1, pal = (a.o.palm || .045) * .9; _u.multiplyScalar(Math.max(.05, D - pal) / D);
  V.reachAt(_A, a, s, _u.x, _u.y, _u.z, e == null ? sd * .3 : e); const n = 'a' + s, f = J['fore' + s], h = J['hand' + s];
  _q.setFromEuler(_e.set(_A[n + 'x'], _A[n + 'y'], _A[n + 'z'], 'YXZ')); sh.quaternion.slerp(_q, w); f.rotation.x = lerp(f.rotation.x, _A['f' + s], w);
  ease(a, s, sh, f); a.armM[s].at = V.t;
  h.rotation.x = lerp(h.rotation.x, wr || 0, w); h.rotation.z = lerp(h.rotation.z, 0, w); J['fing' + s].rotation.z = lerp(J['fing' + s].rotation.z, sd * -1.45, w);
}
/** How far a point is out of an arm's reach (0: within it). */
const short = (a, s, T) => { const J = a.J, m = a.m; J.torso.updateWorldMatrix(true, false); _c.copy(J['arm' + s].position).applyMatrix4(J.torso.matrixWorld); return _c.distanceTo(T) - (m.l1 + m.l2 + (a.o.palm || .045) * .8) * a.root.scale.y * .97; };
/* a mallet, or a hammer, for as long as it is wanted: its head stands .2 off the fist */
const LENT = new Set(), GEO = {};
function lend(a, id) {
  if (a.gripTool && a.gripTool.id !== id) back(a); a.gripUntil = V.t + .12; if (a.gripTool) return; if (!GEO[id]) { const k = new Kit('grip-' + id); k.group({ rx: HP }, () => { k.tube([[0, -.06, 0], [0, .08, .002], [0, .2, 0]], [.013, .012, .011], '#a9784e', { seg: 6 }); if (id === 'mallet') k.lump(.05, '#e6dcc6', { det: 1, lump: .08, y: .21 }); else k.box(.05, .05, .12, '#646b70', { y: .185, z: .0, r: .01 }); }); GEO[id] = V.mesh(k, mats.actor).geometry; }
  const m = new THREE.Mesh(GEO[id], mats.actor); m.castShadow = true; m.position.set(.008, -(a.o.palm || .045), .002); a.J.handR.add(m); a.gripTool = { id, m }; LENT.add(a);
}
function back(a) { if (a.gripTool) { a.J.handR.remove(a.gripTool.m); a.gripTool = null; } LENT.delete(a); }
V.parts.push({ name: 'grip', build() { ARMS.clear(); }, frame() { for (const a of LENT) if (V.t > a.gripUntil) back(a); for (const a of ARMS) { if (V.t - Math.max(a.armM.L.at || 0, a.armM.R.at || 0) > .45 || !a.root || !a.root.parent) ARMS.delete(a); else loose(a); } } });
const live = (a, g) => !(a.held && a.held[g.s]);
/** Send both hands to what they hold. held: the body is sat on it or carried by it, so its feet stay where they are. */
/* From one hold to the next (hand over hand round a wheel, one chime to another): the hand goes there in a sixth of a second, it is not there at once. */
const swap = (a, i, S) => { const M = a.hold || (a.hold = [null, null]), t = V.t; let m = M[i]; if (!m || t - m.t > .12) { M[i] = { t, x: S.x, y: S.y, z: S.z, vx: 0, vy: 0, vz: 0, D: [0, 0, 0], T: -9 }; return; } const dt = t - m.t; if (dt <= 0) return;
  const jx = m.x + m.vx * dt - S.x, jy = m.y + m.vy * dt - S.y, jz = m.z + m.vz * dt - S.z, u = t > m.T + .2 ? 0 : 1 - sstep(0, .2, t - m.T); if (Math.hypot(jx, jy, jz) > .07) { m.D = [m.D[0] * u + jx, m.D[1] * u + jy, m.D[2] * u + jz]; m.T = t - dt * .5; } else { m.vx = (S.x - m.x) / dt; m.vy = (S.y - m.y) / dt; m.vz = (S.z - m.z) / dt; }
  m.t = t; m.x = S.x; m.y = S.y; m.z = S.z; const w = t > m.T + .2 ? 0 : 1 - sstep(0, .2, t - m.T); if (w > 0) { S.x += m.D[0] * w; S.y += m.D[1] * w; S.z += m.D[2] * w; } };
V.grasp = (a, it, list, k, t, on, held) => {
  if (!list || !a || !a.m || !it || !it.node) return;   // (a figure with no arms of its own holds nothing)
  const n = list.length; let need = 0, top = 0; const W = [0, 0];
  for (let i = 0; i < n && i < 2; i++) { const g = list[i], K = g.k || [0, 1], w = live(a, g) ? on * sstep(K[0] - .001, K[0] + .06, k + (K[0] ? 0 : .06)) * (1 - sstep(K[1] - .07, K[1], k) * (K[1] < 1 ? 1 : 0)) : 0; W[i] = w > .01 && spot(it, g, k, t, SPOT[i], a) ? w : 0; if (W[i]) { top = Math.max(top, W[i]); swap(a, i, SPOT[i]); } }
  for (const g of list) if (g.tap && g.tap.tool && !(a.held && a.held.R)) lend(a, g.tap.tool);
  const B = a.bend || (a.bend = { t: -9, x: 0, y: 0 }), bt = V.t - B.t, stay = list[0] && list[0].stay; if (bt > .25) B.x = B.y = 0; B.t = V.t; if (!top && B.x < .004 && B.y < .004) return loose(a); const root = a.root, J = a.J; root.updateMatrixWorld(true);
  // stand close enough: along the ground toward what is held, no further than half a step
  if (!held && !stay && top) { let far = 0; _f.set(0, 0, 0); for (let i = 0; i < n; i++) if (W[i]) { J.torso.updateWorldMatrix(true, false); _c.copy(J['arm' + list[i].s].position).applyMatrix4(J.torso.matrixWorld); const dx = SPOT[i].x - _c.x, dz = SPOT[i].z - _c.z, dy = SPOT[i].y - _c.y, h = Math.hypot(dx, dz), l = (a.m.l1 + a.m.l2 + .03) * root.scale.y, ok = Math.sqrt(Math.max(.012, l * l - dy * dy * .8)), over = h - Math.max(.21, ok); if (over > 0) { far = Math.max(far, over); _f.x += dx / h * over; _f.z += dz / h * over; } }
    const G = a.grip || (a.grip = { x: 0, z: 0, vx: 0, vz: 0, t: V.t }), gd = Math.min(.05, V.t - G.t), l = Math.hypot(_f.x, _f.z), c = far > 0 && l > 0 ? Math.min(far, .5) / l : 0; G.t = V.t; G.vx += ((_f.x * c - G.x) * 110 - G.vx * 21) * gd; G.vz += ((_f.z * c - G.z) * 110 - G.vz * 21) * gd; G.x += G.vx * gd; G.z += G.vz * gd; root.position.x += G.x * on; root.position.z += G.z * on; root.updateMatrixWorld(true); }
  // lean, then bend the knees (as a back does: what is wanted may jump about with a wheel or a bell, the lean follows)
  const bk = bt > .25 ? 0 : 1 - Math.exp(-bt * 13), tx0 = J.torso.rotation.x, hx0 = J.head.rotation.x; need = 0;
  for (let q = 0; q < 7; q++) { need = 0; let low = 0; for (let i = 0; i < n; i++) if (W[i]) { const d = short(a, list[i].s, SPOT[i]); if (d > need) { need = d; low = SPOT[i].y - _c.y; } } if (need < .004) break; if (low > -.02 && !held) break; J.torso.rotation.x = Math.min(stay ? .4 : .95, J.torso.rotation.x + .11 * top); J.head.rotation.x -= .07 * top; J.torso.updateWorldMatrix(false, false); }
  B.x += (J.torso.rotation.x - tx0 - B.x) * bk; J.torso.rotation.x = tx0 + B.x; J.head.rotation.x = hx0 - B.x * .636; J.torso.updateWorldMatrix(false, false); B.y += ((need > .01 && !held && !stay ? Math.min(.17, need * 1.25) * top : 0) - B.y) * bk;
  if (B.y > .004 && !held) { const c = B.y, L0 = a.m.t1 + a.m.t2, b = Math.acos(clamp(1 - c / L0, .3, 1)); J.hip.position.y -= c; for (const s of 'LR') { J['leg' + s].rotation.x -= b; J['shin' + s].rotation.x += 2 * b; J['foot' + s].rotation.x -= b; } root.updateMatrixWorld(true); }
  for (let i = 0; i < n; i++) if (W[i]) arm(a, list[i].s, SPOT[i], W[i], list[i].e, list[i].tap ? list[i].wr : 0);
  loose(a);
};
}
