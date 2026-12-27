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
const _gfm = { sim: null, aim: null, aimT: 0, key: '', down: 0, press: null, q: [], qSet: new Set(), busy: 0, last: null, ptr: null, seed: '', fxT: 0, said: new Map(), pouch: null, tab: 'now', mode: '', walk: 0, n: 0, stuck: 0 };
const GFARM = Object.freeze({
  reach: 2.7,
  till: Object.freeze({ ms: 330, words: 'Hoe', act: 'till' }), smooth: Object.freeze({ ms: 260, words: 'Smooth over', act: 'smooth' }), seeds: Object.freeze({ ms: 270, words: 'Sow', act: 'sowrow' }), feed: Object.freeze({ ms: 300, words: 'Spread compost', act: 'compost' }),
  can: Object.freeze({ ms: 340, words: 'Water', act: '' }), weed: Object.freeze({ ms: 330, words: 'Pull the weeds', act: 'weed' }), pick: Object.freeze({ ms: 300, words: 'Pick', act: '' }), reap: Object.freeze({ ms: 380, words: 'Cut', act: 'reap' }), trim: Object.freeze({ ms: 600, words: 'Trim', act: '' }),
});
function _gfmOn() { return typeof _gw !== 'undefined' && _gw.on && !_gw.boat && _gw.px < GARDEN_ROOM_X && !(typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom()) && !(typeof gardenWorldCovered === 'function' && gardenWorldCovered()); }
function gardenFarmTool() {
  if (!_gfmOn() || !gardenB2On() || (typeof gardenB2Holding === 'function' && gardenB2Holding()) || (typeof _ga !== 'undefined' && _ga.carry)) return '';
  const t0 = gardenB2RingTool(), t = t0 === 'basket' ? 'hands' : t0; return t === 'till' || t === 'seeds' || t === 'can' || t === 'shears' || t === 'hands' ? t : '';
}
/* ---------- which cell ---------- */
function _gfmFacing() { const h = (typeof gartMoveFacingDeg === 'function' ? gartMoveFacingDeg() : 90) * Math.PI / 180; return [Math.cos(h), Math.sin(h)]; }
function _gfmCellAhead() {
  const [c, s] = _gfmFacing(), px = _gw.px, py = _gw.py; let x = Math.floor(px + c * .95), y = Math.floor(py + s * 1.05);
  if (x === Math.floor(px) && y === Math.floor(py)) { if (Math.abs(c) > Math.abs(s)) x += c > 0 ? 1 : -1; else y += s > 0 ? 1 : -1; }
  return [x, y];
}
/** The mouse's cell when it was moved lately and points at ground within reach (walking with the keys, your feet lead). */
function _gfmPointer() {
  const P = _gfm.ptr; if (!P || performance.now() - P.t > 6000 && !_gfm.press || _gw.keys && _gw.keys.size && !_gfm.press) return null;
  const c = _gdpCellOf({ clientX: P.x, clientY: P.y }); if (!c) return null;
  return Math.hypot(c.x + .5 - _gw.px, (c.y + .5 - _gw.py) * .8) <= GFARM.reach ? [c.x, c.y] : null;
}
function _gfmPlantAt(m, x, y) { const c = m.occ.get(x + ',' + y); return c && c.plant ? gardenPlantById(m, c.plant) : null; }
/** Three cells side by side, across the way you face (the can's rose, the sickle's swing). */
function _gfmWide(x, y) { const [c, s] = _gfmFacing(); return Math.abs(c) > Math.abs(s) ? [[x, y], [x, y - 1], [x, y + 1]] : [[x, y], [x - 1, y], [x + 1, y]]; }
/** What the tool in your hand would do on this cell: { do, cells, ok, why } (do: a key of GFARM). */
function _gfmPlan(t, x, y, m) {
  const S = gardenSoil(m), k = x + ',' + y, c = S.cells.get(k), p = _gfmPlantAt(m, x, y), mode = _gfm.mode;
  if (t === 'till') {
    if (c && !p && (mode === 'smooth' || !mode)) return { do: 'smooth', cells: [[x, y]], ok: true };
    if (c || mode === 'smooth') return { do: c ? 'smooth' : 'till', cells: [[x, y]], ok: false, why: p ? 'Something grows here' : 'Hoed already' };
    const why = gardenSoilWhy(m, x, y) || (p ? 'Something grows here' : ''); return { do: 'till', cells: [[x, y]], ok: !why, why };
  }
  if (t === 'seeds') {
    const id = gardenFarmSeed(); if (id === 'fertiliser') { const ok = !!c && c.rich < GSOIL.richMax; return { do: 'feed', cells: [[x, y]], ok, why: !c ? 'Hoe it first: compost goes on soil' : 'As rich as it gets' }; }
    const cut = _gfmCut(id), def = cut ? cut.def : gardenPlant(id); if (!def) return { do: 'seeds', cells: [[x, y]], ok: false, why: 'Press R and choose a seed' };
    const fp = def.fp || 1, cells = []; for (let dy = 0; dy < fp; dy++) for (let dx = 0; dx < fp; dx++) cells.push([x + dx, y + dy]);
    if (cells.some(([a, b]) => { const o = m.occ.get(a + ',' + b); return o && o.plant; })) return { do: 'seeds', cells, ok: false, why: 'Something grows here' };
    let why = _gdPlaceOk(m, def, x, y, 'plant'); if (why && def.cat !== 'water') { why = ''; for (const [a, b] of cells) if (!S.cells.get(a + ',' + b)) why = why || gardenSoilWhy(m, a, b); }
    if (!why && gardenHas(cut ? id : 'seed:' + id) < 1) why = cut ? 'No cutting of that left' : 'No ' + def.name.toLowerCase() + ' seeds left';
    return { do: 'seeds', cells, ok: !why, why, id };
  }
  if (t === 'can') { const cells = _gfmWide(x, y).filter(([a, b]) => S.cells.has(a + ',' + b) || _gfmPlantAt(m, a, b)); return cells.length ? { do: 'can', cells, ok: true, fresh: cells.some(([a, b]) => { const q = S.cells.get(a + ',' + b), pl = _gfmPlantAt(m, a, b); return q ? q.wet < 2 : pl && pl.thirsty; }) } : { do: 'can', cells: [[x, y]], ok: false, why: 'Nothing here is thirsty' }; }
  const may = (q) => q && q.ripe && q.def.yield && !q.pend;
  if (t === 'shears') { const w = _gfmWide(x, y).filter(([a, b]) => { const q = _gfmPlantAt(m, a, b); return may(q) && q.def.cat !== 'tree'; }); if (w.length) return { do: 'reap', cells: w, ok: true }; if (p && p.overgrown) return { do: 'trim', cells: [[x, y]], ok: true }; return { do: 'reap', cells: [[x, y]], ok: false, why: p ? (p.nextIn ? 'Not ripe yet: about ' + _gdHoursLabel(p.nextIn) : 'It looks fine as it is') : 'Nothing to cut here' }; }
  if (c && c.weeds) return { do: 'weed', cells: [[x, y]], ok: true };
  if (may(p)) return { do: 'pick', cells: [[x, y]], ok: true };
  return null;
}
function gardenFarmAim() { return _gfm.aim; }
/** Once in a while (and at once when the cell changes): where the tool points, and whether it can work there. */
function _gfmAimNow(force) {
  const now = performance.now(); if (!force && now - _gfm.aimT < 70) return _gfm.aim; _gfm.aimT = now;
  const t = gardenFarmTool(); if (!t) { _gfm.aim = null; return null; }
  let m = null; try { m = gardenHere(); } catch (e) { return null; } if (!m || m.worldPending) return _gfm.aim = null;
  let at = _gfmPointer() || _gfmCellAhead(), P = _gfmPlan(t, at[0], at[1], m);
  if (!P && t === 'hands') { const px = Math.floor(_gw.px), py = Math.floor(_gw.py); let bd = 1.7; for (let y = py - 1; y <= py + 1; y++) for (let x = px - 1; x <= px + 1; x++) { const d = Math.hypot(x + .5 - _gw.px, (y + .5 - _gw.py) * .8); if (d >= bd) continue; const q = _gfmPlan(t, x, y, m); if (q && q.ok) { bd = d; P = q; at = [x, y]; } } }   // (empty hands find the weed or the ripe thing beside you too)
  _gfm.aim = P ? Object.assign({ x: at[0], y: at[1], tool: t }, P) : null; return _gfm.aim;
}

