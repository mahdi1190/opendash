/* ============================================================
   BUGS THAT LIVE SOMEWHERE (team GROW, Fleetwater 4.0). On the big map a bug is not sprinkled over the vale: it sits where its kind lives,
   near you, wherever you are, and it is the same bug in the same place on every screen.
     the ground is cut into squares of 12 cells; each has its own few bugs, drawn from the time, the square and what is in it:
       lamp (after dusk, round street lamps), bark (on a tree's trunk), stone (under a stone or a log: lift it), bloom (your flowers), and the
       ground itself: street, lawn, woods, high (above the trees), snow, beach, water, sewer (under the city)
     gardenWildBugs(m)        the ones about you now, for gardenBugsNow (94-garden-fish-2core.js); keys 'b....n'
     gardenBugAt(def)         the homes of a kind: `at` in the catalogue, else from what it is
     gardenWildStones()       the stones near you: { key, x, y, look, up } (drawn by src/vale3d/65h-grow-bugs.js)
     gardenBugLive(b, dt)     how it sits, flies, hops, runs and is scared, by its family (FLIGHT)
     In winter most kinds sleep: under stones, behind bark, down in the sewer (b.asleep). They wake slowly, so tread softly.
     b.nerve 0..1             how uneasy it is: it freezes at .5 and is off at 1. Running, being upwind of it, your shadow on it and a lantern
                              make it uneasy; creeping (Z), standing still and coming from behind the wind do not.
   ============================================================ */
const GWILD = Object.freeze({ size: 12, reach: 2, winMs: 1200000, most: 34 });
const _gwild = { memo: new Map(), feat: null, stones: [], lifted: new Map(), at: '', sun: null, n: 0 };
function gardenWildOn() { return GARDEN_WORLD.v >= 7 && typeof gardenIslandBaseCell === 'function'; }

/* ---------- what kind likes where ---------- */
const GWILD_SHAPES = Object.freeze({ woodlouse: ['stone'], centipede: ['stone'], worm: ['stone'], earwig: ['stone', 'bloom'], slug: ['stone', 'woods'], roach: ['sewer'], stick: ['bark'], cicada: ['bark'], stag: ['bark', 'woods'], rhino: ['woods', 'stone'], longhorn: ['bark'], weevil: ['bark'], firefly: ['woods', 'lawn'], skater: ['water'], boatman: ['water'], dragonfly: ['water'], mayfly: ['water'] });
const _gwb4At = new Map();
function gardenBugAt(def) {
  let a = _gwb4At.get(def.id); if (a) return a; const set = new Set(def.at || GWILD_SHAPES[def.shape] || []);
  if (!def.at) for (const h of def.hab) { if (h === 'flower') { set.add('bloom'); if (def.rest !== 'crawl') set.add('lawn'); } else if (h === 'light') set.add('lamp'); else if (h === 'tree') set.add('bark'); else if (h === 'ground') { if (!GWILD_SHAPES[def.shape]) { set.add('lawn'); if (def.rest === 'crawl') set.add('stone'); } } else set.add(h); }
  if (!def.at && def.page === 'mountains') { set.delete('lawn'); set.add('high'); if (def.seasons.length === 1 && def.seasons[0] === 'winter') set.add('snow'); }
  if (!def.at && def.page === 'sea') { set.clear(); set.add('beach'); if (def.hab.includes('light')) set.add('lamp'); }
  if (def.id === 'glowcap-beetle') { set.clear(); set.add('sewer'); } if (!def.at && def.seasons.length === 1 && def.seasons[0] === 'winter' && def.rest === 'crawl') set.add('snow');
  a = Object.freeze([...set]); _gwb4At.set(def.id, a); return a;
}

/** In winter the kinds of stones, bark and the sewer are still there, asleep, and so are the few that sleep through as grown insects behind bark. */
const _GWILD_SLEEP = Object.freeze(['stone', 'bark', 'sewer']), _GWILD_SLEEPERS = Object.freeze(['ladybird', 'lacewing', 'brimstone', 'comma', 'red-admiral', 'peacock-butterfly', 'small-tortoiseshell']);
function gardenBugSleeps(b, ctx) { if (ctx.season !== 'winter' || b.seasons.includes('winter') || !(b.seasons.length > 1 || !b.seasons.length) || b.rarity === 'legendary') return false; if (!(gardenBugAt(b).some(a => _GWILD_SLEEP.includes(a)) || _GWILD_SLEEPERS.includes(b.shape) || _GWILD_SLEEPERS.includes(b.id))) return false; return _gfWorldOk(b.needs, ctx) && !(b.needs && b.needs.home) && b.lv <= (ctx.level || 1); }
function _gwb4Homes(b, at, ctx) { if (b.sleeps) return at === 'bark' && b.sleeps > 1 || _GWILD_SLEEP.includes(at) && gardenBugAt(b.def).includes(at); const a = gardenBugAt(b.def); return a.includes(at) || at === 'street' && !b.crawl && (a.includes('bloom') || a.includes('lawn')); }

