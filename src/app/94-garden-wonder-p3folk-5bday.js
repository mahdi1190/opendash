/* ============================================================
   FOLK TO PLAY WITH, step 5: villager birthdays, and your own.
   - A week before, their closest friend lets it slip once when you talk ("It's Tam's birthday on Thursday. Tam wants something that was
     once underground and is now shiny. Don't tell anyone I said."), and the Journal's year shows it.
   - On the day they wear a paper crown all day (worked out from the date on every screen) and greet callers at their own door all morning
     and afternoon (the planner's porch stand: valeP3Block). Their card: "It's my birthday!", Give a present (the right one gets a happy
     dance and something new about them; any present warm thanks), Sign the card, and from noon Help with the bunting (you hold one end, they
     hold the other: a string of bunting goes up across their door; nobody helps and it goes up by itself at two).
   - At dusk two to four of the folk who get on with them come to their door (a ring in front of it: the planner's places), a little table
     with a cake, everyone sings, they cheer, and there is a slice for you (a public moment: friends in your garden see it).
   - Your birthday: the Journal's People page has "Your birthday in the vale" (a month and a day, typed in the garden, never read from the
     dashboard) and "Tell my friends" (off unless you turn it on). On the day bunting hangs at your door; at dusk your best friends among the
     folk come to your door with a cake; friends you told see "It's Sam's birthday in the vale today"; a parcel sent that day is a present.
   Rewards: the right present +3 friendship, their news, a slice of birthday cake (a honey cake, once a birthday); any present +1; signing +1
   once; the bunting +1 and, the first time ever, birthday bunting for your garden; the party 1 XP and the slice; your birthday the slice and,
   once ever, party lanterns; the ribbon "Many happy returns" (three parties).
   Saved: p3bh.<id>.<year> (the hint said), p3bp.<id>.<year> (a present given), p3bd.<id>.<year> ({ y: you signed, f: friends' first names }),
   p3bu.<id>.<year> (the bunting up), p3bx.<id>.<year> (the party seen), p3by ('MM-DD'), p3bt (tell friends), p3byx.<year> (your party),
   p3bfr.<friend>.<year> / p3bgf.<gift id> (said once).
   ============================================================ */
