/* ============================================================
   GROW SOMETHING NEW, the seed swap box (FUN-ROADMAP Phase 5, G2 "Wild ground"). A little wooden box on a post with a glass door and
   packets inside: leave a packet, take a packet, a note in someone's hand on each. Every swap box opens the same box (one a garden):
   the village's (a layout thing of kind 'swap-box', assets/garden/vale-grow.json) and any you put up yourself (the decoration).
     gardenGrowSwapOpen()          the box's panel: six packets with their notes, your seeds, a note to tie to yours, Swap
     gardenGrowSwap(give, key, note)   one swap (Undo as ever); in a friend's box live, the intent `swap`
     gardenGrowSwapTick(m)         once a day, new packets: a villager's in their own voice, now and then the seed courier's, one from
                                   each of up to three friends' boxes (what they left, from their copy's gw.sb), now and then a packet
                                   with no name on it (a mystery seed); packets a week old go
     gardenGrowSwapWire()          what you left, for your friends' boxes (the snapshot's gw.sb)
     mystery seeds                 'myst:<plant>': planted from a spot's bubble; "A mystery seedling" until it blooms, then the reveal
   Saved: wd 'gw.sb.<key>' { p, from 'v:<villager>' | 't:aster' | 'f:<friend key>' | 'me', n (a note id, or a villager line's
   number), my (a mystery), d, gone? }, wd 'gw.sbd' (the day it was refilled), wd 'gw.sbn' (swaps in all), wd 'gw.sbr' (the minder's
   notes read), ledger 'gw.<day>.swap.<key>'. The minder is whoever lives at the post box, by the folk table's own data.
   ============================================================ */
const _ggsw = { open: null, give: '', take: '', note: 'well', lastUndo: null };

/* ---------- the box's contents ---------- */
function _gwsRows(W) {
  const out = [];
  for (const k of Object.keys(W)) { if (!k.startsWith('gw.sb.')) continue; const v = W[k]; if (v && typeof v === 'object' && typeof v.p === 'string' && gardenPlant(v.p)) out.push(Object.assign({ key: k.slice(6) }, v)); }
  return out;
}
/** What shows in the box: the newest six that have not gone, newest first. */
function gardenGrowSwapShown(W) { return _gwsRows(W || _gdG().wd).filter(r => !r.gone && r.from !== 'me').sort((a, b) => String(b.d).localeCompare(String(a.d)) || (a.key < b.key ? 1 : -1)).slice(0, GROW_SWAP.show); }
function _gwsMine(W) { return _gwsRows(W || _gdG().wd).filter(r => !r.gone && r.from === 'me').sort((a, b) => String(b.d).localeCompare(String(a.d))); }
function _gwsMinder() { try { const r = (typeof VALE_FOLK !== 'undefined' ? VALE_FOLK : []).find(f => f.home && f.home.postbox); return r ? { id: r.id, name: String(r.name).replace(/^The /, 'the ') } : null; } catch (e) { return null; } }
/** Who left a packet, in words, and the note in their hand. */
function _gwsFrom(r) {
  const f = String(r.from || '');
  if (f === 'me') return { who: 'you', note: gardenGrowSwapNote(r.n).text };
  if (f === 't:aster') { const A = GROW_SWAP_FOLK.aster; return { who: 'Aster, the seed courier', note: _gwsLine(A, r), sign: A.sign }; }
  if (f.startsWith('v:')) { const id = f.slice(2), A = GROW_SWAP_FOLK[id], row = typeof WD_FOLK_ROW !== 'undefined' ? WD_FOLK_ROW.get(id) : null; return { who: row ? String(row.name).replace(/^The /, 'the ') : id, note: A ? _gwsLine(A, r) : 'For you.', sign: A ? A.sign : '' }; }
  if (f.startsWith('f:')) { const whose = typeof _gwcFriendWhose === 'function' ? _gwcFriendWhose(f.slice(2)) : 'a friend’s'; return { who: whose === 'a friend’s' ? 'a friend’s box' : whose + ' box', note: gardenGrowSwapNote(r.n).text, friend: true }; }
  return { who: 'someone', note: '' };
}
function _gwsLine(A, r) { const def = gardenPlant(r.p), n = r.my ? 'these' : def ? String(def.name).toLowerCase() : 'these'; return String(A.lines[(Number(r.n) || 0) % A.lines.length]).replace('{p}', n.charAt(0).toUpperCase() + n.slice(1)); }
function _gwsName(r) { if (r.my) return 'No name on it'; const d = gardenPlant(r.p); return d ? d.name : 'Seeds'; }
function _gwsItem(r) { return (r.my ? 'myst:' : 'seed:') + r.p; }

