/* ============================================================
   THE PEOPLE OF THE CITY, 2: THE WAY IN. Every house of the plan as rooms on the rooms' own engine (94-garden-world-4rooms.js), drawn by
   src/vale3d/67b-city-*.js. A street door leads to a home, a stair with the homes' doors on it, or a shop with a way up behind the counter.
     cityRoomRow(id)       the row of home-<lot>[-n], stair-<lot> or shop-<lot>: gardenRoomGo(row) goes there. Friends see you in it by its id.
     cityDoorRow(lot)      what a lot's street door leads to now     cityKnock(id)     may you go in: {ok, note}
     cityDoorRows(px, py)  the doors in reach, for the prompt        cityGoRoom(id)    from this room to that one, through an inner door
   In a room: GRM_PLAY.city. S.folk is who is there (94-garden-city-4live.js), S.city3() what the 3D room shows. Their things are its spots.
   The left door is always the way you came: out to the street, or back down to the stair or the shop. The Leave button is always the street.
   ============================================================ */
const _ctr = { rows: new Map(), plans: new Map(), from: '', going: false, doors: null, doorsOf: null, tick: 0 };
const _CTY_TAVERN = { tavern: 1, inn: 1, cafe: 1, tea: 1 };
/** What a window looks out on: a street in a town; in a village of a dozen houses the country, high up the mountains. */
function _ctyOutlook(id) { const L = cityPlan().lots, l = L.find(q => q.id === id); if (!l || !l.town || L.filter(q => q.town === l.town).length > 11) return 0; return l.h > 11 ? 3 : 1; }
/** The plan of a room: one that is always the same for the same home. */
function cityRoomPlan(id) {
  let P = _ctr.plans.get(id); if (P) return P; const C3 = window.Vale3D && Vale3D.rooms3; if (!C3 || !C3.planOf) return null; const seed = gardenHash('room|' + id), m = /^stair-(.+)$/.exec(id), h = m ? null : cityHome(id); if (!m && !h) return null;
  if (m) { const L = cityLotRooms(m[1]).filter(q => q.kind !== 'shop'), l = L[0]; P = C3.planOf({ id, seed, tpl: 'stair', style: ['plain', 'poor', 'tidy'][seed % 3], up: .1, look: l && l.look, doors: L.map(q => ({ id: q.id, plate: cityPlate(q) })) }); }
  else { const who = h.who.map(cityResident).filter(Boolean), r = who[0] || cityResident(h.keeper) || { home: {}, belongings: [] }, w = r.home || {}, mine = h.kind === 'shop' ? _ctyMine(r, true) : _ctyMine(r, false).concat(...who.slice(1).map(q => _ctyMine(q, false).slice(0, 2))).slice(0, 9), base = CITY_BASE[r.base] || {};
    const X = CITY_SHOPS[h.use] || {}; if (h.kind === 'shop') P = C3.planOf({ id, seed, tpl: X.tpl || (_CTY_TAVERN[h.use] || _CTY_TAVERN[X.like] ? 'tavern' : 'counter'), use: X.like && !X.tpl ? X.like : h.use, style: w.shopStyle || X.style, up: 0, look: h.look, belongings: mine.map(b => ({ at: b.at, model: b.model })), each: cityEach(id), ways: (cityHall(h.use, h.lot) ? [{ id: 'hall', plate: 'Tables' }] : []).concat(cityLotRooms(h.lot).some(q => q.kind !== 'shop') ? [{ id: 'up', plate: 'Private' }] : []) });
    else P = C3.planOf({ id, seed, tpl: w.room || 'oneroom', style: w.style || 'plain', up: h.up || 0, look: h.look, work: w.work || (base.tool && !r.made ? base.tool[seed % base.tool.length] : ''), keep: w.keep, each: h.lk ? null : cityEach(id), belongings: mine.map(b => ({ at: b.at, model: b.model, v: b.v })) }); P.mine = mine; } P.view = _ctyOutlook(m ? m[1] : h.lot);
  if (_ctr.plans.size > 24) _ctr.plans.delete(_ctr.plans.keys().next().value); _ctr.plans.set(id, P); return P;
}
/** Somebody's things: on the counter for a shop, the rest at home. Each keeps its number in their list. */
function _ctyMine(r, shop) { const two = !!(r.use && !r.made); return (r.belongings || []).map((b, n) => Object.assign({ who: r.id, n }, b)).filter(b => !two ? !shop || b.n < 2 : shop ? b.at === 'counter' : b.at !== 'counter'); }
function cityPlate(h) { const r = cityResident(h.who[0] || h.keeper); return r && r.home && r.home.plate || r && r.name || ''; }
const _ctyShopName = (h) => { const r = cityResident(h.who[0]); return h.name || (r && !r.made && r.home.plate) || (r ? r.last + ', ' + (CITY_SHOPS[h.use] || { word: h.use }).word : h.use); };

