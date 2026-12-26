/* ============================================================
   WHAT TWO GARDENERS BUILD: the shared bridge, lighthouse and statue, at every stage (0 staked out, 5 finished).
   The game says what stands where (94-garden-zz-1project.js: a world sprite with S.pj = {id, stage, turn}); here it is drawn as a model
   and, when it has grown while you are near, seen being built (V.raise).
     V.model('pj-bridge' | 'pj-lighthouse' | 'pj-statue', o.stage)     V.syncProjects(sprites)
   ============================================================ */
{
const WOOD = ['#8a6a48', '#7a5c3d', '#96754f', '#6d5136'], ROCK = ['#a39c8c', '#948d7e', '#b1a999', '#878072'], LIME = ['#e6dfca', '#ddd5be', '#ece6d3'], RED = ['#a63a2c', '#98332a', '#b1463a'], IRN = '#3a3a3c', BRS = '#b8863a', TAU2 = Math.PI * 2;
const jt = (k, a) => (k.R() - .5) * 2 * a, one = (k, l) => l[k.R() * l.length | 0];
const stake = (k, x, z, h) => { k.brick(.05, h, .05, '#c9a676', { x, y: -.05, z, rz: jt(k, .07), rx: jt(k, .06) }); k.brick(.06, .07, .06, '#a8392e', { x, y: h - .12, z }); };
const string = (k, a, b, h) => k.tube([[a[0], h, a[1]], [(a[0] + b[0]) / 2, h - .05, (a[1] + b[1]) / 2], [b[0], h, b[1]]], .008, '#e4d8b8', { seg: 4 });
/* what a site has lying about: planks, dressed stone, a barrow nobody has brought back, two mugs */
function yard(k, x, z) {
  k.group({ x, z, ry: .4 }, () => {
    for (let i = 0; i < 7; i++) k.box(1.1 + jt(k, .1), .05, .16, one(k, WOOD), { x: jt(k, .05), y: Math.floor(i / 3) * .055, z: (i % 3) * .18, ry: jt(k, .04), r: .008 });
    for (let i = 0; i < 6; i++) k.box(.24, .17, .2, one(k, ROCK), { x: 1.0 + (i % 3) * .26, y: Math.floor(i / 3) * .175, z: .1 + jt(k, .02), ry: jt(k, .1), r: .025 });
    for (const [q, c] of [[.12, '#3f6b80'], [.28, '#a8392e']]) k.cyl(.035, .03, .07, c, { x: q, y: .16, z: .12, seg: 9 });
  });
}
/* a bridge that leaves the bank and goes out over the water: +z is out. Each stage is one more span. */
V.model('pj-bridge', (k, o) => {
  const st = o.stage || 0, L = 1.75, W = 1.5, D = 2.6, rise = (z) => .34 + .3 * Math.sin(Math.min(1, z / (L * 3)) * Math.PI * .5);
  if (!st) { for (const s of [-1, 1]) { stake(k, s * .8, 0, .7); stake(k, s * .8, 1.1, .62); string(k, [s * .8, 0], [s * .8, 1.1], .56); } string(k, [-.8, 0], [.8, 0], .56); k.sign(.52, .3, '#d8c49a', { x: -.2, y: .3, z: -.1 }); yard(k, 1.5, -.5); return; }
  const piers = Math.min(st + 1, 4), spans = Math.min(st - 1, 3), P = (i) => i * L + .15;
  for (let i = 0; i < piers; i++) { const z = P(i), top = rise(z) - .12; for (let r = 0, y = i ? -D : -.5; y < top - .02; r++) { const h = Math.min(.24, top - y), w = W * .82 - (y + D) / (D + 1) * .1; for (let q = 0; q < 4; q++) k.box(w / 4 * .97, h * .96, .5 + jt(k, .02), one(k, ROCK), { x: (q - 1.5) * w / 4, y, z: z + (r % 2 ? .015 : -.015), r: .03 }); y += h; }
    if (i) for (const s of [-1, 1]) k.box(.3, D + top - .1, .3, ROCK[3], { x: s * W * .41, y: -D, z, ry: Math.PI / 4, r: .03 }); k.box(W * .92, .1, .62, ROCK[2], { y: top - .02, z, r: .03 }); }
  if (spans > 0) { const z1 = P(spans) + .3; for (const s of [-1, 0, 1]) { const p = []; for (let i = 0; i <= 12; i++) { const z = -.35 + (z1 + .35) * i / 12; p.push([s * W * .36, rise(z) - .04, z]); } k.tube(p, .075, WOOD[3], { seg: 6 }); }
    const n = Math.round((z1 + .35) / .19); for (let i = 0; i < n; i++) { const z = -.35 + (i + .5) * .19; if (st < 4 && i > n - 4 && i % 2) continue; k.box(W + jt(k, .05), .055, .17, i % 11 === 6 ? '#b89468' : one(k, WOOD), { y: rise(z) + .03, z, rx: -Math.atan((rise(z + .05) - rise(z - .05)) / .1), ry: jt(k, .018), r: .01 }); } }
  if (st >= 4) for (const s of [-1, 1]) { const tops = []; for (let i = 0; i <= 6; i++) { const z = -.2 + i * (P(3) + .3) / 6, y = rise(z); k.box(.09, .72, .09, WOOD[i % 4], { x: s * (W / 2 - .05), y, z, rz: s * -.03 + jt(k, .02), r: .015 }); tops.push([s * (W / 2 - .05) + s * .02, y + .7, z]); } k.tube(tops, .042, WOOD[2], { seg: 6 }); k.tube(tops.map(p => [p[0], p[1] - .32, p[2]]), .026, WOOD[0], { seg: 5 }); }
  if (st >= 5) { for (const s of [-1, 1]) for (const z of [-.2, P(3) + .1]) { const y = rise(z); k.lantern({ x: s * (W / 2 - .05), y: y + .72, z, s: .9 }); }
    // two sets of initials nobody will read, and a bench for one and a half at the end of it
    k.group({ y: rise(P(3)) + .06, z: P(3) + .12 }, () => { k.box(.78, .05, .24, WOOD[2], { y: .26, r: .012 }); for (const x of [-.3, .3]) k.box(.07, .26, .2, WOOD[3], { x, r: .01 }); }); k.box(.3, .1, .015, BRS, { x: W / 2 - .02, y: rise(1.6) + .44, z: 1.6, ry: Math.PI / 2, r: .004 }); }
  else yard(k, 1.5, -.7);
});
/* the friends' lighthouse: courses of stone as high as the work has got, scaffold round the rest */
V.model('pj-lighthouse', (k, o) => {
  const st = o.stage || 0, H = [0, 1.25, 2.6, 4.1, 4.1, 4.1][st], R = (y) => .86 - .4 * Math.pow(y / 4.1, .85), ch = .2;
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU2; k.lump(.24 + k.R() * .1, one(k, ROCK), { x: Math.sin(a) * 1.05, z: Math.cos(a) * 1.05, y: .02, det: 1, lump: .3, flat: .3 }); }
  if (!st) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU2, b = (i + 1) / 6 * TAU2; stake(k, Math.sin(a) * .8, Math.cos(a) * .8, .6); string(k, [Math.sin(a) * .8, Math.cos(a) * .8], [Math.sin(b) * .8, Math.cos(b) * .8], .5); } yard(k, 1.5, .5); return; }
  for (let y = 0, r = 0; y < H - .01; y += ch, r++) { const rr = R(y), n = Math.max(12, Math.round(rr * 22)), red = Math.floor(y / .8) % 2, last = st < 3 && y + ch * 2 > H; for (let i = 0; i < n; i++) { const a = (i + (r % 2) / 2) / n * TAU2; if (last && k.R() < .4 || y < .82 && Math.cos(a) > .93) continue; k.group({ ry: a }, () => k.box(TAU2 * rr / n * .97, ch * .96, .15, one(k, red ? RED : LIME), { y, z: rr - .08, r: .02, vary: .07 })); } }
  k.group({ z: .8 }, () => { if (st >= 2) { for (let i = 0; i < 4; i++) k.box(.105, .78, .05, '#33505e', { x: -.165 + i * .11, y: .04, r: .008 }); k.ball(.025, BRS, { x: .12, y: .42, z: .04, seg: 7, rows: 5 }); } for (const s of [-1, 1]) k.box(.1, .86, .14, ROCK[2], { x: s * .27, r: .02 }); k.box(.66, .12, .16, ROCK[2], { y: .84, r: .02 }); k.box(.62, .07, .3, ROCK[0], { y: -.02, z: .12, r: .02 }); });
  if (st >= 3) for (const [y, a] of [[1.55, .2], [2.6, -.25], [3.45, .3]]) k.group({ ry: a }, () => { const z = R(y) + .005; k.box(.26, .36, .05, ROCK[2], { y, z, r: .015 }); k.box(.16, .25, .04, '#ffd98a', { y: y + .055, z: z + .018, glow: st >= 5 ? .8 : .1, r: .006 }); });
  if (st >= 4) { k.turn([[0, 0], [.46, 0], [.78, .22], [.78, .28], [0, .28]], ROCK[2], { y: 4.06, seg: 20 }); const T = 4.34; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU2; k.brick(.025, .36, .025, IRN, { x: Math.sin(a) * .72, z: Math.cos(a) * .72, y: T }); } for (const y of [.2, .36]) { const p = []; for (let i = 0; i <= 24; i++) p.push([Math.sin(i / 24 * TAU2) * .72, T + y, Math.cos(i / 24 * TAU2) * .72]); k.tube(p, .014, IRN, { seg: 4 }); } }
  if (st >= 5) { const T = 4.34; k.cyl(.4, .4, .16, RED[0], { y: T, seg: 16 }); k.ball(.2, '#ffe2a0', { y: T + .46, sy: 1.3, glow: 1, shade: 0, vary: 0, seg: 14, rows: 10 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2; k.brick(.03, .66, .03, IRN, { x: Math.sin(a) * .37, z: Math.cos(a) * .37, y: T + .14 }); } k.turn([[0, .46], [.06, .4], [.46, .02], [.46, 0], [0, 0]], RED[1], { y: T + .78, seg: 16 }); k.ball(.07, BRS, { y: T + 1.28, seg: 9, rows: 7 }); return; }
  // scaffold, lashed, one lift above the work, and a ladder that is a rung short
  const top = H + .5, C = [[-1.05, -1.0], [1.05, -1.0], [1.05, 1.15], [-1.05, 1.15]]; for (const [x, z] of C) k.tube([[x, -.1, z], [x * .93, top + .35, z * .93]], .04, WOOD[2], { seg: 5 }); for (let y = 1.1; y < top; y += 1.25) C.forEach((a, i) => { const b = C[(i + 1) % 4], q = 1 - .07 * y / top; k.tube([[a[0] * q * 1.1, y, a[1] * q * 1.1], [b[0] * q * 1.1, y + jt(k, .05), b[1] * q * 1.1]], .03, WOOD[0], { seg: 5 }); });
  for (let i = 0; i < 4; i++) k.box(2.1, .045, .19, one(k, WOOD), { y: Math.max(1.12, H - .5), z: 1.0 + i * .06 - .1 + i * .13, r: .008, ry: jt(k, .02) }); yard(k, 1.75, .6);
});
/* two gardeners in stone: rough blocks first, then shoulders, then faces, then the pair of them looking slightly different ways */
V.model('pj-statue', (k, o) => {
  const st = o.stage || 0, C = ['#a8a496', '#9b9789', '#b4b0a2']; if (!st) { for (const [x, z] of [[-.7, -.5], [.7, -.5], [.7, .5], [-.7, .5]]) stake(k, x, z, .55); string(k, [-.7, .5], [.7, .5], .45); string(k, [-.7, -.5], [.7, -.5], .45); yard(k, 1.3, .2); return; }
  k.box(1.7, .2, 1.15, ROCK[1], { r: .04 }); k.box(1.42, .42, .88, ROCK[2], { y: .19, r: .04 }); if (st >= 5) k.box(.7, .2, .02, BRS, { y: .3, z: .45, r: .006 }); const B = .61;
  const fig = (x, s, ry, stage, tool) => k.group({ x, y: B, ry, s }, () => {
    if (stage < 1) { k.box(.44, .7, .4, C[1], { r: .03, ry: .1 }); return; } if (stage < 2) { k.box(.46, 1.05, .38, C[0], { r: .1 }); k.lump(.2, C[2], { y: 1.12, det: 1, lump: .2 }); return; }
    for (const q of [-1, 1]) { k.box(.16, .1, .28, C[1], { x: q * .1, z: .03, r: .04 }); k.tube([[q * .1, .05, 0], [q * .105, .36, .015], [q * .09, .66, 0]], [.075, .08, .1], C[0], { seg: 8 }); }
    k.turn([[0, 0], [.2, 0], [.215, .06], [.17, .22], [.205, .42], [.16, .54], [.07, .58], [0, .58]], C[0], { y: .6, seg: 14, sz: .72 }); k.cyl(.06, .07, .1, C[0], { y: 1.15, seg: 9 }); k.ball(.145, C[2], { y: 1.34, sy: 1.16, seg: 14, rows: 11 });
    if (stage >= 3) { k.lump(.155, C[1], { y: 1.4, z: -.03, det: 2, lump: .16, sy: .95 }); k.box(.035, .06, .05, C[2], { y: 1.31, z: .14, r: .012 }); for (const q of [-1, 1]) k.box(.05, .014, .02, C[1], { x: q * .055, y: 1.375, z: .133, r: .004 }); k.box(.06, .012, .015, C[1], { y: 1.25, z: .137, r: .003, rz: tool ? .12 : -.08 }); }
    k.tube([[-.19, 1.08, 0], [-.27, .86, .03], [-.22, .66, .14]], [.06, .052, .042], C[0], { seg: 7 }); k.tube([[.19, 1.08, 0], [.29, .92, .06], [.27, .84, .26]], [.06, .052, .042], C[0], { seg: 7 });
    if (tool && stage >= 3) { k.tube([[.27, .02, .3], [.27, 1.25, .27]], .022, C[1], { seg: 6 }); k.box(.2, .24, .03, C[2], { x: .27, y: -.02, z: .3, r: .02 }); } else if (stage >= 3) k.group({ x: .27, y: .8, z: .3 }, () => { k.turn([[0, 0], [.07, 0], [.095, .13], [.08, .13], [0, .1]], C[1], { seg: 10 }); k.lump(.1, C[2], { y: .18, det: 1, lump: .4 }); }); });
  fig(-.36, 1, .2, st - 1, true); fig(.38, .95, -.32, st - 2, false); if (st >= 5) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; k.lump(.07 + k.R() * .05, one(k, ['#6d8a4c', '#5b7a42', '#83a05a']), { x: s * (.72 + jt(k, .1)), y: .2 + k.R() * .1, z: .3 + jt(k, .25), det: 1, lump: .4, sy: .6 }); } else yard(k, 1.35, .3);
});

