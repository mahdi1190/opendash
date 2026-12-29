/* ============================================================
   THE UNDERSTORY, state. Saved in the garden's own free-form map (garden.wd, synced row by row between your devices):
     us.w.<row>   the world's story: this garden's, shared with whoever is in it (rows: 94-garden-zz-story-0rules.js)
     us.p.<key>   yours alone, never sent: on (1 the Understory, 0 just the garden, missing: not asked yet), few (fewer details), quiet (quiet nights),
                  sk.<scene> (you skipped it), al.<packet> (told to you alone), ofd.<scene> (another day)
   In a friend's garden their page keeps the story; yours asks (usDo) and is told. What you did there stays there.
   Nothing here reads tasks, calendar, mail, money or anyone's real name.
     usGet(k), usKeys(prefix), usDo(op)          usDark()   you chose the Understory (scenes, packets and lines are for you)
     usOnChange(fn)                              usReady()  the scenes that could happen now, the next one first
   ============================================================ */
const _us = { W: null, W0: '', out: new Map(), outT: 0, on: new Map(), subs: new Set(), chT: 0, day: '', tick: 0, bound: false, optT: 0, sentOpt: '', run: null, more: 0, find: null };
function _usRole() { if (typeof _gll !== 'undefined' && _gll.role === 'visit') return typeof _glvHere === 'function' && _glvHere() ? 'guest' : 'look'; if (typeof gardenVisitOn === 'function' && gardenVisitOn()) return 'look'; return 'own'; }
function _usG() { try { return _wdG(); } catch (e) { return {}; } }
function usGet(k) { return _usRole() === 'own' ? _usG()['us.w.' + k] : _us.W ? _us.W[k] : undefined; }
function usKeys(p) { const own = _usRole() === 'own', o = own ? _usG() : _us.W || {}, q = own ? 'us.w.' + p : p, cut = own ? 5 : 0, out = []; for (const k in o) if (k.startsWith(q) && o[k] != null) out.push(k.slice(cut)); return out; }
function usMine(k) { return _usG()['us.p.' + k]; }
function usMineSet(k, v) { const G = _usG(); if (v === undefined) delete G['us.p.' + k]; else G['us.p.' + k] = v; _wdSave(); _usChanged(); if (k === 'on') queueMicrotask(_usOptCheck); }
function usDark() { return usMine('on') === 1; }
function usHas(p) { return !!usGet('pk.' + p); }
function usAct() { return usGet('act') || 1; }
function usOnChange(fn) { _us.subs.add(fn); return () => _us.subs.delete(fn); }
function _usChanged() { if (_us.chT) return; _us.chT = setTimeout(() => { _us.chT = 0; for (const f of _us.subs) { try { f(); } catch (e) { console.error('[story]', e); } } }, 60); }
/** A row of this garden's story: kept, saved, and told to the friends here who may know it. Only ever in your own garden. */
function _usPut(k, v) { const c = v == null ? null : usRowClean(k, v), G = _usG(), key = 'us.w.' + k; if (v != null && c == null) { console.warn('[story] a row that is not one:', k); return; } if (JSON.stringify(G[key]) === JSON.stringify(c == null ? undefined : c)) return; if (c == null) delete G[key]; else G[key] = c; _wdSave(); _usTell(c == null ? { o: 'del', k } : { o: 'row', k, t: JSON.stringify(c) }); _usChanged(); }

