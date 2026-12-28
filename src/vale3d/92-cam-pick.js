/* ============================================================
   THE CAMERA PICKS ITS OWN PLACE. In a narrow street the walls on your side of the picture take up more of it than the street does. So a few
   other ways to look are weighed all the time, one a frame, a little ahead of where you are going: the same size of you, from higher up
   (C.lift, radians on top of the pitch) or through a wider lens from closer by (C.lens, degrees), where the lens itself stands between the
   walls. The best is gone to softly, and only when it is clearly better.
     your own hand goes first: once you tilt it, nothing is picked for some seconds, and then only a little; street level stays street level.
   Only this player's picture; nothing of it is sent.
   ============================================================ */
{
const C = S.cam, T16 = Math.tan(16 * Math.PI / 180), D2 = Math.PI / 360, WAYS = [], COST = []; for (const l of [0, .14, .28, .42]) for (const f of [32, 41, 50]) WAYS.push([l, f]);
const U9 = [-.82, -.42, 0, .42, .82], V9 = [-.72, -.36, 0, .42, .82], ROWS = []; let at = 0, now = 0, since = -9, vl = 0, vf = 0, vx = 0, vz = 0, lx = null, lz = 0, ox = 0, oz = 0;
/** What share of the picture is lost to houses on your side of it, seen this way (0 to 1): less for those that can open, least for the one the lens would stand in; half as much again when a bank hides you. */
function lost(c, h, pitch, fov, x, z) {
  const len = c.dist * T16 / Math.tan(fov * D2), s = Math.sin(c.wantYaw), k = Math.cos(c.wantYaw), y = h + .75, ce = Math.cos(pitch), px = x + s * ce * len, py = y + Math.sin(pitch) * len, pz = z + k * ce * len;
  if (pitch < .44) { const l = Math.min(V.camRoom(x, y, z, s * ce, Math.sin(pitch), k * ce, len), V.camRoom(x - s * .35, y, z - k * .35, s * ce, Math.sin(pitch), k * ce, len + .35)); const room = Math.min(3.6, len * .8); return l < room ? .35 + .5 * (1 - l / room) : c.wantPitch != null ? 0 : .3 * (1 - l / len); }   // (along the street the lens comes in to where there is room; felt from a step in front of you too, for with your back to a wall you stand half in its edge)
  const wide = c.dist * T16 * S.camera.aspect, deep = Math.min(c.dist, c.dist * T16 / Math.sin(pitch)); ROWS.length = 0; let bank = 0; for (let i = 1; i < 9; i++) { const t = i / 9; if (V.height(lerp(x, px, t), lerp(z, pz, t) / ZS) > lerp(h + .5, py, t)) { bank = .5; break; } } const x0 = Math.min(px, x - wide), x1 = Math.max(px, x + wide), z0 = Math.min(pz, z - wide), z1 = Math.max(pz, z + wide);
  V.camBoxes.about(x0, z0, x1, z1, B => { if (B.big && B.hand == null) for (const r of B.rows) if (r.x1 > x0 && r.x0 < x1 && r.z1 > z0 && r.z0 < z1 && !(V.camIn(r.p, x, z) && h > r.y0 + 1.2)) { r.lose = V.camIn(r.p, px, pz) && py < r.y1 ? .25 : V.camRoomy(B) ? .6 : 1; ROWS.push(r); } }); if (!ROWS.length) return bank;
  let sum = 0, all = 0; for (const v of V9) for (const u of U9) {
    const w = (u ? 1 : 1.6) * (u || v ? 1 : 2.5), a = -v * deep, qx = x + k * u * wide + s * a, qz = z - s * u * wide + k * a, qy = h + .4, dx = px - qx, dy = py - qy, dz = pz - qz, l = Math.hypot(dx, dy, dz); all += w; let got = 0;
    for (const r of ROWS) { const t = V.camMeet(r.p, r.y0, r.y1 + .5, qx, qy, qz, dx / l, dy / l, dz / l, l); if (t < 0) continue; const e = (qx + dx / l * t - x) * s + (qz + dz / l * t - z) * k; got = Math.max(got, e > -.3 ? r.lose : t > .01 ? .3 : 0); if (got === 1) break; }
    sum += w * got;
  } return sum / all + bank;
}
const cost = (c, h, base, i, x, z) => { const [l, f] = WAYS[i]; return lost(c, h, Math.min(1.2, base + l), f, x, z) + l * .2 + (f - 32) * .0022; };
/** Every frame, from V.aim: base is the pitch it would have by itself. (tight: a wall has the lens at your heel; up and over it, at once, and it stays there until you tilt it again: the wait after your own hand is for the start only) Leaves C.lift and C.lens. */
V.camPick = (c, h, dt, cut, base) => {
  const own = c.wantPitch != null, tight = C.low && c.arm < Math.min(1.8, c.dist * .3), off = V.underground || c.up || c.dist > 30 || c.dist < 3.4 || base > 1.05 || own && !(now && c.tilted < since) && (V.t - (c.tilted == null ? -99 : c.tilted) < (tight ? .12 : c.arm < Math.min(3.4, c.dist * .5) ? .5 : 5)) || V.cine && V.cine !== VB.cine;
  if (lx == null || cut) { lx = c.x; lz = c.z; vx = vz = 0; } else if (dt > 0) { const q = 1 - Math.exp(-dt * 5); vx += (clamp((c.x - lx) / dt, -6, 6) - vx) * q; vz += (clamp((c.z - lz) / dt, -6, 6) - vz) * q; lx = c.x; lz = c.z; }
  if (off) { now = 0; at = 0; } else if (cut) { for (let i = 0; i < WAYS.length; i++) COST[i] = cost(c, h, base, i, c.x, c.z); at = 0; now = best(own && base > .44 ? 6 : 12); since = V.t; }
  else { if (at === 0) { ox = c.x + vx * .6; oz = c.z + vz * .6; } COST[at] = cost(c, h, base, at, ox, oz); if (++at >= WAYS.length) { at = 0; const b = best(own && base > .44 ? 6 : 12); if (b !== now && V.t - since > (tight ? .15 : .8) && V.t - (c.turned == null ? -9 : c.turned) > (tight ? .12 : .5) && COST[b] < COST[now] - .045) { now = b; since = V.t; } } }
  const tl = off ? 0 : WAYS[now][0], tf = off ? 32 : WAYS[now][1]; { const g = C.goal || (C.goal = {}); g.l = tl; g.f = tf; g.p = Math.min(1.2, base + tl); g.t = V.t; } if (cut || VB.calm()) { c.lift = tl; c.lens = tf; vl = vf = 0; return; }
  const w = tight && tl > c.lift ? 9 : 3.4, d = Math.min(.05, dt); vl += (w * w * (tl - c.lift) - 2 * w * vl) * d; c.lift += vl * d; vf += (w * w * (tf - (c.lens || 32)) - 2 * w * vf) * d; c.lens = (c.lens || 32) + vf * d; if (Math.abs(c.lift) < 1e-4 && !tl) c.lift = 0;
};
const best = (most) => { let b = 0; for (let i = 1; i < most; i++) if (COST[i] < COST[b]) b = i; return b; };
/** Where the lens will stand once it has gone to its new height and glass; null when it is there already. */
V.camGoal = (v) => { const g = C.goal; if (!g || V.t - g.t > .1) return null; if (Math.abs(g.l - C.lift) < .02 && Math.abs(g.f - (C.lens || 32)) < .6) return null; const len = C.dist * T16 / Math.tan(g.f * D2), p = g.p, ce = Math.cos(p); return v.set(C.x + Math.sin(C.wantYaw) * ce * len, C.y + .75 + Math.sin(p) * len, C.z + Math.cos(C.wantYaw) * ce * len); };
V.camWays = { WAYS, COST, get now() { return now; } };
}
