/* ============================================================
   FOLK TO PLAY WITH, the base (the p3folk plan, step 0). It sorts after every other wonder file (folk3's included), so wdMod, the
   runner, the drive and the scene director all exist at load. Each step's file (-1fest, -2dish, -4keep, -5bday, -6round, -7walk, -8chores,
   -9swap) registers its parts here with p3On(kind, fn) at load; the shared files call one dispatcher each (hooks H1 to H25, all
   typeof-guarded), so a step never touches a shared file again.
   - THE FOLK'S PLACES: gardenP3Things(m) is the planner's list of this lane's places today (hook H3): a seat at the supper, a spot by the
     fire, a place in a party's ring, a chore's site, a stroll's stop, a keepsake build's use. Each step's provider adds its own; when one
     changes (p3Changed), the day is planned again once, when you stand still (as folk3's kit does).
   - COME TO YOUR DOOR: p3DoorWant(id, why, o) asks for a villager to walk to your cottage's door (found by kind: gardenHouseMine; with no
     house, the arrival point) at a calm moment, at most one door visit a day for the whole lane, by priority (a keepsake, your birthday, a
     cup of tea, a rumour, a drop-in). They wait up to five minutes while you are about; when you come within five cells, o.arrive(V).
     Missed: what they brought is left wrapped on your step (a parcel: E opens it; after a week it goes into your mailbox).
   - WHAT THEY WEAR AND HOLD: gardenFolkAcc(V) is a day's accessory (a paper crown on a birthday, the other's thing on swap day: from the
     date, so a friend's screen works it out too); gardenFolkPropArt(V, pose, ...) puts it on the drawing (hook H4): a crown in the head's
     own group (it moves with the head), what is held in the near hand's own group (it swings with the arm), turned upright for the pose.
   - Nothing runs while the garden is hidden (the wonder loop stops). The tick is a few compares a second.
     p3On(kind, fn, key)         register a step's part ('talk', 'rows', 'things', 'acc', 'tick', 'frame', 'wire', 'facts', 'solids', ...)
     gardenP3Dev(what, ...)      console only: 'acc', 'door', 'things', 'sheet' and each step's own
   ============================================================ */
const _p3 = {
  on: false, m: null,
  reg: { talk: [], wants: [], rows: [], things: [], acc: [], tick: [], frame: [], wire: [], facts: [], solids: [], room: [], roomFrame: [], letters: [], letterOf: [], people: [], year: [], board: [], begin: [], end: [], visitDone: [], events: [], guestFx: [],
    host: new Map(), heard: new Map(), guest: new Map(), fx: new Map(), dev: new Map() },
  things: [], thKey: '', rev: 0, replan: false, replanT: 0,
  door: null, doorQ: new Map(),
  acc: new Map(), accKey: '', accSeen: '',
  solids: null, parcels: new Map(),
  scene: null, tickN: 0,
};
function p3On(kind, fn, key) { const R = _p3.reg[kind]; if (!R || typeof fn !== 'function') return; if (R instanceof Map) R.set(key, fn); else R.push(fn); }
/* ---------- small helpers ---------- */
function _p3W() { return _wdG(); }
function _p3Save() { _wdSave(); }
function _p3Today() { return _wdToday(); }
function _p3M() { try { return gardenHere(); } catch (e) { return null; } }
function p3Name(id) { const r = typeof VALE_FOLK_ROW !== 'undefined' && VALE_FOLK_ROW.get(id); return r ? r.name : String(id || ''); }
/** Their name inside a sentence ("the old angler", "Mother Thistle"). */
function p3Lower(id) { return p3Name(id).replace(/^The /, 'the '); }
function p3Art(id) { try { const r = VALE_FOLK_ROW.get(id); return typeof gardenCastSvg === 'function' ? gardenCastSvg((r && r.cast) || id) : ''; } catch (e) { return ''; } }
function p3V(id) { return typeof _vfr !== 'undefined' && _vfr.V ? _vfr.V.get(id) || null : null; }
/** Out in the vale now (not indoors, asleep or off the map). */
function p3Out(id) { const V = p3V(id); return !!(V && V.x != null && !V.inside && (_vfr.list || []).includes(V) && !(V.entry && (V.entry.act === 'sleep' || V.entry.offmap))); }
/** Something is going on that a villager should not walk into: a talk, a game, a moment, fishing, an act being done. */
function p3Busy() {
  try {
    if (typeof _wd !== 'undefined' && _wd.talk) return true;
    if (typeof gardenGameBusy === 'function' && gardenGameBusy()) return true;
    if (typeof gardenSceneBusy === 'function' && gardenSceneBusy()) return true;
    if (typeof _gw !== 'undefined' && _gw.fishing && _gw.fishing.state && _gw.fishing.state !== 'idle') return true;
    if (typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing) return true;
  } catch (e) { return false; }
  return false;
}
function p3Walking() { return typeof wdWalkingLately === 'function' && wdWalkingLately(); }
/** Friendship with one of the folk: +n (once a day for `key`); on a visit at most +1 a villager a day (the games' rule). Returns the
 *  friendship step's words when it moved up (said by the caller). */
function p3Friend(id, n, key) {
  const W = _p3W(), today = _p3Today(), m = _p3M();
  if (key) { const k = 'p3fr.' + key; if (W[k] === today) return null; W[k] = today; }
  if (m && m.visit) { if (W['vgv.' + id] === today) { _p3Save(); return null; } W['vgv.' + id] = today; n = Math.min(1, n); }
  if (typeof _wkAdd === 'function') _wkAdd(id, n);
  const L = []; if (typeof _wkHeartUp === 'function') { try { _wkHeartUp(id, p3Name(id), L); } catch (e) { /* only words */ } }
  _p3Save();
  return L;
}
/** XP inside the day's cap (once a day for `key`). */
function p3Xp(key, n) { try { return typeof _grGive === 'function' && _grGive('p3.' + key, { x: n || 1 }); } catch (e) { return false; } }
/** Things given once ever (the ledger: plg.p3-<key>). */
function p3Grant(key, items) { try { return typeof gpGrant === 'function' && gpGrant('p3-' + key, items); } catch (e) { return false; } }
function p3Toast(text, icon) { try { gardenToast(text, { icon: icon || 'heart' }); } catch (e) { /* no stage */ } }
function p3Ambient(text, ms) { try { wdAmbient(text, ms || 7000, 'folk'); } catch (e) { /* quiet */ } }
function p3DecorName(id) { try { const d = gardenDecor(id); return d ? d.name : ''; } catch (e) { return ''; } }
function p3A(word) { const w = String(word || '').toLowerCase(); return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; }
/* ---------- the folk's places (the planner's list, hook H3) ---------- */
/** This lane's places for the folk's planner today: one list, kept per day, layout, opened land, season, rain and this lane's revision. */
function gardenP3Things(m) {
  if (!m || m.visit) return [];
  let lid = ''; try { lid = gardenIslandData().id; } catch (e) { lid = ''; }
  const key = [m.today, lid, (m.areas || []).length, m.season, m.rain && m.rain.now ? 1 : 0, _p3.rev].join('|');
  if (_p3.thKey === key) return _p3.things;
  const out = [];
  // (each place three times over, at the same stand: the planner books a thing for a block with a few minutes' margin, its holder's own
  // booking too, so one place for one villager could not be kept on into the next block and they wandered off for half an hour between
  // dusk and evening; with a second and a third copy they stay where they are, one block to the next)
  p3NoFolk(() => { for (const fn of _p3.reg.things) { try { const L = fn(m); if (L && L.length) for (const t of L) { out.push(t); if (t && t.p3) for (let k = 1; k <= 2; k++) out.push(Object.assign({}, t, { id: t.id + '~' + k })); } } catch (e) { console.error('[p3folk] things', e); } } });
  _p3.thKey = key; _p3.things = out;
  return out;
}
/** A step's places changed (a festival's table found, a chore's site picked, a build put out): planned again once, when you stand. */
function p3Changed() { _p3.rev++; _p3.replan = true; }
/** The light re-plan folk3's kit does: the same homes, the place finder's view and everyone's plan again, one villager a frame; anyone
 *  out of sight is at once where the new plan has them, someone you can see walks there. */
