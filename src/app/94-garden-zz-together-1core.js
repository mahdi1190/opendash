/* ============================================================
   TOLD AND HEARD TOGETHER (team SYNC-SCENE, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 31; messages: 94-garden-zz-together-0rules.js).
   1. SOUNDS. Whatever one of you makes sound (gardenSfx, wdSound, gpTone, _fxSound, _glSound, gardenCitySound, the reel) the other hears from where it
      happened, with the same dice. A sound both pages make by themselves out of the same event is one sound (_tahOnce). Not told: the menu's own clicks,
      and what both pages play from one shared game or clock already (TAH_OWN).
   2. TALK. Whoever opens a talk (wdTalk) or a street scene's card (usCard, .cv-ask) leads it. The other sees the words over the speaker's head, may come in
      (a click, or by talking to the same person), and then has the same card, the same answers; the first press counts for both and says whose it was.
      own: 1 in wdTalk's o keeps a talk to yourself (your letters, your gnome). dark: 1 marks grown-up words: shown only to somebody who has the Understory on.
      A line that names a task or a person of the dashboard is never told (_tahPrivate).
   3. WHAT IS REMEMBERED: 94-garden-zz-together-2keep.js.
   The clock both go by is the garden's (_gdNow, 94-garden-live-8co.js).
     tahLinked()   are you told and heard by somebody just now?      gardenTogetherLog()   what was told and heard (for checking)
   ============================================================ */
const _tah = { role: '', gen: '', on: false, peers: new Set(), out: [], outT: 0, outAt: 0, hearing: 0, once: new Map(), told: new Map(), X: null, F: new Map(), gone: new Map(), J: null, hiAt: 0, hiN: 0, seq: 0, reel: 0, log: [], priv: null, privAt: 0, raf: 0 };
const TAH = Object.freeze({ far: 16, near: 9, reach: 3.4, gap: 120, same: 900, before: 450, stale: 14000, again: 3500, shown: 60000 });
/* (the evenings' song, bells, count and shells, the snow fight, the bicycles and the shifts: PLAY's pages both play them, each from the shared clock or its own message. Told as well, each note came
   twice, and the friend's copy of a sung note had no pitch.) */
