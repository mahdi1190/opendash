/* ============================================================
   CLICK WHAT YOU WANT. What you can use from where you stand has a very faint line round it; what the pointer is on has a clear one, and a small label says what a
   click does. Left click does it. Right click (without turning the camera) lists everything else it offers. Bare ground: you walk there. What is further off: you go to it first (94-garden-zz-9z-far.js).
     The rows     come from gartActNearby (94-garden-zz-7act-1core.js), so anything that adds a row there can be clicked with nothing more to do. Which model a row is about,
                  what is under the pointer and the line round it are V.thingOf, V.hitThing and V.light (src/vale3d/83-glow.js).
     The rest     plants, creatures, water, land for sale: what gardenWorldPick says is under the pointer, when it is within reach.
     Holding      digging, field work and milking go on while the button is down; so do the games that ask for a press (gardenUse, 94-garden-0use.js).
     Fingers      a tap uses a thing, a long press is the right click, a finger on the ground still leads you.
     Keys         Enter does the nearest thing, Tab goes from one to the next, Shift and Enter opens the list.
     gardenHoverRow()   the row under the pointer now, or null
   While you build (gardenBuildOn) the pointer is the building tools'.
   ============================================================ */
const GTO = Object.freeze({ reach: 2.6, slack: 10, slop: 9, long: 450 });
const _gto = { x: 0, y: 0, on: false, moved: 0, looked: 0, cam: '', hot: null, groups: [], near: [], press: null, tab: null, tip: null, menu: null };
const _gtoV = () => (window.GardenVale3D && GardenVale3D.on() && window.Vale3D && window.Vale3D.thingOf ? window.Vale3D : null);
const _gtoFar = (x, y) => Math.hypot(x - _gw.px, (y - _gw.py) * .8);
/** Someone else has the pointer: the building tools, something held over a square, the old ways of planting and decorating. */
function gardenTouchOff() {
  try { if (typeof gardenBuildOn === 'function' && gardenBuildOn()) return true; if (typeof _fob !== 'undefined' && _fob.on) return true; if (typeof gardenB2Holding === 'function' && gardenB2Holding()) return true; if (typeof gardenDesignOn === 'function' && gardenDesignOn()) return true; } catch (e) { /* none of them */ }
  return !!(_gdp.moving || _gdp.carry) || _gdpMode() === 'decorate' || _gdpTool() === 'seed';
}
/** Nothing in the world is to be touched now: a panel, a room, the photo lens. */
function _gtoShut() { return !_gw.on || !!(typeof _bo !== 'undefined' && _bo.on) || !!(typeof _lp !== 'undefined' && _lp.r) || typeof gardenWorldCovered === 'function' && gardenWorldCovered() || typeof gardenLensOn === 'function' && gardenLensOn() || !!(window.GardenNative && GardenNative.inRoom && GardenNative.inRoom()) || _gdpPopOpen(); }
/** A game, a ride or a catch is on that wants a press, and nothing else. */
function _gtoMode() {
  try {
    if (typeof _gfg !== 'undefined' && (_gfg.play || _gfg.riding) || typeof _gfr !== 'undefined' && _gfr.strip || typeof _gtsk !== 'undefined' && _gtsk.el || typeof _gtcr !== 'undefined' && _gtcr.el || typeof _gtq !== 'undefined' && _gtq.quick && !_gtq.quick.done) return true;
    if (typeof vnBusy === 'function') { const R = vnBusy(); if (R && R.ph === 'play') return true; } if (typeof _snoAt === 'function' && _snoAt()) return true;
    if (_ga.cur && _ga.cur.doing && _ga.cur.id === 'sit' && typeof _vgm !== 'undefined' && [_vgm.R, _vgm.G].some(R => R && R.game === 'fire' && R.data && R.data.ph === 'm')) return true;
  } catch (e) { /* no game */ }
  return false;
}