/* ---------- who is who: a short tag for each friend here, never a name ---------- */
function usTag(fid) { return fid ? 'f' + (gardenHash('us|' + fid) >>> 0).toString(36) : 'host'; }
function _usGuests() { const out = []; if (_usRole() !== 'own' || typeof _gll === 'undefined' || _gll.role !== 'host') return out; for (const A of _gll.actors.values()) if (A && !A.me && A.f) out.push({ f: A.f, w: A.w, tag: usTag(A.f), n: A.n, dark: _us.on.get(usTag(A.f)) === 1 }); return out; }
function usMyTag() { if (_usRole() === 'own') return 'host'; const w = typeof _glv !== 'undefined' ? _glv.w : -1; for (const [t, r] of _us.on) if (r && r.w === w) return t; return 'me'; }
/** Whoever a tag stands for, in words for this page only. */
function usWho(tag) {
  if (tag === usMyTag()) return 'you';
  try { if (_usRole() === 'own') { for (const g of _usGuests()) if (g.tag === tag) return g.n || 'a friend'; for (const f of _gscFriendList()) if (usTag(f.id) === tag) return typeof _glhByName === 'function' ? _glhByName(f.id) : 'a friend'; } else { const r = _us.on.get(tag), A = r && _gll.actors.get(r.w); if (A && A.n) return A.n; } } catch (e) { /* somebody */ }
  return 'a friend';
}
/** The people here with you who turned the Understory off: a small leaf by their name, so nobody blurts it out. */
function usLeafSlots() { const out = new Set(); if (!usDark()) return out; if (_usRole() === 'own') { for (const g of _usGuests()) if (!g.dark) out.add(g.w); } else for (const r of _us.on.values()) if (r && !r.on && Number.isFinite(r.w)) out.add(r.w); return out; }

