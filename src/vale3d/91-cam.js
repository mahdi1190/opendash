/* ============================================================
   THE CAMERA that follows you: all the way round, from straight above to street level over your shoulder, and up to the sky.
     V.stage.cam   yaw (0 = looking north, from the south), pitch (how steeply it looks down, under 0 it looks up), dist (how big you are in the
                   picture: the far end of a 32 degree lens), fov, arm (how far the lens really is from you now), wantYaw, wantPitch (null: it follows
                   the zoom, as it always did), want
     V.viewPitch(dist)   the pitch that goes with a zoom: the only copy of that formula
     V.camTurn(dyaw, dpitch)   V.camSet({yaw, pitch, dist, snap})   V.camHome()   V.lookUp(on, {dist, yaw, pitch, fov})
     V.point(sx, sy) -> {x, y, far, sky}   V.sees(x, y, pad)   V.viewBox()   V.reach()   V.near(x, z)   V.pan(x, y)   V.camSide(x, y)
   Shots (V.cine) never touch yaw or pitch: when one ends the picture glides back to the way you had it.
   Which height and which lens suit a narrow place is picked in 92-cam-pick.js (C.lift, C.lens), never against your own hand.
   What keeps the lens out of walls and opens houses in the way is in 92-cam-open.js. Notes for other parts: docs/dev/CAMERA.md
   ============================================================ */
{
const C = S.cam, LENS = 32, WIDE = 54, T16 = Math.tan(LENS * Math.PI / 360), LEVEL = .08, HIGH = 1.5, UP = -1.1, D2R = Math.PI / 180;
Object.assign(C, { yaw: 0, wantYaw: 0, keyYaw: 0, pitch: .57, wantPitch: null, fov: LENS, side: 0, arm: 15, short: 0, low: false, reach: 45, keep: 45, fx: 0, fz: -1, look: .57, climb: 0, most: 42, lift: 0, lens: 0, jump: -9, up: null, upK: 0 });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), calm = () => VB.calm(), F = new THREE.Vector3(), R = new THREE.Vector3(), T = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), q0 = new THREE.Quaternion();
/** May the lens look level and up at the sky? Only once there is a sky and a far land to see. V.camLow = true or false settles it by hand. */
V.lowOk = () => (V.camLow == null ? !!V.sky : !!V.camLow);
const lowest = () => (V.underground ? .6 : V.lowOk() ? UP : .42);
/** How steeply the picture looks down at a zoom, until the player chooses for themselves. Close up it comes down to the street. */
/* (from a high place the further you draw back the flatter you look: out over the land to the horizon, not down on your own hat) */
const vista = (d) => (V.lowOk() ? (C.high || 0) * sstep(12, 34, d) : 0);
V.viewPitch = (d) => { const p = lerp(clamp(.47 + (d - 7) * .017, .45, .98), .2, vista(d)); return d < 8.5 && V.lowOk() ? lerp(p, .2, sstep(8.5, 3.6, d)) : p; };
/** The lens for a pitch and a zoom: a long one from above, a wide one in the street, so tall houses stand tall. */
const fovFor = (p, d) => { const f = LENS + (WIDE - LENS) * Math.max(sstep(.5, .12, p), .7 * sstep(8.5, 3.6, d)); return V.lowOk() ? f : Math.max(LENS - 4, Math.min(f, (p - .07) * 2 / D2R)); };
V.lens = (fov, near) => { const c = S.camera; if (Math.abs(c.fov - fov) < .004 && Math.abs(c.near - near) < .004) return; c.fov = fov; c.near = near; c.updateProjectionMatrix(); };
const nearFor = (l) => clamp(l * .06, .1, .5);

/* ---------- turning it ---------- */
/** By so much (radians), as a hand on the mouse does. The first real tilt makes the pitch yours; the zoom keeps it from then on. */
V.camTurn = (dy, dp, o) => { if (C.up) { C.up.wantYaw += dy; C.up.wantPitch = clamp(C.up.wantPitch + (dp || 0), -1.52, .35); return; } C.wantYaw += dy; C.turned = V.t; C.gentle = 0; if (dp) { const p = C.wantPitch == null || C.lift ? C.pitch : C.wantPitch; C.lift = 0; C.tilted = V.t; C.wantPitch = clamp(p + dp, lowest(), HIGH); } if (o && o.snap) { C.yaw = C.wantYaw; if (C.wantPitch != null) C.pitch = C.wantPitch; } };
/** Set it outright. pitch: null gives it back to the zoom. */
V.camSet = (o) => { if (o.yaw != null) { C.wantYaw = C.yaw + wrap(o.yaw - C.yaw); C.turned = V.t; } if (o.pitch !== undefined) C.tilted = V.t, C.lift = 0, C.wantPitch = o.pitch == null ? null : clamp(o.pitch, lowest(), HIGH); if (o.dist != null) C.want = o.dist; if (o.snap) { C.yaw = C.wantYaw = wrap(C.wantYaw); C.pitch = C.wantPitch == null ? V.viewPitch(C.want) : C.wantPitch; if (o.dist != null) C.dist = o.dist; C.short = 0; C.init = false; } };
/** The next turn is the garden's own idea, not your hand's: it goes round softly. */
V.camGentle = (sec) => { C.gentle = V.t + (sec || 1.6); };
/** Are you leading somebody somewhere just now: a direction key down, or a finger held on the picture? */
V.camLed = () => typeof _gw !== 'undefined' && !!(_gw.hold || _gw.keys && (_gw.keys.has('up') || _gw.keys.has('down') || _gw.keys.has('left') || _gw.keys.has('right')));
/** The old three-quarter view, looking north. */
V.camHome = () => V.camSet({ yaw: 0, pitch: null });
/** Lying down, or stargazing: the lens by your head, looking up; dragging looks about the sky. fov is yours to change (V.stage.cam.up.fov: a telescope). */
V.lookUp = (on, o) => {
  if (!on) { if (C.up) { C.back = { p: S.camera.position.clone(), q: S.camera.quaternion.clone(), f: S.camera.fov, t: 0, d: .9 }; C.up = null; } return null; } o = o || {}; const was = C.up, u = was || (C.up = { k: 0 }); if (!was) { C.back = { p: S.camera.position.clone(), q: S.camera.quaternion.clone(), f: S.camera.fov, t: 0, d: 1.3 }; u.yaw = o.yaw == null ? C.yaw : o.yaw; u.pitch = o.pitch == null ? -1.05 : o.pitch; u.wantYaw = u.yaw; u.wantPitch = u.pitch; } else { if (o.yaw != null) u.wantYaw = u.yaw + wrap(o.yaw - u.yaw); if (o.pitch != null) u.wantPitch = o.pitch; }
  if (o.dist != null || u.dist == null) u.dist = o.dist == null ? .55 : o.dist; if (o.fov != null || u.fov == null) u.fov = o.fov == null ? 62 : o.fov; if (o.at) u.at = o.at; return u;
};