/* ---------- once a day: new packets ---------- */
function _gwsSeedPool(m, rnd, rare) {
  const pool = GARDEN_PLANTS.filter(p => ['flower', 'wild', 'herb'].includes(p.cat) && !p.special && !(p.unlock && p.unlock.find) && (rare ? ['uncommon', 'rare'].includes(p.rarity) : ['common', 'uncommon'].includes(p.rarity)) && (!Array.isArray(p.seasons) || !p.seasons.length || p.seasons.includes(m.season)) && (p.fp || 1) === 1);
  return pool.length ? pool[Math.floor(rnd() * pool.length)].id : 'poppy';
}
function _gwsMet() {
  const ids = typeof WD_FOLK !== 'undefined' ? WD_FOLK.map(r => r.id).filter(id => GROW_SWAP_FOLK[id]) : Object.keys(GROW_SWAP_FOLK).filter(k => k !== 'aster');
  const met = ids.filter(id => { try { return !!_gdG().wd['fv.' + id]; } catch (e) { return false; } });
  return met.length ? met : ids;
}
function gardenGrowSwapTick(m) {
  const a = _gwsRefill(m), b = gardenGrowMystTick(m);
  return a || b ? { moments: [].concat((a && a.moments) || [], (b && b.moments) || []) } : null;
}
function _gwsRefill(m) {
  const g = _gdG(), W = g.wd, today = m.today;
  if (W['gw.sbd'] === today) return null;
  const first = !W['gw.sbd'], gap = first ? 3 : Math.max(1, Math.min(3, Math.round((Date.parse(today + 'T12:00:00Z') - Date.parse(String(W['gw.sbd']) + 'T12:00:00Z')) / 86400000) || 1)); W['gw.sbd'] = today;   // clock-ok: whole days since the last refill (after days away, a packet for each, three at most)
  const rnd = gardenRand('gw-sb|' + today + '|' + (g.since || ''));
  // a week in the box, then a packet goes (yours back to the vale's swap round, in words only)
  for (const r of _gwsRows(W)) if (!r.gone && r.d && r.d < _gdAddDays(today, -GROW_SWAP.keepDays)) W['gw.sb.' + r.key] = Object.assign({}, W['gw.sb.' + r.key], { gone: today });
  const put = (key, v) => { if (!W['gw.sb.' + key]) W['gw.sb.' + key] = Object.assign({ d: today }, v); };
  // a villager's packet (the first day: three, so the box is never empty when you first open it)
  const met = _gwsMet();
  for (let i = 0; i < gap; i++) {
    const who = met[Math.floor(rnd() * met.length)], myst = rnd() < GROW_SWAP.mystery;
    const p = myst ? (GROW_SWAP.mysteryPool.filter(id => gardenPlant(id))[Math.floor(rnd() * GROW_SWAP.mysteryPool.length)] || _gwsSeedPool(m, rnd, true)) : _gwsSeedPool(m, rnd, false);
    put(today + '.v' + i, { p, from: 'v:' + who, n: Math.floor(rnd() * 3), my: myst ? 1 : 0 });
  }
  if (first || rnd() < GROW_SWAP.aster) put(today + '.a', { p: _gwsSeedPool(m, rnd, rnd() < 0.3), from: 't:aster', n: Math.floor(rnd() * 3), my: 0 });
  // friends' boxes: what they left in theirs, the friends you visited last first
  try {
    const fl = typeof _gscFriendList === 'function' ? _gscFriendList() : [];
    const seen = (f) => { try { const d = typeof gardenSocialFriendCached === 'function' ? gardenSocialFriendCached(f.id) : null; return d && d.garden && d.garden.snap ? d.garden.snap : null; } catch (e) { return null; } };
    const rows = fl.map(f => ({ f, s: seen(f) })).filter(x => x.s && x.s.gw && Array.isArray(x.s.gw.sb) && x.s.gw.sb.length).slice(0, GROW_SWAP.friends);
    for (const { f, s } of rows) {
      const fk = gardenHash('gw|' + f.id).toString(36), list = s.gw.sb, r = list[gardenHash(today + fk) % list.length];
      if (r && gardenPlant(r[0])) put(today + '.f' + fk, { p: r[0], from: 'f:' + fk, n: GROW_SWAP_NOTE_IDS.includes(r[1]) ? r[1] : 'well', my: r[2] ? 1 : 0 });
    }
  } catch (e) { /* no friends' copies to hand */ }
  // keep the record small: gone packets over a fortnight old are forgotten
  for (const r of _gwsRows(W)) if (r.gone && r.gone < _gdAddDays(today, -14)) delete W['gw.sb.' + r.key];
  return { moments: [] };
}