/* ---------- what is in a square ---------- */
function _gwb4Key(x, y) { return Math.floor(x / GWILD.size) * 100 + Math.floor(y / GWILD.size); }
/** Lamps, trunks and tubs of flowers by square, once: they are the map's own things. */
function _gwb4Features() {
  const T = gardenIslandData().things; if (_gwild.feat && _gwild.feat.T === T) return _gwild.feat; const by = new Map(), put = (k, x, y, w) => { const q = _gwb4Key(x, y); let r = by.get(q); if (!r) by.set(q, r = { lamp: [], bark: [], tub: [] }); r[k].push([x, y, w]); };
  if (T && T.rows) for (const r of T.rows) { if (r[4]) continue; const k = T.kinds[r[0]]; if (/^(gas-lamp|street-lamp|wall-lamp|ld-lamp|ld-vlamp|gas-lamp-twin)/.test(k)) put('lamp', r[1], r[2], k); else if (/^(tree-|great-oak|big-trunk)/.test(k) && k !== 'tree-grate' && k !== 'tree-bench' && k !== 'tree-swing') put('bark', r[1], r[2], k); else if (/^(planter-tub|stall-flowers|flower-kiosk|flower-patch|crates-flowers|bramble|heather|gorse)$/.test(k)) put('tub', r[1], r[2], k); }
  return _gwild.feat = { T, by };
}
/** The ground's own kind at a cell, or '' where nothing can sit. */
/** The squares the houses of the towns stand on: no stone to lift, no beetle on the lawn that is somebody's kitchen. */
let _gwLots = null;
function _gwInLot(x, y) {
  const P = typeof window !== 'undefined' && window.GardenCity7, C = GARDEN_WORLD.cols, R = GARDEN_WORLD.rows; if (!P || !P.lots) return false;
  if (!_gwLots || _gwLots.of !== P) {
    const g = new Uint8Array(C * R); g.of = P; _gwLots = g;
    for (const l of P.lots) {
      const Q = l.poly, xs = Q.map(p => p[0]), ys = Q.map(p => p[1]);
      for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= Math.min(R - 1, Math.max(...ys)); j++) for (let i = Math.max(0, Math.floor(Math.min(...xs))); i <= Math.min(C - 1, Math.max(...xs)); i++) {
        for (const [a, b] of [[.5, .5], [.1, .1], [.9, .1], [.1, .9], [.9, .9]]) { const px = i + a, py = j + b; let on = false; for (let n = 0, m = Q.length - 1; n < Q.length; m = n++) if ((Q[n][1] > py) !== (Q[m][1] > py) && px < (Q[m][0] - Q[n][0]) * (py - Q[n][1]) / (Q[m][1] - Q[n][1]) + Q[n][0]) on = !on; if (on) { g[j * C + i] = 1; break; } }
      }
    }
  }
  return _gwLots[Math.floor(y) * C + Math.floor(x)] === 1;
}
function gardenBugGround(x, y) {
  if (_gwInLot(x, y)) return '';
  const c = gardenIslandBaseCell(x, y); if (!c || c.solid || c.ocean || (c.reserved && !c.route)) return '';
  if (c.freshwater) return 'water'; if (!c.land) return ''; if (c.beach) return 'beach'; if (gardenPropAt(x, y) || typeof gardenHouseNear === 'function' && gardenHouseNear(x + .5, y + .5, .25)) return '';
  const h = typeof gardenFarmHeight === 'function' ? gardenFarmHeight(x + .5, y + .5) : 1; if (h > 30) return 'snow'; if (c.route) return h > 14 ? 'high' : 'street'; if (h > 14) return 'high';
  return typeof gardenFarmShade === 'function' && gardenFarmShade(x, y) ? 'woods' : 'lawn';
}
const _GWILD_COLD = Object.freeze(['lawn', 'high', 'woods', 'beach']);

