/* ============================================================
   THE UNDERSTORY, the Seed Wall: one wall of the potting shed. A hundred small drawers, a few of them real; every thing learned is a seed packet.
     usWallOpen(), usWallClose()
   Drag a packet out of its drawer and pin it; move it; write on it; pull twine from its nail to another packet and pick the knot. The wall is
   everyone's here: what a friend does shows at once. Keys: Tab to a packet, arrows move it, Enter turns it over, T ties, Esc closes.
   A right tie holds, and grows a packet. A wrong one slips by morning, and nobody says anything about it.
   Drawn when it changes, never on a frame. Words people wrote are set as text.
   ============================================================ */
const _usw = { el: null, off: null, pk: new Map(), drag: null, tie: '', open: '', tour: 0, ro: null, held: 0 };
const US_KNOTWORDS = [['time', 'Same time'], ['hand', 'Same hand'], ['person', 'Same person'], ['not', 'One of these is not so']];
const US_KNOTART = { time: 'M4 14C10 4 18 4 24 14S38 24 44 14M14 6l20 16', hand: 'M4 14h12c8 0 8-10 0-10s-8 20 6 20h22', person: 'M4 14c8-14 20-14 20 0s-12 14-12 0 22-14 32 0', not: 'M4 14h14M30 14h14M18 6l12 16M30 6L18 22' };
/** The picture on a packet: ink and a little wash, 64 by 64. */
const US_PICS = (() => {
  const k = 'stroke="#3a2c20" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"', q = (d, f) => `<path d="${d}" fill="${f || 'none'}" ${k}/>`, book = (c) => q('M10 14Q22 8 32 15Q42 8 54 14V50Q42 45 32 51Q22 45 10 50Z', c) + q('M32 15V51M16 22q8-3 12 0M16 30q8-3 12 0M36 22q8-3 12 0M36 30q8-3 12 0');
  return {
    slug: q('M8 46Q6 34 20 32Q36 30 44 20L50 12M44 20L56 16M8 46H48Q56 40 50 28', '#b9b08a') + q('M4 52h30', ''), bag: q('M12 26h40v26q-20 8-40 0z', '#8a5534') + q('M12 26q20 16 40 0M20 26Q22 6 32 6T44 26M28 38h8v6h-8z', ''), lamp: q('M28 58L30 28h4l2 30z', '#5a6266') + q('M22 28L20 12h24l-2 16z', '#ffd77a') + q('M18 12L32 4l14 8zM12 52q8-4 14 0M38 52q8-4 14 0', '#5a6266'), marrow: q('M8 38Q6 24 24 24T54 26Q60 36 46 42T8 38Z', '#6f9a44') + q('M12 34Q30 24 54 32M54 28l6-6', ''),
    stone: q('M16 56Q12 16 32 12Q52 16 48 56Z', '#a8a497') + q('M32 26v18', ''), calendar: q('M12 14h40v40H12z', '#f2e6c4') + q('M12 14h40v10H12z', '#b5523a') + q('M20 32h6M30 32h6M40 32h6M20 42h6', '') + q('M30 41h7', ''), badge: q('M32 8l8 10 14 2-8 12 4 16-18-6-18 6 4-16L10 20l14-2z', '#c9a24c') + q('M24 30h16M27 36h10', ''), wave: q('M6 24q8-8 16 0t16 0 16 0M6 36q8-8 16 0t16 0 16 0M6 48q8-8 16 0t16 0 16 0', ''),
    jumper: q('M20 14Q32 22 44 14L58 24L52 34L46 30V54H18V30L12 34L6 24Z', '#5d8a4e') + q('M24 40h16l-3 6h-10zM32 40V30l7 8', '#e6dcc0'), book: book('#eadfbe'), boat: q('M8 40H56Q50 54 32 54T8 40Z', '#a8683c') + q('M32 40V10L50 34H32M32 14L18 34H32', '#eee2c0'), photo: q('M10 10h44v46H10z', '#f4ecd6') + q('M15 15h34v28H15z', '#8b7a5e') + '<circle cx="27" cy="26" r="5" fill="#e6d7b4"/><path d="M19 43q8-16 16 0zM35 43q4-10 10 0z" fill="#3e342a"/><circle cx="40" cy="31" r="4" fill="#e6d7b4"/>',
    wool: '<circle cx="30" cy="34" r="20" fill="#5d8a4e" ' + k + '/>' + q('M14 26Q30 20 46 28M12 36Q30 28 49 38M18 48Q30 36 44 46M46 46q12 8 14-4', ''), talk: q('M8 14h48v26H32L20 52V40H8z', '#f4ecd6') + q('M16 22h30M16 30h22', ''), page: q('M16 8h28l8 8v42H16z', '#f2e6c4') + q('M22 22h22M22 30h22M22 38h14M44 8v8h8', ''), cap: q('M12 34Q12 14 32 14T52 34Z', '#2f4a7a') + q('M8 34h48l-4 8H12z', '#22365a') + q('M28 26h8v6h-8z', '#c9a24c'),
    letter: q('M8 16h48v34H8z', '#f4e8c8') + q('M8 16L32 36L56 16', '') + '<circle cx="32" cy="38" r="6" fill="#a83a34" ' + k + '/>', jar: q('M18 18h28q6 6 6 14v18q0 6-6 6H18q-6 0-6-6V32q0-8 6-14z', '#b9cdb8') + q('M17 8h30v10H17z', '#8a4a34'), peg: q('M6 16h52v10H6z', '#8a5a34') + q('M20 26v14q0 6 7 5M42 26v14q0 6 7 5', ''), coat: q('M24 10h16l14 14-6 8-4-3v27H20V29l-4 3-6-8z', '#e6b928') + q('M32 14v42', ''),
    comb: q('M14 12h36v14H14z', '#caa24a') + q('M18 26v22M24 26v26M30 26v26M36 26v26M42 26v26M47 26v22', ''), pear: q('M32 16Q42 18 42 30Q54 40 44 52Q32 60 20 52Q10 40 22 30Q22 18 32 16Z', '#b8bb52') + q('M32 16q0-8 6-10', ''), lane: q('M26 8h12L58 58H6z', '#a08c68') + q('M32 14v6M32 28v8M32 46v8', ''), bell: q('M14 46Q20 40 20 26Q22 12 32 12T44 26Q44 40 50 46Z', '#d9a53a') + q('M28 50q4 6 8 0M32 12V6', ''),
    net: q('M10 10Q32 20 54 10L46 54H18Z', '#d9cba4') + q('M20 14L36 54M34 16L24 54M46 13L44 54M14 28H51M16 42H48', ''), form: q('M14 8h36v48H14z', '#e9efe6') + q('M20 18h24M20 26h24M20 34h14', '') + q('M36 42h10v8H36z', '#b5523a'), clock: '<circle cx="32" cy="32" r="23" fill="#f2e6c4" ' + k + '/>' + q('M32 32V16M32 32l10 6M32 11v3M53 32h-3M32 53v-3M11 32h3', ''), map: q('M8 14l16-4 16 6 16-4v38l-16 4-16-6-16 4z', '#dfd2a4') + q('M24 10v38M40 16v38M14 40q10-14 20-6t18-10', ''),
    latch: q('M10 10h16v44H10z', '#8a5a34') + q('M20 26h30v8H20zM44 18v24', '#5a6266'), drawer: q('M8 18h48v32H8z', '#a57440') + q('M14 24h36v20H14z', '#8a5a34') + '<circle cx="32" cy="34" r="4" fill="#d9b45c" ' + k + '/>', handle: q('M16 50V20h30', '') + q('M44 14h10v12H44zM10 48h12v8H10z', '#5a6266'),
  };
})();
function _usPic(id) { return `<svg viewBox="0 0 64 64" aria-hidden="true">${US_PICS[id] || US_PICS.page}</svg>`; }
function _usDayWords(d) { const n = _wdDaysBetween(d, _usToday()); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? n + ' days ago' : Math.round(n / 7) + ' weeks ago'; }
/** Whose a packet is, in words. */
function _usWhoseWords(p) { return p.whose ? `It is ${_usName(p.whose)}’s.` : 'It is yours to tell.'; }

