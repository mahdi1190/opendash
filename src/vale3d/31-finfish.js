/* ============================================================
   EVERYTHING THAT SWIMS, drawn cheaply: a few bodies, each one instanced mesh, coloured and patterned fish by fish, tails beating on the graphics card.
     V.fin.put(body, o)     one fish for this picture (call it again every frame): o = { x, y, z, yaw, pitch, roll, len, look, ph (tail beat, radians), amp (how wide), bend (turning), glow }
                            nose along +x at yaw 0, the same as V.fish(). body: slim deep koi fancy long eel shark dolphin whale
     V.fin.look(a, b, c, pattern, glow)   colours (back and side, belly or second, fins or marks) made ready once; pattern: none stripe bars spots patches scales speckle belly waves glow
     V.fin.lookOf(id, variant)  the look and body of a fish of the catalogue: { body, look, scale } (body null: it has no swimming body here, use V.fish(id))
     V.fin.long(cm)         how long a fish of so many centimetres is drawn in the water
   Fish cast real shadows on the bed. Water laid over them (10b-water.js) does the rest.
   ============================================================ */
{
const PI = Math.PI, ROOM = 420, FN = V.fin = { bodies: {}, n: 0 };
/* [half height, half width, where it is deepest, tail spread, tail length, fork 0..1, back fin [from, to, height], side fin length, waves along the body, belly heavier] */
const BODY = {
  slim: [.098, .052, .36, .125, .17, .6, [.40, .56, .085], .11, 4.2, 1.05], deep: [.178, .060, .38, .165, .18, .55, [.34, .64, .10], .13, 3.6, 1.05], koi: [.112, .092, .34, .165, .25, .35, [.34, .66, .085], .19, 3.8, 1.1],
  fancy: [.185, .125, .36, .24, .34, .3, [.30, .62, .17], .2, 3.4, 1.15], long: [.076, .056, .46, .125, .14, .5, [.70, .84, .085], .08, 5.2, 1], eel: [.036, .032, .3, .034, .06, 0, [.35, .98, .03], .05, 9.5, 1],
  shark: [.095, .088, .34, .20, .2, .75, [.40, .53, .15], .22, 3.6, .9], dolphin: [.098, .088, .36, .17, .13, .4, [.46, .60, .12], .17, 2.4, 1.15], whale: [.105, .115, .30, .22, .15, .3, [.66, .76, .035], .19, 1.8, 1.25],
};
function bodyGeo(name) {
  const [H, W, at, ts, tl, fork, dor, pec, wave, belly] = BODY[name], big = name === 'whale' || name === 'dolphin', NS = big ? 16 : 9, NR = big ? 14 : 8, P = [], Nn = [], T = [], F = [], I = [], root = 1 - tl * .82, flat = big ? 1 : 0, v = (x, y, z, nx, ny, nz, a, b, f) => { P.push(x, y, z); Nn.push(nx, ny, nz); T.push(a, b); F.push(f); return P.length / 3 - 1; };
  const prof = (u) => { const q = u / root, k = q < at ? Math.sin(q / at * PI / 2) : Math.cos((q - at) / (1 - at) * PI / 2 * .9); return Math.pow(Math.max(0, k), q < at ? (name === 'whale' ? .42 : name === 'dolphin' ? .7 : .62) : 1.05); }, X = (u) => .5 - u;
  const lift = (u) => (name === 'dolphin' && u < .13 ? -.02 * (1 - u / .13) : 0), hh = (u) => Math.max(.012, H * prof(u)), ww = (u) => Math.max(.006, W * prof(u) * (big ? 1 : 1 - .35 * sstep(at * root, root, u)));
  for (let i = 0; i <= NS; i++) { const u = i / NS * root, h = i === 0 ? .004 : hh(u), w = i === 0 ? .004 : ww(u); for (let j = 0; j <= NR; j++) { const a = j / NR * TAU, c = Math.cos(a), s = Math.sin(a), y = c * h * (c < 0 ? belly : 1), z = s * w; const nl = Math.hypot(c / h, s / w); v(X(u), y + lift(u), z, (i < 2 ? .55 : -.05), c / h / nl, s / w / nl, u, j / NR < .5 ? j / NR * 2 : 2 - j / NR * 2, 0); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  // fins: thin sheets, two faces from one (the material shows both)
  const tri = (a, b, c) => I.push(a, b, c), sheet = (rows, f) => { const m = rows[0].length, o = P.length / 3; for (const r of rows) for (const q of r) v(q[0], q[1], q[2], 0, flat && f === 1 ? 1 : .35, flat && f === 1 ? .2 : .94, .5 - q[0], q[3], f); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = o + i * m + j, b = a + m; tri(a, b, a + 1); tri(a + 1, b, b + 1); } };
  if (name !== 'eel') { const x0 = X(root - .02), y0 = hh(root) * .9, R = []; for (let i = 0; i <= 2; i++) { const r = []; for (let j = 0; j <= 4; j++) { const q = j / 2 - 1, e = Math.abs(q), k = i / 2, y = q * lerp(y0, ts, Math.pow(k, .8)) * (name === 'shark' && q < 0 ? .62 : 1), x = x0 - k * tl * lerp(1 - fork * .7, 1, e * e); r.push(flat ? [x, .0, y, e] : [x, y, 0, e]); } R.push(r); } sheet(R, 1); }
  { const [a, b, h] = dor, R = []; for (let i = 0; i <= 1; i++) { const r = []; for (let j = 0; j <= 4; j++) { const k = j / 4, u = lerp(a, b, k) * root, sh = Math.sin(PI * Math.pow(k * .86 + .07, name === 'shark' || big ? 1.5 : .7)); r.push([X(u) - i * h * (big || name === 'shark' ? .75 : .45), hh(u) * .93 + i * h * sh, 0, i]); } R.push(r); } sheet(R, 1); if (name !== 'eel' && !big) sheet(R.map((r, i) => r.map((q, j) => { const u = lerp(.64, .84, j / 4) * root; return [X(u) - i * .04, -hh(u) * belly * .93 - i * h * .62 * Math.sin(PI * (.1 + j / 4 * .8)), 0, i]; })), 1); }
  for (const s of [-1, 1]) { const u = (name === 'koi' || name === 'fancy' ? .27 : .28) * root, y = -hh(u) * .35, z = ww(u) * .86, R = []; for (let i = 0; i <= 1; i++) { const r = []; for (let j = 0; j <= 2; j++) { const k = j / 2; r.push([X(u) - k * pec * .55 - i * pec * .42, y - i * pec * (big ? .35 : .22) , s * (z + i * pec * (.95 - k * .3)), i]); } R.push(r); } sheet(R, 2); }
  if (name === 'koi') for (const s of [-1, 1]) { const o = v(X(.03), -.02, s * .026, 0, 1, 0, .03, .9, 1); v(X(.035), -.026, s * .034, 0, 1, 0, .03, .9, 1); v(X(-.005), -.055, s * .055, 0, 1, 0, .03, .9, 1); tri(o, o + 1, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aFin', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I); g.userData = { wave, flat }; return g;
}
let mat = null;
/* the beat runs from the shoulders to the tail; a dolphin and a whale beat up and down */
const SWIM_V = (wave, flat) => `{ float k = uv.x, e = .035 + k * k * .24, w = sin(iB.w - k * ${wave.toFixed(2)}) * iC.w * e; ${flat ? 'transformed.y += w * .8;' : 'transformed.z += w + iD.x * k * k;'} if (aFin > 1.5) transformed.y += sin(iB.w * .5 + 1.) * uv.y * .03; }`;
const FISH_F = `
  { float u = vFu.x, v = vFu.y, pat = floor(iAv.w + .5), sd = vSeed; vec3 a = iAv.rgb, b = iBv.rgb, c3 = iCv.rgb, c = mix(a * .55, a, smoothstep(.02, .42, v)); bool whole = pat > 3.5 && pat < 4.5;
    if (!whole) c = mix(c, b, smoothstep(.56, .84, v)); vec2 q = vec2(u * 1.05 + sd * 3.7, v * .30 + sd * 9.1); float n = texture2D(tNoise, q).r;
    if (pat == 1.) c = mix(c, c3, smoothstep(.09, .04, abs(v - .50)) * step(.14, u)); else if (pat == 2.) c = mix(c, a * .28, smoothstep(.28, .42, sin(u * 34. + (n - .5) * 3.)) * smoothstep(.75, .5, v) * smoothstep(.16, .24, u)); else if (pat == 3.) c = mix(c, c3, smoothstep(.25, .29, texture2D(tNoise, vec2(u * 1.1, v * .26) + sd).a) * step(v, .66) * .85);
    else if (pat == 4.) { c = a; c = mix(c, b, smoothstep(.50, .54, texture2D(tNoise, vec2(u * .62 + sd * 5.3, v * .22 + sd * 2.9)).r)); if (sd > .55) c = mix(c, c3, smoothstep(.62, .655, texture2D(tNoise, vec2(u * .9 + sd * 11.3, v * .3 + sd * 7.7)).r)); c *= mix(.92, 1.05, v); }
    else if (pat == 6.) c = mix(c, c3, smoothstep(.59, .63, texture2D(tNoise, vec2(u * 1.1, v * .32) + sd).g) * .8 * step(v, .72)); else if (pat == 7.) c = mix(c, b, smoothstep(.40, .55, v)); else if (pat == 8.) c = mix(c, a * .22, smoothstep(.24, .38, sin(u * 44. + sin(v * 11.) * 1.5)) * smoothstep(.46, .32, v) * smoothstep(.14, .2, u));
    vec2 sq = vec2(u * 34., v * 9.); sq.x += floor(mod(sq.y, 2.)) * .5; float sc = length(fract(sq) - vec2(.3, .5)); if (vFin < .5) c *= 1. + (smoothstep(.62, .3, sc) - .5) * (pat == 5. ? .34 : .05) * smoothstep(.18, .26, u);
    if (vFin > .5) { c = mix(c3, b, .22 * (1. - vFu.y)); c *= .92 + .14 * smoothstep(.3, .7, abs(sin(vFu.y * 9. + u * 12.))); if (vFat > .5) c = a * .7; }
    else { c *= 1. - .26 * smoothstep(.014, .004, abs(u - .215 - (v - .5) * (v - .5) * .12)) * step(.16, v) * step(v, .86); vec2 ey = vec2((u - .095) * 1.6, (v - .36) * .19 * vDeep); float er = length(ey); c = mix(c, vec3(.86,.84,.76), smoothstep(.043, .038, er)); c = mix(c, vec3(.012,.012,.02), smoothstep(.031, .026, er)); c = mix(c, vec3(.95), smoothstep(.012, .008, length(ey - vec2(-.008, -.011)))); c = mix(c, a * .3, smoothstep(.022, .008, u) * step(.4, v)); }
    /* over a dark bed a fish has a pale back with a dark line round it, over bright sand a dark one with bright sides: what is wanted (vLift: + pale, - dark) is asked for by whoever puts it there */
    if (abs(vLift) > .01 && vFat < .5) { float L = dot(c, vec3(.30, .59, .11)), back = smoothstep(.62, .20, v); if (vLift > 0.) { float to = mix(.30, .46, smoothstep(.1, .5, v)); vec3 up = c * min(to / max(L, .02), 5.); up = mix(up, vec3(dot(up, vec3(.30, .59, .11))) * vec3(.96, 1., .94), .18); c = mix(c, max(c, up), vLift * (vFin > .5 ? .55 : 1.)); } else { c = mix(c, c * mix(1., .34, back), -vLift); c = mix(c, vec3(.74, .80, .80), -vLift * .6 * smoothstep(.42, .60, v)); } }
    diffuseColor.rgb = c; }`;
function build() {
  for (const name in BODY) {
    const g = bodyGeo(name), wave = g.userData.wave, flat = g.userData.flat; for (const k of ['iA', 'iB', 'iC', 'iD']) { const at = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); }
    const vD = 'attribute vec4 iA, iB, iC, iD; attribute float aFin; varying vec4 iAv, iBv, iCv; varying vec2 vFu; varying float vFin, vSeed, vGl, vFat, vDeep, vLift;\n';
    const m = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), { key: 'fin' + name, noSnow: true, rim: .5, vDecl: vD, vBegin: SWIM_V(wave, flat) + ` iAv = iA; iBv = iB; iCv = iC; vFu = uv; vFin = aFin; vSeed = iD.y; vGl = iD.z; vLift = iD.w; vFat = ${flat ? '1.' : '0.'}; vDeep = ${(BODY[name][0] / .1).toFixed(2)};`,
      fDecl: 'varying vec4 iAv, iBv, iCv; varying vec2 vFu; varying float vFin, vSeed, vGl, vFat, vDeep, vLift;\n', fColor: FISH_F, fLight: `{ vec3 N = normalize(vWn) * (gl_FrontFacing ? 1. : -1.), E = normalize(cameraPosition - vWp); float s = pow(max(dot(reflect(-uSunDir, N), E), 0.), 7.); outgoingLight += uSunCol * mix(vec3(1.), iAv.rgb * 1.6, .5) * s * ${flat ? '.35' : '.75'} * (1. - uNight * .55) + iAv.rgb * vGl * (.35 + 1.5 * uNight); }` });
    const me = new THREE.InstancedMesh(g, m, ROOM); me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); me.count = 0; me.visible = false; me.frustumCulled = false; me.castShadow = true; me.receiveShadow = true; me.renderOrder = 0; S.scene.add(me); FN.bodies[name] = { me, a: me.instanceMatrix.array, A: g.attributes.iA, B: g.attributes.iB, C: g.attributes.iC, D: g.attributes.iD, n: 0 };
  } mat = 1;
}
const PAT = { none: 0, stripe: 1, bars: 2, spots: 3, patches: 4, scales: 5, speckle: 6, belly: 7, waves: 8, dapple: 6, saddle: 2, band: 1, stars: 3, glow: 6, ghost: 6, sail: 0, net: 5, metal: 5, mask: 2 };
const _c = new THREE.Color(), rgb3 = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
/* nothing in the water is paper white: the brightest colour is brought down a little */
const calm = (q) => { const m = Math.max(q[0], q[1], q[2]), k = m > .78 ? .78 / m : 1; return q.map(v => Math.max(.012, v * k)); };
FN.look = (a, b, c, p, glow) => ({ a: calm(rgb3(a)), b: calm(rgb3(b || a)), c: calm(rgb3(c || b || a)), p: PAT[p] || 0, glow: glow || 0 });
/* a variant's colours over the kind's own */
const blend2 = (a, b, k) => '#' + _c.set(a).lerp(new THREE.Color(b), k).getHexString(), tinted = (l, W) => Object.assign({}, l, W.c ? { c: blend2(l.c, W.c, Math.max(.5, W.mix || .5)) } : 0, W.c2 ? { c2: blend2(l.c2 || l.c, W.c2, W.mix2 || .6) } : 0);
const BODY_OF = { slim: 'slim', round: 'deep', fancy: 'fancy', koi: 'koi', carp: 'koi', eel: 'eel', loach: 'eel', pike: 'long', needle: 'long', sturgeon: 'shark', paddle: 'shark', cat: 'koi', herring: 'slim', goby: 'slim', flat: 'deep', tall: 'deep', disc: 'deep', hump: 'deep', chunky: 'deep', torpedo: 'slim', shark: 'shark' }, LK = new Map();
FN.lookOf = (id, v) => { const key = v ? id + '|' + v : id; let q = LK.get(key); if (!q) { let l = null, W = null; try { const d = gardenFishDef(id); l = d && d.look; const g = v && gardenVariantDef(v); if (g && l) { W = g.look; l = tinted(l, W); } } catch (e) { l = l || null; } q = { body: l ? BODY_OF[l.s] || null : 'slim', look: l ? FN.look(l.c, l.c2, l.c3 || l.c2, l.p, /glow|ghost|stars/.test(l.p) || /^ghost-/.test(id) ? .5 : 0) : FN.look('#8aa4b4', '#e8e4d4', '#4a5a64', 'stripe'), s: l && l.s || '' }; if (W) { q.scale = W.scale || 1; if (W.water && (W.water.aura || W.water.spark)) q.look.glow = Math.max(q.look.glow, W.water.aura ? .55 : .15); } LK.set(key, q); } return q; };
FN.long = (cm) => clamp(.30 + Math.pow(Math.max(4, cm || 20), .62) * .066, .42, 2.3);
let stamp = -1;
FN.put = (body, o) => {
  const B = FN.bodies[body]; if (!B || !mat) return; if (stamp !== V.frame) { stamp = V.frame; FN.n = 0; for (const k in FN.bodies) { const q = FN.bodies[k]; q.n = 0; q.me.count = 0; q.me.visible = false; } } const i = B.n; if (i >= ROOM) return; B.n = B.me.count = i + 1; FN.n++;
  if (!i) { B.me.visible = true; B.me.instanceMatrix.needsUpdate = true; B.A.needsUpdate = B.B.needsUpdate = B.C.needsUpdate = B.D.needsUpdate = true; }
  const L = o.len, cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), p = o.pitch || 0, r = o.roll || 0, cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), m = B.a, k = i * 16;
  // nose, then up, then side: turn about up (yaw), tip the nose (pitch), lean (roll)
  const ax = cy * cp, ay = sp, az = -sy * cp, ux0 = -cy * sp, uy0 = cp, uz0 = sy * sp, zx = sy, zz = cy; m[k] = ax * L; m[k + 1] = ay * L; m[k + 2] = az * L; m[k + 4] = (ux0 * cr + zx * sr) * L; m[k + 5] = uy0 * cr * L; m[k + 6] = (uz0 * cr + zz * sr) * L; m[k + 8] = (zx * cr - ux0 * sr) * L; m[k + 9] = -uy0 * sr * L; m[k + 10] = (zz * cr - uz0 * sr) * L; m[k + 12] = o.x; m[k + 13] = o.y; m[k + 14] = o.z; m[k + 15] = 1;
  const l = o.look, j = i * 4, A = B.A.array, C = B.B.array, D = B.C.array, E = B.D.array; A[j] = l.a[0]; A[j + 1] = l.a[1]; A[j + 2] = l.a[2]; A[j + 3] = l.p; C[j] = l.b[0]; C[j + 1] = l.b[1]; C[j + 2] = l.b[2]; C[j + 3] = -(o.ph || 0); D[j] = l.c[0]; D[j + 1] = l.c[1]; D[j + 2] = l.c[2]; D[j + 3] = o.amp == null ? 1 : o.amp; E[j] = o.bend || 0; E[j + 1] = o.seed || 0; E[j + 2] = o.glow == null ? l.glow : o.glow; E[j + 3] = o.lift || 0;
};
V.parts.push({ name: 'finfish', build() { mat = null; stamp = -1; build(); }, frame() { if (stamp !== -1 && stamp !== V.frame) { stamp = V.frame; FN.n = 0; for (const k in FN.bodies) { const q = FN.bodies[k]; q.n = 0; q.me.count = 0; q.me.visible = false; } } } });
}
