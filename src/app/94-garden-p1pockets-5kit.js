/* ============================================================
   PHASE 1, THE SMALL DELIGHTS' KIT: what the doorstep, the pebble tumbler, the chimes from found things, letters and the work bed share
   (94-garden-p1pockets-6door.js, -7tumble.js, -7chime.js, -8letter.js, -8workbed.js). Everything here is called at run time only.

     p1KindThings(kind)            placed things of a KIND (yours, or on a visit your friend's), at most every 2.5 s: decorations and layout
                                   things alike, each with its top-left cell (cx, cy), which is how a friend's page finds the same one
     p1Spr(key, spec, sig)         a live part in the world, kept by key and drawn again only when its signature changes; p1SprKeep(prefix,
                                   keep) takes away the ones no longer wanted
     p1Once(key, gift)             a reward once ever (a mark in g.wd that the ledger's 40-day fold never touches, and the ledger line)
     p1Move(items, label)          things into or out of your pockets, as one ledger line with Undo
     p1PocketList(test)            what is in your pockets that passes test(item): [{ item, n, name, svg }] (kept-on-show finds count once)
     p1Choose(o)                   a choice in the talk strip at the foot of the stage: picture buttons of what you could use, never a pop-up
     p1Act(act, spot, then, at)    walk up, do a move from the act table (crouch to pick up), and then() part way through it
     p1Theirs()                    on a visit, your friend's `p1` (their snapshot, cleaned); else null
   ============================================================ */
const _p1s = { kinds: new Map(), kindsKey: '', spr: new Map(), tok: 0 };

function _p1sWho() { try { const m = gardenHere(); return m && m.visit ? 'v:' + String(m.visit.fid || '') : 'me'; } catch (e) { return 'me'; } }
/** Placed things of a kind, the same list every feature reads: [{ id, kind, x, y (the foot's middle, cells), w, h, src, decor, cx, cy }]. */
function p1KindThings(kind) {
  const now = performance.now(), who = _p1sWho();
  if (who !== _p1s.kindsKey) { _p1s.kinds.clear(); _p1s.kindsKey = who; }
  const c = _p1s.kinds.get(kind);
  if (c && now - c.at < 2500) return c.list;
  let list = []; try { list = (typeof gardenAffordThings === 'function' ? gardenAffordThings() : []).filter(t => t && t.kind === kind); } catch (e) { list = []; }
  const out = list.map(t => Object.assign({}, t, { cx: Math.floor(t.x - (t.w || 1) / 2 + 1e-6), cy: Math.floor(t.y - (t.h || 1) + 1e-6) }));
  _p1s.kinds.set(kind, { at: now, list: out });
  return out;
}
function p1KindsAgain() { _p1s.kinds.clear(); }
/** The nearest of a list within reach (a cell and a half, the way the prompts measure: depth counts a little more). */
function p1Nearest(list, px, py, reach) {
  let best = null, bd = Infinity;
  for (const t of list) { const d = Math.hypot(t.x - px, (t.y - py) * 1.3); if (d < bd && d <= (reach || 1.6)) { bd = d; best = t; } }
  return best;
}
/** The nearest of a list measured the way your hands' "Pick up" is (94-garden-zz-8build2-hands.js): from the point of its foot nearest
 *  you, so a thing's own use is offered wherever picking it up is, and (by its pri) comes first. Measured from its middle, a work bed
 *  answered "Pick up the work bed" from its side and its own use only on Tab. { t, x, y } (that point, for the row) or null. */