/* ---------- a stroke ---------- */
function _gfmSay(key, text) { const now = performance.now(); if (now - (_gfm.said.get(key) || -1e9) < 9000) return; _gfm.said.set(key, now); const p = _ghProject(_gw.px, _gw.py - 1.5), r = _gw.box && _gw.box.getBoundingClientRect(); try { gameDeny(null, { at: p && r ? { x: r.left + p.x, y: r.top + p.y } : null, silent: true, say: String(text).replace(/\.?$/, '.') }); } catch (e) { /* quiet */ } }
function _gfmShow(kind, x, y, id) { const now = performance.now(), quiet = now - _gfm.fxT < 550; if (!quiet) _gfm.fxT = now; gardenGrowDo(kind, 300, { x, y, id: id || '', quiet }); }
/** Do plan P (from _gfmPlan) now. -> true when something changed. */
function _gfmStroke(P, m) {
  const G = GFARM[P.do], [x, y] = P.cells[0]; if (!P.ok) { if (P.why) _gfmSay(P.do + P.why, P.why); return false; }
  _gfm.busy = performance.now() + G.ms; _gfm.n++;
  if (P.do === 'till' || P.do === 'smooth' || P.do === 'weed' || P.do === 'feed') {
    const r = gardenSoilWork(P.do, P.cells, { m }); if (!r.n) { if (r.why) _gfmSay(P.do + r.why, r.why); return false; }
    _gfmShow(G.act, x, y); gardenSfx(P.do === 'weed' ? 'pull' : P.do === 'feed' ? 'sow' : 'hoe'); _gfmFound(r.found, x, y); return true;
  }
  if (P.do === 'seeds') {
    const S = gardenSoil(m), cut = _gfmCut(P.id), D = cut ? cut.def : gardenPlant(P.id), bare = D.cat === 'water' ? [] : P.cells.filter(([a, b]) => !S.cells.has(a + ',' + b)); if (bare.length) { const w = gardenSoilWork('till', bare, { m }); if (!w.n) { _gfmSay('till', w.why || 'Not here'); return false; } _gfmFound(w.found, x, y); }
    const r = cut ? gardenGrowPlantCut(P.id, x, y) : gardenPlantAt(P.id, x, y, { quiet: true }); if (!r || r.ok === false) { _gfmSay('sow', (r && r.msg) || 'Not here'); return false; }
    _gfmShow(G.act, x, y, D.id); gardenSfx('sow'); _gfmSoilWord(D, x, y); return true;
  }
  if (P.do === 'can') { const r = gardenSoilWork('water', P.cells, { m }); if (!r.n && !r.plants) return false; _gdEmit('water', { cells: P.cells.map(c => [c[0], c[1], 1]), n: P.cells.length, sweep: 1 }); if (m.visit) for (const [a, b] of P.cells) { const p = _gfmPlantAt(m, a, b); if (p && p.thirsty && !gardenSoilAt(a, b, m)) gardenWater(p.uid, { quiet: true }); } gardenSfx('water'); return true; }
  // picking: each plant its own handful, one after the other
  let got = 0; const seen = new Set(); if (P.do === 'reap') _gfmShow(G.act, x, y); for (const [a, b] of P.cells) { const p = _gfmPlantAt(gardenHere(), a, b); if (!p || seen.has(p.uid)) continue; seen.add(p.uid); const r = P.do === 'trim' ? gardenPrune(p.uid) : gardenHarvest(p.uid); if (r && r.ok !== false) got++; else if (r && r.msg) _gfmSay('pick', r.msg); }
  if (got) gardenSfx(P.do === 'reap' ? 'reap' : 'pull'); return got > 0;
}

