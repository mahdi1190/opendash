/* ROCK: stones broken along their planes and lying in beds, one material with the ground's own rock (11-surfaces.js), moss, lichen and snow.
     V.stone(kit, w, h, d, o)   one stone, its foot at o.y: { x, y, z, rx, ry, rz, round 0..1, beds 0..1, det 2..9, cuts, c }     kit.skin = V.rockMat   the whole model is drawn as rock
     V.scree(kit, n, w, d, s, o)  a scatter of small ones      V.cragTop(x, y)  how high the ledges of a cliff come */
{
const TINT = ['#9a958b', '#8d8a85', '#a39b8d', '#86888a'];
const stone = V.stone = (k, w, h, d, o) => {
  o = o || {}; const R = k.R, round = o.round == null ? .5 : o.round, beds = o.beds || 0, g = new THREE.IcosahedronGeometry(1, o.det == null ? 6 : o.det), n = o.cuts == null ? 12 : o.cuts, q = R() * 90, P = lerp(7, 2.5, round), cuts = [];
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); const G = THREE.mergeVertices(g, 1e-4), p = G.getAttribute('position'), a0 = R() * TAU, tone = new Float32Array(p.count);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = a0 + i * 2.4 + (R() - .5) * .8, c = Math.sqrt(1 - y * y), up = y > .5; cuts.push([Math.cos(a) * c, y, Math.sin(a) * c, up && o.flat ? .99 : lerp(1.02, .74, round) + R() * .26]); }
  const nb = Math.max(2, Math.round(h / (o.bed || .24))), off = Array.from({ length: nb + 2 }, () => R());
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 / Math.pow(Math.pow(Math.abs(x), P) + Math.pow(Math.abs(y), P) + Math.pow(Math.abs(z), P), 1 / P); for (const c of cuts) { const t = x * c[0] + y * c[1] + z * c[2]; if (t > .05) r = Math.min(r, c[3] / t); }
    r *= 1 + (noise(x * 1.7 + y * 1.3 + q, z * 1.7 - y * 1.1 + q) - .5) * .16 + (noise(x * 4.3 + y * 3.1 + q, z * 4.3 - y * 3.7) - .5) * .07; x *= r; y *= r; z *= r; let t = 1;
    if (beds) { const l = (y * .5 + .5) * nb + (noise(x * 1.2 + q, z * 1.2) - .5) * .7 + .5, b = clamp(Math.floor(l), 0, nb), f = l - Math.floor(l), e = off[b] * .7 + .3 * (f > .82 || f < .1 ? 1 : 0), m = 1 - beds * .17 * e; x *= m; z *= m; t -= beds * .2 * e; }
    tone[i] = t * lerp(.62, 1, sstep(-.95, -.35, y)); p.setXYZ(i, x * w / 2, y * h / 2 + h / 2, z * d / 2);
  }
  G.computeVertexNormals(); const N = G.getAttribute('normal'), ix = G.index.array, m = ix.length, ps = new Float32Array(m * 3), ns = new Float32Array(m * 3), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), S = (j, v) => v.fromBufferAttribute(p, ix[j]);
  for (let j = 0; j < m; j += 3) { S(j, A); S(j + 1, B); S(j + 2, C); B.sub(A); C.sub(A); B.cross(C).normalize(); for (let e = 0; e < 3; e++) { const v = ix[j + e], u = (j + e) * 3; ps[u] = p.getX(v); ps[u + 1] = p.getY(v); ps[u + 2] = p.getZ(v); C.fromBufferAttribute(N, v).lerp(B, .10).normalize(); ns[u] = C.x; ns[u + 1] = C.y; ns[u + 2] = C.z; } }
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.BufferAttribute(ps, 3)); F.setAttribute('normal', new THREE.BufferAttribute(ns, 3)); const at = k.C.length; k.geo(F, o.c || TINT[Math.floor(R() * 4)], Object.assign({ vary: .05, shade: 0, surf: 'plain' }, o)); if (k.C.length - at === m * 3) for (let j = 0; j < m; j++) for (let e = 0; e < 3; e++) k.C[at + j * 3 + e] *= tone[ix[j]];
  return k;
};
V.scree = (k, n, w, d, s, o) => { const R = k.R; for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), r = Math.sqrt((i + .5) / n), q = s * (.45 + R() * .9) * (1.15 - r * .5); stone(k, q * 1.25, q * .72, q, Object.assign({ x: Math.cos(a) * r * w / 2, z: Math.sin(a) * r * d / 2, y: -q * .16, ry: R() * TAU, rz: (R() - .5) * .5, round: .25 + R() * .3, det: q > .3 ? 3 : 2, cuts: 9 }, o)); } return k; };
/** The rock itself, on every side of a thing: it goes on through the stone, wherever that lies. */
V.rockMat = () => mats.rock || (mats.rock = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'rock4', noRim: true, snow: .97, fDecl: GLSL_SHEETS + V.GLSL_GROUND + V.GLSL_HOLE + 'vec3 rkT;\n', fColor: V.HOLE_CUT + `
    { vec3 nn = normalize(vWn), an = pow(abs(nn), vec3(5.)); an /= an.x + an.y + an.z; const float K = 1.05; vec3 q = vWp * K, ex = dFdx(q), ey = dFdy(q); float m1 = n1(vWp.xz * .19 + .1), ly = q.y + (m1 - .5) * .8; vec4 a, b, r = vec4(0.); rkT = vec3(0.);
      if (an.x > .02) { lay(${GROUND.id.rock}, vec2(q.z + .7, ly), ex.zy, ey.zy, a, b); r += a * an.x; rkT += vec3(0., b.g, b.r) * an.x; }
      if (an.z > .02) { lay(${GROUND.id.rock}, vec2(q.x, ly), ex.xy, ey.xy, a, b); r += a * an.z; rkT += vec3(b.r, b.g, 0.) * an.z; }
      if (an.y > .02) { lay(${GROUND.id.rock}, q.xz * .83 + .3, ex.xz * .83, ey.xz * .83, a, b); r += a * an.y; rkT += vec3(b.r, 0., b.g) * an.y; }
      vec2 uv = mapUv(vWp.xz); float up = nn.y, g = n2(vWp.xz * .9 + vWp.y * .37), over = vWp.y - texture2D(tHeight, uv).r, band = n1(vec2(vWp.x * .02 + vWp.z * .02, vWp.y * .45)), high = smoothstep(uSnowLine.x - 7., uSnowLine.x + 2., vWp.y); vec4 mb = texture2D(tMaskB, uv);
      float bed = n1(vec2(vWp.x * .05 - vWp.z * .04 + m1 * .6, vWp.y * 2.6 + m1 * 1.5)), sm = smoothstep(.10, .0, abs(fract(vWp.y * 1.55 + m1 * 2.2 + (n1(vWp.xz * .5) - .5) * .5) - .5)) * (1. - abs(up)); vec3 c = mix(vec3(dot(r.rgb, vec3(.33))), r.rgb, .55); c = mix(vec3(.212, .2, .182), c, .36) * mix(vec3(.86, .85, .88), vec3(1.10, 1.05, .96), smoothstep(.3, .7, bed)) * (1. - .22 * sm) * vColor.rgb * 3.1 * mix(vec3(.84, .84, .88), vec3(1.12, 1.07, .98), smoothstep(.34, .66, band));
      { vec2 lp = (vWp.xz + vec2(vWp.y * .8, vWp.y * .57)) * 3.4, lc = floor(lp), lf = lp - lc - .5; vec3 lh = fract(sin(vec3(dot(lc, vec2(12.99, 78.23)), dot(lc, vec2(39.35, 11.14)), dot(lc, vec2(73.16, 52.24)))) * 43758.55); float lr = length(lf - (lh.xy - .5) * .5) + (g - .5) * .16, lz = .12 + .24 * lh.z, li = smoothstep(lz, lz - .06, lr) * step(.52, fract(lh.x * 7.3 + lh.y)) * smoothstep(.35, .62, n1(vWp.xz * .33 + vWp.y * .2)) * smoothstep(-.25, .3, up); vec3 lk = lh.z > .72 ? vec3(.42, .27, .06) : lh.z > .3 ? vec3(.37, .39, .32) : vec3(.27, .32, .24); c = mix(c, lk * (.84 + .3 * smoothstep(lz * .5, lz, lr)), li * .72); }
      float ms = smoothstep(.52, .86, up + (g - .5) * .9 + (.45 - r.a) * .5 + mb.r * .22 - high * .9) ; vec3 mc = mix(grassCol(vWp.xz, mb) * .8, vec3(.075, .082, .024), .45) * (.7 + .6 * g); c = mix(c, mc, ms * .88); rkT *= 1. - ms * .6;
      c *= mix(.55, 1., smoothstep(-.02, .32, over + (g - .5) * .1)); diffuseColor.rgb = c; }`, fNormal: 'normal = normalize(normal - mat3(viewMatrix) * (rkT - normalize(vWn) * dot(rkT, normalize(vWn))) * .58);' }));

