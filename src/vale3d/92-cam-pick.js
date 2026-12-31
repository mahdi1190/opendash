/* ============================================================
   THE CAMERA PICKS ITS OWN PLACE. In a narrow street the walls on your side of the picture take up more of it than the street does, and the
   lens itself must never stand in a house. So a few other ways to look are weighed all the time: from higher up (C.lift, radians on top of the
   pitch), through a wider lens from closer by (C.lens, degrees), or closer still (C.near1, a share of the length).
     what they cost   how much of the picture is wall (one way a picture, for where you will be in .7 s), and, far more, whether the lens
                      would come into a house ON ITS WAY there: its own glide is followed for a second and a half along the way you walk
     not from above   no way looks down on the tops of heads: you want to see the street and who is in it. Where the street is too narrow for any way
                      from above, the last one comes down to street height, over your shoulder; there the arm knows about walls (92-cam-open.js).
     to the side      with a house right at your back, once you stand still (sideways)
     how it goes      every change is one glide that starts and ends softly and is never quicker than PACE, however far it goes
     your own hand goes first: once you tilt it, nothing is picked for some seconds, and then only a little; street level stays street level.
   Only this player's picture; nothing of it is sent.
   ============================================================ */
{
const C = S.cam, T16 = Math.tan(16 * Math.PI / 180), D2 = Math.PI / 360, WAYS = [], COST = [], HIT = [], PACE = 4.6, HOME = 7.5;
for (const q of [[0, 32, 1], [0, 41, .85], [0, 50, .68], [0, 50, .5], [-.2, 32, .7], [.28, 50, .68], [.28, 50, .5], [.28, 32, 1], [.57, 50, .68], [.57, 41, .85]]) WAYS.push(q);
/* (up is the last thing, and never past STEEP by itself) */ const STEEP = .87, up = (base, l) => l > 0 ? Math.min(l, Math.max(0, STEEP - base)) : l, BODY = [[-.09, .95], [.09, .95], [-.09, .7], [.09, .7], [0, .45]];
const U9 = [-.82, -.42, 0, .42, .82], V9 = [-.72, -.36, 0, .42, .82], ROWS = [], NW = WAYS.length; let at = 0, now = 0, since = -9, w = 3, vl = 0, vf = 0, vm = 0, vx = 0, vz = 0, lx = null, lz = 0, tick = 0, ahead = 0, clear = 0, hid0 = 0, seen = 1, down = 1; const DOWN = [1, 1, 1];
/** What share of the picture is lost to houses on your side of it, seen this way (0 to 1): much more when the lens itself would stand in one or right over its roof; half as much again when a bank hides you. */
function lost(c, h, pitch, fov, mul, x, z, turn) {
  const len = c.dist * T16 / Math.tan(fov * D2) * mul, s = Math.sin(c.wantYaw + (turn || 0)), k = Math.cos(c.wantYaw + (turn || 0)), y = h + .75, ce = Math.cos(pitch), px = x + s * ce * len, py = y + Math.sin(pitch) * len, pz = z + k * ce * len;
  if (pitch < .44) { const l = Math.min(V.camRoom(x, y, z, s * ce, Math.sin(pitch), k * ce, len), V.camRoom(x - s * .35, y, z - k * .35, s * ce, Math.sin(pitch), k * ce, len + .35)); const room = Math.min(3.6, len * .8); seen = l / len; return l < room ? .35 + .5 * (1 - l / room) + (l < 1.3 ? 1.6 : 0) /* (so near that you are not even drawn) */ : c.wantPitch != null ? 0 : .3 * (1 - l / len); }   // (along the street the lens comes in to where there is room; felt from a step in front of you too, for with your back to a wall you stand half in its edge)
  /* looking down: lines from the lens to the whole of the picture at your depth, and how many of them meet a wall on their way */
  const half = c.dist * T16 * mul, wide = half * S.camera.aspect, sp = Math.sin(pitch), out = len * ce + half * sp; ROWS.length = 0; let bank = 0; for (let i = 1; i < 9; i++) { const t = i / 9; if (V.height(lerp(x, px, t), lerp(z, pz, t) / ZS) > lerp(h + .5, py, t)) { bank = .5; break; } }
  const x0 = Math.min(x, x + s * out) - Math.abs(k) * wide, x1 = Math.max(x, x + s * out) + Math.abs(k) * wide, z0 = Math.min(z, z + k * out) - Math.abs(s) * wide, z1 = Math.max(z, z + k * out) + Math.abs(s) * wide;
  V.camBoxes.about(x0, z0, x1, z1, B => { if (B.big && B.hand == null) for (const r of B.rows) if (r.x1 > x0 && r.x0 < x1 && r.z1 > z0 && r.z0 < z1 && !(V.camIn(r.p, x, z) && (h > r.y0 + 1.2 || r.rf && r.up && h < r.y0)) /* (under your arcade the house over it is no news) */) ROWS.push(r); }); if (!ROWS.length) return bank;
  let sum = 0, all = 0; for (const v of V9) for (const u of U9) {
    const n = u || v ? 1 : 3, a = v * half, dx = x + k * u * wide - s * sp * a - px, dy = y + ce * a - py, dz = z - s * u * wide - k * sp * a - pz, l = Math.hypot(dx, dy, dz); all += n;
    for (const r of ROWS) if (V.camMeet(r.p, r.y0, r.y1, px, py, pz, dx / l, dy / l, dz / l, l - .8) >= 0) { sum += n; break; }
  } let hid = 0; for (const [a, b] of BODY) { const dx = x + k * a - px, dy = h + b - py, dz = z - s * a - pz, l = Math.hypot(dx, dy, dz); for (const r of ROWS) if (V.camMeet(r.p, r.y0, r.y1, px, py, pz, dx / l, dy / l, dz / l, l - .55) >= 0) { hid += 1 / BODY.length; break; } }
  /* (a wall at the side of the picture is the city, and no reason to leave the view you know; only what hides you is) */ return hid < .3 ? bank : hid * .6 + sum / all * .6 + bank;
}
/** A roof or a chimney right before the glass: what share of the picture is things in the first part of the way to you, by their real shapes (84a-solid.js: the boxes above end at the eaves). A sixth of it is the city; more, and another way is better. */
const front = (c, h, pitch, fov, mul, x, z) => {
  if (pitch < .44 || !V.solid || !V.solid.ray || V.underground) return 0; const len = c.dist * T16 / Math.tan(fov * D2) * mul, s = Math.sin(c.wantYaw), k = Math.cos(c.wantYaw), sp = Math.sin(pitch), ce = Math.cos(pitch), px = x + s * ce * len, py = h + .75 + sp * len, pz = z + k * ce * len, half = c.dist * T16 * mul, wide = half * S.camera.aspect; let n = 0;
  for (const v of F9) for (const u of U9) { const a = v * half, dx = x + k * u * wide - s * sp * a - px, dy = h + .75 + ce * a - py, dz = z - s * u * wide - k * sp * a - pz, l = Math.hypot(dx, dy, dz); if (V.solid.ray(px, py, pz, dx / l, dy / l, dz / l, l * .62)) n++; } return n / (F9.length * U9.length);
}, F9 = [-.75, -.3, .3];
const cost = (c, h, base, i, x, z) => { const [l, f, m] = WAYS[i]; seen = 1; const p = Math.min(1.32, base + up(base, l)), v = lost(c, h, p, f, m, x, z) + Math.max(0, front(c, h, p, f, m, x, z) - .16) * 3.6; if (l < 0) DOWN[ahead] = seen; return v + (l < 0 ? .7 : l * 3) + (1 - m) * .5; };
const lenOf = (c, f, m) => c.dist * T16 / Math.tan(f * D2) * m;
/** How far the lens goes from here to way i: how long that glide takes, so that it is never quicker than PACE. */
const rate = (c, base, i) => { const [l0, f, m] = WAYS[i], l = up(base, l0), a = lenOf(c, Math.max(32, c.lens || 32), c.near1), b = lenOf(c, f, m), d = Math.hypot(b - a, (l - c.lift) * Math.max(a, b)); return clamp((i ? PACE : HOME) * 2.718 / Math.max(.6, d), .9, 3.4); };
/** Does the lens come into a house if it goes to way i now, while you go on as you go? The sooner the worse; 0: never. */
function hits(c, h, base, i) {
  const [l0, f, m] = WAYS[i], l = up(base, l0), q = i === now ? w : rate(c, base, i), s = Math.sin(c.wantYaw), k = Math.cos(c.wantYaw), dl = c.lift - l, df = (c.lens || 32) - f, dm = c.near1 - m; let sum = 0;
  for (let n = 0; n < 9; n++) { const t = .06 + n * n * .017, e = Math.exp(-q * t), L = l + (dl + (vl + q * dl) * t) * e, G = f + (df + (vf + q * df) * t) * e, M = m + (dm + (vm + q * dm) * t) * e, p = Math.min(1.32, base + L), len = lenOf(c, G, M), ce = Math.cos(p) * len; if (p < .44) { if (l < 0) break; continue; } if (V.camInside(c.x + vx * t + s * ce, h + .75 + Math.sin(p) * len, c.z + vz * t + k * ce, .2 + t * .25)) sum += 1.25 - t * .6; }
  return sum;
}
/* ON BOARD YOU DO NOT STEER, and in a street with houses close on your side of the picture no height and no length shows you: the lens would have to stand in them. So there the picture comes round, slowly, until the lens stands over the way you came or the way you go:
   where a tram fits no house stands. It follows the bends, stays on its side when the tram turns back, and goes back to the way you had it when you are off and stand still. Never while you walk about on the deck, and your own hand on it ends it. A real turn (c.wantYaw), so the keys, the small map and the sounds go with it. */
const SC = [0, 0, 0], SW = V.camSwing = { get side() { return SB; }, home: null, at: 0, ax: null, i: 0, n: 0, sum: 0, hid: 0, bad: 0, idle: 0, led: 0, t: -9, SC }, SWP = .7;
const aboard = () => typeof gardenFloorOn === 'function' && !!gardenFloorOn() || typeof _ride !== 'undefined' && !!_ride.on, near0 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** WITH A HOUSE CLOSE AT YOUR BACK (you stand before a shop) no height shows you, and the lens comes to your heel. When you stand there it goes to the side instead, while you still have your round window, along the front, slowly, to where you are seen from as far off as ever; it stays there, for it is your view now. Once for a place; never while you walk, and your own hand on it ends it. */
const SB = { x: null, z: 0, i: 0, S: [] }, SIDES = [0, .5, -.5, .9, -.9, 1.3, -1.3];
/* (down at the street the way there must be free, too: past a wall it would go through your head) */
const passes = (c, h, p, a) => { for (const t of [.25, .5, .75, 1]) { const y = c.yaw + a * t, k = Math.cos(p - .2); if (V.camRoom(c.x, h + .75, c.z, Math.sin(y) * k, Math.sin(p - .2), Math.cos(y) * k, 3) < 1.3) return false; } return true; };
function sideways(c, h, base, off, led, to) {
  if (!c.gentle) SB.on = false; if (off || led || c.gentle || (c.low ? c.arm > 3.2 || SW.idle < .8 : COST[0] < .4 || SW.idle < .25) || Math.hypot(vx, vz) > .3) { SB.i = 0; return; } if (SB.x != null && Math.hypot(c.x - SB.x, c.z - SB.z) < 1) return;
  const a = SIDES[SB.i], p = Math.min(1.32, base), v = Math.min(lost(c, h, p, 32, 1, c.x, c.z, a), .35 + lost(c, h, p - .2, 32, .7, c.x, c.z, a)); SB.S[SB.i] = v + Math.abs(a) * .2 + (a && c.low && !passes(c, h, p, a) ? 9 : 0); if (++SB.i < SIDES.length) return;   /* (one look a picture) */
  SB.i = 0; SB.x = c.x; SB.z = c.z; let b = 0; for (let i = 1; i < SIDES.length; i++) if (SB.S[i] < SB.S[b]) b = i; if (SB.S[b] < SB.S[0] - .25) { to(c.yaw + SIDES[b]); SB.on = true; if (!c.low && now) { w = rate(c, base, 0); now = 0; since = V.t; } }
}
function swing(c, h, base, dt, off) {
  const led = V.camLed(), to = (yaw) => { const d = near0(yaw - c.yaw); c.wantYaw = c.yaw + d; V.camGentle(Math.abs(d) / SWP + 1.2, null, SWP); }; SW.led = led ? SW.led + dt : 0; SW.idle = led ? 0 : SW.idle + dt; if (V.t < SW.t) SW.t = -9;
  if (c.turned != null && V.t >= c.turned && V.t - c.turned < 8) { SW.home = null; SW.hid = 0; return; }
  if (!aboard()) { SW.hid = 0; SW.ax = null; if (SW.home == null) { sideways(c, h, base, off, led, to); return; } if (SW.led > 5 || Math.abs(near0(SW.home - c.yaw)) < .04) SW.home = null; else if (SW.idle > .6 && !off && !c.gentle) to(SW.home); return; }
  { const g = typeof _fl !== 'undefined' && _fl.on && _fl.g; if (g && Number.isFinite(g.yaw)) SW.ax = g.yaw; else if (Math.hypot(vx, vz) > 1.5) SW.ax = Math.atan2(vx, vz); } /* (the car knows its own way before it moves) */ if (off || led || SW.ax == null) { SW.hid = 0; SW.i = SW.n = SW.sum = 0; return; } SW.hid = COST[now] + HIT[now] > .4 ? SW.hid + dt : 0; if (SW.home == null && SW.hid < .3) { SW.i = SW.n = SW.sum = 0; return; }
  /* one look a picture: as you had it, from the one end, from the other; each as it is now, in 1.8 s, in 3.6 s and in 5.4 s */ const home = SW.home == null ? c.wantYaw : SW.home, way = (i) => i ? SW.ax + (i === 1 ? Math.PI : 0) : home, t = SW.n * 1.8; SW.sum += lost(c, h, Math.min(1.32, base), 32, 1, c.x + vx * t, c.z + vz * t, near0(way(SW.i) - c.wantYaw)); if (++SW.n < 4) return; SC[SW.i] = SW.sum / 4; SW.n = SW.sum = 0; if (++SW.i < 3) return; SW.i = 0;
  const far = (i) => Math.abs(near0(way(i) - c.yaw)); if (SW.home == null) { const b = SC[1] + far(1) * .1 <= SC[2] + far(2) * .1 ? 1 : 2; if (SC[b] < SC[0] - .3) { SW.home = home; SW.at = way(b); SW.t = V.t; SW.bad = 0; to(SW.at); } return; }
  let k = Math.abs(near0(way(1) - SW.at)) < Math.PI / 2 ? 1 : 2; /* (to the other end only when you have been hidden for two seconds and coming nearer did not help) */ SW.bad = V.t - SW.t > 5 && SW.hid > 2 && SC[3 - k] < SC[k] - .5 ? SW.bad + 1 : 0; if (SW.bad > 1) { SW.bad = 0; SW.hid = 0; SW.t = V.t; k = 3 - k; } SW.at = way(k); if (Math.abs(near0(SW.at - c.wantYaw)) > .06) to(SW.at);
}
/** ON A STAIR BELOW you see down it over your own shoulder: from the lens's old place, high and far behind, a stair is a block hanging in black. The lens stays between its walls, so far behind you as there is floor (NEAR0 to FAR0 units), low, with a wide glass.
    In a room it is as ever: that is cut open for you. The change of floor is dark, so there the lens is at its new place at once (BL.on). -> [lift, lens, near1] or null */
const BL = { on: null, t: -9, len: 3, p: .32 }, LOW0 = .32, GL0 = 50, NEAR0 = 1.9, FAR0 = 3.4;
const below = (c, base, not) => {
  if (!V.underground || not || c.up || V.cine && V.cine !== VB.cine || typeof gardenRoomsAt !== 'function') return null; const [x, z] = V.under.me(), at = (d) => { const q = gardenRoomsAt(x + Math.sin(c.wantYaw) * d, z + Math.cos(c.wantYaw) * d); return q && q.d > .12 ? q.h : null; }, me = Object.assign({}, gardenRoomsAt(x, z)); if (!(me.s && me.s.p && (me.s.end || me.s.steps > 3 && me.s.len > 2.4))) return null; /* (a doorway between two rooms is no stair: the lens would dip and rise at each) */
  if (V.t > BL.t || V.t < BL.t - 1) { BL.t = V.t + .1; const h0 = me.h; let d = .3, p = LOW0, h; for (; d < FAR0 && (h = at(d)) != null; d += .25) p = Math.max(p, Math.atan2(h - h0 + .3, d)); BL.len = clamp(d - .1, NEAR0, FAR0); BL.p = Math.min(p, .95); } /* (with the steps going up behind you it looks down over them) */
  const p = c.wantPitch == null ? BL.p : clamp(base, BL.p, .95); return [p - base, GL0, clamp(BL.len / Math.cos(p) / (c.dist * T16 / Math.tan(GL0 * D2)), .15, 1)];
};
const best = (most) => { let b = -1; for (let i = 0; i < NW; i++) if (WAYS[i][0] <= most && (b < 0 || COST[i] + HIT[i] < COST[b] + HIT[b])) b = i; return b; };
/** Every frame, from V.aim: base is the pitch it would have by itself. not: nothing is picked now (you climb), what was picked glides away. (tight: a wall has the lens at your heel; up and over it, at once, and it stays there until you tilt it again: the wait after your own hand is for the start only) Leaves C.lift, C.lens and C.near1. */
V.camPick = (c, h, dt, cut, base, not) => {
  if (c.near1 == null) c.near1 = 1; const own = c.wantPitch != null, tight = C.low && c.arm < Math.min(1.8, c.dist * .3), off = not || V.underground || c.up || c.dist > 30 || c.dist < 3.4 || base > 1.05 || own && !(now && c.tilted < since) && (V.t - (c.tilted == null ? -99 : c.tilted) < (tight ? .12 : c.arm < Math.min(3.4, c.dist * .5) ? .5 : 5)) || V.cine && V.cine !== VB.cine, most = own && base > .44 ? .3 : 9;
  if (lx == null || cut) { lx = c.x; lz = c.z; vx = vz = 0; } else if (dt > 0) { const q = 1 - Math.exp(-dt * 6); vx += (clamp((c.x - lx) / dt, -14, 14) - vx) * q; vz += (clamp((c.z - lz) / dt, -14, 14) - vz) * q; lx = c.x; lz = c.z; } if (!cut) swing(c, h, base, dt, off);
  if (off) { if (now) { w = not ? Math.min(1.6, rate(c, base, 0)) : 3; now = 0; } at = 0; } else if (cut) { vl = vf = vm = 0; for (let i = 0; i < NW; i++) { COST[i] = cost(c, h, base, i, c.x, c.z); c.lift = up(base, WAYS[i][0]); c.lens = WAYS[i][1]; c.near1 = WAYS[i][2]; HIT[i] = hits(c, h, base, i); } at = 0; now = best(most); since = V.t; }
  else {
    for (let n = 0; n < 2; n++) { const t = ahead * .5, v = cost(c, h, base, at, c.x + vx * t, c.z + vz * t); COST[at] += (v - COST[at]) * .3; if (++at >= NW) { at = 0; ahead = (ahead + 1) % 3; } }
    if (++tick % 4 === 0) { const high = base > .44; for (let i = 0; i < NW; i++) HIT[i] = high ? hits(c, h, base, i) : 0; hid0 = COST[0] > .4 ? hid0 + 4 * dt : 0; const home = now && COST[0] + HIT[0] < .12; clear = home ? clear + 4 * dt : 0; const b = clear > .12 ? 0 : best(most), out = HIT[now] > HIT[b] + .3, turn = V.t - (c.turned == null ? -9 : c.turned); if (b !== now && !(SB.on && c.gentle) && V.t - since > (tight || out ? .15 : b || !home ? 1.6 : .25) && turn > (tight || out ? .12 : .5) && (clear > .12 || COST[b] + HIT[b] < COST[now] + HIT[now] - .4 && (now || HIT[0] > .1 || hid0 > .8))) { w = tight && own && WAYS[b][0] > c.lift ? 9 : rate(c, base, b); now = b; since = V.t; } }
  }
  const B0 = below(c, base, not), tl = B0 ? B0[0] : off ? 0 : up(base, WAYS[now][0]), tf = B0 ? B0[1] : off ? 32 : WAYS[now][1], tm = B0 ? B0[2] : (off ? 1 : WAYS[now][2]) * down; /* (coming down to the street it draws in on the way to where there is room behind you, or it would come down behind a house) */ down = !off && WAYS[now][0] < 0 && !c.low ? clamp(Math.min(...DOWN), .6, 1) : Math.min(1, down + dt * .5); const flip = BL.on !== !!V.underground || V.underground && (V.under.wait || V.under.going); BL.on = !!V.underground; if (B0) w = 2; if (cut || flip || VB.calm()) { c.lift = tl; c.lens = tf; c.near1 = tm; vl = vf = vm = 0; return; }
  const d = Math.min(.05, dt), e = Math.exp(-w * d), go = (x, to, v) => { const a = x - to, b = v + w * a; return [to + (a + b * d) * e, (v - w * b * d) * e]; }; [c.lift, vl] = go(c.lift, tl, vl); [c.lens, vf] = go(c.lens || 32, tf, vf); [c.near1, vm] = go(c.near1, tm, vm); if (Math.abs(c.lift) < 1e-4 && !tl) c.lift = 0;
};
V.camWays = { WAYS, COST, HIT, get now() { return now; } };
}
