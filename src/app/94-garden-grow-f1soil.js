/* ============================================================
   THE SOIL. Ground you hoe is yours to grow in: it is dry or wet, clean or weedy, thin or rich, and it says so by its look.
   (Team GROW, Fleetwater 4.0. The hands that work it: 94-garden-grow-f2hands.js. How it looks: src/vale3d/65g-grow-soil.js.)

     gardenSoil(m)                 every tilled cell of the garden you stand in: { cells: Map 'x,y' -> { x, y, wet 0-2, weeds 0-2, rich 0-3 }, rev }
     gardenSoilAt(x, y, m)         that cell, or null
     gardenSoilTilled(x, y)        is it tilled (gardenCellOk asks: a seed grows in tilled ground wherever it is)
     gardenSoilWhy(m, x, y)        '' when it can be hoed, else why not, in a few words
     gardenSoilWork(kind, cells)   till | smooth | water | weed | feed on some cells [[x, y]..], yours or your friend's -> { n, found, plants }
     gardenSoilKind(x, y)          loam | delta | sand | slope | alpine | woodland, from the ground itself; gardenSoilSuits(def, x, y) 1 likes it, -1 does not, 0
     gardenSoilHarvest(m, p)       what good ground adds to a harvest; gardenSoilWire(m) / gardenSoilRows(raw) the soil in a friend's copy (gw.fm)
     gardenSoilHostIntent(ev, put, m)   a friend's hoe, can, compost or weeding, done here by the same rules

   SAVED in garden.wd, one entry for each block of 8 x 8 cells ('fs.<bx>.<by>'), so two devices only meet where both worked: { cell index: [tilled,
   watered, fed, cleared, rich] } in minutes. Everything else follows from the clock, the rain and the place, the same on every screen.
   CALM: nothing dies, nothing is taken. Weeds only keep the ground from giving its extra; dry ground only waits.
   ============================================================ */
