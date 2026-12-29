/* ============================================================
   REEL FOUR: THE SLOW TRAIN NORTH (its train is 86f-film-r04-sets.js; docs/dev/GARDEN_CINEMA.md says how to read a reel)
     0    the train goes over the viaduct, slowly. Somebody has been left behind, and is gaining
     17   the dining car: it is empty, and very full. A widow with a moustache. Soup
     87   the engine is overtaken
     94   four berths. Whose is the blue coat?
     139  snow, and something on the line
   ============================================================ */
{
const PI = Math.PI, H = PI / 2, V0 = 2.3;   // V0: how slow the slow train is, in paces a second
const bowls = (B) => { const L = [[.24, -.85], [-.24, -.72], [-.24, -1.17]].map(([x, z]) => B.put(k => { k.turn([[.045, 0], [.1, .045], [.106, .055], [.098, .05], [.04, .01], [0, .01]], '#f4efe2', { seg: 22 }); k.turn([[.135, 0], [.138, .008], [0, .006]], '#f4efe2', { seg: 22 }); k.cyl(.093, .093, .004, '#b5662e', { y: .042, seg: 20 }); for (let i = 0; i < 5; i++) k.lump(.014, ['#d98a3a', '#7a9a4a'][i % 2], { x: Math.cos(i * 2.4) * .05, y: .046, z: Math.sin(i * 2.4) * .05, det: 0, sy: .5 }); }, { x, y: .647, z })); return L; };
const DINE = { roll: 1 };

FILM.reel(4, { title: 'The Slow Train North', scenes: [
/* ---------- the viaduct ---------- */
{ at: 0, set: 'r4bridge', light: [[0, { like: 'dim', hemiK: 1.7, sunK: 1.15, fogN: 50, fogF: 260, keyK: .8 }]],
  cam: [
    [0, { p: [-7, -7.5, 41], l: [-3, -2.2, 0], fov: 38, to: { p: [-2, -5.5, 37], l: [1, -1.6, 0] }, ease: 'lin' }],
    [8.2, { p: [14.5, 2.3, 4.6], l: [4, 1.7, 0], fov: 36, to: { p: [14.9, 2.2, 4.3], l: [6, 1.7, 0] }, ease: 'lin' }],
    [12.6, { p: [-24.6, 1.5, 3.7], l: [-20.2, .9, 0], fov: 34, to: { p: [-22.2, 1.35, 3.4], l: [-17.8, .8, 0] }, ease: 'lin', keyK: 1.3 }],
  ],
  cast: { moon: [[0, 'size', 11], [0, 'sky', 26, 47, -150], [0, 'dim', .6], [0, 'cold', .85], [0, 'mood', 'sleepy'], [3, 'mood', 'sniffle'], [5, 'mood', 'sad'], [0, 'look', [0, 0, 0]]],
    r4goose: [[0, 'at', -27.5, 0, H], [0, 'pace', 2.0], [0, 'up', .06], [12, 'at', -21.4, 0, H], [12, 'to', -15.6, 0, { by: 17.4 }], [12, 'neck', 1], [14.9, 'look', 'lens'], [15.8, 'look', null]] },
  cards: [[1.4, 5, { style: 'soft', big: 'Four. The slow train north.', size: 66, at: .93 }]], fade: [[0, 'in', 1.8]],
  music: [[.4, 'wren', { mood: 'proud', tempo: 84, swell: .7, dur: 11 }], [12.4, 'goose', { mood: 'sly', tempo: 104, dur: 5 }]],
  sfx: [[0, 'train', { dur: 17, gap: .72 }], [2.2, 'wind', { dur: 10, vol: .5 }], [6.6, 'whistle'], [9, 'steam'], [12.6, 'patter'], [13.9, 'patter'], [15.2, 'patter']], house: [[13.6, 'laugh', 2.4]],
  run(F, t) { const D = F.set; D.x = -13 + t * 1.55 + (t > 8 ? 2 : 0) + (t > 12.6 ? 11 : 0); D.train.puff = 1; D.train.beam = 1.5; if (t > 12.6) D.x = 14.2 + (t - 12.6) * 1.05; } },

/* ---------- the dining car ---------- */
{ at: 17, set: 'r4dine', light: [[0, { like: 'lamplit', hemiK: 1.15, keyK: .75, fogN: 12, fogF: 70 }]],
  cam: [
    [0, { p: [4.5, 1.42, .28], l: [-2, 1.0, -.1], fov: 40, to: { p: [3.4, 1.38, .26] }, ease: 'lin' }],
    [5.2, { p: [-.72, 1.3, -.3], l: [-2.5, 1.0, -.02], fov: 33, focus: 'wren', dof: .3 }],
    [8.0, { on: 'r4steward', size: 'close', dir: -80, up: -.04 }],
    [11.4, { p: [-3.9, 1.55, .3], l: [3, .95, -.25], fov: 44, to: { p: [-3.7, 1.55, .3] }, focus: 6, dof: .1 }],
    [14.2, { p: [-.95, 1.16, -.52], l: [.72, .98, -.87], fov: 30, focus: [.5, 1, -.85], dof: .25, to: { p: [-.75, 1.14, -.56] } }],
    [20.2, { on: 'pip', size: .7, dir: 84 }],
    [22.6, { on: 'wren', size: 'close', dir: 60 }],
    [25.2, { p: [0, 1.22, 2.75], l: [0, .98, -.9], fov: 34, dof: .1 }],
    [30.6, { p: [.95, 1.2, -.2], l: [-.9, .93, -.98], fov: 36, focus: 'pip', dof: .2 }],
    [33.8, { on: 'r4widow', size: .68, dir: -64, off: [.05, 0] }],
    [36.9, { p: [.9, 1.15, 1.1], l: [.2, 1.92, -1.2], fov: 34, to: { p: [.4, 1.2, 1.0] } }],
    [38.9, { on: 'wren', size: .6, dir: 100 }],
    [40.9, { p: [-.28, .93, -.82], l: [.86, .99, -.85], fov: 34, dof: .4, focus: 'r4widow' }],
    [43.5, { p: [-.12, 1.35, -.6], l: [.2, .66, -.84], fov: 32, dof: .3 }],
    [45.6, { p: [0, 1.2, 2.45], l: [0, 1.0, -.9], fov: 34, dof: .06 }],
    [53.2, { p: [-.6, 1.32, .75], l: [.45, 1.02, -.75], fov: 36, focus: 'r4steward', dof: .1 }],
    [57.0, { on: 'r4widow', size: .58, dir: -82 }],
    [60.4, { p: [-1.05, 1.12, -.35], l: [.85, .88, -.9], fov: 32, focus: 'wren', dof: .2, to: { p: [-.8, 1.1, -.4] } }],
    [65.0, { on: 'wren', size: .56, dir: -62 }],
    [67.1, { on: 'r4widow', size: .62, dir: -78, off: [-.08, 0], to: { size: .5 } }],
  ],
  cast: {
    r4steward: [[0, 'at', -4.6, .18, H], [0, 'to', -1.2, .36, { by: 4.6 }], [0, 'hold', 'L', 'cloth'], [4.8, 'face', -1.45], [4.9, 'look', 'wren'], [8.0, 'look', [2.4, 1.2, .4]], [8.3, 'look', [-.6, 1.25, 1.6]], [9.0, 'look', [-1.2, 1.25, -1.6]], [9.9, 'look', 'wren'], [11.5, 'look', [4, 1, 0]], [12.7, 'look', 'wren'], [13.4, 'look', 'r4widow'], [13.6, 'pose', 'show'], [16, 'pose', 'idle'], [22, 'at', 1.2, .2, -2.5], [27.6, 'to', .1, -.02, { by: 29.0, face: PI }], [29.0, 'pose', 'setdown'], [30.5, 'pose', 'idle'], [30.6, 'look', 'pip'], [33.4, 'at', 3.8, .2, -H], [51.4, 'to', .52, .02, { by: 53.4, face: PI - .2 }], [53.6, 'look', [.24, .66, -.85]], [53.6, 'pose', 'setdown'], [55.2, 'pose', 'idle'], [55.2, 'look', 'r4widow'], [57.2, 'at', 3.8, .2, -H]],
    wren: [[0, 'at', -5.0, -.02, H], [.7, 'to', -2.35, .1, { by: 5.0 }], [4.8, 'look', 'r4steward'], [11.4, 'look', [3, 1, -.4]], [12.8, 'look', 'r4steward'], [13.6, 'look', 'r4widow'], [14.0, 'sit', -.86, -.72, .43, H], [14, 'look', 'r4widow'], [20.2, 'mood', 'calm'], [23.6, 'mood', 'calm'], [26, 'look', [.2, .7, -.8]], [28.0, 'look', 'r4widow'], [30.4, 'look', 'r4steward'], [33, 'look', 'r4widow'], [40.4, 'mood', 'own'], [42.6, 'look', [.24, .7, -.85]], [44, 'look', [1.6, 1.0, -.5]], [47.0, 'look', 'r4goose'], [51.2, 'look', [-.24, .66, -.72]], [53, 'look', 'r4steward'], [55, 'look', 'r4widow'],
      [60.4, 'sit', .86, -.7, .43, -H], [60.4, 'pose', 'chairmend'], [60.4, 'hold', 'R', 'needle'], [60.4, 'look', [.5, .55, -1.0]], [64.6, 'look', 'r4widow'], [66.2, 'look', [.5, .55, -1.0]], [68.1, 'look', 'r4widow']],
    pip: [[0, 'at', -5.2, .02, H], [1.5, 'to', -2.85, -.12, { by: 5.4 }], [2, 'look', [-1, 1.2, -1.4]], [5, 'look', 'r4steward'], [6.8, 'look', [1, 1, -.6]], [11.4, 'look', [3, 1, .4]], [13.6, 'look', 'r4widow'], [14.0, 'sit', -.86, -1.17, .46, H], [14, 'look', 'r4widow'], [16.6, 'mood', 'surprised'], [20.3, 'mood', 'open'], [22.0, 'look', 'wren'], [23.4, 'mood', 'own'], [24.4, 'look', 'r4widow'], [29, 'look', [-.24, .7, -1.17]], [31.0, 'look', 'r4steward'], [32.6, 'mood', 'wary'], [33.4, 'look', 'r4widow'], [42.8, 'look', [.24, .7, -.85]], [42.9, 'mood', 'surprised'], [44.8, 'look', 'wren'], [46.8, 'look', 'r4goose'], [51.4, 'look', 'wren'], [52.2, 'mood', 'own'], [53, 'look', 'r4steward'], [56, 'look', 'r4widow'], [60.4, 'look', 'wren']],
    r4widow: [[0, 'sit', .86, -.85, .4, -H], [0, 'pose', 'chairread'], [16.0, 'look', 'wren'], [18, 'look', [-3, 1.0, -.6]], [20.2, 'look', 'pip'], [22.4, 'look', 'wren'], [25.2, 'pose', 'sit'], [25.2, 'look', [0, .7, -.8]], [26.2, 'look', 'wren'], [28.6, 'look', 'r4steward'], [30.4, 'look', [.2, .68, -.85]], [33.9, 'look', 'wren'], [36.0, 'look', [.2, 1.95, -1.2]], [38.8, 'look', 'wren'], [40.2, 'hold', 'L', 'notebook'], [40.2, 'hold', 'R', 'pencil'], [40.2, 'pose', 'chairwrite'], [40.9, 'look', [-.1, .55, -.95]], [41.9, 'look', [-1, .95, -.75]], [40.9, 'beard', 'low'], [42.7, 'beard', 'off'], [42.9, 'look', 'lens'], [42.9, 'mood', 'stare'], [44.4, 'hold', 'L', null], [44.4, 'hold', 'R', null], [44.4, 'pose', 'sit'], [44.4, 'look', [-3, 1.05, -.8]], [47.3, 'look', 'r4goose'], [51.0, 'look', [-3, 1.05, -.8]], [53.8, 'look', [.24, .66, -.85]], [55.6, 'look', 'r4steward'], [56.9, 'beard', 'wrong'], [56.9, 'look', [-3, 1.1, -.4]],
      [58.6, 'look', 'wren'], [60.4, 'sit', .86, -1.17, .4, -H], [60.4, 'look', [-3, 1.1, -.6]], [66.2, 'mood', 'sad'], [68.4, 'look', 'wren'], [69, 'mood', 'smile']],
    r4goose: [[0, 'off'], [44, 'on'], [44, 'up', .6], [44, 'at', -4.4, -2.95, H], [45.8, 'to', 4.4, -2.95, { by: 53 }], [44, 'pace', 2.2], [44, 'neck', .8], [48.6, 'look', 'r4widow'], [49.8, 'look', null]],
  },
  say: [
    [5.7, 'wren', 'A table for two, please.', { d: 1.9 }], [9.9, 'r4steward', 'We are very full.', { d: 1.5 }], [14.3, 'r4steward', 'You might share with the widow.', { d: 1.8 }], [18.2, 'r4widow', 'Good evening. I am a widow.', { d: 1.9 }],
    [20.7, 'pip', 'But that is Constable...', { d: 1.7 }], [23.1, 'wren', 'Good evening, madam.', { d: 1.7 }], [26.2, 'r4widow', 'I am not following anybody.', { d: 1.7 }], [28.1, 'wren', 'No.', { d: .9 }],
    [30.8, 'pip', 'What is in it?', { d: 1.2 }], [32.3, 'r4steward', 'Spoons.', { d: 1.2 }], [34.0, 'r4widow', 'And what takes you north, with a whole curtain?', { d: 2.7 }], [39.3, 'wren', 'The train.', { d: 1.3 }], [41.1, 'r4widow', '\u201cThe... train.\u201d', { d: 1.3 }],
    [51.5, 'pip', 'Was that...', { d: .8 }], [52.4, 'wren', 'Soup, Pip.', { d: .9 }], [54.9, 'r4steward', 'Your garnish, madam.', { d: 1.8 }], [57.6, 'r4widow', 'It was my mother\u2019s.', { d: 1.7 }],
    [59.4, 'wren', 'Your hem is down.', { d: 1.4 }], [61.3, 'wren', 'Whoever cut this was in a hurry.', { d: 2 }], [63.5, 'r4widow', 'He did his best.', { d: 1.4 }], [65.6, 'r4widow', 'She.', { d: .9 }], [67.4, 'wren', 'There. Nobody would know you.', { d: 1.8 }],
  ],
  music: [[.2, 'thrale', { mood: 'sly', tempo: 92, dur: 10.6, vol: .8 }], [16.6, 'chase', { mood: 'sly', tempo: 72, dur: 8, vol: .7 }], [46, 'goose', { mood: 'sly', tempo: 84, dur: 6.6 }], [60.6, 'wren', { mood: 'soft', tempo: 72, dur: 9.5 }]],
  house: [[10.6, 'laugh', 2.4], [16.8, 'laugh', 3], [27.6, 'laugh', 1.8], [32.9, 'laugh', 1.8], [40, 'laugh', 1.4], [43.6, 'laugh', 2.2], [47.6, 'laugh', 4], [55.4, 'laugh', 2.2], [66, 'laugh', 1.6]],
  sfx: [[0, 'train', { dur: 70, gap: .72, vol: .5, v: .42 }], [16.2, 'paper'], [29.3, 'peck', { v: .5 }], [29.7, 'peck', { v: .5 }], [30.1, 'peck', { v: .5 }], [37, 'creak', { v: .5 }], [42.95, 'splash', { v: .5 }], [54.2, 'splash', { v: .25 }], [47, 'patter', { v: .5 }], [48.6, 'patter', { v: .5 }], [50.2, 'patter', { v: .4 }], [61.8, 'stitch', { n: 4 }], [66.8, 'scissors', { v: .7 }]],
  add(B) { const P = FILM.r4.paper(B), L = bowls(B), k = B.put(q => { q.group({ rx: -H, s: .82, y: .012 }, () => FILM.r4.beard(q)); }, { x: .24, y: .69, z: -.96 }), fall = B.put(q => FILM.r4.beard(q), { ry: -H }), dish = B.put(q => { q.turn([[.1, 0], [.12, .01], [0, .008]], '#e4ecf0', { seg: 20 }); q.group({ rx: -H, s: .75, y: .035, z: .1 }, () => FILM.r4.beard(q)); }, { x: .24, y: .66, z: -.55 }); B.burst({ t0: 42.98, at: [.24, .69, -.85], vel: [0, .75, 0], spread: [.35, .3, .35], g: -3.4, drag: .4, n: 26, life: .7, size: .012, stag: .06, col: '#c9742e' }); for (let i = 0; i < 3; i++) B.burst({ t0: 57.2 + i * .8, at: [.7, .9, -.85], vel: [0, 0, 0], spread: [.02, .02, .06], g: -3, drag: .1, n: 3, life: .8, size: .01, stag: .3, col: '#c9742e' }); FILM.r4.steam(B, () => [.0, .72, -.95], { n: 10, life: 2.6, vel: [0, .16, 0], s0: .05, s1: .34, k: (t) => (t > 29 && t < 60 ? .42 : 0) }); return { P, L, k, fall, dish }; },
  run(F, t) { const D = F.set, A = F.add; D.dist = F.t * V0; D.frost = 0; D.lampOn = () => 1; const dn = sstep(15.9, 16.6, t); A.P.position.set(.47 - .06 * dn, .99 - .52 * dn, -.85); A.P.rotation.set(0, -H, 0); A.P.rotateX(.05 - .9 * dn); A.P.visible = t < 24.5; A.L.forEach((m, i) => { m.visible = t > 29.2 + i * .4; m.position.y = .647 + .003 * Math.sin(F.t * 9 + i); }); A.L[0].visible = A.L[0].visible && t < 60.3; const u = (t - 42.7) / .26; A.fall.visible = u >= 0 && u < 1; A.fall.position.set(.62 - .3 * u, .83 - .15 * u * u, -.85); A.fall.scale.setScalar(1.1); A.k.visible = t > 42.96 && t < 54.4; A.k.position.y = .69 + .004 * Math.sin(F.t * 3); A.dish.visible = t > 54.4 && t < 56.9; } },

/* ---------- overtaken ---------- */
{ at: 87, set: 'r4line', light: [[0, { like: 'dim', hemiK: 1.75, sunK: 1.2, fogN: 14, fogF: 80, keyK: .9 }]],
  cam: [
    [0, { p: [8.4, .75, 4.3], l: [2.6, 1.35, .6], fov: 40, to: { p: [9.4, .8, 4.0], l: [3.2, 1.4, .6] }, ease: 'lin' }],
    [3.6, { p: [2.0, 1.6, 5.3], l: [1.75, 1.24, 1], fov: 34, dof: 0, keyK: 1.7 }],
  ],
  cast: { r4driver: [[0, 'at', .95, .52, .5], [0, 'up', .98], [0, 'look', [9, 2, 1]], [3.8, 'look', 'r4goose'], [5.6, 'mood', 'stare'], [6.2, 'look', 'lens']], r4goose: [[0, 'at', -4.2, 2.35, H], [0, 'pace', 2.6], [0, 'to', 6.2, 2.35, { by: 7.6 }], [0, 'neck', 1], [4.7, 'look', 'r4driver'], [4.9, 'honk', .5], [5.8, 'look', null]] },
  music: [[0, 'goose', { mood: 'busy', tempo: 118, dur: 7 }]], house: [[4.9, 'laugh', 2.2]], sfx: [[0, 'train', { dur: 7, gap: .6 }], [.6, 'steam'], [2.4, 'steam'], [1, 'patter'], [2.2, 'patter'], [3.4, 'patter'], [4.9, 'honk'], [5.9, 'whistle']],
  run(F, t) { const D = F.set; D.dist = F.t * V0; D.x = 0; D.train.beam = 1.4; D.train.puff = 1; D.train.hiss = .5; } },

/* ---------- four berths ---------- */
{ at: 94, set: 'r4sleep', light: [[0, { like: 'lamplit', hemiK: 1.1, keyK: .55, fogN: 12, fogF: 70 }], [30, { like: 'lamplit', hemiK: .95, hemiS: '#6a6a88', keyK: .5, fogN: 12, fogF: 70 }, 6]],
  cam: [
    [0, { p: [-.42, 1.72, -.35], l: [-.4, 1.8, -1.4], fov: 32, dof: .2, focus: [0, 1.9, -1.35], to: { p: [.5, 1.74, -.4], l: [.5, 1.82, -1.4] } }],
    [3.6, { p: [0, 1.3, 3.55], l: [0, 1.12, -1], fov: 40, dof: 0, to: { p: [0, 1.25, 3.2] } }],
    [8.6, { p: [.05, 1.12, -.1], l: [1.14, .66, -1.05], fov: 34, focus: 'pip', dof: .3 }],
    [12.4, { p: [.55, .92, -.45], l: [-.72, .84, -.78], fov: 30, focus: 'wren', dof: .3 }],
    [17.0, { p: [.95, 1.13, -3.2], l: [-.6, 1.0, -.85], fov: 15, focus: 'wren', dof: .2, keyK: .8, to: { p: [.75, 1.1, -3.1] } }],
    [25.2, { p: [.62, 1.3, -.5], l: [1.16, .74, -1.02], fov: 33, focus: 'pip', dof: .3 }],
    [28.4, { p: [.6, .95, -.35], l: [-.7, .88, -.85], fov: 25, focus: 'wren', dof: .35, to: { p: [.45, .95, -.4] } }],
    [34.2, { p: [.12, 1.78, .3], l: [1.1, 1.66, -.85], fov: 32, focus: 'r4widow', dof: .25, keyK: .7, to: { p: [.2, 1.78, .2] } }],
    [36.6, { p: [1.09, 2.36, -.24], l: [1.1, 1.95, -.4], fov: 38, dof: 0, keyK: 1.1, to: { p: [1.1, 2.33, -.25] }, ease: 'lin' }],
    [40.6, { p: [0, 1.22, 3.2], l: [0, 1.1, -1], fov: 38, dof: 0, to: { p: [0, 1.16, 1.5], l: [0, 1.16, -1.4] }, ease: 'in' }],
  ],
  cast: {
    wren: [[0, 'sit', -.8, -.78, .47, H], [0, 'pose', 'chairmend'], [0, 'hold', 'R', 'needle'], [0, 'look', [-.4, .62, -.7]], [11.8, 'pose', 'sit'], [12.9, 'look', 'pip'], [14.4, 'mood', 'calm'], [15.4, 'look', [.35, 1.05, -2.6]], [17, 'look', [1.6, 1.0, -3.4]], [20.4, 'look', [.6, .7, -4]], [22, 'mood', 'sad'], [28.6, 'look', 'pip'], [30.2, 'look', [.3, 1.05, -2.6]], [31.4, 'mood', 'calm'], [40, 'look', [.3, 1.1, -3]]],
    pip: [[0, 'at', 1.18, -.42, .0], [0, 'up', .62], [0, 'pose', 'lie'], [8, 'look', 'wren'], [14, 'look', 'wren'], [25.2, 'mood', 'sleepy'], [27.6, 'pose', 'abed'], [27.6, 'look', null], [30, 'mood', 'shut']],
    r4widow: [[0, 'at', 1.18, -.36, 0], [0, 'up', 1.68], [0, 'pose', 'abed'], [0, 'beard', 'off'], [33.8, 'pose', 'lie'], [33.8, 'mood', 'own'], [34, 'hold', 'L', 'notebook'], [34, 'hold', 'R', 'pencil'], [33.8, 'look', [.6, 1.9, -.5]], [36.55, 'off'], [40.55, 'on'], [37.4, 'mood', 'sad'], [38.6, 'look', [-.4, 1.2, -.7]], [40.4, 'hold', 'L', null], [40.4, 'hold', 'R', null], [40.6, 'pose', 'abed'], [40.6, 'look', null]],
  },
  say: [[9.0, 'pip', 'Whose is it? The blue one, under the...', { d: 2.6 }], [21.4, 'wren', 'Somebody tall.', { d: 1.8 }], [25.6, 'pip', 'Will he be wanting it, when he...', { d: 2.1 }], [30.5, 'wren', 'It is snowing, Pip.', { d: 2.2 }]],
  music: [[4, 'goose', { mood: 'soft', tempo: 60, dur: 4.5, vol: .5 }], [15.2, 'lullaby', { mood: 'tender', tempo: 58, swell: .4, dur: 18 }], [34.4, 'lullaby', { mood: 'cold', tempo: 54, dur: 11 }]],
  house: [[1.6, 'laugh', 2], [5.4, 'laugh', 1.8], [17, 'lean', 8], [31, 'sob', 5]],
  sfx: [[0, 'train', { dur: 45, gap: .8, v: .28 }], [.6, 'snore', { v: .8 }], [4.4, 'snore', { v: .8 }], [38.9, 'paper', { v: .6 }]],
  add(B) {
    B.put(k => { for (const [x, h] of [[1.18, .56], [1.18, 1.62]]) { const R = []; for (let j = 0; j <= 10; j++) { const r = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1, v = j / 10; r.push([x + u * .4, h + .2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) * 1.02, 3)), .6) * (.75 + .25 * Math.sin(v * 5)) * (v > .92 ? .6 : 1) + .012 * Math.sin(u * 14 + v * 9), -.8 + v * 1.62]); } R.push(r); } k.sheet(R, h > 1 ? '#7a3a44' : '#4a6a7c', { shade: .2 }); k.sheet(R.slice(0, 2).map((r, j) => r.map(p => [p[0], p[1] + .014, p[2] - .03 + j * .02])), '#efe6d2', { shade: 0 }); } });
    const hang = B.put(k => { k.group({ x: .36, y: 2.02, z: -1.25, s: 1.15 }, () => FILM.r4.beard(k)); k.group({ x: .08, y: 1.93, z: -1.31 }, () => { k.tube([[-.05, .09, 0], [-.07, -.1, .02], [-.02, -.24, .02]], .02, '#ecd68a', { seg: 6 }); k.tube([[.03, .09, 0], [.05, -.14, .02], [.02, -.3, .02]], .02, '#ecd68a', { seg: 6 }); });  });
    /* the snow comes on by itself */ for (const [z, n, s] of [[-2.6, 160, .012], [-4.6, 420, .02], [-9, 500, .035]]) B.air({ at: [0, 1.2, z], box: [6 - z * 1.4, 4, 1.8], vel: [-1.5, -.42, .05], n, size: s, sway: .12, col: '#f4f8ff', k: (t) => sstep(19, 34, t) }); const book = B.put(k => { for (const e of [-1, 1]) k.box(.1, .008, .15, '#f4eee0', { x: e * .052, r: .003, surf: 'plain' }); k.box(.21, .008, .16, '#2f3a5a', { y: -.012, r: .003, surf: 'leather' }); }, { x: 1.05, y: 1.94, z: -.42, rx: .5, ry: -.06, s: 1.9 }); const line = (list, y, h) => { const c = document.createElement('canvas'); c.width = 512; c.height = 700; const g = c.getContext('2d'); g.fillStyle = '#2c2a34'; g.font = 'italic 50px Georgia, serif'; g.textBaseline = 'middle'; for (const [w, x, q] of list) if (w === '-') { g.fillRect(x, q, 182, 7); } else g.fillText(w, x, q); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = B.mesh(new THREE.PlaneGeometry(.102, .14).rotateX(-H), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: '#d8c8a8' })); m.userData.own = 1; book.add(m); return m; };
    /* what the law has against her */ const notes = [[line([['The suspect', 60, 70], ['shared my table.', 60, 215], ['Has mended', 60, 320], ['my hem.', 60, 385], ['Is sad about', 60, 490], ['something.', 60, 555]]), -99], [line([['-', 152, 70]]), 37.9], [line([['lady', 176, 134]]), 38.7], [line([['Ten past eight.', 60, 70], ['Goose went by', 60, 215], ['the window.', 60, 280], ['Overtaking.', 60, 385]]), -99, -1]]; for (const [m, , s] of notes) { m.position.set((s || 1) * .054, .0095, 0); } return { hang, book, notes };
  },
  run(F, t) { const D = F.set; F.add.book.visible = t > 36.5 && t < 40.6; for (const [m, a] of F.add.notes) m.visible = t > a; D.dist = F.t * V0 * .9; D.frost = sstep(24, 40, t) * .9; D.lampOn = (i, q) => (i === 0 ? 1 - .75 * sstep(31, 34, q) : i === 2 ? sstep(33.2, 34, q) * (1 - sstep(40, 40.6, q)) : 1 - .15 * sstep(31, 34, q)); } },