/* ---------- ledges standing out of a cliff: [x, top, z, w, h, d] of each block; the front is +z (down the slope), the back is in the hill, the feet go well under the ground ---------- */
const CRAGS = [[[-.42, -.2, .02, .95, 1.05, .8], [.46, -.42, .1, .85, .95, .8], [.1, .05, -.3, .8, .8, .6]], [[0, -.3, .06, 1.5, 1.0, .85], [-.35, .1, -.24, .8, .7, .6], [.62, -.55, .2, .55, .75, .6]], [[-.5, -.45, .14, .7, .9, .7], [.2, -.12, .0, .95, 1.1, .8], [.72, -.35, .04, .5, .9, .65]], [[0, -.05, -.05, .8, 1.3, .75], [-.55, -.45, .08, .6, .85, .65], [.5, -.5, .14, .7, .8, .7]],
  [[-.1, -.38, .1, 1.9, .8, .8], [.35, -.02, -.2, 1.1, .7, .7], [-.7, -.6, .24, .6, .6, .6]], [[.05, .3, -.12, .7, 1.7, .7], [-.4, -.12, .02, .6, 1.2, .7], [.5, -.34, .12, .65, 1, .7], [.1, -.62, .32, .7, .6, .5]]];
const cragGeo = (v, det) => { const k = new Kit('crag' + v), R = k.R; CRAGS[v].forEach(([x, top, z, w, h, d], i) => stone(k, w * 1.12, h, d * 1.12, { x, y: top - h + .3, z, ry: (R() - .5) * .3, rz: (R() - .5) * .08, rx: -.05, round: .1, beds: .9, bed: .2, flat: 1, det: det || 8, cuts: 10, c: TINT[(v + i) % 4] })); return k.build(); };
const rockGeo = (v) => { const k = new Kit('rock' + v), R = k.R; stone(k, 1.05, .62, .88, { y: -.1, ry: R() * 6, rz: (R() - .5) * .3, round: .35 + .15 * (v % 3), beds: v % 2 ? .6 : 0, det: 5, c: TINT[v % 4] }); if (v % 2) { stone(k, .5, .36, .44, { x: .56, y: -.06, z: .2, round: .4, det: 3 }); stone(k, .3, .2, .26, { x: -.5, y: -.04, z: .34, round: .5, det: 2 }); } return k.build(); };
const screeGeo = (v) => V.scree(new Kit('scree' + v), 9, 1.5, 1.1, .3).build();
/* what the helpers beside the page may make ahead (09-work.js) */
V.shapes = [...CRAGS.map((_, v) => ['crag' + v, () => cragGeo(v)]), ...CRAGS.map((_, v) => ['cragfar' + v, () => cragGeo(v, 2)]), ...[0, 1, 2, 3].map(v => ['rock' + v, () => rockGeo(v)]), ...[0, 1].map(v => ['scree' + v, () => screeGeo(v)])];
const isRock = 'crag';
/** How high the ledges of a cliff come at x, y (map cells), or -Infinity: whoever climbs it goes over them (94-garden-zz-7leap.js). */
V.cragTop = (x, y) => {
  const z = y * ZS, i0 = Math.floor(x / TILE), j0 = Math.floor(y / TILE); let top = -Infinity; if (!tileGen.length) return top;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const t = tileOf(i, j); for (let v = 0; v < CRAGS.length; v++) for (const s of t[isRock + v] || []) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > 4 || V.clearings.length && V.cleared(s.x, s.z)) continue; const m = s.m, l = (dx * m[0] + dz * m[2]) / (m[0] * m[0] + m[2] * m[2]), n = (dx * m[8] + dz * m[10]) / (m[8] * m[8] + m[10] * m[10]); for (const [cx, up, cz, w, , d] of CRAGS[v]) if (Math.abs(l - cx) < w * .5 && Math.abs(n - cz) < d * .5) top = Math.max(top, m[13] + (up + .3) * m[5]); } }
  return top;
};
/** Everything of stone that lies about by itself: ledges in the steep sides, scree at their feet, boulders on the mountain. */
V.strewRock = (inMap) => {
  [0, 1, 2, 3].forEach(v => V.strew('rock' + v, [{ key: 'rock' + v, geo: () => rockGeo(v), mat: V.rockMat() }], { reach: 40, room: 320, cast: true })); CRAGS.forEach((_, v) => V.strew('crag' + v, [{ key: 'crag' + v, geo: () => cragGeo(v), mat: V.rockMat() }], { reach: 60, room: 360, cast: true, far: 20, low: [{ key: 'cragfar' + v, geo: () => cragGeo(v, 2), mat: V.rockMat() }] }));
  [0, 1].forEach(v => V.strew('scree' + v, [{ key: 'scree' + v, geo: () => screeGeo(v), mat: V.rockMat() }], { reach: 26, room: 260 }));
  const ways = gardenLinks().flatMap(l => l.a.layer === 0 || l.b.layer === 0 ? [[l.a.x, l.a.y, l.b.x, l.b.y]] : []), offWay = (x, y) => ways.every(([a, b, c, d]) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(a + u * t - x, b + v * t - y) > 1.7; }), foot = (x, y) => typeof _m6Sdf === 'function' ? _m6Sdf(_m6Data().sdf[0], x, y) : 1;
  const slope = (x, y) => { const gx = (V.height(x + .35, y) - V.height(x - .35, y)) / .7, gz = (V.height(x, y + .35) - V.height(x, y - .35)) / (.7 * ZS); return [gx, gz, Math.hypot(gx, gz)]; };
  V.strewer((x0, y0, R, put) => { const st = .7; for (let j = 0; j < TILE / st; j++) for (let i = 0; i < TILE / st; i++) { const a = R(), b = R(), c = R(), e = R(), x = x0 + (i + .2 + a * .6 + (j & 1) * .5) * st, y = y0 + (j + .2 + b * .6) * st; if (!inMap(x, y)) continue; const [gx, gz, g] = slope(x, y); if (g < .22 && V.height(x, y) < 22) continue; const ux = gx / (g || 1), uz = gz / (g || 1);
    if (g >= 1.05) { if (c > .86) continue; const drop = V.height(x + ux, y + uz / ZS) - V.height(x - ux, y - uz / ZS), s = clamp(drop / 3, .32, 1.05) * (.7 + e * .5);
      if (foot(x, y) > -.12 || foot(x - ux * s * .45, y - uz * s * .45 / ZS) > .02 || L.freshDist(x, y) < .9 + s * .5 || V.maskAt(x, y).way > .1 || V.busy(x, y, .5) || !offWay(x, y)) continue; put('crag' + ((a * 97 | 0) % CRAGS.length), x, y, { s, ry: Math.atan2(-ux, -uz) + (b - .5) * .5, sink: .12 * s, tint: .92 + c * .2 }); continue; }
    if (V.maskAt(x, y).way > .05 || L.freshDist(x, y) < .6 || V.busy(x, y, .4)) continue; const q = slope(x + ux * 1.7, y + uz * 1.7 / ZS)[2], top = V.height(x, y); if (q > 1.05 && c < .3) put('scree' + (a > .5 ? 1 : 0), x, y, { s: .6 + e * .7, ry: b * TAU, sink: .03, tint: .86 + e * .2 }); else if (top > 22 && c < .035 + .05 * sstep(24, 34, top)) put(e < .5 ? 'scree' + (a > .5 ? 1 : 0) : 'rock' + (a * 4 | 0), x, y, { s: .5 + b * .9, ry: a * 40, sink: .06, tint: .9 + e * .15 }); } });
};
}