/* ---------- who is there ---------- */
function _gwb4Ctx(m) {
  const g = _gdG(), blooms = m.plants.filter(p => p.stage >= 3 && ['flower', 'wild', 'exotic', 'herb'].includes(p.def.cat));
  const ctx = { level: m.level.level, tod: m.tod, season: m.season, rain: !!m.rain.now, moon: gardenMoonPhase(m.today), decor: (id) => m.decor.some(d => d.def.id === id), plant: (id) => blooms.some(p => p.def.id === id), caught: (id) => !!g.bl[id] };
  if (typeof gardenPlaceHas === 'function') ctx.home = gardenPlaceHas; if (typeof gardenEventOn === 'function') ctx.event = gardenEventOn; if (typeof gardenGrowBugCtx === 'function') { try { gardenGrowBugCtx(ctx, m); } catch (e) { /* no meadow */ } }
  ctx.blooms = blooms; return ctx;
}
/** One square's bugs and stones. The same on every screen: only the clock, the place and the season decide. */
const _gwb4Now = () => Math.floor(_gdNow() / 5000) * 5000;   // (the shared clock in steps of five seconds: not how old this page's picture of the garden is)
function _gwb4Square(cx, cy, m, ctx, pool, layer, winO) {
  const N = GWILD.size, turn = gardenHash('turn' + cx + '.' + cy) % GWILD.winMs, win = winO != null ? winO : Math.floor((_gwb4Now() + turn) / GWILD.winMs), id = layer + '|' + cx + '|' + cy + '|' + win + '|' + m.season + '|' + m.tod + '|' + (ctx.rain ? 1 : 0) + '|' + ctx.blooms.length + '|' + (pool.sig || (pool.sig = gardenHash(pool.map(p => p.def.id).join())));
  const had = _gwild.memo.get(id); if (had) return had; const rnd = gardenRand('wild|' + win + '|' + layer + '|' + cx + '|' + cy), F = _gwb4Features().by.get(cx * 100 + cy) || { lamp: [], bark: [], tub: [] }, out = { bugs: [], stones: [] }, dark = m.tod === 'night' || m.tod === 'dusk';
  const key0 = 'b' + win.toString(36) + layer + cx.toString(36).padStart(2, '0') + cy.toString(36).padStart(2, '0'), used = [];
  const own = ctx.blooms.filter(p => _gwb4Key(p.x, p.y) === cx * 100 + cy), cell = (want) => { for (let i = 0; i < 9; i++) { const x = cx * N + Math.floor(rnd() * N), y = cy * N + Math.floor(rnd() * N), g = layer ? (_gwFree(x + .5, y + .5) ? 'sewer' : '') : gardenBugGround(x, y); if (!g || want && !want.includes(g) || used.some(u => Math.abs(u[0] - x) + Math.abs(u[1] - y) < 2)) continue; if (g !== 'water' && m.occ.has(x + ',' + y)) continue; if (g === 'water' && ![[2, 0], [-2, 0], [0, 2], [0, -2]].some(o => { const q = gardenBugGround(x + o[0], y + o[1]); return q && q !== 'water'; })) continue; return [x, y, g]; } return null; };
  const take = (at, x, y, more, n) => {
    const rows = pool.filter(p => _gwb4Homes(p, at, ctx) && !out.bugs.some(q => q.id === p.id)), list = rows.map(p => p.def); if (!list.length || list.length < 3 && at !== 'stone' && rnd() > .3 * list.length) return false; const w = rows.map((p) => p.def).map(b => (.12 + (gardenHash(b.id + (cx >> 1) + '.' + (cy >> 1)) % 100) / 60) * (gardenBugAt(b).includes(at) ? 1 : .3) * gardenBugWeight(b, ctx) * (b.shape === 'centipede' && at !== 'stone' ? .3 : 1) * (typeof gardenBugHabitat === 'function' ? gardenBugHabitat(b, m) : 1) * (typeof gardenB2BugWeight === 'function' ? gardenB2BugWeight(b.id) : 1)); let r = rnd() * w.reduce((a, b) => a + b, 0), k = 0; for (; k < list.length - 1; k++) { r -= w[k]; if (r <= 0) break; }
    const b = list[k], asleep = rows[k].sleeps ? 1 : 0, key = key0 + '.' + n, vb = typeof gardenSpecBugV === 'function' ? gardenSpecBugV(key, b.hab[0], m) : ''; used.push([Math.floor(x), Math.floor(y)]); out.bugs.push(Object.assign({ key, id: b.id, x, y, hab: at, at, wild: true, layer, t: rnd() }, asleep ? { asleep: 1 } : {}, vb ? { v: vb } : {}, more)); return true;
  };
  const want = 1 + (rnd() < .6 ? 1 : 0) + (own.length > 3 ? 1 : 0) + (dark && F.lamp.length ? 1 : 0) - (ctx.rain ? 1 : 0); let n = 0;
  if (dark && F.lamp.length && !layer) { const L = F.lamp[Math.floor(rnd() * F.lamp.length)]; take('lamp', L[0] + (rnd() - .5) * .5, L[1] + .55 + rnd() * .3, { orbit: [L[0], L[1] + .3] }, n++); }
  if (F.bark.length && rnd() < .6 && !layer) { const L = F.bark[Math.floor(rnd() * F.bark.length)]; take('bark', L[0], L[1] + .06, { bark: [L[0], L[1]], h: .45 + rnd() * .55, big: /great-oak|big-trunk/.test(L[2]) ? 1 : 0 }, n++); }
  if (own.length) { const p = own[Math.floor(rnd() * own.length)]; take('bloom', p.x + .5 + (rnd() - .5) * .4, p.y + .55, { up: .28 }, n++); } else if (F.tub.length && !dark) { const L = F.tub[Math.floor(rnd() * F.tub.length)]; take('bloom', L[0] + (rnd() - .5) * .5, L[1] + .5, { up: .3 }, n++); }
  for (let i = n; i < want + 1 && out.bugs.length < 4; i++) { const c = cell(null); if (!c) continue; let g = c[2]; if (m.season === 'winter' && _GWILD_COLD.includes(g) && rnd() < .5) g = 'snow'; take(g, c[0] + .3 + rnd() * .4, c[1] + .3 + rnd() * .4, {}, i); }
  // stones and logs: about two in three hide somebody
  const s = rnd() < (layer ? .3 : .62) ? cell(layer ? null : ['lawn', 'woods', 'high', 'beach']) : null; if (s) { const x = s[0] + .5, y = s[1] + .5, look = s[2] === 'woods' ? 'log' : s[2] === 'beach' ? 'weed' : rnd() < .5 ? 'slab' : 'stone', k = key0 + '.9'; const full = rnd() < .68 && take('stone', x, y, { cover: k, key: k }, 9); if (full) out.bugs[out.bugs.length - 1].key = k; out.stones.push({ key: k, x, y, look, layer, ry: rnd() * 6.28, big: .8 + rnd() * .5, full }); }
  if (_gwild.memo.size > 260) _gwild.memo.clear(); _gwild.memo.set(id, out); return out;
}
function _gwb4Pool(m) {
  const ctx = _gwb4Ctx(m), lit = Object.assign({}, ctx, { event: (id) => id === 'moth-sheet' || !!(ctx.event && ctx.event(id)) }), fits = GARDEN_BUGS.filter(b => gardenBugFits(b, b.legend ? ctx : lit));
  return { ctx, fits, pool: fits.map(def => ({ def, crawl: def.rest === 'crawl', sleeps: 0 })).concat(ctx.season === 'winter' ? GARDEN_BUGS.filter(b => gardenBugSleeps(b, ctx)).map(def => ({ def, crawl: true, sleeps: _GWILD_SLEEPERS.includes(def.shape) || _GWILD_SLEEPERS.includes(def.id) ? 2 : 1 })) : []) };
}
/** Who a key names, wherever it is on the map (the host asks when a guest far away nets one). */
function gardenWildByKey(key) {
  const q = /^b([0-9a-z]+)([01])([0-9a-z]{2})([0-9a-z]{2})\.\d+$/.exec(String(key)); if (!q || !gardenWildOn()) return null; const m = gardenHere(), P = _gwb4Pool(m), S = _gwb4Square(parseInt(q[3], 36), parseInt(q[4], 36), m, P.ctx, P.pool, Number(q[2]), parseInt(q[1], 36));   // (its own time: it may have turned while they reached for it)
  const b = S.bugs.find(r => r.key === key); return b ? { key, id: b.id, v: b.v || '', def: gardenBugDef(b.id) } : null;
}
function gardenWildBugs(mArg) {
  const m = mArg || gardenHere(), g = _gdG(); if (gardenFun() === 'off') return []; const px = typeof _gw !== 'undefined' && Number.isFinite(_gw.px) && _gw.px < GARDEN_ROOM_X ? _gw.px : GARDEN_WORLD.start.x, py = Number.isFinite(_gw.py) ? _gw.py : GARDEN_WORLD.start.y, layer = typeof gardenLayer === 'function' && gardenLayer() === 1 ? 1 : 0;
  const up = !!(window.Vale3D && Vale3D.height); if (up !== _gwild.up) { _gwild.up = up; _gwild.memo.clear(); }   // (who was placed before the land was there is placed again)
  const { ctx, fits, pool } = _gwb4Pool(m), N = GWILD.size, cx = Math.floor(px / N), cy = Math.floor(py / N), today = _gdToday(), fd = g.fd[today], caught = { has: (k) => coFound('bk.' + k, () => !!(fd && Array.isArray(fd.k) && fd.k.includes(k))) }, out = []; _gwild.stones = [];
  for (let j = -GWILD.reach; j <= GWILD.reach; j++) for (let i = -GWILD.reach; i <= GWILD.reach; i++) { if (cx + i < 0 || cy + j < 0 || cx + i > 99 || cy + j > 99) continue; const S = _gwb4Square(cx + i, cy + j, m, ctx, pool, layer); for (const s of S.stones) _gwild.stones.push(s); for (const b of S.bugs) if (!caught.has(b.key)) out.push(b); }
  for (const b of fits) if (b.needs && b.needs.grow === 'meadow' && typeof gardenGrowBugSpot === 'function') { const win = Math.floor(_gwb4Now() / GWILD.winMs), s = gardenGrowBugSpot(b, m, gardenRand('mw|' + win + b.id)), key = 'bm' + win.toString(36) + '.' + fits.indexOf(b); if (s && !caught.has(key)) out.push({ key, id: b.id, x: s.x, y: s.y, hab: 'lawn', at: 'bloom', wild: true, layer: 0, t: .5, up: .25 }); }
  { const d = (b) => Math.hypot(b.x - px, (b.y - py) * .8); out.sort((a, b) => d(a) - d(b)); if (out.length > GWILD.most) out.length = GWILD.most; }
  if (typeof gardenSugarBug === 'function' && out.length) { try { return gardenSugarBug(out, m); } catch (e) { return out; } } return out;
}
function gardenWildStones() { return _gwild.stones; }
/** New squares came near: bring their bugs on (called each frame by gardenBugLive's caller, cheap). */
function gardenWildWalk() { if (!gardenWildOn() || !_gw.bugs) return; const k = Math.floor(_gw.px / GWILD.size) + ',' + Math.floor(_gw.py / GWILD.size) + ',' + (typeof gardenLayer === 'function' ? gardenLayer() : 0); if (k === _gwild.at) return; _gwild.at = k; try { _gwBugsSync(gardenHere()); } catch (e) { /* the next one */ } }