function _p3ReplanNow(m) {
  if (typeof _vfr === 'undefined' || !_vfr.on || !m || m.visit || typeof _vfrCtx !== 'function') return;
  let v = null; try { v = _vfrView(); } catch (e) { v = null; }
  for (const V of _vfr.V.values()) {
    if (V.drive || V.hold || V.visit) continue;
    V.entry = null; V.path = null; V.pathFor = '';
    const seen = !!V.S && V.x != null && (!v || _vfrNearView(V.x, V.y, v, 0.5));
    if (!seen) { V.x = null; if (V.S) _vfrHide(V); }
  }
  try { _vfr.m = m; _vfr.ctx = _vfrCtx(m); _vfr.book = new Map(); _vfr.plans = new Map(); _vfr.queue = (_vfr.rows || []).slice(); _vfr.key = _vfrKey(m); } catch (e) { console.error('[p3folk] replan', e); }
}
/** A place for one villager (or a few) at a stand: a thing the planner finds by its kind, booked like any seat. */
function p3Place(id, what, who, x, y, o) {
  o = o || {};
  const P = Object.assign({ who, act: 'p3:' + what + ':' + (Array.isArray(who) ? who[0] : who), blocks: o.blocks || [], w: o.w || 10 }, o.p3 || {});
  return { id: 'p3-' + id, kind: 'p3-' + what + '-' + (Array.isArray(who) ? who[0] : who), x, y, w: 0.5, kit: true, flat: true, p3: P,
    spots: [{ act: o.act || (P3_ACTS[what] || {}).act || 'use', stand: { x, y }, deg: o.deg == null ? 90 : o.deg, seat: o.seat, kit: true, look: o.look || { x, y: y - 0.4 } }] };
}
/* ---------- what stops the feet (hook H25) ---------- */
function gardenP3Solids() {
  if (_p3.solids) return _p3.solids;
  const out = [];
  for (const fn of _p3.reg.solids) { try { const L = fn(); if (L && L.length) for (const b of L) out.push(b); } catch (e) { /* none */ } }
  _p3.solids = out;
  return out;
}
function p3SolidsChanged() { _p3.solids = null; try { if (typeof _gks !== 'undefined') _gks.rev = (_gks.rev || 0) + 1; } catch (e) { /* walking catches up */ } }
/** Can a standing figure be here (feet free with room, clear of everything drawn, in open land)? */
/** fn() with the folk standing about not counted as in the way: a place worked out is the same whoever happens to stand there (and on
 *  every screen). */
function p3NoFolk(fn) { const has = typeof _gw !== 'undefined' && !!_gw, fs = has ? _gw.folkSolid : false; if (has) _gw.folkSolid = false; try { return fn(); } finally { if (has) _gw.folkSolid = fs; } }
function p3StandOk(x, y) { try { return typeof _vfrBodyOk === 'function' ? _vfrBodyOk(x, y, '', false) : (typeof _gwFree !== 'function' || _gwFree(x, y)); } catch (e) { return false; } }
/* ---------- your door (found by kind), and a stand beside it ---------- */
/** { x, y (the door), house: true } of your cottage, or the arrival point when the layout has no house for you. */
function p3Door() {
  try { const H = typeof gardenHouseMine === 'function' ? gardenHouseMine() : null; if (H && H.door && !H.visit) return { x: H.door.x, y: H.door.y, house: true, id: H.id }; } catch (e) { /* none */ }
  try { const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start; if (st) return { x: st.x + 0.5, y: st.y + 0.5, house: false }; } catch (e) { /* none */ }
  return null;
}
/** A stand beside a door: out from it and to the side, never in the doorway or on the path to it, clear of everything drawn. side: 1 or -1
 *  first. avoid: points taken already. */
