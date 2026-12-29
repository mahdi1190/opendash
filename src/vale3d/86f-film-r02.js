/* ============================================================
   REEL TWO: MEASUREMENTS (docs/dev/GARDEN_CINEMA.md says how to read a reel; its things are in 86f-film-r02-sets.js)
     0    the shop: you cannot put a tape round a patch of light
     17   the church roof: a longer stick, and what it hits
     62   the still sea: the moon has never seen itself before. Forty four chest
     112  the pattern book, and a blue coat nobody was meant to see
     164  somebody is buying thread
   ============================================================ */
{
const PI = Math.PI, key = FILM.key, R2 = FILM.r2, RY = 15.47, ROOF = [52, 40, -150], HIGH = [26, 58, -160];
const NIGHT = { like: 'dim', hemiK: 1.7, hemiS: '#4a5c96', sunK: 1.25, sunC: '#b4c4f4', keyK: 1.15, fogN: 40, fogF: 260, sat: 1.1 };

const BREATH = (t) => key([[0, 0], [22, .36, 2.3], [25.0, -.1, .55, 'in'], [25.7, .05, .4], [26.2, 0, .6]], t);   // (the sea comes up when the moon breathes in)

/* ---------- the pattern book's own hand ---------- */
const word = (g, s, x, y, z, o) => FILM.letters(g, s, x, y, z, Object.assign({ fill: '#3a2a1c', width: 560 }, o)), ink = (g, w, fn) => { g.lineWidth = w; g.beginPath(); fn(g); g.stroke(); };
const lines = (g, y, n, x0, x1) => { g.globalAlpha = .55; for (let i = 0; i < n; i++) ink(g, 3, q => { q.moveTo(x0, y + i * 24); for (let x = x0; x < x1 - (i === n - 1 ? 90 : 0); x += 12) q.lineTo(x, y + i * 24 + Math.sin(x * .3 + i * 7) * 3); }); g.globalAlpha = 1; };
const mitten = (g) => { word(g, 'MITTENS', 330, 100, 84); g.fillStyle = '#b8443a'; g.beginPath(); g.moveTo(200, 640); g.bezierCurveTo(180, 460, 160, 220, 320, 210); g.bezierCurveTo(440, 205, 440, 360, 436, 430); g.bezierCurveTo(500, 330, 560, 380, 520, 460); g.bezierCurveTo(490, 530, 440, 560, 430, 640); g.closePath(); g.fill(); ink(g, 5, q => q.stroke()); g.fillStyle = '#efe6cf'; g.fillRect(186, 640, 260, 64); g.strokeRect(186, 640, 260, 64); word(g, 'for giants, one', 330, 764, 40, { style: 'italic' }); };
const monk = (g) => { word(g, 'MONKS', 330, 100, 84); g.fillStyle = '#7d6248'; g.beginPath(); g.moveTo(330, 180); g.bezierCurveTo(220, 190, 230, 330, 250, 350); g.lineTo(170, 700); g.lineTo(490, 700); g.lineTo(410, 350); g.bezierCurveTo(430, 330, 440, 190, 330, 180); g.fill(); g.fillStyle = '#e9c8a0'; g.beginPath(); g.ellipse(330, 280, 52, 62, 0, 0, TAU); g.fill(); ink(g, 5, q => { q.moveTo(300, 284); q.lineTo(316, 284); q.moveTo(344, 284); q.lineTo(360, 284); q.moveTo(312, 312); q.quadraticCurveTo(330, 322, 348, 312); q.moveTo(222, 500); q.lineTo(438, 500); q.moveTo(330, 500); q.lineTo(318, 640); }); word(g, 'plain, brown', 330, 764, 40, { style: 'italic' }); };
const moonPage = (g) => { word(g, 'MOONS', 330, 100, 96); g.fillStyle = '#f3e3a8'; g.beginPath(); g.arc(330, 420, 220, 0, TAU); g.fill(); ink(g, 5, q => q.arc(330, 420, 220, 0, TAU)); g.save(); g.beginPath(); g.arc(330, 420, 220, 0, TAU); g.clip(); g.fillStyle = '#2f4f8a'; g.beginPath(); g.moveTo(80, 180); g.lineTo(270, 180); g.quadraticCurveTo(330, 420, 270, 660); g.lineTo(80, 660); g.fill(); g.setLineDash([12, 10]); ink(g, 4, q => { q.strokeStyle = '#efe0b0'; q.moveTo(252, 200); q.quadraticCurveTo(306, 420, 252, 640); }); g.setLineDash([]); g.fillStyle = '#d2a64a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(264 - Math.abs(i - 2) * 9, 290 + i * 66, 13, 0, TAU); g.fill(); } g.restore(); g.strokeStyle = '#3a2a1c'; ink(g, 5, q => { q.moveTo(352, 392); q.quadraticCurveTo(372, 376, 392, 392); q.moveTo(440, 392); q.quadraticCurveTo(460, 376, 480, 392); q.moveTo(384, 478); q.quadraticCurveTo(416, 502, 448, 478); }); g.strokeStyle = '#a8472f'; ink(g, 4, q => { q.moveTo(110, 690); q.lineTo(550, 690); q.moveTo(110, 676); q.lineTo(110, 704); q.moveTo(550, 676); q.lineTo(550, 704); }); word(g, 'overcoat, one. Allow for growth.', 330, 764, 38, { style: 'italic' }); };
const reelOf = (g, y, c, a, b) => { g.fillStyle = '#b8905c'; g.fillRect(96, y - 62, 104, 20); g.fillRect(96, y + 44, 104, 20); g.strokeRect(96, y - 62, 104, 20); g.strokeRect(96, y + 44, 104, 20); g.fillStyle = c; g.fillRect(108, y - 42, 80, 86); g.lineWidth = 2; for (let i = 0; i < 8; i++) ink(g, 2, q => { q.moveTo(108, y - 36 + i * 11); q.lineTo(188, y - 32 + i * 11); }); ink(g, 4, q => { q.moveTo(188, y + 30); q.bezierCurveTo(260, y + 80, 300, y + 10, 560, y + 56); }); g.textAlign = 'left'; word(g, a, 390, y - 28, 60, { width: 330 }); word(g, b, 390, y + 26, 38, { style: 'italic', width: 330 }); };
const threads = (g) => { word(g, 'THREAD, three kinds', 330, 96, 50); g.strokeStyle = '#3a2a1c'; reelOf(g, 240, '#e8ecef', 'FOG', 'for softness'); reelOf(g, 440, '#9fb6cf', 'NORTH WIND', 'for strength'); reelOf(g, 640, '#4fb7b0', 'SEA-LIGHT', 'to shine'); word(g, 'Cotton will not do.', 330, 780, 36, { style: 'italic', fill: '#a8472f' }); };
const index = (g) => { word(g, 'M', 330, 130, 130); lines(g, 230, 22, 90, 570); };

const pole = (B) => { const g = new THREE.Group(); B.root.add(g); B.put(k => { k.tube([[0, -.5, 0], [0, 1.5, 0]], .022, '#a9784e', { seg: 7 }); k.tube([[.03, 1.15, 0], [.0, 2.7, .02]], .02, '#8f6f4e', { seg: 7 }); k.tube([[-.02, 2.35, 0], [.02, 3.72, 0]], .018, '#c9a878', { seg: 7 }); for (const y of [1.2, 1.4, 2.42, 2.6]) k.cyl(.042, .042, .05, '#e9dfc6', { y, seg: 8 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; k.tube([[Math.cos(a) * .014, -.42, Math.sin(a) * .014], [Math.cos(a) * .07, -.7, Math.sin(a) * .05]], .012, '#c9a35e', { seg: 5 }); } k.box(.15, .5, .025, '#c9a878', { y: 2.3, r: .01 }); }, { on: g }); return g; };

FILM.reel(2, { title: 'Measurements', scenes: [
/* ---------- a patch of light ---------- */
{ at: 0, set: 'shop', light: [[0, { like: 'dim', hemiK: 2.7, sunK: .25, fogN: 14, fogF: 80, keyK: 1.3, vig: .28 }]],
  cam: [
    [0, { p: [2.6, 1.7, 3.0], l: [-1.0, .85, .1], fov: 44, to: { p: [1.9, 1.5, 2.9] } }],
    [4.6, { p: [.5, .72, 2.9], l: [-.72, .62, .9], fov: 26, focus: 'goose', dof: .15 }],
    [7.6, { on: 'wren', size: 'close', dir: -62, keyK: 1.6 }],
    [9.9, { p: [-.35, 1.0, 2.75], l: [-.4, .68, .8], fov: 34, focus: [-.4, .7, .85], dof: .2, to: { p: [-.35, .95, 2.35] } }],
    [13.0, { on: 'wren', size: .62, dir: -34, keyK: 1.6 }],
    [14.3, { p: [-.95, 1.12, 2.7], l: [.66, .92, .95], fov: 30, focus: 'pip', dof: .2, keyK: 1.6 }],
  ],
  cast: {
    wren: [[0, 'at', .28, 1.15, -1.75], [0, 'look', [-.4, .6, .85]], [0, 'pose', 'think'], [7.4, 'pose', 'idle'], [7.6, 'look', [-.4, .85, .9]], [9.4, 'pose', 'reach'], [12.6, 'pose', 'idle'], [12.8, 'look', 'pip'], [15.9, 'look', [-.4, .6, .85]], [16.9, 'look', [0, 4, .4]]],
    pip: [[0, 'at', .95, .95, -1.6], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [0, 'pose', 'jot'], [0, 'look', [-.4, .6, .85]], [13.4, 'look', [.8, .6, 1.3]], [15.4, 'look', 'wren'], [16.8, 'look', [0, 4, .4]], [16.8, 'mood', 'open']],
    goose: [[0, 'at', -1.15, 1.25, 1.9], [0, 'neck', 1, .1], [2, 'look', [-.4, .6, .85]], [5.4, 'peck', .9], [6.6, 'look', 'lens'], [8, 'look', [-.4, .6, .85]]],
  },
  say: [[4.9, 'moon', 'I am sorry it is so late.', { d: 2.3 }], [7.8, 'wren', 'Arms out, please.', { d: 1.8 }], [13.1, 'wren', 'Nought.', { d: 1.1 }], [14.6, 'pip', 'Nought. I think the rest of it is...', { d: 2.1 }]],
  cards: [[.9, 3.5, { style: 'soft', big: 'Two. Measurements.', size: 62, at: .84 }]], fade: [[0, 'in', 1.2]],
  music: [[.3, 'moon', { mood: 'soft', tempo: 66, dur: 8 }], [8, 'wren', { mood: 'sly', tempo: 92, dur: 8 }]], house: [[13.4, 'laugh', 2]], sfx: [[0, 'clock', { dur: 16 }], [5.8, 'peck'], [9.8, 'cloth'], [11.4, 'cloth']],
  add(B) {
    B.beam([-6.6, 4.9, -2.2], [-.4, .42, .85], .5, .7, { k: 2.6, c: '#dbe6ff' }); B.lamp([-.4, .55, .85], { r: 0, halo: .55, i: 9, far: 4, c: '#dbe6ff' }); B.lamp([-3.4, 1.9, -.6], { r: 0, halo: 0, i: 7, far: 7, c: '#b9caff' }); B.air({ at: [-1.6, 1.3, .2], box: [4, 2.4, 3], vel: [.03, -.03, .01], n: 260, size: .007, sway: .1, col: '#eef3ff', k: .8, add: 1 });
    const tape = R2.ribbon(B, { w: .03, c: '#ecd68a', tape: 1, rep: 2 }); return { run(F, t) { if (t < 9.6 || t > 13) return tape.hide(); const h = R2.hand(F, 'wren', 'R'), k = 1 - sstep(10.6, 12.2, t), r = .02 + .27 * k, L = []; for (let i = 0; i <= 20; i++) { const a = .9 + i / 20 * TAU; L.push([-.4 + Math.sin(a) * r, .62 + .05 * Math.sin(a * 2), .85 + Math.cos(a) * r]); } L.unshift(...R2.sag(h, L[0], .05, 5)); tape.set(L, { edge: 1 }); } };
  },
  run(F, t) { const D = F.set; D.cover = 1; D.door = .25; D.lampOn = (i) => (i === 1 ? .8 : i === 0 ? 0 : .3); } },

/* ---------- the roof ---------- */
{ at: 17, set: 'r2harbour', light: NIGHT, wind: [[0, 1.4]],
  cam: [
    [0, { p: [-7, 11.4, -11], l: [4.4, 18.6, -34], fov: 40, to: { p: [-6, 11.8, -12.5] } }],
    [4.1, { p: [2, 17.4, -28], l: [ROOF[0], ROOF[1] + 1, ROOF[2]], fov: 17 }],
    [6.7, { p: [3.9, 17.5, -37.4], l: [1.35, 16.2, -34], fov: 32, focus: 'wren', dof: .12, keyK: 1.5, to: { p: [3.6, 17.4, -37.2] } }],
    [10.6, { p: [2, 17.4, -28], l: [ROOF[0], ROOF[1] - 1, ROOF[2]], fov: 15.5 }],
    [13.4, { p: [.02, 16.52, -32.9], l: [4.2, 17.95, -44.6], fov: 38, focus: [.5, 16.6, -34.3], dof: .0, keyK: 1.5 }],
    [16.4, { p: [2.5, 16.15, -31.7], l: [1.95, 16.4, -34], fov: 27, focus: 'pip', dof: .2, keyK: 1.6 }],
    [19.4, { on: 'wren', size: 'close', dir: 38, keyK: 1.6 }],
    [20.9, { p: [4.6, 13.6, -21], l: [2.6, 17.5, -34], fov: 33, to: { p: [4.4, 13.9, -21.8] } }],
    [24.9, { p: [.2, 16.1, -30.4], l: [9, 21, -60], fov: 44, focus: 'wren', dof: 0 }],
    [27.2, { p: [-.6, 16.4, -24.2], l: [-.9, 17.0, -34], fov: 36, hand: .8 }],
    [29.2, { p: [2.2, 1.25, 1.5], l: [1.95, 1.0, -1.2], fov: 26, focus: 'keeper', dof: .3, keyK: 1.4 }],
    [31.7, { p: [1.4, 15.2, -25.6], l: [1.0, 14.9, -33], fov: 34 }],
    [37.0, { p: [1.6, 13.5, -27.4], l: [1.0, 13.35, -31.3], fov: 26, focus: 'wren', dof: .2, keyK: 1.5 }],
    [41.2, { p: [-.6, 19.5, -33], l: [.4, -2, 38], fov: 22, to: { fov: 8 }, ease: 'in' }],
  ],
  cast: {
    wren: [[0, 'at', .9, -34, PI / 2], [0, 'pose', 'reach'], [0, 'look', 'moon'], [6.7, 'pose', 'idle'], [10, 'look', 'pip'], [13.0, 'at', .15, -34, 2.2], [13.0, 'pose', 'reach'], [13, 'hold', 'R', 'pencil'], [13, 'look', 'moon'], [13.0, 'mood', 'wink'], [16.4, 'mood', 'calm'], [16.4, 'at', .9, -34, PI / 2], [18.6, 'look', 'pip'], [19.4, 'pose', 'idle'], [19.6, 'look', 'moon'], [20.2, 'look', 'pip'], [20.8, 'hold', 'R', null], [20.8, 'at', .5, -34, .5], [20.8, 'pose', 'holdup'], [20.9, 'look', 'moon'], [27.0, 'mood', 'effort'], [28.4, 'mood', 'shut'], [29.1, 'mood', 'calm'], [31.7, 'look', 'lens'], [31.7, 'face', 0], [31.7, 'pose', 'balance'], [32.5, 'to', .5, -31.35, { by: 35.2, glide: 1, face: 0 }], [36.95, 'sit', .5, -31.3, .12, 0], [36.95, 'look', [2, 14, -20]], [39.7, 'look', [0, -2, 30]]],
    pip: [[0, 'at', 2.1, -34, -PI / 2], [0, 'look', 'moon'], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [6.7, 'pose', 'jot'], [6.7, 'look', 'wren'], [16.4, 'look', [1.9, 16.1, -33.7]], [18.2, 'look', 'moon'], [18.2, 'mood', 'open'], [20.8, 'hold', 'L', null], [20.8, 'hold', 'R', null], [20.8, 'at', 1.25, -34, -PI / 2], [20.8, 'pose', 'tugpull'], [20.8, 'look', [1, 19, -34]], [27.2, 'mood', 'fear'], [31.7, 'at', 2.1, -34, -.6], [31.7, 'look', 'wren'], [31.7, 'pose', 'idle'], [33.6, 'mood', 'surprised'], [34.6, 'pose', 'balance'], [34.7, 'to', 1.5, -31.35, { by: 36.5, glide: 1, face: 0 }], [36.95, 'sit', 1.45, -31.3, .12, 0], [36.95, 'look', 'wren'], [38.4, 'look', [2.4, 13.6, -31]], [39.4, 'look', 'lens'], [40.6, 'look', [0, -2, 30]]],
    goose: [[0, 'at', 4.6, -34, 1.4], [0, 'look', 'moon'], [13, 'at', -1.6, -34, 1.2], [13, 'neck', 1, .1], [27.6, 'neck', 0, .2], [27.8, 'peck', 1.2], [29.0, 'at', 2.75, -1.0, -1.4], [29.0, 'neck', .8, .1], [31.6, 'at', 3.5, -34, -.8], [31.6, 'look', 'wren'], [34.4, 'look', 'pip'], [36.4, 'look', 'lens']],
    keeper: [[0, 'at', 1.8, -1.0, .1], [28, 'hold', 'R', 'watch'], [28, 'pose', 'read'], [28, 'look', [1.7, .75, -.4]], [31.0, 'look', 'lens']],
    moon: [[0, 'size', 21], [0, 'sky', ...ROOF], [0, 'dim', .42], [0, 'cold', .8], [0, 'mood', 'sad'], [4.0, 'mood', 'surprised'], [5.4, 'mood', 'sad'], [0, 'look', [2, 16, -34]], [10.4, 'mood', 'smile'], [20.9, 'sky', 49, 37, -146, 3], [24.6, 'mood', 'wince'], [26.6, 'mood', 'surprised'], [41, 'mood', 'surprised']],
  },
  say: [[1.3, 'wren', 'Arms out, please.', { d: 1.8 }], [4.4, 'moon', 'I have not got any.', { d: 2 }], [7.0, 'wren', 'We shall put sleeves in. You may grow.', { d: 2.8 }], [10.9, 'moon', 'I do. About once a month.', { d: 2.2 }], [14.4, 'wren', 'Two inches.', { d: 1.5 }], [16.7, 'pip', 'Two... it may be further off than it...', { d: 2.3 }], [19.5, 'wren', 'Longer stick.', { d: 1.2 }], [22.2, 'wren', 'Do hold still.', { d: 1.5 }], [24.9, 'moon', 'I am. It is you that goes round.', { d: 2.2 }], [29.6, 'keeper', 'One o\u2019clock.', { d: 1.6 }], [40.0, 'wren', 'Ah.', { d: .9 }], [42.0, 'wren', 'It has come down to us.', { d: 2.4 }]],
  shake: [[28.45, .05, .8]], music: [[.2, 'moon', { mood: 'uneasy', tempo: 72, dur: 12 }], [13.6, 'wren', { mood: 'sly', tempo: 100, dur: 13.4 }], [40.8, 'moon', { mood: 'tender', tempo: 66, swell: .8, dur: 5 }]],
  house: [[5, 'laugh', 1.8], [12.6, 'laugh', 1.8], [15.4, 'laugh', 1.6], [21.2, 'laugh', 2], [28.6, 'laugh', 2.8], [35.6, 'laugh', 2.4], [39.4, 'laugh', 1.4]],
  sfx: [[0, 'wind', { dur: 27, vol: .7 }], [21, 'creak'], [23.6, 'creak'], [26.6, 'creak'], [28.4, 'bellring', { f: 262 }], [28.45, 'thud'], [32.6, 'r2slate', { dur: 2.6 }], [34.8, 'r2slate', { dur: 1.6 }], [35.2, 'thud'], [36.5, 'thud'], [37.9, 'r2slate', { dur: .7 }], [39.3, 'pop'], [39.35, 'r2crash']],
  add(B, D) {
    const P = pole(B), tape = R2.ribbon(B, { w: .05, c: '#ecd68a', tape: 1, rep: 3 }), up = R2.ribbon(B, { w: .05, c: '#ecd68a', tape: 1, rep: 2 }), scarf = R2.ribbon(B, { w: .07, c: '#c2352c' }); B.burst({ t0: 28.45, at: [-2.75, 17, -34], vel: [1, .6, .6], spread: [1.2, 1, 1], g: -2, drag: 1, n: 70, life: 1.6, size: .05, stag: .1, col: '#cfd3dd', k: .7 }); const sl = [0, 1].map(i => B.put(k => k.box(.4, .03, .28, i ? '#606d80' : '#4a5566', { r: .01 }))); B.lamp([4.4, 16.9, -31.8], { r: 0, halo: 0, i: 5, far: 9, c: '#c4d2ff', on: .7 }); D.face.r = 6;
    const ang = [[20.9, .72], [21.6, .95, 1.1], [23, .6, 1.4], [24.6, .82, 1.5], [26.2, 1.1, 1], [27.2, 3.0, 1.2, 'in'], [28.45, 2.86, .5], [29, 3.0, .3]];
    return { run(F, t) {
      const h = [R2.hand(F, 'wren', 'R'), R2.hand(F, 'wren', 'L')], on = t >= 20.8 && t < 31.6, a = key(ang, t) + (t < 27 ? .07 * Math.sin(t * 2.6) + .03 * Math.sin(t * 5.1) : 0); P.visible = on; if (on) { P.position.set((h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2, (h[0][2] + h[1][2]) / 2); P.rotation.z = a - PI / 2; const e = [P.position.x + Math.cos(a) * 3.7, P.position.y + Math.sin(a) * 3.7, P.position.z]; const L = []; for (let i = 0; i <= 12; i++) { const u = i / 12; L.push([e[0] + Math.sin(t * 2.2 - u * 3) * .3 * u - .1 * u, e[1] - 2.3 * u + (a > 1.7 ? .6 * u * sstep(1.7, 2.8, a) : 0), e[2] + Math.cos(t * 1.7 - u * 2) * .18 * u + .12]); } tape.set(L); } else tape.hide();
      if (t < 6.6) { const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14, w = u * u; L.push([h[0][0] + .9 * Math.sin(u * 2.4) * (1 - .3 * w) + .05 * Math.sin(t * 3 - u * 5), h[0][1] + .85 * Math.sin(u * 2.9) - .1 * u, h[0][2] + .06 * Math.sin(t * 2 + u * 4)]); } up.set(L, { edge: 1 }); } else up.hide();
      if (t > 20.8 && t < 41) { const p = R2.joint(F, 'pip', 'torso'), w = R2.joint(F, 'wren', 'torso'), d = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); scarf.set(R2.sag([p[0] - .02, p[1] + .22, p[2] + .06], [w[0], w[1] + .06, w[2] + .1], Math.max(.02, .5 * (1 - d / 2.4)), 14)); } else scarf.hide();
      const y = (z) => D.slope(0, z); { const u = sstep(37.8, 38.9, t), z = lerp(-33, -31.0, u * u); sl[0].visible = t > 31 && t < 41; sl[0].position.set(2.5, t > 38.9 ? y(-31) - (t - 38.9) * (t - 38.9) * 12 : y(z) + .03, z + (t > 38.9 ? (t - 38.9) * 1.2 : 0)); sl[0].rotation.x = .76 + (t > 38.9 ? (t - 38.9) * 6 : 0); } { const u = clamp((t - 33) / 2, 0, 1); sl[1].visible = t > 32.9 && t < 36; const z = lerp(-33.4, -30, u * u * 1.0); sl[1].position.set(-.6, y(Math.min(z, -31)) + .03 - Math.max(0, z + 31) * 3, z); sl[1].rotation.x = .76 + Math.max(0, z + 31) * 4; }
    } };
  },
  run(F, t) { const D = F.set, d = sstep(28.6, 30.2, t); D.houseOn = (i, q) => (i === 5 ? 1 : i === 30 ? .5 : i === 20 ? .2 + .8 * sstep(28.7, 29.3, q) : hash2(i, 5) * .3 + .7 * sstep(28.7 + (i % 5) * .13, 28.8 + (i % 5) * .13, q)); void d; D.lampOn = (i) => (i === 99 ? .45 : i === 3 ? .9 : .5); D.sea.y = D.sea.y0 - 1.22; D.sea.wave = .04; D.sea.moon = 0; D.boatAt = null; const f = D.face; f.on = t > 40; f.x = .4; f.z = 40; f.r = 5.4; f.turn = 0; f.rough = .02; f.ry = PI; f.fade = 1; f.dim = .25; f.y = D.sea.y; f.look = null; f.rings = []; } },

/* ---------- the still sea ---------- */
{ at: 62, set: 'r2harbour', tide: (t) => -1.22 + BREATH(t), light: [[0, Object.assign({}, NIGHT, { hemiK: 1.85 })]], wind: [[0, .4]],
  cam: [
    [0, { p: [-3.4, -.4, 47], l: [.6, .6, 30], fov: 40, to: { p: [-2.4, -.7, 45.4] } }],
    [5.2, { p: [2.9, -1.35, 36.6], l: [-.2, -1.35, 35], fov: 32, focus: 'pip', dof: .2, keyK: .8 }],
    [9.4, { p: [.2, 2.6, 41.8], l: [.2, -2.0, 36.5], fov: 34, to: { p: [.2, 2.2, 41.2] } }],
    [15.4, { p: [-1.9, -1.45, 38.2], l: [-.9, -1.25, 35], fov: 27, focus: 'wren', dof: .2, keyK: 1.6 }],
    [17.8, { p: [.1, 1.9, 40.6], l: [.1, -1.85, 36.4], fov: 36, to: { p: [.1, 1.5, 39.9] } }],
    [22.0, { p: [.2, -1.3, 40.4], l: [0, -1.35, 35], fov: 33, keyK: 1.5 }],
    [27.0, { p: [2.7, -1.2, 38.6], l: [.95, -1.65, 35.8], fov: 27, focus: 'goose', dof: .15, keyK: 1.5 }],
    [29.4, { p: [.3, 2.4, 40.0], l: [.2, -2.1, 36.9], fov: 36 }],
    [34.2, { on: 'wren', size: .66, dir: 22, keyK: 1.6 }],
    [36.4, { p: [.2, 2.7, 40.2], l: [.2, -2.1, 36.9], fov: 33, to: { p: [.2, 1.9, 39.3], l: [.2, -2.1, 37.1] }, wait: 2.4 }],
    [42.6, { p: [-2.6, -1.3, 37.3], l: [-.8, -1.42, 35.2], fov: 26, focus: 'wren', dof: .25, keyK: 1.7 }],
    [47.4, { p: [1.2, .9, 44], l: [.4, .4, 30], fov: 42, to: { p: [1.4, 1.7, 47] } }],
  ],
  cast: {
    wren: [[0, 'sit', -7.6, 35, .19, PI / 2], [0, 'to', -.93, 35, { by: 6.4, glide: 1, face: PI / 2 }], [0, 'look', [9, -1, 36]], [5.4, 'look', 'pip'], [8.2, 'look', [2, -1.6, 38]], [9.4, 'sit', -.93, 35, .19, .1], [9.4, 'look', [.2, -2.1, 37]], [15.6, 'look', [.2, -2.1, 37]], [17.4, 'pose', 'siteat'], [21.8, 'pose', 'sit'], [22.4, 'look', [.4, -2.1, 38]], [24.6, 'look', 'pip'], [25.8, 'mood', 'shut'], [26.4, 'mood', 'calm'], [27, 'look', 'goose'], [34.2, 'look', [.2, -2.1, 37]], [39.4, 'mood', 'surprised'], [42.6, 'mood', 'calm'], [42.6, 'look', [.2, -2.1, 37]], [45.6, 'look', [-3, -1.9, 40]], [45.8, 'mood', 'sad']],
    pip: [[0, 'sit', -6.67, 35, .19, -PI / 2, 'row'], [0, 'to', 0, 35, { by: 6.4, glide: 1, face: -PI / 2 }], [6.2, 'look', 'wren'], [9.4, 'sit', .87, 35, .19, -.1, 'sit'], [9.4, 'look', [.2, -2.1, 37]], [18, 'look', 'wren'], [22.0, 'look', [.4, -2.1, 38]], [24.4, 'look', 'wren'], [24.0, 'mood', 'fear'], [26.6, 'mood', 'open'], [27.2, 'look', 'goose'], [35, 'look', 'wren'], [36.4, 'look', [.2, -2.1, 37]], [39.4, 'mood', 'open']],
    goose: [[0, 'at', -5.3, 35, PI / 2], [0, 'up', .38], [0, 'to', 1.34, 35, { by: 6.4, glide: 1, face: PI / 2 }], [0, 'pose', 'sit'], [0, 'neck', 1, .1], [9.4, 'look', [.2, -2.1, 37]], [27.4, 'pose', 'idle'], [27.6, 'to', 1.3, 35.95, { by: 28.7, face: .2 }], [28.0, 'up', -.1, .7, 'in'], [28.9, 'pose', 'sit'], [29.2, 'to', -1.6, 37.5, { by: 34, glide: 1, via: [[1.0, 37.0], [.2, 37.05]], face: -1.2 }], [31.2, 'look', 'lens'], [33, 'look', null], [36.2, 'at', -3.4, 38.6, 1.6], [47.4, 'at', -2.6, 38.2, 1.9]],
    moon: [[0, 'size', 11], [0, 'sky', ...HIGH], [0, 'dim', .3], [0, 'cold', .75], [0, 'mood', 'calm'], [9.4, 'mood', 'surprised'], [12.6, 'mood', 'sad'], [15.4, 'mood', 'calm'], [21.6, 'mood', 'shut'], [22.6, 'mood', 'surprised'], [24.8, 'mood', 'ah'], [25.6, 'mood', 'calm'], [28.4, 'mood', 'wince'], [30, 'mood', 'surprised'], [32, 'mood', 'wince'], [34.4, 'mood', 'surprised'], [44, 'mood', 'smile'], [0, 'look', [0, 0, 35]]],
  },
  say: [[6.0, 'pip', 'Are we allowed to just...', { d: 1.6 }], [7.7, 'wren', 'It is only borrowed.', { d: 1.5 }], [10.0, 'moon', 'Is that me?', { d: 1.6 }], [11.8, 'moon', 'I look tired.', { d: 1.6 }], [13.5, 'wren', 'You have a cold. Do not ripple.', { d: 1.9 }], [18.7, 'wren', 'Forty four chest.', { d: 1.7 }], [20.7, 'wren', 'And please breathe in.', { d: 1.7 }], [24.2, 'wren', 'And out.', { d: 1 }], [29.8, 'moon', 'There is something on my nose.', { d: 2 }], [32, 'wren', 'It is a goose.', { d: 1.3 }], [33.4, 'moon', 'Ah.', { d: .8 }], [34.4, 'wren', 'Turn round, please.', { d: 1.6 }], [36.6, 'moon', 'Nobody has ever asked.', { d: 2 }], [40.4, 'moon', 'I mended it myself. It was dark.', { d: 2.1 }], [42.8, 'wren', 'We shall line it.', { d: 1.4 }], [44.3, 'moon', 'Will it be warm?', { d: 1.4 }], [45.9, 'wren', 'That is what coats are for.', { d: 2.2 }]],
  music: [[.2, 'moon', { mood: 'deep', tempo: 60, dur: 9 }], [15.4, 'wren', { mood: 'warm', tempo: 84, dur: 6 }], [28.6, 'goose', { mood: 'sly', tempo: 92, dur: 5 }], [36.4, 'moon', { mood: 'tender', tempo: 58, swell: .7, dur: 13.4 }]],
  house: [[14, 'laugh', 1.8], [22.4, 'lean', 2.8], [25.8, 'laugh', 2], [30.4, 'laugh', 3], [37, 'gasp', 2], [40.8, 'laugh', 2.2], [46.4, 'sob', 3]],
  sfx: [[0, 'oars', { n: 4 }], [6.6, 'creak'], [17.0, 'cloth'], [22, 'inhale', { dur: 2.6 }], [22.6, 'creak'], [24, 'creak'], [25.0, 'gust', { dur: 1.6 }], [25.5, 'splash'], [28.6, 'splash'], [30.2, 'bubble', { n: 3 }], [33.4, 'honk', { soft: 1 }], [38.2, 'shimmer'], [43.6, 'bubble', { n: 2 }]],
  add(B) {
    const tape = R2.ribbon(B, { w: .07, c: '#ecd68a', tape: 1, rep: 4, n: 40, lit: .2 }); B.air({ at: [0, -1, 36], box: [16, 3, 12], vel: [.04, .01, 0], n: 120, size: .012, sway: .2, col: '#dbe6ff', k: .4, add: 1 }); B.bank({ at: [0, -1.7, 22], n: 12, wide: 50, deep: 6, w: 12, h: 1.4, k: .3 }); B.lamp([.2, -1.7, 37.4], { r: 0, halo: 0, i: 3, far: 6, c: '#dfe6ff', on: (t) => sstep(6, 9, t) }); B.lamp([-1.6, -1.1, 34.6], { r: .035, halo: .4, i: 5, far: 5, on: 0 });
    B.burst({ t0: 25.1, at: [.2, -1.9, 37.4], vel: [0, 1.4, 1.2], spread: [2.4, .7, 1.4], g: -.2, drag: 1.2, n: 160, life: 2.2, size: .16, stag: .3, col: '#dfe8ff', k: .16, sway: .2 }); B.burst({ t0: 25.5, at: [0, -2.05, 35.6], vel: [0, 1.7, .6], spread: [2, .8, .5], g: -5, drag: .4, n: 90, life: .9, size: .035, stag: .15, col: '#e8f0ff', k: .8 }); B.burst({ t0: 28.6, at: [1.3, -2.05, 36], vel: [0, 1.5, .2], spread: [.7, .6, .7], g: -5, drag: .4, n: 60, life: .8, size: .03, stag: .08, col: '#e8f0ff', k: .8 });
    return { run(F, t) { const D = F.set, f = D.face, y = D.sea.y + .05; if (t > 15.2 && t < 27) { const p = R2.hand(F, 'pip', 'R'), w = R2.hand(F, 'wren', 'L'), k = sstep(15.4, 17.8, t), z = f.z + .12, a = [f.x - f.r, y, z], b = [f.x + f.r * lerp(-1, 1, k), y + (1 - k) * .3 + .02, z], L = [w, [a[0] - .05, y + .12, a[2] - .5], a]; for (let i = 1; i < 10; i++) L.push([lerp(a[0], b[0], i / 10), y + Math.sin(i * 1.3 + t * 2) * .012, z + Math.sin(i * .9 + t) * .03]); L.push(b); if (k > .98) L.push([b[0] + .02, y + .14, b[2] - .5], p); tape.set(L, { edge: 0 }); } else tape.hide(); } };
  },
  run(F, t) {
    const D = F.set; D.houseOn = (i) => (i === 5 ? 1 : i === 30 ? .3 : .16 + .5 * hash2(i, 3)); D.lampOn = (i) => (i === 99 ? .5 : .7); D.sea.y = D.sea.y0 - 1.22 + BREATH(t); D.sea.wave = .03; D.sea.moon = .12; const x = F.along(F.s.T.pip, Math.min(t, 6.4)).x, ro = t < 6.6; D.boatAt = [t < 9.3 ? x : 0, 35, PI / 2, 0, t > 22 && t < 26.4 ? .1 * Math.sin(t * 5) * (t > 25 ? 1 : .3) : 0]; D.oars.forEach((o, i) => { const s = i ? 1 : -1, w = t * 3.4; o.rotation.set(0, ro ? s * Math.sin(w) * .5 : s * 1.15, ro ? s * (.05 + .14 * Math.cos(w)) : s * .22); });
    const f = D.face; f.on = 1; f.y = D.sea.y; f.ry = 0; f.x = .2; f.z = 37.35; f.r = 1.62; f.dim = 0; f.fade = sstep(4.5, 9, t); f.turn = PI * key([[0, 0], [38, 1, 1.9]], t); f.rough = .015 + .05 * (1 - sstep(5, 9.5, t)) + .1 * sstep(24.9, 25.4, t) * (1 - sstep(25.6, 28, t)) + .06 * sstep(28.6, 30, t) * (1 - sstep(33, 36, t)); f.look = t > 9 && t < 15 ? [0, -.4] : t > 29.4 && t < 34 ? [.0, -1] : t < 36 ? [-.5, .8] : [0, .9]; f.rings = [[25.4, .2, 35.8, .1], [28.7, 1.3, 36.1, .14], [30.0, .8, 37.0, .08], [31.2, .3, 37.1, .1], [32.4, -.3, 37.2, .08], [43.5, -.8, 36.2, .05]]; } },

/* ---------- the book, and the coat ---------- */
{ at: 112, set: 'shop', light: [[0, { like: 'lamplit', keyK: .85 }], [27, { like: 'lamplit', hemiK: 1.2, keyK: .8, lampC: '#ffb163' }, 2]],
  cam: [
    [0, { p: [1.0, 1.35, 2.35], l: [-.3, .92, -.3], fov: 36, to: { p: [.8, 1.3, 2.1] } }],
    [2.6, { p: [-.33, 1.72, .5], l: [-.33, .82, -.03], fov: 32, near: .05, keyK: .12 }],
    [6.7, { p: [-.2, 1.42, .75], l: [.12, 1.14, -1.02], fov: 24, focus: 'pip', dof: .3, keyK: 1.1 }],
    [8.3, { p: [-.56, 1.5, .3], l: [-.6, .84, -.04], fov: 31, near: .05, keyK: .12, to: { p: [-.42, 1.5, .28], l: [-.4, .84, -.05] } }],
    [11.2, { p: [-.05, 1.36, .12], l: [-.05, .84, -.2], fov: 30, near: .05, keyK: .12, to: { p: [-.05, 1.36, .42], l: [-.05, .84, .1] }, ease: 'lin' }],
    [17.4, { p: [.55, 1.3, 1.55], l: [-.32, 1.02, -.75], fov: 32, focus: 'pip', dof: .15 }],
    [21.4, { on: 'wren', size: .62, dir: 14 }],
    [23.4, { p: [.75, 1.05, 1.15], l: [2.3, .66, -1.3], fov: 37, focus: 'goose', dof: .05 }],
    [27.6, { p: [-1.6, 1.25, .55], l: [-.15, 1.02, -.85], fov: 27, focus: 'pip', dof: .2 }],
    [29.4, { p: [1.95, 1.2, .3], l: [2.72, 1.05, -1.7], fov: 32, to: { p: [2.36, 1.05, -.62], l: [2.72, .8, -1.7], fov: 24 }, focus: [2.72, .8, -1.5], dof: .15 }],
    [34.0, { p: [2.95, 1.25, -1.25], l: [.2, 1.02, -.9], fov: 28, focus: 'pip', dof: .2 }],
    [37.4, { p: [1.15, 1.2, .1], l: [2.45, .92, -1.55], fov: 33, focus: 'wren', dof: .15 }],
    [43.6, { p: [2.9, 1.2, -.55], l: [2.05, 1.05, -1.35], fov: 27, focus: 'wren', dof: .3, keyK: 1.1 }],
    [46.2, { p: [1.3, 1.5, 2.7], l: [-1.4, .95, -.3], fov: 38, focus: 'wren', dof: .08, to: { p: [1.1, 1.45, 2.5] } }],
  ],
  cast: {
    wren: [[0, 'at', -.75, -1.05, .1], [0, 'pose', 'setdown'], [0, 'look', [-.33, .84, -.05]], [1.6, 'pose', 'oversill'], [17.4, 'pose', 'idle'], [20.6, 'look', 'pip'], [21.4, 'look', [-.33, .84, -.05]], [22.6, 'look', 'pip'], [25.8, 'look', [2.7, 1, -1.7]], [25.8, 'mood', 'surprised'], [33.6, 'mood', 'sad'], [37.0, 'at', 1.35, -1.25, 1.9], [37.0, 'look', [2.72, .9, -1.7]], [37.4, 'to', 2.1, -1.38, { by: 38.8, face: 1.9 }], [39.4, 'pose', 'reach'], [41.8, 'pose', 'idle'], [42.2, 'pose', 'holdR'], [42.6, 'mood', 'calm'], [45.6, 'look', 'pip'], [46.2, 'at', -1.1, -.95, .3], [46.2, 'pose', 'idle'], [46.2, 'look', [-3.6, 1.6, -.6]], [48.8, 'look', 'pip']],
    pip: [[0, 'at', .3, -1.0, -.25], [0, 'up', .3], [0, 'pose', 'recoil'], [1.4, 'pose', 'oversill'], [0, 'look', [-.33, .84, -.05]], [17.4, 'pose', 'idle'], [18.2, 'look', 'wren'], [18.6, 'mood', 'open'], [22, 'look', [-.33, .84, -.05]], [27.6, 'look', [2.72, .9, -1.7]], [27.6, 'mood', 'surprised'], [33.9, 'at', 1.3, -.95, 1.9], [33.9, 'up', 0], [46.1, 'at', .3, -1.0, -.25], [46.1, 'up', .3], [34, 'look', [2.72, .9, -1.7]], [35, 'mood', 'open'], [37.4, 'look', 'wren'], [46.2, 'look', 'wren'], [50.6, 'mood', 'smile']],
    goose: [[0, 'at', 1.4, 1.2, -1.2], [0, 'neck', .5, .1], [12, 'at', 2.0, -.2, 2.6], [23.2, 'at', 2.25, -.95, 2.75], [23.2, 'look', [2.6, .5, -1.6]], [23.8, 'peck', .8], [24.8, 'to', 1.75, -.35, { by: 26.6, back: 2.6 }], [27.0, 'to', .9, .35, { by: 30.5, face: -.8 }], [31, 'at', .9, .9, -1], [36.8, 'at', 1.75, -.62, 1.2], [37.4, 'to', 2.0, -.8, { by: 39, face: 2.4 }], [40.4, 'look', 'wren'], [46.2, 'at', .1, 1.25, -2], [47, 'look', 'wren']],
  },
  say: [[3.0, 'pip', 'Mittens. Monks.', { d: 1.7 }], [6.9, 'pip', 'Moons.', { d: 1.2 }], [11.4, 'wren', 'Fog, for softness.', { d: 1.7 }], [13.3, 'wren', 'North wind, for strength.', { d: 1.8 }], [15.3, 'wren', 'And sea-light. To shine.', { d: 1.9 }], [18.0, 'pip', 'Which shop would you even...', { d: 1.8 }], [20.0, 'wren', 'You do not get it in a shop.', { d: 2.1 }], [34.4, 'pip', 'It only wants one...', { d: 1.6 }], [43.8, 'pip', 'Who was it for?', { d: 1.3 }], [45.2, 'wren', 'Somebody tall.', { d: 1.5 }], [47.6, 'moon', 'Is it a lot of trouble?', { d: 1.8 }], [49.6, 'wren', 'It is a lot of moon.', { d: 1.8 }]],
  music: [[2.6, 'wren', { mood: 'sly', tempo: 88, dur: 6 }], [8.6, 'moon', { mood: 'cold', tempo: 72, swell: .6, dur: 9.4 }], [28.8, 'lullaby', { mood: 'sad', tempo: 54, swell: .6, dur: 17.5 }]],
  house: [[.8, 'gasp', 1.2], [4.8, 'laugh', 1.8], [20.6, 'laugh', 1.4], [25.6, 'laugh', 2.4], [30, 'lean', 6], [45.6, 'sob', 3], [50, 'laugh', 1.6]],
  sfx: [[.45, 'thud'], [3.8, 'cloth'], [5.3, 'cloth'], [9.6, 'shimmer'], [17.4, 'clock', { dur: 11 }], [24.2, 'cloth'], [25.2, 'cloth'], [26.2, 'cloth'], [28.4, 'honk', { soft: 1 }], [40.2, 'cloth'], [41.4, 'cloth'], [46.4, 'clock', { dur: 5 }]],
  add(B, D) {
    const book = R2.book(B, { x: -.33, y: .835, z: -.04, s: 1.0 }, [[index, mitten], [lines && ((g) => { word(g, 'Wash seldom.', 330, 120, 48, { style: 'italic' }); lines(g, 200, 24, 90, 570); }), monk], [moonPage, threads]]); B.burst({ t0: .45, at: [-.33, .84, 0], vel: [0, .4, .3], spread: [1.1, .3, .8], g: -.1, drag: 1.4, n: 90, life: 2.4, size: .035, stag: .1, col: '#e8d8b0', k: .35, sway: .1 });
    /* the cloth, when it is on the goose instead */ const G = new THREE.Group(), c = D.sheet.clone(); c.userData.keep = 1; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true; G.add(c); B.root.add(G); B.beam([-6.4, 4.4, -2.4], [2.72, .85, -1.65], .5, .8, { k: (t) => 2.4 * sstep(28.6, 30.4, t) * (1 - sstep(40.4, 41.4, t)), c: '#cddcff' }); B.lamp([2.2, 1.25, -.95], { r: 0, halo: 0, i: 1.6, far: 3.5, c: '#cfdcff', on: (t) => sstep(28.6, 30.4, t) * (1 - .8 * sstep(40.4, 41.4, t)) }); B.lamp([-3.3, 1.7, -.7], { r: 0, halo: .5, i: 6, far: 4, c: '#cfdcff', on: (t) => sstep(46, 46.4, t) }); B.air({ at: [1.6, 1.4, -1.2], box: [3, 2, 1.6], vel: [.03, -.03, .01], n: 160, size: .006, sway: .08, col: '#eef3ff', k: (t) => .7 * sstep(28.6, 30, t), add: 1 });
    return { cloth: G, run(F, t) {
      book.g.position.y = .835 + (t < .45 ? (.45 - t) * 1.6 : 0); book.set(sstep(3.6, 4.6, t) + sstep(5.1, 6.2, t)); const at = [2.75, 0, -1.7], g = F.along(F.s.T.goose, t), s = sstep(24.6, 25.4, t), h = sstep(25.2, 26.2, t), up = sstep(39.6, 40.5, t), dn = sstep(40.6, 41.6, t); G.visible = t >= 24.2 && t < 41.6; let p = [lerp(at[0], 2.35, s), lerp(0, -.45, s), lerp(at[2], -1.0, s)], k = 1, ky = lerp(1, .85, s); if (h > 0) { const q = [g.x, -.02, g.z]; p = p.map((v, i) => lerp(v, q[i], h)); k = lerp(1, .8, h); ky = lerp(.85, .6, h); } if (up > 0) { p = [lerp(p[0], 2.55, up), lerp(0, .75, up), lerp(p[2], -1.6, up)]; k = lerp(k, 1, up); ky = lerp(ky, 1, up); } if (dn > 0) p = [lerp(2.55, at[0], dn), lerp(.75, 0, dn), lerp(-1.6, at[2], dn)]; G.position.set(...p); G.scale.set(k, ky, k); G.rotation.set(0, -.35 + (h > .5 && up < .1 ? Math.sin(t * 6) * .12 * (g.v > .05 ? 1 : .2) : 0), .3 * s * (1 - h) + .25 * up * (1 - dn)); } };
  },
  run(F, t) { const D = F.set; D.cover = t >= 24.2 && t < 41.6 ? 0 : 1; D.door = 0; D.lampOn = (i) => (i === 0 ? (t > 2.6 && t < 6.7 || t > 8.3 && t < 17.4 ? .16 : .5) - .2 * sstep(27, 30, t) : i === 1 ? 1 : .35); } },

/* ---------- thread ---------- */
{ at: 164, set: 'r2harbour', light: [[0, Object.assign({}, NIGHT, { hemiK: 1.6 })]],
  cam: [
    [0, { p: [1.5, 2.6, 5.6], l: [5.4, 1.2, -5], fov: 36, to: { p: [-.6, 1.9, 4.4], l: [.6, 1.0, -3] }, wait: 1.4 }],
    [4.6, { p: [-4.4, .95, .8], l: [-2.0, .95, -2.4], fov: 30, focus: 'thrale', dof: .2, keyK: 1.3 }],
    [8.2, { on: 'thrale', size: .66, dir: 18, keyK: 1.5 }],
    [11.4, { p: [-1.2, .8, 2.0], l: [-1.7, .72, -2.2], fov: 36, focus: 'goose', dof: .15, keyK: 1.4 }],
  ],
  cast: {
    thrale: [[0, 'at', 2.6, -2.3, -PI / 2], [0, 'pose', 'push'], [0, 'to', -1.6, -2.3, { by: 6.2 }], [6.2, 'pose', 'idle'], [6.6, 'look', [5, 1.4, -5]], [8.2, 'face', .3], [8.2, 'look', 'moon'], [8.4, 'mood', 'smile'], [10.6, 'mood', 'sly'], [11.3, 'pose', 'push'], [11.3, 'face', -PI / 2], [11.4, 'to', -9, -2.3, { v: 1.25 }]],
    goose: [[0, 'at', -4.6, -1.2, 1.2], [5, 'look', 'thrale'], [11.3, 'at', -.9, -1.25, -.5], [11.3, 'beak', 'r2thread'], [12.2, 'look', 'lens']],
    moon: [[0, 'size', 9], [0, 'sky', -30, 46, 150], [0, 'dim', .55], [0, 'mood', 'sleepy'], [0, 'cold', .8]],
  },
  say: [[4.9, 'thrale', 'Every reel in the town.', { d: 1.8 }], [8.6, 'thrale', 'Do take your time, dear.', { d: 2.2 }]],
  cards: [[12.2, 3.6, { style: 'soft', big: 'End of reel two.', size: 58, at: .86 }]], fade: [[13.4, 'iris', 1.9, 'goose']],
  music: [[.4, 'thrale', { mood: 'sly', tempo: 96, dur: 11 }], [11.6, 'goose', { mood: 'soft', tempo: 84, dur: 4 }]], house: [[12.6, 'laugh', 1.6], [13.8, 'clap', 2]], sfx: [[.4, 'creak'], [2.2, 'creak'], [4.2, 'creak'], [1.8, 'lampoff'], [12.4, 'creak'], [14.2, 'honk', { soft: 1 }]],
  add(B) { const c = B.put(k => R2.cart(k, {})), th = R2.ribbon(B, { w: .012, c: '#c2352c', lit: .3 }), L = B.lamp([0, 0, 0], { r: 0, halo: .9, i: 8, far: 6 }); return { run(F, t) { const x = F.along(F.s.T.thrale, t).x - 1.62; c.position.set(x, 0, -2.3); c.rotation.set(0, PI, Math.sin(t * 9) * .006); L.p[0] = x; L.p[1] = 1.35; L.p[2] = -1.75; if (t > 11.3) th.set(R2.sag([-.98, .52, -1.07], [x + .3, .7, -1.85], .22, 16, u => Math.sin(u * 9 + t * 4) * .02)); else th.hide(); } }; },
  run(F, t) { const D = F.set; D.boatAt = null; D.face.on = 0; D.houseOn = (i, q) => (i === 5 ? 1 - .92 * sstep(1.7, 1.9, q) : .1 + .2 * hash2(i, 9)); D.lampOn = (i) => (i === 99 ? .4 : i === 2 || i === 3 ? .8 : .3); D.sea.y = D.sea.y0 - 1.22; D.sea.wave = .05; D.sea.moon = .3; } },
] });
FILM.props.r2thread = () => { const k = new V.Kit('propr2thread'); k.cyl(.05, .05, .09, '#c2352c', { y: -.05, seg: 10 }); for (const y of [-.06, .04]) k.cyl(.065, .065, .015, '#c9a878', { y, seg: 10 }); return k; };
Object.assign(FILM.sounds || (FILM.sounds = {}), {
  r2slate: (h, t, o) => { const d = o.dur || 1.5; h.hiss(t, { f: 1500, f2: 900, q: 1.2, a: d * .3, d, peak: .07 }); for (let i = 0; i < d * 7; i++) h.hiss(t + i / 7, { f: 2100 + (i % 3) * 400, q: 4, d: .03, peak: .05 }); },
  r2crash: (h, t) => { for (let i = 0; i < 9; i++) h.tone(t + i * .055 + (i % 3) * .02, { f: 1900 + (i * 731 % 1700), d: .12, peak: .022 }); h.hiss(t, { f: 3200, q: .8, d: .3, peak: .05 }); },
});
}
