/* ============================================================
   THE FISH YOU CAN CATCH, OUT OF DOORS. Every bite comes from a fish you can see (src/app/94-garden-fish-6school.js), so every fish of that list near the view is drawn here as itself:
   its own body, colours and size (31-finfish.js; the odd ones, crabs, rays, turtles, great fish close by, are V.fish models). It turns when it sees a float, comes nose first, nibbles, bites,
   pulls, leaps and is landed; and a friend's line and float the same way.
     V.shoal         the list as drawn: Map of the fish's number -> { x, y, z, yaw, len, air }
     V.fight(slot)   where the hooked end of somebody's line is while they reel: { x, y, z, air, pull, side } (slot as in the school's list; null when nothing is on)
     V.rare(f)       0..4, how great a fish of the list is
   Indoors the same fish are real models (67-rooms.js).
   ============================================================ */
{
const MAX = 34, MODELS = 5, SH = V.shoal = new Map(), OPT = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, len: 0, look: null, ph: 0, amp: 1, bend: 0, glow: null, seed: 0 }, turnTo = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const RANK = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
V.rare = (f) => Math.max(RANK[f.def && f.def.rarity] || 0, f.v && typeof gardenVariantRank === 'function' ? gardenVariantRank(f.v) : 0);
/** Is this place of the map in the picture now? (null: nothing is drawn) */
const PV = new THREE.Vector3(); V.inPicture = (x, y, m) => { if (!S.camera || V.hold) return null; PV.set(x, V.waterY(x, y), y * ZS).project(S.camera); const k = m || .92; return PV.z < 1 && Math.abs(PV.x) < k && Math.abs(PV.y) < k; };
/* ---------- the fight: the end of the line swings, runs and leaps, and comes in as you win ---------- */
const FT = new Map(); V.fight = (w) => FT.get(w == null ? mySlot() : w) || null;
const mySlot = () => typeof _gfsSlot === 'function' ? _gfsSlot() : 0;
function fightStep(w, F, px, pz, bx, bz, R, dt, t, big) {
  let q = FT.get(w); if (!q) FT.set(w, q = { t: 0, a: 0, k: 1, side: 0, x: bx, y: 0, z: bz, air: 0, pull: .5, jump: 1.3 + Math.random(), hop: 0, seed: Math.random() * 9 }); q.seen = V.frame; q.t += dt; const D = Math.max(.9, Math.hypot(bx - px, bz - pz)), base = Math.atan2(bz - pz, bx - px);
  const own = R ? clamp((R.f - .5) * 1.5, -.8, .8) : Math.sin(t * 1.3 + q.seed) * .5, won = R ? clamp((R.p - .3) / .7, -.4, 1) : clamp(q.t / 14, 0, .6), calm = VB.calm(); q.pull += ((R ? (R.hold ? 1 : .45) : .6 + .4 * Math.sin(t * 1.7 + q.seed)) - q.pull) * Math.min(1, dt * 5);
  const a = (own + Math.sin(t * 2.1 + q.seed) * .16) * Math.min(1, 1.7 / D) * (calm ? .4 : 1), k = 1 - won * .5; q.side += (a - q.side) * (1 - Math.exp(-dt * 3.2)); q.k += (k - q.k) * (1 - Math.exp(-dt * 2)); let r = D * q.k, x = px + Math.cos(base + q.side) * r, z = pz + Math.sin(base + q.side) * r;
  for (let i = 0; i < 7 && V.waterY(x, z / ZS) - V.height(x, z / ZS) < .16; i++) { x = lerp(x, bx, .34); z = lerp(z, bz, .34); } const vx = (x - q.x) / Math.max(dt, .004), vz = (z - q.z) / Math.max(dt, .004); q.x = lerp(q.x, x, 1 - Math.exp(-dt * 8)); q.z = lerp(q.z, z, 1 - Math.exp(-dt * 8)); q.vx = lerp(q.vx || 0, vx, Math.min(1, dt * 5)); q.vz = lerp(q.vz || 0, vz, Math.min(1, dt * 5));
  const wy = V.waterY(q.x, q.z / ZS), froze = V.iceAt(q.x, q.z / ZS); if (q.hop > 0) { q.hop -= dt; const u = 1 - Math.max(0, q.hop) / q.hopT; q.air = Math.sin(u * Math.PI) * q.hopH; q.tip = Math.cos(u * Math.PI) * .95; if (q.hop <= 0) { q.air = 0; q.tip = 0; V.splash(q.x, q.z, big ? 2 : 1.25); V.sfx && V.sfx('plop', q.x, q.z); q.jump = q.t + 2.2 + Math.random() * 2.6; } }
  else if (q.t > q.jump && !calm && !froze && F.state === 'reel') { q.hopT = q.hop = big ? .78 : .62; q.hopH = big ? .85 : .55 + Math.random() * .25; V.splash(q.x, q.z, big ? 1.8 : 1.1); }
  if (q.t > (q.nx || 0) && !q.air) { q.nx = q.t + .22 + Math.random() * .3; V.fx('splash', { x: q.x, y: wy + .02, z: q.z, n: big ? 7 : 4, up: 1.4, out: .6 }); V.ring(q.x, q.z, big ? .2 : .12); } q.y = wy + q.air - (q.air ? 0 : .05); q.wy = wy; return q;
}
/* ---------- the models of the odd ones ---------- */
const OWN = new Map();
function model(f) { let m = OWN.get(f.u); if (m === undefined) { if (OWN.size >= MODELS + 3) return null; try { m = V.fish(f.id); S.actors.add(m.root); m.root.traverse(o => { o.userData.noPick = true; }); } catch (e) { m = null; } OWN.set(f.u, m); } return m; }
const drop = (u) => { const m = OWN.get(u); if (m) m.remove(); OWN.delete(u); };
/* ---------- a frame of them all ---------- */
function fishes(dt, t) {
  const seen = new Set(), kept = new Set(); let n = 0, own = 0; const fx = U.uFocus.value.x, fz = U.uFocus.value.z, far = 16 + S.cam.dist * .9, calm = VB.calm();
  if (typeof _gfs !== 'undefined' && !V.underground) for (const f of _gfs.list.values()) {
    const x = f.sx == null ? f.x : f.sx, y = f.sy == null ? f.y : f.sy; if (n >= MAX || !Number.isFinite(x) || x > GARDEN_WORLD.roomX - 1 || Math.abs(x - fx) > far || Math.abs(y * ZS - fz) > far) continue; const z = y * ZS; seen.add(f.u); const LK = V.fin.lookOf(f.id, f.v), L = V.fin.long(f.cm) * (LK.scale || 1), rare = V.rare(f);
    let q = SH.get(f.u); if (!q) SH.set(f.u, q = { x, z, y: null, yaw: -(f.heading || 0), a: 0, ph: (f.u * 7.3) % 6.28, sp: 0, bend: 0, gap: .3, hit: 9, n: f.n, st: f.st, ring: 2 + (f.u * 1.7) % 4 });
    if (f.st !== q.st) { if (f.st === 1 && !calm) V.ring(x, z, .07); if (f.st === 5) { V.splash(q.x, q.z, .5 + L * .4); q.dart = 1; } q.st = f.st; q.was = t; q.hit = f.st === 3 ? 0 : 9; } if (f.n !== q.n) { q.n = f.n; if (f.st === 2) q.hit = 0; } q.hit += dt;
    const hooked = f.st === 4, at = f.st >= 1 && f.st <= 4 ? lineOf(f.to) : null, fight = hooked ? V.fight(f.to) : null; let tx = x, tz = z, dep = null, want = q.yaw, pitch = Math.sin(t * .6 + q.ph) * .05, roll = 0, amp = .75, beat = 0;
    if (fight) { // on the hook: it pulls away from the rod, shows its side, and leaps
      const away = Math.atan2(-(fight.z - at.pz), fight.x - at.px), run = Math.hypot(fight.vx, fight.vz), go = Math.atan2(-fight.vz, fight.vx); if (fight.side) q.flank = Math.abs(fight.side) > .06 ? Math.sign(fight.side) : q.flank || 1; want = away + (q.flank || 1) * 1.05 + turnTo(go - away) * clamp(run * .2, 0, .4) + Math.sin(t * 9 + q.ph) * .16; const lie = fight.air ? Math.cos(fight.tip || 0) : 1; tx = fight.x - Math.cos(q.yaw) * L * .47 * lie; tz = fight.z + Math.sin(q.yaw) * L * .47 * lie; /* (the hook is in its mouth: the line ends there, the body lies behind) */ amp = 1.7; beat = 19; roll = Math.sin(t * 5.3 + q.ph) * .55; pitch = fight.air ? (fight.tip || 0) : .22; dep = fight.air ? -fight.air + Math.sin(fight.tip || 0) * L * .47 : .07 + L * .05;
    } else if (at) { // it has seen the float: nose to it, a little off, in and out as it tries it
      const dx = at.x - x, dz = at.z - z, d = Math.hypot(dx, dz); want = d > .1 ? Math.atan2(-dz, dx) : q.yaw; const lunge = q.hit < .42 ? Math.sin(q.hit / .42 * Math.PI) : 0, off = f.st === 3 ? .0 : f.st === 2 ? .2 * (1 - lunge) + (q.hit > .42 && q.hit < .9 ? .1 : 0) : .16; q.gap += (off - q.gap) * (1 - Math.exp(-dt * (lunge ? 22 : 7)));
      const nose = L * .5 + q.gap, k = clamp(1.6 - d / Math.max(.6, L * 1.6), 0, 1); tx = lerp(x, at.x - Math.cos(want) * nose, k); tz = lerp(z, at.z + Math.sin(want) * nose, k); dep = f.st === 3 ? .12 + L * .06 : lerp(.16, .07, k) + L * .045; pitch = lerp(0, .26, k); amp = f.st === 1 ? .9 : .5 + lunge; beat = lunge ? 16 : 0; if (f.st === 3) roll = Math.sin(t * 16) * .3;
    } else if (f.st === 5) { amp = 1.8; beat = 26; dep = .35 + (t - q.was) * .5; pitch = -.3; }
    const dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz), v = d / Math.max(dt, .004); if (!at && d > .004) want = Math.atan2(-dz, dx); const e = turnTo(want - q.yaw), step = e * (1 - Math.exp(-dt * (fight ? 9 : f.st === 5 ? 14 : at ? 6 : 3.6))); q.yaw += step; q.bend = lerp(q.bend, clamp(-step / Math.max(dt, .004) * .1, -.6, .6), Math.min(1, dt * 7));
    const k = 1 - Math.exp(-dt * (fight ? 60 : 9)); if (d > 4) { q.x = tx; q.z = tz; } else { q.x += dx * k; q.z += dz * k; } q.sp += (Math.min(v, 6) - q.sp) * Math.min(1, dt * 4); q.ph += dt * Math.min(30, Math.max(beat, 3.4 + q.sp * 7 / Math.max(.35, L)));
    const Y = q.z / ZS, wy = V.waterY(q.x, Y), deep = wy - V.height(q.x, Y), fin = !fight && typeof gardenFishFin === 'function' && gardenFishFin(f.def); if (dep == null) dep = fin ? L * .175 : clamp(.12 + L * .09 + Math.sin(t * .33 + q.ph) * .05, .1, .4); if (dep > 0) dep = Math.min(dep, Math.max(.05, deep - L * .13)); const yy = wy - dep; q.y = q.y == null || Math.abs(q.y - yy) > 1.6 ? yy : fight && fight.air ? yy : lerp(q.y, yy, 1 - Math.exp(-dt * (fight ? 12 : 4))); q.len = L; q.air = fight ? fight.air : 0;
    q.a = Math.min(1, q.a + dt * 1.1); const grow = f.st === 5 ? clamp(1.5 - (t - q.was) * .8, .0, 1) : q.a * q.a * (3 - 2 * q.a); if (grow < .02 || deep < .05) continue; n++;
    if (rare >= 2 || fin) { q.ring -= dt * (fin ? 5 : rare >= 3 ? 1.4 : .7) * (calm ? .4 : 1); if (q.ring < 0 && !fight) { q.ring = 3 + Math.random() * 4; V.ring(q.x + Math.cos(q.yaw) * L * .3, q.z - Math.sin(q.yaw) * L * .3, fin ? .1 : .1 + rare * .02); if (rare >= 3 && !fin) V.fx('glint', { x: q.x, y: wy + .06, z: q.z, n: 1 + rare, w: L * .5, h: .1, up: .3, size: .07 }); } if (rare >= 4 && U.uNight.value > .3) V.flare(q.x, wy + .15, q.z, '#bfe0ff', 1.1, 2.6); }
    if (!LK.body && own < MODELS || LK.body && (f.cm >= 90 && rare >= 2 || fight && f.cm >= 45) && own < MODELS) { const m = model(f); if (m) { own++; kept.add(f.u); const r = m.root, s = L / Math.max(.05, m.len) * grow; r.visible = true; r.position.set(q.x, q.y, q.z); r.rotation.set(roll, q.yaw, pitch, 'YZX'); r.scale.setScalar(s); m.set({ swim: fight ? 1.8 : 1 }); m.frame(dt, t); continue; } }
    const o = OPT; o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; o.pitch = pitch; o.roll = roll + q.bend * .4; o.len = L * grow; o.look = LK.look; o.ph = q.ph; o.amp = amp; o.bend = q.bend; o.glow = Math.max(LK.look.glow, rare >= 4 ? .4 : rare === 3 ? .22 : 0); o.seed = (f.u * .37) % 1; V.fin.put(LK.body || 'slim', o);
  }
  for (const k of [...SH.keys()]) if (!seen.has(k)) SH.delete(k); for (const k of [...OWN.keys()]) if (!kept.has(k)) drop(k); V.shoals && (V.shoals.catchable = n);
}
/** Slot w's float, and where the one who holds the rod stands. */
function lineOf(w) {
  const mine = mySlot(), F = _gw.fishing, me = LV.me && LV.me.root.position, own = () => ({ x: F.bx, z: F.by * ZS, px: me ? me.x : _gw.px, pz: me ? me.z : _gw.py * ZS }); if ((w == null || w === mine) && F && F.bx != null) return own();
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A.w === w && A.fish) return { x: A.fish.bx, z: A.fish.by * ZS, px: A.x, pz: A.y * ZS }; return F && F.bx != null ? own() : null;
}
/** The fish at slot w's line, and how hard it is trying the float this moment (0..1). */
const fishAt = (w) => { if (typeof _gfs !== 'undefined') for (const f of _gfs.list.values()) if (f.to === w) return f; return null; }, bigOn = (w) => { const f = fishAt(w); return !!f && f.cm >= 60; };
const trying = V.nibble = (w) => { const f = fishAt(w == null ? mySlot() : w), q = f && f.st === 2 && SH.get(f.u); return q && q.hit < .42 ? Math.sin(q.hit / .42 * Math.PI) : 0; };
/* ---------- a friend's line ---------- */
const FL = new Map(), tp = new THREE.Vector3();
function floats(dt, t) {
  const seen = new Set(); if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) {
    const F = A.fish, r = LV.friends.get(k); if (!F || F.bx == null || A.away || !r || !r.a.root.visible) continue; seen.add(k); let q = FL.get(k);
    if (!q) { const b = new Kit('bob'); b.ball(.055, '#f7f1e4', { y: -.02 }); b.ball(.056, '#3f78c8', { y: 0, sy: .8 }); b.cyl(.012, .008, .1, '#3f78c8', { y: .04 }); q = { bob: V.mesh(b, mats.actor), line: V.cord(16), st: '', t: 0, nx: 0 }; S.actors.add(q.bob, q.line); FL.set(k, q); }
    if (q.st !== F.state || q.bx !== F.bx || q.by !== F.by) { if (F.state === 'bite' || F.state === 'reel') V.splash(F.bx, F.by * ZS, .9); if (F.state === 'land') V.splash(F.bx, F.by * ZS, 1.6); q.st = F.state; q.t = 0; q.nx = 0; q.bx = F.bx; q.by = F.by; } q.t += dt;
    r.yaw = Math.atan2(F.bx - A.x, (F.by - A.y) * ZS); const h = r.a.held && r.a.held.R, R = V.rodTip; r.a.root.updateWorldMatrix(true, true); if (h && R) h.localToWorld(tp.set(R[0], R[1], R[2])); else { r.a.J.handR.getWorldPosition(tp); tp.y += .7; }
    let x = F.bx, z = F.by * ZS, y = V.waterY(F.bx, F.by) + Math.sin(t * 2.4 + 1) * .012, sag = .22; if (F.state === 'cast' && q.t < .7) { const u = clamp((q.t - .15) / .5, 0, 1); x = lerp(tp.x, x, u); z = lerp(tp.z, z, u); y = lerp(tp.y, y, u * u) + Math.sin(u * Math.PI) * 1.1; if (u >= 1 && !q.hit) { q.hit = 1; V.ring(F.bx, F.by * ZS, .14); } } else if (F.state === 'bite') { y -= .05 + Math.sin(t * 22) * .03; sag = .08; } else if (F.state === 'reel') { const g = fightStep(A.w, F, r.a.root.position.x, r.a.root.position.z, x, z, null, dt, t, bigOn(A.w)); x = g.x; z = g.z; y = g.y + .02; sag = .015; } else { q.hit = 0; const g = trying(A.w); if (g > 0) { y -= .045 * g; if (!q.dip) { q.dip = 1; V.ring(x, z, .07); } } else q.dip = 0; }
    q.bob.position.set(x, y, z); q.bob.visible = q.line.visible = F.state !== 'land'; r.a._cord = q.line; if (q.line.visible) q.line.lay(tp.x, tp.y, tp.z, x, y + .08, z, sag);
  }
  for (const [k, q] of FL) if (!seen.has(k)) { S.actors.remove(q.bob, q.line); q.line.geometry.dispose(); q.line.material.dispose(); FL.delete(k); }
}
V.parts.push({ name: 'shoal', build() { SH.clear(); FL.clear(); FT.clear(); for (const k of [...OWN.keys()]) drop(k); }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !V.playing) return; const F = _gw.fishing; if (F && F.bx != null && LV.me && (F.state === 'reel' || F.state === 'help')) { const p = LV.me.root.position; fightStep(mySlot(), F, p.x, p.z, F.bx, F.by * ZS, _gw.reel || null, dt, t, F.plan && F.plan.cm >= 60 || bigOn(mySlot())); }
  floats(dt, t); for (const [k, q] of FT) if (V.frame - q.seen > 2) FT.delete(k); fishes(dt, t);
} });
}