function usWallClose() { const W = _usw; if (!W.el) return; clearTimeout(W.tour); W.tour = 0; if (W.off) W.off(); if (W.ro) W.ro.disconnect(); const el = W.el; W.el = W.off = W.ro = W.drag = null; W.tie = W.open = ''; W.pk.clear(); el.classList.add('is-off'); setTimeout(() => el.remove(), usCalm() ? 0 : 260); const b = _usBox(); try { b.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
function usWallOpen() {
  if (_usw.el || !usDark()) return; usCardClose(); const el = _usw.el = _usE('section', 'us-wall'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The Seed Wall'); el.tabIndex = -1;
  const top = _usE('header', 'us-wtop'), h = _usE('h2', '', 'The Seed Wall'), say = _usE('p', 'us-wsay'); say.setAttribute('aria-live', 'polite'); const tools = _usE('div', 'us-wtools');
  tools.append(_usBtn('Walk me through it', _usWallTour), _usBtn('Her cards', () => usTinOpen()), _usBtn('That evening', () => usEveningOpen()), _usBtn('Close', usWallClose, 'is-main')); top.append(h, say, tools);
  const body = _usE('div', 'us-wbody'), dr = _usE('div', 'us-drawers'), sc = _usE('div', 'us-boardwrap'), board = _usE('div', 'us-board'); dr.setAttribute('role', 'group'); dr.setAttribute('aria-label', 'Drawers'); board.setAttribute('role', 'group'); board.setAttribute('aria-label', 'Pinned packets');
  board.innerHTML = '<svg class="us-twine" aria-hidden="true"></svg><div class="us-knots"></div>'; sc.appendChild(board); body.append(dr, sc); el.append(top, body, _usE('div', 'us-back')); el.querySelector('.us-back').hidden = true;
  for (const k of ['pointerdown', 'wheel', 'click', 'keydown', 'keyup']) el.addEventListener(k, (ev) => ev.stopPropagation()); el.addEventListener('keydown', _usWallKey); el.addEventListener('pointermove', _usWallMove); el.addEventListener('pointerup', _usWallUp); el.addEventListener('pointercancel', () => { _usw.drag = null; _usWallPaint(); });
  _usBox().appendChild(el); requestAnimationFrame(() => el.classList.add('is-in')); _usw.off = usOnChange(_usWallPaint); _usw.ro = new ResizeObserver(() => _usTwine()); _usw.ro.observe(board); _usWallPaint(); el.focus({ preventScroll: true });
}
function _usWallSay(t) { const e = _usw.el && _usw.el.querySelector('.us-wsay'); if (e) e.textContent = t || ''; }

/* ---------- drawing it (only what changed) ---------- */
function _usPktFace(id, row) {
  const p = _usData().packets[id], down = !!row.dn, b = _usE('div', 'us-pkt'); b.dataset.id = id; b.tabIndex = 0; b.setAttribute('role', 'button'); b.style.setProperty('--turn', ((gardenHash('usp|' + id) >>> 0) % 70 / 10 - 3.5).toFixed(1) + 'deg'); b.style.setProperty('--tone', ['#efe2bd', '#ead9ae', '#f1e6c9', '#e6dcb8'][(gardenHash('ust|' + id) >>> 0) % 4]);
  if (down) { b.classList.add('is-down'); b.innerHTML = '<span class="us-pseal"></span>'; b.appendChild(_usE('span', 'us-pline', row.b === usMyTag() ? 'You were told something, and asked not to say.' : `${usWho(row.b)[0].toUpperCase() + usWho(row.b).slice(1)} was told something, and asked not to say.`)); b.setAttribute('aria-label', 'A packet, face down'); }
  else { b.innerHTML = `<span class="us-ppic">${_usPic(p.pic)}</span>`; b.appendChild(_usE('span', 'us-pline', p.line)); if (row.w) b.appendChild(_usE('span', 'us-pwrote', row.w)); if (p.whose) b.appendChild(_usE('span', 'us-pwhose', _usName(p.whose) + '’s')); b.setAttribute('aria-label', p.line); }
  const nail = _usE('span', 'us-nail'); nail.title = 'Pull twine from here to another packet'; b.appendChild(nail);
  b.addEventListener('pointerdown', (ev) => _usWallDown(ev, id)); return b;
}
function _usWallPaint() {
  const W = _usw; if (!W.el) return; if (!usDark()) { usWallClose(); return; } const D = _usData(), ids = usKeys('pk.').map(k => k.slice(3)).filter(id => D.packets[id]), board = W.el.querySelector('.us-board'), dr = W.el.querySelector('.us-drawers'), seen = new Set();
  const loose = []; for (const id of ids) { const r = usGet('pk.' + id), sig = [r.dn, r.w, r.b].join('|'); seen.add(id); let e = W.pk.get(id); if (!e || e.sig !== sig) { const n = _usPktFace(id, r); if (e) e.el.replaceWith(n); e = { el: n, sig, fresh: !e }; W.pk.set(id, e); } if (r.x == null) { loose.push(id); continue; }
    if (W.drag && W.drag.id === id && W.drag.on) continue; if (e.el.parentNode !== board) board.appendChild(e.el); e.el.style.left = r.x / 100 + '%'; e.el.style.top = r.y / 100 + '%'; e.el.classList.toggle('is-tying', W.tie === id); }
  for (const [id, e] of W.pk) if (!seen.has(id)) { e.el.remove(); W.pk.delete(id); }
  // the drawers: a hundred, a few of them real; a real one stands open with its packet
  const act = usAct(), key = loose.join(',') + '|' + act; if (dr.dataset.key !== key || loose.some(id => W.pk.get(id).el.parentNode !== dr && !W.pk.get(id).el.closest('.us-drawer')) && !(W.drag && W.drag.on)) {
    dr.dataset.key = key; dr.textContent = ''; const total = Math.max(40, loose.length + 24), slots = new Map(); loose.forEach((id) => { let i = (gardenHash('usd|' + id) >>> 0) % total; while (slots.has(i)) i = (i + 7) % total; slots.set(i, id); });
    const real = [], shut = []; for (let i = 0; i < total; i++) { const d = _usE('div', 'us-drawer'); if (slots.has(i)) { d.classList.add('is-open'); d.appendChild(W.pk.get(slots.get(i)).el); real.push(d); } else { d.innerHTML = '<i></i>'; d.style.setProperty('--k', (gardenHash('usk|' + i) >>> 0) % 5); shut.push(d); } W.pk.forEach(e => { if (e.el.closest('.us-drawer')) { e.el.style.left = e.el.style.top = ''; } }); }
    dr.append(...real, ...shut);
  }
  board.classList.toggle('is-empty', !ids.some(id => usGet('pk.' + id).x != null)); if (!W.tour && !W.tie) _usWallSay(ids.length ? loose.length ? 'Drag a packet on to the wall. Pull twine from its nail to tie it to another.' : '' : 'Nothing here yet. Things turn up while you dig, fish, mend and post.');
  if (W.open && !usHas(W.open)) _usBackClose(); _usTwine();
}
/** The twine, in the board's own pixels: it sags, a loose tie swings, a right one is taut. */
function _usTwine() {
  const W = _usw; if (!W.el) return; const board = W.el.querySelector('.us-board'), sv = board.querySelector('.us-twine'), kn = board.querySelector('.us-knots'), w = board.clientWidth, h = board.clientHeight; sv.setAttribute('viewBox', `0 0 ${w} ${h}`); let s = ''; kn.textContent = '';
  const at = (id) => { const D = W.drag; if (D && D.on && D.id === id && !D.twine) return [D.x, D.y]; const r = usGet('pk.' + id); return r && r.x != null ? [r.x / 10000 * w, r.y / 10000 * h + 4] : null; };
  const line = (a, b, ok) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = ok ? d * .03 : 18 + d * .12, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag; const path = `M${a[0]} ${a[1]}Q${mx} ${my + sag} ${b[0]} ${b[1]}`; s += `<path d="${path}" class="us-tw0"/><path d="${path}" class="us-tw1${ok ? ' is-ok' : ''}"/><path d="${path}" class="us-tw2"/>`; return [mx, my]; };
  for (const k of usKeys('ti.')) { const [a, b] = k.slice(3).split('~'), r = usGet(k), A = at(a), B = at(b); if (!A || !B) continue; const m = line(A, B, r.ok), g = _usE('button', 'us-knot' + (r.ok ? ' is-ok' : '')); g.type = 'button'; g.style.left = m[0] + 'px'; g.style.top = m[1] + 'px'; g.innerHTML = `<svg viewBox="0 0 48 28" aria-hidden="true"><path d="${US_KNOTART[r.k]}"/></svg>`; g.appendChild(_usE('span', '', US_WORDS[r.k])); g.setAttribute('aria-label', US_WORDS[r.k] + (r.ok ? '. It holds.' : '. Cut the twine')); if (!r.ok) g.addEventListener('click', (ev) => { ev.stopPropagation(); usDo({ o: 'cut', k: a, a: b }); }); kn.appendChild(g); }
  const D = W.drag; if (D && D.twine && D.on) { const A = at(D.id); if (A) line(A, [D.x, D.y], false); } sv.innerHTML = s;
}

/* ---------- hands ---------- */
function _usBoardXY(ev) { const b = _usw.el.querySelector('.us-board').getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top, b.width, b.height]; }
function _usWallDown(ev, id) {
  if (ev.button > 0 || _usw.drag) return; const e = _usw.pk.get(id); if (!e) return; const nail = !!ev.target.closest('.us-nail') && usGet('pk.' + id).x != null, r = e.el.getBoundingClientRect(); _usw.drag = { id, p: ev.pointerId, sx: ev.clientX, sy: ev.clientY, dx: ev.clientX - (r.left + r.width / 2), dy: ev.clientY - r.top, twine: nail, on: false, x: 0, y: 0, touch: ev.pointerType === 'touch', inDrawer: !!e.el.closest('.us-drawer') };
  try { _usw.el.setPointerCapture(ev.pointerId); } catch (e2) { /* fine */ }
}
function _usWallMove(ev) {
  const D = _usw.drag; if (!D || ev.pointerId !== D.p) return; if (!D.on) { if (Math.hypot(ev.clientX - D.sx, ev.clientY - D.sy) < 6) return; D.on = true; if (!D.twine) { const e = _usw.pk.get(D.id).el; e.classList.add('is-held'); _usw.el.querySelector('.us-board').appendChild(e); } _usw.el.classList.toggle('is-twining', D.twine); }
  const [x, y] = _usBoardXY(ev); D.x = D.twine ? x : x - D.dx; D.y = D.twine ? y : y - D.dy; if (!D.twine) { const e = _usw.pk.get(D.id).el; e.style.left = D.x + 'px'; e.style.top = D.y + 'px'; } if (!D.raf) D.raf = requestAnimationFrame(() => { D.raf = 0; if (_usw.drag === D) _usTwine(); });
}
function _usWallUp(ev) {
  const D = _usw.drag; if (!D || ev.pointerId !== D.p) return; _usw.drag = null; _usw.el.classList.remove('is-twining'); const e = _usw.pk.get(D.id); if (e) e.el.classList.remove('is-held');
  if (!D.on) { if (D.twine) _usTieStart(D.id); else if (_usw.tie && _usw.tie !== D.id) _usTiePick(_usw.tie, D.id); else _usBackOpen(D.id); return; }
  const [x, y, w, h] = _usBoardXY(ev);
  if (D.twine) { const hit = document.elementsFromPoint(ev.clientX, ev.clientY).map(n => n.closest && n.closest('.us-pkt')).find(n => n && n.dataset.id !== D.id && n.closest('.us-board')); if (hit) _usTiePick(D.id, hit.dataset.id); _usTwine(); return; }
  if (x < -10 || y < -30 || x > w + 10 || y > h + 30) { if (!D.inDrawer) usDo({ o: 'unpin', k: D.id }); else { _usw.el.querySelector('.us-drawers').dataset.key = ''; _usWallPaint(); } return; }
  usDo({ o: 'pin', k: D.id, x: Math.round(Math.max(400, Math.min(9600, D.x / w * 10000))), y: Math.round(Math.max(150, Math.min(8300, D.y / h * 10000))) }); _usCue({ sc: { id: 'wall' } }, 'tap'); _usWallPaint();
}
function _usWallKey(ev) {
  const k = ev.key, on = document.activeElement && document.activeElement.closest && document.activeElement.closest('.us-pkt'), typing = /^(INPUT|TEXTAREA)$/.test(ev.target.tagName); if (k === 'Escape') { ev.preventDefault(); if (_usw.open) _usBackClose(); else if (_usw.tie) { _usw.tie = ''; _usWallPaint(); } else usWallClose(); return; }
  if (k === 'Tab') { const f = [...(_usw.open ? _usw.el.querySelector('.us-back') : _usw.el).querySelectorAll('button, input, .us-pkt')].filter(x => x.getClientRects().length); if (f.length) { const i = f.indexOf(document.activeElement); ev.preventDefault(); f[(i + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } return; }
  if (typing || !on) return; const id = on.dataset.id, r = usGet('pk.' + id);
  if (k === 'Enter' || k === ' ') { ev.preventDefault(); if (_usw.tie && _usw.tie !== id) _usTiePick(_usw.tie, id); else _usBackOpen(id); } else if (k === 't' || k === 'T') { ev.preventDefault(); if (r.x != null) _usTieStart(id); } else if (/^Arrow/.test(k)) { ev.preventDefault(); const x = r.x == null ? 5000 : r.x, y = r.y == null ? 3000 : r.y, d = { ArrowLeft: [-250, 0], ArrowRight: [250, 0], ArrowUp: [0, -350], ArrowDown: [0, 350] }[k]; usDo({ o: 'pin', k: id, x: Math.max(400, Math.min(9600, x + d[0])), y: Math.max(150, Math.min(8300, y + d[1])) }); setTimeout(() => { const e = _usw.pk.get(id); if (e) e.el.focus(); }, 80); }
}

/* ---------- tying ---------- */
function _usTieStart(id) { _usw.tie = id; _usBackClose(); _usWallPaint(); _usWallSay('Now pick the other packet.'); }
function _usTiePick(a, b) {
  _usw.tie = ''; _usWallPaint(); const box = _usw.el.querySelector('.us-back'); box.hidden = false; _usw.open = 'tie'; box.textContent = ''; const D = _usData().packets, c = _usE('div', 'us-knotcard'); c.append(_usE('p', 'us-kq', D[a].line), _usE('p', 'us-kand', 'and'), _usE('p', 'us-kq', D[b].line)); const row = _usE('div', 'us-krow');
  for (const [k, words] of US_KNOTWORDS) { const g = _usBtn('', () => { _usBackClose(); _usTied(a, b, k); }, 'us-kb'); g.innerHTML = `<svg viewBox="0 0 48 28" aria-hidden="true"><path d="${US_KNOTART[k]}"/></svg>`; g.appendChild(_usE('span', '', words)); row.appendChild(g); } c.append(row, _usBtn('Leave them', _usBackClose, 'is-quiet')); box.appendChild(c); row.firstChild.focus();
}
function _usTied(a, b, k) {
  const key = usTieKey(a, b); usDo({ o: 'tie', k: a, a: b, b: k }); setTimeout(() => { if (!_usw.el) return; const r = usGet(key); if (r && r.ok) { _usCue({ sc: { id: 'wall' } }, 'latch'); const T = usTieRight(a, b, k); if (T && T.grow) { const e = _usw.pk.get(T.grow); if (e) { e.el.classList.add('is-grown'); setTimeout(() => e.el.classList.remove('is-grown'), 1800); } _usWallSay(_usData().packets[T.grow].line); _usw.held = performance.now(); } } else _usCue({ sc: { id: 'wall' } }, 'thread'); }, _usRole() === 'own' ? 90 : 700);
}

/* ---------- the back of a packet ---------- */
function _usBackClose() { const W = _usw; if (!W.el || !W.open) return; const id = W.open; W.open = ''; const b = W.el.querySelector('.us-back'); b.hidden = true; b.textContent = ''; const e = W.pk.get(id); (e ? e.el : W.el).focus({ preventScroll: true }); }
function _usBackOpen(id) {
  const W = _usw, r = usGet('pk.' + id), p = _usData().packets[id], box = W.el.querySelector('.us-back'); if (!r || !p) return; W.open = id; box.hidden = false; box.textContent = ''; const c = _usE('div', 'us-bcard'); box.onclick = (ev) => { if (ev.target === box) _usBackClose(); }; const go = _usE('div', 'us-card-go');
  if (r.dn) { const mine = r.b === usMyTag(); c.appendChild(_usE('p', 'us-bline', mine ? p.line : 'It is face down. It is theirs to turn over, or not.')); if (mine) go.appendChild(_usBtn('Turn it over for everyone', () => { usDo({ o: 'turn', k: id }); _usBackClose(); }, 'is-main')); go.appendChild(_usBtn(mine ? 'Leave it face down' : 'All right', _usBackClose)); c.appendChild(go); box.appendChild(c); go.firstChild.focus(); return; }
  c.insertAdjacentHTML('beforeend', `<div class="us-bpic">${_usPic(p.pic)}</div>`); c.appendChild(_usE('p', 'us-bline', p.line)); const from = r.t ? `${_usName(r.t)} told ${r.b === usMyTag() ? 'you' : usWho(r.b)}, ${_usDayWords(r.d)}.` : `${r.b === usMyTag() ? 'You' : usWho(r.b)[0].toUpperCase() + usWho(r.b).slice(1)} found it, ${_usDayWords(r.d)}.`; c.append(_usE('p', 'us-bwho', from), _usE('p', 'us-bwho is-whose', _usWhoseWords(p)));
  const lab = _usE('label', 'us-bwrite'); lab.appendChild(_usE('span', '', 'Write on it')); const inp = _usE('input'); inp.type = 'text'; inp.maxLength = US_TEXT_MAX; inp.value = r.w || ''; inp.setAttribute('autocomplete', 'off'); lab.appendChild(inp); c.appendChild(lab); const save = () => { const t = usText(inp.value); if (t !== (usGet('pk.' + id) || {}).w && (t || (usGet('pk.' + id) || {}).w)) usDo({ o: 'write', k: id, t }); }; inp.addEventListener('change', save); inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { save(); _usBackClose(); } });
  if (r.x != null) { go.append(_usBtn('Tie it to another', () => { save(); _usTieStart(id); }, 'is-main'), _usBtn('Put it back in its drawer', () => { save(); usDo({ o: 'unpin', k: id }); _usBackClose(); })); } else go.appendChild(_usBtn('Pin it to the wall', () => { save(); const n = usKeys('pk.').filter(k => usGet(k).x != null).length; usDo({ o: 'pin', k: id, x: 1000 + (n * 1730) % 8000, y: 600 + (Math.floor(n / 5) * 2300 + (n % 2) * 700) % 7000 }); _usBackClose(); }, 'is-main')); go.appendChild(_usBtn('Done', () => { save(); _usBackClose(); }, 'is-quiet')); c.appendChild(go); box.appendChild(c); go.firstChild.focus();
}
/* ---------- for someone who has just arrived: the packets light up in the order they were learned ---------- */
function _usWallTour() {
  const W = _usw; if (W.tour) { clearTimeout(W.tour); W.tour = 0; for (const e of W.pk.values()) e.el.classList.remove('is-lit'); W.el.classList.remove('is-tour'); _usWallPaint(); return; } const D = _usData().packets, order = Object.keys(D), ids = usKeys('pk.').map(k => k.slice(3)).filter(id => D[id] && !usGet('pk.' + id).dn).sort((a, b) => usGet('pk.' + a).d < usGet('pk.' + b).d ? -1 : usGet('pk.' + a).d > usGet('pk.' + b).d ? 1 : order.indexOf(a) - order.indexOf(b)); if (!ids.length) return; W.el.classList.add('is-tour'); let i = 0;
  const step = () => { if (!W.el) return; for (const e of W.pk.values()) e.el.classList.remove('is-lit'); if (i >= ids.length) { W.tour = 0; W.el.classList.remove('is-tour'); _usWallPaint(); return; } const e = W.pk.get(ids[i]), p = D[ids[i]]; if (e) { e.el.classList.add('is-lit'); e.el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: usCalm() ? 'auto' : 'smooth' }); } _usWallSay(p.line); i++; W.tour = setTimeout(step, 1500 + p.line.length * 45); }; step();
}

