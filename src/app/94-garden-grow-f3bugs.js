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
function gardenBugGround(x, y) {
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
function _gwb4Square(cx, cy, m, ctx, pool, layer) {
  const N = GWILD.size, turn = gardenHash('turn' + cx + '.' + cy) % GWILD.winMs, win = Math.floor((m.now + turn) / GWILD.winMs), id = layer + '|' + cx + '|' + cy + '|' + win + '|' + m.season + '|' + m.tod + '|' + (ctx.rain ? 1 : 0) + '|' + ctx.blooms.length;
  const had = _gwild.memo.get(id); if (had) return had; const rnd = gardenRand('wild|' + win + '|' + layer + '|' + cx + '|' + cy), F = _gwb4Features().by.get(cx * 100 + cy) || { lamp: [], bark: [], tub: [] }, out = { bugs: [], stones: [] }, dark = m.tod === 'night' || m.tod === 'dusk';
  const key0 = 'b' + win.toString(36) + layer + cx.toString(36).padStart(2, '0') + cy.toString(36).padStart(2, '0'), used = [];
  const own = ctx.blooms.filter(p => _gwb4Key(p.x, p.y) === cx * 100 + cy), cell = (want) => { for (let i = 0; i < 9; i++) { const x = cx * N + Math.floor(rnd() * N), y = cy * N + Math.floor(rnd() * N), g = layer ? (_gwFree(x + .5, y + .5) ? 'sewer' : '') : gardenBugGround(x, y); if (!g || want && !want.includes(g) || used.some(u => Math.abs(u[0] - x) + Math.abs(u[1] - y) < 2)) continue; if (g !== 'water' && m.occ.has(x + ',' + y)) continue; if (g === 'water' && ![[2, 0], [-2, 0], [0, 2], [0, -2]].some(o => { const q = gardenBugGround(x + o[0], y + o[1]); return q && q !== 'water'; })) continue; return [x, y, g]; } return null; };
  const take = (at, x, y, more, n) => {
    const rows = pool.filter(p => _gwb4Homes(p, at, ctx) && !out.bugs.some(q => q.id === p.id)), list = rows.map(p => p.def); if (!list.length || list.length < 3 && at !== 'stone' && rnd() > .3 * list.length) return false; const w = rows.map((p) => p.def).map(b => (.12 + (gardenHash(b.id + (cx >> 1) + '.' + (cy >> 1)) % 100) / 60) * (gardenBugAt(b).includes(at) ? 1 : .3) * gardenBugWeight(b, ctx) * (typeof gardenBugHabitat === 'function' ? gardenBugHabitat(b, m) : 1) * (typeof gardenB2BugWeight === 'function' ? gardenB2BugWeight(b.id) : 1)); let r = rnd() * w.reduce((a, b) => a + b, 0), k = 0; for (; k < list.length - 1; k++) { r -= w[k]; if (r <= 0) break; }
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
  const q = /^b([0-9a-z]+)([01])([0-9a-z]{2})([0-9a-z]{2})\.\d+$/.exec(String(key)); if (!q || !gardenWildOn()) return null; const m = gardenHere(), P = _gwb4Pool(m), S = _gwb4Square(parseInt(q[3], 36), parseInt(q[4], 36), m, P.ctx, P.pool, Number(q[2]));
  const b = S.bugs.find(r => r.key === key); return b ? { key, id: b.id, v: b.v || '', def: gardenBugDef(b.id) } : null;
}
function gardenWildBugs(mArg) {
  const m = mArg || gardenHere(), g = _gdG(); if (gardenFun() === 'off') return []; const px = typeof _gw !== 'undefined' && Number.isFinite(_gw.px) && _gw.px < GARDEN_ROOM_X ? _gw.px : GARDEN_WORLD.start.x, py = Number.isFinite(_gw.py) ? _gw.py : GARDEN_WORLD.start.y, layer = typeof gardenLayer === 'function' && gardenLayer() === 1 ? 1 : 0;
  const up = !!(window.Vale3D && Vale3D.height); if (up !== _gwild.up) { _gwild.up = up; _gwild.memo.clear(); }   // (who was placed before the land was there is placed again)
  const { ctx, fits, pool } = _gwb4Pool(m), N = GWILD.size, cx = Math.floor(px / N), cy = Math.floor(py / N), today = _gdToday(), fd = g.fd[today], caught = new Set((fd && fd.k) || []), out = []; _gwild.stones = [];
  for (let j = -GWILD.reach; j <= GWILD.reach; j++) for (let i = -GWILD.reach; i <= GWILD.reach; i++) { if (cx + i < 0 || cy + j < 0 || cx + i > 99 || cy + j > 99) continue; const S = _gwb4Square(cx + i, cy + j, m, ctx, pool, layer); for (const s of S.stones) _gwild.stones.push(s); for (const b of S.bugs) if (!caught.has(b.key)) out.push(b); }
  for (const b of fits) if (b.needs && b.needs.grow === 'meadow' && typeof gardenGrowBugSpot === 'function') { const win = Math.floor(m.now / GWILD.winMs), s = gardenGrowBugSpot(b, m, gardenRand('mw|' + win + b.id)), key = 'bm' + win.toString(36) + '.' + fits.indexOf(b); if (s && !caught.has(key)) out.push({ key, id: b.id, x: s.x, y: s.y, hab: 'lawn', at: 'bloom', wild: true, layer: 0, t: .5, up: .25 }); }
  { const d = (b) => Math.hypot(b.x - px, (b.y - py) * .8); out.sort((a, b) => d(a) - d(b)); if (out.length > GWILD.most) out.length = GWILD.most; }
  if (typeof gardenSugarBug === 'function' && out.length) { try { return gardenSugarBug(out, m); } catch (e) { return out; } } return out;
}
function gardenWildStones() { return _gwild.stones; }
/** New squares came near: bring their bugs on (called each frame by gardenBugLive's caller, cheap). */
function gardenWildWalk() { if (!gardenWildOn() || !_gw.bugs) return; const k = Math.floor(_gw.px / GWILD.size) + ',' + Math.floor(_gw.py / GWILD.size) + ',' + (typeof gardenLayer === 'function' ? gardenLayer() : 0); if (k === _gwild.at) return; _gwild.at = k; try { _gwBugsSync(gardenHere()); } catch (e) { /* the next one */ } }

/* ---------- lifting a stone ---------- */
function gardenStoneNear(px, py) { let b = null, bd = 1.35; for (const s of _gwild.stones) { if (_gwild.lifted.has(s.key) || s.layer !== (typeof gardenLayer === 'function' && gardenLayer() === 1 ? 1 : 0)) continue; const d = Math.hypot(s.x - px, (s.y - py) * .8); if (d < bd) { bd = d; b = s; } } return b; }
function gardenStoneLift(s, byFriend) {
  if (!s || _gwild.lifted.has(s.key)) return false; if (_gwild.lifted.size > 200) _gwild.lifted.clear(); _gwild.lifted.set(s.key, performance.now()); const b = _gw.bugs && _gw.bugs.get(s.key);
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
function _gwb4Scare(b, d) {
  const moving = _gw.moving, creep = _gw.sneak || !!_gw.netting, dx = b.x - _gw.px, dy = (b.y - _gw.py) * .8, noise = moving ? (creep ? .3 : (_gw.keys && _gw.keys.has('shift') ? 2.1 : 1.15)) : .1; let r = (1.1 + .42 * b.def.skit) * (.45 + noise) * (typeof gardenSetOn === 'function' && gardenSetOn('step') ? .67 : 1) * (typeof gardenFirstStep === 'function' && gardenFirstStep() === 'bug' ? .5 : 1), k = 1;
  const w = _gwb4Wind(); if (w && d > .1) { const s = Math.hypot(w[0], w[1]); if (s > .05) k *= 1 + .55 * Math.min(1, s) * (dx * w[0] + dy * w[1]) / (d * s); }   // (your scent on the wind: worse when it blows from you to it)
  const L = _gwild.sun; if (L && L.len > .2 && d < L.len + .5 && dx * L.x + dy * L.z > .82 * d) k *= 1.6;   // (your shadow falls on it)
  if (b.at !== 'lamp' && L && L.lantern && !(typeof gardenSetOn === 'function' && gardenSetOn('lamp'))) k *= 1.25; if (b.at === 'lamp') r *= .8; if (b.orbit) r *= .8;
  return d < r ? (moving && !creep ? 2.6 : 1.1) * k * (.35 + b.def.skit * .2) * (1.25 - d / r) : 0;
}
function _gwb4Ok(b, x, y) { if (b.bark) return true; if (b.layer) return _gwFree(x, y); const g = gardenBugGround(Math.floor(x), Math.floor(y)); if (b.at === 'water') return b.fl.way === 'dart' || b.fl.way === 'dance' ? !!g : g === 'water'; return !!g && g !== 'water'; }
function _gwb4Goal(b, away) {
  if (b.bark) return away ? { x: b.x + (Math.random() - .5) * 5, y: b.y + 2 + Math.random() * 2 } : { x: b.bark[0] + (Math.random() - .5) * .16, y: b.y };
  const base = away ? b : b.anchor, a0 = Math.atan2((b.y - _gw.py) * .8, b.x - _gw.px), F = b.fl;
  for (let i = 0; i < 9; i++) { const a = away ? a0 + (Math.random() - .5) * (1 + i * .35) : Math.random() * 6.283, r = away ? (F.up || F.way === 'dash' ? 3.5 + Math.random() * 3 : 1.6 + Math.random()) : F.far * (.3 + Math.random() * .7), x = base.x + Math.cos(a) * r, y = base.y + Math.sin(a) * r / .8; if (x > 1 && y > 1 && x < GARDEN_WORLD.cols - 1 && y < GARDEN_WORLD.rows - 1 && _gwb4Ok(b, x, y)) return { x, y }; }
  return { x: b.x, y: b.y };
}
/** One bug, one frame. True while it moves. */
function gardenBugLive(b, dt) {
  const F = b.fl || (b.fl = GWILD_FLIGHT[b.def.shape] || (b.def.rest === 'crawl' ? _GWILD_CRAWL : GWILD_FLIGHT[b.def.rest === 'hover' ? 'bee' : 'butterfly'])), px = 42; if (b.nerve == null) { b.nerve = 0; b.hidden = !!b.cover && !_gwild.lifted.has(b.cover); b.sitUp = b.bark ? b.h || .6 : b.up || 0; b.lift = b.sitUp * px; b.ph = b.seed * 40; }
  if (b.hidden) return false; const d = Math.hypot(b.x - _gw.px, (b.y - _gw.py) * .8); if (d > 26) return false;
  // stalking: it hears you, freezes, and is off when it has had enough
  if (b.state !== 'flee') { const s = d < 6 ? _gwb4Scare(b, d) : 0; b.nerve = Math.max(0, Math.min(1.05, b.nerve + (s > .02 ? s * dt * (b.asleep ? .45 : 1) : -dt * .34))); if (b.nerve >= 1 && F.way !== 'creep') { const p = _gwb4Goal(b, true); b.state = 'flee'; b.fleeT = 2 + Math.random() * 1.5; b.x0 = b.x; b.y0 = b.y; b.tx = p.x; b.ty = p.y; b.bark = null; b.orbit = b.orbit && b.at === 'lamp' ? b.orbit : null; b.hop = 0; b.asleep = 0; } }
  const frozen = b.nerve > .5 && b.state === 'rest', fly = !!F.up; b.ph += dt; b.frozen = frozen;
  if (b.orbit && b.state !== 'flee') { const a = b.ph * (1.5 + b.seed) + b.seed * 6, r = .42 + .28 * Math.sin(b.ph * .9 + b.seed * 9), land = Math.sin(b.ph * .23 + b.seed * 20) > .45; if (land || frozen) { b.x += (b.orbit[0] - b.x) * Math.min(1, dt * 4); b.y += (b.orbit[1] - b.y) * Math.min(1, dt * 4); b.lift += (1.02 * px - b.lift) * Math.min(1, dt * 4); b.state = 'rest'; return false; } b.x = b.orbit[0] + Math.cos(a) * r; b.y = b.orbit[1] + .15 + Math.sin(a) * r * .8; b.lift = (1.15 + .22 * Math.sin(b.ph * 2.3 + b.seed * 5)) * px; b.state = 'fly'; return true; }
  if (b.state === 'rest') {
    b.lift += (b.sitUp * px - b.lift) * Math.min(1, dt * 7); if (frozen || b.asleep) return false; b.timer -= dt; if (_gw.netting && _gw.netting.actor === b) b.timer = Math.max(b.timer, .4);
    if (b.timer <= 0) { const p = _gwb4Goal(b, false); b.tx = p.x; b.ty = p.y; b.x0 = b.x; b.y0 = b.y; b.state = 'fly'; b.hop = 0; b.timer = 6; } return false;
  }
  const flee = b.state === 'flee', sp = F.go * (flee ? (fly ? 2.1 : F.way === 'creep' ? 1 : 1.9) : 1), dx = b.tx - b.x, dy = (b.ty - b.y) * .8, dist = Math.hypot(dx, dy); b.timer -= dt; if (flee) b.fleeT -= dt;
  if (dist < .07 || b.timer < -4) {
    if (flee && b.fleeT > 0) { const p = _gwb4Goal(b, true); b.tx = p.x; b.ty = p.y; b.x0 = b.x; b.y0 = b.y; b.hop = 0; b.timer = 4; if (dist < .07 && Math.hypot(p.x - b.x, p.y - b.y) < .1) b.fleeT = 0; return true; }
    if (flee) { b.anchor = { x: b.x, y: b.y }; b.sitUp = 0; b.nerve = .3; } b.state = 'rest'; b.timer = F.sit[0] + Math.random() * (F.sit[1] - F.sit[0]); return true;
  }
  const ux = dx / dist, uy = dy / dist; let side = 0, up = (F.up || 0) * (flee ? 1.7 : 1), v = sp;
  if (F.way === 'flutter') { side = Math.sin(b.ph * 5.1 + b.seed * 9) * (flee ? 1.6 : .75); up += Math.sin(b.ph * 7.3) * .16 + Math.sin(b.ph * 2.1) * .14; v *= .75 + .35 * Math.sin(b.ph * 3.7); } else if (F.way === 'hum') { side = Math.sin(b.ph * 9 + b.seed * 9) * .5; up += Math.sin(b.ph * 11) * .04; } else if (F.way === 'dart') { v *= Math.min(1, .25 + dist); } else if (F.way === 'dance') { up += Math.sin(b.ph * 4) * .3; }
  else if (F.way === 'hop') { const L = Math.max(.2, Math.hypot(b.tx - b.x0, (b.ty - b.y0) * .8)), u = Math.min(1, 1 - dist / L); b.lift = Math.sin(u * Math.PI) * F.up * Math.min(1, .35 + L * .4) * (flee ? 1.5 : 1) * px; } else if (F.way === 'dash') { v *= flee ? 1 : Math.sin(b.ph * 6 + b.seed * 6) > -.35 ? 1.2 : .05; side = Math.sin(b.ph * 4) * .2; } else if (F.way === 'skate') { v *= Math.max(.06, Math.sin(b.ph * 5)) * 1.7; } else if (F.way === 'creep') v *= .6 + .4 * Math.sin(b.ph * 3);
  const st = Math.min(dist, v * dt), nx = b.x + (ux * st - uy * side * dt), ny = b.y + (uy * st + ux * side * dt) / .8; if (!fly && F.way !== 'hop' && !_gwb4Ok(b, nx, ny)) { b.state = 'rest'; b.timer = .5 + Math.random(); return true; }
  b.x = nx; b.y = ny; if (F.way !== 'hop') { const near = !flee && dist < .7 ? dist / .7 : 1, w = fly ? up * near + b.sitUp * (1 - near) : b.bark ? b.sitUp : 0; b.lift += (w * px - b.lift) * Math.min(1, dt * (flee ? 6 : 4)); } if (Math.abs(dx) > .05) b.face = dx > 0 ? 1 : -1; return true;
}
