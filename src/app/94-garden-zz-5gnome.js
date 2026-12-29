/* ============================================================
   THE TRAVELLING GNOME and BOTTLE POST (docs/dev/GARDEN_TOGETHER.md section 24). Two things that take days and go to a friend, both by the same sealed snapshot.
   THE GNOME. Everyone has one by the post box. Take it on a visit and leave it there: it stands in their garden for three days, friends who call there see it, and a photo of it goes in your Memories. Then it comes home with a pennant on its hat. wd['tg.gn'] = {at: friend, d}; pennants wd['tg.gp.<friend>'] = day. The snapshot says where it stays only as gtgPair, which only the two of you can match, and how many pennants (`gb`). A garden lists the gnomes staying with it as colour numbers (`gs`), so its visitors see them.
   THE BOTTLE. Pick a friend and a line from the book (never free text: GTG_BOTTLE_LINES, the index goes on the wire) and it sets off. Three days later it is bobbing in their lake (frozen in, in winter). Snapshot `bt` [[mark, line, day sent]], the last three; `bw` how many wait unread, so a visitor sees them too.
   ============================================================ */
const GTG_GN = Object.freeze({ days: 3, hostTicket: 3, homeTicket: 6, at3: Object.freeze({ 'mat:stone': 2 }), at6: Object.freeze({ 'mat:stone': 5 }) });
// (village fix round 2) your gnome stands on the turf at the corner of your bed (the layout's bed anchor), not out in the square's
// paving; on a layout with no bed anchor, by a post box. Those staying with you stand in a row from a notice board. By KIND on any layout.
const _gtgnKind = _wdKindPt(['postbox'], 1.1, 0.5);
function _gtgnBed() { try { const b = gardenIslandData().anchors.bed; if (b) return { x: b.x + b.w - 0.45, y: b.y - 0.35 }; } catch (e) { /* no layout yet */ } return null; }
const GTG_GN_AT = Object.freeze({ get x() { return (_gtgnBed() || _gtgnKind).x; }, get y() { return (_gtgnBed() || _gtgnKind).y; }, get ok() { return !!_gtgnBed() || !!_gtgnKind.ok; }, guest: _wdKindPt(['notice-board'], -3.4, 0.5) });   // world cells
const GTG_BOTTLE_N = 3;   // how many bottles can bob at once
/** Where a bottle comes to rest, read from the layout's own water (any layout): open water a step out from the shore nearest the arrival
 *  point, three spots a few cells apart. [[x, y]] world cells; [] on a layout with no water near enough. */
