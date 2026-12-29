/* ============================================================
   REEL EIGHT: EVERYBODY SEWS (its things are in 86f-film-r08-sets.js; a beat is .6 s, from 81.6 to 153.6 every cut is on one)
     0      a town in the dark, a tin with no needles in it
     13.4   where they all are
     20.4   Bramble comes to arrest somebody, and has to read it out first
     66     a whistle, and windows
     81.6   the song: things to sew with, things to sew
     100.8  the sleeve goes on
     120    the small hours
     139.2  all of it
     153.6  one, two, three, four, five, and
     163.2  the coat
   For later reels: Bramble has put his notebook down. Mrs Thrale, with one lamp, has got into the basket by the left-over sails.
   ============================================================ */
{
const PI = Math.PI, H = PI / 2, key = FILM.key, R2 = FILM.r2, R6 = FILM.r6, R8 = FILM.r8, X = R8.X, b8 = (x, z, h) => [x, FILM.bed(x, z) + (h || 0), z];
const NIGHT = { like: 'dim', hemiK: 1.3, keyK: 1.0, stars: .9, fogC: '#16223f', bloom: .85 }, WORK = Object.assign({}, NIGHT, { hemiK: 1.5, keyK: 1.1, hemiS: '#465488', lo: '#0c1230' });
const MOON = [[0, 'size', 8], [0, 'sky', -34, 58, 140], [0, 'dim', .95], [0, 'cold', .9], [0, 'mood', 'sad']];
const hand = (id, s) => (t, F) => R2.hand(F, id, s);
/* the town at rest; a scene says what is different */
const town = (D, o) => { Object.assign(D, { heap: 0, bulbs: 0, beach: 0, roof: 0, long: 0, hand: 0, table: 0, buttons: 0, leftOn: 0, hers: null }, o); D.sea.wave = .05; D.sea.y = D.sea.y0 - 1.5; D.sea.moon = .2; };

/* ---------- the song ---------- */
FILM.themes.r8sew = { t: 4, tune: 'D4:1 F#4:.5 G4:.5 A4:1 A4:1 B4:1 A4:1 F#4:2 G4:1 B4:.5 A4:.5 G4:1 F#4:1 E4:3 r:1 D4:1 F#4:.5 G4:.5 A4:1 D5:1 C#5:1 B4:1 A4:2 A4:1 G4:1 F#4:1 E4:1 D4:3 r:1', chords: 'D G Em A D A A D' };
/* boots on one and three, hands on two and four, scissors in between: { dur, k: 1 boots, 2 and hands, 3 and all of it } */
FILM.sounds.r8beat = (h, t, o) => { const k = o.k || 1; for (let i = 0; i * .6 < o.dur - .05; i++) { const s = t + i * .6; if (i % 2 === 0) { h.tone(s, { f: 96, f2: 46, d: .16, peak: .2 }); h.hiss(s, { type: 'lowpass', f: 420, d: .08, peak: .1 }); } else if (k > 1) for (const e of [0, .012, .026]) h.hiss(s + e, { f: 1250 + e * 9000, q: 1.1, d: .05, peak: .075 }); if (k > 2) { h.hiss(s + .3, { f: 4300, f2: 5600, q: 3.4, a: .02, d: .07, peak: .035 }); if (i % 4 === 3) h.tone(s + .3, { f: 128, f2: 70, d: .1, peak: .1 }); } } };
FILM.sounds.r8pop = (h, t) => { h.tone(t, { f: 380, f2: 900, d: .07, peak: .14 }); h.bell(t + .02, 1175, .03, .6); };
const line = (t, w, d) => [t, 'choir1', '\u266a  ' + w, { d: d || 4.6, v: .001 }];

/* ---------- a constable's notebook, when it is held up to be read ---------- */
const page = (n) => { const c = document.createElement('canvas'); c.width = 1100; c.height = 700; const g = c.getContext('2d'), R = rng('r8page' + n); g.fillStyle = '#efe5c9'; g.fillRect(0, 0, 1100, 700); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${R() < .7 ? '120,84,40' : '255,250,230'},${R() * .05})`; g.beginPath(); g.arc(R() * 1100, R() * 700, R() * 30, 0, TAU); g.fill(); } const s = g.createLinearGradient(470, 0, 630, 0); s.addColorStop(0, 'rgba(60,40,20,0)'); s.addColorStop(.5, 'rgba(60,40,20,.42)'); s.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = s; g.fillRect(470, 0, 160, 700); g.strokeStyle = 'rgba(70,100,150,.22)'; g.lineWidth = 2; for (let y = 120; y < 680; y += 58) { g.beginPath(); g.moveTo(30, y); g.lineTo(1070, y); g.stroke(); }
  g.fillStyle = '#3a3440'; const w = (s, x, y, z, a) => { g.save(); g.translate(x, y); g.rotate(a || 0); FILM.letters(g, s, 0, 0, z, { fill: '#3a3440', style: 'italic', font: 'Georgia, serif', gap: .0 }); g.restore(); }; g.strokeStyle = '#3a3440'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; const L = (P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }, wob = (x, y, r, n, k) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = r * (1 + k * Math.sin(a * n)); i ? g.lineTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q); } g.stroke(); };
  if (n === 0) { w('1 curtain.', 265, 90, 62, -.02); w('Ran.', 200, 610, 62, -.03); /* a curtain with legs */ L([[130, 190], [400, 180], [410, 440], [130, 450], [130, 190]]); for (let i = 1; i < 6; i++) L([[130 + i * 46, 190], [126 + i * 47, 445]]); L([[190, 450], [170, 530], [140, 530]]); L([[340, 445], [370, 525], [410, 520]]); w('1 fog.', 800, 90, 62, .02); w('Sung to.', 860, 610, 62, .02); wob(830, 330, 110, 8, .09); g.fillRect(690, 300, 26, 34); L([[760, 440], [756, 500]]); L([[890, 440], [896, 500]]); }
  else if (n === 1) { w('1 wind.', 250, 90, 62, -.02); w('Told the truth.', 280, 610, 56, -.02); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(110, 230 + i * 80); g.bezierCurveTo(260, 180 + i * 80, 330, 290 + i * 80, 410, 220 + i * 80); g.arc(410, 250 + i * 80 - 4, 30, -1.6, 2.6); g.stroke(); } w('1 sea.', 800, 90, 62, .02); w('Walked into.', 840, 550, 56, .02); w('Came back.', 850, 620, 56, .01); for (let j = 0; j < 3; j++) { g.beginPath(); for (let x = 650; x < 1030; x += 8) g.lineTo(x, 330 + j * 46 + Math.sin(x * .045 + j) * 14); g.stroke(); } g.beginPath(); g.arc(840, 268, 44, 0, TAU); g.stroke(); L([[800, 296], [880, 296]]); g.beginPath(); g.arc(840, 266, 20, 0, TAU); g.stroke(); }
  else { w('Constable present', 280, 270, 54, -.02); w('throughout.', 250, 340, 54, -.02); w('Constable', 800, 270, 54, .01); w('wrote it down.', 840, 340, 54, .01); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

FILM.reel(8, { title: 'Everybody Sews', scenes: [
/* ---------- a town in the dark ---------- */
{ at: 0, set: 'r8town', light: NIGHT,
  cam: [[0, { p: [-7, 2.4, 25], l: [3, 4.6, -8], fov: 38, to: { p: [-1, 2.0, 17], l: [4.6, 3.2, -8] }, ease: 'lin', hand: .1 }]],
  cast: { moon: [[0, 'size', 8], [0, 'sky', 22, 62, -160], [0, 'dim', .93], [0, 'cold', .9], [0, 'mood', 'sleepy']], goose: [[0, 'at', 3.2, -1.2, 1.2]] },
  cards: [[1.2, 3.8, { style: 'soft', big: 'Eight. Everybody sews.', size: 66, at: .84 }]], fade: [[0, 'in', 1.5]],
  music: [[.4, 'moon', { mood: 'cold', tempo: 60, dur: 5 }]], sfx: [[0, 'wind', { dur: 5.4, vol: .4 }], [3.4, 'creak', { soft: 1 }]],
  run(F) { const D = F.set; town(D); D.houseOn = (i) => (i === 5 ? 1.1 : .05); D.lampOn = (i) => (i === 99 ? .15 : i === 4 ? .8 : .1); } },

/* ---------- a tin ---------- */
{ at: 5.4, set: 'shop', light: { like: 'lamplit', hemiK: 1.25, keyK: .9 },
  cam: [
    [0, { p: [1.0, 1.4, 1.9], l: [.1, .98, -1.0], fov: 34, focus: 'wren', dof: .2, to: { p: [.75, 1.36, 1.6] } }],
    [1.9, { p: [.1, 1.35, .33], l: [.1, .77, .0], fov: 32, hand: .15, keyK: .7 }],
    [4.2, { on: 'wren', size: .62, dir: 14, keyK: 1.1 }],
    [6.0, { p: [.5, 1.15, .75], l: [.95, .86, -1.05], fov: 36, focus: 'pip', dof: .3, keyK: 1.1 }],
  ],
  cast: {
    wren: [[0, 'at', 0, -1.12, 0], [0, 'pose', 'stare'], [0, 'look', [.1, .8, 0]], [4.8, 'look', 'pip'], [7.0, 'look', [.1, .8, 0]]],
    pip: [[0, 'at', .95, -1.08, -.3], [0, 'look', [.1, .8, 0]], [0, 'mood', 'open'], [4.5, 'look', 'wren'], [6.4, 'do', 'shrug', 1.2]],
    goose: [[0, 'at', 1.7, -.4, -1.4], [0, 'neck', 1], [0, 'look', [.1, .8, 0]], [6.9, 'look', 'lens']],
  },
  say: [[.5, 'pip', 'Wren. The needles are all...', { d: 1.4 }], [4.5, 'wren', 'Gone.', { d: 1.0 }], [6.1, 'pip', 'And the pins. And the...', { d: 1.2 }]],
  music: [[2.0, 'thrale', { mood: 'sly', tempo: 96, dur: 5.6 }]], sfx: [[0, 'clock', { dur: 7.8 }], [.3, 'latch'], [7.4, 'sniff', { vol: .4 }]], house: [[3, 'gasp', 1]],
  add(B) { B.put(k => { k.box(.46, .012, .3, '#8a919c', { r: .004 }); for (const s of [-1, 1]) { k.box(.46, .07, .012, '#a9b0bb', { z: s * .15, r: .003 }); k.box(.012, .07, .3, '#a9b0bb', { x: s * .23, r: .003 }); } k.box(.43, .014, .27, '#7a2230', { y: .012, r: .004 }); k.group({ z: -.155, y: .07, rx: -1.95 }, () => k.box(.46, .012, .3, '#a9b0bb', { z: .15, r: .004 })); for (let i = 0; i < 9; i++) k.box(.004, .003, .19, '#4d121c', { x: -.18 + i * .045, y: .026, r: 0 }); }, { x: .1, y: .755, z: 0 }); B.sign('Sent to be sharpened. M. Thrale', { w: .34, h: .085, x: .1, y: .8, z: .03, rx: -PI / 2, rz: .05, bg: '#efe5c9', fg: '#5a2f5a', edge: '#d9c9a0', size: 92, bare: 1, lit: .2 }); },
  run(F) { const D = F.set; D.door = 0; D.cover = 1; D.lampOn = (i) => [1, .7, .15][i]; } },

/* ---------- where they are ---------- */
{ at: 13.4, set: 'r8town', light: { like: 'lamplit', hemiK: 1.35, keyK: .95, hemiS: '#7a5f7c' },
  cam: [
    [0, { p: [X + 1.9, 1.75, 3.5], l: [X + .3, 1.35, -1.8], fov: 40, to: { p: [X + 1.3, 1.65, 2.4] }, ease: 'lin' }],
    [2.4, { p: [X + 1.35, 1.6, -.95], l: [X + .4, 1.38, -1.85], fov: 32, to: { p: [X + 1.2, 1.58, -1.1] }, keyK: .8 }],
    [4.0, { p: [X + 1.7, 1.35, .5], l: [X + .85, 1.17, -1.45], fov: 27, focus: 'thrale', dof: .25, keyK: 1.1 }],
  ],
  cast: { thrale: [[0, 'at', X + .95, -1.42, PI - .5], [0, 'look', [X + .5, 1.35, -1.8]], [0, 'hold', 'R', 'r8key'], [0, 'pose', 'latch'], [3.8, 'pose', 'idle'], [3.8, 'face', .45], [4.1, 'look', [X + 2.4, 1.2, 2]], [4.1, 'mood', 'smile'], [5.75, 'mood', 'fear'], [5.75, 'look', [X + 2.6, 1.1, -1.7]]] },
  say: [[4.2, 'thrale', 'There. Nobody can hurt themselves.', { d: 1.7 }]],
  music: [[.1, 'thrale', { mood: 'sly', tempo: 104, dur: 5.6 }]], sfx: [[.2, 'latch'], [1.4, 'latch'], [2.7, 'latch'], [3.2, 'door', { v: .3 }], [5.7, 'lampoff'], [6.5, 'lampon']], house: [[1, 'laugh', 1.4], [6, 'laugh', 1.2]],
  run(F, t) { const D = F.set; town(D, { hers: (i, q) => (i === 2 || i === 3 ? 1 - sstep(5.7, 5.8, q) + sstep(6.5, 6.7, q) : 1) }); D.houseOn = () => .3; D.lampOn = () => .3; } },

/* ---------- the law ---------- */
{ at: 20.4, set: 'shop', light: { like: 'lamplit', hemiK: 1.2, keyK: 1.0 },
  cam: [
    [0, { p: [1.7, 1.5, 2.9], l: [-1.7, .98, .1], fov: 38, to: { p: [1.4, 1.45, 2.7] } }],
    [1.8, { p: [-1.5, 1.2, .35], l: [-3.55, 1.13, 1.5], fov: 38, focus: 'bramble', dof: .2 }],
    [4.7, { p: [-1.3, 1.25, 3.2], l: [-2.25, 1.0, .55], fov: 33, dof: 0 }],
    [6.6, { on: 'wren', size: .66, dir: -22, keyK: 1.1 }],
    [8.8, { on: 'bramble', size: .72, dir: 112, keyK: 1.1 }],
    [11.7, { p: [-.4, 1.42, 1.9], l: [-2.6, 1.12, .75], fov: 34, focus: 'bramble', dof: .15 }],
    [13.9, { p: [0, 40.05, 1.32], l: [0, 40, 0], fov: 32, hand: .25, keyK: 0, to: { p: [.05, 40.02, 1.22] } }],
    [17.2, { on: ['wren', 'pip'], size: 1.0, dir: -14, up: .05, keyK: 1.1 }],
    [19.3, { p: [0, 40.05, 1.32], l: [0, 40, 0], fov: 32, hand: .25, keyK: 0, to: { p: [-.05, 40.02, 1.22] } }],
    [22.8, { on: 'bramble', size: .6, dir: 116, keyK: 1.1, to: { size: .54 } }],
    [28.8, { p: [-1.8, 1.55, .3], l: [-4.1, 1.75, -.75], fov: 34, dof: 0, keyK: .5 }],
    [31.0, { on: 'bramble', size: .5, dir: 122, keyK: 1.1 }],
    [33.0, { p: [0, 40.05, 1.32], l: [0, 40, 0], fov: 32, hand: .25, keyK: 0 }],
    [35.8, { on: 'bramble', size: .42, dir: 128, keyK: 1.15, to: { size: .38 } }],
    [38.6, { p: [-1.3, 1.25, 3.0], l: [-2.25, 1.0, .55], fov: 32, dof: 0 }],
    [41.6, { p: [-1.9, 1.2, -.62], l: [-2.3, .93, .75], fov: 27, focus: 'bramble', dof: .3, keyK: .9, to: { p: [-1.92, 1.18, -.4] } }],
    [43.7, { on: 'bramble', size: .55, dir: 120, keyK: 1.1 }],
  ],
  cast: {
    wren: [[0, 'at', -1.7, -.05, -.75], [0, 'pose', 'r8wrists'], [0, 'look', [-1.9, .8, .3]], [1.9, 'look', 'bramble'], [7.0, 'look', [-1.9, .8, .3]], [8.2, 'look', 'bramble'], [17.2, 'mood', 'calm'], [28.8, 'look', [-7, 4, -1]], [31, 'look', 'bramble'], [39.0, 'look', 'bramble'], [39.0, 'mood', 'smile'], [41.0, 'to', -2.0, .3, { v: .6, face: -.75 }], [41.4, 'pose', 'give'], [43.4, 'pose', 'idle'], [44.6, 'mood', 'own']],
    pip: [[0, 'at', -.95, .62, -1.1], [0, 'look', 'wren'], [1.7, 'look', 'bramble'], [1.7, 'mood', 'fear'], [6.4, 'mood', 'wary'], [17.4, 'look', 'wren'], [18.6, 'look', 'bramble'], [28.6, 'mood', 'sad'], [36, 'look', 'bramble'], [41.2, 'mood', 'open'], [43, 'mood', 'smile']],
    bramble: [[0, 'at', -5.4, 1.5, H], [1.7, 'to', -3.6, 1.45, { by: 3.0, face: 2.2 }], [1.7, 'mood', 'stern'], [2, 'look', 'wren'], [3.6, 'to', -2.72, 1.12, { by: 4.8, face: 2.38 }], [4.7, 'hold', 'R', 'r8cuffs'], [4.7, 'pose', 'holdup'], [5.0, 'pose', 'show'], [8.6, 'hold', 'R', null], [8.6, 'pose', 'idle'], [11.2, 'hold', 'L', 'notebook'], [11.2, 'pose', 'read'], [12.2, 'look', [-2.5, .95, .85]], [17.2, 'look', 'wren'], [18.2, 'look', [-2.5, .95, .85]], [25.4, 'mood', 'calm'], [28.4, 'look', 'wren'], [31.0, 'look', [-2.5, .95, .85]], [31.6, 'mood', 'wary'], [35.8, 'mood', 'sad'], [37.2, 'look', 'wren'], [38.6, 'hold', 'L', null], [38.6, 'pose', 'idle'], [38.6, 'look', [-1.6, .8, .1]], [39.6, 'look', 'wren'], [40.6, 'pose', 'r8wrists'], [41.4, 'look', [-2.5, .9, .8]], [43.7, 'look', 'wren'], [43.7, 'mood', 'own']],
    goose: [[0, 'at', -3.0, -.9, .8], [0, 'pose', 'sit'], [3, 'neck', 1, .3], [3, 'look', 'bramble'], [28.8, 'look', [-7, 4, -1]], [38, 'look', 'bramble']],
    moon: [[0, 'size', 9], [0, 'sky', -150, 60, -40], [0, 'dim', .9], [0, 'cold', .9], [0, 'mood', 'sad']],
  },
  say: [[2.6, 'bramble', 'Wren Oddie.', { d: 1.4 }], [5.0, 'bramble', 'Wrists, please.', { d: 1.4 }], [6.8, 'wren', 'In a minute. I am winding.', { d: 1.8 }], [9.0, 'bramble', 'I have to read it out first, anyway.', { d: 2.3 }],
    [12.4, 'bramble', '\u201cOne curtain. Ran.\u201d', { d: 2.0 }], [15.0, 'bramble', '\u201cOne fog. Sung to.\u201d', { d: 2.0 }], [17.5, 'pip', 'It was asleep. It only wanted...', { d: 1.6 }], [19.6, 'bramble', '\u201cOne wind. Told the truth.\u201d', { d: 1.7 }], [21.4, 'bramble', '\u201cOne sea.\u201d', { d: 1.3 }],
    [23.0, 'bramble', '\u201cPurpose.\u201d', { d: 1.1 }], [24.6, 'bramble', '\u201cA coat.\u201d', { d: 1.2 }], [26.4, 'bramble', '\u201cThe moon was cold.\u201d', { d: 2.0 }],
    [33.3, 'bramble', '\u201cConstable present throughout.\u201d', { d: 2.2 }], [36.2, 'bramble', '\u201cConstable wrote it down.\u201d', { d: 2.0 }], [39.3, 'wren', 'Wrists, please.', { d: 1.4 }], [43.9, 'bramble', 'Is there much to do?', { d: 1.2 }]],
  music: [[1.6, 'chase', { mood: 'sly', tempo: 84, dur: 5 }], [12.2, 'goose', { mood: 'sly', tempo: 80, dur: 10.4 }], [28.6, 'moon', { mood: 'sad', tempo: 54, dur: 8.6 }], [39.4, 'wren', { mood: 'tender', tempo: 72, swell: 1, dur: 6.4 }]],
  sfx: [[0, 'clock', { dur: 26 }], [1.5, 'latch'], [1.7, 'door'], [4.8, 'shopbell', { v: .5 }], [11.4, 'paper'], [19.2, 'paper'], [32.8, 'paper'], [38.8, 'thud', { v: .4 }], [41.8, 'shimmer'], [42.4, 'harp']],
  house: [[7.6, 'laugh', 1.6], [13.6, 'laugh', 1.8], [16.2, 'laugh', 1.4], [22, 'laugh', 1.4], [28, 'lean', 6], [36.8, 'sob', 2.6], [40, 'laugh', 1.6], [42, 'sob', 3]],
  add(B) {
    const P = [0, 1, 2].map(i => { const G = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .7), new THREE.MeshBasicMaterial({ map: page(i) })); m.userData.own = 1; G.add(m); G.position.set(0, 40, 0); G.rotation.set(-.12, 0, [-.03, .025, -.01][i]); B.root.add(G); return G; }); B.put(k => { k.box(1.2, .8, .03, '#5a2f2a', { y: -.4, z: -.03, r: .015 }); }, { x: 0, y: 40, z: 0, rx: -.12 }); B.put(k => k.box(6, 4, .1, '#241a20', { y: -2, r: 0 }), { x: 0, y: 40, z: -.7 });
    const TH = R8.COAT.thread, sp = B.put(k => { [-.95, -.76, -.57].forEach((x, i) => { k.cyl(.075, .075, .016, '#c9a878', { x, y: .755, z: -.42, seg: 18 }); k.cyl(.05, .05, .13, TH[i], { x, y: .77, z: -.42, seg: 18, glow: .9 }); k.cyl(.075, .075, .016, '#c9a878', { x, y: .9, z: -.42, seg: 18 }); }); }); void sp; TH.forEach((c, i) => B.lamp([-.95 + i * .19, .84, -.42], { r: 0, halo: .2, i: i === 1 ? 2.2 : 0, far: 3, c }));
    const nb = B.put(k => { k.box(.13, .02, .17, '#5a2f2a', { r: .004 }); k.box(.12, .012, .16, '#efe6cf', { y: .018, r: .002 }); }, { x: -1.12, y: .755, z: .1, ry: .4 }), cf = B.put(k => { for (const s of [-1, 1]) k.geo(new THREE.TorusGeometry(.05, .01, 7, 20), '#b9c0cc', { x: s * .06, rx: H, y: .012 }); }, { x: -1.08, y: .755, z: -.16 }), S1 = R8.skein(B), glow = B.lamp([-2.4, 1, .8], { r: 0, halo: .3, i: 2.6, far: 2.6, c: '#cfeeff', on: (t) => sstep(41.4, 42.6, t) }); void glow;
    R6.rope(B, hand('bramble', 'R'), (t) => [-.95, .84, -.42], { w: .004, c: '#dff4ff', glow: 1.6, sag: .22, wave: .01, k: (t) => sstep(42.6, 43, t) });
    return { run(F, t) { P.forEach((p, i) => { p.visible = i === (t < 18 ? 0 : t < 30 ? 1 : 2); }); nb.visible = t > 38.9; cf.visible = t > 8.6; const w = t < 41.9, id = w ? 'wren' : 'bramble'; S1.set(R2.hand(F, id, 'L'), R2.hand(F, id, 'R'), w ? (t < 41 ? .75 : 1) : lerp(.35, 1, sstep(42, 43.2, t))); } };
  },
  run(F, t) { const D = F.set; D.cover = 1; D.door = key([[0, 0], [1.6, 1, .4], [4.4, .1, 1]], t); D.lampOn = (i) => [1, .8, .1][i]; } },

/* ---------- a whistle, and windows ---------- */
{ at: 66, set: 'r8town', light: [[0, NIGHT], [6, WORK, 3]],
  cam: [
    [0, { p: [4.35, 1.4, -1.3], l: [5.75, 1.1, -3.7], fov: 34, focus: 'bramble', dof: .15, keyK: 1.15 }],
    [3.6, { p: [-1.5, 3.2, 27], l: [0, 5.2, -12], fov: 42, hand: .1, to: { p: [-1.5, 3.8, 25] }, ease: 'lin' }],
    [6.6, { p: [6.5, 1.95, -5.0], l: [2.6, .95, -.9], fov: 44, dof: 0, keyK: 1.1 }],
    [8.8, { p: [4.0, 1.15, -3.3], l: [1.2, 1.02, -1.0], fov: 36, focus: 'baker', dof: .25, keyK: 1.15 }],
    [10.2, { on: 'bramble', size: .74, dir: -42, keyK: 1.15 }],
    [12.0, { on: 'keeper', size: .8, dir: 128, keyK: 1.15 }],
    [13.8, { on: 'wren', size: .62, dir: -36, keyK: 1.15 }],
  ],
  cast: {
    bramble: [[0, 'at', 5.7, -3.75, -.55], [0, 'pose', 'r8wrists'], [0, 'look', 'pip'], [1.9, 'look', [3, 1.5, 4]], [2.4, 'mood', 'blow', 1.2], [6.6, 'look', 'baker'], [9.4, 'look', 'baker'], [11.8, 'look', 'wren']],
    pip: [[0, 'at', 6.45, -3.35, -1.9], [0, 'look', 'bramble'], [.9, 'pose', 'reach'], [2.3, 'pose', 'handcover'], [6.6, 'at', 6.9, -3.0, -1.2], [6.6, 'pose', 'idle'], [6.6, 'look', 'baker'], [12.2, 'look', 'keeper'], [13.8, 'look', 'wren']],
    wren: [[0, 'at', 7.35, -4.1, -.6], [0, 'look', 'bramble'], [6.6, 'at', 5.0, -3.9, -.6], [6.6, 'look', 'baker'], [12, 'look', 'keeper'], [14.1, 'mood', 'smile']],
    baker: [[0, 'at', 2.1, -1.55, 2.0], [0, 'look', 'bramble'], [6.6, 'mood', 'sleepy'], [8.6, 'mood', 'open'], [12, 'look', 'keeper']], keeper: [[0, 'at', 3.4, -.75, 2.4], [0, 'look', 'bramble'], [12.0, 'pose', 'shrug'], [13.6, 'pose', 'idle'], [13.8, 'look', 'wren']],
    twin1: [[0, 'at', 1.25, -.7, 1.9], [0, 'look', 'bramble']], twin2: [[0, 'at', .75, -1.3, 1.9], [0, 'look', 'bramble'], [6.6, 'do', 'stretch', 1.8]],
    choir1: [[0, 'at', 3.7, -1.9, 2.4], [0, 'look', 'bramble'], [6.8, 'do', 'stretch', 1.6]], choir2: [[0, 'at', .2, -1.9, 1.8], [0, 'look', 'bramble']], choir3: [[0, 'at', 1.3, -2.6, 1.7], [0, 'look', 'bramble']], choir4: [[0, 'at', -.5, -1.0, 1.8], [0, 'look', 'bramble'], [6.6, 'mood', 'sleepy']], choir5: [[0, 'at', 2.75, -2.5, 1.9], [0, 'look', 'bramble']], choir6: [[0, 'at', 2.6, -.4, 2.2], [0, 'look', 'bramble']],
    goose: [[0, 'at', 4.6, -3.3, 1.1], [0, 'look', 'bramble'], [3, 'honk', .6], [6.6, 'at', 4.3, -2.4, 2.4], [12.6, 'look', 'lens']],
  },
  say: [[.25, 'bramble', 'My whistle. Top pocket.', { d: 1.6 }], [6.9, 'bramble', 'Everybody. The moon is cold.', { d: 1.8 }], [9.0, 'baker', 'How cold?', { d: 1.0 }], [10.4, 'bramble', 'Cold enough to ask.', { d: 1.5 }], [12.2, 'keeper', 'There is not a needle in the town.', { d: 1.5 }], [14.0, 'wren', 'What is a needle?', { d: 1.3 }]],
  music: [[3.6, 'r8sew', { mood: 'soft', tempo: 100, swell: .6, dur: 5.4 }]], sfx: [[2.4, 'whistle'], [3.1, 'honk'], [3.6, 'r8pop'], [3.9, 'r8pop'], [4.2, 'r8pop'], [4.5, 'r8pop'], [4.8, 'r8pop'], [5.1, 'r8pop'], [5.4, 'r8pop'], [5.7, 'r8pop'], [6.6, 'crowd', { dur: .8 }], [15, 'stitch', { n: 1 }]], house: [[1, 'laugh', 1.2], [9.8, 'laugh', 1.2], [11, 'sob', 1.4]],
  add(B) { const S1 = R8.skein(B), caps = R8.caps(B, ['choir1', 'choir2', 'choir3', 'choir4', 'choir5', 'choir6']), wh = B.put(k => { k.cyl(.016, .016, .05, '#d9a441', { rx: H, y: .115, z: .13, seg: 9, tex: 7 }); k.cyl(.02, .02, .022, '#d9a441', { x: -.011, y: .108, z: .172, rz: H, seg: 12, tex: 7 }); }); return { run(F, t) { caps(F); S1.set(R2.hand(F, 'bramble', 'L'), R2.hand(F, 'bramble', 'R'), 1); wh.visible = t > 1.75 && t < 6.5; const q = F.one('bramble'); q.a.J.head.updateWorldMatrix(true, false); wh.matrixAutoUpdate = false; wh.matrix.copy(q.a.J.head.matrixWorld); } }; },
  run(F, t) { const D = F.set, on = (i) => 3.6 + [4, 1, 6, 3, 0, 0, 2, 7, 5, 6][i] * .3; town(D, { bulbs: 0 }); D.houseOn = (i, q) => (i === 5 ? 1.1 : i < 10 ? .05 + sstep(on(i), on(i) + .1, q) : i === 20 ? .05 + .95 * sstep(5.7, 5.9, q) : sstep(6, 6.1, q)); D.lampOn = (i) => (i === 99 ? .2 + .8 * sstep(5.4, 5.6, t) : .85); } },

/* ---------- the song: something to sew with, something to sew ---------- */
{ at: 81.6, set: 'r8town', light: WORK,
  cam: [
    [0, { p: [-5.9, 1.2, -1.05], l: [-7.35, 1.02, -2.5], fov: 27, focus: 'keeper', dof: .3 }],
    [1.2, { p: [-3.55, 1.4, -1.75], l: [-4.5, 1.2, -3.2], fov: 28, focus: 'choir3', dof: .3 }],
    [2.4, { p: ['clock', 1.6, .1, 5.2], l: ['clock', .1, -.2, 0], fov: 28, dof: 0, keyK: 1.4 }],
    [4.8, { p: [2.4, 1.9, 1.9], l: [-.9, 1.25, -4], fov: 40, dof: 0, to: { p: [1.6, 1.7, 1.2] }, ease: 'lin' }],
    [7.2, { p: [-10.2, 1.0, .4], l: [-11.9, 2.55, -5], fov: 48, dof: 0 }],
    [9.6, { p: [-6.4, -.1, 8.6], l: [-9.3, .4, 4.4], fov: 40, dof: 0, keyK: 1.2 }],
    [12.0, { p: [-12.4, .95, 2.2], l: [-10.0, .65, -1.4], fov: 40, dof: 0, to: { l: [-8.6, .65, -1.6] } }],
    [14.4, { p: [-4.5, 1.35, .35], l: [-5.5, .9, -2.4], fov: 34, dof: .1, focus: 'baker' }],
    [16.8, { p: [4.1, 1.0, 1.7], l: [4.4, .7, -2.5], fov: 34, dof: 0 }],
  ],
  cast: {
    keeper: [[0, 'sit', -7.4, -2.6, .47, .7, 'notes'], [0, 'hold', 'R', 'r8bone'], [0, 'look', [-7.3, 1.05, -2.2]], [.6, 'mood', 'smile'], [9.4, 'stand', -9.0, 5.0, .8], [9.4, 'hold', 'R', null], [9.4, 'look', [-9.3, 2.6, 4.4]], [9.6, 'pose', 'lookup'], [10.75, 'off']],
    choir3: [[0, 'at', -4.5, -3.2, .5], [0, 'hold', 'R', 'r8pin'], [0, 'pose', 'notes'], [0, 'look', [-4.4, 1.25, -2.8]], [2.4, 'at', -.1, -4.45, 0], [2.4, 'up', .3], [2.4, 'hold', 'R', null], [2.4, 'pose', 'r8sway'], [2.4, 'look', null]],
    choir1: [[0, 'at', -1.8, -4.45, 0], [0, 'up', .3], [0, 'pose', 'r8sway']], choir2: [[0, 'at', -.95, -4.45, 0], [0, 'up', .3], [0, 'pose', 'r8sway']], choir4: [[0, 'at', -1.4, -5.1, 0], [0, 'up', .6], [0, 'pose', 'r8sway']], choir5: [[0, 'at', -.55, -5.1, 0], [0, 'up', .6], [0, 'pose', 'r8sway']], choir6: [[0, 'at', .25, -5.1, 0], [0, 'up', .6], [0, 'pose', 'r8sway']],
    goose: [[0, 'at', -4.2, -32.2, -.7], [0, 'neck', 1], [2.7, 'peck', .5], [3.3, 'peck', .5], [3.6, 'beak', 'r8beakhand'], [3.9, 'look', 'lens'], [4.8, 'at', -2.4, -.8, 2.4], [4.8, 'beak', null], [9.6, 'at', -8.2, 4.9, -1.2], [10.9, 'look', 'lens'], [12, 'at', -11.8, -.6, 1.8], [12, 'to', -7, -1.9, { by: 14.6 }], [14.4, 'at', 5.9, -1.7, -2.2], [16.8, 'look', [4.4, .7, -2.5]]],
    wren: [[0, 'at', 1.6, -3.5, -1], [0, 'look', 'choir1'], [0, 'pose', 'chairmend'], [4.8, 'pose', 'beckon'], [14.4, 'at', 5.75, -2.7, -1.2], [14.4, 'look', [4.4, .7, -2.5]], [14.4, 'pose', 'armscrossed']],
    bramble: [[0, 'at', 2.7, -2.7, -.9], [0, 'pose', 'r8wrists'], [0, 'look', 'choir1']],
    twin1: [[0, 'at', -.2, -1.2, PI], [0, 'look', 'choir1'], [11.8, 'at', -9.4, -1.7, H], [12, 'to', -4.6, -1.9, { by: 14.4 }], [11.8, 'pose', 'holdup'], [11.8, 'mood', 'laugh']], twin2: [[0, 'at', .5, -1.1, PI], [0, 'look', 'choir1'], [11.8, 'at', -13.6, -1.2, H], [12, 'to', -8.8, -1.7, { by: 14.4 }], [11.8, 'pose', 'holdup'], [11.8, 'mood', 'laugh']],
    baker: [[0, 'at', -2.9, -1.4, 2.8], [0, 'look', 'choir1'], [14.2, 'at', -5.5, -3.0, .1], [14.4, 'pose', 'ready'], [14.4, 'look', [-5.5, .8, -2.3]], [15.0, 'pose', 'tugpull'], [15.6, 'pose', 'openarms'], [15.6, 'mood', 'laugh'], [16.2, 'mood', 'surprised']],
    pip: [[0, 'at', 1.3, -1.4, 3.4], [0, 'look', 'choir1'], [14.4, 'at', 4.35, -2.0, 0], [14.4, 'look', 'lens'], [14.4, 'pose', 'openarms'], [17.3, 'off'], [18.0, 'on'], [18.0, 'up', .28], [18.0, 'pose', 'idle'], [18.0, 'mood', 'open'], [18.5, 'look', 'wren']],
  },
  say: [line(0, 'Over and under and pull it through,'), line(4.8, 'a stitch for me and a stitch for you,'), line(9.6, 'the moon has a cold and it wants a coat'), line(14.4, 'with something warm about the throat.')],
  music: [[0, 'r8sew', { mood: 'choir', tempo: 100, dur: 19.6 }]],
  sfx: [[0, 'r8beat', { dur: 19.2, k: 1 }], [3.0, 'twang'], [3.6, 'twang'], [3.9, 'honk', { soft: 1 }], [7.2, 'cloth'], [7.8, 'cloth'], [8.4, 'cloth'], [9.0, 'cloth'], [10.2, 'gust', { dur: 1 }], [10.8, 'thud', { v: .5 }], [12.2, 'patter'], [13.2, 'patter'], [15.0, 'cloth'], [16.2, 'thud', { v: .4 }], [16.8, 'cloth'], [17.4, 'cloth'], [18.0, 'r8pop']],
  house: [[.6, 'laugh', 1.4], [3.7, 'laugh', 1.8], [10.8, 'laugh', 2.4], [15.2, 'clap', 1.0], [16.3, 'laugh', 2.2]],
  add(B, D) {
    const caps = R8.caps(B, ['choir1', 'choir2', 'choir3', 'choir4', 'choir5', 'choir6']), S1 = R8.skein(B), q = R6.cloth, dr = [];
    /* curtains, out of their windows, one to a beat */ [[-14.75, 2.35, -4.78, 'curtain', 7.2], [-13.0, 2.35, -4.78, 'curtain', 7.5], [-10.4, 2.35, -4.78, 'gingham', 7.8], [-8.8, 2.35, -4.78, 'blueg', 8.1], [-14.75, .75, -4.7, 'dots', 8.4], [-13.0, 3.4, -4.5, 'ticking', 8.7], [-10.4, 3.4, -4.6, 'ochre', 9.0]].forEach(([x, y, z, kind, t0], i) => { const m = R8.spread(B, (u, v, t) => { const f = Math.max(0, t - t0), dy = Math.max(-(y - .12 - (1 - v) * .1), -2.6 * f * f - .2 * f), g = f > 0 ? 1 : 0; return [x + (u - .5) * (.72 + .3 * g * Math.sin(f * 6)), Math.max(.06 + .02 * i, y + .95 * (1 - v) + dy + g * .1 * Math.sin(u * 5 + f * 9)), z + g * (Math.min(f, .9) * (.6 + .4 * v)) + .05 * Math.sin(u * 14) + g * .14 * Math.sin(v * 5 + f * 8)]; }, { nu: 12, nv: 8, kind }); dr.push(m); });
    /* a sail comes down, and whoever was under it goes on standing there */ const SX = -9.4, SZ = 4.55, by = FILM.bed(SX, SZ), sail = R8.spread(B, (u, v, t) => { const e = sstep(10.0, 10.8, t), w = .12 + v * 1.5, y = lerp(by + 3.05 - v * 2.0, by + 1.5 - v * 1.35, e); return [SX + (u - .5) * w * (1 - e * .3) + .35 * e, y + .1 * Math.sin(u * 6 + t * 5) * e * (1 - e) * 4, SZ + .1 + .5 * e + (1 - e) * .1 * Math.sin(u * 4 + t * 3) + (u - .5) * .3]; }, { nu: 14, nv: 14, kind: 'sail' }), G = new THREE.Group(); B.root.add(G); const gh = R8.spread(B, (u, v, t) => { const a = u * TAU, r = (v < .14 ? Math.sqrt(v / .14) * .16 : lerp(.16, .38, (v - .14) / .86)) * (1 + .13 * v * Math.sin(a * 6 + 1) + .05 * Math.sin(a * 3 + t * 5) * v), y = 1.36 - (v < .14 ? v * .5 : .07 + (v - .14) * 1.42); return [Math.sin(a) * r * (1 + .5 * sstep(.2, .45, v) * (1 - sstep(.45, .8, v))), Math.max(.02, y), Math.cos(a) * r]; }, { nu: 48, nv: 18, kind: 'sail', w: 2 }); G.add(gh);
    R8.flags(B, (t, F) => { const p = R2.hand(F, 'twin2', 'R'); return p; }, (t, F) => R2.hand(F, 'twin1', 'R'), { n: 9, w: .36, sag: .22 }).forEach(([m]) => dr.push(m)); const fl = dr.slice(7);
    /* the baker's tablecloth */ const T0 = [-5.5, 0, -2.3]; B.k.group({ x: T0[0], z: T0[2] }, (k) => { k.cyl(.46, .46, .05, '#a3805c', { y: .62, seg: 24 }); k.tube([[0, 0, 0], [0, .63, 0]], .045, '#6d4e37', { seg: 8 }); k.cyl(.26, .28, .04, '#6d4e37', { seg: 18 }); }); const loaves = [[-.2, -.1], [.16, -.18], [.02, .16], [-.02, -.06], [.22, .12]].map(([x, z], i) => { const m = B.put(k => { k.lump(.13, i % 2 ? '#d9964c' : '#cc8a40', { sy: .7, sx: i === 2 ? 1.6 : 1, det: 2, lump: .06, top: '#e8b26a' }); }, { x: T0[0] + x, y: .77, z: T0[2] + z }); m.o = [x, z, i]; return m; });
    const tc = R8.spread(B, (u, v, t) => { const a = u * TAU, e = sstep(15.0, 15.25, t), r = v < .6 ? v / .6 * .48 : .48 + (v - .6) * .16, y = .69 - (v < .6 ? 0 : (v - .6) * .75) + (v > .6 ? .02 * Math.sin(a * 7) : 0); const x = Math.sin(a) * r, z = Math.cos(a) * r; return [T0[0] + lerp(x, .1 + x * .4, e), lerp(y, .75 + z * .8 - v * .1, e), T0[2] + lerp(z, -.42 + x * .1 + z * .2, e)]; }, { nu: 36, nv: 12, kind: 'gingham', w: 3 });
    return { run(F, t) { caps(F); S1.set(R2.hand(F, 'bramble', 'L'), R2.hand(F, 'bramble', 'R'), 1); dr.slice(0, 7).forEach(m => { m.visible = t > 6 && t < 9.7; if (m.visible) m.move(t); }); fl.forEach(m => { m.visible = t > 11.9 && t < 14.5; }); sail.visible = t > 9.3 && t < 10.8; if (sail.visible) sail.move(t); G.visible = t >= 10.8 && t < 14.4; if (G.visible) { gh.move(t); const w = Math.max(0, t - 11.2); G.position.set(-9.0 + w * .25, by - .05 + Math.abs(Math.sin(w * 5)) * .04, 5.0 - w * .1); G.rotation.set(0, w * .8, Math.sin(w * 5) * .06); if (t > 12) { G.position.set(-10.6 + (t - 12) * .5, 0 + Math.abs(Math.sin(w * 5)) * .04, -3.3); G.rotation.y = 1; } } tc.visible = t > 13; if (tc.visible) tc.move(t); for (const m of loaves) { const [x, z, i] = m.o, f = Math.max(0, t - 16.1 - i * .05), y = Math.max(.1, .77 + .05 * Math.sin(Math.min(PI, Math.max(0, (t - 15) * 9))) - 5 * f * f); m.position.set(T0[0] + x + f * x * 3, y, T0[2] + z + f * .9); m.rotation.z = f * 3 * (i % 2 ? 1 : -1); } const g = F.one('goose'); if (t < 4.8) g.a.root.position.y = D.clock[1] - .74; } };
  },
  run(F, t) { const D = F.set; town(D, { table: 1, bulbs: .3 + .7 * sstep(4.8, 7, t), hand: t < 3.6 ? -.5 - .22 * sstep(2.9, 3.0, t) - .5 * sstep(3.3, 3.5, t) : null, heap: t < 14.4 ? .55 : .55 + .15 * sstep(16.8, 17.0, t) + .35 * sstep(17.4, 17.55, t) }); D.houseOn = () => 1; D.lampOn = (i) => 1; } },

/* ---------- the sleeve goes on ---------- */
{ at: 100.8, set: 'r8town', light: WORK,
  cam: [
    [0, { p: [4.7, .95, 1.25], l: [4.7, .62, -1.6], fov: 34, dof: 0 }],
    [2.4, { p: [-3.4, 1.35, -.5], l: [-2.6, .98, -3.3], fov: 32, dof: .12, focus: [-1.4, 1, -3.3], to: { p: [1.2, 1.35, -.5], l: [1.0, .98, -3.3] }, ease: 'lin' }],
    [4.8, { p: [-1.15, 1.2, -1.75], l: [-1.2, 1.0, -3.35], fov: 34, focus: 'baker', dof: .3 }],
    [7.2, { p: [2.9, 1.3, .9], l: [2.75, .92, -1.7], fov: 33, focus: 'bramble', dof: .2 }],
    [9.6, { p: [3.0, 1.7, 1.6], l: [4.6, .35, -1.7], fov: 38, dof: 0, to: { p: [10.2, 1.5, 1.4], l: [11.6, .4, -2.6] }, ease: 'lin' }],
    [14.4, { p: [24.4, 4.6, 7.5], l: [16.8, .1, -.9], fov: 42, dof: 0, to: { p: [21, 6.2, 11.5], l: [15.4, -.4, .8] }, ease: 'lin' }],
  ],
  cast: {
    choir1: [[0, 'at', -1.8, -4.45, 0], [0, 'up', .3], [0, 'pose', 'r8sway']], choir3: [[0, 'at', -.9, -4.45, 0], [0, 'up', .3], [0, 'pose', 'r8sway']], choir5: [[0, 'at', 0, -4.45, 0], [0, 'up', .3], [0, 'pose', 'r8sway']],
    keeper: [[0, 'sit', -2.6, -3.42, .43, 0, 'r8sew'], [0, 'hold', 'R', 'r8bone'], [0, 'look', [-2.6, .8, -2.7]]], choir2: [[0, 'sit', -1.7, -3.42, .43, 0, 'r8sew'], [0, 'hold', 'R', 'r8knit'], [0, 'look', [-1.7, .8, -2.7]], [4.8, 'look', 'baker'], [5.4, 'mood', 'wary'], [6.6, 'look', [-1.7, .8, -2.7]]], baker: [[0, 'sit', -.75, -3.42, .43, 0, 'r8sew'], [0, 'hold', 'R', 'needle'], [0, 'look', [-.75, .8, -2.7]], [4.8, 'look', [-1.2, .8, -2.6]], [5.5, 'look', 'choir2'], [5.5, 'mood', 'sad'], [6.6, 'look', [-.75, .8, -2.7]]], choir4: [[0, 'sit', .2, -3.42, .43, 0, 'r8sew'], [0, 'hold', 'R', 'r8pin'], [0, 'look', [.2, .8, -2.7]]], choir6: [[0, 'sit', 1.15, -3.42, .43, 0, 'r8sew'], [0, 'hold', 'R', 'r8knit'], [0, 'look', [1.15, .8, -2.7]]],
    wren: [[0, 'at', -3.6, -2.3, 1.2], [0, 'look', [-2.6, .8, -2.7]], [0, 'pose', 'armscrossed'], [7, 'off']],
    bramble: [[0, 'at', 2.75, -1.75, 0], [0, 'pose', 'r8wrists']].concat([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [7.2 + i * .3, 'face', i * H * .86]), [[7.2, 'mood', 'own'], [9.4, 'mood', 'proud'], [10, 'off']]),
    pip: [[0, 'at', 6.3, -2.2, -1.2], [0, 'look', 'goose'], [7.0, 'at', 3.9, -1.7, -1.4], [7.0, 'look', 'bramble'], [7.0, 'mood', 'open'], [9.5, 'off']],
    twin1: [[0, 'at', 3.55, -1.6, H], [0, 'look', 'goose'], [0, 'pose', 'reach'], [9.4, 'at', 2.6, -1.0, H], [9.4, 'pose', 'r8stand'], [9.6, 'to', 26, -1, { by: 19.4 }]], twin2: [[0, 'at', 5.85, -1.6, -H], [0, 'look', 'goose'], [0, 'pose', 'reach'], [9.4, 'at', 2.6, -2.2, H], [9.4, 'pose', 'r8stand'], [9.6, 'to', 26, -2.2, { by: 19.4 }]],
    goose: [[0, 'at', 4.2, -1.25, 2.9], [0, 'neck', .7], [0, 'to', 5.2, -1.25, { by: 2.5, back: 2.9 }], [0, 'peck', .5], [.6, 'peck', .5], [1.2, 'peck', .5], [1.8, 'peck', .5], [9.0, 'at', 14.6, .4, -.6], [9.6, 'at', 9.4, -1.4, -1.5], [12.4, 'to', 10.6, -1.3, { v: .9 }], [14.4, 'at', 14.95, -1.72, 1.5], [14.4, 'neck', 1], [14.6, 'look', 'twin1']],
  },
  say: [line(0, 'The night is long and the thread is fine,'), line(4.8, 'that was my curtain, and that one\u2019s mine,'), line(9.6, 'the sleeve goes on, and the sleeve goes on,'), line(14.4, 'and on, and on, and on, and on.')],
  music: [[0, 'r8sew', { mood: 'choir', tempo: 100, swell: .4, dur: 19.6 }]],
  sfx: [[0, 'r8beat', { dur: 19.2, k: 3 }], [0, 'scissors'], [.6, 'scissors'], [1.2, 'scissors'], [1.8, 'scissors'], [2.4, 'stitch', { n: 9 }], [7.2, 'gust', { dur: 2, vol: .4 }], [9.6, 'patter'], [12, 'patter'], [14.8, 'patter'], [17, 'patter']],
  house: [[1, 'laugh', 1.6], [5.6, 'laugh', 1.4], [8, 'laugh', 1.6], [15.6, 'laugh', 3]],
  add(B, D) {
    const caps = R8.caps(B, ['choir1', 'choir2', 'choir3', 'choir4', 'choir5', 'choir6']), S1 = R8.skein(B), sew = ['keeper', 'choir2', 'baker', 'choir4', 'choir6'], TH = R8.COAT.thread; sew.forEach((id, i) => R6.rope(B, hand(id, 'R'), () => [[-2.6, -1.7, -.75, .2, 1.15][i] + .05, .8, -2.98], { w: .0045, c: TH[i % 3], glow: 1.7, sag: .02, wave: .004, n: 12, k: (t) => (t < 9.6 ? 1 : 0) }));
    R6.rope(B, hand('bramble', 'R'), () => [1.3, .82, -2.75], { w: .0055, c: '#dff4ff', glow: 1.8, sag: .12, wave: .02, k: (t) => (t > 2.4 && t < 9.6 ? 1 : 0) });
    const sheet = R8.spread(B, (u, v, t) => { const s = 3.75 + u * 1.9, gx = 4.2 + clamp(t / 2.4, 0, 1) * 1.0, cut = s < gx ? .16 * sstep(0, .35, gx - s) : 0, z = -1.62 + (v - .5) * .9 * (.75 + .25 * Math.cos((u - .5) * 3)) + (v > .5 ? cut : -cut) * .6; return [s, .62 - .1 * Math.sin(u * PI) - cut * .8 + .02 * Math.sin(s * 9 + t * 4), z]; }, { nu: 40, nv: 15, w: 1.2, h: .6, oy: .13 });
    return { run(F, t) { caps(F); S1.set(R2.hand(F, 'bramble', 'L'), R2.hand(F, 'bramble', 'R'), t < 9.8 ? lerp(1, .6, t / 9.6) : 0); sheet.visible = t < 2.5; if (sheet.visible) sheet.move(t);
      if (t > 9.5 && D.slEnd) { const e = D.slEnd, p = D.slWas || e, dx = e[0] - p[0], dz = e[2] - p[2], l = Math.hypot(dx, dz); for (const [id, s] of [['twin1', 1], ['twin2', -1]]) { const q = F.one(id); if (!q) continue; const n = D.dir8 || [1, 0]; q.a.root.position.set(e[0] + n[0] * .12 - n[1] * s * .52, (e[2] > .3 ? FILM.bed(e[0], e[2]) : 0) + 0, e[2] + n[1] * .12 + n[0] * s * .52); q.a.root.rotation.y = Math.atan2(n[0], n[1]) - s * -.9; } if (l > 1e-4) D.dir8 = [dx / l, dz / l]; D.slWas = e; } } };
  },
  run(F, t) { const D = F.set; town(D, { table: 1, bulbs: 1, heap: .8, hand: null, long: t < 9.6 ? 0 : lerp(.05, .99, clamp((t - 9.6) / 9.6, 0, 1)) }); D.houseOn = () => 1; D.lampOn = () => 1; if (t > 9.6) { const a = D.sl.set(D.slP, { upto: Math.max(.03, D.long - .012) }); D.slWas = a; const b = D.sl.set(D.slP, { upto: D.long }); D.slEnd = b; } } },

/* ---------- the small hours: how long is an arm ---------- */
{ at: 120, set: 'shop', light: { like: 'lamplit', hemiK: 1.2, keyK: 1.0 },
  cam: [
    [0, { p: [1.6, 1.55, 2.8], l: [-1.7, .75, .6], fov: 38, dof: 0, to: { p: [1.4, 1.5, 2.6] } }],
    [2.2, { on: 'wren', size: .7, dir: -28, keyK: 1.1 }],
    [3.7, { p: [-1.35, 1.0, -.2], l: [-2.4, .72, 1.25], fov: 36, dof: .1, keyK: 1.1 }],
    [6.0, { p: [2.0, 1.25, 2.3], l: [.95, .88, .55], fov: 32, focus: 'pip', dof: .2, keyK: 1.0, to: { p: [1.8, 1.2, 2.1] } }],
  ],
  cast: {
    wren: [[0, 'at', -1.45, .1, -.6], [0, 'pose', 'armscrossed'], [0, 'look', [-2.6, .5, 1.4]], [2.3, 'look', 'twin1'], [5.7, 'at', .45, 1.05, 1.9], [5.7, 'look', 'pip'], [5.7, 'pose', 'give'], [5.7, 'mood', 'smile'], [7.4, 'pose', 'idle']],
    twin1: [[0, 'at', -4.5, 1.2, H], [0, 'to', -2.7, .95, { by: 2.6, face: 2.0 }], [0, 'pose', 'r8stand'], [2.8, 'pose', 'idle'], [2.8, 'look', 'wren']], twin2: [[0, 'at', -4.5, 1.9, H], [0, 'to', -2.45, 1.85, { by: 2.6, face: 2.6 }], [0, 'pose', 'r8stand'], [2.8, 'pose', 'idle'], [2.8, 'look', 'wren'], [4.9, 'mood', 'smile']],
    pip: [[0, 'sit', 1.0, .75, .56, PI + .5, 'r8doze'], [0, 'mood', 'shut']],
    goose: [[0, 'at', -3.1, -.7, .8], [0, 'pose', 'sit'], [1, 'look', 'twin1'], [2, 'neck', 1]],
  },
  say: [[2.4, 'wren', 'That is a very long arm.', { d: 1.4 }], [3.9, 'twin1', 'The song did not stop.', { d: 1.1 }], [5.05, 'twin2', 'It was not us.', { d: .9 }]],
  music: [[0, 'r8sew', { mood: 'sly', tempo: 100, dur: 5.4, vol: .7 }], [5.8, 'lullaby', { mood: 'soft', tempo: 60, dur: 3.0 }]], sfx: [[0, 'latch'], [.2, 'patter'], [6.2, 'cloth'], [0, 'clock', { dur: 8.4 }]], house: [[2.8, 'laugh', 1], [5.3, 'laugh', 1]],
  add(B) { const s = R8.sleeve(B, { r: .3, r1: .27, flat: .55 }), rug = R8.spread(B, (u, v) => { const a = (u - .5) * 3.6 + PI + .5 + PI, r = .13 + v * .2; return [1.0 + Math.sin(a) * r * 1.1, .98 - v * .62 - .05 * Math.cos((u - .5) * 3), .75 + Math.cos(a) * r * 1.05]; }, { nu: 26, nv: 12, w: .7, h: .45 }); return { run(F, t) { const e = sstep(-.6, 2.6, t); s.set([[-9, .2, 1.4], [-6, .2, 1.6], [-4.4, .18, 1.55], [-3.4, .2, 1.35], [-2.6, .42, 1.4], [-2.2, .62, 1.4]], { upto: lerp(.62, .97, e) }); rug.visible = t > 5.9; } }; },
  run(F, t) { const D = F.set; D.door = 1; D.cover = 1; D.lampOn = (i) => [.95, .8, .6][i]; } },

/* ---------- the small hours: who is awake ---------- */
{ at: 128.4, set: 'r8town', light: [[0, { like: 'lamplit', hemiK: 1.2, keyK: .95, hemiS: '#7a5f7c' }], [4.19, { like: 'lamplit', hemiK: 1.2, keyK: .95, hemiS: '#7a5f7c' }], [4.2, WORK]],
  cam: [
    [0, { p: [X + 1.9, 1.35, 1.9], l: [X + .35, 1.05, -1.5], fov: 38, dof: 0, to: { p: [X + 1.6, 1.3, 1.5] }, ease: 'lin' }],
    [2.4, { p: [X - 1.6, 1.45, .55], l: [X - 2.75, 1.2, -.35], fov: 32, focus: 'thrale', dof: .2, keyK: 1.1 }],
    [4.2, { p: [-3.3, 1.3, -1.1], l: [-1.0, .9, -3.3], fov: 36, dof: 0, keyK: 1.1, to: { p: [-2.7, 1.3, -1.0], l: [-.4, .9, -3.3] }, ease: 'lin' }],
    [6.6, { on: 'bramble', size: 1.1, dir: 14, dof: .3, keyK: 1.1 }],
    [8.4, { p: [1.7, .72, -.35], l: [.9, .6, -1.5], fov: 34, focus: 'goose', dof: .3, keyK: 1.2 }],
    [9.6, { p: [.6, 1.35, -.6], l: [-.8, 1.0, -3.3], fov: 44, dof: 0, keyK: 1.1 }],
  ],
  cast: {
    thrale: [[0, 'sit', X + .2, -.62, .46, .3, 'sit'], [0, 'look', [X - 3.3, 1.5, -.2]], [0, 'mood', 'wary'], [1.8, 'look', [X + 2.4, 1.1, -1.6]], [2.3, 'stand', X - 2.35, -.35, -H], [2.3, 'look', [X - 8, 1.0, -.6]], [2.3, 'hold', 'R', 'lantern'], [2.3, 'pose', 'lantern'], [2.3, 'mood', 'sad']],
    keeper: [[0, 'sit', -2.6, -3.42, .43, 0, 'r8doze'], [0, 'hold', 'R', 'r8bone'], [0, 'mood', 'shut'], [9.3, 'mood', 'surprised'], [9.3, 'pose', 'vnseatgasp']], choir2: [[0, 'sit', -1.7, -3.42, .43, 0, 'r8doze'], [0, 'mood', 'shut'], [9.35, 'mood', 'surprised'], [9.35, 'pose', 'vnseatgasp']], baker: [[0, 'sit', -.75, -3.42, .43, 0, 'r8doze'], [0, 'mood', 'shut'], [9.3, 'mood', 'surprised'], [9.3, 'pose', 'vnseatgasp']], choir4: [[0, 'sit', .2, -3.42, .43, 0, 'r8doze'], [0, 'mood', 'shut'], [9.4, 'mood', 'surprised'], [9.4, 'pose', 'vnseatgasp']], choir6: [[0, 'sit', 1.15, -3.42, .43, 0, 'r8doze'], [0, 'mood', 'shut'], [9.35, 'mood', 'surprised'], [9.35, 'pose', 'vnseatgasp']],
    bramble: [[0, 'at', 2.75, -1.75, .2], [0, 'pose', 'r8wrists'], [0, 'mood', 'shut'], [0, 'look', [2.8, .75, -.9]], [9.3, 'mood', 'surprised'], [9.3, 'look', 'goose']],
    goose: [[0, 'at', .9, -1.5, .7], [0, 'look', [-1, .9, -3.3]], [8.5, 'look', 'lens'], [8.7, 'neck', 1, .3], [9.2, 'honk', .6], [9.9, 'look', [-1, .9, -3.3]]],
  },
  music: [[0, 'r8sew', { mood: 'whistle', tempo: 75, dur: 8.6, vol: .7 }]], sfx: [[1.7, 'lampoff'], [4.4, 'snore', { v: .5 }], [6.8, 'snore', { v: .6 }], [9.2, 'honk'], [9.7, 'gasp']], house: [[.6, 'lean', 3], [5, 'laugh', 1.4], [9.4, 'laugh', 2]],
  add(B) { const S1 = R8.skein(B), caps = R8.caps(B, ['choir2', 'choir4', 'choir6']); R6.rope(B, hand('bramble', 'R'), () => [1.3, .82, -2.75], { w: .0055, c: '#dff4ff', glow: 1.8, sag: .3, wave: .003 }); return { run(F) { caps(F); S1.set(R2.hand(F, 'bramble', 'L'), R2.hand(F, 'bramble', 'R'), .45); } }; },
  run(F, t) { const D = F.set; town(D, { table: 1, bulbs: 1, heap: .8, hand: null, hers: (i, q) => (i === 2 || i === 3 ? 1 - sstep(1.7, 1.8, q) : i > 4 ? .5 : .8) }); D.houseOn = () => .6; D.lampOn = () => .8; } },

/* ---------- all of it ---------- */
{ at: 139.2, set: 'r8town', light: Object.assign({}, WORK, { hemiK: 1.75 }),
  cam: [
    [0, { p: [2.2, 15.5, 22.5], l: [2.2, -1.2, 7.4], fov: 42, dof: 0, hand: .15, shade: 16, to: { p: [2.2, 13.5, 20.5] }, ease: 'lin' }],
    [4.8, { p: [-1.6, .2, 17.6], l: [-.8, -1.35, 13.8], fov: 38, dof: 0, keyK: 1.3 }],
    [7.2, { on: 'bramble', size: .9, dir: 8, keyK: 1.25, dof: .3 }],
    [9.6, { p: [.2, .1, 5.6], l: [2.75, -1.45, 5.7], fov: 38, dof: 0, keyK: 1.3, to: { p: [.2, -.5, 12.4], l: [2.75, -1.95, 11.6] }, over: 3.0, ease: 'lin' }],
    [13.2, { p: [2.4, 1.1, 19.5], l: [2.4, .4, 2], fov: 42, dof: 0, keyK: 1.4 }],
  ],
  cast: (() => { const C = {}, put = (id, x, z, f, prop) => { C[id] = [[0, 'at', x, z, f], [0, 'pose', 'r8kneel'], [0, 'hold', 'R', prop], [0, 'look', [x + Math.sin(f) * .6, FILM.bed(x, z) + .1, z + Math.cos(f) * .6]], [13.1, 'pose', 'vnhooray'], [13.1, 'mood', 'laugh'], [13.1, 'look', null], [13.1, 'face', 0], [13.1, 'hold', 'R', null]]; }; put('choir1', -4.3, 4.4, 1.3, 'r8pin'); put('choir2', -4.6, 9.2, 1.6, 'r8knit'); put('choir3', 9.0, 10.4, -1.7, 'r8pin'); put('choir4', 9.3, 5.4, -1.4, 'r8knit'); put('choir5', -4.4, 6.8, 1.5, 'r8pin'); put('choir6', 8.9, 12.6, -2.0, 'needle'); put('twin1', 5.4, 14.0, PI, 'needle'); put('twin2', 6.6, 14.0, PI, 'needle'); put('wren', .6, 1.5, 0, 'needle'); C.pip = [[0, 'at', 4.2, 1.3, 0], [0, 'pose', 'r8kneel'], [0, 'hold', 'R', 'needle'], [13.1, 'hold', 'R', null], [13.1, 'pose', 'jumpup'], [13.1, 'mood', 'laugh']];
    C.keeper = [[0, 'at', -2.3, 14.3, H], [0, 'pose', 'r8heave'], [0, 'mood', 'effort'], [13.1, 'pose', 'vnhooray'], [13.1, 'face', 0]]; C.baker = [[0, 'at', -.9, 14.3, H], [0, 'pose', 'r8heave'], [0, 'mood', 'effort'], [13.1, 'pose', 'vnhooray'], [13.1, 'face', 0], [13.1, 'mood', 'laugh']]; C.bramble = [[0, 'at', 10.4, 3.2, -.7], [0, 'pose', 'r8wrists'], [0, 'look', [8, -1, 7]], [7.2, 'look', [10.2, .1, 3.6]], [8.6, 'mood', 'sad'], [9.0, 'look', 'lens'], [13.1, 'pose', 'vnhooray']]; C.goose = [[0, 'at', 1.2, 14.4, 2.8], [4.8, 'look', 'keeper'], [9.6, 'at', 4.0, 10.6, -1.5], [11, 'look', b8(2.7, 10.4, .2)], [12, 'peck', .7], [13.1, 'at', 1.6, 14.6, .2]]; return C; })(),
  say: [line(0, 'Over and under and pull it tight,', 2.3), line(2.4, 'everybody sews to the end of the night,', 2.3), line(4.8, 'the moon has a cold and it wants a coat', 2.3), line(9.6, 'with something warm about the throat.', 3.2)],
  music: [[0, 'r8sew', { mood: 'grand', tempo: 100, key: 5, swell: .6, dur: 14.8 }]], sfx: [[0, 'r8beat', { dur: 13.2, k: 3 }], [4.8, 'creak'], [6.0, 'creak'], [9.6, 'r8pop'], [10.2, 'r8pop'], [10.8, 'r8pop'], [11.4, 'r8pop'], [12.0, 'r8pop'], [13.2, 'crowd', { dur: 1.1 }], [13.2, 'harp']], house: [[.6, 'clap', 3.6], [8.8, 'laugh', 1.2], [12.2, 'laugh', 1], [13.3, 'clap', 1.6]],
  add(B) {
    const S1 = R8.skein(B), nd = B.put(k => { k.group({ rz: -H, s: 3.4 }, () => { k.slab([[-.03, -.12], [.03, -.12], [.045, .3], [0, .62], [-.045, .3]], .018, '#22262f', { bevel: .004 }); k.geo(new THREE.TorusGeometry(.05, .016, 6, 18), '#22262f', { y: -.15 }); }); }), TH = R8.COAT.thread; const nx = (t) => .3 * Math.max(0, Math.sin(t / .6 * PI)); R6.rope(B, (t) => [-1.9 + nx(t), FILM.bed(-1.6, 14.3) + .52, 14.0], (t) => b8(-5.2, 13.2, .1), { w: .03, c: '#dff4ff', glow: 1.8, sag: .1, wave: .1, n: 30 });
    ['choir1', 'choir2', 'choir3', 'choir4', 'choir5', 'choir6', 'twin1', 'twin2', 'wren', 'pip'].forEach((id, i) => R6.rope(B, hand(id, 'R'), (t, F) => { const q = F.one(id), a = q.a.root; return [a.position.x + Math.sin(a.rotation.y) * .55, a.position.y + .1, a.position.z + Math.cos(a.rotation.y) * .55]; }, { w: .008, c: TH[i % 3], glow: 1.8, sag: .01, wave: .004, n: 10, k: (t) => (t < 13 ? 1 : 0) }));
    [[-3.6, 5.6], [8.2, 8], [2.6, 1.0], [3, 14.6]].forEach(([x, z], i) => { const y = FILM.bed(x, z); B.k.group({ x, y: y + .16, z }, (k) => { k.cyl(.12, .13, .03, '#a87c30', { y: -.13, seg: 12 }); k.cyl(.11, .06, .06, '#a87c30', { y: .1, seg: 12 }); }); B.lamp([x, y + .18, z], { r: .09, halo: .9, i: 9, far: 9, c: '#ffc27a' }); });
    return { run(F, t) { S1.set(R2.hand(F, 'bramble', 'L'), R2.hand(F, 'bramble', 'R'), t < 7.2 ? .3 : Math.max(0, .3 * (1 - sstep(7.3, 8.3, t)))); nd.visible = t > 4.7 && t < 9.7; nd.position.set(-1.35 + nx(t), FILM.bed(-1.6, 14.3) + .52, 14.0); nd.rotation.set(0, 0, -.1); } };
  },
  run(F, t) { const D = F.set, b = Math.floor(t / .3) * .3; town(D, { beach: t < 9.6 ? Math.min(1, .14 + .86 * clamp((b + .3 * sstep(0, .22, t - b)) / 4.8, 0, 1)) : 1, buttons: t < 9.6 ? 0 : Math.min(5, Math.floor((t - 9.6) / .6) + 1), bulbs: 1, hand: null, table: 1, heap: .3 }); D.houseOn = () => 1; D.lampOn = () => 1; D.sand.btn.forEach((q, i) => { const u = (t - 9.6 - i * .6) / .22, e = clamp(u, 0, 1); q.scale.setScalar(t < 9.6 ? 1 : 1 + .5 * (1 - e)); }); } },

/* ---------- one, two, three, four, five, and ---------- */
{ at: 153.6, set: 'r8town', light: Object.assign({}, WORK, { hemiK: 1.65 }),
  cam: [
    [0, { p: [7.4, .3, 12.2], l: [2.7, -1.15, 10.4], fov: 36, dof: 0, keyK: 1.3, to: { p: [7.2, .6, 5.4], l: [2.7, -.7, 4.2] }, over: 3.4, ease: 'lin' }],
    [4.0, { p: [2.75, 1.0, 4.9], l: [2.72, -1.2, 3.35], fov: 36, dof: 0, keyK: 1.2 }],
    [5.8, { on: 'pip', size: .72, dir: 158, keyK: 1.25 }],
    [7.2, { p: [2.75, .62, 4.1], l: [1.35, .02, 1.9], fov: 27, focus: 'wren', dof: .3, keyK: 1.3, to: { p: [2.65, .6, 3.95] } }],
  ],
  cast: {
    pip: [[0, 'at', 2.75, 12.1, PI], [0, 'pose', 'idle'], [.0, 'mood', 'smile'], [.6, 'to', 2.75, 10.4, { by: 1.05 }], [1.2, 'to', 2.75, 8.64, { by: 1.65 }], [1.8, 'to', 2.75, 6.9, { by: 2.25 }], [2.4, 'to', 2.75, 5.16, { by: 2.85 }], [3.0, 'to', 2.75, 3.95, { by: 3.45 }], [3.6, 'look', b8(2.72, 3.4)], [3.6, 'mood', 'open'], [5.9, 'look', 'wren'], [5.9, 'mood', 'wary'], [6.4, 'mood', 'own']],
    wren: [[0, 'at', 1.35, 1.9, .55], [0, 'look', 'pip'], [6.4, 'look', b8(2.72, 3.4)], [6.8, 'pose', 'pocket'], [8.2, 'look', [1.5, -.6, 2.6]]],
    bramble: [[0, 'at', .1, 1.6, .5], [0, 'look', 'pip'], [4.6, 'look', b8(2.72, 3.4)], [7.4, 'look', 'wren']], keeper: [[0, 'at', -1.0, 1.7, .7], [0, 'look', 'pip']], baker: [[0, 'at', 4.6, 1.4, -.5], [0, 'look', 'pip']],
    goose: [[0, 'at', 3.7, 9.5, -1.5], [0, 'look', 'pip'], [3.5, 'at', 3.65, 2.9, -1.2], [3.5, 'look', b8(2.72, 3.4)], [3.5, 'neck', .3]],
  },
  say: [[.1, 'pip', 'One.', { d: .5 }], [.7, 'pip', 'Two.', { d: .5 }], [1.3, 'pip', 'Three.', { d: .5 }], [1.9, 'pip', 'Four.', { d: .5 }], [2.5, 'pip', 'Five.', { d: .5 }], [3.2, 'pip', 'And...', { d: 1.3 }], [5.0, 'bramble', 'One short.', { d: 1.2 }]],
  music: [[6.4, 'lullaby', { mood: 'whistle', tempo: 60, dur: 3.6 }]], sfx: [[.05, 'r8pop'], [1.05, 'r8pop'], [1.65, 'r8pop'], [2.25, 'r8pop'], [2.85, 'r8pop'], [4.0, 'wind', { dur: 5, vol: .35 }]], house: [[4.2, 'laugh', 1.2], [7.4, 'sob', 2.2]],
  add(B) { R6.rope(B, () => b8(2.72, 3.42, .14), () => b8(2.95, 3.65, .13), { w: .012, c: '#dff4ff', glow: 1.6, sag: -.12, wave: .02, n: 16 }); [[-3.6, 5.6], [8.2, 8], [3.4, .9], [3, 14.6]].forEach(([x, z]) => { const y = FILM.bed(x, z); B.lamp([x, y + .18, z], { r: .09, halo: .9, i: 9, far: 9, c: '#ffc27a' }); }); return { run(F, t) { const q = F.one('pip'), c = [.6, 1.2, 1.8, 2.4, 3.0].find(s => t >= s && t < s + .45); if (c != null) q.a.root.position.y += .42 * Math.sin((t - c) / .45 * PI); } }; },
  run(F) { const D = F.set; town(D, { beach: 1, buttons: 5, bulbs: 1, hand: null, table: 1, heap: .3 }); D.houseOn = () => 1; D.lampOn = () => 1; D.sand.btn.forEach(q => q.scale.setScalar(1)); } },

/* ---------- the coat ---------- */
{ at: 163.2, set: 'r8town', light: Object.assign({}, NIGHT, { hemiK: 1.7, hemiS: '#4a5a92', fogF: 260, stars: 1 }),
  cam: [
    [0, { p: [-3.6, .5, 3.4], l: [1.6, .75, -.6], fov: 42, dof: 0, keyK: 1.4 }],
    [2.4, { p: [3, 9.5, 21], l: [1.5, 6.2, -14], fov: 46, dof: 0, hand: .1, shade: 30, to: { p: [-3, 17, 38], l: [2.5, 5.6, -12] }, over: 6.8, ease: 'io' }],
    [9.4, { p: [-3.6, -1.1, 13.8], l: [-1.5, -1.3, 10.4], fov: 36, dof: .1, keyK: 1.4 }],
    [11.4, { p: [-8.0, 1.3, .7], l: [-10.7, .8, -2.1], fov: 38, dof: 0, keyK: 1.0 }],
    [14.0, { p: [2, 24, 44], l: [1.5, 6, -11], fov: 38, dof: 0, hand: .05, shade: 30, to: { p: [2, 27, 50] }, ease: 'lin' }],
  ],
  cast: {
    bramble: [[0, 'at', -1.0, -.6, -2.2], [0, 'pose', 'r8heave'], [0, 'mood', 'effort'], [2.4, 'off']], keeper: [[0, 'at', .2, -.7, -2.2], [0, 'pose', 'r8heave'], [2.4, 'off']], baker: [[0, 'at', 1.4, -.8, -2.2], [0, 'pose', 'r8heave'], [2.4, 'off']], choir2: [[0, 'at', 2.6, -.9, -2.2], [0, 'pose', 'r8heave'], [2.4, 'off']], choir4: [[0, 'at', 3.7, -1.0, -2.2], [0, 'pose', 'r8heave'], [2.4, 'off']], twin1: [[0, 'at', -2.1, -.4, -2.2], [0, 'pose', 'r8heave'], [2.4, 'off']],
    wren: [[0, 'off'], [2.4, 'on'], [0, 'at', .2, -.5, 2.9], [2.4, 'look', 'moon']], pip: [[0, 'off'], [2.4, 'on'], [0, 'at', 1.0, -.5, 2.9], [2.4, 'look', 'moon']],
    goose: [[0, 'at', -2.4, .9, 1.4], [0, 'up', .3], [2.4, 'at', -1.75, 10.75, -.75], [2.4, 'up', .14], [2.4, 'neck', .2], [9.8, 'neck', 1, .4], [10.4, 'look', 'lens']],
    thrale: [[0, 'off'], [11.4, 'on'], [0, 'at', -8.6, -3.4, -1.2], [11.4, 'hold', 'R', 'lantern'], [11.4, 'pose', 'lantern'], [11.4, 'to', -9.95, -2.6, { by: 12.7, face: 1.0 }], [12.4, 'look', [-4, 1, -1]], [12.4, 'mood', 'wary'], [12.95, 'at', -10.6, -2.0, 1.0], [12.95, 'up', .3], [13.0, 'up', -.62, .6]],
    moon: [[0, 'size', 11], [0, 'sky', 40, 66, -170], [0, 'dim', .8], [0, 'cold', .9], [0, 'mood', 'surprised'], [4, 'mood', 'smile'], [0, 'look', [0, 5, -10]]],
  },
  say: [[4.6, 'moon', 'One arm is rather long.', { d: 1.9 }], [6.9, 'wren', 'You said you grow.', { d: 1.7 }]],
  cards: [[14.5, 2.0, { style: 'soft', big: 'End of reel eight.', size: 58, at: .88 }]], fade: [[15.9, 'out', .9]],
  music: [[0, 'r8sew', { mood: 'grand', tempo: 100, key: 5, swell: 1, dur: 9.6 }], [9.6, 'goose', { mood: 'soft', tempo: 84, dur: 2 }], [11.4, 'thrale', { mood: 'soft', tempo: 84, dur: 2.8 }], [14.0, 'moon', { mood: 'warm', tempo: 66, dur: 2.8 }]],
  sfx: [[0, 'r8beat', { dur: 2.4, k: 2 }], [.6, 'creak'], [1.8, 'creak'], [2.4, 'gust', { dur: 3 }], [10.3, 'honk', { soft: 1 }], [11.6, 'patter'], [13.1, 'creak', { soft: 1 }], [13.6, 'lampoff']],
  house: [[2.8, 'gasp', 2.4], [5.4, 'laugh', 1.4], [7.4, 'laugh', 1.8], [10.2, 'laugh', 1.2], [14.2, 'clap', 2.4]],
  add(B, D) { [[0, .3], [1, .9]].forEach(([i, dx]) => { R6.rope(B, (t) => [-2.8 + dx, .75 + dx * .15, -.35 - dx * .3], () => [7 + i * 3, 6.6, -6.4 - i], { w: .035, c: '#c9a878', c2: '#a9885c', sag: .5, wave: .02, n: 40, k: (t) => (t < 2.4 ? 1 : 0) }); }); const l = B.lamp([-10.6, .5, -2.0], { r: 0, halo: 1.0, i: 7, far: 5, on: (t) => sstep(12.9, 13.1, t) * (1 - .97 * sstep(13.5, 13.8, t)) }); void l; void D; },
  run(F, t) { const D = F.set; town(D, { roof: 1, bulbs: 1, hand: null, table: 0, heap: 0, leftOn: 1 }); D.houseOn = (i) => 1; D.lampOn = () => 1; } },
] });
}