/* ---------- whom it follows ---------- */
/* Walking or running, the picture leans the way you go, so you see what is coming; it takes its time both ways. A tram's or a lift's own pace is not yours, and a jump from place to place is none. */
const run = { x: 0, z: 0, vx: 0, vz: 0, px: null, pz: 0, f: -1 };
V.camCarry = (dx, dz) => { if (run.px != null) { run.px += dx; run.pz += dz; } if (C.back && !V.cine) { C.back.p.x += dx; C.back.p.z += dz; } };   /* (what carries you is not your own pace) */
function ahead(snap) {
  if (run.f === V.frame) return; run.f = V.frame; const x = _gw.px, z = _gw.py * ZS, dt = V.dt || .016; let vx = 0, vz = 0; if (run.px != null && !snap && _gw.moving && dt > .001) { vx = (x - run.px) / dt; vz = (z - run.pz) / dt; const v = Math.hypot(vx, vz); if (v > 11) vx = vz = 0; } run.px = x; run.pz = z; const k = snap ? 1 : 1 - Math.exp(-Math.min(.05, dt) * 5); run.vx += (vx - run.vx) * k; run.vz += (vz - run.vz) * k;
  const v = Math.hypot(run.vx, run.vz), most = calm() || V.underground ? 0 : clamp(C.dist * .085, .2, 1.15) * sstep(1.2, 5, v), tx = v > .1 ? run.vx / v * most : 0, tz = v > .1 ? run.vz / v * most : 0, j = snap ? 1 : 1 - Math.exp(-Math.min(.05, dt) * 1.9); run.x += (tx - run.x) * j; run.z += (tz - run.z) * j;
}
/* How much room there is where you stand: 0 a narrow lane, 1 a square or a meadow. The lens comes closer and lower in the one and stands back in the other. */
const roomy = { k: .6, to: .6, t: -9 };
function roomAt(dt, cut) {
  if (cut || V.t - roomy.t > .4 || V.t < roomy.t) { roomy.t = V.t; if (V.underground || !V.camCast) roomy.to = .6; else { const me = U.uHead.value, L = 10; let s = 0; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .3; s += Math.min(L, V.camCast(me.x, me.y + .5, me.z, Math.sin(a), 0, Math.cos(a), L)); } const q = sstep(2.6, 8.4, s / 10); if (cut || Math.abs(q - roomy.to) > .09) roomy.to = q; } }
  roomy.k += (roomy.to - roomy.k) * (cut ? 1 : 1 - Math.exp(-dt * .9)); return roomy.k;
}
const FA = { x: 0, y: 0, at: undefined }, lead = [0, 0], lineOut = () => { const F = _gw.fishing; return F && F.state !== 'idle' && F.bx != null ? F : null; };
/** The point the picture keeps in its middle, cells (and at: the height there, when it is not the ground): you, a touch ahead of you; you and your float; the way your sledge is going. One and the same for the game's own view and for shots over it. */
V.followAt = (snap) => {
  const s = Math.sin(C.yaw), c = Math.cos(C.yaw), n = .28 * lerp(.15, 1, sstep(4.5, 9, C.dist)) * sstep(.1, .4, C.pitch), sl = typeof gardenSledding === 'function' ? gardenSledding() : null, F = lineOut(), k = snap ? 1 : 1 - Math.exp(-Math.min(.05, V.dt || 0) * 2.6); let x = _gw.px, z = _gw.py * ZS;
  lead[0] += ((sl ? Math.cos(sl.h) * sl.v * .36 : 0) - lead[0]) * k; lead[1] += ((sl ? Math.sin(sl.h) * sl.v * .32 : 0) - lead[1]) * k; ahead(snap); x += lead[0] + (sl ? 0 : run.x) - s * n; z += lead[1] + (sl ? 0 : run.z) - c * n;
  if (F) { const dx = F.bx - _gw.px, dz = F.by * ZS - _gw.py * ZS, near = dx * s + dz * c, side = dx * c - dz * s, a = near > 0 ? .26 : .5; x = _gw.px + side * .5 * c + near * a * s; z = _gw.py * ZS - side * .5 * s + near * a * c; }
  FA.x = x; FA.y = z / ZS; FA.at = sl ? sl.g + clamp(sl.sl || 0, -.5, .5) * sl.v * .3 : F || typeof gardenLayer === 'function' && gardenLayer() || typeof _tops !== 'undefined' && _tops.on || typeof _lp !== 'undefined' && _lp.r ? undefined : typeof _ght !== 'undefined' && _ght.swim ? V.waterY(_gw.px, _gw.py) - .3 : V.iceAt(_gw.px, _gw.py) ? V.stand(_gw.px, _gw.py, 0) : undefined;
  if (FA.at === undefined && !F) FA.at = V.top(_gw.px, _gw.py);   /* (your own feet say how high to look, never the point ahead of you: that one goes over every fence, stone and quay's edge) */ return FA;
};
/** How far off you and your float both fit, whichever way you look at them. */
V.lineDist = (F) => { const s = Math.sin(C.yaw), c = Math.cos(C.yaw), dx = F.bx - _gw.px, dz = (F.by - _gw.py) * ZS, near = dx * s + dz * c, side = Math.abs(dx * c - dz * s); return Math.min(20, 8.5 + side * .75 + Math.abs(near) / ZS * (near > 0 ? 1.15 : .8)); };
/** Where the lens is now, said as a shot says it: the point it looks at, yaw, pitch and dist. */
const NOW = {}; V.camNow = () => { const c = S.camera, d = c.getWorldDirection(F), l = Math.max(1, C.arm); NOW.x = c.position.x + d.x * l; NOW.h = c.position.y + d.y * l; NOW.z = c.position.z + d.z * l; NOW.yaw = Math.atan2(-d.x, -d.z); NOW.pitch = Math.asin(clamp(-d.y, -1, 1)); NOW.dist = l; NOW.fov = c.fov; NOW.near = c.near; return NOW; };
/** Over somebody's head, for their name: as V.overHead, and fade: how much of it to show (far off less, behind a house a little). */
const HID = new Map(); V.tagAt = (k) => { const q = V.overHead(k); if (!q || q.behind || k === 'me') return q; const a = (V.live.friends.get(k) || {}).a; if (!a) return q; const p = a.root.position, d = Math.hypot(p.x - C.x, p.z - C.z); let h = HID.get(k); if (!h) HID.set(k, h = { t: 0, v: false }); if (V.t - h.t > .25 || V.t < h.t) { h.t = V.t; h.v = !!V.wallBetween && V.wallBetween(p.x, p.y + 1.1, p.z); } q.fade = Math.round((1 - sstep(30, 44, d)) * (h.v ? .4 : 1) * 10) / 10; return q; };
/** How far a flat card leans back to face the lens. */
V.cardLean = () => -clamp(C.pitch * .55, 0, .42);