/* ---------- a swap ---------- */
function _gwsToday(g, today) { let n = 0; for (const k in g.led) if (k.startsWith('gw.' + today + '.swap.')) n++; return n; }
function gardenGrowSwap(give, key, note) {
  const m = gardenHere(), giveDef = gardenPlant(give);
  if (!giveDef) return _gdNo('Pick a packet of yours to leave');
  if (gardenHas('seed:' + give) < 1) return _gdNo(`No ${giveDef.name.toLowerCase()} seed left to leave`);
  if (!GROW_SWAP_NOTE_IDS.includes(note)) note = 'well';
  if (m.visit) {
    if (!m.visit.live) return _gdNo(`Come when ${_gwfFirst(m)} is in their garden, and you can swap at their box.`);
    if (!(m.visit.snap && m.visit.snap.gw && (m.visit.snap.gw.v || 1) >= 2)) return _gdNo(`${_gwfFirst(m)}’s Freeflo has no swap box yet: once it is updated, you can swap there.`);
    const snap = m.visit.snap, rows = snap && snap.gw && Array.isArray(snap.gw.sb) ? snap.gw.sb : [];
    const r = rows[Number(key)] || null; if (!r) return _gdNo('That packet has gone');
    if (_gwsToday(_gdG(), _gdToday()) >= GROW_SWAP.perDay) return _gdNo('Three swaps a day: the box needs time to fill up again');
    return _gdvDo('swap', { p: give, item: r[0], u: note, r: r[2] ? 1 : 0 }, 'seed:' + give);
  }
  const g = _gdG(), W = g.wd, today = m.today, row = W['gw.sb.' + key];
  if (!row || row.gone || row.from === 'me') return _gdNo('That packet has gone');
  if (_gwsToday(g, today) >= GROW_SWAP.perDay) return _gdNo('Three swaps a day: the box needs time to fill up again tomorrow');
  const mineKey = today + '.me.' + (gardenHash(key + give) % 46656).toString(36), lk = 'gw.' + today + '.swap.' + key, n = (Number(W['gw.sbn']) || 0) + 1;
  const mark = _gdMark([['wd', 'gw.sb.' + key], ['wd', 'gw.sb.' + mineKey], ['wd', 'gw.sbn'], ['led', lk]]);
  W['gw.sb.' + key] = Object.assign({}, row, { gone: today, by: 'me' });
  W['gw.sb.' + mineKey] = { p: give, from: 'me', n: note, d: today };
  W['gw.sbn'] = n;
  const item = _gwsItem(row);
  g.led[lk] = { d: today, k: 'gw', i: { ['seed:' + give]: -1, [item]: 1 }, x: _gwcXp(g, today, GROW_SWAP.xp.swap), n: 1 };
  try { if (typeof gartPlayerAct === 'function') gartPlayerAct('pick', 700); } catch (e) { /* a pose */ }
  const story = n % GROW_SWAP.storyEvery === 0 && n / GROW_SWAP.storyEvery <= GROW_SWAP_STORY.length;
  const msg = `Swapped. You left ${giveDef.name.toLowerCase()} seed with your note, and took ${row.my ? 'a packet with no name on it' : _gwsName(row).toLowerCase() + ' seed'}.${story ? ' There is a folded note in the box.' : ''}`;
  const r = _gdDone(msg, 'a swap', mark, { icon: 'repeat', quiet: true });
  _ggsw.lastUndo = typeof _gd !== 'undefined' ? _gd.undo[_gd.undo.length - 1] : null;
  return r;
}
/** The minder's notes that lie in the box, not yet read: one for every ten swaps. */
function _gwsStoryWaiting(W) { const n = Math.floor((Number(W['gw.sbn']) || 0) / GROW_SWAP.storyEvery), read = Number(W['gw.sbr']) || 0; return n > read && read < GROW_SWAP_STORY.length ? read : -1; }