function _gfmFound(list, x, y) { for (const it of list || []) { const n = it === 'fertiliser' ? 'a handful of compost' : it === 'mat:stone' ? 'a good stone' : typeof gardenB2Name === 'function' ? gardenB2Name(it).toLowerCase() : 'something'; try { document.dispatchEvent(new CustomEvent('opendash:grow', { detail: { do: 'found', x, y, id: it, me: true } })); } catch (e) { /* old browser */ } gardenToast(`In the ground: ${n}`, { icon: 'sparkles' }); gardenSfx('plop'); } }
/** You picked in a friend's garden: one line for the whole row, and who gets it (what you planted there comes to you by post, the rest is theirs). */
const _gfmPk = { t: 0, own: {}, theirs: {} };
function gardenPickedFor(id, n, own) {
  const o = own ? _gfmPk.own : _gfmPk.theirs; o[id] = (o[id] || 0) + n; clearTimeout(_gfmPk.t);
  _gfmPk.t = setTimeout(() => { const say = (q) => Object.keys(q).slice(0, 3).map(k => `${q[k]} ${gardenB2Name('crop:' + k).toLowerCase()}`).join(', '), a = say(_gfmPk.theirs), b = say(_gfmPk.own); _gfmPk.own = {}; _gfmPk.theirs = {}; if (a) gardenToast(`Picked for ${_gdvFirst()}: ${a}`, { icon: 'shopping-basket' }); if (b) gardenToast(`You planted these, so they come to you by post: ${b}`, { icon: 'package' }); }, 1100);
}
/** The first time a kind goes into ground it loves, or does not: one line, once a day each. */
function _gfmSoilWord(def, x, y) { const s = gardenSoilSuits(def, x, y); if (!s) return; const k = def.id + s, d = _gdToday(); if (_gfm.said.get('w' + k) === d) return; _gfm.said.set('w' + k, d); const w = GSOIL_KINDS[gardenSoilKind(x, y)]; gardenToast(s > 0 ? `${def.name} loves ${w}: it grows faster here` : `${def.name} will be slow in ${w}`, { icon: s > 0 ? 'sprout' : 'info' }); }