/* ---------- a room's row ---------- */
function cityRoomRow(id) {
  id = String(id || ''); let R = _ctr.rows.get(id); if (R) return R; const m = /^(home|stair|shop)-(.+)$/.exec(id); if (!m) return null; const h = m[1] === 'stair' ? cityLotRooms(m[2])[0] : cityHome(id); if (!h || m[1] === 'stair' && !cityLotRooms(m[2]).length) return null;
  const kind = m[1], r = kind === 'stair' ? null : cityResident(h.who[0] || h.keeper), name = kind === 'stair' ? 'The stair' : kind === 'shop' ? _ctyShopName(h) : r ? r.name + '’s' : 'A home', P = () => cityRoomPlan(id);
  R = { id, at: 'lot:' + h.lot, city: kind, lot: h.lot, home: h, name, verb: 'Go in', play: 'city', door: 'plank', bg: '#0c0907', edge: ['#14100c', '#0c0907'], spawn: { x: 122, y: 540 }, say: '', how: '', sym: () => _ctySym(kind), art: () => '' };
  // the floor is as wide as this very room is
  Object.defineProperty(R, 'floor', { get() { const p = P(), C3 = window.Vale3D && Vale3D.rooms3; return { x0: 40, x1: p && C3 ? Math.min(930, Math.round(C3.toPx(p, p.W / 2 - .28, 0).x)) : 930, y0: 412, y1: 584 }; }, enumerable: true });
  Object.defineProperty(R, 'blocks', { get() { const p = P(); return p ? p.blocks : []; }, enumerable: true }); if (_ctr.rows.size > 60) _ctr.rows.clear(); _ctr.rows.set(id, R); return R;
}
const _ctySym = (k) => '<rect x="-15" y="-46" width="30" height="46" rx="2" fill="' + (k === 'shop' ? '#5a2f28' : k === 'stair' ? '#3a4038' : '#3f3226') + '"/><path d="M-11 -42h22v17h-22zM-11 -21h22v17h-22z" fill="none" stroke="#c9b48a" stroke-width="1" opacity=".6"/><circle cx="10" cy="-23" r="1.8" fill="#d8b24a"/>';

