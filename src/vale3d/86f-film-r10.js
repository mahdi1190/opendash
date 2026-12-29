/* ============================================================
   REEL TEN: HIGH WATER (docs/dev/GARDEN_CINEMA.md)
     0    the quay, in the dark. Then not. Eight o'clock, nine days late
     22   the sea comes back, all of it, and does not stop at the edge
     48   the balloon comes down. The lamp that was not for sale
     62   morning, and the other button
     92   somebody tall
     114  some months later: it gets warm, and then it gets cold
     142  who they were
     168  the moon does up her coat
   ============================================================ */
{
const PI = Math.PI, key = FILM.key, R10 = FILM.r10, R9 = FILM.r9, R6 = FILM.r6, R2 = FILM.r2, SKY = [-6, 40, 150], KX = -1.9, KZ = 9.2, OUT = -2.17;
const NOX = { like: 'dim', hemiK: .5, keyK: .34, sunK: .35, sun: [.2, .4, .9], stars: .5, cloud: .8, cloudC: '#121a30', fogC: '#0c1226', hemiS: '#33426e', top: '#050914', mid: '#0a1126', low: '#141e38', vig: .4 };
const COME = { like: 'moonlit', hemiK: 1.45, hemiS: '#7288c8', hemiG: '#4c4a62', sunK: 2.9, sunC: '#fff0d2', sun: [-.06, .42, .9], top: '#0d1a48', mid: '#223a78', low: '#5f78b4', glowC: '#fff0cc', glowK: .55, stars: 1.1, cloud: .12, cloudC: '#8fa3d6', fogC: '#33487e', fogN: 50, fogF: 280, keyK: .75, bloom: .85 };
const MORN = { like: 'dawn', hemiK: 1.45, sunK: 3.1, sun: [.55, .5, .7], cloud: .35, keyK: .6, stars: 0 };
const LATER = Object.assign({}, COME, { hemiK: 1.15, sunK: 2.1, stars: 1.2, keyK: .85 });
const BED = (x, z) => FILM.bed(x, z), on1 = () => 1, FL = (x, z) => (z <= .05 ? 0 : Math.abs(x + 2.6) < .8 && z < 2.2 ? Math.max(-.06 - Math.floor((z + .1) / .32) * .2, BED(x, z)) : BED(x, z)), UP = (x, z, y) => y - FL(x, z);   // (a thing's height is told from the ground under it)
const moonUp = (o) => [[0, 'size', 21], [0, 'sky', ...SKY], [0, 'dim', 0], [0, 'cold', .1], [0, 'coat', .36], [0, 'mood', 'smile']].concat(o || []);
/* who stands where */
const Q = { bramble: [-.4, -1.0], baker: [-3.5, -1.3], twin1: [.75, -.85], twin2: [1.3, -.95], choir1: [-4.9, -2.3], choir2: [-2.0, -2.5], choir3: [2.6, -2.2], choir4: [4.2, -1.8] };
const all = (o) => { const C = {}; for (const id in Q) C[id] = [[0, 'at', ...Q[id], 0]].concat(o[id] || []); return C; };
const spray = (B, L) => { for (const [t0, x, z, k] of L) B.burst({ t0, at: [x, .1, z], vel: [0, 2.6 * (k || 1), -.4], spread: [1.3, .8, .5], g: -6, drag: .4, n: 70, life: 1.1, size: .05, stag: .25, col: '#e6eeff', k: .6 }); };

FILM.reel(10, { title: 'High Water', scenes: [
/* ---------- eight o'clock ---------- */
{ at: 0, set: 'harbour', light: [[0, NOX], [5.4, COME, 2.6]], wind: [[0, 1]],
  cam: [
    [0, { p: [-7.5, -.2, 9.5], l: [.4, 1.3, -3], fov: 40, dof: 0, to: { p: [-6.6, -.1, 8.7] }, ease: 'lin' }],
    [4.4, { on: ['twin1', 'twin2'], size: .74, dir: 8, keyK: .7, up: .02 }],
    [6.6, { p: [6.4, 1.25, .5], l: [-5, 1.0, -1.6], fov: 30, keyK: .9, dof: .15, focus: 'bramble' }],
    [9.0, { p: [-1.25, 1.35, -4.1], l: [-1.6, 5.0, 20], fov: 40, dof: 0, to: { p: [-1.25, 1.6, -4.2], l: [-1.9, 6.0, 20] } }],
    [12.4, { p: [KX + 2.3, -1.52, KZ + 1.9], l: [KX - .3, -.75, KZ], fov: 46, dof: 0, to: { p: [KX + 2.0, -1.45, KZ + 1.7] } }],
    [15.0, { on: 'keeper', size: .62, dir: 18, keyK: .9 }],
    [17.2, { p: [-1.7, .9, 1.6], l: [-.35, 1.02, -1.0], fov: 32, focus: 'bramble', dof: .2, keyK: .9 }],
    [18.9, { p: [KX + .5, -.35, KZ - 2.2], l: [KX - .6, .2, KZ + 14], fov: 50, dof: 0, to: { p: [KX + .5, -.2, KZ - 2.6] } }],
  ],
  cast: Object.assign(all({
    bramble: [[0, 'pose', 'two-hug'], [0, 'pose', 'huddle'], [0, 'look', [-2, .8, 4]], [6.8, 'pose', 'idle'], [7.2, 'look', 'moon'], [7.4, 'mood', 'surprised'], [16.8, 'look', 'keeper'], [17, 'hold', 'L', 'notebook'], [17, 'mood', 'own']], baker: [[0, 'pose', 'huddle'], [0, 'look', [0, .5, 3]], [6.2, 'look', 'moon'], [6.8, 'pose', 'idle'], [7.6, 'mood', 'smile'], [9.6, 'do', 'hatoff', 2]],
    twin1: [[0, 'pose', 'huddle'], [0, 'mood', 'fear'], [0, 'look', [1.3, .7, 0]], [5.2, 'look', 'moon'], [5.4, 'mood', 'surprised'], [7.8, 'mood', 'smile'], [9.4, 'pose', 'point']], twin2: [[0, 'pose', 'huddle'], [0, 'mood', 'fear'], [0, 'look', [.75, .7, 0]], [5.6, 'look', 'moon'], [6.4, 'mood', 'laugh']],
    choir1: [[0, 'pose', 'huddle'], [6.0, 'look', 'moon'], [6.6, 'pose', 'idle']], choir2: [[0, 'pose', 'huddle'], [6.6, 'look', 'moon'], [7, 'pose', 'idle']], choir3: [[0, 'pose', 'huddle'], [7.4, 'look', 'moon'], [7.8, 'pose', 'idle']], choir4: [[0, 'pose', 'huddle'], [7.8, 'look', 'moon'], [8.2, 'pose', 'idle']],
  }), { keeper: [[0, 'at', KX, KZ, 0], [0, 'look', [KX, -1.8, 30]], [12.4, 'hold', 'R', 'watch'], [12.4, 'pose', 'read'], [12.4, 'look', [KX, -.9, KZ + 1]], [14.2, 'look', [KX + .3, -1.8, KZ + .6]], [15.4, 'look', [KX + .1, -.9, KZ + 1]], [18.2, 'face', PI - .4], [18.2, 'look', 'bramble'], [18.9, 'face', 0], [18.9, 'pose', 'idle'], [18.9, 'look', [KX, -1.8, 30]]], moon: moonUp([[0, 'dim', 1.1], [5.2, 'dim', 0, 2.4], [8.8, 'look', [0, 0, 0]]]) }),
  say: [[4.7, 'twin1', 'Is it morning?', { d: 1.2 }], [7.2, 'twin2', 'It is her.', { d: 1.3 }], [15.3, 'keeper', 'Eight o\u2019clock.', { d: 1.4 }], [17.3, 'bramble', 'Nine days late.', { d: 1.3 }], [19.3, 'keeper', 'She had a cold.', { d: 1.6 }]],
  cards: [[.8, 3.2, { style: 'soft', big: 'Ten. High water.', size: 62, at: .86 }]], fade: [[0, 'in', 1.4]],
  music: [[.4, 'lullaby', { mood: 'whistle', tempo: 54, dur: 4.4 }], [5.2, 'moon', { mood: 'grand', tempo: 66, swell: 1, dur: 7 }], [12.4, 'moon', { mood: 'soft', tempo: 60, dur: 5 }]],
  sfx: [[0, 'wind', { dur: 6, vol: .3 }], [5.4, 'shimmer'], [6.6, 'harp'], [8.6, 'crowd', { dur: 3, vol: .5 }], [12.6, 'sea', { dur: 9.4, vol: .5 }], [13.8, 'splash', { vol: .35 }], [12.6, 'tick'], [13.6, 'tick'], [14.6, 'tick'], [18.8, 'sea', { dur: 4, vol: 1 }]],
  house: [[5.8, 'gasp', 2.4], [9.2, 'sob', 2.6], [15.8, 'laugh', 1.4], [18.0, 'laugh', 1.2], [19.8, 'laugh', 1.8]],
  run(F, t) { const D = F.set, b = BED(KX, KZ); D.lampOn = (i) => (i === 99 ? .4 : .12); D.houseOn = () => 0; D.sea.y = key([[0, OUT], [12.4, b - .16], [13.8, b + .03, 1.4, 'out'], [16, b + .06], [18.9, b + .3, 3.1, 'in']], t); D.sea.wave = .12 + .5 * sstep(18, 22, t); D.sea.moon = sstep(5.4, 8, t); R9.coat(F, { glow: .45, last: 1, ash: 1 }); } },

/* ---------- all of it ---------- */
{ at: 22, set: 'harbour', light: COME, wind: [[0, 2.5]],
  cam: [
    [0, { p: [-19, 5.2, 13], l: [4, -1.2, 3], fov: 44, dof: 0, to: { p: [-17, 4.8, 12] } }],
    [3.2, { p: [-3.6, -.35, 10.5], l: [-7.2, -.3, 4.6], fov: 42, dof: 0, to: { p: [-3.2, .5, 10.2], l: [-7.2, .3, 4.6] }, hand: .8 }],
    [6.0, { p: [-5.2, .42, 1.5], l: [-3.2, .14, -.9], fov: 40, dof: 0, hand: .6 }],
    [8.2, { p: [1.5, .95, 1.9], l: [.7, .72, -1.4], fov: 46, dof: 0, hand: .8, keyK: .7, to: { p: [.2, .85, 1.8], l: [.2, .72, -1.4] } }],
    [11.2, { p: [-7.2, 1.15, 2.2], l: [2.2, 1.2, -2.0], fov: 38, dof: 0, keyK: .9, to: { p: [-6.4, 1.1, 2.0] } }],
    [15.4, { p: [-3.4, .95, 1.5], l: [-3.6, .72, -1.3], fov: 36, keyK: .45, focus: 'baker', dof: .15 }],
    [21.2, { p: [.35, .72, 1.1], l: [-.3, .82, -1.0], fov: 38, keyK: .7, focus: 'bramble', dof: .12 }],
  ],
  cast: Object.assign(all({
    bramble: [[0, 'look', [-2, -1, 8]], [3, 'mood', 'surprised'], [8.6, 'mood', 'wary'], [8.6, 'look', [-.4, 0, -.4]], [11, 'look', [-4, 1, -2]], [20.6, 'hold', 'L', 'notebook'], [20.6, 'hold', 'R', 'pencil'], [20.6, 'pose', 'jot'], [20.6, 'mood', 'own'], [21.2, 'look', [-.2, .8, -.4]], [23.4, 'look', [.6, .2, -.2]], [24.4, 'look', [-.2, .8, -.4]]],
    baker: [[0, 'look', [-2, -1, 8]], [6, 'look', [-3.4, 0, -.4]], [6.9, 'mood', 'surprised'], [7.4, 'pose', 'handcover'], [9, 'pose', 'cheer'], [9, 'mood', 'laugh'], [15.0, 'at', -3.6, -1.25, 0], [15.0, 'pose', 'counting'], [15.0, 'mood', 'own'], [15.2, 'look', [-3.2, .3, -.5]], [16.4, 'look', [-3.75, .3, -.45]], [17.6, 'mood', 'sad'], [18.0, 'look', 'goose'], [18.9, 'look', [-3.4, .3, -.5]], [19.3, 'mood', 'smile'], [20.1, 'look', 'goose']],
    twin1: [[0, 'look', [-2, -1, 8]], [2, 'pose', 'point'], [2, 'mood', 'laugh'], [8.2, 'pose', 'starjump'], [11.2, 'pose', 'kick']], twin2: [[0, 'look', [-2, -1, 8]], [2, 'mood', 'laugh'], [8.2, 'pose', 'cheer'], [11.2, 'pose', 'starjump']],
    choir1: [[0, 'look', 'moon'], [8.4, 'pose', 'cheer'], [10.8, 'pose', 'sing'], [10.8, 'face', .3]], choir2: [[0, 'look', 'moon'], [8.6, 'pose', 'cheer'], [10.8, 'pose', 'sing']], choir3: [[0, 'look', 'moon'], [8.2, 'pose', 'cheer'], [10.8, 'pose', 'sing']], choir4: [[0, 'look', 'moon'], [8.8, 'pose', 'cheer'], [10.8, 'pose', 'sing'], [10.8, 'face', -.3]],
  }), { keeper: [[0, 'off'], [8, 'on'], [0, 'at', 1.9, -1.5, -.2], [0, 'look', 'moon'], [8.6, 'pose', 'hatoff'], [11, 'pose', 'idle'], [11, 'hold', 'R', 'watch']],
    goose: [[0, 'off'], [12.2, 'on'], [0, 'at', 5.5, 7, -2.2], [0, 'up', 5], [12.2, 'to', -2.0, -.2, { by: 13.9 }], [12.2, 'up', .12, 1.5, 'in'], [14.8, 'at', -2.15, -.55, -1.6], [14.8, 'up', .12], [15.0, 'beak', 'bun'], [16.2, 'to', -2.95, -.62, { by: 18.0, face: -1.7 }], [18.2, 'look', 'baker'], [18.85, 'peck', .7], [19.15, 'beak', null], [20.2, 'look', 'lens']], moon: moonUp([[0, 'look', [0, 0, 0]], [8, 'mood', 'proud']]) }),
  say: [[11.2, 'choir1', 'The moon had a cold, and the moon has a coat,', { d: 1.9, sing: 1 }], [13.3, 'choir2', 'with something warm about the throat.', { d: 1.8, sing: 1 }], [15.9, 'baker', 'Ten.', { d: .7 }], [16.8, 'baker', 'Eleven.', { d: .9 }], [19.5, 'baker', 'Twelve.', { d: 1.2 }], [21.6, 'bramble', 'Everything wet.', { d: 1.3 }], [23.9, 'bramble', 'Nothing wrong.', { d: 1.4 }]],
  music: [[0, 'moon', { mood: 'grand', tempo: 96, swell: 1, dur: 10.8 }], [11.0, 'lullaby', { mood: 'choir', tempo: 92, swell: 1, dur: 4.2 }], [15.4, 'goose', { mood: 'soft', tempo: 76, dur: 5 }], [21.2, 'wren', { mood: 'warm', tempo: 80, dur: 4.6 }]],
  sfx: [[0, 'sea', { dur: 11, vol: 1 }], [3.4, 'creak'], [4.2, 'creak'], [4.6, 'bellring', { vol: .4 }], [6.8, 'splash'], [7.2, 'splash'], [8.2, 'crowd', { dur: 4 }], [8.8, 'splash'], [10, 'splash'], [11, 'sea', { dur: 15, vol: .45 }], [13.7, 'splash'], [13.9, 'honk'], [19.2, 'bubble']],
  house: [[1, 'gasp', 3], [7, 'gasp', 1.4], [9, 'clap', 5], [14, 'laugh', 1.6], [17.6, 'laugh', 1.2], [19.7, 'laugh', 2], [24.6, 'laugh', 1.6]],
  add(B, D) { R10.flood(B, D); spray(B, [[6.2, -4, -.2, .8], [6.5, -1, -.2, 1.1], [6.8, 2.5, -.2], [7.2, -2.6, -.3, 1.1], [8.6, -3, -.3], [9.2, 1.2, -.3, .8], [13.75, -1.9, -.1, .8]]); const f = [[-3.2, -.42, 15], [-3.78, -.4, 15], [-4.3, -.62, 15]]; f.forEach(([x, z, t0]) => R10.afloat(B, D, R10.bun, x, z, { sink: .035, t0, drift: [-.02, .012], on: (t) => t > 14.9 })); for (const [x, z, d] of [[-6.4, -1.8, .06], [-5.2, -.5, .1], [3.4, -.6, -.05], [1.6, .4, .05]]) R10.afloat(B, D, R10.bun, x, z, { sink: .035, drift: [d, .01], on: (t) => t > 8.4 }); R10.afloat(B, D, R10.bun, -3.05, -.52, { sink: .035, on: (t) => t > 19.2 }); R10.afloat(B, D, R10.bun, .35, -.32, { sink: .035, t0: 21, drift: [-.13, .0], on: (t) => t > 21.1 }); R10.afloat(B, D, (q) => K_chair(q), 3.5, .8, { sink: .25, drift: [-.12, 0], on: (t) => t > 8.4 && t < 21 }); },
  run(F, t) { const D = F.set, b = BED(KX, KZ) + .3; D.lampOn = (i) => (i === 99 ? .8 : .9 * sstep(9 + i * .3, 9.4 + i * .3, t)); D.houseOn = (i) => sstep(9.5 + (i % 7) * .3, 10 + (i % 7) * .3, t); D.sea.y = key([[0, b], [0, -.05, 6.1, 'io'], [6.1, .33, 2.9, 'out']], t); D.sea.wave = .6 + .5 * sstep(1, 6, t) - .75 * sstep(9.5, 12, t); D.sea.moon = 1; R9.coat(F, { glow: .45, last: 1, ash: 1 }); } },

/* ---------- not for sale ---------- */
{ at: 48, set: 'harbour', light: COME, wind: [[0, 1.4]],
  cam: [
    [0, { p: [7.5, 1.1, 8.5], l: [-2.0, 3.6, 0], fov: 46, dof: 0, to: { l: [-2.0, 2.4, 0] } }],
    [3.2, { p: [-3.7, 1.3, -1.7], l: [-2.1, 1.0, .9], fov: 40, dof: 0, keyK: .7 }],
    [5.4, { p: [-.2, 1.0, .0], l: [-1.95, .92, .35], fov: 38, keyK: .6, dof: .1, focus: 'twin1' }],
    [9.4, { on: 'r9thrale', size: .56, dir: 150, keyK: 1.0 }],
    [11.6, { p: [-5.0, 1.28, .9], l: [-3.0, 1.06, .36], fov: 38, dof: 0, keyK: 1.0 }],
  ],
  cast: {
    wren: [[0, 'at', -3.1, 1.15, 2.8], [0, 'up', 7], [0, 'up', UP(-3.1, 1.15, .22), 2.2, 'out'], [0, 'pose', 'rail'], [0, 'look', [-1, 0, -1]], [3.2, 'pose', 'idle'], [3.6, 'look', 'pip'], [6, 'look', 'r9thrale'], [11.6, 'look', 'bramble'], [13.0, 'mood', 'smile']], pip: [[0, 'at', -2.65, 1.2, 2.9], [0, 'up', 7], [0, 'up', UP(-2.65, 1.2, .22), 2.2, 'out'], [0, 'pose', 'wave'], [0, 'look', [-1, 0, -1]], [0, 'mood', 'laugh'], [3.2, 'pose', 'idle'], [3.2, 'look', 'r9thrale']],
    r9thrale: [[0, 'at', -2.0, 1.0, 2.9], [0, 'up', 7], [0, 'up', UP(-2.0, 1.0, .22), 2.2, 'out'], [0, 'pose', 'rail'], [0, 'look', [-1, 0, -1]], [3.2, 'hold', 'R', 'r9night'], [3.2, 'pose', 'comfort'], [3.2, 'mood', 'calm'], [4.2, 'look', 'twin1'], [5.4, 'pose', 'give'], [6.6, 'look', 'twin1'], [7.4, 'hold', 'R', null], [7.6, 'pose', 'rail'], [9.4, 'mood', 'smile'], [11.6, 'look', 'moon'], [11.6, 'face', 1]],
    twin1: [[0, 'at', -1.8, -.36, -.1], [0, 'pose', 'wave'], [0, 'look', [-2, 3, 1]], [3, 'look', 'r9thrale'], [3, 'pose', 'idle'], [5.4, 'look', [-1.9, .8, .4]], [6.4, 'pose', 'reach'], [7.4, 'hold', 'R', 'r9night'], [7.5, 'pose', 'lampup'], [7.6, 'look', 'r9thrale'], [9.4, 'look', 'r9thrale']], twin2: [[0, 'at', -2.4, -.5, .2], [0, 'pose', 'cheer'], [3, 'pose', 'idle'], [3, 'look', 'r9thrale'], [5.4, 'mood', 'open'], [7.4, 'look', [-1.5, .7, -.3]]],
    bramble: [[0, 'at', .5, -1.3, -.3], [0, 'look', [-2, 3, 1]], [0, 'pose', 'salute'], [3, 'pose', 'idle'], [11.4, 'at', -3.15, -.35, .1], [11.4, 'hold', 'L', 'notebook'], [11.4, 'hold', 'R', 'pencil'], [11.4, 'pose', 'jot'], [11.4, 'look', [-3.0, .8, .2]], [13.2, 'look', 'wren'], [14.0, 'look', [-3.0, .8, .2]]],
    baker: [[0, 'at', -3.6, -.9, .3], [0, 'pose', 'wave'], [3, 'pose', 'idle'], [3, 'look', 'pip']], keeper: [[0, 'at', -.5, -1.3, -.4], [0, 'pose', 'hatoff'], [3, 'pose', 'idle'], [3, 'look', 'r9thrale']], choir1: [[0, 'at', -4.6, -1.3, .4], [0, 'pose', 'cheer']], choir3: [[0, 'at', 1.4, -1.4, -.4], [0, 'pose', 'cheer']], choir4: [[0, 'at', 2.4, -1.0, -.5], [0, 'pose', 'wave']],
    goose: [[0, 'at', -.6, -.6, -1], [0, 'up', .1], [4, 'to', .3, -.75, { by: 9 }]], moon: moonUp([[0, 'look', [0, 0, 0]]]),
  },
  say: [[4.0, 'twin2', 'Our lamp went out.', { d: 1.3 }], [7.0, 'twin1', 'How much is it?', { d: 1.2 }], [8.4, 'thrale', 'It is not for sale.', { d: 1.4 }], [10.1, 'thrale', 'Mind the wick.', { d: 1.3 }], [11.8, 'bramble', 'Moon. Mended.', { d: 1.3 }], [13.3, 'wren', 'Altered.', { d: 1.0 }]],
  music: [[0, 'wren', { mood: 'grand', tempo: 88, swell: 1, dur: 3.6 }], [4.4, 'thrale', { mood: 'tender', tempo: 60, dur: 7 }]],
  sfx: [[0, 'crowd', { dur: 3.4 }], [2.1, 'splash'], [2.4, 'creak'], [0, 'sea', { dur: 14, vol: .4 }], [3, 'gust', { dur: 1.2, vol: .3 }]], house: [[.4, 'clap', 3.2], [8.6, 'sob', 3], [13.6, 'laugh', 1.4]],
  add(B, D) { R10.flood(B, D); const b = R9.balloon(B); b.g.position.set(-2.2, 7, 1.35); spray(B, [[2.05, -2.2, .4, .9], [2.1, -3.4, .8, .7], [2.1, -.8, .8, .7]]); const l = B.lamp([0, -40, 0], { r: 0, halo: .36, i: 3.6, far: 4, c: '#ffbd74' }); R6.rope(B, (t, F) => { const h = R2.joint(F, 'pip', 'torso'); return [h[0], h[1] + .26, h[2] - .04]; }, (t, F) => R2.hand(F, 'r9thrale', 'L'), { w: .034, c: '#c2352c', c2: '#a32a24', sag: .1, wave: .012, k: (t) => (t < 11.4 ? 1 : 0) }); return { b, l }; },
  run(F, t) { const D = F.set, b = F.add.b, h = R2.hand(F, t < 7.4 ? 'r9thrale' : 'twin1', 'R'); D.lampOn = (i) => (i === 99 ? .8 : 1); D.houseOn = on1; D.sea.y = .33 - .06 * sstep(4, 14, t); D.sea.wave = .3; D.sea.moon = 1; b.g.position.y = key([[0, 7], [0, .2, 2.2, 'out']], t) + (t > 2.2 ? .02 * Math.sin(F.t * 1.7) : 0); b.g.rotation.z = Math.sin(F.t * 1.1) * .012; b.heat = .8; b.lid = 0; b.pile = 0; b.limp = .5 * sstep(4, 14, t); F.add.l.p[0] = h[0]; F.add.l.p[1] = h[1] - .1; F.add.l.p[2] = h[2]; R9.nightOn(1); R9.coat(F, { glow: .45, last: 1, ash: 1 }); } },

/* ---------- the other button ---------- */
{ at: 62, set: 'shop', light: { like: 'dawn', hemiK: 3.4, hemiS: '#e6dcd0', hemiG: '#a88a66', sunK: 9, sun: [-.9, .42, .2], sunC: '#ffdca4', lamp: .25, keyK: 1.1, vig: .26, expo: 1.15, fogN: 20, fogF: 90 },
  cam: [
    [0, { p: [3.1, 1.6, 2.7], l: [-2.6, .95, .4], fov: 46, dof: 0, to: { p: [2.7, 1.55, 2.4] }, ease: 'lin' }],
    [4.4, { p: [3.15, 1.25, .1], l: [2.15, .98, -1.45], fov: 36, keyK: 1.0, dof: .1, focus: 'wren' }],
    [8.6, { p: [2.28, .92, -.75], l: [2.66, .80, -1.56], fov: 24, dof: .2, focus: [2.68, .78, -1.55], keyK: .5, to: { p: [2.32, .9, -.85] } }],
    [13.0, { p: [1.55, 1.05, .35], l: [2.3, .86, -1.5], fov: 36, keyK: 1.2, dof: .1, focus: 'wren' }],
    [17.2, { p: [.3, 1.25, .8], l: [2.3, .85, -1.5], fov: 38, dof: 0, to: { p: [.5, 1.2, .6] }, ease: 'lin' }],
    [21.0, { p: [3.35, 1.18, -.62], l: [2.08, 1.03, -1.45], fov: 28, keyK: 1.3, dof: .15, focus: 'wren', to: { p: [3.2, 1.18, -.7] }, ease: 'lin' }],
    [25.6, { p: [1.6, .75, .4], l: [2.6, .86, -1.7], fov: 36, dof: 0, to: { p: [1.4, .8, .8] }, ease: 'lin' }],
  ],
  cast: {
    wren: [[0, 'at', -3.4, 1.5, 1.6], [.4, 'to', .9, -1.35, { by: 4.2, face: 1.6 }], [4.4, 'at', 1.95, -1.42, 1.3], [4.4, 'look', [2.7, .8, -1.6]], [4.6, 'pose', 'pocket'], [6.0, 'hold', 'R', 'r6button'], [6.0, 'pose', 'holdbox'], [6.0, 'look', [2.15, .8, -1.2]], [6.4, 'mood', 'calm'], [8.6, 'hold', 'R', 'needle'], [8.6, 'pose', 'reach'], [13.0, 'pose', 'steady'], [13.8, 'hold', 'R', null], [14.4, 'pose', 'reach'], [17.0, 'pose', 'dabs'], [17.0, 'look', [2.55, 1.15, -1.6]], [19.4, 'pose', 'idle'], [21.0, 'look', [2.75, 1.0, -1.7]], [21.9, 'look', [2.75, 1.52, -1.7]], [23.2, 'mood', 'smile'], [25.6, 'pose', 'idle'], [25.6, 'at', 1.55, -1.0, 1.9]],
    goose: [[0, 'at', -3.6, 1.6, 1.6], [1.6, 'to', .9, .5, { by: 5.6, face: 2.6 }], [8, 'look', 'wren'], [17, 'at', 1.35, -.15, 2.4], [25.6, 'to', 2.25, -1.05, { by: 27.4, face: 2.5 }], [27.4, 'neck', -.6, .8]],
  },
  say: [[23.0, 'wren', 'Good night.', { d: 1.8 }]],
  music: [[4.6, 'wren', { mood: 'soft', tempo: 60, dur: 12 }], [21.4, 'lullaby', { mood: 'tender', tempo: 52, dur: 8.4 }]],
  sfx: [[0, 'gull'], [.2, 'shopbell'], [.6, 'step'], [1.1, 'step'], [1.6, 'step'], [0, 'sea', { dur: 30, vol: .3 }], [2.4, 'patter', { vol: .4 }], [9.0, 'stitch', { n: 2 }], [10.4, 'stitch', { n: 2 }], [11.8, 'stitch', { n: 2 }], [13.9, 'scissors', { vol: .5 }], [17.4, 'cloth', { vol: .5 }], [18.4, 'cloth', { vol: .5 }], [0, 'clock', { dur: 30, vol: .4 }]], house: [[6.4, 'gasp', 1.4], [23.4, 'sob', 6]],
  add(B, D) { const g = B.put(q => R6.button(q, .0185, { rx: PI / 2 }), { on: D.coat, x: -.03, y: .75, z: .152 }), nd = B.put(q => q.tube([[0, 0, 0], [-.01, .02, .13]], .0022, '#eef2f8', { seg: 5 }), { on: D.coat }); D.coat.updateMatrixWorld(true); const v = new THREE.Vector3(), at = (o, y, z) => { v.set(0, y, z); o.localToWorld(v); return [v.x, v.y, v.z]; }; R6.rope(B, () => at(g, 0, 0), () => at(nd, .02, .13), { w: .0022, c: '#fdfcf4', glow: .6, sag: -.03, wave: .004, k: (t) => (t > 8.5 && t < 13 ? 1 : 0) }); return { run(F, t) { D.cover = 0; g.visible = t > 8.5; const u = Math.max(0, (t - 8.9) / 1.3), p = u % 1, dn = p < .45 ? sstep(0, .4, p) : 1 - sstep(.55, 1, p); nd.visible = t > 8.5 && t < 13; nd.position.set(-.03 + (Math.floor(u) % 2 ? .006 : -.006), .75, .16 + .13 * (1 - dn)); } }; },
  run(F, t) { const D = F.set; D.cover = 0; D.door = key([[0, 0], [.1, .9, .5], [3.4, .35, 1]], t); D.lampOn = () => .1; } },

/* ---------- somebody tall ---------- */
{ at: 92, set: 'harbour', light: MORN, wind: [[0, 1.2]],
  cam: [
    [0, { p: [-13, 3.0, 6.5], l: [1, 1.4, -3], fov: 40, dof: 0, to: { p: [-11.6, 2.8, 6.2] }, ease: 'lin' }],
    [3.6, { p: [6.2, 1.35, -2.6], l: [4.35, .95, -5.0], fov: 42, dof: 0, to: { p: [6.0, 1.3, -2.8] } }],
    [6.4, { p: [3.35, 1.02, -4.5], l: [4.75, .8, -3.75], fov: 32, dof: 0, keyK: .9 }],
    [9.4, { on: 'wren', size: .68, dir: 30, up: .04, keyK: .7 }],
    [11.4, { p: [6.4, 1.0, -2.0], l: [4.4, .92, -4.7], fov: 34, dof: .1, focus: 'pip', keyK: .6 }],
    [14.2, { on: 'wren', size: .52, dir: 12, up: .04, keyK: .7 }],
    [16.4, { on: 'pip', size: .5, dir: 150, keyK: .8 }],
    [18.4, { p: [-.2, .7, -.95], l: [2.6, .58, -2.05], fov: 36, dof: 0, keyK: .8, to: { p: [-2.5, .76, -.95], l: [-.7, .64, -2.25] }, ease: 'lin' }],
  ],
  cast: {
    pip: [[0, 'at', 1.4, -3.4, 1.4], [0, 'hold', 'R', 'broom'], [0, 'pose', 'sweep'], [1, 'to', 4.6, -3.7, { by: 5.0, face: PI - .1 }], [4.6, 'look', [4.3, 1.2, -5.0]], [5.2, 'pose', 'lean'], [5.2, 'mood', 'open'], [8.6, 'look', 'wren'], [11.6, 'look', [4.3, 1.5, -5.0]], [12.4, 'hold', 'R', null], [12.4, 'pose', 'handR'], [13.6, 'look', 'wren'], [13.6, 'mood', 'sad'], [16.4, 'pose', 'idle'], [16.8, 'mood', 'surprised'], [17.4, 'look', [4.3, 1.4, -5]], [17.5, 'mood', 'laugh'], [18.4, 'off']],
    wren: [[0, 'at', 6.45, -4.55, -.2], [0, 'look', 'pip'], [0, 'pose', 'lean'], [9.6, 'mood', 'calm'], [14.4, 'mood', 'smile'], [18.4, 'at', 5.9, -4.3, -.8], [18.4, 'pose', 'armscrossed']],
    r10pip: [[0, 'off'], [18.4, 'on'], [18.4, 'at', 3.4, -2.0, -PI / 2], [18.4, 'to', -.2, -2.0, { by: 23.0, face: -PI / 2 }], [18.4, 'mood', 'proud'], [20.4, 'look', 'bramble'], [20.8, 'do', 'salute', 1.5]],
    bramble: [[0, 'at', -4.4, -2.6, 1.2], [0, 'look', [-3, 1, 0]], [18.4, 'at', .35, -3.0, 1.2], [18.4, 'look', 'r10pip'], [20.0, 'do', 'salute', 2.2]],
    baker: [[0, 'at', -8.8, -3.7, 0], [0, 'pose', 'pour'], [0, 'look', [-9, .7, -4.4]]], keeper: [[0, 'at', -5.6, -2.55, .4], [0, 'up', .2], [0, 'pose', 'loftsit'], [0, 'look', [-5, .5, 3]]], twin1: [[0, 'at', -2.4, -1.0, .4], [0, 'pose', 'throw'], [18, 'at', -3.4, -1.2, 1.6], [18, 'look', 'r10pip']], twin2: [[0, 'at', -1.7, -.8, -.4], [0, 'pose', 'kick'], [18, 'at', -3.0, -.8, 1.6], [18, 'look', 'r10pip']],
    goose: [[0, 'at', -6.4, -.9, .3], [0, 'look', [-7, 0, 4]], [18.4, 'at', 4.4, -2.1, -PI / 2], [18.4, 'to', 1.1, -1.95, { by: 23 }]],
  },
  say: [[6.7, 'pip', 'It says it is ready.', { d: 1.4 }], [8.3, 'pip', 'Who is it for?', { d: 1.0 }], [9.7, 'wren', 'Somebody tall.', { d: 1.4 }], [12.4, 'pip', 'I am not...', { d: 1.2 }], [14.5, 'wren', 'You may grow.', { d: 1.6 }]],
  music: [[.1, 'wren', { mood: 'warm', tempo: 84, dur: 5.6 }], [6.4, 'lullaby', { mood: 'soft', tempo: 64, dur: 11.6 }], [18.4, 'wren', { mood: 'proud', tempo: 100, swell: 1, dur: 4 }]],
  sfx: [[0, 'gull'], [2, 'gull'], [0, 'sea', { dur: 22, vol: .4 }], [1, 'sweep'], [2, 'sweep'], [3, 'sweep'], [4, 'sweep'], [18.6, 'patter'], [21.2, 'cloth']], house: [[1.4, 'laugh', 2], [13, 'sob', 2], [15, 'sob', 3], [18.8, 'laugh', 2], [21.4, 'laugh', 1.6]],
  add(B, D) { const w = R10.window(B, 4.3, -5.02, { y: .52, ry: .1 }); K_boat(B); B.put(q => { const g = (x, y, z, n) => { for (let i = 0; i < n; i++) q.tube([[x, y, z], [x + .05 * Math.sin(i * 2), y - .14, z + .05 * Math.cos(i * 2)], [x + .07 * Math.sin(i * 2 + 1), y - .3 - .08 * (i % 3), z + .06 * Math.cos(i * 2 + 1)]], [.014, .018, .006], ['#4a5f3a', '#5f7040', '#3f5236'][i % 3], { seg: 5 }); }; for (const x of [-20, -13, -6.6, .8, 8.2, 15.4]) { g(x + .1, 1.3, -1.0, 6); q.lump(.16, '#4a5f3a', { x: x + .3, y: .02, z: -.8, sy: .25 }); } for (let i = 0; i < 26; i++) q.lump(.08 + .08 * hash2(i, 3), ['#4a5f3a', '#5f7040', '#3f5236'][i % 3], { x: -14 + i * 1.05, y: .01, z: -.7 - 3 * hash2(i, 8), sy: .22, det: 1, lump: .4 }); }); return { w }; },
  run(F, t) { const D = F.set; F.add.w.g.visible = F.add.w.c.visible = t < 18.4; D.lampOn = (i) => 0; D.houseOn = () => .15; D.sea.y = D.sea.y0 + .25; D.sea.wave = .7; D.sea.moon = .4; } },

/* ---------- some months later ---------- */
{ at: 114.8, set: 'harbour', light: LATER, wind: [[0, 1], [15.4, 3, .6], [17, 1, 1]],
  cam: [
    [0, { p: [-1.35, 1.05, -3.3], l: [-1.4, 2.6, 12], fov: 42, dof: 0, to: { p: [-1.35, 1.0, -2.8] }, ease: 'lin' }],
    [4.6, { p: [-1.8, .62, 1.55], l: [-1.32, .44, -.2], fov: 38, dof: .1, focus: 'r10pip', keyK: .9 }],
    [8.6, { p: [0, 14, 10], l: SKY, fov: 17, dof: 0 }],
    [13.2, { p: [-.35, .62, .75], l: [-1.4, .58, -.15], fov: 32, dof: .1, focus: 'r10pip', keyK: .9 }],
    [15.2, { p: [0, 14, 10], l: SKY, fov: 17, dof: 0 }],
    [18.6, { p: [5.4, .55, -.4], l: [2.6, .72, -2.4], fov: 40, dof: 0, keyK: 1.0 }],
    [21.4, { p: [3.9, .52, -.95], l: [3.25, .4, -2.3], fov: 34, dof: .1, focus: 'goose', keyK: .7 }],
    [23.0, { p: [3.6, 1.0, .1], l: [2.7, .62, -2.35], fov: 32, dof: 0, keyK: .9 }],
  ],
  cast: {
    wren: [[0, 'at', -1.65, -.12, 0], [0, 'pose', 'dangle'], [0, 'look', 'moon'], [6.6, 'look', 'pip'], [7.6, 'look', 'moon'], [14.0, 'look', 'moon'], [18, 'look', [2, .4, -2]]], r10pip: [[0, 'at', -1.05, -.12, 0], [0, 'pose', 'dangle'], [0, 'look', 'moon'], [4.9, 'mood', 'surprised'], [6.4, 'look', 'wren'], [7.8, 'look', 'moon'], [13.6, 'look', 'wren'], [14.6, 'look', 'moon']],
    bramble: [[0, 'off'], [15, 'on'], [0, 'at', 1.0, -2.6, 1.57], [16, 'to', 2.2, -2.5, { by: 19.4, face: 1.4 }], [18.6, 'hold', 'L', 'notebook'], [18.6, 'hold', 'R', 'pencil'], [19.6, 'look', 'goose'], [20.4, 'mood', 'wary'], [21.6, 'pose', 'jot'], [23.0, 'look', [2.5, .8, -2.2]], [24.6, 'look', 'goose'], [25.6, 'mood', 'own'], [25.9, 'look', [2.5, .8, -2.2]]],
    goose: [[0, 'at', 6.2, -2.3, -PI / 2], [17.4, 'to', 3.3, -2.3, { by: 20.2 }], [20.4, 'look', 'bramble'], [20.5, 'neck', 1, .4], [21.8, 'face', -.2], [21.8, 'look', 'lens'], [23, 'face', -PI / 2], [23, 'look', 'bramble']],
    twin1: [[0, 'at', -6.8, -1.6, 1.5], [0, 'hold', 'R', 'r9night'], [0, 'pose', 'lampup'], [0, 'to', -3.2, -1.7, { by: 9 }]], twin2: [[0, 'at', -7.4, -1.8, 1.5], [0, 'to', -3.8, -1.9, { by: 9 }]], thrale: [[0, 'off']],
    moon: moonUp([[0, 'coat', .5], [2.6, 'coat', .4, .4], [3.6, 'coat', .3, .4], [9.4, 'coat', .2, .4], [10.4, 'coat', .06, .5], [9.0, 'mood', 'shut'], [10.6, 'mood', 'proud'], [15.2, 'mood', 'surprised'], [16.0, 'coat', .2, .3], [16.6, 'coat', .34, .3], [17.2, 'coat', .47, .3], [16.4, 'mood', 'shut'], [17.6, 'mood', 'smile'], [8.6, 'look', [0, 0, 0]]]),
  },
  say: [[4.9, 'pip', 'She is undoing it.', { d: 1.3 }], [6.8, 'wren', 'Moons do.', { d: 1.2 }], [10.9, 'moon', 'It gets warm.', { d: 1.6 }], [15.5, 'moon', 'And then it gets cold.', { d: 2.0 }], [21.6, 'bramble', 'Goose. Overcoat.', { d: 1.5 }], [25.0, 'bramble', 'Nothing wrong.', { d: 1.5 }]],
  cards: [[.5, 3.2, { style: 'soft', big: 'Some months later.', size: 62, at: .68 }]], fade: [[0, 'in', .8]],
  music: [[.2, 'moon', { mood: 'warm', tempo: 60, dur: 12.6 }], [18.4, 'goose', { mood: 'sly', tempo: 84, dur: 7 }]],
  sfx: [[0, 'sea', { dur: 27, vol: .4 }], [2.6, 'tick'], [3.6, 'tick'], [9.4, 'tick'], [10.4, 'tick'], [15.3, 'gust', { dur: 1.6 }], [16.0, 'tick'], [16.6, 'tick'], [17.2, 'tick'], [18.6, 'patter', { vol: .6 }], [23.2, 'peck', { vol: .3 }]], house: [[7, 'laugh', 1.4], [11.6, 'laugh', 1.4], [16.4, 'laugh', 2.4], [19.2, 'laugh', 2.6], [25.6, 'laugh', 1.8]],
  add(B) { R10.gooseCoat(B); },
  run(F, t) { const D = F.set; D.lampOn = (i) => (i === 99 ? .8 : 1); D.houseOn = (i) => ((i * 7) % 5 < 3 ? 1 : .1); D.sea.y = D.sea.y0 + .35; D.sea.wave = .5; D.sea.moon = 1; R9.nightOn(1); const p = [[2.6, 5], [3.6, 4], [9.4, 3], [10.4, 2], [16.0, 3], [16.6, 4], [17.2, 5]].find(q => t >= q[0] && t < q[0] + .8); R9.coat(F, { glow: .3, last: 1, ash: 1, pop: p ? [p[1], 1 - (t - p[0]) / .8] : null }); } },

/* ---------- who they were ---------- */
{ at: 142, set: 'harbour', light: LATER, wind: [[0, .8]],
  cam: [
    [0, { p: [6.6, 2.4, 1.4], l: [9.6, 6.6, -5.3], fov: 44, dof: 0, to: { p: [7.0, 2.5, 1.2] }, ease: 'lin' }],
    [5.0, { p: [2.4, 1.3, -1.8], l: [5.2, 1.3, -5.2], fov: 44, dof: 0, to: { p: [2.8, 1.3, -2.0] }, ease: 'lin' }],
    [10.0, { p: [-16, 1.0, 9], l: [-29, 6.0, 5.6], fov: 40, dof: 0, to: { p: [-15.6, 1.2, 9.4] }, ease: 'lin' }],
    [15.0, { p: [2.1, -.12, 7.4], l: [-.6, -.18, 10.4], fov: 34, dof: 0 }],
    [20.0, { p: [2, 9, 40], l: [2, 7, -10], fov: 40, dof: 0, to: { p: [2, 13, 52], l: [2, 10, -10] }, ease: 'lin' }],
  ],
  cast: {
    goose: [[0, 'at', 6.4, -4.5, .3], [0, 'pose', 'sleep'], [15, 'at', -.7, 8.6, .9], [15, 'up', UP(.2, 9, -.60)], [15, 'to', 1.0, 9.4, { by: 20.2 }], [17.6, 'look', 'lens'], [20, 'off']],
    r9thrale: [[0, 'at', 9.7, -5.9, 0], [0, 'up', 2.4], [5, 'off']], moon: [[0, 'size', 15], [0, 'sky', 30, 60, 160], [20, 'sky', -92, 36, -150], [20, 'size', 11], [0, 'dim', 0], [0, 'cold', .1], [0, 'coat', .55], [0, 'mood', 'smile'], [20, 'mood', 'sleepy']],
  },
  say: [],
  cards: [[.7, 3.7, { style: 'soft', big: ['Made in Low Tide,', 'by everybody in it.'], size: 60, at: .2 }], [5.3, 4.1, { style: 'soft', big: ['Wren Oddie, tailor', 'Pip, tall', 'Albie, whose coat it was'], size: 50 }], [10.3, 4.1, { style: 'soft', big: ['Mrs Thrale, who sleeps with the lamp out', 'Constable Bramble, nothing wrong', 'The moon, herself'], size: 50 }], [15.3, 4.1, { style: 'soft', big: 'No geese were consulted.', size: 62, at: .2 }], [20.4, 4.4, { style: 'soft', big: 'For anybody who is keeping a button.', size: 60, at: .13 }]], fade: [[0, 'in', .6], [25.2, 'out', .75]],
  music: [[0, 'wren', { mood: 'warm', tempo: 66, dur: 14.6 }], [15.0, 'goose', { mood: 'soft', tempo: 72, dur: 4.6 }], [20, 'lullaby', { mood: 'choir', tempo: 58, dur: 6 }]], sfx: [[0, 'sea', { dur: 26, vol: .4 }], [3.2, 'lampoff', { soft: 1 }], [16.4, 'bubble', { vol: .4 }], [17.8, 'honk', { soft: 1 }]], house: [[1, 'clap', 5], [6, 'clap', 3], [12.6, 'laugh', 1.6], [16.2, 'laugh', 2], [21, 'sob', 4]],
  add(B) { R10.gooseCoat(B);  },
  run(F, t) { const D = F.set; D.lampOn = (i) => (i === 99 ? 1 : t > 20 ? 1 - .9 * sstep(21 + i * .5, 21.6 + i * .5, t) : .8); D.houseOn = (i) => (i === 6 ? 1 - sstep(3.2, 3.3, t) : t > 20 ? 1 - .95 * sstep(20.6 + (i % 9) * .4, 21 + (i % 9) * .4, t) : i === 5 ? .16 : .5); D.sea.y = D.sea.y0 + .5; D.sea.wave = .5; D.sea.moon = 1; R9.coat(F, { glow: .2, night: t > 20 ? .6 : .3, last: 1, ash: 1 }); } },

/* ---------- good night ---------- */
{ at: 168, set: 'r10sky', light: { like: 'moonlit', hemiK: .5, sunK: .4, top: '#04081a', mid: '#070d26', low: '#0b1432', glowK: 0, cloud: .03, stars: 1.35, fogC: '#0b1432', keyK: 0, bloom: .8, vig: .4 }, wind: [[0, 0]],
  cam: [[0, { p: [0, 1, 0], l: [0, 13.6, -40], fov: 32, dof: 0, hand: 0, to: { fov: 26 }, ease: 'io' }]],
  cast: { moon: [[0, 'size', 5.6], [0, 'sky', 0, 13.6, -40], [0, 'dim', 0], [0, 'cold', 0], [0, 'mood', 'smile'], [0, 'coat', .46], [1.4, 'coat', .52, .35], [2.6, 'coat', .58, .35], [3.8, 'coat', .63, .35], [5.0, 'coat', .67, .35], [6.2, 'coat', .71, .35], [7.8, 'coat', .755, .5], [6.4, 'mood', 'sleepy'], [8.4, 'mood', 'shut']] },
  say: [[8.7, 'moon', 'Good night.', { d: 1.7 }]], fade: [[0, 'in', .9], [10.5, 'out', 1.45]],
  music: [[.2, 'lullaby', { mood: 'whistle', tempo: 54, dur: 11 }]], sfx: [[1.45, 'tick'], [2.65, 'tick'], [3.85, 'tick'], [5.05, 'tick'], [6.25, 'tick'], [7.95, 'tick'], [8.0, 'shimmer', { vol: .5 }]], house: [[9, 'sob', 2]],
  run(F, t) { const p = [[1.5, 5], [2.7, 4], [3.9, 3], [5.1, 2], [6.3, 1], [8.0, 0]], q = p.filter(r => t >= r[0]).pop(); R9.coat(F, { glow: .4, night: .25 + .62 * sstep(0, 6, t), last: 1, ash: 1, pop: q ? [q[1], q[1] ? Math.max(0, 1 - (t - q[0]) / .9) : Math.min(1, (t - q[0]) / .15) * (.35 + .65 * Math.exp(-(t - q[0]) * 1.2))] : null }); } },
] });
function K_chair(q) { q.group({ rx: 1.2 }, () => { q.box(.4, .04, .4, '#a3805c', { y: .4 }); for (const x of [-1, 1]) for (const z of [-1, 1]) q.box(.05, .4, .05, '#7a583f', { x: x * .16, z: z * .16 }); q.box(.4, .4, .04, '#8a6a4c', { y: .44, z: -.18 }); }); }
function K_boat(B) { const b = FILM.kit.boat(B, { c: '#a8483c', x: -5.6, z: -2.6, ry: 1.2, mast: 0, lean: .22, l: 2.5, w: 1.05, h: .46, sail: '#d8cdb4' }); b.g.position.set(-5.6, .1, -2.6); b.g.rotation.set(0, 1.2, .16); }
}