const GSOIL = Object.freeze({ wetH: 5, dampH: 14, weed1: 16, weedMore: 26, fade: 3 * 1440, richMax: 3, perCompost: 5, findsPerDay: 8, wireMax: 160 });
const _gso = { rev: 1, key: '', memo: null, over: new Map(), snap: null };
function _gsoMin() { return Math.floor(_gdNow() / 60000); }
function _gsoKey(x, y) { return 'fs.' + (x >> 3) + '.' + (y >> 3); }
function _gsoIdx(x, y) { return (y & 7) * 8 + (x & 7); }
function _gsoRec(W, x, y) { const b = W[_gsoKey(x, y)], r = b && typeof b === 'object' ? b[_gsoIdx(x, y)] : null; return Array.isArray(r) ? r : null; }
/** One cell as it is now. rain: the last rain in minutes. grown: something tall shades it. */
function _gsoCell(x, y, r, now, rain, cold) {
  const wetAt = Math.max(r[1] || 0, rain || 0), mine = typeof gardenSetOn === 'function', dry = (now - wetAt) / 60 / (mine && gardenSetOn('wet') ? 1.5 : 1), wet = !wetAt ? 0 : dry < GSOIL.wetH ? 2 : dry < GSOIL.dampH ? 1 : 0;
  const seed = gardenHash('soil|' + x + '|' + y + '|' + (r[3] || r[0])) % 1000 / 1000, since = (now - (r[3] || r[0])) / 60 / (cold ? 3 : 1) / (mine && gardenSetOn('weeds') ? 2 : 1), first = GSOIL.weed1 + seed * 40;
  const rich = Math.max(0, Math.min(GSOIL.richMax, (r[4] || 0) - Math.floor(Math.max(0, now - (r[2] || now)) / GSOIL.fade)));
  return { x, y, wet, weeds: since > first + GSOIL.weedMore ? 2 : since > first ? 1 : 0, rich };
}
function gardenSoil(mArg) {
  const m = mArg || gardenHere(), visit = !!m.visit, now = _gsoMin();
  for (const [k, o] of _gso.over) if (!visit || !o.G.on) { _gso.over.delete(k); _gso.key = ''; }
  const src = visit ? (m.visit.snap && m.visit.snap.gw && m.visit.snap.gw.fm) || null : _gdG().wd, rain = m.rain && m.rain.now ? now : m.rain && m.rain.last ? Math.floor(m.rain.last / 60000) : 0;
  const key = (visit ? 'v' : 'o' + _gso.rev) + '|' + Math.floor(now / 10) + '|' + (rain && now - rain < GSOIL.dampH * 60 ? Math.floor(rain / 10) : 0) + '|' + m.season + '|' + _gso.over.size;
  if (_gso.memo && _gso.key === key && _gso.snap === src) return _gso.memo;
  const cells = new Map(), cold = m.season === 'winter';
  if (visit) for (const c of gardenSoilRows(src)) cells.set(c.x + ',' + c.y, c);
  else for (const k in src) {
    if (k.charCodeAt(0) !== 102 || !k.startsWith('fs.') || !src[k] || typeof src[k] !== 'object') continue;
    const q = k.split('.'), bx = +q[1] * 8, by = +q[2] * 8; if (!Number.isInteger(bx) || !Number.isInteger(by)) continue;
    for (const i in src[k]) { const r = src[k][i], n = +i; if (Array.isArray(r) && n >= 0 && n < 64) { const x = bx + (n & 7), y = by + (n >> 3); cells.set(x + ',' + y, _gsoCell(x, y, r, now, rain, cold)); } }
  }
  // what you just did in a friend's garden shows at once, until their page has spoken (gardenGuess, 94-garden-live-2visit.js)
  if (_gso.over.size) { for (const [k, o] of _gso.over) { if (o.c) cells.set(k, Object.assign({}, cells.get(k) || o.c, o.c)); else cells.delete(k); } }
  _gso.key = key; _gso.snap = src; _gso.memo = { cells, rev: (_gso.memo ? _gso.memo.rev : 0) + 1 };
  return _gso.memo;
}
function gardenSoilAt(x, y, m) { return gardenSoil(m).cells.get(Math.floor(x) + ',' + Math.floor(y)) || null; }
function gardenSoilTilled(x, y) { try { if (!(typeof gardenVisitOn === 'function' && gardenVisitOn())) return !!_gsoRec(_gdG().wd, x, y); return !!gardenSoilAt(x, y); } catch (e) { return false; } }
/** Can this cell be hoed? */
function gardenSoilWhy(m, x, y) {
  const W = GARDEN_WORLD; if (x < 0 || y < 0 || x >= W.cols || y >= W.rows || x >= GARDEN_ROOM_X) return 'Not here';
  const c = gardenIslandBaseCell(x, y); if (!c || !c.land || gardenIsWater(x, y)) return 'That is water';
  if (c.route || (typeof gardenLandPathAt === 'function' && gardenLandPathAt(x, y)) || (typeof _plStoneAt === 'function' && _plStoneAt(x + .5, y + .5))) return 'People walk here: leave the path';
  if (c.reserved || c.solid || gardenPropAt(x, y)) return 'Something stands here';
  const why = typeof gardenFarmGround === 'function' ? gardenFarmGround(x, y) : ''; if (why) return why;   // (the 3D ground knows paving, steps and rock: src/vale3d/65g-grow-soil.js)
  const a = gardenAreaAt(x, y, m.level.level); if (a.startsWith('locked:') && !gardenAlphaAll()) return 'Buy this land first, then it is yours to dig';
  const o = m.occ.get(x + ',' + y); if (o && (o.decor || o.ground)) return 'Something is laid here';
  return '';
}
/** What kind of ground it is, read from the place itself. */
function gardenSoilKind(x, y) {
  const c = gardenIslandBaseCell(x, y); if (!c) return 'loam';
  if (c.beach) return 'sand';
  const H = typeof gardenFarmHeight === 'function' ? gardenFarmHeight : null, h = H ? H(x + .5, y + .5) : 1;
  if (h > 16) return 'alpine';
  let wet = 0; for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, -2]]) { const q = gardenIslandBaseCell(x + dx, y + dy); if (q && q.freshwater) wet++; if (q && q.beach) return 'sand'; }
  if (wet) return 'delta';
  if (H && Math.max(Math.abs(H(x + 1.5, y + .5) - H(x - .5, y + .5)) / 2, Math.abs(H(x + .5, y + 1.5) - H(x + .5, y - .5)) / 1.6) > .16) return 'slope';
  if (typeof gardenFarmShade === 'function' && gardenFarmShade(x, y)) return 'woodland';
  return 'loam';
}
const GSOIL_KINDS = Object.freeze({ loam: 'good loam', delta: 'wet black river soil', sand: 'light sandy soil', slope: 'a sunny slope', alpine: 'thin mountain soil', woodland: 'leafy woodland soil' });
const GSOIL_LIKES = Object.freeze({ grapevine: 'slope', lavender: 'slope', rosemary: 'slope', thyme: 'slope', sage: 'slope', olive: 'slope', fig: 'slope', rice: 'delta', watercress: 'delta', celery: 'delta', iris: 'delta', marshmallow: 'delta',
  carrot: 'sand', radish: 'sand', asparagus: 'sand', 'sea-holly': 'sand', edelweiss: 'alpine', gentian: 'alpine', arnica: 'alpine', bilberry: 'alpine', mushroom: 'woodland', bluebell: 'woodland', foxglove: 'woodland', fern: 'woodland', 'wild-garlic': 'woodland', raspberry: 'woodland', wheat: 'loam', barley: 'loam', hops: 'loam', flax: 'loam' });