/* ---------- the street door ---------- */
/** Is this garden the one with the city in it? */
function cityOn() { return !!cityPlan() && (GARDEN_WORLD.v >= 7 || !!_cty.force); }
function _ctyDoors() { const C = cityPlan(); if (_ctr.doors && _ctr.doorsOf === C) return _ctr.doors; const M = new Map(), seen = new Set(); for (const h of cityHomes()) { if (seen.has(h.lot) || _ctyHall(h.use)) continue; seen.add(h.lot); const p = _ctyDoorPt(h), k = Math.floor(p[0] / 4) + ',' + Math.floor(p[1] / 4); (M.get(k) || M.set(k, []).get(k)).push({ lot: h.lot, h, x: p[0], y: p[1] }); } for (const l of C.lots) { if (seen.has(l.id) || !_ctyHall(l.use, l)) continue; const d = cityDoorOf(l), h = { lot: l.id, use: l.use, door: d }, p = _ctyDoorPt(h), k = Math.floor(p[0] / 4) + ',' + Math.floor(p[1] / 4); (M.get(k) || M.set(k, []).get(k)).push({ lot: l.id, h, x: p[0], y: p[1] }); } _ctr.doorsOf = C; return _ctr.doors = M; }
/** What is behind a lot's street door: the shop while it is open, else the stair or the only home. */
function cityDoorRow(lot) { const g = cityPlan().lots.find(l => l.id === lot), Q = g && _ctyHall(g.use, g); if (Q) return Q.room; const L = cityLotRooms(lot), s = L.find(h => h.kind === 'shop'), H = L.filter(h => h.kind !== 'shop'); if (s && (!H.length || cityHall(s.use, lot) || cityOpen(s))) return cityRoomRow(s.id); return H.length > 1 ? cityRoomRow('stair-' + lot) : H.length ? cityRoomRow(H[0].id) : null; }
/** May you go in? Somebody at home always answers; an empty home is open to a friend, and so is a sleeping one. */
function cityKnock(id) {
  const h = cityHome(id); if (!h || h.kind === 'shop' || coLinked() && coGet('kn.' + id)) return { ok: true }; const who = h.who.concat(h.keeper && !h.who.includes(h.keeper) ? [h.keeper] : []), r = cityResident(who[0]); if (!r) return { ok: true }; const at = who.map(w => [w, cityWhere(w)]).filter(([, w]) => w && w.room === id), best = Math.max(...who.map(cityHeart)), open = r.home.open;
  if (at.some(([, w]) => w.act !== 'sleep')) return { ok: true }; if (at.length) return best >= 1 || open === 'always' ? { ok: true, soft: true } : { ok: false, note: 'Nothing. Then, through the door: “' + citySay(at[0][0], 'asleep') + '”' }; if (open === 'always' || best >= 1) return { ok: true, empty: true }; return { ok: false, note: 'A note on the door: “' + citySay(who[0], 'note') + '”' };
}
/** The doors in reach as rows for the prompt; and the people, to talk to. */
function cityDoorRows(px, py) {
  if (!cityOn() || gardenLayer() || _gw.boat) return []; const out = [], M = _ctyDoors(), cx = Math.floor(px / 4), cy = Math.floor(py / 4); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const d of M.get((cx + i) + ',' + (cy + j)) || []) {
    const q = Math.hypot(d.x - px, d.y - py); if (q > 2.6) continue; const R = cityDoorRow(d.lot); if (!R) continue; const words = R.venue ? 'Go in: ' + (d.h.name || R.name) : R.city === 'shop' ? 'Go in: ' + R.name : R.city === 'stair' ? 'Go in: the stair' : 'Knock: ' + cityPlate(R.home); out.push({ act: 'room:' + R.id, key: 'room:' + R.id, id: 'room:' + R.id, src: d.lot, kind: 'room', x: d.x, y: d.y, leaf: [d.h.door.x, d.h.door.y, d.h.door.nx, d.h.door.ny], stand: { x: d.x, y: d.y }, pri: .45 + Math.max(0, Math.min(.8, (1.5 - q) * 1.5)), words, into: () => R.city !== 'home' || cityKnock(R.id).ok ? R : null, run: () => cityEnter(R) }); }   // (on the doorstep the door comes before whoever walks past)
  for (const w of cityOut(px, py, 2.6)) { const sh = _ctl.shown.get(w.id); if (sh && sh.door) continue;   /* (half in at a door: they are gone before they could answer) */ if (sh) { w.x = sh.x; w.y = sh.y; w.d = Math.hypot(w.x - px, (w.y - py) * .8); } const r = cityResident(w.id) || _ctyPassRow(w.id); if (w.d < 2.6) out.push({ act: 'city:' + w.id, key: 'city:' + w.id, id: 'city:' + w.id, src: w.id, kind: 'folk', x: w.x, y: w.y, stand: { x: px, y: py }, stranger: !!r.pass, pri: .5 - Math.max(0, w.d - .7) * .75, words: 'Talk to ' + (r.pass ? _ctyCalled(w.id) : _ctyMem(w.id).f ? cityFirst(r) : cityCalled(r)), run: () => cityMeet(w.id) }); }
  return out;
}
/** A door somebody opened to one of you is open to the other as well, for a while. */
function _ctyLetIn(R) { if (R.city === 'home' && coLinked()) coSet('kn.' + R.id, 1, { ttl: 900 }); }
coOn('kn', { ok: (k, q) => q.o === 'set' && q.n === 1 && !!cityHome(k) });
/** Through the street door: a knock first, where somebody lives behind it. */
function cityEnter(R) { const k = R.city === 'home' ? cityKnock(R.id) : { ok: true }; if (!k.ok) { if (typeof _fxSound === 'function') _fxSound('pop'); wdWhisper(k.note, 7000); return; } _ctr.from = ''; _ctyLetIn(R); gardenRoomGo(R, true); }