/** The projects the game has out there, kept standing as models; one that has grown is seen being built. */
V.syncProjects = function (all) {
  const seen = new Set(); for (const s of all) { const p = s.pj; if (!p) continue; const key = 'proj:' + p.id, sig = p.stage + '/' + s.x.toFixed(1) + '/' + s.y.toFixed(1) + '/' + S.scene; seen.add(key); const old = W3.items.get(key); if (old && old.sig === sig) continue; const was = old ? parseInt(old.sig, 10) : -1;
    if (old) dropItem(key); const q = build('pj-' + p.id, { stage: p.stage, seed: p.id, id: p.id }); const it = placeItem(key, 'sprite', s.id, q.g, s.x, s.y, { sig, ry: (p.turn || 0) * -Math.PI / 180, parts: q.parts, y: p.id === 'bridge' ? V.height(s.x, s.y) : V.height(s.x, s.y) - .04 }); it.rec = { s };
    if (was >= 0 && was < p.stage && V.raise) it.litAt = V.t + 9, V.raise(key, { style: p.id === 'bridge' ? 'along' : undefined, mine: true });
  }
  for (const k of [...W3.items.keys()]) if (k.startsWith('proj:') && !seen.has(k)) dropItem(k);
};
let beam = null; V.parts.push({ name: 'projects', frame(dt, t) { const it = W3.items.get('proj:lighthouse'), on = it && it.sig[0] === '5' && V.playing && !(V.t < it.litAt); if (!on) { if (beam) beam.visible = false; return; } if (!beam) { beam = V.lighthouseBeam(); beam.scale.setScalar(.8); S.things.add(beam); } if (!beam.parent) S.things.add(beam); beam.visible = !V.underground; beam.position.copy(it.node.position); beam.rotation.y = t * .5; } });
}