/* ---------- holding on, along a row ---------- */
function _gfmLine(a, b) { const out = [], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 1; i <= n; i++) out.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)]); return out; }
function _gfmPush(x, y) { const k = x + ',' + y; if (_gfm.qSet.has(k)) return; _gfm.qSet.add(k); _gfm.q.push([x, y]); }
function _gfmStop() { _gfm.down = 0; _gfm.press = null; _gfm.q.length = 0; _gfm.qSet.clear(); _gfm.mode = ''; _gfm.last = null; _gfm.stuck = 0; }
/** The first cell decides what a pull with the hoe does: grass is hoed, soil is smoothed over. */
function _gfmBegin(x, y, t) { _gfm.q.length = 0; _gfm.qSet.clear(); _gfm.mode = ''; _gfm.last = [x, y]; _gfm.n = 0; _gfm.stuck = 0; if (t === 'till') { const P = _gfmPlan(t, x, y, gardenHere()); _gfm.mode = P && P.do; } _gfmPush(x, y); }
function _gfmTick() {
  const now = performance.now(), t = gardenFarmTool(); if (!t) { if (_gfm.down || _gfm.press) _gfmStop(); _gfm.aim = null; return; }
  const A = _gfmAimNow(); const on = _gfm.down || _gfm.press; if (!on && !_gfm.q.length) return;
  if (_gfm.down && A) { const at = [A.x, A.y]; if (!_gfm.last) _gfmBegin(at[0], at[1], t); else if (at[0] !== _gfm.last[0] || at[1] !== _gfm.last[1]) { for (const c of _gfmLine(_gfm.last, at)) _gfmPush(c[0], c[1]); _gfm.last = at; } }
  if (now < _gfm.busy) return; if (!_gfm.q.length) { if (!on) _gfmStop(); return; }
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  while (_gfm.q.length) {
    const [x, y] = _gfm.q[0], P = _gfmPlan(t, x, y, m);
    if (!P || (!P.ok && _gfm.n > 0) || (P.do === 'can' && !P.fresh && _gfm.n > 0)) { _gfm.q.shift(); continue; }   // (nothing to do on this one: on to the next, with no word about it)
    const d = Math.hypot(x + .5 - _gw.px, (y + .5 - _gw.py) * .8);
    if (d > GFARM.reach) { if (!_gfm.press && !_gfm.walk) { _gfm.q.shift(); continue; } if (now - _gfm.walk > 420) { _gfm.walk = now; if (++_gfm.stuck > 12 || !gardenWalkToPoint({ x: x + .5, y: y + .5 }, null, { radius: 3 })) { _gfm.q.shift(); _gfm.stuck = 0; } } return; }
    _gfm.stuck = 0; _gfm.q.shift(); const quick = _gfm.q.length > 2; if (_gfmStroke(P, m) && quick) _gfm.busy = now + GFARM[P.do].ms * .55; _gfm.aimT = 0; return;
  }
}
/** E and Space. True: taken (the prompt and the ring of choices do not hear it). */
function gardenFarmKey(ev, down) {
  const k = ev.key; if (k !== 'e' && k !== 'E' && k !== ' ') return false;
  if (!down) { if (!_gfm.down) return false; _gfm.down = 0; _gfm.last = null; ev.preventDefault(); return true; }
  if (_gfm.down) { ev.preventDefault(); return true; } if (ev.repeat || k === ' ' && _gw.moving) return false;
  const t = gardenFarmTool(); if (!t || (typeof _wd !== 'undefined' && _wd.talk) || (typeof _gwFishBusy === 'function' && _gwFishBusy())) return false;
  const A = _gfmAimNow(true); if (!A) return false; const near = typeof _ga !== 'undefined' && _ga.near;
  if (near && near.act !== 'farm' && (t === 'hands' || !A.ok)) return false;   // (a person, a door, a bench comes first when the tool has nothing to do here)
  ev.preventDefault(); if (typeof gartActBusy === 'function' && gartActBusy() && typeof gartActStop === 'function') gartActStop();
  _gfm.down = performance.now(); _gfmBegin(A.x, A.y, t); _gfm.busy = 0; _gfmTick(); return true;
}
/** The mouse goes down on the ground at `cell`. True: this is field work, not walking. */
function gardenFarmPress(ev, cell, it) {
  const t = gardenFarmTool(); if (!t || t === 'hands' || !cell) return false; if (it && it.kind && it.kind !== 'plant' && it.kind !== 'ground') return false;
  let m = null; try { m = gardenHere(); } catch (e) { return false; } const P = _gfmPlan(t, cell.x, cell.y, m), d = Math.hypot(cell.x + .5 - _gw.px, (cell.y + .5 - _gw.py) * .8);
  if (!P || !P.ok) { if (d <= GFARM.reach && P && P.why) { _gfmSay(P.do + P.why, P.why); return true; } return false; }   // (somewhere the tool can do nothing: you walk there, as always)
  _gfm.press = { x: ev.clientX, y: ev.clientY }; _gfm.ptr = { x: ev.clientX, y: ev.clientY, t: performance.now() }; _gfmBegin(cell.x, cell.y, t); _gfm.walk = 0; _gfm.busy = 0; _gfmTick(); return true;
}
function gardenFarmDrag(ev) { if (!_gfm.press) return false; const c = _gdpCellOf(ev); if (c && _gfm.last && (c.x !== _gfm.last[0] || c.y !== _gfm.last[1])) { for (const q of _gfmLine(_gfm.last, [c.x, c.y])) if (_gfm.q.length < 60) _gfmPush(q[0], q[1]); _gfm.last = [c.x, c.y]; } return true; }
function gardenFarmRelease() { if (!_gfm.press) return false; _gfm.press = null; _gfm.last = null; if (!_gfm.walk) _gfm.walk = 1; return true; }   // (what is still in the row is finished: you walk along it)

