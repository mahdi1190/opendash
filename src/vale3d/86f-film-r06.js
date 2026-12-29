/* ============================================================
   REEL SIX: THE HOUSE OF THE NORTH WIND
     0    a mountain, and a house on it where everything flaps; a boy is flown like a kite; a goose is not moved
     23   a door that will not be knocked at, until it is told to stand still
     38   her kitchen. She has been knitting a hat. It crosses the room twice
     65   what a thread of her costs. Then the wind drops
     85   what Wren has told nobody, in blue paper: a coat, a button, a good night
     134  the stillest that house has ever been. The hat becomes a thread
     162  sent home, on one breath and a garment
   For later reels: there were TWO buttons on the card. Wren kept one. The spare has not been seen since that night (reel seven finds it).
   ============================================================ */
{
const PI = Math.PI, R6 = FILM.r6, key = FILM.key;
/* ---------- Wren, thirty years sooner, and small things to hold ---------- */
const HY = .13; FILM.folk('r6wren', 'Wren', { f: 265, k: 'reed', v: .85, pace: 1 }, { skin: 's1', eyes: 'round', eyeCol: 'grey', brows: 'soft', mouth: 'small', marks: 'rosy', hair: 'topknot', hairCol: 'h0', top: 'shirt', topCol: 'cream', outer: 'apron', outerCol: 'lightdenim', bottom: 'midi', bottomCol: 'charcoal', shoes: 'boot', shoesCol: 'chocolate', build: 'slim' }, { age: 29, sex: 'f', size: .95, mood: 'calm', extra(K) { const h = K('head'); h.tube([[-.088, HY + .125, -.02], [.0, HY + .15, -.026], [.092, HY + .176, -.032]], .0068, '#f0b03a', { seg: 6 }); h.lump(.05, '#23202a', { y: HY + .148, z: -.03, sy: .8, det: 2, lump: .05, tex: 3 }); } });
/* the North Wind: white hair that never quite arrives with the rest of her, half-moon glasses, snow on her shoulders */
FILM.folk('wind', 'The North Wind', { f: 82, k: 'breath', v: 1.2, pace: 1.4 }, { skin: 's0', eyes: 'round', eyeCol: 'lightblue', brows: 'bushy', mouth: 'smile', marks: 'rosy', hair: 'topknot', hairCol: 'h6', top: 'jumper', topCol: 'white', outer: 'robe', outerCol: 'lightdenim', bottom: 'midi', bottomCol: 'sky', shoes: 'boot', shoesCol: 'white', scarf: 'chunky', scarfCol: 'white', build: 'stout' }, { age: 82, sex: 'f', size: 3.1, extra(K, a) {
  const h = K('head'), W = ['#f4f7fc', '#dfe7f2', '#cfdaea']; h.lump(.07, W[0], { y: HY + .15, z: -.035, sy: .85, det: 2, lump: .16, tex: 3 }); for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, y = HY + .075 - Math.abs(u) * .075 + .02 * hash2(i, 4), x = u * .096, z = -.05 - .035 * (1 - Math.abs(u)), l = .13 + .09 * hash2(i, 7), up = .02 + .05 * hash2(i, 9); h.tube([[x, y, z], [x * 1.12, y + up * .3, z - l * .35], [x * 1.25 + .012, y + up * .9, z - l * .7], [x * 1.3 + .03, y + up * .5, z - l]], [.024, .021, .014, .003], W[i % 3], { seg: 6, tex: 3 }); }
  for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 8; i++) { const q = PI + i / 8 * PI; P.push([s * .036 + Math.cos(q) * .03, HY - .012 + Math.sin(q) * .02, .108]); } h.tube(P, .0026, '#d2a64a', { seg: 5, tex: 7 }); h.tube([[s * .036 - .03, HY - .012, .108], [s * .036 + .03, HY - .012, .108]], .0022, '#d2a64a', { seg: 5, tex: 7 }); } h.tube([[-.008, HY - .012, .109], [.008, HY - .012, .109]], .0022, '#d2a64a', { seg: 5, tex: 7 });
  const T = K('torso'); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; T.lump(.022 + .014 * hash2(i, 2), '#ffffff', { x: s * (.07 + .07 * hash2(i, 3)), y: .335 - .05 * hash2(i, 3) + .01, z: -.05 + .1 * hash2(i, 5), sy: .55, det: 1, lump: .2, tex: 9 }); } void a; } });
FILM.people.r6goose = Object.assign({}, FILM.people.goose, { make() { const q = FILM.people.goose.make(); q.a.fly = -1; return q; } });   // (one that is always on the wing)
const button = (k, s, o) => k.group(Object.assign({ s }, o), () => { const e = k.eco; k.eco = 0; k.cyl(1, 1, .22, '#d8a844', { seg: 24, r: .08, tex: 7 }); k.geo(new THREE.TorusGeometry(.86, .1, 6, 28), '#f0cd78', { y: .2, rx: PI / 2, tex: 7 }); const A = '#8a5f1e'; k.tube([[0, .24, -.5], [0, .24, .5]], .07, A, { seg: 6 }); k.tube([[-.26, .24, -.3], [.26, .24, -.3]], .055, A, { seg: 5 }); k.tube([[-.46, .24, .16], [-.3, .24, .44], [0, .24, .54], [.3, .24, .44], [.46, .24, .16]], .065, A, { seg: 5 }); k.geo(new THREE.TorusGeometry(.12, .04, 5, 12), A, { y: .24, z: -.6, rx: PI / 2 }); k.eco = e; }); R6.button = button;
FILM.props.r6button = () => { const k = new V.Kit('r6button'); button(k, .024, { y: -.04, z: .022, rx: .5 + PI }); return k; };
const spool = (k, c, g) => { k.cyl(.034, .034, .012, '#a9784e', { y: -.02, z: .03, seg: 16 }); k.cyl(.034, .034, .012, '#a9784e', { y: -.1, z: .03, seg: 16 }); k.turn([[0, 0], [.022, 0], [.03, .02], [.03, .05], [.022, .07], [0, .07]], c, { y: -.09, z: .03, seg: 16, glow: g }); }; R6.spool = spool;
const lying = (id, c, g) => () => { const k = new V.Kit(id); k.group({ x: -.055, y: -.045, z: .012, rz: PI / 2 }, () => k.group({ x: 0, y: .055, z: 0 }, () => spool(k, c, g))); return k; }; FILM.props.r6spool = lying('r6spool', '#d6e2fa', .16); FILM.props.r6empty = lying('r6empty', '#c9a878', 0);
FILM.props.r6knit = () => { const k = new V.Kit('r6knit'); k.group({ s: .55, y: -.02 }, () => { k.tube([[.03, -.02, -.06], [-.12, .03, .2]], .008, '#d8a02c', { seg: 6 }); k.tube([[-.12, -.02, -.06], [.05, .04, .2]], .008, '#d8a02c', { seg: 6 }); k.ball(.014, '#c8473f', { x: .035, y: -.022, z: -.066 }); k.ball(.014, '#c8473f', { x: -.125, y: -.022, z: -.066 }); }); return k; };

