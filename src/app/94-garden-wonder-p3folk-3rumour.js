/* ============================================================
   FOLK TO PLAY WITH, step 3: the rumour mill. After you catch, find or win something, a villager's talk card has "Tell Pip something":
   one of up to three plain lines of your news ("I caught a pike, 64 centimetres long."). Over the next day it travels along who talks to
   whom (94-garden-p3folk-0rules.js p3RumourNext: someone who gets on with the last one to carry it) and comes back stranger: "Bramble says
   you caught a pike as long as a broom!", then "Heard you wrestled a pike the size of a boat!". Once it is big enough, whoever has it
   comes round to your door to see for themselves ("It's true!" / "It was smaller, really"). After a day it is old news.
   A friend visiting your vale hears it from whoever carries it now, about you, by your first name (the snapshot's wd.rm), and is told
   once as they arrive. Only garden happenings travel (a fish, a bug, a find on the shore, a game won with the folk, your prize vegetable),
   never anything from the dashboard.
   Rewards: +1 friendship for telling (once a day); the visit +1 and 1 XP (once a rumour); the ribbon "Talk of the vale" (a rumour gets to
   its strangest).
   Saved: p3nw (your newest news: [kind, id, size, day, who] rows), p3rm (the rumour: { k, i, n, w, d, t, by, h, key, v, s3 }),
   p3rm.t.<news> (told), p3rm.s.<villager> (said it to you), p3rmx (rumours that went all the way round), p3rmv.<...> (heard on a visit).
   ============================================================ */
