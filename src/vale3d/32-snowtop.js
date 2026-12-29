/* ---------- snow that lies on things: a soft cushion on every flat top of a model, whatever it is ----------
   V.snowTop(kit) looks at a finished kit from above, finds what the snow can lie on and lays one low skin just under it. In that skin glow is below nought: by so much each corner
   rises when the snow has come (GLOW_B in 20-kit.js), so in summer it is hidden in the wood and costs a few hundred corners at the most.
   k.snow(points, width, h) does the same by hand along something too narrow to be found: a rail, a wire, the top of a post (one point). on = [a, b] of a thing that runs: only an end that is 1 is an end. */
{
  const ST_C = '#e4ebf7', put = (k, P, N, I, G) => { const at = k.P.length / 3, m = k.m; k.m = new THREE.Matrix4(); Kit.prototype.raw.call(k, P, N, I, ST_C, { vary: 0, shade: 0, surf: 'plain', plain: 1 }); k.m = m; for (let i = 0; i < G.length; i++) k.G[at + i] = G[i]; };
  Kit.prototype.snow = function (pts, w, h, on) {
    h = h || .04; const P = [], N = [], I = [], G = [], v = new THREE.Vector3(), q = pts.map(p => { v.set(p[0], p[1], p[2]).applyMatrix4(this.m); return [v.x, v.y, v.z]; }); if (typeof this.raw !== 'function') return this;
    if (q.length < 2) { const [x, y, z] = q[0], n = 9; P.push(x, y - .02, z); N.push(0, 1, 0); G.push(-.02 - h); for (const [r, e, up] of [[.62, .8, .8], [1, .02, .35]]) for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); P.push(x + c * w * r / 2, y - .02, z + s * w * r / 2); N.push(c * (1 - up), up, s * (1 - up)); G.push(-.02 - h * e); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + n + i, 1 + j, 1 + n + j, 1 + n + i); } }
    else { const n = q.length; for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l, e = i === 0 || i === n - 1 ? on && on[i ? 1 : 0] !== 1 ? .95 : .25 : .72 + .5 * noise(q[i][0] * 5 + 3, q[i][2] * 5 + q[i][1] * 9); for (const [u, t, up] of [[-1, .02, .4], [-.55, .78, .85], [0, 1, 1], [.55, .78, .85], [1, .02, .4]]) { P.push(q[i][0] + sx * u * w / 2, q[i][1] - .02 - (Math.abs(u) > .9 ? .006 : 0), q[i][2] + sz * u * w / 2); N.push(sx * u * (1 - up * .6), up, sz * u * (1 - up * .6)); G.push(-.02 - h * t * e); } } for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } }
    put(this, P, N, I, G); return this;
  };
  const NO = /rug|mat$|path|pond|pool|fountain|fire|brazier|carpet|flat|puddle|tile|bridge|deck/;
  const SPOTS = [[.5, .5, 0], [0, .5, .5], [.5, 0, .5], [.34, .33, .33], [.67, .17, .16], [.16, .67, .17], [.17, .16, .67]];   // (where a triangle of the skin is held against what lies under it)
  V.snowTop = (k, id) => {
    if (!k || !k.P.length || k.snowed || NO.test(id || '')) return k; k.snowed = 1; const P = k.P, G = k.G, I = k.I; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.length; i += 3) { if (P[i] < x0) x0 = P[i]; if (P[i] > x1) x1 = P[i]; if (P[i + 2] < z0) z0 = P[i + 2]; if (P[i + 2] > z1) z1 = P[i + 2]; }
    const W = x1 - x0, D = z1 - z0; if (!(W > .08) || !(D > .04) || W > 9 || D > 9) return k;
    const c = clamp(Math.sqrt(W * D / 420), .036, .2), f = c / 3, nx = Math.ceil(W / f) + 1, nz = Math.ceil(D / f) + 1, H = new Float32Array(nx * nz).fill(-9), U1 = new Float32Array(nx * nz);
    for (let t = 0; t < I.length; t += 3) {   // the highest thing over every point, and how level it is there
      const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, ax = P[a], az = P[a + 2], bx = P[b] - ax, bz = P[b + 2] - az, dx = P[d] - ax, dz = P[d + 2] - az, ar = bx * dz - bz * dx; if (Math.abs(ar) < 1e-7) continue;
      const by = P[b + 1] - P[a + 1], dy = P[d + 1] - P[a + 1], gl = G[I[t]], nl = Math.hypot(by * dz - bz * dy, ar, bx * dy - by * dx) || 1, up = gl > .04 || gl < 0 ? 0 : Math.abs(ar) / nl;
      const i0 = Math.max(0, Math.ceil((ax + Math.min(0, bx, dx) - x0) / f)), i1 = Math.min(nx - 1, Math.floor((ax + Math.max(0, bx, dx) - x0) / f)), j0 = Math.max(0, Math.ceil((az + Math.min(0, bz, dz) - z0) / f)), j1 = Math.min(nz - 1, Math.floor((az + Math.max(0, bz, dz) - z0) / f));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const px = x0 + i * f - ax, pz = z0 + j * f - az, u = (px * dz - pz * dx) / ar, v = (bx * pz - bz * px) / ar; if (u < -1e-4 || v < -1e-4 || u + v > 1.0002) continue; const y = P[a + 1] + u * by + v * dy, q = j * nx + i; if (y > H[q]) { H[q] = y; U1[q] = up; } }
    }
    const ok = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && U1[j * nx + i] > .72 && H[j * nx + i] > .13, near = (i, j, h, s) => ok(i, j) && Math.abs(H[j * nx + i] - h) < f * s * 1.1 + .008;
    const cx = Math.floor((nx - 1) / 3) + 1, cz = Math.floor((nz - 1) / 3) + 1, id2 = new Int32Array(cx * cz).fill(-1), oP = [], oN = [], oI = [], oG = [], hh = []; const at = (i, j) => [Math.min(nx - 1, i * 3 + 1), Math.min(nz - 1, j * 3 + 1)];
    const RING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) {
      let [a, b] = at(i, j); if (!ok(a, b)) continue; const h = H[b * nx + a]; let free = 3, ox = 0, oz = 0; for (let r = 1; r <= 3; r++) for (const [u, v] of RING) if (!near(a + u * r, b + v * r, h, r)) { if (free === 3) free = r - 1; if (r <= free + 1) { ox += u; oz += v; } }
      const ol = Math.hypot(ox, oz), rim = free < 3; let nxx = 0, nzz = 0, y = h; if (rim && ol > .01) { ox /= ol; oz /= ol; nxx = ox; nzz = oz; let s = 0; while (s < 3) { const A = Math.round(a + ox * (s + 1)), B = Math.round(b + oz * (s + 1)); if (!near(A, B, y, 1.5)) break; y = H[B * nx + A]; s++; } a += ox * s; b += oz * s; }
      id2[j * cx + i] = oP.length / 3; const g = rim ? (ol < .01 ? .5 : 0) : 1; hh.push(g); oP.push(x0 + a * f, y - .022, z0 + b * f); oN.push(nxx * .75, rim ? .75 : 1, nzz * .75); oG.push(g);
    }
    if (oG.length < 6) return k; const top = clamp(c * .9, .045, .085); let full = 0;
    for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) { const q = id2[j * cx + i]; if (q < 0 || oG[q] < 1) continue; let edge = 0; for (const [u, v] of RING) { const e = i + u < 0 || j + v < 0 || i + u >= cx || j + v >= cz ? -1 : id2[(j + v) * cx + i + u]; if (e < 0 || hh[e] < 1) edge++; } full++; oG[q] = edge ? .8 : 1; oN[q * 3 + 1] = 1; }
    if (full < 2) return k; for (let q = 0; q < oG.length; q++) oG[q] = -.022 - (oG[q] ? top * oG[q] * (.8 + .45 * noise(oP[q * 3] * 4.3 + 7, oP[q * 3 + 2] * 4.3)) : .002);
    const tri = (a, b, d) => { if (a < 0 || b < 0 || d < 0) return; const s = c * 1.5 + .02; if (Math.abs(oP[a * 3 + 1] - oP[b * 3 + 1]) > s || Math.abs(oP[b * 3 + 1] - oP[d * 3 + 1]) > s || Math.abs(oP[a * 3 + 1] - oP[d * 3 + 1]) > s) return; oI.push(a, b, d); };
    for (let j = 0; j < cz - 1; j++) for (let i = 0; i < cx - 1; i++) { const a = id2[j * cx + i], b = id2[j * cx + i + 1], d = id2[(j + 1) * cx + i], e = id2[(j + 1) * cx + i + 1]; if (a < 0 || e < 0) { tri(a, d, b); tri(b, d, e); } else { tri(a, d, e); tri(a, e, b); } }
    /* a hollow roof, a round pot: the straight sides of the skin would come out of it all summer. There it lies lower, and rises by so much more. */
    const low = new Float32Array(oG.length); for (let t = 0; t < oI.length; t += 3) { const T = [oI[t], oI[t + 1], oI[t + 2]]; let o = 0; for (const w of SPOTS) { let x = 0, y = 0, z = 0; for (let e = 0; e < 3; e++) { x += w[e] * oP[T[e] * 3]; y += w[e] * oP[T[e] * 3 + 1]; z += w[e] * oP[T[e] * 3 + 2]; } const h = H[Math.round((z - z0) / f) * nx + Math.round((x - x0) / f)]; if (h > -9) o = Math.max(o, y + .012 - h); } if (o > 0) for (const q of T) low[q] = Math.max(low[q], Math.min(o, .16)); }
    for (let q = 0; q < low.length; q++) { oP[q * 3 + 1] -= low[q]; oG[q] -= low[q]; }
    if (oI.length) put(k, oP, oN, oI, oG); return k;
  };
}
