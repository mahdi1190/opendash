/* ============================================================
   WATER AND FISH IN MADE THINGS: fountains, basins, tubs and little ponds. By the KIND of the model, wherever the map or a player puts one.
     V.BASINS[kind] = { water: [[shape...]], fish: [...] }      give any model water and fish: one row, nothing else
        water rows   { r, sz } round (sz squashes it) or { w, d } straight sided; at: [x, y, z] the middle of the surface; floor: how high the bottom is; spout: true = it is always stirred
        fish         { n, len, who: 'koi' | 'gold', swim: radius of their round (default .68 of the water), in: which water row (0) }
     V.basinWater(rows)   the surface alone, as a mesh, for whoever wants it without fish
   The model itself must be open: an inner wall and a floor, no painted disc where the water goes.
   They come to whoever stands at the rim, mouths up, and to anything thrown in (V.gather, 77b-shoals.js). Everybody sees them in the same place.
   ============================================================ */
{
const F = V.fin, KL = F.KOI = [['#e2561f', '#efe6d6', '#1d1b1d', 'patches'], ['#e9e2d2', '#d8431c', '#1d1b1d', 'patches'], ['#e39a1c', '#f2cf72', '#c97f14', 'scales'], ['#23232a', '#c8561e', '#1d1b1d', 'patches'], ['#f0ead9', '#e8dcc0', '#d9c9a4', 'scales'], ['#dd4a1a', '#e8702a', '#c93d12', 'none'], ['#5f7f95', '#d88a4a', '#33434f', 'scales']].map(q => F.look(...q));
const GOLD = F.GOLD = [['#e8761c', '#f4b64a', '#e86a1a', 'scales'], ['#e2571c', '#f1e6d2', '#e2571c', 'patches'], ['#e9a02a', '#f6dc8a', '#e08a1e', 'none']].map(q => F.look(...q));
V.BASINS = {
  fountain: { water: [{ r: .605, at: [0, .272, 0], floor: .135, spout: true }], fish: { n: 4, len: .19, who: 'koi', swim: .42 } },
  'mini-pond': { water: [{ r: .75, sz: .77, at: [0, .047, 0], floor: .012 }], fish: { n: 4, len: .2, who: 'koi', swim: .4 } },
  'wishing-well': { water: [{ r: .43, at: [0, .3, 0], floor: .14 }], fish: { n: 2, len: .16, who: 'gold', swim: .24 } },
  'mark-fountain': { water: [{ r: 2.08, at: [0, .4, 0], floor: -.1, spout: true }], fish: { n: 11, len: .46, who: 'koi', swim: 1.5 } },
  'mark-koi-basin': { water: [{ w: 3, d: 1.6, at: [0, .34, 0], floor: -.35 }], fish: { n: 12, len: .44, who: 'koi', swim: 1.05 } },
};
let mat = null;
/* the same small waves as the open water, seen from close by: clear over the floor, a mirror towards the far rim, rings where it is stirred */
const water = () => mat || (mat = patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, color: '#ffffff' }), { key: 'basin', noSnow: true, noPick: true, noRim: true, vDecl: 'attribute vec3 aB; varying vec3 vB; varying vec2 vQ;', vBegin: 'vB = aB; vQ = position.xz;', fDecl: GLSL_WTEX + V.waterSky() + 'varying vec3 vB; varying vec2 vQ; uniform float uIce, uRain; float gBa;',
  fColor: `vec2 bp = vWp.xz; vec3 bw = texture2D(tWater, bp * .42 + uTime * vec2(.021, .013)).rga * 2. - 1., bz = texture2D(tWater, bp.yx * .61 - uTime * vec2(.017, .024)).rga * 2. - 1.; vec2 bs = (bw.xy + bz.yx) * (.16 + .5 * vB.z + .3 * uRain); float ra = length(vQ); bs += vB.z * normalize(vQ + 1e-4) * sin(ra * 34. - uTime * 6.5) * .22 * exp(-ra * 1.6);
    vec3 bn = normalize(vec3(-bs.x, 1., -bs.y)), be = normalize(cameraPosition - vWp); float bf = .02 + .98 * pow(1. - max(dot(be, bn), 0.), 5.), bd = vB.y / max(.25, be.y); float ab = 1. - exp(-bd * 1.35); vec3 br = reflect(-be, bn); br.y = abs(br.y);
    diffuseColor.rgb = mix(vec3(.10,.27,.25), vec3(.05,.16,.17), clamp(vB.y, 0., 1.)); float rim = smoothstep(.10, .0, vB.x) * .35; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.72,.68), rim); gBa = clamp(ab * .75 + rim * .5 + .07, 0., .9); float bi = smoothstep(.35, .8, uIce); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66,.75,.80), bi); gBa = mix(gBa, .5, bi); diffuseColor.a = gBa;`,
  fLight: `vec3 bsk = waterSky(br); float bk = clamp(bf * (1. - .7 * smoothstep(.35, .8, uIce)), 0., 1.); float bg = pow(max(dot(br, uSunDir), 0.), 240.) * 2.2 * (1. - uNight * .8); outgoingLight = mix(outgoingLight, bsk, bk) + uSunCol * bg; diffuseColor.a = clamp(diffuseColor.a + bk + bg, 0., 1.);` }));