/* ---------- what is in reach ---------- */
/** Moves with no thing to click (down a slope, back to a wall): they have their own keys, or a place in the list of a right click. */
const _gtoMove = (r) => r.act === 'move' || r.act === 'lean' || r.act === 'lie' || r.src === 'sled' || r.src === 'top' || r.src === 'pipe';
/** The rows, by the thing they are about (from gartActFrame, five times a second). */
function gardenTouchRows(rows) {
  const V = _gtoV(), by = new Map(); _gto.near = [];
  for (const r of rows) {
    if (_gtoMove(r) || r.act === 'farm' || r.act === 'dig') continue; let t = null; if (V) try { t = V.thingOf(r); } catch (e) { if (!_gto.bad) { _gto.bad = 1; console.error('[garden touch]', r.key, e); } }
    const k = r.src === 'water' ? 'water' : t ? t.key : 'r:' + r.key; let g = by.get(k); if (!g) by.set(k, g = { key: k, th: t, rows: [] }); g.rows.push(r); if (t && t.kind === 'door') g.door = true;
  }
  _gto.groups = [...by.values()]; for (const g of _gto.groups) if (g.th && !g.th.big && !g.th.faint && _gto.near.length < 10) _gto.near.push(g.th);
  if (_gto.tab) _gto.tab = _gto.groups.find(g => g.key === _gto.tab.key) || null;
}
/** A building, a board, a box you can open, near its door: rows for gartActNearby (what a click on them always did). */
function gardenPropActRows(px, py, rows) {
  if (_gw.boat || typeof gardenLayer === 'function' && gardenLayer() || px >= GARDEN_ROOM_X) return []; const out = [];
  for (const p of gardenPropsNow()) {
    if (!p.act || p.act === 'sail' || p.act === 'angler' && typeof gardenFolkLive === 'function' && gardenFolkLive() || p.needs && !gardenWorkOwned(p.needs) || rows.some(r => r.src === p.id)) continue;
    const d = _gwPropApproachPoint(p); if (Math.hypot(d.x - px, (d.y - py) * .8) > 2.2) continue; const house = !!p.door && (p.w || 1) >= 2;
    if (rows.some(r => (r.kind === 'room' || r.house || r.b2) && Math.hypot(r.x - d.x, (r.y - d.y) * .8) < 2.4)) continue;   // (its own door is there already: in you go)
    out.push({ key: 'open:' + p.id, act: 'open:' + p.id, id: p.id, src: p.id, kind: house ? 'room' : '', open: 1, x: d.x, y: d.y - (house ? .5 : 0), stand: { x: d.x, y: d.y }, pri: .4, words: p.name, run: () => { _gwOpenProp(p); return true; } });
  }
  return out;
}

