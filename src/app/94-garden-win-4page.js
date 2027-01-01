/* ============================================================
   ALL THE PRIZES on one page: yours to put to use, the others as a shape and one hint. Garden menu > Prizes.
     gardenPrizePage()      opens it
   A picture is drawn once by the 3D garden when its card comes into view (V.turn, src/vale3d/57g-win.js) and kept as a still; under the pointer it turns.
   ============================================================ */
const _gwpg = { show: 'all', still: new Map() };
const GWIN_TIER = Object.freeze({ own: '', both: 'Only won together', rare: 'A rare find', set: 'For a whole set' });
/** A prize on a canvas: still, or as its shape alone. */
function _gwpPic(r, has) {
  const px = 104, d = Math.min(2, window.devicePixelRatio || 1), c = gpEl('canvas', 'gwin-3d'), V = window.Vale3D, K = r.item; c.width = c.height = Math.round(px * d); c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true'); if (!V || !V.turn) return c;
  const put = (S, i) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(S.cv, i % S.cols * S.px, Math.floor(i / S.cols) * S.px, S.px, S.px, 0, 0, c.width, c.height); if (!has) { g.globalCompositeOperation = 'source-in'; g.fillStyle = getComputedStyle(c).color; g.fillRect(0, 0, c.width, c.height); } };
  const none = () => { const g = c.getContext('2d'); g.fillStyle = getComputedStyle(c).color; g.font = `400 ${c.width * .5}px "Vale Sign", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', c.width / 2, c.height * .55); };   // (never an empty place: until its shape has been taken)
  const first = () => { const q = _gwpg.still.get(K); if (!q) none(); if (q) { put(q, 0); return; } V.turn(K, (S) => { if (!S) return; const one = document.createElement('canvas'); one.width = one.height = S.px; one.getContext('2d').drawImage(S.cv, 2 % S.cols * S.px, 0, S.px, S.px, 0, 0, S.px, S.px); _gwpg.still.set(K, { cv: one, px: S.px, cols: 1, n: 1 }); if (c.isConnected) put(_gwpg.still.get(K), 0); }); };
  if (typeof IntersectionObserver === 'function') { const o = new IntersectionObserver((L) => { if (L.some(e => e.isIntersecting)) { o.disconnect(); first(); } }); o.observe(c); } else first();
  let on = 0; if (has) { c.onpointerenter = () => { if (!gardenMotionOn()) return; const me = ++on; V.turn(K, (S) => { if (!S) return; const t0 = performance.now(); const f = () => { if (me !== on || !c.isConnected) return; put(S, (2 + Math.floor((performance.now() - t0) / 90)) % S.n); requestAnimationFrame(f); }; f(); }); }; c.onpointerleave = () => { on++; const q = _gwpg.still.get(K); if (q) put(q, 0); }; }
  return c;
}
function _gwpFill(el) {
  el.textContent = ''; const all = [...GWIN_PRIZES.values()], has = new Map(all.map(r => [r.id, gardenPrizeHas(r.id)])), won = all.filter(r => has.get(r.id)).length, root = gpEl('div', 'gwin-page'), SHOW = { all: ['Everything', () => true], won: ['Yours', r => has.get(r.id)], both: ['Only won together', r => r.tier === 'both'], rare: ['Rare finds', r => r.tier === 'rare' || r.tier === 'set'] };
  root.append(gpEl('p', 'gp-lead', won ? `${won} of ${all.length} are yours. Every game has something to give, and something more for the two of you. Some things can be won in more than one place.` : 'Every game has something to give, and something more for the two of you. These are waiting.'));
  root.append(_gdxChips(Object.entries(SHOW).map(([k, [n, f]]) => [k, `${n} ${all.filter(f).length}`]), _gwpg.show, (k) => { _gwpg.show = k; gardenSfx('tab'); _gwpFill(el); }));
  const g = gpEl('div', 'gwin-grid'), L = all.filter(SHOW[_gwpg.show][1]).sort((a, b) => (has.get(b.id) ? 1 : 0) - (has.get(a.id) ? 1 : 0));
  for (const r of L) {
    const own = has.get(r.id), c = gpEl('div', 'gwin-card is-' + r.tier + (own ? ' is-won' : '')), t = gpEl('div', 'gwin-t'); c.dataset.id = r.id; if (GWIN_TIER[r.tier]) t.append(gpEl('small', '', GWIN_TIER[r.tier])); t.append(gpEl('b', '', own ? r.name : 'Not won yet'), gpEl('span', '', own ? (r.item.startsWith('decor:') && !(gardenHas(r.item) > 0) ? 'Standing in your garden' : gardenPrizeUse(r)) : r.hint));
    if (own && !(r.item.startsWith('decor:') && (gpVisiting() || !(gardenHas(r.item) > 0)))) t.append(uiButton({ label: gardenPrizeVerb(r), size: 'sm', onClick: () => { try { if (gardenPrizeTry(r) && !r.item.startsWith('look:') && !r.item.startsWith('hat:')) gardenPopupClose(); else gardenSfx('tab'); } catch (e) { console.error('[prizes]', e); } } }));
    c.append(_gwpPic(r, own), t); g.append(c);
  }
  if (!L.length) g.append(gpEl('p', 'muted', 'None yet. A good round of anything is a start.')); root.append(g); el.append(root);
}
function gardenPrizePage() { if (state.view !== 'garden' && !gpVisiting()) setView('garden'); setTimeout(() => gardenPopupOpen('prizes'), 0); }
{ const f = gardenB2Popup; gardenB2Popup = function (tab) { return tab === 'prizes' ? { title: 'Prizes', icon: 'gift', fill: (el) => _gwpFill(el) } : f.apply(this, arguments); }; }   // eslint-disable-line no-func-assign
