/* ============================================================
   THE CITY AS SOMETHING YOU CAN RUN, 4: SCENES. What happens when you do not only read about it:
     civicStreetNow() -> [{id, k, a, x, y}]   the trouble that is in the streets at this hour, and where
     civicStreet(id)     walk up to it: what you see, and what you can do     civicChase(id)   a purse, a thin young man and three lanes
     civicKnock(at)      a door in that quarter (a petition or your own name)      civicHustings()   the square, and the people at the back of it
     civicCell()         a blanket and one opinion      civicDesk()   the mayor's paper of the day      civicClerk(who)   a word with Thacke, Vell, Pryor
   Every end of a scene is one op to whoever keeps the books (civicDo). Places come from uses and kinds of quarter in the plan.
   ============================================================ */
const _cvs = { spots: new Map(), spotOf: null, doors: null, chase: null, said: new Map(), knocked: new Set(), show: null };
/** All street doors of the plan: {x, y (a step in front), nx, ny, lot, use, at (quarter)}. */
function civicDoors() {
  const P = typeof window !== 'undefined' && window.GardenCity7 || null; if (_cvs.doors && _cvs.spotOf === P) return _cvs.doors; _cvs.spotOf = P; _cvs.spots.clear(); const of = new Map(); for (const D of civicDistricts()) for (const id of D.lots) of.set(id, D.id); _cvs.doors = [];
  for (const l of P && P.lots || []) { const d = cityDoorOf(l); _cvs.doors.push({ x: d.x + d.nx * .9, y: d.y + d.ny * .9, wx: d.x, wy: d.y, nx: d.nx, ny: d.ny, lot: l.id, use: l.use, at: of.get(l.id) || '' }); } return _cvs.doors;
}
const CV_SHOPLESS = new Set(['home', 'flats', 'hospital', 'school', 'library', 'mission', 'clinic', 'watch-house', 'soup-kitchen', 'red-house', 'mill', 'boathouse', 'washhouse']);
/** Where a thing of this kind happens in this quarter: always the same place for the same seed, on every screen. */
function civicSpot(seed, at, kind) {
  const key = seed + '|' + at; const had = _cvs.spots.get(key); if (had && _cvs.doors) return had; let L = civicDoors().filter(d => d.at === at); if (!L.length) return { x: 0, y: 0, ok: false }; const want = kind === 'burglary' || kind === 'cart' || kind === 'pickpocket' ? (d) => !CV_SHOPLESS.has(d.use) : kind === 'raid' || kind === 'bribe' ? (d) => d.use === 'red-house' : kind === 'fight' ? (d) => /tavern|cabaret|night-cafe|shebeen/.test(d.use) : kind === 'eviction' ? (d) => d.use === 'home' || d.use === 'flats' : null; if (want && L.some(want)) L = L.filter(want);
  for (let i = 0; i < 8; i++) { const d = L[(cvHash(key) + i * 5) % L.length], x = d.x + d.nx * .9, y = d.y + d.ny * .9, p = _gwFree(x, y) ? { x, y } : _gwNearestFreePt(x, y, 2); if (p) { const r = { x: p.x, y: p.y, wx: d.wx, wy: d.wy, nx: d.nx, ny: d.ny, lot: d.lot, ok: true }; _cvs.spots.set(key, r); return r; } } return { x: 0, y: 0, ok: false };
}
const _cvHourIn = (h, a, b) => (a <= b ? h >= a && h < b + 1 : h >= a || h < b + 1);
/** What is going on in the streets now. The hour in the book is about when it starts; it goes on for as long as such things do. */
function civicStreetNow() {
  if (!civicOnMap() || !civicReady()) return []; const h = _gsHour(), out = []; for (const k of civicKeys('in.')) { const r = civicGet(k); if (r.st !== 0) continue; const T = CV_TROUBLE.find(t => t.id === r.k) || _cv.extra && _cv.extra.get(r.k); if (!T || !_cvHourIn(h, T.h[0], T.h[1])) continue; const id = k.slice(3), s = civicSpot(id, r.a, r.k); if (s.ok) out.push(Object.assign({ id, k: r.k, a: r.a }, s)); } return out;
}
/** CRIME and others may add a kind of street trouble: {id, at, h: [from, to], if(rows), see, words, who, lines, ways: [[how, label, what happens]], fix: {how: {di, crime, corr, rep, news}}, run(id)}. */
function civicTrouble(o) { if (!o || !_cvId(o.id) || !o.h) return false; (_cv.extra = _cv.extra || new Map()).set(o.id, o); return true; }

