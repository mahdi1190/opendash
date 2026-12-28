/* ============================================================
   WALLS AND THE CAMERA. Two ways, never both at once:
     looking down      the house that stands between you and the lens opens as a whole: a level cut comes down it from the roof in a third of a second,
                       its shadow stays, and its rooms are there to look down into, floor, low walls and furniture (92-cam-room.js), so there is never a hollow shell to look into.
                       So do the houses on your side of the street that fill the picture without hiding you (fills()): as many as it takes, the biggest first.
                       A house of the city, and a thing of the map with a door in it, has rooms; a tower, a church, a gate, a length of wall, a roof you walk beneath has a dark cut face instead (92-cam-cap.js).
                       First the lens looks for a better height and a wider glass (92-cam-pick.js): a house is judged from where the lens is going, not from where it is.
     along the street  the lens comes in along its arm and stops at the wall behind it, at the ground, under a deck.
   Small things (a stall, a cart, a notice board) step aside whole in either view, as the trees do (79-fade.js).
     V.camBoxes.add(id, [{ poly: [[x, z], ...], y0, y1, top? }, ...], { lot })   upright prisms, units; .remove(id)
     V.camLot(lotId) -> the small number every corner of that lot carries in its `lot` attribute (0: none)
     V.fadeSlot(lotId, true, { cut })   by hand: open it from that height up; false: keep it shut; null: the camera decides again
     V.openAt(x, y, z)   is that point (units) in something that is open now?      V.wallBetween(x, y, z)   is there a house between the lens and it?
   Things of the map and of yours are found by themselves; the houses of the city say where they stand.
   ============================================================ */
{
const C = S.cam, U3 = U.uOpen.value, UB = U.uOpenB.value, N = U3.length, CELL = 8, R = .28, BX = new Map(), GR = new Map(), LOT = new Map(), OPEN = [], TS = [], hd = new THREE.Vector3(), q3 = new THREE.Vector3(), W3 = V.world; let mark = 0, wanted = 0;
V.camLot = (id) => { if (id == null || id === '') return 0; let n = LOT.get(id); if (!n) LOT.set(id, n = LOT.size + 1); return n; };

/* ---------- prisms ---------- */
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
/** The outline moved out by r (in, when r is less than 0). p goes round with area > 0. */
function grow(p, r) { const n = p.length, out = []; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ax = (b[1] - a[1]) / l1, az = -(b[0] - a[0]) / l1, bx = (c[1] - b[1]) / l2, bz = -(c[0] - b[0]) / l2, k = r / Math.max(.35, 1 + ax * bx + az * bz); out.push([b[0] + (ax + bx) * k, b[1] + (az + bz) * k]); } return out; }
const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
function prism(r) { let p = r.poly.map(q => [q[0], q[1]]); if (area(p) < 0) p.reverse(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { p, g: grow(p, R), up: r.up, y0: r.y0, y1: r.y1, top: r.top == null ? r.y1 + Math.min(3, Math.min(x1 - x0, z1 - z0) * .4) : r.top, x0, x1, z0, z1 }; }
/** Where a line from o along the unit d first is inside a prism (outline p, heights a to b), up to L; -1: nowhere. */
function meet(p, a, b, ox, oy, oz, dx, dy, dz, L) {
  let t0 = 0, t1 = L; if (Math.abs(dy) < 1e-6) { if (oy < a || oy > b) return -1; } else { let u = (a - oy) / dy, v = (b - oy) / dy; if (u > v) { const s = u; u = v; v = s; } t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return -1; }
  let n = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[i][0] - p[j][0], ez = p[i][1] - p[j][1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const wx = p[j][0] - ox, wz = p[j][1] - oz, s = (wx * dz - wz * dx) / D; if (s < 0 || s >= 1) continue; const t = (wx * ez - wz * ex) / D; if (t > 0) TS[n++] = t; }
  let ins = inPoly(p, ox, oz); if (ins && t0 <= 0) return 0; for (let i = 1; i < n; i++) { const v = TS[i]; let j = i - 1; while (j >= 0 && TS[j] > v) { TS[j + 1] = TS[j]; j--; } TS[j + 1] = v; }
  let from = 0; for (let i = 0; i <= n; i++) { const to = i < n ? TS[i] : 1e9; if (ins) { const u = Math.max(from, t0), v = Math.min(to, t1); if (u <= v) return u; } from = to; ins = !ins; } return -1;
}
const cells = (b, f) => { for (let i = Math.floor((b.x0 - .5) / CELL); i <= Math.floor((b.x1 + .5) / CELL); i++) for (let j = Math.floor((b.z0 - .5) / CELL); j <= Math.floor((b.z1 + .5) / CELL); j++) f(i * 4096 + j); };
function put(B) { BX.set(B.id, B); for (const r of B.rows) cells(r, k => { let s = GR.get(k); if (!s) GR.set(k, s = new Set()); s.add(B); }); }
function drop(id) { const B = BX.get(id); if (!B) return; BX.delete(id); if (B.sec) V.sectionEnd(B); for (const r of B.rows) cells(r, k => { const s = GR.get(k); if (s) { s.delete(B); if (!s.size) GR.delete(k); } }); B.gone = true; }
V.camBoxes = {
  map: BX, add(id, rows, o) { drop(id); o = o || {}; put({ id, rows: rows.map(prism), lot: V.camLot(o.lot), lotId: o.lot, st: o.st, line: o.line, tall: o.high, box: o.box, big: true, k: 0, until: -9, cap: null }); }, remove: drop,
  /** Every one whose ground touches the box (x0..x1, z0..z1). */
  about(x0, z0, x1, z1, f) { mark++; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const s = GR.get(i * 4096 + j); if (s) for (const B of s) if (B.mark !== mark) { B.mark = mark; f(B); } } }
};