/* ---------- the wire (gl:us) ---------- */
function _usTell(op, fid) { if (typeof _gll === 'undefined' || _gll.role !== 'host' || !_gll.actors.size) return; _usbTold(op); const q = (fid || '*') + '|' + op.o + '|' + (op.k || '') + '|' + (op.o === 'row' || op.o === 'del' ? '' : _us.seq = (_us.seq || 0) + 1); _us.out.set(q.replace('|del|', '|row|'), { op, fid }); if (!_us.outT) _us.outT = setTimeout(_usFlush, 120); }
/** What moves a scene goes before the rows, and is said once more when it did not get away: a scene, a step or its end that is lost leaves two friends in two places. */
const _usUrgent = (o) => o.o === 'scene' || o.o === 'step' || o.o === 'over' || o.o === 'next' || o.o === 'leave' || o.o === 'pick' || o.o === 'skip' || o.o === 'act';
/** A scene anybody may be in, whatever they chose about the Understory: the everyday street, and the boat you came on. */
function usForAll(id) { const s = US_SCENES[id]; return !!s && (!!s.light || id === 'boat'); }
const _US_PLAY = new Set(['scene', 'step', 'next', 'pick', 'skip', 'act', 'leave', 'over']);
/** still true half a second later? (a step that has been passed, or a scene that is over, is not said again) */
const _usStill = (o) => { const L = _usp.lead; return o.o === 'step' ? !!L && L.id === o.k && L.seq === o.n && !L.done : o.o === 'scene' ? !!L && L.id === o.k && !L.done : true; };
function _usFlush() {
  _us.outT = 0; const all = [..._us.out.values()]; _us.out.clear(); if (typeof _glhSend !== 'function') return;
  const guests = _usGuests(); for (const g of guests) { const ops = all.filter(r => (!r.fid || r.fid === g.f) && _usMayHear(r.op, g.dark)).map(r => r.op); ops.sort((a, b) => _usUrgent(b) - _usUrgent(a)); _usSendTo((b) => _glhSend(g.f, 'us', b), ops); }
}
/** What a friend without the Understory is sent: the water, the lamps, the act. Nothing else, ever. */
function _usMayHear(op, dark) { return op.o === 'veil' ? !dark : dark || _US_PLAY.has(op.o) && usForAll(op.k) || op.o === 'opt' || op.o === 'fresh' || op.o === 'ready' || (op.o === 'row' || op.o === 'del') && usRowPublic(op.k); }
function _usSendTo(send, ops) { let i = 0; const go = () => { if (i >= ops.length) return; const part = []; let n = 0; while (i < ops.length && part.length < US_OPS_MAX) { const l = JSON.stringify(ops[i]).length; if (part.length && n + l > 2600) break; n += l; part.push(ops[i++]); } try { const r = send({ ops: part }), hot = part.filter(_usUrgent); if (r && r.then) r.then((v) => { if (v == null && hot.length) setTimeout(() => { const now = hot.filter(_usStill); if (now.length) try { const q = send({ ops: now }); if (q && q.catch) q.catch(() => {}); } catch (e) { /* gone home */ } }, 500); }).catch(() => {}); } catch (e) { /* gone home */ } if (i < ops.length) setTimeout(go, 220); }; go(); }
/** Everything, for someone who has just come in or just chosen. */
function _usTellAll(g) { const ops = [{ o: 'fresh' }]; for (const k of usKeys('')) ops.push({ o: 'row', k, t: JSON.stringify(usGet(k)) }); ops.push(..._usRoster()); _usSendTo((b) => _glhSend(g.f, 'us', b), ops.filter(o => _usMayHear(o, g.dark))); }
function _usRoster() { return [{ o: 'opt', a: 'host', n: 0, x: usDark() ? 1 : 0 }, ..._usGuests().map(g => ({ o: 'opt', a: g.tag, n: g.w, x: g.dark ? 1 : 0 }))]; }
/** Do something in the story here: at once in your own garden, asked of the host in a friend's. */
function usDo(op) {
  const c = usOpClean(op, true); if (!c) { console.warn('[story] not something to do:', op); return false; }
  const r = _usRole(); if (r === 'own') { _usApply(c, 'host', ''); return true; }
  if (r === 'guest' && typeof _glvSend === 'function') { const to = _glv.fid; try { const p = _glvSend('us', { ops: [c] }); if (p && p.then) p.then((v) => { if (v == null && _usUrgent(c)) setTimeout(() => { if (_usRole() === 'guest' && _glv.fid === to) _glvSend('us', { ops: [c] }).catch(() => {}); }, 500); }).catch(() => {}); } catch (e) { /* away */ } return true; }
  return false;
}
function _usHostIn(ev) { const tag = usTag(ev.f); for (const o of Array.isArray(ev.ops) ? ev.ops.slice(0, US_OPS_MAX) : []) { const c = usOpClean(o, true); if (!c) continue; if (c.o !== 'opt' && _us.on.get(tag) !== 1 && c.o !== 'job' && c.o !== 'all' && !(_US_PLAY.has(c.o) && usForAll(c.k))) continue; try { _usApply(c, tag, ev.f); } catch (e) { console.error('[story]', e); } } }
/** Moved on while you were there: it counts in your own garden's story too, and whoever did it is still called the right name there. */
function _usHome(k, was, v) { const me = usMyTag(), at = (t) => t === me ? 'host' : t === 'host' ? usTag(_glv.fid) : t, mine = (r) => r && typeof r === 'object' && r.b ? Object.assign({}, r, { b: at(r.b) }) : r; let q = mine(v), o = mine(was); if (k.startsWith('tr.') && q.f) { const f = (r) => r && r.f ? Object.assign({}, r, { f: Object.fromEntries(Object.entries(r.f).map(([t, n]) => [at(t), n])) }) : r; q = f(q); o = f(o); } tahHome('us.w.' + k, o, q, 0); }
function _usGuestIn(ev) {
  if (_usRole() !== 'guest') return; if (!_us.W) _us.W = {};
  for (const o of Array.isArray(ev.ops) ? ev.ops.slice(0, US_OPS_MAX) : []) {
    const c = usOpClean(o, false); if (!c) continue; const dark = usDark();
    if (c.o === 'fresh' && c.n != null) _usPartIn(c.n); else if (c.o === 'ready') { if (c.k === 'sum') _usSumsIn(c.t); } else if (c.o === 'fresh') { _us.W = {}; _usb.full = false; _usb.was.clear(); _us.W0 = _glv.fid; _us.freshAt = performance.now(); } else if (c.o === 'row') { if (dark || usRowPublic(c.k)) { const v = JSON.parse(c.t), late = _usb.part && _usb.part.i === _usPart(c.k) && performance.now() - _usb.part.at < 3000, was = _us.W[c.k] !== undefined ? _us.W[c.k] : _usb.was.get(c.k); _usb.was.delete(c.k); _us.W[c.k] = v; if (dark && performance.now() - (_us.freshAt || 0) > 6000 && (!late || _usb.full) && JSON.stringify(was) !== c.t) _usHome(c.k, was, v); } } else if (c.o === 'del') delete _us.W[c.k];
    else if (c.o === 'opt') { if (c.a) _us.on.set(c.a, { w: c.n, on: c.x === 1 }); }
    else if (c.o === 'veil') { if (!dark && typeof _usVeil === 'function') _usVeil(c.k); } else if (dark || _US_PLAY.has(c.o) && usForAll(c.k)) { if (c.o === 'say') _usSaid(c); else if (typeof _usPlayIn === 'function') _usPlayIn(c); }
  }
  _usChanged();
}
/** The host's page tells one person what their digging or fishing turned up. */
function _usSaid(c) { if (c.k === 'find' && c.a && typeof _usFindCard === 'function') _usFindCard(c.a); else if (c.k === 'alone' && c.a) usMineSet('al.' + c.a, _usToday()); else if (c.k === 'pass' && c.a && typeof usScenePassed === 'function') { _usb.join = null; usScenePassed(c.a); } }
function _usReply(fid, op) { if (!fid) _usSaid(op); else _usTell(op, fid); }