const _p3m = { arrived: '' };
/** The vale minute (day number * 1440 + the minute of the day): what a rumour's hops are counted in. */
function _p3mNow(m) { let min = 720; try { min = typeof _vfrMinute === 'function' ? _vfrMinute() : 720; } catch (e) { min = 720; } return p3DayNum((m && m.today) || _p3Today()) * 1440 + min; }
function _p3mFill(t, o) { return String(t || '').replace(/\{(\w+)\}/g, (s, k) => (o[k] != null ? String(o[k]) : '')); }
function _p3mCap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
/* ---------- the news: heard as it happens (the garden's own events), kept small: ids, days and numbers ---------- */
function _p3mNote(k, id, n, who) {
  try {
    if (!P3_RUMOUR_KINDS.includes(k) || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(String(id || ''))) return;
    const W = _p3W(), today = _p3Today(), L = Array.isArray(W.p3nw) ? W.p3nw.filter(r => Array.isArray(r) && r[0] !== k) : [];   // (the newest of each kind)
    L.push([k, String(id), Math.max(0, Math.min(999, Math.round(Number(n) || 0))), today, who || '']);
    W.p3nw = L.slice(-6); _p3Save();
  } catch (e) { /* only news */ }
}
function _p3mHeard(d) {
  if (!d) return;
  if (d.kind === 'fish' && d.id && !d.contest) { const def = typeof gardenFishDef === 'function' ? gardenFishDef(d.id) : null; if (def && def.cat === 'fish') _p3mNote('fish', d.id, d.cm, ''); return; }
  if (d.kind === 'bug' && d.id && !d.contest) { if (typeof gardenBugDef !== 'function' || gardenBugDef(d.id)) _p3mNote('bug', d.id, 0, ''); return; }
  if (d.kind === 'tide' && d.find) { if (typeof gardenTideFindDef !== 'function' || gardenTideFindDef(d.find)) _p3mNote('dig', d.find, 0, ''); }
}
if (typeof document !== 'undefined') document.addEventListener('opendash:garden', (ev) => { try { _p3mHeard(ev && ev.detail); } catch (e) { /* only news */ } });
/** The words for one piece of news (a rumour, or news not told yet): {a}, {thing}, {size}, {game}, {who}. */
function _p3mWords(r) {
  const o = { thing: 'thing', a: 'a thing', size: '', game: 'a game', who: 'someone' };
  try {
    if (r.k === 'fish') { const d = gardenFishDef(r.i); o.thing = d ? d.name.toLowerCase() : 'fish'; o.size = r.n > 0 ? `, ${r.n} centimetres long` : ''; }
    else if (r.k === 'bug') { const d = typeof gardenBugDef === 'function' ? gardenBugDef(r.i) : null; o.thing = d ? d.name.toLowerCase() : 'beetle'; }
    else if (r.k === 'dig') { const d = typeof gardenTideFindDef === 'function' ? gardenTideFindDef(r.i) : null; o.thing = d ? d.name.toLowerCase() : 'shell'; }
    else if (r.k === 'win') { const [g, w] = String(r.i).split('-'); o.game = P3_RUMOUR_GAMES[g] || 'a game'; o.who = p3Name(r.w || w || ''); o.thing = o.game; }
    else if (r.k === 'veg') { const K = typeof GTG_VEG !== 'undefined' ? GTG_VEG.kinds.find(q => q.id === r.i) : null; o.thing = K ? K.name.toLowerCase() : 'marrow'; o.size = r.n > 0 ? `${(r.n / 10).toFixed(1).replace(/\.0$/, '')} kilos` : 'a lot'; }
  } catch (e) { /* the plain words */ }
  o.a = p3A(o.thing);
  return o;
}
/** Your news not told yet, newest first (today's or yesterday's; at most three): { k, i, n, w, d, key, line }. */
function _p3mNews(m) {
  const W = _p3W(), today = m.today, out = [];
  const fresh = (d) => d === today || (typeof _wdDaysBetween === 'function' && _wdDaysBetween(d, today) === 1);
  for (const r of (Array.isArray(W.p3nw) ? W.p3nw : []).slice().reverse()) {
    if (!Array.isArray(r) || !fresh(r[3])) continue;
    const n = { k: r[0], i: r[1], n: Number(r[2]) || 0, w: r[4] || '', d: r[3] };
    out.push(n);
  }
  // a game won with the folk today or yesterday (the folk remember it: vgm.<villager>, folk3's games)
  for (const V of VALE_FOLK) { const g = W['vgm.' + V.id]; if (g && g.r === 'won' && g.g && fresh(g.d) && P3_RUMOUR_GAMES[g.g]) out.push({ k: 'win', i: g.g + '-' + V.id, n: 0, w: V.id, d: g.d }); }
  // the prize vegetable, once it weighs something worth telling (the giant veg, 94-garden-zz-6veg.js)
  try { if (typeof _gtgvGet === 'function' && typeof _gtgvUnits === 'function') { const P = _gtgvGet(), u = _gtgvUnits(); if (P && P.k && u >= 20) out.push({ k: 'veg', i: P.k, n: Math.min(999, u), w: '', d: today }); } } catch (e) { /* no veg */ }
  const seen = new Set(), list = [];
  for (const n of out) {
    n.key = n.k + '.' + n.i + '.' + (n.k === 'veg' ? Math.floor(n.n / 10) : n.d);   // (the vegetable: news again each time it is a kilo heavier)
    if (seen.has(n.key) || W['p3rm.t.' + n.key]) continue; seen.add(n.key);
    n.line = _p3mFill(P3_RUMOUR_WORDS[n.k].tell, _p3mWords(n));
    list.push(n);
    if (list.length >= 3) break;
  }
  return list;
}
/* ---------- the talk card: their stage of the rumour, and Tell them something ---------- */
p3On('talk', (row, F, m, lines, actions) => {
  const id = row.id; if (!VALE_FOLK_ROW.has(id) || !P3_RUMOUR_VOICE[id]) return;
  if (m.visit) { _p3mVisitLine(id, m, lines); return; }
  const W = _p3W(), r = W.p3rm, now = _p3mNow(m);
  if (r && r.by && p3RumourLive(r, now) && W['p3rm.s.' + id] !== r.key) {
    const h = Array.isArray(r.h) ? r.h : [], i = h.indexOf(id);
    if (i >= 0) {
      const st = Math.min(3, i + 1), from = p3Name(i === 0 ? r.by : h[i - 1]), o = Object.assign(_p3mWords(r), { from });
      lines.unshift(_p3mFill(P3_RUMOUR_WORDS[r.k].s[st - 1], o) + ' ' + P3_RUMOUR_VOICE[id].tail);
      W['p3rm.s.' + id] = r.key; _p3Save();
    } else if (id === r.by && h.length) { lines.push(P3_RUMOUR_VOICE[id].passed); W['p3rm.s.' + id] = r.key; _p3Save(); }
  }
  if (!(F && (F.met || F.talks > 0))) return;
  const news = _p3mNews(m);
  if (news.length) actions.push({ label: P3_RUMOUR_SAY.tellWord(p3Name(id)), run: (T) => _p3mTellCard(id, T, m) });
});
function _p3mTellCard(id, T, m) {
  const news = _p3mNews(m);
  if (!news.length) { T.say(P3_RUMOUR_SAY.none, []); return; }
  T.say(P3_RUMOUR_SAY.ask, news.map((n, k) => ({ label: n.line, primary: k === 0, run: (T2) => _p3mTell(id, n, T2, m) })));
}
/** Told: the rumour starts with them (a new one takes the place of the old). */
function _p3mTell(id, n, T, m) {
  const W = _p3W(), now = _p3mNow(m);
  W['p3rm.t.' + n.key] = m.today;
  W.p3rm = { k: n.k, i: n.i, n: n.n, w: n.w || '', d: m.today, t: now, by: id, h: [], key: n.key, v: 0, s3: 0 };
  W['p3rm.s.' + id] = n.key;
  for (const k of [..._p3.doorQ.keys()]) if (k.startsWith('rumour:')) _p3.doorQ.delete(k);   // (the old one's visit is off)
  const up = p3Friend(id, 1, 'rmtell'); _p3Save();
  T.say([P3_RUMOUR_VOICE[id].told].concat(up && up.length ? [up[0]] : []).join(' '), []);
}
/* ---------- it goes round: a hop when one is due (a few compares every five seconds), the visit, the ribbon ---------- */
function _p3mTick(m) {
  const W = _p3W(), r = W.p3rm; if (!r || !r.by || !P3_RUMOUR_WORDS[r.k]) return;
  const now = _p3mNow(m);
  if (!p3RumourLive(r, now)) { if (now - r.t > P3_RUMOUR_LIFE * 3 || now < r.t - 60) { delete W.p3rm; _p3Save(); } for (const k of [..._p3.doorQ.keys()]) if (k.startsWith('rumour:')) _p3.doorQ.delete(k); return; }
  const due = p3RumourDue(r, now); let changed = false;
  if (!Array.isArray(r.h)) r.h = [];
  while (r.h.length < due) { const nx = p3RumourNext(r, typeof _p3fRows === 'function' ? _p3fRows(m) : VALE_FOLK.map(q => q.id)); if (!nx) break; r.h.push(nx); changed = true; }
  const st = p3RumourStage(r);
  if (st >= 3 && !r.s3) { r.s3 = 1; W.p3rmx = (Number(W.p3rmx) || 0) + 1; changed = true; }
  if (changed) _p3Save();
  // whoever has it at its second telling comes round to see (the door visit, priority 4), while they are out and about
  if (st >= 2 && !r.v) {
    const who = r.h[r.h.length - 1];
    for (const k of [..._p3.doorQ.keys()]) if (k.startsWith('rumour:') && k !== 'rumour:' + who) _p3.doorQ.delete(k);
    if (p3Out(who)) p3DoorWant(who, 'rumour', { knockWords: `${p3Name(who)} is at your door. They look as if they have heard something.`, arrive: (V, done) => _p3mAtDoor(who, V, done), missed: () => { const W2 = _p3W(); if (W2.p3rm && W2.p3rm.key === r.key) { W2.p3rm.v = 2; _p3Save(); } } });
    else _p3.doorQ.delete('rumour:' + who);
  }
}
function _p3mAtDoor(id, V, done) {
  const W = _p3W(), r = W.p3rm; if (!r || r.v) { done(true); return; }
  const o = _p3mWords(r), voice = P3_RUMOUR_VOICE[id] || P3_RUMOUR_VOICE.pip;
  const answer = (T, yes) => {
    const R = _p3W().p3rm; let up = null;
    if (R && R.key === r.key && !R.v) { R.v = 1; up = p3Friend(id, 1, 'rmdoor.' + r.key); p3Xp('rumour', 1); _p3Save(); }
    T.say([yes ? voice.yes : voice.no].concat(up && up.length ? [up[0]] : []).join(' '), []);
  };
  try {
    wdTalk({ name: p3Name(id), art: p3Art(id), lines: [_p3mFill(P3_RUMOUR_WORDS[r.k].visit, o)], at: { x: V.x, y: V.y }, bye: 'Goodbye',
      actions: [{ label: P3_RUMOUR_SAY.yes, primary: true, run: (T) => answer(T, true) }, { label: P3_RUMOUR_SAY.no, run: (T) => answer(T, false) }],
      onClose: () => done(true) });
  } catch (e) { done(true); }
}
/* ---------- friends: what goes round about you (wd.rm), and what a visiting friend hears ---------- */
p3On('wire', (w, out) => {
  const r = w && w.p3rm; if (!r || !r.by || !P3_RUMOUR_KINDS.includes(r.k)) return;
  const now = _p3mNow(null); if (!p3RumourLive(r, now)) return;
  const h = Array.isArray(r.h) ? r.h : [], carrier = h.length ? h[h.length - 1] : r.by;
  const item = String(r.i || '');   // (a game won: 'race-pip', the game and who you beat)
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(item)) return;
  out.rm = [r.k, item, p3RumourStage(r), carrier, p3DayNum(r.d), Math.max(0, Math.min(999, Math.round(Number(r.n) || 0)))];
});
/** On a visit: the rumour about your friend, from your friend's snapshot, as one of the lines in this villager's card. */
function _p3mTheirs(m) {
  const rm = typeof _wdTheir === 'function' ? _wdTheir(m).rm : null;
  if (!Array.isArray(rm) || rm.length < 6 || !P3_RUMOUR_WORDS[rm[0]]) return null;
  const [k, i, st, by, d, n] = rm, w = k === 'win' ? String(i).split('-')[1] || '' : '';
  return { k, i, st: Math.max(0, Math.min(3, st | 0)), by, d, n, w, key: [k, i, d].join('.') };
}
function _p3mClause(R, m) {
  const host = typeof _gdvFirst === 'function' ? _gdvFirst() : 'your friend', st = Math.max(1, R.st);
  return _p3mFill(P3_RUMOUR_WORDS[R.k].c[st - 1], Object.assign(_p3mWords(R), { host }));
}
function _p3mVisitLine(id, m, lines) {
  const R = _p3mTheirs(m); if (!R || R.by !== id) return;
  const W = _p3W(), k = 'p3rmv.' + R.key + '.' + R.st; if (W[k] === m.today) return;
  W[k] = m.today; _p3Save();
  lines.unshift(_p3mCap(P3_RUMOUR_SAY.heard[Math.max(0, R.st - 1)] + _p3mClause(R, m)) + '! ' + P3_RUMOUR_VOICE[id].tail);
}
/** As a friend arrives in your vale: once, who is telling everyone what about you. */
function _p3mArrive(m) {
  if (!m || !m.visit) return;
  const R = _p3mTheirs(m); if (!R || R.st < 1 || !VALE_FOLK_ROW.has(R.by)) return;
  const k = R.key + '.' + R.st; if (_p3m.arrived === k) return; _p3m.arrived = k;
  const W = _p3W(), wk = 'p3rma.' + R.key; if (W[wk]) return; W[wk] = m.today; _p3Save();
  setTimeout(() => p3Ambient(P3_RUMOUR_SAY.arrive(p3Name(R.by), _p3mClause(R, m)) + '.', 9000), 2600);
}
p3On('tick', (m, n) => {
  if (m.visit) { if (n % 4 === 2) { try { _p3mArrive(m); } catch (e) { /* only words */ } } return; }
  if (n % 5 === 0) { try { _p3mTick(m); } catch (e) { console.error('[p3folk] rumour', e); } }
});
p3On('end', () => { _p3m.arrived = ''; });
p3On('facts', () => ({ p3Rumour: Number(_p3W().p3rmx) || 0 }));
p3On('dev', (what, a1) => {
  const m = _p3M(), W = _p3W();
  if (what === 'pike') { _p3mNote('fish', a1 || 'pike', 64, ''); return JSON.stringify(_p3mNews(m)); }
  if (what === 'tell') { const n = _p3mNews(m)[0]; if (!n) return 'no news to tell'; _p3mTell(a1 || 'pip', n, { say() { } }, m); return JSON.stringify(W.p3rm); }
  if (what === 'hours') { const r = W.p3rm; if (!r) return 'no rumour'; r.t -= Math.round((Number(a1) || 3) * 60); _p3Save(); _p3mTick(m); return JSON.stringify(W.p3rm); }
  if (what === 'clear') { delete W.p3rm; for (const k of Object.keys(W)) if (/^p3rm[.svax]|^p3nw$/.test(k)) delete W[k]; _p3Save(); return 'cleared'; }
  return JSON.stringify({ rumour: W.p3rm || null, news: _p3mNews(m), now: _p3mNow(m) });
}, 'rumour');
