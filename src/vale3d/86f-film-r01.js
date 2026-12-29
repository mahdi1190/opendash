/* ============================================================
   REEL ONE: THE NIGHT THE MOON SNEEZED (docs/dev/GARDEN_CINEMA.md says how to read a reel)
     0    Low Tide at evening. The lamps cost fourpence each; there is a goose; the moon comes up, as moons do
     46   it sneezes, and the sea stops half way
     78   the town meets, and everybody is wrong
     120  Wren's shop: a moonbeam looks for a sign, and somebody knocks
   ============================================================ */
{
const PI = Math.PI, key = FILM.key, SEA = [4, 34, 170];   // (where the moon hangs)
/* who stands where along the quay to see it come up */
const QUAY = { keeper: [1.75, -1.0], bramble: [-.35, -1.15], twin1: [-1.5, -.8], twin2: [-2.05, -.95], baker: [-5.1, -1.5], thrale: [3.7, -1.35], wren: [5.7, -2.0], pip: [6.5, -1.7], goose: [-3.1, -.75] };
const crowd = (o) => { const C = {}; for (const id in QUAY) C[id] = [[0, 'at', ...QUAY[id], 0], [0, 'look', 'moon']].concat(o[id] || []); return C; };

FILM.reel(1, { title: 'The Night the Moon Sneezed', scenes: [
/* ---------- evening ---------- */
{ at: 0, set: 'harbour', light: [[0, 'gold'], [6, 'dusk', 14], [35, 'moonlit', 9]],
  cam: [
    [0, { p: [-26, 15, 52], l: [2, 9, -10], fov: 34, to: { p: [-9, 6, 33], l: [1, 4.2, -8] }, ease: 'lin' }],
    [9, { p: [-24.5, 5.2, 21], l: [-31, 6.6, 13], fov: 38, to: { p: [-23, 5.8, 19], l: [-31, 7.4, 13] } }],
    [12.5, { p: [3.6, 1.15, -2.9], l: [-6, 1.35, -1.6], fov: 21, focus: 'thrale', dof: .4, keyK: 1.1 }],
    [18.5, { p: [-9.2, 1.3, -.7], l: [-8.75, .82, -4.3], fov: 32, focus: 'baker', dof: .3, to: { p: [-9.1, 1.2, -1.2] } }],
    [22.4, { on: 'goose', size: .62, dir: 62, up: .02, off: [-.1, 0] }],
    [24.3, { on: 'baker', size: 'close', dir: 6 }],
    [26.4, { p: [1.0, 1.15, 2.6], l: [.75, .95, -1.1], fov: 30, focus: 'keeper', dof: .3 }],
    [29.0, { on: 'bramble', size: 'close', dir: 24 }],
    [31.2, { on: ['wren', 'pip'], size: 1.35, dir: -16, off: [0, -.08], to: { size: 1.12 } }],
    [36.4, { p: [-.9, 2.15, -8.4], l: [2.2, 3.2, 10], fov: 42, to: { p: [-.9, 2.6, -8.6], l: [2.6, 5.6, 10] }, dof: 0 }],
    [41.6, { p: [4, 26, 98], l: SEA, fov: 28, to: { p: [4, 27, 104] } }],
    [44.4, { p: [6.4, 1.5, 2.6], l: [-.6, .8, -1.2], fov: 34, focus: 'thrale', dof: .2, to: { p: [5.6, 1.45, 2.6], l: [-1.4, .8, -1.2] } }],
  ],
  cast: {
    thrale: [[12.5, 'at', -9.6, -2.1, PI / 2], [12.5, 'to', 1.3, -2.15, { by: 19.2 }], [13.2, 'do', 'point', .9], [14.6, 'do', 'point', .9], [16.0, 'do', 'point', .9], [12.5, 'mood', 'smile'], [19.3, 'at', 3.7, -1.35, 0], [37, 'look', 'moon']],
    baker: [[0, 'at', -7.75, -4.2, -PI / 2], [18, 'pose', 'counting'], [18, 'look', [-9.2, .72, -4.4]], [23.2, 'pose', 'idle'], [23.4, 'look', [-9.5, .72, -4.4]], [24.3, 'face', 0], [24.3, 'mood', 'surprised'], [25, 'look', 'goose'], [25.2, 'mood', 'wary'], [30, 'at', -5.1, -1.5, 0], [30, 'look', 'moon'], [30, 'mood', 'own'], [45, 'do', 'tiphat', 1.6]],
    goose: [[0, 'at', -11.6, -3.0, 2], [18.7, 'to', -9.75, -3.72, { by: 20.6, face: 2.5 }], [20.6, 'neck', 1, .4], [21.4, 'peck', .8], [21.8, 'beak', 'bun'], [22.4, 'face', .9], [22.4, 'look', 'lens'], [24.0, 'look', null], [30, 'beak', null], [30, 'at', -3.1, -.75, 0], [30, 'neck', .6, .1], [36.5, 'look', 'moon']],
    keeper: [[0, 'at', 1.75, -1.0, 0], [20, 'hold', 'R', 'watch'], [20, 'pose', 'read'], [20, 'look', [1.6, .75, -.4]], [28.6, 'look', 'bramble'], [30, 'hold', 'R', null], [30, 'pose', 'idle'], [36, 'look', 'moon']],
    bramble: [[0, 'at', -.35, -1.15, .3], [20, 'hold', 'L', 'notebook'], [20, 'hold', 'R', 'pencil'], [20, 'pose', 'jot'], [27.9, 'look', 'keeper'], [28.8, 'look', [-.2, .8, -.6]], [30.4, 'look', [2, 1.2, 14]], [36, 'face', 0], [36, 'pose', 'idle'], [36, 'look', 'moon'], [45.1, 'do', 'salute', 1.7]],
    twin1: [[0, 'at', -1.5, -.8, 0], [36, 'look', 'moon'], [44.4, 'do', 'wave', 2]], twin2: [[0, 'at', -2.05, -.95, 0], [36, 'look', 'moon'], [44.8, 'do', 'wave', 2]],
    wren: [[0, 'at', 6.1, -3.9, .1], [30, 'hold', 'R', 'needle'], [30, 'pose', 'peer'], [30, 'look', [6.25, 1.05, -3.3]], [34.2, 'look', [6, 3, 14]], [34.4, 'pose', 'idle'], [36.2, 'at', 5.7, -2.0, 0], [36.2, 'look', 'moon']],
    pip: [[0, 'at', 7.1, -3.5, -.35], [30, 'hold', 'R', 'broom'], [30, 'pose', 'sweep'], [32.3, 'pose', 'lean'], [32.3, 'look', [6, 3, 14]], [32.3, 'mood', 'open'], [34.3, 'look', 'wren'], [36.2, 'hold', 'R', null], [36.2, 'pose', 'idle'], [36.2, 'at', 6.5, -1.7, 0], [36.2, 'look', 'moon']],
    moon: [[0, 'off'], [35, 'on'], [0, 'size', 15], [0, 'sky', 4, -17, 170], [35.5, 'sky', 4, 34, 170, 7.5, 'out'], [0, 'mood', 'shut'], [42.3, 'mood', 'smile'], [0, 'cold', .35]],
  },
  say: [
    [13.3, 'thrale', 'Fourpence.', { d: 1.2 }], [14.7, 'thrale', 'Fourpence.', { d: 1.2 }], [16.1, 'thrale', 'Fourpence.', { d: 1.6 }],
    [19.0, 'baker', 'Ten. Eleven. Twelve.', { d: 2 }], [24.4, 'baker', 'Eleven.', { d: 1.5 }],
    [26.7, 'keeper', 'High water at eight.', { d: 1.8 }], [29.1, 'bramble', 'Seven fifty-nine. Nothing wrong.', { d: 2 }],
    [32.4, 'pip', 'It is coming up. It is very nearly...', { d: 2.1 }], [34.7, 'wren', 'Moons do.', { d: 1.4 }],
    [42.7, 'moon', 'Good evening.', { d: 1.7 }], [44.9, 'baker', 'Evening.', { d: 1.1 }],
  ],
  cards: [[1.6, 6.6, { style: 'title', big: 'The Moon\u2019s Overcoat', small: 'a film in ten reels, with a goose', at: .36 }], [9.3, 3, { style: 'soft', big: 'One. The night the moon sneezed.', size: 62, at: .84 }]],
  fade: [[0, 'in', 2.2]],
  music: [[0, 'lullaby', { mood: 'warm', tempo: 66, swell: .5, dur: 12 }], [12.6, 'thrale', { mood: 'sly', tempo: 104, dur: 6 }], [19, 'goose', { mood: 'sly', tempo: 96, dur: 7 }], [31, 'wren', { mood: 'soft', tempo: 80, dur: 5.5 }], [36.4, 'moon', { mood: 'grand', tempo: 66, swell: 1, dur: 10 }]],
  house: [[24.6, 'laugh', 2.4], [29.6, 'laugh', 2.2], [45.2, 'laugh', 1.4]], sfx: [[0, 'sea', { dur: 46, vol: .7 }], [2, 'gull'], [6.5, 'gull'], [13.4, 'lampon'], [14.8, 'lampon'], [16.2, 'lampon'], [18.0, 'lampon'], [20.4, 'patter'], [21.7, 'peck'], [23.4, 'honk', { soft: 1 }], [27.2, 'tick', { n: 4 }], [31.3, 'sweep'], [32, 'sweep']],
  run(F, t) { const D = F.set, on = [1, 13.4, 14.8, 16.2, 18.0, 18.4, 18.8]; D.lampOn = (i, q) => (i === 99 ? 1 : i === 0 ? sstep(12.6, 12.9, q) : sstep(on[i], on[i] + .25, q)); D.houseOn = (i) => 1; D.sea.y = D.sea.y0 + .06 * sstep(0, 46, t); D.sea.wave = 1; D.sea.moon = sstep(36, 43, t); } },

/* ---------- the sneeze ---------- */
{ at: 46, set: 'harbour', light: [[0, 'moonlit'], [9.1, 'dim', 3.6]], wind: [[0, 1], [8.7, 6, .3], [11, 1, 2.5]],
  cam: [
    [0, { p: [4, 28, 104], l: [4, 32.5, 170], fov: 30, to: { p: [4, 29, 111] } }],
    [3.2, { on: 'bramble', size: 'close', dir: 14 }],
    [4.7, { on: 'goose', size: .5, dir: 32 }],
    [6.0, { p: [4, 30, 112], l: [4, 32, 170], fov: 32, to: { p: [4, 31, 130], l: [4, 30.5, 170] }, ease: 'in' }],
    [8.75, { p: [-7.6, 1.5, 1.9], l: [1.6, 1.0, -1.7], fov: 42, hand: 1.2 }],
    [11.2, { p: [-14, 3.2, 7.5], l: [4, 2.2, -4], fov: 46, to: { p: [-14.5, 3.6, 8.5] }, hand: 1 }],
    [14.4, { on: 'goose', size: .5, dir: 6, keyK: 1.6 }],
    [16.2, { p: [4, 28, 106], l: [4, 32, 170], fov: 30, to: { p: [4, 28.5, 102] } }],
    [19.8, { p: [3.4, -.35, 21], l: [.6, -.7, 0], fov: 40, to: { p: [2.6, -.75, 22.5], l: [.6, -.9, 0] }, ease: 'lin' }],
    [25.2, { on: 'keeper', size: 'close', dir: -20, keyK: 1.2 }],
    [28.2, { p: [-2.6, -1.35, 9.6], l: [.2, .35, 20], fov: 40, focus: 'goose', dof: .15, to: { p: [-2.5, -1.4, 10.1] } }],
  ],
  cast: Object.assign(crowd({
    bramble: [[0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [2.8, 'pose', 'jot'], [2.8, 'mood', 'surprised'], [8.9, 'pose', 'recoil'], [8.9, 'mood', 'shut'], [11.4, 'pose', 'idle'], [11.4, 'mood', 'surprised'], [13, 'look', [-6, 1, -1]]],
    keeper: [[8.9, 'pose', 'recoil'], [8.9, 'mood', 'shut'], [11.6, 'pose', 'idle'], [21, 'hold', 'R', 'watch'], [21, 'pose', 'read'], [21, 'look', [1.6, .75, -.4]], [26.9, 'mood', 'wary'], [26.8, 'look', [1.4, -1, 9]]],
    baker: [[8.8, 'pose', 'recoil'], [8.8, 'mood', 'shut'], [11.5, 'pose', 'shrug'], [11.5, 'mood', 'surprised']], thrale: [[9.0, 'pose', 'recoil'], [9, 'mood', 'shut'], [11.4, 'pose', 'idle'], [11.4, 'mood', 'fear'], [12, 'look', [0.8, 2.2, -1]]],
    twin1: [[8.7, 'pose', 'crouch'], [12.2, 'pose', 'idle'], [12.2, 'mood', 'surprised']], twin2: [[8.75, 'pose', 'crouch'], [12.4, 'pose', 'idle'], [12.4, 'mood', 'surprised']],
    wren: [[8.95, 'pose', 'recoil'], [11.5, 'pose', 'idle'], [11.5, 'mood', 'calm']], pip: [[8.9, 'pose', 'hide'], [12, 'pose', 'idle'], [12, 'mood', 'surprised']],
    goose: [[4.7, 'neck', 1, .5], [14.4, 'look', 'lens'], [15.3, 'look', null], [16, 'neck', 0, .1], [16.2, 'at', -2.6, 8.2, 0], [26.5, 'to', -1.4, 15.0, { by: 30.4, face: .1 }], [29.0, 'neck', 1, .5], [30.3, 'peck', .7], [31.2, 'look', 'lens']],
  }), { moon: [[0, 'size', 15], [0, 'sky', ...SEA], [0, 'mood', 'smile'], [1.0, 'mood', 'sniffle'], [6.0, 'mood', 'ah'], [8.5, 'sneeze'], [8.5, 'mood', 'sneeze'], [9.6, 'mood', 'sad'], [0, 'cold', .35], [1, 'cold', .8, 2], [0, 'dim', 0], [9.3, 'dim', .72, 3.5], [17, 'mood', 'wince'], [18.2, 'mood', 'sad'], [16.2, 'look', [4, 0, 0]]] }),
  say: [[3.3, 'bramble', 'Eight o\u2019clock. The moon is...', { d: 1.4 }], [6.4, 'moon', 'ah...', { d: .8 }], [7.4, 'moon', 'ahh...', { d: 1 }], [16.7, 'moon', 'I do beg your pardon.', { d: 2.4 }], [25.6, 'keeper', 'It has never stopped half way.', { d: 2.3 }]],
  shake: [[8.8, .05, 1.4]],
  music: [[1, 'moon', { mood: 'uneasy', tempo: 60, dur: 7 }], [16.2, 'moon', { mood: 'sad', tempo: 56, dur: 9 }], [28.4, 'goose', { mood: 'soft', tempo: 70, dur: 3.4 }]],
  house: [[6.6, 'lean', 1.8], [8.7, 'gasp', 2.4], [17.2, 'laugh', 2.2], [22.5, 'gasp', 2.2], [31.1, 'laugh', 1.6]], sfx: [[0, 'sea', { dur: 22, vol: .7 }], [1.5, 'sniff'], [6.3, 'inhale', { dur: 2.1 }], [8.5, 'sneeze'], [8.9, 'gust', { dur: 3 }], [9.6, 'lampoff'], [10.1, 'lampoff'], [10.6, 'lampoff'], [11.4, 'lampoff'], [12.0, 'lampoff'], [12.6, 'lampoff'], [13.4, 'lampoff'], [19.8, 'ebb', { dur: 5 }], [23.6, 'creak'], [24.4, 'creak'], [30.4, 'peck'], [31, 'honk', { soft: 1 }]],
  add(B) {
    B.burst({ t0: 8.6, at: [0, 1.2, 9], vel: [0, .6, -13], spread: [13, 1.6, 4], g: -.4, drag: .5, n: 420, life: 1.8, size: .045, stag: .8, col: '#dfe8ff', col2: '#aebfe6', k: .75, sway: .3 });
    B.burst({ t0: 8.8, at: [-1, 1.0, -.6], vel: [-1, 2.4, -4], spread: [4, 1.6, 2], g: -1.6, drag: .9, n: 26, life: 3.2, size: .075, stag: .4, col: '#f3ead2', col2: '#fff8e6', k: 1, sway: .35 });
    B.burst({ t0: 9, at: [-3.1, .5, -.75], vel: [0, 1.2, -1.4], spread: [.8, .8, .8], g: -.5, drag: 1.6, n: 34, life: 7, size: .03, stag: .2, col: '#fff', k: 1, sway: .2 });
  },
  run(F, t) { const D = F.set, off = (i) => 9.5 + [2, 1, 0, 1.9, 2.5, 3.1, 3.9][i]; D.lampOn = (i, q) => { if (i === 99) return 1 - .55 * sstep(9, 12, q); const o = off(i); return q < o ? 1 - .5 * sstep(8.7, 9, q) * Math.abs(Math.sin(q * 23 + i)) : Math.max(0, 1 - (q - o) * 5); }; D.houseOn = (i, q) => 1 - .45 * sstep(9, 11, q); const e = sstep(19.3, 25, t); D.sea.y = D.sea.y0 + .06 - 1.28 * e; D.sea.wave = 1 - .93 * sstep(21, 26, t); D.sea.moon = 1 - .7 * sstep(9, 12, t); } },

/* ---------- the town meeting ---------- */
{ at: 78, set: 'square', light: [[0, { like: 'dim', hemiK: 1.0, keyK: .8 }]],
  cam: [
    [0, { p: [6.4, 4.4, 7.6], l: [.4, .9, -2.2], fov: 38, to: { p: [5.2, 3.2, 6.6], l: [0, .95, -2.4] } }],
    [4.3, { on: 'baker', size: 1.15, dir: 160, up: -.05, off: [.15, 0] }],
    [8.2, { on: ['twin1', 'twin2'], size: .8, dir: 194, up: .22 }],
    [12.2, { on: 'keeper', size: 'medium', dir: 205 }],
    [16.0, { on: 'thrale', size: 'cowboy', dir: 258, up: -.1, off: [.12, 0], to: { size: 1.0 } }],
    [20.9, { p: [1.1, .95, -.9], l: [-.15, 1.45, -3.9], fov: 34, focus: 'bramble', dof: .25, to: { p: [.9, .9, -1.4] } }],
    [23.6, { p: [1.75, 1.3, -5.5], l: [-.5, 1.75, 1.0], fov: 50 }],
    [25.3, { p: [0, 1.5, 6], l: [6, 58, 150], fov: 24, dof: 0 }],
    [27.4, { on: 'wren', size: 'close', dir: 172 }],
    [29.4, { p: [-5.55, 1.55, 4.6], l: [-1.2, .95, -.4], fov: 38, focus: 'baker', dof: .25 }],
    [32.4, { on: 'bramble', size: 'medium', dir: 12 }],
    [34.4, { on: 'pip', size: 1.35, dir: 212, up: -.15, to: { size: .72, up: -.02 }, wait: 1.2 }],
    [38.7, { p: [-3.2, 1.5, -2.6], l: [-4.6, .85, 4], fov: 40, focus: 'wren', dof: .15, to: { p: [-2.6, 3.4, -3.6] }, ease: 'in' }],
  ],
  cast: {
    bramble: [[0, 'at', 0, -3.9, 0], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [0, 'pose', 'openarms'], [2.4, 'pose', 'jot'], [4.4, 'look', 'baker'], [8.3, 'look', 'twin1'], [12.3, 'look', 'keeper'], [21.0, 'look', null], [21.2, 'pose', 'proclaim'], [22.4, 'pose', 'lookup'], [22.6, 'look', 'moon'], [27.2, 'look', 'wren'], [27.2, 'pose', 'idle'], [32.2, 'pose', 'jot'], [32.4, 'look', [.2, 1.2, -3]], [33.2, 'look', 'baker'], [34.5, 'look', 'pip'], [38.8, 'pose', 'argue'], [38.8, 'look', 'baker']],
    baker: [[0, 'at', .4, -.3, PI], [0, 'pose', 'argue'], [2.6, 'pose', 'idle'], [2.6, 'look', 'bramble'], [4.8, 'pose', 'openarms'], [4.8, 'mood', 'sad'], [7.6, 'pose', 'idle'], [8, 'mood', 'own'], [22.8, 'look', 'moon'], [27.8, 'look', 'wren'], [28, 'mood', 'stare'], [32.2, 'look', 'bramble'], [35, 'look', 'pip'], [38.8, 'pose', 'argue'], [38.8, 'look', 'choir3'], [38.8, 'face', 'choir3']],
    choir3: [[0, 'sit', -0.55, 0.1, .43, PI, 'sit'], [0, 'look', 'baker'], [2.6, 'look', 'bramble'], [5, 'look', 'baker'], [6.6, 'do', 'nod', 1.2], [22.8, 'look', 'moon'], [27.9, 'look', 'wren'], [32.2, 'look', 'bramble'], [35.1, 'look', 'pip'], [38.8, 'pose', 'sittalk'], [38.8, 'look', 'baker']],
    choir1: [[0, 'sit', -3.1, 0.3, .43, PI, 'sittalk'], [0, 'look', 'choir2'], [2.6, 'pose', 'sit'], [2.6, 'look', 'bramble'], [22.9, 'look', 'moon'], [28, 'look', 'wren'], [32.2, 'look', 'bramble'], [35, 'look', 'pip'], [38.9, 'pose', 'sittalk'], [38.9, 'look', 'choir2']],
    choir2: [[0, 'sit', -2.2, 0.3, .43, PI, 'sittalk'], [0, 'look', 'choir1'], [2.7, 'pose', 'sit'], [2.7, 'look', 'bramble'], [22.8, 'look', 'moon'], [27.7, 'look', 'wren'], [32.2, 'look', 'bramble'], [35.2, 'look', 'pip'], [38.7, 'pose', 'sittalk'], [38.7, 'look', 'choir1']],
    keeper: [[0, 'sit', 2.2, 0.3, .43, PI, 'sit'], [0, 'look', 'bramble'], [12.4, 'pose', 'sittalk'], [15.6, 'pose', 'sit'], [22.9, 'look', 'moon'], [28, 'look', 'wren'], [32.2, 'look', 'bramble'], [35, 'look', 'pip']],
    choir4: [[0, 'sit', 3.05, 0.3, .43, PI, 'sittalk'], [0, 'look', 'keeper'], [2.6, 'pose', 'sit'], [2.6, 'look', 'bramble'], [13.4, 'look', 'keeper'], [16.4, 'look', 'thrale'], [22.7, 'look', 'moon'], [28, 'look', 'wren'], [32.2, 'look', 'bramble'], [35.3, 'look', 'pip']],
    twin1: [[0, 'sit', -0.35, 1.8, .43, PI, 'sit'], [0, 'look', 'bramble'], [10.2, 'look', 'twin2'], [11.2, 'look', 'bramble'], [22.8, 'look', 'moon'], [28, 'look', 'wren'], [35, 'look', 'pip']],
    twin2: [[0, 'sit', 0.3, 1.8, .43, PI, 'sit'], [0, 'look', 'bramble'], [8.8, 'look', 'twin1'], [10.2, 'look', 'bramble'], [11.1, 'look', [2, .4, 1]], [10.9, 'mood', 'smile'], [22.9, 'look', 'moon'], [27.9, 'look', 'wren'], [35.2, 'look', 'pip']],
    thrale: [[0, 'at', 4.05, -.5, -2.2], [0, 'look', 'bramble'], [15.8, 'look', 'choir4'], [15.8, 'hold', 'R', 'lantern'], [16, 'pose', 'lantern'], [16, 'mood', 'smile'], [18.7, 'look', [6.6, 2, 3]], [18.7, 'mood', 'wary'], [19.4, 'look', 'choir4'], [19.4, 'mood', 'smile'], [22, 'pose', 'idle'], [22.8, 'look', 'moon'], [28, 'look', 'wren'], [32.2, 'look', 'choir4']],
    wren: [[0, 'at', -4.7, 2.5, PI], [0, 'pose', 'armscrossed'], [0, 'look', 'bramble'], [22.8, 'look', 'moon'], [26.6, 'mood', 'calm'], [27.6, 'look', 'bramble'], [30, 'look', 'baker'], [33, 'look', [-4.6, .6, .6]], [35.3, 'look', 'pip'], [39.2, 'pose', 'idle'], [39.2, 'look', null], [39.3, 'to', -5.4, 8.6, { v: 1.0 }]],
    pip: [[0, 'at', -3.7, 1.95, PI], [0, 'look', 'bramble'], [22.8, 'look', 'moon'], [27.7, 'look', 'wren'], [32.2, 'look', 'bramble'], [33.6, 'to', -3.35, 1.9, { v: 1, face: PI }], [33.9, 'up', .43, .3], [34.6, 'pose', 'openarms'], [34.6, 'look', [-.6, 1.1, -1.5]], [36.6, 'pose', 'idle'], [37.2, 'look', [-3.4, .4, .6]], [37.2, 'mood', 'sad'], [39.3, 'up', 0, .3], [39.4, 'look', null], [39.5, 'to', -4.9, 8.0, { v: 1.15, via: [[-4.2, 3.2]] }]],
    goose: [[0, 'at', -1.45, -4.55, -2.6], [0, 'neck', 1, .1], [3, 'peck', .8], [6.5, 'peck', .8], [13, 'peck', .7], [21.6, 'beak', null], [23.8, 'peck', .8], [30.5, 'look', 'lens'], [32.6, 'peck', .8], [38, 'at', -5.6, .6, 0], [40, 'to', -5.6, 7.6, { v: 1.1 }]],
    moon: [[0, 'size', 9], [0, 'sky', 6, 58, 150], [0, 'dim', .72], [0, 'cold', .85], [0, 'mood', 'sad'], [25.6, 'mood', 'surprised'], [26.5, 'mood', 'sad'], [25.3, 'look', [0, 0, -5]], [26.3, 'look', [90, 40, 0]]],
  },
  say: [
    [1.0, 'bramble', 'One at a time. Shortest theory first.', { d: 2.8 }], [4.7, 'baker', 'It is the bread. It has been heavy.', { d: 2.8 }],
    [8.6, 'twin1', 'Somebody has pulled the plug out.', { d: 1.9 }], [10.7, 'twin2', 'It was not us.', { d: 1.3 }],
    [12.6, 'keeper', 'It is having a rest.', { d: 1.5 }], [14.3, 'keeper', 'I have one at four.', { d: 1.5 }],
    [16.4, 'thrale', 'Lamps. Sixpence.', { d: 1.6 }], [19.3, 'thrale', 'Ninepence.', { d: 1.4 }],
    [21.3, 'bramble', 'I have it. We arrest the moon.', { d: 2.2 }], [27.7, 'wren', 'It has a cold.', { d: 1.6 }],
    [32.6, 'bramble', 'How are we spelling \u201carrest\u201d?', { d: 1.7 }], [34.8, 'pip', 'But if it is cold, and somebody made it a...', { d: 2.4 }],
  ],
  music: [[0, 'thrale', { mood: 'busy', tempo: 108, dur: 20 }], [27.2, 'wren', { mood: 'soft', tempo: 66, dur: 4.5 }], [34.8, 'wren', { mood: 'soft', tempo: 72, dur: 7 }]],
  house: [[7.0, 'laugh', 1.8], [15.0, 'laugh', 2], [19.5, 'laugh', 2.2], [23.6, 'laugh', 2.6], [33.4, 'laugh', 2.2]], sfx: [[0, 'crowd', { dur: 2.4 }], [18.6, 'lampoff'], [22.8, 'gasp'], [28.6, 'cough'], [38.8, 'crowd', { dur: 3.2 }]],
  run(F, t) { const D = F.set; D.houseOn = () => .55; D.lampOn = (i, q) => (i === 3 ? 1 - sstep(18.5, 18.7, q) * (1 - .4 * (hash2(Math.floor(q * 22), 4) > .6 && q < 19 ? 1 : 0)) : i > 3 ? 1 : .9 + .1 * Math.sin(q * 11 + i)); } },

/* ---------- the shop ---------- */
{ at: 120, set: 'shop', light: [[0, 'lamplit'], [18.6, { like: 'dim', hemiK: 2.5, sunK: .2, fogN: 14, fogF: 80, keyK: 1.1, vig: .28 }, 1.6]],
  cam: [
    [0, { p: [2.7, 1.9, 3.1], l: [-1.0, .8, -.7], fov: 50, to: { p: [2.1, 1.75, 2.9] } }],
    [5.2, { p: [.35, 1.5, -1.3], l: [.3, .98, .8], fov: 36, focus: 'wren', dof: .2 }],
    [10.4, { p: [2.3, 1.05, .75], l: [2.45, .82, -1.7], fov: 34, to: { p: [2.35, .8, .35], l: [2.6, .6, -1.7] }, wait: .6, focus: [2.6, .7, -1.5], dof: .3 }],
    [14.6, { on: 'wren', size: .5, dir: 168 }],
    [17.6, { p: [.5, 1.5, -1.1], l: [.3, .93, .8], fov: 31, focus: 'wren', dof: .15, keyK: 1.5 }],
    [21.4, { p: [-1.0, .62, 2.6], l: [-2.3, .42, .3], fov: 40, focus: 'goose', dof: .2, to: { p: [-.9, .66, 2.3] } }],
    [25.0, { on: 'wren', size: .62, dir: 150, off: [.1, 0] }],
    [28.0, { p: [1.7, 1.15, .4], l: [.8, 1.75, -2.95], fov: 34, focus: [.72, 1.98, -2.95], dof: .2, to: { p: [1.35, 1.35, -.4], l: [.76, 1.93, -2.95] } }],
    [32.4, { p: [.1, 1.4, -.95], l: [.3, .95, .8], fov: 31, focus: 'wren', dof: .2, keyK: 1.7, keyC: '#d3ddff' }],
    [37.0, { p: [-2.35, 1.05, .75], l: [-4, .95, 1.6], fov: 36, to: { p: [-2.6, 1.0, .85] } }],
    [39.8, { p: [1.8, 1.45, 2.75], l: [-1.9, .85, .9], fov: 40, focus: 'wren', dof: .1 }],
    [44.4, { p: [-1.35, 1.25, 1.15], l: [-4.2, 1.0, 1.6], fov: 40, focus: [-4, 1, 1.55], dof: .15, to: { p: [-1.7, 1.22, 1.2] } }],
    [48.0, { p: [-4.7, 1.12, 1.75], l: [-3.0, 1.02, 1.5], fov: 32, focus: 'wren', dof: .4 }],
  ],
  cast: {
    wren: [[0, 'sit', -.4, .8, .45, PI], [0, 'hold', 'R', 'needle'], [0, 'look', [-.4, .8, .1]], [7.6, 'look', 'pip'], [9, 'look', [-.4, .8, .1]], [16.9, 'look', [2.75, 1, -1.7]], [18.2, 'look', [-.1, 1.9, -.2]], [21, 'look', [-3, 1.5, -.4]], [26.0, 'look', [-.4, .8, .1]], [27.2, 'look', [.72, 2, -2.9]], [33, 'mood', 'calm'], [35.0, 'look', 'pip'], [36.6, 'look', [-4, 1, 1.5]], [39.6, 'hold', 'R', null], [39.8, 'stand'], [40.4, 'to', -3.05, 1.5, { by: 44.0, face: -PI / 2, via: [[-1.0, 1.25]] }], [44.2, 'pose', 'reach'], [45.6, 'pose', 'idle'], [45.4, 'mood', 'surprised'], [47.6, 'look', [-7, 4.6, 1.6]], [50.3, 'mood', 'smile'], [51.2, 'pose', 'beckon']],
    pip: [[0, 'sit', 1.0, .75, .56, PI], [0, 'look', 'wren'], [8.6, 'look', [2.7, .9, -1.6]], [9.2, 'stand'], [9.5, 'to', 2.2, -1.72, { by: 11.5, face: [2.75, .6, -1.7], via: [[1.6, .5], [1.75, -.9]] }], [11.4, 'pose', 'reach'], [11.4, 'look', [2.7, .5, -1.6]], [15.4, 'pose', 'idle'], [15.5, 'look', 'wren'], [17.5, 'sit', 1.0, .75, .56, PI], [18.2, 'look', [-.1, 1.9, -.2]], [21, 'look', [-3, 1.2, -.4]], [27.4, 'look', [.72, 2, -2.9]], [27.4, 'mood', 'open'], [33.6, 'look', 'wren'], [36.8, 'look', [-4, 1, 1.5]], [39.8, 'stand', 1.25, 1.2, -1.4]],
    goose: [[0, 'at', -2.3, .3, 1.2], [0, 'pose', 'sit'], [22.6, 'neck', 1, .7], [22.9, 'look', [-2.6, 0, -.2]], [24.0, 'look', 'lens'], [25, 'look', [.7, 2, -2.9]], [37, 'look', [-4, 1, 1.5]], [40, 'pose', 'idle'], [40, 'neck', .6, .4]],
  },
  say: [
    [5.6, 'pip', 'If it has a cold, then somebody ought to...', { d: 2.3 }], [8.0, 'wren', 'Somebody ought.', { d: 1.5 }], [14.9, 'wren', 'Not that one.', { d: 1.6 }],
    [19.4, 'pip', 'That was the last of the...', { d: 1.6 }], [33.0, 'pip', 'What does it want?', { d: 1.4 }], [34.9, 'wren', 'Taking in, by the look of it.', { d: 1.9 }],
    [38.4, 'wren', 'We shut at six.', { d: 1.4 }], [50.6, 'wren', 'You had better come in.', { d: 2.2 }],
  ],
  music: [[1, 'wren', { mood: 'warm', tempo: 76, dur: 9 }], [11.4, 'lullaby', { mood: 'sad', tempo: 58, dur: 6.5 }], [21.6, 'moon', { mood: 'soft', tempo: 63, swell: .7, dur: 11 }], [44.4, 'moon', { mood: 'warm', tempo: 66, swell: 1, dur: 11 }]],
  house: [[22, 'lean', 6], [36.4, 'gasp', 1.8], [39.2, 'laugh', 1.6], [46, 'sob', 6]], sfx: [[.5, 'clock', { dur: 18 }], [11.6, 'cloth'], [15.4, 'cloth'], [18.5, 'lampoff'], [28.4, 'shimmer'], [36.4, 'knock', { n: 3 }], [39.9, 'knock', { n: 1 }], [43.8, 'latch'], [44.3, 'creak']],
  add(B, D) {
    const land = [[21.2, [-3.1, .02, .9]], [23.4, [-2.35, .3, .3], 2], [25.6, [-.55, .8, .2], 1.6, 'lin'], [26.8, [-.35, 1.0, .78], 1.0], [28.2, [.5, 1.4, -2.9], 1.1], [29.8, [.72, 1.98, -2.9], 1.4]], on = (t) => sstep(21.2, 22.4, t) * (1 - sstep(36, 40, t) * .5), at = (t) => key(land, t);
    B.beam([-6.2, 4.4, -1.6], at, .5, .75, { k: (t) => on(t) * 2.2, c: '#cddcff' }); const l = B.lamp([0, 0, 0], { r: 0, halo: .62, i: 13, far: 4.6, c: '#cfdcff', on });
    /* and what is at the door */ const open = (t) => sstep(44, 45.6, t); B.beam([-8.6, 5.2, 1.6], [-2.6, .0, 1.5], 1.0, 1.5, { k: (t) => open(t) * (t > 48 ? .1 : 2.2), c: '#dbe6ff' }); B.lamp([-4.35, 1.5, 1.55], { r: 0, halo: 1.5, i: 13, far: 7, c: '#d8e4ff', on: (t) => open(t) * (t > 48 ? .3 : 1) });
    B.air({ at: [-3.2, 1.2, 1.5], box: [3, 2.4, 1.6], vel: [.05, -.04, .02], n: 160, size: .008, sway: .1, col: '#eef3ff', k: (t) => open(t) * .8, add: 1 }); B.air({ at: [-1.4, 1.4, -1.2], box: [5, 2.6, 3], vel: [.03, -.03, .01], n: 200, size: .006, sway: .08, col: '#eef3ff', k: (t) => on(t) * .5, add: 1 });
    return { run(F, t) { const p = at(t); l.p[0] = p[0] - .1; l.p[1] = p[1] + .12; l.p[2] = p[2] + .16; } };
  },
  run(F, t) { const D = F.set; D.cover = 1 - .22 * sstep(11.8, 12.6, t) * (1 - sstep(15.3, 15.8, t)); D.lampOn = (i, q) => (i === 0 ? (q < 17.8 ? 1 : q < 18.6 ? .3 + .6 * hash2(Math.floor(q * 18), 3) : 0) : i === 1 ? 1 - .6 * sstep(18, 20, q) : .5 - .4 * sstep(18, 20, q)); D.door = sstep(44, 45.8, t); const j = t > 36.4 && t < 37.4 ? Math.sin((t - 36.4) * 60) * .006 : 0; D.leaf.position.x = -4 + j; } },

/* ---------- one window ---------- */
{ at: 173, set: 'harbour', light: [[0, { like: 'dim', keyK: .2 }]],
  cam: [[0, { p: [5.6, 2.4, 5.4], l: [5.6, 1.5, -5], fov: 40, to: { p: [2, 9.5, 36], l: [2, 5.4, -10] }, ease: 'in' }]],
  cast: { goose: [[0, 'at', 6.45, -4.3, PI]], moon: [[0, 'size', 9], [0, 'sky', 30, 46, -170], [0, 'dim', .6], [0, 'mood', 'smile'], [0, 'cold', .8]] },
  cards: [[2.6, 4.2, { style: 'soft', big: 'End of reel one.', size: 58, at: .86 }]], fade: [[5.4, 'out', 1.5]],
  music: [[1, 'lullaby', { mood: 'soft', tempo: 60, dur: 6 }]], house: [[2.8, 'clap', 4.2]], sfx: [[0, 'sea', { dur: 7, vol: .25 }]],
  run(F, t) { const D = F.set; D.houseOn = (i) => (i === 5 ? 1.15 : .04); D.lampOn = (i) => (i === 99 ? .3 : 0); D.sea.y = D.sea.y0 - 1.22; D.sea.wave = .07; D.sea.moon = .2; } },
] });
}