const _gtgbAt = { D: null, at: [] };
function _gtgbSpots() {
  if (typeof gardenTideBottleSpots === 'function') { const t = gardenTideBottleSpots(); if (t && t.length) return t; }   // a garden with a strand: bottles wash up on its sand (94-garden-tide-9bottle.js)
  let D = null; try { D = gardenIslandData(); } catch (e) { return []; }
  if (_gtgbAt.D === D) return _gtgbAt.at;
  const at = [], st = (D.anchors && D.anchors.start) || { x: GARDEN_WORLD.cols / 2, y: GARDEN_WORLD.rows / 2 }, wet = (x, y) => { try { return typeof gardenTerrainAt === 'function' ? /^(water|deep)$/.test(gardenTerrainAt(x, y)) : false; } catch (e) { return false; } };
  for (let r = 2; r < 48 && at.length < GTG_BOTTLE_N; r++) for (let i = 0; i < r * 8 && at.length < GTG_BOTTLE_N; i++) { const a = i / (r * 8) * Math.PI * 2, x = Math.round((st.x + Math.cos(a) * r) * 2) / 2, y = Math.round((st.y + Math.sin(a) * r) * 2) / 2; if (!wet(x, y) || !wet(x, y - 1) || !wet(x - 0.8, y) || !wet(x + 0.8, y) || wet(x, y + 2.2) || at.some(q => Math.hypot(q[0] - x, q[1] - y) < 3.5)) continue; at.push([x, y]); }   // (out on the water, the bank a couple of cells in front, so it is seen)
  _gtgbAt.D = D; _gtgbAt.at = at; return at;
}
const GTG_BOTTLE = Object.freeze({ days: 3, keep: 3, read: 3, send: 1 });
/* Append only: the index is what is sent. No names, no links, nothing but kindness. */
const GTG_BOTTLE_LINES = Object.freeze(['Thinking of you.', 'Your garden looked lovely last time.', 'Hope today was kind to you.', 'Well done, by the way.', 'Come round soon.', 'Saw a fish that reminded me of you.', 'I owe you a cup of tea.', 'Keep going. It is worth it.', 'I hope it stops raining where you are.', 'Nothing to say. Just this bottle.', 'Happy whatever it is today.', 'Your tomatoes are better than mine and I have made my peace with it.']);
function _gtgnStamps() { const W = _gtgW(); return Object.keys(W).filter(k => k.startsWith('tg.gp.')).length; }
function _gtgnAway() { const a = _gtgW()['tg.gn']; return a && a.at ? a : null; }
gtgWire((o) => {
  const a = _gtgnAway(), n = _gtgnStamps(); if (a) { const h = gtgPair(a.at); if (h) o.gn = h; } if (n) o.gb = Math.min(99, n);
  const gs = _gtgnGuests().map(f => (gardenHash('gn|' + f.id) >>> 0) % 9999); if (gs.length) o.gs = gs.slice(0, 4);
});
function _gtgnGuests() { return gtgFriends().filter(f => f.tg.gn && f.tg.gn === gtgPair(f.id)).slice(0, 4); }
function gtgGnomeSvg(seed, pennants) {
  const A = GART, hats = ['#c8382a', '#2a6ab4', '#3a8a4a', '#c88a1a', '#8a3ab4', '#d8588a'], hat = hats[Math.abs(seed) % hats.length], coat = ['#3a6a8a', '#8a4a2a', '#4a7a3a', '#6a4a8a'][Math.abs(seed >> 3) % 4];
  let s = A.P('#000000', A.ell(0, 1, 10, 3), 0.2) + A.P('#4a3a2a', A.rrect(-7, -5, 6, 5, 1) + A.rrect(1, -5, 6, 5, 1)) + A.P(coat, 'M-8 -5L-7 -18Q0 -21 7 -18L8 -5z') + A.P('#f0d8c0', A.circ(0, -21, 5.4)) + A.P('#f4f4ec', 'M-6 -21Q-7 -12 0 -9Q7 -12 6 -21Q0 -17 -6 -21z') + A.P('#e8a890', A.circ(0, -20.6, 1.6)) + A.P(hat, 'M-7 -24Q0 -22 7 -24L0 -42z');
  for (let i = 0; i < Math.min(6, pennants || 0); i++) s += A.P(['#f4d03a', '#ffffff', '#5a9ae8'][i % 3], `M${-3 + i * 1.2} ${-38 + i * 2.2}l-5 -2l5 -2z`);
  // (village fix round 1: a garden gnome is knee high, not as tall as a child beside you)
  return '<g transform="scale(0.6)">' + s + '</g>';
}
function _gtgnLeave(fid, m) {
  const W = _gtgW(); W['tg.gn'] = { at: fid, d: m.today }; _gdSave();
  try { if (typeof _gscPublish === 'function') _gscPublish(true).catch(() => {}); } catch (e) { /* the next check tells them */ }
  _gtgnDraw(gardenHere());
  wdWhisper('It looks at home. Three days, it says.', 5000);
  setTimeout(async () => {   // the postcard: drawn here, kept here, sent to nobody
    try { const G = _gtgnSpot(0), blob = await _glsBlob(_glsFrame(Math.round(G.x), Math.round(G.y))); await memPhotoKeep(blob, { iso: _gdToday(), ts: Clock.now(), kind: 'garden', at: fid }); gardenToast('A photo of your gnome is in your Memories', { icon: 'camera', timeout: 5000, action: { label: 'See it', run: () => setView('memories:photos') } }); } catch (e) { /* only a postcard */ }
  }, 1200);
}
function _gtgnSpot(i) { const g = GTG_GN_AT.guest.ok ? GTG_GN_AT.guest : { x: GTG_GN_AT.x - 4.5, y: GTG_GN_AT.y }; return { x: g.x - i * 0.9, y: g.y + (i % 2) * 0.35 }; }   // (no notice board: a row along from the post box)
function _gtgnHomeTick(m) {
  const a = _gtgnAway(); if (!a || m.visit) return;
  if (_wdDaysBetween(a.d, m.today) < GTG_GN.days) return;
  const W = _gtgW(), n0 = _gtgnStamps(), first = !W['tg.gp.' + a.at], who = _gscFirst(a.at);
  W['tg.gp.' + a.at] = m.today; W['tg.gn'] = { d: m.today };
  gpGrant(`tg-gn-${a.at}-${a.d}`, { 'mat:stone': 1 });
  const n = _gtgnStamps();
  if (first && n >= 3 && n0 < 3) gpGrant('tg-gn-3', Object.assign({}, GTG_GN.at3));
  if (first && n >= 6 && n0 < 6) gpGrant('tg-gn-6', Object.assign({}, GTG_GN.at6));
  _gdSave(); gtgPublishSoon(); _gtgnDraw(m);
  wdWhisper(first ? `Your gnome is home from ${who}’s, with a new pennant on its hat.` : `Your gnome is home from ${who}’s, and will not say what happened.`, 8000);
}
/** Whose gnome it is says how it looks, everywhere: v is its owner's number (gardenHash('gn|' + id) % 9999), the hat and coat those of the whole number where we know them. */
const _gtgnNo = (id) => (gardenHash('gn|' + id) >>> 0) % 9999;
function _gtgnHat(v) { for (const id of [gtgMeId() || 'me', ...gtgFriendList().map(f => f.id)]) if (_gtgnNo(id) === v) return gardenHash('gn|' + id) >>> 0; return v; }
function _gtgnPut(id, v, n, spec) { const had = _gtgk.sprites.get(id); if (had && spec && had.gnv !== v) gtgSprite(id, null); gtgSprite(id, spec && Object.assign({ z: spec.y, hit: 0.6, hitUp: 12, gnv: v, svg: gtgGnomeSvg(_gtgnHat(v), n) }, spec)); }
const _gtgnPlinth = () => GART.P('#000000', GART.ell(0, 1, 9, 2.6), 0.2) + GART.P('#a8a498', GART.rrect(-7, -5, 14, 5, 1));
/* A gnome somebody has with them on a visit, or has just set down there: 'gn.<their number>' in the shared world, n its pennants, v "which,x,y". Its own page says so while they are there. */
const _gtgnSlot = () => typeof _glv !== 'undefined' && _glv.w || 1;
function _gtgnSay(v, n, x, y) { const k = 'gn.' + _gtgnSlot(); if (!coLinked()) return; if (v == null) { if (coGet(k)) coDel(k); return; } const q = v + ',' + x.toFixed(2) + ',' + y.toFixed(2), r = coGet(k); if (r && r.n === n && r.v === q && r.till - _owNowMs() > 24000) return; coSet(k, n, { v: q, ttl: 40 }); }
coOn('gn', { ok: (k, q, w) => k === String(w) && (q.o === 'del' || q.n >= 0 && q.n < 100 && /^\d{1,4},\d{1,3}\.\d\d,\d{1,3}\.\d\d$/.test(q.v || '')), on: (k, r, mine) => { if (!mine && _wd.on) _gtgnOthers(gardenHere()); } });
function _gtgnOthers(m) {
  const at = new Map(coLinked() ? coAll('gn') : []), kept = m.visit ? (_gtgTheirs(m).gs || []) : _gtgnGuests().map(f => _gtgnNo(f.id));
  for (let w = 1; w < 6; w++) {
    const r = at.get(String(w)), a = r && r.v.split(',').map(Number), A = _gll.actors.get(w), no = !a || m.visit && w === _gtgnSlot() || !A || A.away || kept.includes(a[0]) || !(a[1] < GARDEN_WORLD.cols && a[2] < GARDEN_WORLD.rows);
    _gtgnPut('gn-w' + w, no ? 0 : a[0], no ? 0 : r.n, no ? null : { x: a[1], y: a[2], label: (A.n ? String(A.n).split(' ')[0] : 'A friend') + '’s gnome', onClick: () => wdTalk({ own: 1, lines: ['A gnome that came along. It is looking at everything.'], bye: 'Leave it' }) });
  }
}
function _gtgnDraw(m) {
  const all = ['gn-g0', 'gn-g1', 'gn-g2', 'gn-g3', 'gn-g4', 'gn-me', 'gn-home', 'gn-out'];
  if (!GTG_GN_AT.ok) { for (const k of all) gtgSprite(k, null); return; }   // (no post box in this layout: no gnome stands anywhere)
  const a = _gtgnAway(), theirs = _gtgTheirs(m), n = _gtgnStamps(), me = _gtgnNo(gtgMeId() || 'me'), P = GTG_GN_AT;
  if (m.visit) {
    const fid = m.visit.fid, here = !!a && a.at === fid, list = (theirs.gs || []).slice(0, 4), mineIn = here && !list.includes(me), drawn = list.concat(mineIn ? [me] : []);
    for (let i = 0; i < 5; i++) {
      const v = drawn[i]; if (v == null) { gtgSprite('gn-g' + i, null); continue; }
      const Q = _gtgnSpot(i), mine = v === me && here;
      _gtgnPut('gn-g' + i, v, mine ? n : 0, { x: Q.x, y: Q.y, label: mine ? 'Your gnome' : 'A gnome', onClick: () => wdTalk({ own: 1, lines: [mine ? `Your gnome. It is staying for ${GTG_GN.days} days, and seems to be enjoying the view.` : 'Someone’s gnome. It has come to stay for a few days, and it is not telling you whose.'], bye: 'Leave it' }) });
    }
    // the gnome of the house, or its empty plinth, as its owner sees it
    const out = !!theirs.gn, who = m.visit.name || 'Your friend';
    _gtgnPut('gn-home', _gtgnNo(fid), Number(theirs.gb) || 0, out ? null : { x: P.x, y: P.y, label: who + '’s gnome', onClick: () => wdTalk({ own: 1, lines: ['It lives here. It nods, or the wind does it.'], bye: 'Goodbye' }) });
    _gtgnPut('gn-out', 0, 0, out ? { x: P.x, y: P.y, hitUp: 8, label: 'An empty plinth', svg: _gtgnPlinth(), onClick: () => wdTalk({ own: 1, lines: ['A clean patch. Whoever stands here is away for a few days.'], bye: 'Fair enough' }) } : null);
    const s0 = _gtgnSpot(0), along = !a && gtgFriendList().some(f => f.id === fid), x = s0.x + 1 + (_gtgnSlot() - 1) * 0.9, y = s0.y;
    _gtgnPut('gn-me', me, n, along ? { x, y, label: 'Your gnome came with you', onClick: () => wdTalk({ own: 1, lines: ['Your gnome came along. It would like to stay here a few days, if nobody minds.'], actions: [{ label: 'Leave it here', primary: true, run: () => { wdTalkClose(true); _gtgnLeave(fid, m); } }], bye: 'Not this time' }) } : null);
    if (along) _gtgnSay(me, n, x, y); else if (mineIn) { const Q = _gtgnSpot(list.length); _gtgnSay(me, n, Q.x, Q.y); } else _gtgnSay(null);
    _gtgnOthers(m); return;
  }
  const away = a && a.at; gtgSprite('gn-home', null);
  _gtgnPut('gn-out', 0, 0, away ? { x: P.x, y: P.y, hitUp: 8, label: 'An empty plinth', svg: _gtgnPlinth(), onClick: () => wdTalk({ own: 1, lines: [`A clean patch and a note: gone to ${_gscFirst(a.at)}’s. Back in ${Math.max(1, GTG_GN.days - _wdDaysBetween(a.d, m.today))} day${GTG_GN.days - _wdDaysBetween(a.d, m.today) === 1 ? '' : 's'}.`], bye: 'Fair enough' }) } : null);
  _gtgnPut('gn-me', me, n, away ? null : { x: P.x, y: P.y, label: 'Your gnome', onClick: () => wdTalk({ own: 1, lines: [n ? `Your gnome. It has been to ${n} garden${n === 1 ? '' : 's'}, and has the pennants to prove it.` : 'Your gnome. It has never been anywhere. Next time you visit a friend, it will come along, and you can leave it there.'], bye: 'Goodbye' }) });
  const g = _gtgnGuests();
  for (let i = 0; i < 5; i++) {
    const f = g[i]; if (!f) { gtgSprite('gn-g' + i, null); continue; }
    const Q = _gtgnSpot(i), key = `tg-gh-${f.id}-${m.today.slice(0, 7)}`;
    _gtgnPut('gn-g' + i, _gtgnNo(f.id), Number(f.tg.gb) || 0, { x: Q.x, y: Q.y, label: `${f.name}’s gnome`, onClick: () => { const paid = gpGrant(key, { ticket: GTG_GN.hostTicket }); wdTalk({ own: 1, lines: [`${f.name}’s gnome has come to stay. It says nothing, and looks at your garden as if it might buy it.${paid ? ` It had ${GTG_GN.hostTicket} tickets in its hat, which you may keep.` : ''}`], bye: 'Make yourself at home' }); } });
  }
  _gtgnOthers(m);
}
wdMod({ id: 'tg-gnome', visit: true, begin(m) { _gtgnDraw(m); }, painted(m) { _gtgnDraw(m); }, end() { _gtgnSay(null); }, tick(m) { if (Math.floor(_wd.t) % 15 === 0) { _gtgnHomeTick(m); _gtgnDraw(m); } } });
/* ---------- the bottle ---------- */
gtgWire((o) => {
  const W = _gtgW(), sent = [];
  for (const k of Object.keys(W)) if (k.startsWith('tg.bt.') && W[k]) { const p = k.split('.'); sent.push({ fid: p[2], dn: Number(p[3]), l: Number(W[k].l) || 0 }); }
  sent.sort((a, b) => b.dn - a.dn);
  const bt = []; for (const s of sent.slice(0, GTG_BOTTLE.keep)) { const h = gtgPair(s.fid); if (h) bt.push([h, s.l, s.dn]); }
  if (bt.length) o.bt = bt;
  const un = _gtgbWaiting().length; if (un) o.bw = Math.min(9, un);
});
function _gtgbWaiting() {
  const W = _gtgW(), now = gtgDayNum(), out = [], days = typeof gardenTideBottleDays === 'function' ? gardenTideBottleDays() : GTG_BOTTLE.days;   // (onto a strand: the next day, 94-garden-tide-9bottle.js)
  for (const f of gtgFriends()) {
    if (!Array.isArray(f.tg.bt)) continue;
    const h = gtgPair(f.id); if (!h) continue;
    for (const r of f.tg.bt) if (r[0] === h && now >= r[2] + days && !W[`tg.br.${f.id}.${r[2]}`] && GTG_BOTTLE_LINES[r[1]]) out.push({ fid: f.id, name: f.name, l: r[1], dn: r[2] });
  }
  return out.length ? out.slice(0, _gtgbSpots().length) : out;   // (where they would float is only looked for when there is one)
}
function _gtgbSvg() { const A = GART; return A.P('#0a2a3a', A.ell(0, 2, 13, 3), 0.25) + `<g transform="rotate(-24)">` + A.P('#6a9a7a', A.rrect(-10, -5, 15, 10, 3), 0.85) + A.P('#6a9a7a', A.rrect(4, -2.4, 7, 4.8, 1), 0.85) + A.P('#b88a4a', A.rrect(10, -2, 3, 4, 0.6)) + A.P('#f4ead0', A.rrect(-7, -2.6, 9, 5, 0.5)) + A.P('#ffffff', A.rrect(-8, -4, 9, 1.2, 0.5), 0.6) + '</g>'; }
function _gtgbDraw(m) {
  const n = m.visit ? Number(_gtgTheirs(m).bw) || 0 : 0, rows = m.visit ? new Array(n ? Math.min(_gtgbSpots().length, n) : 0).fill(null) : _gtgbWaiting();
  if (!rows.length) { for (let i = 0; i < GTG_BOTTLE_N; i++) gtgSprite('bt-' + i, null); return; }
  _gtgbSpots().forEach(([x, y], i) => {
    const B = rows[i];
    if (i >= rows.length) { gtgSprite('bt-' + i, null); return; }
    gtgSprite('bt-' + i, { x, y, z: y, hit: 0.9, hitUp: 2, label: 'A bottle in the water', svg: _gtgbSvg(), onClick: () => {
      if (!B) { wdTalk({ own: 1, lines: ['A bottle. It is not for you, and you leave it where it is.'], bye: 'Leave it' }); return; }
      const W = _gtgW(); W[`tg.br.${B.fid}.${B.dn}`] = m.today; _gdSave();
      const paid = gpGrant(`tg-bt-${B.fid}-${B.dn}`, { 'mat:stone': 1 });
      gtgPublishSoon();
      const rd = typeof gardenTideBottleRead === 'function' ? gardenTideBottleRead(B, paid) : null;   // the whole note, what was tucked in, the bottle shelf (94-garden-tide-9bottle.js)
      wdTalk({ own: 1, lines: rd && rd.lines || [`A bottle from ${B.name}. It has been in the water ${GTG_BOTTLE.days} days.`, `"${GTG_BOTTLE_LINES[B.l]}"${paid ? `  A smooth stone was in the bottle with the note.` : ''}`], actions: [{ label: 'Send one back', primary: true, run: () => { wdTalkClose(true); gardenBottlePostOpen(B.fid); } }], bye: 'Keep it', onClose: () => _gtgbDraw(gardenHere()), closeQuiet: true });
      _gtgbDraw(gardenHere());
    } });
  });
}
function gardenBottlePostOpen(to) {
  if (typeof gardenTideBottleWrite === 'function' && gardenTideBottleWrite(to)) return;   // a note of a few lines, a find tucked in, thrown into the sea (94-garden-tide-9bottle.js)
  gpStage('Bottle post', (el) => {
    el.classList.add('tg-panel');
    const friends = gtgFriendList();
    el.appendChild(gpEl('p', 'muted', 'It takes three days to reach their lake, and they have to find it. You choose a line from the book.'));
    if (!friends.length) { el.appendChild(gpEl('p', 'muted', 'This needs a friend to send it to. Add one under Friends.')); return; }
    const sel = document.createElement('select'); sel.className = 'tg-sel'; sel.setAttribute('aria-label', 'Send to'); for (const f of friends) { const o = document.createElement('option'); o.value = f.id; o.textContent = f.name; if (f.id === to) o.selected = true; sel.appendChild(o); }
    const pick = gpEl('label', 'tg-pick'); pick.append(gpEl('span', null, 'To '), sel); el.appendChild(pick);
    const list = gpEl('div', 'tg-lines');
    GTG_BOTTLE_LINES.forEach((t, i) => {
      const b = gpEl('button', 'tg-line', t); b.type = 'button';
      b.onclick = () => {
        const W = _gtgW(), fid = sel.value, dn = gtgDayNum(), key = `tg.bt.${fid}.${dn}`;
        if (W[key]) { gardenToast(`One bottle a day to ${_gscFirst(fid)}: the next can go tomorrow.`, { icon: 'waves', timeout: 4000 }); return; }
        W[key] = { l: i }; _gdSave();
        try { if (typeof _gscPublish === 'function') _gscPublish(true).catch(() => {}); } catch (e) { /* the next check tells them */ }
        const paid = _grGive('did.bottle', { x: 1 });
        gardenToast(`It floats off towards ${_gscFirst(fid)}. Three days.${paid ? '' : ''}`, { icon: 'waves', kind: 'ok', timeout: 5000 });
        if (typeof gardenPopupClose === 'function') gardenPopupClose();
        document.querySelector('.tg-panel')?.closest('[role=dialog]')?.querySelector('.dlg-close, [aria-label="Close"]')?.click();
      };
      list.appendChild(b);
    });
    el.appendChild(list);
  });
}
gardenPlayAdd({ id: 'tg-bottle', name: 'Bottle post', icon: 'waves', group: 'secret', blurb: 'Send a line from the book to a friend. It takes three days to reach their lake.', status: () => { try { const n = _gtgbWaiting().length; return n ? `${n} in your lake` : ''; } catch (e) { return ''; } }, open: () => gardenBottlePostOpen() });
wdMod({ id: 'tg-bottle', visit: true, begin(m) { _gtgbDraw(m); }, painted(m) { _gtgbDraw(m); }, tick(m) { if (Math.floor(_wd.t) % 15 === 7) _gtgbDraw(m); } });