/* ---------- what the pointer is on ---------- */
const _gtoRow = (key, words, cur, run, o) => Object.assign({ key, rows: [{ key, act: key, now: 1, words, run: () => { run(); return true; } }], cur }, o);
/** The one of a thing's rows a click does: the engine's best, and of a long seat's places the one nearest the pointer. */
function _gtoBest(g, at) { const a = g.rows[0]; if (!at || !a || !a.seated) return a; let b = a, bd = 1e9; for (const r of g.rows) if (r.act === a.act && r.seated) { const p = r.stand || r, d = Math.hypot(p.x - at.x, p.y - at.y); if (d < bd) { bd = d; b = r; } } return b; }
function _gtoLook(cx, cy) { _gto.hit = null;
  const V = _gtoV(), b = _gw.box.getBoundingClientRect(), sx = cx - b.left, sy = cy - b.top, ev = { clientX: cx, clientY: cy, target: GardenNative.scene && GardenNative.scene() ? GardenNative.scene().game.canvas : null }, m = gardenHere(), at = _gwPointAt(ev);
  const me = V && V.live.me ? V.bodyThing('me', V.live.me, .3, 1.42) : null, onMe = () => (me ? V.hitThing([me], sx, sy, GTO.slack) : at && _gtoFar(at.x, at.y) < .8);
  if (typeof _gpx !== 'undefined' && _gpx.hold) { const n = _gpx.hold.K.name, run = _gw.keys.has('shift') && _gw.keys.size > 1; return _gtoRow('hands', run ? 'Throw ' + n : 'Put down ' + n, 'hand', () => gardenPhysHandsE(), { rows: gardenPhysRing().sort((p, q) => (run ? 0 : (p.key === 'phput' ? -1 : 1) - (q.key === 'phput' ? -1 : 1))) }); }
  if (_ga.cur && _ga.cur.doing) { if (!_ga.cur.row.hold) return null; const s = _ga.cur.spot, it = V && s && s.src ? V.thingOf(s) : null; return onMe() || it && V.hitThing([it], sx, sy, 0) ? _gtoRow('up', 'Get up', 'hand', () => gartActStop(), { th: me }) : null; }
  if (_ga.carry) return at && _gtoFar(at.x, at.y) <= GTO.reach ? _gtoRow('down', 'Set it down', 'hand', () => gartActSetDown()) : null;
  if (typeof _pe !== 'undefined' && _pe.hold && onMe()) return _gtoRow('up', 'Get up', 'hand', () => gartEmoteStop(), { th: me });
  if (_gw.boat || typeof _gsea !== 'undefined' && _gsea.me) return _gtoSea(at, m, onMe, me);
  // 1. a thing with rows: its own shape, or a near miss of a small one
  const G = _gto.groups; let g = null;
  if (V) { const t = V.hitThing(G.filter(q => q.th && q.key !== 'water').map(q => q.th), sx, sy, GTO.slack); if (t) g = G.find(q => q.th === t); }
  else if (at) { let bd = .95; for (const q of G) { const r = q.rows[0], d = Math.min(Math.hypot(r.x - at.x, r.y - at.y), Math.hypot(r.x - at.x, r.y - .9 - at.y)); if (d < bd) { bd = d; g = q; } } }
  const hit = _gto.hit = V ? V.pick(sx, sy, V.actorBoxes()) : null, body = hit && /^(folk|friend|pet|sprite)$/.test(hit.kind);
  // a door answers for the whole front of its house
  if (V && (!g || g.th.kind === 'tree' || g.th.kind === 'spot') && hit && !body && hit.kind !== 'ground') { const big = hit.item && hit.item.box, L = G.filter(q => q.door && (q.rows.some(r => r.src === hit.id) || big && q.th.box.min.x < big.max.x + .3 && q.th.box.max.x > big.min.x - .3 && q.th.box.min.z < big.max.z + .3 && q.th.box.max.z > big.min.z - .3)); if (L.length) g = L[0]; }
  if (V && !g && !body && V.lotUnder) { const L = G.filter(q => q.door && q.th.lot); if (L.length) { const lot = V.lotUnder(sx, sy, L.map(q => q.th.lot)); g = L.find(q => q.th.lot === lot) || null; } }
  // 2. the ground your tool is on
  if (!g || g.th && (g.th.kind === 'tree' || g.th.kind === 'spot')) { const q = _gtoGround(at); if (q) return q; }
  if (g) { const r = _gtoBest(g, at); return { key: g.key, th: g.th, rows: [r, ...g.rows.filter(q => q !== r)], cur: g.door ? 'door' : 'hand' }; }
  // 3. what lives and grows, the water, land for sale
  if (body && hit.kind === 'pet') { const P = hit.item.rec && hit.item.rec.P; if (!P || _gtoFar(P.x, P.y) > 3 || _gdpTool() !== 'hand') return null; return _gtoPet(P, V.bodyThing('pet:' + hit.id, hit.item.rec.a, .3, .6)); }
  const cell = _gdpCellOf(ev), k = gardenWorldPick(_gdpNativeItemOfHit(window.GardenNative && GardenNative.active() ? GardenNative.pick(cx, cy) : null) || (V ? null : _gdpPickItem(ev, cell)), cell, ev, m), item = (key) => { const it = V && V.world.items.get(key); return it && it.box ? V.itemThing(it) : null; };
  _gw.hoverBug = k.kind === 'bug' ? k.bug.key : '';
  if (k.kind === 'sprite') { const S = k.sprite; if (typeof S.onClick !== 'function' || _gtoFar(S.x, S.y) > 2.8) return null; const L = V && [...V.live.sprites].find(q => q[0] === S); return _gtoRow('sprite:' + S.id, S.label || 'Say hello', S.cursor || 'hand', () => { if (typeof S.onAim === 'function') S.onAim(S); gardenWalkAct({ x: S.x, y: S.y + .6 }, () => S.onClick(S), { radius: 2.5, near: 110 }); }, { th: L ? V.bodyThing('s:' + S.id, L[1].a, .28, Math.max(.35, L[1].a.h || .5)) : null }); }
  if (k.kind === 'bug') { const B = k.bug; if (_gtoFar(B.x, B.y) > 3.4) return null; const L = V && V.live.bugs.get(B.key); return _gtoRow('bug:' + B.key, 'Net the ' + String(B.def.name).toLowerCase(), 'net', () => _gwNetChase(B), { th: L ? V.bodyThing('bug:' + B.key, L.a, .16, .3) : null }); }
  if (k.kind === 'plant') return _gtoPlant(k.plant, k.cell, m, item('plant:' + k.plant.uid));
  if (k.kind === 'decor') return _gtoDecor(k.decor, m, item('decor:' + k.decor.uid));
  if (k.kind === 'water') { const rod = _gtoCast(k.pt, m); if (rod) return rod; const w = G.find(q => q.key === 'water'); return w && Math.hypot(k.pt.x - _gw.px, (k.pt.y - _gw.py) * .8) <= GTO.reach + .6 ? { key: 'water', th: w.th, rows: w.rows, cur: 'hand' } : null; }
  if (k.kind === 'land' && _gtoFar(k.pt.x, k.pt.y) <= GTO.reach) { const a = gardenArea(k.land); if (!a || a.solid) return null; const li = a.buy && !m.visit ? gardenLandInfo(a.id, m) : null, ok = li && li.lvOk && li.reach && li.keyOk; return _gtoRow('land:' + k.land, ok ? `${a.name}: ${_gdpNum(a.buy)} coins` : a.name, ok ? 'buy' : 'hand', () => gardenLandClick(k.land, { clientX: _gto.x, clientY: _gto.y })); }
  if (k.kind === 'spot' && _gtoFar(k.cell.x + .5, k.cell.y + .5) <= GTO.reach) return _gtoRow('spot:' + k.cell.x + ',' + k.cell.y, 'Plant something', 'trowel', () => { gardenWorldFace(k.cell); gardenSpotBubble(k.cell, gardenHere()); }, { spot: k.cell });
  return null;
}
/** The field work or the digging your tool would do on the ground under the pointer. */
function _gtoGround(at) {
  if (!at) return null; const f = typeof gardenFarmRows === 'function' && _gfmPointer() ? gardenFarmRows()[0] : null, A = f && gardenFarmAim();
  if (f && A && A.cells.some(c => c[0] === Math.floor(at.x) && c[1] === Math.floor(at.y))) return { key: 'farm', rows: [f], hold: 'farm', cur: { till: 'spade', smooth: 'spade', seeds: 'trowel', feed: 'feed', can: 'can', reap: 'shears', trim: 'shears' }[A.do] || 'hand' };
  const d = typeof gardenDigRows === 'function' ? gardenDigRows() : [], r = d.find(q => Math.hypot(q.x - at.x, (q.y - at.y) * .8) < .95); return r ? { key: r.key, rows: [r], hold: r.words === 'Fit the pieces together' ? '' : 'dig', cur: 'spade' } : null;
}
function _gtoPet(P, th) {
  const wild = P.node && P.node.classList && P.node.classList.contains('ptw-wild'), n = P.me && typeof _glpName === 'function' ? _glpName() : P.name || 'it';
  const q = _gtoRow('pet', wild ? 'Say hello' : 'Stroke ' + n, 'hand', () => { if (wild) _ptwEncClick(); else petGardenPatGo(P); }, { th }); if (!wild && P.me) q.rows.push({ key: 'pet:stick', act: 'pet', now: 1, words: 'Throw a stick', icon: 'paw-print', run: () => gardenStickThrow() || gartActRun('throwstick') }); else if (!wild && gardenStickFor(P)) q.rows.push({ key: 'pet:stick', act: 'pet', now: 1, words: 'Throw a stick for ' + n, icon: 'paw-print', run: () => gardenStickThrow() }); if (!wild && P.me && typeof petGardenActionMenu === 'function') q.rows.push({ key: 'pet:more', act: 'pet', now: 1, words: 'More with ' + n, icon: 'ellipsis', run: () => petGardenActionMenu(P, P.cb) }); return q;
}
function _gtoPlant(p, cell, m, th) {
  const cx = p.x + p.fp / 2, cy = p.y + p.fp / 2; if (_gtoFar(cx, cy) > GTO.reach + p.fp * .4) return null; const tool = _gdpTool(), n = p.def.name, low = n.toLowerCase(), heart = p.def.special === 'heart', dry = p.def.thirst && !m.rain.now;
  const no = m.visit && gardenVisitCursor(p, tool) === 'no', does = heart ? ['hand', n] : tool === 'water' ? ['can', 'Water the ' + low] : tool === 'feed' ? ['feed', 'Feed the ' + low] : tool === 'trim' ? ['shears', 'Trim the ' + low] : tool === 'dig' ? ['spade', 'Lift the ' + low] : p.ripe ? ['hand', 'Pick the ' + low] : p.thirsty && dry ? ['can', 'Water the ' + low] : p.overgrown && p.stage >= 3 ? ['shears', 'Trim the ' + low] : ['hand', n];
  return _gtoRow('plant:' + p.uid, does[1], no ? 'no' : does[0], () => { if (no) { gardenVisitClickNo(p, tool); return; } gardenWorldFace(cell || { x: p.x, y: p.y }); _gdpActOn(p.uid); }, { th, plant: p.uid, look: () => { const M = gardenHere(), q = gardenPlantById(M, p.uid); if (q) { _gdp.sel = q.uid; _gdpPaintSel(M); gardenPlantBubble(q, M); } } });
}
function _gtoDecor(d, m, th) {
  const w = d.def.w || 1, h = d.def.h || 1, dx = Math.max(d.x - _gw.px, 0, _gw.px - d.x - w), dy = Math.max(d.y - _gw.py, 0, _gw.py - d.y - h); if (Math.hypot(dx, dy * .8) > GTO.reach - .4) return null; const tool = _gdpTool(); if (tool !== 'hand' && tool !== 'dig') return null;
  const ci = tool === 'hand' ? gardenCollectInfo(d.uid, m) : null; return _gtoRow('decor:' + d.uid, tool === 'dig' ? 'Lift the ' + d.def.name.toLowerCase() : ci && ci.ready ? ci.label : d.def.name, tool === 'dig' ? 'spade' : 'hand', () => { if (tool === 'hand' && typeof gardenBackStep === 'function' && gardenBackStep(d, gardenHere())) return; _gdpActOn(d.uid); }, { th, look: () => { const M = gardenHere(), q = gardenDecorById(M, d.uid); if (q) { _gdp.sel = q.uid; _gdpPaintSel(M); gardenDecorBubble(q, M); } } });
}
/** The rod in your hand, over water your line can reach from here. */
function _gtoCast(pt, m) {
  if (typeof gardenB2RingTool !== 'function' || gardenB2RingTool() !== 'rod' || Math.hypot(pt.x - _gw.px, pt.y - _gw.py) > gardenRod().st.range + .5) return null;
  return _gtoRow('cast', 'Cast here', 'rod', () => { _gw.path = []; gardenFishClickPt(pt, m); });
}
/** In a boat: the water for the rod, your own boat (or her berth) to get out. */
function _gtoSea(at, m, onMe, me) {
  const B = _gsea.me && _gsea.me.boat; if (_gsea.anim || !at) return null; const home = B && B.home, back = home && Math.hypot(at.x - home.t.x, at.y - (home.t.y - .3)) < 1.4;
  if (back || onMe()) return _gtoRow('ashore', !B || !B.mine ? 'Step ashore' : back ? 'Moor her' : 'Go ashore', 'hand', () => { if (back) gardenSeaLeave(); else gartActInteract(); }, { th: back ? null : me });
  const wet = typeof gardenWaterContainsPoint === 'function' && gardenWaterContainsPoint(at.x, at.y); return wet && B && B.mine && (B.type === 'rowing' || B.anchored) ? _gtoCast(at, m) : null;
}
function gardenHoverRow() { const h = _gto.hot; return h ? h.rows[0] : null; }

