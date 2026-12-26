/* ============================================================
   FOLK TO PLAY WITH, step 6: have them round (your cottage exists now).
   - THE STROLL: once a day one of the house callers walks round your garden in the afternoon, stops at something you made (a decoration
     you put out, a tree you planted, a bed of flowers, your cottage) and, when you are near, says what they think. After three strolls to
     things they like, they pin a rosette on their favourite (friends see it: wd.ro).
   - THE INVITATION: "Come round for tea?" on a house caller's card (once a day, when you have a house). That afternoon they walk to your
     door (the base's door visit). Inside, at the knock, they come in as the housewarming callers do, sit on a free seat, have a cup of tea
     (on the nearest table), say a line about the piece they like best, sometimes straighten a picture ("Better."), thank you and go; the
     next day a wish comes in your mailbox. Out when they knock: you can go in together, or have tea on the step; missed altogether, they
     leave a note.
   - THE WISH: chosen from what your garden or house lacks, by kind and a place relation (a seat under a tree, a lamp by your door, a seat by
     the water, something for the birds, a plant or a rug indoors). Put out a thing that fits: they write to thank you, pin a rosette on it,
     and from then on drop in on their own about once a week in the afternoon.
   - A TEA PARTY: friends in your house when the visitor calls see the same visit (fx p3|tea) and get a slice of cake each.
   Rewards: the stroll +1 friendship (a day, when you are near); tea +1 and 1 XP, and their housewarming gift if they never brought it (the
   same ledger key hwg.<id>); a wish granted +2, two seed packets and the rosette; the tea party a slice each; the ribbon "Open house".
   Saved: p3st.<id> (strolls to things they like), p3sts (today's stroll: {d, id, k, said}), p3r.<id> (their rosette: [decor, x, y, day]),
   p3inv ({ id, d, t }), p3hr ([villager, day number, seed]: today's visit in your house), p3tea.<id> (had tea), p3wish.<id> ({ w, d, done }),
   p3drop.<id> (drops in since).
   ============================================================ */