/* ---------- the things that stand in the world: found as they are built ---------- */
const own = new Map(), lb = new THREE.Box3(), gb = new THREE.Box3(), inv = new THREE.Matrix4(), mm = new THREE.Matrix4(), todo = []; let scanT = 0;
/** What an item is to the camera: nothing (low, thin, flat, a tree, a bridge), a thing, or a house. Measured once, in its own directions. */
function measure(it) {
  it._cam = null; if (V.MARKS && V.MARKS[it.model]) return; /* (a landmark tells its own boxes: 92-cam-cap.js) */ const b = it.box, H = b.max.y - b.min.y; if (!it.node || it.flat || /^(cross|sea|plant)$/.test(it.kind) || H < 1.15 || (b.max.x - b.min.x) * (b.max.z - b.min.z) > 1100 || /^(viaduct|lift-cage)/.test(it.model || '')) return; const n = it.node; n.updateWorldMatrix(true, true); inv.copy(n.matrixWorld).invert(); lb.makeEmpty(); let tree = false;
  n.traverse(m => { if (!m.isMesh || !m.geometry || tree) return; if (m.geometry.userData.crown) { tree = true; return; } const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); gb.copy(g.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, m.matrixWorld)); if (gb.max.y - gb.min.y > .02) lb.union(gb); }); if (tree || lb.isEmpty()) return;
  const w = lb.max.x - lb.min.x, d = lb.max.z - lb.min.z; if (Math.min(w, d) < .34 || Math.max(w, d) < .7) return; const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, up = b.max.y - Math.max(b.min.y, V.height(cx, cz / ZS), V.waterY(cx, cz / ZS)), big = up > 2.3 && Math.min(w, d) > 1.9, e = big ? Math.min(.3, Math.min(w, d) * .1) : 0, P = []; for (const [x, z] of [[lb.min.x + e, lb.min.z + e], [lb.max.x - e, lb.min.z + e], [lb.max.x - e, lb.max.z - e], [lb.min.x + e, lb.max.z - e]]) { q3.set(x, 0, z).applyMatrix4(n.matrixWorld); P.push([q3.x, q3.z]); }
  q3.set((lb.min.x + lb.max.x) / 2, 0, (lb.min.z + lb.max.z) / 2).applyMatrix4(n.matrixWorld); const g0 = Math.max(b.min.y, V.height(q3.x, q3.z / ZS)); it._cam = { id: 'it:' + it.key, rows: [prism({ poly: P, y0: g0, y1: big ? g0 + (b.max.y - g0) * .82 : b.max.y, top: b.max.y })], lot: 0, big, k: 0, until: -9, cap: null, box: [q3.x, q3.z, w / 2 + .12, d / 2 + .12, n.rotation.y], it };
}
function scan() { const f = U.uFocus.value, r = 26 + C.dist * 1.3; for (const [k, it] of own) if (W3.items.get(k) !== it) { own.delete(k); if (it._cam) drop(it._cam.id); } todo.length = 0; for (const [k, it] of W3.items) if (!own.has(k) && it.box && Math.abs(it.box.min.x + it.box.max.x - f.x * 2) < r * 2 && Math.abs(it.box.min.z + it.box.max.z - f.z * 2) < r * 2) todo.push(k); }