/* ---------- every frame: the line round it and the label ---------- */
function _gtoSee(force) {
  const now = performance.now(), busy = _gtoShut() || gardenTouchOff() || typeof gardenCamBusy === 'function' && gardenCamBusy() || typeof _gwFishBusy === 'function' && _gwFishBusy() || _gtoTold() || _gto.menu || _gtoMode();
  if (busy || !_gto.on && !force) { _gto.hot = null; return; } if (!force && _gto.press) return;
  const C = _gw.cam || {}, cam = (C.cam || '') + Math.round((C.x || 0) / 4) + ',' + Math.round((C.y || 0) / 4); if (!force && (now - _gto.looked < 60 || now - _gto.looked < 220 && _gto.seen === _gto.moved && cam === _gto.cam)) return;
  _gto.looked = now; _gto.seen = _gto.moved; _gto.cam = cam; let h = null; try { h = _gtoLook(_gto.x, _gto.y); if (!h || !h.rows.length) h = gardenFarLook(_gto.x, _gto.y, force); } catch (e) { if (!_gto.bad2) { _gto.bad2 = 1; console.error('[garden touch]', e); } } if (h && !h.rows.length) h = null; _gto.hot = h;
}
function gardenTouchFrame() {
  const box = _gw && _gw.box; if (!box) return; gardenFarFrame(); _gtoSee(false); const e0 = _gto.hot && _gto.hot.far && performance.now() - _fgo.rested > 1800 ? gardenEnterRow() : null, h = e0 ? null : _gto.hot, V = _gtoV(), k = _gto.tab && !_gtoShut() && !_gto.menu ? _gto.tab : null, use = h || k;
  if (V) V.light(_gto.menu ? _gto.lit && _gto.lit.th || null : use && use.th || null, _gtoShut() || gardenTouchOff() || _ga.cur && _ga.cur.doing || typeof _gwFishBusy === 'function' && _gwFishBusy() || _gtoMode() ? null : _gto.near.filter(t => !use || t !== use.th && !(use.th && t.key === use.th.key)));
  if (!gardenTouchOff() || typeof gardenBuildOn === 'function' && gardenBuildOn()) { const cur = h && h.cur || ''; if (_gto.cur !== cur) { _gto.cur = cur; if (!gardenTouchOff()) gameCursor(box, cur); } }
  { const p = h && h.plant && !_gh.bubble ? h.plant : ''; if (p || _gto.card) gardenHoverCard({ clientX: _gto.x, clientY: _gto.y }, gardenHere(), p); _gto.card = p; } { const s = h && h.spot || null; if (s) gardenSpotMark(s); else if (_gto.spot && !_gh.bubble) gardenSpotMark(null); _gto.spot = s; }
  const e = use ? null : gardenEnterRow(), r = k && !h ? k.rows[0] : e; _gtoLabel(use ? _gaWords(use.rows[0]) : e ? gardenEnterWords(e) : '', r && (V ? GardenVale3D.over(r) : _ghProject(r.x, r.y - 1.6)), !!r && gardenEnterKey(r));   // (nothing under the pointer: what Enter would do, 94-garden-zz-9z-enter.js)
}
/** Where the words at the top of the picture stand, [left, top, right, bottom] in it, or null. Measured once for each line, and four times a second while it eases in. */
function _gtoMsg(box) {
  const e = typeof _gmsg !== 'undefined' && _gmsg.host; if (!e || !e.childElementCount || e.parentNode !== box) { _gto.msgT = 0; return null; } const now = performance.now(), M = _gmsg.shown; if (_gto.msgT && _gto.msgOf === M && now - _gto.msgT < 250) return _gto.msgR;
  const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); _gto.msgT = now; _gto.msgOf = M; return _gto.msgR = r.height > 4 ? [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top] : null;
}
/** The label: beside the pointer, or over a place in the picture (key: with the key that does it). */
function _gtoLabel(w, over, key) {
  const box = _gw.box; let el = _gto.tip; if (!w) { if (el && !el.hidden) el.hidden = true; return; } if (!el || el.parentNode !== box) { el = _gto.tip = document.createElement('div'); el.className = 'gt-tip vf-tip'; el.setAttribute('role', 'status'); box.appendChild(el); }
  if (el._w !== w || el._k !== !!key) { el._w = w; el._k = !!key; if (!el._t0) { const c = document.createElement('kbd'); c.textContent = 'Enter'; el.append(c, el._t0 = document.createTextNode('')); } el.firstChild.hidden = !key; el._t0.nodeValue = w; el._b = null; } if (el.hidden) { el.hidden = false; if (el._b && !el._b[0]) el._b = null; }   /* (the same words are as wide as before; only the words are changed, never the parts: with every part taken out or put in the browser went through the styles of the whole page again, ten ms) */
  if (!el._b) el._b = [el.offsetWidth, el.offsetHeight]; const [tw, th] = el._b, { w: W, h: H } = _gwSize(); let x, y;   /* (asked of the page in every picture, its size had the whole page laid out again each time) */ if (over) { x = over.x - tw / 2; y = over.y - th - 6; } else { const now = performance.now(), b = _gto.boxAt && _gto.boxFor === box && now - _gto.boxAt < 700 ? _gto.boxR : (_gto.boxAt = now, _gto.boxFor = box, _gto.boxR = box.getBoundingClientRect()); x = _gto.x - b.left + 18; y = _gto.y - b.top + 20; if (x + tw > W - 8) x -= tw + 30; if (y + th > H - 8) y -= th + 34; }
  x = Math.max(6, Math.min(W - tw - 6, x)); y = Math.max(6, y); if (over) { const m = _gtoMsg(box); if (m && x < m[2] + 8 && x + tw > m[0] - 8 && y < m[3] + 8 && y + th > m[1] - 8) y = m[3] + 8; }   /* (never over the garden's own words at the top: under them) */
  const t = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; if (el._t !== t) { el._t = t; el.style.transform = t; }
}