function p1NearestEdge(list, px, py, reach) {
  let best = null, bd = Infinity;
  for (const t of list) {
    const hw = (t.w || 1) / 2, fy = t.y - .2, d = Math.hypot(Math.max(0, Math.abs(t.x - px) - hw), (fy - py) * 1.3);
    if (d < bd && d <= Math.max(1.7, reach || 0)) { bd = d; best = { t, x: Math.max(t.x - hw + .3, Math.min(t.x + hw - .3, px)), y: fy }; }
  }
  return best;
}
/* ---------- live parts in the world ---------- */
/** spec.svg may be a function: it is only called when the drawing is new or its signature changed (nothing built a tick for nothing). */
function p1Spr(key, spec, sig) {
  let S = _p1s.spr.get(key);
  if (S && (typeof _gwSprites !== 'undefined' && !_gwSprites.has(S) || S.node && !S.node.isConnected)) { try { S.remove(); } catch (e) { /* gone */ } _p1s.spr.delete(key); S = null; }
  const art = () => typeof spec.svg === 'function' ? spec.svg() : spec.svg;
  if (!S) { S = wdSprite(Object.assign({ id: 'p1s-' + key, still: true, lift: 0 }, spec, { svg: art() })); S._p1sig = sig; _p1s.spr.set(key, S); return S; }
  const lift = spec.lift || 0, z = spec.z == null ? null : spec.z;
  if (S.x !== spec.x || S.y !== spec.y || S.lift !== lift || S.z !== z) { S.x = spec.x; S.y = spec.y; S.lift = lift; S.z = z; S.tf = null; S.zk = null; }
  if (S._p1sig !== sig) { S._p1sig = sig; wdArt(S, art()); }
  // back in view after the garden hid it (gart-off: display none on it and everything in it): its drawing is put in again, as the
  // game does for figures that come back into view (94-garden-zz-6move.js), or it could stay hidden (the chime's threads did)
  const off = !!S._off;
  if (S._p1off && !off && S.node) { try { S.node.innerHTML = S.svg || ''; } catch (e) { /* drawn at the next change */ } }
  S._p1off = off;
  if (spec.onClick) S.onClick = spec.onClick;
  return S;
}
function p1SprKeep(prefix, keep) { for (const [k, S] of _p1s.spr) if (k.startsWith(prefix) && !keep.has(k)) { try { S.remove(); } catch (e) { /* gone */ } _p1s.spr.delete(k); } }
function p1SprGet(key) { return _p1s.spr.get(key) || null; }
/* ---------- rewards and pockets ---------- */
/** A reward once ever: gift { c (coins), x (XP), i: { item: n } }. True when it was given now. */
function p1Once(key, gift) {
  if (!key || p1Get('once.' + key, '')) return false;
  const g = _gdG(), e = { d: _gdToday(), k: 'p1', n: 1 };
  if (gift && gift.c) e.c = gift.c; if (gift && gift.x) e.x = gift.x; if (gift && gift.i && Object.keys(gift.i).length) e.i = Object.assign({}, gift.i);
  g.led['p1o.' + key] = e; g.wd['p1.once.' + key] = _gdToday();
  _gdSaveQuiet();
  return true;
}
function p1Had(key) { return !!p1Get('once.' + key, ''); }
/** Things in (+n) or out (-n) of your pockets as one ledger line; label: the Undo's words. Returns the line's key. */
function p1Move(items, label, more) {
  const g = _gdG(), lk = 'p1.' + _gdToday() + '.' + _gdUid(''), wk = more && more.wd ? more.wd.map(k => ['wd', 'p1.' + k]) : [];
  const mark = label && typeof _gdMark === 'function' ? _gdMark([['led', lk]].concat(wk)) : null;
  if (more && typeof more.before === 'function') more.before();
  g.led[lk] = { d: _gdToday(), k: 'p1', i: Object.assign({}, items), n: 1 };
  if (mark && typeof _gdPushUndo === 'function') _gdPushUndo(label, mark);
  _gdSaveQuiet();
  try { if (typeof _gb2 !== 'undefined') { _gb2.wallet = null; _gb2.rev++; } } catch (e) { /* the pockets look again */ }
  return lk;
}
/** A chime hoop or a tumbler of yours put back into your pockets (gardenRemoveDecor's 'take') brings back what was in it: the finds
 *  threaded on it (a curio never left your pockets) and the river pebbles inside; a work bed's chosen flowers simply go. Moving a thing
 *  keeps its id, so nothing changes then. Only on the screen where it was put away (the host's, for a friend on a live visit), as one
 *  ledger line, so no other device gives the same things back; the putting away keeps its own Undo (the thing comes back empty). */
