/* ============================================================
   HOW A BODY GOES. The walk, the jog and the run of everybody on two legs, and what comes a little late behind them. 40-people.js asks for it once a picture:
     _pace(vs, vg, L)   how the feet share a stride at this speed: a leg's own length says when a walk turns into a run (short legs run early, long ones stroll on)
     _walk(A, ...)      hips, shoulders, arms and head of a stride, then the legs (_stride): down after the foot lands, up as the other passes, a flight in between at a run
     _lean(dt, s, dir)  weight: into a start, back from a stop and over it a little, and a skid when somebody turns round at a run
     _late(dt, ...)     cloth, hair, bags, ears and tails on springs; the body gives on landing and stretches in the air
   MANNER[species]: a badger rolls, a hare springs, a toad waddles. All of it in shares of this one's own legs, so it fits whoever is made to whatever measure.
   Nothing here moves the body itself: that is where the game says. Nothing is made anew in a picture, and all of it follows from speed, place and the shared clock.
   ============================================================ */
{
const P = Actor.prototype, GRAV = 9.8, STEP = 1 / 120;
/** roll: hips and shoulders against each other; wad: the whole of them over the foot that stands; twist: shoulders round; arm: how far the arms swing; out: held away from the body;
 *  lift: how high the feet go; long: how long a step; duty: a foot longer (+) or shorter (-) on the ground; bounce: up and down; track: how far apart the feet are set; lean; peck: a bird's head, that waits and darts on; run: they break into it sooner (+) or later (-) */
const PLAIN = { roll: 1, wad: 0, twist: 1, arm: 1, out: 0, lift: 1, long: 1, duty: 0, bounce: 1, track: .72, lean: 0, peck: 0, run: 0 }, MANNER = V.MANNER = {
  badger: { roll: .7, wad: .1, arm: .8, out: .12, lift: 1, long: .95, duty: .03, bounce: .8, track: 1, lean: .05 }, bear: { roll: .6, wad: .13, arm: .75, out: .16, lift: .8, long: 1.05, duty: .04, bounce: .9, track: 1.05, lean: .06, run: -.15 },
  rabbit: { roll: .8, twist: .8, arm: .7, lift: 1.45, long: 1.1, duty: -.07, bounce: 2.1, track: .8, run: .3 }, hare: { roll: .8, twist: .9, arm: .8, lift: 1.5, long: 1.15, duty: -.07, bounce: 2, track: .7, lean: .04, run: .3 },
  toad: { roll: .3, wad: .2, twist: .5, arm: .6, out: .25, lift: .75, long: .85, duty: .03, bounce: .7, track: 1.3, lean: -.05 }, duck: { roll: .3, wad: .19, twist: .7, arm: .45, out: .16, lift: .85, long: .85, bounce: .8, track: 1.15, peck: .7 },
  owl: { roll: .3, wad: .12, twist: .4, arm: .4, out: .1, lift: .8, long: .8, bounce: .6, track: 1.05, peck: .25 }, heron: { roll: .5, twist: .5, arm: .5, lift: 1.9, long: 1.08, duty: .04, bounce: .7, track: .45, peck: 1, run: -.25 },
  mouse: { roll: .9, twist: 1.1, arm: .55, lift: .8, long: .74, bounce: .8, track: .8, lean: .05, run: .15 }, squirrel: { roll: .9, twist: 1.1, arm: .8, lift: 1.2, long: .86, duty: -.04, bounce: 1.6, track: .75, lean: .03, run: .2 },
  hedgehog: { roll: .6, wad: .1, twist: .8, arm: .7, out: .08, lift: .7, long: .8, bounce: .7, track: 1, lean: .04 }, mole: { roll: .5, wad: .12, twist: .7, arm: .7, out: .12, lift: .6, long: .78, duty: .03, bounce: .6, track: 1.1, lean: .1 },
  otter: { roll: 1.5, twist: 1.45, arm: 1.05, lift: .9, bounce: .8, track: .6, lean: .04 }, fox: { roll: 1.1, twist: .9, arm: .85, lift: 1.05, long: 1.05, bounce: 1.1, track: .4 }, cat: { roll: 1.6, twist: .8, arm: .7, lift: 1, long: 1.05, duty: .03, bounce: .55, track: .3 },
  dog: { roll: 1.1, twist: 1.1, arm: 1.25, lift: 1.1, bounce: 1.4, track: .75, run: .1 }, sheep: { roll: 1, wad: .04, twist: .8, arm: .75, lift: 1.05, long: .85, bounce: 1.35, track: .85 }, stag: { roll: .7, twist: .7, arm: .7, lift: 1.3, long: 1.12, bounce: .9, track: .5, lean: -.04, run: -.1 }
}, NAMED = { thistle: 'hedgehog', pip: 'otter', tam: 'mole', bramble: 'badger', quince: 'hare', wick: 'owl', hollin: 'stag', angler: 'heron', marigold: 'sheep', clem: 'dog', fennick: 'fox', morwenna: 'cat' };
P._manner = function () { if (this.mn) return this.mn; const s = this.spec || {}; return this.mn = Object.assign({}, PLAIN, MANNER[s.species] || MANNER[NAMED[s.id]] || null, s.manner || null); };
/** Their own feet and hips, once they are made: how far the toes reach before the ankle, so the sole rolls over them and not through the ground. */
P._measure = function (made) {
  const o = this.o, m = this.m; if (o.hipx == null) o.hipx = Math.abs(this.J.legL.position.x); if (o.toe != null || o.cloth) return; let z = 0;
  for (const [n, y0] of [['shinL', m.t2], ['footL', 0]]) { const p = made[n] && made[n].P; if (p) for (let i = 0; i < p.length; i += 3) if (p[i + 1] < -y0 - m.ft * .3) z = Math.max(z, p[i + 2]); } if (z) o.toe = clamp(z * .82, .06, .2);
};
let calmAt = -1, calmIs = false; const calm = () => { if (calmAt !== V.frame) { calmAt = V.frame; calmIs = !!(V.verbs && V.verbs.calm()); } return calmIs; };

/** on: the share of a stride a foot is down; a: how far it reaches before and behind the hips; mid: how far behind them that is on the whole; run: 0 a walk, 1 a run; fast: 1 flat out. */
P._pace = function (vs, vg, L) {
  const q = this.pq || (this.pq = { on: .6, a: .1, mid: 0, run: 0, fast: 0, rate: 0 }), M = this._manner(), z = this._way(), fr = vg / Math.sqrt(GRAV * L), run = q.run = sstep(.72 - M.run * .5, 1.12 - M.run * .5, fr), fast = q.fast = sstep(1.9, 3.1, fr);
  let on = lerp(lerp(.64, .56, sstep(.1, .7, fr)), lerp(.42, .19, sstep(.95, 2.6, fr)), run) + M.duty * lerp(1, .5, run), a = L * lerp(lerp(.2, .47, sstep(0, .7, fr)), lerp(.5, .6, sstep(1, 2.6, fr)), run) * M.long * lerp(z.step, 1, run); a = Math.min(a, L * .66);
  if (run > 0) on = Math.max(on, lerp(on, 2 * a / (Math.max(.5, vg) * .47), run)); on = clamp(on, .16, .68); q.on = on; q.a = a; q.mid = lerp(-.02, -.13, run) * L; q.rate = Math.min(vs * Math.PI * on / a, 21); return q;
};
/** The upper half of a stride. f: where in it they are; at sin f = 1 the left foot is out in front and lands, at -1 the right one. */
P._walk = function (A, vs, k, went, gait, T) {
  const o = this.o, q = this.pq, M = this._manner(), z = this._way(), run = q.run, fast = q.fast, f = this.ph, S0 = Math.sin(f), c = Math.cos(f), wide = o.hipx || .078, roll = M.roll * lerp(z.sway, .8, run) * k, wad = M.wad * k * lerp(1, .7, run);
  /* the hip over the standing foot is up and out over it, the free one hangs; the shoulders answer the other way. Whoever waddles goes over with all of it. */
  A.hipX = -c * (wide * .3 * roll + wad * .18); A.hipRz = -c * .085 * roll + c * wad * .55; A.lLz = A.lRz = -A.hipRz; A.tz = c * .15 * roll * lerp(1, .6, run) + c * wad * .5; A.hipRy = -S0 * lerp(.17, .24, run) * k * M.twist; A.ty = S0 * lerp(.34, .5, run) * k * M.twist * lerp(z.swing, 1, run);
  A.hipRx = (run * .07 + fast * .1) * k; A.tx = (.03 + z.slouch * .8 * (1 - run) + M.lean + run * .07 + fast * .12) * k - Math.cos(2 * f - .6) * lerp(.018, .035, run) * k * M.bounce;
  /* the arms swing from the shoulder, late; the elbow gives later still, and the hands drag. At a run they are bent and work. */
  const sw = Math.sin(f - .32), sl = Math.sin(f - 1.0), am = (lerp(.56 * z.swing * lerp(.55, 1.12, sstep(.4, 1.9, vs)), .78, run) + fast * .16) * M.arm * k, fwL = Math.max(0, -sl), fwR = Math.max(0, sl), el = lerp(.16, .85, run) + fast * .3, eb = lerp(.42, .55, run);
  A.aLx = sw * am - run * .08 * k; A.aRx = -sw * am - run * .08 * k; A.fL = -(el + eb * fwL) * k - .1; A.fR = -(el + eb * fwR) * k - .1; A.wL = sl * lerp(.34, .22, run) * k; A.wR = -A.wL; const ou = (.02 + M.out + run * .15 + fast * .06 + .05 * Math.abs(sw)) * k; A.aLz += ou; A.aRz -= ou; A.aLy = -Math.max(0, -sw) * lerp(.18, .5, run) * k; A.aRy = Math.max(0, sw) * lerp(.18, .5, run) * k; A.gL = A.gR = lerp(.3, .8, run * k);
  /* the head stays level and looks where they go: it undoes what the body does, a hair late */
  A.hy = -(A.ty + A.hipRy) * .94; A.hx = -(A.tx + A.hipRx) * .86 + Math.sin(2 * f + .5) * .016 * k * M.bounce; A.hz = -(A.tz + A.hipRz) * .8;
  if (M.peck) { let u = f / Math.PI; u -= Math.floor(u); this.pk = ((u < .28 ? sstep(0, .28, u) : 1 - (u - .28) / .72) - .5) * .06 * M.peck * k * (1 - run * .6); }
  this.sqT = calm() ? 0 : k * M.bounce * (run > .5 ? -.028 * Math.cos(2 * (f - Math.PI / 2) - TAU * q.on) : .008 * Math.sin(2 * f - .4));
  this._stride(A, f, vs, went, M); if (gait) gait(A, f, k, T, this);
};
/** The legs of a walk or a run, worked out from the feet: a foot that is down stays where it is while the body passes over it (heel first, flat, then off the toes); a foot in the air is
 *  drawn up under the body, the knee goes first, and it reaches out for the next step. 40-people.js _plant then pins it to the very spot of ground it stands on. */
P._stride = function (A, f, v, went, M) {
  const m = this.m, o = this.o, Q = this.pq, on = Q.on, run = Q.run, fast = Q.fast, L = m.t1 + m.t2, ft = m.ft, toe = (o.toe || .1) * .92, hl = .042, kl = sstep(.02, .3, v), a = Math.max(Q.a, v * on * Math.PI / 21), sc = clamp(a / (L * .42), .2, 1), up = lerp(.36, .1, run) * sc, off = lerp(.74, 1.02, run) * sc, mid = Q.mid, F = this._ft || (this._ft = [{}, {}]), back = Math.min(2.7, 2 * (1 - on) / on);
  /* the slope they are on, from how much they rose over the ground they covered: the foot before stands higher (or lower) than the one behind, and lies along it */
  if (went > .001) { const g = this.gy, d = g - (this._g0 == null ? g : this._g0); this._g0 = g; this.slope = lerp(this.slope || 0, clamp(d / went, -.75, .75), 1 - Math.exp(-went * 7)); } else this._g0 = this.gy; const sl = this.slope || 0, tilt = Math.atan(sl) * .85; if (Math.abs(sl) > .02) { A.tx += clamp(sl * .42, -.14, .3); A.hx -= clamp(sl * .3, -.1, .2); }
  const y0 = ft * Math.cos(off) + toe * Math.sin(off), x0 = ft * Math.sin(off) - toe * Math.cos(off) + toe, y1 = ft * Math.cos(up) + hl * Math.sin(up), x1 = -ft * Math.sin(up) + hl * Math.cos(up) - hl, high = L * lerp(.13 + a / L * .12, .34 + .12 * fast, run) * M.lift * sc;
  for (let i = 0; i < 2; i++) { const q = F[i]; let u = (f - Math.PI / 2) / TAU + i * .5, w, z, y, low = 0; u -= Math.floor(u);
    if (u < on) { const p = u / on; w = p < .15 ? -up * (1 - p / .15) : p < .46 ? 0 : off * Math.pow((p - .46) / .54, 1.55); const n = Math.sin(w), e = Math.cos(w); if (w > 0) { z = toe + ft * n - toe * e; y = ft * e + toe * n; } else { z = -hl + ft * n + hl * e; y = ft * e - hl * n; } z += a - 2 * a * p + mid; q.dn = 1; }
    else { const r = (u - on) / (1 - on), e = r * r * (3 - 2 * r), b = r * (1 - r) * (1 - 2 * r), kick = lerp(1.12, 1.5, run); w = r < .3 ? lerp(off, off * kick, sstep(0, .3, r)) : lerp(off * kick, -up, sstep(.3, .84, r)); z = lerp(x0 - a + mid, x1 + a + mid, e) - b * a * back; low = Math.sin(Math.PI * Math.pow(r, lerp(.85, .78, run))) * high; y = lerp(y0, y1, e) + low; q.dn = 0; }
    q.on = on; q.w = w; q.z = z; q.y = y + z * sl; q.low = low; q.u = u; q.X = z - (w > 0 ? toe + ft * Math.sin(w) - toe * Math.cos(w) : ft * Math.sin(w) + hl * Math.cos(w) - hl); }
  /* the hips: at a walk they give as the foot takes the weight and rise as the other one passes; at a run the knee gives most over the standing foot, and they are highest in the air */
  let H = 9; for (let i = 0; i < 2; i++) { const q = F[i]; if (q.dn) H = Math.min(H, q.y + Math.sqrt(Math.max(.0004, (L * .994) ** 2 - q.z * q.z))); }
  const u0 = (f - Math.PI / 2) / TAU, wk = Math.cos(TAU * 2 * (u0 - on * .5 - .025)), rn = Math.cos(TAU * 2 * (u0 - on * .5)), soft = ft + L * lerp(.962 + .024 * wk * M.bounce, .905 - .055 * rn * Math.min(1.7, M.bounce) - .02 * fast, run); H = Math.min(H, soft); this._H = went ? lerp(this._H == null ? H : this._H, H, 1 - Math.exp(-went * 45 / Math.max(.3, L * 2))) : H; if (this._H > H) this._H = H; H = lerp(H, this._H, 1 - run); let clear = 9;
  const hr = Math.sin(A.hipRy) * (o.hipx || .078), hs = 1 - (this.cur ? this.cur.flat : 1); F[0].z -= hr; F[1].z += hr; A.lLy -= A.hipRy; A.lRy -= A.hipRy;
  for (let i = 0; i < 2; i++) { const q = F[i], n = Math.sin(q.w - tilt), e = Math.cos(q.w - tilt); clear = Math.min(clear, q.y - Math.max(ft * e + toe * n, ft * e - hl * n)); const dn = H - q.y, d = clamp(Math.sqrt(q.z * q.z + dn * dn), Math.abs(m.t1 - m.t2) + .02, L * .9985), th = -Math.atan2(q.z, dn) - Math.acos(clamp((m.t1 * m.t1 + d * d - m.t2 * m.t2) / (2 * m.t1 * d), -1, 1)), kn = Math.PI - Math.acos(clamp((m.t1 * m.t1 + m.t2 * m.t2 - d * d) / (2 * m.t1 * m.t2), -1, 1)); q.h = th - A.hipRx; q.s = kn; q.k = q.w - tilt - (th + kn) * hs; }   /* (flat: the foot is already held against the ground, whatever the leg does) */
  A.lLx = F[0].h * kl; A.sL = F[0].s * kl; A.kL = F[0].k * kl; A.lRx = F[1].h * kl; A.sR = F[1].s * kl; A.kR = F[1].k * kl; A.bob = clamp(clear, -.3, .4) * kl;
};

/* ---------- weight ---------- */
/** One step of a spring: x to its rest, v its pace; w how quick, z how soon it is still (1: it never goes over). Cut into even little steps, so it is the same at 30 pictures a second and at 144. */
const spring = (o, x, v, to, w, z, dt) => { const n = Math.max(1, Math.ceil(dt / STEP - .001)), h = dt / n; let X = o[x] || 0, U = o[v] || 0; for (let i = 0; i < n; i++) { U += ((to - X) * w * w - 2 * z * w * U) * h; X += U * h; } o[x] = X; o[v] = U; return X; };
V.springTo = spring;
/** They look where they turn: the way round is taken up softly and never swung past. */
P._turn = function (dt, want, w, most) {
  if (this.yaw == null) { this.yaw = want; this.yv = 0; return 0; } const x = Math.atan2(Math.sin(this.yaw - want), Math.cos(this.yaw - want)), v = this.yv || 0, g = v + w * x, e = Math.exp(-w * dt), cap = most * dt; let go = (x + g * dt) * e - x; this.yv = (v - w * g * dt) * e;
  if (Math.abs(go) > cap) { go = Math.sign(go) * cap; this.yv = Math.sign(go) * most; } this.yaw += go; return dt > 0 ? go / dt : 0;
};
/** The lean of a start and a stop, from how the pace changes; it goes a little past upright and settles. dir: the way over the ground. A turn right round at a run is a skid: held back for a moment, dust, and off again. */
P._lean = function (dt, s) {
  const acc = dt > 0 ? (s.speed - (this.s0 == null ? s.speed : this.s0)) / dt : 0; this.s0 = s.speed; this.ac = lerp(this.ac || 0, clamp(acc, -40, 40), 1 - Math.exp(-dt * 16)); if (calm()) { this.push = 0; this.skid = 0; return; }
  spring(this, 'push', 'pushV', clamp(this.ac * .021, -.3, .34), 15, .42, dt); if (this.skid > 0) this.skid = Math.max(0, this.skid - dt);
};
/** They turn round at a run (40-people.js _lead): from, the way they went. */
P._skids = function (from, v) { if (v < 4 || calm() || this.skid > 0) return; this.skid = .3; this.skA = from; const p = this.root.position, x = Math.sin(from), z = Math.cos(from); if (V.fx && !(V.inside && V.inside.on)) V.fx('dust', { x: p.x + x * .16, y: p.y + .04, z: p.z + z * .16, n: 9, up: .5, out: .55, w: .22, dir: [x * 1.1, z * 1.1] }); };
P._braced = function (A) { const k = Math.sin(Math.PI * Math.pow(this.skid / .3, .7)), r = this.skA - this.yaw; A.tx -= Math.cos(r) * .34 * k; A.tz += Math.sin(r) * .3 * k; A.hx += Math.cos(r) * .2 * k; A.aLz += .55 * k; A.aRz -= .55 * k; A.fL -= .3 * k; A.fR -= .3 * k; };

/* ---------- what comes late ---------- */
P._late = function (dt, t, C, sp, mv) {
  const J = this.J, still = calm(), hy = J.hip.position.y + this.gy + (this.s.lift || 0), vy = this.hy0 == null || dt <= 0 ? 0 : clamp((hy - this.hy0) / dt, -9, 9), up = C.air > .5; this.hy0 = hy; this.vy = lerp(this.vy || 0, Math.abs(vy) > 8.9 ? 0 : vy, 1 - Math.exp(-dt * 30));
  /* stretched on the way up, a little on the way down, and pressed together where they land */
  if (still) this.sq = this.sqV = 0; else { if (up) { this.fell = Math.min(this.fell || 0, this.vy); } else if (this.fell < -1.2) { this.sqV = (this.sqV || 0) + this.fell * 1.15; this.fell = 0; } else this.fell = 0; spring(this, 'sq', 'sqV', (up ? clamp(Math.abs(this.vy) * .024, 0, .085) : 0) + (mv > .01 && !up ? this.sqT || 0 : 0), 26, .42, dt); }
  const q = clamp(this.sq || 0, -.2, .14); J.torso.scale.set(1 - q * .55, 1 + q, 1 - q * .55); if (J.head.rest) { const h = 1 / (1 + q), w = 1 / (1 - q * .55), z = this.hs0 || (this.hs0 = J.head.scale.clone()); J.head.scale.set(z.x * w, z.y * h, z.z * w); if (this._manner().peck) J.head.position.z = J.head.rest.z + (this.pk || 0) * mv; }
  /* hair, scarves, cloaks and bags: the wind of their own way holds them back, a start leaves them behind, a stop sends them on, a turn flings them out */
  const L = this.lags, n = Math.max(1, Math.ceil(dt / STEP - .001)), h = dt / n, ph = this.ph, tr = this.tr || 0, hw = dt > 0 ? clamp((C.hy - (this.hw0 == null ? C.hy : this.hw0)) / dt, -6, 6) : 0; this.hw0 = C.hy; const lean = C.hipRx + C.tx, side = C.hipRz + C.tz, push = clamp((this.ac || 0) * .05, -1, 1);
  for (let i = 0; i < L.length; i++) { const l = L[i], hd = l.to === 'head', gx = clamp((sp * (1 + .25 * Math.sin(ph * 2 + 1) * mv) + push * 1.6) * l.gain - this.vy * .17 - (lean + (hd ? C.hx : 0)) * .75 + Math.sin(t * 2.3 + this.seed) * .03 * (1 + (l.wind || 0) * 4), -l.in, l.up), gz = clamp((-tr * .14 - (hd ? hw * .05 : 0) + Math.sin(ph) * .14 * mv) * l.side - (side + (hd ? C.hz : 0)) * .75, -.7, .7);
    for (let j = 0; j < n; j++) { l.vx += ((gx - l.x) * l.k - l.vx * l.d) * h; l.x += l.vx * h; l.vz += ((gz - l.z) * l.k - l.vz * l.d) * h; l.z += l.vz * h; } if (l.x < -l.in) { l.x = -l.in; if (l.vx < 0) l.vx *= -.2; } else if (l.x > l.up * 1.15) { l.x = l.up * 1.15; if (l.vx > 0) l.vx = 0; } l.j.rotation.set(l.x, 0, l.z); }
  if (J.tail) { const T = this.tl || (this.tl = { x: 0, vx: 0, y: 0, vy: 0 }); spring(T, 'y', 'vy', clamp(Math.sin(t * 1.7 + this.seed) * .16 * (1 - mv) - Math.sin(ph - .7) * .26 * mv - tr * .14, -.8, .8), 9, .38, dt); spring(T, 'x', 'vx', clamp(Math.sin(t * 2.1 + this.seed) * .07 - lean * .6 + sp * .035 - this.vy * .12 + push * .2 + Math.cos(ph * 2) * .06 * mv, -.5, .7), 10, .4, dt); J.tail.rotation.set(T.x, T.y, T.y * .3); }
};

/* ---------- far off: every other picture will do ---------- */
const frame0 = P.frame;
P.frame = function (dt, t) {
  const s = this.s; if (this.far && this.cur && !this._drive && !this.rdM && this.pose === (POSES[s.pose] || POSES.idle) && V.rest !== false && (this.skip = !this.skip)) { this.owe = Math.min(.1, (this.owe || 0) + dt); this._still = true; this.root.position.x = s.x; this.root.position.z = s.y * ZS; return; }
  if (this.owe) { dt = Math.min(.1, dt + this.owe); this.owe = 0; } frame0.call(this, dt, t);
};
}
