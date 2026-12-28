/* ============================================================
   FLOORS PEOPLE WALK ON, IN THE GREAT STONE THINGS: the decks of bridges, the edge stones of quays, boardwalks and piers. Their snow is the street's: bare where feet and
   wheels go, soft along the parapet. The model says for each corner of such a floor how far across it lies; the shade does the rest (trodden, in 21-detail.js).
     spec.tread = (o) => (x, y, z) => null | [u, half, kind]    u: -1 one edge .. 1 the other (linear in x and z), half: half its width in units, kind:
         0 the edge of a quay (u = 1 is the brink, nobody walks there)   1 walked on, both edges quiet   2 a road, with wheels   3 a pavement (u = 1 is the wall)
     no tread given: the floors it declares (tops with a box or a ramp)
     V.treadBox(cx, cz, half along x, half along z, top (x, z), kind, across 'x' | 'z')        V.treadLine(P, from, to, up, kind)   along a line of rows [x, y, z], between two offsets out from it
     V.trodden(k, spec, o)       told by the cutter (53-mark-1stand.js), a breath now and then
   In srf: z = surface + 64 * (kind + 4 * half * 20), w = (u / 3 + .5) * 32000.
   ============================================================ */
{
const SITS = /bench|rim|counter|slab|hill/, NEAR = .085;
V.treadBox = (cx, cz, hx, hz, top, kind, across) => { const byX = across ? across === 'x' : hx < hz, w = byX ? hx : hz; return (x, y, z) => { if (Math.abs(x - cx) > hx + .12 || Math.abs(z - cz) > hz + .12) return null; const h = typeof top === 'function' ? top(x, z) : top; return h == null || Math.abs(y - h) > NEAR ? null : [(byX ? x - cx : z - cz) / w, w, kind]; }; };
V.treadLine = (P, from, to, up, kind) => (x, y, z) => { let best = 1e9, off = 0, h = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, t = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / l / l, 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t); if (d < best - 1e-5) { best = d; off = (-(x - a[0]) * dz + (z - a[2]) * dx) / l; h = lerp(a[1], b[1], t); } } const w = Math.abs(to - from) / 2, u = (off - (from + to) / 2) / (to - from) * 2; return Math.abs(u) > 1.2 || Math.abs(y - h - up) > NEAR ? null : [u, w, kind]; };
const declared = (spec, o) => { const L = []; for (const t of spec.tops || []) { if (SITS.test(t.name || '')) continue; const f = spec.two ? .5 : 1, high = (h) => spec.deck ? (x, z) => { const q = spec.deck(o, x * .985, z * .985); return q == null ? h : q; } : h; if (t.box) { const hx = t.box[2] * f, hz = t.box[3] * f; L.push(V.treadBox(t.box[0], t.box[1], hx, hz, high(t.h), /bridge/.test(spec.id || '') && Math.min(hx, hz) > 1.3 ? 2 : 1)); } else if (t.ramp && t.ramp.length > 1) { const a = t.ramp[0][0], b = t.ramp[t.ramp.length - 1][0]; L.push(V.treadBox((a + b) / 2, 0, (b - a) / 2, t.half, high(t.ramp[0][1]), t.half > 1.3 ? 2 : 1, 'z')); } } return L.length ? (x, y, z) => { for (const f of L) { const q = f(x, y, z); if (q) return q; } return null; } : null; };
V.trodden = function* (k, spec, o) {
  const S = k.S4, at = S && (spec.tread ? spec.tread(o) : declared(spec, o)); if (!at) return; const P = k.P, N = k.N, I = k.I, n = P.length / 3, Z = new Int16Array(n), W = new Int16Array(n), snow = V.SURF.snow; let t = performance.now(), any = 0; const rest = function* (i) { if (!(i & 1023) && performance.now() - t > 2.2) { yield; t = performance.now(); } };
  for (let i = 0; i < n; i++) { if (!(i & 1023)) yield* rest(i); if (N[i * 3 + 1] < .85 || S[i * 4 + 2] === snow) continue; const q = at(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (!q || q[1] < .3) continue; Z[i] = 1 + q[2] + 4 * clamp(Math.round(q[1] * 20), 1, 127); W[i] = Math.round((clamp(q[0], -1.45, 1.45) / 3 + .5) * 32000); any++; } if (!any) return;
  // a face is floor or it is not: a corner it shares with something else belongs to that
  for (let go = 0; go < 2; go++) for (let i = 0; i < I.length; i += 3) { if (!(i & 1023)) yield* rest(i); const a = I[i], b = I[i + 1], c = I[i + 2]; if ((Z[a] || Z[b] || Z[c]) && (Z[a] !== Z[b] || Z[b] !== Z[c])) Z[a] = Z[b] = Z[c] = 0; }
  for (let i = 0; i < n; i++) if (Z[i]) { S[i * 4 + 2] = (S[i * 4 + 2] || 0) + 64 * (Z[i] - 1); S[i * 4 + 3] = W[i]; }
};
}
