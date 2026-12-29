/* ============================================================
   STREET THINGS: what an old market town keeps in its squares: stone guardians, braziers on stone feet, standards for a banner, and the rune stones at the
   ends of its roads. (engine: 54-street-0pool.js; carved in Blender: tools/blender/models/stone.py; where they stand: 55b-heraldry.js, which hangs the cloth)
   ============================================================ */
{
const ST = V.street, { kind, GILT, STONE } = ST, RUNE = ['#8fe9dc', { glow: .34, pure: 1 }], MOSS = '#7da548', CUT = { stone: '#c9bfae', field: '#6f86ad', dark: '#5f6078', rune: RUNE, moss: MOSS }, size = (k) => ['', '~1', '~2'][k.l || 0];
kind('lore-way', '.86 .62 1.45', { v: 3, bend: 0, foot: [-.4, .4, -.3, .3] }, (k, o) => k.as('stone', () => k.sculpt('stone.way' + o.v + size(k), CUT)));
kind('lore-guardian', '.92 .92 2', { v: 2, bend: 0, foot: [-.45, .45, -.45, .45] }, (k, o) => k.as('stone', () => k.sculpt((o.v ? 'stone.owl' : 'stone.badger') + size(k), CUT)));
/** A bowl of fire on a stone foot. */
kind('lore-brazier', '.62 .62 1.3 round', { bend: .004, lamp: [1.2, '#ff9a4a', 6, 0, .85] }, (k) => {
  k.as('stone', () => { k.turn([[0, 0], [.27, 0], [.27, .09], [.2, .13], [.14, .2], [.12, .5], [.15, .56], [.2, .6], [0, .62]], STONE[1], { seg: 8 }); });
  k.as('iron', () => { k.turn([[.06, .6], [.2, .66], [.29, .78], [.31, .9], [.27, .9], [.22, .82], [0, .78]], '#4d5670', { seg: 10 }); k.turn([[.3, .84], [.335, .87], [.335, .92], [.3, .95]], GILT, { seg: 10, m: 'brass' }); });
  for (let i = 0; i < 5; i++) { const a = i * 1.257, r = i ? .11 : 0, h = i ? .26 : .4; k.sway({ d: [.05, .03, .04], top: .84, len: -.4, ph: i * .19 }, () => k.turn([[0, 0], [.09, .05], [.075, h * .45], [.03, h * .8], [0, h]], i % 2 ? '#ff9434' : '#ffbc4e', { top: '#ff5a1c', x: Math.cos(a) * r, z: Math.sin(a) * r, y: .84, seg: 6, glow: 1.5, shade: 0 })); }
});
/** A tall pole with an arm: the banner itself is cloth of 55b-heraldry.js. */
kind('lore-standard', '.56 .56 3.3 round', { bend: 0 }, (k) => {
  k.as('stone', () => { k.turn([[0, 0], [.28, 0], [.28, .1], [.22, .15], [.17, .17], [.15, .36], [.19, .4], [.19, .46], [0, .48]], STONE[0], { seg: 8 }); });
  k.as('wood', () => k.turn([[.062, .46], [.055, 1.2], [.045, 3.05], [0, 3.05]], '#a5683a', { seg: 7 })); k.as('brass', () => { k.turn([[.06, 0], [.075, .03], [.06, .06]], GILT, { y: 1.5, seg: 7, m: 'brass' }); k.ball(.085, GILT, { y: 3.12, seg: 8, rows: 6 }); });
});
}
