/* ============================================================
   UNDER THE CITY: rooms that were designed, not found (27 Dec 2026). assets/garden/under-v7.json (window.GardenUnder7) holds every room, door
   and way down as a plan in UNITS (x east, z south; 1 unit = 1.4 m), each complex hung on an ANCHOR so it can be put under the right building.
   This file turns that plan into the one truth both the feet and the picture (src/vale3d/71-under.js) use: outlines, passages, what stands
   where, and how high every floor is. It is pure sums: the same on every machine, with the 3D world or without it, so two friends always
   meet the same walls. tools/under-check.mjs runs it as it is and refuses a plan with an overlap, a blocked door or a buried piece.

     shift    [x, z]: the whole of it moved, when the map it lies under is moved
     anchors  { id: { x, z, y (the height of its lowest-numbered floor), turn (degrees, clockwise seen from above) } }
     rooms    { id, name, at (anchor), o [x, z], y (above the anchor), turn, h, wall, floor, ... and ONE outline:
                box [w, d] | round r | plan [[x, z] | ['arc', cx, cz, r, from, to], ...] clockwise | run [[x, z, y?], ...] with w (a passage; loop: 1 closes it)
                holes [outline points]: solid blocks standing in it    rock: 1  a natural place: its outline is worn round
                sets  [{ wall, from | to | mid, row: [kind | 'gap:.6' | { kind, ... }], gap } | { wall, at: [distances along it], kind, y }]   things on a wall, their backs to it, from the end it starts at (clockwise)
                stand [{ kind, at [x, z], turn, on: [...] }]            things out on the floor
                water [{ box | round | plan, at, level, bed, steps, tread, swim }]     lamps, key, air: for the picture }
     doors    { id, a (room), at [x, z] in a's own plan, b, to? [x, z] in b's, w, h, head }   a straight passage through the wall between, with steps if the floors differ
     ways     { id, kind, room, at, name, stair: { w, rise } | none, up [x, z]?, when, one }   to the ground: the upper end is the map's own link of that id, or `up` (from the anchor)
     gardenUnder()                 everything, worked out once           gardenUnderRoomAt(x, y)   the room or passage there (cells)
     gardenUnderIn(x, y)           how far inside the walls (under 0: not in any room); gardenUnderTop(x, y) the height of the floor
   ============================================================ */
