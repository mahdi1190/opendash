{
/* ============================================================
   THE CITY'S ROOMS, 4d: SHAPES FOR SHOPS, each for the trades it is natural to. See 3bones-0kit for the tools. On top of those, shopKit gives:
     K.counter(zone, ry)      a counter that faces ry, whoever keeps it behind it, goods and a lamp on it      K.wares(n)   n things of the trade for the back wall
     K.racks(x, z, s)          a free-standing shelf that looks to the right (1) or the left (-1)      K.table(zone)   a table of goods      K.seats(zone, n)   tables to sit at
     K.done()                 the shop window and whatever else the trade has that found no place yet, then K.rest()
   ============================================================ */
const C = V.rooms3, TH = C.THINGS, BK = C.BK, PI = Math.PI, bone = C.bone, S = (...n) => n.map(t => 'shop:' + t);
const shopKit = (K) => {
  const { sh, I, slot, R, rr, pk, spec } = K, tav = K.tav = !!sh.bar || spec.tpl === 'tavern', sz = K.sz, G = (n) => ({ stock: n || sh.stock }), X = sh.extra.slice(), big = [], more = [];
  K.floorX = []; K.wallX = []; for (const t of X) { if (t === 'tables') continue; if (t === 'fire') { big.unshift('fire'); continue; } if (C.STOCK[t]) { more.push(t); continue; } if (!TH[t]) continue; if (TH[t].wall) { K.wallX.push(t); continue; } if (sz(t)[2] < .5 && sz(t)[1] < .35 && !/bench|bucket|basket/.test(t)) { more.push('+' + t); continue; } if (sz(t)[2] >= 1.55) big.push(t); else K.floorX.push(t); }
  K.shelfT = tav ? 'ct-back-bar' : 'ct-shelves'; const W0 = [K.shelfT, ...big, ...more.filter(t => t[0] !== '+').map(t => ({ t: 'ct-shelves', n: 'ct-shelves', o: G(t), w: sz('ct-shelves')[0] + .1, h: sz('ct-shelves')[2] })), tav ? 'ct-bottle-rack' : 'ct-shelves'];
  K.wares = (n) => W0.splice(0, n == null ? 9 : n); K.pull = (re) => { const i = W0.findIndex(t => typeof t === 'string' && re.test(t)); return i < 0 ? null : W0.splice(i, 1)[0]; }; K.pullX = (re) => { const i = K.floorX.findIndex(t => re.test(t)); return i < 0 ? null : K.floorX.splice(i, 1)[0]; };
  const lamp = (x, z) => I.push({ t: 'ct-lamp-hang', x, z, y: null, v: 1, drop: K.H > 3 ? .5 : .05, o: {} }); K.lamp = lamp;
  /** The counter. If there is no floor for whoever keeps it as well, false. */
  K.counter = (Z, ry, o) => {
    o = o || {}; ry = ry || 0; const s = Math.sin(ry), c = Math.cos(ry), first = !K.P.stands.counter, parts = [{ t: 'ct-counter', dx: 0, dz: 0, ry }]; if (first || o.keep) parts.push({ t: '_', w: .7, d: .42, dx: -s * .5, dz: -c * .5, ry, st: ['counter', 'counter'] }); if (o.front !== 0) parts.push({ t: '_', w: .9, d: .3, dx: s * .44, dz: c * .44, ry }); if (o.long) parts.push({ t: 'ct-counter', dx: c * 1.68, dz: -s * 1.68, ry });
    const r = K.fit(parts, Z, { m: o.m == null ? -.01 : o.m }) || (o.front !== 0 && K.fit(parts.filter((p, i) => p.t !== '_' || i === 1 && first), Z, { m: -.02 })); if (!r) return null; const at = (a, b, y, t, oo) => I.push({ t, x: r.x + a * c + b * s, z: r.z - a * s + b * c, y, ry, o: oo || {} });
    for (const L of o.long ? [0, 1.68] : [0]) { for (const q of [-.66, .68, -.28]) slot('counter', r.x + (q + L) * c + .06 * s, .706, r.z - (q + L) * s + .06 * c, ry); if (L || !first) at(L + .1, -.02, .706, 'ct-show', G(sh.stock) && { stock: sh.stock, w: .9 }); else if (sh.counter && TH[sh.counter]) at(-.4, 0, .706, sh.counter); else at(.12, -.02, .706, 'ct-show', { stock: sh.counter, w: .9 }); } if (first) for (const t of more.filter(q => q[0] === '+')) slot('_x', 0, 0, 0), at(.55, -.04, .706, t.slice(1)); lamp(r.x, r.z + .1); return r;
  };
  K.racks = (x, z, s, st2) => K.fit([{ t: 'ct-shelves', dx: 0, dz: 0, ry: (s || (x > 0 ? -1 : 1)) * rr(.85, 1.1), o: G(st2) }], { x0: x - .7, x1: x + .7, z0: BK + .45, z1: .15, x, z }, { m: -.03 });
  K.table = (Z, t, st2) => { t = t || pk(['ct-table-farm', 'ct-table-farm', 'ct-chest', 'ct-bench']); const r = K.fit([{ t, dx: 0, dz: 0 }], Z, { m: .1 }); if (r) I.push({ t: 'ct-show', x: r.x, z: r.z, y: TH[t].top || .34, o: { stock: st2 || sh.stock, w: Math.min(1.1, sz(t)[0] - .2) } }); return r; };
  K.seats = (Z, n) => { let k = 0; for (let i = 0; i < n; i++) { const c = tav && sh.bar ? pk(['ct-stool', 'ct-stool', 'ct-chair-ladder']) : 'ct-chair-bent', h = TH[c].seat || .33, a = (dx, dz, ry) => ({ t: c, dx, dz, ry, st: ['sit', 'sit', h] }), sets = [[{ t: 'ct-table-round', dx: 0, dz: 0, tops: 'table' }, a(-.6, .04, PI / 2), a(.6, .02, -PI / 2)], [{ t: 'ct-table-farm', dx: 0, dz: 0, ry: PI / 2, tops: 'table' }, a(-.55, .2, PI / 2), a(.55, -.2, -PI / 2)], [{ t: 'ct-table-small', dx: 0, dz: 0, tops: 'table' }, a(-.44, 0, PI / 2), a(.44, 0, -PI / 2)], [{ t: 'ct-table-small', dx: 0, dz: 0, tops: 'table' }, a(-.44, 0, PI / 2)]]; if (R() < .35) sets.unshift(sets[1]); for (const q of sets) if (K.fit(q, Z, { m: .04 })) { k++; break; } } return k; };
  K.barstools = (r, ry, n) => { const s = Math.sin(ry || 0), c = Math.cos(ry || 0); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .52, x = r.x + a * c + s * .5, z = r.z - a * s + c * .5; if (K.ok(x, z, .3, .3, -.02)) { K.put('ct-stool', x, z); K.sit('sit', x, z, (ry || 0) + PI, 'sit', .34); } } };
  K.done = function* () {
    if (!K.P.stands.counter && !K.counter(K.all, 0)) K.lost += 2; if (!K.wins.length) { K.row(['shopwin'], K.L, K.E); if (!K.wins.length) K.row(['smallwin'], K.L, K.E); } K.row([...K.wares(), ...(K.wins.length < 2 ? ['smallwin'] : [])], K.L, K.E);
    for (const t of K.floorX.splice(0)) { const top = TH[t].top && TH[t].top < 1, r = K.fit([{ t, dx: 0, dz: 0, o: G(), ry: /armchair|trunk|crate/.test(t) ? rr(-.5, .5) : 0, st: /chair/.test(t) ? ['sit', 'sit', TH[t].seat || .34] : null, tops: top && !/chair|bench|barrel/.test(t) ? 'table' : null }], K.all, { m: .06 }); if (r && /bench$|press|sewing|wheel|anvil|desk|forge|kiln/.test(t) && t !== 'ct-bench') { const d = sz(t)[1]; if (K.ok(r.x, r.z - d / 2 - .24, .3, .2, 0)) K.stand('work', r.x, r.z - d / 2 - .22, 0, 'hammer'); } }
    for (const t of K.wallX.splice(0)) { const [w, , hh] = sz(t); for (let k = 0; k < 50; k++) { const x = rr(-K.W / 2 + .4, K.W / 2 - .4), y = Math.min(TH[t].wall, K.head(x, w) - hh - .1), low = I.some(q => TH[q.t] && !TH[q.t].wall && !TH[q.t].hang && !q.side && (q.z == null || q.z < BK + .6) && (q.y || 0) + sz(q.t)[2] > y - .05 && Math.abs(q.x - x) < (sz(q.t)[0] + w) / 2); if (!low && K.clear(x, w, y, hh)) { I.push({ t, x, y, v: Math.floor(R() * 6), o: {} }); K.used.push([x, w]); break; } } }
    yield; yield* K.rest();
  }; return K;
};
const shop = (id, trades, size, plan) => bone(id, { for: S(...trades), size, plan: (K) => plan(shopKit(K)) });

