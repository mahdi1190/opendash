/* ============================================================
   WITH A FRIEND (multiplayer first, 1 Jan 2027): one way to ask a friend along, say who is in, begin at the same moment with the same luck, carry what
   changes, and end with one result. Whoever asks may be the host or the guest. Everything goes by the shared rows of 94-garden-live-8co.js (system 'wt'),
   so what was lost is said again, whoever comes late is told all of it, and a friend on an older version simply never hears of it.

     withOn(kind, o)      once, when the page loads. kind: a short word. o:
                            name(what) -> 'Hot Spots'          ask(r, who) / late(r, who) -> the words of the line (both have a default)
                            open(r)    they pressed Join and are there now: put the thing in front of them      bring(r) -> promise, if "there" is no room and no spot
                            quiet(r) -> true: my own panel is asking already      auto: false   do not begin by itself as soon as a second one is there        ok(what) -> may there be such a thing? (the host asks)
     withStart(kind, what, { place })   I want to do this together: asks everybody here. Gives the round r (one that is on already is joined).
     withJoin(r)   withFind(kind, what) -> a round that is on, or null     withNear() -> a friend's first name when somebody could be asked, else ''
     A round r:
       r.seed            the same number for everybody: RGK.rng(r.seed), coRand(r.seed, i)...
       r.go()            begin now (anybody who is in may). It begins 3 seconds later for everybody: 'go' is heard at once, r.time() runs from below 0
       r.time()          seconds since it began, by the host's clock; null before
       r.who()           [{ w, me, name, here, st, n, colour, live }]   st: 'coming' 'in' 'done' 'left' 'no'      r.others() the same without me and without who said no
       r.say(text)       how it stands with me, as often as you like (sent at most 7 times a second, the last one counts). Up to 78 of A-Za-z0-9_.,:|;-       r.live(w) reads it
       r.put(key, n, text)   r.got(key) -> { n, v, w }     something that is one and the same for everybody, and stays. The host's order decides between two at once
       r.tell(what, text)    something that happens once, now. Heard by the others as 'tell'
       r.done(n)         my part is over, with this score         r.end(n, text)   the whole thing is over, one result for everybody (the first word stands)
       r.leave()         I go; the others play on. withJoin(r) brings me back while it runs
       r.on(f)           f(what, a, b, c): 'who' | 'go' | 'live' (w, text) | 'set' (key, row) | 'tell' (w, what, text) | 'over' (r.res or null) | 'next' (the round after this one) | 'parted' | 'back'
       r.words()         one short line for your own panel: 'Robin has been asked.' 'Robin is on the way.' 'Robin is in.'
   Nobody is ever pulled or held: the line goes by itself, a beginning waits for nobody, and when the line drops the round goes on here on its own.
   ============================================================ */