/* ---------- the arm, along the street ---------- */
const flat = (B) => B.big && !(B.hand === true);
/** How far from o along d (unit) the lens may go before a house: L at most. */
function cast(ox, oy, oz, dx, dy, dz, L) { let best = L; const x1 = ox + dx * L, z1 = oz + dz * L; V.camBoxes.about(Math.min(ox, x1) - R, Math.min(oz, z1) - R, Math.max(ox, x1) + R, Math.max(oz, z1) + R, B => { if (!flat(B)) return; for (const r of B.rows) { if (inPoly(r.p, ox, oz)) continue; const p = C.wallK > .05 || oy > r.y0 && oy < r.y1 && inPoly(r.g, ox, oz) ? r.p : r.g, t = meet(p, r.y0 - (r.up ? 0 : 1), r.y1 + .1, ox, oy, oz, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } }); return best; }
/** The same for the ground and a deck you stand under. Rising ground only lifts the lens (91-cam.js stand()); it stops where the ground would come between. */
function earth(ox, oy, oz, dx, dy, dz, L) { let last = 0, top = -9; const two = C.low && typeof gardenGroundTop === 'function' && !V.underground; for (let s = .3; s < L + .25; s += .35) { const t = Math.min(s, L), x = ox + dx * t, y = oy + dy * t, c = (oz + dz * t) / ZS; const g = V.height(x, c) - oy, k = Math.max(dy, (g + .32) / t); if (t > .5 && (top > k + .02 || k > Math.max(.5, dy + .25))) return Math.max(.5, last); top = Math.max(top, (g + .1) / t); if (two && dy > 0) { const h = gardenGroundTop(x, c, 2); if (h != null && oy < h - .1 && y > h - .5) return Math.max(.5, last); } last = t; } return L; }
let hold = 0, yaw0 = 0, sideK = 0, lowAt = -9;
/** T: the point looked at, F: from there to the lens (unit), len: how far it would like to be. */
/* (street level ends a little under .44, where 92-cam-pick.js takes a lifted lens to be over the houses: it lifts to just there, and must not be left at your heel) */
V.camArm = (T, F, len, dt, cut) => {
  { const was = C.low; C.low = !V.underground && (C.low ? C.pitch < .432 : C.pitch < .4); if (C.low && !was) lowAt = cut ? -9 : V.t; } let L = len; const w = dt > 0 ? (C.yaw - yaw0) / dt : 0; yaw0 = C.yaw;
  if (C.low) { L = Math.min(cast(T.x, T.y, T.z, F.x, F.y, F.z, len), earth(T.x, T.y, T.z, F.x, F.y, F.z, len)); if (Math.abs(w) > .25 && !cut) for (const [a, k] of [[.2, .7], [.4, .4]]) { const c = Math.cos(a * Math.sign(w)), s = Math.sin(a * Math.sign(w)), x = F.x * c + F.z * s, z = F.z * c - F.x * s, l = cast(T.x, T.y, T.z, x, F.y, z, len); if (l < L) L = lerp(L, l, k); } }
  else if (C.wantPitch != null && !V.underground) L = earth(T.x, T.y, T.z, F.x, F.y, F.z, len);
  const s = Math.max(0, len - L); if (cut) C.short = s; else if (s > C.short) { C.short += (s - C.short) * (1 - Math.exp(-dt * (V.t - lowAt < .8 ? 8 * sstep(0, .45, V.t - lowAt) : 26))); hold = V.t + .25; } else if (V.t > hold) C.short += (s - C.short) * (1 - Math.exp(-dt * 3.6 * sstep(0, .45, V.t - hold))); return Math.max(.35, len - Math.min(C.short, len));
};
/** How much of a step to the side (R, unit) there is room for: over the shoulder, unless a wall is there. */
V.camSideRoom = (T, D, m, dt) => { const l = m > .01 && C.low ? cast(T.x, T.y, T.z, D.x, 0, D.z, m + .1) : m, to = Math.max(0, Math.min(m, l - (l < m + .1 ? .06 : 0))); sideK += (to - sideK) * (1 - Math.exp(-(dt || .016) * (to < sideK ? 22 : 4))); return sideK; };

/* ---------- which stand in the way ---------- */
const PT = []; for (let i = 0; i < 40; i++) PT.push(new THREE.Vector3());
let soft = false;
/** A thing of the map has rooms when there is a door in it and it is not a tower: { x, z } of the door. */
const doorOf = (B) => { const [cx, cz, w, d] = B.box, s = Math.min(w, d) * 2; if (s < 2.4 || B.rows[0].top - B.rows[0].y0 > s * 1.7 || Math.max(w, d) > 5) return null; for (const k in V.doors) { const q = V.doors[k]; if (q.at && !q.noRoom && Math.hypot(q.at[0] - cx, q.at[1] - cz) < Math.max(w, d) + .6) return { x: q.at[0], z: q.at[1] }; } return null; };
const roomy = (B) => !B.st && (!B.it || !!B.door), base = (B) => { const q = B.lotId != null && V.cityHouse ? V.cityHouse(B.lotId) : null; return q ? B.floor == null ? B.floor = floorOf(B, q.lot.h) : B.floor : Math.min(...B.rows.map(r => r.y0)); };
/** Where the ground inside its walls is a little higher than the floor, the floor lies over it; on a hillside the ground lies down under the floor instead (B.sink), or the floor and its walls would stand between you and the lens. */
function floorOf(B, h) { let m = -99; for (const r of B.rows) for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const x = lerp(r.x0, r.x1, i / 6), z = lerp(r.z0, r.z1, j / 6); if (inPoly(r.g, x, z)) m = Math.max(m, V.height(x, z / ZS)); } B.sink = m > h + .12; return B.sink ? h : m > h - .06 ? m + .08 : h; }
/* What only fills the picture: it is looked over in five rows of nine, one row at a time. Every house a look goes through on your side of the street is noted (HIT: which of the 45 looks), also the one
   the lens stands in and those behind it: so the biggest go low until what is left covers less than a fifth; only one that takes a fifth by itself, and goes on doing so for a moment: a house you run past stays shut. Bays and oriels stand out of a house, so its outline is taken half a unit wider; and a
   house that the clean cut right before the lens would slice (20-kit.js, uNearCut) goes low as a whole, with its windows. */