function p3DoorStand(D, side, avoid) {
  if (!D) return null;
  const tries = [[0.95, 1.0], [1.3, 0.8], [0.95, 1.55], [1.6, 1.2], [1.25, 1.9], [2.0, 0.9], [1.9, 1.7]];
  for (const [dx, dy] of tries) for (const s of [side || 1, -(side || 1)]) {
    const x = D.x + s * dx, y = D.y + dy;
    if ((avoid || []).some(p => Math.hypot(p.x - x, p.y - y) < 0.9)) continue;
    if (p3StandOk(x, y)) return { x, y, side: s };
  }
  return null;
}
/* ---------- come to your door (one door visit a day, for the whole lane) ---------- */
const P3_DOOR_PRI = Object.freeze({ keep: 1, ybday: 2, invite: 3, rumour: 4, drop: 5 });
/** Ask for a door visit. o: { arrive(V, done), missed(V), parcel: { item, key, words }, minute: earliest minute of the day }. */
function p3DoorWant(id, why, o) { if (!_p3.doorQ.has(why + ':' + id)) _p3.doorQ.set(why + ':' + id, { id, why, o: o || {}, pri: P3_DOOR_PRI[why] || 9 }); }
function p3DoorBusy() { return !!_p3.door; }
function p3DoorDone(ok) {
  const D = _p3.door; if (!D) return;
  _p3.door = null; _p3.doorQ.delete(D.why + ':' + D.id);
  const W = _p3W(); if (ok !== false) { W.p3dv = { d: _p3Today(), id: D.id, why: D.why, done: 1 }; _p3Save(); }
  try { if (typeof gardenFolkDriven === 'function' && gardenFolkDriven(D.id) && gardenFolkDriven(D.id).by === 'week') gardenFolkRelease(D.id, 'week'); } catch (e) { /* back to their day */ }
}
function _p3DoorTick(m) {
  if (m.visit || typeof _vfr === 'undefined' || !_vfr.on) return;
  const W = _p3W(), today = m.today, now = performance.now();
  const D = _p3.door;
  if (D) {
    // met: what they came for is under way (a moment, a talk card); over when the moment ends, or after two minutes at most
    if (D.o.cancel) { let c = false; try { c = !!D.o.cancel(); } catch (e) { c = false; } if (c) { p3DoorDone(true); return; } }   // (what they came for happened another way: tea inside the house)
    if (D.phase === 'met') { if (D.waitScene ? !(typeof gardenSceneBusy === 'function' && gardenSceneBusy()) && now - D.metT > 1500 : now - D.metT > 120000) p3DoorDone(true); return; }
    const drv = typeof gardenFolkDriven === 'function' ? gardenFolkDriven(D.id) : null;
    if (!drv || drv.by !== 'week') { _p3.door = null; return; }   // (taken by a game or a moment, or let go: another time today)
    if (D.phase === 'go' && (drv.failed || now - D.t0 > 240000)) { p3DoorDone(false); return; }   // (no way to your door, or too long on the way: another time)
    const dd = Math.hypot(_gw.px - D.at.x, _gw.py - D.at.y);
    if (D.phase === 'wait') {
      if (dd > 30) D.farT = D.farT || now; else D.farT = 0;
      if ((now - D.t0 > 300000) || (D.farT && now - D.farT > 60000)) {   // (five minutes, or a minute with you far off: what they brought is left on your step)
        try { if (D.o.missed) D.o.missed(p3V(D.id)); else if (D.o.parcel) p3ParcelLeave(D.id, D.o.parcel); } catch (e) { console.error('[p3folk] door', e); }
        p3DoorDone(true); return;
      }
    }
    return;
  }
  if (W.p3dv && W.p3dv.d === today && W.p3dv.done) return;
  if (!_p3.doorQ.size || (typeof _wd !== 'undefined' && _wd.t < 40) || p3Busy() || p3Walking()) return;
  if (W.vtl && W.vtl.d === today && !W.vtl.done) { const TV = p3V(W.vtl.id); if (TV && TV.visit) return; }   // (a teller is on the way over)
  if (typeof _hsInside === 'function' && _hsInside()) return;
  const door = p3Door(); if (!door || Math.hypot(_gw.px - door.x, _gw.py - door.y) > 30) return;
  const mins = typeof _vfrMinute === 'function' ? _vfrMinute() : 720;
  const list = [..._p3.doorQ.values()].sort((a, b) => a.pri - b.pri);
  for (const q of list) {
    if (q.o.minute != null && mins < q.o.minute) continue;
    if (q.o.until != null && mins > q.o.until) continue;
    if (!(typeof gardenFolkFree === 'function' && gardenFolkFree(q.id, 'week'))) continue;
    const at = p3DoorStand(door, (p3Seed(q.id, today) % 2) ? 1 : -1); if (!at) continue;
    _p3.door = { id: q.id, why: q.why, o: q.o, at, door, phase: 'go', t0: now };
    gardenFolkDrive(q.id, { to: at, gait: 'w', by: 'week', face: { x: door.x, y: door.y + 3 }, then: () => { const Dd = _p3.door; if (!Dd || Dd.id !== q.id) return; Dd.phase = 'wait'; Dd.t0 = performance.now(); const near = Math.hypot(_gw.px - at.x, _gw.py - at.y); if (near > 6) p3Ambient(q.o.knockWords || (q.o.house === false ? `${p3Name(q.id)} is waiting where you came in.` : `${p3Name(q.id)} is at your door.`), 8000); } });
    if (q.o.carry) p3HoldProp(q.id, q.o.carry);   // (what they bring, in their hand all the way: a keepsake comes wrapped)
    return;
  }
}
/** Each frame while someone waits at your door: you within five cells, and they turn to you; then what they came for. */
function _p3DoorFrame() {
  const D = _p3.door; if (!D || D.phase !== 'wait') return;
  const V = p3V(D.id); if (!V || typeof _gw === 'undefined') return;
  if (Math.hypot(_gw.px - V.x, (_gw.py - V.y) * 1.3) > 5 || p3Busy()) return;
  D.phase = 'met'; D.metT = performance.now();
  try { if (typeof gardenFolkPose === 'function') gardenFolkPose(D.id, '', { x: _gw.px, y: _gw.py }); } catch (e) { /* stood */ }
  try { if (D.o.arrive) D.o.arrive(V, (ok) => p3DoorDone(ok)); else p3DoorDone(true); } catch (e) { console.error('[p3folk] door', e); p3DoorDone(true); }
}
/** Console only: walk someone to your door now (and back after a moment). */
function _p3DoorDev(id) {
  const door = p3Door(); if (!door) return 'no door';
  const at = p3DoorStand(door, 1); if (!at) return 'no room beside the door';
  _p3.doorQ.clear(); const W = _p3W(); delete W.p3dv;
  _p3.door = { id, why: 'dev', o: { arrive: (V, done) => { try { wdTalk({ name: p3Name(id), art: p3Art(id), lines: ['Just passing. Thought I’d knock.'], actions: [], at: { x: V.x, y: V.y }, bye: 'Bye' }); } catch (e) { /* fine */ } done(false); } }, at, door, phase: 'go', t0: performance.now() };
  gardenFolkDrive(id, { to: at, gait: 'w', by: 'week', face: { x: door.x, y: door.y + 3 }, then: () => { if (_p3.door && _p3.door.id === id) { _p3.door.phase = 'wait'; _p3.door.t0 = performance.now(); } } });
  return at;
}
/* ---------- parcels left on your step (a door visit you missed) ---------- */
/** Left wrapped beside your door: W.p3pc = [{ k (once-ever key), id (from), item, d (day), words }], at most four. */
function p3ParcelLeave(id, P) {
  const W = _p3W(), L = Array.isArray(W.p3pc) ? W.p3pc.slice() : [];
  if (!P || !P.item || L.some(p => p.k === P.key)) return;
  L.push({ k: P.key, id, item: P.item, d: _p3Today(), w: String(P.words || '').slice(0, 200) }); W.p3pc = L.slice(-4); _p3Save();
  p3Ambient(P3_KEEP_SAY.parcel(p3Name(id)), 9000);
}
function _p3ParcelSvg(seed) {
  const A = GART, r = A.rng('p3pc' + seed), lean = (r() - 0.5) * 3;
  let s = A.shadow(11, 2.6) + A.P('#7a6244', A.ell(0, 1, 9, 1.8), 0.22);
  s += `<g transform="rotate(${lean.toFixed(1)})">` + A.P('#8a6238', A.rrect(-8, -11, 16, 11, 1.4)) + A.P('#c4925e', A.rrect(-8, -11, 14, 9.6, 1.4)) + A.P('#e2b888', A.rect(-8, -11, 16, 2.4), 0.8) + A.P('#a87a4c', A.rect(4, -9, 4, 9), 0.45);
  s += A.S('#f4ead2', 1.1, 'M-1 -11v11M-8 -5.4h16') + A.P('#f4ead2', 'M-1 -11.4c-3 -3 -5.6 -1.4 -3.2 .4zM-1 -11.4c3 -3 5.6 -1.4 3.2 .4z') + A.P('#d8c8a8', A.circ(-1, -11.2, 1.1)) + '</g>';
  for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * 22, h = 2 + r() * 3; s += A.S(r() < 0.5 ? '#5e7a40' : '#7a9a52', 0.9, `M${x.toFixed(1)} 1.2q${(r() - 0.5).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${(r() - 0.5).toFixed(1)} ${(-h).toFixed(1)}`, 0.8); }
  return s;
}
function _p3ParcelsUp(m) {
  const W = _p3W(), L = !m.visit && Array.isArray(W.p3pc) ? W.p3pc : [], want = new Set(L.map(p => p.k));
  for (const [k, S] of _p3.parcels) if (!want.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p3.parcels.delete(k); }
  if (!L.length) return;
  const door = p3Door(); if (!door) return;
  const taken = [];
  for (const p of L) {
    if (_p3.parcels.has(p.k)) { const S = _p3.parcels.get(p.k); taken.push({ x: S.x, y: S.y }); continue; }
    const at = p3DoorStand(door, -1, taken) || { x: door.x - 0.95, y: door.y + 1 }; taken.push(at);
    try { _p3.parcels.set(p.k, wdSprite({ id: 'p3pc-' + p.k, x: at.x, y: at.y, still: true, ground: true, hit: 0.5, hitUp: 10, label: 'A parcel from ' + p3Name(p.id), cursor: 'hand', svg: _p3ParcelSvg(p.k), onClick: () => p3ParcelOpen(p.k), update() { } })); } catch (e) { /* no stage */ }
  }
}
function p3ParcelOpen(k) {
  const W = _p3W(), L = Array.isArray(W.p3pc) ? W.p3pc : [], p = L.find(q => q.k === k); if (!p) return false;
  W.p3pc = L.filter(q => q !== p); _p3Save();
  const got = p3Grant(p.k, { [p.item]: 1 }), name = p.item.startsWith('decor:') ? p3A(p3DecorName(p.item.slice(6))) : 'something';
  try { wdTalk({ name: 'A parcel from ' + p3Name(p.id), art: p3Art(p.id), lines: [P3_KEEP_SAY.open(p3Name(p.id), name)].concat(p.w ? ['“' + p.w + '”'] : []), actions: [], at: null, bye: 'Lovely' }); } catch (e) { /* fine */ }
  if (got) p3Toast(`${name.charAt(0).toUpperCase() + name.slice(1)} is in your bag: put it out where you like.`, 'gift');
  _p3ParcelsUp(_p3M() || { visit: false });
  return true;
}
function _p3ParcelRows(px, py) {
  const out = [];
  for (const [k, S] of _p3.parcels) { if (Math.hypot(S.x - px, (S.y - py) * 1.3) > 1.5) continue; const p = (_p3W().p3pc || []).find(q => q.k === k); if (p) out.push({ key: 'p3pc:' + k, act: 'p3', src: 'p3pc:' + k, run: () => p3ParcelOpen(k), words: 'Open the parcel from ' + p3Lower(p.id), x: S.x, y: S.y, promptY: S.y - 1.2, pri: 1.1 }); }
  return out;
}
/** A parcel older than a week goes into your mailbox (a letter with the thing in it), out of the rain. */
function _p3ParcelLetter(H, M) {
  const W = _p3W(), L = Array.isArray(W.p3pc) ? W.p3pc : [], today = _p3Today();
  const old = L.find(p => _wdDaysBetween(p.d, today) >= 7 && /^decor:[a-z0-9-]+$/.test(p.item)); if (!old) return null;
  W.p3pc = L.filter(p => p !== old); _p3Save();
  return _p3ParcelLetterOf('hl-p3-pc-' + old.id + '--' + old.item.slice(6));
}
/** The letter a parcel became, rebuilt from its id (the mailbox keeps ids only): who left it and what was in it. */
function _p3ParcelLetterOf(id) {
  const m = /^hl-p3-pc-([a-z]+)--([a-z0-9-]+)$/.exec(id); if (!m || typeof gardenDecor !== 'function' || !gardenDecor(m[2])) return null;
  const who = p3Name(m[1]);
  return { id, from: who, text: [P3_KEEP_SAY.post(who), 'It is in the envelope, wrapped, with a note: “For you. Sorry I missed you.”'], sign: who, gift: { ['decor:' + m[2]]: 1 } };
}
/* ---------- what they wear and hold (hook H4) ---------- */
/** Where a paper crown sits on each one's head, in their drawing's own units: [x, base y, scale] side on (facing right) and face on. */
const P3_HEAD = Object.freeze({
  e: Object.freeze({ tam: [2.2, -44.9, 0.92], bramble: [2.6, -53.8, 1], pip: [4.6, -47.6, 0.86], thistle: [3.4, -42.6, 0.86], wick: [0.4, -50.0, 1], quince: [4.2, -51.4, 0.8], hollin: [5.4, -68.2, 0.82], angler: [1.4, -59.6, 0.9], perpetua: [20.6, -27.8, 0.66] }),
  s: Object.freeze({ tam: [0.3, -44.6, 0.95], bramble: [0, -54.8, 1], pip: [0, -48.4, 0.86], thistle: [0, -43.2, 0.86], wick: [0, -50.2, 1], quince: [0.6, -51.6, 0.8], hollin: [0, -68.2, 0.8], angler: [0, -60.4, 0.9], perpetua: [0, -26.8, 0.66] }),
});
/** The near hand at rest, side on: [shoulder x, y, hand x, y] (the drawing's own limb, 94-garden-art-g-cast.js). */
const P3_HAND = Object.freeze({ tam: [8, -24, 14.8, -19.6], bramble: [10, -32, 12.6, -20.3], pip: [7, -31, 4.3, -20.3], thistle: [9, -24, 13.7, -17.5], quince: [8, -28, 12.8, -20.4], hollin: [7, -45, 17.2, -33.5], angler: [7, -40, 6.1, -26], wick: [8, -30, 10.4, -18] });
/** How far each pose turns the near arm (degrees, as src/styles/94-garden-p3folk.css holds it), side on and face on: what is held is
 *  turned back by as much, so it stays upright in the hand. */