/* ---------- walking up to it ---------- */
const _cvDone = (id, how) => civicDo({ o: 'in', k: id, b: how });
function civicStreet(id) {
  const r = civicGet('in.' + id); if (!r || r.st) { gardenToast('It is over. A few people are still explaining it to each other.', { icon: 'message-circle' }); return; } const X = _cv.extra && _cv.extra.get(r.k); if (X && X.run) { X.run(id, r); return; } const S = X || CV_STREET[r.k]; if (!S) return; if (S.chase && !(_cvs.chase && _cvs.chase.got)) { civicChase(id); return; } _cvStreetCard(id, S, r);
}
function _cvStreetCard(id, S, r) {
  usCard({ name: S.who, title: S.see, lines: S.lines, cls: 'cv-ask', actions: S.ways.map(([how, label, after]) => ({ label, run: (close) => { close(); _cvDone(id, how); const w = (CV_FIX[r.k] && CV_FIX[r.k][how] || {}).wanted; usCard({ title: '', lines: [after], cls: 'cv-ask', actions: [{ label: w ? 'Oh dear' : 'Go on', primary: 1, run: (c2) => { c2(); if (w) setTimeout(() => civicArrest(w), 350); } }] }); } })), note: '' });
}
/* ---------- the chase ---------- */
const _cvPace = () => GW_SPEED.run / GARDEN_WORLD.cellW;
/** Three corners of the same quarter, joined by the paths that feet can take. Sent as numbers, so that everybody runs after the same man. */
function _cvChasePath(id, r, from) {
  const L = civicDoors().filter(d => d.at === r.a), out = [[from.x, from.y]]; let at = from; for (let i = 0; i < 5 && out.length < 34; i++) { const far = L.filter(d => { const q = Math.hypot(d.x - at.x, d.y - at.y); return q > 9 && q < 26; }), d = far.length ? far[cvHash(id + '|run' + i) % far.length] : null; if (!d) break; const to = _gwNearestFreePt(d.x + d.nx, d.y + d.ny, 2), p = to && _gwRoute(at, to); if (!p || !p.length) continue; for (const q of p) out.push([q.x, q.y]); at = { x: p[p.length - 1].x, y: p[p.length - 1].y }; }
  return out.slice(0, 40).map(p => p.map(n => Math.round(n * 10)).join(',')).join(';');
}
function civicChase(id) { const r = civicGet('in.' + id); if (!r || r.st || _cvs.chase) return; const s = civicSpot(id, r.a, r.k), p = _cvChasePath(id, r, s); if (p.split(';').length < 3) { _cvStreetCard(id, CV_STREET[r.k], r); return; } civicAsk('civic', 'chase', { id, p }); }
/** Somebody has started running after him: every page in the garden runs the same man along the same line. */
function _cvChaseOn(v) {
  if (!v || !v.id || typeof v.p !== 'string') return; const P = v.p.split(';').map(q => q.split(',').map(n => Number(n) / 10)).filter(q => q.length === 2 && q.every(Number.isFinite)); if (P.length < 2) return; let L = 0; const at = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], (P[i][1] - P[i - 1][1]) * .9); at.push(L); }
  _cvs.chase = { id: v.id, P, at, L, t0: performance.now(), k: _cvPace(), s: 0, x: P[0][0], y: P[0][1], got: 0, near: 0 }; gardenToast('He runs. So do you: hold Shift.', { icon: 'footprints', timeout: 3500 }); if (typeof gardenSfx === 'function') gardenSfx('open');
}
/** Each frame: he runs a little slower than you do, looks back at corners, and tires. */
function _cvChaseFrame(dt) {
  const C = _cvs.chase; if (!C) return; if (C.got) { const q = civicGet('in.' + C.id); if (!q || q.st || performance.now() - C.t0 > 90000) _cvs.chase = null; return; } const t = (performance.now() - C.t0) / 1000, v = C.k * (t < 1.2 ? .55 + t * .3 : Math.max(.66, .9 - t * .006)); let i = 1; while (i < C.P.length - 1 && C.at[i] < C.s) i++; const turn = Math.min(Math.abs(C.at[i] - C.s), Math.abs(C.at[i - 1] - C.s)); C.s += v * dt * (turn < 1.2 && i > 1 ? .72 : 1); i = 1; while (i < C.P.length - 1 && C.at[i] < C.s) i++; const f = Math.min(1, (C.s - C.at[i - 1]) / Math.max(.01, C.at[i] - C.at[i - 1])), a = C.P[i - 1], b = C.P[i]; C.x = a[0] + (b[0] - a[0]) * f; C.y = a[1] + (b[1] - a[1]) * f; C.yaw = Math.atan2(b[0] - a[0], (b[1] - a[1]) * .8); C.speed = v;
  const d = Math.hypot(_gw.px - C.x, (_gw.py - C.y) * .9), r = civicGet('in.' + C.id); if (!r || r.st) { _cvs.chase = null; return; } if (d < 1.5 && t > .8) { C.got = 1; C.speed = 0; civicAsk('civic', 'caught', { id: C.id }); if (typeof gardenSfx === 'function') gardenSfx('ok'); _gw.keys.clear(); _cvStreetCard(C.id, CV_STREET[r.k], r); return; }
  if (C.s >= C.L || t > 40) { const S = CV_STREET[r.k]; _cvs.chase = null; if (d < 40) usCard({ title: '', lines: [S.miss[1]], cls: 'cv-ask', actions: [{ label: 'Catch your breath', primary: 1, run: (c) => c() }] }); if (_cvRole() === 'own') _cvDone(C.id, S.miss[0]); }
}