const FW = new THREE.Vector3(), FILL = { row: 0, n: new Map() }, WALK = Array.from({ length: 9 }, () => new THREE.Vector3());
const LEAD = new THREE.Vector3(), LAST = new THREE.Vector3(), LENS = new THREE.Vector3(), MINE = new THREE.Vector3();   // (where you will be in half a second: the houses there go low before they fill the picture)
function leading(dt) { const h = U.uHead.value; if (dt > 0) { const k = 1 - Math.exp(-dt * 7), x = (h.x - LAST.x) / dt, z = (h.z - LAST.z) / dt, far = Math.hypot(x, z) > 14; LEAD.x += ((far ? 0 : x) - LEAD.x) * k; LEAD.z += ((far ? 0 : z) - LEAD.z) * k; } LAST.copy(h); }
function fillRow(j) {
  const me = MINE.copy(U.uHead.value).addScaledVector(LEAD, .45), P = LENS.copy(S.camera.position).addScaledVector(LEAD, .45), tx = Math.sin(C.yaw), tz = Math.cos(C.yaw), L = C.arm + 6; S.camera.getWorldDirection(FW); let bx0 = P.x, bx1 = P.x, bz0 = P.z, bz1 = P.z;
  for (let i = 0; i < 9; i++) { const D = WALK[i].set(-.92 + i * .23, -.86 + j * .36, .5).unproject(S.camera).sub(S.camera.position).normalize(), x = P.x + D.x * L, z = P.z + D.z * L; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); }
  V.camBoxes.about(bx0, bz0, bx1, bz1, B => { if (!B.big || B.hand != null) return; for (let i = 0; i < 9; i++) { const D = WALK[i]; for (const r of B.rows) { const o = B.lot ? r.out || (r.out = grow(r.p, .55)) : r.p, t = meet(inPoly(o, P.x, P.z) ? r.p : o, r.y0, r.top + (B.lot ? 1.6 : 0), P.x, P.y, P.z, D.x, D.y, D.z, L); if (t < 0 || (P.x + D.x * t - me.x) * tx + (P.z + D.z * t - me.z) * tz < .5) continue; let h = FILL.n.get(B); if (!h) FILL.n.set(B, h = new Set()); if (t * (D.x * FW.x + D.y * FW.y + D.z * FW.z) < U.uNearCut.value * .26) h.cut = true; h.add(j * 9 + i); break; } } });
}
function fills(all) {
  do fillRow(FILL.row++); while (all && FILL.row < 5); if (FILL.row < 5) return; const me = U.uHead.value, L = [...FILL.n].filter(([B]) => !B.rows.some(r => inPoly(r.p, me.x, me.z) && me.y > r.y0 + 1.2)).sort((a, b) => b[1].size - a[1].size), left = new Map(); for (const [, h] of FILL.n) for (const k of h) left.set(k, (left.get(k) || 0) + 1);
  for (const [B, h] of L) { const was = B.fillT > V.t; if (!h.cut && (B.st || left.size < 45 * (was ? .05 : .22) || h.size < (was ? 1 : (roomy(B) ? 9 : 11) + (V.t - (B.shutAt || -99) < 8 ? 5 : 0)))) continue; if (!h.cut && !was && !all) { if (V.t - (B.sawL || -9) > .5) B.sawT = V.t; B.sawL = V.t; if (V.t - B.sawT < .45) continue; } for (const k of h) { const n = left.get(k) - 1; if (n) left.set(k, n); else left.delete(k); } B.until = Math.max(B.until, V.t + 4.5); B.fillT = V.t + 4.5; }
  V.camFill = left.size / 45; FILL.row = 0; FILL.n.clear();
}
const GOAL = new THREE.Vector3(); let whole = null, wholeT = 0;
/** That house keeps its walls for so long: somebody is climbing them, and you see it from the street. */
V.camWhole = (id, sec) => { whole = id || null; wholeT = V.t + sec; };
/** Up on the roofs: the house under your feet, those you run on to in the next second and the one you leap to have their roof on, always (or you would stand in the air). */
function underfoot() {
  if (typeof _tops === 'undefined' || !(_tops.on || _lp.r) || V.cine) return; const me = U.uHead.value, to = _lp.r && _lp.r.to;
  const at = (x, z) => V.camBoxes.about(x - .4, z - .4, x + .4, z + .4, B => { if (B.big && B.hand == null && B.rows.some(r => inPoly(r.g, x, z) && me.y > r.y0 + 1.2 && r.y1 < me.y + 2.2)) B.until = -9; });
  for (let i = 0; i < 4; i++) at(me.x + LEAD.x * i * .3, me.z + LEAD.z * i * .3); if (to) at(to.x, to.y * ZS); if (_tops.on && _tops.awn) V.camBoxes.about(me.x - 1, me.z - 1, me.x + 1, me.z + 1, B => { if (B.lot && B.hand == null && B.rows.some(r => inPoly(r.awn || (r.awn = grow(r.p, 1)), me.x, me.z))) B.until = -9; });   /* (on a shop's awning: the shop) */
}
function decide() {
  const me = U.uHead.value, P0 = S.camera.position, P = !C.low && V.camGoal && V.camGoal(GOAL) || P0, d0 = Math.max(4, Math.min(30, C.dist)), low = C.low || V.cine === VB.cine && C.look < .4, on = V.playing && !V.underground && !(V.inside && V.inside.on) && (!V.cine || V.cine === VB.cine) && C.dist < 60 && !C.up; wanted = 0; soft = false; let faced = false; if (!on) return; { const t = V.coverAt && V.coverAt(me.x, me.z, me.y + 1); soft = t != null && t < P.y; } const until = V.t + 3; if (!low && P === P0) fills(); if (low && V.t - lowAt < .75) for (const B of OPEN) if (B.big && B.until > V.t) B.until = Math.max(B.until, V.t + .12);   /* (coming down into the street: the lens is out of the house before it shuts) */ if (low && V.t - lowAt >= .75) for (const B of OPEN) if (B.big && B.until < 1e8 && B.until > V.t + .3) B.until = V.t + .3;   /* (then it does: from the street a house has its walls) */
  
  // what must be seen: you from head to foot, and a ring of the ground round you, a good part of it (less, to keep a house open that is open already)
  let n = 0; const rx = Math.cos(C.yaw) * .28, rz = -Math.sin(C.yaw) * .28; PT[n++].set(me.x, me.y + 1.05, me.z); PT[n++].set(me.x, me.y + .3, me.z); PT[n++].set(me.x + rx, me.y + .7, me.z + rz); PT[n++].set(me.x - rx, me.y + .7, me.z - rz); const body = n; if (!low) for (let i = 0; i < 12; i++) { const k = Math.min(2.6, d0 * .17), a = i / 12 * TAU + C.yaw, x = me.x + Math.sin(a) * k, z = me.z + Math.cos(a) * k, h = V.height(x, z / ZS); if (Math.abs(h - me.y) < 1.2) { PT[n++].set(x, h + .3, z); } } const near = 2.2, m = d0 * .2;
  V.camBoxes.about(Math.min(P.x, me.x) - m, Math.min(P.z, me.z) - m, Math.max(P.x, me.x) + m, Math.max(P.z, me.z) + m, B => {
    if (B.hand != null || low && B.big) return; const shy = B.big && !roomy(B); let got = 0; for (const r of B.rows) { const y1 = B.big ? r.top : r.y1; if (inPoly(shy ? r.g : r.p, me.x, me.z) && me.y > r.y0 + 1.2) { if (shy) { if (me.y > r.y1 - .9) continue; } else if (me.y < y1 + .4) return; }   // (you are up on it)
      if (!low && B.big && !(shy && P.y > r.y1 + .1) && P.y < y1 + .6 && P.x > r.x0 - near && P.x < r.x1 + near && P.z > r.z0 - near && P.z < r.z1 + near && inPoly(B.k > 0 ? r.far || (r.far = grow(r.p, shy ? .9 : 2)) : shy ? r.g : r.by || (r.by = grow(r.p, 1.5)), P.x, P.z)) { if (shy) faced = true; B.until = until; wanted++; return; }
      for (let i = 0; i < (B.big && !shy ? n : body); i++) { const q = PT[i]; if (i >= body && inPoly(r.p, q.x, q.z)) continue; const dx = P.x - q.x, dy = P.y - q.y, dz = P.z - q.z, l = Math.hypot(dx, dy, dz); if (meet(r.p, r.y0, y1, q.x, q.y, q.z, dx / l, dy / l, dz / l, l) < 0) continue; got += i < body ? 2 : 1; if (got >= (B.k > 0 ? 2 : 4)) { if (shy) faced = true; B.until = until; wanted++; return; } } }
  }); if (faced || OPEN.some(B => B.big && !roomy(B) && B.k > .5 && V.camUnder(B))) soft = false;   /* (one cut at a time: a soft hole in the wall under a lid would leave the lid in the air) */
}
/* The boxes are only about right, the picture is quite right: where you are out of sight all the same (92-cam-seen.js), the thing that a look from the lens to you really meets opens, and one that is open already goes lower. */
const ray9 = new THREE.Raycaster(), dir9 = new THREE.Vector3();
V.camForce = () => { if (C.low || V.cine || V.underground) return false; const me = U.uHead.value, P = S.camera.position; dir9.set(me.x, me.y + .7, me.z).sub(P); const L = dir9.length(); ray9.set(P, dir9.normalize()); ray9.near = 0; ray9.far = L - .4; let hit = null, hd = 1e9; V.camBoxes.about(Math.min(P.x, me.x) - 4, Math.min(P.z, me.z) - 4, Math.max(P.x, me.x) + 4, Math.max(P.z, me.z) + 4, B => { if (!B.big || roomy(B) || B.hand != null || B.k > 0 && B.k < 1) return; const n = B.st ? B.st.m[B.st.l] : B.it && B.it.node; if (!n) return; for (const q of ray9.intersectObject(n, true)) { if (B.on && q.point.y > B.cut || !q.object.visible) continue; if (q.distance < hd) { hd = q.distance; hit = B; } break; } }); if (!hit) return false; hit.until = V.t + 1.4; hit.force = V.t + 3; return true; };
V.wallBetween = (x, y, z) => { const P = S.camera.position, dx = P.x - x, dy = P.y - y, dz = P.z - z, l = Math.hypot(dx, dy, dz) || 1; let hit = false; V.camBoxes.about(Math.min(P.x, x), Math.min(P.z, z), Math.max(P.x, x), Math.max(P.z, z), B => { if (hit || !B.big || B.k > .5) return; for (const r of B.rows) { if (inPoly(r.p, x, z)) continue; if (meet(r.p, r.y0, r.y1, x, y, z, dx / l, dy / l, dz / l, l) >= 0) { hit = true; return; } } }); return hit; };
V.openAt = (x, y, z) => { for (const B of OPEN) if (B.k > .5 && y > B.cut) for (const r of B.rows) if (x > r.x0 - .7 && x < r.x1 + .7 && z > r.z0 - .7 && z < r.z1 + .7 && inPoly(grow(r.p, .65), x, z)) return true; return false; };
V.fadeSlot = (lot, on, o) => { const n = V.camLot(lot); for (const B of BX.values()) if (B.lot === n) { B.hand = on == null ? null : !!on; B.handCut = o && o.cut; if (on) B.until = 1e9; else if (B.until > 1e8) B.until = -9; } };
{ const h0 = V.hidden; V.hidden = (p) => (C.low || !soft && (wanted || OPEN.length) ? 0 : h0(p)); }   // (the soft opening round you: only for what is neither a house nor a thing)