const P3_ARM_REST = Object.freeze({ give: [-74, 46], heave: [-30, 30], net: [-62, 20], turn: [-82, 46], stack: [-62, 44], greet: [-150, -140], conduct: [-118, -120], count2: [-132, -118], jump: [-130, -150], reach: [-160, -160], umbrella: [-150, -150], toast: [-70, 30], tell: [-60, 20], hatup: [-160, -160], reedup: [-118, -120], brolly: [-150, -150] });
/** The day's accessory for each villager (worked out once a day from the date, the same on every screen), plus what a drive has them hold. */
function gardenFolkAcc(V) {
  if (!V || !V.id) return '';
  const day = _p3AccDay();
  if (_p3.accKey !== day) { _p3.accKey = day; _p3.acc.clear(); for (const fn of _p3.reg.acc) { try { fn(day, _p3.acc); } catch (e) { /* none */ } } }
  const a = _p3.acc.get(V.id) || '', d = V.drive && V.drive.p3prop ? V.drive.p3prop : '';
  return d ? (a ? a + ',' : '') + d : a;
}
function _p3AccDay() { try { const m = gardenHere(); return String((m && m.today) || _p3Today()); } catch (e) { return ''; } }
/** Put a list of accessories on a drawing: what is worn on the head in the head's group, what is held in the near hand's group. */
function gardenFolkPropArt(V, pose, face, view, walk, fig) {
  if (!V || !fig) return fig;
  const acc = gardenFolkAcc(V), id = V.id, v = view === 's' || view === 'n' ? 's' : 'e';
  const held = _P3_POSE_HELD[pose] || '';
  if (!acc && !held) return fig;
  let out = fig;
  const list = acc ? acc.split(',') : [];
  if (held && !list.some(a => a.startsWith(held))) list.push(held);
  for (const a of list) {
    if (!a) continue;
    if (a === 'crown' || a === 'pot') { const H = P3_HEAD[v][id]; if (H) out = _p3Inject(out, 'class="gca-hd"', a === 'crown' ? _p3CrownSvg(H[0], H[1], H[2], v === 'e', view === 'n') : _p3PotSvg(H[0], H[1], H[2], v === 'e')); continue; }   // (worn on the head: it moves with the head)
    if (view === 'n') continue;   // (held in front: from behind, the body hides it)
    const art = _P3_HELD[a.startsWith('k:') ? 'parcel' : a]; if (!art) continue;
    out = _p3Hold(out, id, v, pose, art);
  }
  return out;
}
/** What a pose has in its hands while it is done (a stone lifted, a log carried, the brook's net). */
const _P3_POSE_HELD = Object.freeze({ heave: 'stone', stack: 'log', net: 'net', toast: 'stick', hatup: 'hatup', potted: 'pot', reedup: 'reed', brolly: 'brolly' });   // (the Moments book's four: drawn from the pose, so a friend's screen shows them too)   // (toast: a marshmallow on a stick, by the fire; a burnt one is 'stickb', held instead)
/** Into the group whose opening tag carries `marker`, just before it closes (so it is drawn over the group's own parts and moves with it). */
function _p3Inject(svg, marker, add) {
  const i = svg.indexOf(marker); if (i < 0) return svg;
  const start = svg.lastIndexOf('<g', i); if (start < 0) return svg;
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = start; let depth = 0, mm;
  while ((mm = re.exec(svg))) { if (mm[0] === '</g>') { depth--; if (depth === 0) return svg.slice(0, mm.index) + add + svg.slice(mm.index); } else depth++; }
  return svg;
}
/** Held in the near hand: in the arm's own group at the hand, turned back by the pose's own turn so it stays upright. */
function _p3Hold(fig, id, v, pose, art) {
  const R = P3_ARM_REST[pose], rot = R ? (v === 'e' ? R[0] : R[1]) : 0;
  let hx = 0, hy = 0;
  if (v === 'e') { const H = P3_HAND[id]; if (!H) return _p3Inject(fig, 'class="gca-up"', `<g transform="translate(${id === 'perpetua' ? 9 : 6} ${id === 'perpetua' ? -24 : -26})">${art}</g>`); hx = H[2]; hy = H[3]; }
  else { const L = typeof _GCF_LOOK !== 'undefined' ? _GCF_LOOK[id] : null; if (!L || L.shell) return _p3Inject(fig, 'class="gca-up"', `<g transform="translate(5 -24)">${art}</g>`); hx = L.wings ? L.sh[0] - 1 : L.sh[0] + 0.159 * L.armL; hy = L.wings ? L.sh[1] + 13 : L.sh[1] + 0.987 * L.armL; }
  return _p3Inject(fig, 'class="gca-ar gca-a', `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(-rot).toFixed(0)})">${art}</g>`);
}
/** A paper crown: five points, a band, lit from the upper left, a dot of colour on each point; tipped a little side on. */
function _p3CrownSvg(x, y, s, side, back) {
  const w = 6.4 * s, h = 7.4 * s, f = (n) => (+n).toFixed(2);
  const pts = [[-w, 0], [-w, -h * 0.62], [-w * 0.55, -h * 0.3], [-w * 0.28, -h], [0, -h * 0.36], [w * 0.28, -h], [w * 0.55, -h * 0.3], [w, -h * 0.62], [w, 0]];
  const d = 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  const tips = [[-w, -h * 0.62, '#c8453a'], [-w * 0.28, -h, '#3f7fa8'], [w * 0.28, -h, '#5a9a4a'], [w, -h * 0.62, '#c8453a']];
  let s2 = `<g class="p3-crown" transform="translate(${f(x)} ${f(y)}) rotate(${side ? -9 : 0})">`;
  s2 += `<path d="${d}" fill="#b8861e"/><path d="${d}" transform="translate(-0.45 -0.45)" fill="${back ? '#e2b232' : '#f4c843'}"/>`;
  s2 += `<path d="M${f(w * 0.2)} ${f(-h * 0.36)}L${f(w * 0.28)} ${f(-h)}L${f(w * 0.55)} ${f(-h * 0.3)}L${f(w)} ${f(-h * 0.62)}L${f(w)} 0L${f(w * 0.2)} 0Z" fill="#c8961e" opacity=".45"/>`;
  s2 += `<rect x="${f(-w)}" y="${f(-h * 0.3)}" width="${f(w * 2)}" height="${f(h * 0.3)}" fill="#dca52c"/><path d="M${f(-w + 0.4)} ${f(-h * 0.3 + 0.4)}h${f(w * 0.9)}" stroke="#fff4c4" stroke-width=".55" opacity=".85"/>`;
  for (const [tx, ty, c] of tips) s2 += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(0.95 * s)}" fill="${c}"/><circle cx="${f(tx - 0.3 * s)}" cy="${f(ty - 0.3 * s)}" r="${f(0.35 * s)}" fill="#fff" opacity=".6"/>`;
  return s2 + '</g>';
}
/** A flowerpot worn upside down (Tam, coming up out of a heap of soil): its rim on the head, its foot to the sky, 0.3 H, terracotta lit from
 *  the upper left, a little soil spilling off it. */