/* ---------- a uniform would like a word ---------- */
function civicArrest(k) {
  const w = civicGet('wn.' + civicMe()), n = w ? w.n : 10; usCard({ name: 'Constable Wat Plumm', title: 'Would you mind being arrested?', lines: [`“It is for ${CV_CHARGE[k] || 'a misunderstanding'}. I have to say it in that voice, it is in the booklet.”`, `“It is ${n} coins, or a night in the cells. The night ends at nine. There is a sandwich.”`], cls: 'cv-ask', actions: [
    { label: `Pay the ${n} coins`, run: (c) => { c(); _cvPaid(civicPay('fine', n)); } }, { label: 'Take the sandwich', primary: 1, run: (c) => { c(); civicCell(); } }, { label: 'Say that you will think about it', quiet: 1, run: (c) => { c(); gardenToast('“Lovely,” says Constable Plumm. “It is at the watch-house, when you are ready.”', { icon: 'scale', timeout: 7000 }); } }] });
}
/** The cell: you are really in it, for as long as two short pages. */
function civicCell() {
  const H = typeof VENUE_HALLS !== 'undefined' && VENUE_HALLS.watch; const talk = () => { const L = CV_CELL[cvHash('cell|' + _cvToday() + civicMe()) % CV_CELL.length]; usCard({ name: 'The second cell on the left', lines: [L[0]], cls: 'cv-ask', actions: [{ label: 'Look at the ceiling', primary: 1, run: (c) => { c(); setTimeout(() => usCard({ name: 'Nine o’clock', lines: [L[1], 'Your name is crossed out in the left-hand book. You are free, and slightly famous.'], cls: 'cv-ask', actions: [{ label: 'Go out by the front door', primary: 1, run: (c2) => { c2(); civicDo({ o: 'jail' }); _cvh.cell = 0; } }] }), 700); } }] }); };
  if (H && !(typeof _grm !== 'undefined' && _grm.on)) { _cvh.cell = 1; gardenRoomGo(H.room, true); setTimeout(talk, gardenMotionOn() ? 2600 : 500); } else { _cvh.cell = 1; talk(); }
}

/* ---------- doorsteps ---------- */
/** Knock: with a petition under your arm, or your own name, or neither (then you only listen, and that counts too). */
function civicKnock(at, door) {
  const D = civicDistrict(at); if (!D) return; if (!door && civicOnMap()) { const L = civicDoors().filter(d => d.at === at && (d.use === 'home' || d.use === 'flats') && !_cvs.knocked.has(d.lot)).sort((a, b) => Math.hypot(a.x - _gw.px, a.y - _gw.py) - Math.hypot(b.x - _gw.px, b.y - _gw.py)), d = L[0]; if (!d) { gardenToast('You have knocked at every door here. One of them twice.', { icon: 'door-closed' }); return; } if (!gardenWalkToPoint({ x: d.x, y: d.y }, () => civicKnock(at, d), { radius: 3 })) gardenToast(`${D.name} is a long way from here. Knock at any door when you get there.`, { icon: 'map-pin', timeout: 6000 }); return; }
  if (door) { if (_cvs.knocked.has(door.lot)) { gardenToast('They have answered once. That was a lot for them.', { icon: 'door-closed' }); return; } _cvs.knocked.add(door.lot); } const me = civicMe(), sign = civicMine('sign'), S = sign && !civicGet('fl.sign-' + sign) ? CV_SIGNS[sign] : null, run = civicGet('ca.' + me), n0 = _cvs.said.get(at) || 0; _cvs.said.set(at, n0 + 1); const Q = civicDoor(D.kind, _cvToday() + at + n0 * 7 + me); if (typeof gardenSfx === 'function') gardenSfx('knock');
  usCard({ name: Q.who, title: '“' + Q.say.replace(/^“|”$/g, '') + '”', lines: S ? [`Your paper says: ${S.t}. ${S.say}`] : [], cls: 'cv-ask', actions: Q.a.map(([label, n, after]) => ({ label, run: (c) => { c(); if (S && n) civicDo({ o: 'sign', k: sign, a: at, n }); civicDo({ o: 'door', a: at, n }); const got = [after]; if (S) got.push(n > 1 ? 'Two names, one of them the lodger’s.' : n ? 'One name, in pencil.' : 'No name. The pencil is handed back.'); else if (run && n) got.push('They will remember who came.'); usCard({ name: Q.who, lines: got, cls: 'cv-ask', actions: [{ label: 'Next door', run: (c2) => { c2(); civicKnock(at); } }, { label: 'That is enough doors', primary: 1, run: (c2) => c2() }] }); } })) });
}

