/* ============================================================
   GROW SOMETHING NEW, the larder (FUN-ROADMAP Phase 5, G3 "The larder and the long table"). What you grow keeps: two plums and a
   jar of honey make plum jam, three jars that set overnight on a larder shelf under cloth caps; six apples in a cask turn over the
   weeks into a named vintage; herbs hung on the drying rack make teas with tiny boosts. Jars are the villagers' favourite present,
   and a jar you post to a friend stands on their shelf with your name on the label.
     gardenGrowPotSides(el, paint)   (H30b) the cooking pot gains two sides: Preserve and Tea (true: one of them is drawn)
     gardenGrowShelfOpen(d)          a shelf's panel: the jars on it (take one), the jars in your bag (put one on it)
     gardenGrowCaskFill(d) / Draw    six apples or pears in; three jars out, at whatever the card says now
     gardenGrowRackHang(d, herb)     hang herbs to dry; gardenGrowRackTake(d, n) the dried bunch
     gardenGrowTeaDrink(item)        a cup: its small effect (light feet, your pet curls up, a warmer talk, quicker flowers)
     gardenGrowJarSvg3(id, px)       a jar's picture (pockets, panels, the market, parcels)
     gardenGrowLarderTick(m)         jars set, a shelf picked up sends its jars home, the first vintage, the rose tea's quicker flowers
   Rule 17: a shelf, a cask, a rack is any decoration whose grow row (GROW_SHELVES, the cask effect, GROW_RACKS) says so; jar spots
   are points on the painter's own foot. Saved: wd 'gw.js.<shelf>.<n>' { j, m, s, by?, nm? } (a jar on show: out of the bag),
   wd 'gw.ck.<cask>' { t, f, y, s }, wd 'gw.dr.<rack>.<n>' { h, at }, wd 'gw.tea' { k, until, at, used? }, wd 'gw.pk.<kind>' (made
   first), wd 'gw.vn' (vintages drawn), ledger lines 'gw.<day>.*'. A friend key (by) never leaves this device.
   ============================================================ */
const _gwl = { side: 'cook', shelf: null, open: null, made: null, lastUndo: null, doneAt: {} };
/* ---------- the two sides are one pot as well (4.2) ----------
   Rows: cook.p<slot>.<n> put in to preserve, cook.t<slot>.<n> put in for tea (v: the thing); cook.m what was made of it: '<p or t>.<what>.<who was there>'. Everybody who was there gets a full share and one more. */
function _gwlIn(side) { const me = gpbMe(), at = new Set(gpbWho('cook').concat(me)), ok = side === 'p' ? (x) => _gwlTagOf(x).size : (x) => _gwlDryTag(x), L = []; for (const [k, r] of gpbRows('cook.' + side)) { const w = Number(k[0]); if (at.has(w) && ok(r.v)) L.push({ w, k, n: r.n, item: r.v }); } return L.sort((a, b) => a.n - b.n || a.w - b.w || (a.k < b.k ? -1 : 1)).slice(0, side === 'p' ? 4 : 3); }
const _gwlOwn = (side) => gpbRows('cook.' + side + gpbMe() + '.');
function _gwlPut(side, item) { const own = _gwlOwn(side).map(([k]) => Number(k)); let n = 0; while (own.includes(n)) n++; gpbSet(`cook.${side}${gpbMe()}.${n}`, gpbDs(), item); gpbAct('scoop', .8); }
function _gwlEmpty(side) { for (const s of side ? [side] : ['p', 't']) for (const [k] of _gwlOwn(s)) gpbDel(`cook.${s}${gpbMe()}.${k}`); }
/** Make it: alone at once; with friends at the pot everybody's page is told, and each takes its own things out of its own bag. */
function _gwlMake(side, what, items) {
  const who = gpbWho('cook'); if (who.length) { gpbSet('cook.m', 1 + Math.floor(Math.random() * 999998), [side, what, [gpbMe(), ...who].sort((a, b) => a - b).join('')].join('.'), 20); return null; }
  const r = side === 'p' ? gardenGrowPreserve(items) : gardenGrowTeaBrew(items); if (r && r.ok) _gwlEmpty(side); return r;
}
/** (from the pot's rows, 94-garden-play-3cook.js) something was made by more than one. */
function gardenGrowPotMade(row) {
  const q = row && /^([pt])\.([a-z0-9_-]+)\.(\d+)$/.exec(row.v), me = gpbMe(); if (!q || performance.now() - (_gwl.doneAt[q[1]] || -1e9) < 2500) return; const who = [...q[3]].map(Number); if (!who.includes(me)) return; _gwl.doneAt[q[1]] = performance.now();
  const items = _gwlOwn(q[1]).map(([, r]) => r.v), names = who.filter(w => w !== me).map(gpbName).join(' and '); let r = null;
  if (q[1] === 'p') { const K = GROW_PRESERVES.kinds.find(k => q[2].startsWith(k.id + '-')); if (K) r = gardenGrowPreserve(items, { kind: K.id, def: K, main: q[2].slice(K.id.length + 1), id: q[2], jars: K.jars + 1 }, names); }
  else r = gardenGrowTeaBrew(items, q[2].split('_').filter(h => gardenPlant(h)), names);
  _gwlEmpty(q[1]); if (!r || !r.ok) return; gpWin('deed-larder', { good: 1, with: who, round: 'pot' + row.n }); if (q[1] === 't' || !_gpb.at.has('cook')) gardenMessage(r.msg, { ambient: true, source: 'gw-pot', icon: q[1] === 't' ? 'coffee' : 'archive' });
}
/** The places in the pot, with what is in them: your own may come out again, a friend's has their colour. */
function _gwlSlots(pot, side, n, L) {
  const slots = pot.appendChild(gpEl('div', 'gp-slots')), me = gpbMe();
  for (let i = 0; i < n; i++) {
    const q = L[i], s = slots.appendChild(gpEl('button', 'gp-slotb' + (q ? ' is-full' : '') + (q && q.w !== me ? ' is-theirs' : ''))); s.type = 'button'; if (!q) { s.disabled = true; continue; }
    const tip = q.w === me ? 'Take it out' : gpbName(q.w) + ' put this in'; s.innerHTML = _gwlItemArt(q.item, 40); s.setAttribute('data-tip', tip); s.setAttribute('aria-label', `${_gwlItemName(q.item)}. ${tip}`); if (q.w === me) s.onclick = () => gpbDel(`cook.${side}${q.k}`); else s.disabled = true;
  }
}

/* ---------- what each thing is ---------- */
function gardenGrowShelfCap(def) { return def ? GROW_SHELVES[def.id] || 0 : 0; }
function gardenGrowIsCask(def) { return !!(def && def.effect && def.effect.kind === 'cask'); }
function gardenGrowRackCap(def) { return def ? GROW_RACKS[def.id] || 0 : 0; }
function _gwlFk(fid) { return gardenHash('gw|' + fid).toString(36); }

/* ---------- jars on shelves ---------- */
/** The jars on a shelf of yours: [{ n, j, m, s, by, nm, key }] by slot. */
function _gwlJarsOn(W, uid) {
  const out = [], pre = 'gw.js.' + uid + '.';
  for (const k of Object.keys(W)) {
    if (!k.startsWith(pre)) continue;
    const v = W[k], n = Number(k.slice(pre.length));
    if (!v || typeof v !== 'object' || !Number.isInteger(n) || !GROW_JAR_RE.test(String(v.j || ''))) continue;
    out.push(Object.assign({ n, key: k }, v));
  }
  return out.sort((a, b) => a.n - b.n);
}
/** Jars in the order they stand: by colour, light to dark within each family, so a shelf reads like a paint box. */
function gardenGrowJarOrder(jars) {
  const hueOf = (hex) => { const n = parseInt(String(hex || '#888888').slice(1), 16) || 0, r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 0.0001) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, l: (mx + mn) / 2, s: d }; };
  return jars.map(j => { const J = gardenGrowJar(j.j); const c = hueOf(J ? J.col : '#888888'); return { j, k: c.s < 0.12 ? 400 + c.l : c.h + (c.l * 0.01) }; }).sort((a, b) => a.k - b.k).map(x => x.j);
}
function _gwlSet(r, now) { return !(Number(r.s) > now); }
/** Every shelf of yours with its jars and its free spots. */
function gardenGrowShelves(m) {
  const W = _gdG().wd, out = [];
  for (const d of m.decor || []) { const cap = gardenGrowShelfCap(d.def); if (!cap) continue; const jars = _gwlJarsOn(W, d.uid); out.push({ d, cap, jars, free: cap - jars.length }); }
  return out;
}
/** Put jars on your shelves (as many as there is room for), the nearest shelf with room first. -> the number put up. */
function _gwlShelve(m, ids, o) {
  o = o || {};
  const W = _gdG().wd, shelves = gardenGrowShelves(m).filter(s => s.free > 0 && (!o.onlyUid || s.d.uid === o.onlyUid));
  if (o.near) shelves.sort((a, b) => Math.hypot(a.d.x - o.near.x, a.d.y - o.near.y) - Math.hypot(b.d.x - o.near.x, b.d.y - o.near.y));
  let put = 0;
  for (const id of ids) {
    const s = shelves.find(q => q.free > 0); if (!s) break;
    const used = new Set(s.jars.map(j => j.n)); let n = 0; while (used.has(n) && n < s.cap) n++;
    const key = 'gw.js.' + s.d.uid + '.' + n;
    if (o.mark) o.mark.push(...(_gdMark([['wd', key]])));
    W[key] = Object.assign({ j: id, m: m.now, s: o.setting ? m.now + GROW_PRESERVES.setH * _GD_H : 0 }, o.by ? { by: o.by } : {}, o.nm ? { nm: o.nm } : {});
    s.jars.push({ n, j: id }); s.free--; put++;
  }
  return put;
}