/* ---------- the prompt ---------- */
function gardenFarmRows() {
  const t = gardenFarmTool(), A = t ? _gfmAimNow() : null; if (!A || (t !== 'hands' && !A.ok && !A.why)) return []; if (!A.ok) return [];
  const X = t === 'hands' && typeof gardenCrossRows === 'function' ? gardenCrossRows(_gw.px, _gw.py)[0] : null; if (X && X.brush) return [];
  const G = GFARM[A.do], cut = A.do === 'seeds' ? _gfmCut(A.id) : null, p = A.do === 'seeds' && !cut ? gardenPlant(A.id) : null, words = cut ? `Plant the ${cut.name.toLowerCase()} cutting` : p ? `Sow ${p.name.toLowerCase()}` : G.words + (X && A.do === 'pick' ? ', or R for its pollen' : '');
  return [{ key: 'farm:' + words, act: 'farm', run: () => { _gfmBegin(A.x, A.y, t); _gfm.busy = 0; _gfmTick(); }, words, name: '', x: _gw.px, y: _gw.py + .01, src: 'farm', pri: t === 'hands' ? .2 : 1.2, promptY: _gw.py - 1.9 }];
}

/* ---------- the seed pouch ---------- */
const GFARM_TABS = Object.freeze([['now', 'Good now'], ['veg', 'Vegetables'], ['field', 'Fields'], ['flower', 'Flowers'], ['fruit', 'Fruit, herbs'], ['tree', 'Trees'], ['other', 'Pond, glass']]);
const GFARM_FIELD = Object.freeze(['wheat', 'barley', 'hops', 'rice', 'flax', 'grapevine', 'sweetcorn', 'sunflower', 'pumpkin', 'potato', 'lavender']);
function gardenFarmSeed() { if (!_gfm.seed) { const s = _gdG().prefs.farmSeed; _gfm.seed = s === 'fertiliser' || _gfmCut(s) || (s && gardenPlant(s)) ? s : 'carrot'; if (_gfm.seed !== 'fertiliser' && !_gfmCut(_gfm.seed) && !gardenPlant(_gfm.seed)) _gfm.seed = GARDEN_PLANTS[0].id; } return _gfm.seed; }
function _gfmList(tab) {
  const m = gardenModel(), have = GARDEN_PLANTS.filter(p => p.special !== 'heart' && gardenHas('seed:' + p.id) > 0), g = GARDEN_GROW, h = (p) => (g[p.grow] || g.medium)[3];
  const f = { now: p => p.cat !== 'tree' && p.cat !== 'water' && gardenInSeason(p, m.season) && h(p) <= 64, veg: p => p.cat === 'veg', field: p => !!p.field || GFARM_FIELD.includes(p.id), flower: p => p.cat === 'flower' || p.cat === 'wild', fruit: p => p.cat === 'fruit' || p.cat === 'herb', tree: p => p.cat === 'tree', other: p => p.cat === 'water' || p.cat === 'exotic' || p.cat === 'succulent' }[tab];
  const r = have.filter(f); if (tab === 'now') r.sort((a, b) => (b.yield ? 1 : 0) - (a.yield ? 1 : 0) || h(a) - h(b)); return r;
}
function gardenFarmPouch(open) {
  const box = _ghBox(); if (!box) return false; const was = _gfm.pouch; if (was) { was.remove(); _gfm.pouch = null; if (open !== true) return true; } if (open === false) return true;
  const el = document.createElement('div'); el.className = 'gfarm-pouch gu-panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Seed pouch');
  const paint = () => {
    const cur = gardenFarmSeed(), L = _gfmList(_gfm.tab), m = gardenModel();
    el.innerHTML = `<div class="gfarm-tabs" role="tablist">${GFARM_TABS.map(([id, n]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === _gfm.tab}">${esc(n)}</button>`).join('')}</div><div class="gfarm-grid"><button type="button" data-seed="fertiliser" class="gfarm-seed" aria-pressed="${cur === 'fertiliser'}">${gardenB2Svg('fertiliser', 38)}<span>Compost</span></button>${(_gfm.tab === 'now' || _gfm.tab === 'flower' ? gardenCuttings() : []).map(c => `<button type="button" class="gfarm-seed" data-seed="${escAttr(c.id)}" aria-pressed="${cur === c.id}" data-tip="${escAttr(c.name + ': a cutting, it keeps its colour.')}">${gardenGrowCutSvg(c.id, 40)}<span>${esc(c.name)}</span></button>`).join('')}${L.map(p => `<button type="button" class="gfarm-seed" data-seed="${escAttr(p.id)}" aria-pressed="${cur === p.id}" data-tip="${escAttr(_gfmTip(p, m))}">${gardenIconSvg(p.id, { kind: 'plant', stage: 4, px: 40 })}<span>${esc(p.name)}</span></button>`).join('')}</div><p class="gfarm-say">${esc(cur === 'fertiliser' ? 'Compost on soil gives bigger harvests.' : _gfmCut(cur) ? _gfmCut(cur).name + ': a cutting, it keeps its colour.' : _gfmTip(gardenPlant(cur), m))}</p>`;
  };
  paint(); el.addEventListener('pointerdown', ev => ev.stopPropagation()); el.addEventListener('wheel', ev => ev.stopPropagation(), { passive: true });
  el.addEventListener('click', ev => { ev.stopPropagation(); const t = ev.target.closest('[data-tab]'); if (t) { _gfm.tab = t.dataset.tab; paint(); return; } const s = ev.target.closest('[data-seed]'); if (s) { gardenFarmPick(s.dataset.seed); gardenFarmPouch(false); } });
  box.appendChild(el); _gfm.pouch = el; try { gardenSfx('open'); } catch (e) { /* quiet */ } return true;
}
function _gfmTip(p, m) { if (!p) return ''; const h = GARDEN_GROW[p.grow || 'medium'][3] / (gardenPlantSpeed(p.id, null).sp || 1) / (gardenInSeason(p, m.season) ? 1.3 : .8), L = gardenSoilLikes(p); return `${p.name}: ${h < 1 ? 'about ' + Math.max(5, Math.round(h * 12) * 5) + ' minutes' : 'about ' + (h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days')}${gardenInSeason(p, m.season) ? '' : ', slower out of season'}${L ? '. Loves ' + GSOIL_KINDS[L] : ''}.`; }
function gardenFarmPick(id) { _gfm.seed = id; const g = _gdG(); g.prefs.farmSeed = id; _gdSaveQuiet(); if (gardenB2RingTool() !== 'seeds') gardenB2PickTool('seeds'); _gfm.aimT = 0; _gb2RingPaint(); try { gardenSfx('tab'); } catch (e) { /* quiet */ } }
/** R with the pouch in your hand opens it; Esc shuts it. */
function gardenFarmR(k) { if (k === 'Escape') { if (!_gfm.pouch) return false; gardenFarmPouch(false); return true; } if (typeof gardenDigTable === 'function' && _gdigTool()) { gardenDigTable(true); return true; } if (gardenFarmTool() === 'hands' && gardenCrossR()) return true; if (gardenFarmTool() !== 'seeds') return false; gardenFarmPouch(); return true; }
/** What the ring shows beside the tools: the seed in your pouch. */
function gardenFarmSlot() { let t = ''; try { t = gardenB2RingTool(); } catch (e) { return null; } if (t !== 'seeds' || (typeof gardenB2Holding === 'function' && gardenB2Holding())) return null; const id = gardenFarmSeed(), f = id === 'fertiliser', cut = _gfmCut(id); if (cut) return { key: 'farm:' + id, name: cut.name, svg: gardenGrowCutSvg(id, 36) }; return { key: 'farm:' + id, name: f ? 'Compost' : gardenPlant(id).name, svg: f ? gardenB2Svg('fertiliser', 34) : gardenIconSvg(id, { kind: 'plant', stage: 4, px: 36 }) }; }

/* ---------- while the garden is open (called once a second by gardenTick, and by the 3D frame) ---------- */
function gardenFarmFrame() { if (typeof _gw === 'undefined' || !_gw.on) return; try { _gfmTick(); if (_gfm.pouch && gardenFarmTool() !== 'seeds') gardenFarmPouch(false); } catch (e) { if (!_gfm.err) { _gfm.err = true; console.error('[garden farm]', e); } } }
if (typeof document !== 'undefined') { document.addEventListener('pointermove', (ev) => { if (ev.target && ev.target.tagName === 'CANVAS') _gfm.ptr = { x: ev.clientX, y: ev.clientY, t: performance.now() }; else if (!_gfm.press) _gfm.ptr = null; }, { passive: true }); window.addEventListener('blur', _gfmStop); }
/* the sounds of the work (94-garden-0sound.js draws them; these are ours) */
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  hoe: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'lowpass', f: _gsJ(R, 900, .2), f2: 300, q: .8, a: .004, d: .13, peak: .24 }); _gsTone(c, o, t, { type: 'triangle', f: _gsJ(R, 120, .12), f2: 62, d: .1, a: .003, peak: .16 }); for (let i = 0; i < 4; i++) _gsHiss(c, o, t + .09 + i * .028 + R() * .02, { f: _gsJ(R, 2400, .3), q: 2, d: .02, peak: .035 }); },
  sow: (c, o, t, R) => { for (let i = 0; i < 6; i++) _gsHiss(c, o, t + i * .022 + R() * .015, { type: 'highpass', f: _gsJ(R, 3600, .25), q: .8, d: .018, peak: .045 }); _gsHiss(c, o, t + .16, { type: 'lowpass', f: 520, q: .7, a: .02, d: .12, peak: .11 }); },
  pull: (c, o, t, R) => { _gsHiss(c, o, t, { f: 700, f2: 2300, q: 1.1, a: .03, d: .1, peak: .12 }); _gsTone(c, o, t + .1, { f: _gsJ(R, 190, .1), f2: _gsJ(R, 520, .1), a: .004, d: .07, peak: .17 }); _gsHiss(c, o, t + .12, { type: 'lowpass', f: 700, q: .7, d: .12, peak: .1 }); },
  reap: (c, o, t, R) => { _gsHiss(c, o, t, { type: 'highpass', f: 2200, f2: 5200, q: .9, a: .05, d: .15, peak: .11 }); for (let i = 0; i < 7; i++) _gsHiss(c, o, t + .06 + i * .02 + R() * .012, { f: _gsJ(R, 3000, .3), q: 1.6, d: .03, peak: .05 }); },
});