/* counters on three sides, you in the middle of them */
shop('horseshoe', ['bakery', 'cheesemonger', 'grocer', 'fishmonger', 'butcher', 'sweetshop', 'apothecary', 'chandler'], (q, rr) => [rr(7.8, 9.0), rr(2.5, 2.75)], function* (K) {
  const { L, E, rr } = K; K.open(); yield; const x = E - rr(1.9, 2.3), a = K.counter({ x0: L + 1, x1: E - .5, z0: -1.4, z1: -.2, x, z: -.9 }, 0); if (a) { K.counter({ x0: a.x + .5, x1: E, z0: -1.0, z1: .75, x: a.x + 1.18, z: 0 }, -PI / 2, { front: 0 }); K.counter({ x0: L + 1, x1: a.x - .8, z0: -1.4, z1: .6, x: a.x - 1.55, z: K.mir ? -1.0 : -.3 }, PI / 2, { front: 0 }); } K.row(K.wares(2), (a ? a.x : x) - 1, E); yield* K.done();
});
/* the counter to the left; the stock is through an arch */
shop('store', ['grocer', 'chandler', 'wine', 'bakery', 'post', 'hotel', 'pawn', 'cheesemonger', 'net-loft', 'butcher', 'tailor'], (q, rr) => [rr(8.6, 9.6), rr(2.5, 2.75)], function* (K) {
  const { L, E, rr } = K, x = E - rr(2.6, 3.2); K.wall(x, BK, .8, null, 'arch'); K.open(); yield; K.counter({ x0: L + 1, x1: x - .1, z0: -1.4, z1: 0, x: x - 1.3, z: -.95 }, 0); yield; K.row([K.shelfT, 'shopwin'], L, x - .1); K.wares(1); yield; K.row(K.wares(2), x + .1, E); K.racks(E - .9, -.9); for (const t of ['ct-crate', 'ct-sacks', 'ct-barrel', 'ct-trunk']) if (K.R() < .7) K.group(t, { x0: x + .15, x1: E - .05, z0: -1.4, z1: .65 }); yield* K.done();
});
/* a gallery of stock over the shop */
shop('loftshop', ['bookshop', 'library', 'chandler', 'apothecary', 'toyshop', 'hatter', 'tailor', 'antiques', 'net-loft', 'grocer', 'music', 'clockmaker'], (q, rr) => [rr(8.6, 9.6), rr(3.4, 3.55)], function* (K) {
  const { L, E, rr } = K, y = rr(1.32, 1.45), w = rr(3.2, 3.8), left = K.mir, a = left ? L : E - w, b = a + w, s = left ? [b, b + y + .15] : [a - y - .15, a]; K.deck(a, b, BK, -.82, y, { face: K.pk(['shelves', 'shelves', 'arches']), rail: ['front', left ? 'right' : 'left'] }); K.steps(s[0], s[1], BK, -1.15, 0, y, left ? 'x-' : 'x+', 'stair', { rail: ['front'] }); K.open();
  K.row([...K.wares(2), 'smallwin'], a + .05, b - .05); yield; K.row(['shopwin', ...K.wares(1)], left ? s[1] + .1 : L, left ? E : s[0] - .1); K.counter({ x0: left ? L + 1 : a - .2, x1: E - .1, z0: -.7, z1: .75, x: left ? b - .6 : E - w / 2, z: .1 }, 0, { m: -.02 }); K.table(K.all); K.front(a + .1, b - .1, -.82); yield* K.done();
});
/* shelves across the room; you walk between them */
shop('aisles', ['bookshop', 'library', 'grocer', 'wine', 'chandler', 'toyshop', 'garden-shop', 'antiques', 'apothecary', 'pawn', 'pottery'], (q, rr) => [rr(8.6, 9.6), rr(2.5, 2.8)], function* (K) {
  const { L, E, rr } = K, x = rr(-1.3, -.8); K.open(); yield; if (K.mir) { K.counter({ x0: E - 1.9, x1: E - .05, z0: -1.4, z1: .7, x: E - 1.1, z: -.2 }, -PI / 2); K.racks(x - .7, -.85, 1); K.racks(x + 1.0, -.85, 1); K.racks(x + 2.6, -.85, -1); } else { K.counter({ x0: L + 1, x1: L + 3.4, z0: -1.4, z1: 0, x: L + 1.9, z: -.95 }, 0); K.racks(x + 1.5, -.85, 1); K.racks(x + 3.1, -.85, K.pk([1, -1])); K.racks(x + 4.6, -.85, -1); } K.row(['shopwin', ...K.wares()], L, E); yield* K.done();
});
/* the work is done in the middle of the floor; you wait behind half a wall */
shop('works', ['smithy', 'cooper', 'pottery', 'printer', 'clockmaker', 'net-loft', 'bakery', 'tailor', 'music', 'butcher'], (q, rr) => [rr(8.2, 9.6), rr(2.6, 2.95)], function* (K) {
  const { L, E, rr } = K, x = L + rr(2.7, 3.2), y = K.mir ? .19 : 0; if (y) K.deck(x, E, BK, 1.05, y, { face: K.pk(['boards', 'stone']) }); K.wall(x, BK, -.62, rr(.85, 1.05), 'half'); K.open();
  const w = K.pullX(/bench$|press|sewing|wheel|anvil|piano/) || 'ct-workbench', d = C.THINGS[w].size[1]; const r = K.fit([{ t: w, dx: 0, dz: 0, tops: C.THINGS[w].top ? 'bench' : null }, { t: '_', w: .5, d: .4, dx: 0, dz: -d / 2 - .25, st: ['work', 'hammer'] }], { x0: x + .2, x1: E - .2, z0: -1.4, z1: .6, x: (x + E) / 2 + rr(-.4, .4), z: -.45 }, { m: .05 }); K.counter({ x0: L + .9, x1: x - .1, z0: -1.75, z1: -.3, x: x - 1.0, z: -1.05 }, 0, { m: -.02 }) || K.counter({ x0: x + .1, x1: E, z0: -1.3, z1: .7 }, -PI / 2); void r;
  K.row([...K.wares(3), 'win'], x + .1, E); yield; K.row(['shopwin'], L, x - .1); yield* K.done();
});
/* somebody's drawing room, but everything is for sale */
shop('parlour', ['tailor', 'hatter', 'antiques', 'gallery', 'hotel', 'music', 'barber', 'bookshop', 'florist', 'clockmaker', 'tea', 'cafe'], (q, rr) => [rr(8.4, 9.6), rr(2.7, 3.0)], function* (K) {
  const { L, E, rr } = K, c = rr(-.6, .4), a = (dx, dz, ry, t) => ({ t, dx, dz, ry, st: ['easy', 'sit', .34] }); K.open(); yield; K.pullX(/armchair/); K.fit([{ t: 'ct-table-round', dx: 0, dz: 0, tops: 'table' }, a(-1.0, .1, PI / 2 + .1, 'ct-armchair'), a(1.0, .05, -PI / 2 - .1, K.pk(['ct-armchair', 'ct-chaise0', 'ct-settle']).replace('0', '') === 'ct-chaise' ? 'ct-armchair' : 'ct-armchair')], { x0: L + .8, x1: E - 1.4, z0: -1.3, z1: .5, x: c, z: -.45 }, { m: 0 }); K.rug(c, -.35, 2.8, 1.5);
  K.counter({ x0: E - 2.0, x1: E - .05, z0: -1.4, z1: .7, x: E - .95, z: K.mir ? -.1 : -.75 }, K.mir ? -PI / 2 : -PI / 2, { m: -.01 }) || K.counter(K.all, 0); yield; K.row([K.pull(/fire|case|cabinet/) || 'ct-hearth-marble', 'tallwin', 'tallwin', ...K.wares()], L, E); yield* K.done();
});
/* the goods stand on steps, like people at a show */
shop('tiers', ['florist', 'garden-shop', 'pottery', 'toyshop', 'hatter', 'gallery', 'cheesemonger', 'fishmonger', 'sweetshop', 'school'], (q, rr) => [rr(8.2, 9.4), rr(2.75, 3.0)], function* (K) {
  const { L, E, rr } = K, w = rr(3.0, 3.6), x = K.mir ? rr(-1.4, -.8) : E - w - .02, y = rr(.2, .27), T = [[-1.08, y], [-1.44, y * 2], [-1.8, y * 3]], f = K.pk(['panel', 'boards', 'stone']), st = K.sh.stock.split('+').concat(K.sh.counter.split('+')); for (const [z, h] of T) K.deck(x, x + w, BK, z, h, { face: f, walk: 0 }); K.open(); yield; yield; K.row(['ct-shelves', K.R() < .5 ? 'win' : 'ct-shelves', 'smallwin'], x, x + w); K.pull(/shelves/);
  for (const [z] of T.slice(0, 2)) for (let i = 0; i < 3; i++) K.I.push({ t: 'ct-show', x: x + w * (i + .5) / 3, z: z - .2, y: 0, o: { stock: K.pk(st), w: w / 3 - .15 } }); K.box.push([x + w / 2, -1.64, w, 1.12]);
  K.counter(K.mir ? { x0: x + w, x1: E, z0: -1.4, z1: .7, x: E - 1.0, z: -.5 } : { x0: L + .9, x1: x + .4, z0: -1.4, z1: .7, x: L + 1.9, z: -1.0 }, K.mir ? -PI / 2 : 0); yield* K.done();
});
/* a line of counters right across, the clerks a step higher than you */
shop('hatch', ['bank', 'post', 'police', 'land-office', 'hotel', 'hospital', 'library', 'apothecary', 'pawn', 'printer'], (q, rr) => [rr(8.0, 9.6), rr(2.6, 2.95)], function* (K) {
  const { L, E, rr } = K, w = rr(4.0, 4.7), a = E - w, y = .2; K.deck(a, E, BK, -.35, y, { face: 'panel' }); K.wall(a, BK, -1.35, null, 'wall'); K.open(); yield; K.counter({ x0: a + .75, x1: E, z0: -1.1, z1: -.35, x: a + 1.75, z: -.66 }, 0, { long: 1, front: 0, m: -.02 }) || K.counter({ x0: a, x1: E, z0: -1.4, z1: -.1, x: a + 1.6, z: -.66 }, 0, { front: 0 }); yield; K.row([K.pull(/pigeon|cabinet/) || 'ct-pigeonholes', ...K.wares(1), 'smallwin'], a + .1, E); yield; K.row(['shopwin', 'ct-settle'], L, a - .1); K.pullX(/bench/); K.group('ct-bench', { x0: a - .6, x1: E, z0: .3, z1: .7, x: a + 2.4, z: .55 }); yield* K.done();
});
/* a long room of beds, benches or chairs, each with its bit of wall */
shop('ward', ['hospital', 'school', 'barber', 'police'], (q, rr) => [rr(8.6, 9.6), rr(2.5, 2.8)], function* (K) {
  const { L, E, rr } = K, n = 3, w = 1.72, a = E - n * w, u = K.sh.extra, t = u.includes('ct-bed-iron') ? 'ct-bed-iron' : u.includes('ct-chair-barber') ? 'ct-chair-barber' : u.includes('globe') ? 'ct-desk' : 'ct-cot', h = rr(.95, 1.3); for (let i = 0; i < n; i++) if (t !== 'ct-desk' || i === 0) K.wall(a + i * w, BK, -1.1, h, 'half'); K.open(); yield; K.pullX(/bed-iron|chair-barber/);
  for (let i = 0; i < n; i++) { const Z = { x0: a + i * w + .04, x1: a + (i + 1) * w - .02, z0: BK + .02, z1: -.7, x: a + (i + .5) * w, z: t === 'ct-desk' ? -1.35 : -1.7 }; if (t === 'ct-desk') K.fit([{ t, dx: 0, dz: 0, tops: 'table' }, { t: 'ct-bench', dx: 0, dz: .5, ry: PI, st: ['sit', 'sit', .34] }], Z, { m: 0 }); else K.fit([{ t, dx: 0, dz: 0, st: /bed|cot/.test(t) && !i ? ['bed', 'lie', .4, .06, 0, PI / 2] : /barber/.test(t) ? ['sit', 'sit', .4] : null }], Z, { m: 0 }); yield; K.row(['smallwin'], Z.x0, Z.x1); }
  K.counter({ x0: L + .95, x1: a + .2, z0: -1.75, z1: 0, x: L + 1.9, z: -1.05 }, 0); yield; K.row(['shopwin', ...K.wares()], L, a - .1); yield* K.done();
});
/* down some steps to where it is kept */
shop('vault', ['wine', 'bank', 'cooper', 'cheesemonger', 'pawn', 'antiques', 'library', 'smithy', 'land-office'], (q, rr) => [rr(8.6, 9.6), rr(2.45, 2.7)], function* (K) {
  const { L, E, rr } = K, y = -rr(.5, .62), x = rr(.0, .6), z = K.mir ? -1.2 : -.4; K.deck(x, E, BK, 3.5, y, { face: 'stone', floor: { kind: 'flags', c: '#6c665a', c2: '#565148' } }); K.steps(x, x - y + .1, z, z + .85, y, 0, 'x-', 'stair', { face: 'stone' }); K.box.push([x + .02, -.6, .3, 3.2, 1]); K.open(); yield; K.counter({ x0: L + 1, x1: x - .15, z0: -1.75, z1: 0, x: x - 1.2, z: -1.0 }, 0); yield; K.row([K.wares(1)[0], 'shopwin'], L, x - .1); yield; K.row([...K.wares()], x + .15, E); for (const t of ['ct-barrel', 'ct-crate', 'ct-barrel']) K.group(t, { x0: x + .2, x1: E - .05, z0: -1.4, z1: .7 }); K.racks(E - 1.0, -.7); yield* K.done();
});
/* a stall of its own in the middle of the floor */
shop('centre', ['sweetshop', 'florist', 'bakery', 'tea', 'cafe', 'clockmaker', 'toyshop', 'fishmonger', 'post', 'hatter'], (q, rr) => [rr(8.2, 9.4), rr(2.6, 2.9)], function* (K) {
  const { L, E, rr } = K, x = rr(-.1, .7); K.open(); yield; const s = K.pk(['ct-ladder-shelf', 'ct-chest', 'ct-ladder-shelf']); K.fit([{ t: 'ct-counter', dx: 0, dz: .42 }, { t: '_', w: 1.2, d: .5, dx: 0, dz: -.12, st: ['counter', 'counter'] }, { t: s, dx: -1.08, dz: .02, ry: -PI / 2, o: { stock: K.sh.stock } }, { t: s, dx: 1.08, dz: .02, ry: PI / 2, o: { stock: K.sh.stock } }], { x0: L + 1, x1: E - .5, z0: -1.2, z1: .7, x, z: -.35 }, { m: -.03 }); const k = K.I.find(i => i.t === 'ct-counter'); if (k) { for (const q of [-.66, .68, -.28]) K.slot('counter', k.x + q, .706, k.z + .06); K.I.push({ t: 'ct-show', x: k.x + .12, z: k.z - .02, y: .706, o: { stock: K.sh.counter, w: 1.0 } }); K.lamp(k.x, k.z); } if (K.tav) K.seats(K.all, 2); yield; K.row(['shopwin', ...K.wares(), 'shopwin'], L, E); yield* K.done();
});
/* a bar all the way round, stools on the outside */
shop('islandbar', ['fishmonger', 'cafe', 'tea', 'tavern', 'inn', 'sweetshop'], (q, rr) => [rr(8.8, 9.6), rr(2.55, 2.8)], function* (K) {
  const { L, E, rr } = K, x = rr(-.4, .6); K.open(); yield; const r = K.counter({ x0: L + 1.2, x1: E - .5, z0: -1.1, z1: .0, x, z: -.32 }, 0, { long: K.mir, front: 0 }); if (r) { K.barstools(r, 0, 3); if (K.mir) K.barstools({ x: r.x + 1.68, z: r.z }, 0, 2); const e = r.x + (K.mir ? 1.68 : 0) + .85; K.fit([{ t: 'ct-barrel', dx: 0, dz: 0 }], { x0: e, x1: e + .6, z0: -.6, z1: .6, x: e + .28, z: r.z - .1 }, { m: -.02 }); } K.row([...K.wares(2), 'shopwin', 'smallwin'], L, E); yield; K.seats(K.all, 2); yield* K.done();
});
/* a platform in the window for the best of it */
shop('platformshop', ['tailor', 'hatter', 'toyshop', 'florist', 'music', 'gallery', 'antiques', 'barber', 'pottery', 'garden-shop'], (q, rr) => [rr(8.0, 9.4), rr(2.8, 3.0)], function* (K) {
  const { L, E, rr } = K, w = rr(2.7, 3.2), x = K.mir ? L : rr(-.9, .1), y = rr(.36, .5); K.deck(x, x + w, BK, -.85, y, { face: 'panel' }); K.steps(x + w - .9, x + w - .1, -.85, -.85 + y + .06, 0, y, 'z-', 'stair'); K.open(); yield; yield; K.row(['shopwin'], x, x + w); const b = K.pullX(/dummy|piano|easel|armchair|plant|barber/) || K.pk(['ct-chest', 'ct-table-small', 'ct-table-round']); K.fit([{ t: b, dx: 0, dz: 0, st: /barber|armchair/.test(b) ? ['sit', 'sit', .38] : null, tops: C.THINGS[b].top ? 'table' : null }], { x0: x, x1: x + w, z0: BK, z1: -.85, x: x + .6, z: -1.35 }, { m: 0 });
  K.counter({ x0: Math.max(L + 1, x + w), x1: E, z0: -1.4, z1: .7, x: E - 1.2, z: -.6 }, K.pk([0, -PI / 2])) || K.counter(K.all, 0); yield; K.row(K.wares(), L, E); yield* K.done();
});
/* the counter runs front to back, and you walk down its side */
shop('sideways', ['bakery', 'butcher', 'post', 'smithy', 'cooper', 'pottery', 'printer', 'chandler', 'land-office', 'wine', 'garden-shop', 'police', 'net-loft'], (q, rr) => [rr(7.4, 8.8), rr(2.5, 2.8)], function* (K) {
  const { L, E, rr } = K, x = E - rr(1.35, 1.7); K.open(); yield; const r = K.counter({ x0: x - 1.2, x1: E, z0: -1.75, z1: .7, x, z: -.6 }, -PI / 2); if (r) K.side('ct-shelves', 1, r.z, { stock: K.sh.stock }); K.table({ x0: L + 1.2, x1: x - .5, z0: -1.4, z1: .6 }); yield; K.row([...K.wares(), 'shopwin'], L, E); yield* K.done();
});