/* ---------- something on the line ---------- */
{ at: 139, set: 'r4line', with: { snow: 1 }, light: [[0, { like: 'dim', hemiK: 1.5, sunK: .9, hemiG: '#5a6688', hemiS: '#5a6da0', fogC: '#34425f', low: '#3c4c6e', mid: '#1f2c4c', cloud: .9, fogN: 8, fogF: 60, keyK: .9 }]], wind: [[0, 1.4]],
  cam: [[0, { p: [15.5, 1.0, 3.2], l: [5, 1.5, .4], fov: 36, to: { p: [13.4, .95, 2.9], l: [5, 1.6, .4] }, ease: 'lin' }]],
  cast: { r4driver: [[0, 'at', .95, .52, .8], [0, 'up', .98], [0, 'look', [12, .5, 0]]], goose: [[0, 'at', 18, 0, -H]] },
  music: [[0, 'chase', { mood: 'uneasy', tempo: 66, dur: 5 }]], sfx: [[0, 'wind', { dur: 5 }], [0, 'train', { dur: 3, gap: .66 }], [2.6, 'train', { dur: 2.2, gap: 1.0 }], [2.4, 'whistle'], [3.4, 'steam', { dur: 2 }], [3.2, 'creak']],
  add(B) { B.air({ at: [9, 2.6, 1], box: [26, 6, 9], vel: [-1.3, -.75, .3], n: 1100, size: .026, sway: .2, col: '#eef4ff', k: .95 }); },
  run(F, t) { const D = F.set, u = Math.min(1, t / 5); D.x = 0; D.dist = 30 + V0 * (t - t * u * .5); D.train.beam = 1.8; D.train.puff = 1 - .5 * u; D.train.hiss = sstep(3, 4, t); } },
{ at: 144, set: 'r4sleep', with: { snow: 1 }, light: [[0, { like: 'lamplit', hemiK: 1.05, keyK: .75, fogN: 10, fogF: 50, fogC: '#34425f' }]], shake: [[.5, .07, .8]],
  cam: [
    [0, { p: [-.35, .72, .95], l: [.75, 1.15, -.45], fov: 44, dof: 0, hand: .8 }],
    [2.3, { p: [.25, .95, .9], l: [.05, .5, -.55], fov: 38, dof: .05 }],
    [5.2, { p: [-.35, 1.0, -.75], l: [.0, 1.18, 1.1], fov: 36, focus: 'r4steward', dof: .15 }],
  ],
  cast: {
    wren: [[0, 'sit', -.8, -.78, .47, H], [0, 'look', [.3, 1.05, -2.6]], [.6, 'mood', 'surprised'], [1.3, 'look', 'r4widow'], [4.4, 'mood', 'calm'], [5.2, 'look', 'r4steward']],
    pip: [[0, 'at', 1.18, -.42, 0], [0, 'up', .62], [0, 'pose', 'abed'], [.8, 'sit', .86, -.35, .47, -H], [.8, 'mood', 'surprised'], [1.4, 'look', 'r4widow'], [5.2, 'look', 'r4steward']],
    r4widow: [[0, 'at', 1.18, -.36, 0], [0, 'up', 1.68], [0, 'pose', 'abed'], [0, 'beard', 'off'], [.75, 'to', .1, -.35, { by: 1.2, glide: 1, back: 0 }], [.75, 'pose', 'fallen'], [.75, 'up', .1, .5, 'in'], [2.2, 'beard', 'wrong'], [2.2, 'mood', 'surprised'], [3.2, 'look', 'lens'], [2.6, 'pose', 'ground'], [2.6, 'up', 0]],
    r4steward: [[0, 'at', .35, 2.6, PI], [0, 'hold', 'R', 'lantern'], [3.6, 'to', .0, 1.12, { by: 5.0, face: PI }], [4.9, 'pose', 'lantern'], [5, 'look', 'wren']],
  },
  say: [[5.5, 'r4steward', 'We have stopped.', { d: 1.5 }], [7.2, 'pip', 'How can you...', { d: .9 }], [8.2, 'r4steward', 'It is quieter.', { d: 1.4 }]],
  music: [], house: [[1.2, 'laugh', 2.6], [6.4, 'laugh', 2.6]], sfx: [[.3, 'creak'], [.5, 'thud'], [1.15, 'thud'], [1.2, 'cough'], [2.4, 'cloth'], [4.6, 'latch']],
  run(F, t) { const D = F.set; D.dist = 60 + Math.min(t, .6) * 1.2; D.frost = .9; D.lampOn = (i) => (i === 2 ? 0 : 1); } },
{ at: 154, set: 'r4line', with: { snow: 1, open: 1 }, light: [[0, { like: 'dim', hemiK: 1.55, sunK: .9, hemiG: '#5a6688', hemiS: '#5a6da0', fogC: '#34425f', low: '#3c4c6e', mid: '#1f2c4c', cloud: .9, fogN: 8, fogF: 60, keyK: 1 }]], wind: [[0, 1.2]],
  cam: [
    [0, { p: [8.3, 1.9, 1.7], l: [11.4, .35, -.2], fov: 36, dof: 0, to: { p: [8.6, 1.6, 1.5] } }],
    [3.4, { p: [12.5, .8, .72], l: [7.6, 1.15, .5], fov: 33, dof: 0 }],
    [9.6, { on: 'goose', size: .62, dir: -62, keyK: 1.4 }],
    [11.2, { p: [11.6, 1.2, 4.0], l: [7.9, .9, 1.2], fov: 36, focus: 'wren', dof: .1 }],
    [16.6, { p: [-1.2, 1.35, 4.6], l: [-2.9, 1.4, 1.4], fov: 32, dof: 0, keyK: 1.3 }],
    [20.0, { p: [9.6, 1.5, 1.7], l: [9.1, 1.0, 9], fov: 40, to: { p: [9.8, 2.7, .9], l: [9.0, 1.3, 9] }, ease: 'in', dof: 0 }],
  ],
  cast: {
    goose: [[0, 'at', 10.6, 0, -H], [0, 'neck', .7], [.4, 'look', [6, 2.7, 0]], [9.9, 'honk', .5], [9.9, 'look', 'r4driver'], [12.2, 'look', 'wren'], [13.2, 'look', null], [13.4, 'to', 9.4, 5.5, { v: 1.0 }], [19.9, 'at', 9.2, 6.6, 0], [20, 'to', 9.0, 15.5, { v: 1.25 }]],
    r4driver: [[0, 'at', 7.4, .3, H], [0, 'look', 'goose'], [0, 'pose', 'armscrossed'], [7, 'look', 'r4steward'], [8, 'look', 'goose'], [11.6, 'look', 'wren'], [20, 'off']],
    r4steward: [[0, 'at', 7.7, 1.3, 1.9], [0, 'hold', 'R', 'lantern'], [0, 'pose', 'lantern'], [0, 'look', 'goose'], [5.4, 'look', 'r4driver'], [11.4, 'look', 'wren'], [16.2, 'at', 7.6, 2.6, -.4], [20, 'look', 'wren'], [22, 'pose', 'wave']],
    wren: [[0, 'at', 4, 2.6, H], [9, 'at', 6.4, 2.5, H], [10.2, 'to', 8.35, 2.1, { by: 12, face: 1.5 }], [11.4, 'look', 'goose'], [13.8, 'look', 'r4steward'], [15.6, 'look', 'goose'], [20, 'at', 8.8, 4.8, 0], [20, 'to', 8.7, 13.5, { v: 1.12 }]],
    pip: [[0, 'at', 3.4, 3, H], [9, 'at', 5.6, 3.0, H], [10.2, 'to', 7.75, 2.75, { by: 12.2, face: 1.4 }], [11.4, 'look', 'goose'], [14.2, 'look', 'wren'], [20, 'at', 9.7, 4.3, 0], [20, 'to', 9.7, 13, { v: 1.12 }]],
    r4widow: [[0, 'at', -3.0, 1.5, .3], [0, 'up', .6], [0, 'beard', 'wrong'], [0, 'look', 'wren'], [18.4, 'look', 'lens'], [20, 'up', 0], [20, 'at', 6.2, 2.4, .5], [21.4, 'to', 8.8, 10.4, { v: 1.2, via: [[8.6, 4.4]] }]],
  },
  say: [[4.0, 'r4driver', 'I sounded the whistle.', { d: 1.8 }], [6.9, 'r4driver', 'It sounded back.', { d: 1.7 }], [12.0, 'wren', 'We get off here.', { d: 1.4 }], [13.6, 'r4steward', 'There is nothing here.', { d: 1.4 }], [15.2, 'wren', 'Then we cannot miss it.', { d: 1.4 }], [17.1, 'r4widow', 'Fancy. This is my stop too.', { d: 2 }]],
  cards: [[21.6, 3.4, { style: 'soft', big: 'End of reel four.', size: 58, at: .86 }]], fade: [[24, 'out', 1.8]],
  music: [[.4, 'goose', { mood: 'soft', tempo: 60, dur: 8.6 }], [13, 'wren', { mood: 'soft', tempo: 70, dur: 6 }], [19.6, 'lullaby', { mood: 'cold', tempo: 60, dur: 6.4 }]], house: [[2, 'laugh', 2], [7.6, 'laugh', 2], [10, 'laugh', 1.6], [18, 'laugh', 2], [22, 'clap', 4]],
  sfx: [[0, 'wind', { dur: 26, vol: .7 }], [1, 'steam', { dur: 2.6 }], [9.9, 'honk'], [10.4, 'snowstep', { n: 4 }], [13.8, 'snowstep', { n: 3 }], [20.2, 'snowstep', { n: 9 }]],
  add(B) { B.air({ at: [9, 2.6, 3], box: [26, 6, 15], vel: [-.55, -.7, .2], n: 1500, size: .024, sway: .24, col: '#eef4ff', k: .9 }); const L = B.lamp([7.9, 1.0, 1.4], { r: 0, halo: 0, i: 2.4, far: 6 }); void L; },
  run(F, t) { const D = F.set; D.x = 0; D.dist = 42; D.train.beam = 1.9; D.train.puff = .45; D.train.hiss = 1 - sstep(2, 5, t); } },
] });
void DINE;
}
