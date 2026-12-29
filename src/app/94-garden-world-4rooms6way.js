/* ============================================================
   THE FLOOR OF A ROOM: where feet may stand, and the way from here to there round what stands on it. The same for every room there is.
     _grmHold(x, y)          the nearest place to it that is floor: not the wall, not the water, not a table. Folk are not looked at (they walk about).
     _grmStep(x0, y0, x, y)  one step on foot: along what is in the way, never round it in one leap
     _grmFree(x, y)          is it floor as it is?
     _grmWayTo(M, x, y)      the corners of the way there from where M stands: [{x, y}...], the last as near to it as feet can get; at least one.
     gardenRoomWay(x0, y0, x1, y1)   the same for the folk who live there
     _grmPlaces(sp)          the places of those who come in at sp, a step apart: the first at sp itself, the others round it, never in the door
     gardenRoomWayOn(M)      (each step) at a corner: on to the next one, and that is told, so a friend sees you go round it too
   What stands on the floor is _grmBlocksOf(): [x, y, rx, ry] an oval (a rock, a mound), or [x, y, rx, ry, 1] a box (furniture has corners).
   ============================================================ */
const GRM_NAV = Object.freeze({ dx: 10, dy: 8 });
let _grmNavNow = null;
const _grmFloorOf = () => (_grm.R && _grm.R.floor) || GRM.floor, _grmSolidNow = { R: null, B: null, n: -1, L: [] };
/** What stands on this room's floor: its own rows, and what its 3D says (GRM_SOLID, made by tools/inside-check.mjs), which takes the place of ovals laid by hand; a hall's games tables and a museum's stands come and go and stay rows. */
function _grmBlocksOf() {
  const R = _grm.R, B = (R && R.blocks) || [], G = R && typeof GRM_SOLID !== 'undefined' && GRM_SOLID[R.id]; if (!G) return B;   // (in a room with levels every height is one over the floor under it: a deck is no obstacle, what stands on it is)
  const N = _grmSolidNow; if (N.R === R && N.n === B.length && (N.B === B || !B.length)) return N.L;
  N.R = R; N.B = B; N.n = B.length; return N.L = G.map(b => [b[0], b[1], b[2], b[3], 1]).concat(R.venue || R.museum ? B.filter(b => b[4]) : []);
}
const _grmInBlock = (b, x, y) => { const a = Math.abs(x - b[0]) / b[2], c = Math.abs(y - b[1]) / b[3]; return b[4] ? a < 1 && c < 1 : a * a + c * c < 1; };
function _grmFree(x, y) {
  const F = _grmFloorOf(); if (x < F.x0 - .01 || x > F.x1 + .01 || y < F.y0 - .01 || y > F.y1 + .01) return false;
  const w = _grwa.w; if (w) for (const e of w.e) if (_grmInBlock(e, x, y)) return false; for (const b of _grmBlocksOf()) if (_grmInBlock(b, x, y)) return false; return true;
}
function _grmHold(x, y) {
  const F = _grmFloorOf(), B = _grmBlocksOf(), fx = (v) => Math.max(F.x0, Math.min(F.x1, v)), fy = (v) => Math.max(F.y0, Math.min(F.y1, v)); let cx = fx(x), cy = fy(y);
  const oval = (b) => { const a = (cx - b[0]) / b[2], c = (cy - b[1]) / b[3], n = Math.hypot(a, c); if (n >= 1) return false; if (n > 0) { cx = b[0] + a / n * b[2] * 1.0001; cy = b[1] + c / n * b[3] * 1.0001; } else cy = b[1] - b[3]; return true; };
  for (let k = 0; k < 5; k++) {
    let hit = false; const w = _grwa.w; if (w) for (const e of w.e) if (oval(e)) hit = true;   // you walk round the water, not over it
    for (const b of B) {
      if (!b[4]) { if (oval(b)) hit = true; continue; } if (!_grmInBlock(b, cx, cy)) continue; hit = true;
      // out by the nearest of its sides that is still floor (what stands at a wall has no floor behind it), rather one that does not lead into the next thing
      let best = null, bd = 1e9; for (const [px, py] of [[b[0] - b[2], cy], [b[0] + b[2], cy], [cx, b[1] - b[3]], [cx, b[1] + b[3]]]) { if (px < F.x0 || px > F.x1 || py < F.y0 || py > F.y1) continue; const d = Math.hypot(px - cx, (py - cy) * 1.38) + (B.some(q => q !== b && _grmInBlock(q, px, py)) ? 60 : 0); if (d < bd) { bd = d; best = [px, py]; } }
      if (best) { cx = best[0]; cy = best[1]; }
    }
    cx = fx(cx); cy = fy(cy); if (!hit) return { x: cx, y: cy };
  }
  if (!_grmFree(cx, cy)) { const c = _grmNavNear(_grmNav(), x, y, 0); if (c) return { x: c.x, y: c.y }; }
  return { x: cx, y: cy };
}
/** One step from (x0, y0) to (x, y): there if it is floor, else along what is in the way, else not at all. Never a leap round it (_grmClamp alone puts you out by whichever side is free, which may be the far one). */
function _grmStep(x0, y0, x, y) {
  const far = Math.hypot(x - x0, y - y0) * 1.5 + .4, ok = (q) => Math.hypot(q.x - x0, q.y - y0) <= far, q = _grmClamp(x, y); if (ok(q) || !_grmFree(x0, y0)) return q;
  const a = _grmClamp(x, y0); if (Math.abs(x - x0) > .01 && ok(a)) return a; const b = _grmClamp(x0, y); if (Math.abs(y - y0) > .01 && ok(b)) return b; return { x: x0, y: y0 };
}
/** The floor in squares: part: 0 not floor, else which piece of floor it belongs to (a piece shut in by furniture is another piece). Kept while nothing moves. */
function _grmNav() {
  const R = _grm.R, B = _grmBlocksOf(), F = _grmFloorOf(), w = _grwa.w, had = _grmNavNow; if (had && had.R === R && (had.B === B || !B.length) && had.n === B.length && had.w === w && had.x1 === F.x1 && had.y1 === F.y1) return had;
  const nx = Math.max(1, Math.floor((F.x1 - F.x0) / GRM_NAV.dx) + 1), ny = Math.max(1, Math.floor((F.y1 - F.y0) / GRM_NAV.dy) + 1), part = new Uint8Array(nx * ny), N = { R, B, n: B.length, w, x0: F.x0, y0: F.y0, x1: F.x1, y1: F.y1, nx, ny, part };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) part[j * nx + i] = _grmFree(F.x0 + i * GRM_NAV.dx, F.y0 + j * GRM_NAV.dy) ? 255 : 0;
  let p = 0; for (let s = 0; s < part.length; s++) if (part[s] === 255 && p < 250) { p++; const Q = [s]; part[s] = p; while (Q.length) { const k = Q.pop(), i = k % nx, j = (k - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = i + a, r = j + b; if (q >= 0 && r >= 0 && q < nx && r < ny && part[r * nx + q] === 255) { part[r * nx + q] = p; Q.push(r * nx + q); } } } }
  return _grmNavNow = N;
}
/** The square nearest to a place, of piece p of the floor (0: of any). */
function _grmNavNear(N, x, y, p) { let best = null, bd = 1e9; for (let j = 0; j < N.ny; j++) for (let i = 0; i < N.nx; i++) { const q = N.part[j * N.nx + i]; if (!q || p && q !== p) continue; const cx = N.x0 + i * GRM_NAV.dx, cy = N.y0 + j * GRM_NAV.dy, d = Math.hypot(cx - x, (cy - y) * 1.38); if (d < bd) { bd = d; best = { x: cx, y: cy, i, j, p: q }; } } return best; }
const _grmClear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 5); for (let i = 1; i < n; i++) if (!_grmFree(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
function _grmWayTo(M, x, y) {
  const N = _grmNav(), h = _grmHold(x, y), from = _grmNavNear(N, M.x, M.y, 0); if (!from) return [h];
  let own = _grmNavNear(N, x, y, from.p) || from; const same = _grmNavNear(N, h.x, h.y, 0), off = (q) => Math.hypot(q.x - x, (q.y - y) * 1.38), end = same && same.p === from.p && Math.hypot(same.x - h.x, same.y - h.y) < 14 && off(h) < off(own) + 14 ? h : own;   // (what is nearest may lie behind something: then the nearest you do get to)
  if (end === h) own = same; if (_grmClear(M, end)) return [end];
  // the shortest way over the squares, straight or across a corner; then only its corners
  const { nx, ny, part } = N, L = part.length, far = new Float32Array(L).fill(1e9), back = new Int32Array(L).fill(-1), s = from.j * nx + from.i, t = own.j * nx + own.i, open = new Set([s]); far[s] = 0;
  while (open.size) { let k = -1, bd = 1e9; for (const q of open) { const i = q % nx, d = far[q] + Math.hypot((i - own.i) * GRM_NAV.dx, ((q - i) / nx - own.j) * GRM_NAV.dy * 1.38); if (d < bd) { bd = d; k = q; } } if (k === t) break; open.delete(k); const i = k % nx, j = (k - i) / nx;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = i + a, r = j + b, m = r * nx + q; if (!a && !b || q < 0 || r < 0 || q >= nx || r >= ny || !part[m] || a && b && (!part[j * nx + q] || !part[r * nx + i])) continue; const d = far[k] + Math.hypot(a * GRM_NAV.dx, b * GRM_NAV.dy * 1.38); if (d < far[m] - .01) { far[m] = d; back[m] = k; open.add(m); } } }
  if (back[t] < 0 && t !== s) return [end]; const P = [end]; for (let k = t; k >= 0; k = back[k]) { const i = k % nx; P.unshift({ x: N.x0 + i * GRM_NAV.dx, y: N.y0 + (k - i) / nx * GRM_NAV.dy }); }
  const out = []; let at = { x: M.x, y: M.y }, i = 0; while (i < P.length) { let j = P.length - 1; while (j > i && !_grmClear(at, P[j])) j--; at = P[j]; out.push(at); i = j + 1; } return out;
}
function gardenRoomWayOn(M) {
  const W = M.way; if (!W) return; if (!W.length || !W.at || Math.hypot(M.x - W.at.x, M.y - W.at.y) > 3) { M.way = null; return; }   // (stopped, or led somewhere else in the meantime)
  const p = W.shift(); W.at = p; M.tx = p.x; M.ty = p.y; _grmSend(p.x, p.y);
}
/** The same way for somebody else in this room (its folk, 67b-city-4folk.js), from one place of its pixels to another. */
function gardenRoomWay(x0, y0, x1, y1) { return _grm.on && _grm.R ? _grmWayTo({ x: x0, y: y0 }, x1, y1) : [{ x: x1, y: y1 }]; }
const GRM_APART = 78;   // (elbow to elbow, with a hand's breadth between)
function _grmPlaces(sp) {
  const N = _grmNav(), h = _grmHold(sp.x, sp.y), at = _grmNavNear(N, h.x, h.y, 0), out = [{ x: h.x, y: h.y }]; if (!at) return out;
  const far = (a, x, y) => Math.hypot(a.x - x, (a.y - y) * 1.38), door = _grmDoorBy(h.x, h.y), folk = ((_grm.S && _grm.S.folk) || []).filter(f => !/lie|sleep/.test(f.pose)), Q = [];
  for (let j = 0; j < N.ny; j++) for (let i = 0; i < N.nx; i++) if (N.part[j * N.nx + i] === at.p) { const x = N.x0 + i * GRM_NAV.dx, y = N.y0 + j * GRM_NAV.dy, d = far(h, x, y); if (d < 420 && far(door, x, y) > 46 && folk.every(f => far(f, x, y) > 60)) Q.push({ x, y, d }); }
  Q.sort((a, b) => a.d - b.d || a.x - b.x || a.y - b.y); for (const q of Q) { if (out.length >= 8) break; if (out.every(o => far(o, q.x, q.y) >= GRM_APART)) out.push({ x: q.x, y: q.y }); }
  return out;
}