/* ---------- lifting a stone ---------- */
coWorld('st', { list: () => [] });
const _gwb4Lifted = (k) => _gwild.lifted.has(k) || !!coGet('st.' + k);
function gardenStoneNear(px, py) { let b = null, bd = 1.35; for (const s of _gwild.stones) { if (_gwb4Lifted(s.key) || s.layer !== (typeof gardenLayer === 'function' && gardenLayer() === 1 ? 1 : 0)) continue; const d = Math.hypot(s.x - px, (s.y - py) * .8); if (d < bd) { bd = d; b = s; } } return b; }
function gardenStoneLift(s, byFriend) {
  if (!s || _gwild.lifted.has(s.key)) return false; if (!byFriend) coSet('st.' + s.key, 1, { ttl: 1200 }); if (_gwild.lifted.size > 200) _gwild.lifted.clear(); _gwild.lifted.set(s.key, performance.now()); const b = _gw.bugs && _gw.bugs.get(s.key);
  if (b) { b.hidden = false; b.nerve = .3; b.state = 'rest'; b.timer = byFriend ? 1.6 : 2.4; b.shown = performance.now(); }
  if (!byFriend) { gardenGrowDo('lift', 900, { x: Math.floor(s.x), y: Math.floor(s.y), id: s.look }); gardenSfx('plop'); if (!b) gardenMessage(s.full ? 'Somebody was here before you. Only a damp hollow.' : ['Only damp earth, and a smell of rain.', 'Nobody in. A few white roots.', 'Empty, but somebody sleeps here: there is a small round hollow.'][Math.floor(Math.random() * 3)]); }
  return true;
}
function gardenBugRows(px, py) { if (!gardenWildOn() || px >= GARDEN_ROOM_X) return []; const s = gardenStoneNear(px, py); return s ? [{ key: 'lift:' + s.key, act: 'lift', run: () => gardenStoneLift(s), words: s.look === 'log' ? 'Look under the log' : s.look === 'weed' ? 'Lift the seaweed' : 'Look under the stone', name: '', x: s.x, y: s.y, src: 'bug', pri: .8, promptY: s.y - 1 }] : []; }
if (typeof document !== 'undefined') document.addEventListener('opendash:grow', (e) => { const d = e.detail; if (!d || d.me || d.do !== 'lift') return; const s = _gwild.stones.find(q => Math.floor(q.x) === d.x && Math.floor(q.y) === d.y); if (s) gardenStoneLift(s, true); });