/* ---------- the panel ---------- */
function gardenGrowSwapOpen() {
  if (typeof openDialog !== 'function') return false;
  const m = gardenHere();
  if (typeof _gw !== 'undefined') { try { _gw.keys.clear(); _gw.path = []; } catch (e) { /* the walker */ } }
  try { gardenBubbleClose(); } catch (e) { /* none */ }
  try { if (typeof gardenSfx === 'function') gardenSfx('open'); } catch (e) { /* quiet */ }
  if (!m.visit) { try { if (_gwsRefill(m)) _gdSaveQuiet(); } catch (e) { /* the tick will do it */ } }   // (today's new packets, if the tick has not put them in yet)
  _ggsw.give = ''; _ggsw.take = ''; _ggsw.lastUndo = null;
  openDialog({
    title: m.visit ? `${_gwfFirst(m)}’s seed swap box` : 'The seed swap box', size: 'lg', className: 'gd-popup gd-popup-swap', keepOnOutside: false,
    body(el) { el.classList.add('gd-body', 'gd-popup-body', 'gw-swap'); _ggsw.open = el; _gwsPaint(); },
    onClose() { _ggsw.open = null; try { if (typeof gardenSfx === 'function') gardenSfx('close'); } catch (e) { /* quiet */ } if (typeof _gdp !== 'undefined' && _gdp.root && _gdp.root.isConnected) { const box = _gdp.root.querySelector('.gd-stagebox'); if (box) box.focus({ preventScroll: true }); } },
  });
  return true;
}
function _gwsEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _gwsSeedArt(id, px, myst) { if (myst) return _gwsMystSvg(px); try { return gardenIconSvg(id, { kind: 'seed', px }); } catch (e) { return ''; } }
function _gwsPaint() {
  const el = _ggsw.open; if (!el) return;   // (the first paint comes before the dialog puts its body on the page)
  const m = gardenHere(), g = _gdG(), W = g.wd, visit = !!m.visit;
  el.textContent = '';
  const left = GROW_SWAP.perDay - _gwsToday(g, m.today);
  const head = el.appendChild(_gwsEl('div', 'gw-swap-head'));
  head.appendChild(_gwsEl('p', 'gj-hand', visit ? `Leave a packet of yours, take one ${_gwfFirst(m)} left. No coins.` : 'Leave a packet, take a packet. No coins, just seeds and a note.'));
  head.appendChild(_gwsEl('span', 'gw-swap-left' + (left <= 0 ? ' is-none' : ''), left > 0 ? `${left} swap${left === 1 ? '' : 's'} left today` : 'No more swaps today. New packets come tomorrow.'));
  // the minder's note, when one lies in the box
  const si = visit ? -1 : _gwsStoryWaiting(W), minder = _gwsMinder();
  if (si >= 0) {
    const n = el.appendChild(_gwsEl('button', 'gw-swap-story')); n.type = 'button';
    n.innerHTML = `<span class="gw-swap-fold" aria-hidden="true"></span><span><b>A folded note</b><small>in ${esc(minder ? minder.name + '’s' : 'a neat')} hand</small></span>`;
    n.onclick = () => { W['gw.sbr'] = si + 1; _gdSaveQuiet(); n.replaceWith(Object.assign(_gwsEl('blockquote', 'gw-swap-note gj-hand', GROW_SWAP_STORY[si]), {})); };
  }
  // the packets in the box
  const shown = visit ? (m.visit.snap && m.visit.snap.gw && Array.isArray(m.visit.snap.gw.sb) ? m.visit.snap.gw.sb.map((r, i) => ({ key: String(i), p: r[0], n: r[1], my: r[2], from: 'f:friend' })).filter(r => gardenPlant(r.p)) : []) : gardenGrowSwapShown(W);
  const grid = el.appendChild(_gwsEl('div', 'gw-swap-grid')); grid.setAttribute('role', 'listbox'); grid.setAttribute('aria-label', 'Packets in the box');
  if (!shown.length) grid.appendChild(_gwsEl('p', 'gj-hand gw-swap-empty', visit ? `${_gwfFirst(m)} has not left any packets yet.` : 'The box is empty today. Look again tomorrow.'));
  for (const r of shown) {
    const F = visit ? { who: _gwfFirst(m), note: gardenGrowSwapNote(r.n).text } : _gwsFrom(r);
    const c = grid.appendChild(_gwsEl('button', 'gw-packet' + (_ggsw.take === r.key ? ' is-on' : '') + (r.my ? ' is-mystery' : ''))); c.type = 'button'; c.setAttribute('role', 'option'); c.setAttribute('aria-selected', String(_ggsw.take === r.key));
    c.innerHTML = `<span class="gw-packet-art">${_gwsSeedArt(r.p, 46, r.my)}</span><b>${esc(_gwsName(r))}</b><span class="gw-packet-note gj-hand">“${esc(F.note)}”${F.sign ? ` <i>${esc(F.sign)}</i>` : ''}</span><small>${r.my ? 'Smells of summer.' : ''}${r.my ? ' ' : ''}from ${esc(F.who)}</small>`;
    c.onclick = () => { _ggsw.take = _ggsw.take === r.key ? '' : r.key; _gwsPaint(); };
  }
  // your own seeds: what to leave
  const yours = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && k.startsWith('seed:') && gardenPlant(k.slice(5)) && !gardenPlant(k.slice(5)).special).sort((a, b) => b[1] - a[1]).slice(0, 18);
  el.appendChild(_gwsEl('h4', 'gw-swap-sub', 'Leave one of yours'));
  const mine = el.appendChild(_gwsEl('div', 'gw-swap-mine'));
  if (!yours.length) mine.appendChild(_gwsEl('p', 'muted', 'You have no seed packets just now. The shop has them, and so does work: a free packet for every 50 minutes of it.'));
  for (const [k, n] of yours) {
    const id = k.slice(5), def = gardenPlant(id), b = mine.appendChild(_gwsEl('button', 'gw-seedchip' + (_ggsw.give === id ? ' is-on' : ''))); b.type = 'button'; b.setAttribute('aria-pressed', String(_ggsw.give === id));
    b.innerHTML = `${_gwsSeedArt(id, 26)}<span>${esc(def.name)}</span><small>${Math.floor(n)}</small>`;
    b.onclick = () => { _ggsw.give = _ggsw.give === id ? '' : id; _gwsPaint(); };
  }
  // the note you tie to it
  el.appendChild(_gwsEl('h4', 'gw-swap-sub', 'Tie on a note'));
  const notes = el.appendChild(_gwsEl('div', 'gw-swap-notes'));
  for (const N of GROW_SWAP_NOTES) { const b = notes.appendChild(_gwsEl('button', 'gw-notechip gj-hand' + (_ggsw.note === N.id ? ' is-on' : ''), N.text)); b.type = 'button'; b.setAttribute('aria-pressed', String(_ggsw.note === N.id)); b.onclick = () => { _ggsw.note = N.id; _gwsPaint(); }; }
  // swap, and undo while you are still at the box
  const foot = el.appendChild(_gwsEl('div', 'gw-swap-foot'));
  const take = shown.find(r => r.key === _ggsw.take), give = _ggsw.give && gardenPlant(_ggsw.give);
  const go = foot.appendChild(_gwsEl('button', 'btn btn-primary', take && give ? `Leave ${give.name.toLowerCase()}, take ${take.my ? 'the mystery packet' : _gwsName(take).toLowerCase()}` : 'Pick a packet to take and one of yours to leave'));
  go.type = 'button'; go.disabled = !(take && give) || left <= 0;
  go.onclick = () => {
    const r = gardenGrowSwap(_ggsw.give, _ggsw.take, _ggsw.note);
    if (r && r.ok) { gardenMessage(r.msg || 'Swapped.', { ambient: true, source: 'gw-swap', icon: 'repeat' }); _ggsw.give = ''; _ggsw.take = ''; }
    else if (r && r.msg) gardenMessage(r.msg.replace(/\.?$/, '.'), { ambient: true, source: 'gw-swap', icon: 'repeat' });
    _gwsPaint();
  };
  if (!visit && _ggsw.lastUndo && typeof _gd !== 'undefined' && _gd.undo[_gd.undo.length - 1] === _ggsw.lastUndo) {
    const u = foot.appendChild(_gwsEl('button', 'btn btn-ghost', 'Undo that swap')); u.type = 'button';
    u.onclick = () => { if (gardenUndo()) { _ggsw.lastUndo = null; gardenMessage('Undone: your packet is back in your pockets.', { ambient: true, source: 'gw-swap', icon: 'undo-2' }); } _gwsPaint(); };
  }
  if (!visit) {
    const mineNow = _gwsMine(W).slice(0, 6);
    if (mineNow.length) { const l = el.appendChild(_gwsEl('p', 'muted gw-swap-yours')); l.textContent = 'Yours in the box for your friends: ' + mineNow.map(r => String(gardenPlant(r.p).name).toLowerCase()).join(', ') + '. They find them in their own boxes tomorrow.'; }
  }
}

