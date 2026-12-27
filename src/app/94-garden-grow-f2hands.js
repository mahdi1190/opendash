/* ============================================================
   FARMING WITH YOUR HANDS. Four tools on the ring do the field work, and they all feel the same: (Team GROW, Fleetwater 4.0)
     - the cell they will touch is marked on the ground: under the mouse when it is near you, else in front of your feet;
     - E (or Space) does it once; hold it and walk, and it goes on along the row; no cell on the way is missed;
     - press the mouse on the ground and pull along a row: you walk along it and do every cell.
   till    the hoe: turns grass into soil; on soil with nothing in it, it smooths it back over when you start on soil.
   seeds   the seed pouch: R opens it; one seed a cell, ground that is not hoed yet is hoed first. Compost is in the pouch too.
   can     three cells wide; plants drink, soil goes dark.
   shears  a sickle for what is ripe (three cells wide), a trim for what has grown wild.
   hands   where there is a weed or a ripe crop right in front of you: pull it, pick it, hold and walk for the whole row.

     gardenFarmTool()           'till' | 'seeds' | 'can' | 'shears' | 'hands' | '' (what the hands would do now)
     gardenFarmAim()            { x, y, cells, ok, words } the marked cell(s), drawn by src/vale3d/65g-grow-soil.js
     gardenFarmKey(ev, down)    E and Space, before the prompt hears them (94-garden-zz-7reach.js)
     gardenFarmPress / Drag / Release   the mouse on the ground (94-garden-native-runtime.js)
     gardenFarmPouch(open)      the seeds: what is good to sow now, by kind; gardenFarmSeed() the one chosen
     gardenFarmRows()           the prompt for the tool in your hand
   A stroke is seen by friends (gardenGrowDo) and in a friend's garden it is asked of their page (94-garden-grow-f1soil.js).
   ============================================================ */
