/* ============================================================
   SMALL THINGS LEFT ABOUT: a basket, a log to sit on, a log to carry, a busker's pitch, a plain sign.
   ============================================================ */
{
const BARK = '#6b4f38', CUT = '#c79c68', WICK = ['#b98a4e', '#a87a42', '#c79a5e'];
/** A length of trunk lying along x, its cut ends showing their rings. */
function trunk(k, len, r, o) {
  o = o || {}; k.group({ x: o.x || 0, y: (o.y || 0) + r * .92, z: o.z || 0, ry: o.ry || 0 }, () => {
    k.group({ x: -len / 2, rz: -Math.PI / 2 }, () => { k.cyl(r, r * .94, len, BARK, { seg: 12 }); for (const y of [-.012, len + .004]) { k.cyl(r * .86, r * .86, .012, CUT, { y, seg: 12 }); k.cyl(r * .5, r * .5, .016, '#a97c4c', { y: y - .002, seg: 10 }); k.cyl(r * .3, r * .3, .02, CUT, { y: y - .004, seg: 8 }); } });
    k.cyl(r * .3, r * .22, r * .9, BARK, { x: len * .2, y: r * .6, rx: -.5, seg: 7 }); for (let i = 0; i < 5; i++) k.lump(.05 + k.R() * .05, ['#5d7a38', '#74904a'][i & 1], { det: 1, x: (k.R() - .5) * len * .8, y: r * .82, z: (k.R() - .5) * r, sy: .4 });
  });
}
V.model(['log-seat', 'logseat'], (k, o) => { const w = Math.max(1, o.w * .92); trunk(k, w, .19, { z: .02, ry: .04 }); for (const x of [-w * .34, w * .34]) k.lump(.12, '#8b8577', { det: 1, x, y: .03, z: .16, sy: .6 }); k.box(.2, .02, .26, '#8c3b36', { x: -w * .2, y: .39, z: .03, ry: .2, r: .008 }); k.cyl(.035, .045, .08, '#d8cdb8', { x: w * .32, y: .37, z: 0, seg: 8 }); });
V.model('log', (k) => trunk(k, .8, .13));
V.model('basket', (k) => {
  for (let j = 0; j < 5; j++) k.cyl(.15 + j * .012, .162 + j * .012, .042, WICK[j % 3], { y: j * .042, seg: 14 }); k.cyl(.185, .185, .02, '#7e5930', { y: .205, seg: 14 }); k.tube([[-.18, .2, 0], [-.15, .38, 0], [0, .45, 0], [.15, .38, 0], [.18, .2, 0]], .014, '#8a6236', { seg: 5 });
  for (const [x, z, c] of [[-.07, .05, '#b5382c'], [.07, .04, '#7f9a3a'], [0, -.07, '#c4552f'], [.01, .1, '#d0913a']]) k.ball(.066, c, { x, y: .235, z, seg: 9, rows: 6 }); k.sheet ? k.box(.14, .012, .12, '#efe4cc', { x: .12, y: .22, z: -.05, rz: -.4, r: .004 }) : 0;
});
/* Four instruments that have been put down in a hurry. The fiddle has three strings. */
V.model(['busker', 'busker-pitch'], (k, o) => {
  const w = Math.max(2, o.w || 2.6), at = i => -w * .39 + i * w * .26; k.box(w * .94, .02, .62, '#7a3a35', { y: 0, r: .008 }); k.box(w * .86, .024, .5, '#9a5142', { y: 0, r: .008 });
  k.group({ x: at(0), y: .02 }, () => { for (const a of [0, 2.1, 4.2]) k.cyl(.02, .02, .3, BARK, { x: Math.cos(a) * .11, z: Math.sin(a) * .11, seg: 6 }); k.cyl(.17, .17, .045, '#8a6a48', { y: .29, seg: 12 }); k.group({ y: .37, rz: .1, ry: .3 }, () => { k.lump(.1, '#96502a', { det: 2, lump: .02, x: -.09, sy: .38 }); k.lump(.08, '#96502a', { det: 2, lump: .02, x: .04, sy: .4 }); k.box(.26, .025, .03, '#3c2a20', { x: .2, y: .02, r: .006 }); k.ball(.026, '#96502a', { x: .33, y: .03, seg: 7, rows: 5 }); }); });
  k.group({ x: at(1), y: .02, ry: -.12 }, () => { k.box(.36, .3, .28, '#8a6a45', { r: .015 }); k.box(.38, .04, .3, '#6d5236', { y: .13, r: .01 }); k.box(.3, .13, .16, '#a23a30', { y: .3, r: .02 }); for (let i = 0; i < 6; i++) k.brick(.012, .14, .165, '#e6d8bc', { x: -.09 + i * .036, y: .298 }); for (let i = 0; i < 4; i++) k.ball(.012, '#e8d9a8', { x: .12, y: .33 + i * .024, z: .085, seg: 6, rows: 4 }); });
  k.group({ x: at(2), y: .02, ry: .1 }, () => { k.box(.4, .1, .26, '#5c2430', { r: .02 }); k.box(.4, .24, .03, '#6d2c38', { y: .08, z: -.13, rx: -.25, r: .015 }); k.box(.35, .02, .21, '#a8473f', { y: .09, r: .006 }); for (let i = 0; i < 7; i++) k.cyl(.022, .022, .01, i === 4 ? '#8a8f94' : '#d9a93c', { x: (k.R() - .5) * .28, y: .105, z: (k.R() - .5) * .15, seg: 8 }); });
  k.group({ x: at(3), y: .02 }, () => { k.group({ y: .2, rx: Math.PI / 2 - .25 }, () => { k.cyl(.2, .2, .16, '#8c3b36', { y: -.08, seg: 16 }); k.cyl(.185, .185, .012, '#eadfc6', { y: .078, seg: 16 }); }); k.tube([[-.1, .4, .12], [.16, .5, .16]], .012, '#c9a878', { seg: 5 }); k.ball(.026, '#e9dcc0', { x: .16, y: .5, z: .16, seg: 7, rows: 5 }); });
});
/* A plain post and board. Somebody has painted out what it said and started again. */
V.model('sign', (k) => { k.group({ rz: .05 }, () => { k.box(.08, .86, .07, '#7a5a3c', { r: .012 }); k.box(.62, .26, .05, '#c3a477', { x: .06, y: .52, z: .05, rz: -.07, r: .012 }); k.box(.4, .1, .012, '#d9c7a0', { x: .02, y: .6, z: .08, rz: -.03, r: .004 }); for (const [x, y, l] of [[-.08, .67, .22], [.06, .61, .3]]) k.brick(l, .018, .008, '#5a4030', { x, y, z: .09, rz: -.07 }); }); for (const x of [-.12, .1]) k.lump(.08, '#8b8577', { det: 1, x, y: .02, z: .05, sy: .6 }); });
V.model('crate-gift', (k) => { k.box(.42, .32, .36, '#b8875a', { r: .012 }); k.box(.435, .325, .06, '#a5373a', { r: .004 }); k.box(.06, .325, .375, '#a5373a', { r: .004 }); });
}