/* ---------- from room to room ---------- */
function cityGoRoom(id, back) {
  if (_ctr.going || !_grm.on || !_grm.R || !_grm.R.city) return; const R = cityRoomRow(id); if (!R) return; const k = R.city === 'home' && !back ? cityKnock(id) : { ok: true }; if (!k.ok) { _grmSay(k.note); if (typeof _fxSound === 'function') _fxSound('pop'); return; } _ctyLetIn(R); const was = _grm.R.id; _ctyThrough(R, () => { _ctr.from = was; });
}
/** Under a veil into R, which is made meanwhile. first(): just before you are in it. */
function _ctyThrough(R, first) {
  if (_ctr.going) return; _ctr.going = true; wdTalkClose(true); const veil = gpEl('div', 'cty-veil'); (_gw.box || document.body).appendChild(veil); const calm = !gardenMotionOn(), V = window.GardenVale3D && GardenVale3D.inside() && window.Vale3D && Vale3D.roomAhead ? Vale3D : null, t0 = performance.now(); if (V) V.roomAhead({ id: R.id, R, house: GardenVale3D.houseWant(R) }); requestAnimationFrame(() => veil.classList.add('is-on'));   // (the next room is made behind the veil, which waits for it)
  setTimeout(function go() { if (V && !V.roomReady(R.id) && performance.now() - t0 < 5000 && _grm.on) { setTimeout(go, 25); return; } try { first && first(); GardenNative.swapRoom(R); } catch (e) { console.error('[city room]', e); } _ctr.going = false; setTimeout(() => { veil.classList.remove('is-on'); setTimeout(() => veil.remove(), 420); }, 60); }, calm ? 30 : 300);
}
/** Where the left door of a room leads, when it is not the street. */
function cityBack(R) { if (!R || !R.city) return ''; const L = cityLotRooms(R.lot), s = L.find(h => h.kind === 'shop'), H = L.filter(h => h.kind !== 'shop'); if (R.city === 'home') { if (H.length > 1) return 'stair-' + R.lot; return s && _ctr.from === s.id && cityOpen(s) ? s.id : ''; } if (R.city === 'stair') return s && _ctr.from !== '' && cityOpen(s) && _ctr.via === s.id ? s.id : ''; return ''; }

