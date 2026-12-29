/* ============================================================
   REEL FIVE: THE SHEPHERD OF FOG (its moor, its sheep and its song are 86f-film-r05-sets.js; docs/dev/GARDEN_CINEMA.md says how to read a reel)
     0    white. A goose, a red scarf, a gate with no wall. The white turns round and looks at them
     32   shears will not do it. A stone says so
     62   Pip, who never finishes anything, begins
     84   the lullaby, twice through, all but one line. And then the line
     150  they grow back by Tuesday
   ============================================================ */
{
const PI = Math.PI, H = PI / 2, key = FILM.key, R5 = FILM.r5, B5 = R5.BEAT, S0 = 1.6;   // S0: where the song starts in its scene
const WHITE = { like: 'white', top: '#a9b5c6', mid: '#bdc8d6', low: '#cbd4df', fogC: '#c6d0dc', hemiS: '#dbe4f2', hemiG: '#a9b2c2', hemiK: 1.4, sunK: .85, sun: [-.4, .8, .5], fogN: 3, fogF: 21, keyK: .42, expo: .94, con: 1.06, sat: 1.0, vig: .3, bloom: .35 };
const CLEAR = { like: 'moonlit', top: '#0c1a46', mid: '#29488a', low: '#7f9bd0', hemiS: '#8fa6e0', hemiG: '#6a78a0', hemiK: 1.35, sunK: 1.6, sun: [-.35, .62, -.35], sunC: '#dbe6ff', fogC: '#5c78b0', fogN: 60, fogF: 620, stars: 1.5, cloud: .12, cloudC: '#8fa6d8', keyK: .8, night: .9, folk: .1 };
/* Two hands that meet in the middle: hers down and out to the side, his up on the rock and lower */
V.POSES.r5hers = { f(A, t, a) { V.reach(A, a, 'L', [.3, .17, .1], .5); A.gL = .7; } }; V.POSES.r5his = { f(A, t, a) { V.reach(A, a, 'R', [-.25, .02, .3], -.35); A.gR = .7; } };
const DIM5 = Object.assign({}, WHITE, { fogN: 2, fogF: 12, top: '#4a5a78', mid: '#5c6c8a', low: '#6d7d9a', fogC: '#66769a', hemiK: .8, sunK: .3 });   // (before it is quite light, so that the title can be read)
const MID = Object.assign({}, WHITE, { fogN: 5, fogF: 44, top: '#8397b8', mid: '#a3b3cb', low: '#c0ccdc', fogC: '#b4c1d3' });
/** The red scarf as it is when three people have hold of it: from Pip's neck to Wren's hand to the goose's beak. */
const lead = (B, ids) => R5.line(B, 40, '#c2352c', (t, F) => { const P = ids.map(id => F.spot(id)); if (P.length < 2) return null; const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], ya = i ? -.42 : -.2, yb = ids[i + 1] === 'goose' ? .0 : -.42; for (let j = i ? 1 : 0; j <= 5; j++) { const u = j / 5, s = Math.sin(u * PI); Q.push([lerp(a[0], b[0], u), lerp(a[1] + ya, b[1] + yb, u) - s * .2 + Math.sin(u * 8 + F.t * 2.4 + i) * .02 * s, lerp(a[2], b[2], u) + Math.sin(u * 6 + F.t * 1.7) * .04 * s, .034]); } } return Q; }, { flat: .3 });
const still = (D) => { D.awake = () => 1; D.wool = () => 1; D.seen = () => 1; D.gaze = () => null; D.fog = () => 1; D.threads = () => []; D.star = () => 0; D.gate = 0; D.move = D.turned = null; D.far.visible = false; };
/** The bobbin in Wren's hand: how full it is, and where the thread has to come to. */
const bobbin = (F, k) => { const w = F.one('wren'), m = w && w.props && w.props.r5bobbin; if (!m) return; const f = m.userData.wound; f.scale.set(1, lerp(.36, 1.02, k), lerp(.36, 1.02, k)); f.visible = k > .01; f.material.color.setRGB(.9 + .5 * k, .95 + .5 * k, 1.05 + .5 * k); m.updateWorldMatrix(true, true); const p = f.getWorldPosition(new THREE.Vector3()); F.set.bobbin = [p.x, p.y, p.z]; };
const at = (i) => S0 + R5.at(i) + (i >= 20 ? GAP : 0), GAP = 7.6;   // (note 20 is where Wren always stops)

