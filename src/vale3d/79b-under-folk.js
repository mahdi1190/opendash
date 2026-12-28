/* ============================================================
   WHO IS DOWN THERE, and which way you look when you come down. Who stands by a thing goes by the kind of thing (WHO), who they are by the
   thing's own name, so everybody sees the same people. All of them are grown up. They are made one at a time and only while their room is seen.
   A false shelf before a passage swings open for whoever comes near it, you or a friend.
   ============================================================ */
{
const UND = V.under, { DARKO, OAKS, STO, IRN, CLAY, pick, sgn, wd, ir, st, cask } = V.undk, PI = Math.PI, ACTS = UND.acts, MADE = UND.folk = new Map();
/** kind: [[x, z, turned, how high the seat is, pose, wear, only every nth of its kind]...] in the thing's own space (it faces +z) */
const WHO = {
  'night-stall': [[1.62, .12, -.35, 0, 'idle', 'poor'], [-.5, 1.45, PI + .2, 0, 'point', 'fine', 3]], 'rug-pitch': [[-1.42, .1, .5, 0, 'crouch', 'poor']], 'band-platform': [[-1.0, -.12, .15, .28, 'jazz', 'poor'], [.5, -.16, -.1, .28, 'airguitar', 'poor']],
  'market-bench': [[-.55, .02, PI, .42, 'sit', 'poor', 2], [.4, .02, PI, .42, 'talk', 'fine', 2]], 'long-settle': [[-.5, .06, 0, .44, 'sit', 'fine', 2]], 'bath-bench': [[.3, .02, 0, .5, 'sit', 'fine', 4]], 'barrel-table': [[-.66, .1, PI / 2, 0, 'talk', 'poor', 2]],
  'great-furnace': [[2.0, .5, -.5, 0, 'lean', 'poor']], 'winding-engine': [[-1.62, .4, .7, 0, 'idle', 'poor']], 'bath-desk': [[1.12, .1, -.5, 0, 'idle', 'fine']], 'tasting-table': [[-1.2, 0, PI / 2, 0, 'idle', 'fine']],
};
const SIT = /^(sit|talk)$/, spec = (wear, seed) => { try { return V.personSpec(civicWear(wear, seed)); } catch (e) { return V.folkSpec('man', { prop: 'none' }, seed); } };
let list = null, of = null;
function plan() {
  const Q = gardenUnder(); if (!Q || of === Q) return list || []; of = Q; list = []; for (const r of MADE.values()) r.a.remove(); MADE.clear(); const nth = {};
  for (const p of Q.pieces) { const W = WHO[p.kind]; if (!W || p.on || p.room.d.look === 'smugglers') continue; const n = nth[p.kind] = (nth[p.kind] == null ? -1 : nth[p.kind]) + 1; W.forEach((w, i) => { if (w[6] && n % w[6]) return; const c = Math.cos(p.a), s = Math.sin(p.a), x = p.x + w[0] * c + w[1] * s, z = p.z - w[0] * s + w[1] * c; if (Q.pieces.some(q => q !== p && q.room === p.room && !q.on && q.S[4] > .3 && Math.abs((x - q.box.x) * q.box.c - (z - q.box.z) * q.box.s) < q.box.hx + .16 && Math.abs((x - q.box.x) * q.box.s + (z - q.box.z) * q.box.c) < q.box.hz + .16)) return; list.push({ k: p.id + ':' + i, room: p.room.id, x, z, yaw: p.a + w[2], y: p.y + (w[3] || 0), sit: w[3] > .3, pose: w[4], wear: w[5], seed: p.kind + p.id + i }); }); }
  return list;
}
/** Somebody made a little at a time: first the joints, not to be seen yet; then UND.sew(a) each frame until a.building is null. */
UND.person = (sp) => { const a = new V.Actor(sp, 1); a.root.visible = false; return a; };
UND.sew = (a) => { const ms = V.mayTake('under-folk', 3); if (!ms) return; const t0 = performance.now(); try { while (a.building && performance.now() - t0 < ms) if (a.building.next().done) a.building = null; } catch (e) { console.warn('[under folk]', e); a.building = null; } V.took(t0); };
ACTS.push((dt, R) => {
  if (!UND.seen) return; const L = plan(), t = V.t, most = V.gfx.at === 'low' ? 5 : 12, near = []; const taken = typeof gartActTaken === 'function' ? gartActTaken : null; void taken;
  for (const w of L) { let on = false; for (const q of UND.seen) if (q.id === w.room) on = q === R || Math.hypot(w.x - _gw.px, w.z - _gw.py * ZS) < 13; if (on) near.push(w); } near.sort((a, b) => Math.hypot(a.x - _gw.px, a.z - _gw.py * ZS) - Math.hypot(b.x - _gw.px, b.z - _gw.py * ZS)); near.length = Math.min(near.length, most); const want = new Set(near.map(w => w.k));
  for (const [k, r] of MADE) if (!want.has(k)) { r.a.root.visible = false; if ((r.gone = (r.gone || 0) + dt) > 20) { r.a.remove(); MADE.delete(k); } }
  let made = false; for (const w of near) { let r = MADE.get(w.k); if (!r) { if (made) continue; const ms = V.mayTake('under-folk', 4); if (!ms) continue; const t0 = performance.now(); made = true; let a = null; try { a = UND.person(spec(w.wear, w.seed)); } catch (e) { console.warn('[under folk]', e); } V.took(t0); if (!a) { of = Q0(); list = L.filter(q => q !== w); continue; } MADE.set(w.k, r = { a, seed: hash2(w.x * 3, w.z * 7), look: 0 }); }
    if (r.a.building) { if (!made) { made = true; UND.sew(r.a); } if (r.a.building) continue; }
    r.gone = 0; const d = Math.hypot(w.x - _gw.px, w.z - _gw.py * ZS); r.a.root.visible = true; if (d > 14 && (V.frame + (r.seed * 4 | 0)) % 3) { r.d = (r.d || 0) + dt; continue; }
    // now and then one of them looks up at you, and goes on looking
    const to = Math.atan2(_gw.px - w.x, _gw.py * ZS - w.z); let e = Math.atan2(Math.sin(to - w.yaw), Math.cos(to - w.yaw)); const stare = d < 3.4 && !w.sit && Math.sin(t * .23 + r.seed * 40) > .1; r.look = lerp(r.look, stare ? clamp(e, -.9, .9) : 0, 1 - Math.exp(-dt * 3));
    r.a.set({ x: w.x, y: w.z / ZS, yaw: w.yaw + r.look, speed: 0, pose: w.pose === 'talk' && Math.sin(t * .4 + r.seed * 30) < .1 || stare && w.pose === 'point' ? (w.sit ? 'sit' : 'idle') : w.sit ? 'sit' : w.pose, lift: 0, ground: w.y }); r.a.frame(dt + (r.d || 0), t); r.d = 0; }
});
const Q0 = () => gardenUnder(); void SIT;

/* ---------- the shelf that is a door ---------- */
V.model('false-rack', (k, o) => { const w = o.w || 1.3, H = o.h || 1.96; for (let i = 0; i < 5; i++) wd(k, w / 5 - .006, H, .035, pick(k, DARKO), { x: (i - 2) * w / 5, z: -.03, surf: 'plank' }); for (const x of sgn) wd(k, .06, H, .26, OAKS[1], { x: x * (w / 2 - .03), z: .1 }); for (const y of [.04, .52, 1.0, 1.46, H - .05]) wd(k, w - .1, .04, .25, OAKS[2], { y, z: .1 }); for (const [y, n] of [[.08, 3], [.56, 4], [1.04, 5], [1.5, 4]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w - .24) / n; if (n === 3) cask(k, .15, .24, { x, y: y + .15, z: .1, rz: 0 }); else k.turn([[0, 0], [.06, 0], [.075, .09], [.05, .2], [.035, .25], [.045, .27], [0, .27]], pick(k, CLAY), { x, y, z: .1, seg: 9, surf: 'smooth' }); } });
const DOORS = new Map(); ACTS.push(dt => {
  const Q = gardenUnder(); if (!Q || !UND.X) return; for (const k of Q.necks) { if (!k.d.leaf) continue; const B = UND.rooms.get(k.a.id); let q = DOORS.get(k.id); if (q && q.B !== B) { DOORS.delete(k.id); q = null; } if (!B || !B.done || !B.group.visible) continue;
    if (!q) { const kt = new Kit('leaf' + k.id); V.MODELS['false-rack'](kt, { w: k.w - .04 }); const m = V.mesh(kt), g = new THREE.Group(), a = Math.atan2(-k.dir[0], -k.dir[1]), h = k.at(.1, k.w / 2); m.position.x = (k.w - .04) / 2; g.add(m); g.position.set(h[0], k.ya, h[1]); q = { B, g, a, e: 0, sg: 1 }; const c = k.at(.1, 0); if ((c[0] - h[0]) * Math.cos(a) - (c[1] - h[1]) * Math.sin(a) < 0) { m.position.x *= -1; q.sg = -1; } g.rotation.y = a; B.group.add(g); DOORS.set(k.id, q); }
    const c = k.at(0, 0); let d = Math.hypot(_gw.px - c[0], _gw.py * ZS - c[1]); if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && Number.isFinite(A.x)) d = Math.min(d, Math.hypot(A.x - c[0], A.y * ZS - c[1])); const on = d < 2 ? 1 : 0; if (on && !q.on && V.sfx) V.sfx('door', c[0], c[1]); q.on = on; q.e = lerp(q.e, on, 1 - Math.exp(-dt * 4)); q.g.rotation.y = q.a - q.sg * q.e * 1.7; q.g.matrixAutoUpdate = true; }
});