const _gfh = { sim: null, aim: null, aimT: 0, key: '', down: 0, press: null, q: [], qSet: new Set(), busy: 0, last: null, ptr: null, seed: '', fxT: 0, said: new Map(), pouch: null, tab: 'now', mode: '', walk: 0, n: 0, stuck: 0 };
const GFARM = Object.freeze({
  reach: 2.7,
  till: Object.freeze({ ms: 330, words: 'Hoe', act: 'till' }), smooth: Object.freeze({ ms: 260, words: 'Smooth over', act: 'smooth' }), seeds: Object.freeze({ ms: 270, words: 'Sow', act: 'sowrow' }), feed: Object.freeze({ ms: 300, words: 'Spread compost', act: 'compost' }),
  can: Object.freeze({ ms: 340, words: 'Water', act: '' }), weed: Object.freeze({ ms: 330, words: 'Pull the weeds', act: 'weed' }), pick: Object.freeze({ ms: 300, words: 'Pick', act: '' }), reap: Object.freeze({ ms: 380, words: 'Cut', act: 'reap' }), trim: Object.freeze({ ms: 600, words: 'Trim', act: '' }),
});
function _gfhOn() { return typeof _gw !== 'undefined' && _gw.on && !_gw.boat && _gw.px < GARDEN_ROOM_X && !(typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()) && !(typeof gardenWorldCovered === 'function' && gardenWorldCovered()); }
function gardenFarmTool() {
  if (!_gfhOn() || !gardenB2On() || (typeof gardenB2Holding === 'function' && gardenB2Holding()) || (typeof _ga !== 'undefined' && _ga.carry)) return '';
  const t = gardenB2RingTool(); return t === 'till' || t === 'seeds' || t === 'can' || t === 'shears' || t === 'hands' ? t : '';
}
/* ---------- which cell ---------- */
function _gfhFacing() { const h = (typeof gartMoveFacingDeg === 'function' ? gartMoveFacingDeg() : 90) * Math.PI / 180; return [Math.cos(h), Math.sin(h)]; }
function _gfhCellAhead() {
  const [c, s] = _gfhFacing(), px = _gw.px, py = _gw.py; let x = Math.floor(px + c * .95), y = Math.floor(py + s * 1.05);
  if (x === Math.floor(px) && y === Math.floor(py)) { if (Math.abs(c) > Math.abs(s)) x += c > 0 ? 1 : -1; else y += s > 0 ? 1 : -1; }
  return [x, y];
}
/** The mouse's cell when it was moved lately and points at ground within reach (walking with the keys, your feet lead). */
function _gfhPointer() {
  const P = _gfh.ptr; if (!P || performance.now() - P.t > 6000 && !_gfh.press || _gw.keys && _gw.keys.size && !_gfh.press) return null;
  const c = _gdpCellOf({ clientX: P.x, clientY: P.y }); if (!c) return null;
  return Math.hypot(c.x + .5 - _gw.px, (c.y + .5 - _gw.py) * .8) <= GFARM.reach ? [c.x, c.y] : null;
}
function _gfhPlantAt(m, x, y) { const c = m.occ.get(x + ',' + y); return c && c.plant ? gardenPlantById(m, c.plant) : null; }
/** Three cells side by side, across the way you face (the can's rose, the sickle's swing). */
function _gfhWide(x, y) { const [c, s] = _gfhFacing(); return Math.abs(c) > Math.abs(s) ? [[x, y], [x, y - 1], [x, y + 1]] : [[x, y], [x - 1, y], [x + 1, y]]; }
/** What the tool in your hand would do on this cell: { do, cells, ok, why } (do: a key of GFARM). */
function _gfhPlan(t, x, y, m) {
  const S = gardenSoil(m), k = x + ',' + y, c = S.cells.get(k), p = _gfhPlantAt(m, x, y), mode = _gfh.mode;
  if (t === 'till') {
    if (c && !p && (mode === 'smooth' || !mode)) return { do: 'smooth', cells: [[x, y]], ok: true };
    if (c || mode === 'smooth') return { do: c ? 'smooth' : 'till', cells: [[x, y]], ok: false, why: p ? 'Something grows here' : 'Hoed already' };
    const why = gardenSoilWhy(m, x, y) || (p ? 'Something grows here' : ''); return { do: 'till', cells: [[x, y]], ok: !why, why };
  }
  if (t === 'seeds') {
    const id = gardenFarmSeed(); if (id === 'fertiliser') { const ok = !!c && c.rich < GSOIL.richMax; return { do: 'feed', cells: [[x, y]], ok, why: !c ? 'Hoe it first: compost goes on soil' : 'As rich as it gets' }; }
    const def = gardenPlant(id); if (!def) return { do: 'seeds', cells: [[x, y]], ok: false, why: 'Press R and choose a seed' };
    const fp = def.fp || 1, cells = []; for (let dy = 0; dy < fp; dy++) for (let dx = 0; dx < fp; dx++) cells.push([x + dx, y + dy]);
    if (cells.some(([a, b]) => { const o = m.occ.get(a + ',' + b); return o && o.plant; })) return { do: 'seeds', cells, ok: false, why: 'Something grows here' };
    let why = _gdPlaceOk(m, def, x, y, 'plant'); if (why && def.cat !== 'water') { why = ''; for (const [a, b] of cells) if (!S.cells.get(a + ',' + b)) why = why || gardenSoilWhy(m, a, b); }
    if (!why && gardenHas('seed:' + id) < 1) why = 'No ' + def.name.toLowerCase() + ' seeds left';
    return { do: 'seeds', cells, ok: !why, why, id };
  }
  if (t === 'can') { const cells = _gfhWide(x, y).filter(([a, b]) => S.cells.has(a + ',' + b) || _gfhPlantAt(m, a, b)); return cells.length ? { do: 'can', cells, ok: true, fresh: cells.some(([a, b]) => { const q = S.cells.get(a + ',' + b), pl = _gfhPlantAt(m, a, b); return q ? q.wet < 2 : pl && pl.thirsty; }) } : { do: 'can', cells: [[x, y]], ok: false, why: 'Nothing here is thirsty' }; }
  const may = (q) => q && q.ripe && q.def.yield && !q.pend;
  if (t === 'shears') { const w = _gfhWide(x, y).filter(([a, b]) => { const q = _gfhPlantAt(m, a, b); return may(q) && q.def.cat !== 'tree'; }); if (w.length) return { do: 'reap', cells: w, ok: true }; if (p && p.overgrown) return { do: 'trim', cells: [[x, y]], ok: true }; return { do: 'reap', cells: [[x, y]], ok: false, why: p ? (p.nextIn ? 'Not ripe yet: about ' + _gdHoursLabel(p.nextIn) : 'It looks fine as it is') : 'Nothing to cut here' }; }
  if (c && c.weeds) return { do: 'weed', cells: [[x, y]], ok: true };
  if (may(p)) return { do: 'pick', cells: [[x, y]], ok: true };
  return null;
}
function gardenFarmAim() { return _gfh.aim; }
/** Once in a while (and at once when the cell changes): where the tool points, and whether it can work there. */
function _gfhAimNow(force) {
  const now = performance.now(); if (!force && now - _gfh.aimT < 70) return _gfh.aim; _gfh.aimT = now;
  const t = gardenFarmTool(); if (!t) { _gfh.aim = null; return null; }
  let m = null; try { m = gardenHere(); } catch (e) { return null; } if (!m || m.worldPending) return _gfh.aim = null;
  const at = _gfhPointer() || _gfhCellAhead(), P = _gfhPlan(t, at[0], at[1], m);
  _gfh.aim = P ? Object.assign({ x: at[0], y: at[1], tool: t }, P) : null; return _gfh.aim;
}

