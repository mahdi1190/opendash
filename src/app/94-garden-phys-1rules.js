/* ============================================================
   LOOSE THINGS: what in the garden can be pushed, kicked, thrown and rolled, and how heavy it is. Everything goes by KIND: a thing of
   the map whose kind is in GARDEN_LOOSE_MAP, one laid beside it (GARDEN_LOOSE_BESIDE), or one somebody made (a snowball).
   The simulation is 94-garden-phys-0sim.js, the garden round it 94-garden-phys-2world.js, friends 94-garden-phys-3live.js, the
   pictures src/vale3d/79-zphys.js, the guide docs/dev/GARDEN_PHYSICS.md.
     m heavy (a football .45, a full barrel 9), bounce, mu grip, roll how soon it stops rolling, float under 1 swims, mat its sound,
     carry you can take it in your hands, kick how fast a kick sends it, words what it is called, wake how hard a touch must be
   ============================================================ */
const GARDEN_LOOSE = Object.freeze({
  football:  { name: 'the football', shape: 'ball', r: .125, m: .45, bounce: .62, mu: .6, roll: .55, drag: .12, float: .2, mat: 'leather', carry: 1, kick: 7 },
  beachball: { name: 'the beach ball', shape: 'ball', r: .21, m: .14, bounce: .72, mu: .5, roll: .5, drag: .85, float: .08, mat: 'air', carry: 1, kick: 6.4 },
  woodball:  { name: 'the wooden ball', shape: 'ball', r: .085, m: 1.1, bounce: .3, mu: .5, roll: .5, drag: .02, float: .7, mat: 'wood', carry: 1, kick: 4.6 },
  woolball:  { name: 'the ball of wool', shape: 'ball', r: .09, m: .1, bounce: .25, mu: .8, roll: 1.3, drag: .6, float: .6, mat: 'cloth', carry: 1, kick: 4.4 },
  pumpkin:   { name: 'the pumpkin', shape: 'ball', r: .17, m: 4.5, bounce: .12, mu: .8, roll: 1.9, drag: .02, float: .7, mat: 'gourd', carry: 1, kick: 2.6 },
  snowball:  { name: 'the snowball', shape: 'ball', r: .1, m: .7, bounce: .02, mu: .9, roll: 1.6, drag: .05, float: .7, mat: 'snow', carry: 1, kick: 3.6, breaks: 3.1, made: 1 },
  barrel:    { name: 'the barrel', shape: 'cyl', r: .22, hy: .29, m: 9, bounce: .12, mu: .55, roll: .5, drag: .02, float: .45, mat: 'barrel', kick: 2.8 },
  keg:       { name: 'the keg', shape: 'cyl', r: .13, hy: .17, m: 3.2, bounce: .15, mu: .55, roll: .5, drag: .02, float: .45, mat: 'barrel', carry: 1, kick: 2.4 },
  crate:     { name: 'the crate', shape: 'box', hx: .23, hy: .16, hz: .17, m: 6, bounce: .08, mu: .55, roll: 1, drag: .02, float: .5, mat: 'wood', carry: 1, kick: 1.6 },
  sack:      { name: 'the sack', shape: 'box', hx: .2, hy: .12, hz: .15, m: 10, bounce: 0, mu: .85, roll: 2, drag: .05, float: 1.4, mat: 'cloth', carry: 1, kick: 1 },
  bucket:    { name: 'the bucket', shape: 'cyl', r0: .09, r1: .125, hy: .12, m: 1.3, bounce: .25, mu: .5, roll: .8, drag: .03, float: .5, mat: 'tin', carry: 1, kick: 3.4 },
  basket:    { name: 'the basket', shape: 'cyl', r0: .13, r1: .17, hy: .1, m: 1, bounce: .15, mu: .7, roll: 1.1, drag: .05, float: .35, mat: 'wicker', carry: 1, kick: 3 },
  churn:     { name: 'the milk churn', shape: 'cyl', r0: .12, r1: .08, hy: .24, m: 7, bounce: .12, mu: .5, roll: .6, drag: .02, float: .7, mat: 'tin', kick: 1.6 },
  chair:     { name: 'the chair', shape: 'box', hx: .16, hy: .31, hz: .16, m: 3, bounce: .1, mu: .5, roll: 1.5, drag: .04, float: .5, mat: 'wood', carry: 1, kick: 2, seat: .32, slim: 1 },
  stool:     { name: 'the stool', shape: 'cyl', r: .14, hy: .16, m: 2.2, bounce: .12, mu: .5, roll: 1.2, drag: .03, float: .5, mat: 'wood', carry: 1, kick: 2.4, seat: .32 },
  skittle:   { name: 'the skittle', shape: 'cyl', prof: [[0, .035], [.14, .055], [.34, .07], [.56, .052], [.74, .03], [.87, .04], [1, .02]], hy: .17, m: .8, bounce: .35, mu: .45, roll: .8, drag: .02, float: .6, mat: 'wood', carry: 1, kick: 3.4 },
});
const GARDEN_LOOSE_IDS = Object.freeze(Object.keys(GARDEN_LOOSE));
/** The map's own kinds that are loose, and as what: [kind, a size other than the kind's own?]. A model whose shape is its own keeps it (`own`: the map's model is drawn, not ours). */
const GARDEN_LOOSE_MAP = Object.freeze({ barrel: 'barrel', keg: 'keg', crate: 'crate', sack: 'sack', bucket: 'bucket', pail: 'bucket', pumpkin: 'pumpkin', chair: 'chair', 'cafe-chair': 'chair', stool: 'stool', churn: 'churn', 'milk-churn': 'churn', ball: 'football', football: 'football', beachball: 'beachball', skittle: 'skittle' });
/** What stands loose beside a thing of a kind: [loose kind, along it, in front of it (units, in the thing's own turn), turned degrees]. Somebody left it there for a reason: the pump's bucket, the inn's barrels, the cooper's work. */
const GARDEN_LOOSE_BESIDE = Object.freeze({
  'hand-pump': [['bucket', .62, .28, 20]], 'ld-pump': [['bucket', .85, .35, 0]], 'well-ladder': [['bucket', .95, .3, 0]], trough: [['bucket', .9, .1, 40]], 'yard-trough': [['bucket', 1.05, .3, 40]],
  'market-stall': [['crate', -.62, 1.12, 8], ['pumpkin', .35, 1.1, 0], ['basket', .82, 1.05, 0]], 'crate-stack': [['crate', .92, .2, 25]], sacks: [['sack', .85, .1, 70]], 'barrel-roll': [['barrel', .8, .15, 0]], 'ld-barrels': [['keg', 1.5, .5, 0]],
  scarecrow: [['pumpkin', .55, .3, 0], ['pumpkin', .8, .02, 100]], haystack: [['bucket', 1.15, .55, 0]], 'chopping-block': [['basket', .78, .35, 0]], 'draughts-table': [['stool', -.78, 0, 0], ['stool', .78, 0, 0]], 'feeding-table': [['stool', .65, .25, 0]],
  stable: [['bucket', 1.5, 1.6, 0], ['sack', 1.1, 1.55, 15]], 'ld-barn': [['churn', 1.9, 1.85, 0], ['churn', 1.62, 1.95, 0]], inn: [['barrel', 1.75, 1.95, 0], ['keg', 2.15, 1.9, 0]], bakery: [['sack', 1.7, 1.75, 10], ['sack', 1.3, 1.78, 100]], schoolhouse: [['football', 1.2, 2, 0]], skittles: [['woodball', .85, 1.2, 0]], 'spinning-wheel': [['woolball', .6, .35, 0], ['stool', 0, .6, 0]],
});
const GPX = Object.freeze({
  most: 48,          // things somebody made that may lie about at once (the oldest goes)
  near: 26,          // units round you in which things move by themselves
  home: 600,         // s without anybody near before a thing goes back where it belongs
  homeFar: 13,       // units: nobody nearer than this
  sec: 10, min: 420, // messages a page may send
  every: .19, thin: .5, // s between two words about a thing that is moving
  vmax: 12, ease: .16, ahead: .06, jump: 2.4, lost: 2,
});
const GPX_ID = /^[a-z0-9][a-z0-9.-]{0,27}$/;
/** A thing somebody made says its kind in its own name (`s2x4k.snowball`), so a friend who never saw it can draw it. */
function gardenLooseKindOf(id) { const i = String(id).lastIndexOf('.'), k = i > 0 ? String(id).slice(i + 1) : ''; return GARDEN_LOOSE[k] && /^s\d/.test(id) ? k : ''; }
/* a row on the wire: "id,n,own,st,x,y,h,qx,qy,qz,qw[,vx,vh,vz,wx,wy,wz]" all whole numbers but the id. x and y in hundredths of a cell, h of a unit, the turn in 1/99, speeds in 1/50, spin in 1/10.
   st: 1 at rest, 2 a knock (heard and seen), 4 home (forget it), 8 in somebody's hands, 16 thrown or kicked, 32 broken, 64 and 128 its floor */