/* ---------- what each thing does (the host's page only) ---------- */
function _usToday() { return _wdToday(); }
function usBeats() { const b = usGet('bt'), d = _usToday(); return b && b.d === d ? b : { d, n: 0, h: 0 }; }
function _usTrust(who, why, tag) { const r = usTrustMove(usGet('tr.' + who), why, _usToday(), tag); if (r) _usPut('tr.' + who, r); }
function _usLearn(id, teller, tag, o) {
  const p = _usData().packets[id]; if (!p || usHas(id)) return false;
  const row = { d: _usToday(), b: tag }; if (teller) row.t = teller; if (o && o.dn) row.dn = 1; _usPut('pk.' + id, row); return true;
}
function _usApply(c, tag, fid) {
  const D = _usData(), today = _usToday(), k = c.k || '';
  switch (c.o) {
    case 'opt': { if (!fid) return; const was = _us.on.get(tag); _us.on.set(tag, c.n === 1 ? 1 : 0); if (was !== _us.on.get(tag) || c.x === 1) { const g = _usGuests().find(x => x.f === fid); if (g) _usTellAll(g); for (const o of _usRoster()) _usTell(o); } if (c.n === 1 && was !== 1) { const L = _usp.lead; if (L && L.in.size && !L.done && Date.now() - L.at < 600000) { if (!usForAll(L.id) || c.x === 1 && was === undefined) _usTell({ o: 'scene', k: L.id, n: L.seq, a: L.tag === tag ? 'host' : L.tag, x: L.x }, fid); } } else if (c.n !== 1 && was === undefined) { const L = _usp.lead; if (L && L.in.size && !L.done && Date.now() - L.at < 600000) _usTell(usForAll(L.id) ? { o: 'scene', k: L.id, n: L.seq, a: L.tag, x: L.x } : { o: 'veil', k: L.id }, fid); } _usChanged(); return; }   // clock-ok: how long a scene has stood still (said yes, or came in, while one is going on: asked in)
    case 'all': { const g = _usGuests().find(x => x.f === fid); if (g) { if (c.n >= 0 && c.n < US_BEAT.parts) _usTellPart(g, c.n); else _usTellAll(g); } return; }
    case 'job': _usJobRoll(k, tag, fid); return;
    case 'learn': { const p = D.packets[k]; if (!p) return; if (_usLearn(k, c.a || '', tag, { dn: c.n === 1 && _usGuests().length > 0 })) { if (c.a) _usTrust(c.a, 'visit', tag); } return; }
    case 'turn': { const r = usGet('pk.' + k); if (r && r.dn && (r.b === tag || c.n === 1)) _usPut('pk.' + k, Object.assign({}, r, { dn: undefined })); return; }
    case 'pin': case 'unpin': { const r = usGet('pk.' + k); if (!r) return; const n = Object.assign({}, r); if (c.o === 'pin' && c.x != null && c.y != null) { n.x = c.x; n.y = c.y; } else { delete n.x; delete n.y; for (const t of usKeys('ti.')) if (t.slice(3).split('~').includes(k)) _usPut(t, null); } _usPut('pk.' + k, n); return; }
    case 'write': { const r = usGet('pk.' + k); if (r) _usPut('pk.' + k, Object.assign({}, r, { w: usText(c.t) || undefined })); return; }
    case 'tie': {
      const a = k, b = c.a || '', kn = c.b || ''; if (a === b || !usHas(a) || !usHas(b) || !US_KNOTS.includes(kn)) return; const key = usTieKey(a, b), was = usGet(key); if (was && was.ok) return;
      const right = usTieRight(a, b, kn); _usPut(key, Object.assign({ k: kn, d: today, b: tag }, right ? { ok: 1 } : {}));
      if (right && right.grow && _usLearn(right.grow, '', tag)) { const A = usGet('pk.' + a), B = usGet('pk.' + b), g = usGet('pk.' + right.grow); if (A && B && A.x != null && B.x != null) _usPut('pk.' + right.grow, Object.assign({}, g, { x: Math.round((A.x + B.x) / 2), y: Math.min(9300, Math.round((A.y + B.y) / 2) + 1500) })); }
      if (right && usKeys('ti.').filter(t => usGet(t).ok).length >= 3) _usPut('fl.ties3', 'yes'); return;
    }
    case 'cut': { const key = usTieKey(k, c.a || ''), r = usGet(key); if (r) _usPut(key, null); return; }
    case 'tell': { const p = D.packets[k]; if (!p || !usHas(k) || !D.cast[c.a]) return; if (p.whose && p.whose !== c.a && c.n !== 1) { if (!usGet('go.' + k)) _usPut('go.' + k, { d: today, b: tag }); } else _usTrust(c.a, 'ask', tag); if (k === 'outlatch' && !usGet('sc.cake')) _usPut('fl.latch', 'you'); return; }
    case 'near': if (D.cast[k] && c.a) _usTrust(k, c.a, tag); return;
    case 'sell': { const f = D.finds[k]; if (!f || !usGet('cd.' + k) || usGet('so.' + k)) return; _usPut('so.' + k, { d: today, n: f.sell || 11, b: tag }); if (usAct() >= 4) _usPut('fl.sold', 'after'); return; }
    case 'said': if (_usId(k, 40)) _usPut('sy.' + k, today); return;
    case 'flag': if (['asked_quince', 'sold', 'fewword', 'nightseen'].includes(k) && c.a) _usPut('fl.' + k, c.a); else if (k === 'bag' && ['cushat', 'writers'].includes(c.a) && usGet('sc.bag')) { _usPut('fl.bag', c.a); if (c.a === 'cushat') { _usPut('end', 4); _usPut('wl', 1); } else if (usGet('end') === 4) { _usPut('end', null); _usPut('sc.naming', null); _usPut('wl', 3); } } return;
    case 'letter': { const L = US_DOORS5.find(x => x.id === k); if (!L || !usGet('sc.bag') || usGet('fl.bag') === 'cushat' || usGet('lt.' + k)) return; _usPut('lt.' + k, usLetterWish(k, usGet)); _usTrust(L.who, 'post', tag); return; }
    case 'light': if (/^\d{1,2}$/.test(k) && Number(k) >= 1 && Number(k) <= 19) _usPut('lm.' + Number(k), c.n === 0 ? null : 1); return;
    case 'stage': { const cur = usGet('st.us') || {}, d = D.details.find(x => x[0] === k); if (d && d[2][c.a]) _usPut('st.us', Object.assign({}, cur, { [k]: c.a, b: tag })); else if (k.startsWith('low-')) { _usTell({ o: 'stage', k, x: c.x, y: c.y }); if (tag !== 'host') _usLowMoved(c); } return; }
    case 'scene': case 'next': case 'pick': case 'skip': case 'act': case 'leave': if (typeof _usPlayAsk === 'function') _usPlayAsk(c, tag, fid); return;
    default:
  }
}
/** A scene has been seen (or skipped: the same). Everything it gives, once: packets, flags, the water, the next act. */
function _usSceneDone(id, skipped, tag) {
  const s = US_SCENES[id]; if (!s || _usRole() !== 'own') return; const today = _usToday(), again = !!usGet('sc.' + id);
  if (!again) { _usPut('sc.' + id, skipped ? { d: today, s: 1 } : { d: today }); const b = usBeats(); if (id !== 'boat') _usPut('bt', { d: today, n: b.n + 1, h: b.h + (s.heavy ? 1 : 0) }); _usPut('since', today); }
  for (const p of s.give) _usLearn(p, s.who[0] || '', tag || 'host'); for (const f in s.set || {}) if (!usGet('fl.' + f)) _usPut('fl.' + f, s.set[f]);
  if (s.act2 && usAct() < s.act2) _usPut('act', s.act2); if (s.water != null && (usGet('wl') || 0) < s.water) _usPut('wl', s.water);
  if (id === 'four') { _usPut('wl', 3); _usPut('lm.19', 1); } if (id === 'naming' && !again) { if (!usGet('end')) _usPut('end', usEnding(usGet)); if (usGet('end') !== 4) _usPut('wl', 4); }
}