/* ---------- a stroke ---------- */
function _gfhSay(key, text) { const now = performance.now(); if (now - (_gfh.said.get(key) || -1e9) < 9000) return; _gfh.said.set(key, now); const p = _ghProject(_gw.px, _gw.py - 1.5), r = _gw.box && _gw.box.getBoundingClientRect(); try { gameDeny(null, { at: p && r ? { x: r.left + p.x, y: r.top + p.y } : null, silent: true, say: String(text).replace(/\.?$/, '.') }); } catch (e) { /* quiet */ } }
function _gfhShow(kind, x, y, id) { const now = performance.now(), quiet = now - _gfh.fxT < 550; if (!quiet) _gfh.fxT = now; gardenGrowDo(kind, 300, { x, y, id: id || '', quiet }); }
/** Do plan P (from _gfhPlan) now. -> true when something changed. */
function _gfhStroke(P, m) {
  const G = GFARM[P.do], [x, y] = P.cells[0]; if (!P.ok) { if (P.why) _gfhSay(P.do + P.why, P.why); return false; }
  _gfh.busy = performance.now() + G.ms; _gfh.n++;
  if (P.do === 'till' || P.do === 'smooth' || P.do === 'weed' || P.do === 'feed') {
    const r = gardenSoilWork(P.do, P.cells, { m }); if (!r.n) { if (r.why) _gfhSay(P.do + r.why, r.why); return false; }
    _gfhShow(G.act, x, y); gardenSfx(P.do === 'weed' ? 'pull' : P.do === 'feed' ? 'sow' : 'hoe'); _gfhFound(r.found, x, y); return true;
  }
  if (P.do === 'seeds') {
    const S = gardenSoil(m), bare = gardenPlant(P.id).cat === 'water' ? [] : P.cells.filter(([a, b]) => !S.cells.has(a + ',' + b)); if (bare.length) { const w = gardenSoilWork('till', bare, { m }); if (!w.n) { _gfhSay('till', w.why || 'Not here'); return false; } _gfhFound(w.found, x, y); }
    const r = gardenPlantAt(P.id, x, y, { quiet: true }); if (!r || r.ok === false) { _gfhSay('sow', (r && r.msg) || 'Not here'); return false; }
    _gfhShow(G.act, x, y, P.id); gardenSfx('sow'); _gfhSoilWord(gardenPlant(P.id), x, y); return true;
  }
  if (P.do === 'can') { const r = gardenSoilWork('water', P.cells, { m }); if (!r.n && !r.plants) return false; _gdEmit('water', { cells: P.cells.map(c => [c[0], c[1], 1]), n: P.cells.length }); if (m.visit) for (const [a, b] of P.cells) { const p = _gfhPlantAt(m, a, b); if (p && p.thirsty && !gardenSoilAt(a, b, m)) gardenWater(p.uid, { quiet: true }); } gardenSfx('water'); return true; }
  // picking: each plant its own handful, one after the other
  let got = 0; const seen = new Set(); if (P.do === 'reap') _gfhShow(G.act, x, y); for (const [a, b] of P.cells) { const p = _gfhPlantAt(gardenHere(), a, b); if (!p || seen.has(p.uid)) continue; seen.add(p.uid); const r = P.do === 'trim' ? gardenPrune(p.uid) : gardenHarvest(p.uid); if (r && r.ok !== false) got++; else if (r && r.msg) _gfhSay('pick', r.msg); }
  if (got) gardenSfx(P.do === 'reap' ? 'reap' : 'pull'); return got > 0;
}