/* ---------- what is behind the walls ---------- */
/** The box a lot stands in, turned as its first side is, with what hangs on its walls. */
function facing(B) { const p = B.rows[0].p; let L = 0, t = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; t = -Math.atan2(b[1] - a[1], b[0] - a[0]); } } const c = Math.cos(t), s = Math.sin(t); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of p) { const u = x * c - z * s, v = x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return [u * c + v * s, v * c - u * s, (u1 - u0) / 2 + .72, (v1 - v0) / 2 + .72, t]; }
const wallC = new THREE.Color();
/** What a thing's walls are painted: the middle of its corners between knee and head. */
function paintOf(B) { let r = 0, g = 0, b = 0, n = 0; const m0 = B.rows[0].y0; B.it.node.updateWorldMatrix(true, true); B.it.node.traverse(m => { const G = m.isMesh && !m.isInstancedMesh && m.geometry, P = G && G.attributes.position, K = G && G.attributes.color; if (!K) return; const step = Math.max(1, Math.floor(P.count / 160)); for (let i = 0; i < P.count; i += step) { q3.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (q3.y > m0 + .3 && q3.y < m0 + 1.5) { r += K.getX(i); g += K.getY(i); b += K.getZ(i); n++; } } }); return n ? '#' + wallC.setRGB(r / n, g / n, b / n).getHexString() : '#a8967a'; }
function rooms(B, now) {   // the mesh, null while it is being made, undefined where there are none
  const r = B.rows[0], q = B.lotId != null && V.cityHouse ? V.cityHouse(B.lotId) : null, y = base(B); let o; if (q) { const d = V.cityDoor(q.id); o = { p: r.p, y, wall: V.cityMake.surfOf(q), use: q.lot.use, seed: q.id, floors: q.lot.floors, look: (q.lot.opts || {}).look, who: V.cityWho(q.id), door: { x: d.x, z: d.y * ZS } }; } else if (B.it) o = { p: r.p, y, wall: { col: paintOf(B), surf: 'plaster' }, use: 'home', seed: B.id, floors: 1, who: { base: 'farmer' }, door: B.door }; else return undefined;   // (it has no rooms, and opens as it is)
  return V.dollRoom(o, now);
}
function plan(B) { const m = rooms(B, true); if (m) S.scene.add(m); return m; }
/** The rooms of the houses round the lens are made before they are wanted, one house at a time. */
let early = null;
function ahead() {
  if (!early && V.frame % 12 === 5 && V.playing && !V.cine && !V.underground) { const P = S.camera.position, R = 9; let d = R * R; V.camBoxes.about(P.x - R, P.z - R, P.x + R, P.z + R, B => { if (!B.big || B.made || B.on || !roomy(B)) return; const r = B.rows[0], x = (r.x0 + r.x1) / 2 - P.x, z = (r.z0 + r.z1) / 2 - P.z, q = x * x + z * z; if (q < d) { d = q; early = B; } }); }
  if (early && rooms(early) !== null) { early.made = true; early = null; }
}
/** The dark face of the cut, for what has no rooms. */
function face(B) { const m = V.section(B, B.goal == null ? B.cut : B.goal); if (B.cap && B.cap !== m) S.scene.remove(B.cap); B.cap = m; if (m) { m.visible = true; m.updateMatrixWorld(true); if (m.parent !== S.scene) S.scene.add(m); } }
const shut = (B) => { if (B.cap) { S.scene.remove(B.cap); B.cap = null; } };

