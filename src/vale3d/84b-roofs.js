/* ============================================================
   THE ROOFS OF THE CITY, for a pair of feet. Every house knows its own slopes (CT.roofAt, the very ones its tiles lie on), its chimneys, dormers and
   drainpipes, so all of them can be walked with nothing written down for any (94-garden-zz-7tops.js does the moving, on every screen alike).
     V.footing(x, y)          as before (84-tops.js), and now also { h, roof: how steep, gx, gz: which way is up } on a roof, { h, awn } on a shop's awning
     V.climbWays(x, z, r)     the drainpipes by a point (units): [{ x, z: at the wall, nx, nz: away from it, in: [x, z] on the roof over it, top, d }]
     V.roofsAbout(x, z, r)    the houses there (the city's own rows)       V.roofSpot(q, k)   a place on the ridge of q, k 0 to 1: { x, z, h }
   ============================================================ */
{
const CT = V.cityMake, near2 = (a, b, x, z) => (x - a) * (x - a) + (z - b) * (z - b);
/** What stands on q's roof, worked out once from the same numbers the builder uses (52-city-3house.js roofs()). */
function plan(q) {
  if (q.rf9) return q.rf9; const n = q.n, R = q.up, r = q.r, out = (e) => q.kind[e] !== 'party', G = R.map((a, e) => { const b = R[(e + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { x: a[0], z: a[1], ux, uz, nx: -uz, nz: ux, L }; }), at = (g, u, w) => [g.x + g.ux * u + g.nx * w, g.z + g.uz * u + g.nz * w], P = q.rf9 = { G, pipes: [], stacks: [], dorm: [], rim: [], tur: null }, corner = q.turret >= 0 ? q.turret === 1 ? 1 : 0 : -1;
  const pipe = (e, want) => { const s = CT.pipeSide(q, e, want, G[e].L); if (!s || !out(e) || corner === (s > 0 ? (e + 1) % n : e)) return; const g = G[e], u = s > 0 ? g.L - CT.PIPE : CT.PIPE, p = at(g, u, .06), i = at(g, clamp(u, .5, g.L - .5), -.55); P.pipes.push({ x: p[0], z: p[1], nx: g.nx, nz: g.nz, in: i, q }); }, stack = (e, u, w, k) => { const p = at(G[e], u, w); P.stacks.push([p[0], p[1], G[e].ux, G[e].uz, .17 + k * .13 + .12, .31]); }, parap = q.S.gable !== 'barge';
  if (n !== 4) { const c = R.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]); P.stacks.push([c[0], c[1], 1, 0, .68, .31]); return P; }
  const dorms = (e, max) => { const g = G[e], turr = corner >= 0 ? 1 : 0, a = turr && e === corner ? 1 : 0, hp = (s) => q.hip[s ? (e + 1) % 4 : (e + 3) % 4] ? q.half * .55 : .2, u0 = Math.max(a, hp(0)), u1 = g.L - Math.max(turr && (e + 1) % 4 === corner ? 1 : 0, hp(1)), w = u1 - u0, m = Math.min(max, Math.max(0, Math.floor(w / 1.35))); if (!m || e !== 0 && r(74 + e) < .3) return; for (let i = 0; i < m; i++) if (!CT.stackAt(q, e, u0 + w * (i + .5) / m, .84)) P.dorm.push([g, u0 + w * (i + .5) / m, .54, 1.5 / Math.max(.5, q.k)]); };
  if (q.rt === 'front') { for (const e of [1, 3]) { pipe(e, e === 1 ? 1 : -1); if (q.kind[e] === 'side') dorms(e, 2); } if (parap) { P.rim.push(G[0]); if (out(2)) P.rim.push(G[2]); } }
  else { pipe(0, r(69) < .5 ? 1 : -1); pipe(2, 1); dorms(0, 9); if (out(2)) dorms(2, 1); if (parap) for (const e of [1, 3]) if (!q.hip[e] && out(e)) P.rim.push(G[e]); }
  for (const [e, u, w, k] of CT.stacks(q)) stack(e, u, w, k);
  if (corner >= 0) { const p = R[corner], d = (s) => { const l = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1; return [(s[0] - p[0]) / l, (s[1] - p[1]) / l]; }, u = d(R[(corner + n - 1) % n]), v = d(R[(corner + 1) % n]); P.tur = [p[0] + (u[0] + v[0]) * .3, p[1] + (u[1] + v[1]) * .3]; } return P;
}
/** A place for feet on the roof there, or null: beside the houses, or where a chimney, a window or a gable's coping stands. */
function roofFoot(x, z) {
  const q = V.cityAt && V.cityAt(x, z); if (!q || !q.up) return null; const h = CT.roofAt(q, x, z); if (h == null) return null; const P = plan(q);
  for (const s of P.stacks) { const dx = x - s[0], dz = z - s[1]; if (Math.abs(dx * s[2] + dz * s[3]) < s[4] && Math.abs(dz * s[2] - dx * s[3]) < s[5]) return null; } for (const [g, u, w, d] of P.dorm) { const dx = x - g.x, dz = z - g.z, i = -(dx * g.nx + dz * g.nz); if (i < d && Math.abs(dx * g.ux + dz * g.uz - u) < w) return null; }
  for (const g of P.rim) if ((x - g.x) * g.nx + (z - g.z) * g.nz > -.3) return null; if (P.tur && near2(P.tur[0], P.tur[1], x, z) < 1) return null;
  const e = .09, a = CT.roofAt(q, x + e, z), b = CT.roofAt(q, x - e, z), c = CT.roofAt(q, x, z + e), d = CT.roofAt(q, x, z - e), gx = a == null || b == null ? ((a == null ? h : a) - (b == null ? h : b)) / e : (a - b) / e / 2, gz = c == null || d == null ? ((c == null ? h : c) - (d == null ? h : d)) / e : (c - d) / e / 2; return { h, thin: false, roof: Math.hypot(gx, gz), gx, gz, lot: q.id };
}
let AW = [], awAt = null, awT = -9; V.roofsAbout = (x, z, r) => { const L = []; if (V.camBoxes && V.cityHouse) V.camBoxes.about(x - r, z - r, x + r, z + r, B => { const q = B.lotId != null && V.cityHouse(B.lotId); if (q && q.up && !L.includes(q)) L.push(q); }); return L; };
/** The cloth over a shop's window: it bears you, for a moment. */
function awnFoot(x, z) { if (!awAt || Math.abs(awAt[0] - x) > 2.5 || Math.abs(awAt[1] - z) > 2.5 || V.t - awT > 2 || V.t < awT) { awAt = [x, z]; awT = V.t; AW = []; for (const q of V.roofsAbout(x, z, 5)) for (const c of q.awn || []) { c.bay = q.awn.bay; AW.push(c); } } for (const c of AW) if (V.camIn(c.P, x, z) && !(c.bay && c.bay.some(b => V.camIn(b, x, z)))) { const [a, b, , d] = c.P, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l, o = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1; return c.top + .2 + .42 * (1 - Math.min(1, w / o)); } return null; }
const foot0 = V.footing; V.footing = (x, y) => { const z = y * ZS, R = roofFoot(x, z); if (R) return R; const F = V.cityAt && V.cityAt(x, z) ? null : foot0(x, y), a = awnFoot(x, z); return a != null && (!F || F.h < a) ? { h: a, thin: false, awn: 1 } : F; };
V.climbWays = (x, z, r) => { const L = []; for (const q of V.roofsAbout(x, z, r + 1)) for (const p of plan(q).pipes) { const d = Math.sqrt(near2(p.x, p.z, x, z)); if (d > r) continue; const R = roofFoot(p.in[0], p.in[1]); if (R) L.push(Object.assign({ d, top: R.h }, p)); } return L.sort((a, b) => a.d - b.d); };
V.roofSpot = (q, k) => { const S9 = plan(q) && (q.slopes || (CT.roofAt(q, q.c[0], q.c[1]), q.slopes)); if (!S9 || !S9[0]) return null; const [, , a, b] = S9[0]; for (const t of [k, .5, .35, .65, .2, .8]) { const x = a[0] + (b[0] - a[0]) * (.12 + t * .76), z = a[2] + (b[2] - a[2]) * (.12 + t * .76), F = roofFoot(x, z); if (F) return { x, z, h: F.h }; } return null; };
}
