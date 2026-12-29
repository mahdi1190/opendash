{
/* ============================================================
   THE CITY'S ROOMS, 4c: SHAPES FOR HOMES. See 3bones-0kit for the tools. size(q, rr) -> [W, H] (or [W, H, 1] under a roof), plan(K) puts the room together:
   heights first, K.open(), then things. L and E are the left and right wall, D where the space at the street door ends.
   ============================================================ */
const C = V.rooms3, BK = C.BK, PI = Math.PI, bone = C.bone;
const ALL = ['oneroom', 'hallparlour', 'basement', 'workshop', 'study', 'sickroom', 'salon', 'dormitory', 'kitchen'], but = (...n) => ALL.filter(t => !n.includes(t));

/* a gallery to sleep on, cupboards under it, a stair at one end */
bone('gallery', { for: but('basement', 'salon'), size: (q, rr) => [rr(8.0, 9.2), rr(2.95, 3.15)], *plan(K) {
  const { L, E, rr } = K, y = rr(1.3, 1.45), w = rr(2.9, 3.4), left = K.mir, a = left ? L : E - w, b = a + w, s = left ? [b, b + y + .15] : [a - y - .15, a]; K.deck(a, b, BK, -.72, y, { face: K.pk(['shelves', 'shelves', 'arches', 'panel']), rail: ['front', left ? 'right' : 'left'] }); K.steps(s[0], s[1], BK, -1.15, 0, y, left ? 'x-' : 'x+', 'stair', { rail: ['front'] }); K.open();
  const up = K.need.sleep.length ? K.take('sleep', 2) : [K.pk(['books', 'bed', 'desk'])]; K.row([...up, 'smallwin', 'trunk'], a + .1, b - .1); const F = left ? [s[1] + .1, E] : [L, s[0] - .1]; K.row([...K.take('heat'), 'win', ...K.take('store', 2)], F[0], F[1]); yield* K.live({ x0: F[0], x1: F[1], z0: -1.5, z1: .6 }, 1); yield* K.live({ x0: left ? L + 1 : s[0], x1: left ? b + 1 : E - .1, z0: -.65, z1: .7 }, 1); K.front(a + .1, b - .1, -.72); yield* K.rest();
} });
/* one half of the floor a few steps up, over a cellar */
bone('split', { for: but('basement'), size: (q, rr) => [rr(7.6, 9.2), rr(2.75, 2.95)], *plan(K) {
  const { L, E, rr } = K, y = rr(.5, .68), x = rr(-.2, .5), z = K.mir ? -1.15 : -.45, run = y + .12; K.deck(x, E, BK, 1.05, y, { face: K.pk(['arches', 'stone', 'boards']), rail: ['left'] }); K.steps(x - run, x, z, z + .85, 0, y, 'x+', 'stair'); K.open();
  K.row([...K.take('sleep', 1), 'win', ...K.take('store', 2)], x + .1, E); K.row([...K.take('heat'), 'smallwin', ...K.take('store', 1)], L, x - .1); yield* K.live({ x0: x + .15, x1: E - .1, z0: -1.4, z1: .7 }, 1); yield* K.live({ x0: L + .1, x1: x - .1, z0: -1.5, z1: .6 }, 1); yield* K.rest();
} });
/* a square hole in the floor to sit in, with the fire at its edge */
bone('pit', { for: ['hallparlour', 'oneroom', 'basement', 'salon', 'kitchen', 'study'], size: (q, rr) => [rr(8.4, 9.5), rr(2.4, 2.65)], *plan(K) {
  const { E, rr } = K, y = -rr(.36, .5), w = rr(2.9, 3.4), x = rr(-.9, E - w - 1.0), run = .5; K.deck(x, x + w, -1.22, 3.5, y, { face: K.pk(['stone', 'tiles', 'boards']) }); K.steps(x, x + run, -.75, .35, y, 0, 'x-', 'stair'); K.steps(x + w - run, x + w, -.75, .35, y, 0, 'x+', 'stair'); K.open();
  const heat = K.take('heat', 1); K.row([heat[0] || 'fire'], x + .6, x + w - .6); K.need.live = K.need.live.filter(n => n !== 'fireside' && n !== 'seat'); for (const s of K.mir ? [-1, 1] : [1, -1]) K.fit([{ t: s > 0 ? 'ct-armchair' : K.pk(['ct-rocker', 'ct-armchair']), dx: 0, dz: 0, ry: -s * .9, st: ['easy', 'sit', .34] }], { x0: x + run + .05, x1: x + w - run - .05, z0: -1.1, z1: .65, x: x + w / 2 + s * .62, z: -.35 }, { m: .02 }); K.rug(x + w / 2, -.1, w - 1.3, 1.1);
  K.row([...K.take('sleep'), 'win', ...K.take('store')], K.L, K.E); yield* K.live(K.all); yield* K.rest();
} });
/* the bed stands on drawers in the corner */
bone('platform', { for: ['oneroom', 'sickroom', 'basement', 'dormitory', 'workshop'], size: (q, rr) => [rr(6.2, 7.4), rr(2.4, 2.6)], *plan(K) {
  const { L, E, rr } = K, y = rr(.42, .58), w = rr(2.3, 2.8), a = K.mir ? L : E - w, b = a + w, sx = K.mir ? b - .8 : a; K.deck(a, b, BK, -.95, y, { face: 'panel', rail: K.pk([['front'], []]) }); K.steps(sx + .02, sx + .78, -.95, -.95 + y + .06, 0, y, 'z-', 'stair'); K.open();
  K.row([K.take('sleep', 1)[0] || 'bed', 'smallwin', 'small'], a, b); K.row([...K.take('heat'), 'win', ...K.take('store'), ...K.take('sleep')], K.mir ? b + .05 : L, K.mir ? E : a - .05); yield* K.live(K.all); yield* K.rest();
} });
/* a wall with an arch: the one room behind the other */
bone('arch', { for: ['hallparlour', 'oneroom', 'study', 'sickroom', 'salon', 'dormitory', 'workshop'], size: (q, rr) => [rr(8.2, 9.5), rr(2.45, 2.75)], *plan(K) {
  const { L, E, rr } = K, x = rr(.1, 1.0); K.wall(x, BK, .8, null, 'arch'); K.open();
  K.row([...K.take('sleep'), 'win', ...K.take('store', K.mir ? 2 : 1)], x + .1, E); K.row([...K.take('heat'), 'win', ...K.take('store')], L, x - .1); yield* K.live({ x0: x + .15, x1: E - .1, z0: -1.4, z1: .65 }, 1); yield* K.live({ x0: L + .1, x1: x - .15, z0: -1.4, z1: .65 }, 2); yield* K.rest();
} });
/* a kitchen as wide as a cupboard, behind half a wall */
bone('corridor', { for: ['kitchen', 'oneroom', 'hallparlour', 'basement'], size: (q, rr) => [rr(7.0, 8.6), rr(2.35, 2.6)], *plan(K) {
  const { L, E, rr } = K, w = rr(2.3, 2.7), x = E - w; K.wall(x, BK, -.35, rr(.95, 1.2), 'half'); K.open();
  K.need.heat = K.need.heat.filter(n => !/range|stove/.test(n)); K.row(['range', 'smallwin', 'low'], x + .1, E); K.fit([{ t: 'ct-table-farm', dx: 0, dz: 0, tops: 'table' }], { x0: x + .1, x1: E - .1, z0: -.95, z1: .5, x: x + w / 2 + .3, z: -.2 }, { m: .02 });
  K.row([...K.take('sleep'), 'win', ...K.take('heat'), ...K.take('store')], L, x - .1); yield* K.live({ x0: L + .1, x1: x - .1, z0: -1.4, z1: .6 }); yield* K.rest();
} });
/* books up a ladder */
bone('mezz', { for: ['study', 'hallparlour', 'oneroom', 'workshop', 'salon'], size: (q, rr) => [rr(7.2, 8.8), rr(3.0, 3.25)], *plan(K) {
  const { L, E, rr } = K, y = rr(1.4, 1.55), w = rr(2.3, 2.9), a = K.mir ? L : E - w, b = a + w, lx = K.mir ? b - .65 : a + .1; K.deck(a, b, BK, -.85, y, { face: 'shelves', rail: ['front', K.mir ? 'right' : 'left'] }); K.steps(lx, lx + .55, -.85, -.45, 0, y, 'z-', 'ladder'); K.open();
  K.row([K.need.sleep.length ? K.take('sleep', 1)[0] : 'books', 'smallwin', 'books'], a, b); K.group(K.pk(['ct-stool', 'ct-trunk']), { x0: a + .1, x1: b - .1, z0: -1.6, z1: -.95 }); K.row([...K.take('heat'), 'win', ...K.take('store'), ...K.take('sleep')], K.mir ? b + .1 : L, K.mir ? E : a - .1); yield* K.live(K.all); yield* K.rest();
} });
/* a bay with a seat in it, one step up */
bone('dais', { for: ALL, size: (q, rr) => [rr(6.8, 8.6), rr(2.45, 2.7)], *plan(K) {
  const { L, E, rr } = K, w = rr(2.5, 3.0), x = K.mir ? rr(L + w / 2 + .1, L + w / 2 + .8) : rr(-.4, E - w / 2 - .8); K.deck(x - w / 2, x + w / 2, BK, -1.0, .19, { face: 'panel' }); K.open();
  if (K.high) K.row(['win'], x - w / 2, x + w / 2); else { K.row(['bay'], x - w / 2, x + w / 2); } if (K.ok(x - .1, BK + .3, 1.1, .3, 0)) { K.put('ct-bench', x - .1, BK + .32); K.sit('sit', x - .3, BK + .34, 0, 'sit', .34); }
  K.row([...K.take('sleep'), ...K.take('heat'), ...K.take('store')], L, E); yield* K.live(K.all); yield* K.rest();
} });
/* the stove stands in the middle and everybody sits round it */
bone('island', { for: ['oneroom', 'hallparlour', 'basement', 'workshop', 'dormitory', 'kitchen'], size: (q, rr) => [rr(6.8, 8.4), rr(2.35, 2.6)], *plan(K) {
  const { rr } = K, S = (dx, dz, t, ry) => ({ t, dx, dz, ry, st: ['easy', 'sit', .34] }); K.open(); K.take('heat', 1); const c = K.pk(['ct-chair-ladder', 'ct-rocker', 'ct-chair-bent']), r = K.fit([{ t: 'ct-tile-stove', dx: 0, dz: 0 }, S(-.95, .1, c, PI / 2 + .1), S(.95, .06, 'ct-chair-ladder', -PI / 2 - .1)], { x0: K.L + .9, x1: K.E - .3, z0: -1.2, z1: .5, x: rr(-.8, 1.0), z: -.55 }, { m: .03 }) || K.fit([{ t: 'ct-tile-stove', dx: 0, dz: 0 }], K.all); if (r) { K.rug(r.x, r.z + .1, 2.4, 1.3); K.fires.push({ x: r.x, z: r.z, t: 'ct-tile-stove', busy: 1 }); K.stand('fire', r.x + .3, r.z + .62, PI + .4, 'warm'); K.box.push([r.x + .2, r.z + .6, .8, .4, 1]); K.need.live = K.need.live.filter(n => n !== 'seat' && n !== 'fireside'); }
  K.row([...K.take('sleep'), 'win', ...K.take('store'), 'smallwin'], K.L, K.E); yield* K.live(K.all); yield* K.rest({ hang: 0 });
} });
/* a glazed-in corner to work in, above the floor */
bone('office', { for: ['workshop', 'study', 'hallparlour', 'kitchen'], size: (q, rr) => [rr(8.2, 9.5), rr(2.85, 3.05)], *plan(K) {
  const { L, E, rr } = K, y = rr(.7, .92), w = rr(2.5, 3.0), a = E - w, run = y + .1; K.deck(a, E, BK, .1, y, { face: K.pk(['boards', 'panel', 'shelves']), rail: ['front', 'left'] }); if (K.mir) K.steps(a + .1, a + .9, .1 - run, .1, 0, y, 'z-', 'stair'); else K.steps(a - run, a, -1.15, -.35, 0, y, 'x+', 'stair', { rail: ['front'] }); K.open();
  K.row([K.pk(['books', 'cabinet', 'desk']), 'smallwin'], a, E); if (!K.group('desk', { x0: a + .1, x1: E - .1, z0: -1.55, z1: K.mir ? -.75 : 0 })) K.side('ct-bureau', 1, -.6); K.need.live = K.need.live.filter(n => n !== 'desk'); K.row([...K.take('sleep'), ...K.take('store', 1), 'win', ...K.take('heat'), ...K.take('store')], L, a - .1); yield* K.live({ x0: L + .1, x1: a - .1, z0: -1.4, z1: .6 }); yield* K.rest();
} });
/* a low stage at the back with a broad step to it */
bone('stage', { for: ['salon', 'hallparlour', 'study', 'dormitory'], size: (q, rr) => [rr(8.4, 9.6), rr(2.8, 3.0)], *plan(K) {
  const { E, rr } = K, w = rr(3.4, 4.0), x = K.mir ? rr(-.9, 0) : E - w / 2 - rr(.1, .7), y = rr(.32, .42); K.deck(x - w / 2, x + w / 2, BK, -.72, y, { face: 'panel' }); K.steps(x - .8, x + .8, -.72, -.32, 0, y, 'z-', 'stair'); K.open();
  const n = K.need.live, g = n.includes('music') ? 'music' : n.includes('desk') ? 'desk' : 'chaise'; if (n.includes(g)) n.splice(n.indexOf(g), 1); if (g === 'desk') K.group('ct-desk', { x0: x - w / 2 + .1, x1: x + w / 2 - .1, z0: -1.6, z1: -.8 }); else K.fit(g === 'music' ? [{ t: 'ct-piano', dx: 0, dz: 0 }, { t: 'ct-stool', dx: 0, dz: .58, ry: PI, st: ['work', 'sit', .34] }, { t: 'ct-cello', dx: 1.05, dz: .05 }] : [{ t: 'ct-chaise', dx: 0, dz: 0, st: ['easy', 'sit', .34] }], { x0: x - w / 2 + .05, x1: x + w / 2 - .05, z0: BK + .05, z1: -.8, x, z: -1.55 }, { m: .02 });
  K.row(['tallwin', 'smallwin', 'clock'], x - w / 2, x + w / 2); K.row([...K.take('heat'), ...K.take('sleep'), ...K.take('store'), 'win'], K.L, E); yield* K.live(K.all); yield* K.rest();
} });
/* half walls make a stall of everybody's corner */
bone('stalls', { for: ['dormitory', 'workshop', 'sickroom', 'kitchen', 'basement'], size: (q, rr) => [rr(8.2, 9.5), rr(2.35, 2.55)], *plan(K) {
  const { L, E, rr } = K, a = K.mir ? L : E - 2 * 1.95 - .1, h = rr(1.0, 1.35), xs = K.mir ? [a + 1.95, a + 3.9] : [a, a + 1.95]; for (const x of xs) K.wall(x, BK, -1.05, h, 'half'); K.open();
  const S = K.take('sleep'); if (S.length < 2) S.push(K.pk(['bench', 'store', 'bed'])); K.row([S[0] || 'bed', 'smallwin'], K.mir ? L : xs[0] + .1, K.mir ? xs[0] - .1 : xs[1] - .1); K.row([S[1] || 'bench', 'smallwin'], K.mir ? xs[0] + .1 : xs[1] + .1, K.mir ? xs[1] - .1 : E);
  K.row([...K.take('heat'), ...S.slice(2), 'win', ...K.take('store')], K.mir ? xs[1] + .1 : L, K.mir ? E : xs[0] - .1); yield* K.live(K.all); yield* K.rest();
} });
/* three little rooms, one after the other */
bone('enfilade', { for: ['salon', 'study', 'hallparlour', 'dormitory', 'sickroom'], size: (q, rr) => [rr(9.1, 9.6), rr(2.5, 2.8)], *plan(K) {
  const { L, E, rr } = K, a = L + rr(2.7, 3.1), b = E - rr(2.6, 2.9); K.wall(a, BK, .8, null, 'arch'); K.wall(b, BK, .8, null, 'arch'); K.open();
  K.row([K.take('heat', 1)[0] || 'fire', 'smallwin'], a + .1, b - .1); K.row([...K.take('sleep', 2), 'win', ...K.take('store', 1)], b + .1, E); K.row(['win', ...K.take('store', 2)], L, a - .1); yield* K.live({ x0: a + .15, x1: b - .15, z0: -1.4, z1: .6 }, 1); yield* K.live({ x0: b + .15, x1: E - .1, z0: -1.4, z1: .6 }, 1); yield* K.live({ x0: L + .1, x1: a - .15, z0: -1.4, z1: .6 }, 1); yield* K.rest();
} });
/* up in the corner by a turn of the stair */
bone('tower', { for: ['oneroom', 'study', 'sickroom', 'workshop'], size: (q, rr) => [rr(6.4, 7.6), rr(3.05, 3.3)], *plan(K) {
  const { L, E, rr } = K, y1 = .72, y = rr(1.42, 1.55), w = 2.2, a = E - w; K.deck(a, E, BK, -.85, y, { face: K.pk(['arches', 'stone', 'shelves']), rail: ['front', 'left'] }); K.deck(a - 1.7, a - .82, BK, -.95, y1, { face: 'boards', rail: ['left'] }); K.steps(a - .84, a, BK, -1.05, y1, y, 'x+', 'stair', { rail: ['front'] }); K.steps(a - 1.65, a - .87, -.95, -.2, 0, y1, 'z-', 'stair', { rail: ['left'] }); K.open();
  K.front(a + .1, E - .1, -.85); K.row([K.take('sleep', 1)[0] || 'desk', 'smallwin'], a, E); K.row([...K.take('heat'), 'win', ...K.take('store')], L, a - 1.75); yield* K.live({ x0: a - .7, x1: E - .1, z0: -.8, z1: .7 }, 1); yield* K.live(K.all); yield* K.rest();
} });
/* a bed at each end, both a step or three up */
bone('twins', { for: ['dormitory', 'sickroom', 'oneroom', 'hallparlour'], size: (q, rr) => [rr(8.0, 9.2), rr(2.5, 2.75)], *plan(K) {
  const { L, E, rr } = K, y = rr(.4, .56), w = rr(2.0, 2.3); K.deck(L, L + w, BK, -.92, y, { face: 'panel', rail: K.mir ? ['front'] : [] }); K.deck(E - w, E, BK, -.92, y, { face: 'panel', rail: K.mir ? ['front'] : [] }); K.steps(L + w, L + w + y + .08, -1.75, -1.0, 0, y, 'x-', 'stair'); K.steps(E - w - y - .08, E - w, -1.75, -1.0, 0, y, 'x+', 'stair'); K.open();
  const S = K.take('sleep'); K.row([S[0] || 'desk', 'smallwin'], L, L + w); K.row([S[1] || K.pk(['bed', 'books']), 'smallwin'], E - w, E); K.row([...K.take('heat'), 'win', ...S.slice(2), ...K.take('store')], L + w + .7, E - w - .7); yield* K.live(K.all); yield* K.rest();
} });
/* the floor goes up in terraces */
bone('terrace', { for: but('basement', 'dormitory', 'sickroom'), size: (q, rr) => [rr(8.6, 9.6), rr(2.95, 3.2)], *plan(K) {
  const { L, E, rr } = K, y = rr(.42, .5), a = rr(-1.2, -.6), b = a + rr(2.5, 2.8), z = K.mir ? -.3 : -1.1, z2 = K.mir ? -1.15 : -.3; K.deck(a, E, BK, 1.05, y, { face: K.pk(['stone', 'boards', 'panel']) }); K.deck(b, E, BK, 1.05, y * 2, { face: K.pk(['stone', 'boards', 'panel']), rail: ['left'] }); K.steps(a - y - .06, a, z, z + .85, 0, y, 'x+', 'stair'); K.steps(b - y - .06, b, z2, z2 + .8, y, y * 2, 'x+', 'stair'); K.open();
  K.row([...K.take('sleep', 1), 'win', ...K.take('store', 1)], b + .1, E); K.row([...K.take('heat'), 'smallwin', ...K.take('store', 1)], a + .1, b - .1); K.row(['win', ...K.take('store')], L, a - .1); yield* K.live({ x0: b + .1, x1: E - .1, z0: -1.4, z1: .7 }, 1); yield* K.live({ x0: a + .1, x1: b - .1, z0: -1.4, z1: .7 }, 1); yield* K.live(K.all); yield* K.rest();
} });
/* down three steps into the older half of the house */
bone('sunk', { for: ['basement', 'kitchen', 'oneroom', 'workshop', 'hallparlour'], size: (q, rr) => [rr(7.8, 9.2), rr(2.3, 2.5)], *plan(K) {
  const { L, E, rr } = K, y = -rr(.42, .6), x = rr(-.7, .4), z = K.mir ? -1.2 : -.45; K.deck(x, E, BK, 3.5, y, { face: K.pk(['stone', 'stone', 'tiles', 'boards']), floor: K.pk([null, { kind: 'flags', c: '#6c665a', c2: '#565148' }, { kind: 'chequer', c: '#a89a80', c2: '#5a5044' }]) }); K.steps(x, x - y + .1, z, z + .85, y, 0, 'x-', 'stair'); K.box.push([x + .02, -.6, .3, 3.2, 1]); K.open();
  K.row([...K.take('heat'), ...K.take('store', 2)], x + .15, E); K.row([...K.take('sleep'), 'win', ...K.take('store')], L, x - .1); K.row(['win'], x + .1, E); yield* K.live({ x0: x + .2, x1: E - .1, z0: -1.4, z1: .7 }, 1); yield* K.live({ x0: L + .1, x1: x - .15, z0: -1.4, z1: .65 }, 1); yield* K.rest();
} });
/* cupboards back to back down the middle, a way round them on every side */
bone('core', { for: ['oneroom', 'study', 'workshop', 'dormitory', 'kitchen', 'sickroom', 'basement'], size: (q, rr) => [rr(7.4, 8.8), rr(2.4, 2.65)], *plan(K) {
  const { L, E, rr } = K, x = rr(-.2, .7); K.open(); const t = K.pk(['ct-chest', 'ct-drawers', 'ct-bookcase', 'ct-ladder-shelf']), t2 = K.pk(['ct-bookcase', 'ct-cabinet', 'ct-ladder-shelf', 'ct-drawers']), d = (C.THINGS[t].size[1] + C.THINGS[t2].size[1]) / 2 / 2 + .01; const r = K.fit([{ t, dx: -d, dz: 0, ry: -PI / 2 }, { t: t2, dx: d, dz: 0, ry: PI / 2 }], { x0: L + 1.4, x1: E - 1.4, z0: -1.4, z1: .3, x, z: -.75 }, { m: -.02 }) || { x };
  K.row([...K.take('sleep'), 'win', ...K.take('store', 1)], r.x + .3, E); K.row([...K.take('heat'), 'win', ...K.take('store')], L, r.x - .3); yield* K.live({ x0: r.x + .4, x1: E - .1, z0: -1.4, z1: .6 }, 1); yield* K.live({ x0: L + .1, x1: r.x - .4, z0: -1.4, z1: .6 }, 1); yield* K.rest();
} });
/* one long table */
bone('refectory', { for: ['kitchen', 'dormitory', 'basement', 'hallparlour'], size: (q, rr) => [rr(7.8, 9.4), rr(2.35, 2.6)], *plan(K) {
  const { rr } = K, S = (dx, dz, ry, t) => ({ t, dx, dz, ry, st: ['sit', 'sit', .34] }); K.open(); const c = K.pk(['ct-chair-ladder', 'ct-chair-bent']); const r = K.fit([{ t: 'ct-table-farm', dx: -.66, dz: 0, tops: 'table' }, { t: 'ct-table-farm', dx: .66, dz: 0, tops: 'table' }, S(-.6, -.52, 0, 'ct-bench'), S(.6, -.52, 0, 'ct-bench'), S(-1.58, 0, PI / 2, c), S(1.58, 0, -PI / 2, c)], { x0: K.L + .9, x1: K.E - .2, z0: -1.35, z1: .5, x: rr(-.2, .8), z: -.35 }, { m: -.03 }); if (r) { K.P.hangX = r.x; K.need.live = K.need.live.filter(n => !/table/.test(n)); }
  K.row([...K.take('heat'), ...K.take('sleep'), 'win', ...K.take('store'), 'smallwin'], K.L, K.E); yield* K.live(K.all); yield* K.rest();
} });
/* a bed in a cupboard of its own */
bone('alcove', { for: ['oneroom', 'hallparlour', 'sickroom', 'kitchen', 'basement', 'dormitory'], size: (q, rr) => [rr(7.0, 8.4), rr(2.4, 2.65)], *plan(K) {
  const { L, E, rr } = K, w = 1.95, x = K.mir ? L + rr(.5, 1.4) : rr(.4, E - w - .3), y = rr(.17, .2); K.deck(x, x + w, BK, -1.02, y, { face: 'panel' }); K.wall(x, BK, -1.02, null, 'wall'); K.wall(x + w, BK, -1.02, null, 'wall'); K.open();
  const S = K.take('sleep'); K.row([S[0] || K.pk(['bed', 'books']), 'smallwin'], x + .1, x + w - .1); K.row([...K.take('heat'), ...S.slice(1), 'win', ...K.take('store'), 'smallwin'], L, E); yield* K.live(K.all); yield* K.rest();
} });
/* the fire in the middle of the wall, and two of everything */
bone('wings', { for: ['salon', 'study', 'hallparlour'], size: (q, rr) => [rr(8.2, 9.6), rr(2.6, 2.95)], *plan(K) {
  const { L, E, rr } = K, c = rr(-.1, .5); K.open(); K.row([K.take('heat', 1)[0] || 'fire'], c - .85, c + .85); const f = K.fires[0], X = f ? f.x : c, t = K.pk(['ct-settle', 'ct-chaise', 'ct-armchair']); if (f) f.busy = 1; K.need.live = K.need.live.filter(n => n !== 'fireside' && n !== 'chaise'); for (const s of [-1, 1]) K.fit([{ t, dx: 0, dz: 0, ry: -s * PI / 2, st: ['easy', 'sit', t === 'ct-settle' ? .4 : .34] }], { x0: X + s * 1.35 - .75, x1: X + s * 1.35 + .75, z0: -1.4, z1: .5, x: X + s * 1.35, z: -.6 }, { m: .02 }); K.group('ct-table-small', { x0: X - .5, x1: X + .5, z0: -.8, z1: .2 }); K.rug(X, -.5, 2.0, 1.4);
  const b = K.take('store'); K.row(['win', b[0] || 'books'], L, X - .8); K.row(['win', b[1] || 'books', b[2] || 'low'], X + .8, E); yield* K.live(K.all); yield* K.rest();
} });
/* the washing hangs, the bench stands across, and you live behind it */
bone('across', { for: ['workshop', 'kitchen', 'oneroom', 'sickroom'], size: (q, rr) => [rr(6.4, 7.8), rr(2.35, 2.6)], *plan(K) {
  const { rr } = K, w = K.pk(['ct-workbench', 'ct-settle', 'ct-chest']); K.open(); const x = rr(.2, 1.2), r = K.fit([{ t: K.pk(['ct-screen', 'ct-bookcase', 'ct-cabinet']), dx: 0, dz: 0, ry: PI / 2 }, { t: w, dx: -.62, dz: .1, ry: -PI / 2 }], { x0: K.L + 1.2, x1: K.E - 1.3, z0: -1.4, z1: .4, x, z: -.7 }, { m: 0 }) || { x };
  K.row([...K.take('sleep'), 'smallwin'], r.x + .2, K.E); K.row([...K.take('heat'), 'win', ...K.take('store')], K.L, r.x + .1); yield* K.live(K.all); yield* K.rest(); if (!K.P.rise) K.I.push({ t: 'ct-line', x: r.x - 1.4, z: -1.35, y: K.H - .16, o: {} });
} });

/* ---- under a roof ---- */
/* beds under both slopes, the light down the middle */
bone('eaves', { for: ['garret'], size: (q, rr) => [rr(7.2, 8.6), rr(2.5, 2.75), 1], *plan(K) {
  K.open(); const S = K.take('sleep'); for (const s of [1, -1]) K.side(s > 0 ? K.pk(['ct-chest', 'ct-trunk']) : 'ct-trunk', s, s > 0 ? -.2 : -1.5); K.row([S[0] || 'bed', 'win', 'desk', 'trunk', 'stove'], K.L, K.E); K.take('store'); K.take('heat'); yield* K.live(K.all); yield* K.rest();
} });
/* a crow's nest: the window is up on a platform of its own */
bone('crow', { for: ['garret'], size: (q, rr) => [rr(7.4, 8.8), rr(2.75, 2.95), 1], *plan(K) {
  const y = K.rr(.42, .55), x = K.rr(-.3, .3), w = 2.4; K.deck(x - w / 2, x + w / 2, BK, -.9, y, { face: 'boards', rail: ['front'] }); K.steps(K.mir ? x + w / 2 : x - w / 2 - y - .08, K.mir ? x + w / 2 + y + .08 : x - w / 2, -1.75, -1.0, 0, y, K.mir ? 'x-' : 'x+', 'stair'); K.open(); K.row(['win', 'desk', 'small'], x - w / 2, x + w / 2); K.need.store = K.need.store.filter(n => n !== 'desk'); K.row([...K.take('sleep'), ...K.take('heat'), ...K.take('store')], K.L, K.E); yield* K.live(K.all); yield* K.rest();
} });
/* the chimney comes up through the middle of the floor */
bone('chimney', { for: ['garret'], size: (q, rr) => [rr(7.0, 8.2), rr(2.6, 2.8), 1], *plan(K) {
  K.open(); K.take('heat'); const r = K.fit([{ t: 'ct-tile-stove', dx: 0, dz: 0 }, { t: K.pk(['ct-armchair', 'ct-rocker']), dx: K.mir ? 1.0 : -1.0, dz: .1, ry: K.mir ? -PI / 2 : PI / 2, st: ['easy', 'sit', .34] }], { x0: -1.6, x1: 1.6, z0: -1.1, z1: .4, x: 0, z: -.5 }, { m: .03 }); if (r) { K.fires.push({ x: r.x, z: r.z, t: 'ct-tile-stove', busy: 1 }); K.stand('fire', r.x + .3, r.z + .62, PI + .4, 'warm'); K.rug(r.x, r.z + .15, 2.2, 1.2); K.need.live = K.need.live.filter(n => n !== 'seat'); } K.row(['win', ...K.take('sleep'), ...K.take('store')], K.L, K.E); yield* K.live(K.all); yield* K.rest();
} });
/* a floor laid across the beams at one end, low and long */
bone('rafters', { for: ['garret'], size: (q, rr) => [rr(7.6, 8.8), rr(2.8, 3.0), 1], *plan(K) {
  const x = K.rr(-.5, .1), y = .19; K.deck(x, K.E, BK, 1.05, y, { face: 'boards' }); K.wall(x, BK, -1.0, 1.1, 'half'); K.open(); K.row([...K.take('sleep'), 'trunk'], x + .1, K.E); K.row(['win', ...K.take('store'), ...K.take('heat')], K.L, x - .1); yield* K.live({ x0: x + .15, x1: K.E - .1, z0: -1.4, z1: .7 }, 1); yield* K.live(K.all); yield* K.rest();
} });
}