/* ---------- where a swap box stands: any thing of its kind (a layout's, or yours) ---------- */
function _gwsBoxes(m) {
  const out = [];
  for (const d of m.decor || []) if (d.def.effect && d.def.effect.kind === 'swap') out.push({ id: 'd:' + d.uid, x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1) });
  try { for (const t of typeof gardenAffordThings === 'function' ? gardenAffordThings() : []) if (t && t.kind === 'swap-box' && t.src === 'thing') out.push({ id: 't:' + t.id, x: t.x, y: t.y }); } catch (e) { /* none */ }
  return out;
}
function _gwsActRows(px, py) {
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  if (!m || (m.visit && !m.visit.live)) return [];
  const out = [];
  for (const b of _gwsBoxes(m)) {
    if (Math.hypot(b.x - px, (b.y + 0.2 - py) * 1.3) > 1.55) continue;
    out.push({ key: 'gw:swap:' + b.id, src: 'gw:swap:' + b.id, act: 'gw', words: m.visit ? `${_gwfFirst(m)}’s seed swap box` : 'The seed swap box', x: b.x, y: b.y, pri: 0.8, run: () => { gardenGrowSwapOpen(); return true; } });
  }
  return out;
}
function gardenGrowSwapFacts() { const W = _gdG().wd; return { gwSwaps: Number(W['gw.sbn']) || 0 }; }
/** What you left in your box, for your friends' boxes (the snapshot's gw.sb: [plant, note, mystery]). */
function gardenGrowSwapWire() { try { return _gwsMine(_gdG().wd).slice(0, 6).map(r => [r.p, GROW_SWAP_NOTE_IDS.includes(r.n) ? r.n : 'well', 0]); } catch (e) { return []; } }

