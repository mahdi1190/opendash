/* ============================================================
   FROM THE VALE: what the garden has to say to the rest of the dashboard. A quiet card for Home and the same list on the garden's Notice board.
     dwNews(n)       [{k, icon, text, at: [x, y] | null, page, task}] at most n lines, the most useful first, one of a kind before a second of any
     dwToday(line)   puts one line on today's list. ONLY ever called by the player's own click, with Undo; the words are general (no names in a task's title)
   Every line has one click that opens the garden standing at that spot. The card says nothing at all when there is nothing to say.
   ============================================================ */
const _dwn = { put: new Set() };
function dwNews(max) {
  if (!state.garden || !state.garden.since || gpVisiting() || gardenFun() === 'off') return []; const A = [], B = [], push = (L, o) => L.push(o); const own = _dwMine(), m = gardenModel();
  const ripe = m.plants.filter(p => p.ripe); if (ripe.length) { const p = ripe[0], same = ripe.every(q => q.def.id === p.def.id); push(A, { k: 'ripe', icon: 'shopping-basket', text: ripe.length === 1 ? `The ${p.def.name.toLowerCase()} is ripe.` : same ? `${ripe.length} ${p.def.name.toLowerCase()} are ripe.` : `${ripe.length} things are ripe, the ${p.def.name.toLowerCase()} first.`, at: [p.x + .5, p.y + 1.2], task: 'Garden: bring in what is ripe' }); }
  if (own) {
    const T = new Map(foTowns().map(t => [t.id, t])), asks = foKeys('q.').map(k => [k, foGet(k)]).filter(q => q[1] && !q[1].st && T.has(q[1].s) && FO_ASKS[q[1].k]); asks.sort((a, b) => a[1].d < b[1].d ? -1 : 1);
    asks.forEach(([k, q], i) => { const t = T.get(q.s), v = foGet('v.' + q.v), h = v && foGet('h.' + v.h), F = FO_ASKS[q.k]; push(i ? B : A, { k: 'ask' + k, icon: 'message-circle', text: `Somebody in ${t.row.n} asks for ${F.w}.`, at: h ? _dwDoor(h) : [t.x, t.y], task: q.k === 'peace' ? 'Garden: a word between two neighbours' : `Garden: ${F.w} for the town` }); });
    const up = foKeys('h.').filter(k => foHouseDone(foGet(k)) < 1); if (up.length) { const h = foGet(up[0]); push(A, { k: 'up', icon: 'hammer', text: up.length === 1 ? (h.nm ? `${h.nm} is still going up.` : 'A house of yours is still going up.') : `${up.length} houses are going up.`, at: _dwDoor(h), task: 'Garden: see to the house' }); }
    const N = dwNow(); if (N && N.left) push(A, { k: 'parcel', icon: 'package', text: `${N.left === 1 ? 'A parcel is' : N.left + ' parcels are'} waiting at ${N.spot.name}.`, at: [N.spot.x, N.spot.y] });
    const last = foKeys('nw.').sort().reverse().find(k => T.has(foGet(k).s)); if (last) { const w = foNewsWords(last), t = T.get(foGet(last).s); if (w) push(A, { k: 'news', icon: 'newspaper', text: w, at: [t.x, t.y] }); }
    if (N && N.S.band) push(B, { k: 'band', icon: 'music', text: `There is music at ${N.spot.name}.`, at: [N.spot.x, N.spot.y] });
  }
  try { const n = ulNext(1)[0]; if (n && n[1].n / n[1].of >= .5) push(A, { k: 'next', icon: 'award', text: `${n[0].name}: ${ulHow(n[0]).replace(/^./, c => c.toLowerCase())}${n[0].fact === 'stage' ? '' : `, ${n[1].n} so far`}.`, page: n[0].ch }); } catch (e) { /* not counted yet */ }
  return A.concat(B).slice(0, max || 4);
}
/** In front of a house's door, two steps out (cells). */
const _dwDoor = (h) => { const a = h.t * Math.PI / 180, f = h.d / 200 + 1.6; return [h.x / 100 - Math.sin(a) * f, h.y / 100 + Math.cos(a) * f / .8]; };
function dwToday(line, after) {
  if (!line || !line.task) return false; const key = todayStr() + line.k; _dwn.put.add(key); const id = addCustomTask(line.task, todayStr(), 'p0', [], null, 'none'); if (!id) { _dwn.put.delete(key); return false; }
  toast('On today’s list', { kind: 'ok', icon: 'list-todo', action: { label: 'Undo', run: () => { _dwn.put.delete(key); undo(); if (after) after(); } } }); if (after) after(); return id;
}
/** Is it on today's list already (put there from here)? */
function _dwOn(line) { return _dwn.put.has(todayStr() + line.k); }
function dwNewsEl(L, again) {
  const ul = _gdpEl('ul', 'dwn'); for (const q of L) {
    const li = _gdpEl('li', 'dwn-i'), b = _gdpEl('button', 'dwn-go'); b.type = 'button'; b.innerHTML = icon(q.icon, 'i-sm') + `<span>${esc(q.text)}</span>`; b.title = q.page ? 'Open the catalogue' : 'Go there'; b.onclick = () => q.page ? ulOpenPage(q.page) : dwGo(q.at[0], q.at[1]); li.appendChild(b);
    if (q.task) { const on = _dwOn(q), t = _gdpEl('button', 'dwn-t'); t.type = 'button'; t.innerHTML = icon(on ? 'check' : 'plus', 'i-sm') + `<span>${on ? 'On today' : 'Today'}</span>`; t.disabled = on; t.title = on ? 'It is on today’s list' : 'Put it on today’s list'; t.setAttribute('aria-label', t.title + ': ' + q.text); t.onclick = () => dwToday(q, again); li.appendChild(t); } ul.appendChild(li);
  } return ul;
}
registerHomeWidget({
  id: 'valenews', title: 'From the vale', icon: 'newspaper', group: 'fun', order: 266, fresh: true, sizes: ['s', 'm'], defaultSize: 's', defaultHidden: true,
  description: 'What happened in your town, what is ripe and who asks for something. One click takes you there', emptyHint: 'Shows when your garden has something to say', aliases: ['vale', 'village', 'town news', 'from the garden', 'fleetwater', 'requests', 'ripe', 'parcels'],
  refreshKey: () => { try { return dwNews(5).map(q => q.k + q.text + (_dwOn(q) ? 1 : 0)).join('|'); } catch (e) { return ''; } },
  render(el, ctx) {
    ctx = ctx || {}; if (gardenFun() === 'off' && !ctx.preview) return false; let L = []; try { L = dwNews(ctx.size === 'm' ? 5 : 3); } catch (e) { L = []; } if (!L.length && !ctx.preview) return false; if (!L.length) L = [{ k: 'a', icon: 'message-circle', text: 'Somebody in your town asks for a bench.', page: 'mark' }, { k: 'b', icon: 'shopping-basket', text: 'Three things are ripe.', page: 'mark' }];
    const card = document.createElement('section'); card.className = 'card home-card dwn-home'; card.innerHTML = `<div class="card-h">${icon('newspaper')}<h3>From the vale</h3></div><div class="card-b"></div>`; const b = card.querySelector('.card-b'), draw = () => { b.textContent = ''; b.appendChild(dwNewsEl(L, draw)); const T = ulTitle(); if (T && ctx.size === 'm') b.appendChild(_gdpEl('p', 'muted dwn-title', `You are known there as ${T}.`)); }; draw(); el.appendChild(card); return true;
  },
});
if (typeof gardenAlmanacTab === 'function') { const f = gardenAlmanacTab; gardenAlmanacTab = function (el, m) { f.apply(this, arguments); try { if (m && m.visit) return; const L = dwNews(6); if (!L.length) return; const C = _gcpCard('From the vale', 'newspaper'), draw = () => { const o = C.querySelector('.dwn'); if (o) o.remove(); C.appendChild(dwNewsEl(L, draw)); }; draw(); const cards = el.querySelector('.gpg-cards') || el; cards.insertBefore(C, cards.firstChild); } catch (e) { /* the board as it was */ } }; }   // eslint-disable-line no-func-assign