function _gfhFound(list, x, y) { for (const it of list || []) { const n = it === 'fertiliser' ? 'a handful of compost' : it === 'mat:stone' ? 'a good stone' : typeof gardenB2Name === 'function' ? gardenB2Name(it).toLowerCase() : 'something'; try { document.dispatchEvent(new CustomEvent('opendash:grow', { detail: { do: 'found', x, y, id: it, me: true } })); } catch (e) { /* old browser */ } gardenToast(`In the ground: ${n}`, { icon: 'sparkles' }); gardenSfx('plop'); } }
/** The first time a kind goes into ground it loves, or does not: one line, once a day each. */
function _gfhSoilWord(def, x, y) { const s = gardenSoilSuits(def, x, y); if (!s) return; const k = def.id + s, d = _gdToday(); if (_gfh.said.get('w' + k) === d) return; _gfh.said.set('w' + k, d); const w = GSOIL_KINDS[gardenSoilKind(x, y)]; gardenToast(s > 0 ? `${def.name} loves ${w}: it grows faster here` : `${def.name} will be slow in ${w}`, { icon: s > 0 ? 'sprout' : 'info' }); }

/* ---------- holding on, along a row ---------- */
function _gfhLine(a, b) { const out = [], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 1; i <= n; i++) out.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)]); return out; }
function _gfhPush(x, y) { const k = x + ',' + y; if (_gfh.qSet.has(k)) return; _gfh.qSet.add(k); _gfh.q.push([x, y]); }
function _gfhStop() { _gfh.down = 0; _gfh.press = null; _gfh.q.length = 0; _gfh.qSet.clear(); _gfh.mode = ''; _gfh.last = null; _gfh.stuck = 0; }
/** The first cell decides what a pull with the hoe does: grass is hoed, soil is smoothed over. */
function _gfhBegin(x, y, t) { _gfh.q.length = 0; _gfh.qSet.clear(); _gfh.mode = ''; _gfh.last = [x, y]; _gfh.n = 0; _gfh.stuck = 0; if (t === 'till') { const P = _gfhPlan(t, x, y, gardenHere()); _gfh.mode = P && P.do; } _gfhPush(x, y); }
function _gfhTick() {
  const now = performance.now(), t = gardenFarmTool(); if (!t) { if (_gfh.down || _gfh.press) _gfhStop(); _gfh.aim = null; return; }
  const A = _gfhAimNow(); const on = _gfh.down || _gfh.press; if (!on && !_gfh.q.length) return;
  if (_gfh.down && A) { const at = [A.x, A.y]; if (!_gfh.last) _gfhBegin(at[0], at[1], t); else if (at[0] !== _gfh.last[0] || at[1] !== _gfh.last[1]) { for (const c of _gfhLine(_gfh.last, at)) _gfhPush(c[0], c[1]); _gfh.last = at; } }
  if (now < _gfh.busy) return; if (!_gfh.q.length) { if (!on) _gfhStop(); return; }
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  while (_gfh.q.length) {
    const [x, y] = _gfh.q[0], P = _gfhPlan(t, x, y, m);
    if (!P || (!P.ok && _gfh.n > 0) || (P.do === 'can' && !P.fresh && _gfh.n > 0)) { _gfh.q.shift(); continue; }   // (nothing to do on this one: on to the next, with no word about it)
    const d = Math.hypot(x + .5 - _gw.px, (y + .5 - _gw.py) * .8);
    if (d > GFARM.reach) { if (!_gfh.press && !_gfh.walk) { _gfh.q.shift(); continue; } if (now - _gfh.walk > 420) { _gfh.walk = now; if (++_gfh.stuck > 12 || !gardenWalkToPoint({ x: x + .5, y: y + .5 }, null, { radius: 3 })) { _gfh.q.shift(); _gfh.stuck = 0; } } return; }
    _gfh.stuck = 0; _gfh.q.shift(); const quick = _gfh.q.length > 2; if (_gfhStroke(P, m) && quick) _gfh.busy = now + GFARM[P.do].ms * .55; _gfh.aimT = 0; return;
  }
}
/** E and Space. True: taken (the prompt and the ring of choices do not hear it). */
function gardenFarmKey(ev, down) {
  const k = ev.key; if (k !== 'e' && k !== 'E' && k !== ' ') return false;
  if (!down) { if (!_gfh.down) return false; _gfh.down = 0; _gfh.last = null; ev.preventDefault(); return true; }
  if (_gfh.down) { ev.preventDefault(); return true; } if (ev.repeat || k === ' ' && _gw.moving) return false;
  const t = gardenFarmTool(); if (!t || (typeof _wd !== 'undefined' && _wd.talk) || (typeof _gwFishBusy === 'function' && _gwFishBusy())) return false;
  const A = _gfhAimNow(true); if (!A) return false; const near = typeof _ga !== 'undefined' && _ga.near;
  if (near && near.act !== 'farm' && (t === 'hands' || !A.ok)) return false;   // (a person, a door, a bench comes first when the tool has nothing to do here)
  ev.preventDefault(); if (typeof gartActBusy === 'function' && gartActBusy() && typeof gartActStop === 'function') gartActStop();
  _gfh.down = performance.now(); _gfhBegin(A.x, A.y, t); _gfh.busy = 0; _gfhTick(); return true;
}
/** The mouse goes down on the ground at `cell`. True: this is field work, not walking. */
function gardenFarmPress(ev, cell, it) {
  const t = gardenFarmTool(); if (!t || t === 'hands' || !cell) return false; if (it && it.kind && it.kind !== 'plant' && it.kind !== 'ground') return false;
  let m = null; try { m = gardenHere(); } catch (e) { return false; } const P = _gfhPlan(t, cell.x, cell.y, m), d = Math.hypot(cell.x + .5 - _gw.px, (cell.y + .5 - _gw.py) * .8);
  if (!P || !P.ok) { if (d <= GFARM.reach && P && P.why) { _gfhSay(P.do + P.why, P.why); return true; } return false; }   // (somewhere the tool can do nothing: you walk there, as always)
  _gfh.press = { x: ev.clientX, y: ev.clientY }; _gfh.ptr = { x: ev.clientX, y: ev.clientY, t: performance.now() }; _gfhBegin(cell.x, cell.y, t); _gfh.walk = 0; _gfh.busy = 0; _gfhTick(); return true;
}
function gardenFarmDrag(ev) { if (!_gfh.press) return false; const c = _gdpCellOf(ev); if (c && _gfh.last && (c.x !== _gfh.last[0] || c.y !== _gfh.last[1])) { for (const q of _gfhLine(_gfh.last, [c.x, c.y])) if (_gfh.q.length < 60) _gfhPush(q[0], q[1]); _gfh.last = [c.x, c.y]; } return true; }
function gardenFarmRelease() { if (!_gfh.press) return false; _gfh.press = null; _gfh.last = null; if (!_gfh.walk) _gfh.walk = 1; return true; }   // (what is still in the row is finished: you walk along it)