const _un = { U: null, src: null };
const UN_G = 4, UN_LAP = .55, UN_STEP = 1.3;   // the lookup's square; how far a passage reaches into the rooms at its ends; a stair's length for each unit it rises
function _unRot(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]; }
/** An outline from the plan's own words: [[x, z], ...] clockwise as seen from above, and which wall each edge belongs to. */
function _unOutline(r) {
  let P = [], W = [];
  if (r.box) { const w = r.box[0] / 2, d = r.box[1] / 2; P = [[-w, -d], [w, -d], [w, d], [-w, d]]; W = [0, 1, 2, 3]; }
  else if (r.round) { const n = Math.max(16, Math.round(r.round * 7)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; P.push([Math.cos(a) * r.round, Math.sin(a) * r.round]); W.push(0); } }
  else if (r.plan) r.plan.forEach((p, i) => { if (p[0] !== 'arc') { P.push([p[0], p[1]]); W.push(i); return; } const [, cx, cz, R, a0, a1] = p, n = Math.max(4, Math.round(Math.abs(a1 - a0) / 180 * Math.PI * R / .42)); for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; P.push([cx + Math.cos(a) * R, cz + Math.sin(a) * R]); W.push(i); } });
  if (r.rock && !r.run) for (let k = 0; k < 2; k++) { const Q = [], V = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; Q.push([a[0] * .78 + b[0] * .22, a[1] * .78 + b[1] * .22], [a[0] * .22 + b[0] * .78, a[1] * .22 + b[1] * .78]); V.push(W[i], W[i]); }); P = Q; W = V; }
  return { P, W };
}
/** A passage's middle line with its corners taken round. */
function _unLine(L, loop, round) {
  if (L.length < 3) return L.map(p => p.slice()); const out = [], n = L.length;
  for (let i = 0; i < n; i++) { if (!loop && (!i || i === n - 1)) { out.push(L[i].slice()); continue; } const p = L[i], a = L[(i + n - 1) % n], b = L[(i + 1) % n], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(p[0] - b[0], p[1] - b[1]), t = Math.min(round, la * .48, lb * .48), A = [0, 1, 2].map(k => p[k] + (a[k] - p[k]) * t / la), B = [0, 1, 2].map(k => p[k] + (b[k] - p[k]) * t / lb), m = 6; for (let k = 0; k <= m; k++) { const u = k / m; out.push([0, 1, 2].map(q => A[q] * (1 - u) * (1 - u) + 2 * p[q] * u * (1 - u) + B[q] * u * u)); } }
  return out;
}
/** The two sides of a passage w wide along a line: an outline (a loop: the outer side, and the inner one as a hole). */
function _unSides(L, w, loop) {
  const n = L.length, l = [], r = []; for (let i = 0; i < n; i++) { const a = L[loop ? (i + n - 1) % n : Math.max(0, i - 1)], b = L[loop ? (i + 1) % n : Math.min(n - 1, i + 1)], p = L[i], d0 = [p[0] - a[0], p[1] - a[1]], d1 = [b[0] - p[0], b[1] - p[1]], n0 = Math.hypot(...d0) || 1, n1 = Math.hypot(...d1) || 1; let tx = d0[0] / n0 + d1[0] / n1, tz = d0[1] / n0 + d1[1] / n1; const q = Math.hypot(tx, tz) || 1; tx /= q; tz /= q; const k = Math.min(1.5, 1 / Math.max(.3, Math.abs(tx * (d1[0] / n1 || d0[0] / n0) + tz * (d1[1] / n1 || d0[1] / n0)))) * w / 2; l.push([p[0] + tz * k, p[1] - tx * k]); r.push([p[0] - tz * k, p[1] + tx * k]); }
  return { l, r };   // l: on your left as you walk it
}
function _unArea(P) { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
/** How far (x, z) is inside an outline (under 0: outside). */
function _unDeep(P, x, z) {
  let inn = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; const dx = b[0] - a[0], dz = b[1] - a[1], n = dx * dx + dz * dz; let t = n ? ((x - a[0]) * dx + (z - a[1]) * dz) / n : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const e = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (e < d) d = e; }
  d = Math.sqrt(d); return inn ? d : -d;
}
/** The nearest point of an outline's edge: { p, n (into the room), e (its edge), t, d }. */
function _unNear(P, x, z) { let o = null, bd = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], n = dx * dx + dz * dz; if (n < 1e-9) continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / n)), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(x - p[0], z - p[1]); if (d < bd - 1e-9) { bd = d; const l = Math.sqrt(n); o = { p, n: [-dz / l, dx / l], e: i, t, d }; } } return o; }
/** Where a straight line from p going u first meets an outline. */
function _unHit(L, p, u) { let best = 1e9; for (const P of L) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1], c = u[0] * ez - u[1] * ex; if (Math.abs(c) < 1e-9) continue; const t = ((a[0] - p[0]) * ez - (a[1] - p[1]) * ex) / c, s = ((a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0]) / c; if (t > .01 && t < best && s >= -1e-6 && s <= 1 + 1e-6) best = t; } return best < 1e9 ? best : null; }

/** Where the pillars of a room stand: the inner corners of its bays. */
function _unNodes(d, bays) { const o = []; for (let j = 1; j < bays[1]; j++) for (let i = 1; i < bays[0]; i++) o.push([(i / bays[0] - .5) * d.box[0], (j / bays[1] - .5) * d.box[1]]); return o; }
/** A thing's size on the floor: [x0, x1, z0, z1, height], measured from its model by tools/under-check.mjs --sizes. */
function _unSize(D, kind, o) { if (o && o.key && kind.startsWith('pier-')) { const w = (+(/w([\d.]+)/.exec(o.key) || [0, .5])[1]) / 2 + .04, h = +(/h([\d.]+)/.exec(o.key) || [0, 2.6])[1]; return [-w, w, -w, w, h]; } const z = (D.sizes || {})[o && o.key || kind]; return z || [-.4, .4, -.3, .3, .8]; }
/** The key a piece is measured and built by: its kind and whatever changes its shape. */
function gardenUnderKey(kind, o) { const q = []; for (const k of ['v', 'w', 'd', 'h', 'len', 'n']) if (o && o[k] != null) q.push(k + o[k]); return kind + (q.length ? '/' + q.join(',') : ''); }