/* ---------- coming down: the room lies before you ---------- */
let at = null, back = null; const leave0 = UND.leave;
ACTS.push(dt => {
  if (!at) { at = { t: 0, way: null }; const Q = gardenUnder(), z = _gw.py * ZS; let bd = 1.6; for (const w of Q ? Q.ways : []) { const d = Math.hypot(w.b[0] - _gw.px, w.b[1] - z); if (d < bd) { bd = d; at.way = w; } } if (at.way) { back = S.cam.wantYaw == null ? S.cam.yaw : S.cam.wantYaw; at.turned = S.cam.turned; } }
  if (!at.way || at.done) return; at.t += dt; if (S.cam.turned !== at.turned) { at.done = 1; back = null; return; }   // (you turned it yourself)
  if (_m6.ride || _gw.moving || at.t < .1) { at.still = 0; if (at.t > 6) at.done = 1; return; } at.still = (at.still || 0) + dt; if (at.still < .12) return; at.done = 1; const w = at.way, k = w.neck, c = w.room.c, d = k ? [-k.dir[0], -k.dir[1]] : [c[0] - w.b[0], c[1] - w.b[1]]; V.camSet({ yaw: Math.atan2(-d[0], -d[1]) + (k ? 0 : .35) }); if (V.camGentle) V.camGentle(1.8); at.set = S.cam.turned;
});
/* (a way's `see`: the side the lens stands on when you come up there, where a tall house would hide you) */
UND.leave = () => { leave0(); const Q = gardenUnder(), rl = _m6.ride && _m6.ride.link, up = Q && Q.ways.find(w => w.d.see != null && w.a && (rl ? rl.id === w.id : Math.hypot(w.a.x - _gw.px, w.a.z - _gw.py * ZS) < 2)); if (up) V.camSet({ yaw: up.d.see, snap: 1 }); else if (at && at.done && back != null && S.cam.turned === at.set) V.camSet({ yaw: back, snap: 1 }); at = null; back = null; };
}
