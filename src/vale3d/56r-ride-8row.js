/* ============================================================
   THE BOATS YOU ROW, drawn: every rowing boat, swan and pedalo the map ties up somewhere is a floor on the water (94-garden-ride-7row.js). Its shape is the one that
   lay there before (53-play-a.js, 54-street-5quay.js); the post and its line stay, the boat goes with you. Oars for whoever rows, a paddle for the other.
   ============================================================ */
{
const PI = Math.PI, HP = PI / 2, ALL = [], _q = {}, _n = {}, _o = new THREE.Vector3(), UPON = .06;
/* board: the seat's height; floor: what you stand on; y: how deep the shape's own zero lies under the water */
const KIND = {
  'rowing-boat': { name: 'the rowing boat', y: -UPON, half: .39, long: .9, pace: 1.9, low: 1.35, sit: 'Take the oars', seats: [{ x: 0, y: .235, z: .02, ry: PI, go: 'row', idle: 'rowrest' }, { x: 0, y: .235, z: -.55, ry: 0, go: 'boatpaddle', idle: 'boatrest' }], rects: [[-.25, .25, -.74, .68, .09, { open: 1 }], [-.3, .3, -.64, -.46, .225, { open: 1 }], [-.34, .34, -.07, .11, .225, { open: 1 }], [-.26, .26, .41, .59, .225, { open: 1 }]] },
  'swan-boat': { name: 'the swan', y: -UPON, half: .37, long: .8, pace: 1.7, low: 1.5, sit: 'Take the pedals', seats: [{ x: .17, y: .29, z: -.22, go: 'boatpedal', idle: 'boatpedals' }, { x: -.17, y: .29, z: -.22, go: 'boatpedal', idle: 'boatpedals' }], rects: [[-.26, .26, -.6, .45, .1, { open: 1 }]] },
  pedalo: { name: 'the pedalo', y: -.1, half: .55, long: .98, pace: 1.7, low: 1.45, sit: 'Take the pedals', seats: [{ x: .24, y: .37, z: -.4, go: 'boatpedal', idle: 'boatpedals' }, { x: -.24, y: .37, z: -.4, go: 'boatpedal', idle: 'boatpedals' }], rects: [[-.5, .5, -.75, .55, .27, { open: 1 }]] },
};
{ const K = [[0, { lLx: -1.72, sL: 1.0, lRx: -1.35, sR: .3, R: [-.1, .2, .22], L: [.1, .2, .22], tx: .06 }], [.5, { lLx: -1.35, sL: .3, lRx: -1.72, sR: 1.0, tx: .1 }], [1, { lLx: -1.72, sL: 1.0, lRx: -1.35, sR: .3, tx: .06 }]], up = { lLx: -1.45, lRx: -1.45, sL: .55, sR: .55, lLz: .1, lRz: -.1 };
  V.pose('boatpedal', { still: 1, ex: 'joy', d: .9, set: { lLz: .08, lRz: -.08 }, k: K }); V.pose('boatpedals', { still: 1, ex: 'open', set: Object.assign({ tx: -.04, R: [-.12, .18, .2], L: [.12, .18, .2] }, up) }); V.pose('rowrest', { still: 1, ex: 'open', set: Object.assign({ tx: .08, R: [-.1, .2, .24], L: [.1, .2, .24] }, up) }); V.pose('boatrest', { still: 1, ex: 'open', set: Object.assign({ tx: .04, R: [-.06, .2, .22], L: [.12, .16, .22] }, up) });
  V.pose('boatpaddle', { still: 1, ex: 'joy', d: 1.05, set: Object.assign({}, up), k: [[0, { tx: .34, R: [-.02, .3, .34], L: [.14, .1, .36] }], [.45, { tx: -.08, R: [-.04, .3, .16], L: [.14, .08, .06] }], [.7, { tx: 0, R: [-.02, .36, .22], L: [.16, .2, .16] }], [1, { tx: .34, R: [-.02, .3, .34], L: [.14, .1, .36] }]] }); }
/* what lies at the posts is taken out of there: the post stays (the shape itself is asked for with { rowed: 1 }) */
const OLD = {}; for (const k of ['rowing-boat', 'swan-boat']) { const f = V.PARTS[k]; if (!f) continue; OLD[k] = f; V.PARTS[k] = () => []; } V.rowedRow = (kind) => kind === 'pedalo';   // (71-map.js mapRows: the pedalo is all boat and no post)
const shape = (k, v) => (OLD[k] ? OLD[k]({ rowed: 1 })[0].mesh : V.mesh(V.make(k, { v, id: k + v })));
const oar = (k) => { k.tube([[.34, 0, 0], [-.95, 0, 0]], .015, '#b9854a', { seg: 6 }); k.tube([[.34, 0, 0], [.2, 0, 0]], .02, '#8a5a30', { seg: 6 }); k.slab([[-.9, -.02], [-1.0, -.06], [-1.28, -.065], [-1.3, 0], [-1.28, .065], [-1.0, .06], [-.9, .02]], .012, '#b8503c', { bevel: .004, rx: HP }); };
const blade = (k) => { k.tube([[0, 0, 0], [0, -.8, 0]], .016, '#b9854a', { seg: 6 }); k.tube([[-.05, 0, 0], [.05, 0, 0]], .017, '#8a5a30', { seg: 6 }); k.slab([[-.02, -.74], [.02, -.74], [.075, -.88], [.08, -1.04], [.04, -1.12], [-.04, -1.12], [-.08, -1.04], [-.075, -.88]], .013, '#c9a04e', { bevel: .004 }); };
/** The plank from her to the nearest dry place, off either side or either end, wherever the bank is: find(g) -> { out: [x, z] } or null; rect(q, g), draw(m, q, g) as RK.gang has them. */
function gangway(M, dry) {
  const F = M.rects[0], y0 = F[4], C = { x: 1e9 }, L = [0, 0, 0, 0, 0, null], ONE = [L], W = [[1, 0, [0, .32, -.32], 0], [-1, 0, [0, .32, -.32], 0], [0, -1, [0], .15], [0, 1, [0], .9]] /* (over the bow only where nothing else is near) */, by = (q) => (q.stop < 0 ? 0 : sstep(.4, 1.6, q.stood));
  const find = (g) => {
    if (Math.hypot(C.x - g.x, C.z - g.z) < .05 && Math.abs(Math.sin((C.yaw - g.yaw) / 2)) < .015 && (C.b || Math.abs(V.t - C.t) < 1)) return C.b; C.x = g.x; C.z = g.z; C.yaw = g.yaw; C.t = V.t; C.b = null; const c = Math.cos(g.yaw), n = Math.sin(g.yaw), lie = V.waterY(g.x, g.z / ZS) + M.y + y0; let bd = 9;
    for (const [a, b, off, more] of W) for (const o of off) for (let d = (a ? M.half : M.long) + .1, e = d + 2.6, s = d; d < e; d += .1) { const X = a * d + (a ? 0 : o), Z = b * d + (a ? o : 0), h = dry(g.x + c * X + n * Z, g.z - n * X + c * Z); if (h == null || Math.abs(h - lie) > 1.4) continue; const w = d - s + more + Math.abs(o) * .2; if (w < bd) { bd = w; const q = d + .2, x = a ? a * q : o, z = a ? o : b * q; C.b = { a, b, o, X: q, h, out: [g.x + c * x + n * z, g.z - n * x + c * z] }; } break; }
    return C.b;
  };
  return { find,
    rect(q, g) { if (by(q) < .93) return null; const b = find(g); if (!b) return null; const y = b.h + .03 - g.y, k = b.a ? 0 : 2, j = b.a ? 2 : 0, up = (b.a || b.b) > 0, e = F[k + (up ? 1 : 0)]; L[j] = b.o - .19; L[j + 1] = b.o + .19; L[k] = up ? e - .03 : -b.X; L[k + 1] = up ? b.X : e + .03; L[4] = up ? y0 : y; L[5] = { up: [k ? 1 : 0, up ? y : y0], gate: [b.a, b.b] }; return ONE; },
    draw(m, q, g) { const u = by(q), b = u > .02 ? find(g) : null; m.visible = !!b; if (!b) return; const c = Math.cos(g.yaw), n = Math.sin(g.yaw), s = (b.a ? M.half : M.long) - .1, x = b.a ? b.a * s : b.o, z = b.a ? b.o : b.b * s, y = g.y + y0 + .02, y1 = b.h + .02, l = b.X - s; m.position.set(g.x + c * x + n * z, y, g.z - n * x + c * z); m.rotation.set(-Math.atan2(y1 - y, l), Math.atan2(b.a * c + b.b * n, b.b * c - b.a * n), 0, 'YXZ'); m.scale.set(.72, 1, Math.max(.05, Math.hypot(l, y1 - y) * u)); },
  };
}
let of = null;
function lay() {
  const T = typeof gardenIslandData === 'function' ? (gardenIslandData() || {}).things : null; if (!T || !T.rows || T === of) return; of = T; for (const l of ALL) { gardenRideDrop(l.R.id); for (const m of [l.m, l.pl, l.oars, l.pad]) if (m) m.removeFromParent(); } ALL.length = 0;
  T.rows.forEach((r, n) => {
    const kind = T.kinds[r[0]], M = KIND[kind]; if (!M || r[4] || !gardenRowed(kind)) return; const id = (String(r[5] || '') || 'n' + n).replace(/[^A-Za-z0-9]/g, '').slice(0, 16), x = r[1], z = r[2] * ZS, lv = (a, b) => V.waterY(a, b / ZS);
    /* deep enough, no boards or ice there, and room overhead for somebody sitting */
    const deep = (a, b) => { const y = b / ZS, w = RK.wet(a, y); if (w == null || w - V.height(a, y) < .12 || V.iceAt && V.iceAt(a, y)) return false; const s = V.stand(a, y, 0); return !(s > w + .04 && s < w + M.low); };
    const key = 'rw9' + id; V.SEATS[key] = { n: M.seats.length, at: (j, t, o) => { const s = M.seats[j], a = l.R; Object.assign(o, { rx: 0, rz: 0, ry: 0 }, s); o.pose = a && (a.pull || a.turn) ? s.go : s.idle; return o; }, off: [1, 0] };
    const bank = (a, b, yaw) => { const k = gang.find({ x: a, z: b, yaw }); if (k) return { x: k.out[0], z: k.out[1], plank: 1 }; let p = null, bd = 9; for (let i = 0; i < 32; i++) { const q = i * PI / 16; for (let d = M.half + .2; d < 2.9; d += .2) { const u = a + Math.sin(q) * d, v = b + Math.cos(q) * d; if (d >= bd) break; const h = V.stand(u, v / ZS, 0), w = RK.wet(u, v / ZS); if ((w == null || h > w + .04) && Math.abs(h - lv(a, b)) < 1.3 && RK.foot(u, v / ZS)) { bd = d; p = { x: u, z: v }; break; } } } return p; };
    const gang = gangway(M, (a, b) => { const h = V.stand(a, b / ZS, 0), w = RK.wet(a, b / ZS); return (w == null || h > w + .04) && RK.foot(a, b / ZS) ? h : null; });
    const l = { kind, M, gang, v: r[8] || 0 }; l.R = gardenRideRow({ id, kind: 'rowboat', name: M.name, home: { x, z, yaw: (r[3] || 0) * -PI / 180 }, seats: key, n: M.seats.length, half: M.half, long: M.long, pace: M.pace, sit: M.sit, deep, bank, level: (a, b) => lv(a, b) + M.y,
      floor: { rects: M.rects, hull: [M.half + .02, M.long + .05], side: (q) => M.half + .02 - Math.max(0, Math.abs(q) - M.long * .6) * (kind === 'pedalo' ? .2 : .75), top: .42, extra: (R, c, t, g) => gang.rect(R.state(c, t, _n), g) } }); l.R.look = kind; l.R.node = () => l.m; ALL.push(l);
  });
}
function made(l) {
  if (l.m || l.ask) return; l.ask = 1; const g = l.R.rows(); RK.job(() => {
    const m = shape(l.kind, l.v); m.position.set(0, 0, 0); m.castShadow = m.receiveShadow = true; l.m = new THREE.Group(); l.m.add(m); S.things.add(l.m); if (V.passes) V.passes(l.m); const k = RK.kit('rowplank'); RK.plank(k); l.pl = RK.mesh(k, RK.dry()); l.pl.visible = false; S.things.add(l.pl);
    if (l.kind === 'rowing-boat') { l.oars = RK.many(oar, 2, RK.dry()); l.pad = RK.many(blade, 1, RK.dry()); }
  }, g.x, g.z);
}
function run(l, dt) {
  const R = l.R, T = gardenRideClock(), q = R.place(0, 0, T, _q), d = RK.far(q.x, q.z), on = d < 90; if (on) made(l); if (!l.m) { R.bumps.length = 0; return; } V.melt.show(l.m, on); if (!on) { l.pl.visible = false; if (l.oars) { l.oars.count = 0; l.pad.count = 0; } R.bumps.length = 0; return; }
  RK.put(l.m, q); const s = R.state(0, T, _n); if (d < 30) l.gang.draw(l.pl, s, q); else l.pl.visible = false;
  const g = R.rows(), C = _rideCrew(R), one = C.some(c => c.seat === 0), two = C.some(c => c.seat === 1), go = !!(R.pull || R.turn); l.ph = (l.ph || 0) + (go ? dt / 2.1 * (R.pull < 0 ? -1 : 1) : 0); l.m.updateMatrixWorld();
  if (l.oars) {
    let n = 0; if (one) { const a = l.ph * TAU, out = Math.cos(a) * .55, dip = go ? Math.max(0, -Math.sin(a)) * .24 - .05 : .1; for (const e of [1, -1]) { _o.set(e * .385, .4, -.08).applyMatrix4(l.m.matrixWorld); const turnOnly = R.turn && !R.pull ? (e > 0 ? 1 : -1) * R.turn : 1; RK.setAt(l.oars, n++, _o.x, _o.y, _o.z, 0, q.yaw + (e > 0 ? PI : 0) + e * out * turnOnly * -1, e > 0 ? dip : dip); } } l.oars.count = n; l.oars.instanceMatrix.needsUpdate = true;
    let m = 0; if (two) { const a = T * 5.98, sw = go ? Math.sin(a) : 0; _o.set(.3, .7, -.34 + sw * .1).applyMatrix4(l.m.matrixWorld); RK.setAt(l.pad, m++, _o.x, _o.y + (go ? Math.max(0, Math.cos(a)) * .08 : .12), _o.z, sw * .55, q.yaw, -.36); } l.pad.count = m; l.pad.instanceMatrix.needsUpdate = true;
  }
  for (const b of R.bumps.splice(0)) { if (d < 30) gardenRideSfx('rdbump', q.x, q.z, 22); V.ring(q.x + Math.sin(q.yaw) * l.M.long, q.z + Math.cos(q.yaw) * l.M.long, .25 + b * .1); }
  const v = Math.abs(g.v); if (v > .25 && d < 45) { if ((l.wk = (l.wk || 0) - dt * v) <= 0) { l.wk = .55; V.ring(q.x - Math.sin(q.yaw) * l.M.long * .8, q.z - Math.cos(q.yaw) * l.M.long * .8, .22); } if (go && (l.sf = (l.sf || 0) - dt) <= 0) { l.sf = l.kind === 'rowing-boat' ? 2.1 : .9; if (d < 20) gardenRideSfx('rdpaddle', q.x, q.z, 16); } }
}
RK.parts.push({ name: 'rowed boats', build() { of = null; ALL.length = 0; }, frame(dt) { if (!of || V.frame % 90 === 11) lay(); RK.each(ALL, run, dt); } }); V.rowed = ALL;
}