/* ---------- where it stands ---------- */
/* While you are led (a shot ends, you lie down): the picture you had glides into the one you get. */
function settle(dt) { const b = C.back; if (!b) return; b.t += dt; const k = V.ease.io(Math.min(1, b.t / b.d)), c = S.camera; if (k >= 1 || calm()) { C.back = null; return; } c.position.lerpVectors(b.p, P.copy(c.position), k); q0.copy(b.q).slerp(c.quaternion, k); c.quaternion.copy(q0); V.lens(lerp(b.f, c.fov, k), Math.min(c.near, nearFor(C.arm))); c.updateMatrixWorld(); }
/* The near glass of the lens hangs lower and further on than the lens itself: on a slope its lower edge cut the hill open and the sky showed through it. The lens is lifted by just as much as the edge would be under the ground. */
function overGround(c) {
  const n = Math.min(c.near, nearFor(C.arm)), h = n * Math.tan(c.fov * D2R / 2), w = h * Math.min(2.4, c.aspect || 1.78), m = c.matrixWorld.elements; let up = -1;
  for (let k = -1; k < 2; k++) { const x = c.position.x + m[0] * w * k - m[4] * h - m[8] * n, y = c.position.y - m[5] * h - m[9] * n, z = c.position.z + m[2] * w * k - m[6] * h - m[10] * n; up = Math.max(up, V.height(x, z / ZS) + .06 - y); }
  if (up > -.25) { c.position.y += Math.min(up < .25 ? (up + .25) ** 2 : up, 2); c.updateMatrixWorld(); }   /* (begins a little before it must, so nobody sees it begin) */
}
/* NO CUTS. Whatever moves the place the lens has to be by more than a hand's breadth in one picture (a house that has come between, a step aside that begins or is over, a ceiling): what it moved by is kept as a rest that melts away softly, so the lens goes there in one short glide and its pace never breaks. In its own measures round you, so a tram carries it along. */
const REST = { o: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), a: 0, av: 0, f0: -9, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, r: new THREE.Quaternion(), was: new THREE.Quaternion() }, ONE = new THREE.Quaternion();
function smooth(cut, dt) {
  const L = REST, c = S.camera, x = c.position.x - C.x, y = c.position.y - C.y, z = c.position.z - C.z, own = Math.abs(C.yaw - L.yaw) + Math.abs(C.pitch - L.pitch); if (cut || C.up || calm() || L.f0 !== V.frame - 1 || dt > .3) { L.o.set(0, 0, 0); L.v.set(0, 0, 0); L.a = L.av = 0; }
  else {
    const d = Math.hypot(x - L.x, y - L.y, z - L.z), t = 2 * Math.acos(Math.min(1, Math.abs(c.quaternion.dot(L.r)))); if (d > .03 + own * C.arm * 1.3 + dt * 6.5) { L.o.x += L.x - x; L.o.y += L.y - y; L.o.z += L.z - z; } if (t > .03 + own * 1.3 + dt) { L.q.copy(c.quaternion).invert().multiply(L.was); L.a = 1; L.av = 0; }
    const l = L.o.length(), w = l > 1.2 ? Math.max(7, 14 / Math.sqrt(l)) : l > .02 && V.camInside && V.camInside(c.position.x + L.o.x, c.position.y + L.o.y, c.position.z + L.o.z, .02) ? 34 : 14, /* (a little of it left inside a wall: out of there at once) */ h = Math.min(.05, dt), e = Math.exp(-w * h); if (l > 1e-4) { for (const k of ['x', 'y', 'z']) { const b = L.v[k] + w * L.o[k]; const o = L.o[k]; L.o[k] = (o + b * h) * e; L.v[k] = (L.v[k] - w * b * h) * e; } } else { L.o.set(0, 0, 0); L.v.set(0, 0, 0); } if (L.a > 1e-3) { const b = L.av + w * L.a, a = L.a; L.a = (a + b * h) * e; L.av = (L.av - w * b * h) * e; } else L.a = 0;
  }
  L.x = x; L.y = y; L.z = z; L.r.copy(c.quaternion); L.yaw = C.yaw; L.pitch = C.pitch; L.f0 = V.frame; if (L.a) c.quaternion.multiply(q0.copy(ONE).slerp(L.q, clamp(L.a, 0, 1))); L.was.copy(c.quaternion);
  if (L.o.x || L.o.y || L.o.z) { c.position.add(L.o); const g = V.underground ? -1e9 : V.height(c.position.x, c.position.z / ZS) + .3; if (c.position.y < g) c.position.y = g; } c.updateMatrixWorld(); if (!C.up && !V.underground) overGround(c);
}
/** How wide the glass must be to have you whole in the picture from so near (0 when you come that near yourself). */
const wholeFor = (l) => (C.want > 5 && !C.rocky ? Math.min(58, 2 * Math.atan(.95 / Math.max(.8, l - .4)) / D2R) : 0);
/** How deep the glass (what the picture is cut off at, half a step before the lens, and lower) stands in the hill when the lens is at p and looks down by look; stone: in the rock of a cliff as well, which stands out of the hill. Under 0: clear of it. */
function sunk(p, yaw, look, l, stone) { const near = nearFor(l);
  const t = Math.tan(Math.max(C.fov, wholeFor(l)) * D2R / 2) * near, w = t * S.camera.aspect, sy = Math.sin(yaw), cy = Math.cos(yaw), ce = Math.cos(look), se = Math.sin(look); let d = -9;
  for (let n = 0; n < 5; n++) { const v = n < 2 ? -t : n < 4 ? t : 0, u = n === 4 ? 0 : n & 1 ? w : -w, b = near * ce + v * se, x = p.x - sy * b + cy * u, z = p.z - cy * b - sy * u, y = p.y - near * se + v * ce, h = V.height(x, z / ZS); let g = h; if (stone && V.cragTop) g = Math.max(h, V.cragTop(x, z / ZS)); d = Math.max(d, g + .07 - y); } return d;
}
/** A hilltop or a rock between you and the lens (nothing opens in the ground): how far back it can stand on this side of it. */
function hill(len) {
  for (let l = len; ; l -= .7) { const x = F.x * l, z = F.z * l, y = Math.max(T.y + F.y * l, V.height(T.x + x, (T.z + z) / ZS) + .3) - T.y; let over = 0; for (let s = .4; s < l - .4 && !over; s += .4) { const u = T.x + x * s / l, w = (T.z + z * s / l) / ZS, q = T.y + .25 + (y - .25) * s / l; if (V.height(u, w) > q || V.cragTop && V.cragTop(u, w) > q) over = 1; } if (!over || l < 2.2) return l; }
}
/** The lens at yaw, pitch p, so far back, round the point T: over the ground, never under it. */
function stand(yaw, p, len, dt, o) {
  // under level it does not dig itself in behind you: it stays low, comes closer, and only looks up
  const e = p > LEVEL ? p : LEVEL + (p - LEVEL) * .35, u = sstep(LEVEL, -.5, p); len = lerp(len, Math.min(len, 2.4), u); const ce = Math.cos(e), sy = Math.sin(yaw), cy = Math.cos(yaw); F.set(sy * ce, Math.sin(e), cy * ce); R.set(cy, 0, -sy);
  const side = o && o.free ? 0 : V.camSideRoom(T, R, C.side * sstep(1.1, 2.2, C.arm), dt); T.addScaledVector(R, side); if (!(o && o.free)) len = V.camArm(T, F, len, dt, o.cut); const rock = !(o && o.free) && !V.underground && !(C.wallK > .05); if (rock) { /* a rock face behind you: the lens comes in before it, or, where you stand with your back to it, goes up along it; soon there and slowly out again */
    if (o && o.cut || V.t - (C.digAt || 0) > .09 || V.t < C.digAt) { C.digAt = V.t; /* (looked for ten times a second: the way there is a glide anyway) */ let to = 0, up = 0; const deep = (l) => { P.copy(T).addScaledVector(F, l); return sunk(P, yaw, p, l, true); }, back = C.low ? len : hill(len); let near = back > len - .3 ? (C.hid = 0, len) : (C.hid = o && o.cut ? 9 : (C.hid || 0) + 1) > 5 ? back : len /* (only what goes on hiding you, not what you walk past; at street height earth() has seen to it) */; let d0 = deep(near); if (near < len && d0 > .05) { near = len; d0 = deep(len); } /* (not into the next rock) */ to = len - near; const seek = () => { let l = near, b = near, m = deep(near); while (m > .05 && (l -= .5) > 1.2) { const d = deep(l); if (d < m - .12) { m = d; b = l; } } to = len - b; up = Math.max(0, m); }; C.rocky = 0; if (d0 > .05) { seek(); if (up > .05) { C.rocky = 1; seek(); if (up <= .05) { C.rocky = 0; seek(); } } } /* (with your back to a rock the glass stays narrow: a wide one would reach into it) */ C.digTo = to; C.digUpTo = up; }
    const h = Math.min(.05, dt), go = (k, q) => { const v = k + 'V', a0 = C[k] || 0; if (o && o.cut) { C[v] = 0; return C[k] = q; } const w = q > a0 ? 5.5 : 1.8, a = a0 - q, b = (C[v] || 0) + w * a, e = Math.exp(-w * h); C[k] = Math.max(0, q + (a + b * h) * e); C[v] = ((C[v] || 0) - w * b * h) * e; if (!q && C[k] < .01) C[k] = C[v] = 0; }; go('dig', C.digTo || 0); go('digUp', C.digUpTo || 0); len = Math.max(Math.min(len, 1.2), len - C.dig); } else C.rocky = C.dig = C.digUp = C.digV = C.digUpV = 0;
  C.arm = len; P.copy(T).addScaledVector(F, len); const aside = V.camSlide && !(o && o.free) ? V.camSlide(P, len) : 0; const y = P.z / ZS, g = V.underground ? T.y - 1 : Math.max(V.height(P.x, y) + .3, V.waterY(P.x, y) + .25); if (P.y < g) P.y = g; if (rock) P.y += C.digUp; if (!(o && o.free) && !V.underground) { const d = sunk(P, yaw, p, len); if (d > 0) P.y += d; }
  const hd = Math.max(.05, len * ce), was = Math.atan2(Math.sin(e) * len, hd), now = Math.atan2(P.y - T.y, Math.max(.3 * hd, Math.hypot(P.x - T.x, P.z - T.z))); /* (from where it really is, after a step aside) */ const c = S.camera; c.position.copy(P); let look = p + now - was; if (!(o && o.free) && len < 3.2 && !V.underground && (C.wantPitch == null || C.wallK > .05)) { const need = Math.atan2(P.y - C.y - .85, Math.max(.3, Math.hypot(P.x - C.x, P.z - C.z))) - look - .7 * C.fov * D2R / 2; if (need > 0) look += Math.min(.6, need) * sstep(3.2, 2, len); } /* (right at your back it looks down as far as it must to have you in the picture) */
  E.set(-look, yaw + lookBack(aside), 0); c.quaternion.setFromEuler(E);
}
/** After a step aside (so far to its right) the lens turns back to you: a little less than all the way for a small step, all the way for a big one, or you would be out of the picture. */
const lookBack = (aside) => { if (!aside) return 0; const a = Math.atan2(aside, (P.z - T.z) * R.x - (P.x - T.x) * R.z || .01); return a * lerp(.7, 1, sstep(.35, .9, Math.abs(a))); };
/** On a wall the lens comes down behind you, where another house may stand: how much of its length there is room for, known before it goes down. */
/* (d: under an eave or the beam of an arcade it looks from lower down, so much under your shoulders, instead of closing up on your heels; a: with a pillar at your back it swings round it, only the lens, not the way your keys go) */ const WR = { k: 1, v: 0, to: 1, t: -9, d: 0, dt: 0, a: 0, at: 0, av: 0 }, SWING = [0, .5, -.5, .9, -.9, 1.3, -1.3]; function wallRoom(c, wall, len, dt, cut) {
  if (!wall) { WR.to = 1; WR.dt = WR.at = 0; } else if (V.camRoom && (cut || V.t - WR.t > .15 || V.t < WR.t)) { WR.t = V.t; let best = -1, bd = 0, ba = 0; const room = (w, d) => { let l = len + .6; for (const [a, p] of d || w ? [[0, .14], [-.2, .14], [.2, .14]] : [[0, .14], [0, .4], [-.25, .2], [.25, .2]]) { const s = Math.sin(c.wantYaw + w + a), k = Math.cos(c.wantYaw + w + a), q = p - d * .35, e = Math.cos(q); l = Math.min(l, V.camRoom(c.x, c.y + 1 - d, c.z, s * e, Math.sin(q), k * e, len + .6)); if (!a) for (const t of [.35, .7, 1]) { const m = Math.min(l, len) * t; if (V.camInside(c.x + s * e * m, c.y + 1.15 - d + Math.sin(q) * m, c.z + k * e * m, .05)) { l = Math.min(l, m * .5); break; } } } return l; } /* (a ray says nothing of the floor over your head when it begins in it) */, take = (w, d) => { const l = room(w, d); if (l > best + .8) { best = l; bd = d; ba = w; } return best > len * .45; };
    if (!take(0, 0) && !(WR.at || WR.dt ? take(WR.at, WR.dt) : false)) out: for (const w of SWING) for (const d of [0, .3, .6, .85, 1.2]) if (take(w, d)) break out; WR.dt = bd; WR.at = ba; WR.to = clamp((best - .6) / len, .2, 1); }
  if (cut) { WR.k = WR.to; WR.v = 0; WR.d = WR.dt; WR.a = WR.at; WR.av = 0; return WR.k; } { const w = 3, h = Math.min(.05, dt), a = WR.a - WR.at, b = WR.av + w * a, q = Math.exp(-w * h); WR.a = WR.at + (a + b * h) * q; WR.av = (WR.av - w * b * h) * q; if (!WR.at && Math.abs(WR.a) < 1e-4) WR.a = 0; } WR.d += (WR.dt - WR.d) * (1 - Math.exp(-Math.min(.05, dt) * 4)); const w = WR.to < WR.k ? 5 : 2.2, d = Math.min(.05, dt), a = WR.k - WR.to, b = WR.v + w * a, q = Math.exp(-w * d); WR.k = WR.to + (a + b * d) * q; WR.v = (WR.v - w * b * d) * q; return WR.k;
}
/** Each frame: look at (x, y) in cells. at: the height to look at, when you are not on the ground under that point. */
V.aim = function (x, y, dt, snap, at) {
  const c = C, shot = !!V.cine, mine = !shot || V.cine === VB.cine, h = at == null ? V.top(x, y) : at; if (!V.cine && c.cined) { c.cined = 0; if (!snap && c.init && !calm() && Math.hypot(S.camera.position.x - x, S.camera.position.z - y * ZS) < 34) { c.back = { p: S.camera.position.clone(), q: S.camera.quaternion.clone(), f: S.camera.fov, t: 0, d: 1 }; c.init = false; } }
  const cut = snap || !c.init; if (cut) c.jump = V.t; if (c.below !== !!V.underground) { c.below = !!V.underground; if (Math.abs(h - c.y) > .8) { c.y = h; c.short = 0; } } /* (through the ground in the dark, never with the lens in it) */ if (!cut) far(dt); const k = cut ? 1 : 1 - Math.exp(-dt * 6); c.init = true; { const f = !cut && mine && typeof _fl !== 'undefined' && !_fl.on && _fl.slip; if (f) { const g = Math.min(dt, .05); c.x += f.x * g; c.z += f.z * g; V.camCarry(f.x * g, f.z * g); } } /* (off a tram that goes: what is left of its pace is the lens's too, or it would stand still all at once) */ c.x = lerp(c.x, x, k); c.z = lerp(c.z, y * ZS, k); { const d = Math.abs(h - c.y), to = 1.7 + 3.6 * sstep(.3, 1.3, d); c.yk = cut || !c.yk ? to : c.yk + (to - c.yk) * (1 - Math.exp(-dt * 5)); c.y = lerp(c.y, h, cut ? 1 : 1 - Math.exp(-dt * c.yk)); }   /* (a kerb, a stone or a step lifts the lens slowly, a cliff quickly) */ const rk = mine && !shot ? roomAt(dt, cut) : .6, want = c.want * (c.want > 5 && c.want < 24 ? lerp(.86, 1.1, rk) : 1); c.dist = cut ? want : Math.exp(lerp(Math.log(c.dist), Math.log(want), 1 - Math.exp(-dt * 8)));
  const soft = c.gentle && !cut && !calm(), e = cut || calm() ? 1 : 1 - Math.exp(-dt * 14); if (soft && Math.abs(c.wantYaw - c.yaw) > .06 && V.camLed()) c.wantYaw = c.yaw + clamp((c.yv || 0) * .2, -.05, .05); /* (you go: it runs out where it is) */ if (soft) { const d = c.wantYaw - c.yaw, k = Math.min(dt, .05); c.yv = (c.yv || 0) + (clamp(d * 2.8, -1.7, 1.7) - (c.yv || 0)) * (1 - Math.exp(-k * 5)); c.yaw += Math.abs(c.yv * k) > Math.abs(d) ? d : c.yv * k; if (c.gentle < V.t && (Math.abs(c.wantYaw - c.yaw) < .03 || c.gentle < V.t - 1.5)) c.gentle = 0; } else { c.yv = 0; c.yaw += (c.wantYaw - c.yaw) * e; }   /* (a turn the game makes by itself starts slowly and never spins) */ if (Math.abs(c.yaw) > 7 && Math.abs(c.wantYaw - c.yaw) < 1) { const n = Math.round(c.yaw / TAU) * TAU; c.yaw -= n; c.wantYaw -= n; c.keyYaw -= n; }
  const wall = mine && typeof gardenClimbing === 'function' && gardenClimbing(); if (cut) { c.wallK = +wall; c.wallV = 0; } else { const w = 1.6, d = Math.min(.05, dt), a = (c.wallK || 0) - wall, b = (c.wallV || 0) + w * a, q = Math.exp(-w * d); c.wallK = wall + (a + b * d) * q; c.wallV = ((c.wallV || 0) - w * b * d) * q; }   /* (on a wall: from behind you, low and a little closer, up along it) */
  const auto = lerp(V.viewPitch(c.dist) - (c.want > 5 && c.want < 24 ? .07 * (1 - rk) : 0), .14 - WR.d * .35, c.wallK), top = mine && typeof _tops !== 'undefined' && _tops.on && c.pitch > .4, up = (c.wantPitch == null || top) && mine && V.riseFor ? V.riseFor(x, h, (y + .35) * ZS, c, c.wantPitch == null ? auto : c.wantPitch) * (1 - vista(c.dist)) * (1 - c.wallK) : 0; c.rise = cut || c.rise == null ? up : c.rise + (up - c.rise) * (1 - Math.exp(-dt * (up > c.rise ? 2.6 : 1.1)));
  c.topK = cut ? +top : lerp(c.topK || 0, +top, 1 - Math.exp(-dt * 1.8)); if (mine && V.camPick) V.camPick(c, h, dt, cut, c.wantPitch == null ? auto + c.rise : c.wantPitch, wall); else { c.lift = 0; c.near1 = 1; } const to = c.wantPitch == null ? Math.min(Math.max(1.15, auto), auto + c.rise + c.lift) : clamp(c.wantPitch + c.lift + c.rise * c.topK, lowest(), HIGH); c.pitch += (to - c.pitch) * e; c.fov = shot && !mine ? LENS : Math.max(fovFor(c.pitch, c.dist), c.lens || 0); const len = c.dist * (1 - .25 * c.wallK) * T16 / Math.tan(c.fov * D2R / 2) * (c.near1 || 1) * wallRoom(c, wall, c.dist * .75 * T16 / Math.tan(c.fov * D2R / 2), dt, cut), close = Math.max(sstep(8.5, 3.6, c.dist), .7 * sstep(.45, .12, c.pitch));
  c.side = mine && !shot ? .38 * sstep(6.5, 3.8, c.dist) * sstep(.75, .4, c.pitch) : 0; T.set(c.x, c.y + lerp(.75, 1.12, close) + .22 * sstep(1.7, .7, c.arm) * sstep(.45, .35, c.pitch) - WR.d * c.wallK, c.z);
  if (c.up && !shot) { const u = c.up, j = calm() ? 1 : 1 - Math.exp(-dt * 12); u.yaw += (u.wantYaw - u.yaw) * j; u.pitch += (u.wantPitch - u.pitch) * j; const a = u.at || [x, y, h], g = V.stand(a[0], a[1]); R.set(Math.sin(u.yaw), 0, Math.cos(u.yaw)); S.camera.position.set(a[0], Math.max(g + .22, (a[2] == null ? g : a[2]) + .3), a[1] * ZS).addScaledVector(R, u.dist); E.set(-u.pitch, u.yaw, 0); S.camera.quaternion.setFromEuler(E); c.arm = u.dist; V.lens(u.fov, .08); }
  else { const o = mine && !shot && V.camClear ? V.camClear(T, c.yaw + (shot ? 0 : WR.a), c.pitch, len, dt, cut, calm() || V.t - (c.tilted == null ? -9 : c.tilted) < .6 || Math.abs(c.dist - want) > want * .03) : null; stand(c.yaw + (shot || !mine ? 0 : WR.a), o ? o.p : c.pitch, o ? o.l : len, dt, { free: shot && !mine, cut });
    { let to = mine && !shot ? Math.max(0, wholeFor(c.arm) - c.fov) : 0; if (!cut && to > 2.5 && c.whole > to && c.whole < to + 6) to = c.whole; if (cut || !(c.whole >= 0)) { c.whole = to; c.wholeV = 0; } else { const w = to > c.whole ? 3.2 : 1.1, d = Math.min(dt, .05), q = Math.exp(-w * d), a = c.whole - to, b = (c.wholeV || 0) + w * a; c.wholeV = clamp((c.wholeV - w * b * d) * q, -6, 10); c.whole = Math.max(0, c.whole + c.wholeV * d); } } /* (a house right behind you brings it nearer than you are tall: a wider glass, so you are in the picture from head to foot; not when you come that near yourself. It opens softly, shuts slowly and leaves small changes alone, so it never breathes) */
    V.lens(c.fov + c.whole, nearFor(c.arm)); }
  S.camera.updateMatrixWorld(); if (!shot) { smooth(cut, dt); settle(dt); } U.uFocus.value.set(c.x, c.y, c.z); if (cut) far(dt, cut); if (V.sunShadow) V.sunShadow(c, cut); if (!V.sky) { S.scene.fog.near = c.dist + 18; S.scene.fog.far = Math.max(c.dist + 95, c.reach + 24); }
};
/** The picture comes up out of the dark in secs: for a cut that would otherwise be a jump. */
let dark = 0, darkD = 1; V.dawn = (secs) => { if (!V.fade) return; dark = darkD = Math.max(.05, secs || .5); V.fade(0); };
V.parts.push({ name: 'camera', build() { Object.assign(C, { init: false, up: null, back: null, cined: 0, short: 0 }); }, frame(dt) { if (V.cine) C.cined = 1; if (dark > 0) { dark = Math.max(0, dark - Math.min(dt, .05)); V.fade(V.ease.io(1 - dark / darkD)); } } });

