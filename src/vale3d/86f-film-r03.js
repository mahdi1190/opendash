/* ============================================================
   REEL THREE: MRS THRALE'S LAMPS (docs/dev/GARDEN_CINEMA.md says how to read a reel; its places are in 86f-film-r03-sets.js)
     0    the street at sunset: lamps are ninepence, and there is no thread
     40   the theatre: the curtain comes down for good
     64   the chase, always downhill and always left to right: door, barrels, cheese, choir, goose, curtain, station
     132  the train, by the scarf
   Everybody in the chase keeps to the lane z .4. The carriers' and the rolling things' places are tables of [second, x].
   ============================================================ */
{
const PI = Math.PI, key = FILM.key, R2 = FILM.r2, R3 = FILM.r3, fl = R3.fl, Q = PI / 2, LANE = .4;
const SUNSET = { like: 'gold', sun: [-.5, .3, .8], sunK: 2.9, hemiK: 1.2, night: .45, keyK: .7 }, LATE = { like: 'dusk', sun: [-.5, .3, .8], sunC: '#e0988c', sunK: 1.7, hemiK: 1.25, keyK: .9 }, BLUE = { like: 'dusk', sunK: 1.0, sunC: '#a99ac8', hemiK: 1.2, top: '#141f4a', mid: '#4a558e', low: '#c08a90', stars: .6, keyK: 1.0 };
/** Two carriers, one in front: M = [[second, x, second it gets there, z], ...]. */
const run2 = (M, gap) => [0, -(gap || 2.0)].map(d => { const R = []; M.forEach(([t, x, by, z], i) => { if (i === 0) R.push([t, 'at', x + d, z == null ? LANE : z, Q]); else R.push([t, 'to', x + d, z == null ? LANE : z, { by, face: Q }]); }); return R; });
const low = (x, z, h) => [x, fl(x) + h, z];

FILM.reel(3, { title: 'Mrs Thrale\u2019s Lamps', scenes: [
/* ---------- fourpence yesterday ---------- */
{ at: 0, set: 'r3street', light: [[0, SUNSET]],
  cam: [
    [0, { p: [9, 13.5, 43], l: [.5, 2.0, -4], fov: 39, to: { p: [-3, 9.5, 27], l: [-5, 3.0, -4] }, ease: 'lin' }],
    [6.2, { p: low(-15.6, 2.4, 1.5), l: low(-15.7, -2.6, 1.0), fov: 40, to: { p: low(-15.6, 1.9, 1.45) } }],
    [9.6, { p: low(-14.75, -1.25, 1.35), l: low(-16.7, -2.0, 1.06), fov: 27, focus: 'thrale', dof: .3 }],
    [12.4, { p: low(-15.9, -.4, 1.0), l: low(-14.4, -1.75, .72), fov: 30, focus: 'twin1', dof: .3 }],
    [14.7, { on: 'thrale', size: .62, dir: 52, off: [.12, 0] }],
    [18.6, { p: low(-10.4, -1.3, 1.25), l: low(-12.0, -3.9, .98), fov: 34, focus: 'r3pym', dof: .2 }],
    [22.2, { p: low(-14.3, -3.3, 1.55), l: low(-12.1, 2.4, .85), fov: 33 }],
    [25.6, { p: low(-12.2, -.6, 1.1), l: low(-11.2, 1.5, .98), fov: 30, focus: 'wren', dof: .3 }],
    [27.4, { p: low(-12.7, -.55, 1.2), l: low(-13.5, 1.45, 1.05), fov: 28, focus: 'thrale', dof: .3 }],
    [29.4, { p: low(-14.6, -.2, 1.25), l: low(-11.4, 1.7, .8), fov: 32, focus: 'pip', dof: .2 }],
    [33.0, { on: 'wren', size: .5, dir: -95 }],
    [34.8, { p: low(-14.2, .9, 1.4), l: [-24, fl(-24) + 2.0, -1], fov: 36, to: { fov: 17, l: [-24, fl(-24) + 1.6, -1] }, ease: 'in' }],
    [37.0, { p: low(-12.9, .9, 1.05), l: low(-11.2, 1.75, .9), fov: 30, focus: 'wren', dof: .2 }],
  ],
  cast: {
    thrale: [[0, 'at', -16.7, -2.0, Q], [0, 'look', 'baker'], [6.4, 'do', 'point', 1], [9.6, 'mood', 'smile'], [12.6, 'look', 'twin1'], [15.4, 'mood', 'smile'], [16.6, 'look', [-17.0, fl(-17) + .8, -3.2]], [16.6, 'mood', 'fear'], [17.2, 'do', 'reach', 1], [18, 'look', 'baker'], [18.0, 'mood', 'smile'], [20, 'at', -13.5, 1.45, 1.7], [22, 'pose', 'armscrossed'], [22, 'look', 'wren'], [22, 'mood', 'own'], [28.4, 'mood', 'smile'], [30.6, 'look', 'pip'], [33.6, 'pose', 'idle']],
    baker: [[0, 'at', -15.5, -1.95, -Q], [0, 'look', 'thrale'], [6.6, 'look', [-14.2, fl(-14) + 1, -3]], [7.6, 'look', 'thrale'], [7.8, 'pose', 'openarms'], [9.6, 'pose', 'idle'], [11.4, 'pose', 'payup'], [18.4, 'at', -8.8, -2.2, Q], [18.6, 'hold', 'R', 'lantern'], [20, 'to', -3, -1.6, { v: .9 }]],
    twin1: [[0, 'at', -14.75, -1.85, -Q], [0, 'look', 'thrale'], [14, 'look', 'twin2'], [18.5, 'at', -8, 2, Q]], twin2: [[0, 'at', -14.2, -1.6, -Q], [0, 'look', 'thrale'], [13.9, 'look', 'twin1'], [18.5, 'at', -7.3, 2.3, Q]],
    r3pym: [[0, 'at', -12.1, -3.9, .5], [17, 'hold', 'R', 'r3reel'], [17, 'pose', 'giving'], [17, 'look', [-12, fl(-12) + .8, -3.6]], [18.8, 'look', 'wren'], [20.4, 'pose', 'openarms'], [21.6, 'pose', 'idle'], [22, 'look', [-12.6, fl(-12), 2]]],
    wren: [[0, 'at', -6.4, 1.2, -Q], [0, 'to', -11.35, -2.9, { by: 17.4, face: -2.5 }], [18, 'look', 'r3pym'], [21.2, 'look', [-12.6, fl(-12) + .8, 2.4]], [22.1, 'at', -11.25, 1.55, -1.75], [22.1, 'look', [-12.5, fl(-12.5) + .8, 2.5]], [24.0, 'look', 'thrale'], [31, 'look', 'pip'], [32.2, 'look', 'thrale'], [33, 'look', [-24, fl(-24) + 2.4, -1]], [33.9, 'mood', 'stare'], [35, 'mood', 'calm'], [37.6, 'look', 'pip'], [39, 'look', [-24, fl(-24) + 2.4, -1]]],
    pip: [[0, 'at', -5.4, 1.6, -Q], [0, 'to', -10.4, -2.6, { by: 17.6, face: -2.2 }], [18, 'look', 'r3pym'], [21.4, 'look', 'wren'], [22.1, 'at', -10.5, 2.1, -1.8], [22.1, 'look', [-12.5, fl(-12.5) + .8, 2.5]], [29.2, 'look', 'thrale'], [29.5, 'pose', 'openarms'], [31, 'pose', 'idle'], [31, 'mood', 'sad'], [35, 'look', [-24, fl(-24) + 2.4, -1]], [37.2, 'look', 'wren'], [38, 'mood', 'open']],
    goose: [[0, 'at', -12.9, -.6, 2], [0, 'to', -13.9, -1.2, { by: 9, face: -1.9 }], [10, 'peck', .8], [13, 'look', 'twin1'], [18.4, 'at', -12.95, -2.8, 2.4], [19.4, 'neck', 1, .3], [21, 'at', -12.45, 2.55, 2.7], [21, 'up', .98], [21, 'pose', 'sit'], [24.6, 'look', 'wren'], [27.6, 'look', 'lens'], [30, 'peck', .8]],
  },
  say: [[6.4, 'thrale', 'Ninepence.', { d: 1.3 }], [7.9, 'baker', 'It was fourpence yesterday.', { d: 1.7 }], [9.8, 'thrale', 'Yesterday had a moon in it.', { d: 2.2 }], [12.6, 'twin1', 'Will it always be this dark?', { d: 1.8 }], [14.9, 'thrale', 'One can only hope.', { d: 1.6 }], [19.0, 'r3pym', 'One reel. No thread on it.', { d: 1.9 }], [21.0, 'r3pym', 'She has had the lot.', { d: 1.5 }], [23.6, 'wren', 'That is thread.', { d: 1.3 }], [25.0, 'thrale', 'Those are wicks.', { d: 1.3 }], [26.3, 'wren', 'They are blue.', { d: 1.0 }], [27.6, 'thrale', 'Blue wicks.', { d: 1.5 }], [29.6, 'pip', 'But it is for the moon. It only wants a...', { d: 2.2 }], [31.9, 'thrale', 'So do I, dear.', { d: 1.3 }], [37.1, 'wren', 'What is a curtain made of?', { d: 1.5 }], [38.7, 'pip', 'Is this a trick?', { d: 1.2 }]],
  cards: [[1.4, 3.9, { style: 'soft', big: 'Three. Mrs Thrale\u2019s lamps.', size: 62, at: .84 }]], fade: [[0, 'in', 1.2]],
  music: [[.2, 'thrale', { mood: 'busy', tempo: 104, dur: 18 }], [19, 'wren', { mood: 'sad', tempo: 80, dur: 3.4 }], [23, 'thrale', { mood: 'sly', tempo: 92, dur: 9.6 }], [34.0, 'chase', { mood: 'sly', tempo: 110, swell: 1, dur: 6 }]],
  house: [[8.2, 'laugh', 1.6], [10.6, 'laugh', 2], [15.4, 'laugh', 1.6], [19.8, 'laugh', 1.6], [25.4, 'laugh', 1.4], [28, 'laugh', 2], [39, 'laugh', 1]],
  sfx: [[0, 'crowd', { dur: 6 }], [1.5, 'gull'], [4, 'whistle', { v: .35 }], [6.5, 'door', { v: .35 }], [10.2, 'peck'], [16.5, 'lampoff'], [17.6, 'lampon'], [30.2, 'peck']],
  add(B) { const c = B.put(k => R2.cart(k, {}), { x: -12.6, y: fl(-12.6), z: 2.55, rz: -.075 }); void c; B.air({ at: [-13, fl(-13) + 1.4, 0], box: [9, 3, 7], vel: [.06, .02, 0], n: 160, size: .012, sway: .2, col: '#ffdca0', k: .5, add: 1 }); },
  run(F, t) { const D = F.set; D.price = t < 6.4 ? 0 : t < 20 ? 1 : t < 32.4 ? 2 : 3; D.lamps = (i, q) => (i === 1 ? 1 - sstep(16.4, 16.5, q) * (1 - sstep(17.6, 17.8, q)) : 1) * .95; D.lampOn = () => .55; D.houseOn = (i) => .5; } },

/* ---------- curtain ---------- */
{ at: 40, set: 'r3stage', light: [[0, { like: 'lamplit', hemiK: 1.15, keyK: .75, fogN: 20, fogF: 90 }]],
  cam: [
    [0, { p: [.5, 1.75, 7.8], l: [0, 1.75, -1.5], fov: 40, to: { p: [.4, 1.75, 6.9] } }],
    [3.4, { p: [-1.1, 1.75, .9], l: [1.2, 1.72, -1.05], fov: 30, focus: 'choir4', dof: .15 }],
    [5.8, { p: [-1.0, 2.2, -3.6], l: [-2.72, 2.35, -2.25], fov: 40, focus: 'wren', dof: .1, keyK: 1.2 }],
    [9.6, { p: [-1.75, 3.55, -3.2], l: [-2.6, 3.72, -1.9], fov: 24, focus: [-2.6, 3.72, -1.9], dof: .2, keyK: 1.2 }],
    [11.2, { p: [0, 1.8, 6.4], l: [0, 1.85, -1.8], fov: 38, to: { p: [0, 1.8, 5.8] }, wait: 2 }],
    [15.4, { p: [-.4, 1.95, 1.7], l: [-1.7, 2.0, -2.3], fov: 33, focus: 'choir1', dof: .1 }],
    [18.2, { p: [.6, 1.6, 5.2], l: [.3, 1.6, -2], fov: 40, to: { p: [.9, 1.6, 5.0], l: [.8, 1.6, -2] } }],
    [21.6, { p: [.35, 1.35, 1.2], l: [.45, .82, 3.4], fov: 34, focus: 'baker', dof: .2 }],
  ],
  cast: Object.assign({}, ...[-1.9, -1.15, -.4, .4, 1.15, 1.9].map((x, i) => ({ ['choir' + (i + 1)]: [[0, 'at', x, -1.0 - .12 * Math.abs(i - 2.5), 0], [0, 'hold', 'L', 'r3sheet'], [0, 'pose', 'holdL'], [0, 'look', [x * .5, 1.7, 8]], ...[0, 1, 2, 3, 4, 5, 6].map(j => [j * 2 + (i % 3) * .3, 'mood', j % 2 ? 'own' : 'open']), ...(i === 0 ? [[13.6, 'look', 'wren'], [15.2, 'mood', 'surprised'], [17.0, 'look', [0, 1.7, 8]], [17.2, 'mood', 'open']] : i === 1 ? [[14.4, 'look', 'choir1'], [16.0, 'look', 'wren'], [17.2, 'look', [0, 1.7, 8]]] : i > 3 ? [[19.7, 'look', [1.6, 2, -2]], [20.8, 'mood', 'surprised'], [21, 'look', 'baker']] : [[20.2, 'look', 'choir5'], [21, 'look', 'baker']])] })), {
    wren: [[0, 'at', -2.9, -2.18, 0], [0, 'up', 1.72], [0, 'pose', 'climbup'], [0, 'look', [-2.7, 3.9, -1.8]], [7.6, 'look', 'pip'], [8.9, 'look', [-2.7, 3.9, -1.8]], [11, 'pose', 'holdup'], [13.0, 'look', 'lens'], [14, 'look', 'choir1'], [16.4, 'mood', 'smile'], [18.0, 'up', 0], [18.0, 'at', -2.0, -2.2, Q], [18.0, 'pose', 'holdup'], [18.0, 'look', null], [18.0, 'to', 5.4, -2.2, { by: 22.8 }]],
    pip: [[0, 'at', -2.15, -2.5, -1.2], [0, 'pose', 'rail'], [0, 'look', 'wren'], [6, 'mood', 'wary'], [11.4, 'mood', 'surprised'], [13.2, 'look', 'lens'], [15.6, 'do', 'wave', 1.6], [18.0, 'at', -4.0, -2.2, Q], [18.0, 'pose', 'holdup'], [18.0, 'look', null], [18.0, 'to', 3.4, -2.2, { by: 22.8 }]],
    baker: [[0, 'sit', .0, 3.45, .42, PI], [0, 'look', [0, 1.8, -1]], [21.6, 'pose', 'sit'], [22.2, 'pose', 'clap'], [22.2, 'up', 0], [22.2, 'mood', 'laugh']],
    goose: [[0, 'at', .5, -4.05, .1], [0, 'pose', 'sit'], [0, 'up', .1], [13.4, 'neck', 1, .4], [14.6, 'look', 'lens'], [19.4, 'look', [1.6, 2, -4]], [21, 'honk', .5]],
  }),
  say: [[.5, 'choir1', 'Laaa.', { d: 2 }], [3.7, 'choir4', 'La. La la.', { d: 1.7 }], [6.2, 'pip', 'Are we stealing it, or are we...', { d: 1.8 }], [8.2, 'wren', 'We are altering it.', { d: 1.4 }], [16.0, 'wren', 'Do go on.', { d: 1.2 }], [22.3, 'baker', 'Best one yet.', { d: 1.5 }]],
  music: [[0, 'lullaby', { mood: 'choir', tempo: 76, swell: .8, dur: 13 }], [17.2, 'lullaby', { mood: 'choir', tempo: 92, dur: 6.4 }]], house: [[8.8, 'laugh', 2], [12.4, 'gasp', 1.4], [14, 'laugh', 2.2], [16.6, 'laugh', 1.6], [20.2, 'laugh', 1.6], [22.4, 'laugh', 1.6]],
  sfx: [[7, 'creak'], [9.8, 'scissors'], [10.7, 'scissors'], [11.5, 'cloth'], [11.8, 'cloth'], [12.2, 'thud'], [13.6, 'cough'], [20.0, 'r3board'], [21.1, 'honk'], [22.3, 'applause', { v: .3 }]], shake: [[12.3, .03, .5]],
  add(B) { const R = R3.roll(B), cut = B.put(k => { for (const s of [-1, 1]) { k.box(.03, .3, .01, '#c9ccd2', { x: 0, y: 0, rz: s * .28, r: .004 }); k.geo(new THREE.TorusGeometry(.035, .01, 6, 14), '#3b3f48', { x: s * .05, y: -.05 }); } }), rope = B.put(k => { k.tube([[0, 0, 0], [0, 1.5, 0]], .022, '#c9a878', { seg: 6 }); k.tube([[0, 0, 0], [.02, -.3, 0]], .022, '#c9a878', { seg: 6 }); }, { x: -2.6, y: 3.72, z: -1.86 }); B.burst({ t0: 12.25, at: [0, .85, -1.6], vel: [0, .5, .5], spread: [3.4, .4, .5], g: -.2, drag: 1.4, n: 170, life: 2.6, size: .06, stag: .15, col: '#e8d0b0', k: .4, sway: .1 }); B.lamp([-1.6, 3.0, -3.4], { r: 0, halo: 0, i: 6, far: 6, on: (t) => (t > 5.7 && t < 11.2 ? 1 : .5) }); return { run(F, t) { const [a, b] = R3.held(F, 'pip', 'wren'); R.put(a, b, t >= 18 && t < 24); cut.visible = t > 9.4 && t < 11.1; cut.position.set(-2.66, 3.62, -1.8); cut.rotation.set(0, .5, .2 + .3 * Math.abs(Math.sin(t * 4))); cut.scale.set(1.2 + .5 * Math.sin(t * 8), 1, 1); rope.visible = t < 11.05; } }; },
  run(F, t) { const D = F.set; D.curtain = t < 11.35 ? 1 : t < 17.9 ? key([[0, 1], [11.35, .1, .95, 'in'], [12.3, .16, .15], [12.5, .08, .3]], t) : -1; D.cards = key([[0, 0], [19.5, 1, .7, 'in']], t); D.foot = null; } },

/* ---------- the chase, first half ---------- */
...(() => {
  const [W, P] = run2([[0, -26.2], [.5, -19.4, 3.6], [8.7, -6.0, 13.0], [13.0, -3.4, 14.0], [14.0, 7, 17.2]], 2.0);
  return [{ at: 64, set: 'r3street', light: [[0, Object.assign({}, SUNSET, { sunK: 2.4 })], [8, LATE, 14]],
    cam: [
      [0, { p: low(-17.6, 2.9, 1.5), l: low(-23.6, -.6, 1.2), fov: 38 }],
      [3.9, { p: low(-17.3, .4, 1.35), l: low(-20.6, 2.6, 1.05), fov: 33, focus: 'thrale', dof: .15 }],
      [6.0, { on: 'bramble', size: 'close', dir: 62 }],
      [8.6, { p: [-14.6, fl(-14.6) + 1.5, 8.6], l: [-15.8, fl(-15.8) + .95, LANE], fov: 32, to: { p: [-9.4, fl(-9.4) + 1.5, 8.6], l: [-10.4, fl(-10.4) + .95, LANE] }, over: 2.6, ease: 'lin', keyK: 1.3 }],
      [11.0, { on: 'bramble', size: 1.25, dir: 72, follow: 1, hand: 1.6 }],
      [12.7, { p: [-3.4, fl(-3.4) + .9, 1.9], l: [-6.4, fl(-6.4) + .8, 2.2], fov: 44 }],
      [14.1, { p: [-3.5, fl(-3.5) + .62, 2.5], l: [-4.9, fl(-4.9) + .62, 3.4], fov: 34 }],
      [15.5, { p: [-2.2, fl(-2.2) + .8, -.9], l: [-7.2, fl(-7.2) + .8, 1.2], fov: 40, hand: 1 }],
      [17.6, { p: [.6, fl(.6) + 1.35, 8.8], l: [-1.4, fl(-1.4) + .85, LANE], fov: 33, to: { p: [4.8, fl(4.8) + 1.35, 8.8], l: [2.8, fl(2.8) + .85, LANE] }, ease: 'lin', keyK: 1.3 }],
    ],
    cast: {
      wren: [...W, [0, 'pose', 'holdup'], [4, 'look', 'thrale'], [8.2, 'look', null], [8.4, 'mood', 'effort']], pip: [...P, [0, 'pose', 'holdup'], [4, 'look', 'thrale'], [8.3, 'look', null], [8.4, 'mood', 'fear']],
      thrale: [[0, 'at', -20.9, 2.7, -2.2], [0, 'look', 'wren'], [3, 'mood', 'surprised'], [4.0, 'look', 'bramble'], [4.4, 'mood', 'angry'], [4.6, 'do', 'point', 1.8], [6, 'look', 'wren']],
      bramble: [[0, 'at', -20.0, 3.0, -2], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [0, 'pose', 'jot'], [3.2, 'look', 'thrale'], [5.0, 'look', 'wren'], [6.1, 'face', 1.2], [6.1, 'pose', 'halt'], [6.1, 'look', [-15, fl(-15) + 1, 1]], [7.4, 'pose', 'jot'], [7.4, 'look', [-19.7, fl(-19) + .7, 3.2]], [8.4, 'look', null], [9.0, 'hold', 'L', null], [9.0, 'hold', 'R', null], [9.0, 'pose', 'idle'], [9.0, 'to', -13.6, LANE, { by: 11.0 }], [11.0, 'to', -8, LANE, { by: 13.6 }], [13.8, 'at', -11.5, LANE, Q], [13.8, 'to', -2.4, LANE, { by: 17.5 }], [15.6, 'mood', 'effort'], [16.5, 'mood', 'fear'], [17.4, 'to', 4.2, LANE, { by: 21.4 }], [18.4, 'up', .62, .35, 'out'], [18.5, 'mood', 'surprised'], [19.6, 'hold', 'L', 'notebook'], [19.6, 'hold', 'R', 'pencil'], [19.6, 'pose', 'jot'], [19.7, 'mood', 'own']],
      goose: [[0, 'at', -18.8, .9, -1.4], [0, 'look', 'wren'], [3.0, 'to', -18.9, 1.9, { by: 4.4, face: -1.7 }], [6.8, 'look', 'bramble'], [12, 'at', -4.6, 3.5, -2.2], [12, 'up', 1.62], [12, 'pose', 'sit'], [14.3, 'look', [-5.6, fl(-5) + .5, 3]], [14.9, 'look', 'lens'], [15.5, 'off'], [15.6, 'at', -1.2, 2.6, -1], [17.5, 'on'], [17.5, 'up', 0], [17.5, 'pose', 'idle']],
      r3pym: [[0, 'at', -11.6, -2.6, .4], [8, 'look', 'wren'], [12, 'look', 'bramble']], twin1: [[0, 'at', 1.6, -2.2, 0], [15, 'look', 'bramble'], [17.6, 'do', 'wave', 3]], twin2: [[0, 'at', 2.4, -2.2, 0], [15, 'look', 'bramble'], [18.4, 'do', 'cheer', 2.4]],
    },
    say: [[4.1, 'thrale', 'Constable. My wicks are escaping.', { d: 1.9 }], [6.2, 'bramble', 'Stop! In the name of...', { d: 1.3 }], [7.7, 'bramble', '...me.', { d: .9 }], [19.7, 'bramble', 'Barrel. Resisting.', { d: 1.3 }]],
    music: [[0, 'thrale', { mood: 'sly', tempo: 90, dur: 6 }], [8.5, 'chase', { mood: 'quick', tempo: 152, swell: .4, dur: 5.4 }], [15.4, 'chase', { mood: 'quick', tempo: 164, swell: .5, dur: 6 }]],
    house: [[2, 'laugh', 1.6], [7.8, 'laugh', 1.8], [14.8, 'laugh', 1.4], [16.6, 'laugh', 1.4], [19.9, 'laugh', 1.8]], sfx: [[.3, 'door'], [1.4, 'cloth'], [2.6, 'cloth'], [8.8, 'step', { n: 14, gap: .17 }], [10.9, 'r3pea'], [11.6, 'r3pea'], [13.35, 'knock', { n: 1 }], [14.4, 'creak'], [15.1, 'r3rumble', { dur: 6 }], [16.4, 'thud'], [18.4, 'thud'], [18.7, 'r3cheese'], [15.8, 'step', { n: 10, gap: .17 }]], shake: [[15.3, .03, 1.2], [18.6, .03, .6]],
    add(B) {
      const R = R3.roll(B, 3.3), lie = (x, dy) => fl(-5.2) + .53 + dy, roll = R3.tumble(B, [
        { z: 3.05, x: [[0, -5.75], [15.0, -4.3, .5, 'in'], [15.5, -4.0, .3, 'lin'], [15.8, 8, 5.4, 'lin']], y: 0 }, { z: 3.05, x: [[0, -5.1], [14.8, -3.8, .5, 'in'], [15.3, 9.6, 6.2, 'lin']], y: 0 }, { z: 3.05, x: [[0, -5.42], [15.2, -4.0, .6, 'in'], [15.8, 6.4, 5.6, 'lin']], y: 0 }].map((o, i) => { const dy = [0, 0, .5][i], z0 = 3.5, z1 = [.75, -.05, .4][i], x0 = o.x[0][1]; return Object.assign(o, { y: (t) => { const q = [15.0, 14.8, 15.2][i], u = sstep(q + .25, q + .75, t), x = key(o.x, t); void x0; o.z = lerp(z0, z1, sstep(q, q + 1.2, t)); return lerp(lie(0, dy) - fl(x) , 0, u); } }); }));
      const ch = R3.tumble(B, [0, 1, 2].map(i => ({ kind: 'cheese', r: .24 + i * .05, z: -.9 + i * .3, on: 18.5, x: [[0, -1.6], [18.5 + i * .16, -.6, .4, 'in'], [18.9 + i * .16, 5.4 - i * 1.1, 3, 'lin']], y: (t) => .55 * (1 - sstep(18.6 + i * .16, 19 + i * .16, t)) }))); const wedge = B.put(k => k.slab([[0, 0], [.3, 0], [0, .16]], .14, '#c9a878', { bevel: .01 }), {});
      for (const [t0, x, z, n] of [[13.35, -4.2, 2.9, 14], [15.6, -4, 2, 60], [18.55, -1.6, -3.1, 50]]) B.burst({ t0, at: [x, fl(x) + .3, z], vel: [1.2, 1, 0], spread: [1, .7, 1], g: -3, drag: 1, n, life: 1.2, size: .06, stag: .2, col: '#d8c8a8', k: .6 }); return { run(F, t) { const [a, b] = R3.held(F, 'pip', 'wren'); R.put(a, b); if (t > 13.0 && t < 13.7) { const s = Math.sin((t - 13.0) / .7 * PI); a[2] += s * 1.4; a[1] -= s * .5; b[2] -= s * .4; R.put(a, b); } roll(t); ch(t); const w = sstep(13.35, 13.95, t); wedge.position.set(-4.35 + w * 1.7, fl(-4.3 + w * 1.7) + .42 * (1 - w) + Math.sin(w * PI) * .8 + .02, 3.05 - w * .6); wedge.rotation.set(w * 7, w * 4, 0); } };
    },
    run(F, t) { const D = F.set; D.price = 3; D.lamps = () => .95; D.lampOn = () => .7 + .3 * sstep(6, 16, t); D.houseOn = () => .7; } }];
})(),

/* ---------- a moonrise ---------- */
{ at: 85.6, set: 'r3crest', light: [[0, { like: 'moonlit', top: '#1a2450', mid: '#53548f', low: '#c48a94', glowK: 0, sun: [.3, .5, .8], sunK: 1.5, hemiK: 1.3, stars: .8 }]],
  cam: [[0, { p: [5.4, .78, .5], l: [-1.2, 1.75, 0], fov: 30, hand: .1 }], [4.0, { p: [5.2, .72, .7], l: [-.6, 1.45, 0], fov: 36, hand: 1 }]],
  cast: { bramble: [[0, 'at', -9, -.15, Q], [0, 'off'], [3.9, 'on'], [3.9, 'at', -4.6, -.15, Q], [3.9, 'to', 3.4, -.15, { by: 6.2 }], [3.9, 'up', .62], [3.9, 'hold', 'L', 'notebook'], [3.9, 'hold', 'R', 'pencil'], [3.9, 'pose', 'balance'], [3.9, 'mood', 'fear']], goose: [[0, 'at', 1.4, 1.75, -1.4], [0, 'neck', 1, .1], [0, 'look', [-3, 2.4, 0]], [3.2, 'look', 'lens'], [4.3, 'look', [-1, 1, 0]]] },
  music: [[.1, 'moon', { mood: 'grand', tempo: 76, swell: .8, dur: 3.6 }], [4.1, 'chase', { mood: 'quick', tempo: 168, dur: 3 }]], house: [[1.2, 'lean', 2], [3.7, 'laugh', 2.4]], sfx: [[.6, 'shimmer'], [3.6, 'r3cheese'], [3.7, 'r3rumble', { dur: 2 }]],
  add(B) { const rd = R3.tumble(B, [{ kind: 'cheese', r: .86, z: 0, c: '#f1e3b2', x: [[0, -4.6], [0, -1.15, 3.3, 'out'], [3.5, 7.4, 1.5, 'in']] }, { z: -.15, on: 3.9, x: [[0, -4.6], [3.9, 3.4, 2.3, 'lin']] }, { z: 1.1, on: 4, x: [[0, -6], [3.9, 4.5, 2.5, 'lin']] }, { kind: 'cheese', r: .3, z: -1.2, on: 3.9, x: [[0, -5], [3.9, 6, 2.0, 'lin']] }], (x) => R3.hump(x)); B.lamp([-2.6, 2.5, 1.6], { r: 0, halo: 0, i: 9, far: 5, c: '#fff0d0' }); return { run(F, t) { rd(t); } }; } },

/* ---------- choir, goose, curtain, everybody ---------- */
...(() => {
  const [W, P] = run2([[0, -4.6], [0, 7.6, 3.4], [14.0, 13.4, 15.8], [15.9, 15.5, 16.7, -4.2]], 2.0), CH = [-3.2, -2.1, -1.1, 1.4, 2.3, 3.2];
  return [{ at: 92, set: 'r3street', light: [[0, LATE], [10, BLUE, 26]],
    cam: [
      [0, { p: [2.2, fl(2.2) + 1.5, 7.6], l: [2.9, fl(2.9) + .95, 0], fov: 37, to: { p: [4.8, fl(4.8) + 1.4, 7.4], l: [4.6, fl(4.6) + .95, 0] }, keyK: 1.3 }],
      [3.3, { p: [7.0, fl(7) + 1.1, 3.6], l: [3.8, fl(3.8) + .95, .7], fov: 33, focus: 'bramble', dof: .12, keyK: 1.2 }],
      [6.4, { p: [9.6, fl(9.6) + 1.5, 9.4], l: [7.3, fl(7.3) + .75, .2], fov: 37, hand: .1, keyK: 1.4 }],
      [10.2, { on: 'goose', size: .56, dir: 30, keyK: 1.1 }],
      [11.7, { p: [8.6, fl(8.6) + 1.35, 3.3], l: [4.9, fl(4.9) + .9, .3], fov: 32, focus: 'bramble', dof: .1, keyK: 1.2 }],
      [14.0, { p: [9.2, fl(9.2) + 1.25, 5.4], l: [6.0, fl(6) + 1.0, .3], fov: 29, focus: 'bramble', dof: .1, keyK: 1.3 }],
      [17.6, { p: [15.45, fl(15.4) + 1.3, 1.2], l: [15.45, fl(15.4) + 1.05, -5], fov: 40, keyK: 1.2 }],
      [22.0, { p: [15.1, fl(15) + 1.2, -7.0], l: [15.6, fl(15.6) + 1.0, -2], fov: 40, focus: 'bramble', dof: .1, keyK: 1.4 }],
      [24.2, { p: [15.7, fl(15.4) + 1.3, 1.6], l: [15.7, fl(15.4) + 1.05, -5], fov: 42, keyK: 1.2 }],
      [28.4, { p: [22.8, fl(22.8) + .75, .3], l: [4, fl(4) + 1.6, .1], fov: 17, to: { fov: 20 }, keyK: 1.2, hand: 1.4, shade: 24 }],
      [32.4, { p: [17.2, fl(17) + 1.5, 9.2], l: [15.9, fl(16) + .95, .2], fov: 36, to: { p: [21.6, fl(21) + 1.6, 9.2], l: [20.4, fl(20) + 1.0, .2] }, ease: 'lin', keyK: 1.3 }],
      [35.4, { p: [13.8, 5.2, 8.6], l: [23, 2.2, -1], fov: 40, keyK: 1 }],
    ],
    cast: Object.assign({}, ...CH.map((z, i) => ({ ['choir' + (i + 1)]: [[0, 'at', 4.0, z - 1.0, 0], [0, 'to', 4.0, z, { by: 2.2 }], [0, 'hold', 'L', 'r3sheet'], [0, 'pose', 'holdL'], [0, 'mood', 'open'], ...(i === 2 || i === 3 ? [[1.55, 'pose', 'crouch'], [2.95, 'pose', 'holdL']] : [[1.7, 'look', 'pip'], [2.8, 'look', null]]), [3.0, 'to', 4.0, z + 1.2, { by: 5.6 }], [6.3, 'at', 2.9 - i * .62, -.6 + (i % 3) * .75, Q], [6.4, 'look', 'goose'], [6.4, 'mood', 'calm'], [28, 'at', 6.2 - i * .9, -1.5 + (i % 3) * .9, Q], [28, 'mood', 'open'], [28.2, 'look', null], [28.2, 'to', 19.2 - i * .9, -1.5 + (i % 3) * .9, { by: 35.6 }], [35.7, 'to', 26, -1, { v: 3 }]] })), {
      wren: [...W, [0, 'pose', 'holdup'], [6.2, 'look', 'goose'], [13.4, 'look', 'bramble'], [14, 'look', null], [17.4, 'at', 15.0, -9, 0], [28, 'at', 9.8, LANE, Q], [28.0, 'to', 21.6, LANE, { by: 34.8 }], [34.8, 'to', 27.5, -1, { v: 3 }]], pip: [...P, [0, 'pose', 'holdup'], [0, 'mood', 'fear'], [6.2, 'look', 'goose'], [13.4, 'look', 'bramble'], [14, 'look', null], [17.4, 'at', 16.0, -9, 0], [28, 'at', 7.8, LANE, Q], [28.0, 'to', 19.6, LANE, { by: 34.8 }], [34.8, 'to', 25.5, -1, { v: 3 }]],
      bramble: [[0, 'at', -9, .6, Q], [2.2, 'to', 3.3, .65, { by: 3.9, face: 0 }], [4.0, 'at', 4.0, .55, 0], [3.9, 'hold', 'L', 'r3sheet'], [3.9, 'pose', 'holdL'], [3.9, 'mood', 'open'], [4.0, 'to', 4.0, 1.6, { by: 5.7 }], [5.4, 'look', 'lens'], [5.4, 'mood', 'surprised'], [6.2, 'hold', 'L', null], [6.3, 'at', 3.2, LANE, Q], [6.4, 'to', 4.7, LANE, { by: 7.3 }], [7.3, 'pose', 'halt'], [7.3, 'look', 'goose'], [7.3, 'mood', 'calm'], [11.9, 'pose', 'beckon'], [13.3, 'pose', 'salute'], [14.0, 'look', 'wren'], [14.6, 'pose', 'idle'], [15.0, 'hold', 'L', 'notebook'], [15.0, 'hold', 'R', 'pencil'], [15.0, 'pose', 'jot'], [15.0, 'look', [5.1, fl(5) + .7, .6]], [16.6, 'look', [13, fl(13) + 1, 0]], [16.6, 'mood', 'surprised'], [17.3, 'hold', 'L', null], [17.3, 'hold', 'R', null], [17.3, 'pose', 'idle'], [17.3, 'at', 11.8, -2.5, Q], [17.6, 'to', 15.0, -3.3, { by: 18.9, face: PI }], [19.0, 'mood', 'wary'], [19.3, 'pose', 'reach'], [20.0, 'pose', 'idle'], [20, 'mood', 'surprised'], [22.0, 'pose', 'clap'], [22.0, 'mood', 'smile'], [24.2, 'face', Q], [24.6, 'pose', 'idle'], [24.7, 'to', 17.2, -3.0, { by: 26.0 }], [26.5, 'mood', 'stare'], [26.6, 'face', PI + .9], [27.0, 'to', 15.7, -3.3, { by: 27.9, face: PI }], [28, 'at', 4.9, .1, Q], [28.0, 'to', 17.4, .1, { by: 34.9 }], [28.2, 'mood', 'effort'], [34.9, 'to', 24, -1, { v: 3 }]],
      twin1: [[0, 'at', 15.1, -5.5, 0], [19.4, 'pose', 'balance'], [21.4, 'pose', 'bow'], [26.8, 'at', 14, -9, 0], [28, 'at', 2.6, -1.2, Q], [28, 'to', 15.6, -1.2, { by: 35 }], [35, 'to', 22, -1, { v: 3 }]], twin2: [[0, 'at', 15.9, -5.5, 0], [19.4, 'pose', 'oneleg'], [21.5, 'pose', 'bow'], [26.8, 'at', 14, -9, 0], [28, 'at', 1.9, 1.2, Q], [28, 'to', 14.9, 1.2, { by: 35 }], [35, 'to', 22, -1, { v: 3 }]],
      goose: [[0, 'at', 9.4, -3.2, 0], [5.0, 'to', 9.4, .1, { by: 9.7 }], [9.9, 'neck', 1, .3], [10.5, 'look', 'lens'], [11.6, 'look', null], [11.8, 'neck', 0, .3], [12.0, 'to', 9.3, 3.6, { by: 14.4 }], [17.4, 'at', 15.5, -5.95, 0], [17.4, 'up', .62], [17.4, 'pose', 'sit'], [17.4, 'beak', null], [20.4, 'neck', 1, .5], [26.8, 'at', 15.6, -5.6, 0], [26.8, 'up', 0], [26.8, 'pose', 'idle'], [27.4, 'look', 'lens'], [28, 'at', 8.8, LANE, Q], [28.0, 'up', 1.32], [28.0, 'pose', 'sit'], [28, 'to', 20.6, LANE, { by: 34.8, glide: 1 }], [28.0, 'neck', 1, .1], [34.8, 'to', 26.5, -1, { v: 3, glide: 1 }]],
    }),
    say: [[.3, 'choir1', 'Laaa.', { d: 1.4 }], [4.2, 'bramble', 'Laaa.', { d: 1.2 }], [12.0, 'bramble', 'Come along, sir.', { d: 1.3 }], [13.6, 'wren', 'Thank you, Constable.', { d: 1.3 }], [15.1, 'bramble', 'Goose. Crossed.', { d: 1.3 }], [22.4, 'bramble', 'Oh, very good.', { d: 1.5 }], [27.7, 'bramble', 'Hm.', { d: .7 }]],
    music: [[0, 'chase', { mood: 'choir', tempo: 150, dur: 6 }], [7.6, 'goose', { mood: 'sly', tempo: 66, dur: 6 }], [16.6, 'chase', { mood: 'quick', tempo: 160, dur: 2.2 }], [19.8, 'lullaby', { mood: 'whistle', tempo: 96, dur: 4.6 }], [28.0, 'chase', { mood: 'quick', tempo: 172, swell: 1, dur: 12 }]],
    house: [[4.4, 'laugh', 2], [8.4, 'laugh', 2.2], [10.8, 'laugh', 1.4], [13.8, 'laugh', 1.6], [16.7, 'laugh', 1.6], [20, 'laugh', 1.8], [23, 'laugh', 1.6], [27.3, 'laugh', 1.4], [29.2, 'laugh', 3]],
    sfx: [[0, 'step', { n: 18, gap: .17 }], [3.4, 'thud'], [5.9, 'cough'], [6.6, 'r3skid'], [7.0, 'r3skid'], [8.0, 'patter'], [9.0, 'patter'], [8.1, 'r3cheese', { v: .4 }], [10.9, 'honk', { soft: 1 }], [12.4, 'patter'], [13.3, 'patter'], [14.1, 'step', { n: 9, gap: .17 }], [17.7, 'step', { n: 7, gap: .17 }], [18.8, 'r3skid'], [19.5, 'cloth'], [23.6, 'cloth'], [27.9, 'cloth'], [28, 'r3rumble', { dur: 10 }], [28.6, 'r3pea'], [30.4, 'r3pea'], [32, 'honk'], [33, 'whistle', { v: .7 }], [36.2, 'steam']], shake: [[28.4, .02, 6]],
    add(B) {
      const R = R3.roll(B, 3.3), rd = R3.tumble(B, [
        { z: 1.5, x: [[0, -12], [3.4, 2.2, 5.2, 'out'], [28, 5.2], [28, 18, 7, 'lin'], [35, 25, 2]] }, { z: -1.4, x: [[0, -12], [3.4, 1.5, 5.6, 'out'], [28, 3.4], [28, 16, 7, 'lin'], [35, 24, 2]] }, { kind: 'cheese', r: .86, z: -.35, c: '#f1e3b2', x: [[0, -12], [3.6, -.6, 5.6, 'out'], [27.99, -.6], [28, 1.0], [28, 14.6, 7, 'lin'], [35, 21, 2]] }, { kind: 'cheese', r: .3, z: .9, x: [[0, -14], [3.6, .4, 6.2, 'out'], [28, 4], [28, 17.2, 7, 'lin'], [35, 24, 2]] }]);
      /* the curtain hung across the alley: two halves on a brass rail */ const hung = [-1, 1].map(s => B.put(k => { const rows = []; for (let j = 0; j <= 5; j++) { const L = []; for (let i = 0; i <= 40; i++) { const u = i / 40, f = Math.sin(u * 40) * .05 + Math.sin(u * 17) * .025; L.push([s * u * 1.1, 2.12 * j / 5, f]); } rows.push(L); } k.sheet(s > 0 ? rows : rows.map(r => r.slice().reverse()), '#a3262c', { shade: .35 }); k.tube(rows[0].map(p => [p[0], .05, p[2] + .015]), .028, '#c79a3a', { seg: 5 }); }, {}));
      B.lamp([15.5, fl(15.5) + 1.9, -5.6], { r: .05, halo: .6, i: 9, far: 5, on: (t) => (t > 18 && t < 28 ? 1 : 0) }); for (const x of [8.0, 6.2]) B.burst({ t0: x > 7 ? 6.1 - 2.9 : 7.0, at: [x, fl(x) + .05, .4], vel: [1.6, .5, 0], spread: [.6, .4, .5], g: -.5, drag: 2, n: 40, life: 1, size: .09, stag: .2, col: '#d8c8a8', k: .45 }); B.burst({ t0: 28, at: [6, fl(6) + .1, 0], vel: [1.5, .6, 0], spread: [4, .5, 1.6], g: -.2, drag: 1, n: 240, life: 3, size: .16, stag: 5, col: '#d8b8a0', k: .22 });
      return { run(F, t) { const [a, b] = R3.held(F, 'pip', 'wren'); R.put(a, b, t < 16.7 || t >= 28); rd(t); const op = key([[0, 0], [19.4, 1, .6, 'out'], [23.5, 0, .5], [27.75, 1, .3, 'out']], t), up = t > 17 && t < 28; hung.forEach((m, i) => { const s = i ? 1 : -1; m.visible = up; m.position.set(15.45 + s * 1.12 * (op > .001 ? .0 : 0) + s * op * .82, fl(15.45) - .02, -5.1); m.scale.set(1 - op * .72, 1, 1 + op); }); } };
    },
    run(F, t) { const D = F.set; D.price = 3; D.lamps = () => 1; D.lampOn = () => 1; D.houseOn = () => .8 + .2 * sstep(0, 20, t); } }];
})(),

/* ---------- the train ---------- */
{ at: 132, set: 'r3station', light: [[0, BLUE], [16, { like: 'moonlit', sunK: 1.5, hemiK: 1.45, keyK: 1.1, low: '#6a6a9c' }, 12]],
  cam: [
    [0, { p: [-1.0, 1.7, 6.6], l: [-3.4, 1.0, -.6], fov: 40, to: { p: [-1.8, 1.6, 5.8] } }],
    [2.6, { p: [-7.6, 1.25, 1.9], l: [-14.4, .95, .7], fov: 36 }],
    [5.0, { p: [-4.6, 1.3, 5.4], l: [-6.0, .95, -.2], fov: 38, to: { p: [2.4, 1.3, 5.4], l: [1.0, .95, -.2] }, ease: 'lin', hand: 1 }],
    [7.6, { p: [2.9, 1.5, 1.2], l: [.6, 1.0, .1], fov: 38, to: { p: [5.9, 1.5, 1.2], l: [3.4, 1.0, .1] }, ease: 'lin', hand: 1.4 }],
    [9.3, { p: [5.9, 1.2, .55], l: [5.6, .72, -1.4], fov: 32, to: { p: [8.0, 1.2, .55], l: [7.7, .72, -1.4] }, ease: 'lin', hand: 1 }],
    [10.8, { p: [-7.0, 1.3, 4.9], l: [-8.8, .85, -.3], fov: 37, to: { p: [-.4, 1.3, 4.9], l: [-2.2, .85, -.3] }, ease: 'lin', hand: 1.2 }],
    [13.2, { p: [-1.0, .32, 1.5], l: [-2.2, .12, .2], fov: 34, to: { p: [2.0, .32, 1.5], l: [.8, .12, .2] }, ease: 'lin', hand: 1.6 }],
    [14.4, { p: [13.4, 1.3, 1.05], l: [6, .95, -.2], fov: 30, hand: 1 }],
    [16.6, { p: [12.9, 1.0, 3.1], l: [14.9, .9, -.9], fov: 40, hand: 1.4 }],
    [18.2, { p: [16, 3.6, 25], l: [18, 1.2, -1], fov: 35, hand: 0 }],
    [24.0, { p: [15.4, 1.65, 1.3], l: [17.0, 1.05, -1.4], fov: 35, focus: 'wren', dof: .15, to: { p: [16.0, 1.65, 1.3], l: [17.6, 1.05, -1.4] }, ease: 'lin' }],
    [28.6, { p: [11.0, 1.35, 2.7], l: [13.7, 1.0, .5], fov: 34, focus: 'bramble', dof: .15 }],
    [33.2, { on: 'bramble', size: .72, dir: 10, up: .02 }],
    [35.0, { p: [12.4, 1.5, 4.6], l: [15.8, .8, -.8], fov: 38 }],
    [38.8, { p: [16.6, 1.6, 2.6], l: [12.6, 1.0, .6], fov: 34, to: { p: [18.4, 2.3, 3.2] } }],
    [43.4, { p: [36, 2.2, 13], l: [27, 1.6, -2], fov: 38, to: { p: [37, 2.6, 14] } }],
  ],
  cast: {
    r3guard: [[0, 'at', -5.0, .8, PI], [0, 'hold', 'R', 'watch'], [0, 'pose', 'read'], [1.0, 'hold', 'R', 'r3flag'], [1.0, 'pose', 'armR'], [1.2, 'look', [8, 1, -1]], [2.4, 'face', -Q], [3.6, 'look', 'wren'], [5.8, 'look', 'bramble'], [5.0, 'pose', 'recoil'], [7, 'pose', 'idle'], [18, 'at', 7.4, 1.3, Q]],
    wren: [[0, 'at', -19.4, 1.0, Q], [2.6, 'to', -9.6, .35, { by: 5.0 }], [5.0, 'to', -1.8, .15, { by: 7.6 }], [0, 'pose', 'holdup'], [6.6, 'pose', 'throw'], [7.4, 'pose', 'idle'], [7.6, 'to', 2.0, .15, { by: 9.3 }], [9.3, 'to', 5.4, .15, { by: 10.8 }], [10.7, 'at', -10.6, .15, Q], [10.7, 'pose', 'tugpull'], [10.7, 'to', -4.0, .15, { by: 13.2, glide: 1, back: Q }], [13.2, 'to', -.6, .15, { by: 14.4, glide: 1, back: Q }], [14.4, 'at', 5.2, .15, Q], [14.4, 'to', 11.3, .15, { by: 16.6, glide: 1, back: Q }], [14.4, 'mood', 'effort'], [16.6, 'at', 11.8, .15, Q], [16.6, 'to', 16.55, -1.2, { by: 17.9, glide: 1, face: -.4 }], [16.9, 'up', .75, .4, 'out'], [17.4, 'up', 0, .4, 'in'], [17.9, 'pose', 'recoil'], [18.2, 'at', 17.0, -1.1, .25], [18.2, 'to', 25.4, -1.1, { by: 48, glide: 1, face: .25 }], [18.2, 'pose', 'winded'], [18.2, 'mood', 'calm'], [24, 'pose', 'rail'], [25.6, 'look', 'pip'], [26.4, 'look', 'goose'], [27.8, 'look', 'pip'], [43.4, 'look', 'moon']],
    pip: [[0, 'at', -21.4, 1.0, Q], [2.6, 'to', -11.6, .35, { by: 5.0 }], [5.0, 'to', -3.6, .3, { by: 7.6 }], [0, 'pose', 'holdup'], [0, 'mood', 'fear'], [6.6, 'pose', 'idle'], [7.6, 'to', .6, .3, { by: 9.3 }], [8.4, 'pose', 'throw'], [9.3, 'to', 4.2, .3, { by: 10.8 }], [10.7, 'at', -9.6, .15, Q], [10.7, 'pose', 'tugpull'], [10.7, 'to', -3.0, .15, { by: 13.2, glide: 1, back: Q }], [13.2, 'to', .4, .15, { by: 14.4, glide: 1, back: Q }], [14.4, 'at', 6.2, .15, Q], [14.4, 'to', 12.3, .15, { by: 16.6, glide: 1, back: Q }], [16.6, 'at', 12.8, .15, Q], [16.6, 'to', 17.1, -1.5, { by: 17.8, glide: 1, face: -.4 }], [16.8, 'up', .75, .4, 'out'], [17.3, 'up', 0, .4, 'in'], [17.8, 'pose', 'recoil'], [18.2, 'at', 17.45, -1.75, .2], [18.2, 'to', 25.85, -1.75, { by: 48, glide: 1, face: .2 }], [18.2, 'pose', 'winded'], [18.2, 'mood', 'open'], [24.2, 'pose', 'rail'], [24.3, 'look', 'wren'], [26.4, 'look', 'goose'], [27.4, 'mood', 'smile'], [43.4, 'look', 'moon']],
    bramble: [[0, 'at', -26, 1.2, Q], [3.4, 'to', -12.4, 1.1, { by: 6.2 }], [6.2, 'to', -6.2, .9, { by: 7.6 }], [7.6, 'to', .2, .8, { by: 10.8 }], [10.7, 'at', -13.4, .5, Q], [10.7, 'to', -6.2, .5, { by: 13.2 }], [13.2, 'to', -3, .5, { by: 14.4 }], [14.4, 'at', 2.8, .3, Q], [14.4, 'to', 9.2, .3, { by: 16.6 }], [14.4, 'mood', 'effort'], [14.6, 'pose', 'reach'], [16.6, 'at', 9.8, .5, Q], [16.6, 'to', 14.0, .5, { by: 18.0 }], [18.2, 'pose', 'winded'], [24, 'at', 14.1, .5, .9], [28.6, 'pose', 'jot'], [28.6, 'hold', 'L', 'notebook'], [28.6, 'hold', 'R', 'pencil'], [28.6, 'look', [14.4, .7, .9]], [30.2, 'look', 'thrale'], [31.6, 'look', [13.3, 1, .7]], [32.6, 'hold', 'L', null], [32.6, 'hold', 'R', null], [33.1, 'at', 14.1, .5, .3], [32.7, 'pose', 'idle'], [33.3, 'look', 'lens'], [33.2, 'mood', 'wary'], [34.2, 'mood', 'own'], [35.0, 'face', Q], [35.0, 'look', null], [35.1, 'to', 16.2, .1, { by: 37.2, face: PI }], [37.3, 'pose', 'tiphat'], [37.9, 'to', 16.6, -1.0, { by: 38.6 }], [37.9, 'up', .12, .4], [38.7, 'off']],
    thrale: [[0, 'off'], [27, 'on'], [27, 'at', 10.4, 1.4, Q], [28.4, 'to', 12.9, 1.0, { by: 30.0, face: .9 }], [30, 'look', 'bramble'], [31.0, 'pose', 'giving'], [32.8, 'pose', 'armscrossed'], [32.8, 'mood', 'smile'], [35, 'look', [18, 1, -1]], [39.4, 'look', [20, 1, -1]], [39.6, 'pose', 'idle'], [40.4, 'look', [13.6, 2.2, 2.6]], [40.4, 'mood', 'fear'], [41.4, 'look', [-4, 1, 1]], [41.8, 'to', 5, 1.2, { v: 2.4 }]],
    goose: [[0, 'at', -2.0, 1.1, -.6], [1.2, 'look', 'r3guard'], [3, 'look', [-12, 1, 1]], [5, 'at', -1.0, 1.7, -1.6], [7.7, 'off'], [18, 'on'], [18, 'at', 12.2, .7, Q], [18.2, 'to', 19.4, .7, { by: 26.2 }], [18.2, 'up', 0], [26.2, 'to', 18.6, -.9, { by: 27.2, face: -.4 }], [26.4, 'up', .5, .4, 'out'], [26.9, 'up', .1, .3, 'in'], [27.3, 'pose', 'sit'], [27.4, 'to', 26, -.9, { by: 48, glide: 1, face: .4 }], [27.6, 'look', 'lens'], [30, 'look', null], [43.4, 'look', 'moon']],
    moon: [[0, 'off'], [18, 'on'], [0, 'size', 9], [0, 'sky', 60, 34, -150], [0, 'dim', .45], [0, 'mood', 'sad'], [0, 'cold', .8], [24, 'look', [18, 1, -1]], [44, 'mood', 'smile'], [43.3, 'sky', -20, 38, -150]],
  },
  say: [[1.1, 'r3guard', 'Slow train! Stand clear!', { d: 1.4 }], [3.4, 'wren', 'Hold that train!', { d: 1.2 }], [8.0, 'wren', 'Pip! The scarf!', { d: 1.2 }], [14.6, 'pip', 'It is going to...', { d: 1.3 }], [24.6, 'pip', 'We caught the...', { d: 1.2 }], [26.0, 'wren', 'Only just.', { d: 1.3 }], [28.8, 'bramble', 'Escaped. At speed.', { d: 1.5 }], [30.7, 'thrale', 'There is plenty of train left, Constable.', { d: 2.2 }], [37.2, 'bramble', 'Good evening.', { d: 1.2 }]],
  cards: [[44.4, 3.4, { style: 'soft', big: 'End of reel three.', size: 58, at: .86 }]], fade: [[46.4, 'out', 1.5]],
  music: [[2.4, 'chase', { mood: 'quick', tempo: 172, swell: .6, dur: 8.4 }], [10.7, 'chase', { mood: 'grand', tempo: 150, swell: 1, dur: 7.4 }], [19.6, 'goose', { mood: 'sly', tempo: 60, dur: 6 }], [28.6, 'thrale', { mood: 'sly', tempo: 84, dur: 9 }], [43, 'wren', { mood: 'soft', tempo: 70, dur: 5 }]],
  house: [[8.6, 'gasp', 1.4], [11, 'lean', 5.6], [16.8, 'gasp', 1.4], [19.6, 'laugh', 3.6], [25.8, 'laugh', 1.6], [31.8, 'laugh', 1.6], [33.4, 'laugh', 2.6], [38, 'laugh', 2], [44.6, 'clap', 3]],
  sfx: [[.2, 'steam'], [1.6, 'r3pea'], [2.2, 'whistle'], [2.6, 'r3chuff', { dur: 15.4, gap: .34 }], [3.2, 'step', { n: 24, gap: .17 }], [7.3, 'thud'], [8.9, 'cloth'], [9.9, 'r3knot'], [10.8, 'r3skid'], [11.8, 'r3skid'], [13.2, 'r3skid'], [14.4, 'creak'], [16.7, 'gust', { dur: 1 }], [17.8, 'thud'], [18.3, 'r3chuff', { dur: 25, gap: 1.35 }], [20, 'patter'], [22, 'patter'], [24, 'patter'], [27, 'honk', { soft: 1 }], [32.7, 'cloth'], [38.0, 'latch'], [38.7, 'door', { v: .5 }], [40.3, 'lampoff'], [41.0, 'lampoff'], [41.9, 'step', { n: 9, gap: .2 }], [44, 'whistle', { v: .4 }]], shake: [[10.8, .03, 5], [17.8, .05, .6]],
  add(B, D) {
    const R = R3.roll(B, 3.0), sc = R2.ribbon(B, { w: .075, c: '#c2352c', lit: .15, rep: 2 }); const bon = new THREE.Group(); B.root.add(bon); bon.matrixAutoUpdate = false; B.put(k => { k.turn([[.0, .16], [.09, .14], [.135, .06], [.142, -.02], [.0, -.02]], '#d98fa8', { seg: 20, y: .16, z: -.02 }); const n = 22; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.7; k.lump(.03, i % 2 ? '#f3e6ea' : '#efd4dc', { x: Math.sin(a) * .165, y: .14 + Math.cos(a) * .165, z: .06, det: 1, lump: .15, sz: .7 }); } for (const s of [-1, 1]) { k.tube([[s * .12, .08, .04], [s * .09, -.02, .07], [0, -.05, .1]], .009, '#b8443a', { seg: 5 }); k.lump(.032, '#b8443a', { x: s * .04, y: -.055, z: .105, sx: 1.4, sy: .7, sz: .5, det: 1, lump: .1 }); } for (let i = 0; i < 4; i++) k.lump(.03, ['#e0b04a', '#8f7ac0', '#c8473f', '#efe6cf'][i], { x: .06 + (i % 2) * .05, y: .27 + (i > 1 ? .035 : 0), z: .04, det: 1, lump: .3 }); }, { on: bon }); const box = B.put(k => { k.cyl(.17, .17, .16, '#7a4a6a', { seg: 18 }); k.cyl(.18, .18, .04, '#5a2f5a', { y: .16, seg: 18 }); }, {});
    for (const [t0, x] of [[2.2, 6], [18.3, 34]]) B.air({ at: [x, 3.4, -1.5], box: [16, 3.4, 2.4], vel: [-.5, .5, 0], n: 90, size: .5, sway: .4, col: '#e6e4ee', k: (t) => (t0 < 10 ? (t < 18 ? .2 : 0) : t > 18 ? .14 : 0) }); for (const [t0, dt, x0, x1] of [[10.8, 2.4, -9.8, -3.2], [13.2, 1.2, -3, .4], [14.4, 2.2, 6, 12]]) for (let i = 0; i < 4; i++) { const u = (i + .3) / 4; B.burst({ t0: t0 + u * dt, at: [lerp(x0, x1, u), .06, .2], vel: [-1.2, .7, .4], spread: [.8, .5, .4], g: -3, drag: .6, n: 34, life: .6, size: .022, stag: dt / 4, col: '#ffc060', col2: '#ffe8b0', k: 1, add: 1 }); }
    return { run(F, t) {
      const T = D.train; const seg = t < 5 ? key([[0, -5.4], [2.6, -4.2, 2.4, 'in']], t) : t < 10.7 ? -3.6 + (t - 5) * 1.62 + sstep(5, 8, t) * .6 : t < 14.4 ? -7.4 + (t - 10.7) * 2.72 : t < 18.0 ? 8.2 + (t - 14.4) * 2.45 : 16.7 + (t - 18) * .28; T.x = seg; T.roll = 0;
      const h = R3.held(F, 'pip', 'wren'); if (t < 6.75) R.put(h[0], h[1]); else if (t < 7.35) { const u = (t - 6.75) / .6, y = Math.sin(u * PI) * .7, a = [T.x + .1, .55, T.z - .2], b = [T.x + 1.0, 1.5, T.z - .4]; R.put(h[0].map((v, i) => lerp(v, a[i], u) + (i === 1 ? y : 0)), h[1].map((v, i) => lerp(v, b[i], u) + (i === 1 ? y : 0))); } else R.put([T.x + .28, .16, T.z - .5], [T.x + .74, 1.9, T.z - .55]); R.g.visible = t < 42 || t > 43.3;
      const rail = [T.x + .04, .74, T.z + .5]; if (t > 8.5 && t < 9.4) { const u = sstep(8.5, 9.3, t), p = R2.hand(F, 'pip', 'R'), e = rail.map((v, i) => lerp(p[i], v, u) + (i === 1 ? Math.sin(u * PI) * .8 : 0)); sc.set(R2.sag(p, e, -.12, 14, q => Math.sin(q * 9 - t * 14) * .08)); } else if (t >= 9.4 && t < 17.8) { const p = t < 10.7 ? R2.hand(F, 'pip', 'R') : R2.hand(F, 'pip', 'L'), L = R2.sag(p, [rail[0] - .05, rail[1], rail[2]], t < 10.6 ? .22 : .02, 12, q => (t < 10.7 ? .02 : .012) * Math.sin(q * 12 + t * 40)); const w = sstep(9.4, 10.2, t) * 2; for (let i = 0; i <= 12; i++) { const a = i / 12 * w * TAU; L.push([rail[0] + Math.cos(a + PI) * .055, rail[1] + Math.sin(a) * .055, rail[2] - .012 * i]); } L.push([rail[0] - .1, rail[1] - .3 + .05 * Math.sin(t * 13), rail[2] - .2]); sc.set(L, { edge: 1 }); } else sc.hide();
      const q = F.one('bramble'); if (q) { q.a.J.head.updateWorldMatrix(true, false); bon.matrix.copy(q.a.J.head.matrixWorld); bon.matrixWorldNeedsUpdate = true; } bon.visible = t > 33.15 && t < 38.7; box.visible = t > 29 && t < 33.1; const th = R2.hand(F, 'thrale', 'R'); box.position.set(th[0] + .08, th[1] - .02, th[2] + .05);
    } };
  },
  run(F, t) { const D = F.set; D.lampOn = (i) => (i === 7 ? 1 - .95 * sstep(40.3, 40.4, t) : i === 6 ? 1 - .95 * sstep(41.0, 41.1, t) : 1); D.train.lit = 1; } },
] });
Object.assign(FILM.sounds || (FILM.sounds = {}), {
  r3pea: (h, t) => { for (let i = 0; i < 9; i++) h.tone(t + i * .045, { type: 'triangle', f: i % 2 ? 2350 : 2120, d: .05, peak: .045 }); },
  r3rumble: (h, t, o) => { const d = o.dur || 3; for (let u = 0; u < d; u += .13) h.at(t + u, (g, w, R) => { g.hiss(w, { type: 'lowpass', f: 240 + R() * 160, d: .16, peak: .11 }); g.tone(w, { f: 62 + R() * 26, d: .1, peak: .06 }); }); },
  r3cheese: (h, t) => { for (let i = 0; i < 4; i++) h.tone(t + i * .13, { type: 'triangle', f: 210 - i * 22, f2: 120, d: .1, peak: .14 }); },
  r3skid: (h, t) => { h.hiss(t, { f: 2400, f2: 1100, q: 3, a: .02, d: .45, peak: .09 }); h.tone(t, { type: 'sawtooth', f: 640, f2: 380, a: .02, d: .4, peak: .02, bp: 1200, q: 5 }); },
  r3chuff: (h, t, o) => { for (let u = 0; u < (o.dur || 4); u += o.gap || .4) h.hiss(t + u, { f: 900, f2: 380, q: .6, a: .02, d: Math.min(.5, (o.gap || .4) * .8), peak: .085 }); },
  r3board: (h, t) => { h.hiss(t, { type: 'lowpass', f: 900, d: .12, peak: .2 }); h.tone(t, { type: 'triangle', f: 150, f2: 90, d: .16, peak: .2 }); h.tone(t + .16, { type: 'triangle', f: 170, f2: 110, d: .1, peak: .1 }); },
  r3knot: (h, t) => { h.tone(t, { type: 'sawtooth', f: 90, f2: 260, a: .1, d: .3, peak: .05, bp: 600, q: 4 }); h.hiss(t + .3, { f: 1200, d: .05, peak: .12 }); },
});
}