/* ---------- how hard it blows in there, by the reel's own clock ---------- */
const STOP = 77.4, flap = (q) => (q < 100 ? 1 - sstep(STOP, STOP + 1.7, q) : .4 * sstep(147.5, 149, q) * (1 - sstep(155, 156.5, q)) + .75 * sstep(158.6, 160.2, q)), turned = (q) => .8 * Math.min(q, STOP) + (q > STOP ? .8 * (1 - Math.exp(-(q - STOP) * 1.2)) / 1.2 : 0), hall = (F, t) => { const D = F.set, q = F.rt; D.flap = flap(q); D.turn = turned(q); D.fall = clamp((q - STOP - .4) / 3.2, 0, 1); D.knit = 1 - sstep(147.8, 154.6, q); };
const ROOM = { like: 'lamplit', hemiS: '#7f8bb0', hemiG: '#6a4a38', hemiK: 1.25, sunC: '#ffd9a8', sunK: .5, fogC: '#2a2834', fogN: 22, fogF: 90, keyK: .75, top: '#33507e', mid: '#7f9cca', low: '#dfe6f4', stars: 0 }, HIGH = { like: 'snow', sun: [-.7, .3, .35], sunC: '#ffc9a6', sunK: 1.5, hemiS: '#8fa8e0', hemiG: '#7484b8', hemiK: 1.05, night: .9, top: '#1d2f66', mid: '#6d84c4', low: '#f0b6a6', glowC: '#ffb08a', glowK: .9, stars: .55, cloud: .35, cloudC: '#d7a8b4', fogC: '#8a9ccc', fogN: 40, fogF: 330, keyK: .7, expo: 1.02 };
const BLUE = { like: 'memory', hemiS: '#7f9ee6', hemiG: '#4a62a8', hemiK: 2.6, sunC: '#bcd0ff', sunK: 2.2, expo: 1.75, keyK: .55, sun: [.3, .8, .5], lamp: .8, bloom: .35 };
const STOOL = { wren: ['sit', -1.5, .3, .87, 2.08], pip: ['sit', -1.08, .95, .87, 2.2] }, G = (x, y, z) => [x, R6.peak(x, z) + y, z];