function gardenSoilLikes(def) { if (!def) return ''; if (def.soil) return def.soil; return GSOIL_LIKES[def.id] || ''; }
function gardenSoilSuits(def, x, y) { const L = gardenSoilLikes(def), k = gardenSoilKind(x, y); if (L) return L === k ? 1 : L === 'loam' || k === 'loam' ? 0 : -1; return k === 'alpine' || (k === 'sand' && def.cat !== 'wild') ? -1 : 0; }

/* ---------- working it ---------- */
/** Do one thing to some cells. o.by: a friend is doing it here (host). -> { n: cells changed, done: [[x, y]..], found: [item..], plants } */
function gardenSoilWork(kind, list, o) {
  o = o || {}; const m = o.m || (o.by ? gardenModel() : gardenHere()), out = { n: 0, done: [], found: [], plants: 0, why: '' };
  if (m.worldPending) { out.why = 'The garden update needs to finish first'; return out; }
  if (m.visit) return _gsoVisit(kind, list, m, out);
  const g = _gdG(), W = g.wd, now = _gsoMin(), S = gardenSoil(m), put = new Map(); let loud = false, weeds = 0;
  const edit = (x, y) => { const k = _gsoKey(x, y); let b = put.get(k); if (!b) put.set(k, b = Object.assign({}, W[k] && typeof W[k] === 'object' ? W[k] : null)); return b; };
  for (const [x, y] of list) {
    const at = S.cells.get(x + ',' + y), rec = _gsoRec(W, x, y), oc = m.occ.get(x + ',' + y), i = _gsoIdx(x, y);
    if (kind === 'till') {
      if (rec) { out.why = out.why || 'Hoed already'; continue; } const why = gardenSoilWhy(m, x, y); if (why) { out.why = why; continue; }
      edit(x, y)[i] = [now, 0, 0, now, 0]; if (!o.by) { const f = _gsoTurnUp(g, m, x, y); if (f) { out.found.push(f); loud = true; } }
    } else if (kind === 'smooth') {
      if (!rec) continue; if (oc && oc.plant) { out.why = 'Something grows here'; continue; } delete edit(x, y)[i];
    } else if (kind === 'water') {
      const p = oc && oc.plant ? gardenPlantById(m, oc.plant) : null;
      if (p && p.def.thirst && p.def.special !== 'heart') { const pl = g.plants[p.uid]; if (pl && m.now - (Number(pl.w) || 0) > 60000) { pl.dh = Math.round(((Number(pl.dh) || 0) + p.dry) * 10) / 10; pl.w = m.now; (g.wl[m.today] = g.wl[m.today] || {})[p.uid] = 1; out.plants++; loud = loud || p.thirsty; } }
      if (rec) edit(x, y)[i] = [rec[0], now, rec[2] || 0, rec[3] || rec[0], rec[4] || 0]; else if (!p) continue;
    } else if (kind === 'weed') {
      if (!rec || !at || !at.weeds) continue; weeds += at.weeds; edit(x, y)[i] = [rec[0], rec[1] || 0, rec[2] || 0, now, rec[4] || 0];
    } else if (kind === 'feed') {
      if (!rec) { out.why = 'Hoe it first'; continue; } if (at && at.rich >= GSOIL.richMax) { out.why = 'As rich as it gets'; continue; } if (!o.by && gardenHas('fertiliser') < out.n + 1) { out.why = 'No compost left'; break; }
      edit(x, y)[i] = [rec[0], rec[1] || 0, now, rec[3] || rec[0], ((at && at.rich) || 0) + 1];
    } else continue;
    out.n++; out.done.push([x, y]);
  }
  if (!out.n && !out.plants) return out;
  for (const [k, b] of put) { if (Object.keys(b).length) W[k] = b; else W[k] = 0; }
  if (kind === 'feed' && !o.by) _gsoLed('fs.f', { i: { fertiliser: -out.n }, n: out.n });
  if (kind === 'weed' && !o.by) { const c = Number(g.seen['fs.weeds']) || 0, had = Math.floor(c / GSOIL.perCompost), got = Math.floor((c + weeds) / GSOIL.perCompost) - had; g.seen['fs.weeds'] = c + weeds; _gsoLed('fs.w', Object.assign({ x: weeds, n: 0 }, got ? { i: { fertiliser: got } } : {})); if (got) { out.found.push('fertiliser'); loud = true; } }
  _gso.rev++; void loud;
  if (o.mark) return out;   // (the host's own save follows)
  if (out.plants) _gdSave(); else _gdSaveQuiet();
  return out;
}
/** One ledger line a day for each kind of work: a hundred strokes are one row. */
function _gsoLed(k, add) { const g = _gdG(), key = k + '.' + _gdToday(), e = g.led[key] || (g.led[key] = { d: _gdToday(), k: 'fs', i: {}, x: 0, n: 0 }); e.i = e.i || {}; for (const [it, n] of Object.entries(add.i || {})) e.i[it] = (e.i[it] || 0) + n; e.x = Math.min(60, (e.x || 0) + (add.x || 0)); e.n = (e.n || 0) + (add.n || 0); if (add.c) e.c = (e.c || 0) + add.c; }
/** Turning ground over turns things up, now and then: the same cell gives the same thing on any screen, once a day. */
function _gsoTurnUp(g, m, x, y) {
  const r = gardenRand('turn|' + m.today + '|' + x + '|' + y)(), n = Number(g.seen['fs.t.' + m.today]) || 0; if (r > .11 || n >= GSOIL.findsPerDay) return '';
  const kind = gardenSoilKind(x, y), pool = kind === 'sand' ? ['sh:cockle', 'mat:stone'] : kind === 'delta' ? ['fertiliser', 'fertiliser', 'mat:stone'] : ['fertiliser', 'mat:stone', 'seed:*'];
  let it = pool[Math.floor(r / .11 * pool.length) % pool.length]; if (it === 'sh:cockle' && !(typeof gardenTideFindDef === 'function' && gardenTideFindDef('cockle'))) it = 'mat:stone';
  if (it === 'seed:*') { const ids = _gdSeedPool(p => p.rarity === 'common'); it = 'seed:' + ids[gardenHash('tu|' + x + '|' + y) % ids.length]; }
  for (const k of Object.keys(g.seen)) if (k.startsWith('fs.t.') && k !== 'fs.t.' + m.today) delete g.seen[k]; g.seen['fs.t.' + m.today] = n + 1; _gsoLed('fs.t', { i: { [it]: 1 }, x: 1 }); return it;
}
/** What good ground adds when you pick: { more, gold } (rich ground gives more and is a little less rich after; weeds keep it back). */
function gardenSoilHarvest(m, p, rnd) {
  const g = _gdG(), rec = _gsoRec(g.wd, p.x, p.y); if (!rec) return null; const c = gardenSoil(m).cells.get(p.x + ',' + p.y); if (!c || c.weeds >= 2) return { more: 0, gold: 0 };
  let more = 0; if (c.rich && rnd() < .3 + c.rich * .22) more = c.rich >= 3 ? 2 : 1; const good = gardenSoilSuits(p.def, p.x, p.y) > 0; if (good && rnd() < .4) more++;
  if (c.rich) { const k = _gsoKey(p.x, p.y), b = Object.assign({}, g.wd[k]); b[_gsoIdx(p.x, p.y)] = [rec[0], rec[1] || 0, _gsoMin(), rec[3] || rec[0], c.rich - 1]; g.wd[k] = b; _gso.rev++; }
  return { more, gold: c.rich * .04 + (good ? .04 : 0) };
}

