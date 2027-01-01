/* ============================================================
   THE CITY'S ROOMS, 6b: A SECOND PLACE beside what one person does. Whoever stirs the pot has somebody at their elbow, the fire has a bellows, the piano
   its upper half, the bed an edge to sit on. By the KIND of the use (P.uses, 67b-city-3plans.js), worked out from the finished room, so nothing in a room
   moves for it and both of you find the same place; where the floor has no room for it there is none.
     C.twos(P)    [{ id: 'pot-2', of: 'pot', k: 'cook2', X, Z, yaw, h, x, y }]: what 94-garden-city-2uses2.js lets you do there
   ============================================================ */
{
const C = V.rooms3, BK = C.BK, reach9 = V.reach, sin = Math.sin, cos = Math.cos;
/* hand: the side it is tried on first (1 their left, -1 their right); look: how far before the thing both look at a point; edge: on it, not beside it */
const BESIDE = { cook: { hand: -1, look: .5 }, warm: { hand: -1, look: .6 }, play: { hand: -1, look: .42 }, read: { hand: 1, look: -.1 }, look: { hand: 1, look: 1.6 }, wash: { hand: 1, look: .4 }, work: { hand: 1, look: .5 }, lie: { edge: 1 } };
const shut = (P, x, z) => { const p = C.toPx(P, x, z); if (p.x < 44 || p.x > 934 || p.y < 413 || p.y > 582 || p.x < 170 && p.y > 490) return true; return (P.blocks || []).some(b => { const u = (p.x - b[0]) / b[2], v = (p.y - b[1]) / b[3]; return b[4] ? Math.abs(u) < 1 && Math.abs(v) < 1 : u * u + v * v < 1; }); };
function placeOf(P, u, B) {
  const fx = sin(u.yaw), fz = cos(u.yaw), y0 = C.floorY(P, u.X, u.Z);
  if (B.edge) { const Z = u.Z + .3; return { X: u.X + .12, Z, yaw: 0, h: Math.max(.3, (u.h || .3) - .02) }; }
  for (const d of [.74, .84, .96, .64]) for (const s of [B.hand, -B.hand]) for (const b of [0, .12, .26, .42]) {
    const X = u.X + fz * s * d - fx * b, Z = u.Z - fx * s * d - fz * b; if (shut(P, X, Z) || Math.abs(C.floorY(P, X, Z) - y0) > .05) continue;
    if (P.uses.some(q => q !== u && Math.hypot(q.X - X, q.Z - Z) < .36) || Object.entries(P.stands).some(([n, q]) => n !== u.stand && Math.hypot(q.X - X, q.Z - Z) < .36)) continue;
    return { X, Z, yaw: Math.atan2(u.X + fx * B.look - X, u.Z + fz * B.look - Z), h: 0 };
  } return null;
}
C.twos = (P) => {
  if (!P || !P.uses) return []; if (P.twos) return P.twos; const L = P.twos = [];
  for (const u of P.uses) { const B = BESIDE[u.k], p = B && placeOf(P, u, B); if (!p) continue; const q = C.toPx(P, p.X, p.Z); L.push(Object.assign(p, { id: (u.id + '-2').replace(/[^A-Za-z0-9_-]/g, '_'), of: u.id, k: u.k + '2', stand: u.id + '-2', x: Math.max(48, Math.min(930, Math.round(q.x))), y: Math.max(414, Math.min(580, Math.round(q.y))) })); } return L;
};
/** Two at one of the things that do something (67b-city-6gadget.js): a place on each side before it. kind(id): what the two of you do at it ('' nothing). */
C.gadgetPlaces = (P, kind) => {
  if (!P || !P.uses || !P.gadgets) return []; if (P.gtwos) return P.gtwos; const L = P.gtwos = [], G0 = C.GADGETS || {};
  for (const q of P.gadgets) { const g = G0[q.id], k = g && kind(q.id); if (!k) continue; const w = g.size[0] / 2, front = q.z + (g.at === 'floor' ? g.size[1] / 2 + .34 : Math.max(.62, g.size[1] + .36)); let got = null;
    for (const dz of [0, .14, .3]) { for (const d of [.3, .36, Math.min(.7, w + .1)]) for (const o of [0, d, -d]) { const a = [q.x - d + o, front + dz], b = [q.x + d + o, front + dz]; if (!got && !shut(P, a[0], a[1]) && !shut(P, b[0], b[1])) got = [a, b]; } if (got) break; } if (!got) continue;
    got.forEach(([X, Z], i) => { const p = C.toPx(P, X, Z); L.push({ id: 'g' + (i + 1) + '-' + q.key, of: 'g1-' + q.key, gadget: q.key, k: i ? k + '2' : k, stand: 'g' + (i + 1) + '-' + q.key, X, Z, yaw: Math.atan2(q.x - X, q.z - .1 - Z), h: 0, x: Math.max(48, Math.min(930, Math.round(p.x))), y: Math.max(414, Math.min(580, Math.round(p.y))) }); }); } return L;
};
/** The other place of the two at one thing, when somebody is at it (a friend, or whoever lives here); null when you are there alone. */
C.withUse = (R, u) => {
  const P = R.P, st = R.st || {}, two = C.twos(P), g = (P.gtwos || []), o = u.gadget ? g.find(q => q.gadget === u.gadget && q !== u) : u.of ? P.uses.find(q => q.id === u.of) : two.find(q => q.of === u.id); if (!o) return null;
  for (const [k, id] of Object.entries(st.uses || {})) if (k !== 'me' && id === o.id) return o; return !u.gadget && (st.folk || []).some(f => f.stand === (o.stand || o.id)) ? o : null;
};
C.useAny = (P, id) => id && P ? (P.uses || []).find(u => u.id === id) || C.twos(P).find(u => u.id === id) || (P.gtwos || []).find(u => u.id === id) || null : null;

/* ---------- what the second pair of hands does ---------- */
const P = V.POSES;
// the upper half of the piano, standing: both hands on the keys, in the same bar as whoever sits there
P.playstand = P.playstand || { ex: 'calm', f(A, t, a) { const p = Math.floor(t / .43), l = sin(p * 2.9) * .07, r = sin(p * 2.1 + 2) * .09, d = Math.abs(sin(t * 7.3)) * .025; A.tx = .24 + sin(t * .8) * .03; A.hx = .3; A.hy = .25 + sin(t * .5) * .2; reach9(A, a, 'R', [-.12 + r, .1 + d, .3], -.3); reach9(A, a, 'L', [.1 + l, .125 - d, .3], .3); A.lRx = -.1; A.sR = .18; } };
// the bellows: both hands press and let go
P.bellows = P.bellows || { ex: 'effort', f(A, t, a) { const q = .5 - .5 * cos(t * 3.4), s = q * q * (3 - 2 * q); A.tx = .2 + s * .1; A.hx = .22; reach9(A, a, 'R', [-.13 + s * .08, .12, .26], -.6); reach9(A, a, 'L', [.13 - s * .08, .12, .26], .6); A.hipY = -.04 - s * .03; A.sL = A.sR = .2; A.lLx = A.lRx = -.12; } };
// something from the shelf, a pinch of it, and a look at what it does
P.season = P.season || { ex: 'calm', f(A, t, a) { const c = (t * .24 + a.seed) % 1, q = c < .35 ? 0 : c < .5 ? (c - .35) / .15 : c < .82 ? 1 : 1 - (c - .82) / .18, s = q * q * (3 - 2 * q); reach9(A, a, 'L', [.1, .16, .16], .5); reach9(A, a, 'R', [.0 - .06 * s, .17 + .13 * s, .17 + .12 * s + (s > .9 ? sin(t * 16) * .012 : 0)], -.45); A.tx = .1 + s * .08; A.hx = .32 - s * .05; } };
P.pourjug = P.pourjug || { ex: 'calm', f(A, t, a) { const k = .5 + .5 * sin(t * 1.1); reach9(A, a, 'R', [-.03, .3 + k * .05, .24], -.5); reach9(A, a, 'L', [.05, .2 + k * .03, .25], .4); A.tx = .1; A.hx = .28; } };
P.steadyit = P.steadyit || { ex: 'calm', f(A, t, a) { reach9(A, a, 'R', [-.09, .06, .29], -.5); reach9(A, a, 'L', [.09, .06, .29], .5); A.tx = .28; A.hx = .2 + sin(t * .6) * .04; A.sL = A.sR = .12; } };
P.listen = P.listen || { ex: 'calm', f(A, t, a) { reach9(A, a, 'R', [-.02, .12, .13], -.7); reach9(A, a, 'L', [.05, .11, .14], .7); A.tz = .05; A.hx = .16 + sin(t * .37) * .05; A.hy = .1 + sin(t * .3 + a.seed) * .22; A.hz = .12; A.lRx = -.1; A.sR = .18; } };
// an arm that swings and lets go, and then waits to see; a cup at the mouth, and at the ear
P.throwing = P.throwing || { ex: 'calm', f(A, t, a) { const c = (t * .22 + a.seed) % 1, q = c < .2 ? c / .2 : c < .27 ? 1 - (c - .2) / .07 : 0, s = q * q * (3 - 2 * q); reach9(A, a, 'R', [-.13, .2 + s * .18, .2 - s * .14 + (c > .24 && c < .4 ? .1 : 0)], -.5); A.tx = .04 - s * .08; A.ty = s * .2; A.lRx = -.1; A.sR = .15; } };
P.talktin = P.talktin || { ex: 'calm', f(A, t, a) { const say = sin(t * .5 + a.seed * 3) > 0; reach9(A, a, 'R', say ? [-.03, .43, .13] : [-.15, .46, .05], -.5); A.hy = say ? 0 : -.15; A.hx = .06; A.tx = .05; A.lRx = -.08; A.sR = .14; } };
}