let meHid = false; const due = new Set();
V.parts.push({ name: 'walls', build() { for (const B of OPEN) { B.cap = null; if (B.st) V.markOpen(B.st, null); } V.camStandsClear(); OPEN.length = 0; own.clear(); for (const k of [...BX.keys()]) if (k.startsWith('it:')) drop(k); U.uOpenN.value = 0; hold = 0; meHid = false; }, frame(dt) {
  if (V.t > scanT || V.t < scanT - 2) { scanT = V.t + .4; scan(); V.camStands(); } const t0 = performance.now(); while (todo.length && performance.now() - t0 < 1) { const k = todo.pop(), it = W3.items.get(k); if (!it) continue; own.set(k, it); if (it._cam === undefined || it._camN !== it.node || it._camS !== it.sig) { it._camN = it.node; it._camS = it.sig; measure(it); } if (it._cam) { it._cam.gone = false; put(it._cam); } }
  if (V.frame % 40 === 1) for (const B of BX.values()) if (B.it && B.big) B.door = doorOf(B);
  leading(dt); const cut9 = C.jump > V.t - .3; if (C.jump !== C.jumped) { C.jumped = C.jump; FILL.row = 0; FILL.n.clear(); if (!C.low && V.playing && !V.underground && !V.cine) fills(true); } if (V.frame % 3 === 0 || cut9) decide(); if (whole) { const B = BX.get(whole) || BX.get('lot:' + whole) || BX.get('it:' + whole) || BX.get('st:' + whole); if (V.t > wholeT || !B) whole = null; else B.until = -9; } underfoot(); if (V.frame % 3 === 0 || due.size) { due.clear(); for (const B of BX.values()) if (B.until > V.t && !B.on && OPEN.length < N) { B.k = B.k || 0; B.cut = B.handCut != null ? B.handCut : B.big && !roomy(B) ? V.camCut(B) : base(B) + (B.big ? V.dollRoom.WALL + .012 : .06); B.goal = B.cut; shut(B); B.wants = false; if (B.big && !roomy(B)) face(B); else if (B.big) { const m = plan(B); if (m === null) { if (!B.dueT) B.dueT = V.t; if (V.t - B.dueT < .5 && V.t >= B.dueT) { due.add(B); continue; } B.wants = true; } B.cap = m || null; } B.dueT = 0; B.on = true; B.high = B.tall || Math.max(...B.rows.map(r => r.top)) + (B.lot ? 1.6 : .1); OPEN.push(B); } }   /* (a house opens once its rooms are made, or soon in any case: then they follow) */
  for (const B of OPEN) if (B.wants) { const m = plan(B); if (m !== null) { B.cap = m || null; B.wants = false; } } if (!due.size) ahead();
  const scene = V.playing && V.cine === VB.cine && C.look < .4; if (scene) for (const B of OPEN) if (B.big && B.hand == null) B.until = -9;   /* (a scene at a door: the house has its walls, at once) */
  let n = 0; const quick = VB.calm() || cut9; for (let i = OPEN.length - 1; i >= 0; i--) { const B = OPEN[i], up = B.until > V.t && !B.gone; B.k = clamp(B.k + (quick ? up ? 1 : -1 : up ? dt / .34 : -dt / (scene ? .1 : C.low || B.until < 0 ? .3 : .9)), 0, 1); if (!roomy(B) && B.big && B.hand == null && up && (V.frame + i) % 16 === 0) { const c = V.camCut(B); if (Math.abs(c - B.goal) > .4) B.goal = c; } if (B.goal != null && B.goal !== B.cut) { B.cut += clamp(B.goal - B.cut, -dt * 6, dt * 6); if (Math.abs(B.goal - B.cut) < .004) { B.cut = B.goal; face(B); } else if (B.cap) B.cap.position.y = B.cut - .003; }   /* (the dark face goes up and down with the cut) */ if (!up && B.k <= 0) { B.on = false; B.shutAt = V.t; if (B.st) V.markOpen(B.st, null); shut(B); OPEN.splice(i, 1); } }
  for (const B of OPEN) { const e = .01 + .99 * V.ease.io(B.k), cy = lerp(B.high, B.cut, V.ease.io(B.k)); if (B.st) { V.markOpen(B.st, cy, e); if (B.line || n >= N) continue; U3[n].set(-1, cy, e, B.box[4]); UB[n].set(B.box[0], B.box[1], B.box[2] - .15, B.box[3] - .15); } else if (B.lot) { const f = B.face || (B.face = facing(B)); U3[n].set(B.lot, cy, e, f[4]); UB[n].set(f[0], f[1], f[2], f[3]); } else if (B.box) { U3[n].set(-1, cy, e, B.box[4]); UB[n].set(B.box[0], B.box[1], B.box[2], B.box[3]); } else { const r = B.rows[0]; U3[n].set(-1, cy, e, 0); UB[n].set((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, (r.x1 - r.x0) / 2 + .3, (r.z1 - r.z0) / 2 + .3); } n++; } if (V.gone) for (const g of V.gone.values()) if (g.hung && g.k > 0 && n < N) { U3[n].set(-1, g.y, 1, 0); UB[n++].set(g.x, g.z, g.R * 1.15, g.R * 1.15); }   /* (what hangs on a tree goes down with its crown) */
  U.uOpenN.value = n; { let j = 0; for (const B of OPEN) if (B.sink && B.face && j < 4) { const f = B.face; U.uSink.value[j].set(f[0], f[1], f[2] - .57, f[3] - .57); U.uSinkB.value[j++].set(B.floor - .06, f[4], 0, 0); } U.uSinkN.value = j; }
  if (V.frame % 10 === 7) V.wallEnds(OPEN.some(B => B.st));
  // the lens right at your back in a corner: you are not drawn across it
  const me = V.live.me, no = !V.cine && !C.up && C.arm < (meHid ? .8 : .66); if (me && (no || meHid)) { me.root.visible = !no; meHid = no; }
} });
/** For a scene: how far the lens can stand from (x, y, z) along a direction before a house or the cloth of an awning is between. */
V.shotRoom = (x, y, z, dx, dy, dz, L) => { let best = cast(x, y, z, dx, dy, dz, L); const x1 = x + dx * L, z1 = z + dz * L; if (V.cityHouse) V.camBoxes.about(Math.min(x, x1) - 1.2, Math.min(z, z1) - 1.2, Math.max(x, x1) + 1.2, Math.max(z, z1) + 1.2, B => { if (!B.big) for (const r of B.rows) { if (inPoly(r.g, x, z)) continue; const t = meet(r.g, r.y0, r.top, x, y, z, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } const q = B.lotId != null && V.cityHouse(B.lotId); if (q && q.awn) for (const c of q.awn) { const t = meet(c.P, c.top - .1, c.top + .62, x, y, z, dx, dy, dz, best); if (t >= 0 && t < best) best = t; } }); return best; };
V.opened = OPEN; V.camRoom = (x, y, z, dx, dy, dz, L) => Math.min(cast(x, y, z, dx, dy, dz, L), earth(x, y, z, dx, dy, dz, L)); V.camRoomy = roomy; V.camCast = cast; V.camMeet = meet; V.camIn = inPoly;
}