/* ============================================================
   THE LAMP HELD LOW. Something was rubbed out: hold the lamp low beside it and it stands up in the shadow.
     usLampOpen(id)   calendar, page, bark, stone (the words are in _usData().low)
   One holds the light and the others read: the lamp is shared while it is moved.
   ============================================================ */
const _uslow = { id: '', el: null, seen: 0, t: 0, sent: 0 };
function usLampOpen(id) {
  const L = _usData().low[id]; if (!L || !usDark()) return;
  usCard({ cls: 'us-low', title: L.title, actions: [{ label: 'Put the lamp down', primary: true }], onClose: () => { clearInterval(_uslow.t); _uslow.id = ''; _uslow.el = null; }, body(el) {
    const s = _usE('div', 'us-lowpage is-' + L.kind), top = _usE('div', 'us-lowtop'); for (const t of L.top) top.appendChild(_usE('p', '', t)); const u = _usE('p', 'us-lowunder', L.under); u.setAttribute('aria-hidden', 'true'); s.append(top, u, _usE('i', 'us-lowlamp')); el.appendChild(s); const r = _usE('input', 'us-lowslide'); r.type = 'range'; r.min = 0; r.max = 100; r.value = 10; r.setAttribute('aria-label', 'How low the lamp is held'); el.appendChild(r); _uslow.id = id; _uslow.el = s; _uslow.seen = 0;
    const live = _usE('p', 'us-card-note'); live.setAttribute('aria-live', 'polite'); live.textContent = 'Move the lamp down beside it.'; el.appendChild(live); _uslow.say = live; s.addEventListener('pointermove', (ev) => { const b = s.getBoundingClientRect(); _usLowSet((ev.clientX - b.left) / b.width, (ev.clientY - b.top) / b.height, true); r.value = Math.round((ev.clientY - b.top) / b.height * 100); }); r.addEventListener('input', () => _usLowSet(.5, r.value / 100, true)); _usLowSet(.5, .1);
    _uslow.t = setInterval(() => { if (_uslow.k > .55 && ++_uslow.seen === 5) { live.textContent = L.under; s.classList.add('is-read'); for (const p of L.pk) if (!usHas(p)) usDo({ o: 'learn', k: p }); } }, 250);
  } });
}
/** x along, y down (0 to 1): the lower the lamp, the longer the shadows. */
function _usLowSet(x, y, mine) { const s = _uslow.el; if (!s) return; x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); const k = _uslow.k = Math.max(0, Math.min(1, (y - .45) / .4)); s.style.setProperty('--lx', x * 100 + '%'); s.style.setProperty('--ly', y * 100 + '%'); s.style.setProperty('--low', k.toFixed(2)); s.style.setProperty('--sx', ((.5 - x) * 6).toFixed(1) + 'px'); const now = performance.now(); if (mine && now - _uslow.sent > 330 && (_usRole() === 'guest' || _usGuests().length)) { _uslow.sent = now; usDo({ o: 'stage', k: 'low-' + _uslow.id, x: Math.round(x * 10000), y: Math.round(y * 10000) }); } }
function _usLowMoved(c) { if (_uslow.id && c.k === 'low-' + _uslow.id && performance.now() - _uslow.sent > 900) _usLowSet((c.x || 0) / 10000, (c.y || 0) / 10000); }
