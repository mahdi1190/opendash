/* ============================================================
   REEL SEVEN: UNDER THE HARBOUR
     0    a sea that has stopped, three brass hats, and stairs that go on down
     24   Lower Street, where jellyfish sit in the lamps and fish have the right of way
     53   the road is closed: somebody is asleep across it
     77   past the last lamp, a boat with a name on it
     101  one small light, and what it grows from
     118  what Wren did not see, because she did not look up
     139  the lights go out down there; a lift home
     163  the quay again, very dark. Three threads
   For later reels: Wren now has BOTH buttons of the coat (her own, and the one Albie took with him), and all three threads.
   ============================================================ */
{
const PI = Math.PI, R6 = FILM.r6, R7 = FILM.r7, key = FILM.key, Y = (x, z, h) => [x, R7.bed(x, z) + h, z], BT = R7.BUTTON, bt = (x, y, z) => [BT[0] + x, BT[1] + y, BT[2] + z];
/* somebody's aunt, who moved */
FILM.folk('r7aunt0', 'The keeper\'s aunt', { f: 250, k: 'reed', v: .8, pace: .95 }, { skin: 's2', eyes: 'round', eyeCol: 'brown', brows: 'soft', mouth: 'smile', marks: 'rosy', hair: 'bob', hairCol: 'h6', top: 'shirt', topCol: 'rust', outer: 'apron', outerCol: 'cream', bottom: 'midi', bottomCol: 'forest', shoes: 'boot', shoesCol: 'chocolate', build: 'stout' }, { age: 74, sex: 'f', size: .92, mood: 'calm' });
R7.dress('r7aunt', 'r7aunt0', { r: .18, y: .145, z: -.004, neck: 1 });
FILM.props.r7iron = () => { const k = new V.Kit('r7iron'); k.group({ y: -.12, s: .9 }, () => { k.slab([[-.1, -.05], [.06, -.055], [.15, 0], [.06, .055], [-.1, .05]], .05, '#939dab', { rx: PI / 2, bevel: .008, tex: 7 }); k.tube([[-.07, .02, 0], [-.07, .1, 0], [.05, .1, 0], [.05, .02, 0]], .013, '#6d4e37', { seg: 6 }); }); return k; };
FILM.props.r7sea = () => { const k = new V.Kit('r7sea'); R6.spool(k, '#6ff0dc', .75); return k; };
FILM.props.r7hat = () => { const k = new V.Kit('r7hat'); k.group({ y: -.12, z: .06 }, () => { k.ball(.15, '#c9953c', { seg: 24, rows: 16, tex: 7 }); k.geo(new THREE.TorusGeometry(.1, .014, 8, 26), '#e2b65c', { z: .112, tex: 7 }); k.cyl(.095, .095, .02, '#1c2a30', { z: .108, rx: PI / 2, seg: 22, tex: 7 }); }); return k; };

const NIGHT = { like: 'dim', hemiK: 1.15, keyK: .85, fogC: '#1b2a4c', stars: .8 }, DEEP = { like: 'under', hemiK: 1.5, sunK: 1.8, keyK: .85, fogN: 8, fogF: 58, bloom: .8, expo: 1.12 }, HOLLOW = { like: 'under', hemiK: .5, sunK: .25, keyK: .8, fogC: '#072530', top: '#062029', low: '#051a22', fogN: 5, fogF: 30, bloom: 1, expo: 1.1 }, BLUE = { like: 'memory', hemiS: '#7f9ee6', hemiG: '#4a62a8', hemiK: 2.6, sunC: '#bcd0ff', sunK: 2.2, expo: 1.75, keyK: .55, sun: [.3, .8, .5], lamp: .8, bloom: .35 };
const still = (D) => { D.sea.wave = .05; D.sea.y = D.sea.y0 + .4; };
const lampsFrom = (D, z) => { D.lampOn = (i) => sstep(2.6, .4, D.lampsAt[i][1] - z < 0 ? z - D.lampsAt[i][1] : 0); };

FILM.reel(7, { title: 'Under the Harbour', scenes: [
/* ---------- the quay ---------- */
{ at: 0, set: 'harbour', light: NIGHT, wind: [[0, .15]],
  cam: [
    [0, { p: [-1.4, .5, 21], l: [-3, 2.2, -4], fov: 38, to: { p: [-2.0, .3, 15.5], l: [-2.8, 1.5, -3] }, ease: 'lin', hand: 0 }],
    [5.4, { p: [-2.5, 1.25, 2.2], l: [-2.55, .92, -1.4], fov: 40, keyK: 1 }],
    [8.8, { on: 'r7pip', size: .62, dir: 24, keyK: 1.1 }],
    [10.8, { on: 'keeper', size: .72, dir: -14, keyK: 1.1 }],
    [12.6, { on: 'bramble', size: .95, dir: 30, keyK: 1.05, to: { size: .85 } }],
    [15.4, { p: [-4.9, .3, 7.6], l: [-2.1, .0, 4.0], fov: 33, to: { p: [-5.0, .1, 10.6], l: [-2.1, -.3, 7.6] }, ease: 'lin', hand: .2, keyK: 1.5 }],
    [19.4, { p: [-.6, .05, 9.3], l: [-1.7, -.32, 7.6], fov: 30, keyK: 1.3 }],
    [21.8, { p: [-2.6, -.05, 9.0], l: [-1.7, -.34, 7.6], fov: 32, keyK: 1.4, hand: 0 }],
  ],
  cast: {
    wren: [[0, 'at', -3.1, -1.2, .2], [0, 'look', 'keeper'], [5.6, 'look', 'keeper'], [5.4, 'hold', 'R', 'r7hat'], [5.4, 'pose', 'holdbox'], [6.8, 'look', 'lens'], [7.2, 'mood', 'stare'], [8.8, 'off']],
    pip: [[0, 'at', -2.3, -1.15, 0], [0, 'look', 'keeper'], [5.4, 'hold', 'R', 'r7hat'], [5.4, 'pose', 'holdbox'], [5.4, 'mood', 'open'], [8.8, 'off']],
    keeper: [[0, 'at', -1.5, -1.1, -.5], [0, 'look', 'wren'], [0, 'mood', 'calm'], [8.8, 'look', 'r7pip'], [11.6, 'mood', 'smile'], [15.4, 'off']],
    r7pip: [[0, 'off'], [8.8, 'on'], [0, 'at', -2.3, -1.15, .9], [8.8, 'look', 'keeper'], [8.8, 'mood', 'open'], [15.4, 'at', -3.3, 3.2, 0], [15.4, 'to', -3.2, 8.6, { by: 20.4 }], [15.4, 'up', .3], [15.5, 'up', -.25, 4.6], [15.4, 'look', null], [15.4, 'mood', 'wary']],
    r7wren: [[0, 'off'], [8.8, 'on'], [0, 'at', -3.1, -1.2, .8], [8.8, 'look', 'keeper'], [15.4, 'at', -2.6, 4.0, 0], [15.4, 'to', -2.4, 9.6, { by: 20.4 }], [15.4, 'up', .2], [15.5, 'up', -.45, 4.4], [15.4, 'look', null], [15.4, 'mood', 'calm']],
    goose: [[0, 'at', -4.1, -.9, .6], [0, 'neck', .7], [5.4, 'at', -2.7, -.55, .1], [8.8, 'off']],
    r7goose: [[0, 'off'], [8.8, 'on'], [0, 'at', -1.6, 1.6, 0], [15.4, 'to', -1.7, 7.6, { by: 19.2 }], [0, 'up', .62], [19.2, 'look', 'lens'], [20.2, 'neck', 1, .3], [21.8, 'beak', 'r7iron'], [22.6, 'up', -.9, .9]],
    bramble: [[0, 'at', 5.4, -1.3, -1.1], [12.6, 'at', .2, -.9, -.4], [12.6, 'hold', 'L', 'notebook'], [12.6, 'hold', 'R', 'pencil'], [12.6, 'pose', 'jot'], [12.6, 'look', [-2.6, -.4, 4]], [14.0, 'look', [.2, .9, -.5]], [12.6, 'mood', 'stern']],
    moon: [[0, 'size', 9], [0, 'sky', -46, 52, -150], [0, 'dim', .72], [0, 'cold', .9], [0, 'mood', 'sad']],
  },
  say: [[5.7, 'keeper', 'They were my aunt\'s.', { d: 1.7 }], [7.5, 'wren', 'What became of her?', { d: 1.2 }], [9.0, 'r7pip', 'Did she...', { d: 1.0 }], [11.0, 'keeper', 'She moved.', { d: 1.3 }], [12.9, 'bramble', 'Gone... for... a paddle.', { d: 2.2 }]],
  cards: [[1.4, 3.7, { style: 'soft', big: 'Seven. Under the harbour.', size: 66, at: .84 }]], fade: [[0, 'in', 1.6]],
  music: [[.5, 'moon', { mood: 'deep', tempo: 58, dur: 5 }], [15.4, 'goose', { mood: 'sly', tempo: 84, dur: 8 }]], sfx: [[0, 'sea', { dur: 15, vol: .25 }], [8.7, 'clock', { dur: .6 }], [12.9, 'sweep', { vol: .5 }], [15.8, 'splash', { soft: 1 }], [17.4, 'bubble'], [18.6, 'bubble'], [20.2, 'creak', { soft: 1 }], [22.4, 'splash'], [22.9, 'bubble'], [23.4, 'bubble']],
  house: [[7.0, 'laugh', 1.6], [11.4, 'laugh', 1.8], [14.6, 'laugh', 1.8], [20.0, 'laugh', 1.6], [22.3, 'laugh', 1.8]],
  add(B) { /* the bloomers are home too, and drying */ B.put(k => { for (const s of [-1, 1]) k.group({ x: s * .3, rz: s * .14 }, () => k.lump(.34, '#fbf5e8', { sy: 1.25, det: 2, lump: .06 })); k.box(.9, .1, .22, '#f3ead6', { y: .38, r: .04 }); }, { x: .8, y: 2.6, z: -1.05, ry: .3, rz: .12 }); return {}; },
  run(F) { const D = F.set; still(D); D.lampOn = (i) => (i === 99 ? .5 : .8); D.houseOn = (i) => (i % 3 ? 0 : .7); } },

/* ---------- Lower Street ---------- */
{ at: 24, set: 'r7deep', light: DEEP, wind: [[0, .3]],
  cam: [
    [0, { p: [-4.6, 5.8, 15.5], l: [.6, 1.6, -4], fov: 50, to: { p: [-2.6, 4.2, 13.6], l: [.4, 1.6, -6] }, ease: 'lin', hand: .2 }],
    [6.0, { on: 'r7wren', size: .72, dir: 158, follow: 1, keyK: 1 }],
    [8.6, { p: [.2, 1.2, 7.0], l: [2.6, 9.5, -7], fov: 56, to: { l: [1.4, 9, -9] }, hand: .3 }],
    [11.4, { p: [-1.7, 1.5, -1.4], l: [.2, 1.25, 4.4], fov: 42, to: { p: [-1.5, 1.4, -2.2] }, keyK: 1 }],
    [15.0, { p: [1.0, .75, .95], l: [2.15, 1.42, 3.0], fov: 48, keyK: 1.1 }],
    [18.6, { p: [.9, 1.75, 6.0], l: [.1, .95, 0], fov: 42, hand: .2, keyK: .9 }],
    [21.4, { p: [.2, .82, -2.6], l: [.1, .72, 2], fov: 36, keyK: 1.1 }],
    [24.0, { p: [2.0, 1.4, -8.6], l: [-2.2, 1.0, -5.4], fov: 40, keyK: 1 }],
    [26.4, { on: 'r7aunt', size: .75, dir: 20, keyK: 1.1 }],
  ],
  cast: {
    r7wren: [[0, 'at', -.4, 15, PI], [0, 'to', .1, 3.2, { by: 11.4 }], [6.4, 'look', [2, 8, 0]], [6.4, 'mood', 'surprised'], [10, 'look', null], [10, 'mood', 'calm'], [11.4, 'to', .2, 2.2, { by: 13 }], [15.0, 'look', 'r7pip'], [18.6, 'look', [-4, 1, 0]], [20.0, 'look', [4, 1, 0]], [23.4, 'to', -.6, -6.4, { by: 30 }], [23.6, 'look', null], [25.4, 'look', 'r7aunt']],
    r7pip: [[0, 'at', .8, 16.2, PI], [0, 'to', 1.5, 4.4, { by: 11.4 }], [6, 'look', [2, 8, 0]], [6, 'mood', 'open'], [11.4, 'to', 1.95, 3.1, { by: 13.6, face: 2.2 }], [13.6, 'look', [2.48, 2.3, 2.6]], [15.4, 'pose', 'point'], [17.8, 'pose', 'idle'], [18.6, 'at', 1.0, 2.5, PI], [18.6, 'look', [-4, 1, 0]], [20.2, 'look', [4, 1, 0]], [23.4, 'to', .6, -5.6, { by: 30 }], [25.4, 'look', 'r7aunt']],
    r7goose: [[0, 'at', .3, 17.4, PI], [0, 'beak', 'r7iron'], [0, 'to', -.8, 3.6, { by: 12.4 }], [18.6, 'at', -.55, 2.0, PI], [18.6, 'look', [4, .6, 0]], [21.6, 'look', [-3, .6, .4]], [22.6, 'look', [3, .6, .4]], [23.4, 'to', -.1, -4.2, { by: 30 }]],
    r7aunt: [[0, 'at', -3.1, -6.9, .9], [0, 'hold', 'R', 'broom'], [0, 'pose', 'sweep'], [25.6, 'pose', 'idle'], [25.4, 'look', 'r7wren'], [26.0, 'mood', 'smile'], [28.0, 'pose', 'sweep'], [28.3, 'look', null]],
  },
  say: [[15.6, 'r7pip', 'It is a jellyfish, and it is...', { d: 1.7 }], [17.4, 'r7wren', 'At work.', { d: .9 }], [26.5, 'r7aunt', 'Evening.', { d: .8 }], [27.4, 'r7aunt', 'Tell him I am not coming up.', { d: 1.6 }]],
  music: [[.2, 'moon', { mood: 'deep', tempo: 66, swell: .7, dur: 14 }], [18.6, 'goose', { mood: 'busy', tempo: 96, dur: 5.5 }]], sfx: [[0, 'bubble'], [2.4, 'bubble'], [6.6, 'bubble'], [9.4, 'bubble'], [12.2, 'shimmer'], [13.6, 'lampon'], [15.4, 'shimmer'], [19.0, 'patter', { soft: 1 }], [20.6, 'patter', { soft: 1 }], [24.4, 'sweep'], [25.2, 'sweep'], [28.2, 'sweep']],
  house: [[1, 'gasp', 2.4], [17.8, 'laugh', 1.6], [22.2, 'laugh', 1.6], [27.4, 'laugh', 1.8]], fade: [[0, 'in', .8]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip', 'r7aunt'], { n: 22 }); B.burst({ t0: 24.2, at: Y(-2.9, -6.4, .1), vel: [.5, .3, .4], spread: [.4, .3, .4], g: -.05, drag: .5, n: 60, life: 3, size: .05, stag: 1.6, col: '#c9c8a8', k: .35 }); return {}; },
  run(F, t) { const D = F.set; D.moon = 1; D.grow = D.take = D.eye = 0; D.whale = 1; const z = Math.min(F.spot('r7wren')[2], 40); D.lampOn = (i) => sstep(D.lampsAt[i][1] + 2.2, D.lampsAt[i][1] + .3, z) * (i > 1 ? Math.max(sstep(24, 26, t), 0) : 1); D.shoal = t < 18 ? -30 : -2 + (t - 18.2) * 3.4; } },

/* ---------- the road is asleep ---------- */
{ at: 53, set: 'r7deep', light: DEEP, wind: [[0, .3]],
  cam: [
    [0, { p: [-1.6, 1.0, -9.4], l: [.8, 2.5, -24], fov: 52, to: { p: [-1.4, 1.3, -11.6], l: [.8, 2.6, -24] }, ease: 'lin' }],
    [4.2, { p: [.8, 1.0, -19.8], l: [.1, 1.22, -17.2], fov: 38, keyK: 1.1 }],
    [7.0, { p: [1.5, 6.6, -5.5], l: [.2, 1.8, -24], fov: 54, to: { p: [2.6, 5.6, -6.4] }, ease: 'lin' }],
    [10.6, { p: [.6, 1.4, -16.2], l: [3.4, 1.35, -20.4], fov: 38, to: { p: [2.6, 1.4, -16.2], l: [5.4, 1.35, -20.4] }, ease: 'lin', keyK: 1 }],
    [13.8, { p: [3.7, 1.35, -17.4], l: [5.1, 1.55, -21.4], fov: 38, hand: .1 }],
    [17.2, { p: [5.45, 1.62, -21.0], l: [5.05, 1.02, -19.4], fov: 40, keyK: 1.2, hand: .1 }],
    [19.0, { p: [5.5, 1.7, -19.3], l: [5.42, 1.93, -21.5], fov: 32, hand: .1 }],
    [21.4, { p: [2.2, 2.2, -14.6], l: [6.4, 1.9, -21.6], fov: 46 }],
  ],
  cast: {
    r7wren: [[0, 'at', -.5, -13.4, PI], [0, 'to', -.1, -17.4, { by: 4.4 }], [4.4, 'look', [1, 3.6, -23]], [5.8, 'look', 'r7pip'], [6.2, 'pose', 'shh'], [7.4, 'pose', 'sneak'], [7.4, 'to', 10.6, -19.6, { v: .95, via: [[1.2, -19.2]] }], [7.6, 'look', null]],
    r7pip: [[0, 'at', .7, -13.0, PI], [0, 'to', .8, -17.2, { by: 4.4 }], [4.2, 'look', [1, 4, -23]], [4.2, 'mood', 'open'], [6.2, 'look', 'r7wren'], [6.4, 'mood', 'shut'], [7.6, 'pose', 'sneak'], [8.4, 'to', 10.0, -19.4, { v: .95, via: [[1.6, -19.0]] }], [8, 'look', null], [10.6, 'mood', 'wary'], [11, 'look', [4, 3, -22]]],
    r7goose: [[0, 'at', .1, -12, PI], [0, 'beak', 'r7iron'], [0, 'to', .2, -16.2, { by: 4.6 }], [9.6, 'to', 4.9, -19.7, { by: 15.0, via: [[1.4, -18.4]] }], [15.2, 'neck', 1, .4], [15.4, 'look', [5.4, 1.9, -21.5]], [21.8, 'look', null], [21.8, 'neck', .2], [22.0, 'to', 9.4, -19.4, { v: 1.3 }]],
  },
  say: [[4.5, 'r7pip', 'Wren. The road is...', { d: 1.4 }], [6.2, 'r7wren', 'Asleep.', { d: .8 }]],
  music: [[.4, 'moon', { mood: 'grand', tempo: 52, dur: 6 }], [10.6, 'thrale', { mood: 'sly', tempo: 70, dur: 6 }]], sfx: [[.4, 'snore', { vol: .8 }], [3.6, 'snore', { vol: .8 }], [8.0, 'snore'], [11.6, 'snore'], [12, 'step', { n: 3, soft: 1 }], [16.0, 'creak', { soft: 1 }], [22.4, 'snore'], [23, 'bubble']],
  house: [[1, 'gasp', 2], [6.6, 'laugh', 1.6], [16.2, 'gasp', 1.2], [18, 'laugh', 1.8], [22, 'laugh', 2]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip'], { n: 22 }); B.burst({ t0: 22.4, at: [9.6, 3.9, -24], vel: [.2, 1.6, .2], spread: [1.2, .8, 1], g: 1.2, drag: .2, n: 90, life: 4, size: .09, stag: 1.6, col: '#bff5ee', k: .35 }); return {}; },
  run(F, t) { const D = F.set; D.moon = 1; D.grow = D.take = 0; D.whale = 1; D.shoal = -40; D.lampOn = (i) => (i < 7 ? 1 : .8); D.eye = key([[0, 0], [16.0, .55, .9], [17.4, .8, .5], [20.4, .3, .15], [20.6, .8, .2], [21.2, .72, .3], [22.2, 0, 1.0]], t); D.wh.look(key([[0, 0], [19.4, -.5, .5], [20.0, .1, .5]], t), -.8); } },

/* ---------- past the last lamp ---------- */
{ at: 77, set: 'r7deep', light: HOLLOW, wind: [[0, .2]],
  cam: [
    [0, { p: [4.4, 2.6, -33.5], l: [.2, .8, -44], fov: 46, to: { p: [3.6, 2.2, -35.5] }, ease: 'lin' }],
    [4.4, { on: 'r7pip', size: .7, dir: 160, follow: 1, keyK: 1.1 }],
    [6.8, { p: Y(-3.4, -44.8, .4), l: [.4, .9, -52], fov: 52, to: { p: Y(-2.6, -45.6, .4), l: [.6, .8, -52] }, ease: 'lin' }],
    [11.0, { p: [-3.7, -.2, -46.6], l: [-2.0, -.62, -48.2], fov: 38, keyK: 1.1 }],
    [14.0, { p: [-1.85, -.62, -47.0], l: [-2.1, -1.12, -48.4], fov: 36, to: { p: [-1.9, -.66, -47.15] }, keyK: .8 }],
    [17.0, { on: 'r7pip', size: .62, dir: 208, keyK: 1.2 }],
    [19.4, { on: 'r7wren', size: .56, dir: 190, keyK: 1.15, to: { size: .5 }, ease: 'lin' }],
  ],
  cast: {
    r7wren: [[0, 'at', -.5, -36.5, PI], [0, 'hold', 'R', 'r6spool'], [0, 'pose', 'lampup'], [0, 'to', -1.5, -46.6, { by: 10.4 }], [7, 'look', [0, 1.2, -52]], [7, 'mood', 'stare'], [11.0, 'at', -2.3, -47.5, PI], [11.0, 'pose', 'scrub'], [11.0, 'look', [-2.1, -1.1, -48.4]], [14.0, 'pose', 'kneel'], [19.4, 'look', [-2.1, -1.0, -48.4]], [19.4, 'mood', 'sad'], [21.4, 'mood', 'smile']],
    r7pip: [[0, 'at', .6, -35.4, PI], [0, 'pose', 'huddle'], [0, 'to', -.4, -46.2, { by: 10.6 }], [4.4, 'mood', 'fear'], [4.6, 'look', [2, 0, -42]], [6.0, 'look', 'r7wren'], [11.0, 'at', -1.3, -46.9, 3.5], [11, 'look', [-2.1, -1.1, -48.4]], [11, 'mood', 'wary'], [17.0, 'mood', 'surprised'], [18.4, 'look', 'r7wren']],
    r7goose: [[0, 'at', .2, -34.2, PI], [0, 'beak', 'r7iron'], [0, 'to', -.3, -46.1, { by: 12 }], [12, 'look', [-2.1, -1.1, -48.4]]],
  },
  say: [[4.6, 'r7pip', 'It has got very...', { d: 1.2 }], [17.2, 'r7pip', 'That is your...', { d: 1.2 }], [19.8, 'r7wren', 'He told me it was the bird.', { d: 2.6 }]],
  music: [[.3, 'moon', { mood: 'cold', tempo: 50, dur: 10 }], [18.6, 'lullaby', { mood: 'soft', tempo: 56, dur: 5 }]], sfx: [[.6, 'lampoff'], [2, 'bubble'], [7.4, 'creak'], [9.8, 'creak', { soft: 1 }], [11.4, 'sweep', { soft: 1 }], [12.4, 'sweep', { soft: 1 }], [13.4, 'sweep', { soft: 1 }]],
  house: [[7, 'lean', 6], [21, 'sob', 3]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip'], { n: 22 }); const l = B.lamp([0, 0, 0], { r: 0, halo: .16, i: 1.5, far: 8, c: '#cfe0ff' }); return { run(F, t) { const h = F.spot('r7wren'); l.p[0] = h[0] - .1; l.p[1] = h[1] + .35; l.p[2] = h[2] - .75; } }; },
  run(F, t) { const D = F.set; D.moon = .28; D.grow = D.take = D.eye = 0; D.whale = 1; D.shoal = -40; D.lampOn = (i) => (i === 9 ? .9 : i > 6 ? .7 : .4); D.weed.forEach((w, i) => { const u = sstep(11.4 + i * .28, 12.2 + i * .28, t); w.position.y = R7.bed(-2.1, -48.4) + .26 + (i % 3) * .08 - .08 + u * (1.6 + i * .1); w.position.x = -2.1 + (i - 4) * .14 + u * (.5 + .2 * Math.sin(i * 3)); w.rotation.z = u * 3; w.visible = u < .98; }); } },

/* ---------- one small light ---------- */
{ at: 101, set: 'r7deep', light: [[0, HOLLOW], [3.4, Object.assign({}, HOLLOW, { hemiK: .85, hemiS: '#3aa0a0', fogC: '#0b3a44' }), 4]], wind: [[0, .2]],
  cam: [
    [0, { p: bt(-2.6, 1.6, 5.2), l: bt(.1, .5, -.6), fov: 40, to: { p: bt(-3.2, 2.2, 6.4), l: bt(.1, 1.0, -1.2), fov: 46 }, wait: 2.0, ease: 'io' }],
    [6.6, { p: bt(1.5, .9, -1.4), l: bt(-.1, .85, 1.6), fov: 40, keyK: .9 }],
    [9.4, { p: bt(.16, .32, .62), l: bt(0, .02, 0), fov: 30, to: { p: bt(.1, .24, .44) }, ease: 'lin', hand: 0, dof: .3, focus: BT }],
    [12.0, { on: 'r7wren', size: .56, dir: 172, keyK: 1.1, to: { size: .5 }, ease: 'lin' }],
    [14.6, { p: bt(-.1, .36, .5), l: bt(-.05, .02, .0), fov: 30, hand: 0, dof: .3, focus: BT }],
  ],
  cast: {
    r7wren: [[0, 'at', -.35, -47.6, PI], [0, 'look', BT], [0, 'mood', 'stare'], [3.6, 'look', [.2, .6, -52]], [3.6, 'mood', 'surprised'], [6.6, 'to', .4, -49.35, { by: 8.6, face: PI }], [8.8, 'pose', 'kneel'], [8.8, 'look', BT], [12, 'mood', 'sad'], [12.6, 'hold', 'R', 'r6button']],
    r7pip: [[0, 'at', .75, -47.4, PI], [0, 'look', BT], [3.6, 'look', [1, .8, -52]], [3.4, 'mood', 'open'], [6.6, 'to', 1.35, -48.9, { by: 8.4, face: -2.6 }], [9, 'look', BT]],
    r7goose: [[0, 'at', -1.3, -47.8, PI], [0, 'beak', 'r7iron'], [0, 'look', BT], [3.8, 'look', [-1, .4, -51]]],
  },
  say: [[6.9, 'r7pip', 'All this, out of one...', { d: 1.7 }], [14.8, 'r7wren', 'Two came on the card.', { d: 2.0 }]],
  music: [[2.4, 'lullaby', { mood: 'whistle', tempo: 60, swell: .8, dur: 14.4 }]], sfx: [[1.6, 'shimmer'], [3.4, 'shimmer'], [5.2, 'shimmer'], [15.4, 'tick', { vol: .5 }]],
  house: [[3, 'gasp', 2.6], [12, 'sob', 5]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip'], { n: 22 }); const b = B.put(q => R6.button(q, .036, { rx: .35, ry: -.5 }), { x: BT[0] - .11, y: BT[1] + .005, z: BT[2] + .03 }); return { run(F, t) { b.visible = t > 14.6; b.position.y = BT[1] + .005 + .1 * (1 - sstep(14.9, 15.5, t)); } }; },
  run(F, t) { const D = F.set; D.moon = .28; D.take = D.eye = 0; D.whale = 1; D.shoal = -40; D.lampOn = () => .3; D.grow = key([[0, .02], [1.4, .1, 1.6], [3.2, 1, 4.6]], t); D.weed.forEach(w => { w.visible = false; }); } },

/* ---------- blue paper: what she did not see ---------- */
{ at: 118, set: 'shop', paper: 1, light: BLUE,
  cam: [
    [0, { p: [3.0, 1.5, -2.55], l: [1.0, .98, .1], fov: 38, hand: 0, keyK: .7, to: { p: [2.92, 1.48, -2.45] }, ease: 'lin' }],
    [2.6, { p: [.42, 1.06, .46], l: [.42, .77, .05], fov: 28, hand: 0 }],
    [4.4, { on: 'albie', size: .72, dir: 140, hand: 0, keyK: 1.4, keyC: '#fff' }],
  ],
  cast: {
    r6wren: [[0, 'sit', 2.45, -.98, .45, 2.9, 'chairmend'], [0, 'hold', 'R', 'needle'], [0, 'look', [2.7, .76, -1.55]], [0, 'mood', 'stern']],
    albie: [[0, 'at', .35, .72, 2.9], [0, 'look', [.42, .78, .06]], [0, 'pose', 'reach'], [0, 'mood', 'calm'], [1.4, 'look', 'r6wren'], [4.4, 'pose', 'heart'], [4.4, 'look', 'r6wren'], [4.6, 'mood', 'smile']],
  },
  say: [[.4, 'r7wren', 'I thought I had lost the other.', { d: 2.4 }]],
  music: [[.1, 'lullaby', { mood: 'whistle', tempo: 60, dur: 6 }]], sfx: [[0, 'clock', { dur: 6.2 }], [1, 'stitch', { n: 2 }], [3.5, 'tick']], house: [[3.4, 'gasp', 1], [4.4, 'sob', 3]],
  add(B) {
    const k = B.k; k.group({ x: 2.45, z: -.98 }, () => { k.cyl(.17, .17, .05, '#a3805c', { y: .4, seg: 16 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; k.tube([[Math.cos(a) * .1, .41, Math.sin(a) * .1], [Math.cos(a) * .17, 0, Math.sin(a) * .17]], .022, '#6d4e37', { seg: 6 }); } });
    B.put(q => { q.box(.34, .012, .22, '#efe6cf', { r: 0 }); R6.button(q, .058, { x: -.082, y: .012 }); q.box(.3, .002, .012, '#6f86b4', { y: .0125, z: -.095, r: 0 }); for (const s of [-1, 1]) q.ball(.006, '#6f86b4', { x: .082 + s * .014, y: .013 }); }, { x: .42, y: .765, z: .06, ry: .1 }); const b = B.put(q => R6.button(q, .058), { x: .5, y: .777, z: .05 }), hd = B.put(q => { q.ball(.05, '#efc6a4', { sx: .8, sy: .6, sz: 1.2 }); q.tube([[0, -.005, -.03], [.012, -.022, -.085]], .015, '#efc6a4', { seg: 7 }); q.tube([[.028, 0, -.02], [.05, -.02, -.06]], .013, '#efc6a4', { seg: 7 }); q.cyl(.05, .056, .3, '#4a6a9c', { z: .05, rx: PI / 2 - .3, seg: 12 }); }); B.lamp([2.2, 1.75, -1.5], { r: 0, halo: 0, i: 5, far: 5, c: '#cfe0ff' }); B.lamp([.42, 1.0, .1], { r: 0, halo: 0, i: .5, far: 1.2 });
    return { run(F, t) { const u = sstep(3.1, 3.5, t), v = sstep(3.6, 4.4, t); hd.visible = t > 2.6 && t < 4.4; hd.position.set(.5 + v * .1, .83 + (1 - u) * .1 + v * .2, .14 + (1 - u) * .16 + v * .26); b.visible = t < 4.4; if (v > 0) b.position.set(.5 + v * .1, .777 + v * .2, .05 + v * .26); else b.position.set(.5, .777, .05); } };
  },
  run(F) { const D = F.set; D.cover = 0; D.door = 0; D.lampOn = (i) => [.16, 0, .3][i]; } },

/* ---------- coming back for the coat ---------- */
{ at: 124.4, set: 'r7deep', light: [[0, Object.assign({}, HOLLOW, { hemiK: .85, hemiS: '#3aa0a0', fogC: '#0b3a44' })], [9.6, HOLLOW, 3]], wind: [[0, .2]],
  cam: [
    [0, { on: 'r7wren', size: .6, dir: 168, keyK: 1.1, to: { size: .52 }, ease: 'lin', hand: .15 }],
    [5.6, { p: bt(1.5, .85, -1.0), l: bt(.15, .72, 1.2), fov: 40, keyK: .9 }],
    [8.4, { p: bt(-3.6, 1.6, 4.0), l: bt(.2, .7, -.4), fov: 44, to: { p: bt(-2.8, 1.5, 4.2) }, ease: 'lin' }],
    [12.0, { p: bt(.9, .95, -.9), l: bt(.05, .98, 1.1), fov: 40, keyK: 1 }],
  ],
  cast: {
    r7wren: [[0, 'at', .4, -49.35, PI], [0, 'pose', 'kneel'], [0, 'look', BT], [0, 'mood', 'sad'], [3.0, 'mood', 'smile'], [5.6, 'look', BT], [8.0, 'pose', 'comblift'], [8.4, 'look', [.6, -.6, -50.6]], [8.4, 'hold', 'R', 'r7sea'], [11.6, 'pose', 'holdbox'], [12.6, 'look', 'r7pip'], [12.6, 'mood', 'calm']],
    r7pip: [[0, 'at', 1.15, -49.1, -2.7], [0, 'look', 'r7wren'], [0, 'mood', 'sad'], [5.8, 'to', .86, -49.25, { by: 6.6, face: -2.2 }], [6.4, 'pose', 'comfort'], [8.4, 'pose', 'idle'], [8.4, 'look', [0, .4, -51]], [8.4, 'mood', 'open']],
    r7goose: [[0, 'at', -.5, -48.9, 2.6], [0, 'beak', 'r7iron'], [0, 'look', 'r7wren'], [6.6, 'to', -.12, -49.2, { by: 7.4, face: 2.2 }]],
  },
  say: [[.5, 'r7wren', 'You do not take a button...', { d: 1.9 }], [2.5, 'r7wren', 'unless you are coming back for the coat.', { d: 2.9 }], [12.3, 'r7wren', 'Good. Home.', { d: 1.4 }]],
  music: [[.4, 'lullaby', { mood: 'tender', tempo: 58, swell: 1, dur: 13.6 }]], sfx: [[8.6, 'shimmer'], [9.6, 'twang'], [10.6, 'shimmer']], house: [[1, 'sob', 7]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip'], { n: 22 }); const live = (t) => sstep(8.6, 9, t) * (1 - sstep(12.4, 13.2, t)), v = new THREE.Vector3(), hand = (F) => { F.one('r7wren').a.J.handR.getWorldPosition(v); return [v.x, v.y - .05, v.z]; }; for (const [x, z, a] of [[-2.4, -.9, 0], [2.6, -1.2, 1], [.4, -2.2, 2]]) R6.rope(B, () => bt(x, .3 + a * .4, z), (t, F) => hand(F), { w: .009, c: '#7ff5e2', glow: 1.8, sag: -.3, wave: .22, n: 40, k: live }); return {}; },
  run(F, t) { const D = F.set; D.moon = .28; D.grow = 1; D.take = key([[0, 0], [8.8, 1, 4.6]], t); D.eye = 0; D.whale = 1; D.shoal = -40; D.lampOn = () => .3; D.weed.forEach(w => { w.visible = false; }); D.btn.visible = t < 8.4; } },

/* ---------- lights out ---------- */
{ at: 139, set: 'r7deep', light: [[0, DEEP], [.6, Object.assign({}, HOLLOW, { hemiK: .62 }), 6]], wind: [[0, .2]],
  cam: [
    [0, { p: [-1.7, 1.5, -40.6], l: [.2, 2.4, -26], fov: 50, hand: .2 }],
    [4.0, { on: ['r7wren', 'r7pip'], size: 1.05, dir: 14, keyK: 1.15 }],
    [6.6, { p: Y(2.5, -34.7, .62), l: Y(1.45, -36.7, .5), fov: 36, keyK: 1.2, hand: .1 }],
    [8.4, { p: [5.9, 1.5, -28.6], l: [4.9, 1.95, -26.4], fov: 40, hand: .1, to: { fov: 34 } }],
  ],
  cast: {
    r7wren: [[0, 'at', -.4, -37.8, 0], [0, 'look', [0, 3, -26]], [0, 'hold', 'R', 'r7sea'], [4.0, 'look', [0, 7, -30]], [4, 'mood', 'wary']],
    r7pip: [[0, 'at', .5, -37.5, 0], [0, 'look', [0, 3, -26]], [4.0, 'mood', 'fear'], [4.4, 'look', 'r7wren'], [6.6, 'look', 'r7goose']],
    r7goose: [[0, 'at', 1.5, -36.6, .3], [0, 'beak', 'r7iron'], [6.8, 'look', 'lens'], [7.5, 'beak', null], [7.6, 'up', 9, 1.3]],
  },
  say: [[4.2, 'r7pip', 'Who is turning off the...', { d: 1.3 }], [5.6, 'r7wren', 'She is.', { d: .9 }]],
  music: [[.2, 'moon', { mood: 'cold', tempo: 60, dur: 6 }]], sfx: [[.5, 'lampoff'], [1.1, 'lampoff'], [1.7, 'lampoff'], [2.3, 'lampoff'], [2.9, 'lampoff'], [3.5, 'lampoff'], [7.5, 'thud'], [7.7, 'pop'], [8.0, 'bubble'], [9, 'snore']],
  house: [[1, 'lean', 4], [7.6, 'laugh', 2], [9.4, 'gasp', 1.4]],
  add(B) { R7.bubbles(B, ['r7wren', 'r7pip'], { n: 22 }); const m = FILM.props.r7iron(), i = B.put(k => { k.group({ y: .06, s: .9 }, () => { k.slab([[-.1, -.05], [.06, -.055], [.15, 0], [.06, .055], [-.1, .05]], .05, '#939dab', { rx: PI / 2, bevel: .008, tex: 7 }); k.tube([[-.07, .02, 0], [-.07, .1, 0], [.05, .1, 0], [.05, .02, 0]], .013, '#6d4e37', { seg: 6 }); }); }, { x: 1.6, y: 0, z: -36.35, ry: .4 }); void m; const y0 = R7.bed(1.6, -36.35); B.lamp([-.5, 1.1, -37.4], { r: 0, halo: 0, i: .9, far: 4, c: '#7ff5e2' }); return { run(F, t) { i.visible = t > 7.5; i.position.y = y0 + .45 * (1 - sstep(7.5, 7.85, t) ** 2); } }; },
  run(F, t) { const D = F.set; D.moon = 1 - .82 * sstep(.4, 6, t); D.grow = 0; D.take = 0; D.whale = 1; D.shoal = -40; D.lampOn = (i) => { const q = .5 + (i < 7 ? i : i) * .4; return 1 - sstep(q, q + .16, t) * (.96 - .2 * (t < q + .3 ? Math.abs(Math.sin(t * 40)) : 0)); }; D.eye = key([[0, 0], [9.0, .85, .6]], t); D.wh.look(0, 0); } },

/* ---------- a lift ---------- */
{ at: 149, set: 'r7rise', light: { like: 'under', hemiK: 1.0, sunK: .5, keyK: .9, fogC: '#0b3244', low: '#04161f', top: '#12586a', fogN: 16, fogF: 80, bloom: 1.05, expo: 1.12 }, wind: [[0, 2.4]],
  cam: [
    [0, { p: [17, -7, 27], l: [0, .5, 0], fov: 44, to: { p: [21, -1, 23], l: [0, 1, 0] }, ease: 'lin', hand: .2 }],
    [4.6, { p: [4.4, 4.3, 3.5], l: [2.1, 4.1, 0], fov: 34, to: { p: [5.0, 4.6, 2.7] }, ease: 'lin', keyK: 1 }],
    [7.6, { p: [6.4, 4.6, 1.2], l: [2.6, 4.15, 0], fov: 26, keyK: 1.1 }],
    [9.6, { p: [-9, 9, 11], l: [2.5, 1.2, -1], fov: 50, to: { p: [-11.5, 5, 12], l: [3, 3, -1] }, ease: 'lin' }],
  ],
  cast: {
    r7wren: [[0, 'at', 1.5, 0, PI / 2], [0, 'pose', 'ride'], [0, 'hold', 'R', 'r7sea'], [0, 'mood', 'calm'], [4.6, 'look', [4, 6, 8]], [6, 'mood', 'smile']],
    r7pip: [[0, 'at', 2.4, 0, PI / 2], [0, 'pose', 'ride'], [0, 'mood', 'open'], [4.8, 'look', [6, 4, 9]], [7.6, 'look', [9, 6, 2]]],
    r7goose: [[0, 'at', 3.4, .1, PI / 2], [0, 'neck', 1], [0, 'pose', 'sit']],
  },
  say: [[7.8, 'r7pip', 'This is the best...', { d: 1.5 }]],
  music: [[.1, 'wren', { mood: 'grand', tempo: 84, swell: 1, dur: 13.6 }]], sfx: [[0, 'bubble'], [1, 'bubble'], [2, 'shimmer'], [4.8, 'bubble'], [6.4, 'shimmer'], [10, 'shimmer'], [11.6, 'gust', { dur: 2 }]],
  house: [[.4, 'gasp', 2.6], [10, 'clap', 3]], fade: [[13.2, 'out', .7]],
  add(B) { const v = new THREE.Vector3(); R6.rope(B, (t, F) => { F.one('r7wren').a.J.handR.getWorldPosition(v); return [v.x, v.y, v.z]; }, () => [-19, -7.5, 2.5], { w: .02, c: '#9ffff0', glow: 2, sag: .6, wave: .7, n: 60 }); return {}; },
  run(F, t) { const D = F.set; D.moon = .5; D.glow = 1; D.eye = .8; } },

/* ---------- three ---------- */
{ at: 163, set: 'harbour', light: Object.assign({}, NIGHT, { hemiK: .72, stars: 1, keyK: .95, fogC: '#111a32', top: '#080f28', mid: '#101a3c' }), wind: [[0, .15]],
  cam: [
    [0, { p: [-3.4, .7, 14.4], l: [-.9, 1.5, 4], fov: 38, hand: .15, to: { p: [-2.8, .7, 13.4] }, ease: 'lin' }],
    [3.6, { p: [-.35, 1.15, -3.1], l: [-1.25, 1.0, .2], fov: 40, keyK: 1.15, hand: .15 }],
    [6.6, { p: [-1.7, 1.1, 1.6], l: [-2.9, .86, -1.3], fov: 38, keyK: 1.1 }],
    [9.6, { p: [-2.0, 1.5, -3.6], l: [-14, 24.5, 60], fov: 16, hand: .1 }],
    [11.9, { on: 'wren', size: .62, dir: -8, keyK: 1.15 }],
    [14.0, { p: [-2.2, 2.2, 4.4], l: [-2.6, 1.6, -4], fov: 38, to: { p: [-2.0, 4.6, 12], l: [-2.4, 2.6, -8] }, ease: 'io' }],
  ],
  cast: {
    r7wren: [[0, 'at', -.6, 5, -1.2], [0, 'up', 0], [0, 'pose', 'ride'], [3.6, 'off']], r7pip: [[0, 'at', .3, 5, -1.2], [0, 'pose', 'ride'], [3.6, 'off']], r7goose: [[0, 'at', 1.2, 5, -1.2], [3.6, 'off'], [6.6, 'on'], [6.6, 'at', -3.6, -.75, .3], [3.6, 'neck', .8], [7.6, 'look', 'lens'], [9.6, 'look', [-14, 24, 60]]],
    wren: [[0, 'off'], [6.6, 'on'], [0, 'at', -3.05, -1.3, .35], [3.6, 'hold', 'R', 'r7sea'], [6.6, 'pose', 'holdbox'], [6.6, 'look', [-2.9, .8, -.9]], [9.4, 'look', [-14, 24, 60]], [11.9, 'mood', 'stern'], [12.6, 'look', 'pip'], [14.6, 'face', PI, .6], [14.6, 'look', null], [14.6, 'pose', 'idle']],
    pip: [[0, 'off'], [6.6, 'on'], [0, 'at', -2.35, -1.35, -.2], [6.6, 'look', [-2.9, .8, -.9]], [6.6, 'mood', 'smile'], [9.4, 'look', [-14, 24, 60]], [9.4, 'mood', 'sad'], [12, 'look', 'wren'], [14.8, 'face', PI, .6], [14.8, 'look', null]],
    bramble: [[0, 'at', -.95, -.75, PI - .2], [0, 'hold', 'L', 'notebook'], [0, 'hold', 'R', 'pencil'], [0, 'pose', 'jot'], [0, 'mood', 'sleepy'], [0, 'look', [-.8, .3, -1.6]]],
    moon: [[0, 'size', 7], [0, 'sky', -30, 56, 140], [0, 'dim', 1], [0, 'cold', .6], [0, 'mood', 'sad']],
  },
  say: [[4.3, 'bramble', 'Nothing... to... report.', { d: 2.0 }], [7.0, 'wren', 'That is three.', { d: 1.5 }], [9.9, 'pip', 'She is nearly...', { d: 1.2 }], [12.3, 'wren', 'Now we need hands.', { d: 1.6 }]],
  cards: [[14.6, 1.9, { style: 'soft', big: 'End of reel seven.', size: 58, at: .86 }]], fade: [[0, 'in', .9], [16.1, 'out', .9]],
  music: [[6.8, 'wren', { mood: 'soft', tempo: 66, dur: 4 }], [11.8, 'wren', { mood: 'proud', tempo: 80, swell: 1, dur: 5 }]], sfx: [[.4, 'splash'], [1.0, 'gust', { dur: 1.6 }], [3.8, 'snore', { soft: 1 }], [5.4, 'gust', { dur: 1.2 }], [0, 'sea', { dur: 16, vol: .2 }]],
  house: [[1, 'gasp', 1.4], [5, 'laugh', 2.2], [14.6, 'clap', 2.4]],
  add(B) { const W = R7.whale(B); W.g.rotation.y = PI - .4; B.burst({ t0: 1.0, at: [-5.6, 1.4, 2.6], vel: [0, 4.6, 0], spread: [.9, 1.4, .9], g: -4, drag: .3, n: 160, life: 2, size: .09, stag: .5, col: '#cfe6f4', k: .5 }); B.burst({ t0: 5.4, at: [-1.4, 1.2, 5.2], vel: [0, 4.6, 0], spread: [.9, 1.4, .9], g: -4, drag: .3, n: 160, life: 2, size: .09, stag: .5, col: '#cfe6f4', k: .5 }); return { run(F, t) { const a = t < 3.6; W.g.position.set(a ? 0 : -1.5, a ? -3.4 + 1.2 * sstep(0, 1.6, t) : -2.6 - 1.2 * sstep(7, 12, t), a ? 5 : 6.4); W.g.visible = t < 13; W.eye(.8); W.swim(.3); const y = W.g.position.y + 2.56; for (const id of ['r7wren', 'r7pip', 'r7goose']) if (a) { const q = F.one(id); if (q) q.a.root.position.y = y; } } }; },
  run(F) { const D = F.set; still(D); D.lampOn = (i) => (i === 99 ? .12 : i === 2 ? .8 : .25); D.houseOn = (i) => (i % 5 ? 0 : .35); } },
] });
}