function _p3PotSvg(x, y, s, side) {
  const f = (n) => (+n).toFixed(2), w = 7.4 * s, t = 4.6 * s, h = 13 * s;
  let o = `<g class="p3-pot" transform="translate(${f(x)} ${f(y + 2.2 * s)}) rotate(${side ? -7 : 0})">`;
  o += `<path d="M${f(-w)} 0L${f(-t)} ${f(-h)}H${f(t)}L${f(w)} 0Z" fill="#a85a32"/><path d="M${f(-w)} 0L${f(-t)} ${f(-h)}H${f(-t * 0.2)}L${f(-w * 0.3)} 0Z" fill="#c87a4a" opacity=".8"/>`;
  o += `<rect x="${f(-w - 0.8 * s)}" y="${f(-2.6 * s)}" width="${f(2 * w + 1.6 * s)}" height="${f(2.8 * s)}" rx="${f(0.8 * s)}" fill="#b8663a"/><rect x="${f(-w - 0.8 * s)}" y="${f(-2.6 * s)}" width="${f(2 * w + 1.6 * s)}" height="${f(0.9 * s)}" fill="#e0a070" opacity=".7"/>`;
  o += `<ellipse cx="0" cy="${f(-h)}" rx="${f(t)}" ry="${f(0.9 * s)}" fill="#8a4626"/><circle cx="${f(1.2 * s)}" cy="${f(-h - 0.4 * s)}" r="${f(0.7 * s)}" fill="#5a3a22"/>`;
  o += `<path d="M${f(w * 0.4)} ${f(-h * 0.5)}q${f(1.4 * s)} ${f(2 * s)} 0 ${f(4 * s)}" stroke="#6a4a30" stroke-width="${f(0.9 * s)}" fill="none" opacity=".7"/>`;
  return o + '</g>';
}
/** Small things held, drawn at the hand (0, 0), upright, in the cast's own units (a figure is about 50 tall: H). */
const _P3_HELD = Object.freeze({
  parcel: '<rect x="-4.4" y="-3.2" width="8.8" height="6.6" rx=".8" fill="#9a6c40"/><rect x="-4.4" y="-3.2" width="7.8" height="5.8" rx=".8" fill="#c4925e"/><rect x="-4.4" y="-3.2" width="8.8" height="1.4" fill="#e2b888" opacity=".8"/><path d="M-.4 -3.2v6.6M-4.4 .2h8.8" stroke="#f4ead2" stroke-width=".8"/><path d="M-.4 -3.4c-1.8-2-3.4-.8-2 .3zM-.4 -3.4c1.8-2 3.4-.8 2 .3z" fill="#f4ead2"/>',
  stone: '<ellipse cx="1" cy="3.2" rx="6.4" ry="4.6" fill="#7e786c"/><ellipse cx=".4" cy="2.6" rx="5.8" ry="4" fill="#a8a090"/><ellipse cx="-1.6" cy="1.2" rx="2.4" ry="1.4" fill="#d0c8b6" opacity=".75"/><path d="M-2 4.6q3 1.4 6 -.4" stroke="#6a6458" stroke-width=".5" fill="none" opacity=".6"/>',
  log: '<rect x="-9.5" y="-2.2" width="18" height="5.6" rx="2.6" fill="#6a4a2e"/><rect x="-9.5" y="-2.2" width="17" height="4.4" rx="2.2" fill="#8a6440"/><path d="M-8 -1.2h14" stroke="#b08c5e" stroke-width=".7" opacity=".7"/><ellipse cx="8.4" cy=".6" rx="2.2" ry="2.8" fill="#d8b888"/><ellipse cx="8.4" cy=".6" rx="1.1" ry="1.5" fill="none" stroke="#a8845a" stroke-width=".5"/>',
  net: '<path d="M0 0L32 15" stroke="#6e4c2a" stroke-width="1.6" stroke-linecap="round"/><path d="M-.5 -.6L31.5 14.4" stroke="#a88456" stroke-width=".5" opacity=".7"/><ellipse cx="35.5" cy="17.5" rx="5.6" ry="3.6" fill="none" stroke="#5a4028" stroke-width="1.1"/><path d="M30.4 18q2 6 5 6.4q3.2 -.2 5.2 -6.6" fill="#e8e0cc" opacity=".35"/><path d="M31 18.6l3 4.8M33.6 20.6l2.6 3.4M36.8 19.4l-1 4.8M39 18.8l-2 4.6M32 20.4h7.4" stroke="#e8e0cc" stroke-width=".4" opacity=".8"/>',
  maproll: '<g transform="rotate(-24)"><rect x="-1.6" y="-11" width="3.6" height="13" rx="1.6" fill="#c8b88a"/><rect x="-1.6" y="-11" width="2.2" height="13" rx="1.1" fill="#efe4c4"/><ellipse cx=".2" cy="-11" rx="1.8" ry=".9" fill="#a8946a"/><path d="M-1.6 -5.6h3.6" stroke="#a8442e" stroke-width="1"/></g>',
  jar: '<rect x="-3.2" y="-7.6" width="6.4" height="7.8" rx="1.8" fill="#8a5a18"/><rect x="-2.8" y="-7" width="5.4" height="6.8" rx="1.6" fill="#e8a028"/><rect x="-2" y="-6" width="1.6" height="4.4" rx=".8" fill="#ffe08a" opacity=".8"/><rect x="-3.6" y="-9.4" width="7.2" height="2.2" rx=".8" fill="#f4ecd8"/>',
  spade: '<path d="M0 3L-2 -16" stroke="#6a4426" stroke-width="1.6" stroke-linecap="round"/><path d="M-4.6 -16h5.6" stroke="#5a3a22" stroke-width="1.4" stroke-linecap="round"/><path d="M-1 1L3 1L3.6 9Q1.2 11.4 -1.2 9.4z" fill="#8a949a"/><path d="M-.6 1.6L1 1.6L1.2 8.8Q.2 9.6 -.6 9z" fill="#c8d0d4" opacity=".7"/>',
  rod: '<path d="M0 0L28 -30" stroke="#6e4c2a" stroke-width="1.5" stroke-linecap="round"/><path d="M28 -30Q44 -10 46 12" stroke="#f4f4ea" stroke-width=".45" fill="none" opacity=".8"/><circle cx="46" cy="12" r="1.1" fill="#d8453a"/>',
  lantern: '<path d="M0 -1v-4" stroke="#3a2a1c" stroke-width=".7"/><rect x="-2.8" y="0" width="5.6" height="7" rx="1.4" fill="#5a5048"/><rect x="-2.2" y=".7" width="4.4" height="5.6" rx="1" fill="#ffe08a"/><circle cy="3.6" r="6" fill="#ffd27a" opacity=".22"/>',
  spoon: '<path d="M0 2L1 -12" stroke="#a87a4a" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="1.2" cy="-14" rx="2.2" ry="3" fill="#a87a4a"/><ellipse cx=".8" cy="-14.4" rx="1.2" ry="1.8" fill="#c8a070"/>',
  hatup: '<path d="M-8.4 -3Q0 9.4 8.4 -3Z" fill="#3e5e34"/><path d="M-8.4 -3Q-2 6 2 6.4Q-6 5 -8.4 -3Z" fill="#5a7e46" opacity=".8"/><ellipse cx="0" cy="-3" rx="10" ry="2.6" fill="#4e7040"/><ellipse cx="0" cy="-3.3" rx="7.2" ry="1.5" fill="#24361e"/><path d="M-9 -2.4q4 1.6 8 1" stroke="#8aa86a" stroke-width=".6" fill="none" opacity=".7"/><path d="M4 -4.4l3 -5" stroke="#c8442e" stroke-width="1"/>',
  reed: '<path d="M0 3L2.4 -36" stroke="#6a7a3a" stroke-width="1.3" stroke-linecap="round"/><path d="M-.4 2.6L2 -36" stroke="#9aaa5a" stroke-width=".4" opacity=".7"/><rect x="0.2" y="-33" width="3.6" height="12" rx="1.8" fill="#6a4628" transform="rotate(4)"/><rect x="0.6" y="-32.4" width="1.2" height="10.6" rx=".6" fill="#8a6040" transform="rotate(4)" opacity=".8"/><path d="M2.6 -33.6l.5 -4.6" stroke="#8a9a4a" stroke-width=".8"/><path d="M1.6 -14q-6 -4 -9 -2q4 0 9 4" fill="#7a8a3a"/>',
  brolly: '<path d="M0 4L0 -25" stroke="#4a3a2a" stroke-width="1.4"/><path d="M0 4q0 3.4 -3.2 3.4" stroke="#4a3a2a" stroke-width="1.4" fill="none"/><path d="M-24 -23Q0 -47 24 -23Q18 -26.4 12 -23Q6 -27 0 -23Q-6 -27 -12 -23Q-18 -26.4 -24 -23Z" fill="#3f6fa0"/><path d="M-24 -23Q-13 -38 0 -39.4Q-8 -31 -12 -23Q-18 -26.4 -24 -23Z" fill="#6a98c8" opacity=".7"/><path d="M0 -39.6V-23M-12 -23Q-7 -33 0 -39.6M12 -23Q7 -33 0 -39.6" stroke="#2e5480" stroke-width=".5" opacity=".6" fill="none"/><ellipse cx="-4.2" cy="-36.4" rx="2.4" ry="1" fill="#1e3450"/><ellipse cx="4.4" cy="-36.8" rx="2.4" ry="1" fill="#1e3450"/><path d="M-6 -36.6Q-8 -48 -4.4 -51Q-1.6 -46 -2.4 -36.4Z" fill="#b8906a"/><path d="M-5 -38Q-6 -46 -4.4 -49Q-3 -45 -3.4 -38Z" fill="#e8b0a8" opacity=".8"/><path d="M2.6 -36.8Q2 -49 5.6 -52Q8.4 -47 6.4 -36.8Z" fill="#b8906a"/><path d="M3.6 -38Q3.4 -47 5.4 -50Q6.8 -46 5.6 -38Z" fill="#e8b0a8" opacity=".8"/><circle cx="-12" cy="-21.6" r=".9" fill="#2e5480"/><circle cx="12" cy="-21.6" r=".9" fill="#2e5480"/>',
  stick: '<path d="M0 1L22 -7" stroke="#6e4c2a" stroke-width="1.3" stroke-linecap="round"/><path d="M-.4 .5L21.6 -7.5" stroke="#a88456" stroke-width=".4" opacity=".7"/><ellipse cx="23.6" cy="-8" rx="3" ry="2.5" fill="#e8b45a"/><ellipse cx="22.8" cy="-8.8" rx="1.1" ry=".6" fill="#fff" opacity=".5"/>',
  stickb: '<path d="M0 1L22 -7" stroke="#6e4c2a" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="23.6" cy="-8" rx="3" ry="2.5" fill="#3a2a20"/><ellipse cx="24.6" cy="-15" rx="3.4" ry="2.6" fill="#8a8480" opacity=".35"/><ellipse cx="26" cy="-21" rx="4" ry="3" fill="#a8a29c" opacity=".22"/>',
  satchel: '<path d="M-5 -16L4 2" stroke="#6a4a2a" stroke-width="1"/><rect x="0" y="-1" width="9" height="7.4" rx="1.8" fill="#a8763e"/><rect x=".4" y="-1" width="8.2" height="2.8" rx="1.4" fill="#c8945a"/><path d="M2 -2.4l4 -1.6l2.6 2.6l-5.6 1z" fill="#f2ead8"/>',
});
/** The day's accessories change (a new day, a birthday, swap day): every villager is drawn again once (nothing per frame). */
function _p3AccRedraw() {
  try { if (typeof _vfr !== 'undefined') for (const V of _vfr.V.values()) V.drawn = ''; } catch (e) { /* none */ }
  try { if (typeof _vfg !== 'undefined') for (const V of _vfg.V.values()) V.drawn = ''; } catch (e) { /* none */ }
}
/** Hold something for a while (a keepsake held out): the drive's own prop, drawn until it is let go or changed. */
function p3HoldProp(id, prop) { const V = p3V(id); if (!V || !V.drive) return false; V.drive.p3prop = prop || ''; V.drawn = ''; return true; }
/* ---------- the moments' fx (hook H8: the director calls gardenP3SceneFx for an fx it does not know) ---------- */
function gardenP3SceneFx(S, fx) { const f = _p3.reg.fx.get(fx); if (!f) return; try { f(S, _p3.scene && _p3.scene.id === S.id ? _p3.scene : null); } catch (e) { console.error('[p3folk] fx', fx, e); } }
function gardenP3SceneGuestFx(G) { for (const f of _p3.reg.guestFx) { try { f(G); } catch (e) { /* only a picture */ } } }
/** Play one of this lane's moments: the context (what is held, who gets a slice) is kept for its fx. false: it cannot play here. */
function p3Moment(id, o, ctx) {
  if (typeof gardenScenePlay !== 'function' || typeof P3_SCENES === 'undefined' || !P3_SCENES[id]) return false;
  _p3.scene = Object.assign({ id }, ctx || {});
  let ok = false; try { ok = gardenScenePlay(id, o || {}); } catch (e) { console.error('[p3folk] moment', e); ok = false; }
  if (!ok) _p3.scene = null;
  return ok;
}
const P3_TUNE = Object.freeze([[392, 0.32], [392, 0.18], [440, 0.42], [392, 0.42], [523, 0.42], [494, 0.7], [392, 0.32], [440, 0.6]]);
function p3Tune(slow) { try { let at = 0; wdSound(P3_TUNE.map(([f, d]) => { const r = [f, d * (slow || 1) + 0.1, 'triangle', 0.022, at]; at += d * (slow || 1); return r; })); } catch (e) { /* quiet */ } }
p3On('fx', (S, C) => { const id = S.teller || (C && C.who); if (id) p3HoldProp(id, (C && C.prop) || 'parcel'); }, 'p3hold');
p3On('fx', (S, C) => {
  const id = S.teller || (C && C.who); if (id) p3HoldProp(id, '');
  try { if (typeof _glFx === 'function') _glFx(_gw.px, _gw.py - 0.4, 'sparkle', { lift: 24 }); wdSound([[523, 0.18, 'triangle', 0.03], [659, 0.26, 'triangle', 0.026, 0.12]]); } catch (e) { /* quiet */ }
  if (C && C.given) { try { C.given(); } catch (e) { console.error('[p3folk] given', e); } }
}, 'p3given');
p3On('fx', () => p3Tune(1), 'p3song');
p3On('fx', (S) => { try { if (typeof _glFx === 'function') { _glFx(S.R.stage.x, S.R.stage.y - 1.6, 'sparkle', { lift: 60 }); setTimeout(() => _glFx(S.R.stage.x + 0.6, S.R.stage.y - 2.2, 'sparkle', { lift: 70 }), 360); } } catch (e) { /* quiet */ } }, 'p3sparkle');
p3On('fx', (S, C) => { if (C && C.slice) { try { C.slice(); } catch (e) { console.error('[p3folk] slice', e); } } }, 'p3slice');
p3On('fx', (S, C) => { try { _p3Cake(S, C); } catch (e) { /* no cake */ } }, 'p3cake');
/** The cake on a little table in front of the stage, for the length of the moment (a still sprite, freed after). */
function _p3Cake(S, C) {
  const st = S.R.stage; let at = null;
  for (const [dx, dy] of [[1.3, 1.1], [-1.3, 1.1], [0, 1.9], [1.8, 1.6], [-1.8, 1.6]]) { const x = st.x + dx, y = st.y + dy; if (p3StandOk(x, y) && !(S.R.crowd || []).some(c => Math.hypot(c.to.x - x, (c.to.y - y) * 1.4) < 1)) { at = { x, y }; break; } }
  if (!at) return;
  const Sp = wdSprite({ id: 'p3-cake', x: at.x, y: at.y, still: true, ground: true, hit: 0, svg: _p3CakeSvg(C && C.candles), lift: 0, update() { } });
  const gone = () => { if (typeof _vsc !== 'undefined' && _vsc.S === S) { setTimeout(gone, 3000); return; } try { Sp.remove(); } catch (e) { /* gone */ } };   // (it stays while the moment is still on, however long you take over a line)
  setTimeout(gone, 26000);
}
function _p3CakeSvg(n) {
  const A = GART, wood = ['#8a6a46', '#6a5034', '#b08c5e'];
  let s = A.shadow(22, 4) + A.P('#7a6244', A.ell(0, 1, 18, 3), 0.22);
  s += A.S(wood[1], 1.8, 'M-10 0L-8 -14M10 0L8 -14') + A.P(wood[1], A.rrect(-14, -17, 28, 4, 1.2)) + A.P(wood[0], A.rrect(-14, -17, 26, 3, 1.2)) + A.P(wood[2], A.rect(-14, -17, 28, 1), 0.7);
  s += A.P('#f4ead8', A.rrect(-15, -19, 30, 2.4, 1));
  s += A.P('#c8826a', A.rrect(-8, -27, 16, 8, 2)) + A.P('#f4e4d4', A.rrect(-8.4, -29.6, 16.8, 4, 2)) + A.P('#e8a0a8', 'M-8 -26q2 2 4 0t4 0t4 0t4 0', 0.9) + A.P('#ffffff', A.rrect(-7, -29.4, 6, 1.4, .7), 0.6);
  const k = Math.max(1, Math.min(5, n || 3));
  for (let i = 0; i < k; i++) { const x = -5 + i * (10 / Math.max(1, k - 1 || 1)); s += A.P('#f4f0e8', A.rect(x - 0.6, -34, 1.2, 4.6)) + `<g class="gl-glow-soft">${A.P('#ffb23a', A.ell(x, -35.4, 1, 1.7))}${A.P('#fff2c0', A.ell(x, -35, .5, .8))}</g>`; }
  return s;
}
/* ---------- the dispatchers (each a hook in a shared file) ---------- */
/** The talk card (hooks H9 to H11): each step adds its lines and buttons. row: { id }; F: the talk's facts; lines and actions: the card's. */
function gardenP3Talk(row, F, m, lines, actions) { if (!row || !m) return; for (const fn of _p3.reg.talk) { try { fn(row, F, m, lines, actions); } catch (e) { console.error('[p3folk] talk', e); } } }
/** Has a step something for this villager's card even after today's talk (a dish to give, a present)? The angler's talk asks (hook H9). */
function gardenP3TalkWants(id, m) { for (const fn of _p3.reg.wants) { try { if (fn(id, m)) return true; } catch (e) { /* no */ } } return false; }
/** The prompt's rows (hook H12). */
function gardenP3ActRows(px, py) {
  const out = []; if (typeof _gw === 'undefined' || !_gw.on) return out;
  try { out.push(..._p3ParcelRows(px, py)); } catch (e) { /* none */ }
  for (const fn of _p3.reg.rows) { try { const L = fn(px, py); if (L && L.length) out.push(...L); } catch (e) { console.error('[p3folk] rows', e); } }
  for (const r of out) if (r.run) r.down = true;
  return out;
}
/** What a friend sees (hook H13): each step writes its own field of `out` (the snapshot's wd). */
function gardenP3Wire(w, out) { for (const fn of _p3.reg.wire) { try { fn(w, out); } catch (e) { /* optional */ } } }
/** The ribbons' facts (hook H16). */
function gardenP3Facts() { const out = {}; for (const fn of _p3.reg.facts) { try { Object.assign(out, fn() || {}); } catch (e) { /* none */ } } return out; }
/** A friend's p3 intent on the host's page (hook H18): u says what ('sign', 'tin'). '' when done, else why not. */
function gardenP3HostDo(ev, put, g) { const f = _p3.reg.host.get(String(ev && ev.u || '')); if (!f) return 'kind'; try { return f(ev, put, g); } catch (e) { console.error('[p3folk] host', e); return 'error'; } }
/** The guest's intent came back done (hook H18). */
function gardenP3VisitDone(b, P) { for (const fn of _p3.reg.visitDone) { try { fn(b, P); } catch (e) { /* said next time */ } } }
/** The host hears a guest's p3 fx (hook H18). */
function gardenP3Heard(A, ev) { const f = _p3.reg.heard.get(String(ev && ev.e || '')); if (f) { try { f(A, ev); } catch (e) { console.error('[p3folk] heard', e); } } }
/** A guest hears the host's p3 fx (hook H18). */
function gardenP3GuestEvent(ev) { const f = _p3.reg.guest.get(String(ev && ev.e || '')); if (f) { try { f(ev); } catch (e) { console.error('[p3folk] guest', e); } } }
/** Send a p3 fx (the host to everyone, or a guest to the host): ids and small numbers only (glFxOk checks). */
function p3Fx(e, o) { try { if (typeof gardenLiveFx === 'function' && typeof _gll !== 'undefined' && (_gll.role === 'host' || _gll.role === 'visit')) gardenLiveFx('p3', e, o || {}); } catch (e2) { /* only a message */ } }
/** Your house's room (hook H23): a visit begins and runs. */
function gardenP3RoomBegin(R, S) { for (const fn of _p3.reg.room) { try { fn(R, S); } catch (e) { console.error('[p3folk] room', e); } } }
function gardenP3RoomFrame(R, S, dt) { for (const fn of _p3.reg.roomFrame) { try { fn(R, S, dt); } catch (e) { console.error('[p3folk] room', e); } } }
/** The mailbox (hook H24): the next letter of this lane's, and a letter rebuilt from its id. */
function gardenP3HouseLetter(H, M) {
  try { const L = _p3ParcelLetter(H, M); if (L) return L; } catch (e) { /* none */ }
  for (const fn of _p3.reg.letters) { try { const L = fn(H, M); if (L) return L; } catch (e) { console.error('[p3folk] letter', e); } }
  return null;
}
function gardenP3HouseLetterOf(id, e) {
  if (/^hl-p3-pc-/.test(id)) return _p3ParcelLetterOf(id);
  for (const fn of _p3.reg.letterOf) { try { const L = fn(id, e); if (L) return L; } catch (e2) { /* none */ } }
  return null;
}
/** The Field Journal's People page (hook H20). */
function gardenP3PeoplePage(left, right, m) { for (const fn of _p3.reg.people) { try { fn(left, right, m); } catch (e) { console.error('[p3folk] journal', e); } } }
/** The Journal's year (hook H22) and the notice boards' line. */
function gardenP3YearRows(el, m) { for (const fn of _p3.reg.year) { try { fn(el, m); } catch (e) { console.error('[p3folk] year', e); } } }
function gardenP3BoardLine(m) { const bits = []; for (const fn of _p3.reg.board) { try { const t = fn(m); if (t) bits.push(t); } catch (e) { /* none */ } } return bits.join(' '); }
/** The year's days this lane keeps, for the fair's Year Wheel (Phase 7): [{ id, name, from: 'MM-DD', to, kind }]. */
function gardenP3YearEvents(year) { const out = []; for (const fn of _p3.reg.events) { try { out.push(...(fn(year) || [])); } catch (e) { /* none */ } } return out; }
/* ---------- the loop ---------- */
wdMod({
  id: 'p3folk', pref: 'folk', visit: true,
  begin(m) { _p3.on = true; _p3.m = m; _p3.tickN = 0; for (const fn of _p3.reg.begin) { try { fn(m); } catch (e) { console.error('[p3folk] begin', e); } } },
  tick(m) {
    _p3.m = m; _p3.tickN++;
    const day = _p3AccDay(); if (_p3.accSeen !== day) { _p3.accSeen = day; _p3.accKey = ''; _p3AccRedraw(); }
    if (!m.visit) {
      if (_p3.replan && !p3Walking() && !p3Busy() && typeof _vfr !== 'undefined' && _vfr.on && performance.now() - _p3.replanT > 4000) { _p3.replan = false; _p3.replanT = performance.now(); _p3ReplanNow(m); }
      try { _p3DoorTick(m); } catch (e) { console.error('[p3folk] door', e); }
      if (_p3.tickN % 5 === 1) { try { _p3ParcelsUp(m); } catch (e) { /* drawn next time */ } }
    }
    for (const fn of _p3.reg.tick) { try { fn(m, _p3.tickN); } catch (e) { console.error('[p3folk] tick', e); } }
  },
  frame(dt) {
    if (_p3.door) { try { _p3DoorFrame(); } catch (e) { console.error('[p3folk] door', e); } }
    for (const fn of _p3.reg.frame) { try { fn(dt); } catch (e) { console.error('[p3folk] frame', e); } }
  },
  end() {
    for (const fn of _p3.reg.end) { try { fn(); } catch (e) { /* gone */ } }
    for (const S of _p3.parcels.values()) { try { S.remove(); } catch (e) { /* gone */ } }
    _p3.parcels.clear(); _p3.door = null; _p3.on = false; _p3.thKey = ''; _p3.scene = null;
  },
});
/* At load: the drive's pose cache learns this lane's poses (an unknown pose has index 0 and would never be drawn again). */
if (typeof _VF3_POSES !== 'undefined' && typeof _VF3_PI !== 'undefined' && typeof P3_POSES !== 'undefined') for (const p of P3_POSES) if (!_VF3_PI.has(p)) { _VF3_PI.set(p, _VF3_POSES.length); _VF3_POSES.push(p); }
/* ---------- the console ---------- */
/** Console only (a sandbox): gardenP3Dev('acc', 'pip', 'crown'), ('door', 'tam'), ('things'), ('sheet'), and each step's own. */
function gardenP3Dev(what, ...a) {
  try {
    if (what === 'acc') { const id = a[0] || 'pip', acc = a[1] || 'crown'; _p3.accKey = _p3AccDay(); _p3.acc.set(id, acc); _p3AccRedraw(); return id + ': ' + acc; }
    if (what === 'door') return _p3DoorDev(a[0] || 'tam');
    if (what === 'things') return JSON.stringify((_p3.things || []).map(t => [t.kind, +t.x.toFixed(2), +t.y.toFixed(2), (t.p3 && t.p3.blocks || []).join(' ')]));
    if (what === 'replan') { p3Changed(); return 'planned again when you stand still'; }
    if (what === 'sheet') return _p3Sheet(a[0]);
    const f = _p3.reg.dev.get(what); if (f) return f(...a);
    return 'acc | door | things | replan | sheet | ' + [..._p3.reg.dev.keys()].join(' | ');
  } catch (e) { return String(e && e.stack || e); }
}
/** Console only: every villager drawn in a pose and view with their day's things, on a sheet over the page (for screenshots of the art). */
function _p3Sheet(spec) {
  const old = document.getElementById('p3-sheet'); if (old) { old.remove(); if (spec === 'off') return 'off'; }
  const [poses0, acc0] = String(spec || 'idle,give,greet,sing|crown').split('|'), poses = poses0.split(','), acc = acc0 || '';
  const el = document.createElement('div'); el.id = 'p3-sheet'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#e8e2cc;overflow:auto;display:grid;grid-template-columns:repeat(9,1fr);gap:4px;padding:8px';
  for (const pose of poses) for (const view of ['e', 's', 'n']) for (const r of VALE_FOLK) {
    const V = { id: r.id, row: r, drive: { p3prop: acc.includes('parcel') ? 'parcel' : '' } };
    _p3.accKey = _p3AccDay(); if (acc && acc !== 'parcel') _p3.acc.set(r.id, acc.replace(/,?parcel/, '')); else _p3.acc.delete(r.id);
    let svg = ''; try { svg = _vfrMarkup(V, pose, false, 1, false, view); } catch (e) { svg = ''; }
    const c = document.createElement('div'); c.style.cssText = 'background:#c8d8a8;border-radius:6px;text-align:center;font:10px sans-serif';
    c.innerHTML = `<svg viewBox="-40 -96 80 104" width="120" height="156">${svg}</svg><div>${r.id} ${pose} ${view}</div>`;
    el.appendChild(c);
  }
  _p3.accKey = '';
  document.body.appendChild(el);
  return 'sheet on (gardenP3Dev("sheet", "off") to close)';
}
