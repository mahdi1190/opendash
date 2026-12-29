/* ============================================================
   THE HIDDEN ROOMS' LEVELS, for feet. A room's row says rise: { decks, steps } in the room's pixels (94-garden-world-5rooms.js); here it becomes the plan the walking of the city's rooms
   already reads (gardenRise, 94-garden-zz-7walkin.js), so a step is walked up, a drop is walked along, and a click on a loft goes round by the stair.
   ============================================================ */
const _hidPlans = new Map();
/** The plan of a hidden room with levels, or null. */
function hidPlan(R) {
  if (!R || !R.rise || R.city) return null; const C = (window.Vale3D && Vale3D.rooms3) || null; if (!C || !C.toRoom) return null; const P0 = _hidPlans.get(R.id); if (P0 && P0.of === R.rise) return P0;
  const P = { hid: true, of: R.rise, W: 2 * C.toRoom({ W: 0 }, 480, 412).x }, F = R.floor || GRM.floor,
    // (what runs to the edge of the floor goes on past it, or the wall side of a stair would count as a drop; never along a stair's own way, which would change its slope)
    box = (q) => { const d = q[6] || '', X = d[0] !== 'x', Y = d[0] !== 'y', a = C.toRoom(P, q[0] - (X && q[0] <= F.x0 + 6 ? 80 : 0), q[2] - (Y && q[2] <= F.y0 + 8 ? 60 : 0)), b = C.toRoom(P, q[1] + (X && q[1] >= F.x1 - 6 ? 80 : 0), q[3] + (Y && q[3] >= F.y1 - 8 ? 60 : 0)); return { x0: a.x, x1: b.x, z0: a.z, z1: b.z }; };
  P.rise = { decks: (R.rise.decks || []).map(q => Object.assign(box(q), { y: q[4] })), steps: (R.rise.steps || []).map(q => Object.assign(box(q), { y0: q[4], y1: q[5], dir: q[6].replace('y', 'z'), kind: q[7] || 'stair' })) }; _hidPlans.set(R.id, P); return P;
}
/* eslint-disable no-func-assign */
Promise.resolve().then(function hidLevels() { if (typeof gardenRise !== 'function') return; const f = gardenRise; gardenRise = function (R, S) { return f(R, S) || hidPlan(R); }; });