function p1PutAway(uid) {
  if (!uid || p1Visiting()) return;
  const g = _gdG(), W = g && g.wd; if (!W) return;
  const keys = ['ch.' + uid, 'tb.' + uid, 'bed.' + uid].filter(k => W['p1.' + k] !== undefined); if (!keys.length) return;
  const back = {}, ch = W['p1.ch.' + uid], tb = W['p1.tb.' + uid];
  if (Array.isArray(ch)) for (const it of ch) if (typeof it === 'string' && it.indexOf(':') > 0 && !/^cur:/.test(it)) back[it] = (back[it] || 0) + 1;
  if (tb && typeof tb === 'object' && !tb.o && Number.isInteger(tb.n) && tb.n > 0) back['pb:river'] = (back['pb:river'] || 0) + Math.min(P1_TB_MAX_BACK, tb.n);
  const drop = () => { for (const k of keys) delete W['p1.' + k]; };
  if (Object.keys(back).length) { p1Move(back, '', { before: drop }); p1Say(Array.isArray(ch) && ch.length ? 'What you threaded on it is back in your pockets too.' : 'The pebbles inside are back in your pockets too.', { icon: 'package' }); }
  else { drop(); _gdSaveQuiet(); }
  p1KindsAgain();
}
const P1_TB_MAX_BACK = 6;   // (a tumbler holds six)
document.addEventListener('opendash:garden', (e) => { try { const d = e && e.detail; if (d && d.kind === 'take' && d.uid) p1PutAway(String(d.uid)); } catch (err) { if (typeof _p1Err === 'function') _p1Err('put away', err); } });
function p1Has(item) { try { return typeof gardenHas === 'function' ? gardenHas(item) : 0; } catch (e) { return 0; } }
/** What is in your pockets that passes test(item, kind, id): newest kinds first is not known, so by name. */
function p1PocketList(test, max) {
  let items = {}; try { items = (gardenWallet() || {}).items || {}; } catch (e) { items = {}; }
  let kept = {}; try { kept = typeof gardenB2Kept === 'function' ? gardenB2Kept() || {} : {}; } catch (e) { kept = {}; }
  const out = [];
  for (const [item, n0] of Object.entries(items)) {
    const n = Math.floor(Number(n0) || 0) - (kept[item] || 0); if (n < 1) continue;
    const i = item.indexOf(':'), kind = i < 0 ? item : item.slice(0, i), id = i < 0 ? '' : item.slice(i + 1);
    if (!test(item, kind, id)) continue;
    out.push({ item, n, kind, id, name: typeof gardenB2Name === 'function' ? gardenB2Name(item) : item });
  }
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out.slice(0, max || 24);
}
function p1ItemSvg(item, px) { try { return typeof gardenB2Svg === 'function' ? gardenB2Svg(item, px || 30) : ''; } catch (e) { return ''; } }
/** 'a cockle shell', 'an agate', 'some sea glass' */
function p1ItemA(item) {
  const n = String(typeof gardenB2Name === 'function' ? gardenB2Name(item) : 'something'), low = n.charAt(0).toLowerCase() + n.slice(1);
  if (/^(some|a|an|the) /i.test(low) || /glass$|seeds$|weed$/.test(low)) return /glass$/.test(low) ? 'some ' + low : low;
  return (/^[aeiou]/i.test(low) ? 'an ' : 'a ') + low;
}
/** 'two good stones', 'a jar of honey', '3 × cockle shell': words for n of a thing in an envelope or on a step. */
function p1ItemWords(it, n) {
  n = n || 1;
  try { if (/^(mat|seed|decor):/.test(it) && typeof _hsItemWords === 'function') return _hsItemWords(it, n); } catch (e) { /* below */ }
  const own = { fertiliser: ['a bag of compost', 'bags of compost'], honey: ['a jar of honey', 'jars of honey'], flour: ['a bag of flour', 'bags of flour'], egg: ['an egg', 'eggs'] }[it];
  if (own) return n > 1 ? n + ' ' + own[1] : own[0];
  const nm = typeof gardenB2Name === 'function' ? gardenB2Name(it) : 'something'; return n > 1 ? `${n} × ${nm.toLowerCase()}` : p1ItemA(it);
}
/* ---------- a choice in the talk strip ---------- */
/** o: { name, art (svg in the talk's 48 by 60 frame), line, list [{ item, n, name }], verb ('Thread'), pick(it, T, button, row), actions, at, bye } */
function p1Choose(o) {
  if (typeof wdTalk !== 'function') return null;
  const T = wdTalk({ name: o.name || '', art: o.art || '', lines: [o.line || ''], actions: o.actions || [], at: o.at || null, bye: o.bye || 'Never mind', onClose: o.onClose });
  if (!T || !T.el) return null;
  const go = T.el.querySelector('.wd-talk-go'); if (!go) return T;
  const row = document.createElement('div'); row.className = 'wd-give p1-give';
  for (const it of o.list || []) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wd-give-b p1-give-b';
    b.title = it.name + (it.n > 1 ? ' (' + it.n + ')' : ''); b.setAttribute('aria-label', (o.verb || 'Choose') + ' ' + it.name);
    b.innerHTML = (it.svg || p1ItemSvg(it.item, 30)) + (it.n > 1 ? `<span class="p1-give-n" aria-hidden="true">${Math.min(99, it.n)}</span>` : '');
    b.onclick = () => { try { o.pick(it, T, b, row); } catch (e) { _p1Err('choose', e); } };
    row.appendChild(b);
  }
  if ((o.list || []).length) go.parentNode.insertBefore(row, go);
  T.p1row = row;
  return T;
}
/* ---------- walking up and crouching ---------- */
function p1Act(act, spot, then0, at) {
  const tok = ++_p1s.tok, pseudo = { key: spot.key, act, name: spot.name || '', x: spot.x, y: spot.y, stand: spot.stand || null, noProp: true, tideTok: 'p1' + tok };
  // (a move's first-time words belong to its own thing: the scoop's are about the tide, so picking up a pebble or a parcel does not
  // spend them; they wait for the first real tide find)
  let g = null; try { g = _gdG(); } catch (e) { g = null; }
  const dk = 'act.' + act, had = !!(g && g.disc && g.disc[dk]), mark = 'p1-' + tok;
  if (g && g.disc && !had) g.disc[dk] = mark;
  const unmark = () => { if (g && g.disc && g.disc[dk] === mark) delete g.disc[dk]; };
  setTimeout(unmark, 20000);
  const then = () => { unmark(); then0(); };
  let ok = false; try { ok = typeof gartActRun === 'function' && gartActRun(act, pseudo); } catch (e) { ok = false; }
  if (!ok) { try { then(); } catch (e) { _p1Err('act ' + act, e); } return true; }
  const row = typeof GARDEN_ACTS !== 'undefined' ? GARDEN_ACTS[act] : null, ms = ((typeof _gaMotion === 'function' && !_gaMotion()) ? 600 : (row && row.ms) || 900) * (at == null ? .6 : at), t0 = performance.now();
  const poll = () => {
    const cur = typeof _ga !== 'undefined' ? _ga.cur : null;
    if (!(cur && cur.spot && cur.spot.tideTok === 'p1' + tok) || performance.now() - t0 > 20000) return;
    if (cur.doing && performance.now() - cur.t0 >= ms) { try { then(); } catch (e) { _p1Err('act ' + act, e); } return; }
    setTimeout(poll, 90);
  };
  setTimeout(poll, 60);
  return true;
}
/* ---------- a friend's garden ---------- */
function p1Theirs() {
  if (!p1Visiting()) return null;
  try { const m = gardenHere(), s = m && m.visit && m.visit.snap; return s && s.p1 && typeof gardenP1Clean === 'function' ? gardenP1Clean(s.p1) : null; } catch (e) { return null; }
}
function p1TheirFid() { try { const m = gardenHere(); return m && m.visit ? String(m.visit.fid || '') : ''; } catch (e) { return ''; } }
/** Live in a friend's garden (playing together): what you do there reaches their page now. */
function p1Live() { try { return typeof _glvLive === 'function' && !!_glvLive(); } catch (e) { return false; } }
/** The vale's real wind now, in km/h (the weather's own reading; mph turned into km/h), or 0 when nothing is known. */
function p1WindKmh() {
  try { const w = typeof _gdWeather === 'function' ? _gdWeather() : null, v = Number(w && w.current && w.current.wind) || 0; return w && w.units && /mph/i.test(String(w.units.wind || '')) ? v * 1.609 : v; } catch (e) { return 0; }
}
/** A little sound through the garden's own sound (Effects volume; never the music). */
function p1Tone(notes, o) { try { if (typeof gpTone === 'function') gpTone(notes, Object.assign({ len: .18, gap: .1, vol: .05 }, o || {})); } catch (e) { /* no sound */ } }
/** World px to cells and back (the foot of a sprite sits at its x, y in cells; lift is px up). */
function p1Cell(px, py) { const W = GARDEN_WORLD; return { x: px / W.cellW, y: (py - W.sky) / W.cellH }; }
/** A small contact shadow, a worn patch and a few blades round a foot (world px), so nothing placed floats on the grass. */
function p1Foot(rx, o) {
  const ry = Math.max(1.4, rx * .28), tufts = o && o.tufts === false ? '' : `<path d="M${(-rx * .9).toFixed(1)} .6q-.6 -2.6 .8 -4M${(-rx * .8).toFixed(1)} .8q.6 -2 1.6 -2.8M${(rx * .85).toFixed(1)} .6q.4 -2.4 -.6 -3.6M${(rx * .95).toFixed(1)} .9q-.8 -1.8 -1.8 -2.4" stroke="#5e7e3a" stroke-width=".8" fill="none" opacity=".8"/>`;
  return `<ellipse cx=".8" cy=".9" rx="${(rx * 1.08).toFixed(1)}" ry="${(ry * 1.15).toFixed(1)}" fill="#3a2e1c" opacity=".14"/><ellipse cx=".6" cy=".5" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#1e1a12" opacity=".3"/>` + tufts;
}