/* ---------- the pot's two new sides: Preserve and Tea ---------- */
const GWL_SIDES = Object.freeze([['cook', 'Cook', 'utensils'], ['preserve', 'Preserve', 'archive'], ['tea', 'Tea', 'coffee']]);
function gardenGrowPotSides(el, paint) {
  try {
    if (_gwl.potEl !== el) { _gwl.potEl = el; _gwl.made = null; }   // (the pot opened afresh: nothing left over from last time)
    const row = el.appendChild(gpEl('div', 'gw-potsides')); row.setAttribute('role', 'tablist'); row.setAttribute('aria-label', 'What to make at the pot');
    for (const [id, name, ic] of GWL_SIDES) {
      const b = row.appendChild(gpEl('button', 'gw-potside' + (_gwl.side === id ? ' is-on' : ''))); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(_gwl.side === id));
      b.innerHTML = `${typeof icon === 'function' ? icon(ic) : ''}<span>${esc(name)}</span>`;
      b.onclick = () => { if (_gwl.side === id) return; _gwl.side = id; _gwlEmpty(); _gwl.made = null; paint(); };
    }
    if (_gwl.side === 'preserve') { _gwlPreserveSide(el, paint); return true; }
    if (_gwl.side === 'tea') { _gwlTeaSide(el, paint); return true; }
  } catch (e) { console.error('[garden grow] pot', e); _gwl.side = 'cook'; }
  return false;
}
/** What an item can stand for on the Preserve side. */
function _gwlTagOf(item) {
  const s = String(item || ''), out = new Set();
  if (typeof gardenGrowHoneyItem === 'function' && gardenGrowHoneyItem(s)) { out.add('honey'); return out; }
  const c = /^crop:([a-z0-9-]+)$/.exec(s), p = c && gardenPlant(c[1]); if (!p) return out;
  if (['fruit', 'tree', 'exotic'].includes(p.cat) && p.yield) out.add('fruit');
  if (GROW_PRESERVES.chut.includes(p.id)) out.add('chut');
  if (GROW_PRESERVES.pick.includes(p.id)) out.add('pick');
  if (['flower', 'wild', 'herb', 'water'].includes(p.cat)) out.add('bloom');
  return out;
}
function _gwlIngredients(tagFn) {
  const out = [];
  for (const [k, v] of Object.entries(gardenWallet().items || {})) { if (!(v >= 1)) continue; const t = tagFn(k); if (t && t.size) out.push({ item: k, n: Math.floor(v), tags: t }); }
  const order = ['honey', 'fruit', 'chut', 'pick', 'bloom'], first = (t) => Math.min(...[...t].map(x => order.indexOf(x)).filter(i => i >= 0));
  return out.sort((a, b) => first(a.tags) - first(b.tags) || a.item.localeCompare(b.item));
}
function _gwlItemName(item) { const n = typeof gardenGrowItemName === 'function' ? gardenGrowItemName(item) : ''; return n || (typeof _gpIngName === 'function' ? _gpIngName(item) : item); }
function _gwlItemArt(item, px) { const s = typeof gardenGrowItemSvg === 'function' ? gardenGrowItemSvg(item, px) : ''; return s || (typeof _gpLunchSvg === 'function' ? _gpLunchSvg(item, px) : ''); }
function _gwlPreserveSide(el, paint) {
  const pal = gpbWith('cook');
  const m = gardenModel(), shelves = gardenGrowShelves(m), free = shelves.reduce((s, x) => s + x.free, 0), setting = shelves.reduce((s, x) => s + x.jars.filter(j => !_gwlSet(j, m.now)).length, 0);
  el.appendChild(gpEl('p', 'gp-lead', 'Put in what you would like to keep. Jam, chutney, pickles or cordial: the jars set on your larder shelf overnight.' + (pal ? ` ${pal} can put things in too: everybody gets all the jars, and one more.` : '')));
  if (_gwl.made) {   // what just came out of the pot
    const M = _gwl.made, J = gardenGrowJar(M.id, M.nm), card = el.appendChild(gpEl('div', 'gw-made'));
    card.innerHTML = `<span class="gw-made-art">${gardenGrowJarSvg3(M.id, 96, { setting: M.shelved > 0, nm: M.nm })}</span><span><b>${esc(J ? J.name : 'Jars')}, ${M.n} jar${M.n === 1 ? '' : 's'}</b><small class="gj-hand">${esc(M.line)}</small></span>`;
    const r = card.appendChild(gpEl('span', 'gw-made-btns'));
    if (!M.both) r.appendChild(uiButton({ label: 'Undo that', size: 'sm', kind: 'ghost', icon: 'undo-2', run: () => { if (_gd.undo[_gd.undo.length - 1] === _gwl.lastUndo) gardenUndo(); _gwl.made = null; paint(); } }));
    r.appendChild(uiButton({ label: 'Make more', size: 'sm', kind: 'primary', run: () => { _gwl.made = null; paint(); } }));
    return;
  }
  const chosen = _gwlIn('p'), pick = chosen.map(q => q.item), mine = chosen.filter(q => q.w === gpbMe()).map(q => q.item), res = gardenGrowPreserveOf(pick, _gwlTagOf), pot = gpEl('div', 'gp-potrow'); _gwlSlots(pot, 'p', 4, chosen);
  const J = res ? gardenGrowJar(res.id, _gwlVarietyName(res.main)) : null;
  pot.appendChild(uiButton({ label: res ? `Make ${J ? J.name.toLowerCase() : res.def.name}` : 'Put in what it needs', icon: 'archive', kind: 'primary', disabled: !res, run: () => { const r = _gwlMake('p', res.id, pick); if (r && !r.ok && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-pot', icon: 'archive' }); paint(); } }));
  el.appendChild(pot);
  el.appendChild(gpEl('p', 'gw-pot-note muted', res ? `${J ? J.name : 'It'}: ${res.jars} jars.${shelves.length ? free >= res.jars ? ' They set on your shelf overnight.' : free > 0 ? ` Room for ${free} on your shelves; the rest go in your bag.` : ' Your shelves are full: they go in your bag.' : ' No larder shelf yet: they go in your bag.'}` : shelves.length ? `On your shelves: ${shelves.reduce((s, x) => s + x.jars.length, 0)} jar${shelves.reduce((s, x) => s + x.jars.length, 0) === 1 ? '' : 's'}${setting ? `, ${setting} still setting` : ''}. Room for ${free} more.` : 'No larder shelf yet. Thistle may have one spare; the shop has them too.'));
  const ing = _gwlIngredients(_gwlTagOf);
  if (!ing.length) el.appendChild(emptyLine('Nothing to preserve yet. Fruit, vegetables, flowers and honey all keep: pick some and come back.'));
  const grid = gpEl('div', 'gp-lunches is-small');
  for (const L of ing.slice(0, 40)) {
    const left = L.n - mine.filter(x => x === L.item).length, b = gpEl('button', 'gp-lunch'); b.type = 'button'; b.disabled = left < 1 || pick.length >= 4;
    b.innerHTML = `<span class="gp-lunch-art">${_gwlItemArt(L.item, 36)}</span><b>${esc(_gwlItemName(L.item))}</b><span class="muted">${left}</span>`;
    b.onclick = () => _gwlPut('p', L.item);
    grid.appendChild(b);
  }
  el.appendChild(grid);
  // the four kinds, found or not
  const W = _gdG().wd;
  el.appendChild(gpEl('h3', 'gp-h', 'Preserves'));
  const book = el.appendChild(gpEl('div', 'gp-book gw-pbook'));
  for (const K of GROW_PRESERVES.kinds) {
    const had = W['gw.pk.' + K.id], c = book.appendChild(gpEl('div', 'gp-bookrow' + (had ? '' : ' is-blank')));
    c.innerHTML = had ? `${gardenGrowJarSvg3(had.id || (K.id + '-plum'), 40)}<b>${esc(K.name.charAt(0).toUpperCase() + K.name.slice(1))}</b><span class="muted">${esc(K.hint)}</span>` : `<span class="gp-q">?</span><span class="muted">${esc(K.hint)}</span>`;
  }
}
/** A named tree's variety, if that fruit came from it: 'The Patient Pear' (wd 'gw.vf.<plant>', on this screen only). */
function _gwlVarietyName(main) { const v = _gdG().wd['gw.vf.' + main]; return v && typeof v === 'object' && v.n && Number(v.left) > 0 ? String(v.n) : ''; }
/** Make a preserve: the ingredients out, the jars onto your shelves to set (or into your bag). One step of Undo.
 *  made, names: it was made together, `items` are only yours and `made` is what came of everybody's. */
function gardenGrowPreserve(items, made, names) {
  const res = made || gardenGrowPreserveOf(items, _gwlTagOf); if (!res) return _gdNo('That does not make a preserve: look at the hints below');
  const need = {}; for (const it of items) need[it] = (need[it] || 0) + 1;
  for (const [it, n] of Object.entries(need)) if (gardenHas(it) < n) { if (made) need[it] = gardenHas(it); else return _gdNo(`Not enough ${_gwlItemName(it).toLowerCase()} in your bag`); }
  const m = gardenModel(), g = _gdG(), W = g.wd, today = m.today, lk = 'gw.' + today + '.pv.' + _gdUid(''), pk = 'gw.pk.' + res.kind, vk = 'gw.vf.' + res.main;
  const mark = _gdMark([['led', lk], ['wd', pk], ['wd', vk]]);
  const nm = _gwlVarietyName(res.main);
  const spend = {}; for (const [it, n] of Object.entries(need)) spend[it] = -n;
  const ids = Array.from({ length: res.jars }, () => res.id), shelved = _gwlShelve(m, ids, { setting: true, mark, nm });
  if (shelved < res.jars) spend['jar:' + res.id] = (spend['jar:' + res.id] || 0) + (res.jars - shelved);
  g.led[lk] = { d: today, k: 'gw', i: spend, x: _gwcXp(g, today, GROW_PRESERVES.xp), n: 1 };
  const first = !W[pk]; if (first) W[pk] = { d: today, id: res.id };
  if (nm) { const v = W[vk]; W[vk] = Object.assign({}, v, { left: Math.max(0, (Number(v.left) || 0) - 1) }); }
  try { if (typeof gpTone === 'function') gpTone(first ? [523, 659, 784, 1047] : [523, 784], {}); } catch (e) { /* quiet */ }
  const J = gardenGrowJar(res.id, nm);
  const line = shelved >= res.jars ? 'On your shelf with cloth caps on: setting. Ready tomorrow.' : shelved > 0 ? `${shelved} on your shelf, setting; ${res.jars - shelved} in your bag.` : gardenGrowShelves(m).length ? 'Your shelves are full, so they are in your bag.' : 'In your bag. A larder shelf would show them off, and they set nicely on one.';
  const r = _gdDone(`${J ? J.name : 'Jars'}: ${res.jars} jars`, 'making ' + (J ? J.name.toLowerCase() : 'preserves'), mark, { icon: 'archive', quiet: true });
  _gwl.lastUndo = typeof _gd !== 'undefined' ? _gd.undo[_gd.undo.length - 1] : null;
  gartPlayerAct('pick', 900);   // (a friend sees you at the jars)
  _gwl.made = { id: res.id, n: res.jars, shelved, nm, both: !!names, line: (names ? `${names} has the same. ` : '') + (first ? 'New in your larder. ' : '') + line };
  return r;
}
/* the Tea side: dried herbs in, cups out; teas you have, and a cup now */
function _gwlDryTag(item) { const mm = /^dry:([a-z0-9-]+)$/.exec(String(item || '')); return mm && gardenPlant(mm[1]) ? new Set(['dry']) : null; }
function _gwlTeaSide(el, paint) {
  const W = _gdG().wd, now = _gdNow(), T = W['gw.tea'];
  el.appendChild(gpEl('p', 'gp-lead', 'Dried herbs from the drying rack make tea. One, two or three in the pot. Teas never matter much: they are a nice cup.' + (gpbWith('cook') ? ` ${gpbWith('cook')} can put herbs in too, and everybody gets three cups.` : '')));
  if (T && T.until > now) el.appendChild(gpEl('p', 'gw-tea-now gj-hand', `You had ${_gwlTeaName(T.k).toLowerCase()}. ${GROW_TEAS[_gwlTeaFirst(T.k)] ? GROW_TEAS[_gwlTeaFirst(T.k)].line : ''} (${Math.max(1, Math.round((T.until - now) / 60000))} more minutes.)`));
  const chosen = _gwlIn('t'), pick = chosen.map(q => q.item), mine = chosen.filter(q => q.w === gpbMe()).map(q => q.item), pot = gpEl('div', 'gp-potrow'); _gwlSlots(pot, 't', 3, chosen);
  const blend = pick.length ? 'tea:' + [...new Set(pick.map(x => x.slice(4)))].sort().join('_') : '';
  pot.appendChild(uiButton({ label: blend ? `Brew ${_gwlTeaName(blend.slice(4)).toLowerCase()}` : 'Put in a dried herb', icon: 'coffee', kind: 'primary', disabled: !blend, run: () => { const r = _gwlMake('t', blend.slice(4), pick); if (r && r.ok) { gardenMessage(r.msg, { ambient: true, source: 'gw-tea', icon: 'coffee' }); } else if (r && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-tea', icon: 'coffee' }); paint(); } }));
  el.appendChild(pot);
  const ing = _gwlIngredients(_gwlDryTag);
  if (!ing.length) el.appendChild(emptyLine('No dried herbs yet. Hang a bunch of mint, sage or chamomile on a drying rack: it is dry in half a day.'));
  const grid = gpEl('div', 'gp-lunches is-small');
  for (const L of ing.slice(0, 24)) {
    const left = L.n - mine.filter(x => x === L.item).length, b = gpEl('button', 'gp-lunch'); b.type = 'button'; b.disabled = left < 1 || pick.length >= 3;
    b.innerHTML = `<span class="gp-lunch-art">${_gwlItemArt(L.item, 36)}</span><b>${esc(_gwlItemName(L.item))}</b><span class="muted">${left}</span>`;
    b.onclick = () => _gwlPut('t', L.item);
    grid.appendChild(b);
  }
  el.appendChild(grid);
  const teas = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && /^tea:[a-z0-9_-]+$/.test(k));
  if (teas.length) {
    el.appendChild(gpEl('h3', 'gp-h', 'Your teas'));
    const list = el.appendChild(gpEl('div', 'gp-dishes'));
    for (const [k, n] of teas) {
      const r = list.appendChild(gpEl('div', 'gp-dish')), first = GROW_TEAS[_gwlTeaFirst(k.slice(4))];
      r.innerHTML = `${gardenGrowTeaSvg(k, 52)}<span class="gp-t"><b>${esc(_gwlTeaName(k.slice(4)))}${n > 1 ? ` ×${Math.floor(n)}` : ''}</b><span class="muted">${esc(first ? first.line : GROW_TEA_PLAIN)}</span></span>`;
      r.appendChild(uiButton({ label: 'Drink a cup', size: 'sm', run: () => { const x = gardenGrowTeaDrink(k); if (x && x.msg) gardenMessage(x.msg, { ambient: true, source: 'gw-tea', icon: 'coffee' }); paint(); } }));
    }
  }
}
function _gwlTeaHerbs(blend) { return String(blend || '').replace(/^tea:/, '').split('_').filter(h => gardenPlant(h)); }
function _gwlTeaFirst(blend) { const hs = _gwlTeaHerbs(blend); return hs.find(h => GROW_TEAS[h] && GROW_TEAS[h].fx) || hs.find(h => GROW_TEAS[h]) || hs[0] || ''; }
function _gwlTeaName(blend) {
  const hs = _gwlTeaHerbs(blend).map(h => String(gardenPlant(h).name).toLowerCase()); if (!hs.length) return 'Tea';
  const w = hs.length === 1 ? hs[0] : hs.length === 2 ? hs[0] + ' and ' + hs[1] : hs[0] + ', ' + hs[1] + ' and ' + hs[2];
  return w.charAt(0).toUpperCase() + w.slice(1) + ' tea';
}
/** Brew: the dried herbs out, two cups of that blend in. made, names: brewed together (its herbs, and with whom): three cups for everybody. */
function gardenGrowTeaBrew(items, made, names) {
  const herbs = made || [...new Set((items || []).filter(x => /^dry:/.test(String(x))).map(x => String(x).slice(4)))].filter(h => gardenPlant(h)).sort().slice(0, 3);
  if (!herbs.length) return _gdNo('Put in a dried herb first');
  const need = {}; for (const it of items) need[it] = (need[it] || 0) + 1;
  for (const [it, n] of Object.entries(need)) if (gardenHas(it) < n) { if (made) need[it] = gardenHas(it); else return _gdNo(`Not enough ${_gwlItemName(it).toLowerCase()} left`); }
  const g = _gdG(), today = _gdToday(), lk = 'gw.' + today + '.tb.' + _gdUid(''), item = 'tea:' + herbs.join('_'), spend = {};
  for (const [it, n] of Object.entries(need)) spend[it] = -n;
  spend[item] = made ? 3 : 2;
  const mark = _gdMark([['led', lk]]);
  g.led[lk] = { d: today, k: 'gw', i: spend, x: 0, n: 1 };
  try { if (typeof gpTone === 'function') gpTone([392, 523], {}); } catch (e) { /* quiet */ }
  return _gdDone(`${made ? 'Three' : 'Two'} cups of ${_gwlTeaName(item.slice(4)).toLowerCase()}, in your bag.${names ? ` ${names} has the same.` : ''}`, 'brewing tea', mark, { icon: 'coffee', quiet: true });
}
/** Drink a cup: its small effect starts (one tea at a time: a new cup takes the place of the last). */
function gardenGrowTeaDrink(item) {
  const k = String(item || ''); if (!/^tea:/.test(k) || gardenHas(k) < 1) return _gdNo('No cup of that left');
  const g = _gdG(), W = g.wd, now = _gdNow(), today = _gdToday(), first = _gwlTeaFirst(k.slice(4)), T = GROW_TEAS[first] || null, lk = 'gw.' + today + '.td.' + _gdUid('');
  const mark = _gdMark([['led', lk], ['wd', 'gw.tea']]);
  g.led[lk] = { d: today, k: 'gw', i: { [k]: -1 }, x: 0, n: 1 };
  if (T && T.fx) W['gw.tea'] = { k: k.slice(4), fx: T.fx, at: now, until: now + T.min * 60000 };
  if (T && T.fx === 'feet') { const cur = Number(g.seen['pl.fx.feet']) || 0; mark.push(..._gdMark([['seen', 'pl.fx.feet']])); g.seen['pl.fx.feet'] = Math.max(cur, now + T.min * 60000); }   // (the walker's own light feet, as a dish from the pot gives)
  if (T && T.fx === 'pet') { try { const P = typeof gpPetMe === 'function' ? gpPetMe() : null; if (P && P.sit) { P.sit({ eyes: 'happy' }); if (P.hearts) P.hearts(); } } catch (e) { /* no pet about */ } }
  gardenGrowDo('tea', 900, { quiet: true });
  _gdDone('', 'drinking tea', mark, { quiet: true });
  return { ok: true, msg: `${_gwlTeaName(k.slice(4))}. ${T ? T.line : GROW_TEA_PLAIN}` };
}
/** The tea now, if its effect is still going: { fx, until } or null. */
function gardenGrowTeaNow(fx) { try { const T = _gdG().wd['gw.tea'], now = _gdNow(); return T && T.until > now && (!fx || T.fx === fx) ? T : null; } catch (e) { return null; } }
/** (sage tea) the next talk warms them a little more: once. -> true when it did. */
function gardenGrowTeaTalk(row) {
  const T = gardenGrowTeaNow('talk'); if (!T || T.used || !row || !row.id) return false;
  _gdG().wd['gw.tea'] = Object.assign({}, T, { used: row.id });
  try { if (typeof _wkAdd === 'function') _wkAdd(row.id, 1); } catch (e) { /* friendship is a nicety here */ }
  return true;
}

/* ---------- a shelf's panel ---------- */
function gardenGrowShelfOpen(d) {
  if (typeof openDialog !== 'function' || !d) return false;
  const m = gardenHere();
  if (typeof _gw !== 'undefined') { try { _gw.keys.clear(); _gw.path = []; } catch (e) { /* the walker */ } }
  try { gardenBubbleClose(); } catch (e) { /* none */ }
  try { if (typeof gardenSfx === 'function') gardenSfx('open'); } catch (e) { /* quiet */ }
  _gwl.shelf = d.uid; _gwl.lastUndo = null;
  openDialog({
    title: m.visit ? `${_gwfFirst(m)}’s larder shelf` : 'The larder shelf', size: 'md', className: 'gd-popup gd-popup-larder', keepOnOutside: false,
    body(el) { el.classList.add('gd-body', 'gd-popup-body', 'gw-larder'); _gwl.open = el; _gwlShelfPaint(); },
    onClose() { _gwl.open = null; _gwl.shelf = null; try { if (typeof gardenSfx === 'function') gardenSfx('close'); } catch (e) { /* quiet */ } if (typeof _gdp !== 'undefined' && _gdp.root && _gdp.root.isConnected) { const box = _gdp.root.querySelector('.gd-stagebox'); if (box) box.focus({ preventScroll: true }); } },
  });
  return true;
}
function _gwlShelfPaint() {
  const el = _gwl.open; if (!el) return;
  const m = gardenHere(), d = gardenDecorById(m, _gwl.shelf); el.textContent = '';
  if (!d) { el.appendChild(gpEl('p', 'muted', 'That shelf has been moved.')); return; }
  const visit = !!m.visit, now = m.now || _gdNow();
  const jars = visit ? _gwlFriendJars(m, d) : gardenGrowJarOrder(_gwlJarsOn(_gdG().wd, d.uid)), cap = gardenGrowShelfCap(d.def);
  el.appendChild(gpEl('p', 'gj-hand gw-larder-lead', visit ? `${_gwfFirst(m)}’s jars. Put one of yours up for them: it stands here with your name on the label.` : jars.length ? 'Your jars, by colour. Take one for the pot, a present or the market; put one back to show it off.' : 'An empty shelf. Make jam, chutney, pickles or cordial at the cooking pot, and they set here overnight.'));
  const grid = el.appendChild(gpEl('div', 'gw-jars')); grid.setAttribute('aria-label', 'Jars on the shelf');
  for (const J0 of jars) {
    const J = gardenGrowJar(J0.j, J0.nm), set = visit || _gwlSet(J0, now), c = grid.appendChild(gpEl('div', 'gw-jar' + (set ? '' : ' is-setting')));
    const from = J0.by ? (visit ? '' : `From ${_gwcFriendWhose(J0.by).replace(/’s$/, '')}`) : '';
    c.innerHTML = `<span class="gw-jar-art">${gardenGrowJarSvg3(J0.j, 56, { setting: !set, nm: J0.nm, by: !!J0.by })}</span><b>${esc(J ? J.name : 'A jar')}</b><small class="gj-hand">${esc(set ? (from || 'Ready') : 'Setting: ready ' + (Number(J0.s) - now < 12 * _GD_H ? 'later today' : 'tomorrow'))}</small>`;
    if (!visit && set) { const b = c.appendChild(uiButton({ label: 'Take it', size: 'sm', kind: 'ghost', run: () => { const r = gardenGrowJarTake(d.uid, J0.n); if (r && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-shelf', icon: 'archive' }); _gwlShelfPaint(); } })); b.setAttribute('aria-label', `Take the ${J ? J.name.toLowerCase() : 'jar'}`); }
  }
  for (let i = jars.length; i < cap; i++) grid.appendChild(gpEl('div', 'gw-jar is-empty')).setAttribute('aria-hidden', 'true');
  // jars in your bag: put one on this shelf
  const bag = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && /^jar:/.test(k) && GROW_JAR_RE.test(k.slice(4))).slice(0, 18);
  el.appendChild(gpEl('h4', 'gw-swap-sub', visit ? 'Put one of yours on their shelf' : 'Jars in your bag'));
  const mine = el.appendChild(gpEl('div', 'gw-swap-mine'));
  if (!bag.length) mine.appendChild(gpEl('p', 'muted', visit ? 'You have no jars with you.' : 'None in your bag just now.'));
  const room = cap - jars.length;
  for (const [k, n] of bag) {
    const J = gardenGrowJar(k.slice(4)), b = mine.appendChild(gpEl('button', 'gw-seedchip')); b.type = 'button'; b.disabled = room <= 0;
    b.innerHTML = `${gardenGrowJarSvg3(k.slice(4), 26)}<span>${esc(J ? J.name : 'A jar')}</span><small>${Math.floor(n)}</small>`;
    b.setAttribute('aria-label', `Put the ${J ? J.name.toLowerCase() : 'jar'} on the shelf`);
    b.onclick = () => { const r = gardenGrowJarPut(d.uid, k.slice(4)); if (r && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-shelf', icon: 'archive' }); _gwlShelfPaint(); };
  }
  if (room <= 0) el.appendChild(gpEl('p', 'muted gw-swap-yours', 'This shelf is full. Another shelf, against another wall, would hold twelve more.'));
  const foot = el.appendChild(gpEl('div', 'gw-swap-foot'));
  if (!visit && _gwl.lastUndo && typeof _gd !== 'undefined' && _gd.undo[_gd.undo.length - 1] === _gwl.lastUndo) {
    const u = foot.appendChild(gpEl('button', 'btn btn-ghost', 'Undo that')); u.type = 'button';
    u.onclick = () => { if (gardenUndo()) { _gwl.lastUndo = null; gardenMessage('Undone.', { ambient: true, source: 'gw-shelf', icon: 'undo-2' }); } _gwlShelfPaint(); };
  }
}
function gardenGrowJarTake(uid, n) {
  const g = _gdG(), W = g.wd, key = 'gw.js.' + uid + '.' + n, r = W[key];
  if (!r || typeof r !== 'object') return _gdNo('That jar has gone');
  if (!_gwlSet(r, _gdNow())) return _gdNo('Still setting: leave it till tomorrow');
  const today = _gdToday(), lk = 'gw.' + today + '.jt.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk]]), J = gardenGrowJar(r.j, r.nm);
  delete W[key];
  g.led[lk] = { d: today, k: 'gw', i: { ['jar:' + r.j]: 1 }, x: 0, n: 1 };
  { const d = gardenDecorById(gardenModel(), uid); gardenGrowDo('jar', 700, d ? { x: d.x, y: d.y, id: r.j } : null); }
  const out = _gdDone(`${J ? J.name : 'A jar'}, into your bag`, 'taking a jar', mark, { icon: 'archive', quiet: true });
  _gwl.lastUndo = typeof _gd !== 'undefined' ? _gd.undo[_gd.undo.length - 1] : null;
  return Object.assign(out, { msg: `${J ? J.name : 'A jar'}: in your bag.` });
}
function gardenGrowJarPut(uid, id) {
  const m = gardenHere();
  if (!GROW_JAR_RE.test(String(id || '')) || gardenHas('jar:' + id) < 1) return _gdNo('No jar of that in your bag');
  const d = gardenDecorById(m, uid); if (!d || !gardenGrowShelfCap(d.def)) return _gdNo('That shelf has gone');
  if (m.visit) return gardenGrowVisitShelf(d, id, m);
  const S = gardenGrowShelves(m).find(s => s.d.uid === uid); if (!S || S.free <= 0) return _gdNo('This shelf is full');
  const g = _gdG(), today = m.today, lk = 'gw.' + today + '.jp.' + _gdUid(''), mark = _gdMark([['led', lk]]);
  const put = _gwlShelve(m, [id], { mark, onlyUid: uid });
  if (!put) return _gdNo('This shelf is full');
  g.led[lk] = { d: today, k: 'gw', i: { ['jar:' + id]: -1 }, x: 0, n: 1 };
  gardenGrowDo('shelve', 700, { x: d.x, y: d.y, id });
  const J = gardenGrowJar(id), out = _gdDone(`${J ? J.name : 'A jar'}, on the shelf`, 'putting a jar on the shelf', mark, { icon: 'archive', quiet: true });
  _gwl.lastUndo = typeof _gd !== 'undefined' ? _gd.undo[_gd.undo.length - 1] : null;
  return Object.assign(out, { msg: `${J ? J.name : 'A jar'}: on the shelf.` });
}
/** A friend's shelf on a visit: its jars as their copy says (gw.sh: [x, y, jar ids]). */
function _gwlFriendJars(m, d) {
  const s = m.visit && m.visit.snap, rows = s && s.gw && Array.isArray(s.gw.sh) ? s.gw.sh : [];
  const r = rows.find(q => q[0] === d.x && q[1] === d.y); return r ? r[2].filter(j => GROW_JAR_RE.test(j)).map((j, n) => ({ n, j, s: 0 })) : [];
}
/** (live) your jar onto a friend's shelf: their page puts it up, "From you". */
function gardenGrowVisitShelf(d, id, m) {
  const who = _gwfFirst(m), s = m.visit.snap;
  if (!m.visit.live) return _gdNo(`Come when ${who} is in their garden, and you can put a jar on their shelf.`);
  if (!(s && s.gw && (s.gw.v || 1) >= 3)) return _gdNo(`${who}’s Freeflo has no larder yet: once it is updated, you can.`);
  if (typeof _gdvHow === 'function' && !_gdvHow('shelf')) return _gdNo(`${who}’s garden is not open for that just now.`);
  return _gdvDo('shelf', { p: d.def.id, x: d.x, y: d.y, item: id }, 'jar:' + id, typeof _ghNodeOf === 'function' ? _ghNodeOf(d.uid) : null);
}

/* ---------- the cask ---------- */
function _gwlCask(W, uid) { const r = W['gw.ck.' + uid]; return r && typeof r === 'object' && Number(r.t) > 0 && GROW_CASK.brews[r.f] ? r : null; }
function gardenGrowCaskState(d, m) {
  const W = _gdG().wd, r = m.visit ? null : _gwlCask(W, d.uid);
  if (m.visit) { const s = m.visit.snap, rows = s && s.gw && Array.isArray(s.gw.ck) ? s.gw.ck : [], q = rows.find(x => x[0] === d.x && x[1] === d.y); if (!q || !q[2]) return { empty: true, card: 'Empty' }; const st = q[2] - 1, S = GROW_CASK.stages[st]; return { empty: false, stage: st, card: S ? S.card : '', what: Object.values(GROW_CASK.fruits)[(q[3] || 1) - 1] || 'cider' }; }
  if (!r) return { empty: true, card: 'Empty' };
  const days = gardenPaceCaskDays(m.now - r.t), st = gardenGrowCaskStage(days), what = GROW_CASK.fruits[r.f];
  return { empty: false, stage: st, days, what, rec: r, card: st === 4 ? _gwlVintageName(r) : GROW_CASK.stages[st].card };
}
function _gwlSeasonWord(s) { return { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' }[s] || 'Autumn'; }
function _gwlVintageName(r) {
  let me = ''; try { me = typeof _gllMyName === 'function' ? _gllMyName() : ''; } catch (e) { me = ''; }
  const what = GROW_CASK.brews[r.f].name.replace(/^./, c => c.toUpperCase());
  return `${me ? me + '’s' : 'Your'} ${_gwlSeasonWord(r.s)} ${what}, ${r.y || String(_gdToday()).slice(0, 4)}`;
}
/** What you could start a cask with now: brew keys, the ones with most to spare first. */
function gardenGrowCaskCan() { const left = (k) => Math.min(...Object.entries(GROW_CASK.brews[k].need).map(([c, n]) => gardenHas('crop:' + c) / n)); return Object.keys(GROW_CASK.brews).filter(k => left(k) >= 1).sort((a, b) => left(b) - left(a)); }
/** The cask asks what it is to be, when there is a choice. */
function gardenGrowCaskAsk(d) {
  const can = gardenGrowCaskCan(), fill = (k) => { const r = gardenGrowCaskFill(d, k); gardenMessage(r.msg || (r.ok ? 'Filled.' : ''), { ambient: true, source: 'gw-cask', icon: 'cylinder' }); };
  if (can.length < 2) { fill(can[0]); return true; }
  const items = can.slice(0, 6).map((k, i) => { const B = GROW_CASK.brews[k]; return { svg: gardenIconSvg(k, { kind: 'plant', stage: 4, px: 34 }), label: `${B.name.replace(/^./, c => c.toUpperCase())}: ${B.says}`, n: i + 1, cls: i ? '' : 'is-go', run: () => fill(k) }; });
  const el = gardenBubbleOpen({ x: d.x + (d.def.w || 1) / 2, y: d.y }, { title: 'The cask', sub: 'What shall it be? It ripens by itself.', items, cls: 'is-plot' }), b = el && el.querySelector('.gd-bub-btn'); if (b) b.focus({ preventScroll: true }); return true;
}
function gardenGrowCaskFill(d, brew) {
  const m = gardenModel(); if (m.visit) return _gdNo('Fill casks at home');
  const g = _gdG(), W = g.wd, key = 'gw.ck.' + d.uid;
  if (_gwlCask(W, d.uid)) return _gdNo('The cask is full already: draw a jug first');
  const can = gardenGrowCaskCan(), fruit = brew && can.includes(brew) ? brew : brew ? '' : can[0], B = GROW_CASK.brews[fruit];
  if (!B) return _gdNo('Six apples make cider, six bunches of grapes wine, four barley and two hops beer');
  const today = m.today, lk = 'gw.' + today + '.ck.' + d.uid, mark = _gdMark([['wd', key], ['led', lk]]);
  W[key] = { t: m.now, f: fruit, y: String(today).slice(0, 4), s: m.season, nm: _gwlVarietyName(fruit) || undefined };
  g.led[lk] = { d: today, k: 'gw', i: Object.fromEntries(Object.entries(B.need).map(([c, n]) => ['crop:' + c, -n])), x: _gwcXp(g, today, GROW_CASK.xp.fill), n: 1 };
  gardenGrowDo('fill', 1100, { x: d.x, y: d.y, id: fruit });
  try { if (typeof wdSound === 'function') wdSound([[196, 0.5, 'triangle', 0.03], [147, 0.7, 'sine', 0.025, 0.2]]); } catch (e) { /* no sound */ }
  return _gdDone(`In go ${B.says}: ${B.first}, for now. It will be ${B.name}. The card on the cask says how it is getting on.`, 'filling the cask', mark, { icon: 'cylinder' });
}
function gardenGrowCaskDraw(d) {
  const m = gardenModel(); if (m.visit) return _gdNo('That cask is theirs');
  const g = _gdG(), W = g.wd, key = 'gw.ck.' + d.uid, r = _gwlCask(W, d.uid); if (!r) return _gdNo('The cask is empty');
  const C = gardenGrowCaskState(d, m), what = GROW_CASK.fruits[r.f], stage = GROW_CASK.stages[C.stage].id, id = what + '-' + stage;
  const today = m.today, lk = 'gw.' + today + '.cd.' + d.uid + '.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk], ['wd', 'gw.vn']]);
  const nm = C.stage === 4 ? _gwlVintageName(r) : '';
  delete W[key];
  const shelved = _gwlShelve(m, Array.from({ length: GROW_CASK.jugs }, () => id), { mark, near: d, nm });
  const i = shelved < GROW_CASK.jugs ? { ['jar:' + id]: GROW_CASK.jugs - shelved } : {};
  const first = C.stage === 4 && !(Number(W['gw.vn']) > 0);
  if (C.stage === 4) W['gw.vn'] = (Number(W['gw.vn']) || 0) + 1;
  g.led[lk] = { d: today, k: 'gw', i, x: first ? _gwcXp(g, today, GROW_CASK.xp.vintage) : 0, n: 1 };
  gardenGrowDo('tap', 1100, { x: d.x, y: d.y, id });
  try { if (typeof _gwHeldUp === 'function') _gwHeldUp(_gwlJarFrag(id, { nm }), 1700); } catch (e) { /* only a flourish */ }
  if (first) _gdMoment({ kind: 'grow', icon: 'award', text: `A vintage: ${nm}. It is on your larder shelf, and on the Larder page of your Field Journal.` });
  const J = gardenGrowJar(id);
  return _gdDone(`${J ? J.name : 'Cider'}: three bottles, ${shelved >= GROW_CASK.jugs ? 'on your shelf' : shelved ? shelved + ' on your shelf, the rest in your bag' : 'in your bag'}.`, 'drawing a jug', mark, { icon: 'cylinder' });
}

/* ---------- the drying rack ---------- */
function _gwlRack(W, uid, cap) { const out = []; for (let n = 0; n < cap; n++) { const r = W['gw.dr.' + uid + '.' + n]; if (r && typeof r === 'object' && gardenPlant(r.h)) out.push(Object.assign({ n }, r)); } return out; }
function gardenGrowDryable(def) { return !!def && (def.cat === 'herb' || GROW_DRY.also.includes(def.id)); }
function _gwlDryReady(r, now) { return now - (Number(r.at) || 0) >= GROW_DRY.h * _GD_H; }
function gardenGrowRackHang(d, herb) {
  const m = gardenModel(); if (m.visit) return _gdNo('Hang herbs at home');
  const cap = gardenGrowRackCap(d.def), g = _gdG(), W = g.wd, hung = _gwlRack(W, d.uid, cap);
  if (hung.length >= cap) return _gdNo('The rack is full: take a dried bunch first');
  const def = gardenPlant(herb); if (!gardenGrowDryable(def) || gardenHas('crop:' + herb) < 1) return _gdNo('No herbs to hang');
  const used = new Set(hung.map(r => r.n)); let n = 0; while (used.has(n)) n++;
  const key = 'gw.dr.' + d.uid + '.' + n, today = m.today, lk = 'gw.' + today + '.dh.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk]]);
  W[key] = { h: herb, at: m.now };
  g.led[lk] = { d: today, k: 'gw', i: { ['crop:' + herb]: -1 }, x: 0, n: 1 };
  gardenGrowDo('hang', 900, { x: d.x, y: d.y });
  return _gdDone(`A bunch of ${String(def.name).toLowerCase()} hung up to dry. Dry by ${GROW_DRY.h} hours from now.`, 'hanging herbs', mark, { icon: 'leaf' });
}
function gardenGrowRackTake(d, n) {
  const m = gardenModel(), g = _gdG(), W = g.wd, key = 'gw.dr.' + d.uid + '.' + n, r = W[key];
  if (!r || typeof r !== 'object') return _gdNo('That bunch has gone');
  if (!_gwlDryReady(r, m.now)) return _gdNo('Not dry yet');
  const def = gardenPlant(r.h), today = m.today, lk = 'gw.' + today + '.dt.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk]]);
  delete W[key];
  g.led[lk] = { d: today, k: 'gw', i: { ['dry:' + r.h]: 1 }, x: _gwcXp(g, today, GROW_DRY.xp), n: 1 };
  gardenGrowDo('unhang', 700, { x: d.x, y: d.y });
  return _gdDone(`Dried ${def ? String(def.name).toLowerCase() : 'herbs'}, into your bag. The cooking pot’s Tea side makes tea of it.`, 'taking dried herbs', mark, { icon: 'leaf' });
}

/* ---------- a shelf, a cask, a rack ---------- */
function _gwlActRows(px, py) {
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  if (!m) return [];
  const out = [], W = m.visit ? null : _gdG().wd;
  for (const d of m.decor || []) {
    const w = d.def.w || 1, fx = d.x + w / 2, fy = d.y + (d.def.h || 1);
    if (Math.hypot(Math.max(0, Math.abs(fx - px) - w / 2 + 0.4), (fy - py) * 1.3) > 1.5) continue;
    if (gardenGrowShelfCap(d.def)) { if (!m.visit || m.visit.live || m.visit.snap) out.push({ key: 'gw:shelf:' + d.uid, src: 'gw:shelf:' + d.uid, act: 'gw', words: m.visit ? `${_gwfFirst(m)}’s larder shelf` : 'The larder shelf', x: fx, y: fy, pri: 0.9, run: () => { gardenGrowShelfOpen(d); return true; } }); continue; }
    if (gardenGrowIsCask(d.def)) {
      const C = gardenGrowCaskState(d, m);
      if (m.visit) { out.push({ key: 'gw:cask:' + d.uid, src: 'gw:cask:' + d.uid, act: 'gw', words: C.empty ? 'The cask: empty' : `The cask: ${C.card}`, x: fx, y: fy, pri: 0.6, run: () => { gardenMessage(C.empty ? 'An empty cask, waiting for something to do.' : `The card on the cask says: ${C.card}.`, { ambient: true, source: 'gw-cask', icon: 'cylinder' }); return true; } }); continue; }
      if (C.empty) out.push({ key: 'gw:fill:' + d.uid, src: 'gw:fill:' + d.uid, act: 'gw', words: ((c) => (c.length > 1 ? 'Fill the cask' : c.length ? `Fill the cask for ${GROW_CASK.brews[c[0]].name}` : 'The cask (empty)'))(gardenGrowCaskCan()), x: fx, y: fy, pri: 1, run: () => gardenGrowCaskAsk(d) });
      else {
        out.push({ key: 'gw:draw:' + d.uid, src: 'gw:draw:' + d.uid, act: 'gw', words: `Draw a jug (the card says ${C.stage === 4 ? 'a vintage' : C.card.toLowerCase()})`, x: fx, y: fy, pri: C.stage >= 3 ? 1.1 : 0.5, run: () => { const r = gardenGrowCaskDraw(d); gardenMessage(r.msg || '', { ambient: true, source: 'gw-cask', icon: 'cylinder' }); return true; } });
        out.push({ key: 'gw:card:' + d.uid, src: 'gw:card:' + d.uid, act: 'gw', words: 'Read the card on the cask', x: fx, y: fy, pri: C.stage >= 3 ? 0.4 : 0.9, run: () => { gardenMessage(_gwlCardLine(C), { ambient: true, source: 'gw-cask', icon: 'cylinder' }); return true; } });
      }
      continue;
    }
    const cap = gardenGrowRackCap(d.def);
    if (cap && !m.visit) {
      const hung = _gwlRack(W, d.uid, cap), dry = hung.find(r => _gwlDryReady(r, m.now));
      if (dry) { const def = gardenPlant(dry.h); out.push({ key: 'gw:dry:' + d.uid, src: 'gw:dry:' + d.uid, act: 'gw', words: `Take the dried ${String(def.name).toLowerCase()}`, x: fx, y: fy, pri: 1.1, run: () => { const r = gardenGrowRackTake(d, dry.n); gardenMessage(r.msg || '', { ambient: true, source: 'gw-rack', icon: 'leaf' }); return true; } }); }
      if (hung.length < cap) {
        const herb = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && /^crop:/.test(k) && gardenGrowDryable(gardenPlant(k.slice(5)))).sort((a, b) => b[1] - a[1])[0];
        if (herb) { const def = gardenPlant(herb[0].slice(5)); out.push({ key: 'gw:hang:' + d.uid, src: 'gw:hang:' + d.uid, act: 'gw', words: `Hang ${String(def.name).toLowerCase()} to dry`, x: fx, y: fy, pri: dry ? 0.6 : 1, run: () => { const r = gardenGrowRackHang(d, def.id); gardenMessage(r.msg || '', { ambient: true, source: 'gw-rack', icon: 'leaf' }); return true; } }); }
      }
    }
  }
  return out;
}
function _gwlCardLine(C) {
  if (C.empty) return 'An empty cask, waiting for something to do.';
  const S = GROW_CASK.stages[C.stage];
  const lines = ['Cloudy. Give it time.', 'Still green. It is thinking.', 'Coming round. It smells of a good October.', 'Remarkable. You could draw a jug now, or wait for a vintage.', `${C.card}. A vintage, with your name on it.`];
  return `The card on the cask says “${C.stage === 4 ? C.card : S.card}”. ${lines[C.stage].replace(/^[^.]*\. /, '')}`;
}
/** A shelf's, a cask's, a rack's bubble (H21): a line, and what you can do. */
function gardenGrowLarderBubble(d, m, items) {
  if (gardenGrowShelfCap(d.def)) {
    const jars = m.visit ? _gwlFriendJars(m, d) : _gwlJarsOn(_gdG().wd, d.uid), setting = m.visit ? 0 : jars.filter(j => !_gwlSet(j, m.now)).length;
    items.unshift({ ic: 'archive', label: m.visit ? 'Look at their jars' : 'Look at your jars', cls: 'is-go', run: () => gardenGrowShelfOpen(d) });
    return { hint: jars.length ? `${jars.length} jar${jars.length === 1 ? '' : 's'} on show${setting ? `, ${setting} still setting` : ''}.` : 'An empty shelf. Make preserves at the cooking pot.' };
  }
  if (gardenGrowIsCask(d.def)) { const C = gardenGrowCaskState(d, m); return { hint: C.empty ? 'Empty. Apples, pears, grapes, rice, or barley with hops: anything that likes to wait.' : `The card says: ${C.card}.` }; }
  const cap = gardenGrowRackCap(d.def);
  if (cap && !m.visit) { const hung = _gwlRack(_gdG().wd, d.uid, cap); return { hint: hung.length ? hung.map(r => `${String(gardenPlant(r.h).name).toLowerCase()}${_gwlDryReady(r, m.now) ? ' (dry)' : ''}`).join(', ') + '.' : 'Nothing hung up. Herbs dry here in half a day, for tea.' }; }
  return null;
}

/* ---------- jars, dried herbs and teas as things ---------- */
function gardenGrowLarderItemName(item) {
  const s = String(item || '');
  if (s.startsWith('jar:')) { const J = gardenGrowJar(s.slice(4)); return J ? J.name : 'A jar'; }
  if (s.startsWith('dry:')) { const p = gardenPlant(s.slice(4)); return p ? 'Dried ' + String(p.name).toLowerCase() : 'Dried herbs'; }
  if (s.startsWith('tea:')) return _gwlTeaName(s.slice(4));
  return '';
}
function gardenGrowLarderItemSvg(item, px) {
  const s = String(item || '');
  if (s.startsWith('jar:')) return gardenGrowJarSvg3(s.slice(4), px);
  if (s.startsWith('dry:')) return gardenGrowDrySvg(s.slice(4), px);
  if (s.startsWith('tea:')) return gardenGrowTeaSvg(s, px);
  return '';
}
/** What a jar fetches at the market: what went in, and a tenth (the handmade cap, as crafted things). */
function gardenGrowJarValue(id) {
  const J = gardenGrowJar(id); if (!J) return 0;
  const crop = (pid) => { const p = gardenPlant(pid); return p && p.yield ? Number(p.yield.sell) || 2 : 2; };
  let v = 0;
  if (J.kind === 'honey') v = GROW_ECON.sell;
  else if (GROW_BREW_COL[J.kind]) v = Object.entries(GROW_CASK.brews[gardenGrowBrewKey(J.kind)].need).reduce((s, [c, n]) => s + crop(c) * n, 0) / GROW_CASK.jugs * (1 + 0.15 * GROW_CASK.stages.findIndex(r => r.id === J.main));
  else { const K = GROW_PRESERVES.kinds.find(k => k.id === J.kind); if (!K) return 0; for (const [t, n] of Object.entries(K.need)) v += (t === 'honey' ? GROW_ECON.sell : crop(J.main)) * n; v /= K.jars; }
  return Math.max(1, Math.floor(v * (typeof GARDEN_CRAFT !== 'undefined' ? GARDEN_CRAFT.sellMargin : 1.1)));
}
function gardenGrowLarderSellPrice(item, m, boost) { const s = String(item || ''); return s.startsWith('jar:') ? Math.round(gardenGrowJarValue(s.slice(4)) * (boost || 1)) : 0; }
/** Selling jars: like crafted things, a little, and not much of it in a day (GARDEN_CRAFT.daySell, the same coins a day). */
function gardenGrowJarSell(item, n, o) {
  o = o || {};
  const m = gardenModel(), g = _gdG(), have = gardenHas(item), each = gardenGrowLarderSellPrice(item, m);
  n = Math.max(1, Math.min(have, Math.floor(Number(n) || 1)));
  if (have < 1) return _gdNo('Nothing to sell');
  if (!each) return _gdNo('The market does not buy that');
  const L = typeof gardenCraftMarket === 'function' ? gardenCraftMarket(m) : { left: 40 };
  if (L.left <= 0) return Object.assign(_gdNo('The market has bought enough homemade things today'), { why: 'cap' });
  const coins = Math.min(L.left, each * n), lk = 's.' + m.today + '.' + _gdUid('');
  const mark = _gdMark([['led', lk], ['fd', m.today]]);
  g.led[lk] = { d: m.today, k: 's', c: coins, i: { [item]: -n }, n };
  if (typeof _gcFdOf === 'function') { const f = _gcFdOf(g, m.today); f.mc = (Number(f.mc) || 0) + coins; }
  _gdEmit('sell', { item, n });
  return _gdDone(o.quiet ? '' : `Sold for ${coins} coins`, 'selling', mark, { icon: 'coins', quiet: o.quiet });
}
/** What a jar cooks as at the pot: jam and cider as fruit, chutney and pickles as veg, cordial as a flower, honey as honey. */
function gardenGrowJarTag(item) { const J = gardenGrowJar(String(item || '').replace(/^jar:/, '')); if (!J) return ''; return { jam: 'fruit', cider: 'fruit', perry: 'fruit', wine: 'fruit', beer: 'veg', 'rice-wine': 'veg', gin: 'fruit', chutney: 'veg', pickle: 'veg', cordial: 'flower', honey: 'honey' }[J.kind] || ''; }

/* ---------- pictures ---------- */
/** A jar in the opening scenes' hand, a 40 by 46 box, its foot at 0: glass with the light through it, a label, a cloth cap (setting) or a
 *  lid; cider and perry in a stoppered bottle. o.setting: the cloth cap and string; o.by: a friend's (a little tag). */
function _gwlJarFrag(id, o) {
  o = o || {};
  const J = gardenGrowJar(id, o.nm); if (!J) return '';
  const sh = (c, f) => _gwzShade(c, f), c = J.col, deep = sh(c, -0.32), lite = sh(c, 0.34), glow = sh(c, 0.55), cl = J.clear == null ? 0.5 : J.clear;
  if (J.cork) {   // a squat glass bottle with a cork and a paper label
    return `<ellipse cx="0" cy="-1" rx="12" ry="2.6" fill="#3a2a18" opacity=".2"/>`
      + `<path d="M-5 -40H5V-33Q12 -30 12 -22V-6Q12 -2 8 -2H-8Q-12 -2 -12 -6V-22Q-12 -30 -5 -33Z" fill="#d8e4dc" opacity=".55"/>`
      + `<path d="M-11 -24Q-11 -29 -5 -31H5Q11 -29 11 -24V-6Q11 -3 8 -3H-8Q-11 -3 -11 -6Z" fill="${c}"/>`
      + `<path d="M3 -31H5Q11 -29 11 -24V-6Q11 -3 8 -3H4Q8 -6 8 -10V-25Q8 -29 3 -31Z" fill="${deep}" opacity=".7"/>`
      + `<ellipse cx="-4" cy="-18" rx="${(3 + cl * 3).toFixed(1)}" ry="${(6 + cl * 4).toFixed(1)}" fill="${glow}" opacity="${(0.25 + cl * 0.35).toFixed(2)}"/>`
      + `<rect x="-8" y="-20" width="16" height="9" rx="1" fill="#f4ead0"/><path d="M-5 -16.5h10M-3.6 -14h7.2" stroke="#8a5a34" stroke-width="1" opacity=".75"/>`
      + `<rect x="-3.6" y="-46" width="7.2" height="7" rx="1.4" fill="#b08050"/><rect x="-3.6" y="-46" width="7.2" height="2" rx="1" fill="#d0a070"/>`
      + `<ellipse cx="-7" cy="-26" rx="1.4" ry="4" fill="#ffffff" opacity=".45"/>` + (o.by ? `<path d="M8 -16l7 -3l1 4l-7 2z" fill="#f4ead0" stroke="#a88a5a" stroke-width=".6"/>` : '');
  }
  const cap = o.setting
    ? `<path d="M-15 -33Q-17 -39 -11 -41H11Q17 -39 15 -33Q0 -30 -15 -33Z" fill="${J.cap}"/><path d="M-11 -41h4v8h-4zM-3 -41h4v8h-4zM5 -41h4v8h-4z" fill="#f4ece0" opacity=".55"/><path d="M-14 -33.5Q0 -31 14 -33.5" stroke="#efe2c4" stroke-width="1.6" fill="none"/><path d="M13 -34q3 2 1 6" stroke="#efe2c4" stroke-width="1.1" fill="none"/>`
    : `<rect x="-12.5" y="-37" width="25" height="5" rx="1.6" fill="#c8a24a"/><rect x="-12.5" y="-37" width="25" height="1.6" rx="1" fill="#efd27a"/><path d="M-12 -33.4h24" stroke="#8a6a24" stroke-width=".8" opacity=".6"/>`;
  return `<ellipse cx="0" cy="-1" rx="15" ry="3" fill="#3a2a18" opacity=".2"/>`
    + `<path d="M-12 -32Q-15 -30 -15 -24V-7Q-15 -2 -10 -2H10Q15 -2 15 -7V-24Q15 -30 12 -32Z" fill="${c}"/>`
    + `<path d="M4 -32H12Q15 -30 15 -24V-7Q15 -2 10 -2H5Q9 -5 9 -10V-26Q9 -31 4 -32Z" fill="${deep}" opacity=".75"/>`
    + `<ellipse cx="-3" cy="-17" rx="${(4 + cl * 5).toFixed(1)}" ry="${(6 + cl * 6).toFixed(1)}" fill="${glow}" opacity="${(0.18 + cl * 0.4).toFixed(2)}"/>`
    + (J.kind === 'pickle' ? `<circle cx="-5" cy="-12" r="3.4" fill="${J.base || lite}" opacity=".85"/><circle cx="4" cy="-9" r="3" fill="${J.base || lite}" opacity=".75"/><circle cx="1" cy="-20" r="2.8" fill="${J.base || lite}" opacity=".8"/>` : '')
    + (J.kind === 'jam' || J.kind === 'chutney' ? `<circle cx="-6" cy="-9" r="1.2" fill="${lite}" opacity=".6"/><circle cx="5" cy="-6" r="1" fill="${lite}" opacity=".5"/>` : '')
    + `<path d="M-12 -31Q-14 -29 -14 -24V-10Q-12 -22 -8 -30Z" fill="${lite}" opacity=".7"/>`
    + `<rect x="-11" y="-22" width="22" height="11" rx="1.6" fill="#f6efdc"/><rect x="-11" y="-22" width="22" height="2.4" fill="${deep}" opacity=".85"/><path d="M-6 -15.5h12M-4 -13h8" stroke="${deep}" stroke-width="1.1" opacity=".7"/>`
    + cap + `<ellipse cx="-9" cy="-26" rx="1.6" ry="4" fill="#ffffff" opacity=".4"/>`
    + (o.by ? `<path d="M11 -18l6 -2l1 4l-6 1.6z" fill="#f4ead0" stroke="#a88a5a" stroke-width=".6"/><circle cx="12" cy="-17.4" r=".7" fill="#a88a5a"/>` : '');
}
function gardenGrowJarSvg3(id, px, o) { return `<svg class="gd-ico gw-jar-ico" viewBox="-20 -48 40 50" width="${px || 40}" height="${px || 40}" aria-hidden="true" focusable="false">${_gwlJarFrag(id, o)}</svg>`; }
/** A dried bunch: stems tied with string, the herb's own colour gone soft and dusty. */
function gardenGrowDrySvg(herb, px) {
  const p = gardenPlant(herb), c = (p && p.look && (p.look.c || (p.look.v && p.look.v[0]))) || '#6a8a4a', leaf = _gwzMix('#7a8a4a', c, 0.25), dry = _gwzShade(leaf, -0.12);
  let leaves = ''; for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, x = Math.sin(a) * 9, y = -6 - Math.cos(a) * 18 + (i % 2) * 3; leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="5.4" transform="rotate(${(a * 57).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 3 ? leaf : dry}"/>`; }
  const buds = p && p.cat !== 'herb' ? [[-4, -26], [3, -28], [0, -22], [6, -21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${_gwzShade(c, -0.15)}" opacity=".85"/>`).join('') : '';
  return `<svg class="gd-ico gw-dry-ico" viewBox="-20 -36 40 40" width="${px || 34}" height="${px || 34}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="2" rx="10" ry="2" fill="#3a2a18" opacity=".18"/><path d="M-2 0L-1 -14M1 0L1 -14M3 -1L2 -14" stroke="#8a7a4a" stroke-width="1.2"/>${leaves}${buds}<path d="M-4 -9Q0 -7 4 -9" stroke="#c8a870" stroke-width="2.2" fill="none"/><path d="M3 -9l3 4M-3 -9l-2 4" stroke="#c8a870" stroke-width="1" fill="none"/></svg>`;
}
/** A cup of tea on its saucer, steam rising, the tea the colour of its first herb. */
function gardenGrowTeaSvg(item, px) {
  const hs = _gwlTeaHerbs(String(item || '').replace(/^tea:/, '')), p = hs.length ? gardenPlant(hs[0]) : null, c = p && p.look && (p.look.c || (p.look.v && p.look.v[0])), tea = _gwzMix('#b8862e', c || '#b8862e', 0.3);
  return `<svg class="gd-ico gw-tea-ico" viewBox="-22 -30 44 34" width="${px || 34}" height="${px || 34}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="0" rx="19" ry="4" fill="#e8eef2"/><ellipse cx="0" cy="-1" rx="13" ry="2.6" fill="#c8d4dc"/><path d="M-11 -14Q-11 -2 0 -2Q11 -2 11 -14Z" fill="#f6f4ee"/><path d="M4 -14Q11 -14 11 -14Q11 -4 4 -2.4Q9 -7 4 -14Z" fill="#d8dcd8"/><ellipse cx="0" cy="-14" rx="11" ry="2.6" fill="${tea}"/><ellipse cx="-3" cy="-14.4" rx="4" ry="1" fill="${_gwzShade(tea, 0.35)}" opacity=".6"/><path d="M11 -11q6 0 5 4t-6 3" stroke="#f6f4ee" stroke-width="2" fill="none"/><path d="M-3 -19q-3 -4 0 -7t0 -7M3 -19q-3 -4 0 -6" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".7" stroke-linecap="round"/></svg>`;
}

/* ---------- gifts: a jar for a villager, a jar by post ---------- */
const GROW_JAR_THANKS = Object.freeze({
  pip: Object.freeze(['{j}! I shall eat it with a spoon, on the bank, where nobody can see.', 'A jar of {j}. Did you know otters can open jars? We can. We just do not like to brag.']),
  thistle: Object.freeze(['{j}! I shall hide it from myself, and then find it on a wet Thursday.', 'Oh, {j}. My grandmother made it the same way. I can tell by the cap.']),
  quince: Object.freeze(['{j}. Proper stuff. The bees will want to know where I got it.', 'A jar of {j}. I will put it next to the honey and see who wins.']),
  tam: Object.freeze(['{j}. A jar is a good thing to have underground. It keeps.', 'Thank you for the {j}. I have a shelf for it. I have a shelf for most things.']),
  bramble: Object.freeze(['{j}. I shall label it and put it with the others, for the winter, which is coming. It always is.', 'A jar of {j}. Badgers remember who gives them jars.']),
  wick: Object.freeze(['{j}. Owls are not supposed to like it. I am an owl of wide tastes.', 'A jar of {j}, by moonlight. This is how gifts should be given.']),
  hollin: Object.freeze(['{j}. It will travel with me. Something from here, wherever I am.', 'A jar of {j}. I have nothing to give you back but my thanks, and I give you all of it.']),
  perpetua: Object.freeze(['{j}. I shall deliver it to myself, slowly, with great care.', 'A jar of {j}. Properly sealed. I approve of a proper seal.']),
  angler: Object.freeze(['{j}. My wife made that. Not that jar. That sort.', 'A jar of {j}. I shall have some on bread, by the water, the way it should be done.']),
});
/** (H26) the gift basket: a jar, any kind -> { name, art }. */
function gardenGrowLarderGiftArt(item) { const s = String(item || ''); if (!s.startsWith('jar:')) return null; const J = gardenGrowJar(s.slice(4)); return J ? { name: J.name, art: gardenGrowJarSvg3(s.slice(4), 28) } : null; }
/** (H26) a villager's thanks for a jar, in their own words, and a little more friendship (once a day each). '' for anything else. */
function gardenGrowGaveLine(row, b) {
  if (!row || !b || !/^jar:/.test(String(b.item || ''))) return '';
  const J = gardenGrowJar(String(b.item).slice(4)); if (!J) return '';
  const lines = GROW_JAR_THANKS[row.id] || ['{j}! Oh, you shouldn’t have. I mean that. I shall be thinking about this.'], W = _gdG().wd, today = _gdToday(), k = 'gw.jg.' + row.id;
  const line = String(lines[gardenHash(today + row.id + J.id) % lines.length]).replace('{j}', J.name);
  if (W[k] !== today) { W[k] = today; try { if (typeof _wkAdd === 'function') _wkAdd(row.id, 1); } catch (e) { /* friendship is a nicety here */ } const g = _gdG(); g.led['gw.' + today + '.jg.' + row.id] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_LARDER_XP.jarGift), n: 1 }; }
  return line.charAt(0).toUpperCase() + line.slice(1);
}
/** (H17) a jar a friend posted you: onto your shelf with their name on the label (in your bag if there is no room). -> true on a shelf. */
function gardenGrowJarFromFriend(id, fid, parcelId) {
  try {
    if (!GROW_JAR_RE.test(String(id || ''))) return false;
    const m = gardenModel(), g = _gdG(), today = m.today, lk = 'gw.' + today + '.jf.' + String(parcelId || _gdUid('')).slice(0, 24);
    if (g.led[lk]) return false;
    const put = _gwlShelve(m, [id], { by: _gwlFk(fid) });
    if (!put) return false;
    g.led[lk] = { d: today, k: 'gw', i: { ['jar:' + id]: -1 }, x: 0, n: 1 };   // (out of the bag the parcel put it in: it stands on the shelf now)
    return true;
  } catch (e) { return false; }
}

/* ---------- the tick: jars set, shelves gone, the rose tea ---------- */
function gardenGrowLarderTick(m) {
  const g = _gdG(), W = g.wd, moments = [];
  let changed = false;
  // a shelf picked up or gone: its jars come home to your bag
  const shelves = new Set((m.decor || []).filter(d => gardenGrowShelfCap(d.def)).map(d => d.uid));
  const home = {};
  for (const k of Object.keys(W)) {
    const mm = /^gw\.js\.([A-Za-z0-9_-]+)\.\d+$/.exec(k); if (!mm || shelves.has(mm[1])) continue;
    if (g.decor[mm[1]] && !g.decor[mm[1]]._packed) continue;   // (still placed: the model may simply not have it this moment)
    const r = W[k]; delete W[k]; changed = true;
    if (r && GROW_JAR_RE.test(String(r.j || ''))) home['jar:' + r.j] = (home['jar:' + r.j] || 0) + 1;
  }
  if (Object.keys(home).length) { g.led['gw.' + m.today + '.jh.' + _gdUid('')] = { d: m.today, k: 'gw', i: home, x: 0, n: 1 }; const n = Object.values(home).reduce((a, b) => a + b, 0); moments.push({ kind: 'grow', icon: 'archive', text: `${n} jar${n === 1 ? '' : 's'} from a shelf you took down ${n === 1 ? 'is' : 'are'} in your bag.` }); }
  // the rose tea: flowers watered while it lasted grow an hour faster (once each, that day)
  const T = W['gw.tea'];
  if (T && T.fx === 'bloom' && Number(T.at) > 0) for (const p of m.plants || []) {
    if (!['flower', 'wild', 'water', 'exotic'].includes(p.def.cat)) continue;
    const rec = g.plants[p.uid]; if (!rec || rec.rt === m.today) continue;
    const w = Number(rec.w) || 0; if (w < T.at || w > T.until) continue;
    rec.fb = (Number(rec.fb) || 0) + 1; rec.rt = m.today; changed = true;
  }
  if (T && Number(T.until) < m.now - _GD_DAY) { delete W['gw.tea']; changed = true; }
  return changed ? { moments } : null;
}
/** Facts for the ribbons (H5): jars on show now, vintages drawn. */
function gardenGrowLarderFacts(m) {
  const W = _gdG().wd; let jars = 0;
  for (const k of Object.keys(W)) if (/^gw\.js\./.test(k) && W[k] && GROW_JAR_RE.test(String(W[k].j || ''))) jars++;
  return { gwJars: jars, gwVintage: Number(W['gw.vn']) || 0 };
}
/** The snapshot's gw.sh and gw.ck: shelves [x, y, jar ids in the order they stand], casks [x, y, stage + 1 (0 empty)]. */
function gardenGrowLarderWire(m) {
  const sh = [], ck = [], W = _gdG().wd;
  try {
    for (const S of gardenGrowShelves(m)) { if (sh.length >= 6) break; if (S.jars.length) sh.push([S.d.x, S.d.y, gardenGrowJarOrder(S.jars).map(j => j.j).slice(0, 12)]); }   // (an empty shelf or cask: no row, and a friend's screen shows it empty)
    for (const d of m.decor || []) { if (!gardenGrowIsCask(d.def) || ck.length >= 4) continue; const r = _gwlCask(W, d.uid); if (r) ck.push([d.x, d.y, gardenGrowCaskStage(gardenPaceCaskDays(m.now - r.t)) + 1, Object.keys(GROW_CASK.fruits).indexOf(r.f) + 1]); }
  } catch (e) { /* the rows are a nicety */ }
  return { sh, ck };
}
/** The first time you cook anything, Thistle sends a larder shelf (one of the beekeeper's letters' neighbours, GROW_LETTERS). */
function gardenGrowCookedOnce() { try { return typeof GP_DISHES !== 'undefined' && GP_DISHES.some(d => gpGet('ck.' + d.id)) && !gardenGrowShelves(gardenModel()).length && gardenHas('decor:larder-shelf') < 1; } catch (e) { return false; } }
// what goes in pockets (build2): jars and teas with the food, dried herbs too
if (typeof gardenB2PocketAdd === 'function') {
  gardenB2PocketAdd({ c: 'gw-jar', re: /^jar:[a-z0-9-]{3,48}$/, tab: 'food', stack: 12 });
  gardenB2PocketAdd({ c: 'gw-dry', re: /^dry:[a-z0-9-]{2,40}$/, tab: 'food', stack: 30 });
  gardenB2PocketAdd({ c: 'gw-tea', re: /^tea:[a-z0-9_-]{2,80}$/, tab: 'food', stack: 10 });
}