/* ---- where you sit down with something ---- */
const PUBS = ['tavern', 'inn', 'cafe', 'tea'];
/* the taproom is down three steps */
shop('taproom', ['tavern', 'inn'], (q, rr) => [rr(9.0, 9.6), rr(2.4, 2.6)], function* (K) {
  const { L, E, rr } = K, y = -rr(.42, .56), x = rr(-.7, -.1), z = K.mir ? -1.2 : -.4; K.deck(x, E, BK, 3.5, y, { face: 'stone', floor: { kind: 'flags', c: '#6c665a', c2: '#565148' } }); K.steps(x, x - y + .1, z, z + .85, y, 0, 'x-', 'stair', { face: 'stone' }); K.box.push([x + .02, -.6, .3, 3.2, 1]); K.open(); yield; if (K.mir) { K.counter({ x0: x + .3, x1: E, z0: -1.7, z1: .2, x: E - 1.1, z: -.95 }, 0); yield; K.row(K.wares(2), x + .15, E); yield; K.row(['shopwin', ...K.wares()], L, x); } else { K.counter({ x0: L + 1, x1: x - .1, z0: -1.7, z1: 0, x: x - 1.1, z: -.95 }, 0); yield; K.row([K.wares(1)[0], 'smallwin'], L, x); yield; K.row([...K.wares(), 'shopwin'], x + .15, E); } K.seats({ x0: x + .5, x1: E - .1, z0: -1.3, z1: .7 }, 3); yield; K.seats({ x0: L + .1, x1: x - .1, z0: -1.3, z1: .6 }, 1); yield* K.done();
});
/* booths, with a wall as high as your ears between them */
shop('booths', PUBS, (q, rr) => [rr(9.0, 9.6), rr(2.5, 2.7)], function* (K) {
  const { L, E, rr } = K, w = 1.62, a = K.mir ? E - w * 3 : L + .1, h = rr(1.0, 1.25); for (let i = K.mir ? 0 : 1; i < (K.mir ? 3 : 4); i++) K.wall(a + i * w, BK, -.95, h, 'half'); K.open(); yield; for (let i = 0; i < 3; i++) { const c = a + (i + .5) * w, s = 'ct-bench'; K.fit([{ t: 'ct-table-small', dx: 0, dz: 0, tops: 'table' }, { t: s, dx: -.52, dz: 0, ry: PI / 2, st: ['sit', 'sit', .34] }, { t: s, dx: .52, dz: 0, ry: -PI / 2, st: ['sit', 'sit', .34] }], { x0: c - w / 2, x1: c + w / 2, z0: BK, z1: -.8, x: c, z: -1.45 }, { m: -.04 }); yield; K.row([i === 1 ? 'shopwin' : 'smallwin'], c - w / 2 + .06, c + w / 2 - .06); K.lamp(c, -1.3); }
  const f = K.mir ? [L + .9, a - .1] : [a + 3 * w + .1, E]; K.counter({ x0: f[0], x1: f[1], z0: -1.75, z1: .5, x: K.mir ? f[0] + 1.0 : E - 1.3, z: -.95 }, 0, { m: -.02 }); yield; K.row(K.wares(), K.mir ? L : f[0], f[1]); yield; K.seats({ x0: K.mir ? -.5 : -.5, x1: E - .3, z0: -.5, z1: .7 }, 1); yield* K.done();
});
/* one long bar from the back to the front */
shop('longbar', ['tavern', 'inn'], (q, rr) => [rr(8.8, 9.6), rr(2.55, 2.85)], function* (K) {
  const { L, E, rr } = K, x = E - rr(1.5, 1.8); K.open(); yield; const r = K.counter({ x0: x - 1, x1: E, z0: -1.9, z1: .8, x, z: -.55 }, -PI / 2, { front: 0 }); if (r) { K.side('ct-back-bar', 1, r.z, { stock: 'bottles' }) || K.side('ct-shelves', 1, r.z, { stock: 'bottles' }); K.barstools(r, -PI / 2, 3); K.pull(/back-bar/); } K.row([K.pull(/fire/) || 'fire', 'shopwin', 'shopwin', ...K.wares()], L, E); yield; K.seats({ x0: L + .6, x1: x - 1, z0: -1.3, z1: .6 }, 3); yield* K.done();
});
/* tables up on a gallery, the bar below */
shop('inngallery', ['tavern', 'inn', 'tea', 'hotel'], (q, rr) => [rr(9.2, 9.6), rr(3.0, 3.2)], function* (K) {
  const { L, E, rr } = K, y = rr(1.25, 1.4), w = rr(3.4, 3.8), left = K.mir, a = left ? L : E - w, b = a + w, s = left ? [b, b + y + .15] : [a - y - .15, a]; K.deck(a, b, BK, -.68, y, { face: K.pk(['arches', 'boards', 'panel']), rail: ['front', left ? 'right' : 'left'] }); K.steps(s[0], s[1], BK, -1.1, 0, y, left ? 'x-' : 'x+', 'stair', { rail: ['front'] }); K.open(); yield; yield; K.seats({ x0: a + .1, x1: b - .1, z0: BK + .1, z1: -.95, z: -1.55 }, 2); yield; K.row(['smallwin', 'smallwin'], a, b); const f = left ? [s[1] + .1, E] : [L, s[0] - .1]; yield; K.row([...K.wares(2), 'shopwin'], f[0], f[1]); K.counter({ x0: Math.max(f[0], L + .9), x1: f[1] + .5, z0: -1.7, z1: 0, x: (f[0] + f[1]) / 2, z: -.95 }, 0) || K.counter({ x0: a, x1: b, z0: -.7, z1: .7 }, 0); yield; K.seats({ x0: L + .9, x1: E - .1, z0: -.65, z1: .7 }, 2); K.front(a + .1, b - .1, -.68); yield* K.done();
});
/* a stage with a piano on it */
shop('stagehall', ['tavern', 'inn', 'cafe'], (q, rr) => [rr(9.2, 9.6), rr(2.8, 3.0)], function* (K) {
  const { L, E, rr } = K, y = rr(.38, .52), w = 2.9, a = K.mir ? E - w : rr(-1.6, -.9); K.deck(a, a + w, BK, -.75, y, { face: 'panel' }); K.steps(K.mir ? a + .1 : a + w - .9, K.mir ? a + .9 : a + w - .1, -.75, -.75 + y + .06, 0, y, 'z-', 'stair'); K.open(); yield; K.fit([{ t: 'ct-piano', dx: 0, dz: 0 }, { t: 'ct-stool', dx: 0, dz: .55, ry: PI, st: ['easy', 'sit', .34] }], { x0: a, x1: a + w, z0: BK, z1: -.75, x: a + (K.mir ? w - .8 : .8), z: -1.85 }, { m: 0 }); K.group('ct-cello', { x0: a, x1: a + w, z0: BK + .05, z1: -1.72 }); yield; K.row(['tallwin'], a, a + w); K.counter(K.mir ? { x0: L + .95, x1: a, z0: -1.7, z1: 0, x: a - 1.3, z: -.95 } : { x0: a + w, x1: E, z0: -1.7, z1: .5, x: E - 1.1, z: -.95 }, 0); yield; K.row(K.mir ? ['shopwin', ...K.wares(2)] : K.wares(2), K.mir ? L : a + w, K.mir ? a : E); yield; K.seats({ x0: L + .8, x1: E - .1, z0: -.95, z1: .7 }, 3); yield* K.done();
});
/* a little room behind an arch, with the fire in it, for those who are known here */
shop('snug', PUBS, (q, rr) => [rr(9.0, 9.6), rr(2.4, 2.65)], function* (K) {
  const { L, E, rr } = K, x = E - rr(2.9, 3.4); K.wall(x, BK, .8, null, 'arch'); K.open(); yield; K.pull(/fire/); yield; K.row(['fire', 'smallwin'], x + .1, E); for (const s of [1, -1]) K.fit([{ t: s > 0 ? 'ct-settle' : 'ct-armchair', dx: 0, dz: 0, ry: -s * PI / 2, st: ['easy', 'sit', .38] }], { x0: x + .2, x1: E - .05, z0: -1.4, z1: .7, x: s > 0 ? E - .45 : x + .75, z: -.7 }, { m: 0 }); K.group('ct-table-small', { x0: x + .3, x1: E - .3, z0: -1, z1: .4 }); K.counter({ x0: L + 1, x1: x - .1, z0: -1.7, z1: 0, x: x - 1.2, z: -.95 }, 0); yield; K.row([...K.wares(1), 'shopwin', ...K.wares()], L, x - .1); yield; K.seats({ x0: L + .8, x1: x - .1, z0: -1.2, z1: .7 }, 2); yield* K.done();
});
/* the stove in the middle, tables round it */
shop('roundfire', PUBS, (q, rr) => [rr(8.8, 9.6), rr(2.5, 2.8)], function* (K) {
  const { L, E, rr } = K, x = rr(-1.0, -.2), a = (dx, t, ry) => ({ t, dx, dz: .05, ry, st: ['easy', 'sit', .34] }); K.open(); yield; K.pull(/fire/); const r = K.fit([{ t: 'ct-tile-stove', dx: 0, dz: 0 }, a(-.95, 'ct-settle', PI / 2), a(.95, 'ct-settle', -PI / 2)], { x0: L + .9, x1: E - 1.5, z0: -1.4, z1: .5, x, z: -.6 }, { m: 0 }); if (r) { K.rug(r.x, r.z + .2, 2.4, 1.4); K.stand('fire', r.x + .3, r.z + .62, PI + .4, 'warm'); K.box.push([r.x + .2, r.z + .6, .8, .4, 1]); } K.counter({ x0: x + 1.2, x1: E, z0: -1.75, z1: .4, x: E - 1.2, z: -.95 }, 0, { m: -.02 }) || K.counter({ x0: x + 1, x1: E, z0: -1.75, z1: .7 }, -PI / 2); yield; K.row(K.wares(2), E - 2.6, E); yield; K.row(['shopwin', 'shopwin', ...K.wares()], L, E); yield; K.seats(K.all, 2); yield* K.done();
});
}