function sheet(q) {
  const P = [], B = [], I = [], dep = q.at[1] - q.floor, stir = q.spout ? 1 : 0, v = (x, z, e) => { P.push(x, 0, z); B.push(e, dep, stir); }; if (q.w) { const nx = 12, nz = 8; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * q.w, z = (j / nz - .5) * q.d; v(x, z, Math.min(q.w / 2 - Math.abs(x), q.d / 2 - Math.abs(z))); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
  else { const N = 32, M = 5, sz = q.sz || 1; v(0, 0, q.r); for (let k = 1; k <= M; k++) for (let i = 0; i < N; i++) { const a = i / N * TAU, r = q.r * Math.sqrt(k / M); v(Math.cos(a) * r, Math.sin(a) * r * sz, (q.r - r) * sz); } for (let i = 0; i < N; i++) I.push(0, 1 + (i + 1) % N, 1 + i); for (let k = 1; k < M; k++) for (let i = 0; i < N; i++) { const a = 1 + (k - 1) * N + i, b = 1 + (k - 1) * N + (i + 1) % N, c = a + N, d = b + N; I.push(a, b, c, b, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 3)); g.setIndex(I); const m = new THREE.Mesh(g, water()); m.renderOrder = 2; m.receiveShadow = true; m.castShadow = false; return m;
}
V.basinWater = (rows) => { const g = new THREE.Group(); for (const q of rows) { const m = sheet(q); m.position.set(...q.at); g.add(m); } return g; };
/* ---------- the fish of one basin ---------- */
const O = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, len: 0, look: null, ph: 0, amp: 1, bend: 0, glow: null, seed: 0 }, p0 = new THREE.Vector3(), q0 = new THREE.Vector3(), turn = (d) => Math.atan2(Math.sin(d), Math.cos(d)); let budget = 0, stamp = -1;
function school(q, f) {
  const R = rng('basin'), L = []; for (let i = 0; i < f.n; i++) L.push({ a: i / f.n * TAU + R() * .7, r: .45 + R() * .6, sp: (.10 + R() * .10) * (i % 5 === 4 ? -1 : 1), s: .8 + R() * .4, sd: R(), dy: R(), x: null, z: 0, yaw: 0, ph: R() * 6, w: 0, nx: 0 }); const K = f.who === 'gold' ? GOLD : KL, dep = q.at[1] - q.floor, rx = q.w ? q.w / 2 : q.r, rz = q.w ? q.d / 2 : q.r * (q.sz || 1), sw = f.swim || rx * .68, ox = sw, oz = Math.min(sw, rz * .68);
  return (dt, t, n) => {
    const e = n.matrixWorld.elements, wx = e[12], wz = e[14], cam = S.camera.position, d = Math.hypot(cam.x - wx, cam.z - wz, cam.y - e[13]); if (d > 34 || V.underground) return; if (stamp !== V.frame) { stamp = V.frame; budget = 90; } if (budget < f.n) return; budget -= f.n;
    const clock = V.shoals.now(), sc = Math.hypot(e[0], e[2]) || 1, froze = U.uIce.value > .55; let hx = 0, hz = 0, near = 0, top = false; n.updateWorldMatrix(true, false);
    // whoever is at the rim, or whatever was thrown in
    let bd = rx * sc + 1.5; for (const h of V.shoals.gathers.values()) { const l = Math.hypot(h.x - wx, h.z - wz); if (l < rx * sc + .5) { near = 1; top = true; bd = -1; q0.set(h.x, e[13], h.z); } } if (bd > 0) for (const h of V.threats) { const l = Math.hypot(h.x - wx, h.z - wz); if (l < bd && h.v < 1.5 && Math.abs(h.y - e[13]) < 1.6) { bd = l; near = 1; top = h.still > .7; q0.set(h.x, e[13], h.z); } } if (near) { n.worldToLocal(q0); hx = q0.x; hz = q0.z; const k = Math.min(1, .78 / Math.max(1e-3, Math.hypot(hx / rx, hz / rz))); hx *= k; hz *= k; }
    for (const g of L) {
      const i = L.indexOf(g), a = g.a + clock * g.sp * (froze ? .25 : 1), wob = 1 + .16 * Math.sin(clock * .31 + g.sd * 20), px = Math.cos(a) * ox * g.r * wob, pz = Math.sin(a) * oz * g.r * wob; g.w += ((near ? 1 : 0) - g.w) * Math.min(1, dt * (near ? 1.1 + g.sd : .5)); const b = i * 2.4 + Math.sin(t * .5 + g.sd * 9) * .4, rr = f.len * (.5 + .34 * Math.sqrt(i)), w = sstep(0, 1, g.w); let x = lerp(px, hx + Math.cos(b) * rr, w), z = lerp(pz, hz + Math.sin(b) * rr, w); const o = Math.hypot(x / (rx - f.len * .4), z / (rz - f.len * .4)); if (q.w) { x = clamp(x, -rx + f.len * .4, rx - f.len * .4); z = clamp(z, -rz + f.len * .4, rz - f.len * .4); } else if (o > 1) { x /= o; z /= o; }
      if (g.x == null) { g.x = x; g.z = z; g.yaw = Math.atan2(-Math.cos(a) * g.sp, -Math.sin(a) * g.sp); } const k = 1 - Math.exp(-dt * 3), vx = (x - g.x) * k / Math.max(dt, .004), vz = (z - g.z) * k / Math.max(dt, .004), v = Math.hypot(vx, vz); g.x += vx * dt; g.z += vz * dt; let want = v > .03 ? Math.atan2(-vz, vx) : g.yaw; if (w > .6) want = Math.atan2(-(hz - g.z), hx - g.x); const st = turn(want - g.yaw) * (1 - Math.exp(-dt * 4)); g.yaw += st; g.ph += dt * (2.6 + v * 16 + w * 2); g.up = lerp(g.up || 0, w * (top ? 1 : .5), Math.min(1, dt * 2));
      const half = f.len * g.s * .12, lo = Math.min(dep - half, half + dep * .62 * g.dy + .02), under = lerp(Math.max(half * .7, lo), half * .55, g.up); p0.set(g.x, -under, g.z).applyMatrix4(n.matrixWorld); O.x = p0.x; O.y = p0.y; O.z = p0.z; O.yaw = g.yaw + Math.atan2(-e[2], e[0]); O.len = f.len * g.s * sc; O.look = K[i % K.length]; O.ph = g.ph; O.amp = .8; O.bend = clamp(-st / Math.max(dt, .004) * .12, -.5, .5); O.pitch = g.up * .5; O.roll = 0; O.seed = g.sd; F.put(f.who === 'gold' ? 'fancy' : 'koi', O);
      if (g.up > .75 && t > g.nx && !froze) { g.nx = t + 1.4 + g.sd * 4; V.mark('ring', { x: p0.x, z: p0.z, y: e[13] + .008, size: f.len * .28, grow: 2.1, life: .9, c: '#eef8fb', a: .5 }); }
    }
  };
}
/* the models get their water and fish as moving parts (built with the model, gone with it) */
V.parts.push({ name: 'basins', build() { mat = null; for (const id in V.BASINS) { const B = V.BASINS[id]; if (B.on) continue; B.on = 1; const old = V.PARTS[id]; V.PARTS[id] = (o) => (old ? old(o) : []).concat(B.water.map((q, i) => { const p = { mesh: sheet(q), at: q.at, frame() {} }; if (B.fish && (B.fish.in || 0) === i) p.frame = school(q, B.fish); return p; })); } } });
}
