/* ============================================================
   REEL NINE: THE FITTING (docs/dev/GARDEN_CINEMA.md)
     0    the quay: a licence to fly, and something alight in the hamper. Up
     33   Mrs Thrale, who has come to turn them round, admires her lamps
     64   the storm takes them, one at a time: hers over the water, hers along the quay, hers round her waist
     91   the dark. The end of a scarf, and the end of a sentence
     115  the one she never sold
     128  over the top of the clouds. The coat goes on
     151  one button short
     163  light
   ============================================================ */
{
const PI = Math.PI, key = FILM.key, R9 = FILM.r9, R8 = FILM.r8, R6 = FILM.r6, R2 = FILM.r2, HX = -.6, HZ = -2.35;
const last = (L, t) => { let r = L[0]; for (const q of L) if (q[0] <= t) r = q; return r; };
/* the light it is told in */
const QUAY = { like: 'dim', hemiK: 1.0, keyK: .9, fogC: '#111a34', stars: .5 };
const HIGH = { like: 'dim', hemiK: 1.15, sunK: .8, keyK: 1.0, hemiS: '#465488', cloudC: '#36456f', fogC: '#1b2646', fogN: 30, fogF: 120, stars: .7, sun: [-.5, .6, -.5], bloom: .85 };
const STORM = { like: 'storm', hemiK: .72, sunK: .75, sun: [-.5, .7, -.6], hemiS: '#4a5a80', top: '#0c1222', mid: '#1c263c', low: '#2f3c54', cloudC: '#263048', fogC: '#1b2436', fogN: 10, fogF: 80, keyK: .85, bloom: .85 };
const DARK = { like: 'dim', hemiK: .32, hemiS: '#30406c', hemiG: '#0a0c18', sunK: 1.0, sunC: '#7f93cc', sun: [.35, .75, -.9], top: '#04060f', mid: '#070b18', low: '#0b1122', cloudC: '#0c1222', cloud: 1, stars: 0, fogC: '#070b18', fogN: 8, fogF: 60, keyK: .17, bloom: .9, vig: .42, grain: .034 };
const NIGHTLIGHT = Object.assign({}, DARK, { keyK: .22, hemiK: .3, sunK: .8 });
const ABOVE = { like: 'moonlit', hemiK: .8, sunK: .8, sun: [0, .5, -1], sunC: '#9fb0dc', hemiS: '#3d4f8c', top: '#050a1e', mid: '#0c1636', low: '#1c2c5a', cloud: .05, stars: 1.25, glowK: .12, fogC: '#16244a', fogN: 50, fogF: 190, keyK: .9, bloom: .85 };
const LIT = { like: 'moonlit', hemiK: 1.45, sunK: 2.4, sun: [0, .35, -1], sunC: '#fff0cf', hemiS: '#7f93cf', hemiG: '#5a5a70', top: '#0d1a48', mid: '#28407c', low: '#7088bc', glowC: '#fff2d0', glowK: .8, cloud: .1, stars: 1, fogC: '#4a5f98', fogN: 60, fogF: 230, keyK: 1.0, bloom: 1.0 };
/* a small set-up everybody in the basket shares */
const ALL = [1, 1, 1, 1, 1, 1, 1], inHand = (F, id, s) => { const h = R2.hand(F, id, s || 'R'); return [h[0], h[1], h[2]]; };
const nightLamp = (B, on) => { const l = B.lamp([0, -40, 0], { r: 0, halo: .42, i: 5.2, far: 5.5, c: '#ffbd74', on }); return (F, t) => { const h = inHand(F, 'r9thrale'); l.p[0] = h[0]; l.p[1] = h[1] - .1; l.p[2] = h[2] + .02; R9.nightOn(typeof on === 'function' ? on(t) : on); }; };
const scarf = (B, k, how) => R6.rope(B, (t, F) => { const h = R2.joint(F, 'pip', 'torso'); return [h[0], h[1] + .26, h[2] - .04]; }, (t, F) => how(t, F), { w: .034, c: '#c2352c', c2: '#a32a24', sag: .1, wave: .012, k });

FILM.reel(9, { title: 'The Fitting', scenes: [
/* ---------- a licence ---------- */
{ at: 0, set: 'harbour', light: [[0, QUAY]], wind: [[0, 1.4]],
  cam: [
    [0, { p: [-10.5, 1.0, 13.5], l: [-1.4, 4.9, -3], fov: 44, to: { p: [-8.2, 1.4, 11.8] }, ease: 'lin' }],
    [5.2, { on: 'bramble', size: 1.05, dir: 62, keyK: 1.2 }],
    [7.8, { p: [-2.0, 1.2, -.9], l: [-1.05, 1.0, -2.45], fov: 34, focus: 'wren', dof: .3, keyK: 1.1 }],
    [9.9, { on: 'bramble', size: 'close', dir: 70, keyK: 1.2 }],
    [13.0, { p: [-1.9, .85, -.9], l: [.1, 7.0, -3.2], fov: 50, keyK: 1.0, to: { p: [-1.8, .9, -.95], l: [.35, 7.6, -3.3] } }],
    [15.2, { p: [-1.75, 1.2, -1.15], l: [-1.0, 1.0, -2.45], fov: 32, focus: 'wren', dof: .3, keyK: 1.35 }],
    [17.2, { p: [-.75, 1.2, -1.25], l: [.30, .52, -2.75], fov: 38, focus: [.4, .5, -2.8], dof: .15, keyK: .6 }],
    [20.4, { p: [-6.2, .55, 3.4], l: [-1.2, 2.6, -2.6], fov: 48, to: { l: [-1.0, 6.0, -2.6] }, wait: .8 }],
    [24.2, { p: [.9, 7.4, .3], l: [-1.0, .4, -1.7], fov: 56, to: { p: [.9, 9.6, .4] }, ease: 'in', keyK: .5 }],
    [26.6, { p: [18, 10.5, 27], l: [-1, 13, -6], fov: 40, to: { p: [16, 16, 31], l: [-1.5, 22, -4] }, dof: 0 }],
  ],
  cast: {
    bramble: [[0, 'at', -2.55, -1.75, 1.9], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [0, 'pose', 'idle'], [0, 'look', 'wren'], [5.4, 'mood', 'stern'], [8.6, 'look', 'wren'], [9.9, 'pose', 'jot'], [9.9, 'look', [-2.2, .7, -1.8]], [11.7, 'pose', 'give'], [11.7, 'look', 'wren'], [11.8, 'mood', 'smile'], [20.6, 'face', 1.3], [20.6, 'hold', 'R', null], [20.6, 'pose', 'proclaim'], [22, 'pose', 'lookup'], [22, 'look', [-.6, 9, -2.3]]],
    wren: [[0, 'at', HX - .55, HZ - .1, -1.1], [0, 'up', .0], [0, 'look', 'bramble'], [13, 'look', 'pip'], [15.4, 'look', 'pip'], [16.3, 'look', 'bramble'], [20.8, 'up', 3.2, 3.4, 'in'], [24.2, 'up', 24, 6.6, 'in'], [20.6, 'pose', 'rail'], [21, 'look', [-3, 0, -1]]],
    pip: [[0, 'at', HX + .05, HZ + .0, -.8], [0, 'look', 'bramble'], [9.6, 'look', 'wren'], [12.6, 'look', [.2, 8, -3]], [12.6, 'mood', 'open'], [15.2, 'look', [.2, 8, -3]], [15.9, 'look', 'wren'], [16.6, 'look', 'lens'], [20.8, 'up', 3.2, 3.4, 'in'], [24.2, 'up', 24, 6.6, 'in'], [20.6, 'pose', 'rail'], [21, 'look', [-2, 0, 0]], [21, 'mood', 'smile']],
    goose: [[0, 'at', -4.4, -1.6, 1.2], [5, 'at', HX + .35, HZ - .45, .3], [5, 'up', .02], [17.2, 'at', HX + .30, HZ - .52, 1.4], [17.9, 'look', [HX + 1, .55, HZ - .45]], [19.5, 'look', 'lens'], [20.4, 'look', null], [20.8, 'up', 3.2, 3.4, 'in'], [24.2, 'up', 24, 6.6, 'in']],
    baker: [[0, 'at', -3.6, -2.6, 1.4], [0, 'look', 'wren'], [0, 'pose', 'pull'], [20.9, 'pose', 'wave'], [20.9, 'look', [-.6, 9, -2.3]]], keeper: [[0, 'at', 1.75, -1.7, -1.8], [0, 'look', [-.6, 6, -2.3]], [0, 'pose', 'pull'], [20.9, 'pose', 'lookup'], [21, 'look', [-.6, 9, -2.3]]],
    twin1: [[0, 'at', 1.45, -3.2, -1.3], [0, 'pose', 'pull'], [0, 'look', 'wren'], [20.8, 'pose', 'hang'], [20.9, 'up', .95, 1.1], [22.1, 'up', 0, .3, 'in'], [22.4, 'pose', 'fallen'], [23.6, 'pose', 'wave'], [23.4, 'look', [-.6, 9, -2.3]]], twin2: [[0, 'at', 1.95, -2.75, -1.5], [0, 'pose', 'pull'], [0, 'look', 'twin1'], [20.9, 'look', 'twin1'], [21.3, 'pose', 'reach'], [23.4, 'pose', 'wave'], [23.4, 'look', [-.6, 9, -2.3]]],
    choir1: [[0, 'at', -4.4, -3.1, 1.2], [0, 'look', 'bramble'], [21, 'look', [-.6, 9, -2.3]], [21, 'pose', 'cheer']], choir2: [[0, 'at', -3.6, -1.0, 2.1], [0, 'look', 'bramble'], [21, 'look', [-.6, 9, -2.3]], [21, 'pose', 'wave']], choir3: [[0, 'at', 2.6, -1.5, -1.8], [0, 'look', 'wren'], [21, 'look', [-.6, 9, -2.3]], [21, 'pose', 'cheer']], choir4: [[0, 'at', 3.0, -2.6, -1.6], [0, 'look', 'wren'], [21, 'look', [-.6, 9, -2.3]], [21, 'pose', 'wave']],
    moon: [[0, 'size', 8], [0, 'sky', -22, 60, -150], [0, 'dim', 1], [0, 'cold', .9], [0, 'mood', 'sleepy']],
  },
  say: [[5.6, 'bramble', 'You will need a licence to fly.', { d: 2 }], [8.2, 'wren', 'Who gives those out?', { d: 1.5 }], [10.3, 'bramble', 'I do.', { d: 1 }], [11.8, 'bramble', 'There.', { d: 1 }], [13.3, 'pip', 'Are those not the wind\u2019s...', { d: 1.7 }], [15.6, 'wren', 'No.', { d: 1.1 }], [20.5, 'bramble', 'Let go of everything!', { d: 1.7 }], [24.9, 'pip', 'It is working. It is actually...', { d: 1.7 }]],
  cards: [[1.0, 3.6, { style: 'soft', big: 'Nine. The fitting.', size: 62, at: .86 }]], fade: [[0, 'in', 1.2]],
  music: [[.2, 'wren', { mood: 'busy', tempo: 88, dur: 12.6 }], [17.4, 'thrale', { mood: 'sly', tempo: 92, dur: 2.9 }], [20.6, 'wren', { mood: 'grand', tempo: 84, swell: 1, dur: 12.4 }]],
  sfx: [[0, 'crowd', { dur: 5, vol: .5 }], [0, 'fire', { dur: 20, vol: .4 }], [11.0, 'scissors', { vol: .5 }], [18.2, 'creak'], [19.1, 'thud', { vol: .5 }], [20.8, 'gust', { dur: 2.4 }], [21, 'crowd', { dur: 4 }], [22.4, 'thud'], [26.4, 'wind', { dur: 6.6, vol: .4 }]],
  house: [[11.0, 'laugh', 1.8], [16.2, 'laugh', 2.2], [19.4, 'laugh', 1.2], [21, 'gasp', 1.4], [22.5, 'laugh', 1.5]],
  add(B) {
    const D = R9.balloon(B); D.g.position.set(HX, 0, HZ); const hold = [['baker', -1.3, .7], ['keeper', 1.3, .7], ['twin1', 1.3, -.5], ['twin2', 1.3, -.7]]; for (const [id, x, z] of hold) R6.rope(B, (t, F) => R2.hand(F, id, 'R'), (t) => [HX + x, D.g.position.y + .5, HZ + z], { w: .013, c: '#c9a878', sag: .05, wave: .01, k: (t) => (t < (id === 'twin1' ? 22.0 : 20.8) ? 1 : 0) }); const glow = B.lamp([HX + 1, .32, HZ - .3], { r: 0, halo: .5, i: 3.4, far: 2.4, c: '#ffb85e', on: (t) => .35 + .65 * sstep(17.8, 18.4, t) * (1 - sstep(19.0, 19.2, t)) }); void glow;
    return { D, run(F, t) { const y = key([[0, 0], [20.8, 3.2, 3.4, 'in'], [24.2, 24, 6.6, 'in']], t); D.g.position.y = y; D.g.rotation.z = Math.sin(F.t * .8) * .012; D.heat = .75 + .5 * sstep(20.2, 21, t); D.limp = .1 * (1 - sstep(0, 20, t)); D.lid = .32 * sstep(17.9, 18.4, t) * (1 - sstep(18.95, 19.1, t)); } };
  },
  run(F, t) { const D = F.set; D.lampOn = (i) => (i === 99 ? .5 : 1); D.houseOn = (i) => 1; D.sea.y = D.sea.y0 - 1.25; D.sea.wave = .06; D.sea.moon = 0; } },

/* ---------- four hundred and six lamps ---------- */
{ at: 33, set: 'r9high', light: [[0, HIGH], [24, STORM, 6]], wind: [[0, 1], [25, 3, 4]],
  cam: [
    [0, { p: [1.0, 2.6, 2.3], l: [-.9, -4.4, -4.2], fov: 46, keyK: .8, to: { p: [.7, 2.7, 2.2] } }],
    [4.4, { p: [-.35, 1.15, -1.75], l: [.62, .62, -.1], fov: 38, keyK: .9, dof: .1, focus: [.6, .6, -.4] }],
    [8.0, { p: [-1.1, 1.05, 2.2], l: [.75, 1.05, -.45], fov: 34, keyK: 1.1, to: { p: [-.9, 1.1, 2.0] } }],
    [12.1, { p: [.5, 1.12, 1.25], l: [-.62, .96, -.2], fov: 32, keyK: 1.0 }],
    [15.4, { on: 'r9thrale', size: 1.0, dir: -28, keyK: 1.1, to: { size: .8 } }],
    [20.4, { p: [1.5, 1.7, 1.9], l: [1.1, .1, -3.0], fov: 46, keyK: .9 }],
    [22.6, { p: [3, 1, 2], l: [-2, -62, -24], fov: 42, keyK: 0, to: { p: [2, -2, 0] }, ease: 'lin' }],
    [25.6, { p: [.45, 1.3, -1.75], l: [.95, 1.2, -.4], fov: 27, keyK: .35, focus: 'r9thrale', dof: .4 }],
    [28.0, { p: [-1.6, .9, 2.6], l: [.1, 1.05, -.6], fov: 44, keyK: 1.0, hand: 1.4 }],
  ],
  cast: {
    wren: [[0, 'at', -.72, -.25, PI], [0, 'look', [-1, -20, -12]], [0, 'pose', 'rail'], [4.4, 'face', .9], [4.4, 'pose', 'idle'], [5.5, 'look', 'goose'], [6.8, 'look', 'r9thrale'], [12, 'mood', 'calm'], [20.4, 'look', [1, -20, -12]], [26, 'look', [0, 5, -9]], [28.2, 'look', [2, 4, -9]], [29.0, 'pose', 'rail']],
    pip: [[0, 'at', -.15, -.42, PI], [0, 'pose', 'oversill'], [0, 'look', [-1, -20, -12]], [0, 'mood', 'open'], [2.6, 'look', 'wren'], [3.2, 'pose', 'rail'], [4.4, 'face', 1.2], [4.4, 'at', -.35, .1, 1.2], [4.4, 'pose', 'idle'], [5.6, 'look', [.9, .5, -.4]], [6.9, 'mood', 'surprised'], [6.9, 'look', 'r9thrale'], [14.2, 'look', 'wren'], [16, 'look', 'r9thrale'], [28, 'look', [2, 4, -9]], [28.2, 'mood', 'fear']],
    goose: [[0, 'at', .45, -.25, 2.6], [0, 'look', [1, .5, -.45]], [4.9, 'neck', 1, .3], [5.2, 'honk', .5], [8.0, 'at', -.05, .35, 1.6], [8, 'look', 'r9thrale'], [28.3, 'look', [2, 4, -9]], [29.4, 'neck', -.6, .4]],
    r9thrale: [[0, 'at', 1.0, -.42, -1.1], [0, 'up', -1.25], [6.6, 'up', .04, 1.7], [0, 'look', null], [6.6, 'mood', 'calm'], [8.6, 'look', 'wren'], [8.8, 'mood', 'smile'], [15.0, 'hold', 'R', 'r9shears'], [15.0, 'pose', 'vnhope'], [15.4, 'mood', 'sly'], [19.4, 'look', [2, -10, -12]], [20.3, 'face', 2.5], [20.4, 'pose', 'oversill'], [20.4, 'look', [0, -30, -20]], [24.8, 'mood', 'smile'], [25.8, 'mood', 'stare'], [25.6, 'pose', 'rail'], [28.2, 'look', [2, 4, -9]]],
  },
  say: [[.9, 'pip', 'You can see all the...', { d: 1.5 }], [2.6, 'wren', 'Do not lean.', { d: 1.2 }], [8.9, 'thrale', 'Good evening.', { d: 1.3 }], [10.4, 'thrale', 'We are going back down.', { d: 1.6 }], [12.5, 'wren', 'It does not do that.', { d: 1.5 }], [15.7, 'thrale', 'I have the only scissors in Low Tide.', { d: 2.2 }], [18.2, 'thrale', 'And four hundred and six lamps.', { d: 2 }], [20.7, 'thrale', 'Look at them. Every one of them mine.', { d: 2.2 }], [26.0, 'thrale', 'Four hundred and five.', { d: 1.7 }], [28.9, 'wren', 'Hold on to something.', { d: 1.5 }]],
  music: [[.2, 'lullaby', { mood: 'soft', tempo: 66, dur: 4 }], [6.4, 'thrale', { mood: 'sly', tempo: 104, dur: 17 }], [25, 'moon', { mood: 'uneasy', tempo: 64, swell: 1, dur: 6 }]],
  sfx: [[0, 'wind', { dur: 30, vol: .4 }], [5.2, 'honk'], [6.2, 'creak'], [8.0, 'lampon', { vol: .5 }], [16.0, 'scissors'], [24.9, 'lampoff'], [28.0, 'gust', { dur: 3 }], [28.4, 'thunder', { vol: .6 }]],
  house: [[6.4, 'gasp', 1.4], [13.4, 'laugh', 2], [27, 'laugh', 1.8]],
  add(B) { const L = R9.lamps(B, (i, t) => sstep(6.4, 7.4, t)), f = R9.bolts(B, [[28.05, 9, -40]]); void L; B.lamp([1.0, .45, -.45], { r: 0, halo: .6, i: 5, far: 3, on: (t) => .5 * (1 - sstep(7, 8, t)) + .8 * sstep(6, 6.6, t) * (1 - sstep(8, 9, t)) }); return { f }; },
  run(F, t, L) { const D = F.set; D.storm = t > 22.6 && t < 25.6 ? 0 : 1; D.deck = 0; D.down = 58 + t * .5; D.lift = -t * .9; D.near = 1.15; D.drift = 1 + sstep(24, 30, t) * 4; D.out = t < 24.9 ? .0 : .012 + .1 * sstep(27, 31, t); D.b.heat = 1; D.b.pile = 1; D.b.limp = 0; D.b.lid = key([[0, 0], [6.0, 1, .5]], t); R9.rock(F, .25 + sstep(27, 31, t)); R9.flash(F, F.add.f(t), L); } },

/* ---------- the storm ---------- */
{ at: 64, set: 'r9high', light: STORM, wind: [[0, 5]],
  cam: [
    [0, { p: [8.5, -2.2, 12], l: [0, 4.7, 0], fov: 50, hand: 2, to: { p: [9.4, -2.6, 12.6] } }],
    [2.6, { p: [-1.9, 1.35, 2.0], l: [.35, .85, -.6], fov: 46, hand: 2.4, keyK: 1.1 }],
    [5.0, { p: [2, -3, 1], l: [-4, -72, -24], fov: 44, keyK: 0, hand: 1.6 }],
    [6.8, { p: [.35, 1.25, -1.8], l: [.88, 1.18, -.4], fov: 28, keyK: .2, hand: 1.6, focus: 'r9thrale', dof: .4 }],
  ],
  cast: {
    wren: [[0, 'at', -.72, -.35, 2.6], [0, 'pose', 'rail'], [0, 'look', [3, 5, -8]], [2.8, 'mood', 'effort'], [4, 'look', 'pip']], pip: [[0, 'at', -.1, -.1, .4], [0, 'pose', 'huddle'], [0, 'look', [3, 5, -8]], [0, 'mood', 'fear'], [3, 'look', 'wren']],
    goose: [[0, 'at', .35, .1, .6], [0, 'neck', -.8, .1], [3.4, 'look', 'lens']], r9thrale: [[0, 'at', .92, -.42, 2.7], [0, 'up', .04], [0, 'pose', 'rail'], [0, 'look', [0, -30, -20]], [0, 'mood', 'fear']],
  },
  say: [[5.3, 'thrale', 'That was the bakery.', { d: 1.3 }], [7.1, 'thrale', 'That was the... that was everybody.', { d: 1.4 }]],
  music: [[0, 'chase', { mood: 'uneasy', tempo: 120, swell: 1, dur: 8.4 }]], shake: [[.3, .06, 1.2], [3.6, .06, 1.2]],
  sfx: [[0, 'rain', { dur: 8.5 }], [0, 'wind', { dur: 8.5, vol: .9 }], [.3, 'thunder'], [2.7, 'creak'], [3.6, 'thunder'], [5.2, 'lampoff'], [5.6, 'lampoff'], [6.0, 'lampoff'], [6.3, 'lampoff'], [6.9, 'gust', { dur: 2 }]], house: [[.4, 'gasp', 2], [5.4, 'lean', 3]],
  add(B) { R9.rain(B, { vel: [-13, -18, 4] }); R9.lamps(B, (i, t, k) => .85 + .3 * Math.sin(t * 17 + i)); return { f: R9.bolts(B, [[.3, -8, -30], [3.6, 7, -26], [7.9, -5, -30]]) }; },
  run(F, t, L) { const D = F.set; D.storm = t > 5 && t < 6.8 ? 0 : 1; D.deck = 0; D.down = 74; D.lift = 3 * Math.sin(t * .9) - 28; D.near = t < 2.6 ? 1.45 : .8; D.drift = 9; D.out = .11 + .62 * sstep(4.6, 7.2, t); D.b.heat = .8 + .5 * Math.sin(F.t * 13) * Math.sin(F.t * 5); D.b.lid = .4 + .35 * Math.sin(F.t * 7); D.b.pile = 1; R9.rock(F, 2.6); R9.flash(F, F.add.f(t), L); } },

/* ---------- along the quay ---------- */
{ at: 72.5, set: 'harbour', light: [[0, Object.assign({}, QUAY, { hemiK: .8, sunK: .3, stars: 0, cloud: 1, cloudC: '#141c30', top: '#050914', mid: '#0a1124', low: '#131c34' })], [4.6, Object.assign({}, DARK, { hemiK: .42, keyK: .34 }), 1.4]], wind: [[0, 5]],
  cam: [[0, { p: [3.6, 1.35, -.5], l: [-9, 1.7, -1.7], fov: 36, keyK: .9 }], [2.8, { on: 'keeper', size: .62, dir: 22, keyK: 1.1 }], [4.8, { p: [-1.6, .95, 2.5], l: [-.3, .95, -1.2], fov: 36, keyK: .62, to: { p: [-1.4, .95, 2.2] } }]],
  cast: {
    baker: [[0, 'at', -1.6, -1.0, .1], [0, 'look', [0, 8, 6]], [1.4, 'look', [-7, 2, -1]], [1.4, 'mood', 'fear'], [5.6, 'look', 'bramble'], [6.0, 'pose', 'handL']], bramble: [[0, 'at', -.8, -.85, 0], [0, 'look', [0, 8, 6]], [2, 'look', [-7, 2, -1]], [4.8, 'look', 'baker'], [5.7, 'pose', 'openarms'], [5.3, 'mood', 'calm']], twin1: [[0, 'at', -.1, -.8, 0], [0, 'look', [-7, 2, -1]], [0, 'mood', 'fear'], [5.8, 'pose', 'holdL'], [5.4, 'look', 'bramble']], twin2: [[0, 'at', .45, -.85, -.1], [0, 'look', [-7, 2, -1]], [5.9, 'pose', 'holdR'], [5.4, 'look', 'twin1']], keeper: [[0, 'at', 1.2, -1.0, -.1], [0, 'look', [0, 8, 6]], [2.8, 'look', [-31, 8, 13]], [3.6, 'mood', 'sad'], [6.2, 'look', 'twin2']],
    choir1: [[0, 'at', -2.5, -1.2, .2], [0, 'look', [0, 8, 6]], [1.2, 'look', [-7, 2, -1]]], choir2: [[0, 'at', 2.0, -1.4, -.2], [0, 'look', [-7, 2, -1]], [5, 'look', 'keeper']],
  },
  say: [[3.0, 'keeper', 'That one is not even hers.', { d: 1.6 }], [5.0, 'bramble', 'Everybody take hold of somebody.', { d: 1.6 }]],
  sfx: [[0, 'rain', { dur: 6.6, vol: .7 }], [.5, 'lampoff'], [.95, 'lampoff'], [1.4, 'lampoff'], [1.85, 'lampoff'], [2.3, 'lampoff'], [4.4, 'lampoff'], [0, 'wind', { dur: 6.6, vol: .6 }]], music: [[4.6, 'lullaby', { mood: 'sad', tempo: 56, dur: 2 }]],
  add(B) { R9.rain(B, { vel: [-6, -16, 1], box: [26, 10, 16], at: [0, 5, 2], n: 800 }); return {}; },
  run(F) { const D = F.set; const o = [.5, .95, 1.4, 1.85, 2.3, 2.6, 2.8]; D.lampOn = (i, t) => (i === 99 ? 1 - sstep(4.3, 4.45, t) : 1 - sstep(o[i], o[i] + .12, t)); D.houseOn = (i, t) => 1 - sstep(.3 + (i % 11) * .22, .45 + (i % 11) * .22, t); D.sea.y = D.sea.y0 - 1.25; D.sea.wave = .3; D.sea.moon = 0; } },

/* ---------- and round her waist ---------- */
{ at: 79.1, set: 'r9high', light: [[0, STORM], [6.2, Object.assign({}, DARK, { keyK: .3, hemiK: .5 }), .8], [9.3, DARK, .5]], wind: [[0, 5], [9.6, .6, 1.5]],
  cam: [
    [0, { p: [.1, .95, .75], l: [.92, .6, -.4], fov: 34, keyK: .6, hand: 1.6 }],
    [3.2, { on: 'r9thrale', size: .8, dir: -22, keyK: .7, hand: 1.4 }],
    [5.5, { p: [-1.3, .7, 1.8], l: [.05, 1.9, -.1], fov: 38, keyK: .3, hand: 1.6 }],
    [7.3, { on: 'r9thrale', size: .5, dir: -24, keyK: .1, hand: .5, to: { size: .42 }, ease: 'lin' }],
  ],
  cast: {
    wren: [[0, 'at', -.72, -.2, 1.4], [0, 'pose', 'rail'], [0, 'look', [0, 2, 0]]], pip: [[0, 'at', -.15, .05, 1.2], [0, 'pose', 'huddle'], [0, 'look', [0, 2, 0]], [0, 'mood', 'fear']], goose: [[0, 'at', .1, .5, 1.6], [0, 'neck', -.4, .1], [5.6, 'look', [0, 2, 0]]],
    r9thrale: [[0, 'at', .92, -.35, -.5], [0, 'up', .04], [0, 'pose', 'hunch'], [0, 'look', [.8, .4, .3]], [0, 'mood', 'fear'], [3.2, 'pose', 'comfort'], [3.4, 'look', [.6, .5, .5]], [5.4, 'look', [0, 2, 0]], [7.4, 'look', [.6, 2.0, 1]], [8.2, 'mood', 'fear'], [9.4, 'pose', 'huddle']],
  },
  say: [[3.5, 'thrale', 'No. No, no. Not mine.', { d: 1.7 }], [7.7, 'thrale', 'Please.', { d: 1 }]],
  sfx: [[0, 'rain', { dur: 9.4 }], [0, 'wind', { dur: 9.8, vol: .8 }], [.7, 'lampoff'], [1.5, 'lampoff'], [2.2, 'lampoff'], [3.1, 'lampoff'], [4.4, 'lampoff'], [5.0, 'lampoff'], [2.6, 'thunder'], [6.0, 'gust', { dur: 2.4 }], [6.2, 'steam', { vol: .6 }], [9.1, 'lampoff']], house: [[6.2, 'gasp', 1.4], [9.1, 'lean', 2]],
  music: [[0, 'chase', { mood: 'uneasy', tempo: 126, dur: 5 }]],
  add(B) { R9.rain(B, { vel: [-13, -18, 4], k: (t) => 1 - sstep(8.6, 9.6, t) }); const off = [2.2, 1.5, .7, 3.1, 4.4, 5.0, 9.1]; R9.lamps(B, (i, t) => { const u = t - off[i]; return u > .22 ? 0 : u > -.5 ? .45 + .5 * Math.abs(Math.sin(t * 31 + i)) : 1; }); B.burst({ t0: 6.15, at: [0, 2.0, 0], vel: [.3, .9, 0], spread: [.4, .4, .4], g: .3, drag: 1.2, n: 60, life: 2.2, size: .13, stag: .5, col: '#9fb0cc', k: .3 }); return { f: R9.bolts(B, [[2.6, 6, -30]]) }; },
  run(F, t, L) { const D = F.set; D.storm = 1; D.deck = 0; D.down = 82; D.lift = -20 - t; D.near = .8; D.drift = 7; D.out = 1; D.b.heat = t < 6.2 ? .7 + .3 * Math.sin(t * 19) : Math.max(0, .5 - (t - 6.2) * 1.6); D.b.lid = 1; R9.rock(F, 2.2 * (1 - sstep(8, 10, t)) + .15); R9.flash(F, F.add.f(t), L); } },

/* ---------- the dark ---------- */
{ at: 90.6, set: 'r9high', light: [[0, Object.assign({}, DARK, { sunK: .12, hemiK: .1 })], [2.0, DARK, 2.4], [24.4, NIGHTLIGHT, .8]], wind: [[0, .5]],
  cam: [
    [0, { on: 'r9thrale', size: .7, dir: -30, keyK: .1, hand: .2, to: { size: .56 }, ease: 'lin' }],
    [5.0, { p: [-2.7, 1.5, 2.9], l: [.1, .95, -.3], fov: 34, keyK: .22, hand: .3 }],
    [8.2, { on: 'pip', size: .6, dir: 60, keyK: .26 }],
    [10.2, { on: 'r9thrale', size: .62, dir: -38, keyK: .24, off: [.1, 0] }],
    [14.2, { p: [.25, 1.05, 1.75], l: [.28, .8, -.35], fov: 36, keyK: .3, focus: 'pip', dof: .2 }],
    [16.0, { on: 'pip', size: .56, dir: 74, keyK: .32 }],
    [18.4, { p: [.36, 1.0, .82], l: [.42, .74, -.25], fov: 32, keyK: 2.4, focus: [.45, .75, -.25], dof: .2, hand: .2 }],
    [20.9, { on: 'wren', size: .56, dir: 62, keyK: .32 }],
    [23.8, { p: [-.05, 1.12, 1.15], l: [.84, .98, -.4], fov: 34, keyK: .24, to: { p: [.05, 1.12, 1.0] }, ease: 'lin' }],
    [28.6, { on: 'r9thrale', size: .54, dir: -44, keyK: .2 }],
    [31.0, { p: [-1.0, 1.05, 2.2], l: [.1, 1.02, -.3], fov: 38, keyK: .26, to: { l: [.1, 1.2, -.3] } }],
    [34.2, { on: 'r9thrale', size: .54, dir: -40, keyK: .22 }],
    [35.9, { p: [-.9, .85, 1.3], l: [.15, 1.65, -.1], fov: 36, keyK: .25 }],
  ],
  cast: {
    wren: [[0, 'at', -.72, -.1, 1.35], [0, 'pose', 'rail'], [0, 'look', [0, 1, 0]], [2, 'look', 'r9thrale'], [19.4, 'look', 'pip'], [21.2, 'mood', 'surprised'], [22.9, 'mood', 'calm'], [23.4, 'look', 'r9thrale'], [31.2, 'look', [0, 1.95, 0]], [32.6, 'look', 'r9thrale'], [36, 'look', [0, 1.95, 0]]],
    pip: [[0, 'at', -.12, -.12, 1.5], [0, 'pose', 'huddle'], [0, 'look', [1, 1, 0]], [0, 'mood', 'fear'], [6.4, 'pose', 'idle'], [6.6, 'look', 'r9thrale'], [7.6, 'mood', 'sad'], [13.4, 'look', [.2, .8, -.2]], [13.6, 'pose', 'pull'], [15.0, 'pose', 'give'], [15.2, 'look', 'r9thrale'], [15.4, 'mood', 'calm'], [18.6, 'pose', 'idle'], [21.6, 'look', 'wren'], [23.6, 'look', 'r9thrale'], [25.8, 'mood', 'surprised'], [27, 'mood', 'smile'], [34.6, 'do', 'pull', 1.2], [36, 'look', [0, 1.95, 0]], [31.6, 'look', [0, 1.95, 0]], [33, 'look', 'r9thrale']],
    goose: [[0, 'at', -.25, .48, 1.3], [0, 'look', [1, 1, 0]], [16, 'look', 'pip'], [26, 'look', 'r9thrale'], [36, 'look', [0, 1.95, 0]]],
    r9thrale: [[0, 'at', .86, -.3, -1.1], [0, 'up', 0], [0, 'pose', 'huddle'], [0, 'look', [.2, 1, 1]], [0, 'mood', 'fear'], [2.0, 'look', [1.4, 1, 1]], [3.4, 'look', [-.4, 1.2, 1]], [6.9, 'look', 'pip'], [10.4, 'look', [.3, .7, .6]], [10.4, 'mood', 'sad'], [13.6, 'look', 'pip'], [17.0, 'look', [.4, .8, -.2]], [18.6, 'pose', 'holdbox'], [23.8, 'look', [.6, .7, -.2]], [24.3, 'hold', 'R', 'r9night'], [24.3, 'pose', 'holdbox'], [24.6, 'mood', 'calm'], [26.8, 'look', 'pip'], [29.2, 'look', [.6, .7, -.2]], [32.2, 'look', [0, 1.95, 0]], [32.8, 'mood', 'fear'], [33.6, 'look', 'wren'], [35.0, 'look', 'pip'], [35.4, 'mood', 'calm'], [35.8, 'at', .5, -.12, -1.2], [35.8, 'pose', 'lampup'], [35.8, 'look', [0, 1.95, 0]]],
  },
  say: [[2.4, 'thrale', 'Is anybody...', { d: 1.2 }], [4.0, 'thrale', 'I cannot find the...', { d: 1.3 }], [6.6, 'pip', 'Mrs Thrale?', { d: 1.2 }], [10.5, 'thrale', 'I do not care for it.', { d: 1.6 }], [12.4, 'thrale', 'I never have. I only...', { d: 1.6 }], [14.7, 'pip', 'Hold this end.', { d: 1.3 }], [16.4, 'pip', 'I am on the other one.', { d: 1.9 }], [21.7, 'pip', 'What?', { d: .8 }], [22.7, 'wren', 'Nothing.', { d: 1 }], [25.9, 'thrale', 'This one is not for sale.', { d: 1.8 }], [29.0, 'thrale', 'I was six.', { d: 1.5 }], [32.8, 'thrale', 'It might go out.', { d: 1.3 }], [34.35, 'wren', 'It might.', { d: 1 }]],
  music: [[14.6, 'lullaby', { mood: 'tender', tempo: 54, dur: 9 }], [24.4, 'lullaby', { mood: 'soft', tempo: 58, swell: .8, dur: 12.4 }]],
  sfx: [[0, 'wind', { dur: 37, vol: .22 }], [4.8, 'creak', { soft: 1 }], [9.2, 'thunder', { vol: .2 }], [15, 'cloth'], [18.8, 'cloth', { vol: .6 }], [24.4, 'lampon'], [35.0, 'cloth', { vol: .5 }]], house: [[1, 'lean', 5], [17.4, 'sob', 5], [22.8, 'laugh', 1.6], [29.8, 'sob', 4], [35.4, 'lean', 2]],
  add(B) { const up = (id) => (t, F) => R2.hand(F, id, 'L'), free = (t, F) => (t < 16.8 ? R2.hand(F, 'pip', 'R') : up('r9thrale')(t, F)); scarf(B, (t) => (t < 13.8 ? 0 : 1), free); const lit = (t) => (t < 24.3 ? 0 : t < 24.6 ? .5 : 1 - .3 * Math.abs(Math.sin(t * 9)) * (t > 32.4 && t < 34 ? 1 : .1)), nl = nightLamp(B, lit); for (const [L, at, to] of [[[.6, 2.2, 3.9, 6.0, 10.5, 12.4], [.7, 1.12, -.18], [-.25, .05, .2]], [[6.6, 9.0, 16.4], [.0, .86, -.1], [.3, .06, .08]], [[7.8, 22.6], [-.58, 1.02, -.05], [.25, .05, .1]]]) R9.breath(B, L, at, to); return { nl }; },
  run(F, t) { const D = F.set; D.storm = 1; D.deck = 0; D.down = 82; D.lift = -30 - t * .3; D.near = .95; D.drift = 1; D.out = 1; D.b.heat = 0; D.b.lid = 1; R9.rock(F, .22); F.add.nl(F, t); const g = .0 + 1.0 * Math.exp(-Math.pow((t - 5.6) * 2.4, 2)) + .5 * Math.exp(-Math.pow((t - 8.9) * 3, 2)); F.stage.hemi.intensity += g * .5; F.stage.sun.intensity += g * .8; } },

/* ---------- up through the top ---------- */
{ at: 127.6, set: 'r9high', light: [[0, Object.assign({}, DARK, { hemiK: .6, keyK: .5 })], [2.4, ABOVE, 1.4], [13.7, Object.assign({}, ABOVE, { hemiK: 1.7, hemiS: '#6a78a8', hemiG: '#544a58' }), .5], [21.8, ABOVE, .01]], wind: [[0, 2]],
  cam: [
    [0, { p: [-10, -2, 19], l: [0, 5, 0], fov: 40, to: { p: [-10.5, -1, 20], l: [0, 6.5, 0] } }],
    [2.7, { p: [9, 1.0, 19], l: [-1.5, 5.4, -10], fov: 48, to: { p: [10, 3.2, 24], l: [-1.5, 8.5, -20] }, ease: 'out' }],
    [6.0, { p: [0, 13, -6], l: [0, 14.6, -50], fov: 34, dof: 0, keyK: 0 }],
    [8.1, { p: [.6, 1.35, -3.2], l: [-.1, .95, -.2], fov: 38, keyK: 1.1 }],
    [9.6, { p: [1.5, 12, -10], l: [.2, 14.2, -50], fov: 32, keyK: 0, dof: 0 }],
    [12.0, { on: 'wren', size: .62, dir: 176, keyK: 1.15 }],
    [13.7, { p: [2.9, .75, 4.0], l: [-.4, 2.6, -8], fov: 48, keyK: .9 }],
    [15.8, { p: [-9, 7, 16], l: [0, 9.5, -26], fov: 44, to: { p: [-10, 8, 18], l: [0, 11, -34] } }],
    [19.0, { p: [-1, 12, -8], l: [-1.2, 13.6, -50], fov: 38, keyK: 0, dof: 0 }],
    [21.9, { p: [-.9, 1.2, -2.9], l: [-.35, .98, -.2], fov: 32, keyK: 1.15, focus: 'wren', dof: .2 }],
  ],
  cast: {
    wren: [[0, 'at', -.65, -.3, PI], [0, 'look', [0, 15, -44]], [0, 'pose', 'rail'], [8.1, 'mood', 'calm'], [13.4, 'pose', 'heave'], [15.6, 'pose', 'openarms'], [21.9, 'pose', 'idle'], [22.0, 'mood', 'calm']],
    pip: [[0, 'at', .0, -.35, PI], [0, 'look', [0, 15, -44]], [0, 'mood', 'open'], [0, 'pose', 'rail'], [13.4, 'pose', 'heave'], [15.6, 'pose', 'cheer'], [21.9, 'pose', 'idle']],
    r9thrale: [[0, 'at', .72, -.3, PI], [0, 'look', [0, 15, -44]], [0, 'hold', 'R', 'r9night'], [0, 'pose', 'armR'], [0, 'mood', 'calm'], [8.1, 'mood', 'stare'], [13.4, 'pose', 'heave'], [15.6, 'pose', 'armR']],
    goose: [[0, 'at', -.2, .5, PI], [0, 'up', .1], [5, 'at', 1.35, .1, 2.8], [5, 'up', .66], [5, 'look', [0, 15, -44]], [12, 'look', 'wren']],
    moon: [[0, 'size', 11], [0, 'off'], [2.65, 'on'], [0, 'sky', 0, 15, -50], [0, 'dim', 1.13], [0, 'cold', 1], [0, 'mood', 'sleepy'], [6.3, 'mood', 'surprised'], [7.6, 'mood', 'sad'], [16.0, 'mood', 'surprised'], [18.6, 'mood', 'shut'], [20.0, 'mood', 'calm'], [20.3, 'look', [-12, 8, -20]], [0, 'coat', 0], [18.9, 'coat', .05], [19.0, 'coat', .43, 1.0]],
  },
  say: [[6.5, 'moon', 'Is somebody there?', { d: 1.5 }], [8.5, 'wren', 'Your tailor.', { d: 1 }], [9.9, 'moon', 'I am so sorry. I have nearly stopped.', { d: 2 }], [12.2, 'wren', 'Arms out, please.', { d: 1.4 }], [20.2, 'moon', 'What is it made of?', { d: 1.5 }], [22.1, 'wren', 'Everybody.', { d: 1.4 }]],
  music: [[.1, 'wren', { mood: 'grand', tempo: 88, swell: 1, dur: 5.6 }], [6.0, 'moon', { mood: 'cold', tempo: 58, dur: 7 }], [13.7, 'moon', { mood: 'grand', tempo: 76, swell: 1, dur: 7 }]],
  sfx: [[0, 'gust', { dur: 2.5 }], [.05, 'fire', { dur: 5 }], [2.8, 'shimmer'], [14.0, 'cloth'], [14.6, 'gust', { dur: 3.4 }], [15.8, 'cloth'], [18.8, 'cloth'], [19.2, 'thud', { vol: .4 }]], house: [[.2, 'clap', 2.6], [3, 'gasp', 2.4], [16, 'gasp', 2.4], [21.4, 'laugh', 1.6], [23, 'laugh', 1.2]],
  add(B) {
    const l = nightLamp(B, () => .55), C = R8.coat(B, { size: 17, n: 60, k: 1.3, at: (u, v) => [u, v, 0] }), S = R8.sleeve(B, { r: .95, r1: .7, flat: .45, n: 60, k: .8 }); let s = 0, T = 0; C.at = (u, v) => { const e = s, z = lerp(1.0, 18, sstep(0, .75, e)), cx = Math.sin(e * PI) * 2.4, cy = lerp(1.6, 15, e) + Math.sin(e * PI) * 3.5, cz = lerp(-1.4, -38.6, e), w = 1 - .75 * sstep(.8, 1, e), roll = (1 - e) * 1.0 + .2 * Math.sin(T * 2), wrap = 11.4, ux = u * z, vy = (v - .5) * z; const x = ux * Math.cos(roll) - vy * Math.sin(roll), y = ux * Math.sin(roll) + vy * Math.cos(roll), dep = sstep(.7, 1, e) * (wrap - Math.sqrt(Math.max(4, wrap * wrap - Math.min(118, x * x + y * y)))); return [cx + x, cy + y, cz - dep + w * z * .055 * (Math.sin(u * 7 + T * 6) + Math.sin(v * 9 - T * 7.3) + .6 * Math.sin(u * 13 - v * 5 + T * 9))]; };
    return { run(F, t) { T = F.t; s = key([[0, 0], [14.0, .3, 1.8, 'in'], [15.8, 1, 3.2]], t); const on = t > 14.0 && t < 19.05; C.m.visible = C.g.visible = on; if (on) { C.drape(); const z = lerp(1, 18, sstep(0, .75, s)) / 17; for (const b of C.btn) b.scale.setScalar(z); } if (t > 14.4) { const a = t < 19 ? C.at(.62, .6) : [-10, 11, -48], m = (i) => { const u = i / 5; return [lerp(a[0], -1.3, u) + Math.sin(u * 7 + T * 2) * 1.6 * Math.sin(u * PI), lerp(a[1], .7, u) - Math.sin(u * PI) * (t < 19 ? 1 : 6) + Math.sin(u * 9 - T * 2.6) * .9 * Math.sin(u * PI), lerp(a[2], 0, u)]; }; S.set([0, 1, 2, 3, 4, 5].map(m)); } else S.hide(); }, l };
  },
  run(F, t) { const D = F.set, y = key([[0, -13], [.2, -2, 2.6, 'in'], [2.7, -7.5], [2.8, -9.5, 3]], t); D.storm = t < 2.7 ? 1 : 0; D.near = .9; D.lift = -30 + t * 14; D.drift = 1; D.deck = t < 2.7 ? 0 : key([[0, -1], [2.7, -1], [2.75, -10, 2.2, 'out']], t); D.down = 200; D.out = 1; D.b.heat = key([[0, .1], [.12, 1.7, .4, 'out'], [1.6, 1.15, 2]], t); D.b.lid = 1; D.b.pile = 1 - sstep(13.9, 14.7, t); void y; R9.rock(F, .2); F.add.l(F, t); R9.coat(F, { glow: .35, last: 0, ash: .46 }); } },

/* ---------- one short ---------- */
{ at: 151.2, set: 'r9high', light: ABOVE, wind: [[0, 2]],
  cam: [
    [0, { p: [7.5, 5.4, 13], l: [-1.0, .2, -5], fov: 44, to: { p: [6.5, 5.0, 12] } }],
    [2.7, { on: 'pip', size: .5, dir: 8, keyK: 1.0, up: .02 }],
    [4.3, { p: [.28, 60.42, .42], l: [0, 60.02, .0], fov: 30, keyK: .5, hand: .15, dof: .2, focus: [0, 60, 0] }],
    [6.5, { on: 'wren', size: .5, dir: -20, keyK: 1.0, hand: .2 }],
    [8.4, { p: [-2.5, 1.5, .55], l: [-.35, 1.02, -.9], fov: 34, keyK: .9, focus: 'wren', dof: .15, to: { p: [-2.2, 1.45, .35] } }],
    [10.0, { p: [20.34, 60.56, .62], l: [19.98, 60.09, -.05], fov: 34, keyK: .9, hand: .1, to: { p: [20.3, 60.5, .54] } }],
  ],
  cast: {
    wren: [[0, 'at', -.55, -.4, PI], [0, 'look', [-.5, 1.4, -1.6]], [0, 'pose', 'oversill'], [2.0, 'pose', 'pocket'], [2.6, 'face', .3], [2.6, 'look', [-.4, .75, .2]], [6.4, 'pose', 'comfort'], [6.6, 'mood', 'sad'], [7.6, 'mood', 'calm'], [8.0, 'look', 'pip'], [8.4, 'face', PI], [8.4, 'hold', 'R', 'needle'], [8.4, 'pose', 'reach'], [8.4, 'look', [-.45, 1.0, -1.4]]],
    pip: [[0, 'at', .1, -.35, PI - .3], [0, 'look', [-.5, 1.3, -1.6]], [2.6, 'face', .2], [2.6, 'look', [-.3, 1.0, -.9]], [3.6, 'look', 'wren'], [3.6, 'mood', 'sad'], [8.4, 'face', PI + .3], [8.4, 'look', [-.4, 1, -1.2]]],
    r9thrale: [[0, 'at', .8, -.3, PI + .5], [0, 'look', [-.4, 1, -1.3]], [0, 'hold', 'R', 'r9night'], [0, 'pose', 'armR'], [8.4, 'at', .55, -.45, PI + .9], [8.4, 'pose', 'lampup'], [8.4, 'look', [-.4, 1, -1.2]], [8.4, 'mood', 'calm']],
    goose: [[0, 'at', 1.35, .35, 2.6], [0, 'up', .66], [0, 'look', [-.5, 1.3, -1.6]]],
    moon: [[0, 'size', 10], [0, 'sky', 0, -5.2, -9.75], [0, 'dim', 1.13], [0, 'cold', 1], [0, 'coat', .47], [0, 'mood', 'sleepy'], [0, 'look', [0, 6, 4]], [1.0, 'coat', .38, 1.6], [8.4, 'coat', .5]],
  },
  say: [[.3, 'moon', 'It will not stay shut.', { d: 1.6 }], [2.9, 'pip', 'It is one button...', { d: 1.3 }], [9.0, 'moon', 'Take your time.', { d: .95 }]],
  music: [[.2, 'moon', { mood: 'uneasy', tempo: 58, dur: 3.4 }], [4.4, 'lullaby', { mood: 'whistle', tempo: 58, swell: .8, dur: 8 }]],
  sfx: [[0, 'wind', { dur: 12, vol: .35 }], [.8, 'cloth'], [5.0, 'tick', { vol: .5 }], [10.5, 'stitch', { n: 2 }], [11.4, 'stitch', { n: 2 }]], house: [[4.6, 'gasp', 1.6], [6.6, 'sob', 4], [10.2, 'lean', 2]],
  add(B) {
    const l = nightLamp(B, () => 1), S = R8.sleeve(B, { r: .9, r1: .24, flat: .3, n: 60, k: .8 }); scarf(B, () => 1, (t, F) => R2.hand(F, 'r9thrale', 'L'));
    /* in her hand */ const palm = B.put(k => { const c = '#eec4a2'; k.lump(.19, c, { sy: .32, sz: 1.05, y: -.055, det: 3, lump: .03 }); for (let i = 0; i < 4; i++) k.tube([[-.13 + i * .082, -.05, -.13], [-.145 + i * .09, -.02, -.26], [-.14 + i * .086, .045, -.33 + Math.abs(i - 1.6) * .02]], [.044, .04, .034], c, { seg: 10 }); k.tube([[.15, -.05, .02], [.23, -.01, -.06], [.24, .05, -.14]], [.05, .042, .034], c, { seg: 10 }); k.cyl(.15, .17, .5, '#d8a62c', { y: -.07, z: .2, rx: PI / 2 - .12, seg: 18 }); k.cyl(.16, .16, .05, '#f3ead2', { y: -.06, z: .16, rx: PI / 2 - .12, seg: 18 }); }, { y: 60 }), b = B.put(q => R6.button(q, .085, { y: .008, ry: .4 }), { y: 60.005 }); void palm; B.lamp([.35, 60.5, .25], { r: 0, halo: 0, i: .9, far: 2.5, c: '#ffc98a' }); B.lamp([-.4, 60.4, -.4], { r: 0, halo: 0, i: .9, far: 2.5, c: '#9fb8ff' });
    /* and on the coat */ const T = R8.quilt(), g = new THREE.PlaneGeometry(3, 2.4, 60, 40); g.rotateX(-PI / 2); { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { P.setY(i, .02 * Math.sin(P.getX(i) * 5 + P.getZ(i) * 3) + .014 * Math.sin(P.getZ(i) * 9)); U.setXY(i, U.getX(i) * .52 + .55, U.getY(i) * .42 + .1); } g.computeVertexNormals(); } const c = B.mesh(g, new THREE.MeshLambertMaterial({ map: T, emissive: '#fff', emissiveMap: T.glow, emissiveIntensity: .8 }), { big: 1 }); c.userData.own = 0; c.userData.dropMat = 1; c.receiveShadow = false; c.position.set(20, 59.985, 0);
    B.put(k => { for (let i = 0; i < 24; i++) k.box(.40, .03, .105, i % 2 ? '#9a2028' : '#a92a30', { x: .02 + .004 * Math.sin(i), y: .012 + .012 * Math.sin(i * .9), z: -1.2 + i * .1, r: .012 }); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) k.box(.009, .007, .05, '#8ff0dc', { x: .02 + s * .17, y: .046 + .012 * Math.sin(i * .82), z: -1.2 + i * .092, r: .002, glow: .8 }); }, { x: 20, y: 59.985 }); const bt = B.put(q => R6.button(q, .11, { ry: .1 }), { x: 20.02, y: 60.05 }), nd = B.put(q => { q.tube([[0, 0, 0], [0, .34, 0]], .0055, '#e9edf4', { seg: 6 }); }, {}), hd = B.put(q => { const s = '#eec4a2'; q.lump(.085, s, { x: -.14, y: .33, z: -.09, sy: .7, sz: 1.2, det: 2, lump: .04 }); for (const [x, z] of [[.004, -.02], [-.03, -.05], [-.06, -.085]]) q.tube([[-.1, .35, -.07], [x - .03, .35, z], [x, .27, z + .01]], [.034, .03, .024], s, { seg: 10 }); q.tube([[-.17, .33, -.13], [-.42, .42, -.4]], [.075, .11], '#d8a62c', { seg: 14 }); q.tube([[-.165, .33, -.125], [-.19, .335, -.155]], [.08, .082], '#f3ead2', { seg: 14 }); }, {}); B.lamp([20.5, 60.55, .15], { r: 0, halo: 0, i: 3.4, far: 3, c: '#ffbd74' });
    R6.rope(B, () => [20.02, 60.08, 0], (t) => [nd.position.x, nd.position.y + .33, nd.position.z], { w: .005, c: '#8ff5e2', glow: 1.5, sag: -.02, wave: .012, k: (t) => (t > 10 ? 1 : 0) });
    return { l, run(F, t) { const T_ = F.t, u = clamp((t - 10.3) / .75, 0, 9), p = u % 1, dn = p < .5 ? sstep(0, .4, p) : 1 - sstep(.55, 1, p); nd.position.set(20.02 + (Math.floor(u) % 2 ? .03 : -.03), 60.07 + .30 * (1 - dn), .02 * (Math.floor(u) % 2 ? 1 : -1)); hd.position.copy(nd.position); nd.rotation.z = hd.rotation.z = -.12; bt.position.y = 60.045 + .06 * (1 - sstep(10.0, 10.4, t)); b.rotation.y = .3 * sstep(4.3, 6.5, t); S.set([[-9.4, -3.4, -9], [-8, -6, -4], [-5, -5, -1], [-2.6, -1.4, .9], [-1.75, .4, .7], [-1.3, .95, .6], [-1.05, .5, .65]].map((q, i) => [q[0] + Math.sin(T_ * 1.3 + i) * .2 * (i < 3 ? 1 : 0), q[1] + Math.sin(T_ + i * 2) * .3 * (i < 3 ? 1 : 0), q[2]])); } };
  },
  run(F, t) { const D = F.set; D.storm = 0; D.deck = -13; D.down = 200; D.lift = 0; D.b.heat = 1; D.b.lid = 1; D.b.pile = 0; R9.rock(F, t > 4.3 && t < 6.5 || t > 10 ? 0 : .2); F.add.l(F, t); R9.coat(F, { glow: .3, last: 0, ash: .46 }); } },

/* ---------- light ---------- */
{ at: 163.2, set: 'r9high', light: [[0, ABOVE], [1.4, LIT, 4.2]], wind: [[0, 1]],
  cam: [
    [0, { p: [-2.3, 1.5, 1.6], l: [-.3, 1.0, -1.1], fov: 34, keyK: .9 }],
    [2.0, { p: [2, 7, 17], l: [0, -2.2, -9], fov: 42, keyK: .5, dof: 0, to: { p: [2.4, 8, 19] }, ease: 'lin' }],
    [5.8, { p: [.4, 1.35, -3.0], l: [.05, 1.0, -.2], fov: 38, keyK: 1.2, keyC: '#fff0d0' }],
    [8.2, { p: [0, 2, 10], l: [0, -4.2, -9.7], fov: 50, keyK: 0, dof: 0 }],
    [10.7, { on: 'r9thrale', size: .74, dir: 160, up: .1, keyK: 1.3, keyC: '#fff0d0' }],
    [13.0, { p: [16, 9, 36], l: [0, 1, -8], fov: 42, dof: 0, to: { p: [26, 17, 58], l: [0, -2, -10] }, ease: 'in', keyK: 0 }],
  ],
  cast: {
    wren: [[0, 'at', -.55, -.42, PI], [0, 'hold', 'R', 'needle'], [0, 'pose', 'reach'], [0, 'look', [-.45, 1, -1.4]], [.9, 'pose', 'idle'], [2, 'hold', 'R', null], [2, 'look', [0, -2, -3]], [5.8, 'mood', 'smile'], [7.2, 'pose', 'heart']], pip: [[0, 'at', .1, -.35, PI], [0, 'look', [-.4, 1, -1.2]], [2, 'look', [0, -2, -3]], [2, 'mood', 'open'], [6.4, 'mood', 'laugh'], [7.4, 'look', 'wren']],
    r9thrale: [[0, 'at', .72, -.32, PI + .2], [0, 'hold', 'R', 'r9night'], [0, 'pose', 'lampup'], [0, 'look', [-.4, 1, -1.2]], [1.6, 'pose', 'holdbox'], [2, 'look', [0, -2, -3]], [5.6, 'mood', 'surprised'], [10.6, 'look', [.6, .75, -.75]], [10.7, 'mood', 'calm'], [11.5, 'mood', 'blow', .8], [12.3, 'mood', 'smile']],
    goose: [[0, 'at', 1.35, .35, 2.6], [0, 'up', .66], [0, 'look', [0, -2, -3]], [14, 'look', null]],
    moon: [[0, 'size', 10], [0, 'sky', 0, -5.2, -9.75], [0, 'dim', 1.13], [1.6, 'dim', 0, 5.0], [0, 'cold', 1], [3, 'cold', .1, 4], [0, 'coat', .5], [2.0, 'coat', .44, 5], [0, 'mood', 'sleepy'], [2.4, 'mood', 'surprised'], [4.6, 'mood', 'shut'], [8.2, 'mood', 'smile'], [0, 'look', [0, 6, 6]]],
  },
  say: [[.4, 'wren', 'There.', { d: 1.1 }], [2.9, 'moon', 'Oh.', { d: 1.2 }], [8.6, 'moon', 'It fits.', { d: 1.6 }]],
  cards: [[13.8, 2.9, { style: 'soft', big: 'End of reel nine.', size: 58, at: .88 }]], fade: [[15.4, 'out', 1.35]],
  music: [[1.4, 'moon', { mood: 'grand', tempo: 66, swell: 1, dur: 15 }]], sfx: [[1.4, 'shimmer'], [2.4, 'harp'], [4, 'shimmer'], [5.4, 'shimmer'], [11.7, 'lampoff', { soft: 1 }], [13, 'sea', { dur: 4, vol: .5 }]], house: [[2.8, 'gasp', 3], [6, 'sob', 5], [12, 'clap', 5]],
  add(B) { const l = nightLamp(B, (t) => (1 - .5 * sstep(4, 8, t)) * (1 - sstep(11.7, 11.8, t))), S = R8.sleeve(B, { r: .9, r1: .24, flat: .3, n: 60, k: .9 }); scarf(B, () => 1, (t, F) => R2.hand(F, 'r9thrale', 'L')); B.air({ at: [0, 1, -3], box: [18, 12, 14], vel: [.1, .25, .1], n: 260, size: .02, col: '#fff0c8', add: 1, k: (t) => sstep(2, 5, t) * .9 }); B.burst({ t0: 11.75, at: [.62, .95, -.75], vel: [0, .4, 0], spread: [.05, .1, .05], g: .1, drag: .6, n: 14, life: 1.6, size: .04, stag: .3, col: '#cfd6e6', k: .35 }); return { l, run(F) { const T_ = F.t; S.set([[-9.4, -3.4, -9], [-8, -6, -4], [-5, -5, -1], [-2.6, -1.4, .9], [-1.75, .4, .7], [-1.3, .95, .6], [-1.05, .5, .65]].map((q, i) => [q[0] + Math.sin(T_ * 1.3 + i) * .2 * (i < 3 ? 1 : 0), q[1] + Math.sin(T_ + i * 2) * .3 * (i < 3 ? 1 : 0), q[2]])); } }; },
  run(F, t) { const D = F.set; D.storm = 0; D.deck = -13; D.down = 200; D.b.heat = 1; D.b.lid = t > 10.7 ? 0 : 1; D.b.pile = 0; R9.rock(F, .15); F.add.l(F, t); R9.coat(F, { glow: key([[0, .3], [1.2, 1, 2]], t), last: 1, ash: lerp(.46, 1, sstep(1.4, 5, t)), pop: [0, Math.exp(-Math.pow((t - 1.5) * 1.6, 2)) + .25 * sstep(1.5, 3, t)] }); } },
] });
void ALL; void last;
FILM.props.r9shears = () => { const k = new V.Kit('r9shears'); for (const s of [-1, 1]) k.group({ y: -.05, z: .05, rx: 1.1, rz: s * .22 }, () => { k.slab([[-.014, 0], [.012, 0], [.002, .19]], .006, '#d3d9e4', { y: .0, bevel: .001, tex: 7 }); k.geo(new THREE.TorusGeometry(.03, .008, 6, 14), '#3a2a34', { x: s * -.012, y: -.045 }); }); return k; };
}