/* ---------- what could happen next. Needs only; nothing ever expires. ---------- */
const _usDone = (id) => !!usGet('sc.' + id);
function _usDaysIn() { const s = usGet('since'); return s ? _wdDaysBetween(s, _usToday()) : 0; }
function _usProofs() { return ['ticket', 'register', 'toys', 'photo'].filter(usHas).length; }
const US_STEPS = Object.freeze([
  ['boat', () => true],
  ['stroke', () => _usDone('boat') && usHas('tomas') && usKeys('pk.').length >= 5],
  ['wheel', () => usAct() >= 2 && ((usGet('jb.mend') || 0) >= 3 || _usMillDone() || _usDaysIn() >= 3)],
  ['nothim', () => _usDone('wheel') && _usProofs() >= 2],
  ['coat', () => usAct() >= 3],
  ['pen', () => usAct() >= 3 && (usGet('wl') || 0) >= 2],
  ['nails', () => _usDone('pen')],
  ['laughter', () => _usDone('pen')],
  ['depth', () => _usDone('nails') && _usDone('laughter')],
  ['part', () => usAct() >= 4],
  ['toast', () => _usDone('part') && (usGet('wl') || 0) >= 3],
  ['cake', () => _usDone('toast')],
  ['bag', () => usAct() >= 5],
  ['four', () => _usDone('bag') && usGet('fl.bag') !== 'cushat' && US_LETTERS.every(l => usGet('lt.' + l))],
  ['naming', () => _usDone('four') || usGet('fl.bag') === 'cushat'],
]);
function _usMillDone() { try { return typeof _gpMillStage === 'function' && _gpMillStage() >= GP_MILL.length; } catch (e) { return false; } }
/** The scenes that could happen now, first things first. o.now: "Stay up a bit" (the day's two beats do not count; one heavy a day always does). */
function usReady(o) { if (!usDark() || _usRole() === 'look') return []; const b = usBeats(), out = []; for (const [id, need] of US_STEPS) { if (_usDone(id) || !US_SCENES[id] || !need()) continue; const s = US_SCENES[id]; if (id !== 'boat' && !(o && o.now) && b.n >= 2) continue; if (s.heavy && (b.h >= 1 || usMine('ofd.' + id) === _usToday())) continue; out.push(s); } return out; }