/* ---------- how far to look, and what is in the picture ---------- */
/* reach: the ground the picture shows, from you to its top edge, never past what this card is asked for. keep: the same, but slow to shrink, so a turn of the head lets nothing go. */
function far(dt, cut) { const p = C.look = Math.asin(clamp(-S.camera.getWorldDirection(F).y, -1, 1)), a = p - S.camera.fov * D2R / 2, base = 30 + C.dist * 1.1, h = Math.max(.5, S.camera.position.y - C.y), most = Math.max(base, 96 * (GFX.own.far || GFX.mix([.8, 1, 1, 1.25], true))), to = a > .02 ? clamp(h / Math.tan(a) * 1.08, base, most) : most; C.reach = Math.round(to / 3) * 3; C.keep = cut ? C.reach : Math.max(C.reach, C.keep - dt * 4); C.fx = F.x; C.fz = F.z; const l = Math.hypot(F.x, F.z) || 1; C.fx /= l; C.fz /= l; if (l < .15) { C.fx = -Math.sin(C.yaw); C.fz = -Math.cos(C.yaw); } U.uFace.value.set(C.fx, C.fz); const k = .14 + .22 * sstep(.45, .1, p); U.uAhead.value.set(C.fx * k, C.fz * k); climbed(); { const g = sstep(12, 40, C.climb); C.high = cut ? g : lerp(C.high || 0, g, 1 - Math.exp(-dt * 1.1)); } }
/* How high you stand over the country round you (units): from a tower or a mountain the picture may go further off. */
let climbT = -9; function climbed() { if (V.t < climbT && V.t > climbT - 9) return; climbT = V.t + .7; let s = 0, n = 0; for (const r of [38, 80]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + r; s += Math.max(V.height(C.x + Math.cos(a) * r, (C.z + Math.sin(a) * r) / ZS), 0); n++; } C.climb = Math.max(0, C.y - s / n); C.most = 42 + clamp(C.climb - 5, 0, 60) * 1.1; }
/** How far off things are worth having. V.reach(k, least): a share of it for small things, and never less than they always had. */
{ const arm = V.reach; V.reach = (k, least, ...r) => k && typeof k === 'object' ? arm(k, least, ...r) : Math.max(least || 0, C.reach * (k || 1)); }   // (the same name is an arm's reach in 40-people.js, for every pose that asks V.reach(A, a, side, ...): both answer)
/** What may be let go again: further off than V.reach() has been for some seconds. */
V.reachKeep = (k, least) => Math.max(least || 0, C.keep * (k || 1));
/** The same said as a zoom, for what goes by one: today's dist when you look down, more along the street. k: what share of the extra this thing deserves. */
V.span = (k) => Math.max(C.dist, lerp(C.dist, (C.reach - 30) / 1.1, k == null ? 1 : k));
/** Is something dx, dz (units) from you inside a reach of r, drawn wider across the picture than along it, and only a little behind the lens? */
V.inReach = (dx, dz, r) => { if (dx * dx + dz * dz < Math.min(r * r, 900)) return true; const a = dx * C.fx + dz * C.fz, back = Math.min(r, 24 + C.dist), b2 = dx * dx + dz * dz - a * a, q = a < 0 ? a * r / back : a; return q * q + b2 * .6 < r * r; };
/** Has the picture turned far enough since `was` that what is loaded should be looked over again? Keep what it returns. */
V.turnedBy = (was) => { const a = Math.atan2(C.fx, C.fz); return was != null && Math.abs(wrap(a - was)) <= .35 ? was : a; };
/** How far off (x, z in units) counts as, against V.reach(): the plain distance before the lens, more behind it, where only what is close matters. */
V.near = (x, z) => { const dx = x - C.x, dz = z - C.z, d = Math.hypot(dx, dz), base = 30 + C.dist * 1.1; if (C.reach <= base + 1 || d < 30) return d; const f = sstep(-.3, .35, (dx * C.fx + dz * C.fz) / d); return lerp(d, d * lerp(C.reach / base, 1, f), sstep(30, 44, d)); };   /* (what stands within 30 of you is there whichever way you look: you may turn round) */
/** Distance forms: V.farForm(kind, (o) => Object3D): a light shape for a big thing far off (71-map.js asks for it past V.FAR units and swaps the real one in as you come). */
V.FAR = 52; V.farForms = {}; V.farForm = (kind, fn) => { V.farForms[kind] = fn; };
const fru = new THREE.Frustum(), mat4 = new THREE.Matrix4(); let fruAt = -1;
/** Is (x, y) in cells in the picture, give or take pad cells (less than 0: well inside it)? Things past sight (V.reach) are not. Walls do not count: V.seesClear asks about them too. */
V.sees = (x, y, pad) => { if (fruAt !== V.frame) { fruAt = V.frame; fru.setFromProjectionMatrix(mat4.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse)); } const z = y * ZS; pad = pad || 0; if (Math.hypot(x - C.x, z - C.z) > C.reach + 12 + pad) return false; v0.set(x, V.height(x, y) + .5, z); for (let i = 0; i < 6; i++) { if (i === 4 || i === 5) continue; if (fru.planes[i].distanceToPoint(v0) < -pad) return false; } return v1.subVectors(v0, S.camera.position).dot(S.camera.getWorldDirection(F)) > -Math.max(0, pad); };
V.seesClear = (x, y, pad) => V.sees(x, y, pad) && !(V.wallBetween && V.wallBetween(x, V.height(x, y) + .9, y * ZS));
/** The patch of ground in the picture as a plain box, cells: what the picture's edges meet, never further than r from you. Always a sound box, sky or no sky. */
V.viewBox = (r) => { r = r || Math.max(28, C.dist * 1.35); let x0 = C.x, x1 = C.x, z0 = C.z, z1 = C.z; const g = C.y; for (const [sx, sy] of [[-1, 1], [0, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1]]) { nd.set(sx, sy); ray.setFromCamera(nd, S.camera); const o = ray.ray.origin, d = ray.ray.direction; let t = d.y < -.001 ? (o.y - g) / -d.y : 1e9; if (t < 0) t = 0; let x = o.x + d.x * Math.min(t, 1e4), z = o.z + d.z * Math.min(t, 1e4); const l = Math.hypot(x - C.x, z - C.z); if (l > r) { x = C.x + (x - C.x) / l * r; z = C.z + (z - C.z) / l * r; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x: x0, y: z0 / ZS, w: x1 - x0, h: (z1 - z0) / ZS }; };
/** Left (-1) or right (1) of the picture's middle, for sounds and marks: also right for what is behind you. */
V.camSide = (x, y) => { const dx = x - C.x, dz = y * ZS - C.z, l = Math.hypot(dx, dz); return l < .3 ? 0 : (dx * -C.fz + dz * C.fx) / l; };
V.pan = (x, y) => clamp(V.camSide(x, y) * Math.min(1, Math.hypot(x - C.x, y * ZS - C.z) / 5), -.9, .9);
/** Which way (x, y) lies on the screen, from its middle: 0 up (ahead), clockwise, radians. */
V.bearing = (x, y) => { const dx = x - C.x, dz = y * ZS - C.z; return Math.atan2(dx * -C.fz + dz * C.fx, dx * C.fx + dz * C.fz); };
/** Screen (canvas CSS pixels) -> the ground, in cells: walked down the ray from the lens. far: nothing was met within sight, and this is only which way it lies; sky: that way is up. */
V.point = function (sx, sy) {
  nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const o = ray.ray.origin, d = ray.ray.direction, most = Math.max(60, C.arm * 2.4 + 30, C.dist * 2.6); let t = 0, last = 0;
  for (let i = 0; i < 260 && t < most; i++) { v0.copy(d).multiplyScalar(t).add(o); const g = V.surf(v0.x, v0.z / ZS); if (v0.y <= g && t > 0) { let a = last, b = t; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; v0.copy(d).multiplyScalar(m).add(o); if (v0.y <= V.surf(v0.x, v0.z / ZS)) b = m; else a = m; } return { x: v0.x, y: v0.z / ZS }; } if (d.y >= 0 && v0.y > 42) break; last = t; t += Math.max(.06, t * .004, (v0.y - g) * .5); }
  const l = Math.hypot(d.x, d.z) || 1; return { x: o.x + d.x / l * most, y: (o.z + d.z / l * most) / ZS, far: true, sky: d.y >= -.02 };
};
}