const _p3b = { S: new Map(), party: '', yours: '', bunt: '', frT: 0 };
const _P3B_WEEK = Object.freeze(['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday']);
function _p3bYear(m) { return String((m && m.today) || _p3Today()).slice(0, 4); }
/** Whose birthday it is today ('' : nobody's). */
function _p3bToday(m) { return p3BirthdayOn(m && m.today); }
p3On('acc', (day, map) => { const id = p3BirthdayOn(day); if (id) map.set(id, (map.get(id) ? map.get(id) + ',' : '') + 'crown'); });
/** The hour now (the vale's own clock: the sandbox's set time, the dev shift). */
function _p3bHour() { try { return (typeof _vfrMinute === 'function' ? _vfrMinute() : 720) / 60; } catch (e) { return 12; } }
/* ---------- their door: the home's own door (solved by kind), on your screen or a friend's ---------- */
function _p3bDoor(id, m) {
  try {
    if (m && m.visit) {
      const fk = (m.visit.snap && m.visit.snap.fk) || [], r = fk.find(q => q[0] === id); if (!r) return null;
      const t = (gardenAffordThings() || []).find(q => q.id === r[1]); return t && typeof _vfrDoorOf === 'function' ? _vfrDoorOf(t) : null;
    }
    if (typeof _vfr === 'undefined' || !_vfr.homes) return null;
    const H = _vfr.homes.get(id); if (!H || H.kind === 'road' || (_vfr.away && _vfr.away.has(id))) return null;
    return _vfr.ctx && _vfr.ctx.door ? _vfr.ctx.door(H) : _vfrDoorOf(H);
  } catch (e) { return null; }
}
/** Who comes to their party: two to four who are close or warm with them (never 'no'), and get on with each other. */
function _p3bGuests(id, m) {
  const here = typeof _p3fRows === 'function' ? _p3fRows(m) : VALE_FOLK.map(r => r.id), out = [];
  const order = VALE_FOLK.map(r => r.id).filter(x => x !== id && here.includes(x)).sort((a, b) => (valeFolkRel(id, b) === 'close') - (valeFolkRel(id, a) === 'close') || p3Seed(a, m.today) - p3Seed(b, m.today));
  for (const g of order) { if (out.length >= 4) break; const rel = valeFolkRel(id, g); if (rel === 'no' || rel === 'cold') continue; if (!valeGameFolkOk(out.concat(g, id))) continue; out.push(g); }
  return out;
}
/** The ring in front of their door at dusk, for the party: free stands either side of the way in (never on the path to the door). */
function _p3bRing(door) { return p3NoFolk(() => _p3bRing0(door)); }
function _p3bRing0(door) {
  const out = [];
  for (const [dx, dy] of [[-1.5, 1.6], [1.5, 1.6], [-2.4, 1.1], [2.4, 1.1], [-1.0, 2.5], [1.0, 2.5], [-2.6, 2.2], [2.6, 2.2]]) { const x = door.x + dx, y = door.y + dy; if (p3StandOk(x, y) && !out.some(p => Math.hypot(p.x - x, p.y - y) < 1)) out.push({ x, y }); if (out.length >= 4) break; }
  return out;
}
p3On('things', (m) => {
  const id = _p3bToday(m); if (!id) return [];
  const door = _p3bDoor(id, m); if (!door) { _p3b.needHomes = m.today; return []; }
  const ring = _p3bRing(door), guests = _p3bGuests(id, m).slice(0, ring.length), out = [];
  guests.forEach((g, i) => out.push(p3Place('bp-' + g, 'party', g, ring[i].x, ring[i].y, { blocks: ['dusk'], w: 12, look: { x: door.x, y: door.y } })));
  _p3b.guests = guests;
  return out;
});
/* ---------- the bunting across their door: two posts on free ground either side of it (1.8 H), a sagging string (1.7 H) ---------- */
function _p3bBuntSvg(span, seed) {
  const A = GART, r = A.rng('p3bb' + seed), W = GARDEN_WORLD, H = 70, cols = ['#d8352a', '#fbf5ec', '#3a6a4a', '#f2c43a', '#3f7fa8', '#d87aa8'];
  const x1 = span * W.cellW, sag = Math.min(16, 5 + x1 * 0.08);
  let s = '';
  for (const x of [0, x1]) s += _vkFoot(10, 'p3bp' + seed + x, false).replace(/^/, `<g transform="translate(${x.toFixed(1)} 0)">`) + '</g>' + `<g transform="translate(${x.toFixed(1)} 0)">${_vkPole(0, -H, '#7a5a3a')}</g>`;
  s += A.S('#5a4630', 1.2, `M0 ${-H + 3}Q${(x1 / 2).toFixed(1)} ${(-H + 3 + sag * 2).toFixed(1)} ${x1.toFixed(1)} ${-H + 3}`, 0.9);
  const n = Math.max(4, Math.floor(x1 / 13));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x1 * t, y = -H + 3 + sag * 4 * t * (1 - t), c = cols[i % cols.length], tt = _vkTone(c); s += A.P(tt[1], `M${(x - 5).toFixed(1)} ${y.toFixed(1)}L${(x + 5).toFixed(1)} ${y.toFixed(1)}L${(x + (r() - .5) * 1.6).toFixed(1)} ${(y + 10).toFixed(1)}z`) + A.P(tt[0], `M${(x - 5).toFixed(1)} ${y.toFixed(1)}L${(x + 1.6).toFixed(1)} ${y.toFixed(1)}L${(x - .6).toFixed(1)} ${(y + 9).toFixed(1)}z`); }
  return s;
}
/** Where the bunting's posts go for a door: free ground either side of the doorway, as wide apart as fits (about two cells). */
function _p3bPosts(door) { return p3NoFolk(() => _p3bPosts0(door)); }
function _p3bPosts0(door) {
  // (and never on a hatch, a ladder's foot or any other way down: those are flat, so the ground there counts as free)
  const ways = typeof gardenLinks === 'function' ? gardenLinks() : [], clear = (x, y) => !ways.some(l => [l.a, l.b].some(e => e && !e.layer && Math.hypot(e.x - x, e.y - y) < 1.8)), okay = (x, y) => clear(x, y) && p3StandOk(x, y);
  // (free ground clear of everything drawn: never on a bed, a sign or a pot by the door; a step out from the door if the step itself is busy)
  for (const dy of [0.35, 0.8]) for (const w of [1.15, 1.35, 0.95, 1.6]) { const a = { x: door.x - w, y: door.y + dy }, b = { x: door.x + w, y: door.y + dy }; if (okay(a.x, a.y) && okay(b.x, b.y)) return [a, b]; }
  // (a door in a bank, or with a pot or a bed on one side: the two posts each where there is room, still either side of the door,
  // the string level between them; a little further out before giving up)
  // (last: any free ground a little further out, for a door hemmed in by its own garden)
  const W = [0.95, 1.15, 1.35, 1.6, 1.9, 2.2, 2.6], free = (x, y) => { try { return clear(x, y) && _gwFree(x, y); } catch (e) { return false; } };
  for (const ok of [okay, free]) for (const dy of [0.35, 0.8, 1.25, 1.7, 2.2, 2.7]) {
    const L = W.find(w => ok(door.x - w, door.y + dy)), R = W.find(w => ok(door.x + w, door.y + dy));
    if (L != null && R != null && L + R <= 4.4) return [{ x: door.x - L, y: door.y + dy }, { x: door.x + R, y: door.y + dy }];
  }
  return null;
}
function _p3bBuntUp(id, m) {
  const W = _p3W(), y = _p3bYear(m);
  if (m.visit) return _p3b.bunt === id || _p3bHour() >= 14;
  return !!W['p3bu.' + id + '.' + y] || _p3bHour() >= 14;
}
function _p3bSprites(m) {
  const want = new Map(), id = _p3bToday(m);
  if (id && _p3bBuntUp(id, m)) { const door = _p3bDoor(id, m), P = door && _p3bPosts(door); if (P) want.set('b-' + id, { x: P[0].x, y: P[0].y, span: P[1].x - P[0].x, seed: id }); }
  const md = p3MonthDay(m.today), mine = !m.visit && _p3W().p3by === md ? p3Door() : null;
  if (mine && mine.house) { const P = _p3bPosts(mine); if (P) want.set('y-me', { x: P[0].x, y: P[0].y, span: P[1].x - P[0].x, seed: 'me' }); }
  for (const [k, S] of _p3b.S) if (!want.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p3b.S.delete(k); }
  for (const [k, o] of want) if (!_p3b.S.has(k)) { try { _p3b.S.set(k, wdSprite({ id: 'p3b-' + k, x: o.x, y: o.y, still: true, ground: true, hit: 0, svg: _p3bBuntSvg(o.span, o.seed), lift: 0, update() { } })); } catch (e) { /* no stage */ } }
}
/* ---------- their talk on the day, and the week before ---------- */
p3On('talk', (row, F, m, lines, actions) => {
  const id = row.id, W = _p3W(), y = _p3bYear(m), md = p3MonthDay(m.today);
  // the week before: the closest friend lets it slip, once
  for (const [who, B] of Object.entries(P3_BDAY)) {
    const from = B.alt && !(typeof _p3fRows === 'function' ? _p3fRows(m) : []).includes(B.from) ? B.alt : B.from; if (from !== id) continue;
    const days = p3DaysTo(m.today, B.d); if (days < 1 || days > 7) continue;
    const k = 'p3bh.' + who + '.' + y; if (W[k]) continue;
    const dow = (p3Weekday(m.today) + days) % 7, word = days === 1 ? 'tomorrow' : _P3B_WEEK[dow];
    lines.push(P3_BDAY_SAY.hint(p3Name(who), word, P3_BDAY_WORDS[who].want)); W[k] = m.today; _p3Save();
    break;
  }
  if (P3_BDAY[id] && P3_BDAY[id].d === md) {
    const B = P3_BDAY_WORDS[id];
    if (!W['p3bh2.' + id + '.' + y]) { lines.unshift(B.hello); W['p3bh2.' + id + '.' + y] = 1; _p3Save(); }
    if (!W['p3bp.' + id + '.' + y]) actions.push({ label: 'Give a present', run: (T) => _p3bPresent(id, T, m) });
    actions.push({ label: 'Sign the card', run: (T) => _p3bSign(id, T, m) });
    if ((!m.visit || coLinked()) && _p3bHour() >= 12 && !_p3bBuntUp(id, m)) actions.push({ label: 'Help with the bunting', run: (T) => _p3bBunting(id, T, m) });
  }
});
p3On('wants', (id, m) => !!(P3_BDAY[id] && P3_BDAY[id].d === p3MonthDay(m.today)));
/** What you could give as a present: crops, fish, bugs, honey, a good stone, seed packets (as Give something's row). */
function _p3bBag() {
  const out = []; let w = null; try { w = gardenWallet(); } catch (e) { return out; }
  for (const [item, n] of Object.entries(w.items || {})) {
    if (!(n >= 1) || out.length >= 10) continue;
    let name = '', art = '';
    try {
      if (item === 'honey') { name = 'Honey'; art = '<svg viewBox="-10 -14 20 16" width="28"><rect x="-6" y="-10" width="12" height="10" rx="3" fill="#e8a028"/><rect x="-7" y="-13" width="14" height="3.4" rx="1" fill="#f4ecd8"/></svg>'; }
      else if (item === 'mat:stone') { name = 'A good stone'; art = '<svg viewBox="-12 -10 24 12" width="28"><ellipse cx="0" cy="-3" rx="10" ry="6" fill="#a8a090"/><ellipse cx="-3" cy="-5" rx="4" ry="2" fill="#d0c8b6"/></svg>'; }
      else if (item.startsWith('seed:')) { const d = gardenPlant(item.slice(5)); if (!d) continue; name = d.name + ' seeds'; art = gardenIconSvg(d.id, { kind: 'plant', stage: 4, px: 28 }); }
      else if (item.startsWith('crop:') || item.startsWith('fish:') || item.startsWith('bug:')) { const b = (typeof _wdBagFor === 'function' ? _wdBagFor() : []).find(x => x.item === item); if (!b) continue; name = b.name; art = b.art; }
      else continue;
    } catch (e) { continue; }
    out.push({ item, name, art });
  }
  return out;
}
function _p3bPresent(id, T, m) {
  const bag = _p3bBag();
  if (!bag.length) { T.say('Nothing in your bag to give? Never mind. You came. That’s the present, really.', []); return; }
  T.say('A present? For me?', []);
  const go = T.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give';
  for (const b of bag) { const x = document.createElement('button'); x.type = 'button'; x.className = 'wd-give-b'; x.title = b.name; x.setAttribute('aria-label', 'Give ' + b.name); x.innerHTML = b.art; x.onclick = () => { box.remove(); _p3bGive(id, b, T, m); }; box.appendChild(x); }
  go.parentNode.insertBefore(box, go);
}
function _p3bGive(id, b, T, m) {
  const W = _p3W(), y = _p3bYear(m), B = P3_BDAY[id], words = P3_BDAY_WORDS[id];
  let tag = ''; try { tag = typeof _gpIngTag === 'function' ? _gpIngTag(b.item) : ''; } catch (e) { tag = ''; }
  const right = p3PresentTag(b.item, tag) === B.wants;
  const key = typeof _gdLed === 'function' ? _gdLed('wd', { i: { [b.item]: -1 }, n: 1 }) : '';
  W['p3bp.' + id + '.' + y] = { d: m.today, i: b.item, r: right ? 1 : 0 };
  const up = p3Friend(id, right ? 3 : 1, ''), said = [right ? words.right : words.thanks];
  if (right && !W['p3bn.' + id]) { W['p3bn.' + id] = m.today; said.push(words.news); }
  if (up && up.length) said.push(up[0]);
  if (right) { if (p3Grant('cake-' + id + '-' + y, { 'dish:honey-cake': 1 })) said.push('(There is a slice of birthday cake for you, wrapped in a napkin. It is in your bag.)'); if (typeof _p3dCheer === 'function') _p3dCheer(id); }
  _p3Save(); try { _gdSave(); } catch (e) { /* the wd save carries it */ }
  T.say(said.join(' '), right ? [] : [{ label: 'Take it back', run: (T2) => { const G = _gdG(); if (key) delete G.led[key]; delete G.wd['p3bp.' + id + '.' + y]; _gdSave(); T2.say('Quite right. Keep it for someone who needs it more.', []); } }]);
}
function _p3bSign(id, T, m) {
  const W = _p3W(), y = _p3bYear(m), k = 'p3bd.' + id + '.' + y;
  if (m.visit) {   // (a friend signs your villager's card: the host's page adds their first name)
    if (W['p3bdv.' + id + '.' + y]) { T.say(P3_BDAY_SAY.cardAgain, []); return; }
    W['p3bdv.' + id + '.' + y] = 1; _p3Save();
    try { if (typeof _glvIntent === 'function' && typeof _glvLive === 'function' && _glvLive()) _glvIntent('p3', { u: 'sign', p: id }); } catch (e) { /* signed on your side */ }
    p3Friend(id, 1, 'bsign.' + id); T.say(P3_BDAY_SAY.card(2), []); return;
  }
  const C = W[k] && typeof W[k] === 'object' ? W[k] : { y: 0, f: [] };
  if (C.y) { T.say(P3_BDAY_SAY.cardAgain, []); return; }
  C.y = 1; W[k] = C; const up = p3Friend(id, 1, 'bsign.' + id); _p3Save();
  T.say(P3_BDAY_SAY.card(1 + (C.f || []).length) + (up && up.length ? ' ' + up[0] : ''), []);
}
/** On the host's page: a friend signs the card (the p3 intent, u 'sign'). */
p3On('host', (ev, put) => {
  const id = String(ev.p || ''); if (!P3_BDAY[id] || P3_BDAY[id].d !== p3MonthDay(_p3Today())) return 'It is not their birthday today';
  const W = _p3W(), k = 'p3bd.' + id + '.' + _p3Today().slice(0, 4), C = W[k] && typeof W[k] === 'object' ? W[k] : { y: 0, f: [] };
  const who = typeof _glhByName === 'function' ? _glhByName(ev.f) : 'A friend';
  if (!(C.f || []).includes(who) && (C.f || []).length < 6) C.f = (C.f || []).concat(who);
  W[k] = C; _p3Save();
  setTimeout(() => p3Toast(`${who} signed ${p3Name(id)}’s birthday card.`, 'feather'), 0);
  return put(typeof _gdMark === 'function' ? _gdMark([]) : null, { noUndo: true });
}, 'sign');
/** Help with the bunting: you walk to one side of their door and hold it up. A friend who comes takes the other end, and the two of you put it up; with nobody
 *  there the villager holds it. Either of you may begin (coBoth 'bunt': <who>.hold|two|up, heard by the garden's own page). */