/* ---------- the button ---------- */
/** A told scene talks: the pointer is the scene's. */
function _gtoTold() { const T = typeof _wd !== 'undefined' && _wd.talk; return !!(T && T.X && T.X.m); }
/** While somebody talks to you: is the pointer on something else that can be used? (Then a click does that. On the one who talks, or on nothing, it is the next line.) */
function _gtoElse(T) { if (_gtoTold()) return false; _gto.press = null; _gtoSee(true); const r = gardenHoverRow(); if (!r) return false; const a = T.o && T.o.at; return !(a && Number.isFinite(r.x) && Math.hypot(r.x - a.x, (r.y - a.y) * .8) < .9); }
/** Do the first of a thing's rows, or this one. */
function _gtoDo(row) { if (!row) return; if (_gh.bubble) gardenBubbleClose(); _gto.tab = null; _fgo.go = null; if (row._far) { gardenFarGo(row); return; } try { if (row.now) row.run(); else gartActRun(row.act, row); } catch (e) { console.error('[garden touch]', row.key, e); } }
const _gtoKey = { key: 'e', click: true, repeat: false, preventDefault() { } };
/** The left button or a finger goes down on the world. True: it is taken. */
function gardenTouchDown(ev) {
  const touch = ev.pointerType === 'touch'; if (ev.button !== 0 || gardenTouchOff() || typeof gardenLensOn === 'function' && gardenLensOn()) return false; _gto.x = ev.clientX; _gto.y = ev.clientY; _gto.on = !touch; _gto.moved++;
  if (_gto.menu) { gardenTouchMenuShut(); return true; } const T = typeof _wd !== 'undefined' && _wd.talk; if (T && !_gtoElse(T)) { if (T.next && performance.now() - (T.at || 0) > 250) T.next(); return true; }
  const P = _gto.press = { x: ev.clientX, y: ev.clientY, touch, id: ev.pointerId, kind: '', h: null, t: 0 };
  if (_gwFishBusy()) { P.kind = 'fish'; _gwFishPress(true); if (_gw.reel) _gw.reel.hold = true; return true; }
  if (typeof _gbea !== 'undefined' && _gbea.milk) { _gbeaSqueeze(); return true; }
  if (_gtoMode()) { P.kind = 'use'; gardenUse(true); return true; }
  if (_gtoShut()) { _gto.press = null; return true; }
  _gto.press = null; _gtoSee(true); _gto.press = P; const h = P.h = _gto.hot;
  if (h && h.hold === 'dig') { P.kind = 'dig'; if (!gardenDigKey(_gtoKey, true)) { P.kind = ''; h.rows[0].run(); } return true; }
  if (typeof gardenFarmPress === 'function' && (!h || h.hold === 'farm')) { const cell = _gdpCellOf(ev); if (gardenFarmPress(ev, cell, null)) { P.kind = 'farm'; return true; } }
  if (touch && h) P.t = setTimeout(() => { if (_gto.press === P && !P.kind) { _gto.press = null; gardenTouchMenu(ev.clientX, ev.clientY); } }, GTO.long);
  if (touch && !h) _gto.press = null; return !touch || !!h;
}
/** The pointer moved with the button down. True: it is taken. */
function gardenTouchMove(ev) {
  const P = _gto.press; if (!P) return false; if (P.kind === 'farm') { gardenFarmDrag(ev); return true; } if (P.kind) return true;
  if (Math.hypot(ev.clientX - P.x, ev.clientY - P.y) > GTO.slop) { clearTimeout(P.t); P.gone = 1; if (P.touch) { _gto.press = null; _gto.hot = null; if (gardenHoldStart(ev)) _gdp.press = { x0: P.x, y0: P.y, it: null, cell: null, moved: true, hold: true, id: P.id }; } } return true;
}
/** The button came up. True: it is taken. */
function gardenTouchUp(ev) {
  const P = _gto.press; if (!P) return false; _gto.press = null; clearTimeout(P.t); if (P.kind === 'farm') { gardenFarmRelease(); return true; } if (P.kind === 'fish') { _gwFishRelease(); return true; } if (P.kind === 'use') { gardenUse(false); return true; } if (P.kind === 'dig') { gardenDigKey(_gtoKey, false); return true; }
  if (ev && !P.gone) { if (P.h) _gtoDo(P.h.rows[0]); else if (!P.touch) gardenFarGround(ev); } if (P.touch) _gto.hot = null; _gto.looked = 0; return true;
}
/** Let go of everything (another finger, another window). */
function gardenTouchDrop() { gardenTouchUp(null); _gto.hot = null; _gto.on = false; }