/* ---------- in the room ---------- */
/** Before the counter, on your side of it: a point of the room's own picture. */
function _ctyCounterAt(P) { const s = P && P.stands && P.stands.counter, V = window.Vale3D; return s && V && V.rooms3 ? V.rooms3.toPx(P, s.X + Math.sin(s.yaw) * 1.05, s.Z + Math.cos(s.yaw) * 1.05) : null; }
/** To the shop of a trade, the nearest of them, from wherever you are: you stand at its counter, and when you leave it you are back where you were. False when it cannot be now (aboard something, in another room). o {rail} */
function cityShopGo(use, o) {
  if (!cityOn()) return false; let best = null, bd = 1e9; for (const h of cityHomes()) if (h.kind === 'shop' && h.use === use) { const d = Math.hypot(h.door.x - _gw.px, h.door.y - _gw.py); if (d < bd) { bd = d; best = h; } } const R = best && cityRoomRow(best.id); if (!R) return false;
  if (_grm.on) { const S = _grm.S, q = _grm.R === R && _grm.me && _ctyCounterAt(S.P); if (!q) return false; _grm.me.x = q.x; _grm.me.y = q.y; S.shopAt = null; return true; }
  if (_gw.boat || !_grmMayEnter() || typeof _ride !== 'undefined' && _ride.on) return false; _ctr.errand = Object.assign({ room: R.id, t: performance.now() }, o); _ctr.from = ''; gardenRoomGo(R, true); return true;
}
const CITY_PLAY = {
  begin(R, S) {
    const P = cityRoomPlan(R.id); S.P = P; S.folk = []; S.t = 0; S.next = 0; S.look = ''; S.seen = new Set(); const live = { get folk() { return S.folk; }, get look() { return S.look; }, get talk() { return _ctk.id; } }; S.city3 = () => live; if (!P) return;
    if (R.city === 'shop') _ctr.via = R.id; else if (!_ctr.from) _ctr.via = '';
    // you come in where you left: by the inner door you last went through, or the left one
    const w = (P.ways || []).find(q => _ctr.from && (q.id === _ctr.from || q.id === 'up' && _ctr.from !== '')); if (w && window.Vale3D) { const C3 = Vale3D.rooms3, p = C3.toPx(P, w.wall === 'b' ? w.x : P.W / 2 - .5, w.wall === 'b' ? -1.5 : w.z); R.spawn = { x: p.x, y: Math.max(424, p.y) }; } else R.spawn = { x: 118, y: 566 };
    { const e = _ctr.errand; _ctr.errand = null; if (e && e.room === R.id && performance.now() - e.t < 9000) { S.errand = e; const q = _ctyCounterAt(P); if (q) R.spawn = q; } }   // (sent here to buy something: straight to the counter)
    const b = _grm.root && _grm.root.querySelector('.ee-leave'); S.back = cityBack(R); if (b) b.onclick = () => { S.out = true; gardenRoomLeave(); }; R.back1 = () => { if (S.out || !S.back) return false; cityGoRoom(S.back, true); return true; }; this.who(R, S);
    S.leave = () => { S.look = ''; gardenShopClose(true); if (_ctk.id) wdTalkClose(true); R.back1 = null; };
    S.hi = setTimeout(() => { if (!_grmInSession(R, S)) return; const f = S.folk[0]; if (R.city === 'stair') { _grmSay(_ctyStairWord(R)); return; } if (!f && R.home.lk && typeof foHomeWord === 'function') { _grmSay(foHomeWord(R)); return; } if (!f && R.home.word) { _grmSay(R.home.word); return; } if (!f) { const r = cityResident((R.home.who || [])[0] || R.home.keeper); _grmSay(r ? 'Nobody in. ' + (r.lines.note && r.lines.note[0] ? 'On the table, a note: “' + r.lines.note[0] + '”' : '') : 'Nobody in.'); return; } if (f.act === 'sleep') { _grmSay(cityFirst(cityResident(f.id)) + ' is asleep. You could look around, quietly.'); return; } if (gardenShopOn() || _wd.talk) return; if (typeof TK_WHO !== 'undefined' && TK_WHO.has(f.id)) return;   /* (they call out to you themselves: 94-garden-talk-*) */ if (!_ctyMem(f.id).f && !this.keeper(R, S) || R.city === 'home' && _ctyMem(f.id).d !== _gdToday()) this.talk(R, S, f.id); else _grmSay('“' + citySay(f.id, R.city === 'shop' ? 'work' : 'home') + '”'); }, 2300);
  },
  /** Who is here, each at a place of their own; if two want the same chair the second takes the next. */
  who(R, S) {
    const P = S.P, L = cityIn(R.id), used = S.busy ? S.busy() : new Set(), next = { sit: ['sit2', 'sit3', 'easy', 'idle'], easy: ['easy2', 'sit', 'window', 'idle'], bed: ['bed2', 'easy'], fire: ['idle', 'window', 'sit'], work: ['sit', 'idle', 'window'], counter: ['idle'], window: ['easy', 'idle'], door: ['idle', 'fire', 'window'], idle: ['window', 'fire', 'sit', 'easy'] }, all = Object.keys(P.stands);
    const near = (k) => { const p = P.stands[k]; for (const u of used) { const q = P.stands[u]; if (q && Math.hypot((p.x - q.x) / 95, (p.y - q.y) / 69) < .5) return true; } return false; };   /* (a place right beside one that is taken comes last) */
    const out = []; for (const w of L) { const free = [w.stand, ...(next[w.stand] || []), ...all.filter(k => k !== 'counter' && k !== 'bed')].filter(k => P.stands[k] && !used.has(k)), s = free.find(k => !near(k)) || free[0]; if (!s) continue; used.add(s); const p = P.stands[s]; out.push({ id: w.id, stand: s, act: w.act, pose: _ctyPose(w.act, p.pose, w.id), x: p.x, y: p.y, up: !/^(sit|easy|bed)/.test(s) && !/sleep|lie|^sit|chair/.test(_ctyPose(w.act, p.pose, w.id)) }); } const key = out.map(o => o.id + o.stand + o.pose).join(); if (key !== S.key) { S.key = key; S.folk = out; return true; } return false;
  },
  spots(R, S) {
    const out = [], P = S.P; if (!P) return out; const C3 = window.Vale3D && Vale3D.rooms3; for (const f of S.folk) { const r = cityResident(f.id); out.push({ id: 'who:' + f.id, x: f.x, y: f.y + (f.stand === 'counter' ? 84 : 0), w: 74, h: 150, tip: f.act === 'sleep' ? cityFirst(r) + ', asleep' : this.keeper(R, S) === f ? 'The counter' : 'Talk to ' + (_ctyMem(f.id).f ? cityFirst(r) : cityCalled(r)), art: '' }); }
    for (const q of P.spots || []) { const b = P.mine[+q.key.slice(1)]; if (b) out.push({ id: q.key, x: q.x, y: Math.max(q.y, 525), w: 60, h: 90, tip: b.name, art: '' }); }
    for (const w of P.ways || []) { if (!C3) break; const p = C3.toPx(P, w.wall === 'b' ? w.x : P.W / 2 - .35, w.wall === 'b' ? -2.2 : w.z), h = w.id === 'up' || w.id === 'hall' ? null : cityHome(w.id); out.push({ id: 'way:' + w.id, x: p.x, y: Math.max(p.y, 525), w: 80, h: 170, tip: h ? (h.lk ? 'Go in: ' : 'Knock: ') + cityPlate(h) : w.id === 'hall' ? 'Into the big room: ' + cityHall(R.home.use, R.lot).name.replace(/^The /, 'the ') : 'Up the back stairs', art: '' }); } return out;
  },
  act(R, S, id) {
    id = String(id); if (id.startsWith('who:')) { const k = this.keeper(R, S); return k && k.id === id.slice(4) && this.counter(R, S) ? undefined : this.talk(R, S, id.slice(4)); } if (id === 'way:hall' || id === 'hall') { const Q = cityHall(R.home.use, R.lot); if (Q) { Q.room.back1 = () => { Q.room.back1 = null; _ctyThrough(R); return true; }; _ctyThrough(Q.room, () => { S.out = true; }); } return; } if (id.startsWith('way:') || id === 'up' || /^home-/.test(id)) { const w = id.replace(/^way:/, ''); if (w !== 'up') return cityGoRoom(w); const H = cityLotRooms(R.lot).filter(h => h.kind !== 'shop'); return cityGoRoom(H.length > 1 ? 'stair-' + R.lot : H[0].id); }
    if (/^b\d+$/.test(id)) return this.look(R, S, id); return undefined;
  },
  /** Bending over one of their things: what it is, and what they say when they see you do it. */
  look(R, S, key) {
    const b = S.P.mine[+key.slice(1)]; if (!b) return; const r = cityResident(b.who), here = S.folk.find(f => f.id === b.who && f.act !== 'sleep'), lvl = cityHeart(b.who), shut = b.heart && lvl < b.heart, m = _ctyMem(b.who); S.look = key; const close = () => { if (S.look === key) S.look = ''; };
    const under = b.at === 'bed' && S.folk.find(f => f.act === 'sleep' && f.stand === 'bed'); if (under) { const T0 = wdTalk({ name: b.name, lines: ['Most of it is under ' + cityFirst(cityResident(under.id)) + ', who is asleep. You could ask. You could also not.'], bye: 'Leave it', closeQuiet: true, onClose: close }); if (T0) T0.el.classList.add('cty-look'); S.look = 'who:' + under.id; return; }
    if (shut) { const T0 = wdTalk({ name: b.name, lines: [here ? cityFirst(r) + ' moves it, without hurry, to where you would have to ask.' : 'You put your hand out, and find that you would rather not. Not yet.'], bye: 'Leave it', closeQuiet: true, onClose: close }); if (T0) T0.el.classList.add('cty-look'); return; }
    const old = m.b & 1 << b.n; if (!old) { m.b |= 1 << b.n; m.h = Math.min(99, m.h + CITY_RULES.points.look); _ctyKeep(b.who, m); } const says = here && (b.says || (gardenHash(b.who + b.name) % 3 === 0 ? citySay(b.who, 'home') : '')), T = wdTalk({ name: b.name, lines: [old && b.again || b.look], actions: says ? [{ label: cityFirst(r) + ' has seen you looking', primary: true, run: (T1) => { T1.el.querySelector('.wd-talk-n').textContent = r.name; _ctk.id = b.who; _ctk.o = {}; S.look = 'who:' + b.who; cityVoice(b.who, says); _ctk.mouth = performance.now() + 600 + says.length * 55; T1.say(says, []); } }] : [], bye: 'Put it back', closeQuiet: true, onClose: () => { S.look = ''; if (_ctk.id === b.who) _ctk.id = ''; } }); if (T) T.el.classList.add('cty-look');
  },
  /** The keeper behind their counter, when there is something to buy or sell over it. */
  keeper(R, S) { const f = R.city === 'shop' && R.home && S.folk.find(q => q.stand === 'counter' && q.act !== 'sleep'), C = f && CITY_SHOPS[R.home.use]; return C && (C.sell.length || C.buy.length || /^(garden|tackle)-shop$/.test(R.home.use)) ? f : null; },
  /** At the counter: the shop itself (94-garden-shop-1screen.js). It is left with a step, and comes again when you come up to it again. */
  counter(R, S) { const f = this.keeper(R, S); if (!f || gardenShopOn()) return false; if (typeof tkLeave === 'function') tkLeave(); const M = _grm.me; S.shopped = true; if (!gardenShopOpen({ use: R.home.use, name: R.name || R.home.name, who: f.id, id: R.id, rail: S.errand && S.errand.rail, onLeave: () => { if (S.errand && _grm.S === S) { S.errand = null; S.out = true; gardenRoomLeave(); } }, talk: () => this.talk(R, S, f.id), onClose: () => { S.shopAt = M ? { x: M.x, y: M.y } : null; if (S.look === 'shop:' + f.id) S.look = ''; if (_ctk.id === f.id && !_ctk.T) { _ctk.id = ''; cityChatSend(''); } } })) return false; S.look = 'shop:' + f.id; return true; },
  /** Near enough to put a hand on it, on the keeper's own side of the room, and standing still for a moment. */
  atCounter(R, S, dt) { const M = _grm.me, V = window.Vale3D, s = S.P && S.P.stands.counter; if (!M || !V || !s || gardenShopOn() || _wd.talk || S.look || typeof tkWith === 'function' && tkWith() /* (in the middle of a talk) */) { S.stood = 0; return; } if (S.shopAt) { if (Math.hypot(M.x - S.shopAt.x, M.y - S.shopAt.y) > 50) S.shopAt = null; else return; } const p = _ctyCounterAt(S.P), off = (q) => Math.hypot((q.x - p.x) / 95, (q.y - p.y) / 69), near = off(M) < (_grm.m && [..._grm.m.values()].some(q => !q.me && off(q) < .8) ? 1.4 : .8) /* (the friend stands on the spot: beside them is at the counter too) */, still = S.was && Math.hypot(M.x - S.was.x, M.y - S.was.y) < 1.2; S.was = { x: M.x, y: M.y }; S.stood = near && still ? (S.stood || 0) + dt : 0; if (S.stood > .3) { S.stood = 0; this.counter(R, S); } },
  talk(R, S, id) { const f = S.folk.find(q => q.id === id); if (!f) return; S.look = 'who:' + id; const k = this.keeper(R, S); const T = cityTalk(id, { room: true, shop: R.city === 'shop' && f.stand === 'counter', counter: k === f ? () => { S.look = ''; this.counter(R, S); } : null, act: f.act, asleep: f.act === 'sleep', onClose: () => { if (S.look === 'who:' + id) S.look = ''; } }); if (!T) S.look = ''; },
  frame(R, S, dt) { S.t += dt; this.atCounter(R, S, dt); if (!S.ahead && S.t > .25) { S.ahead = true; if (this.keeper(R, S)) shopAhead({ use: R.home.use }); } if (S.ahead && !gardenShopOn() && window.Vale3D && Vale3D.found && Vale3D.found.pictures) Vale3D.found.pictures(); { const T = _wd.talk, M = _grm.me; if (!T || !M) S.said = null; else if (!S.said || S.said.T !== T) S.said = { T, x: M.x, y: M.y }; else if (Math.hypot(M.x - S.said.x, M.y - S.said.y) > 170) { S.said = null; wdTalkClose(true); } } /* (you walked off: the talk is over, and E is the door's again) */ if (S.t < S.next || !S.P) return; S.next = S.t + 1.5; if (_ctk.id || S.look) return; if (this.who(R, S)) _grmPaint(); },
  esc(R, S) { if (gardenShopOn()) { gardenShopLeave(); return true; } if (_wd.talk) { wdTalkClose(); return true; } return false; },
};
/** What somebody does with themselves at a place: the act of the hour, in the way that place allows. */
function _ctyPose(act, at, id) { if (act === 'sleep') return at === 'lie' ? 'lie' : 'nod'; if (at === 'lie') return 'sit'; if (at === 'sit') return act === 'drink' ? 'sitdrink' : act === 'write' ? 'sitwrite' : act === 'mend' ? 'sitmend' : act === 'rest' && gardenHash(id) % 3 === 0 ? 'nod' : act === 'read' || act === 'work' ? 'sitread' : act === 'eat' ? 'siteat' : 'sit'; if (act === 'cook' && at === 'warm') return 'stir'; if (act === 'drink' && at === 'idle') return 'standdrink'; return at; }
const _CTY_STAIR = ['Cabbage, candle wax, somebody’s wet coat. Above you a door closes that you did not hear open.', 'The light on the stair works by a button. It gives you as long as it thinks you need.', 'Someone has polished the brass on one of the doors. Only on one.', 'Somebody on the next floor is counting under their breath. They stop when you stop.', 'There are more letters in the boxes than there are names on them.', 'You can hear a piano through a wall. The same eight bars, and a pause where the ninth would be.'];
function _ctyStairWord(R) { return _CTY_STAIR[gardenHash(R.id + gardenDay()) % _CTY_STAIR.length]; }
/** Somebody met in the street: a word or two; a passer-by has only the one. */
function cityMeet(id) { const w = _ctl.shown.get(id) || cityWhere(id), r = cityResident(id); if (!w || w.door) return; const at = { x: w.x, y: w.y }; _ctr.hold = { id, until: performance.now() + 60000 }; if (!r) { const p = _ctyPassRow(id), T = CITY_TEMPER[p.temper], L = _ctyOutdoors(T.street.concat(T.hail)), called = _ctyCalled(id), t = _ctyWords(p, L[gardenHash(id + _gdToday()) % L.length]); cityVoice(id, t); const c = wdTalk({ name: called === 'them' || /^whoever|^them|^somebody/.test(called) ? 'A stranger' : called[0].toUpperCase() + called.slice(1), lines: [t], at, closeQuiet: true, onClose: () => { _ctr.hold = null; cityChatSend(''); } }); if (c) { c.el.classList.add('cty-talk'); cityChatSend(id); } return; } cityTalk(id, { at, act: w.act, onClose: () => { _ctr.hold = null; } }); }
/* ---------- into the game, once the whole of it has been read ---------- */
/* eslint-disable no-func-assign */
Promise.resolve().then(function cityHooks() {
  if (typeof GRM_PLAY === 'undefined') return; GRM_PLAY.city = CITY_PLAY;
  { const extra0 = gardenRoomRowExtra; gardenRoomRowExtra = function (id) { return extra0(id) || cityRoomRow(id); }; }
  { const rows0 = gardenRoomActRows; gardenRoomActRows = function (px, py) { const L = rows0(px, py); try { L.push(...cityDoorRows(px, py)); } catch (e) { if (!_ctr.bad) { _ctr.bad = 1; console.error('[city doors]', e); } } return L; }; }
  { const pt0 = _grmDoorPt; _grmDoorPt = function (R) { if (!R || !R.city) return pt0(R); const p = _ctyDoorPt(R.home); return { x: p[0], y: p[1] }; }; }
  { const found0 = _grmMarkFound; _grmMarkFound = function (R) { return R && R.city ? false : found0(R); }; }
  wdMod({ id: 'city-day', fun: false, visit: true, begin() {}, tick() { if (cityOn()) cityTick(.3); }, end() {} });
});