/* ---------- how each family moves ---------- */
/* go: cells a second; up: how high it flies (units); sit [least, most] seconds; far: how far a trip goes; way: the manner */
const GWILD_FLIGHT = Object.freeze({
  butterfly: { way: 'flutter', go: 1.5, up: .75, sit: [2, 6], far: 3.2 }, moth: { way: 'flutter', go: 1.3, up: .8, sit: [3, 8], far: 2.4 }, bee: { way: 'hum', go: 1.9, up: .45, sit: [.8, 2.4], far: 2.6 }, wasp: { way: 'hum', go: 2.4, up: .55, sit: [.6, 1.8], far: 3 }, fly: { way: 'hum', go: 2.8, up: .5, sit: [.5, 3], far: 2.4 },
  dragonfly: { way: 'dart', go: 6.2, up: .7, sit: [1.2, 3.2], far: 4.5 }, mayfly: { way: 'dance', go: .9, up: .9, sit: [1, 2], far: 1 }, firefly: { way: 'dance', go: .7, up: .7, sit: [1, 4], far: 2 }, hopper: { way: 'hop', go: 3.4, up: .7, sit: [3, 9], far: 1.6 }, katydid: { way: 'hop', go: 3, up: .6, sit: [4, 10], far: 1.4 }, mite: { way: 'hop', go: 2, up: .3, sit: [.6, 2], far: .7 },
  snail: { way: 'creep', go: .07, sit: [2, 6], far: .7 }, slug: { way: 'creep', go: .08, sit: [2, 6], far: .7 }, caterpillar: { way: 'creep', go: .12, sit: [2, 5], far: .6 }, worm: { way: 'creep', go: .18, sit: [1, 3], far: .8 }, stick: { way: 'still', go: .12, sit: [9, 20], far: .3 }, mantis: { way: 'still', go: .5, sit: [7, 16], far: .8 },
  skater: { way: 'skate', go: 2.6, sit: [.5, 1.8], far: 1.5 }, boatman: { way: 'skate', go: 1.6, sit: [.8, 2.4], far: 1.3 }, spider: { way: 'dash', go: 1.9, sit: [1.5, 5], far: 1.2 }, centipede: { way: 'dash', go: 2.2, sit: [.6, 1.6], far: 1.8 }, roach: { way: 'dash', go: 2.6, sit: [.8, 3], far: 2 }, ant: { way: 'dash', go: .7, sit: [.2, .7], far: 1.2 },
});
const _GWILD_CRAWL = Object.freeze({ way: 'dash', go: .75, sit: [1.2, 4], far: 1.1 });
const _gwb4Wind = () => (typeof gardenFarmWind === 'function' ? gardenFarmWind() : null);
/** How uneasy you make it this moment, per second (0: not at all). d: units between you. */
/** One on each side of it: a friend within six cells, across from you, and neither of you running. It does not know where to go, sits tight, and the net finds it far more surely. */
function gardenBugBetween(b) {
  if (!coLinked()) return null; const ax = b.x - _gw.px, ay = (b.y - _gw.py) * .8, a = Math.hypot(ax, ay); if (a > 6 || a < .05 || _gw.keys && _gw.keys.has('shift')) return null;
  for (const A of _gll.actors.values()) { if (A.stale || A.away || !Number.isFinite(A.x) || !gardenFriendHere(A)) continue; const bx = A.x - b.x, by = (A.y - b.y) * .8, q = Math.hypot(bx, by); if (q < 6 && q > .05 && (ax * bx + ay * by) / (a * q) > .45) return A; } return null;
}
/** Said once in a while, when it first happens: what the two of you are doing right. */
const _gwb9 = { at: 0, key: '', n: 0 };
function _gwb9Say(b, A) { const now = performance.now(); if (_gwb9.key !== b.key) { _gwb9.key = b.key; if (now - _gwb9.at > 90000 && _gwb9.n < 4) { _gwb9.at = now; _gwb9.n++; gardenMessage(`${A.n || 'Your friend'} is on its other side. It has nowhere to go.`, { ambient: true, source: 'bug-two', icon: 'bug' }); } } b.two = now; b.twoW = A.w; }
function _gwb4Scare(b, d) {
  const moving = _gw.moving, creep = _gw.sneak || !!_gw.netting, dx = b.x - _gw.px, dy = (b.y - _gw.py) * .8, noise = moving ? (creep ? .3 : (_gw.keys && _gw.keys.has('shift') ? 2.1 : 1.15)) : .1; let r = (1.1 + .42 * b.def.skit) * (.45 + noise) * (typeof gardenSetOn === 'function' && gardenSetOn('step') ? .67 : 1) * (typeof gardenFirstStep === 'function' && gardenFirstStep() === 'bug' ? .5 : 1), k = 1;
  const w = _gwb4Wind(); if (w && d > .1) { const s = Math.hypot(w[0], w[1]); if (s > .05) k *= 1 + .55 * Math.min(1, s) * (dx * w[0] + dy * w[1]) / (d * s); }   // (your scent on the wind: worse when it blows from you to it)
  const L = _gwild.sun; if (L && L.len > .2 && d < L.len + .5 && dx * L.x + dy * L.z > .82 * d) k *= 1.6;   // (your shadow falls on it)
  if (b.at !== 'lamp' && L && L.lantern && !(typeof gardenSetOn === 'function' && gardenSetOn('lamp'))) k *= 1.25; if (b.at === 'lamp') r *= .8; if (b.orbit) r *= .8;
  return d < r ? (moving && !creep ? 2.6 : 1.1) * k * (.35 + b.def.skit * .2) * (1.25 - d / r) : 0;
}
function _gwb4Ok(b, x, y) { if (b.bark) return true; if (b.layer) return _gwFree(x, y); const g = gardenBugGround(Math.floor(x), Math.floor(y)); if (b.at === 'water') return b.fl.way === 'dart' || b.fl.way === 'dance' ? !!g : g === 'water'; return !!g && g !== 'water'; }
function _gwb4Goal(b, away) {
  if (b.bark && away) return { x: b.x + (coRand(b.key, 'fx') - .5) * 5, y: b.y + 2 + coRand(b.key, 'fy') * 2 };
  const base = away ? b : b.anchor, a0 = Math.atan2((b.y - _gw.py) * .8, b.x - _gw.px), F = b.fl;
  for (let i = 0; i < 9; i++) { const a = away ? a0 + (Math.random() - .5) * (1 + i * .35) : Math.random() * 6.283, r = away ? (F.up || F.way === 'dash' ? 3.5 + Math.random() * 3 : 1.6 + Math.random()) : F.far * (.3 + Math.random() * .7), x = base.x + Math.cos(a) * r, y = base.y + Math.sin(a) * r / .8; if (x > 1 && y > 1 && x < GARDEN_WORLD.cols - 1 && y < GARDEN_WORLD.rows - 1 && _gwb4Ok(b, x, y)) return { x, y }; }
  return { x: b.x, y: b.y };
}
/* ONE WORLD (4.1): where a bug is, is worked out from the shared clock, so two people looking at the same bug see it sit on the same leaf.
   Its day is a row of trips round its place: the n-th trip goes to the n-th spot, always. What somebody does to it is said once ('bu.<key>'):
   startled (n > 0: tenths of a second it flees; from x,y to x,y; it lives round there afterwards) or held still (n = 0: it has frozen, or a net is over it). */