FILM.reel(6, { title: 'The House of the North Wind', scenes: [
/* ---------- the climb ---------- */
{ at: 0, set: 'r6peak', light: HIGH, wind: [[0, 5]],
  cam: [
    [0, { p: [40, 3, 50], l: [-1, 5, -6], fov: 34, to: { p: [27, 1, 40], l: [-1, 5.5, -6] }, ease: 'lin', hand: .6 }],
    [6.6, { p: [2.6, 2.4, 8.5], l: [-6.6, 3.4, -2], fov: 44, to: { p: [1.6, 2.6, 8], l: [-2.6, 9.6, -7] }, wait: .8, hand: 1 }],
    [10.4, { p: [7.4, -3.6, 14.6], l: [-.2, -4.35, 14.0], fov: 36, to: { p: [8.4, -2.0, 11.6], l: [1.0, -3.0, 11.2] }, ease: 'lin', hand: .8, keyK: 1 }],
    [14.4, { on: 'pip', size: 1.05, dir: 62, follow: 1, off: [.12, 0], keyK: 1.1 }],
    [16.8, { p: G(1.7, .75, 5.2), l: G(.9, .75, 9.4), fov: 40, focus: 'goose', dof: .2, to: { p: G(1.7, .7, 5.0) } }],
    [20.4, { on: 'wren', size: .85, dir: 152, off: [.12, 0], keyK: 1.1 }],
  ],
  cast: {
    wren: [[0, 'at', -.7, 14, PI], [9.4, 'to', 1.82, 8, { by: 20.0 }], [9.4, 'mood', 'effort'], [17.6, 'look', 'goose'], [17.6, 'mood', 'stare'], [21.8, 'look', 'pip']],
    pip: [[0, 'at', .1, 16.2, PI], [9.4, 'to', 2.5, 10.2, { by: 20.0, glide: 1, back: PI }], [0, 'up', 1.55], [11, 'up', 1.9, 2], [13.4, 'up', 1.45, 1.6], [16, 'up', 1.85, 2], [18.6, 'up', 1.5, 1.6], [0, 'pose', 'glide'], [0, 'mood', 'fear'], [14.4, 'mood', 'open'], [17.4, 'look', 'goose'], [17.6, 'mood', 'surprised'], [21, 'up', 1.8, 1.4]],
    goose: [[0, 'at', -1.5, 16, PI], [0, 'neck', 1], [14, 'to', .75, 6.6, { by: 21.6, face: PI }], [18.6, 'look', 'wren'], [19.6, 'look', null]],
    moon: [[0, 'size', 11], [0, 'sky', 96, 74, -190], [0, 'dim', .55], [0, 'cold', .9], [0, 'mood', 'sad']],
  },
  say: [[11.4, 'pip', 'It is getting a little bit...', { d: 1.9 }], [13.0, 'wren', 'Do not dawdle.', { d: 1.3 }], [14.8, 'pip', 'I am not touching the...', { d: 1.7 }], [21.0, 'wren', 'You see? It is not trying.', { d: 1.8 }]],
  cards: [[1.8, 4.4, { style: 'soft', big: 'Six. The house of the North Wind.', size: 66, at: .84 }]], fade: [[0, 'in', 1.4]],
  music: [[.6, 'wren', { mood: 'cold', tempo: 72, dur: 9, swell: .6 }], [10.4, 'goose', { mood: 'busy', tempo: 104, dur: 11 }]], sfx: [[0, 'wind', { dur: 23, vol: 1.2 }], [6.8, 'cloth'], [7.5, 'creak'], [8.2, 'cloth'], [9, 'door'], [9.7, 'cloth'], [10.6, 'gust', { dur: 3 }], [15.4, 'gust', { dur: 2 }], [17, 'patter'], [18.4, 'patter']],
  house: [[11.4, 'laugh', 2.4], [18.6, 'laugh', 2.4], [21.6, 'laugh', 1.6]],
  add(B) { R6.rope(B, (t, F) => { const h = F.spot('wren'), y = -.32; return [h[0] + .16, h[1] + y, h[2] - .1]; }, (t, F) => { const h = F.spot('pip'), u = FILM.key([[0, 1.55], [11, 1.9, 2], [13.4, 1.45, 1.6], [16, 1.85, 2], [18.6, 1.5, 1.6], [21, 1.8, 1.4]], t); void u; return [h[0], h[1] - .62, h[2] - .25]; }, { w: .05, c: '#c2352c', c2: '#a32a24', sag: -.12, wave: .1 }); },
  run(F, t) { const D = F.set; D.flap = 1; D.off = 0; D.door = .35 + .3 * Math.sin(F.t * 3.1) + .25 * Math.sin(F.t * 5.3 + 1); } },

/* ---------- the door ---------- */
{ at: 23, set: 'r6peak', light: HIGH, wind: [[0, 4.5], [8.9, 1, .3], [11, 4]],
  cam: [
    [0, { p: [4.7, 1.0, -.6], l: [1.7, 1.45, -4.6], fov: 40, hand: .7 }],
    [3.9, { on: 'wren', size: .75, dir: -72, keyK: 1.2, off: [-.12, 0] }],
    [5.7, { p: [.7, 1.3, -1.9], l: [1.85, 1.22, -4.0], fov: 42, hand: .3, keyK: 1 }],
    [8.6, { on: 'goose', size: .55, dir: 24, keyK: 1.2 }],
    [9.9, { p: [2.6, .62, -.9], l: [1.75, 2.15, -4.9], fov: 46, to: { p: [2.65, .55, -.7], l: [1.75, 2.3, -4.9] }, keyK: 1.3 }],
    [12.9, { p: [1.0, 1.55, -4.7], l: [2.95, .95, -2.9], fov: 44, keyK: .7, focus: 'wren', dof: .1 }],
  ],
  cast: {
    wren: [[0, 'at', 2.75, -3.35, -2.25], [4.7, 'to', 2.2, -3.75, { by: 5.4, face: -2.25 }], [8.7, 'to', 2.95, -3.1, { by: 9.5, back: -2.25 }], [.4, 'pose', 'knock'], [1.1, 'pose', 'idle'], [2.0, 'pose', 'knock'], [2.7, 'pose', 'idle'], [2.8, 'mood', 'stare'], [5.4, 'pose', 'point'], [5.6, 'look', [1.6, 1.6, -4.4]], [9.0, 'pose', 'idle'], [9.9, 'look', 'wind'], [10.6, 'mood', 'surprised'], [13.6, 'mood', 'calm']],
    pip: [[0, 'at', 4.0, -3.2, -1.9], [0, 'look', [1.7, 1.4, -4.6]], [0, 'pose', 'lean'], [9.4, 'pose', 'idle'], [9.8, 'look', 'wind'], [10.3, 'mood', 'open'], [13.0, 'look', 'wren'], [8.8, 'to', 3.1, -1.75, { by: 9.8, face: -2.6 }]],
    goose: [[0, 'at', 4.3, -2.1, -2.5], [0, 'neck', .7], [8.7, 'look', 'lens'], [9.6, 'look', 'wind']],
    wind: [[0, 'off'], [9.5, 'on'], [0, 'at', 1.7, -5.3, .2], [0, 'up', -.75], [0, 'pose', 'peer'], [9.9, 'look', 'wren'], [10.2, 'mood', 'smile'], [12.2, 'mood', 'open']],
  },
  say: [[4.1, 'wren', 'Stand still.', { d: 1.4 }], [10.9, 'wind', 'In or out, dears. You are letting the weather out.', { d: 3.2 }]],
  music: [[.2, 'goose', { mood: 'sly', tempo: 92, dur: 5 }], [9.9, 'wren', { mood: 'proud', tempo: 70, dur: 5 }]], sfx: [[0, 'wind', { dur: 8.8 }], [.5, 'creak'], [1.6, 'creak'], [2.5, 'creak'], [5.4, 'creak'], [6.5, 'knock', { n: 1 }], [7.1, 'knock', { n: 1 }], [7.7, 'knock', { n: 1 }], [9.5, 'gust', { dur: 2 }], [9.5, 'door'], [10, 'wind', { dur: 5 }]],
  house: [[2.8, 'laugh', 1.8], [7.9, 'laugh', 2.4], [10, 'gasp', 1.4], [13, 'laugh', 1.6]],
  run(F, t) { const D = F.set; D.flap = t > 9 && t < 9.6 ? .3 : 1; D.off = 0; /* away when she knocks; three times against her fist when it has been spoken to; then right open */ D.door = key([[0, .1], [.45, 1.25, .5, 'out'], [1.2, .15, .6], [2.05, 1.3, .45, 'out'], [2.9, .4, .7], [4.6, .22, .4], [6.2, .5, .3, 'in'], [6.5, .26, .28, 'out'], [6.8, .5, .3, 'in'], [7.1, .26, .28, 'out'], [7.4, .5, .3, 'in'], [7.7, .3, .3, 'out'], [9.3, 2.5, .5, 'out']], t) + (t < 3 ? .05 * Math.sin(F.t * 14) : 0); } },

/* ---------- her kitchen ---------- */
{ at: 38, set: 'r6hall', light: ROOM, wind: [[0, 3]],
  cam: [
    [0, { p: [-5.6, 5.0, 8.4], l: [.4, 2.1, -2.0], fov: 46, to: { p: [-4.6, 3.9, 7.6] } }],
    [4.6, { p: [-3.1, 2.4, 1.9], l: [2.0, 2.4, -1.5], fov: 40, focus: 'wind', dof: .1 }],
    [8.0, { p: [.1, 1.6, -1.0], l: [-1.4, 1.42, .75], fov: 40, keyK: 1 }],
    [10.9, { p: [-1.2, 2.6, .1], l: [2.0, 2.95, -1.5], fov: 34, keyK: 1, keyC: '#e6eeff' }],
    [13.4, { p: [-.2, 1.9, 1.6], l: [1.3, .9, -.4], fov: 42, to: { p: [2.6, 2.2, 4.4], l: [5.0, .1, -1.2] }, ease: 'lin', keyK: .25 }],
    [16.6, { p: [-6.4, 1.1, 1.2], l: [-1.2, .5, 3.4], fov: 42, to: { p: [-3.0, .9, 6.2], l: [.4, 1.0, 2.6] } }],
    [19.8, { p: [-.9, 2.5, -1.0], l: [2.0, 3.0, -1.55], fov: 34, keyK: 1, keyC: '#e6eeff' }],
    [21.9, { on: 'goose', size: 1.0, dir: -30, off: [0, -.12], keyK: 1 }],
    [23.8, { on: 'wren', size: .7, dir: 96, keyK: 1 }],
    [25.4, { p: [-2.9, 1.9, 2.6], l: [1.9, 2.1, -1.5], fov: 36, focus: 'wind', dof: .1 }],
  ],
  cast: {
    wind: [[0, 'sit', 2.2, -1.6, 1.26, -1.0, 'chairmend'], [0, 'hold', 'R', 'r6knit'], [0, 'mood', 'smile'], [0, 'look', 'wren'], [6.4, 'look', [1.2, 1.9, -1]], [11, 'look', 'wren'], [12.9, 'look', [1.2, 1.4, -.9]], [16.6, 'look', [-2, .3, 3.6]], [19.8, 'look', [1.2, 1.9, -1]], [19.8, 'mood', 'sad'], [21, 'look', 'goose'], [24, 'look', 'wren'], [25.4, 'mood', 'smile']],
    wren: [[0, ...STOOL.wren], [0, 'look', 'wind'], [0, 'pose', 'sit'], [9.8, 'look', 'pip'], [11, 'look', 'wind'], [14, 'look', [3, .2, 2]], [17, 'look', [-3, .2, 3]], [20, 'look', 'wind'], [22, 'look', 'goose'], [23.9, 'look', 'wind']],
    pip: [[0, ...STOOL.pip], [0, 'look', 'wind'], [0, 'mood', 'surprised'], [8, 'look', 'wind'], [8.2, 'mood', 'open'], [9.9, 'mood', 'shut'], [10.3, 'look', 'wren'], [14, 'look', [3, .2, 2]], [17, 'look', [-3, .2, 3]], [20, 'look', 'wind'], [22, 'look', 'goose']],
    goose: [[0, 'at', .6, 2.3, -.9], [0, 'up', 1.32], [0, 'pose', 'sit'], [0, 'neck', .5], [22.4, 'look', 'lens'], [23.2, 'honk', .4]],
  },
  say: [[1.4, 'wind', 'Sit. Hold on to something.', { d: 2.2 }], [5.0, 'wind', 'I do not have many callers. They come, and then they go. Very fast.', { d: 2.9 }], [8.3, 'pip', 'You are the biggest...', { d: 1.3 }], [9.8, 'wren', 'Pip.', { d: .8 }], [11.2, 'wind', 'I am knitting a hat.', { d: 1.7 }], [20.0, 'wind', 'It got away from me.', { d: 1.6 }], [24.0, 'wren', 'We have come about thread.', { d: 1.4 }], [25.6, 'wind', 'Everybody does.', { d: 1.3 }]],
  music: [[.2, 'wren', { mood: 'busy', tempo: 96, dur: 7 }], [13.4, 'goose', { mood: 'sly', tempo: 88, dur: 6.4 }]], sfx: [[0, 'wind', { dur: 27, vol: .8 }], [0, 'fire', { dur: 27, vol: .5 }], [2.2, 'cloth'], [6.8, 'gust', { dur: 1.4 }], [14.2, 'cloth'], [23.2, 'honk', { soft: 1 }]],
  house: [[7, 'laugh', 1.6], [9.9, 'laugh', 1.4], [18.2, 'laugh', 2.6], [20.8, 'laugh', 1.8], [23.4, 'laugh', 1.4]],
  run(F, t) { hall(F, t); } },

/* ---------- what it costs ---------- */
{ at: 65, set: 'r6hall', light: [[0, ROOM], [12.6, Object.assign({}, ROOM, { hemiK: .95, sunK: .4, keyK: .85, vig: .42 }), 2.5]], wind: [[0, 3], [12.4, .2, 1.4]],
  cam: [
    [0, { p: [-1.9, 2.5, .6], l: [2.0, 2.9, -1.5], fov: 32, keyK: 1, keyC: '#e6eeff', to: { p: [-1.3, 2.5, .3] } }],
    [4.4, { p: [.1, 1.75, -1.5], l: [-1.35, 1.35, .7], fov: 34, keyK: 1 }],
    [7.4, { p: [-.6, 2.4, .9], l: [2.05, 3.05, -1.5], fov: 30, keyK: 1, keyC: '#e6eeff' }],
    [9.6, { p: [-3.7, 2.3, 1.6], l: [.6, 2.1, -.9], fov: 34, focus: 'wren', dof: .1 }],
    [12.0, { p: [-5.6, 5.6, 8.4], l: [.2, 2.0, -1.5], fov: 48, to: { p: [-5.0, 5.0, 7.8] }, ease: 'lin' }],
    [15.2, { on: 'wren', size: .56, dir: 118, keyK: 1.1 }],
    [17.4, { p: [-.85, 1.42, -.18], l: [-1.27, 1.13, .22], fov: 24, focus: [-1.27, 1.13, .22], dof: .5, keyK: 1.2, hand: .2 }],
  ],
  cast: {
    wind: [[0, 'sit', 2.2, -1.6, 1.26, -1.0, 'chairmend'], [0, 'hold', 'R', 'r6knit'], [0, 'look', 'wren'], [4.6, 'look', 'pip'], [7.4, 'mood', 'smile'], [8.2, 'look', 'wren'], [8.4, 'mood', 'calm'], [9.4, 'pose', 'tellsit'], [9.4, 'mood', 'wary'], [11.8, 'pose', 'sit'], [11.8, 'mood', 'calm'], [12.2, 'hold', 'R', null]],
    wren: [[0, ...STOOL.wren], [0, 'look', 'wind'], [5, 'look', 'pip'], [7.4, 'look', 'wind'], [9, 'mood', 'wary'], [9.6, 'pose', 'sit'], [15.2, 'look', [-1.2, 1.0, .1]], [15.0, 'mood', 'sad'], [15.6, 'hold', 'R', 'r6button'], [15.6, 'pose', 'sittalk']],
    pip: [[0, ...STOOL.pip], [0, 'look', 'wind'], [4.6, 'mood', 'open'], [7.4, 'mood', 'sad'], [9.8, 'look', 'wren'], [12.6, 'look', [-3, 5, -2]], [14.6, 'look', 'wren']],
    goose: [[0, 'at', .6, 2.3, -.9], [0, 'up', 1.32], [0, 'pose', 'sit'], [0, 'neck', .4], [12.6, 'neck', 1, .6], [13, 'look', [0, 6, 0]]],
  },
  say: [[.3, 'wind', 'Mine is strong. It is not for sale.', { d: 2.0 }], [2.4, 'wind', 'It costs one thing you have told nobody.', { d: 2.0 }], [4.8, 'pip', 'I once put a crab in the...', { d: 1.5 }], [7.5, 'wind', 'Everybody knows that, dear.', { d: 1.6 }], [9.8, 'wind', 'What is that in your pocket?', { d: 1.8 }], [17.6, 'wren', 'A button.', { d: 1.8 }]],
  music: [[.2, 'wren', { mood: 'uneasy', tempo: 66, dur: 6 }]], sfx: [[0, 'wind', { dur: 12.8, vol: .8 }], [0, 'fire', { dur: 20, vol: .4 }], [6.6, 'gust', { dur: 1.2 }], [13.6, 'paper'], [14.3, 'paper'], [14.9, 'paper'], [15.4, 'cloth']],
  house: [[8.0, 'laugh', 1.6], [12.6, 'lean', 6]],
  run(F, t) { hall(F, t); } },

/* ---------- blue paper: a coat ---------- */
{ at: 85, set: 'shop', paper: 1, light: [[0, BLUE]],
  cam: [
    [0, { p: [2.4, 1.5, 3.0], l: [.3, .95, -.4], fov: 40, to: { p: [1.7, 1.4, 2.4], l: [.3, 1.0, -.4] }, ease: 'lin', hand: 0 }],
    [5.4, { p: [-1.5, 1.35, 2.7], l: [.7, .85, 1.0], fov: 34, to: { p: [-1.3, 1.3, 2.5] }, hand: 0 }],
    [9.4, { p: [.42, 1.12, .42], l: [.42, .76, .06], fov: 30, hand: 0, to: { p: [.42, 1.08, .38] } }],
    [12.4, { p: [2.3, 1.02, -2.85], l: [1.1, .98, -.1], fov: 37, hand: 0, keyK: .6 }],
    [16.6, { p: [-1.15, 1.2, .75], l: [-2.98, 1.12, 1.36], fov: 28, hand: 0, keyK: 1.15, keyC: '#fff' }],
    [18.6, { p: [2.2, 1.05, -2.0], l: [2.42, .96, -.95], fov: 30, hand: 0, keyK: .6, to: { p: [2.24, 1.05, -1.95] } }],
    [21.2, { p: [2.3, 1.02, -2.85], l: [1.1, .98, -.1], fov: 37, hand: 0, keyK: .6, to: { fov: 35 }, ease: 'lin' }],
    [25.0, { p: [2.12, 1.04, -1.9], l: [2.4, .98, -.96], fov: 31, hand: 0, keyK: .6 }],
  ],
  cast: {
    r6wren: [[0, 'at', .15, -.35, .4], [0, 'pose', 'measure'], [0, 'look', 'albie'], [5.4, 'at', .45, 1.0, 1.2], [5.4, 'pose', 'two-follow'], [5.4, 'mood', 'laugh'], [12.4, 'sit', 2.45, -.98, .45, 2.9, 'chairmend'], [12.4, 'hold', 'R', 'needle'], [12.4, 'look', [2.62, .84, -1.75]], [12.4, 'mood', 'stern'], [16.6, 'mood', 'grim'], [25.0, 'look', [2.7, .76, -1.55]], [25.5, 'pose', 'sit'], [25.6, 'look', [-4, 1.1, 1.5]], [25.6, 'mood', 'sad']],
    albie: [[0, 'at', .55, .25, 3.3], [0, 'pose', 'openarms'], [0, 'look', [.2, 1.1, -.4]], [2.8, 'look', 'lens'], [3.6, 'look', 'r6wren'], [5.4, 'at', 1.0, 1.2, -1.9], [5.4, 'pose', 'two-lead'], [5.4, 'mood', 'laugh'], [12.4, 'at', -3.0, 1.35, 1.95], [12.4, 'hold', 'R', 'lantern'], [12.4, 'pose', 'idle'], [12.4, 'look', 'r6wren'], [12.4, 'mood', 'smile'], [19, 'mood', 'calm'], [23.6, 'to', -4.6, 1.5, { by: 25.2 }], [23.6, 'look', null]],
  },
  say: [[.8, 'wren', 'I was making him a coat.', { d: 2.2 }], [5.8, 'wren', 'He would not stand still for it.', { d: 2.4 }], [9.6, 'wren', 'It wanted one button.', { d: 2.0 }], [13.0, 'r6wren', 'It is one button.', { d: 1.6 }], [16.8, 'albie', 'It is one night.', { d: 1.6 }], [18.9, 'wren', 'I was cross.', { d: 1.7 }], [21.4, 'wren', 'He said good night. I did not look up.', { d: 3.4 }]],
  music: [[.6, 'lullaby', { mood: 'whistle', tempo: 72, dur: 11 }]], sfx: [[12.4, 'clock', { dur: 14.4 }], [13.6, 'stitch', { n: 2 }], [19.4, 'stitch', { n: 3 }], [25.0, 'latch']],
  house: [[14, 'lean', 6], [22, 'sob', 5]], fade: [[0, 'in', .8]],
  add(B) {
    const k = B.k; k.group({ x: 2.45, z: -.98 }, () => { k.cyl(.17, .17, .05, '#a3805c', { y: .4, seg: 16 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; k.tube([[Math.cos(a) * .1, .41, Math.sin(a) * .1], [Math.cos(a) * .17, 0, Math.sin(a) * .17]], .022, '#6d4e37', { seg: 6 }); } });
    /* the card they came on: two of them */ const card = B.put(q => { q.box(.34, .012, .22, '#efe6cf', { r: 0 }); for (const s of [-1, 1]) button(q, .058, { x: s * .082, y: .012 }); q.box(.3, .002, .012, '#6f86b4', { y: .0125, z: -.095, r: 0 }); }, { x: .42, y: .765, z: .06, ry: .1 }); B.lamp([2.1, 1.45, -2.2], { r: 0, halo: 0, i: 3.4, far: 5, c: '#cfe0ff', on: (t) => (t > 12.3 ? 1 : 0) }); B.lamp([.42, 1.0, .1], { r: 0, halo: 0, i: .5, far: 1.2, on: (t) => (t > 9 && t < 12.3 ? 1 : 0) }); const al = B.lamp([-2.7, .75, 1.55], { r: 0, halo: .4, i: 3.2, far: 5, on: (t) => (t > 12.3 ? (t > 16.55 && t < 18.6 ? .3 : 1) * (1 - sstep(24.4, 25.4, t)) : 0) }); return { run(F, t) { card.visible = t < 12.3; al.p[0] = t < 23.6 ? -2.75 : -3.1; } };
  },
  run(F, t) { const D = F.set; D.cover = 0; D.door = sstep(12, 12.3, t) * (1 - sstep(24.4, 25.1, t)) * .85; D.lampOn = (i) => [.16, 0, .3][i]; } },

/* ---------- blue paper: the sea ---------- */
{ at: 112, set: 'r6paper', paper: 1, light: [[0, { like: 'memory', night: .9, hemiS: '#86a4ea', hemiG: '#5a72b4', keyK: .5, hemiK: 2.5, sunK: 1.8, expo: 1.7, fogN: 60, fogF: 400, bloom: .4 }]],
  cam: [
    [0, { p: [-.6, 1.75, 5.4], l: [0, 1.7, -3], fov: 34, to: { p: [.2, 1.8, 6.4] }, ease: 'lin', hand: 0 }],
    [4.2, { p: [2.0, 3.6, 1.2], l: [3.0, 5.1, -9], fov: 32, to: { p: [2.2, 3.6, .4], l: [3.2, 4.7, -9] }, hand: 0 }],
    [7.0, { p: [.4, 2.2, 10.5], l: [1.6, 2.3, -6], fov: 36, hand: 0, to: { p: [.4, 2.4, 12] }, ease: 'lin' }],
  ],
  cast: { albie: [[0, 'at', .05, -3.16, .35], [0, 'pose', 'wave'], [2.2, 'pose', 'idle'], [2.2, 'face', 1.4], [0, 'mood', 'smile'], [6.9, 'off']] },
  say: [[1.0, 'wren', 'There was no moon.', { d: 2.0 }], [7.8, 'wren', 'I watched his lamp until I could not.', { d: 3.0 }]],
  music: [[.4, 'lullaby', { mood: 'tender', tempo: 56, dur: 12.4, vol: .9 }]], sfx: [[0, 'sea', { dur: 14, vol: .45 }], [.6, 'oars', { n: 2 }]], house: [[8, 'sob', 6]],
  run(F, t) { const D = F.set, far = t > 6.95, x = far ? lerp(-1.6, 6.2, sstep(7, 13.6, t)) : lerp(-.5, .9, sstep(0, 5, t)); D.boat = far ? [x, 0, -7.6] : [x, 0, -3.1]; D.lamp = far ? 1 - sstep(11.4, 12.4, t) : 1; D.g.scale.setScalar(far ? .42 : 1); const a = F.one('albie'); if (a && !far) { a.a.root.position.x = x + .05; a.a.root.position.y = D.g.position.y + .13; a.a.root.position.z = -3.17; } } },

/* ---------- blue paper: the morning ---------- */
{ at: 126, set: 'shop', paper: (t) => 1 - sstep(7.4, 8, t), light: [[0, Object.assign({}, BLUE, { sun: [-.9, .42, .2], sunC: '#fff0d0', hemiK: 2.4, sunK: 6, lamp: .3, low: '#f4e6c4', mid: '#b8cdee' })]],
  cam: [
    [0, { p: [-1.1, 1.35, -.1], l: [-3.7, 1.15, -.75], fov: 40, hand: 0, to: { p: [-1.35, 1.3, -.2] }, ease: 'lin' }],
    [4.2, { p: [-2.6, 1.05, -1.5], l: [-3.05, .98, -.5], fov: 30, hand: 0, keyK: .6 }],
  ],
  cast: { r6wren: [[0, 'at', -3.05, -.5, -1.6], [0, 'look', [-9, .9, -.4]], [4.2, 'face', -2.6], [4.2, 'pose', 'holdbox'], [4.2, 'hold', 'R', 'r6button'], [4.6, 'look', [-2.9, .7, -.9]], [4.2, 'mood', 'sad']] },
  say: [[1.0, 'wren', 'So I kept the button.', { d: 2.0 }], [4.4, 'wren', 'To sew on when he came back.', { d: 2.6 }]], sfx: [[0, 'gull'], [0, 'clock', { dur: 7.5, vol: .7 }]], house: [[1, 'sob', 6.5]],
  add(B) { /* a cream morning, and all that sea with nobody on it */ const bas = new THREE.MeshBasicMaterial({ vertexColors: true }); const a = B.put(q => { q.box(.05, 9, 14, '#fff0cf', { x: -7.6, y: -1, r: 0, shade: 0 }); for (const [x, y, c] of [[-7.2, .95, '#6d97d6'], [-6.9, .62, '#3f69ae'], [-6.6, .3, '#274c8c']]) { const P = [[-7, -2]]; for (let i = 0; i <= 90; i++) P.push([-7 + i * 14 / 90, y + .06 * Math.pow(Math.abs(Math.sin(i * .28 + y * 9)), .6)]); P.push([7, -2]); q.slab(P, .03, c, { x, ry: PI / 2, bevel: 0, shade: 0 }); } }, {}, bas); a.castShadow = false; a.userData.own = 1; },
  run(F, t) { const D = F.set; D.cover = 0; D.door = 0; D.lampOn = () => .12; } },

/* ---------- the stillest it has ever been ---------- */
{ at: 134, set: 'r6hall', light: [[0, Object.assign({}, ROOM, { hemiK: .95, sunK: .4, keyK: .85, vig: .42 })], [13.6, ROOM, 3]], wind: [[0, .1], [13.6, 1.5, 1], [24.6, 5, 1]],
  cam: [
    [0, { on: 'wren', size: .62, dir: 112, keyK: 1.1, hand: .15 }],
    [3.4, { p: [-6.9, 3.3, 6.4], l: [.2, 1.9, -1.4], fov: 44, hand: .1 }],
    [5.4, { p: [-1.5, 2.2, .5], l: [2.05, 2.72, -1.55], fov: 29, keyK: 1.1, keyC: '#e6eeff', hand: .15 }],
    [9.7, { on: 'wren', size: .7, dir: 100, keyK: 1.1, hand: .15 }],
    [12.4, { p: [.3, 1.8, -.55], l: [-1.27, 1.34, .62], fov: 24, keyK: 1.1 }],
    [15.2, { p: [-3.1, 2.3, 2.3], l: [1.9, 1.9, -1.4], fov: 40, focus: 'wind', dof: .1 }],
    [17.4, { p: [-4.6, 1.5, 6.4], l: [.4, .6, 1.4], fov: 46, to: { p: [-4.0, 1.9, 6.6], l: [1, 1.1, .4] } }],
    [20.4, { p: [-.72, 1.6, -.3], l: [-1.3, 1.17, .22], fov: 26, focus: [-1.27, 1.15, .22], dof: .35, keyK: 1.1 }],
    [22.4, { p: [-.9, 2.3, -.7], l: [2.05, 2.8, -1.58], fov: 34, keyK: 1, keyC: '#e6eeff' }],
    [24.9, { p: [-4.8, 2.6, 4.8], l: [1.5, 1.9, -1.1], fov: 42, shade: 14 }],
  ],
  cast: {
    wind: [[0, 'sit', 2.2, -1.6, 1.26, -1.0, 'sit'], [0, 'look', 'wren'], [0, 'mood', 'sad'], [15.2, 'look', [1.2, 1.4, -.9]], [15.2, 'mood', 'calm'], [13.8, 'hold', 'R', 'r6knit'], [16.4, 'hold', 'R', null], [15.8, 'pose', 'chairmend'], [20.4, 'look', 'wren'], [22.4, 'pose', 'sit'], [22.4, 'mood', 'smile'], [25.4, 'pose', 'tellsit'], [25.4, 'mood', 'effort'], [26.4, 'mood', 'blow']],
    wren: [[0, ...STOOL.wren], [0, 'look', [-1.2, 1.0, .1]], [0, 'mood', 'sad'], [0, 'hold', 'R', 'r6button'], [0, 'pose', 'sittalk'], [2.2, 'look', 'wind'], [9.6, 'mood', 'calm'], [13.4, 'look', 'pip'], [13.9, 'mood', 'smile'], [15, 'hold', 'R', 'r6empty'], [18.6, 'hold', 'R', 'r6spool'], [15.4, 'look', 'wind'], [20.4, 'look', [-1.2, 1.0, .1]], [22.6, 'look', 'wind'], [25.6, 'look', 'pip'], [26.2, 'mood', 'wary']],
    pip: [[0, ...STOOL.pip], [0, 'look', 'wren'], [0, 'mood', 'sad'], [9.6, 'look', 'wren'], [12.6, 'pose', 'comfort'], [14.8, 'pose', 'sit'], [15.4, 'look', 'wind'], [17.4, 'look', [2, .2, 3]], [18, 'mood', 'surprised'], [22.4, 'look', 'wind'], [22.6, 'mood', 'own'], [24.4, 'mood', 'open'], [25.8, 'mood', 'fear']],
    goose: [[0, 'at', .6, 2.3, -.9], [0, 'up', 1.32], [0, 'pose', 'sit'], [0, 'neck', .3], [0, 'look', 'wren'], [17.4, 'neck', 1, .5], [18, 'look', [2, .2, 3]], [22, 'look', 'wind'], [25, 'neck', 0, .4]],
  },
  say: [[1.0, 'wren', 'That is all it is.', { d: 1.9 }], [5.8, 'wind', 'I was at home that night. It was not me.', { d: 3.2 }], [9.9, 'wren', 'I did wonder.', { d: 1.6 }], [15.4, 'wind', 'It was never going to be a hat.', { d: 1.9 }], [22.6, 'wind', 'Now. Which way is home?', { d: 1.6 }], [24.6, 'pip', 'Down, I think, but could we just...', { d: 1.6 }]],
  music: [[9.8, 'lullaby', { mood: 'soft', tempo: 58, dur: 5 }], [15.4, 'wren', { mood: 'tender', tempo: 72, swell: 1, dur: 7 }]], sfx: [[0, 'fire', { dur: 24, vol: .35 }], [13, 'cloth'], [16.8, 'gust', { dur: 4 }], [17.2, 'twang'], [20.6, 'shimmer'], [25.0, 'inhale', { dur: 2.4 }]],
  house: [[0, 'sob', 5], [13, 'sob', 2], [16, 'laugh', 1.8], [25.4, 'lean', 2.6]],
  add(B, D) {
    /* the end of Pip's scarf goes round her */ const on = (t) => sstep(12.9, 13.5, t), v = new THREE.Vector3(), neck = (F, id, dy) => { const h = F.one(id).a.J.head; h.getWorldPosition(v); return [v.x, v.y + dy, v.z]; }, ring = B.put(q => { for (const [y, r, c] of [[0, .078, '#c2352c'], [.03, .07, '#a32a24']]) { const P = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; P.push([Math.cos(a) * r, y + .008 * Math.sin(a * 2), Math.sin(a) * r]); } q.tube(P, .024, c, { seg: 7 }); } }); R6.rope(B, (t, F) => neck(F, 'pip', -.02), (t, F) => { const p = neck(F, 'pip', -.05), w = neck(F, 'wren', -.02), u = on(t); return p.map((x, i) => lerp(x, w[i], u)); }, { w: .036, c: '#c2352c', c2: '#a32a24', sag: .13, wave: .006, k: on });
    /* the hat goes out of itself and into a thread */ const end = (t, F) => { const q = D.curve.getPointAt(clamp(D.knit, 0, 1)); return [q.x, q.y + .06, q.z]; }, hand = [1.0, 2.05, -1.0], live = (t) => sstep(13.8, 14.2, t) * (1 - sstep(20.6, 21.2, t)); R6.rope(B, end, () => hand, { w: .012, c: '#cfe0ff', glow: 1.4, sag: .4, wave: .25, n: 40, k: live }); R6.rope(B, () => hand, () => [-1.24, 1.14, .16], { w: .007, c: '#eef5ff', glow: 1.9, sag: .3, wave: .06, n: 40, k: live }); B.air({ at: [-.1, 1.5, -.4], box: [2.6, 1, 1.8], vel: [-1.6, -.4, .8], n: 60, size: .014, col: '#dbe8ff', add: 1, k: live }); B.lamp([-1.05, 1.2, .1], { r: 0, halo: .3, i: 3, far: 3, c: '#cfe0ff', on: (t) => .25 * sstep(18.4, 19.4, t) });
    return { run(F, t) { ring.visible = t > 13.3; const p = neck(F, 'wren', -.03); ring.position.set(...p); } };
  },
  run(F, t) { hall(F, t); } },

/* ---------- sent home ---------- */
{ at: 162, set: 'r6peak', light: HIGH, wind: [[0, .3], [1.5, 8, .2]],
  cam: [[0, { p: [15, 3.4, 15], l: [-1.4, 5.4, -5], fov: 44, hand: .2, to: { p: [16.5, 3.4, 16.5], l: [2, 8, -2] }, wait: 1.4, ease: 'in' }]],
  cast: { moon: [[0, 'size', 11], [0, 'sky', 96, 74, -190], [0, 'dim', .6], [0, 'mood', 'surprised']] },
  shake: [[1.5, .12, 2]], sfx: [[0, 'inhale', { dur: 1.5 }], [1.5, 'sneeze'], [1.55, 'gust', { dur: 2.4 }], [1.6, 'door']], house: [[1.6, 'laugh', 2.4]],
  add(B) { const o = B.put(k => { for (const s of [-1, 1]) k.group({ x: s * .8, rz: s * .2 }, () => k.lump(1.0, '#fbf5e8', { sy: 1.3, det: 2, lump: .05 })); k.lump(.2, '#d8a23c', { x: -.7, y: -1.9, sy: 1.8, det: 1 }); k.lump(.16, '#c2352c', { x: .7, y: -1.8, sy: 1.8, det: 1 }); k.lump(.12, '#fff', { x: 1.6, y: .4, det: 1 }); }, { x: 1.7, y: 1.5, z: -3 }); B.burst({ t0: 1.5, at: [1.7, 1.6, -4], vel: [9, 5, 12], spread: [5, 4, 5], g: -1, drag: .5, n: 260, life: 2.4, size: .1, stag: .5, col: '#f4f8ff', k: .8 }); return { run(F, t) { const u = Math.max(0, t - 1.5); o.visible = u > 0; o.position.set(1.7 + u * 9, 1.6 + u * 6.5 - u * u * .3, -3.4 + u * 8.6); o.rotation.set(u * 1.5, u * 2, 0); } }; },
  run(F, t) { const D = F.set, u = sstep(0, 1.4, t); D.flap = t < 1.5 ? .15 : 1.3; D.off = 1; D.door = t < 1.5 ? .2 : 2.5; } },
{ at: 165.6, set: 'r6sky', light: [[0, { like: 'moonlit', fogC: '#5a74b4', fogN: 40, fogF: 160, hemiK: 1.35, keyK: .8, stars: 1 }]],
  cam: [
    [0, { p: [5.2, 1.8, 7.8], l: [.3, 2.8, 0], fov: 42, to: { p: [3.8, 1.2, 7.0] }, hand: .8 }],
    [4.6, { p: [-.3, 1.95, 3.1], l: [-.68, 2.02, .6], fov: 32, keyK: 1.4 }],
    [6.6, { p: [.4, 1.95, 3.1], l: [1.02, 2.0, .6], fov: 32, keyK: 1.4 }],
    [8.5, { on: 'r6goose', size: .8, dir: 40, follow: 1, keyK: 1.1 }],
    [10.2, { p: [1.4, 7.5, 9], l: [0, 2.6, 0], fov: 40, to: { p: [3, 18, 26], l: [0, 1, -12] }, ease: 'in', hand: .4 }],
  ],
  cast: {
    wren: [[0, 'at', -.85, .62, .15], [0, 'up', .82], [0, 'pose', 'hang'], [0, 'look', [0, 1, 20]], [0, 'mood', 'calm'], [4.8, 'look', 'pip']],
    pip: [[0, 'at', .85, .62, 0], [0, 'up', .95], [0, 'pose', 'hang'], [0, 'mood', 'open'], [6.6, 'look', [2, -8, 12]], [7.6, 'look', 'wren']],
    r6goose: [[0, 'at', 2.7, .6, 0], [0, 'up', 2.4], [2, 'up', 2.8, 3], [6, 'up', 2.4, 3], [8.6, 'look', 'lens'], [9.6, 'look', null]],
    moon: [[0, 'size', 13], [0, 'sky', -44, 44, -170], [0, 'dim', .62], [0, 'cold', .9], [0, 'mood', 'sad']],
  },
  say: [[4.8, 'wren', 'We do not mention these.', { d: 1.7 }], [6.8, 'pip', 'No. Only, everybody will...', { d: 1.6 }]],
  cards: [[10.6, 3.4, { style: 'soft', big: 'End of reel six.', size: 58, at: .86 }]], fade: [[12.9, 'out', 1.3]],
  music: [[.1, 'wren', { mood: 'grand', tempo: 88, swell: .6, dur: 13.6 }]], sfx: [[0, 'gust', { dur: 3 }], [0, 'wind', { dur: 14, vol: .5 }], [9.2, 'honk']], house: [[.4, 'laugh', 3], [5.6, 'laugh', 2], [11, 'clap', 3.4]],
  add(B) { /* by the ribbons */ const v = new THREE.Vector3(); for (const id of ['wren', 'pip']) for (const h of ['handL', 'handR']) { const at = (F) => { F.one(id).a.J[h].getWorldPosition(v); return [v.x, v.y - .05, v.z]; }; R6.rope(B, (t, F) => at(F), (t, F) => { const q = at(F); return [q[0], q[1] + .75, q[2] - .12]; }, { w: .016, c: '#d98a94', c2: '#b86a78', sag: 0, wave: .02 }); } return {}; },
  run() {} },
] });
}