const GPX_ST = Object.freeze({ rest: 1, knock: 2, home: 4, held: 8, kick: 16, broke: 32 });
function gardenLooseRow(o, st) {
  const b = o.b, R = Math.round, q = b.q, L = [o.id, o.n, o.own, st | o.s << 6, R(b.x * 100), R(b.z / .8 * 100), R(b.h * 100), R(q[0] * 99), R(q[1] * 99), R(q[2] * 99), R(q[3] * 99)];
  if (!(st & 45)) L.push(R(b.vx * 50), R(b.vh * 50), R(b.vz * 50), R(b.wx * 10), R(b.wy * 10), R(b.wz * 10)); return L.join(',');
}
function gardenLooseRead(s) {
  const L = String(s).split(','), v = L.slice(1).map(Number); if (L.length !== 11 && L.length !== 17) return null; const n = Math.sqrt(v[6] * v[6] + v[7] * v[7] + v[8] * v[8] + v[9] * v[9]) || 1;
  return { id: L[0], n: v[0], own: v[1], st: v[2] & 63, s: v[2] >> 6, x: v[3] / 100, z: v[4] / 100 * .8, h: v[5] / 100, q: [v[6] / n, v[7] / n, v[8] / n, v[9] / n], vx: (v[10] || 0) / 50, vh: (v[11] || 0) / 50, vz: (v[12] || 0) / 50, wx: (v[13] || 0) / 10, wy: (v[14] || 0) / 10, wz: (v[15] || 0) / 10 };
}
