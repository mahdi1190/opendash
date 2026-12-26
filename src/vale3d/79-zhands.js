/* HAND IN HAND: two people walking together (gardenHandsPairs in 94-garden-live-8hands.js) hold hands while they are side by side: each gives the hand on the other's side, a little out and down, and it swings with the walk. */
{
for (const [n, s] of [['L', 1], ['R', -1]]) pose('hold' + n, { set: { [n]: [s * .235, .0, .05], ['v' + n]: -s * .3 }, f(A, t, a) { const q = Math.sin((a.ph || 0)) * .16 * Math.min(1, a.sp || 0); A['a' + n + 'x'] = (A['a' + n + 'x'] || 0) + q; } });
const body = (w) => w === 'me' ? LV.me : (LV.friends.get(w) || {}).a;
/* Word of where somebody is comes a moment late, so whoever keeps up is DRAWN at arm's length beside the other while they walk (only drawn: where they truly stand is not touched). */
const near = new Map();
V.parts.push({ name: 'hands', build() {}, frame(dt) {
  if (typeof gardenHandsPairs !== 'function' || !LV.me) return; const P = gardenHandsPairs(); if (!P.length) { near.clear(); return; } const host = typeof _gll !== 'undefined' && _gll.role === 'visit' ? 0 : 'me';
  for (const [a, b] of P) {
    const lead = b === host ? b : a, foll = lead === a ? b : a, A = body(lead), B = body(foll); if (!A || !B || !A.root || !B.root) continue; const k = lead + '>' + foll; let n = near.get(k); if (!n) near.set(k, n = { x: 0, z: 0, s: 0 });
    const p = A.root.position, q = B.root.position, yaw = A.yaw != null ? A.yaw : A.root.rotation.y, cx = Math.cos(yaw), cz = -Math.sin(yaw), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), side = dx * cx + dz * cz, on = d < 2 && Math.abs(p.y - q.y) < .6; if (!n.s || Math.abs(side) > .35) n.s = side < 0 ? -1 : 1;
    const e = 1 - Math.exp(-dt * 6), tx = on ? p.x + cx * n.s * .47 - q.x : 0, tz = on ? p.z + cz * n.s * .47 - q.z : 0; n.x += (tx - n.x) * e; n.z += (tz - n.z) * e; q.x += n.x; q.z += n.z;
    if (on && Math.hypot(q.x - p.x, q.z - p.z) < .75) { V.pose(A === LV.me ? 'me' : A, n.s > 0 ? 'holdL' : 'holdR', .18); V.pose(B === LV.me ? 'me' : B, n.s > 0 ? 'holdR' : 'holdL', .18); }
  }
} });
}