function _gwb4Spot(b, A, i) {
  const F = b.fl, k = b.key + '|' + i; if (A.bark) return { x: A.bark[0] + (coRand(k, 'x') - .5) * .16, y: A.bark[1] + .06 };
  for (let q = 0; q < 7; q++) { const a = coRand(k, 'a' + q) * 6.2832, r = F.far * (.3 + coRand(k, 'r' + q) * .7), x = A.x + Math.cos(a) * r, y = A.y + Math.sin(a) * r / .8; if (x > 1 && y > 1 && x < GARDEN_WORLD.cols - 1 && y < GARDEN_WORLD.rows - 1 && _gwb4Ok(b, x, y) && (F.up || _gwb4Ok(b, (x + A.x) / 2, (y + A.y) / 2))) return { x, y }; } return { x: A.x, y: A.y };
}
function _gwb4Trip(b, A, T) {
  const F = b.fl, len = F.sit[0] + (F.sit[1] - F.sit[0]) * .6 + F.far * 1.1 / F.go + .4, S = coSlot(b.key, len, T); let q = b.trip; if (!q || q.i !== S.i || q.A !== A.id) { const p = _gwb4Spot(b, A, S.i - 1), n = _gwb4Spot(b, A, S.i), d = Math.hypot(n.x - p.x, (n.y - p.y) * .8), go = Math.max(.25, d / F.go); q = b.trip = { i: S.i, A: A.id, p, n, d, go, at: coRand(b.key + S.i, 'w') * Math.max(0, len - go - .3) }; }
  return { q, u: Math.max(0, Math.min(1, (S.t - q.at) / q.go)) };
}
const _GWB4_HOP = { dash: 5, skate: 3, creep: 4 };
/** Where it is at the shared second T: { x, y, up (units), mv, face }. */
function _gwb5At(b, T) {
  const F = b.fl, fly = !!F.up, r = coGet('bu.' + b.key), E = r ? r.bu || (r.bu = _gwb4Row(r)) : null, home = b.home || (b.home = { id: 0, x: b.x, y: b.y, bark: b.bark, orbit: b.orbit });
  if (E && E.hold) return { x: E.x, y: E.y, up: E.up, mv: 0, face: 0, still: 1 };
  const A = E ? E.A || (E.A = { id: E.t0, x: E.tx, y: E.ty, bark: null, orbit: null }) : home, sit = E ? 0 : b.sitUp0, ph = T % 3600 + b.seed * 40;
  if (E && T < E.t0 + E.go) { const u = Math.max(0, (T - E.t0) / E.go), z = Math.sin(u * Math.PI), dx = E.tx - E.x, s = fly ? Math.sin(ph * 5.1) * .35 * z : 0; return { x: E.x + dx * u + s * .4, y: E.y + (E.ty - E.y) * u + s, up: fly ? F.up * 1.7 * Math.min(1, u * 4, (1 - u) * 4) : F.way === 'hop' ? Math.abs(Math.sin(u * Math.PI * 3)) * F.up * 1.5 : 0, mv: 1, face: dx > 0 ? 1 : -1, flee: 1 }; }
  if (b.asleep && !E) return { x: A.x, y: A.y, up: sit, mv: 0, face: 0 };
  if (A.orbit) { const a = ph * (1.5 + b.seed) + b.seed * 6, land = Math.sin(ph * .23 + b.seed * 20) > .45, q = .42 + .28 * Math.sin(ph * .9 + b.seed * 9); return land ? { x: A.orbit[0], y: A.orbit[1], up: 1.02, mv: 0, face: 0 } : { x: A.orbit[0] + Math.cos(a) * q, y: A.orbit[1] + .15 + Math.sin(a) * q * .8, up: 1.15 + .22 * Math.sin(ph * 2.3 + b.seed * 5), mv: 1, face: Math.sin(a) < 0 ? 1 : -1 }; }
  const { q, u } = _gwb4Trip(b, A, T), dx = q.n.x - q.p.x, dy = q.n.y - q.p.y; if (u <= 0 || u >= 1) { const p = u <= 0 ? q.p : q.n; return { x: p.x, y: p.y, up: sit, mv: 0, face: u <= 0 ? 0 : dx > 0 ? 1 : -1 }; }
  const n = _GWB4_HOP[F.way], m = n ? Math.max(1, Math.round(q.d * n / 2)) : 0, w = m ? (Math.floor(u * m) + (v => v * v * (3 - 2 * v))(u * m % 1)) / m : u, z = Math.sin(u * Math.PI); let side = 0, up = sit;
  if (fly) { const near = Math.min(1, u * 5, (1 - u) * 5); up = sit * (1 - near) + near * (F.up + (F.way === 'flutter' ? Math.sin(ph * 7.3) * .16 + Math.sin(ph * 2.1) * .14 : F.way === 'dance' ? Math.sin(ph * 4) * .3 : 0)); side = (F.way === 'flutter' ? Math.sin(ph * 5.1 + b.seed * 9) * .16 : F.way === 'hum' ? Math.sin(ph * 9 + b.seed * 9) * .06 : 0) * z; } else if (F.way === 'hop') up = z * F.up * Math.min(1, .35 + q.d * .4);
  const L = q.d || 1; return { x: q.p.x + dx * w - dy * .8 / L * side, y: q.p.y + dy * w + dx / L * side / .8, up, mv: 1, face: Math.abs(dx) > .05 ? dx > 0 ? 1 : -1 : 0 };
}
function _gwb4Row(r) { const a = r.v.split(',').map(Number), T = gardenSeconds(), day = Math.floor(T / 86400) * 86400; if (r.n < 1) return { hold: 1, x: a[0] || 0, y: a[1] || 0, up: Math.max(0, Math.min(3, a[2] || 0)) }; let t0 = day + (a[4] || 0); if (t0 > T + 40000) t0 -= 86400; return { x: a[0] || 0, y: a[1] || 0, tx: a[2] || 0, ty: a[3] || 0, t0, go: Math.min(6, r.n / 10) }; }
/** Startled: off it goes, on every screen. */
function _gwb4Off(b) { const F = b.fl, p = _gwb4Goal(b, true), T = gardenSeconds(), d = Math.hypot(p.x - b.x, (p.y - b.y) * .8), go = Math.max(.6, d / (F.go * (F.up ? 2.1 : 1.9))), f = (v) => v.toFixed(2); coSet('bu.' + b.key, Math.max(1, Math.min(60, Math.round(go * 10))), { v: [f(b.x), f(b.y), f(p.x), f(p.y), (T % 86400).toFixed(1)].join(','), ttl: 900 }); b.held = 0; b.nerve = .3; b.asleep = 0; }
/** One bug, one frame. True while it moves. */
function gardenBugLive(b, dt) {
  const F = b.fl || (b.fl = GWILD_FLIGHT[b.def.shape] || (b.def.rest === 'crawl' ? _GWILD_CRAWL : GWILD_FLIGHT[b.def.rest === 'hover' ? 'bee' : 'butterfly'])), px = 42; if (b.nerve == null) { b.nerve = 0; b.hidden = !!b.cover && !_gwb4Lifted(b.cover); b.sitUp = b.sitUp0 = b.bark ? b.h || .6 : b.up || 0; b.lift = b.sitUp * px; b.fresh = 1; }
  if (b.hidden) { if (!_gwb4Lifted(b.cover)) return false; b.hidden = false; b.nerve = .3; b.shown = performance.now(); } const d = Math.hypot(b.x - _gw.px, (b.y - _gw.py) * .8); if (d > 26) { b.fresh = 1; return false; }
  const T = gardenSeconds(); let P = _gwb5At(b, T); b.ph = T % 3600 + b.seed * 40;
  // stalking: it hears you, freezes, and is off when it has had enough
  if (!P.flee) { const two = b.fl.way !== 'creep' && d < 6 ? gardenBugBetween(b) : null; if (two) _gwb9Say(b, two); const s = d < 6 ? _gwb4Scare(b, d) * (two ? .35 : 1) : 0, net = _gw.netting && _gw.netting.actor === b; b.nerve = Math.max(0, Math.min(1.05, b.nerve + (s > .02 ? s * dt * (b.asleep ? .45 : 1) : -dt * .34)));
    if (b.nerve >= 1 && F.way !== 'creep') { _gwb4Off(b); P = _gwb5At(b, T); }
    else if ((b.nerve > .5 && (!P.mv || b.held) || net || two && !P.mv) && !b.asleep) { if (!(b.held > T)) { b.held = T + 2.5; const r = coGet('bu.' + b.key); if (r && r.n > 0) b.was = { n: r.n, v: r.v }; coSet('bu.' + b.key, 0, { v: [b.x.toFixed(2), b.y.toFixed(2), Math.max(0, b.lift / px).toFixed(2)].join(','), ttl: 4 }); P = _gwb5At(b, T); } }
    else if (b.held && !net) { b.held = 0; if (b.was) { coSet('bu.' + b.key, b.was.n, { v: b.was.v, ttl: 900 }); b.was = null; } else coDel('bu.' + b.key); P = _gwb5At(b, T); } }
  b.frozen = !!P.still || b.nerve > .5; b.state = P.flee ? 'flee' : P.mv ? 'fly' : 'rest'; const gx = P.x - b.x, gy = (P.y - b.y) * .8, g = Math.hypot(gx, gy), most = Math.max(F.go * 3, 2) * dt;   // (it catches up with where it should be: nothing jumps)
  if (b.fresh || g > 9 || g <= most) { b.x = P.x; b.y = P.y; } else { b.x += gx / g * most; b.y += gy / g * most / .8; } b.lift = b.fresh ? P.up * px : b.lift + (P.up * px - b.lift) * Math.min(1, dt * 9); b.fresh = 0; if (P.face) b.face = P.face; return !!P.mv || g > .02;
}
coOn('bu', {});