/* ---------- a day passes (the host's page): what was repeated got round; loose ties slip; the water, by ordinary work ---------- */
function _usMorning() {
  const today = _usToday(), D = _usData(); if (!usGet('act')) return;
  for (const k of usKeys('go.')) { const r = usGet(k), id = k.slice(3), p = D.packets[id]; if (r.s || r.d >= today || !p) continue; _usPut(k, Object.assign({}, r, { s: 1 })); if (p.whose) _usTrust(p.whose, 'repeat', r.b); if (id === 'quince' || id === 'fourfriends') _usPut('fl.told_quince', 'yes'); if (id === 'nothim' && !_usDone('depth')) _usPut('fl.told_perpetua', 'you'); if (id === 'latch' || id === 'outlatch') { if (!_usDone('cake')) _usPut('fl.latch', 'you'); } }
  for (const k of usKeys('ti.')) { const r = usGet(k); if (!r.ok && r.d < today) _usPut(k, null); }
  if (_usDone('toast') && _usDaysIn() >= 1 && usDoor((usGet('tr.bramble') || {}).n || 0) >= 2) _usPut('fl.toast', 'public');
}
/** The water follows ordinary mending, with an ordinary reason. */
function _usWaterWork() {
  const wl = usGet('wl') || 0, act = usAct(), n = usGet('jb.mend') || 0, mark = Number(String(usGet('fl.mendat') || 'm0').slice(1)) || 0;
  const stage = act === 3 && wl < 2 ? 2 : act === 4 && wl < 3 && _usDone('part') ? 3 : 0; if (!stage) { if (mark) _usPut('fl.mendat', null); return; }
  if (!mark) { _usPut('fl.mendat', 'm' + (n + 1)); return; } if (n + 1 - mark >= 2 || _usDaysIn() >= 2) { _usPut('wl', stage); _usPut('fl.mendat', null); }
}
const US_WATER_WHY = Object.freeze(['', 'The mill is turning, and the lake has gone down by a hand.', 'The race runs clear again, and the lake has gone down with it.', 'The Hatch is shut for the season. There is a road where the water was.', 'The brook is back in its bed.']);

