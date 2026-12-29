/* ============================================================
   THE LOOK OF THE HOUR. What the sun, the sky and the lamps give (90-stage.js, 88-sky.js) is weighed here as a painter would, and the finished picture gets the colours of its hour (80-air.js).
   Everything is one table by the hour (the bent one: 6 sunrise, 19 sunset), leaned on by the weather, the snow on the ground and the season. No pass and no picture is added: only numbers change.
     V.grade.k     0: the light without this, 1: with it (to look at both, and to time both)
     V.grade.rows  key, kk  the colour of the sun or the moon, and how much of it     sun  how strong the sun or the moon is        fill how much the open sky fills the shade     cool, ck  the colour of that shade, and how much of it
                   warm, wk  what the ground throws back         exp  how far the eye is open                   lo, hi    the tint of the dark and of the bright parts
                   con  contrast    sat, vib  colour: all of it, and more for what has little                   haze      more air between you and the hills
     V.fog         0..1: a foggy day or morning (the page sets it: 94-garden-vale3d.js)
   ============================================================ */
{
const G = V.grade = { k: 1, now: {} }, C = (h) => new THREE.Color(h), c1 = C('#fff'), c2 = C('#fff');
const N = ['h', 'key', 'kk', 'sun', 'fill', 'cool', 'ck', 'warm', 'wk', 'exp', 'lo', 'hi', 'con', 'sat', 'vib', 'haze'];
G.rows = [
  // the dead of night: blue and clear, never grey, never violet; lamps are gold against it
  [0,    '#9ccfee', .85, 1.45, 1.75, '#3f8ac0', .75, '#26405e', .6, 1.14, [.001, .007, .014], [.99, 1.00, 1.00], .11, 1.06, .12, 0],
  [4.4,  '#9ccfee', .85, 1.45, 1.75, '#438fc0', .75, '#2a4460', .6, 1.14, [.001, .007, .014], [.99, 1.00, 1.00], .11, 1.06, .12, .2],
  // before the sun: the whole land one cool breath, a rose line in the east
  [5.4,  '#b4cfe2', .75, 1.15, 1.20, '#7fabc8', .80, '#5f6a70', .6, 1.10, [.002, .009, .014], [1.02, 1.00, .97], .12, 1.05, .12, .9],
  // first light: long gold, blue shade
  [6.4,  '#ffbe7a', .70, 1.40, .90, '#84b0d0', .80, '#a8845c', .7, 1.10, [.003, .009, .016], [1.05, 1.00, .92], .16, 1.07, .14, .8],
  [7.8,  '#ffd9a0', .50, 1.25, .80, '#93bce0', .65, '#c09464', .6, 1.05, [.003, .009, .016], [1.04, 1.00, .93], .18, 1.08, .15, .35],
  // the high day: clear, a real shade with sky in it
  [10,   '#fff0d0', .30, 1.16, .76, '#a0c8f0', .60, '#cfa066', .5, 1.05, [.003, .008, .016], [1.03, 1.00, .94], .20, 1.08, .16, .1],
  [13,   '#fff2d6', .30, 1.14, .76, '#a2caf0', .60, '#cda068', .5, 1.06, [.003, .008, .016], [1.03, 1.00, .94], .20, 1.08, .18, 0],
  [16,   '#ffe2ac', .30, 1.20, .77, '#9cc2e4', .65, '#d09a5c', .5, 1.05, [.003, .008, .016], [1.05, 1.00, .91], .19, 1.08, .16, .1],
  // the gold hour, then the ember: warm against teal, not purple
  [18,   '#ffbf72', .60, 1.42, .95, '#8fb8cc', .90, '#c99054', .8, 1.10, [.003, .010, .014], [1.05, 1.00, .90], .15, 1.07, .12, .3],
  [19.2, '#ffb068', .60, 1.32, 1.15, '#76a8c0', .90, '#a8805c', .7, 1.16, [.002, .010, .014], [1.05, 1.00, .92], .13, 1.06, .12, .5],
  [20.2, '#b4c0d0', .75, 1.35, 1.50, '#4f8cc0', .85, '#4c647a', .7, 1.18, [.002, .008, .014], [1.01, 1.00, .98], .12, 1.06, .12, .3],
  [21.2, '#9ccfee', .85, 1.45, 1.75, '#3f8ac0', .75, '#26405e', .6, 1.14, [.001, .007, .014], [.99, 1.00, 1.00], .11, 1.06, .12, 0],
  [24,   '#9ccfee', .85, 1.45, 1.75, '#3f8ac0', .75, '#26405e', .6, 1.14, [.001, .007, .014], [.99, 1.00, 1.00], .11, 1.06, .12, 0]];
/* each season's own end of the day: the colour the sky takes round the low sun, and over your head; and what it does to the bright parts all day */
G.seasons = { spring: { mid: '#7fa6c4', anti: '#a5a9c2', hor: '#f0bfa0', hi: [1.00, 1.00, 1.00] }, summer: { mid: '#5f93b4', anti: '#8fa8b4', hor: '#f3b878', hi: [1.01, 1.00, .98] }, autumn: { mid: '#6d8ea6', anti: '#9a9c92', hor: '#e9985c', hi: [1.02, 1.00, .96] }, winter: { mid: '#7ba0c4', anti: '#a4a8b8', hor: '#efb8a2', hi: [.99, 1.00, 1.02] } };
/* under a roof and under the ground */
G.room = { lo: [.012, .007, .004], hi: [1.04, 1.00, .92], con: .18, sat: 1.07, vib: .12, exp: 1.04, ao: '#6b5a50' };
G.under = { lo: [.004, .009, .014], hi: [1.06, 1.00, .90], con: .20, sat: 1.06, vib: .16, exp: 1.08, ao: '#30303c' };
const at = (h) => { let i = 0; const R = G.rows; while (i < R.length - 2 && R[i + 1][0] <= h) i++; const a = R[i], b = R[i + 1], t = sstep(0, 1, (h - a[0]) / (b[0] - a[0])), o = G.now; for (let k = 1; k < N.length; k++) { const n = N[k], x = a[k], y = b[k]; if (typeof x === 'number') o[n] = lerp(x, y, t); else if (typeof x === 'string') (o[n] || (o[n] = C('#000'))).set(x).lerp(c1.set(y), t); else { const q = o[n] || (o[n] = [0, 0, 0]); for (let j = 0; j < 3; j++) q[j] = lerp(x[j], y[j], t); } } return o; };
/* what the last pass is given (80-air.js reads it before every picture) */
const F = G.final = { con: .16, sat: 1.04, vib: 0, vig: 1, lo: C('#000').setRGB(.004, .010, .022), hi: C('#000').setRGB(1.03, 1, .95), ao: C('#000'), th0: 1.05, th1: 2.4, glow: 1, wide: .45 };
const put = (k, con, sat, vib, lo, hi) => { F.con = lerp(F.con, con, k); F.sat = lerp(F.sat, sat, k); F.vib = lerp(F.vib, vib, k); F.lo.lerp(c1.setRGB(...lo), k); F.hi.lerp(c1.setRGB(...hi), k); };
let fog = null, last = 0;
/** At the end of V.setLight, once a picture. */
V.finishLight = function (q, room) {
  const k = G.k, n = q.night, dy = 1 - n, SK = V.sky || {}, W = SK.wet || 0, lying = U.uSnow.value * dy, under = V.underground;
  F.con = lerp(.16, .26, n); F.sat = 1.04; F.vib = 0; F.vig = 1; F.lo.setRGB(.004, .010, .022); F.hi.setRGB(1.03, 1, .95); F.ao.setRGB(.40, .37, .44).lerp(c1.setRGB(.16, .17, .27), n); F.th0 = lerp(1.05, .55, n); F.th1 = lerp(2.4, 1.5, n); F.glow = 1; F.wide = lerp(.45, .8, n); U.uFolk.value.setRGB(.13, .15, .2).multiplyScalar(n);
  { const t = V.t || 0, d = Math.min(.2, Math.max(0, t - last)); last = t; const to = under || room ? 0 : clamp(V.fog || 0, 0, 1); fog = fog == null ? to : fog + (to - fog) * (1 - Math.exp(-d * (V.fogDev != null ? 3 : .12))); }
  if (U.uFoot.value.w > .5) U.uFoot.value.w = lerp(lerp(1, 1.5, k), 1, clamp(GFX.aoK, 0, 1));   // (Low and Medium have no soft corners: there the shade at the foot of things is laid on the ground a little deeper)
  const rough = V.wx ? V.wx.storm * .5 : 0; if (k <= 0) { SK.near = fog * 8; SK.haze = fog * 6 + rough; return; }
  if (under || room) { const R = under ? G.under : G.room; put(k, R.con, R.sat, R.vib, R.lo, R.hi); F.ao.lerp(c1.set(R.ao), k); S.r.toneMappingExposure *= lerp(1, R.exp, k); F.th0 = lerp(F.th0, 1.0, k); F.th1 = lerp(F.th1, 2.1, k); if (room) SK.haze = SK.near = 0; return; }
  const o = at(q.h), low = Math.max(sstep(16.6, 18.6, q.h) * (1 - sstep(19.8, 21.2, q.h)), sstep(4.6, 5.6, q.h) * (1 - sstep(6.8, 8.4, q.h))), Z = G.seasons[S.season] || G.seasons.summer, clear = 1 - W;
  // the sun and the shade (over snow by day: a warm sun and a blue shade, so that white has a form)
  S.sun.color.lerp(c1.copy(o.key).lerp(c2.set('#ffe9c8'), .6 * lying), Math.max(o.kk, .6 * lying) * clear * k);
  S.sun.intensity *= lerp(1, lerp(1, o.sun * (1 + .12 * lying), clear) * (1 - .55 * fog * dy), k);
  S.hemi.intensity *= lerp(1, lerp(o.fill, 1, .7 * W * dy) * (1 - .10 * lying * clear) * (1 + .15 * fog), k); S.hemi.color.lerp(c1.copy(o.cool).lerp(c2.set('#c3cfd6'), .7 * W * dy), o.ck * k); S.hemi.groundColor.lerp(c1.copy(o.warm).lerp(c2.set('#d4e0f0'), .8 * lying), o.wk * (1 - .5 * W) * k);
  if (n > 0) U.uSkyCol.value.lerp(c1.copy(o.cool).multiplyScalar(.8), .6 * n * k);
  // the eye: a white land by day needs less of it, a grey sky a little more
  S.r.toneMappingExposure *= lerp(1, o.exp * (1 - .15 * lying) * (1 + .06 * W * dy), k);
  // the two ends of the day in the colours of their season: as bright as they were, of another hue
  { const e = Math.max(low, sstep(.97, .75, n) * sstep(.05, .3, n)) * clear * k, hue = (u, to, a) => { const v = u.value, l = v.r * .3 + v.g * .59 + v.b * .11; c1.set(to); c1.multiplyScalar(l / (c1.r * .3 + c1.g * .59 + c1.b * .11)); v.lerp(c1, a); }; if (e > .01) { hue(U.uSkMid, Z.mid, .8 * e); hue(U.uSkAnti, Z.anti, .8 * e); hue(U.uSkHor, Z.hor, .6 * e * (1 - .5 * n)); S.scene.fog.color.copy(U.uSkHor.value); squeezed(S.scene.background.copy(U.uSkHor.value)); if (SK.mark) SK.mark.copy(S.scene.fog.color); } }
  // a fog: the sky comes down, pale by day and slate by night
  if (fog > .01) { const f = fog * .85; c2.copy(U.uSkHor.value).lerp(U.uSkAnti.value, .5).lerp(c1.set('#d5dadb').multiplyScalar(lerp(.86, .12, n)), .45); for (const u of [U.uSkZen, U.uSkMid, U.uSkHor, U.uSkAnti]) u.value.lerp(c2, f); U.uSkGlow.value.multiplyScalar(1 - .45 * fog); U.uSkStar.value *= 1 - fog; U.uCloud.value *= 1 - fog; S.scene.fog.color.copy(U.uSkHor.value); squeezed(S.scene.background.copy(U.uSkHor.value)); if (SK.mark) SK.mark.copy(S.scene.fog.color); }
  SK.low = fog * 1.2; SK.near = fog * 8; SK.haze = fog * 6 + rough + o.haze * k * clear;
  // the picture
  const hi = [o.hi[0] * Z.hi[0], o.hi[1] * Z.hi[1], o.hi[2] * Z.hi[2]]; for (let j = 0; j < 3; j++) hi[j] = lerp(hi[j], [.99, 1.0, 1.0][j], .75 * W * dy); put(k, o.con - .03 * lying - .06 * fog, o.sat * (1 - .04 * W), o.vib + .04 * W, o.lo, hi);
  F.ao.lerp(c1.copy(o.cool).multiplyScalar(lerp(.30, .22, n)).lerp(c2.setRGB(.30, .20, .14), .5 * dy), .8 * k);
  // only what shines may bloom: by day the sun on water, brass and glass, not a wall and not the snow; by night the lamps
  F.th0 = lerp(F.th0, lerp(1.7 + .7 * lying, .8, n), k); F.th1 = lerp(F.th1, lerp(3.2 + .8 * lying, 2.0, n), k); F.wide = lerp(F.wide, lerp(.45 + .3 * low, .8, n) * (1 + .7 * fog), k);
  // people are lit a little from where you stand, so that a face can be read at any hour
  U.uFolk.value.lerp(c1.setRGB(.24, .23, .25).multiplyScalar(n * .9 + .12 * low), k);
};
}