const WT = Object.freeze({ ask: 26000, lead: 3200, ttl: 5400, every: 145, colours: ['#f0a13c', '#5cb8e8', '#8fce5a', '#e87aa4', '#b394f0', '#efd35a', '#62d0bd', '#d98a5f', '#a9b4c6', '#f2f2f2'] });
var _wtK;   /* (var, with no value: a file that runs before this one may name its thing too) */
const _with = { K: _wtK || (_wtK = new Map()), R: new Map(), mine: new Set(), line: null, tm: 0, asked: new Map() };
const _WT_ROUND = /^([ap]),(\d{0,14}),(\d),([A-Za-z0-9_:.-]{0,44})$/, _WT_ID = /^([a-z][a-z0-9]{0,7})(?::([A-Za-z0-9_-]{1,24}))?$/, _WT_ST = { c: 'coming', i: 'in', d: 'done', o: 'left', n: 'no' };
const _wtMe = () => (_owAway() && typeof _glv !== 'undefined' ? _glv.w || 0 : 0), _wtWorld = () => (_owAway() ? 'v' + (_glv.fid || '') : 'own');
const _wtHere = (w) => w === _wtMe() || _gll.actors.has(w);
function withName(w) { if (w === _wtMe()) return 'You'; const A = _gll.actors.get(w), n = A && A.n ? String(A.n).trim().split(/\s+/)[0] : ''; return n || (w === 0 ? 'Your host' : 'Your friend'); }
const withColour = (w) => WT.colours[w % WT.colours.length];
const _wtList = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
function withOn(kind, o) { (_wtK || (_wtK = new Map())).set(kind, Object.assign({}, o)); }
/** Somebody who could be asked now: one friend's first name, 'your friends' for more, '' for nobody. */
function withNear() { if (!coLinked()) return ''; const me = _wtMe(), L = [..._gll.actors.keys()].filter(w => w !== me); return L.length > 1 ? 'your friends' : L.length ? withName(L[0]) : ''; }
/** Is somebody in it, really here, and not through with it? */
function _wtLive(r) { if (!r || r.dead || r.res) return false; for (const s of r.seats.values()) if ((s.st === 'i' || s.st === 'c') && _wtHere(s.w)) return true; return false; }
function withFind(kind, what) { const r = _with.R.get(kind + (what ? ':' + what : '')); return _wtLive(r) ? r : null; }