FILM.reel(5, { title: 'The Shepherd of Fog', scenes: [
/* ---------- white ---------- */
{ at: 0, set: 'r5moor', light: [[0, DIM5], [2.6, Object.assign({}, WHITE, { fogN: 2, fogF: 13 }), 5], [11.5, WHITE, 2]],
  cam: [
    [0, { p: [-20, .95, 5.4], l: [-20, .95, -6], fov: 30, dof: .12, focus: 'goose', to: { p: [-20, .88, 4.4] }, ease: 'lin' }],
    [9.2, { p: [-15.2, 1.05, 5.3], l: [-17.3, .82, 1], fov: 34, dof: 0, to: { p: [-12.7, 1.05, 5.3], l: [-14.8, .82, 1] }, ease: 'lin' }],
    [14.2, { p: [-7.2, 1.5, 4.7], l: [-10.7, .72, 1.1], fov: 36, dof: 0 }],
    [20.6, { p: [-5.7, 1.2, 1.75], l: [-8.8, 1.04, 1.32], fov: 31, dof: .08, focus: 'pip' }],
    [25.0, { p: [-4.0, 1.05, 8.3], l: [-4.45, .98, 3.4], fov: 31, dof: 0, to: { p: [-4.1, 1.05, 7.8] }, ease: 'lin' }],
    [29.0, { p: [-4.35, 1.3, 6.9], l: [-4.72, 1.14, 3.3], fov: 28, dof: 0 }],
  ],
  cast: {
    goose: [[0, 'at', -20.1, -11, 0], [0, 'to', -20.0, 1.2, { by: 9.6 }], [0, 'neck', .8], [9.2, 'at', -17.0, 1.0, H], [9.2, 'to', -13.4, 1.0, { by: 14.2 }], [14.2, 'at', -12.8, 1.5, H], [14.2, 'to', -8.6, 1.7, { by: 18.6, via: [[-12, 2.35], [-10.2, 2.4]] }], [18.8, 'look', 'wren'], [20.6, 'at', -8.0, 2.4, H], [25, 'at', -3.05, 4.5, -.6], [28.8, 'look', [-4.5, 1.4, 3.1]]],
    wren: [[0, 'at', -20.35, -14.4, 0], [0, 'to', -20.3, -1.9, { by: 9.6 }], [9.2, 'at', -18.3, .95, H], [9.2, 'to', -14.7, .95, { by: 14.2 }], [14.2, 'at', -13.6, 1, H], [14.2, 'to', -11.75, 1, { by: 15.8 }], [15.4, 'pose', 'reach'], [16.4, 'pose', 'idle'], [16.6, 'to', -9.4, 1.05, { by: 19.4, face: H }], [20.6, 'at', -8.8, .86, H], [20.6, 'look', [-3, 1, 2]], [22.8, 'look', 'pip'], [25, 'at', -3.75, 3.75, .5], [25, 'look', [3, 1.2, 6]], [30.6, 'look', [-4.5, 1.4, 3.1]]],
    pip: [[0, 'at', -19.8, -17.0, 0], [0, 'to', -19.7, -4.2, { by: 9.6 }], [9.2, 'at', -19.7, 1.05, H], [9.2, 'to', -16.1, 1.05, { by: 14.2 }], [14.2, 'at', -14.8, 1, H], [14.2, 'to', -12.2, 1, { by: 16.6 }], [17.4, 'to', -10.5, 1.0, { by: 19.4, face: -H }], [19.3, 'pose', 'reach'], [20.4, 'pose', 'idle'], [20.6, 'at', -8.62, 1.66, 1.7], [21, 'look', [-5, 1.4, 3]], [22.4, 'look', 'wren'], [23.6, 'mood', 'open'], [25, 'at', -4.95, 4.25, .1], [25, 'look', [-8, 1.2, 7]], [26.3, 'to', -5.15, 3.72, { by: 27.2, back: .1 }], [27.2, 'pose', 'armscrossed'], [29.7, 'look', [-4.4, 1.45, 3.1]], [30.2, 'mood', 'surprised'], [30.6, 'pose', 'recoil']],
    r4widow: [[0, 'off'], [9.2, 'on'], [9.2, 'beard', 'wrong'], [9.2, 'at', -24, -2.4, H], [9.2, 'to', -20.4, -2.6, { by: 14.2 }], [14.2, 'off']],
  },
  say: [[21.3, 'pip', 'How will we know when we have found the...', { d: 2.2 }], [23.7, 'wren', 'We are in it.', { d: 1.3 }]],
  cards: [[1.0, 4.6, { style: 'soft', big: 'Five. The shepherd of fog.', size: 66, at: .84 }]], fade: [[0, 'in', 1.4]],
  music: [[1.4, 'goose', { mood: 'cold', tempo: 56, dur: 11, vol: .7 }], [14.2, 'wren', { mood: 'soft', tempo: 60, dur: 9.5 }], [27.6, 'moon', { mood: 'cold', tempo: 54, dur: 5 }]],
  house: [[16.6, 'laugh', 2.6], [24, 'laugh', 1.8], [29.8, 'gasp', 2.2]],
  sfx: [[0, 'wind', { dur: 32, vol: .4 }], [3.4, 'snowstep', { n: 11, v: .8 }], [9.4, 'snowstep', { n: 9, v: .8 }], [15.6, 'latch'], [16.2, 'creak'], [19.8, 'creak', { v: .6 }], [20.3, 'latch'], [27.2, 'r5poof', { v: .5 }], [31.0, 'r5baa', { v: .8, f: 250 }]],
  add(B) { lead(B, ['pip', 'wren', 'goose']).userData.lead = 1; B.air({ at: [-19, 1.5, 0], box: [22, 4, 16], vel: [.25, -.16, .1], n: 260, size: .02, sway: .3, col: '#fff', k: .7 }); return {}; },
  run(F, t) { const D = F.set; still(D); const L = F.add.root.children.find(m => m.userData.lead); D.gate = sstep(15.8, 16.6, t) * (1 - sstep(19.5, 20.3, t)); if (L) L.scale.setScalar(t < 14.2 ? 1 : 0); D.seen = (i) => (i === 14 ? 0 : i === 0 ? 1 : t < 20.6 ? 0 : .8); D.awake = (i, q) => (i === 0 ? sstep(29.0, 29.6, q) : 0); D.turned = null; D.gaze = (i, q) => (i === 0 && q > 29 ? F.spot('pip') : null); D.move = (i, q) => (i === 0 ? [0, 0, lerp(-2.5, 0, sstep(28.4, 30.4, q))] : null); } },

/* ---------- a stone says so ---------- */
{ at: 32, set: 'r5moor', light: WHITE,
  cam: [
    [0, { p: [.4, 1.45, 8.8], l: [-.2, .85, 0], fov: 38, to: { p: [.4, 1.7, 9.8] }, dof: 0 }],
    [4.4, { p: [-.95, 1.08, 4.5], l: [-1.2, .96, 2.0], fov: 30, focus: [-1.4, .9, 2.2], dof: .06 }],
    [8.6, { p: [.1, 1.2, 3.1], l: [.05, .95, -1.8], fov: 36, dof: 0, focus: [0, 1, -1] }],
    [12.4, { on: 'shepherd', size: .72, dir: 8 }],
    [15.4, { on: ['wren', 'pip'], size: 1.1, dir: 168, up: .06 }],
    [18.2, { on: 'shepherd', size: 'medium', dir: -26 }],
    [20.6, { on: 'wren', size: 'close', dir: 176 }],
    [22.8, { p: [.2, 1.15, .9], l: [-.12, .98, 4.2], fov: 32, focus: 'pip', dof: 0 }],
    [26.0, { p: [2.5, 1.0, .9], l: [.6, .72, 1.9], fov: 34, focus: 'goose', dof: .1 }],
  ],
  cast: {
    shepherd: [[0, 'sit', 0, -1.02, .42, 0], [0, 'mood', 'shut'], [0, 'hold', 'R', 'r5crook'], [12.0, 'mood', 'calm'], [12.2, 'look', 'wren'], [18.4, 'look', 'wren'], [22.4, 'look', 'pip'], [27.6, 'look', 'goose']],
    wren: [[0, 'at', -1.0, 3.4, PI], [0, 'look', [2, 1, 0]], [3.0, 'look', [-1.8, .9, 2.1]], [4.4, 'at', -.78, 2.12, -1.35], [4.4, 'hold', 'R', 'r5shears'], [4.4, 'pose', 'reach'], [4.4, 'look', [-1.6, .85, 2.2]], [7.2, 'mood', 'wary'], [8.6, 'at', -.55, 2.35, PI], [8.6, 'pose', 'idle'], [8.6, 'look', [-1.8, .9, 2.1]], [10.8, 'look', [0, 1.2, -1]], [14.8, 'hold', 'R', null], [15.4, 'look', 'shepherd'], [22.6, 'look', 'pip'], [23.4, 'face', 1.2], [27.6, 'look', 'goose']],
    pip: [[0, 'at', .1, 3.6, PI], [0, 'look', [-3, 1, 1]], [2, 'look', [3, 1, 1]], [8.6, 'at', .35, 2.6, PI], [10.8, 'look', [0, 1.2, -1]], [11.4, 'mood', 'surprised'], [15.4, 'look', 'shepherd'], [18, 'mood', 'own'], [21, 'look', 'wren'], [22.8, 'at', .1, 4.0, PI], [22.8, 'look', 'shepherd'], [23.9, 'look', [3, 1.2, 4.6]], [24.6, 'look', [-2, 1.2, 8]], [25.4, 'look', 'lens'], [25.3, 'mood', 'fear']],
    goose: [[0, 'at', 2.7, 4.4, -2], [26, 'at', 1.5, 1.95, -2.6], [26.2, 'to', .95, 1.55, { by: 27.2, face: -2.4 }], [27.3, 'neck', 1, .2], [27.9, 'honk', .55], [28.9, 'look', 'lens'], [29.6, 'look', null], [29.3, 'neck', 0, .5]],
  },
  say: [[9.4, 'shepherd', 'They do not care for those.', { d: 2.4 }], [15.7, 'wren', 'We need a thread of it.', { d: 1.7 }], [18.5, 'shepherd', 'You sing it off them.', { d: 1.8 }], [20.9, 'wren', 'I do not sing.', { d: 1.4 }], [28.95, 'shepherd', 'Not you.', { d: 1.05 }]],
  music: [[.6, 'moon', { mood: 'cold', tempo: 52, dur: 7 }], [12.4, 'lullaby', { mood: 'cold', tempo: 54, dur: 10, vol: .7 }]],
  house: [[1.6, 'gasp', 2.4], [6.8, 'laugh', 1.8], [10.8, 'gasp', 1.8], [24.4, 'laugh', 2], [28.4, 'laugh', 2.4]],
  sfx: [[0, 'wind', { dur: 30, vol: .35 }], [.9, 'r5baa', { v: .5, f: 330 }], [1.8, 'r5baa', { v: .4, f: 240 }], [2.8, 'r5baa', { v: .35, f: 390 }], [5.3, 'scissors'], [6.2, 'scissors', { v: .6 }], [7.4, 'r5baa', { v: .7, f: 280 }], [12.0, 'snowstep'], [23.6, 'r5poof', { v: .4 }], [27.9, 'honk'], [28.15, 'r5poof'], [28.3, 'r5poof', { v: .6 }]],
  add(B) { B.air({ at: [0, 1.5, 2], box: [20, 4, 14], vel: [.2, -.12, .1], n: 220, size: .018, sway: .3, col: '#fff', k: .6 }); const m = B.put(k => { k.lump(.47, '#8b919c', { y: .62, sy: 1.72, sz: .8, det: 2, lump: .16, top: '#eef2f8', surf: 'smooth' }); k.lump(.4, '#eef2f8', { y: .02, sy: .3, det: 1, lump: .2 }); }); m.position.set(0, R5.high(0, -1.02), -1.02); return { stone: m }; },
  run(F, t) { const D = F.set; still(D); F.add.stone.visible = t < 12.4; /* (until it speaks he is one of the stones) */ D.seen = (i, q) => (i === 14 ? 0 : i === 0 && q > 4 ? 0 : (q > 28.05 ? lerp(1, .0, sstep(28.05, 28.35, q)) : 1)); D.awake = (i, q) => (q < 4.4 ? sstep(.4 + i * .17, .7 + i * .17, q) : 1); D.wool = (i, q) => (i === 2 ? 1 - .05 * Math.sin(clamp((q - 5.3) * 5, 0, PI)) : 1); D.gaze = (i, q) => (i === 2 && q > 6.6 && q < 9 ? F.spot('wren') : q < 22.8 ? (i % 3 === 0 ? null : F.spot(i % 2 ? 'wren' : 'pip')) : q < 26 ? F.spot('pip') : F.spot('goose')); } },

/* ---------- Pip begins ---------- */
{ at: 62, set: 'r5moor', light: WHITE,
  cam: [
    [0, { p: [-.2, 1.2, 5.6], l: [.1, .98, .8], fov: 33, dof: 0, to: { p: [-.1, 1.16, 5.0] } }],
    [3.6, { on: 'pip', size: .72, dir: 8, to: { size: .6 } }],
    [8.0, { p: [-.55, 1.12, 3.5], l: [1.4, .8, 2.75], fov: 27, dof: 0 }],
    [11.4, { p: [.1, 1.5, -2.6], l: [.1, .95, 3], fov: 42, dof: 0 }],
    [14.6, { on: 'pip', size: 'close', dir: 14 }],
    [17.6, { p: [.55, 1.16, 4.2], l: [-.12, 1.06, 1.4], fov: 27, dof: .08, focus: 'wren' }],
  ],
  cast: {
    shepherd: [[0, 'sit', 0, -1.02, .42, 0], [0, 'hold', 'R', 'r5crook'], [0, 'look', 'pip'], [12.6, 'mood', 'calm']],
    wren: [[0, 'at', -.95, 1.1, .5], [0, 'look', 'pip'], [0, 'hold', 'R', 'r5bobbin'], [17.4, 'to', -.42, 1.62, { by: 18.4, face: 1.3 }], [18.4, 'pose', 'offerarm'], [18.4, 'look', 'pip'], [20.6, 'mood', 'smile']],
    pip: [[0, 'at', 1.0, 2.0, -2], [0, 'to', .16, 1.36, { by: 1.6, face: .1 }], [1.0, 'up', .24, .4], [2.4, 'look', [1.8, .9, 2.6]], [3.0, 'look', [0, 1.3, 6]], [3.4, 'mood', 'open'], [9.4, 'mood', 'fear'], [9.6, 'look', [1.8, .9, 2.6]], [12.6, 'look', 'shepherd'], [14.6, 'look', [.8, .6, 4]], [14.8, 'mood', 'sad'], [17.8, 'look', 'wren'], [18.4, 'face', -.5]],
    goose: [[0, 'at', 1.9, .5, 1.2], [0, 'look', 'pip'], [11.4, 'at', -1.6, 3.6, 2.4]],
  },
  say: [[4.4, 'pip', '\u266a  Hush, the sea,', { d: 5.4, v: .001 }], [10.0, 'pip', '\u266a  hush, the...', { d: 1.8, v: .001 }], [12.8, 'shepherd', 'To the end. Or they wake.', { d: 1.8 }], [15.0, 'pip', 'I do not usually get to the...', { d: 2.1 }], [19.0, 'wren', 'No. There is no hurry.', { d: 1.9 }]],
  music: [[17.6, 'lullaby', { mood: 'soft', tempo: 60, dur: 4.6, vol: .5 }]], house: [[4.6, 'lean', 6], [11.6, 'laugh', 1.6], [17, 'laugh', 1.6]],
  sfx: [[0, 'wind', { dur: 22, vol: .28 }], [.6, 'snowstep', { n: 2 }], [3.2, 'inhale', { dur: 1, v: .35 }], [4.4, 'r5sing', { a: 0, b: 5, brave: .1, trail: 1, v: .85 }], [11.5, 'r5baa', { v: .8, f: 300 }], [11.9, 'r5baa', { v: .5, f: 380 }], [11.4, 'r5poof', { v: .5 }]],
  run(F, t) { const D = F.set; still(D); D.seen = (i, q) => (i === 14 || i === 0 ? 0 : 1); D.awake = (i, q) => 1 - sstep(6 + (i % 5) * .5, 8.4 + (i % 5) * .5, q) * (1 - sstep(11.0 + (i % 4) * .1, 11.3 + (i % 4) * .1, q)); D.gaze = () => F.spot('pip'); const u = sstep(8.2, 10.6, t) * .55 * (1 - sstep(11.0, 11.5, t)); D.threads = () => (u > .02 ? [[1, u, 0]] : []); bobbin(F, 0); } },

/* ---------- the lullaby ---------- */
{ at: 84, set: 'r5moor', light: [[0, WHITE], [16, MID, 18], [49, MID], [49.2, CLEAR, 9, 'lin']],
  cam: [
    [0, { on: 'pip', size: .92, dir: -14, to: { size: .66 }, ease: 'lin' }],
    [7.1, { p: [1.0, .8, 5.0], l: [.5, .92, 1.5], fov: 34, dof: 0, to: { p: [.7, .8, 4.7] }, ease: 'lin' }],
    [12.8, { on: 'wren', size: .7, dir: -34 }],
    [18.6, { p: [-3.4, 1.9, 6.6], l: [.3, .75, .4], fov: 40, dof: 0, to: { p: [-1.8, 1.7, 6.9] }, ease: 'lin' }],
    [24.4, { on: 'pip', size: .5, dir: 10, to: { size: .44 }, ease: 'lin' }],
    [30.0, { on: 'wren', size: .56, dir: 34, to: { size: .46 } }],
    [35.9, { p: [.6, 1.3, 6.4], l: [.0, .95, .6], fov: 36, dof: 0, to: { p: [.5, 1.25, 5.8] }, ease: 'lin' }],
    [38.0, { on: 'pip', size: 'close', dir: -8 }],
    [40.4, { on: 'wren', size: .58, dir: 22 }],
    [43.4, { p: [.35, 1.2, 4.3], l: [-.2, 1.1, 1.45], fov: 29, dof: .06, focus: 'pip', to: { p: [.2, 1.2, 3.8] }, ease: 'lin' }],
    [49.6, { on: 'pip', size: .46, dir: -40, dof: .7 }],
    [53.2, { p: [1.2, 1.5, 6.4], l: [.0, 1.1, -2], fov: 40, dof: 0, to: { p: [-1.5, 7.4, 17], l: [-1, 10.5, -30], fov: 48 }, over: 9.5, ease: 'in' }],
    [62.6, { p: [-6, 5, 10], l: [27, 57, -150], fov: 22, dof: 0, to: { fov: 20 } }],
  ],
  cast: {
    shepherd: [[0, 'sit', 0, -1.02, .42, 0], [0, 'hold', 'R', 'r5crook'], [0, 'mood', 'calm'], [36.6, 'look', 'pip'], [52, 'mood', 'smile'], [56, 'look', [0, 14, -30]]],
    wren: [[0, 'at', -.62, 1.62, .55], [0, 'look', 'pip'], [0, 'hold', 'R', 'r5bobbin'], [6, 'pose', 'jot'], [12.8, 'pose', 'holdbox'], [18.6, 'pose', 'jot'], [30, 'pose', 'holdbox'], [6, 'look', [-.4, .8, 2.2]], [23.4, 'look', 'pip'], [27, 'look', [-.4, .8, 2.2]], [31.6, 'mood', 'sad'], [34.4, 'pose', 'idle'], [34.4, 'look', [-.6, .4, 5]], [37.4, 'look', 'pip'], [40.9, 'look', [-1.6, .5, 4]], [41.6, 'to', -.35, 1.5, { by: 42.4, face: .2 }], [42.6, 'pose', 'r5hers'], [42.8, 'mood', 'sad'], [44.6, 'look', 'pip'], [51, 'mood', 'smile'], [56, 'look', [0, 16, -40]]],
    pip: [[0, 'at', .16, 1.36, .1], [0, 'up', .24], [0, 'look', [0, 1.3, 6]], [0, 'mood', 'shut'], [6, 'mood', 'open'], [13, 'look', [2, 1, 3]], [20, 'look', [0, 1.6, 7]], [24.4, 'mood', 'calm'], [35.8, 'mood', 'surprised'], [36.6, 'look', 'wren'], [38, 'look', 'shepherd'], [39.6, 'look', 'wren'], [42.2, 'face', -.35], [42.6, 'pose', 'r5his'], [43.4, 'mood', 'calm'], [55.6, 'look', [0, 14, -30]], [55.6, 'mood', 'smile']],
    goose: [[0, 'at', 1.5, .7, .4], [0, 'pose', 'sit'], [30, 'look', 'pip'], [53, 'look', null]],
    moon: [[0, 'off'], [54, 'on'], [0, 'size', 10], [0, 'sky', 27, 56, -150], [0, 'dim', .5], [0, 'cold', .85], [0, 'mood', 'smile'], [0, 'look', [0, 0, 0]], [63.6, 'mood', 'shut']],
  },
  say: [
    [at(0), 'pip', '\u266a  Hush, the sea,', { d: 5.3, v: .001 }], [at(3), 'pip', '\u266a  hush, the shore,', { d: 5.3, v: .001 }], [at(6), 'pip', '\u266a  all the little boats on the sand.', { d: 10.8, v: .001 }],
    [at(14), 'pip', '\u266a  Hush, the wind,', { d: 5.3, v: .001 }], [at(17), 'pip', '\u266a  hush, the door,', { d: 5.3, v: .001 }], [38.2, 'pip', 'That is where she always...', { d: 1.9 }], [at(20), 'pip', '\u266a  somebody is holding your hand.', { d: 11.2, v: .001 }],
  ],
  music: [[at(0), 'lullaby', { mood: 'soft', tempo: 63, dur: 22.9, vol: .5 }], [at(14), 'lullaby', { mood: 'tender', tempo: 63, dur: 11.4, vol: .42 }], [at(24), 'r5last', { mood: 'warm', tempo: 63, dur: 9, vol: .9 }], [at(28) - .2, 'lullaby', { mood: 'choir', tempo: 66, swell: .8, dur: 12.5, vol: .9 }]],
  house: [[2, 'lean', 30], [36, 'gasp', 2], [40.4, 'lean', 3], [44, 'sob', 12]],
  sfx: [[0, 'wind', { dur: 14, vol: .2 }], [.8, 'inhale', { dur: .7, v: .3 }], [at(0), 'r5sing', { a: 0, b: 14, brave: .35 }], [at(14), 'r5sing', { a: 14, b: 20, brave: .6 }], [11, 'r5wind', { n: 60 }], [36, 'wind', { dur: 8, vol: .3 }], [42.8, 'inhale', { dur: .7, v: .3 }], [at(20), 'r5sing', { a: 20, b: 28, brave: 1 }], [53.6, 'shimmer'], [57.4, 'harp']],
  run(F, t) {
    const D = F.set; still(D); D.far.visible = t > 49.6; const go = t < 35.9 ? t : t < at(20) + 1 ? 35.9 : 35.9 + (t - at(20) - 1); /* the thread runs only while there is singing */ D.seen = (i) => (i === 14 || i === 0 ? 0 : 1); const slack = sstep(35.7, 37, t) * (1 - sstep(at(20), at(20) + 1.6, t));
    D.awake = (i, q) => 1 - sstep(4.6 + (i % 6) * .9, 7.2 + (i % 6) * .9, q) * (1 - (i % 3 === 1 ? sstep(36.4 + i * .06, 36.8 + i * .06, q) * (1 - sstep(at(20) + 1.5, at(20) + 4, q)) : 0)); D.gaze = () => F.spot('pip'); D.wool = (i) => 1 - sstep(9 + (i % 7) * 4.6, 24 + (i % 7) * 4.6, go) * .97;
    const th = (i, a, b) => [i, sstep(a, a + 3.4, go) * (1 - sstep(b, b + 1.5, go)), slack]; D.threads = () => [th(1, 8.6, 30), th(2, 18.8, 60), th(4, 21, 60)].filter(q => q[1] > .01); D.fog = (q) => 1 - .5 * sstep(14, 34, q) - .5 * sstep(50, 58, q); D.star = (q) => sstep(51, 60, q); bobbin(F, sstep(9, 48, go));
  } },

/* ---------- by Tuesday ---------- */
{ at: 150, set: 'r5moor', light: CLEAR,
  cam: [
    [0, { p: [.95, 1.0, 3.3], l: [.35, .86, 1.8], fov: 30, dof: .25, focus: 'pip' }],
    [4.4, { on: 'shepherd', size: .92, dir: 14 }],
    [7.0, { p: [.1, 1.12, 3.9], l: [-.12, .92, 1.6], fov: 26, dof: .25, focus: 'wren' }],
    [10.6, { on: 'wren', size: .5, dir: 30, to: { size: .44 } }],
    [14.8, { p: [-7.1, 1.25, 2.5], l: [-10.6, 1.2, 1.1], fov: 27, dof: 0, keyK: 1.5 }],
    [18.8, { p: [1.3, 1.5, 6.0], l: [-3.4, 4.2, -30], fov: 44, dof: 0 }],
    [22.2, { p: [-6.8, 14.5, -40], l: [-18.4, 38.6, -147], fov: 14, dof: 0, to: { fov: 12 } }],
    [24.8, { p: [.9, 1.9, 5.4], l: [-3.6, 3.3, -30], fov: 44, dof: 0, to: { p: [.9, 3.4, 7.0] } }],
  ],
  cast: {
    pip: [[0, 'at', .3, 1.9, .3], [0, 'pose', 'holdbox'], [0, 'hold', 'R', 'r5lamb'], [0, 'look', [.4, .8, 2.3]], [0, 'mood', 'smile'], [2.6, 'look', 'shepherd'], [7, 'pose', 'idle'], [7, 'hold', 'R', null], [7, 'at', .25, 1.7, -.4], [7, 'look', 'wren'], [12.8, 'mood', 'smile'], [18.8, 'at', .2, 1.2, PI], [18.8, 'look', [-8, 12, -60]], [24.8, 'at', -.5, -1.9, PI], [24.8, 'to', -2.6, -8.4, { v: 1.15 }]],
    wren: [[0, 'at', -.6, 1.7, .5], [0, 'hold', 'R', 'r5bobbin'], [0, 'look', 'pip'], [7, 'at', -.52, 1.55, .6], [7, 'pose', 'holdbox'], [7, 'look', [-.3, .85, 2]], [9.6, 'look', 'pip'], [11.5, 'look', [-.5, .6, 4]], [12.6, 'look', 'pip'], [13.4, 'mood', 'smile'], [18.8, 'at', -.7, 1.3, PI], [18.8, 'pose', 'idle'], [18.8, 'look', [-8, 12, -60]], [24.8, 'at', -1.3, -1.6, PI], [24.8, 'to', -3.4, -8, { v: 1.12 }]],
    shepherd: [[0, 'sit', 0, -1.02, .42, 0], [0, 'hold', 'R', 'r5crook'], [0, 'mood', 'smile'], [4.4, 'look', 'pip'], [18.4, 'stand', 1.0, -.6, PI + .3], [18.8, 'pose', 'point'], [24.4, 'pose', 'idle'], [24.4, 'look', 'wren']],
    goose: [[0, 'at', 1.2, 2.3, -1], [0, 'look', 'pip'], [14.8, 'at', -9.9, 1.95, -1.9], [14.8, 'look', 'r4widow'], [17.2, 'look', 'lens'], [18.8, 'at', 1.3, 1.5, PI], [24.8, 'at', -1.0, -4.4, PI], [24.8, 'to', -3.4, -11, { v: 1.15 }]],
    r4widow: [[0, 'at', -10.68, 1.05, 1.5], [0, 'beard', 'wrong'], [0, 'pose', 'armscrossed'], [0, 'mood', 'shut'], [24.8, 'at', 2.3, 1.7, PI], [24.8, 'pose', 'idle'], [24.8, 'mood', 'own'], [25.2, 'to', -.4, -4.2, { v: 1.2 }]],
    moon: [[0, 'size', 10], [0, 'sky', 27, 56, -150], [0, 'dim', .5], [0, 'mood', 'shut'], [0, 'cold', .8]],
  },
  say: [[4.8, 'shepherd', 'They grow back by Tuesday.', { d: 2 }], [8.0, 'pip', 'Is that how it goes?', { d: 1.7 }], [12.4, 'wren', 'It is now.', { d: 1.9 }], [19.4, 'shepherd', 'She will want paying.', { d: 2.2 }]],
  cards: [[25.6, 3.2, { style: 'soft', big: 'End of reel five.', size: 58, at: .86 }]], fade: [[28.2, 'out', 1.6]],
  music: [[.4, 'wren', { mood: 'warm', tempo: 72, dur: 6.6 }], [8, 'lullaby', { mood: 'tender', tempo: 58, dur: 7.4 }], [15, 'goose', { mood: 'soft', tempo: 60, dur: 4 }], [19, 'moon', { mood: 'grand', tempo: 66, swell: 1, dur: 10.6 }]],
  house: [[.8, 'laugh', 2], [6, 'laugh', 1.8], [12.6, 'sob', 2.4], [15.4, 'laugh', 2.6], [26.6, 'clap', 3.4]],
  sfx: [[1.0, 'r5baa', { v: .6, f: 620, d: .35 }], [2.6, 'r5baa', { v: .5, f: 660, d: .3 }], [15.0, 'snore', { v: .9 }], [17.4, 'r5baa', { v: .4, f: 640, d: .3 }], [18.6, 'gust', { dur: 3 }], [22.2, 'wind', { dur: 7.6, vol: 1.2 }], [22.4, 'cloth'], [23.1, 'cloth'], [23.8, 'cloth']],
  run(F, t) { const D = F.set; still(D); D.far.visible = true; Object.assign(D.sheep[14], { y: 1.24, fat: 2.1 }); D.fog = () => 0; D.star = () => 1; D.seen = (i) => (i === 0 ? 0 : 1); D.wool = (i) => (i === 14 ? .35 : .03); D.awake = (i, q) => (i === 14 ? 1 : t > 18 ? 1 : .0 + (i % 2)); D.gaze = (i) => (i === 14 ? F.spot('r4widow') : F.spot('pip')); bobbin(F, 1); } },
] });
Object.assign(FILM.themes || (FILM.themes = {}), { r5last: { t: 3, tune: 'r:12', chords: 'Bb Bb C F' } });
}