/* ---------- a friend's garden, and what friends see of yours ---------- */
/** On a visit: the same strokes, asked of your friend's page five by five cells at a time; you see them at once. */
function _gsoVisit(kind, list, m, out) {
  const S = gardenSoil(m), snap = m.visit.snap; if (!m.visit.live || !snap || !snap.gw || (snap.gw.v || 1) < 4) { out.why = m.visit.live ? 'Their Freeflo needs an update before you can work the soil together' : 'Come when they are in, and work it together'; return out; }
  const blocks = new Map(), show = [];
  for (const [x, y] of list) {
    const k = x + ',' + y, c = S.cells.get(k), oc = m.occ.get(k); let next = null;
    if (kind === 'till') { if (c) { out.why = out.why || 'Hoed already'; continue; } const why = gardenSoilWhy(m, x, y); if (why) { out.why = why; continue; } next = { x, y, wet: 0, weeds: 0, rich: 0 }; }
    else if (kind === 'smooth') { if (!c || (oc && oc.plant)) continue; }
    else if (kind === 'water') { if (!c && !(oc && oc.plant)) continue; next = c ? { ...c, wet: 2 } : null; }
    else if (kind === 'weed') { if (!c || !c.weeds) continue; next = { ...c, weeds: 0 }; }
    else if (kind === 'feed') { if (!c || c.rich >= GSOIL.richMax) { out.why = c ? 'As rich as it gets' : 'Hoe it first'; continue; } if (gardenHas('fertiliser') < out.n + 1) { out.why = 'No compost left'; break; } next = { ...c, rich: c.rich + 1 }; }
    const bx = Math.floor(x / 5) * 5, by = Math.floor(y / 5) * 5, bk = bx + ',' + by; if (next || kind === 'smooth') show.push([k, bk, next]); blocks.set(bk, (blocks.get(bk) || 0) + 2 ** ((y - by) * 5 + x - bx)); out.n++; out.done.push([x, y]);
  }
  for (const [bk, bits] of blocks) { const [x, y] = bk.split(',').map(Number); let n = 0; for (let i = 0; i < 25; i++) if (Math.floor(bits / 2 ** i) % 2) n++; const r = _gdvDo('farm', { p: kind, x, y, item: 'c' + bits.toString(36) }, '', null); if (r && r.ok === false) { out.why = r.msg || 'Not just now'; out.n = 0; return out; } if (r) { const G = gardenGuess(r.i, 'gw'); for (const [k, b, c] of show) if (b === bk) _gso.over.set(k, { G, c }); } if (kind === 'feed') _gsoLed('fs.f', { i: { fertiliser: -n }, n: 0 }); }
  if (out.n) { _gso.key = ''; if (kind === 'feed') _gdSaveQuiet(); }
  return out;
}
const GSOIL_WORK = Object.freeze(['till', 'smooth', 'water', 'weed', 'feed']);
function gardenSoilHostIntent(ev, put, m) {
  const bits = parseInt(String(ev.item).slice(1), 36) || 0, cells = []; for (let i = 0; i < 25; i++) if (Math.floor(bits / 2 ** i) % 2) cells.push([ev.x + i % 5, ev.y + Math.floor(i / 5)]);
  if (!cells.length || !GSOIL_WORK.includes(ev.p)) return 'kind';
  const keys = new Set(cells.map(c => _gsoKey(c[0], c[1]))), rows = [...keys].map(k => ['wd', k]);
  if (ev.p === 'water') for (const [x, y] of cells) { const o = m.occ.get(x + ',' + y); if (o && o.plant) rows.push(['plants', o.plant]); }
  const mark = _gdMark(rows), r = gardenSoilWork(ev.p, cells, { by: ev.f, m, mark: true });
  if (!r.n && !r.plants) return r.why || 'gone';
  return put(mark, { noUndo: true, item: ev.p });
}
/** Your soil for a friend's copy: runs along a row, [x, y, one letter a cell]: wet + 3 weeds + 9 rich, in base 36. Nearest your plants first when there is more than fits. */
function gardenSoilWire(m) {
  const S = gardenSoil(m), byRow = new Map(); for (const c of S.cells.values()) { let r = byRow.get(c.y); if (!r) byRow.set(c.y, r = []); r.push(c); }
  const out = []; for (const [y, r] of byRow) { r.sort((a, b) => a.x - b.x); let run = null, last = -9; for (const c of r) { const s = (c.wet + 3 * c.weeds + 9 * c.rich).toString(36); if (run && c.x === last + 1 && run[2].length < 40) run[2] += s; else out.push(run = [c.x, y, s]); last = c.x; } }
  return out.sort((a, b) => b[2].length - a[2].length).slice(0, GSOIL.wireMax);
}
function gardenSoilRows(raw) {
  const out = []; if (!Array.isArray(raw)) return out;
  for (const r of raw) if (Array.isArray(r) && typeof r[2] === 'string') for (let i = 0; i < r[2].length; i++) { const n = parseInt(r[2][i], 36); if (n >= 0) out.push({ x: r[0] + i, y: r[1], wet: n % 3, weeds: Math.floor(n / 3) % 3, rich: Math.floor(n / 9) }); }
  return out;
}
/** What is written on a plant when it is sown: how fast it grows here (94-garden-build-0rules.js, 'plant'). x null: anywhere. */
function gardenPlantSpeed(id, x, y) {
  const def = gardenPlant(id); if (!def || def.special === 'heart') return {}; let k = gardenPaceSpeed(def);
  if (x != null) { try { const s = gardenSoilSuits(def, x, y); k *= s > 0 ? 1.35 : s < 0 ? .65 : 1; } catch (e) { /* plain ground */ } }
  k = Math.round(k * 100) / 100; return k === 1 ? {} : { sp: k };
}