/* ---------- a round ---------- */
function _wtMake(id, n, v) {
  const m = _WT_ROUND.exec(v || ''), k = _WT_ID.exec(id); if (!m || !k || !(n > 0)) return null;
  const r = { id, kind: k[1], what: k[2] || '', tag: n.toString(36), seed: n, ph: m[1], start: Number(m[2]) || 0, by: Number(m[3]), place: m[4], world: _wtWorld(), seats: new Map(), said: new Map(), x: new Map(), heard: new Map(), hear: new Set(), res: null, in: false, mew: _wtMe(), born: performance.now(), out: '', outAt: -1e9, tellN: 0 };
  const put = (part, n, t, ttl) => _wtPut(r, part, n, t, ttl);
  r.on = (f) => { r.hear.add(f); return () => r.hear.delete(f); };
  r.go = (secs) => { if (r.ph !== 'a' || r.dead) return false; r.ph = 'p'; r.start = Math.round(_gdNow() + (secs == null ? r.others().some(q => q.here && (q.st === 'in' || q.st === 'coming')) ? WT.lead : 700 : secs * 1000)); _wtSay(r); _wtEmit(r, 'go'); return true; };
  r.time = () => (r.ph === 'p' && r.start ? (_gdNow() - r.start) / 1000 : null);
  r.who = () => [...r.seats.values()].sort((a, b) => a.w - b.w).map(s => ({ w: s.w, me: s.w === _wtMe(), name: _wtHere(s.w) ? (s.name = withName(s.w)) : s.name || withName(s.w), here: _wtHere(s.w), st: _WT_ST[s.st], n: s.n, colour: withColour(s.w), live: r.live(s.w) }));
  r.others = () => r.who().filter(q => !q.me && q.st !== 'no');
  r.live = (w) => { const q = r.said.get(w); return q ? q.v : ''; };
  r.say = (t) => { t = String(t).slice(0, 78); if (!r.in || t === r.out && performance.now() - r.outAt < 3000) return; r.out = t; _wtFlush(r); };
  r.put = (k, n, t) => put('x' + k, n, t, WT.ttl); r.got = (k) => r.x.get(String(k)) || null;
  r.tell = (what, t) => { const i = ++r.tellN; put('t' + _wtMe() + '_' + i % 6, i, what + (t != null && t !== '' ? ',' + t : ''), 5); };
  r.done = (n) => { if (!r.in) return; r.in = false; r.did = Math.round(Number(n) || 0); _wtFlush(r, true); put('s' + _wtMe(), r.did, 'd', WT.ttl); };
  r.end = (n, t) => { if (!r.res) put('e', n, t, WT.ttl); };
  r.leave = () => { if (!r.in) return; r.in = false; _with.mine.delete(r); _wtAsked(r); put('s' + _wtMe(), 0, 'o', WT.ttl); };
  r.words = () => { const L = r.others(), of = (f) => _wtList(L.filter(f).map(q => q.name)), no = r.who().filter(q => !q.me && q.st === 'no'); const a = of(q => q.here && (q.st === 'in' || q.st === 'done')), b = of(q => q.here && q.st === 'coming'); if (a) return a + (a.includes(' and ') ? ' are in.' : ' is in.'); if (b) return b + (b.includes(' and ') ? ' are' : ' is') + ' on the way.'; if (no.length) return _wtList(no.map(q => q.name)) + ' would rather not just now.'; const n = coLinked() ? [..._gll.actors.keys()].filter(w => w !== _wtMe()) : []; return n.length ? _wtList(n.map(withName)) + (n.length > 1 ? ' have been asked.' : ' has been asked.') : ''; };
  return r;
}
function _wtEmit(r, ...a) { for (const f of [...r.hear]) { try { f(...a); } catch (e) { console.error('[with] ' + r.id, e); } } }
const _wtAsked = (r) => { if (_with.asked.size > 300) _with.asked.clear(); _with.asked.set(r.id + r.tag, 1); };
const _wtV = (r) => [r.ph, r.start || '', r.by, r.place].join(',');
function _wtSay(r) { if (r.world === _wtWorld()) coSet('wt.' + r.id, r.seed, { v: _wtV(r), ttl: WT.ttl }); }
/** One part of it, said to all; when we are parted it is so only here. */
function _wtPut(r, part, n, v, ttl) { n = Math.max(-1e9, Math.min(1e9, Math.round(Number(n) || 0))); v = v == null ? '' : String(v); if (r.world === _wtWorld() && !r.dead) { if (!coSet('wt.' + r.id + '.' + r.tag + '.' + part, n, { v, ttl })) console.error('[with] not sendable: ' + part + ' ' + v); } else _wtPart(r, part, { n, v, w: _wtMe() }, true); }
function _wtFlush(r, now) { const t = performance.now(); if (!now && t - r.outAt < WT.every) { if (!r.outT) r.outT = setTimeout(() => { r.outT = 0; if (r.in) _wtFlush(r, true); }, WT.every - (t - r.outAt)); return; } if (!r.out) return; r.outAt = t; _wtPut(r, 'p' + _wtMe(), Math.round(t) % 1e6, r.out, 5); }
/** A part has been said, by me or by somebody else. */
function _wtPart(r, part, q, mine) {
  const k = part[0], rest = part.slice(1);
  if (k === 's') { const w = Number(rest), was = r.seats.get(w), st = q.v || 'i'; if (was && was.st === st && was.n === q.n) return; r.seats.set(w, { w, st, n: q.n, name: was && was.name || withName(w) }); _wtEmit(r, 'who', w); _wtOver(r); }
  else if (k === 'p') { const w = Number(rest); r.said.set(w, { v: q.v, at: performance.now() }); if (!mine) _wtEmit(r, 'live', w, q.v); }
  else if (k === 'x') { const was = r.x.get(rest); if (was && was.n === q.n && was.v === (q.v || '')) return; const o = { n: q.n, v: q.v || '', w: q.w || 0 }; r.x.set(rest, o); _wtEmit(r, 'set', rest, o, mine); }
  else if (k === 't') { if (mine) return; const w = Number(rest.split('_')[0]), key = 't' + rest, i = q.v.indexOf(','); if (r.heard.get(key) === q.n) return; r.heard.set(key, q.n); _wtEmit(r, 'tell', w, i < 0 ? q.v : q.v.slice(0, i), i < 0 ? '' : q.v.slice(i + 1)); }
  else if (k === 'e' && !r.res) { r.res = { n: q.n, v: q.v || '', w: q.w || 0 }; _wtOver(r); }
}
/** Everybody who is still here is through: once. */
function _wtOver(r) { if (r.overSaid || r.ph !== 'p' && !r.res) return; const L = [...r.seats.values()]; if (!r.res && (L.some(s => (s.st === 'i' || s.st === 'c') && _wtHere(s.w)) || !L.some(s => s.st === 'd'))) return; r.overSaid = true; _wtEmit(r, 'over', r.res); }
/** The round's own row. */
function _wtRound(id, q, mine) {
  const was = _with.R.get(id); if (!q) { if (was && was.in && !was.dead && was.world === _wtWorld()) was.lost = performance.now(); return was; }
  const m = _WT_ROUND.exec(q.v || ''), k = _WT_ID.exec(id); if (!m || !k || !_with.K.has(k[1])) return null; let r = was;   // (a kind this version does not know, from a friend on a newer one: no line, no offer, no error)
  if (r && !r.dead && r.seed === q.n && r.world === _wtWorld()) { r.lost = 0; const ph = r.ph, st = r.start; if (m[1] === 'p' || ph === 'a') { r.ph = m[1]; r.start = Number(m[2]) || 0; } r.by = Number(m[3]); r.place = m[4]; if (r.ph === 'p' && (ph !== 'p' || Math.abs(st - r.start) > 5)) _wtEmit(r, 'go'); return r; }
  r = _wtMake(id, q.n, q.v); if (!r) return null; _with.R.set(id, r); _wtTick.on();
  for (const [t, row] of coAll('wt')) if (t.startsWith(id + '.' + r.tag + '.')) _wtPart(r, t.slice(id.length + r.tag.length + 2), row, (row.w || 0) === _wtMe());
  const s = r.seats.get(_wtMe()); if (!mine && s && (s.st === 'i' || s.st === 'c')) _wtPut(r, 's' + _wtMe(), 0, 'o', WT.ttl);   // (this page has been opened anew since: I am not at it, and the line asks whether I want to go on)
  if (was && !was.dead) { const both = was.in && was.ph === 'a'; was.dead = true; if (both) { was.in = false; _with.mine.delete(was); _wtSeat(r, 'i'); } _wtEmit(was, 'next', r, both); }   // (two asked for the same at the same moment: the host's round is the one, and who was in one is in the other)
  return r;
}
function _wtSeat(r, st) { r.in = true; r.mew = _wtMe(); _with.mine.add(r); _wtPut(r, 's' + r.mew, 0, st, WT.ttl); _wtTick.on(); }
coOn('wt', {
  ok(t, q, w) {
    const [id, tag, part] = t.split('.'), k = _WT_ID.exec(id), K = k && _with.K.get(k[1]), r = _with.R.get(id); if (!K || q.o !== 'set') return false; const v = q.v || '';
    if (tag === undefined) { const m = _WT_ROUND.exec(v), now = _gdNow(), st = m ? Number(m[2]) || 0 : 0; if (!m || q.n < 1 || K.ok && !K.ok(k[2] || '') || m[1] === 'p' && (st > now + 20000 || st < now - WT.ttl * 1000)) return false; if (!r || r.dead || r.world !== 'own') return true; return r.seed === q.n ? r.ph === 'a' || r.start === st : !_wtLive(r); }
    if (!r || r.tag !== tag || !part) return false; const own = (x) => Number(x) === w;
    if (part[0] === 's') { const s = r.seats.get(w); return own(part.slice(1)) && /^[cidon]$/.test(v) && !(s && s.st === 'd' && (v !== 'd' || s.n !== q.n)); }
    if (part[0] === 'p') return own(part.slice(1)); if (part[0] === 't') return /^\d_\d$/.test(part.slice(1)) && own(part[1]); const s = r.seats.get(w); if (!s || s.st === 'n' || s.st === 'o') return false;
    return part === 'e' ? !r.res : part[0] === 'x' && r.x.size < 160;
  },
  on(t, q, mine) { const i = t.indexOf('.'); if (i < 0) { _wtRound(t, q, mine); return; } const r = _with.R.get(t.slice(0, i)), j = t.indexOf('.', i + 1); if (!r || !q || r.tag !== t.slice(i + 1, j) || r.world !== _wtWorld()) return; _wtPart(r, t.slice(j + 1), q, mine); },
});