const _p3r = { S: new Map(), teaNow: null, tea: null, strollT: 0, wishT: 0 };
const P3_CALLERS = Object.freeze(['thistle', 'pip', 'tam', 'bramble', 'quince', 'wick']);
/** What each house caller likes to see outdoors (decorations by catalogue category; 'tree', 'bed', 'house'). */
const P3_LIKES = Object.freeze({ thistle: ['seat', 'water', 'planter', 'house'], pip: ['water', 'angling', 'ornament', 'tree'], tam: ['wildlife', 'planter', 'bed', 'path'], bramble: ['structure', 'fence', 'ornament', 'house'], quince: ['planter', 'wildlife', 'bed', 'light'], wick: ['light', 'structure', 'seat', 'tree'] });
function _p3rHouse() { try { const H = typeof gardenHouseMine === 'function' ? gardenHouseMine() : null; return H && !H.visit && H.moved ? H : null; } catch (e) { return null; } }
function _p3rAwake(id, blk, m) { const row = VALE_FOLK_ROW.get(id), R = row && VALE_ROUTINES[row.routine], ch = R && R[blk]; return !!(ch && !ch.every(c => c[0] === 'sleep')); }
/* ---------- the stroll ---------- */
/** Today's stroller and the thing they stop at: { id, t: { x, y, w, k (what it is), d (decor id), uid }, stand } or null (seeded). */
function _p3rStrollToday(m) {
  if (_p3r.stroll && _p3r.stroll.d === m.today) return _p3r.stroll.s;
  const pick = P3_CALLERS.filter(id => _p3rAwake(id, 'afternoon', m) && (typeof _p3fRows !== 'function' || _p3fRows(m).includes(id)));
  let s = null;
  if (pick.length) {
    const id = pick[p3Seed('stroll', m.today) % pick.length], cands = _p3rYours(m);
    if (cands.length) {
      const likes = P3_LIKES[id] || [], liked = cands.filter(c => likes.includes(c.k)), pool = liked.length && p3Seed('like', m.today) % 3 ? liked : cands;
      const t = pool[p3Seed('thing', m.today + id) % pool.length], stand = _p3rStandBy(t);
      if (stand) s = { id, t, stand };
    }
  }
  _p3r.stroll = { d: m.today, s };
  return s;
}
/** What you made, in open land: decorations you put out, trees you planted (grown), a bed of three or more plants, your house's front. */
function _p3rYours(m) {
  const out = [];
  try { for (const t of gardenAffordThings()) { if (t.src !== 'decor' || !t.decor) continue; const def = gardenDecor(t.decor); if (!def || def.layer === 'ground') continue; out.push({ x: t.x, y: t.y, w: t.w || 1, k: def.cat, d: t.decor, uid: t.id, cx: Math.round(t.x - (t.w || 1) / 2), cy: Math.round(t.y - (t.h || 1)), name: String(def.name || '').toLowerCase() }); } } catch (e) { /* none */ }
  try {
    for (const p of m.plants || []) if (p.def && p.def.cat === 'tree' && p.stage >= 2) out.push({ x: p.x + p.fp / 2, y: p.y + p.fp, w: Math.max(1, p.fp), k: 'tree', d: '', uid: p.uid, name: String(p.def.name || 'tree').toLowerCase() });
    const small = (m.plants || []).filter(p => p.def && p.def.cat !== 'tree');
    for (const p of small) { const near = small.filter(q => Math.hypot(q.x - p.x, q.y - p.y) < 2.5); if (near.length >= 3 && !out.some(o => o.k === 'bed' && Math.hypot(o.x - p.x, o.y - p.y) < 4)) out.push({ x: p.x + 0.5, y: p.y + 1, w: 2, k: 'bed', d: '', uid: 'bed-' + p.uid, name: 'flower bed' }); }
  } catch (e) { /* none */ }
  const H = _p3rHouse(); if (H) out.push({ x: H.door.x, y: H.door.y, w: 2, k: 'house', d: '', uid: 'house', name: String(H.name || 'cottage').toLowerCase() });
  return out.filter(c => { try { return !gardenZoneLockAt(Math.floor(c.x), Math.floor(c.y)); } catch (e) { return true; } });
}
/** A stand beside a thing you made: to one side of its drawn foot, clear of everything drawn. */
function _p3rStandBy(t) {
  const hw = (t.w || 1) / 2;
  for (const [dx, dy] of [[hw + 0.6, 0.2], [-(hw + 0.6), 0.2], [hw + 0.4, 0.8], [-(hw + 0.4), 0.8], [0, 1.2], [hw + 1, -0.2], [-(hw + 1), -0.2]]) { const x = t.x + dx, y = t.y + dy; if (p3StandOk(x, y)) return { x, y }; }
  return null;
}
p3On('things', (m) => {
  const s = _p3rStrollToday(m); if (!s) return [];
  return [p3Place('st-' + s.id, 'stroll', s.id, s.stand.x, s.stand.y, { blocks: ['afternoon'], w: 14, act: 'look', look: { x: s.t.x, y: s.t.y - 0.4 }, p3: { mix: true, dry: true } })];
});
/** When you are near the stroller at your thing: what they think, once a day, and +1 friendship; three liked ones: a rosette. */
function _p3rStrollTick(m) {
  const s = _p3rStrollToday(m); if (!s) return;
  const W = _p3W(), st = W.p3sts && W.p3sts.d === m.today ? W.p3sts : null; if (st && st.said) return;
  const V = p3V(s.id); if (!V || !V.arrived || !V.entry || V.entry.act !== 'p3:stroll:' + s.id || typeof _gw === 'undefined' || Math.hypot(_gw.px - V.x, _gw.py - V.y) > 8) return;
  const words = Object.assign({}, P3_STROLL_WORDS['*'], P3_STROLL_WORDS[s.id] || {}), line = words[s.t.k] || words.ornament;
  W.p3sts = { d: m.today, id: s.id, k: s.t.k, said: 1 };
  const liked = (P3_LIKES[s.id] || []).includes(s.t.k);
  if (liked) { W['p3st.' + s.id] = (Number(W['p3st.' + s.id]) || 0) + 1; W['p3stl.' + s.id] = s.t.d ? [s.t.d, s.t.cx, s.t.cy] : null; }
  const up = p3Friend(s.id, 1, 'stroll.' + s.id); _p3Save();
  p3Ambient(`${p3Name(s.id)}: “${line}”` + (up && up.length ? ' ' + up[0] : ''), 8000);
  if (liked && Number(W['p3st.' + s.id]) >= 3 && !W['p3r.' + s.id] && W['p3stl.' + s.id]) _p3rRosette(s.id, W['p3stl.' + s.id]);
}
/** A rosette pinned on a decoration (a small painted rosette on it: friends see it). */
function _p3rRosette(id, at) {
  const W = _p3W(); if (!at || !at[0]) return false;
  W['p3r.' + id] = [at[0], at[1], at[2], _p3Today()]; _p3Save();
  setTimeout(() => p3Ambient(P3_WISH_SAY.rosette(p3Name(id)), 7000), 1600);
  _p3rRosettesUp(_p3M());
  return true;
}
/** The rosettes on your things (or, on a visit, your friend's from their snapshot's wd.ro). */
function _p3rRosetteList(m) {
  if (m && m.visit) { const ro = (m.visit.snap && m.visit.snap.wd && m.visit.snap.wd.ro) || []; return ro.map(r => ({ d: r[0], x: r[1], y: r[2], who: r[3] })); }
  const W = _p3W(), out = []; for (const id of P3_CALLERS) { const r = W['p3r.' + id]; if (Array.isArray(r) && r[0]) out.push({ d: r[0], x: r[1], y: r[2], who: id }); } return out;
}
function _p3rRosetteSvg(who) {
  const c = { thistle: ['#a85a6a', '#e8a0a8'], pip: ['#3f7fa8', '#8ac0e0'], tam: ['#6e8a4e', '#a8c878'], bramble: ['#8a4a34', '#d88a6a'], quince: ['#d8b84a', '#f4e08a'], wick: ['#8a6a44', '#d8b890'] }[who] || ['#c8402a', '#f6d860'];
  let s = '<g transform="translate(0 -2)">';
  for (const sd of [-1, 1]) s += `<path d="M${sd * 1.2} 1.6l${sd * 2.6} 6.4l${-sd * 1.4} -1.2l${-sd * 1.4} 1.8l${-sd * .3} -6.4z" fill="${sd < 0 ? c[0] : c[1]}"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, a2 = (i + 1) / 12 * Math.PI * 2; s += `<path d="M0 -4L${(Math.cos(a) * 4.2).toFixed(2)} ${(-4 + Math.sin(a) * 4.2).toFixed(2)}L${(Math.cos(a2) * 3.9).toFixed(2)} ${(-4 + Math.sin(a2) * 3.9).toFixed(2)}z" fill="${i % 2 ? c[0] : c[1]}"/>`; }
  return s + `<circle cy="-4" r="2.2" fill="#fff6dc"/><circle cx="-.6" cy="-4.6" r=".8" fill="#ffffff" opacity=".7"/></g>`;
}
function _p3rRosettesUp(m) {
  if (!m) return;
  const want = new Map();
  let T = []; try { T = gardenAffordThings(); } catch (e) { T = []; }
  for (const r of _p3rRosetteList(m)) {
    const t = T.find(q => q.src === 'decor' && q.decor === r.d && Math.abs(Math.round(q.x - (q.w || 1) / 2) - r.x) <= 1 && Math.abs(Math.round(q.y - (q.h || 1)) - r.y) <= 1); if (!t) continue;
    let h = 1; try { const w = GardenNative.world(), rec = w && w.entities instanceof Map ? w.entities.get('decor:' + t.id) || w.entities.get(t.id) : null; if (rec && rec.bounds && rec.bounds.height) h = rec.bounds.height / GARDEN_WORLD.cellH; } catch (e) { /* not drawn yet */ }
    want.set(r.who + '|' + t.id, { x: t.x + Math.min(0.42, (t.w || 1) * 0.3), y: t.y + 0.02, lift: Math.round(Math.max(0.5, Math.min(2.4, h * 0.62)) * GARDEN_WORLD.cellH), who: r.who });
  }
  for (const [k, S] of _p3r.S) if (!want.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p3r.S.delete(k); }
  for (const [k, o] of want) if (!_p3r.S.has(k)) { try { _p3r.S.set(k, wdSprite({ id: 'p3ro-' + k.replace(/[^a-z0-9-]/gi, ''), x: o.x, y: o.y, still: true, ground: false, hit: 0, svg: _p3rRosetteSvg(o.who), lift: o.lift, update() { } })); } catch (e) { /* no stage */ } }
}
p3On('wire', (w, out) => { const ro = []; for (const id of P3_CALLERS) { const r = w['p3r.' + id]; if (Array.isArray(r) && r[0] && Number.isInteger(r[1]) && Number.isInteger(r[2])) ro.push([r[0], r[1], r[2], id]); } if (ro.length) out.ro = ro.slice(0, 6); const hr = w.p3hr; if (Array.isArray(hr) && hr[1] === p3DayNum(_p3Today())) out.hr = hr.slice(0, 3); });
/* ---------- the invitation ---------- */
p3On('talk', (row, F, m, lines, actions) => {
  const id = row.id; if (m.visit || !P3_CALLERS.includes(id) || !_p3rHouse()) return;
  const W = _p3W(); if (W.p3inv && W.p3inv.d === m.today) return;
  if (!F || !F.met) return;
  actions.push({ label: P3_INVITE.ask, run: (T) => {
    const mins = typeof _vfrMinute === 'function' ? _vfrMinute() : 720, H = VALE_BLOCK_HOURS[m.season] || VALE_BLOCK_HOURS.spring;
    const aft = H.afternoon, t = mins < aft[0] * 60 ? Math.round(aft[0] * 60 + 30) : Math.min(Math.round(H.dusk[1] * 60) - 40, Math.round(mins + 45));
    if (t <= mins - 5) { T.say('Not today, I think. It’s getting late. Ask me again tomorrow?', []); return; }
    _p3W().p3inv = { id, d: m.today, t }; _p3Save();
    T.say((P3_INVITE.yes[id] || P3_INVITE.soon) + (mins >= aft[0] * 60 ? ' ' + P3_INVITE.soon : ''), []);
  } });
});
/** Their door visit, at the hour they said (priority 3): out, you can go in together or have tea on the step; missed, a note. */
function _p3rInviteTick(m) {
  const W = _p3W(), inv = W.p3inv; if (!inv || inv.d !== m.today || inv.done) return;
  if (typeof _hsInside === 'function' && _hsInside()) return;   // (you are in: the knock comes in the room, gardenP3RoomFrame)
  p3DoorWant(inv.id, 'invite', { minute: inv.t, until: inv.t + 200, cancel: () => { const I = _p3W().p3inv; return !I || I.id !== inv.id || !!I.done; }, arrive: (V, done) => {
    try { wdTalk({ name: p3Name(inv.id), art: p3Art(inv.id), lines: [P3_INVITE.inTalk], at: { x: V.x, y: V.y }, bye: 'Not today', actions: [
      { label: P3_INVITE.goIn, primary: true, run: () => { wdTalkClose(true); _p3r.teaNow = { id: inv.id, t: performance.now() }; done(true); try { gardenHouseGo(); } catch (e) { /* the door is there */ } } },
      { label: P3_INVITE.outside, run: (T) => { _p3rTeaDone(inv.id, false); T.say(P3_INVITE.outsideLine, []); done(true); } },
    ], onClose: () => done(true) }); } catch (e) { done(true); }
  }, missed: () => { const W2 = _p3W(); if (W2.p3inv) { W2.p3inv.done = 1; W2.p3inv.out = 1; _p3Save(); } p3Ambient(P3_INVITE.outNote(p3Name(inv.id)), 8000); } });
}
/** Tea had: friendship, XP, their housewarming present if they never brought one, a wish tomorrow. */
function _p3rTeaDone(id, inside) {
  const W = _p3W(), today = _p3Today(); if (W.p3inv && W.p3inv.id === id) W.p3inv.done = 1;
  W['p3tea.' + id] = today; W.p3hr = [id, p3DayNum(today), p3Seed(id, today) % 9999];
  const up = p3Friend(id, 1, 'tea.' + id); p3Xp('tea', 1);
  let gift = ''; try { const c = typeof HOUSE_CALLERS !== 'undefined' ? HOUSE_CALLERS.find(x => x.id === id) : null; if (c && inside && typeof _hsWarmGift === 'function' && !_gdG().led['hwg.' + id]) gift = _hsWarmGift(c); } catch (e) { gift = ''; }
  if (!W['p3wish.' + id]) W['p3wish.' + id] = { w: _p3rWishFor(id), d: today };
  _p3Save();
  setTimeout(() => p3Ambient(P3_TEA_SAY.thanks(p3Name(id)) + (gift ? ' ' + gift : '') + (up && up.length ? ' ' + up[0] : ''), 7000), inside ? 400 : 2400);
}
/* ---------- inside: the knock, in, a seat, a cup, a line, maybe a picture straightened, goodbye (the housewarming's own actors) ---------- */
p3On('room', (R, S) => {
  if (!_p3r.teaNow || performance.now() - _p3r.teaNow.t > 20000 || gpVisiting()) return;
  const id = _p3r.teaNow.id; _p3r.teaNow = null;
  setTimeout(() => { if (_grm.S === S && _hsInside() && !S.warm && !S.p3) _p3rTeaStart(R, S, id, false); }, 1800);
});
p3On('roomFrame', (R, S, dt) => {
  if (S.p3) { _p3rTeaFrame(R, S, dt); return; }
  if (gpVisiting() || S.warm || !_hsNative()) return;
  const W = _p3W(), inv = W.p3inv, mins = typeof _vfrMinute === 'function' ? _vfrMinute() : 0;
  if (inv && inv.d === _p3Today() && !inv.done && mins >= inv.t && mins < inv.t + 200 && R.slot === 0) { inv.done = 1; _p3Save(); _p3rTeaStart(R, S, inv.id, false); }
});
function _p3rTeaStart(R, S, id, guest) {
  if (S.p3 || S.warm) return;
  const s = _hsNative(); if (!s) return;
  S.p3 = { id, step: 'knock', t: 0, guest: !!guest, R };
  if (!guest) p3Fx('tea', { i: id });
}
function _p3rSeat(S) {
  for (const p of S.pieces) { const def = gardenDecor(p.d), sh = houseShape(def); if (sh && (sh.fk === 'seat') && !(p.z > 0)) return { p, sh }; }
  return null;
}
function _p3rTable(S, x) {
  let best = null, bd = 1e9; for (const p of S.pieces) { const def = gardenDecor(p.d), sh = houseShape(def); if (!sh || sh.fk !== 'table' || !sh.top) continue; const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = { p, sh }; } } return best;
}
function _p3rLiked(S, id) {
  const c = typeof HOUSE_CALLERS !== 'undefined' ? HOUSE_CALLERS.find(x => x.id === id) : null; if (!c) return { kind: 'none' };
  for (const kind of c.likes) { if (kind === 'window' || kind === 'fire') { const sh = S.shell || HOUSE_SHELL; if (kind === 'window' || sh.fire) return { kind }; continue; } const p = S.pieces.find(q => { const s2 = houseShape(gardenDecor(q.d)); return s2 && s2.fk === kind; }); if (p) return { kind, p }; }
  return { kind: 'none' };
}
function _p3rSitArt(id) { const row = VALE_FOLK_ROW.get(id) || { cast: id }; let svg = typeof gardenCastSvg === 'function' ? gardenCastSvg(row.cast) : ''; return svg.replace(/class="gca gca-(walk|idle)/, 'class="gca gca-$1 gca-sit'); }
function _p3rCupSvg() { return '<ellipse cx="0" cy="0" rx="7" ry="2" fill="#e8eef2"/><path d="M-4.6 -7.6h9.2l-1 7h-7.2z" fill="#f4f0e8"/><path d="M-4.6 -7.6h9.2" stroke="#c8d4dc" stroke-width="1"/><path d="M4.4 -6q4 .4 2.6 3.6q-1 1.4 -3 1" fill="none" stroke="#f4f0e8" stroke-width="1.4"/><path d="M-3 -10q-1 -3 1 -5M1 -10q-1 -3 1 -5" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".6"/><path d="M-3.8 -6.6h7.6" stroke="#a86a3e" stroke-width="1.6" opacity=".8"/>'; }
function _p3rTeaFrame(R, S, dt) {
  const T = S.p3, s = _hsNative(); if (!T || !s) { S.p3 = null; return; }
  T.t += dt;
  const sh = S.shell || HOUSE_SHELL, name = p3Name(T.id).replace(/^The /, '');
  if (T.step === 'knock') {
    if (!T.knocked) { T.knocked = 1; _grmSay(P3_INVITE.knock(name), 3200); try { gpTone([196, 220], { force: true, len: .09, vol: .07 }); } catch (e) { /* no sound */ } }
    if (T.t > 1.6) { T.step = 'in'; T.t = 0; const c = { id: T.id }; T.V = _hsWarmActor(s, c, sh.stand.x, sh.stand.y + 6); const seat = _p3rSeat(S); T.seat = seat; const to = seat ? { x: seat.p.x + (seat.p.x > 480 ? -2 : 2), y: seat.p.y + 3 } : _grmClamp(480, 500); T.V.tx = to.x; T.V.ty = to.y; }
    return;
  }
  if (T.step === 'in') {
    if (_hsWarmWalk(T.V, dt)) return;
    T.step = 'sit'; T.t = 0;
    if (T.seat) { try { const scene = s.context.scene, h = GardenNativeArt.create(scene, _p3rSitArt(T.id), {}); T.V.root.add(h.root); T.V.sit = h; T.V.stand.root.setVisible(false); T.V.walk.root.setVisible(false); h.root.setScale(EE.fig * T.V.face, EE.fig); const top = (typeof gardenCastTop === 'function' ? gardenCastTop((VALE_FOLK_ROW.get(T.id) || {}).cast || T.id) : 50) * EE.fig; h.root.y = -Math.max(0, Math.round(T.seat.sh.h * 0.42 - top * 0.3)); T.V.root.setDepth(1000 + T.seat.p.y + 1); } catch (e) { /* stood beside it */ } }
    const tb = _p3rTable(S, T.V.x);
    try { const scene = s.context.scene, cup = GardenNativeArt.create(scene, _p3rCupSvg(), {}), cx = tb ? tb.p.x + (T.V.x < tb.p.x ? -14 : 14) : T.V.x + 12, cy = tb ? tb.p.y - tb.sh.top.h : T.V.y - 30; cup.root.setPosition(cx, cy).setScale(EE.fig).setDepth(1000 + (tb ? tb.p.y + 0.5 : T.V.y + 2)); s.root.add(cup.root); T.cup = cup; } catch (e) { /* tea in their hands */ }
    _grmSay(P3_TEA_SAY.cup, 2600);
    return;
  }
  if (T.step === 'sit') {
    if (T.t > 3 && !T.said) { T.said = 1; const L = _p3rLiked(S, T.id), lines = P3_TEA_LINES[T.id] || {}; T.liked = L; _grmSay(`${name}: “${lines[L.kind] || lines.none || 'Lovely tea.'}”`, 5200); _hsWarmBob(T.V); }
    if (T.t > 9 && !T.picture && T.liked && T.liked.kind === 'picture' && T.liked.p) {
      T.picture = 1; const it = S.imgs.get(T.liked.p.u);
      if (it && it.im && it.im.active && gardenMotionOn()) { try { s.context.scene.tweens.add({ targets: it.im, angle: { from: -5, to: 0 }, duration: 700, ease: 'Back.easeOut' }); } catch (e) { /* still */ } }
      _grmSay(`${name}: “${P3_TEA_SAY.better}”`, 2600);
    }
    if (T.t > (T.picture ? 13 : 10)) {
      T.step = 'out'; T.t = 0; const lines = P3_TEA_LINES[T.id] || {};
      _grmSay(`${name}: “${lines.bye || 'Thank you for having me.'}”`, 4200);
      if (T.V.sit) { try { T.V.sit.destroy(); } catch (e) { /* gone */ } T.V.sit = null; T.V.posed = false; _hsWarmPose(T.V, false); }
      T.V.tx = sh.stand.x; T.V.ty = sh.stand.y + 6;
      if (!T.guest) _p3rTeaDone(T.id, true);
      else if (typeof _hsGive === 'function') { const got = _hsGive('p3.teaparty', { 'dish:honey-cake': 1 }); if (got) setTimeout(() => { try { _grmSay(P3_TEA_SAY.slice, 5000); } catch (e) { /* quiet */ } }, 4600); }
      if (!T.guest && typeof _grm !== 'undefined' && _grm.m && _grm.m.size) { const got = p3Grant('teaparty-' + _p3Today(), { 'dish:honey-cake': 1 }); if (got) setTimeout(() => { try { _grmSay(P3_TEA_SAY.slice, 5000); } catch (e) { /* quiet */ } }, 4600); }
    }
    return;
  }
  if (T.step === 'out') {
    if (!_hsWarmWalk(T.V, dt) || T.t > 8) { _hsWarmActorGone(T.V); if (T.cup) { try { T.cup.destroy(); } catch (e) { /* gone */ } } S.p3 = null; }
  }
}
/** A friend inside your house hears the visit begin: the same visitor on their screen. */
p3On('guest', (ev) => { try { if (!ev || !P3_CALLERS.includes(ev.i) || !_hsInside() || !_grm.S || _grm.S.p3) return; _p3rTeaStart(_grm.R, _grm.S, ev.i, true); } catch (e) { /* they will hear about it */ } }, 'tea');
/* ---------- wishes, the letters, drop-ins ---------- */
/** A wish from what your garden or house lacks (the first, in a seeded order, that is not already so). */
function _p3rWishFor(id) { const ids = Object.keys(P3_WISHES), start = p3Seed('wish', id) % ids.length; for (let k = 0; k < ids.length; k++) { const w = ids[(start + k) % ids.length]; if (!_p3rWishMet(w)) return w; } return ids[start]; }
function _p3rSeatKind(t) { return ['bench', 'seat', 'log-seat', 'chair', 'p3-log-bench', 'stump'].includes(t.kind); }
function _p3rWishMet(w) {
  let T = []; try { T = gardenAffordThings(); } catch (e) { return false; }
  const door = p3Door(), mine = T.filter(t => t.src === 'decor');
  const wet = (x, y, r) => { for (let a = 0; a < 8; a++) { const tt = gardenTerrainAt(x + Math.cos(a * Math.PI / 4) * r, y + Math.sin(a * Math.PI / 4) * r); if (tt === 'water' || tt === 'deep') return true; } return false; };
  if (w === 'shade-seat') { const trees = T.filter(t => /tree|oak/.test(t.kind || '')); let painted = []; try { painted = typeof _gwPaintedTrunks === 'function' ? (_gwPaintedTrunks(gardenIslandData()) || []).map(b => ({ x: (b.x0 + b.x1) / 2, y: b.y1 })) : []; } catch (e) { painted = []; } return mine.some(s => _p3rSeatKind(s) && (trees.some(t => Math.hypot(t.x - s.x, t.y - s.y) < 2.2) || painted.some(t => Math.hypot(t.x - s.x, t.y - s.y) < 2.2))); }
  if (w === 'door-lamp') return !!door && mine.some(t => (t.kind === 'lamp' || /lamp|lantern|light/.test(t.decor || '')) && Math.hypot(t.x - door.x, t.y - door.y) < 3);
  if (w === 'water-seat') return mine.some(s => _p3rSeatKind(s) && wet(s.x, s.y, 2.6));
  if (w === 'bird-table') return !!door && mine.some(t => (t.kind === 'bath' || /bird/.test(t.decor || '')) && Math.hypot(t.x - door.x, t.y - door.y) < 6);
  if (w === 'house-plant' || w === 'house-rug') { const fk = w === 'house-plant' ? 'plant' : 'rug'; try { return Object.values(_gdG().hf || {}).some(p => { const sh = p && houseShape(gardenDecor(p.d)); return sh && sh.fk === fk; }); } catch (e) { return false; } }
  return false;
}
/** The thing that met a wish (for its rosette): a decoration's [id, x, y], or null for a wish inside the house. */
function _p3rWishThing(w) {
  let T = []; try { T = gardenAffordThings(); } catch (e) { return null; }
  const door = p3Door(), mine = T.filter(t => t.src === 'decor' && t.decor);
  const pick = mine.find(t => (w === 'door-lamp' && door && (t.kind === 'lamp' || /lamp|lantern|light/.test(t.decor)) && Math.hypot(t.x - door.x, t.y - door.y) < 3) || ((w === 'shade-seat' || w === 'water-seat') && _p3rSeatKind(t)) || (w === 'bird-table' && (t.kind === 'bath' || /bird/.test(t.decor))));
  return pick ? [pick.decor, Math.round(pick.x - (pick.w || 1) / 2), Math.round(pick.y - (pick.h || 1))] : null;
}
function _p3rWishTick(m) {
  const W = _p3W();
  for (const id of P3_CALLERS) {
    const wi = W['p3wish.' + id]; if (!wi || !wi.w || wi.done || !wi.sent) continue;
    if (!_p3rWishMet(wi.w)) continue;
    wi.done = m.today; W['p3drop.' + id] = m.today;
    const up = p3Friend(id, 2, ''); const at = _p3rWishThing(wi.w); if (at && !W['p3r.' + id]) _p3rRosette(id, at);
    _p3Save();
    p3Ambient(`${p3Name(id)} has seen what you did. “${P3_WISHES[wi.w].done}”` + (up && up.length ? ' ' + up[0] : ''), 9000);
  }
}
p3On('letters', (H, M) => {
  const W = _p3W(), today = _p3Today();
  for (const id of P3_CALLERS) {
    const inv = W.p3inv;
    if (inv && inv.id === id && inv.out && inv.d && !M['hl-p3-out-' + id + '-' + inv.d]) return _p3rLetter('hl-p3-out-' + id + '-' + inv.d);
    const wi = W['p3wish.' + id];
    if (wi && wi.w && !wi.sent && wi.d < today) { wi.sent = today; _p3Save(); return _p3rLetter('hl-p3-wish-' + id + '-' + wi.d + '-' + wi.w); }
    if (wi && wi.done && wi.done < today && !M['hl-p3-thx-' + id + '-' + wi.d]) return _p3rLetter('hl-p3-thx-' + id + '-' + wi.d);
  }
  return null;
});
p3On('letterOf', (id) => _p3rLetter(id));
function _p3rLetter(id) {
  let m = /^hl-p3-wish-([a-z]+)-(\d{4}-\d{2}-\d{2})-([a-z-]+)$/.exec(id);
  if (m && P3_WISHES[m[3]]) return { id, from: p3Name(m[1]), text: [P3_WISH_SAY.open(p3Name(m[1])), P3_WISHES[m[3]].t, 'No hurry. Whenever you like. I only mention it.'], sign: p3Name(m[1]) };
  m = /^hl-p3-out-([a-z]+)-(\d{4}-\d{2}-\d{2})$/.exec(id);
  if (m) return { id, from: p3Name(m[1]), text: [P3_WISH_SAY.out[m[1]] || 'Called round. You were out.'], sign: p3Name(m[1]) };
  m = /^hl-p3-thx-([a-z]+)-(\d{4}-\d{2}-\d{2})$/.exec(id);
  if (m) return { id, from: p3Name(m[1]), text: [P3_WISH_SAY.thanks, 'Two packets of seeds enclosed, for wherever you like.'], sign: p3Name(m[1]), seeds: 2 };
  return null;
}
/** Granted a wish: they drop in on their own about once a week (a seeded weekday afternoon: the door visit, priority 5). */
function _p3rDropTick(m) {
  const W = _p3W();
  for (const id of P3_CALLERS) {
    if (!W['p3drop.' + id] || W['p3dpd.' + id] === m.today || p3Weekday(m.today) !== p3Seed('drop', id) % 7) continue;
    p3DoorWant(id, 'drop', { minute: Math.round((VALE_BLOCK_HOURS[m.season] || VALE_BLOCK_HOURS.spring).afternoon[0] * 60 + 20), arrive: (V, done) => {
      W['p3dpd.' + id] = m.today; const up = p3Friend(id, 1, 'drop.' + id); _p3Save();
      try { wdTalk({ name: p3Name(id), art: p3Art(id), lines: ['Just dropping in! I was passing. I wasn’t passing. I came specially.'].concat(up && up.length ? [up[0]] : []), actions: [], at: { x: V.x, y: V.y }, bye: 'Lovely to see you', onClose: () => done(true) }); } catch (e) { done(true); }
    } });
  }
}
p3On('tick', (m, n) => {
  if (n % 5 === 2) { try { _p3rRosettesUp(m); } catch (e) { /* drawn next time */ } }
  if (m.visit) return;
  try { _p3rStrollTick(m); } catch (e) { console.error('[p3folk] stroll', e); }
  try { _p3rInviteTick(m); } catch (e) { console.error('[p3folk] invite', e); }
  if (n % 30 === 7) { try { _p3rWishTick(m); _p3rDropTick(m); } catch (e) { console.error('[p3folk] wish', e); } }
});
p3On('end', () => { for (const S of _p3r.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3r.S.clear(); });
p3On('facts', () => { const W = _p3W(); return { p3Tea: P3_CALLERS.filter(id => W['p3tea.' + id]).length }; });
p3On('dev', (what, id) => {
  const m = _p3M(), W = _p3W();
  if (what === 'invite') { const mins = typeof _vfrMinute === 'function' ? _vfrMinute() : 720; W.p3inv = { id: id || 'quince', d: m.today, t: Math.round(mins + 1) }; delete W.p3dv; _p3Save(); return 'invited ' + (id || 'quince') + ' for a minute from now'; }
  if (what === 'tea') { if (!_hsInside()) return 'go into your house first'; _p3rTeaStart(_grm.R, _grm.S, id || 'quince', false); return 'tea'; }
  if (what === 'wish') { const who = id || 'quince'; W['p3wish.' + who] = { w: _p3rWishFor(who), d: '2000-01-01' }; delete (_gdG().hs.mail || {})['x']; _p3Save(); return JSON.stringify(W['p3wish.' + who]); }
  if (what === 'stroll') { _p3r.stroll = null; p3Changed(); return JSON.stringify(_p3rStrollToday(m)); }
  return JSON.stringify({ stroll: _p3rStrollToday(m), inv: W.p3inv || null, wishes: P3_CALLERS.map(c => [c, W['p3wish.' + c] || null]) });
}, 'round');
