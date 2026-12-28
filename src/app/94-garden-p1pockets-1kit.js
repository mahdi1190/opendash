/* ============================================================
   PHASE 1, "POCKETS FULL": the page's kit. Every feature of the phase (the museum you walk through, displays at home, today's odd
   thing, the doorstep, the tumbler, chimes, letters, the work bed) registers itself here with p1Feature({...}), from its own file, and
   the shared files call only these dispatchers (each one small, guarded hook: see the plan's section 3):

     gardenP1ActRows(px, py)         what a click does (94-garden-zz-7act-1core.js): each feature's rows(px, py, out); rows bring their own `run`
     gardenP1Wire()                  the snapshot's `p1` (94-garden-1core.js): each feature's wire(o), then gardenP1Clean
     gardenP1HostIntent(ev, put, g, m) / gardenP1VisitDone(b, P) / gardenP1DiaryWhat(e, n, who)   live play: intent `p1`, by its `item`
     gardenP1Facts()                 ribbons' facts         gardenP1Shelf(left, right, m)   the Field Journal's keepsakes
     gardenP1Kept(out)               things kept on show (out of pockets, still yours)        gardenP1MailRows(M)  letters in the mailbox
     gardenP1HouseUseOf / HouseUse / HouseFrame / HouseSync / WarmLikes   pieces in your house, by their kind (fk)
     gardenP1ItemName(k) / gardenP1ItemSvg(k, px)   river pebbles (pb:) and polished stones (ts:) in pockets
     gardenP1ShownName(fid)          a friend's own shown name (never the nickname you gave them), for what goes to other friends
   SAVES: g.wd 'p1.<feature>.<what>' entries (entry by entry, as the wonder kit's), rewards as ledger lines; nothing new in the sync model.
   No top-level calls into later files: _p1Boot runs on first use (and once the page has loaded).
   ============================================================ */
const _p1 = { booted: false, feats: [], warned: new Set(), snapT: 0, empty: Object.freeze([]) };
/** A feature: { id, rows(px, py, out), wire(o), host: { item: fn(ev, put, g, m) }, done: { item: fn(b, P) }, diary: { item: fn(e, n, who) },
 *  facts(out), shelf(left, right, m), kept(out), mail(M, out), house: { fk: { use(p) -> words, run(R, S, p, sh) } }, houseFrame(R, S, dt),
 *  houseSync(R, S, s), warm(c, S) -> [kinds], boot() } */
function p1Feature(def) { if (def && def.id && !_p1.feats.some(f => f.id === def.id)) _p1.feats.push(def); }
function _p1Err(id, e) { if (_p1.warned.has(id)) return; _p1.warned.add(id); try { console.error('[p1pockets] ' + id, e); } catch (e2) { /* no console */ } }
function _p1Boot() {
  if (_p1.booted) return true;
  if (typeof GRM_PLAY === 'undefined' || typeof wdMod !== 'function' || typeof GARDEN_KINDS === 'undefined') return false;
  _p1.booted = true;
  for (const F of _p1.feats) if (typeof F.boot === 'function') { try { F.boot(); } catch (e) { _p1Err(F.id + ' boot', e); } }
  return true;
}
setTimeout(() => { try { _p1Boot(); } catch (e) { _p1Err('boot', e); } }, 0);   // (once every file has loaded: the rooms engine and the wonder kit load after this file)