/* ---------- the square ---------- */
/** Where the city listens: the open spot nearest to its guildhall, else the biggest place where people gather. Never a name. */
function civicSquare() { if (!civicOnMap()) return { ok: false }; const P = window.GardenCity7, hall = (P.marks || []).find(m => CV_HALLUSE[m.kind] === 'guildhall'), far = (s) => hall ? Math.hypot(s.at[0] - hall.at[0], (s.at[1] - hall.at[1]) * .8) : 0, big = (P.spots || []).filter(s => (s.kind === 'gathering' || s.kind === 'stage' || s.kind === 'busker') && !s.town).sort((a, b) => (far(a) - (a.r || 0) * 2) - (far(b) - (b.r || 0) * 2))[0]; if (!big) return { ok: false }; return { x: big.at[0], y: big.at[1], turn: big.turn || 0, r: big.r || 3, ok: true }; }
function civicHustings() {
  const s = civicSquare(), go = () => { const day = _cvToday(), L = CV_HECKLE.slice().sort((a, b) => cvHash(day + a.say) - cvHash(day + b.say)).slice(0, 3); let i = 0, sum = 0; if (s.ok) civicAsk('civic', 'crowd', { x: Math.round(s.x * 10), y: Math.round(s.y * 10), w: civicMe() });
    const step = () => { const H = L[i]; if (!H) { civicDo({ o: 'speech', n: sum }); usCard({ title: sum > 4 ? 'They are still there.' : sum > 2 ? 'Most of them stayed.' : 'The pigeons stayed.', lines: [sum > 4 ? 'Somebody shakes your hand, and somebody else shakes your other hand. A man of forty asks for your autograph, for his mother.' : sum > 2 ? 'Nobody threw anything. In this square that is recorded as a triumph.' : 'You get down from the box. A man helps you with the box. He says that he has heard worse, and thinks about when.', 'The Echo had somebody at the back, writing. You will see tomorrow what you said.'], cls: 'cv-ask', actions: [{ label: 'Get down from the box', primary: 1, run: (c) => { c(); civicAsk('civic', 'crowd', { x: 0, y: 0, w: '' }); } }] }); return; }
      usCard({ name: H.who, title: '“' + H.say.replace(/^“|”$/g, '') + '”', lines: i ? [] : ['You are standing on a box that once held oranges. About forty people have stopped, and one of them already regrets it.'], cls: 'cv-ask', actions: H.a.map(([label, n, after]) => ({ label, run: (c) => { c(); sum += n; i++; usCard({ lines: [after], cls: 'cv-ask', actions: [{ label: i < 3 ? 'Go on speaking' : 'Finish', primary: 1, run: (c2) => { c2(); step(); } }] }); } })) }); }; step(); };
  if (!s.ok || Math.hypot(_gw.px - s.x, _gw.py - s.y) < 6) { go(); return; } if (!gardenWalkToPoint({ x: s.x, y: s.y }, go, { radius: 4 })) gardenToast('The square is a long way off. The box is waiting there: walk up to it and speak.', { icon: 'megaphone', timeout: 7000 });
}