/* ---------- mystery seeds ---------- */
function _gwsMystSvg(px) {
  return `<svg class="gd-ico gw-myst-ico" viewBox="-20 -26 40 30" width="${px || 34}" height="${px || 34}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="2.6" rx="13" ry="2.4" fill="#3a2a18" opacity=".2"/><path d="M-12 -22H12L13 1H-13Z" fill="#e8d9b4"/><path d="M-12 -22H-6L-7 1H-13Z" fill="#f4ead0" opacity=".9"/><path d="M-12 -22L0 -16L12 -22" fill="none" stroke="#b49a6a" stroke-width="1.2"/><path d="M-4.4 -10.6Q-4.4 -14 0 -14Q4.4 -14 4.4 -10.8Q4.4 -8.4 1 -7.4V-5.4" fill="none" stroke="#8a5a34" stroke-width="2" stroke-linecap="round"/><circle cx="1" cy="-2.2" r="1.3" fill="#8a5a34"/><path d="M8 -4l1.4 1.4M9.6 -7.2l1.8 .2" stroke="#d8a040" stroke-width="1" stroke-linecap="round" opacity=".8"/></svg>`;
}
function gardenGrowMystName(item) { return /^myst:/.test(String(item || '')) ? 'Mystery seed packet' : ''; }
/** A mystery packet that would grow on this spot (the spot's bubble). */
function _gwsSpotItems(cell, m) {
  if (!cell || m.visit) return [];
  const out = [];
  for (const [k, n] of Object.entries(m.wallet.items || {})) {
    if (!(n >= 1) || !k.startsWith('myst:')) continue;
    const def = gardenPlant(k.slice(5)); if (!def || _gdPlaceOk(m, def, cell.x, cell.y, 'plant')) continue;
    out.push({ svg: _gwsMystSvg(34), n: Math.floor(n), label: 'Plant the mystery seed here: who knows what it is', run: (b) => { const r = gardenGrowPlantMyst(k, cell.x, cell.y); if (r && !r.ok && typeof gameDenyOf === 'function') gameDenyOf(r, b); } });
    if (out.length >= 1) break;
  }
  return out;
}
function gardenGrowPlantMyst(item, x, y) {
  if (typeof gardenVisitOn === 'function' && gardenVisitOn()) return _gdNo('Plant mystery seeds at home');
  const id = String(item || '').replace(/^myst:/, ''), def = gardenPlant(id); if (!def) return _gdNo('Those seeds will not take');
  const key = 'myst:' + id; if (gardenHas(key) < 1) return _gdNo('No mystery seed of that left');
  const m = gardenModel(), why = _gdPlaceOk(m, def, x, y, 'plant'); if (why) return _gdNo(why);
  const g = _gdG(), uid = _gdUid('p'), day = m.today, lk = 'p.' + day + '.' + uid, mark = _gdMark([['plants', uid], ['led', lk]]);
  g.plants[uid] = { p: id, x, y, t: m.now, w: m.now, v: gardenHash(uid) % Math.max(1, ((def.look && def.look.v) || []).length || 1), mq: 1 };
  g.led[lk] = { d: day, k: 'p', i: { [key]: -1 }, x: 2, n: 1 };
  _gdEmit('plant', { id, x, y });
  return _gdDone('Planted a mystery seed. Water it, and see', 'planting a mystery seed', mark, { icon: 'sprout' });
}
/** (from the tick) a mystery seedling in bloom: the reveal, once. */
function gardenGrowMystTick(m) {
  const g = _gdG(), moments = []; let changed = false;
  for (const p of m.plants) {
    const rec = g.plants[p.uid]; if (!rec || rec.mq !== 1 || p.stage < 4) continue;
    g.plants[p.uid] = Object.assign({}, rec, { mq: 2 }); changed = true;
    if (!g.disc[p.def.id]) g.disc[p.def.id] = m.today;
    g.led['gw.' + m.today + '.myst.' + p.uid] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_SWAP.xp.myst), n: 1 };
    moments.push({ kind: 'grow', icon: 'sparkles', id: p.def.id, text: `The mystery seedling has flowered. It’s ${_gdA(String(p.def.name).toLowerCase())}!` });
  }
  return changed ? { moments } : null;
}
