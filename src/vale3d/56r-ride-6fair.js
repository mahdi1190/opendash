/* ============================================================
   THE FAIR: the carousel, the big wheel and the helter-skelter that stand on a pier or a green (53-mark-8pier.js draws and times
   them), made ridable. A ride is found by its kind, wherever one stands. Nothing here moves anything: it only says where a seat is.
   ============================================================ */
{
const HP = Math.PI / 2, _o = {}, SEATS = V.SEATS, KINDS = { 'mark-carousel': carousel, 'mark-big-wheel': wheel, 'mark-helter-skelter': slide }, MINE = new Map();
SEATS['fair-tub'] = { n: 4, off: [0, 1.9], at: (j, T, o) => { o = o || {}; const s = j & 1 ? 1 : -1; o.x = s * .43; o.y = -1.16; o.z = j & 2 ? .2 : -.2; o.ry = -s * HP; o.rx = o.rz = 0; o.pose = 'sit'; return o; } };
/* The carousel as those see it who ride on it: a round floor that turns (94-garden-ride-4floor.js), its beasts and its bench standing still on it, but for their rise and fall. */
const CR = 2.46, CI = .84, still = (K) => ({ n: K.n, off: K.off, at: (j, T, o) => { K.at(j, T, o = o || {}); const w = K.turned(T), c = Math.cos(w), s = Math.sin(w), x = o.x * c - o.z * s; o.z = o.x * s + o.z * c; o.x = x; o.ry -= w; return o; } });
/** A ring laid out in strips across it, a little inside its edge; over the edge you step wherever you like. */
const ring = (r0, r1, y, n) => { const L = [], x = (r, z) => Math.sqrt(Math.max(0, r * r - z * z)); for (let i = 0; i < n; i++) { const a = -r1 + 2 * r1 * i / n, b = a + 2 * r1 / n, A = x(r1, a), B = x(r1, b), p = x(r0, a), q = x(r0, b); if (p + q < .01) L.push([-A, A, a, b, y, { rim: r1, to: [-B, B] }]); else for (const s of [1, -1]) L.push(s > 0 ? [p, A, a, b, y, { rim: r1, to: [q, B] }] : [-A, -p, a, b, y, { rim: r1, to: [-B, -q] }]); } return L; };
SEATS['fair-mat'] = { n: 1, off: [0, 0], at: (j, T, o) => { o = o || {}; o.x = o.y = o.z = o.rx = o.ry = o.rz = 0; o.pose = 'sit'; return o; } };
/** Where it stands: its foot, its turn, and a point of its own space in the world. */
const stood = (s) => { const e = s.node.matrixWorld.elements; return { x: e[12], y: e[13], z: e[14], yaw: Math.atan2(e[8], e[10]) }; };
const out = (F, x, y, z, o) => { const c = Math.cos(F.yaw), s = Math.sin(F.yaw); o.x = F.x + x * c + z * s; o.y = F.y + y; o.z = F.z - x * s + z * c; return o; };
/** Seconds until it stands (0: it stands now), looked for in steps: these things go round in a minute or so. */
const until = (still, T, most) => { for (let u = 0; u < most; u += .5) if (still(T + u) > .8) return u; return most; };
const base = (F, id, kind, name, icon, off, more) => { const d = out(F, off[0], 0, off[1], {}); return Object.assign({ id, kind, name, Name: name[0].toUpperCase() + name.slice(1), icon, stops: [{ id: 'foot', name: name.replace(/^the /, 'The '), x: d.x, z: d.z }], door: { x: d.x, z: d.z, r: 2.1 }, reach: 2.1, wait: 2.6, step: .7, fair: 1, F }, more); };
function carousel(F, id) {
  const K = SEATS['mark-carousel']; SEATS['fair-beasts'] = still(K); return gardenRideAdd(base(F, id, 'carousel', 'the carousel', 'ferris-wheel', K.off, { cars: 1, parts: [{ seats: 'fair-beasts', n: K.n, hx: 2.5, hz: 2.5 }], step: .5, sit: 'Climb up',
    floor: [{ rects: ring(CI, CR, .22, 20), hull: [2.3, 2.3], side: (z) => Math.sqrt(Math.max(0, 2.3 * 2.3 - z * z)), top: .1 }],
    place(c, p, T, o) { o = o || {}; o.x = F.x; o.y = F.y; o.z = F.z; o.yaw = F.yaw + K.turned(T) % TAU; o.pitch = o.roll = 0; return o; },
    state(c, T, o) { const l = K.still(T); o.stop = l > 0 ? 0 : -1; o.left = l; o.stood = l > 0 ? 5 : 0; o.v = l > 0 ? 0 : 1; o.dir = 1; o.next = 0; o.togo = l > 0 ? l : until(K.still, T, K.period); return o; },
    due(i, T) { return until(K.still, T, K.period); } }));
}
function wheel(F, id) {
  const K = SEATS['mark-big-wheel'], n = K.n / 4, a = {}, b = {}, mine = (c, T) => K.car(T) === c ? K.still(T) : 0; return gardenRideAdd(base(F, id, 'wheel', 'the big wheel', 'ferris-wheel', K.off, { cars: n, parts: [{ seats: 'fair-tub', n: 4, hx: .7, hz: .6 }], land: (m, o) => out(F, clamp((m.x - F.x) * Math.cos(F.yaw) - (m.z - F.z) * Math.sin(F.yaw), -2.2, 2.2), 0, 2.1, o),   /* (in front of it, under your own tub) */
    place(c, p, T, o) { o = o || {}; K.at(c * 4, T, a); K.at(c * 4 + 1, T, b); out(F, (a.x + b.x) / 2, (a.y + b.y) / 2 + 1.16, 0, o); o.yaw = F.yaw; o.pitch = 0; o.roll = Math.atan2(b.y - a.y, b.x - a.x); return o; },
    state(c, T, o) { const l = mine(c, T); o.stop = l > 0 ? 0 : -1; o.left = l; o.stood = l > 0 ? 2 : 0; o.v = 0; o.dir = 1; o.next = 0; o.togo = l > 0 ? l : until(u => mine(c, u), T, K.period); return o; },
    due(i, T) { return until(K.still, T, 12); } }));
}
/** Four mats, one after the other: whoever takes one waits a breath at the top, and is down before the next has gone. */
function slide(F, id) {
  const K = SEATS['mark-helter-skelter'], E = 2.2, n = 4, W = Math.max(2.6, (K.secs + E + n * 2) / (n - 1)), P = W + K.secs + E, /* (so there is always a mat to be had) */ ph = (c, T) => { const u = T + c * P / n; return ((u % P) + P) % P; }; return gardenRideAdd(base(F, id, 'slide', 'the helter-skelter', 'ferris-wheel', K.from, { cars: n, parts: [{ seats: 'fair-mat', n: 1, hx: .3, hz: .4 }], auto: 1, land: (m, o) => { const x = m.x - F.x, z = m.z - F.z, l = Math.hypot(x, z) || 1, r = Math.max(l, 2.2) + 1; o.x = F.x + x / l * r; o.z = F.z + z / l * r; return o; },   /* (over the side of the slide, away from the tower) */ hop: 1.7, inside: { x: F.x, z: F.z }, words: () => 'Up the helter-skelter', stops: [{ id: 'top', name: 'The top', x: out(F, K.from[0], 0, K.from[1], {}).x, z: out(F, K.from[0], 0, K.from[1], {}).z }, { id: 'foot', name: 'The foot', x: out(F, K.off[0], 0, K.off[1], {}).x, z: out(F, K.off[0], 0, K.off[1], {}).z }],
    place(c, p, T, o) { o = o || {}; K.at(0, clamp(ph(c, T) - W, 0, K.secs), _o); out(F, _o.x, _o.y + .02, _o.z, o); o.yaw = F.yaw + _o.ry; o.pitch = -_o.rx; o.roll = _o.rz; return o; },
    state(c, T, o) { const u = ph(c, T); o.dir = 1; o.v = u > W && u < W + K.secs ? 3 : 0; if (u < W) { o.stop = 0; o.left = W - u; o.stood = u; o.togo = W - u; o.next = 1; } else if (u < W + K.secs) { o.stop = -1; o.left = o.stood = 0; o.next = 1; o.togo = W + K.secs - u; } else { o.stop = 1; o.stood = u - W - K.secs + .6; o.left = P - u; o.togo = P - u; o.next = 0; } return o; },
    due() { return 0; } }));
}
RK.parts.push({ name: 'fair', build() { for (const r of MINE.values()) gardenRideDrop(r.id); MINE.clear(); this.t = 0; }, frame() {
  if (V.t < (this.t || 0) || !V.stands || _ride.on && _ride.on.R.fair) return; this.t = V.t + 1; for (const [s, r] of MINE) if (!V.stands.has(s)) { gardenRideDrop(r.id); MINE.delete(s); }
  for (const s of V.stands) { const f = KINDS[s.id]; if (!f || MINE.has(s) || !SEATS[s.id] || !s.node.parent) continue; s.node.updateWorldMatrix(true, false); const F = stood(s); try { const r = f(F, `${s.id.slice(5, 12)}-${Math.round(F.x)}-${Math.round(F.z / ZS)}`); r.node = () => s.node; MINE.set(s, r); } catch (e) { console.error('[fair]', e); } }
} });
RK.fair = MINE;
}