/* ---------- the desk, and who sits behind the others ---------- */
function civicDesk() {
  const R = civicRows(), p = R.dk, P = p && CV_DESK[p.k]; if (!civicHolds('mayor')) { civicClerk('vell'); return; } if (!P) { usCard({ name: 'The mayor’s desk', title: 'Nothing that cannot wait', lines: ['Today’s paper is done. The blotter says so, backwards.', 'There will be another in the morning. There is always another in the morning.'], cls: 'cv-ask', actions: [{ label: 'Open the book', run: (c) => { c(); civicBook('works'); } }, { label: 'Sit for a moment', primary: 1, run: (c) => c() }] }); return; }
  usCard({ name: 'On the mayor’s desk, from ' + P.from.replace(/^The /, 'the '), title: P.t, lines: P.text, cls: 'cv-ask cv-desk', actions: P.does.map((o, i) => ({ label: o.t + (o.coins ? ` (${o.coins > 0 ? 'the chest gains' : 'the chest pays'} ${Math.abs(o.coins)})` : ''), run: (c) => { if (o.coins < 0 && civicChest() + o.coins < 0) { gardenToast('The chest is not that deep. Something else, then.', { icon: 'coins' }); return; } c(); civicDo({ o: 'desk', k: p.k, n: i }); if (typeof gardenSfx === 'function') gardenSfx('stamp'); gardenToast('Signed. It will be in the Echo, one way or another.', { icon: 'stamp', timeout: 5000 }); } })), note: `In the chest: ${_cvCoins(civicChest())}. No answer here pleases everybody. That is how you know that it is a real one.` });
}
/** A word with somebody behind a desk: what they say follows what the city is like. */
function civicClerk(who, more) {
  const S = civicState(), n = _cvs.said.get(who) || 0; _cvs.said.set(who, n + 1); const L = who === 'thacke' ? CV_THACKE[S.corr > 40 ? 'dirty' : 'clean'] : who === 'vell' ? CV_VELL : who === 'editor' ? CV_PRYOR[S.corr > 45 ? 'bought' : 'free'] : CV_DESKMAN; usCard({ name: _cvCap((CV_WHO[who] || { name: 'the desk sergeant' }).name), lines: [L[(cvHash(_cvToday() + who) + n) % L.length]], cls: 'cv-ask', actions: [...(more || []), { label: 'Good day to you', primary: 1, run: (c) => c() }] });
}
/** A complaint about the Watch, made to the Watch. It is written down. Written down is something. */
function civicComplain() { if (civicMine('complain') === _cvToday()) { gardenToast('One complaint a day. The form has only one line.', { icon: 'feather' }); return; } civicMineSet('complain', _cvToday()); cityEffect({ at: civicByKind('poor'), trust: 1, corr: -1, rep: 1, why: 'complaint', once: 'complain-' + _cvToday() }); usCard({ name: 'Complaints', lines: ['The form asks for the officer’s name, the hour, and “whether the complainant was at all annoying”.', 'You fill in all of it. Constable Quill reads it, twice, and puts it in a drawer that locks. “That one gets read,” she says. “The other drawer is the stove.”'], cls: 'cv-ask', actions: [{ label: 'Thank her', primary: 1, run: (c) => c() }] }); }
/** The editor chooses how today is told. One slant a day. */
const CV_SLANT = Object.freeze({ straight: { t: 'As it happened', say: 'You print what happened, in the order in which it happened. Two advertisers write to say that they are surprised.', up: { trust: 1, corr: -2, coins: -5 } }, loud: { t: 'Tallow End first, and large', say: 'The front page is a stair in Tallow End, with a hole in it, life size. Mrs Stane cancels her subscription, and then sends somebody out to buy a copy.', up: { trust: 3, corr: -1 }, fv: ['stane', -1] }, kind: { t: 'Kindly, to people who can be useful', say: 'You print a very good photograph of Mrs Stane’s hat. The council is in an excellent mood. You wash your hands, and then wash them again.', up: { trust: -2, corr: 1 }, fv: ['stane', 1] } });
function civicSlant() {
  if (!civicOffice('editor').mine) { civicClerk('editor', civicOffice('mayor').player ? [{ label: 'Take the editor’s chair', run: (c) => { c(); civicDo({ o: 'office', k: 'editor', a: 'me' }); } }] : []); return; } if (civicGet('fl.slant') === 'd' + _cvToday().replace(/-/g, '')) { gardenToast('Today’s page is made up. The ink is still wet, and so is the boy who carried it.', { icon: 'newspaper' }); return; }
  usCard({ name: 'The editor’s chair', title: 'How shall we tell today?', lines: ['The page is made up at four. Somebody is standing beside you with a pencil, being patient at you.'], cls: 'cv-ask', actions: Object.keys(CV_SLANT).map(k => ({ label: CV_SLANT[k].t.replace('Tallow End', civicPlaceName(civicByKind('poor'))), run: (c) => { c(); civicAsk('civic', 'slant', { k }); usCard({ lines: [CV_SLANT[k].say.replace('Tallow End', civicPlaceName(civicByKind('poor')))], cls: 'cv-ask', actions: [{ label: 'Go to press', primary: 1, run: (c2) => c2() }] }); } })) });
}