/* ---------- once a second or so, from the garden's own loop ---------- */
/** In a friend's garden: tell the host whether this page has the Understory on, and again until the host has said it back. It has a timer of its own: the
 *  modules of a garden begin and tick when the 3D world has time for them, and while a town was being built round a friend his yes was not said, nor a scene heard. */
function _usOptCheck() {
  if (_usRole() !== 'guest') { if (_us.sentOpt) { _us.sentOpt = ''; _us.W = null; _us.W0 = ''; _us.on.clear(); _usbClear(); _usChanged(); } return; }
  const want = usDark() ? 1 : 0, key = _glv.fid + '|' + (_glv.gen || 0) + '|' + want, now = performance.now(), same = _us.sentOpt === key; let r = null; for (const q of _us.on.values()) if (q && q.w === _glv.w) r = q;
  if (same && (_us.W && r && (r.on ? 1 : 0) === want || now - _us.optT < (_us.optN > 4 ? 10000 : 3000))) return; if (_us.W0 !== _glv.fid) { _us.W = null; _us.on.clear(); }
  _us.optN = same ? _us.optN + 1 : 1; _us.sentOpt = key; _us.optT = now; usDo({ o: 'opt', n: want, x: 1 });
}
setInterval(() => { if (_us.sentOpt || typeof _gll !== 'undefined' && _gll.role === 'visit') _usOptCheck(); }, 1000);
function _usTickState() {
  const r = _usRole(), today = _usToday();
  if (r === 'guest' || _us.sentOpt) _usOptCheck();
  if (r !== 'own') return;
  const live = usDark() || _usGuests().some(g => g.dark); if (!live) return; if (!usGet('act')) { _usPut('act', 1); _usPut('since', today); }
  if (_us.day !== today) { _us.day = today; _usMorning(); } _usWaterWork();
}
