/* ============================================================
   BITS: what happens by, as real things: keepsakes the creatures leave, a star's crater and the starbloom that comes up in it, sticks,
   parcels, a bottle on the tide, leaves and apples out of a shaken tree, the post snail, a far balloon, whoever has hidden from you.
   Known by what they are (75b-things.js keeps the list), never by where.
   ============================================================ */
{
const TAU = Math.PI * 2, { egg: EGG, list } = V.THINGS, inner = (s) => String(s.svg || '');
const stick = (k, o) => k.group(Object.assign({ y: .05 }, o), () => { k.tube([[-.24, 0, 0], [-.05, .02, .012], [.12, .005, 0], [.25, .02, -.01]], [.022, .026, .022, .014], '#6b4a30', { seg: 7 }); k.tube([[.09, .01, 0], [.17, .07, .03]], [.014, .006], '#7d5a3b', { seg: 5 }); });
const twinkle = (k, c, r) => { for (const [a, b] of [[0, 1], [TAU / 4, .62]]) k.group({ rz: a, s: b }, () => { k.cone(r * .2, r, c, { seg: 4, glow: 1.5 }); k.cone(r * .2, r, c, { seg: 4, rx: Math.PI, glow: 1.5 }); }); k.ball(r * .22, '#fffbe6', { seg: 7, rows: 5, glow: 2 }); };
/** A leaf off a tree, curled. */
const leaf = (k, c, o) => k.group(o || {}, () => { k.sheet([[[0, 0, -.1], [0, 0, -.1]], [[-.045, .018, -.03], [.045, .018, -.03]], [[-.04, .02, .04], [.04, .02, .04]], [[0, .0, .11], [0, .0, .11]]], c, { vary: .05, shade: .1 }); k.tube([[0, .004, -.15], [0, .004, .08]], .005, c, { seg: 4 }); });
/* what a creature leaves for you, by the sort of thing it is */
const KEEP = {
  dust(k, c) { for (const [x, y, r] of [[-.09, .12, .035], [.03, .2, .03], [.1, .09, .04], [-.02, .05, .025]]) k.ball(r, c, { x, y, glow: 1.1, seg: 8, rows: 6 }); return { bob: 1 }; },
  drop(k, c) { k.turn([[0, 0], [.07, .02], [.1, .08], [.06, .17], [0, .26]], c, { seg: 14, glow: .25 }); },
  shell(k, c) { const P = [], R = []; for (let i = 0; i < 20; i++) { const a = i * .62, r = .1 * (1 - i / 21); P.push([Math.cos(a) * r, .1 + Math.sin(a) * r, i * .006]); R.push(.055 * (1 - i / 22)); } k.tube(P, R, (t) => (Math.sin(t * 40) > .2 ? c : new THREE.Color(c).multiplyScalar(.72)), { seg: 8 }); },
  stone(k, c) { k.lump(.12, c, { sy: .6, y: .06, lump: .06 }); }, spine(k, c) { k.tube([[-.17, .03, 0], [0, .07, .01], [.17, .16, 0]], [.014, .011, .002], c, { seg: 6 }); },
  acorn(k, c) { k.group({ rz: .9, y: .07 }, () => { k.turn([[0, -.1], [.03, -.085], [.06, -.03], [.06, .03], [0, .04]], c, { seg: 12 }); k.turn([[.02, .02], [.072, .02], [.062, .07], [0, .085]], '#6b4a26', { seg: 12 }); k.tube([[0, .08, 0], [.01, .12, 0]], .01, '#5a3d20', { seg: 5 }); }); },
  fluff(k, c) { for (let i = 0; i < 7; i++) k.lump(.06, c, { x: (k.R() - .5) * .14, y: .06 + k.R() * .07, z: (k.R() - .5) * .1, lump: .3 }); },
  star(k, c) { const P = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .062 : .15; P.push([Math.sin(a) * r, Math.cos(a) * r]); } k.slab(P, .045, c, { y: .17, z: -.02, glow: 1.2 }); return { bob: 1, spin: .8 }; },
  note(k, c) { k.group({ y: .07, rz: .25 }, () => { k.group({ rz: Math.PI / 2, x: .12 }, () => k.cyl(.04, .04, .24, c, { seg: 12 })); k.box(.03, .088, .088, '#b8323a', { y: -.045, r: .01 }); }); },
  clover(k, c) { k.tube([[0, 0, 0], [.01, .16, 0]], .009, '#3a7a3a', { seg: 5 }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; k.ball(.05, c, { x: .01 + Math.cos(a) * .05, z: Math.sin(a) * .05, y: .165, sy: .22, seg: 9, rows: 5 }); } },
  shroom(k, c) { k.cyl(.035, .028, .13, '#f2e8d4', { seg: 9 }); k.turn([[0, .2], [.07, .18], [.12, .12], [.11, .1], [0, .115]], c, { seg: 14 }); for (const [x, z] of [[.04, .05], [-.06, .03], [0, -.06], [.0, .0]]) k.ball(.016, '#fff', { x, z, y: .178 - Math.hypot(x, z) * .35, sy: .5, seg: 6, rows: 4 }); },
  tuft(k, c) { for (let i = 0; i < 9; i++) { const a = i * .7; k.tube([[0, .02, 0], [Math.cos(a) * .04, .09, Math.sin(a) * .04], [Math.cos(a) * .1, .15, Math.sin(a) * .1]], [.012, .009, .001], c, { seg: 4 }); } },
};
const keepsake = (k, id) => { const q = typeof GL_KEEPSAKE !== 'undefined' && GL_KEEPSAKE.get(id); if (!q) return null; const o = (KEEP[q.kind] || KEEP.tuft)(k, q.c || '#c8a24a') || {}; return Object.assign({ s: 1.15, hop: 1, up: .02 }, o); };
const crater = (k) => { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, r = .62 + (i * 7 % 5) * .035; k.lump(.13 + (i * 3 % 4) * .025, i % 3 ? '#4a3a2c' : '#5e4a36', { x: Math.cos(a) * r, z: Math.sin(a) * r, y: .0, sy: .55, lump: .3, ry: i }); } k.cyl(.6, .52, .03, '#231d1a', { seg: 22, y: -.015, r: .01 }); for (let i = 0; i < 7; i++) k.lump(.035, '#6a5a4c', { x: Math.cos(i * 2.4) * .3, z: Math.sin(i * 2.4) * .3, y: .02, lump: .3 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3; k.box(.3, .008, .018, '#7ab8e8', { x: Math.cos(a) * .27, z: Math.sin(a) * .27, y: .018, ry: -a, glow: .9, r: .003 }); } };
const smoke = (k) => { for (let i = 0; i < 5; i++) k.lump(.06 + i * .028, ['#6a6a70', '#7c7c82', '#8e8e94', '#a0a0a6', '#b4b4ba'][i], { y: .16 + i * .2, x: Math.sin(i * 1.3) * .07, z: Math.cos(i * 1.7) * .05, lump: .2 }); return { sway: .06, bob: .6 }; };
const plant = (id, st) => ({ g: V.mesh(V.plant(id, st, { seed: 3 })), s: 1 });
const balloon = (k) => { const C = ['#c8442e', '#f0dcae', '#3a7a9a', '#f0dcae']; for (let i = 0; i < 12; i++) k.group({ ry: i * TAU / 12 }, () => k.sheet(Array.from({ length: 9 }, (_, j) => { const a = j / 8 * 2.62, r = Math.sin(a) * 1.15 * (j > 5 ? 1 - (j - 5) * .06 : 1), y = 3 + Math.cos(a) * 1.35, h = TAU / 24 + .004; return [[Math.sin(-h) * r, y, Math.cos(h) * r], [0, y, r * 1.03], [Math.sin(h) * r, y, Math.cos(h) * r]]; }), C[i % 4], { vary: .03, shade: .1 })); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; k.tube([[Math.cos(a) * .2, .5, Math.sin(a) * .2], [Math.cos(a) * .5, 1.86, Math.sin(a) * .5]], .012, '#5a4632', { seg: 4 }); } k.box(.46, .36, .46, '#9a6c42', { y: .15, r: .04 }); k.box(.5, .06, .5, '#6b4a30', { y: .49, r: .02 }); k.cone(.08, .24, '#ffb84a', { y: .9, glow: 1.8, seg: 7 }); return { up: 5.2, sway: .025 }; };
list.push(
  [/^ad-sf-\d+$/, (k) => { crater(k); return { up: .05 }; }], [/^ad-sf-\d+k$/, (k) => { k.lump(.13, '#8fb4d8', { y: .1, lump: .28, det: 1, glow: .7 }); k.lump(.07, '#dff0ff', { x: .07, y: .15, z: .05, lump: .3, det: 1, glow: 1.3 }); return { hop: 1 }; }],
  [/^ad-sf-\d+s$/, smoke], [/^ad-sf-\d+b$/, () => plant('starbloom', 4)],
  [/^(dpf-|gp-mb-)/, (k, s) => { k.group({ y: .2 }, () => twinkle(k, '#ffe9a0', .17)); return { bob: 1, spin: 1.4, float: /^dpf-bridge/.test(String(s.id)) ? 1 : 0 }; }],
  [/^(gc-bottle|gt-bottle-fly)$/, (k) => EGG.bottle(k)], [/^gll-p-/, (k) => { k.box(.36, .24, .28, '#e8799a', { r: .02 }); k.box(.05, .246, .287, '#fff0c8', { r: .006, lite: 1 }); k.box(.367, .246, .045, '#fff0c8', { r: .006, lite: 1 }); for (const q of [-1, 1]) k.ball(.055, '#fff0c8', { x: q * .055, y: .27, sy: .7, sz: .5, rz: q * .5, seg: 8, rows: 6 }); k.ball(.028, '#fff0c8', { y: .27, seg: 7, rows: 5 }); return { hop: 1 }; }],
  [/^ga-stick/, (k) => { stick(k, { ry: .4 }); }], [/^ga-shakefall$/, (k, s) => { if (/circle|#c8|#d8|#e0/.test(inner(s)) && !/#5a8a3a|#8ab84a/.test(inner(s))) { k.ball(.075, '#c8342a', { y: .07, sy: .92 }); k.tube([[0, .13, 0], [.012, .18, 0]], .007, '#5a3d20', { seg: 4 }); leaf(k, '#6a9a4a', { y: .16, x: .03, s: .5, ry: 1.2 }); } else leaf(k, /#8ab84a/.test(inner(s)) ? '#8ab84a' : '#5a8a3a', { y: .02, ry: k.R() * 6 }); return {}; }],
  [/^gp-leaves$/, (k) => { for (let i = 0; i < 6; i++) leaf(k, ['#6fa048', '#84b45a', '#5a8a3c'][i % 3], { x: (k.R() - .5) * .7, y: k.R() * .4, z: (k.R() - .5) * .4, rx: k.R() * 3, ry: k.R() * 6 }); return { sway: .2 }; }],
  [/^gp-away$/, (k) => { k.group({ x: -.22 }, () => { k.turn([[0, 0], [.24, 0], [.3, .2], [.27, .2], [.23, .05], [0, .05]], '#8f6a3c', { seg: 26 }); for (let j = 0; j < 4; j++) { const P = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = .25 + j * .018 + (i % 2 ? .008 : -.004); P.push([Math.cos(a) * r, .03 + j * .052, Math.sin(a) * r]); } k.tube(P, .02, j % 2 ? '#c09a62' : '#a98350', { seg: 5 }); } k.lump(.22, '#e8d8c0', { y: .14, sy: .38, lump: .12 }); }); k.tube([[.32, -.05, 0], [.32, .78, 0]], [.03, .024], '#7a5a32', { seg: 7 }); k.box(.44, .32, .035, '#f8ecc8', { x: .32, y: .54, z: .03, r: .015 }); k.box(.2, .13, .02, '#a8603a', { x: .32, y: .62, z: .052, r: .02, lite: 1 }); k.tube([[.27, .75, .06], [.27, .79, .06], [.37, .79, .06], [.37, .75, .06]], .01, '#6a3a20', { seg: 4 }); k.box(.2, .012, .024, '#e8c88a', { x: .32, y: .68, z: .052, lite: 1 }); return {}; }],
  [/^gift-(.+)$/, (k, s, m) => keepsake(k, m[1])], [/^egg-balloon$/, balloon],
);
/** What moves by itself: a fish somebody has landed, a bug to catch, the snail with the post, your pet in its hiding place. */
class Live {
  constructor(s, b, o) { this.svg = s.svg; this.s = s; this.b = b; this.o = o || {}; this.r = {}; this.h = .4; this.root = b.root; if (!this.root.parent) S.actors.add(this.root); if (this.o.s) this.root.scale.multiplyScalar(this.o.s); }
  draw(svg) { this.svg = svg; } at(x, y, lift) { this.p = [x, y, lift || 0]; }
  frame(dt, t) { if (!this.p) return; const [x, y, l] = this.p, o = this.o, r = motion(this.r, x, y, dt), g = Math.max(V.stand(x, y, 0), o.wet ? V.waterY(x, y) : -99); if (o.still) { const h = Math.max(0, Math.sin(t * 7)) * (t % 3 < 1.2 ? .16 : 0); this.root.position.set(x, g + .07 + h, y * ZS); this.root.rotation.set(Math.sin(t * 15) * (h ? .5 : .06), .5, 1.35 * (h ? Math.sin(t * 9) * .3 : .02)); if (this.b.set) this.b.set({ swim: h ? 1 : .2 }); } else this.b.set({ x, y, yaw: r.sp > .02 ? r.yaw : o.yaw || .6, speed: o.slow ? Math.min(r.sp * 4, .5) : r.sp, pose: o.pose || 'idle', ground: g, lift: l * LIFT, resting: r.sp < .1 }); if (this.b.frame) this.b.frame(dt, t); }
  remove() { if (this.b.remove) this.b.remove(); S.actors.remove(this.root); }
}
const f0 = V.standFor;
V.standFor = (s) => {
  const id = String(s.id || ''); try {
    if (id === 'wd-snail') return new Live(s, new V.Pet({ species: 'snail', a: '#c8a878', b: '#ecdcc0', c: '#7e5026', keep: 1, size: 1.1 }), { slow: 1 });
    if (id === 'gp-seek') { const q = typeof gpPet === 'function' && gpPet(); if (q) return new Live(s, new V.Pet(q.look || {}), { pose: 'sit' }); }
    let m = /^gll-pk-/.test(id) && typeof _glc !== 'undefined' && _glc.gpicks && [..._glc.gpicks.values()].find(p => p.S === s); if (/^gll-pk-/.test(id)) { m = m || (typeof _glc !== 'undefined' && _glc.gpicks && _glc.gpicks.get(+id.slice(7))); const kd = m ? m.kind : /gll-flop/.test(inner(s)) ? 'fish' : 'keep', fid = m ? m.id : 'roach'; if (kd === 'fish') { const f = V.fish(fid); f.root.scale.multiplyScalar(.6); return new Live(s, f, { still: 1 }); } return new V.THINGS.Thing(s, (k) => keepsake(k, fid) || keepsake(k, 'smooth-pebble'), []); }
    if (/^gll-b-/.test(id) && typeof gardenBugDef === 'function') { const G = typeof _glv !== 'undefined' && _glv.bugs, b = G && G.get && (G.get(id.slice(6)) || G.get(+id.slice(6))), q = b ? b.p : ((/data-bug="([^"]+)"/.exec(inner(s)) || [])[1]); if (q) return new Live(s, V.bug(q), {}); }
  } catch (e) { console.warn('[vale3d] ' + id, e); }
  return f0(s);
};
}
