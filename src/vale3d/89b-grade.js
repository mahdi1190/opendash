/* ============================================================
   THE LOOK OF THE HOUR. What the sun, the sky and the lamps give (90-stage.js, 88-sky.js) is weighed here as a painter would, and the finished picture gets the colours of its hour (80-air.js).
   Everything is one table by the hour (the bent one: 6 sunrise, 19 sunset), leaned on by the weather, the snow on the ground and the season. No pass and no picture is added: only numbers change.
     V.grade.rows  key, sun   the colour and the strength of the sun or the moon       cool, fill  the colour and the strength of the shade (what the sky gives)
                   warm       what the ground throws back up into it                  exp         how far the eye is open
                   lo, hi     the tint of the dark and of the bright parts            con, sat, vib  contrast, colour, and more colour for what has little
                   haze       more air between you and the hills
                   (how the light falls on a thing, in steps: 05a-light.js)
     V.fog         0..1: a foggy day or morning (the page sets it: 94-garden-vale3d.js)
   ============================================================ */
{
const G = V.grade = { k: 1, now: {} }, C = (h) => new THREE.Color(h), c1 = C('#fff'), c2 = C('#fff');
const N = ['h', 'key', 'sun', 'cool', 'fill', 'warm', 'exp', 'lo', 'hi', 'con', 'sat', 'vib', 'haze'];
G.rows = [
  // the dead of night: a deep clear blue you can read, lamps gold against it
  [0,    '#a9c2ff', 1.30, '#7893ea', 2.00, '#5a68b0', 1.58, [.000, .003, .012], [1.00, 1.00, 1.02], .05, 1.05, .08, 0],
  [4.4,  '#a9c2ff', 1.30, '#7c93ea', 2.00, '#6068b0', 1.58, [.000, .003, .012], [1.00, 1.00, 1.02], .05, 1.05, .08, .1],
  // before the sun: rose in the east over a lilac land
  [5.4,  '#ffb3a4', 1.50, '#b4aeee', 2.60, '#b496bc', 1.62, [.003, .002, .010], [1.02, 1.00, 1.00], .05, 1.02, .05, .4],
  // first light: long gold, violet shade
  [6.4,  '#ffc890', 2.45, '#c2bcf0', 2.70, '#dcb0ac', 1.62, [.003, .002, .010], [1.03, 1.00, .96], .08, 1.02, .05, .3],
  [7.8,  '#ffdfae', 2.45, '#a4b4f6', 2.60, '#d8b8b0', 1.60, [.002, .002, .008], [1.03, 1.00, .96], .08, 1.02, .05, .1],
  // the high day: clean warm light, shade of blue and violet, both with all their colour
  [10,   '#fff0d2', 2.45, '#a4b6f8', 2.60, '#dcc0b2', 1.60, [.002, .002, .006], [1.02, 1.00, .97], .08, 1.02, .05, 0],
  [13,   '#fff2d6', 2.45, '#a4b8f8', 2.60, '#dcc2b2', 1.60, [.002, .002, .006], [1.02, 1.00, .97], .08, 1.02, .05, 0],
  [16,   '#ffe6b2', 2.60, '#a6b8f8', 2.65, '#e2bea4', 1.60, [.002, .002, .008], [1.03, 1.00, .95], .08, 1.02, .05, 0],
  // the gold hour, then the ember: gold and rose, with a soft lilac shade
  [18,   '#ffd08a', 2.95, '#bcbcf2', 2.95, '#ecc8a4', 1.68, [.004, .003, .008], [1.03, 1.00, .95], .07, 1.02, .05, .1],
  [19.2, '#ffbe84', 2.55, '#c4b8f0', 3.05, '#dcb8a8', 1.70, [.004, .003, .010], [1.02, 1.00, .96], .06, 1.01, .05, .2],
  // the afterglow: the sun is gone and the whole sky lights the land, rose going over into lilac
  [20.2, '#ffc0a8', 1.75, '#b4aeee', 2.90, '#bca0b8', 1.68, [.003, .003, .012], [1.01, 1.00, .99], .05, 1.02, .05, .2],
  [21,   '#c8bcf4', 1.45, '#93a0ec', 2.35, '#8a80bc', 1.62, [.002, .003, .012], [1.01, 1.00, 1.01], .05, 1.04, .06, .1],
  [22,   '#a9c2ff', 1.30, '#7893ea', 2.00, '#5a68b0', 1.58, [.000, .003, .012], [1.00, 1.00, 1.02], .05, 1.05, .08, 0],
  [24,   '#a9c2ff', 1.30, '#7893ea', 2.00, '#5a68b0', 1.58, [.000, .003, .012], [1.00, 1.00, 1.02], .05, 1.05, .08, 0]];
/* each season's own end of the day: the colour the sky takes round the low sun, and over your head; and what it does to the bright parts all day */
G.seasons = { spring: { mid: '#7fa6c4', anti: '#a5a9c2', hor: '#f0bfa0', hi: [1.00, 1.00, 1.00] }, summer: { mid: '#5f93b4', anti: '#8fa8b4', hor: '#f3b878', hi: [1.01, 1.00, .98] }, autumn: { mid: '#6d8ea6', anti: '#9a9c92', hor: '#e9985c', hi: [1.02, 1.00, .96] }, winter: { mid: '#7ba0c4', anti: '#a4a8b8', hor: '#efb8a2', hi: [.99, 1.00, 1.02] } };
/* under a roof and under the ground */
G.room = { lo: [.006, .003, .006], hi: [1.02, 1.00, .96], con: .10, sat: 1.10, vib: .12, exp: 1.12, ao: '#6b5a50' };
G.under = { lo: [.004, .005, .016], hi: [1.03, 1.00, .95], con: .12, sat: 1.10, vib: .14, exp: 1.08, ao: '#30303c' };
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
  if (under || room) { const R = under ? G.under : G.room; put(k, R.con, R.sat, R.vib, R.lo, R.hi); F.ao.lerp(c1.set(R.ao), k); S.r.toneMappingExposure *= lerp(1, R.exp, k); F.th0 = lerp(F.th0, 1.0, k); F.th1 = lerp(F.th1, 2.1, k); if (room) { SK.haze = SK.near = 0; S.hemi.intensity *= lerp(1, 1.22, k); } return; }
  const o = at(q.h), low = Math.max(sstep(16.6, 18.6, q.h) * (1 - sstep(19.8, 21.2, q.h)), sstep(4.6, 5.6, q.h) * (1 - sstep(6.8, 8.4, q.h))), Z = G.seasons[S.season] || G.seasons.summer, clear = 1 - W;
  // the sun and the shade: said here outright. Under rain a soft pale light with hardly a sun in it; over snow a little less of both, for white throws it back; the moon as full as it is
  const mo = n > .02 ? lerp(1, .78 + .34 * (SK.moon ? SK.moon.up * SK.moon.k : 1), n) : 1;
  S.sun.color.copy(o.key).lerp(c2.set('#dfe8ff'), .7 * W * dy); S.sun.intensity = o.sun * mo * lerp(1, .42, W * dy) * (1 - .16 * lying) * (1 - .55 * fog * dy);
  S.hemi.color.copy(o.cool).lerp(c2.set('#b9c9f2'), .7 * W * dy); S.hemi.groundColor.copy(o.warm).lerp(c2.set('#aab0cc'), .7 * W * dy).lerp(c2.set('#c4d2f4'), .7 * lying); S.hemi.intensity = o.fill * (1 + .55 * W * dy + .30 * fog * dy) * (1 - .12 * lying * clear);
  U.uSunCol.value.copy(S.sun.color).multiplyScalar(S.sun.intensity / 2.4); U.uSkyCol.value.copy(S.hemi.color).multiplyScalar(lerp(1, .62, n));
  S.r.toneMappingExposure = o.exp;
  // the two ends of the day in the colours of their season: as bright as they were, of another hue
  { const e = Math.max(low, sstep(.97, .75, n) * sstep(.05, .3, n)) * clear * k, hue = (u, to, a) => { const v = u.value, l = v.r * .3 + v.g * .59 + v.b * .11; c1.set(to); c1.multiplyScalar(l / (c1.r * .3 + c1.g * .59 + c1.b * .11)); v.lerp(c1, a); }; if (e > .01) { hue(U.uSkMid, Z.mid, .8 * e); hue(U.uSkAnti, Z.anti, .8 * e); hue(U.uSkHor, Z.hor, .6 * e * (1 - .5 * n)); S.scene.fog.color.copy(U.uSkHor.value); squeezed(S.scene.background.copy(U.uSkHor.value)); if (SK.mark) SK.mark.copy(S.scene.fog.color); } }
  // a fog: the sky comes down, pale by day and slate by night
  if (fog > .01) { const f = fog * .85; c2.copy(U.uSkHor.value).lerp(U.uSkAnti.value, .5).lerp(c1.set('#d5dadb').multiplyScalar(lerp(.86, .12, n)), .45); for (const u of [U.uSkZen, U.uSkMid, U.uSkHor, U.uSkAnti]) u.value.lerp(c2, f); U.uSkGlow.value.multiplyScalar(1 - .45 * fog); U.uSkStar.value *= 1 - fog; U.uCloud.value *= 1 - fog; S.scene.fog.color.copy(U.uSkHor.value); squeezed(S.scene.background.copy(U.uSkHor.value)); if (SK.mark) SK.mark.copy(S.scene.fog.color); }
  SK.low = fog * 1.2; SK.near = fog * 8; SK.haze = fog * 6 + rough + o.haze * k * clear;
  // the picture
  const hi = [o.hi[0] * Z.hi[0], o.hi[1] * Z.hi[1], o.hi[2] * Z.hi[2]]; for (let j = 0; j < 3; j++) hi[j] = lerp(hi[j], [1, 1, 1][j], .75 * W * dy); put(k, o.con - .03 * lying - .06 * fog, o.sat * (1 - .04 * W), o.vib + .04 * W, o.lo, hi);
  F.ao.lerp(c1.copy(o.cool).multiplyScalar(lerp(.30, .22, n)).lerp(c2.setRGB(.30, .20, .14), .5 * dy), .8 * k);
  // only what shines may bloom: by day the sun on water, brass and glass, not a wall and not the snow; by night the lamps
  F.th0 = lerp(F.th0, lerp(1.7 + .7 * lying, .8, n), k); F.th1 = lerp(F.th1, lerp(3.2 + .8 * lying, 2.0, n), k); F.wide = lerp(F.wide, lerp(.45 + .3 * low, .8, n) * (1 + .7 * fog), k);
  // people are lit a little from where you stand, so that a face can be read at any hour
  U.uFolk.value.lerp(c1.setRGB(.24, .23, .25).multiplyScalar(n * .9 + .12 * low), k);
};
}