function _p3bBunting(id, T, m) {
  const door = _p3bDoor(id, m), P = door && _p3bPosts(door); if (!P) { T.say('There’s no room for bunting here. Never mind. It’s the thought.', []); return; }
  T.say(P3_BDAY_SAY.bunting, []);
  setTimeout(() => {
    try { wdTalkClose(true); } catch (e) { /* closed */ }
    const r = withNear() ? withStart('bunt', id) : null; let done = false; if (r) r.on((what) => { if (what === 'over' && r.res && r.res.n === 1) _p3bBuntPaid(id, true); });
    gardenWalkToPoint({ x: P[0].x - 0.2, y: P[0].y + 0.3 }, () => {
      _p3bHold(id, 'hold'); try { if (typeof gartEmoteRun === 'function') gartEmoteRun('cheer', { quiet: true }); } catch (e) { /* standing */ }
      const t0 = performance.now(); let two = 0;
      const look = setInterval(() => {
        const now = performance.now(), secs = (now - t0) / 1000, both = !!(r && r.got('end')); if (both && !two) { two = now; _p3bHold(id, 'two'); try { gartEmoteRun('cheer', { quiet: true }); } catch (e) { /* standing */ } }
        if (done || (both ? now - two < 1600 : secs < 3 || r && (askHolds('bunt', id, secs) || secs < 24 && r.others().some(q => q.here && q.st === 'in')))) return; done = true; clearInterval(look);
        _p3bHold(id, 'up'); if (r && both) { r.end(1); return; } if (r) r.end(0); _p3bBuntPaid(id, false);
      }, 200);
    }, { radius: 0.6 });
  }, 900);
}
/** The bunting is up: what it gives, to each who held an end, on their own page. */
function _p3bBuntPaid(id, two) {
  const up = p3Friend(id, 1, 'bbunt.' + id), first = p3Grant('bunting', { 'decor:p3-birthday-bunting': 1 }); if (two) p3Xp('bunt', 2);
  p3Ambient((two ? P3_BDAY_SAY.buntingTwo : P3_BDAY_SAY.buntingUp) + (first ? ' (There is a string of bunting for your own garden in your bag, for helping.)' : '') + (up && up.length ? ' ' + up[0] : ''), 8000);
}
/** The villager's part in it, and that it is up: on the garden's own page, whoever of you has hold of it. */
function _p3bHold(id, what) {
  const m = _p3M(); if (!m) return; if (m.visit) { coBoth('bunt', id + '.' + what); if (what === 'up') { _p3b.bunt = id; _p3bSprites(m); } return; }
  const door = _p3bDoor(id, m), P = door && _p3bPosts(door); if (!P) return; const A = P[0], B = P[1], mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  try {
    if (what === 'hold' && gardenFolkFree(id, 'week')) { gardenFolkDrive(id, { to: { x: B.x + 0.2, y: B.y + 0.3 }, gait: 'w', by: 'week', face: { x: A.x, y: A.y }, then: () => gardenFolkPose(id, 'reach', { x: A.x, y: A.y }) }); setTimeout(() => _p3bHold(id, 'free'), 45000); }
    if (what === 'two' && (gardenFolkDriven(id) || {}).by === 'week') gardenFolkDrive(id, { to: { x: mid.x, y: mid.y + 1.5 }, gait: 'w', by: 'week', face: mid, then: () => gardenFolkPose(id, 'clap', mid) });
    if (what === 'free' && (gardenFolkDriven(id) || {}).by === 'week') gardenFolkRelease(id, 'week');
  } catch (e) { /* they hold it from where they are */ }
  if (what === 'up') { _p3W()['p3bu.' + id + '.' + _p3bYear(m)] = 1; _p3Save(); _p3bSprites(_p3M() || m); setTimeout(() => _p3bHold(id, 'free'), 2600); }
}
coBothOn('bunt', (v) => { const [id, what] = String(v).split('.'); if (!_p3.m || _p3.m.visit || !P3_BDAY[id] || P3_BDAY[id].d !== p3MonthDay(_p3Today()) || !/^(hold|two|up)$/.test(what)) return; _p3bHold(id, what); });
p3On('guest', (ev) => { if (ev && P3_BDAY[ev.i] && !_hcLed()) { _p3b.bunt = ev.i; try { _p3bSprites(_p3M()); } catch (e) { /* next tick */ } } }, 'bunt');
/* ---------- the party at dusk, and yours ---------- */
function _p3bPartyTick(m) {
  if (m.visit || m.tod !== 'dusk') return;
  const id = _p3bToday(m), y = _p3bYear(m);
  if (id && _p3b.party !== m.today && !_p3W()['p3bx.' + id + '.' + y]) {
    const door = _p3bDoor(id, m), V = p3V(id);
    if (door && V && p3Out(id) && Math.hypot(_gw.px - door.x, _gw.py - door.y) < 8 && !p3Busy() && !p3Walking()) {
      _p3b.party = m.today;
      const ok = p3Moment('p3-birthday', { teller: id, stage: { x: V.x, y: V.y, w: 1, h: 1.6 }, only: _p3b.guests && _p3b.guests.length ? _p3b.guests : null, replay: true, public: true }, { candles: 3, slice: () => {
        const W = _p3W(); W['p3bx.' + id + '.' + y] = m.today; _p3Save();
        const got = p3Grant('cake-' + id + '-' + y, { 'dish:honey-cake': 1 }); p3Xp('bday', 1);
        p3Ambient(got ? P3_BDAY_SAY.slice : 'Everyone sings. ' + p3Name(id) + ' goes pink under the crown.', 7000);
      } });
      if (!ok) _p3b.party = '';
    }
  }
  // your own: your best friends among the folk come to your door at dusk with a cake (the door visit, priority 2)
  const W = _p3W(), md = p3MonthDay(m.today);
  if (W.p3by === md && !W['p3byx.' + y] && _p3b.yours !== m.today) {
    const best = VALE_FOLK.map(r => r.id).filter(x => p3Out(x)).sort((a, b) => (wdKinHeart(b) - wdKinHeart(a)) || (p3Seed(a, y) - p3Seed(b, y)));
    if (best.length) {
      p3DoorWant(best[0], 'ybday', { knockWords: `${p3Name(best[0])} is at your door. It looks like they are hiding something behind their back.`, arrive: (V, done) => {
        _p3b.yours = m.today;
        const door = p3Door(), only = best.slice(1, 4);
        const ok = p3Moment('p3-your-birthday', { teller: best[0], stage: { x: V.x, y: V.y, w: 1, h: 1.6 }, only, replay: true, public: true }, { candles: 5, slice: () => {
          const W2 = _p3W(); W2['p3byx.' + y] = m.today; _p3Save();
          const cake = p3Grant('ycake-' + y, { 'dish:honey-cake': 1 }), lan = p3Grant('party-lanterns', { 'decor:p3-party-lanterns': 1 });
          p3Ambient('Happy birthday!' + (cake ? ' A slice of cake is in your bag.' : '') + (lan ? ' And a string of party lanterns, for your garden.' : ''), 8000);
        } });
        if (ok && _p3.door) _p3.door.waitScene = true; else { void door; done(true); }
      } });
    }
  }
}
/* ---------- friends: their garden birthdays, and a present sent on yours ---------- */
function _p3bFriendsTick(m) {
  if (m.visit || performance.now() - _p3b.frT < 30000) return; _p3b.frT = performance.now();
  const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (!d) return;
  const W = _p3W(), md = p3MonthDay(m.today), y = _p3bYear(m);
  for (const [fid, g] of Object.entries(d.gardens || {})) {
    const bd = g && g.snap && g.snap.wd && g.snap.wd.bd; if (bd !== md) continue;
    const k = 'p3bfr.' + String(fid).slice(0, 24) + '.' + y; if (W[k]) continue;
    W[k] = 1; _p3Save(); p3Ambient(P3_BDAY_SAY.yoursFriend(typeof _gscFirst === 'function' ? _gscFirst(fid) : 'A friend'), 9000); break;
  }
  if (W.p3by === md) for (const a of [...(Array.isArray(d.pending) ? d.pending : []), ...(Array.isArray(d.inbox) ? d.inbox : [])]) {
    if (!a || a.t !== 'gift' || a.dir !== 'in' || !a.id) continue;
    const k = 'p3bgf.' + String(a.id).slice(0, 32); if (W[k]) continue;
    W[k] = 1; _p3Save(); p3Ambient(P3_BDAY_SAY.yoursGift(typeof _gscFirst === 'function' ? _gscFirst(a.f) : 'a friend'), 9000); break;
  }
}
p3On('wire', (w, out) => { if (w.p3bt && typeof w.p3by === 'string' && /^\d\d-\d\d$/.test(w.p3by)) out.bd = w.p3by; });
p3On('tick', (m) => {
  _p3bSprites(m);
  if (m.visit) return;
  if (_p3b.needHomes === m.today && typeof _vfr !== 'undefined' && _vfr.homes && _vfr.homes.size) { _p3b.needHomes = ''; p3Changed(); }
  _p3bPartyTick(m); _p3bFriendsTick(m);
});
p3On('end', () => { for (const S of _p3b.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3b.S.clear(); });
p3On('facts', () => { const W = _p3W(); return { p3Bday: Object.keys(W).filter(k => /^p3bx\./.test(k)).length + Object.keys(W).filter(k => /^p3byx\./.test(k)).length }; });
/* ---------- the Journal: birthdays, and yours ---------- */
p3On('people', (left, right, m) => {
  const W = _p3W(), box = right.appendChild(_gjEl('div', 'p3-jbox'));
  box.appendChild(_gjEl('h4', null, 'Birthdays'));
  const known = Object.entries(P3_BDAY).filter(([id]) => { try { return (wdFacts(m, id) || {}).talks > 0; } catch (e) { return false; } }).sort((a, b) => p3DaysTo(m.today, a[1].d) - p3DaysTo(m.today, b[1].d));
  for (const [id, B] of known.slice(0, 4)) { const n = p3DaysTo(m.today, B.d), row = box.appendChild(_gjEl('div', 'p3-jrow')); row.innerHTML = `<span><b>${esc(p3Name(id))}</b> <span class="muted">${n === 0 ? 'today!' : n === 1 ? 'tomorrow' : esc(_WD_MONTHS[Number(B.d.slice(0, 2)) - 1] + ' ' + Number(B.d.slice(3)))}</span></span>`; }
  if (!known.length) box.appendChild(_gjEl('p', 'muted', 'Get to know the folk: you will hear when their birthdays are.'));
  // your own birthday in the vale: a month and a day, typed here, never read from anywhere else
  const yb = right.appendChild(_gjEl('div', 'p3-jbox')); yb.appendChild(_gjEl('h4', null, 'Your birthday in the vale'));
  const cur = typeof W.p3by === 'string' ? W.p3by : '', lab = yb.appendChild(document.createElement('label'));
  const mo = document.createElement('select'), dy = document.createElement('select');
  mo.setAttribute('aria-label', 'Month'); dy.setAttribute('aria-label', 'Day');
  mo.appendChild(new Option('Month', '')); for (let i = 0; i < 12; i++) mo.appendChild(new Option(_WD_MONTHS[i], String(i + 1).padStart(2, '0')));
  dy.appendChild(new Option('Day', '')); for (let i = 1; i <= 31; i++) dy.appendChild(new Option(String(i), String(i).padStart(2, '0')));
  if (cur) { mo.value = cur.slice(0, 2); dy.value = cur.slice(3); }
  const save = () => { const W2 = _p3W(); if (mo.value && dy.value) W2.p3by = mo.value + '-' + dy.value; else delete W2.p3by; _p3Save(); };
  mo.onchange = save; dy.onchange = save; lab.appendChild(mo); lab.appendChild(dy);
  const tl = yb.appendChild(document.createElement('label')), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!W.p3bt;
  cb.onchange = () => { const W2 = _p3W(); if (cb.checked) W2.p3bt = 1; else delete W2.p3bt; _p3Save(); }; tl.appendChild(cb); tl.appendChild(document.createTextNode(' Tell my friends'));
  yb.appendChild(_gjEl('small', 'muted', 'Only the month and day, and only in the garden. On the day the folk come round with a cake.'));
});
p3On('year', (el, m) => {
  for (const [id, B] of Object.entries(P3_BDAY)) {
    const n = p3DaysTo(m.today, B.d); if (n > 7) continue;
    let met = false; try { met = (wdFacts(m, id) || {}).talks > 0; } catch (e) { met = false; } if (!met) continue;
    const d = _gdpEl('div', 'wd-yearrow' + (n === 0 ? ' is-now' : '')); d.innerHTML = `<span class="wd-date" aria-hidden="true"><b>${Number(B.d.slice(3))}</b><small>${esc(_WD_MONTHS[Number(B.d.slice(0, 2)) - 1].slice(0, 3))}</small></span>`;
    const t = _gdpEl('span', 'wd-letter-t'); t.appendChild(_gdpEl('b', null, p3Name(id) + '’s birthday' + (n === 0 ? ': today' : ''))); t.appendChild(_gdpEl('small', 'muted', 'A crown, bunting at the door, and cake at dusk.')); d.appendChild(t); el.appendChild(d);
  }
});
p3On('events', () => Object.entries(P3_BDAY).map(([id, B]) => ({ id: 'bday-' + id, name: p3Name(id) + '’s birthday', from: B.d, to: B.d, kind: 'birthday' })));
p3On('dev', (what) => {
  const m = _p3M(), id = _p3bToday(m);
  if (what === 'mine') { const W = _p3W(); W.p3by = p3MonthDay(m.today); delete W['p3byx.' + _p3bYear(m)]; delete W.p3dv; _p3Save(); return 'your birthday is today'; }
  if (what === 'party') { _p3b.party = ''; const W = _p3W(); if (id) delete W['p3bx.' + id + '.' + _p3bYear(m)]; _p3Save(); return id ? 'party at dusk for ' + id : 'nobody’s birthday today'; }
  return JSON.stringify({ today: id, guests: _p3b.guests || [], door: id ? _p3bDoor(id, m) : null, bunting: id ? _p3bBuntUp(id, m) : false });
}, 'bday');