/* ---------- saved state: g.wd 'p1.*' ---------- */
function p1Get(k, d) { try { const v = _gdG().wd['p1.' + k]; return v === undefined ? d : v; } catch (e) { return d; } }
function p1Set(k, v) { const w = _gdG().wd; if (v === undefined || v === null) delete w['p1.' + k]; else w['p1.' + k] = v; if (typeof _wdSave === 'function') _wdSave(); else _gdSaveQuiet(); }
function p1Visiting() { return typeof gpVisiting === 'function' && gpVisiting(); }
function p1DayNum(iso) { const t = Date.parse(String(iso || '') + 'T12:00:00Z'); return Number.isFinite(t) ? Math.floor(t / 86400000) : 0; }   // clock-ok: a day number from an ISO day
/** Friends see it again soon: the live host resends the garden within a second; otherwise the saved copy is sent a little later. */
function p1Snap() {
  try { if (typeof _hsSnapSoon === 'function') { _hsSnapSoon(); return; } } catch (e) { /* below */ }
  try { if (typeof _gscPublishSoon === 'function') _gscPublishSoon(4000); } catch (e) { /* the next publish carries it */ }
}
/** A friend's own shown name (their card's), first word, cleaned: what goes to other friends on a plaque. Never the nickname you gave them. */
function gardenP1ShownName(fid) {
  try {
    const f = typeof _gscFriend === 'function' ? _gscFriend(fid) : null; if (!f) return '';
    let n = String((f.profile && f.profile.name) || f.name || '').split(/\s+/)[0] || '';
    n = typeof gsocText === 'function' ? gsocText(n) : n.replace(/[^\p{L}\p{N}'’.-]/gu, '');
    return n.slice(0, 22);
  } catch (e) { return ''; }
}
/** A friend's first name as you see them, or `none` when they are not (or no longer) among your friends: never "A", the first word of
 *  "A friend" (a plaque read "Given by A" for a friend no longer in your list). For ids kept and shown later: plaques, displays, letters. */
function p1FirstOr(fid, none) { try { return fid && typeof _gscFriend === 'function' && _gscFriend(fid) && typeof _gscFirst === 'function' ? _gscFirst(fid) : none; } catch (e) { return none; } }

/* ---------- the dispatchers ---------- */
function gardenP1ActRows(px, py) {
  if (typeof _gw === 'undefined' || !_gw.on) return _p1.empty;
  _p1Boot();
  let out = null;
  for (const F of _p1.feats) {
    if (typeof F.rows !== 'function') continue;
    try { if (!out) out = []; F.rows(px, py, out); } catch (e) { _p1Err(F.id + ' rows', e); }
  }
  return out && out.length ? out : _p1.empty;
}
function gardenP1Wire() {
  _p1Boot();
  const o = {};
  for (const F of _p1.feats) if (typeof F.wire === 'function') { try { F.wire(o); } catch (e) { _p1Err(F.id + ' wire', e); } }
  return typeof gardenP1Clean === 'function' ? gardenP1Clean(o) : null;
}
function _p1By(map, item) { for (const F of _p1.feats) { const fn = F[map] && F[map][item]; if (typeof fn === 'function') return fn; } return null; }
/** On the host's page: a friend's `p1` intent. '' / put(...) when done, else why not (said on their screen). */
function gardenP1HostIntent(ev, put, g, m) {
  _p1Boot();
  const fn = ev && _p1By('host', String(ev.item || '')); if (!fn) return 'That cannot be done here yet';
  try { return fn(ev, put, g, m); } catch (e) { _p1Err('host ' + ev.item, e); return 'That did not work. Try again'; }
}
/** On the visitor's page: the host said yes. */
function gardenP1VisitDone(b, P) {
  const it = P && P.f ? String(P.f.item || '') : '', fn = _p1By('done', it); if (!fn) return;
  try { fn(b, P); } catch (e) { _p1Err('done ' + it, e); }
}
function gardenP1DiaryWhat(e, n, who) {
  if (!e || e.t !== 'p1') return '';
  const fn = _p1By('diary', String(e.item || '')); if (!fn) return '';
  try { return fn(e, n, who) || ''; } catch (err) { return ''; }
}
function gardenP1Facts() {
  const out = {};
  for (const F of _p1.feats) if (typeof F.facts === 'function') { try { F.facts(out); } catch (e) { _p1Err(F.id + ' facts', e); } }
  return out;
}
function gardenP1Shelf(left, right, m) { for (const F of _p1.feats) if (typeof F.shelf === 'function') { try { F.shelf(left, right, m); } catch (e) { _p1Err(F.id + ' shelf', e); } } }
function gardenP1Kept(out) { for (const F of _p1.feats) if (typeof F.kept === 'function') { try { F.kept(out); } catch (e) { _p1Err(F.id + ' kept', e); } } }
function gardenP1MailRows(M) {
  const out = [];
  for (const F of _p1.feats) if (typeof F.mail === 'function') { try { F.mail(M || {}, out); } catch (e) { _p1Err(F.id + ' mail', e); } }
  return out;
}
/** Write a letter of this lane's into your mailbox (it shows through gardenP1MailRows, read and paid as the house's own). */
function p1MailDrop(id) {
  try {
    const g = _gdG(), hs = g.hs; if (!hs || !hs.home || !/^p1-[a-z0-9-]{1,40}$/.test(id)) return false;
    if (!hs.mail || typeof hs.mail !== 'object') hs.mail = {};
    if (hs.mail[id]) return false;
    hs.mail[id] = { a: _gdToday() }; _gdSaveQuiet();
    if (typeof _hsOutsideSoon === 'function') _hsOutsideSoon();
    if (typeof _hs !== 'undefined') _hs.postRev = -1;
    return true;
  } catch (e) { return false; }
}
/* pieces in your house by their kind (fk) */
function _p1HouseRow(fk) { for (const F of _p1.feats) { const h = F.house && F.house[fk]; if (h) return h; } return null; }
function gardenP1HouseUseOf(fk) { const h = _p1HouseRow(fk); return h && typeof h.use === 'function' ? h.use : null; }
function gardenP1HouseUse(R, S, p, sh) { const h = sh && _p1HouseRow(sh.fk); if (h && typeof h.run === 'function') { try { h.run(R, S, p, sh); } catch (e) { _p1Err('house ' + sh.fk, e); } } }
function gardenP1HouseFrame(R, S, dt) { for (const F of _p1.feats) if (typeof F.houseFrame === 'function') { try { F.houseFrame(R, S, dt); } catch (e) { _p1Err(F.id + ' houseFrame', e); } } }
function gardenP1HouseSync(R, S, s) { for (const F of _p1.feats) if (typeof F.houseSync === 'function') { try { F.houseSync(R, S, s); } catch (e) { _p1Err(F.id + ' houseSync', e); } } }
/** Which kinds of thing a housewarming caller makes for: a display they care about first (when there is one), then their own likes. */
function gardenP1WarmLikes(c, S) {
  const base = (c && c.likes) || [];
  let first = [];
  for (const F of _p1.feats) if (typeof F.warm === 'function') { try { first = first.concat(F.warm(c, S) || []); } catch (e) { _p1Err(F.id + ' warm', e); } }
  return first.length ? first.concat(base.filter(k => !first.includes(k))) : base;
}

/* ---------- river pebbles and polished stones in pockets ---------- */
if (typeof gardenB2PocketAdd === 'function') {
  gardenB2PocketAdd({ c: 'pebble', re: /^pb:[a-z0-9-]+$/, tab: 'finds', stack: 30 });   // a pebble from running water (the tumbler takes them)
  gardenB2PocketAdd({ c: 'tumbled', re: /^ts:[a-z0-9-]+$/, tab: 'finds', stack: 30 });   // what a tumbler turns out (P1_TUMBLE)
}
function gardenP1ItemName(k) {
  const s = String(k || '');
  if (s.startsWith('pb:')) return s === 'pb:river' ? 'River pebble' : 'Pebble';
  if (s.startsWith('ts:')) { const r = typeof p1TumbleRow === 'function' ? p1TumbleRow(s) : null; return r ? r.name : 'Polished stone'; }
  return '';
}
function gardenP1ItemSvg(k, px) {
  const s = String(k || '');
  if (s.startsWith('ts:') && typeof p1StoneSvg === 'function') return p1StoneSvg(s.slice(3), px || 40);
  if (s.startsWith('pb:')) return `<svg viewBox="-14 -12 28 22" width="${px || 40}" height="${Math.round((px || 40) * 22 / 28)}" aria-hidden="true" focusable="false"><ellipse cx="1" cy="7.6" rx="11" ry="2.2" fill="#2a2018" opacity=".22"/><path d="M-12 1q0 -8 11 -8q12 0 12 7q0 7 -12 7q-11 0 -11 -6z" fill="#8a8478"/><path d="M-11 2q1 5 11 5q10 0 11 -5q-2 3 -11 3q-9 0 -11 -3z" fill="#5e5a52" opacity=".6"/><ellipse cx="-4" cy="-3" rx="4" ry="1.8" fill="#c8c0b0" opacity=".5"/></svg>`;
  return '';
}

/* ---------- small shared helpers ---------- */
/** 'a perch' / 'an eel' (the museum's own rule). */
function p1A(name) { try { return typeof gardenMuseumA === 'function' ? gardenMuseumA(name) : 'a ' + String(name || 'thing').toLowerCase(); } catch (e) { return 'a thing'; } }
function p1Hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
/** A plain note for the player: the garden's own line (never a pop-up over your work). */
function p1Say(text, o) { try { if (typeof gardenMessage === 'function' && gardenMessage(text, Object.assign({ ms: 6000 }, o || {}))) return; } catch (e) { /* below */ } try { if (typeof gardenToast === 'function') gardenToast(text, { icon: (o && o.icon) || 'sparkles' }); } catch (e) { /* quiet */ } }
/** XP once a day per key (inside the game's daily limit), quietly. */
function p1Xp(why, n) { try { if (typeof gpPay === 'function') gpPay(why, { xp: n }); } catch (e) { /* none */ } }