/* ---------- asking, joining ---------- */
function withStart(kind, what, o) {
  const K = _with.K.get(kind), id = kind + (what ? ':' + what : ''); if (!K || !_WT_ID.test(id)) { console.error('[with] no such thing: ' + id); return null; } const on = withFind(kind, what); if (on) { if (!on.in) _wtSeat(on, 'i'); return on; }
  const was = _with.R.get(id); let n = 1 + Math.floor(Math.random() * 999999998); if (was && was.seed === n) n++; coSet('wt.' + id, n, { v: ['a', '', _wtMe(), (o && o.place) || withPlace()].join(','), ttl: WT.ttl }); const r = _with.R.get(id); if (r && !r.in) _wtSeat(r, 'i'); return r;
}
/** I come too. here: I am there already and have it before me; without it I am brought, and the thing is opened. */
async function withJoin(r, here) {
  if (!r || r.dead) return false; _wtLineOff(); const K = _with.K.get(r.kind); if (!K) return false; for (const q of [..._with.mine]) if (q !== r && q.in) q.leave();
  if (here) { _wtSeat(r, 'i'); return true; } _wtSeat(r, 'c'); let ok = true; try { ok = await (K.bring ? K.bring(r) : withBring(r.place)); } catch (e) { ok = false; console.error('[with] ' + r.id, e); }
  if (!r.in || r.dead) return false; if (ok === false) { r.leave(); gardenToast('You cannot get there from here just now.', { icon: 'info' }); return false; }
  _wtPut(r, 's' + _wtMe(), 0, 'i', WT.ttl); try { if (K.open) K.open(r); } catch (e) { console.error('[with] ' + r.id, e); } return true;
}
/** Where I am, as it can be told: a room, or a spot under the sky (or on a floor below it). */
function withPlace() { if (_grm.on && _grm.R && /^[A-Za-z0-9_-]{1,40}$/.test(_grm.R.id)) return 'r:' + _grm.R.id; if (typeof _gw === 'undefined' || !_gw.on || !Number.isFinite(_gw.px) || _gw.px >= GARDEN_ROOM_X) return ''; return 'g:' + Math.round(_gw.px * 10) + ':' + Math.round(_gw.py * 10) + ':' + Math.max(0, gardenLayer() | 0); }
const _wtNap = (ms) => new Promise(ok => setTimeout(ok, ms)), _wtUntil = async (f, ms) => { const e = performance.now() + ms; while (performance.now() < e) { if (f()) return true; await _wtNap(80); } return !!f(); };
/** Brings me to such a place from wherever I am: another page, a room, a ride, the water. */
async function withBring(place) {
  if (!(_gw.on && _gw.box) || state.view !== 'garden' && !_owAway()) { setView('garden'); if (!await _wtUntil(() => _gw.on && _gw.box, 20000)) return false; await _wtNap(300); }
  try { if (typeof gardenRoomGameClose === 'function') gardenRoomGameClose(); if (typeof wdTalkClose === 'function') wdTalkClose(true); gardenBubbleClose(); } catch (e) { /* nothing was open */ } const p = String(place || '').split(':'); if (p[0] === 'r' && _grm.on && _grm.R && _grm.R.id === p[1]) return true;
  if (_grm.on || _grm.closing) { gardenRoomLeave(); await _wtUntil(() => !_grm.on && !_grm.closing, 3000); }
  if (p[0] === 'r') { const R = gardenRoomRowOf(p[1]); if (!R) return true; _gw.path = []; gardenRoomGo(R, true); if (!await _wtUntil(() => _grm.on && _grm.R && _grm.R.id === p[1], 3500)) { gardenRoomEnter(R); await _wtNap(100); } await _wtNap(350); return true; }
  if (p[0] !== 'g') return true; const x = Number(p[1]) / 10, y = Number(p[2]) / 10, s = Number(p[3]) || 0; if (!(x > 0 && y > 0 && x < GARDEN_WORLD.cols && y < GARDEN_WORLD.rows)) return true;
  if (gardenLayer() === s && Math.hypot(_gw.px - x, (_gw.py - y) * .8) < 7) return true; if (_ride.on) { gardenRideOff(); await _wtUntil(() => !_ride.on, 2500); } if (_gsea.me) { gardenSeaLeave(); if (!await _wtUntil(() => !_gsea.me && !_gsea.anim, 15000)) return false; } try { gartActStop(true); gardenHeightReset(); } catch (e) { /* nothing was going on */ }
  if (s) gardenLayerGo(s, x, y); else playPut(x + 1.3, y); await _wtNap(500); return true;
}

