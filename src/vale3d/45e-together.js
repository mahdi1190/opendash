/* ============================================================
   PEOPLE WHO ARE OUT TOGETHER, and what they wear and carry for the weather. Who walks with whom, who queues behind whom, who has a dog, who has
   had a drop too much: all of it from the name, the day and the shared clock, so that a friend sees the same pair say the same thing at the same
   moment. No places by name anywhere: it goes by what somebody is at (94-garden-city-4live.js) and by the ground they stand on.
     V.dressFor(look, id, season)      a look with a winter coat, a scarf, a hat, or the coat left at home
     V.together.mates(q, T)            who comes along with somebody who is out: [{id, tg}]
     V.together.own(q, T)              what they are to that company themselves (or alone: a dog, a bottle)
     V.together.now()                  the clock everything here goes by: the seconds of the real day, the same for everybody
   ============================================================ */
{
const { clamp, lerp } = THREE.MathUtils, POSES = V.POSES, reach = V.reach, sin = Math.sin, cos = Math.cos, pos = (x) => Math.max(0, x), H = (s) => gardenHash(s) >>> 0, pose = (id, o) => { if (!POSES[id]) V.pose0(id, o); };
const TG = V.together = { dogs: new Map() }; TG.now = () => { const n = typeof _gdNow === 'function' ? _gdNow() : 0; return n / 1000 % 86400; };
/* ---------- how they hold one another, and themselves ---------- */
pose('armR', { ex: 'smile', f(A, t, a) { reach(A, a, 'R', [-.13, .13, .13], -.62); A.gR = .8; A.hz -= .03; } });   // (their arm is offered on the right)
pose('armL', { ex: 'smile', f(A, t, a) { reach(A, a, 'L', [.27, .13, .1], .34); A.gL = .55; A.hz += .05; } });   // (their left hand lies in the other's elbow)
pose('handR', { ex: 'smile', f(A, t, a) { reach(A, a, 'R', [-.21, -.035, .03], -.12); A.gR = .9; } }); pose('handL', { ex: 'smile', f(A, t, a) { reach(A, a, 'L', [.21, -.035, .03], .12); A.gL = .9; } });
pose('walksay', { ex: 'own', talk: 1, f(A, t, a) { const n = Math.floor(t / 1.9), u = t / 1.9 - n, e = sin(Math.PI * u) * (hash2(n, 3) < .62 ? 1 : 0); reach(_A(A), a, 'R', [-.14, .19 + .03 * sin(t * 9) * e, .2], -.4); for (const k of ['aRx', 'aRy', 'aRz', 'fR']) A[k] += (_T[k] - A[k]) * e; A.vR = .7 * e; A.gR = .1; } });
pose('hear', { ex: 'calm', f(A, t, a) { const q = t * .31 + a.seed, n = Math.floor(q), u = q - n, k = u < .34 ? sin(u / .34 * Math.PI * 4) * .11 : 0; A.hx += .03 + pos(k); A.hz += .07 * sin(t * .4 + a.seed); if (hash2(n, 5) < .5) { reach(A, a, 'R', [-.03, .15, .13], -.62); reach(A, a, 'L', [.06, .17, .12], .6); A.gL = A.gR = .5; } } });
pose('court', { ex: 'smile', f(A, t, a) { reach(A, a, 'R', [-.1, .12 + sin(t * 1.1) * .008, .2], -.4); reach(A, a, 'L', [.1, .12 + sin(t * 1.1) * .008, .2], .4); A.gL = A.gR = .6; A.tx += .05 + sin(t * .7) * .015; A.hz += .08 * sin(t * .5 + a.seed); A.hx += .06; } });
pose('cross', { ex: 'angry', f(A, t, a) { reach(A, a, 'R', [.075, .19, .13], -.34); reach(A, a, 'L', [-.07, .165, .155], .34); A.gL = A.gR = .5; A.hy += .5 * (sin(t * .5) > .2 ? 1 : 0); A.hx -= .08; A.kR -= pos(sin(t * 8)) * .25; } });
pose('tipsy', { ex: 'sleepy', gait(A, f) { A.tz += sin(f * .5) * .16; A.hipX += sin(f * .5 + .6) * .03; }, f(A, t, a) { A.tx += .1 + sin(t * .9 + a.seed) * .1; A.tz += sin(t * 1.3 + a.seed) * .1; A.hz += sin(t * 1.1 + 1) * .22; A.hx += .1; const c = (t * .09 + a.seed) % 1, q = c < .12 ? sin(c / .12 * Math.PI) : 0; reach(A, a, 'R', [-.13 + q * .1, .1 + q * .34, .15 - q * .02], -.35 - q * .3); A.hx -= q * .4; A.aLz += .35 + .15 * sin(t * 1.7); } });
pose('huddle', { ex: 'grim', f(A, t, a) { reach(A, a, 'R', [-.03, .3, .11], -.5); reach(A, a, 'L', [.04, .26, .12], .5); A.gL = A.gR = .9; A.tx += .16; A.hx += .16; } });   // (the collar held shut against the rain)
pose('paperhat', { ex: 'grim', f(A, t, a) { reach(A, a, 'R', [-.13, .68, .05], -.16); reach(A, a, 'L', [.14, .67, .05], .16); A.gL = A.gR = .8; A.tx += .12; A.hx += .1; } });
pose('skyward', { ex: 'surprised', f(A, t, a) { reach(A, a, 'R', [-.2, .2, .24], -.3); A.vR = 1.5; A.gR = -.2; A.hx -= .42; } });
pose('knocked', { quick: 40, ex: 'surprised', f(A, t, a) { const k = Math.exp(-a.pt * 2.6); A.tx -= .2 * k; A.tz += .12 * k; A.hx += .1 * k; reach(A, a, 'R', [-.24, .2, .14], -.2); reach(A, a, 'L', [.24, .22, .12], .2); A.gL = A.gR = -.1; } });
let _T = null; const _A = (A) => (_T = Object.assign(_T || {}, A));
/* ---------- clothes for the weather ---------- */
const COATC = ['charcoal', 'navy', 'forest', 'chocolate', 'burgundy', 'tan', 'black'], WARMC = ['mustard', 'burgundy', 'cream', 'red', 'sage', 'teal'];
TG.she = (p) => /midi|pleated|skirt/.test(p.bottom || '') || p.dress && p.dress !== 'none' || /bun|braids|bob|halfup|topknot/.test(p.hair || '');
V.dressFor = (look, id, season) => {
  const p = look && look.person; if (!p || season !== 'winter' && season !== 'summer') return look; const h = H('coat' + id), q = Object.assign({}, p), none = (x) => !x || x === 'none';
  if (season === 'winter') { if (none(q.outer) || /gilet|blazer|leather/.test(q.outer)) { q.outer = h % 10 < 3 ? 'puffer' : h % 10 < 5 ? 'raincoat' : 'trench'; q.outerCol = COATC[(h >> 4) % COATC.length]; } if (none(q.scarf) && (h >> 7) % 10 < 7) { q.scarf = (h >> 3) % 2 ? 'chunky' : 'plain'; q.scarfCol = WARMC[(h >> 9) % WARMC.length]; } if (none(q.hat) && (h >> 5) % 10 < 7) { q.hat = TG.she(p) ? ['headscarf', 'beret', 'beanie'][(h >> 6) % 3] : ['beanie', 'flatcap', 'fedora'][(h >> 6) % 3]; q.hatCol = COATC[(h >> 8) % COATC.length]; } }
  else { q.scarf = 'none'; if (!/apron/.test(q.outer || '') && h % 10 < 8) q.outer = 'none'; if (/jumper|turtle|cardigan/.test(q.top || '')) q.top = TG.she(p) ? 'blouse' : h % 2 ? 'shirt' : 'henley'; if (none(q.hat) && (h >> 5) % 10 < 3) { q.hat = TG.she(p) ? 'sunhat' : 'fedora'; q.hatCol = 'cream'; } }
  return Object.assign({}, look, { person: q });
};
/* ---------- who is with whom ---------- */
const MODE = { arm: { w: .185 }, hands: { w: .235 }, talk: { w: .33 }, quarrel: { w: .4 } };
const kind0 = (q, T) => {
  if (!q.L || !q.L.length || q.L.some(l => /sack|crate|bucket|broom/.test(l.prop || ''))) return null; const k = q.id + '|' + T.iso + '|' + Math.round(q.L[0].t0), h = H('tg' + k), n = h % 100, late = q.L[0].t0 > 80000 || q.L[0].t0 < 14000; if (q.id.startsWith('p-')) { const m = late && n < 34 ? 'tipsy' : n < 11 ? 'arm' : n < 24 ? 'talk' : n < 29 ? 'hands' : n < 32 ? 'quarrel' : n < 42 && !late ? 'dog' : n < 74 ? 'carry' : ''; return m ? { m, h } : null; }
  return q.act === 'shops' && n < 55 ? { m: 'queue', h, n: n < 24 ? 2 : 1 } : null;
};
/* (asked for everybody again and again: remembered with the stretch of the day it is about) */
const KIND = new WeakMap(), kind = (q, T) => { if (!q.L) return null; let c = KIND.get(q.L); if (!c || c.id !== q.id) { c = { id: q.id, k: kind0(q, T), own: undefined, mates: undefined }; KIND.set(q.L, c); } return c; };
TG.own = (q, T) => { const c = kind(q, T); return !c ? null : c.own !== undefined ? c.own : (c.own = own0(q, c.k)); };
TG.mates = (q, T) => { const c = kind(q, T); return !c ? NONE : c.mates || (c.mates = mates0(q, c.k)); };
const NONE = [], own0 = (q, k) => { if (!k || k.m === 'queue') return null; return Object.assign({ s: 1, id: q.id, mate: MODE[k.m] ? q.id + '~a' : '' }, k); };
const mates0 = (q, k) => { if (!k) return NONE; if (k.m === 'queue') return Array.from({ length: k.n }, (_, i) => ({ id: q.id + '~q' + i, tg: { m: 'queue', h: k.h, i: i + 1, late: 7 * (i + 1), id: q.id } })); return MODE[k.m] ? [{ id: q.id + '~a', tg: Object.assign({ s: -1, id: q.id, mate: q.id }, k) }] : []; };
/** Whose turn it is to speak, and how it goes: {me: this one speaks, laugh} */
TG.turn = (t, base, side) => { const q = (t + base % 97) / 4.4, n = Math.floor(q), r = hash2(n, base % 9973); return { me: (hash2(n, base % 9973 + 7) < .5 ? 1 : -1) === side, laugh: r < .13, n }; };
/** How far beside the way they stand (r.tx, r.tz), which way they turn, and what they do. t: the shared clock. foot(x, z): is it open ground. */
TG.shift = (r, M, dt, t, foot, sit) => {
  const g = r.tg; let x = 0, z = 0; const f = r.yaw == null ? r.want || 0 : r.yaw, on = r.sp > 0, X = r.x, Z = r.y * ZS; r.say = ''; r.face = null; r.lookAt = null; if (g.s < 0) r.prop = '';
  if (g.m === 'queue') { const L = r.L[r.i]; if (!on && L && !L.W) { const p = M.get(g.id), first = p && !p.sp && !p.go; let ahead = first ? g.i : 0; if (!first) for (let i = 1; i < g.i; i++) { const o = M.get(g.id + '~q' + (i - 1)); if (o && !o.sp && !o.go) ahead++; } const w = r.want || 0, d = ahead * .78; if (d) { x = -sin(w) * d + cos(w) * .07 * (ahead % 2 ? 1 : -1); z = -cos(w) * d; if (!foot(X + x, Z + z)) { x = cos(w) * d; z = -sin(w) * d; } r.say = (g.h >> 3) % 3 === 0 ? 'look' : 'idle'; } } }
  else if (g.mate || g.s < 0) {
    const o = M.get(g.mate); if (o) { const W = MODE[g.m].w; if (on) { if ((V.frame + r.h) % 9 === 0 || r.wide == null) r.wide = foot(X + cos(f) * (W + .2) * g.s, Z - sin(f) * (W + .2) * g.s) && foot(X - cos(f) * (W + .2) * g.s, Z + sin(f) * (W + .2) * g.s) ? 1 : 0; if (r.wide) { x = cos(f) * W * g.s; z = -sin(f) * W * g.s; } else if (g.s < 0) { x = -sin(f) * .62; z = -cos(f) * .62; } }
      else { const w = r.want || 0, W2 = g.m === 'hands' ? .21 : g.m === 'quarrel' ? .43 : .37; if (r.seat && g.s < 0) { x = cos(w) * -.66; z = -sin(w) * -.66; r.seat = 0; } else if (!r.seat) { /* the two of them stand where the ground is open for both and between them: beside the way they looked, else turned a little, else one of them stays and the other comes before them */ const key = r.i + '|' + X.toFixed(1) + Z.toFixed(1); if (r.tk !== key) { r.tk = key; r.ta = null; for (const q of [0, .5, -.5, 1, -1, 1.57]) { const c = cos(w + q), v = -sin(w + q); let ok = true; for (const e of [-1.35, -1, -.5, .5, 1, 1.35]) if (!foot(X + c * W2 * e, Z + v * W2 * e)) { ok = false; break; } if (ok) { r.ta = w + q; r.tb = 0; break; } } if (r.ta == null) for (let i = 0; i < 12; i++) { const a = w + i * .5236, c = cos(a), v = -sin(a); if (foot(X - c * W2 * 2, Z - v * W2 * 2) && foot(X - c * W2, Z - v * W2)) { r.ta = a; r.tb = 1; break; } } if (r.ta == null) { r.ta = w; r.tb = 1; } } const c = cos(r.ta), v = -sin(r.ta), m = r.tb ? (g.s > 0 ? 0 : -2) : g.s; x = c * W2 * m; z = v * W2 * m; } r.face = r.seat ? null : (r.ta == null ? w : r.ta) - g.s * Math.PI / 2; }
      const q = TG.turn(t, g.h, g.s); r.pal = o; r.lookAt = q.me ? .75 : .95; if (on) { r.say = r.wide === 0 ? '' : g.m === 'arm' ? (g.s > 0 ? 'armR' : 'armL') : g.m === 'hands' ? (g.s > 0 ? 'handR' : 'handL') : q.me ? 'walksay' : q.laugh ? 'walksay' : ''; if (!q.me && (q.n + (g.s > 0 ? 1 : 0)) % 3 === 0) r.lookAt = 0; } else if (!r.seat) r.say = g.m === 'hands' ? 'court' : g.m === 'quarrel' ? (q.me ? 'argue' : 'cross') : q.laugh ? 'laugh' : q.me ? 'talk' : 'hear'; } }
  else if (g.m === 'tipsy') { const k = on ? .22 : .04; x = cos(f) * sin(t * .55 + g.h % 6) * k; z = -sin(f) * sin(t * .55 + g.h % 6) * k; if (!foot(X + x, Z + z)) x = z = 0; if (!r.seat) r.say = 'tipsy'; }
  if (sit) x = z = 0; const k = r.tx == null ? 1 : 1 - Math.exp(-dt * (on ? 3 : 2.6)); r.tx = lerp(r.tx || 0, x, k); r.tz = lerp(r.tz || 0, z, k);
};
/** What is in their hand: things taken home, a parasol in the sun, whatever keeps the rain off. */
TG.prop = (r, T, wet, season) => {
  const g = r.tg, h = r.h; if (r.seat) return ''; if (wet) { if (g && g.s < 0) return g.m === 'arm' || g.m === 'hands' ? '' : 'umbrella'; const n = (h >>> 3) % 10; return n < 6 || g && g.mate ? 'umbrella' : n < 8 ? 'news' : ''; }
  if (!g) return season === 'summer' && T.s > 36000 && T.s < 61000 && (h >>> 4) % 5 === 0 && r.row.look.person && TG.she(r.row.look.person) ? 'parasol' : ''; if (g.m === 'tipsy') return 'bottle'; if (g.m === 'carry' && r.i > r.L.length * .4) return ['bread', 'flowers', 'parcel', 'bread', 'news', 'flowers'][(g.h >>> 5) % 6]; return '';
};
/* ---------- dogs on leads ---------- */
const BREEDS = ['lab', 'corgi', 'pug', 'husky', 'shiba', 'poodle', 'dachshund']; let leadG = null, leadM = null; const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0);
const strap = (m, a, b) => { const d = _c.subVectors(b, a), l = d.length() || .01; m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(_u, d.divideScalar(l)); };
/** The dog of somebody who has a body: beside them, on their left; it sits when they stop. n: how many there are already this picture. */
TG.dog = (r, id, dt, t, h) => {
  let d = TG.dogs.get(id); if (!d) { if (TG.dogs.size >= 3 || !V.mayTake('street dog', 5)) return; const t0 = performance.now(); d = { p: V.petFor({ species: 'dog', breed: BREEDS[r.tg.h % BREEDS.length], name: id }), sp: 0, s: r.tg.h % 2 ? 1 : -1 }; leadG = leadG || new THREE.CylinderGeometry(.006, .006, 1, 5); leadM = leadM || new THREE.MeshLambertMaterial({ color: '#5a3324' }); d.L = [new THREE.Mesh(leadG, leadM), new THREE.Mesh(leadG, leadM)]; for (const m of d.L) S.actors.add(m); TG.dogs.set(id, d); V.took(t0); }
  d.n = V.frame; const f = r.a.yaw || 0, on = r.sp > 0, ah = on ? .34 + sin(t * .7 + d.s) * .14 : .24, sd = .4, x = r.X - cos(f) * sd + sin(f) * ah, z = r.Z + sin(f) * sd + cos(f) * ah; if (d.x == null || Math.hypot(d.x - x, d.z - z) > 3) { d.x = x; d.z = z; d.yaw = f; } const k = 1 - Math.exp(-dt * 4.5), x0 = d.x, z0 = d.z; d.x = lerp(d.x, x, k); d.z = lerp(d.z, z, k); const v = Math.hypot(d.x - x0, d.z - z0) / Math.max(dt, .004); d.sp = lerp(d.sp, v, 1 - Math.exp(-dt * 8)); d.rest = d.sp > .15 ? 0 : (d.rest || 0) + dt; if (d.sp > .2) d.yaw = Math.atan2(d.x - x0, d.z - z0);
  d.p.set({ x: d.x, y: d.z / ZS, yaw: d.yaw, speed: d.sp < .06 ? 0 : d.sp, pose: d.rest > 1.6 ? 'sit' : 'idle', lift: 0, look: sin(t * .4 + d.s) * .5 }); d.p.frame(dt, t); r.a.J.handL.getWorldPosition(_a); (d.p.J.head || d.p.root).getWorldPosition(_b); _b.y -= .05; const mid = new THREE.Vector3((_a.x + _b.x) / 2, Math.max(h + .06, Math.min(_a.y, _b.y) - .03), (_a.z + _b.z) / 2); strap(d.L[0], _a, mid); strap(d.L[1], mid, _b);
};
TG.sweep = () => { for (const [id, d] of TG.dogs) if (d.n !== V.frame && V.frame - d.n > 4) { d.p.remove(); for (const m of d.L) m.removeFromParent(); TG.dogs.delete(id); } };
/* ---------- what happens to them: a knock, rain, dancing, a present, a theft ---------- */
const MOOD = { bump: ['knocked', 'surprised', 1.1], cross: ['', 'angry', 2.6], gift: ['clap', 'laugh', 2.4], theft: ['argue', 'angry', 3], rain: ['skyward', 'surprised', 1.7], dance: ['clap', 'open', 2.6], fright: ['knocked', 'fear', 2.2] };
/** Somebody takes something in: a movement and a face with it. */
V.react = (a, id) => { const m = MOOD[id]; if (!a || !m) return; if (m[0] && POSES[m[0]]) a.gesture(m[0], m[2]); a.ex = m[1]; a.exT = m[2]; };
/** The same for somebody by name, in the street or in the room you are in. */
V.reactTo = (id, m) => { const r = V.street3 && V.street3.M.get(id), q = r && r.a ? r : V.inside && V.inside.folk3 && V.inside.folk3.get(id); if (q && q.a) V.react(q.a, m); };
const was = new Map(); let wf = -1; const VV = [];
/** Everybody who plays, with how fast they go: [x, z, vx, vz, dancing]. Made once a picture, from where they are drawn, so it is the same for everybody. */
TG.players = (dt) => { if (wf === V.frame) return VV; wf = V.frame; VV.length = 0; const P = V.players(), who = V.live ? [V.live.me, ...(V.live.friends ? [...V.live.friends.values()].map(r => r.a || r) : [])] : []; P.forEach((p, i) => { const w = was.get(i) || [p[0], p[1], 0, 0], k = 1 - Math.exp(-dt * 10); w[2] = lerp(w[2], clamp((p[0] - w[0]) / Math.max(dt, .004), -9, 9), k); w[3] = lerp(w[3], clamp((p[1] - w[1]) / Math.max(dt, .004), -9, 9), k); w[0] = p[0]; w[1] = p[1]; was.set(i, w); VV.push([p[0], p[1], w[2], w[3], 0]); }); for (const a of who) if (a && a.s && /danc|jig|waltz|twirl/.test(a.s.pose || '')) for (const v of VV) if (Math.hypot(v[0] - a.root.position.x, v[1] - a.root.position.z) < .6) v[4] = 1; return VV; };
/** What this one makes of whoever plays near by. */
TG.notice = (r, t, dt, held) => { if (!r.a || t < (r.noted || 0) && (r.noted || 0) - t < 60) return; for (const p of TG.players(dt)) { const dx = r.X - p[0], dz = r.Z - p[1], d = Math.hypot(dx, dz); if (d < .62 && !held && (p[2] * dx + p[3] * dz) / (d || 1) > 1.3) { V.react(r.a, 'bump'); r.after = t + 1.1; r.noted = t + 5; return; } if (p[4] && d < 5 && r.h % 3 && !r.sp && !r.seat && !held) { V.react(r.a, 'dance'); r.noted = t + 5 + r.h % 4; return; } } if (r.after && t > r.after) { r.after = 0; if (r.h % 3) V.react(r.a, 'cross'); } };
}