const TAH_OWN = /^(vn|gt|pl)|^ev(?!cup$|laugh$|dip$)|^sn(throw|hit|oof)$|^sh(bell|glass|door)$|^bk|^rd(?!step$|ping$)|^(tab|open|close|cant|ok|friend)$/;
const _tahWave = ['sine', 'triangle', 'square', 'sawtooth'];
function tahLinked() { return _tah.role === 'guest' ? _tah.on : _tah.role === 'own' && _tah.peers.size > 0; }
const _tahAt = (v) => Math.max(0, Math.min(10000, Math.round((Number(v) || 0) * 10)));
const _tahActor = (w) => { try { if (w === 0 && _tah.role === 'own') return null; const A = _gll.actors.get(w); return A && !A.me && Number.isFinite(A.x) ? A : null; } catch (e) { return null; } };
const _tahName = (w) => { const A = _tahActor(w); return A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend'; };
const _tahMyW = () => _tah.role === 'guest' ? _glv.w || 0 : 0;
const _tahHere = (A) => !!A && !A.away && (typeof gardenFriendHere !== 'function' || gardenFriendHere(A)) && !A.rm === !(typeof _grm !== 'undefined' && _grm.on);
const _tahDist = (x, y) => Math.hypot(x - _gw.px, (y - _gw.py) * .8);
function _tahLog(k, v) { _tah.log.push({ t: _gdNow(), k, v }); if (_tah.log.length > 300) _tah.log.splice(0, 100); }
function gardenTogetherLog() { return _tah.log.slice(); }

/* ---------- to and fro ---------- */
/** op: as in the rules; o.skip: a friend who is not told (it came from them), o.to: only this friend, o.dark: only who may hear it. */
function _tahSay(op, o) { if (!tahLinked()) return; _tah.out.push({ op, o: o || {} }); if (!_tah.outT) _tah.outT = setTimeout(_tahFlush, Math.max(25, TAH.gap - (performance.now() - _tah.outAt))); }
const _tahBytes = new TextEncoder();
function _tahBody(L, send) { for (let i = 0; i < L.length;) { const ops = []; let n = 60; while (i < L.length && ops.length < TAH_OPS_MAX) { const l = _tahBytes.encode(JSON.stringify(L[i])).length + 1; if (ops.length && n + l > 3600) break; n += l; ops.push(L[i++]); } send({ ops }); } }
function _tahFlush() {
  clearTimeout(_tah.outT); _tah.outT = 0; _tah.outAt = performance.now(); const L = _tah.out; _tah.out = []; if (!L.length) return;
  if (_tah.role === 'guest') { _tahBody(L.map(q => q.op), (b) => _glvSend('tg', b)); return; }
  for (const g of _usGuests()) if (_tah.peers.has(g.f)) { const M = L.filter(q => q.o.skip !== g.f && (!q.o.to || q.o.to === g.f) && (!q.o.dark || g.dark)).map(q => q.op); if (M.length) _tahBody(M, (b) => _glhSend(g.f, 'tg', b)); }
}
function _tahHostIn(ev) {
  _tah.role = 'own'; for (const raw of Array.isArray(ev.ops) ? ev.ops.slice(0, TAH_OPS_MAX) : []) {
    const c = tahOpClean(raw, true); if (!c) continue; if (c.o === 'hi') { _tah.peers.add(ev.f); _tahTellAll(ev.f); continue; }
    if (c.o === 'press') { const f = _tah.F.get(c.b), G = f && _usGuests().find(g => g.w === f.w); if (G) f.pw = ev.w; if (G && G.f !== ev.f) { _tahSay(Object.assign({}, raw, { w: ev.w }), { to: G.f }); continue; } }
    if (c.o === 'took' && c.d === 1) { const f = _tah.F.get(c.b), w = f && f.pw || 0, q = Object.assign({}, raw, { w }); delete q.d; _tahSay(q, { skip: ev.f }); _tahIn(c, w, ev.f); continue; }   // (d: not the one who leads the talk; who, this page knows: 0 is you)
    else if (c.o !== 'keep' && c.o !== 'bird') _tahSay(Object.assign({}, raw, { w: ev.w }), { skip: ev.f, dark: c.o === 'talk' && c.d === 1 });
    _tahIn(c, ev.w, ev.f);
  }
}
function _tahGuestIn(ev) {
  if (_usRole() !== 'guest') return; for (const raw of Array.isArray(ev.ops) ? ev.ops.slice(0, TAH_OPS_MAX) : []) {
    const c = tahOpClean(raw, false); if (!c) continue; if (c.o === 'fresh') { _tahKeepFresh(); continue; } if (c.o === 'rows') { _tahKeepRows(c.v); continue; } if (c.o === 'sum') { _tahSumIn(c.n || 0); continue; } if (c.o === 'kept') { _tahkw.delete(c.n || 0); continue; } if (c.o === 'ready') { _tah.on = true; _tahKeepReady(); if (_tah.X) _tahAgain(); continue; } _tahIn(c, c.w || 0, '');
  }
}
/** Everything as it stands, for somebody who has just come in: what is remembered, and who is being talked to. */
function _tahTellAll(fid) {
  if (typeof gardenSceneTell === 'function') gardenSceneTell(fid); if (typeof _tahDaysTell === 'function') setTimeout(() => _tahDaysTell(1), 400);
  const rows = _tahKeepAll(), send = (b) => _glhSend(fid, 'tg', b), ops = [{ o: 'fresh' }]; let L = [], n = 0; const cut = () => { if (L.length) ops.push({ o: 'rows', t: JSON.stringify(L) }); L = []; n = 0; };
  for (const q of rows) { const l = JSON.stringify(q).length + 1; if (n + l > 2900 || L.length >= 90) cut(); L.push(q); n += l; } cut(); ops.push({ o: 'ready' }); _tahBody(ops, send); setTimeout(() => { if (_tah.X) _tahAgain(fid); for (const f of _tah.F.values()) if (f.raw) _tahSay(Object.assign({}, f.raw, { w: f.w }), { to: fid, dark: f.d }); }, 300);
}
function _tahIn(c, w, fid) {
  if (c.o === 'days') { if (typeof _tahDaysIn === 'function') _tahDaysIn(c.v); } else if (c.o === 'shot') { if (_tah.role === 'guest' && typeof gardenSceneShotIn === 'function') gardenSceneShotIn(c); } else if (c.o === 'bird') { if (typeof _tahBirdIn === 'function') _tahBirdIn(c); } else if (c.o === 'snd' || c.o === 'ton') _tahHear(c, w); else if (c.o === 'talk') _tahTalkIn(c, w); else if (c.o === 'shut') _tahShutIn(c.b, w); else if (c.o === 'in') { const X = _tah.X; if (X && X.id === c.b) { X.with = c.d !== 1; _tahBy(X.el, X.with ? _tahName(w) + ' is with you' : ''); } }
  else if (c.o === 'press') { const X = _tah.X; if (X && X.id === c.b && X.n === c.n && X.did !== c.n) { X.did = c.n; const l = X.c[c.x]; if (l != null) { if (X.c.length > 1) X.next = _tahName(w) + ': ' + l; _tahSay(Object.assign({ o: 'took', b: X.id, n: c.n, x: c.x }, _tah.role === 'own' ? { w } : { d: 1 })); _tah.by = w; try { X.press(c.x); } finally { _tah.by = null; } setTimeout(() => { if (_tah.X === X && X.n === c.n) { X.n++; _tahAgain(); } }, 60); } } else if (X && X.id === c.b && X.n > c.n && performance.now() - (X.toldT || 0) > 400) _tahAgain(); }   // (an answer that brought no new words: the same ones again, to be answered again; an answer to words that are over: they did not hear the new ones)
  else if (c.o === 'took') { const f = _tah.F.get(c.b); if (f && f.v.c.length > 1) f.by = [c.n, (w === _tahMyW() ? 'You' : _tahName(w)) + ': ' + (f.v.c[c.x] || '')]; } else if (c.o === 'keep') _tahKeepIn(c.v, w, fid, c.n);
}

/* ---------- sounds ---------- */
/** Two pages often make the same sound out of one event. True when this one was heard already (from: 'me' or 'them'); each hearing covers one. */
function _tahOnce(key, from) {
  const now = performance.now(), q = _tah.once.get(key) || {}, other = from === 'me' ? 'them' : 'me', was = q[other] || -1e9; if (now - was < (from === 'me' ? TAH.before : TAH.same)) { q[other] = -1e9; _tah.once.set(key, q); return true; }
  q[from] = now; _tah.once.set(key, q); if (_tah.once.size > 200) for (const [k, v] of _tah.once) if (now - Math.max(v.me || 0, v.them || 0) > 4000) _tah.once.delete(k); return false;
}
/** Is a sound of this page's to be told? Not while playing a friend's, not in a scene both are in (it plays on both), not with nobody there. */
const _tahTells = () => !_tah.hearing && tahLinked() && typeof _gw !== 'undefined' && _gw.on && !(typeof _usp !== 'undefined' && _usp.R && _usp.R.sync);
/** Where it happened: what the sound says itself, else where you stand. */
const _tahPlace = (o) => o && Number.isFinite(o.x) && Number.isFinite(o.y) ? [_tahAt(o.x), _tahAt(o.y)] : [_tahAt(_gw.px), _tahAt(_gw.py)];
function _tahSnd(k, n, o, t) { const [x, y] = _tahPlace(o), op = { o: 'snd', k, x, y }; if (n) op.n = n; if (t && Object.keys(t).length) op.t = JSON.stringify(t); _tahSay(op); _tahLog('told', k); }
/** A way out for one sound of a friend's: how loud and from which side; null when it is too far off or behind a wall. */
function _tahOut(c, w, far) {
  const A = _tahActor(w); if (A && !_tahHere(A)) return null; const x = c.x == null ? A && A.x : c.x / 10, y = c.y == null ? A && A.y : c.y / 10; if (!Number.isFinite(x) || !Number.isFinite(y)) return null; const u = _tahDist(x, y) / (far || TAH.far); if (u >= 1) return null;
  if (!_gsAllowed() || !_gsPrefs().fx) return null; const ac = _gsnCtx(); if (!ac || !_gsn.g) return null; const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; g.gain.value = .9 * Math.pow(1 - u, 1.5); if (p) { p.pan.value = Math.max(-.85, Math.min(.85, typeof gardenPanOf === 'function' ? gardenPanOf(x, y, 0) || 0 : 0)); g.connect(p); p.connect(_gsn.g.fx); } else g.connect(_gsn.g.fx);
  setTimeout(() => { try { g.disconnect(); if (p) p.disconnect(); } catch (e) { /* gone */ } }, 9000); return { ac, g, u };
}
function _tahHear(c, w) {
  const key = c.o === 'ton' ? 'ton.' + _tahSig(c.v) : c.k; if (_tahOnce(key, 'them')) { _tahLog('same', key); return; } const cut = key.indexOf('.'), kind = key.slice(0, cut), name = key.slice(cut + 1), v = c.v || {}; _tah.hearing++;
  try {
    if (kind === 'city') { if (_tahHere(_tahActor(w) || { rm: 0 })) gardenCitySound(name, { x: c.x / 10, z: c.y / 10 * .8, far: v.far, g: v.g, seed: c.n || 1 }); _tahLog('heard', key); return; }
    if (kind === 'act') { if (_tahHere(_tahActor(w))) { if (name === 'bleat') _gflkBleat({ x: c.x / 10, y: c.y / 10 }); else _gsiHorn(name === 'horn1'); } _tahLog('heard', key); return; }
    const O = _tahOut(c, w, name === 'cheer' || name === 'bell' || name === 'gate' ? 30 : 0); if (!O) { _tahLog('far', key); return; } _tahLog('heard', key);
    if (kind === 'ton') wdSound(c.v.map(q => [q[0], q[1] / 1000, _tahWave[q[2]], q[3] / 1e4, q[4] / 1000]), O.g); else if (kind === 'fx') _fxSound(name, O.g);
    else for (let i = 0, n = v.rare === 1 && (name === 'tick' || name === 'drag') ? 5 : 1; i < n; i++) { if (i) _gsn.last['~' + name] = 0; gardenSfx(name, { out: O.g, R: gardenRand((c.n || 1) + i), k: v.k, sp: v.sp, rare: v.rare, at: i * .17 }); }
  } finally { _tah.hearing--; }
}
const _tahSig = (rows) => rows.map(q => q[0] + '/' + q[1]).join(',').slice(0, 90);
/** Notes told: [[hz, seconds, wave, loudness, after]] as wdSound takes them. True: heard already, not again. */
function _tahNotes(list, o) {
  const rows = (list || []).slice(0, 16).map(q => [Math.round(q[0]), Math.max(5, Math.min(6000, Math.round((q[1] || .1) * 1000))), Math.max(0, _tahWave.indexOf(q[2] || 'sine')), Math.max(0, Math.min(2000, Math.round((q[3] || .02) * 1e4))), Math.max(0, Math.min(9000, Math.round((q[4] || 0) * 1000)))]); if (!rows.length || rows.some(q => !(q[0] >= 20 && q[0] <= 12000))) return false;
  if (_tahOnce('ton.' + _tahSig(rows), 'me')) return true; const [x, y] = _tahPlace(o); _tahSay({ o: 'ton', x, y, t: JSON.stringify(rows) }); _tahLog('told', 'ton.' + _tahSig(rows)); return false;
}
/** The reel sings for the one beside you too: told about once a second, with how tight the line is. */
function _tahReel(kind, tn) { if (!_tahTells() || performance.now() - _tah.reel < 900) return; _tah.reel = performance.now(); _tahSnd('sfx.' + kind, 1 + Math.floor(tn * 99), null, { k: Math.round(tn * 100) / 100, rare: 1 }); }
function _tahWrapSounds() {
  /* eslint-disable no-func-assign */
  { const f = gardenSfx; gardenSfx = function (name, o) {
    if (!_tahTells() || TAH_OWN.test(name) || !Object.prototype.hasOwnProperty.call(_gsSfx, name)) return f.apply(this, arguments); const now = performance.now(), quick = name === 'tick' || name === 'strain' || name === 'drag'; if (now - (_tah.told.get(name) || 0) < (quick ? 850 : 70)) return f.apply(this, arguments); if (_tahOnce('sfx.' + name, 'me')) return true;
    _tah.told.set(name, now); const n = 1 + Math.floor(Math.random() * 1e9), t = {}; if (o) { if (Number.isFinite(o.k)) t.k = Math.round(o.k * 100) / 100; if (typeof o.sp === 'string') t.sp = o.sp; if (o.rare) t.rare = 1; } _tahSnd('sfx.' + name, n, o, t); return f.call(this, name, Object.assign({}, o, { R: gardenRand(n) }));   // random-ok: the dice of one act, told with it
  }; }
  { const f = wdSound; wdSound = function (list, out) { if (!out && _tahTells() && _tahNotes(list)) return undefined; return f.apply(this, arguments); }; }
  { const f = _glSound; _glSound = function (name) { if (_tahTells() && GL_SOUNDS[name] && _tahNotes(GL_SOUNDS[name])) return undefined; return f.apply(this, arguments); }; }
  { const f = gpTone; gpTone = function (notes, o) { const q = o || {}; if (_tahTells() && !(typeof _gdpPopOpen === 'function' && _gdpPopOpen()) && _tahNotes((notes || []).map((hz, i) => [hz, q.len || .32, q.type || 'triangle', q.vol || .07, i * (q.gap || .12)])) && !q.force) return undefined; return f.apply(this, arguments); }; }
  { const f = _fxSound; _fxSound = function (kind, out) { if (!out && _tahTells()) { if (_tahOnce('fx.' + kind, 'me')) return undefined; _tahSnd('fx.' + kind); } return f.apply(this, arguments); }; }
  { const f = gardenCitySound; gardenCitySound = function (name, o) { if (!_tahTells()) return f.apply(this, arguments); if (_tahOnce('city.' + name, 'me')) return true; const q = Object.assign({}, o); if (!q.seed) q.seed = 1 + Math.floor(Math.random() * 3); _tahSnd('city.' + name, q.seed, { x: q.x == null ? _gw.px : q.x, y: q.z == null ? _gw.py : q.z / .8 }, Object.assign({}, q.far ? { far: Math.min(200, q.far) } : null, q.g ? { g: q.g } : null)); return f.call(this, name, q); }; }   // random-ok: told with it
  // (the fog horn's answer and a lost lamb: each page works out from where it stands how far off that is)
  { const f = _gsiHorn; _gsiHorn = function (answer) { if (_tahTells()) { if (_tahOnce('act.horn' + (answer ? 1 : 0), 'me')) return undefined; _tahSnd('act.horn' + (answer ? 1 : 0)); } return f.apply(this, arguments); }; }
  { const f = _gflkBleat; _gflkBleat = function (L) { if (_tahTells() && L) { if (_tahOnce('act.bleat', 'me')) return undefined; _tahSnd('act.bleat', 0, L); } return f.apply(this, arguments); }; }
  /* eslint-enable no-func-assign */
}

/* ---------- talk: the one who leads it ---------- */
/** Would these words tell something of the dashboard, or name a friend who is not here? Then they stay on this page. */
function _tahPrivate(t) {
  const now = performance.now(); if (!_tah.priv || now - _tah.privAt > 20000) { _tah.privAt = now; const L = []; try { for (const p of state.people || []) if (p && !p.self && /\s/.test(String(p.name || '').trim())) L.push(String(p.name).trim().toLowerCase()); for (const q of state.tasks || []) if (q && String(q.title || '').trim().length > 5) L.push(String(q.title).trim().toLowerCase()); } catch (e) { /* no dashboard here */ } try { const here = new Set([..._gll.actors.values()].map(A => String(A.n || '').toLowerCase())); if (_tah.role === 'own') for (const f of _gscFriendList()) { const n = _glhByName(f.id); if (n && n.length > 2 && !here.has(n.toLowerCase())) L.push(n.toLowerCase()); } } catch (e) { /* nobody */ } _tah.priv = L; }
  const s = t.toLowerCase(); return _tah.priv.some(q => s.includes(q));
}
const _tahId = () => Math.floor(performance.now() % 1e8).toString(36).padStart(6, '0') + Math.floor(Math.random() * 36 ** 4).toString(36).padStart(4, '0');   // random-ok: a name for one talk
/** What a talk or a card says now. X: { el, press(i), shut(), name, who, x, y, d, m, own }. */
function _tahTell(X, text, labels) {
  if (X.own || !text) return; X.l = String(text); X.c = (labels || []).map(q => tahText(q, 90) || '…').slice(0, 9); X.id = X.id || _tahId(); X.n = (X.n || 0) + 1; X.rep = 0; _tah.X = X; if (X.next) { _tahBy(X.el, X.next); X.next = ''; } else if (!X.with) _tahBy(X.el, ''); if (tahLinked()) _tahAgain();
}
function _tahAgain(fid) {
  const X = _tah.X; if (!X || !X.l || X.own) return; if (_tahPrivate([X.name, X.l].concat(X.c).join(' | '))) { if (X.out) { X.out = false; _tahSay({ o: 'shut', b: X.id }); } return; } X.out = true; if (!fid) X.toldT = performance.now();
  const v = { a: X.name || '', l: X.l.slice(0, 900), c: X.c }; if (X.who) v.w = X.who; if (X.m) v.m = 1; const op = { o: 'talk', b: X.id, n: X.n, x: _tahAt(X.x), y: _tahAt(X.y), t: JSON.stringify(v) }; if (X.d) op.d = 1; _tahSay(op, { to: fid || '', dark: !!X.d }); _tahLog('talk', X.id + ' ' + X.n);
}
function _tahOver(X) { if (_tah.X !== X) return; _tah.X = null; if (X.out) { const say = () => _tahSay({ o: 'shut', b: X.id }); say(); setTimeout(say, 900); setTimeout(say, 2600); } }   // (said again, for a wire that loses one: nobody is left with a card that no longer answers)
/** The one who leads presses an answer: the other sees which. */
function _tahPressed(X, i) { if (_tah.by != null || !X || !X.out || X.did === X.n) return; X.did = X.n; if (X.c.length > 1) _tahSay({ o: 'took', b: X.id, n: X.n, x: i }); }
/** A small line in a card: who is with you, whose answer it was. */
function _tahBy(el, t) { if (!el) return; let b = el.querySelector('.tah-by'); if (!t) { if (b) b.remove(); return; } if (!b) { b = document.createElement('span'); b.className = 'tah-by'; b.setAttribute('role', 'status'); (el.querySelector('.wd-talk-in, .us-card') || el).appendChild(b); } b.textContent = t; }

/* ---------- talk: the one who sees and hears it ---------- */
function _tahTalkIn(c, w) {
  let f = _tah.F.get(c.b); if (f && f.n > c.n || _tah.gone.get(c.b) >= c.n) return; if (f && f.n === c.n) _tahPressAgain(f); const fresh = !f || f.n !== c.n; if (!f) { f = { b: c.b, w }; _tah.F.set(c.b, f); for (const [k, q] of _tah.F) if (q.w === w && k !== c.b) _tahShutIn(k, w); }
  const hush = c.d === 1 && !(typeof usDark === 'function' && usDark()); Object.assign(f, { n: c.n, d: c.d === 1, x: c.x / 10, y: c.y / 10, at: fresh ? performance.now() : f.at, heard: performance.now(), hush, v: hush ? { a: '', l: '…', c: [] } : c.v, raw: { o: 'talk', b: c.b, n: c.n, x: c.x, y: c.y, d: c.d, t: JSON.stringify(c.v) } }); if (!fresh) return; if (_tah.role === 'own' && c.v.w && typeof gardenFirstStep === 'function' && gardenFirstStep() === 'folk') _gfd.met.add(c.v.w); _tahLog('line', c.b + ' ' + c.n);
  const X = _tah.X; if (X && !hush && _tahSamePerson(f, X) && w < _tahMyW()) { const T = X.T, o = T && T.o; X.own = 1; _tahOver(X); if (T && o) { const end = o.onClose; o.onClose = null; wdTalkClose(true); o.onClose = end; _tahJoin(f, o); return; } }   // (both of you spoke to the same person at once: the garden's own talk goes on, and you are in it)
  if (_tah.stay && _tah.stay.w === w && performance.now() < _tah.stay.until && !hush && !_tah.J && !(typeof _wd !== 'undefined' && _wd.talk)) { _tah.stay = null; _tahJoin(f); _tahVoice(f); return; }   // (one thing leads to the next: you stay in it)
  if (_tah.J && _tah.J.b === f.b) { _tah.J.put(f); _tahVoice(f); return; } const near = _tahNear(f); if (near) _tahVoice(f); if (f.off) return; if (f.v.m && !hush && !(typeof _wd !== 'undefined' && _wd.talk) && !(typeof _usp !== 'undefined' && (_usp.R || _usp.card))) { if (near || typeof _vsc !== 'undefined' && _vsc.G) { _tahJoin(f); return; } if (!f.asked) { f.asked = 1; _usWatch('', '', () => { _usWatchOff(); _tahJoin(f); }, _tahName(w), f.v.a || 'a moment'); } }
  _tahLoop();
}
const _tahNear = (f) => { const A = _tahActor(f.w); return _tahHere(A) && _tahDist(f.x, f.y) < TAH.near; };
function _tahVoice(f) { if (f.hush || !f.v.w || typeof cityVoice !== 'function' || !(cityResident(f.v.w) || typeof _ctyPassRow === 'function' && _ctyPassRow(f.v.w))) return; _tah.hearing++; try { cityVoice(f.v.w, f.v.l); } finally { _tah.hearing--; } }
const _tahSamePerson = (f, o) => !f.hush && !!f.v.a && (o.who && f.v.w ? o.who === f.v.w : f.v.a === (o.name || '')) && Math.hypot(f.x - (o.x == null ? _gw.px : o.x), f.y - (o.y == null ? _gw.py : o.y)) < 5;
/** You speak to somebody your friend is speaking to already: you come into that talk. */
function _tahMeet(o) { if (!tahLinked() || o.own || o.mir) return null; const q = { who: o.who, name: o.name, x: o.at && o.at.x, y: o.at && o.at.y }; for (const f of _tah.F.values()) if (f.v.c.length + 1 && !f.card && _tahSamePerson(f, q)) return f; return null; }
function _tahJoin(f, o) {
  if (_tah.J) _tahLeave(); f.off = 0; _tahSay({ o: 'in', b: f.b }); const J = _tah.J = { b: f.b, w: f.w, put() {}, close() {} };
  const T = wdTalk(Object.assign({}, o, { name: f.v.a, art: o && o.art || '', lines: [f.v.l], actions: [], at: f.v.m ? null : { x: f.x, y: f.y }, mir: 1, closeQuiet: true, onClose: () => { if (_tah.J === J) { _tah.J = null; const q = _tah.F.get(J.b); if (q) { q.off = 1; _tahSay({ o: 'in', b: J.b, d: 1 }); } } if (o && o.onClose) o.onClose(); } })); if (!T) { _tah.J = null; return null; }
  T.say = () => {}; J.put = (q) => { const own = q.v.w && typeof cityFavourMine === 'function' ? cityFavourMine(q.v.w) : null; /* (something out of your own bag, in a talk your friend leads) */ T.put(q.v.l, own ? q.v.c.concat([own.label]) : q.v.c, (i) => { if (own && i === q.v.c.length) { own.run(); return; } f.pw = 0; f.pr = { n: q.n, x: i, t: performance.now() }; _tahSay({ o: 'press', b: q.b, n: q.n, x: i }); }); _tahBy(T.el, q.by && q.by[0] === q.n - 1 ? q.by[1] : 'With ' + _tahName(q.w)); }; J.close = () => { if (_wd.talk === T) wdTalkClose(true); }; J.put(f); return T;
}
function _tahLeave() { const J = _tah.J; if (!J) return; const f = _tah.F.get(J.b); if (f) f.off = 1; J.close(); if (_tah.J === J) _tah.J = null; }
/** Your answer was given and the same words are still being said: the one who leads did not hear it, so it is given again (they take one answer to one line). */
function _tahPressAgain(f) { const q = f.pr; if (!q || q.n !== f.n || !_tah.J || _tah.J.b !== f.b || performance.now() - q.t < 1200) return; q.t = performance.now(); _tahSay({ o: 'press', b: f.b, n: q.n, x: q.x }); }
function _tahShutIn(b, w, lost) { const f = _tah.F.get(b); if (!f || f.w !== w) return; _tah.F.delete(b); if (!lost) { _tah.gone.set(b, f.n); if (_tah.gone.size > 40) _tah.gone.delete(_tah.gone.keys().next().value); } if (f.el) f.el.remove(); if (f.asked) _usWatchOff(); if (_tah.J && _tah.J.b === b) { const J = _tah.J; _tah.stay = { w, until: performance.now() + 4000 }; J.close(); if (_tah.J === J) _tah.J = null; } }

/* ---------- the words over a head, for whoever stands by ---------- */
function _tahFirst() { let b = null, d = TAH.reach; if (_tah.J || typeof _wd !== 'undefined' && _wd.talk || typeof _usp !== 'undefined' && (_usp.R || _usp.card) || typeof gardenWorldCovered === 'function' && gardenWorldCovered()) return null; for (const f of _tah.F.values()) { if (f.hush || !_tahNear(f)) continue; const q = _tahDist(f.x, f.y); if (q < d) { d = q; b = f; } } return b; }
function _tahLoop() { if (!_tah.raf && _tah.F.size) _tah.raf = requestAnimationFrame(_tahFrame); }
function _tahFrame() {
  _tah.raf = 0; const box = typeof _wdBox === 'function' ? _wdBox() : null; if (!_tah.F.size) { if (box) box.classList.remove('tah-near'); return; } const V = window.Vale3D, first = _tahFirst(), now = performance.now(); const calm = typeof _usp !== 'undefined' && _usp.R;
  if (box) box.classList.toggle('tah-near', !!first); const room = typeof _grm !== 'undefined' && _grm.on;
  for (const f of _tah.F.values()) {
    if (now - f.heard > TAH.stale || !_tahActor(f.w)) { _tahShutIn(f.b, f.w, true); continue; } const show = !!box && !calm && !(_tah.J && _tah.J.b === f.b) && _tahNear(f) && now - f.at < TAH.shown; if (!show) { if (f.el) f.el.hidden = true; continue; }
    if (!f.el) { f.el = document.createElement('div'); f.el.className = 'tah-say'; f.el.append(document.createElement('p'), document.createElement('span')); f.el.lastChild.textContent = 'Come into it'; f.el.lastChild.addEventListener('pointerdown', (ev) => ev.stopPropagation()); f.el.lastChild.addEventListener('click', (ev) => { ev.stopPropagation(); _tahJoin(f); }); } if (f.el.parentNode !== box) box.appendChild(f.el);
    if (f.shown !== f.n) { f.shown = f.n; const t = f.v.l; f.el.firstChild.textContent = t.length > 150 ? t.slice(0, 147).replace(/\s+\S*$/, '') + ' …' : t; } f.el.lastChild.hidden = f !== first; let p = null; try { p = V && V.project && !room ? V.project(f.x, f.y, 2.1) : null; } catch (e) { p = null; } const w = box.clientWidth, h = box.clientHeight; if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) p = { x: w / 2, y: 130 }; f.el.hidden = !!p.behind; f.el.style.transform = `translate(${Math.round(Math.max(150, Math.min(w - 150, p.x)))}px, ${Math.round(Math.max(110, Math.min(h - 160, p.y)))}px) translate(-50%, -100%)`;
  }
  _tahLoop();
}
function _tahKey(ev) {
  if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || !/^e$/i.test(ev.key)) return; if (typeof _usWatchKey === 'function' && _usWatchKey(ev)) return; if (!_tah.F.size) return; const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; const f = _tahFirst(); if (!f) return; ev.preventDefault(); ev.stopImmediatePropagation(); _tahJoin(f);
}