/* ---------- the right button ---------- */
/** Anything tall enough beside you to put your back against: a row, or null. Read from the models themselves, so a barn, a boulder and a tree will all do. */
function _gtoWall() {
  const V = _gtoV(); if (!V || !V.topOf || !GARDEN_MAP6 || typeof _tops !== 'undefined' && _tops.on || typeof gardenLayer === 'function' && gardenLayer()) return null;
  const px = _gw.px, py = _gw.py, W = GARDEN_WORLD; let best = null; try {
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, h = V.topOf(px + Math.cos(a) * .5, py + Math.sin(a) * .5 / .8), g = V.height(px, py); if (h == null || h - g < .78) continue; const q = V.wallAt(px, py, a, .62, best ? best.d : 1); if (q && q.a != null && Math.abs(Math.cos(q.a - a)) > .7) best = { d: q.d, i: a, a: q.a }; }
    if (!best) return null; const x = px + Math.cos(best.i) * best.d - Math.cos(best.a) * .16, y = py + (Math.sin(best.i) * best.d - Math.sin(best.a) * .16) / .8; for (const s of [-.11, .11]) { const q = V.wallAt(x - Math.sin(best.a) * s, y + Math.cos(best.a) * s / .8, best.a, .62, .4); if (!q) return null; }   // (room on both sides for a back, and the face of it where the shoulders will be)
    const deg = ((Math.atan2(Math.sin(best.a) * W.cellH / .8, Math.cos(best.a) * W.cellW) * 180 / Math.PI + 360) % 360 + 360) % 360 - 180;
    return { key: 'lean', act: 'lean', now: 1, words: 'Lean back', icon: 'user-round', x: px, y: py, run: () => gartActRun('lean', { key: 'lean', act: 'lean', name: 'the wall', x, y, stand: { x, y }, deg, seated: true, noProp: true, src: 'lean' }) };
  } catch (e) { return null; }
}
/** Everything a thing offers: its rows, and what people and hands add to them. */
function _gtoAll(h) {
  const out = [], seen = new Set(), add = (r) => { const w = r && _gaWords(r); if (!w || seen.has(w)) return; seen.add(w); out.push(r); };
  for (const r of h ? h.rows : []) add(r); const r0 = h && h.rows[0];
  if (r0 && r0.folk && !r0.knock) add({ key: 'wave', act: 'wave', now: 1, words: 'Wave', icon: 'hand', run: () => gartEmoteRun('wave') });
  if (r0 && r0.act === 'friend' && typeof _gll !== 'undefined') { const A = [..._gll.actors.values()].find(q => String(r0.key).startsWith('friend:' + q.w + ':')); if (A) gardenFriendRows(A, true).forEach(add); }
  if (h && h.look) add({ key: 'look', act: 'look', now: 1, words: 'Look closer', icon: 'eye', run: h.look });
  if (!h) { if (typeof gardenPhysRing === 'function') gardenPhysRing().forEach(add); add(_gtoWall()); }
  if (out.length && h && !/^(hands|up|down|farm|dig)/.test(h.key) && typeof gardenLensOpen === 'function') add({ key: 'photo', act: 'photo', now: 1, words: 'Take a photo', icon: 'camera', run: () => gardenLensOpen() });
  return out;
}
/** The small list beside the pointer. False when there is nothing here to list. */
function gardenTouchMenu(cx, cy, h0) {
  gardenTouchMenuShut(); if (gardenTouchOff() || _gtoShut() || _gwFishBusy() || _gtoMode() || typeof _wd !== 'undefined' && _wd.talk) return false; if (cx != null) { _gto.x = cx; _gto.y = cy; _gtoSee(true); } const h = h0 || _gto.hot, list = _gtoAll(h), box = _gw.box; if (!list.length) return false;
  const el = document.createElement('div'); el.className = 'gt-menu'; el.tabIndex = -1; el.setAttribute('role', 'menu'); el.setAttribute('aria-label', 'What you can do'); el.innerHTML = list.map((r, i) => `<button type="button" role="menuitem" data-i="${i}">${icon(_grxIcon(r))}<span>${esc(_gaWords(r))}</span></button>`).join(''); box.appendChild(el); if (_gh.bubble) gardenBubbleClose();
  const b = box.getBoundingClientRect(), s = cx == null ? (_gtoV() ? GardenVale3D.over(h.rows[0]) : _ghProject(h.rows[0].x, h.rows[0].y - 1)) : { x: cx - b.left + 6, y: cy - b.top + 6 }, w = el.offsetWidth, q = el.offsetHeight; el.style.left = Math.round(Math.max(8, Math.min(box.clientWidth - w - 8, s.x))) + 'px'; el.style.top = Math.round(Math.max(8, Math.min(box.clientHeight - q - 8, s.y))) + 'px';
  const go = (i) => { gardenTouchMenuShut(); _gtoDo(list[i]); }; el.addEventListener('pointerdown', ev => ev.stopPropagation()); el.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); }); el.addEventListener('click', ev => { ev.stopPropagation(); const t = ev.target.closest('[data-i]'); if (t) go(+t.dataset.i); });
  const key = (ev) => { const L = [...el.querySelectorAll('button')], i = L.indexOf(document.activeElement), k = ev.key; if (k === 'Escape' || k === 'Tab') gardenTouchMenuShut(); else if (k === 'ArrowDown' || k === 'ArrowUp') L[(i + (k === 'ArrowDown' ? 1 : L.length - 1) + L.length) % L.length].focus(); else if (k === 'Enter' || k === ' ') { if (i >= 0) go(i); } else { if (/^[wasd]$/i.test(k)) gardenTouchMenuShut(); return; } ev.preventDefault(); ev.stopImmediatePropagation(); };
  const off = (ev) => { if (!el.contains(ev.target)) { gardenTouchMenuShut(); } }; window.addEventListener('keydown', key, true); document.addEventListener('pointerdown', off, true); _gto.menu = { el, end() { window.removeEventListener('keydown', key, true); document.removeEventListener('pointerdown', off, true); el.remove(); } }; _gto.hot = null; _gto.lit = h;
  (cx == null ? el.querySelector('button') : el).focus({ preventScroll: true }); try { gardenSfx('open'); } catch (e) { /* quiet */ } return true;
}
function gardenTouchMenuShut() { const M = _gto.menu; if (!M) return false; _gto.menu = null; const had = M.el.contains(document.activeElement); M.end(); if (had && _gw.box) _gw.box.focus({ preventScroll: true }); return true; }