/* ---------- the line ---------- */
function _wtLineOff() { const L = _with.line; if (!L) return; _with.line = null; clearTimeout(L.t); L.el.classList.remove('is-on'); setTimeout(() => L.el.remove(), 240); }
function _wtWords(r) {
  const K = _with.K.get(r.kind), L = r.who().filter(q => !q.me && q.here && (q.st === 'in' || q.st === 'coming')), by = (L.find(q => q.w === r.by) || L[0] || {}).name || 'Your friend', name = K.name ? K.name(r.what) : 'something';
  return r.ph === 'a' ? (K.ask ? K.ask(r, by) : `${by} asks you along: ${name}.`) : (K.late ? K.late(r, by) : `${by} is at it: ${name}. There is room for you.`);
}
function _wtShow(r) {
  _wtLineOff(); const el = gpEl('div', 'wt-line vf-enamel'); el.setAttribute('role', 'status'); el.append(gpEl('span', '', _wtWords(r))); const B = (cls, t, f) => { const b = gpEl('button', cls + ' vf-btn' + (cls === 'wt-no' ? ' is-plain' : ''), t); b.type = 'button'; b.onclick = (ev) => { ev.stopPropagation(); f(); }; el.append(b); };
  B('wt-yes', 'Join', () => withJoin(r)); B('wt-no', 'No thanks', () => { _wtLineOff(); _wtPut(r, 's' + _wtMe(), 0, 'n', WT.ttl); });
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']) el.addEventListener(t, (ev) => ev.stopPropagation()); (document.fullscreenElement || document.body).append(el); { const g = document.querySelector('.gd-stagebox'), q = g && g.getBoundingClientRect(); if (q && q.width > 500 && q.right > 0) { el.style.left = Math.round(q.left + q.width / 2) + 'px'; el.style.maxWidth = Math.round(q.width - 24) + 'px'; } }   /* (over the middle of the garden, not of the window) */
  requestAnimationFrame(() => el.classList.add('is-on')); try { gardenSfx('open'); } catch (e) { /* quiet */ }
  _with.line = { r, el, ph: r.ph, t: setTimeout(() => { if (_with.line && _with.line.r === r) _wtLineOff(); }, WT.ask) };
}
/** Four times a second while there is any round at all. */
function _wtTick() {
  const me = _wtMe(), W = _wtWorld(), now = performance.now(); let any = false;
  for (const [id, r] of _with.R) {
    if (r.dead || now - r.born > WT.ttl * 1000) { if (!r.in) { _with.R.delete(id); continue; } }
    any = true; const same = r.world === W;
    // gone from one another and back again: it runs on here, and is joined up again when it is still there
    if (r.in && !same && !r.apart) { r.apart = true; _wtEmit(r, 'parted'); } if (r.in && same && (r.apart || r.mew !== me) && coLinkedOrHome()) { const q = coGet('wt.' + id); if (q && q.n === r.seed) { r.apart = false; r.mew = me; _wtPut(r, 's' + me, 0, 'i', WT.ttl); _wtEmit(r, 'back'); } else if (r.apart && (W === 'own' || _ow.ready)) { r.apart = false; r.mew = me; r.lost = now; } }
    if (r.lost && r.in && same && now - r.lost > 1200) { if ((r.again = (r.again || 0) + 1) <= 3) { r.lost = 0; _wtSay(r); _wtPut(r, 's' + me, 0, 'i', WT.ttl); } else { r.lost = 0; r.world = '-'; r.apart = true; _wtEmit(r, 'parted'); } }   // (the host's page was opened anew and knows nothing of it: told again. An old version refuses it each time: then it is mine alone)
    const key = r.who().map(q => q.w + (q.here ? '+' : '-')).join(''); if (key !== r.hereKey) { if (r.hereKey != null) { _wtEmit(r, 'who', -1); _wtOver(r); } r.hereKey = key; } if (!same) continue;
    const In = r.who().filter(q => q.here && q.st === 'in'); if (r.in && r.ph === 'a' && In.length > 1 && In[0].me && (_with.K.get(r.kind) || {}).auto !== false) r.go();
    // the line: once a round. Who let it go by can still walk up and join
    const s = r.seats.get(me), no = s && (s.st === 'n' || s.st === 'd' || r.in), L = _with.line; if (L && L.r === r && (no || !_wtLive(r))) _wtLineOff(); if (no || !coLinked() || !_wtLive(r) || [..._with.mine].some(q => q.in && !q.dead)) continue;
    if (L && L.r === r) { if (L.ph !== r.ph) { L.ph = r.ph; L.el.firstChild.textContent = _wtWords(r); } continue; } const K = _with.K.get(r.kind) || {}; if (L || document.hidden || _with.asked.has(id + r.tag) || K.quiet && K.quiet(r)) continue; _wtAsked(r); _wtShow(r);
  }
  for (const r of _with.mine) if (!r.in || r.dead) _with.mine.delete(r); if (_with.line && !_wtLive(_with.line.r)) _wtLineOff(); if (!any && !_with.line) { clearInterval(_with.tm); _with.tm = 0; }
}
const coLinkedOrHome = () => coLinked() || !_owAway();
_wtTick.on = () => { if (!_with.tm && typeof document !== 'undefined') _with.tm = setInterval(() => { try { _wtTick(); } catch (e) { if (!_with.err) { _with.err = 1; console.error('[with]', e); } } }, 250); };
/* Beside a friend who is at something: join them, by the same key as everything else. */
Promise.resolve().then(() => {
  if (typeof gardenFriendActRows !== 'function') return; const f = gardenFriendActRows;
  gardenFriendActRows = function (px, py) {   // eslint-disable-line no-func-assign
    const L = f(px, py); try { for (const r of _with.R.values()) { if (r.in || !_wtLive(r) || r.world !== _wtWorld()) continue; const K = _with.K.get(r.kind); for (const s of r.seats.values()) { const A = s.w !== _wtMe() && (s.st === 'i' || s.st === 'c') && _gll.actors.get(s.w); if (!A || !gardenFriendHere(A) || Math.hypot(A.x - px, (A.y - py) * 1.3) > 2.6) continue; L.push({ key: 'with:' + r.id, act: 'friend', words: `Join ${withName(s.w)}: ${K && K.name ? K.name(r.what) : ''}`, icon: 'users', name: withName(s.w), x: A.x, y: A.y, promptY: A.y - 2.2, pri: .6, run: () => { withJoin(r); return true; } }); break; } } } catch (e) { console.error('[with]', e); } return L;
  };
});