/* ---------- its beat ---------- */
function _tahTick() {
  if (typeof _gw === 'undefined') return; const r = _gw.on ? _usRole() : '', role = r === 'guest' ? 'guest' : r === 'own' && typeof _gll !== 'undefined' && _gll.role === 'host' ? 'own' : '', gen = role === 'guest' ? [_glv.fid, _glv.boot, _glv.gen].join('|') : role, now = performance.now();
  if (gen !== _tah.gen) { _tahLeave(); for (const f of [..._tah.F.values()]) _tahShutIn(f.b, f.w, true); _tah.gone.clear(); if (_tah.X) _tah.X.out = false; _tah.gen = gen; _tah.role = role; _tah.on = false; _tah.hiAt = -1e9; _tah.hiN = 0; _tah.out = []; _tah.priv = null; if (role !== 'own') _tah.peers.clear(); _tahKeepOff(); }
  if (role === 'guest' && !_tah.on && now - _tah.hiAt > (_tah.hiN < 4 ? 3000 : 20000)) { _tah.hiAt = now; _tah.hiN++; _glvSend('tg', { ops: [{ o: 'hi' }] }); }
  if (role === 'own' && _tah.peers.size) { const G = _usGuests(); for (const f of [..._tah.peers]) if (!G.some(g => g.f === f)) _tah.peers.delete(f); }
  if (_tah.J) { const f = _tah.F.get(_tah.J.b); if (f) _tahPressAgain(f); }
  if (_tah.X && _tah.X.out && now - (_tah.X.toldT || 0) > (_tah.X.rep < 2 ? 1100 : TAH.again) && tahLinked()) { _tah.X.rep++; _tahAgain(); }   // (the words that stand are said again while they stand: no talk is missed, none hangs on)
  _tahKeepTick(role); if (typeof _tahBirdTell === 'function') _tahBirdTell(); if (typeof _tahDaysTick === 'function') _tahDaysTick(); if (_tah.F.size) _tahLoop();
}
{
  let on = false; const start = () => {
    if (on || typeof _glhEvent !== 'function' || typeof _glvEvent !== 'function') return; on = true;
    /* eslint-disable no-func-assign */
    { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'tg') { _tahHostIn(ev); return; } return f.apply(this, arguments); }; }
    { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'tg') { _tahGuestIn(ev); return; } return f.apply(this, arguments); }; }
    /* eslint-enable no-func-assign */
    _tahWrapSounds(); window.addEventListener('keydown', _tahKey, true); if (typeof _vscKeys === 'function') _vscKeys();   /* (a village moment's keys listen from the start, before the garden's own: E walked you through a door in the middle of a birthday) */ setInterval(() => { try { _tahTick(); } catch (e) { if (!_tah.err) { _tah.err = 1; console.error('[together]', e); } } }, 250);
  }; if (typeof document !== 'undefined') setTimeout(start, 0);
}