/* ---------- the prompt ---------- */
function gardenFarmRows() {
  const t = gardenFarmTool(), A = t ? _gfhAimNow() : null; if (!A || (t !== 'hands' && !A.ok && !A.why)) return []; if (!A.ok) return [];
  const G = GFARM[A.do], p = A.do === 'seeds' ? gardenPlant(A.id) : null, words = p ? `Sow ${p.name.toLowerCase()}` : G.words;
  return [{ key: 'farm:' + words, act: 'farm', run: () => { _gfhBegin(A.x, A.y, t); _gfh.busy = 0; _gfhTick(); }, words, name: '', x: _gw.px, y: _gw.py + .01, src: 'farm', pri: t === 'hands' ? .2 : 1.2, promptY: _gw.py - 1.9 }];
}

/* ---------- the seed pouch ---------- */
const GFARM_TABS = Object.freeze([['now', 'Good now'], ['veg', 'Vegetables'], ['field', 'Field and vine'], ['flower', 'Flowers'], ['fruit', 'Fruit and herbs'], ['tree', 'Trees'], ['other', 'Pond and glass']]);
const GFARM_FIELD = Object.freeze(['wheat', 'barley', 'hops', 'rice', 'flax', 'grapevine', 'corn', 'sunflower', 'pumpkin', 'potato', 'lavender', 'mushroom']);
function gardenFarmSeed() { if (!_gfh.seed) { const s = _gdG().prefs.farmSeed; _gfh.seed = s === 'fertiliser' || (s && gardenPlant(s)) ? s : 'carrot'; if (_gfh.seed !== 'fertiliser' && !gardenPlant(_gfh.seed)) _gfh.seed = GARDEN_PLANTS[0].id; } return _gfh.seed; }
function _gfhList(tab) {
  const m = gardenModel(), have = GARDEN_PLANTS.filter(p => p.special !== 'heart' && gardenHas('seed:' + p.id) > 0), g = GARDEN_GROW, h = (p) => (g[p.grow] || g.medium)[3];
  const f = { now: p => p.cat !== 'tree' && p.cat !== 'water' && gardenInSeason(p, m.season) && h(p) <= 64, veg: p => p.cat === 'veg', field: p => GFARM_FIELD.includes(p.id), flower: p => p.cat === 'flower' || p.cat === 'wild', fruit: p => p.cat === 'fruit' || p.cat === 'herb', tree: p => p.cat === 'tree', other: p => p.cat === 'water' || p.cat === 'exotic' || p.cat === 'succulent' }[tab];
  const r = have.filter(f); if (tab === 'now') r.sort((a, b) => (b.yield ? 1 : 0) - (a.yield ? 1 : 0) || h(a) - h(b)); return r;
}
function gardenFarmPouch(open) {
  const box = _ghBox(); if (!box) return false; const was = _gfh.pouch; if (was) { was.remove(); _gfh.pouch = null; if (open !== true) return true; } if (open === false) return true;
  const el = document.createElement('div'); el.className = 'gfarm-pouch gu-panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Seed pouch');
  const paint = () => {
    const cur = gardenFarmSeed(), L = _gfhList(_gfh.tab), m = gardenModel();
    el.innerHTML = `<div class="gfarm-tabs" role="tablist">${GFARM_TABS.map(([id, n]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === _gfh.tab}">${esc(n)}</button>`).join('')}</div><div class="gfarm-grid"><button type="button" data-seed="fertiliser" class="gfarm-seed" aria-pressed="${cur === 'fertiliser'}">${gardenB2Svg('fertiliser', 38)}<span>Compost</span></button>${L.map(p => `<button type="button" class="gfarm-seed" data-seed="${escAttr(p.id)}" aria-pressed="${cur === p.id}" data-tip="${escAttr(_gfhTip(p, m))}">${gardenIconSvg(p.id, { kind: 'plant', stage: 4, px: 40 })}<span>${esc(p.name)}</span></button>`).join('')}</div><p class="gfarm-say">${esc(cur === 'fertiliser' ? 'Compost on soil gives bigger harvests.' : _gfhTip(gardenPlant(cur), m))}</p>`;
  };
  paint(); el.addEventListener('pointerdown', ev => ev.stopPropagation()); el.addEventListener('wheel', ev => ev.stopPropagation(), { passive: true });
  el.addEventListener('click', ev => { ev.stopPropagation(); const t = ev.target.closest('[data-tab]'); if (t) { _gfh.tab = t.dataset.tab; paint(); return; } const s = ev.target.closest('[data-seed]'); if (s) { gardenFarmPick(s.dataset.seed); gardenFarmPouch(false); } });
  box.appendChild(el); _gfh.pouch = el; try { gardenSfx('open'); } catch (e) { /* quiet */ } return true;
}
function _gfhTip(p, m) { if (!p) return ''; const h = GARDEN_GROW[p.grow || 'medium'][3] / (gardenPlantSpeed(p.id, null).sp || 1) / (gardenInSeason(p, m.season) ? 1.3 : .8), L = gardenSoilLikes(p); return `${p.name}: ${h < 1 ? 'about ' + Math.max(5, Math.round(h * 12) * 5) + ' minutes' : 'about ' + (h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days')}${gardenInSeason(p, m.season) ? '' : ', slower out of season'}${L ? '. Loves ' + GSOIL_KINDS[L] : ''}.`; }
function gardenFarmPick(id) { _gfh.seed = id; const g = _gdG(); g.prefs.farmSeed = id; _gdSaveQuiet(); if (gardenB2RingTool() !== 'seeds') gardenB2PickTool('seeds'); _gfh.aimT = 0; _gb2RingPaint(); try { gardenSfx('tab'); } catch (e) { /* quiet */ } }
/** R with the pouch in your hand opens it; Esc shuts it. */
function gardenFarmR(k) { if (k === 'Escape') { if (!_gfh.pouch) return false; gardenFarmPouch(false); return true; } if (gardenFarmTool() !== 'seeds') return false; gardenFarmPouch(); return true; }
/** What the ring shows beside the tools: the seed in your pouch. */
function gardenFarmSlot() { let t = ''; try { t = gardenB2RingTool(); } catch (e) { return null; } if (t !== 'seeds' || (typeof gardenB2Holding === 'function' && gardenB2Holding())) return null; const id = gardenFarmSeed(), f = id === 'fertiliser'; return { key: 'farm:' + id, name: f ? 'Compost' : gardenPlant(id).name, svg: f ? gardenB2Svg('fertiliser', 34) : gardenIconSvg(id, { kind: 'plant', stage: 4, px: 36 }) }; }

/* ---------- while the garden is open (called once a second by gardenTick, and by the 3D frame) ---------- */
function gardenFarmFrame() { if (typeof _gw === 'undefined' || !_gw.on) return; try { _gfhTick(); if (_gfh.pouch && gardenFarmTool() !== 'seeds') gardenFarmPouch(false); } catch (e) { if (!_gfh.err) { _gfh.err = true; console.error('[garden farm]', e); } } }
if (typeof document !== 'undefined') { document.addEventListener('pointermove', (ev) => { if (ev.target && ev.target.tagName === 'CANVAS') _gfh.ptr = { x: ev.clientX, y: ev.clientY, t: performance.now() }; else if (!_gfh.press) _gfh.ptr = null; }, { passive: true }); window.addEventListener('blur', _gfhStop); }
/* the sounds of the work (94-garden-0sound.js draws them; these are ours) */
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  hoe: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'lowpass', f: _gsJ(R, 900, .2), f2: 300, q: .8, a: .004, d: .13, peak: .24 }); _gsTone(c, o, t, { type: 'triangle', f: _gsJ(R, 120, .12), f2: 62, d: .1, a: .003, peak: .16 }); for (let i = 0; i < 4; i++) _gsHiss(c, o, t + .09 + i * .028 + R() * .02, { f: _gsJ(R, 2400, .3), q: 2, d: .02, peak: .035 }); },
  sow: (c, o, t, R) => { for (let i = 0; i < 6; i++) _gsHiss(c, o, t + i * .022 + R() * .015, { type: 'highpass', f: _gsJ(R, 3600, .25), q: .8, d: .018, peak: .045 }); _gsHiss(c, o, t + .16, { type: 'lowpass', f: 520, q: .7, a: .02, d: .12, peak: .11 }); },
  pull: (c, o, t, R) => { _gsHiss(c, o, t, { f: 700, f2: 2300, q: 1.1, a: .03, d: .1, peak: .12 }); _gsTone(c, o, t + .1, { f: _gsJ(R, 190, .1), f2: _gsJ(R, 520, .1), a: .004, d: .07, peak: .17 }); _gsHiss(c, o, t + .12, { type: 'lowpass', f: 700, q: .7, d: .12, peak: .1 }); },
  reap: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'highpass', f: 2200, f2: 5200, q: .9, a: .05, d: .15, peak: .11 }); for (let i = 0; i < 7; i++) _gsHiss(c, o, t + .06 + i * .02 + R() * .012, { f: _gsJ(R, 3000, .3), q: 1.6, d: .03, peak: .05 }); },
});