function gardenUnderBuild(D, links) {
  const out = { D, rooms: [], by: new Map(), necks: [], ways: [], links: [], pieces: [], at: new Map(), faults: [] }, fault = (s) => out.faults.push(s), anchor = (id) => { const a = D.anchors[id]; if (!a) { fault('no anchor ' + id); return { x: 0, z: 0, y: 0, turn: 0 }; } const m = (typeof GARDEN_WORLD !== 'undefined' && GARDEN_WORLD.v >= 7 && D.shift7) || D.shift || [0, 0]; return { x: a.x + m[0], z: a.z + m[1], y: a.y, turn: a.turn }; };
  /* rooms */
  for (const d of D.rooms) {
    const A = anchor(d.at), ta = -(A.turn || 0) * Math.PI / 180, tr = -(d.turn || 0) * Math.PI / 180, o = d.o || [0, 0], W = (p) => { const q = _unRot(p, tr), w = _unRot([q[0] + o[0], q[1] + o[1]], ta); return [w[0] + A.x, w[1] + A.z]; };
    const R = { id: d.id, name: d.name || '', d, y: A.y + (d.y || 0), a: ta + tr, W, h: d.h || 2.6, rock: !!d.rock, holes: [], water: [], open: [], solids: [] }; let P, wall;
    if (d.run) { const L = d.run.map(p => { const w = W(p); return [w[0], w[1], (p[2] || 0) + R.y]; }); R.line = _unLine(L, d.loop, d.bend == null ? (d.rock ? 2.4 : 1.2) : d.bend); R.w = d.w; const S = _unSides(R.line, d.w, d.loop); if (d.loop) { const outer = Math.abs(_unArea(S.l)) > Math.abs(_unArea(S.r)) ? S.l : S.r; P = outer; R.holes.push(outer === S.l ? S.r : S.l); wall = P.map(() => 0); } else { P = S.l.concat(S.r.slice().reverse()); wall = P.map((_, i) => (i < S.l.length - 1 ? 0 : i === S.l.length - 1 ? 1 : i === P.length - 1 ? 3 : 2)); } }
    else { const q = _unOutline(d); P = q.P.map(W); wall = q.W; }
    if (_unArea(P) < 0) { P = P.slice().reverse(); const n = P.length; wall = wall.map((_, i) => wall[(2 * n - 2 - i) % n]); }
    R.poly = P; R.wall = wall; for (const h of d.holes || []) { const q = _unOutline(Array.isArray(h) ? { plan: h } : h), at = h.at || [0, 0]; R.holes.push(q.P.map(p => W([p[0] + at[0], p[1] + at[1]]))); } R.holes = R.holes.map(h => (_unArea(h) > 0 ? h.slice().reverse() : h));   // (a hole goes the other way round, so its wall too faces the room)
    for (const w of d.water || []) { const q = w.all ? { P: null } : _unOutline(d.rock && w.plan ? Object.assign({ rock: 1 }, w) : w), at = w.at || [0, 0], tw = -(w.turn || 0) * Math.PI / 180; const poly = w.all ? P : q.P.map(p => { const v = _unRot(p, tw); return W([v[0] + at[0], v[1] + at[1]]); }); R.water.push({ d: w, poly: _unArea(poly) < 0 ? poly.slice().reverse() : poly, y: R.y + w.level, bed: R.y + w.bed, steps: w.steps || 0, tread: w.tread || .32, swim: !!w.swim, wade: !!w.wade, isles: (w.isles || []).map(s => { const q2 = _unOutline(s), a2 = s.at || [0, 0], p2 = q2.P.map(p => W([p[0] + a2[0], p[1] + a2[1]])); return _unArea(p2) < 0 ? p2.reverse() : p2; }) }); }
    R.decks = (d.decks || []).map(k => { const c = W(k.at), a = ta + tr - (k.turn || 0) * Math.PI / 180; return { d: k, x: c[0], z: c[1], c: Math.cos(a), s: Math.sin(a), a, hx: k.box[0] / 2, hz: k.box[1] / 2, y: R.y + (k.y || 0) }; }); const xs = P.map(p => p[0]), zs = P.map(p => p[1]); R.x0 = Math.min(...xs); R.x1 = Math.max(...xs); R.z0 = Math.min(...zs); R.z1 = Math.max(...zs); R.c = d.run ? R.line[R.line.length >> 1].slice(0, 2) : W(d.mid || [0, 0]); out.rooms.push(R); out.by.set(d.id, R);
  }
  /* the height of a room's own floor */
  const roomTop = (R, x, z) => { if (!R.line) return R.y; let bd = 1e9, h = R.y; const L = R.line, n = L.length; for (let i = R.d.loop ? 0 : 1; i < n; i++) { const a = L[(i + n - 1) % n], b = L[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (d < bd) { bd = d; h = a[2] + (b[2] - a[2]) * t; } } return h; };
  out.roomTop = roomTop;
  /* passages through the walls, and stairs that go up into them */
  const spot = (R, at) => { const w = R.W(at); let o = _unNear(R.poly, w[0], w[1]); for (const h of R.holes) { const q = _unNear(h, w[0], w[1]); if (q && q.d < o.d) o = q; } return o; };
  const neck = (k) => { k.dir = [(k.q[0] - k.p[0]) / k.len, (k.q[1] - k.p[1]) / k.len]; k.side = [-k.dir[1], k.dir[0]]; const s = k.w / 2, e = UN_LAP, g = k.end ? 0 : e, c = (t, u) => [k.p[0] + k.dir[0] * t + k.side[0] * u, k.p[1] + k.dir[1] * t + k.side[1] * u]; k.at = c; k.poly = [c(-e, -s), c(k.len + g, -s), c(k.len + g, s), c(-e, s)]; k.x0 = Math.min(...k.poly.map(p => p[0])); k.x1 = Math.max(...k.poly.map(p => p[0])); k.z0 = Math.min(...k.poly.map(p => p[1])); k.z1 = Math.max(...k.poly.map(p => p[1])); out.necks.push(k); k.a.open.push(k); if (k.b) k.b.open.push(k); return k; };
  for (const d of D.doors || []) {
    const a = out.by.get(d.a), b = out.by.get(d.b); if (!a || !b) { fault(`door ${d.id}: no room ${a ? d.b : d.a}`); continue; }
    const A = spot(a, d.at), back = [-A.n[0], -A.n[1]]; let q; if (d.to) q = spot(b, d.to).p; else { const t = _unHit([b.poly, ...b.holes], A.p, back); if (t == null) { fault(`door ${d.id}: ${d.b} is not straight behind it`); continue; } q = [A.p[0] + back[0] * t, A.p[1] + back[1] * t]; }
    const len = Math.hypot(q[0] - A.p[0], q[1] - A.p[1]), k = neck({ id: d.id, d, a, b, p: A.p, q, len, w: d.w || 1.3, h: d.h || 2, ya: roomTop(a, A.p[0], A.p[1]), yb: roomTop(b, q[0], q[1]) }); k.steps = Math.abs(k.yb - k.ya) > .04 ? Math.max(1, Math.round(Math.abs(k.yb - k.ya) / .16)) : 0; k.run = Math.min(len, Math.abs(k.yb - k.ya) * UN_STEP); k.lead = d.lead == null ? (len - k.run) / 2 : d.lead;
    if (Math.abs(k.yb - k.ya) * UN_STEP > len + .02) fault(`door ${d.id}: ${Math.abs(k.yb - k.ya).toFixed(2)} up or down in only ${len.toFixed(2)}`);
  }
  const old = new Map((links || []).map(l => [l.id, l]));
  for (const d of D.ways || []) {
    const R = out.by.get(d.room); if (!R) { fault(`way ${d.id}: no room ${d.room}`); continue; } const o = old.get(d.id); let b, k = null;
    if (d.stair) { const A = spot(R, d.at), len = d.stair.len || d.stair.rise * UN_STEP + .9, y = roomTop(R, A.p[0], A.p[1]); k = neck({ id: d.id, d, a: R, b: null, end: 1, p: A.p, q: [A.p[0] - A.n[0] * len, A.p[1] - A.n[1] * len], len, w: d.stair.w || 1.2, h: d.stair.h || 2.1, ya: y, yb: y + d.stair.rise, steps: Math.max(1, Math.round(d.stair.rise / .16)), run: d.stair.rise * UN_STEP, lead: .2 }); b = k.at(len - .42, 0); } else b = R.W(d.at);
    const W1 = { id: d.id, d, room: R, neck: k, b }; out.ways.push(W1); let a = o && o.a ? { x: o.a.x, z: o.a.y * .8 } : null; if (!a && d.up) { const A = anchor(R.d.at), w = _unRot(d.up, -(A.turn || 0) * Math.PI / 180); a = { x: w[0] + A.x, z: w[1] + A.z }; } if (!a) continue;   // (nothing above it on this map: the way is there to see, and shut)
    W1.a = a; out.links.push({ id: d.id, kind: d.kind || o && o.kind, name: d.name || o && o.name || '', a: { layer: 0, x: a.x, y: a.z / .8 }, b: { layer: 1, x: b[0], y: b[1] / .8 }, ...(d.when || o && o.when ? { when: d.when || o.when } : {}), ...(d.one || o && o.one ? { one: d.one || o.one } : {}), ...(k ? { walk: 1 } : {}), ...(d.ask ? { ask: 1 } : {}), under: R.id });
  }
  /* what stands in them */
  const box = (x, z, a, S, h0, id, round) => { const c = Math.cos(a), s = Math.sin(a), mx = (S[0] + S[1]) / 2, mz = (S[2] + S[3]) / 2, hx = (S[1] - S[0]) / 2, hz = (S[3] - S[2]) / 2; return { x: x + mx * c + mz * s, z: z - mx * s + mz * c, hx, hz, c, s, round: !!round, h: S[4], y: h0, id, kind: id }; };
  const put = (R, o, x, z, a, extra) => {
    const key = gardenUnderKey(o.kind, o), S = _unSize(D, o.kind, { key }), y = (extra && extra.y != null ? extra.y : roomTop(R, x, z)) + (o.y || 0), p = Object.assign({ kind: o.kind, key, o, room: R, x, z, a, y, S, box: box(x, z, a, S, y, o.kind, o.round), id: o.id || R.id + ':' + R.solids.length + ':' + o.kind }, extra); out.pieces.push(p); if (!p.on && S[4] > .07) R.solids.push(p);
    for (const c of o.on || []) { const q = Array.isArray(c) ? { kind: c[0], x: c[1], z: c[2], y: c[3], turn: c[4] } : c, r = _unRot([q.x || 0, q.z || 0], a); put(R, Object.assign({}, q, { y: 0, on: q.on }), x + r[0], z + r[1], a - (q.turn || 0) * Math.PI / 180, { y: y + (q.y == null ? S[4] : q.y), on: p, wall: p.wall }); } return p;
  };
  for (const R of out.rooms) {
    const d = R.d; for (const s of d.sets || []) {
      const E = R.poly.map((p, i) => i).filter(i => R.wall[i] === s.wall), run = []; let L = 0; for (const i of E) { const a = R.poly[i], b = R.poly[(i + 1) % R.poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > .01) { run.push({ a, b, l, s: L }); L += l; } }
      if (!run.length) { fault(`${d.id}: no wall ${s.wall}`); continue; } const at = (u) => { let g = run[0]; for (const r of run) if (u >= r.s - 1e-6) g = r; const t = (u - g.s) / g.l; return { x: g.a[0] + (g.b[0] - g.a[0]) * t, z: g.a[1] + (g.b[1] - g.a[1]) * t, n: [-(g.b[1] - g.a[1]) / g.l, (g.b[0] - g.a[0]) / g.l] }; };
      if (s.at) { s.at.forEach((u, i) => { const w = at(u < 0 ? L + u : u), S = _unSize(D, s.kind, { key: gardenUnderKey(s.kind, s.vary ? Object.assign({}, s, { v: i }) : s) }), a = Math.atan2(w.n[0], w.n[1]), off = (s.in ? -s.in : .01) - S[2] + (s.out || 0); put(R, Object.assign({}, s, { at: null }, s.vary ? { v: i } : null, { id: s.id ? s.id + i : undefined, n1: i }), w.x + w.n[0] * off, w.z + w.n[1] * off, a, { wall: { n: w.n, p: [w.x, w.z], i: s.wall }, inwall: s.in || 0 }); }); continue; }
      const row = s.row.map(q => (typeof q === 'string' ? q.startsWith('gap:') ? { gap: +q.slice(4) } : { kind: q } : q)), wide = row.map(q => { if (q.gap != null) return q.gap; const S = _unSize(D, q.kind, { key: gardenUnderKey(q.kind, q) }); return S[1] - S[0]; }), g = s.gap == null ? .04 : s.gap; let need = -g; row.forEach((q, i) => { need += wide[i] + (q.gap != null ? 0 : g); });
      let u = s.mid != null ? s.mid * L - need / 2 : s.to != null && s.from == null ? s.to - need : s.from || 0; if (s.to != null && s.from != null && need > s.to - s.from + .01) fault(`${d.id}: the row on wall ${s.wall} is ${need.toFixed(2)} long, ${(s.to - s.from).toFixed(2)} was meant`); if (u + need > L + .01 || u < -.01) fault(`${d.id}: the row on wall ${s.wall} runs past its end (${u.toFixed(2)} to ${(u + need).toFixed(2)} of ${L.toFixed(2)})`);
      row.forEach((q, i) => { if (q.gap != null) { u += q.gap; return; } const S = _unSize(D, q.kind, { key: gardenUnderKey(q.kind, q) }), w = at(u + wide[i] / 2), a = Math.atan2(w.n[0], w.n[1]), off = (q.in ? -q.in : .015) - S[2] + (q.out || 0), mx = (S[0] + S[1]) / 2, c = Math.cos(a), sn = Math.sin(a); put(R, q, w.x + w.n[0] * off - mx * c, w.z + w.n[1] * off + mx * sn, a, { wall: { n: w.n, p: [w.x, w.z], i: s.wall }, inwall: q.in || 0 }); u += wide[i] + g; });
    }
    for (const s of d.stand || []) { const w = R.W(s.at); put(R, s, w[0], w[1], R.a - (s.turn || 0) * Math.PI / 180); }
    const G = d.piers; if (G) for (const [x, z] of G.at || _unNodes(d, G.bays)) { const w = R.W([x, z]); put(R, { kind: G.kind, h: G.h == null ? undefined : G.h, w: G.w, round: G.round, pier: 1 }, w[0], w[1], R.a); }
  }
  /* the lookup */
  const add = (x0, x1, z0, z1, s) => { for (let j = Math.floor(z0 / UN_G); j <= Math.floor(z1 / UN_G); j++) for (let i = Math.floor(x0 / UN_G); i <= Math.floor(x1 / UN_G); i++) { const k = j * 512 + i; (out.at.get(k) || out.at.set(k, []).get(k)).push(s); } };
  for (const R of out.rooms) add(R.x0 - 1.2, R.x1 + 1.2, R.z0 - 1.2, R.z1 + 1.2, R); for (const k of out.necks) add(k.x0 - 1.2, k.x1 + 1.2, k.z0 - 1.2, k.z1 + 1.2, k); return out;
}
/** How high a passage's floor is, t along it from its first room. */
function _unNeckTop(k, t) { if (!k.steps) return k.ya + (k.yb - k.ya) * Math.max(0, Math.min(1, t / k.len)); const u = Math.max(0, Math.min(1, (t - k.lead) / (k.run || 1))); return k.ya + (k.yb - k.ya) * u; }
/** Everything under the city, worked out once. */
/** What stands above a way the map has no thing for: way.door { kind, turn } lies beside the map's own list (gardenMore6), and so is drawn like everything there. */
function gardenUnderDoors() { const T = gardenIslandData().things, U = gardenUnder(), out = []; if (!T || !T.rows || !U) return out; for (const w of U.ways) { const d = w.d.door, K = d && T.kind[d.kind]; if (!K || !w.a || T.rows.some(r => r[5] === w.id)) continue; const y = -(d.turn || 0) * Math.PI / 180, b = d.back == null ? 1.5 : d.back; out.push({ id: w.id, map: GARDEN_WORLD.map, art: d.kind, x: +(w.a.x - Math.sin(y) * b).toFixed(2), y: +((w.a.z - Math.cos(y) * b) / .8).toFixed(2), turn: d.turn || 0, name: w.d.name || '', foot: K.foot, h: K.h, body: K.body }); }
  for (const w of U.ways) { const o = out.find(r => r.id === w.id), r = o || T.rows.find(r => r[5] === w.id), kind = r && (o ? o.art : T.kinds[r[0]]); if (!r || !/^(crypt-steps|grand-stair)$/.test(kind)) continue; const f = T.kind[kind].foot, t = .16; [[f[0], f[0] + t, f[2], f[3]], [f[1] - t, f[1], f[2], f[3]], [f[0], f[1], f[2], f[2] + t]].forEach((foot, i) => out.push({ id: w.id + '-wall' + i, map: GARDEN_WORLD.map, art: 'way-wall', x: o ? o.x : r[1], y: o ? o.y : r[2], turn: o ? o.turn : r[3] || 0, foot, h: .6, body: 'box' })); }   // (its three walls: one walks in by the front)
  return out; }
function gardenUnder() { let D = null; try { D = window.GardenUnder7 || null; } catch (e) { D = null; } if (!D || !D.rooms) return null; if (_un.U && _un.src === D) return _un.U; _un.src = D; let L = []; try { L = gardenIslandData().links; } catch (e) { L = []; } _un.U = gardenUnderBuild(D, L); if (_un.U.faults.length) console.warn('[under]', _un.U.faults.slice(0, 5).join('; ')); return _un.U; }
const _unHere = { d: -9, h: 0, s: null };
/** At (x, z), in units: how far inside, how high the floor is, and which room or passage. null: solid ground. */
function gardenRoomsAt(x, z) {
  const Q = _un.U || gardenUnder(); if (!Q) return null; const l = Q.at.get(Math.floor(z / UN_G) * 512 + Math.floor(x / UN_G)); if (!l) return null; let d = -9, h = 0, s = null;
  for (const q of l) {
    if (x < q.x0 - 1.2 || x > q.x1 + 1.2 || z < q.z0 - 1.2 || z > q.z1 + 1.2) continue; let e, t;
    if (q.poly && q.p) { const dx = x - q.p[0], dz = z - q.p[1], a = dx * q.dir[0] + dz * q.dir[1], b = Math.abs(dx * q.side[0] + dz * q.side[1]); e = Math.min(q.w / 2 - b, a + UN_LAP, q.len + (q.end ? 0 : UN_LAP) - a); if (e <= d) continue; t = _unNeckTop(q, a); }
    else { e = _unDeep(q.poly, x, z); for (const o of q.holes) if (e > d) e = Math.min(e, -_unDeep(o, x, z)); let w = null, dk = null; if (e > 0) for (const o of q.water) { const i = _unWet(o, x, z); if (o.wade || i < -1) continue; const k = q.decks.length ? _unDeck(q, x, z) : null; if (k && k[1] > 0) { w = null; dk = k[0]; break; } if (!o.swim) e = Math.min(e, Math.max(-i, k ? k[1] : -9)); else if (i > 0) w = [o, i]; } if (e <= d) continue; t = q.d.run ? Q.roomTop(q, x, z) : q.y; if (w) t = _unBed(q, w[0], w[1], t); else if (dk) t = dk.y; }
    d = e; h = t; s = q;
  }
  if (!s) return null; _unHere.d = d; _unHere.h = h; _unHere.s = s; return _unHere;
}
/** How far (x, z) is out over a room's water, its islands taken off; and the deck there, if any: [deck, how far in from its edge]. */
function _unWet(o, x, z) { let i = _unDeep(o.poly, x, z); for (const s of o.isles) i = Math.min(i, -_unDeep(s, x, z)); return i; }
function _unDeck(R, x, z) { let b = null; for (const k of R.decks) { const dx = x - k.x, dz = z - k.z, i = Math.min(k.hx - Math.abs(dx * k.c - dz * k.s), k.hz - Math.abs(dx * k.s + dz * k.c)); if (i > -.6 && (!b || i > b[1])) b = [k, i]; } return b; }
/** The bed of a pool, i in from its edge: steps down all round, then its floor. */
function _unBed(R, w, i, top) { if (!w.steps) return w.bed; const n = Math.floor(i / w.tread) + 1; return n > w.steps ? w.bed : top + (w.bed - top) * n / (w.steps + 1); }
/** A room's water at (x, z), if there is any: { y, bed, swim, i (how far in from its edge), w }. */
function gardenUnderWater(x, y) { const z = y * .8, q = gardenRoomsAt(x, z), Q = _un.U; if (!Q) return null; const R = q && q.s && !q.s.p ? q.s : null; for (const r of R ? [R] : Q.at.get(Math.floor(z / UN_G) * 512 + Math.floor(x / UN_G)) || []) for (const w of r.water || []) { const i = _unWet(w, x, z); if (i > 0) return { y: w.y, bed: w.bed, swim: w.swim, i, w, room: r }; } return null; }
function gardenUnderIn(x, y) { const q = gardenRoomsAt(x, y * .8); return q ? q.d : -1; }
function gardenUnderTop(x, y) { const q = gardenRoomsAt(x, y * .8); return q && q.d > -.9 ? q.h : null; }
/** The room (or the passage) at a cell; near: the closest one within a step when it is in a wall. */
function gardenUnderRoomAt(x, y, near) { const q = gardenRoomsAt(x, y * .8); return q && q.d > (near ? -1.2 : 0) ? q.s : null; }
