/* ============================================================
   THE ROSE IN THE CROSSING: a small flagged square that a street goes straight through has nothing in its middle, and must not have: carts and people cross it.
   So its middle is laid, not furnished: a compass rose of four stones let into the flags, true to north. Placed by 53x-mark2-9lay.js from the plan: floor 'flags', a street through it, no spot on it, level ground.
   ============================================================ */
{
  const MK = V.MK, HP = Math.PI / 2, PALE = '#c3b8a4', DARK = '#55575e', WARM = '#a9805c', GREY = '#8b8880', BR = '#b98d3a', ST = { surf: 'stone', edge: 0, ao: 0 };
  const ring = (k, a, b, y, c, n) => k.turn([[a, y - .02], [b, y - .02], [b, y], [a, y]], c, { seg: n, ...ST });
  const kite = (k, r, w, y, c, a) => k.group({ ry: a }, () => { k.slab([[0, .12], [w, r * .3], [0, r]], .012, c[0], { rx: -HP, y, bevel: 0, ...ST }); k.slab([[0, .12], [0, r], [-w, r * .3]], .012, c[1], { rx: -HP, y, bevel: 0, ...ST }); });
  MK.mark2('mark-cross-rose', { foot: [-1.4, 1.4, -1.4, 1.4], h: .1, far: false, cell: .2, ao: 0, opts: (o) => o || {}, key: (o) => (o.sx || 0).toFixed(3) + '/' + (o.sz || 0).toFixed(3), solids: [], tops: [], cam: () => [], build: [function* rose(k, o) {
    const l = k.lod, n = l ? 20 : 40; k.group({ rx: -Math.atan(o.sz || 0), rz: Math.atan(o.sx || 0) }, () => {   // it lies as the street lies
    ring(k, 0, 1.12, .010, DARK, n); ring(k, 1.12, 1.30, .014, PALE, n); if (l > 1) return; k.turn([[1.29, -.06], [1.44, -.06], [1.37, .013], [1.29, .013]], WARM, { seg: n, ...ST }); ring(k, .60, .66, .013, GREY, n);
    for (let i = 0; i < 4; i++) kite(k, .84, .15, .017, [GREY, WARM], i * HP + HP / 2); for (let i = 0; i < 4; i++) kite(k, 1.08, .19, .024, [PALE, WARM], i * HP);
    k.turn([[0, .02], [.09, .02], [.085, .034], [0, .038]], BR, { seg: l ? 8 : 16, surf: 'brass' }); if (l) return;
    for (const [c, a] of [['N', 0], ['W', 1], ['S', 2], ['E', 3]]) k.group({ ry: a * HP }, () => MK.letters(k, c, .13, '#4a3f33', { y: .0155, z: -1.21, rx: -HP })); for (let i = 0; i < 16; i++) if (i % 4) k.cyl(.016, .016, .006, BR, { x: Math.sin(i * HP / 4) * 1.21, z: Math.cos(i * HP / 4) * 1.21, y: .012, seg: 6, surf: 'brass' });
    });
  }] });
  /* The edge of the same square: where dark flags meet another street's stones, one row of pale flat stones ends them properly. o.L: [[x, y, z, turn, tilt, length], ...] from its middle. */
  MK.mark2('mark-cross-edge', { foot: [-1, 1, -1, 1], h: .1, far: false, cell: .4, ao: 0, opts: (o) => o || {}, key: (o) => o.id || '', solids: [], tops: [], cam: () => [], build: [function* edge(k, o) {
    let i = 0; for (const [x, y, z, a, t, l] of o.L || []) { k.group({ x, y, z, ry: a, rz: t }, () => k.box(l - .015, .05, .3, [PALE, '#b9ae9a', '#cabfac'][i * 7 % 3], { y: -.034, r: 0, surf: 'stone' })); if (++i % 24 === 0) yield; }
  }] });
  /** The stones of that edge for the place p, round the point (cx, h0, cy). */
  V.crossEdge = (p, H, cx, h0, cy) => { const L = [], P = p.poly, mx = P.reduce((q, r) => q + r[0], 0) / P.length, my = P.reduce((q, r) => q + r[1], 0) / P.length; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / .62)); let nx = -dz / l, nz = dx / l; if ((mx - a[0]) * nx + (my - a[1]) * ZS * nz < 0) { nx = -nx; nz = -nz; } for (let q = 0; q < n; q++) { const at = (t) => [a[0] + dx * t + nx * .13, a[1] * ZS + dz * t + nz * .13], u = at(q / n), v = at((q + 1) / n), hu = H(u[0], u[1] / ZS), hv = H(v[0], v[1] / ZS); if (!Number.isFinite(hu + hv)) continue; L.push([(u[0] + v[0]) / 2 - cx, (hu + hv) / 2 + .012 - h0, (u[1] + v[1]) / 2 - cy * ZS, Math.atan2(-dz, dx), Math.atan2(hv - hu, l / n), l / n]); } } return L; };
  /** Where a rose belongs, from the plan C: [{ id, x, y, h }]. */
  V.crossings = (C, H) => {
    const out = [], inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    for (const p of C.places || []) { if (p.floor !== 'flags') continue; const xs = p.poly.map(q => q[0]), ys = p.poly.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; if (x1 - x0 > 9 || (y1 - y0) * ZS > 12) continue;
      if ((C.spots || []).some(s => !/busker|gathering/.test(s.kind) && inP(p.poly, s.at[0], s.at[1])) || (C.marks || []).some(m => inP(p.poly, m.at[0], m.at[1]))) continue; let best = null, bd = 2.6;
      for (const s of C.streets || []) for (let i = 0; i + 1 < s.line.length; i++) { const a = s.line[i], b = s.line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((cx - a[0]) * dx + (cy - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = a[0] + dx * t, y = a[1] + dy * t, d = Math.hypot(x - cx, (y - cy) * ZS); if (d < bd && inP(p.poly, x, y)) { bd = d; best = [x, y]; } } if (!best) continue;
      const R = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [best[0] + Math.cos(i * HP / 2) * 1.36, best[1] + Math.sin(i * HP / 2) * 1.36 / ZS]); if (!R.every(q => inP(p.poly, q[0], q[1]))) continue; const hs = R.map(q => H ? H(q[0], q[1]) : p.h), h = hs.reduce((a, b) => a + b) / 8, sx = (hs[0] - hs[4]) / 2.72, sz = (hs[2] - hs[6]) / 2.72; let off = 0; hs.forEach((v, i) => { off = Math.max(off, Math.abs(v - h - sx * Math.cos(i * HP / 2) * 1.36 - sz * Math.sin(i * HP / 2) * 1.36)); }); if (!(off < .02) || Math.abs(sx) + Math.abs(sz) > .2) continue; out.push({ id: p.id, p, x: best[0], y: best[1], h: h + off + .03, sx, sz }); }
    return out;
  };
}