/* ---------- without a mouse ---------- */
/** What Enter is about: the one Tab chose, else the nearest. */
function gardenTouchPicked() { return _gto.tab ? _gto.tab.rows[0] : _ga.near; }
function gardenTouchTab(back) { const L = _gto.groups.filter(g => g.rows.length); if (!L.length || _gtoShut() || gardenTouchOff() || _gtoMode()) return false; const i = _gto.tab ? L.findIndex(g => g.key === _gto.tab.key) : back ? L.length : -1, g = L[i + (back ? -1 : 1)]; _gto.tab = g || null; _gto.on = false; return !!g; }   // (past the last of them Tab goes on to the buttons, as it does on any page)
function gardenTouchMenuNear() { const r = gardenTouchPicked(), g = r && _gto.groups.find(q => q.rows.includes(r)); return g ? gardenTouchMenu(null, null, g) : false; }
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch' || typeof _gw === 'undefined' || !_gw.on) return; if (Math.hypot(ev.clientX - _gto.x, ev.clientY - _gto.y) > 2) { _grx.mt = performance.now(); _gto.tab = null; } _grx.mx = _gto.x = ev.clientX; _grx.my = _gto.y = ev.clientY; _gto.moved++; _gto.on = _gdpStageContains(ev.target);
  }, { passive: true });
  window.addEventListener('blur', () => { _gto.on = false; }); document.addEventListener('pointerleave', () => { _gto.on = false; });
}
