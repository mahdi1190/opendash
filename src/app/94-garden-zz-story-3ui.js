/* ============================================================
   THE UNDERSTORY, what a scene looks like on the screen: the bubble by whoever speaks, captions, written pages, choices, the LAUGH button,
   Pause (with the leaf card in a heavy scene) and Skip, always in the corner; and the small paper card everything else here uses (usCard).
   Keys: Space or Enter go on; 1 to 4 choose; Esc pauses; Tab and Enter reach everything. A click anywhere goes on.
   Words are always set as text, never as markup.
   ============================================================ */
function _usE(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _usBtn(label, run, cls) { const b = _usE('button', 'us-btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.addEventListener('click', (ev) => { ev.stopPropagation(); run(ev); }); return b; }
const US_LEAF = '<svg class="us-leaf" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C4 10 10 4 20.5 3.5 20.5 14 14.5 20 6.5 18.5" fill="#8fa06a" stroke="#4e5c38" stroke-width="1.3" stroke-linejoin="round"/><path d="M4 20.500C7 15 11 11 16 8" fill="none" stroke="#4e5c38" stroke-width="1.2" stroke-linecap="round"/></svg>';
/* ---------- the paper card ---------- */
/** o: {name, title, text | lines, note, small, leaf, cls, actions [{label, primary, quiet, run(close)}], body(el, close), onClose, keep}. One at a time. */
function usCard(o) {
  usCardClose(); const box = _usBox(), wrap = _usE('div', 'us-cardwrap' + (o.cls ? ' ' + o.cls : '')), el = _usE('div', 'us-card'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.title || o.name || 'A card'); el.tabIndex = -1;
  if (o.leaf) el.insertAdjacentHTML('beforeend', US_LEAF);
  if (o.name) el.appendChild(_usE('b', 'us-card-n', o.name)); if (o.title) el.appendChild(_usE('h2', 'us-card-t', o.title));
  for (const t of o.lines || (o.text ? [o.text] : [])) { const p = _usE('p', 'us-card-p'); const m = /^(.*)\*(.+)\*(.*)$/.exec(t); if (m) { p.append(m[1], _usE('b', '', m[2]), m[3]); } else p.textContent = t; el.appendChild(p); }
  const was = document.activeElement; let shut = false; const X = /\bcv-ask\b/.test(o.cls || '') && !o.own && !o.body && typeof _tahTell === 'function' ? { el, name: o.name || o.title || '', x: _gw.px, y: _gw.py, press: (i) => { const b = el.querySelectorAll('.us-card-go .us-btn')[i]; if (b) b.click(); else C.close(); } } : null;   // (a street scene's card: whoever is with you reads it too, and either of you answers)
  const close = () => { if (shut) return; shut = true; wrap.classList.add('is-off'); setTimeout(() => wrap.remove(), usCalm() ? 0 : 220); if (_usp.card === C) _usp.card = null; if (X) _tahOver(X); if (o.onClose) o.onClose(); try { const b = was && was.isConnected ? was : box; b.focus({ preventScroll: true }); } catch (e) { /* fine */ } };
  if (o.body) o.body(el, close);
  if (o.note) el.appendChild(_usE('p', 'us-card-note', o.note));
  if (o.actions) { const row = _usE('div', 'us-card-go'); for (const [i, a] of o.actions.entries()) row.appendChild(_usBtn(a.label, () => { if (X) _tahPressed(X, i); close(); if (a.run) a.run(close); }, a.primary ? 'is-main' : a.quiet ? 'is-quiet' : '')); el.appendChild(row); }
  if (o.small) el.appendChild(_usE('p', 'us-card-small', o.small));
  wrap.appendChild(el); for (const k of ['pointerdown', 'wheel', 'click']) wrap.addEventListener(k, (ev) => ev.stopPropagation());
  const C = { wrap, el, close, keep: !!o.keep }; _usp.card = C; box.appendChild(wrap); if (X) _tahTell(X, [o.name ? o.title : '', ...(o.lines || (o.text ? [o.text] : []))].filter(Boolean).join(' ').replace(/\*/g, ''), (o.actions || [{ label: 'Go on' }]).map(a => a.label)); _usKeysOn(); const f = el.querySelector('.us-btn.is-main') || el.querySelector('.us-btn'); (f || el).focus({ preventScroll: true }); return C;
}
function usCardClose() { if (_usp.card) { const C = _usp.card; _usp.card = null; C.close(); } }

/* ---------- keys, while a scene or a card is open ---------- */
function _usKeysOn() {
  if (_usp.keys) return; _usp.keys = true;
  window.addEventListener('keydown', (ev) => {
    const R = _usp.R, C = _usp.card, W = typeof _usw !== 'undefined' && _usw.el; if (!R && !C) return; if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) { return; }
    const dlg = document.querySelector('.modal[role="dialog"]'); if (dlg && dlg.getClientRects().length) return; const k = ev.key, use = () => { ev.preventDefault(); ev.stopPropagation(); };
    if (k === 'Tab') { const root = C ? C.el : _usp.el; if (!root) return; const f = [...root.querySelectorAll('button:not([disabled]), a[href], input, [tabindex="0"]')].filter(x => x.getClientRects().length); if (!f.length) return; const i = f.indexOf(document.activeElement); use(); f[(i + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return; }
    const onBtn = document.activeElement && document.activeElement.matches && document.activeElement.matches('.us-btn, .us-scene button, .us-card a, .us-card button');
    if (C && C.wrap.classList.contains('us-ask') && !onBtn) { if (/^(Enter|Escape| |[a-z])$|^Arrow/i.test(k)) use(); return; }   /* (the page that asks: nobody says yes to it by jumping. A click answers, or Tab and Enter) */
    if (C) { if (k === 'Escape') { use(); if (!C.keep) C.close(); } else if ((k === 'Enter' || k === ' ') && onBtn && C.el.contains(document.activeElement)) { ev.stopPropagation(); } else if (/^(Enter| |e)$/i.test(k) && !ev.repeat) { use(); const L = [...C.el.querySelectorAll('.us-card-go .us-btn')], b = k === 'Enter' || k === ' ' || L.length === 1 ? C.el.querySelector('.us-card-go .is-main') || (L.length === 1 ? L[0] : null) : null; if (b) b.click(); else if (L.length) L[0].focus({ preventScroll: true }); else if (!C.keep) C.close(); } else if (/^[a-z ]$|^Arrow|^Enter$/i.test(k)) use(); return; }
    if (W) return; if (k === 'Escape') { use(); _usPause(); return; }
    if (/^[1-9]$/.test(k)) { const b = _usp.el.querySelectorAll('.us-choice .us-btn')[Number(k) - 1]; use(); if (b) b.click(); return; }
    if (k === ' ' || k === 'Enter' || k === 'e' || k === 'E') { if (ev.repeat) { use(); return; } if (onBtn && k !== 'e' && k !== 'E') { ev.stopPropagation(); return; } use(); const one = _usp.el.querySelectorAll('.us-choice .us-btn'); if (one.length === 1) one[0].click(); else _usOn(); return; }
    if (/^Arrow|^[a-z]$|^Shift$/i.test(k)) use();   // (you stand and watch: walking and the tools rest)
  }, true);
}

/* ---------- the scene's own layer ---------- */
function _usPlayUi(R) {
  if (_usp.el) _usp.el.remove(); const box = _usBox(), el = _usp.el = _usE('div', 'us-scene'); el.setAttribute('role', 'region'); el.setAttribute('aria-label', R.sc.title);
  el.innerHTML = '<div class="us-stage" aria-hidden="true"></div><div class="us-theatre" aria-hidden="true" hidden></div><div class="us-shade"></div><p class="us-cap" aria-live="polite"></p><div class="us-page" aria-live="polite" hidden></div><div class="us-bubble" aria-live="polite" hidden><b></b><i></i><p></p><span class="us-tail"></span></div><div class="us-title" aria-live="assertive"></div><div class="us-choice" role="group" aria-label="What you can do"></div><div class="us-corner"></div><p class="us-hint">Space, or a click, to go on</p>';
  const c = el.querySelector('.us-corner'), p = _usBtn('Pause', _usPause, 'is-quiet'), s = _usBtn('Skip', usSceneSkip, 'is-quiet'); p.title = 'Esc'; c.append(p, s);
  el.addEventListener('click', (ev) => { if (!ev.target.closest('button, a, input, .us-pairs, .us-page a')) _usOn(); }); for (const k of ['pointerdown', 'wheel']) el.addEventListener(k, (ev) => ev.stopPropagation());
  box.classList.add('us-on'); box.appendChild(el); if (usMine('hinted')) el.querySelector('.us-hint').remove(); requestAnimationFrame(() => el.classList.add('is-in')); el.tabIndex = -1; el.focus({ preventScroll: true });
}
function _usPause() {
  const R = _usp.R; if (!R || R.paused) return; R.paused = true; _usp.el.classList.add('is-paused'); const go = () => { R.paused = false; if (_usp.el) _usp.el.classList.remove('is-paused'); if (_usp.R === R && R.held) { const f = R.held; R.held = null; f(); } };
  let done = false; const act = (fn) => () => { done = true; R.paused = false; fn(); };
  const acts = [{ label: 'Go on', primary: true }, { label: 'Skip this scene', run: act(usSceneSkip) }]; if (R.sc.heavy) acts.push({ label: 'Stop for today', run: act(() => { usMineSet('ofd.' + R.sc.id, _usToday()); _usRunStop(); }) });
  usCard({ cls: 'us-pause', title: 'Paused', leaf: R.sc.heavy, text: R.sc.heavy ? '' : R.sc.title, body: R.sc.heavy ? (el) => _usSupportInto(el) : null, actions: acts, onClose: () => { if (!done) go(); } });
}
/** Stop for today: nothing is given and nothing is lost; the scene waits for another day. */
function _usRunStop() { const R = _usp.R; if (!R) return; const id = R.sc.id; _usRunClose(); if (R.sync) { if (_usRole() === 'own') { const L = _usp.lead; if (L && L.id === id) { if (L.in.size > 1) _usLeadLeave(L, 'host', false); else { clearTimeout(L.t); _usp.lead = null; } } } else { _usbLeft(id, 'stop'); usDo({ o: 'leave', k: id, a: 'stop' }); } } gardenToast('Another day, then.', { icon: 'leaf' }); }

/* ---------- one line at a time ---------- */
function _usClearWords() { const el = _usp.el; if (!el) return; el.querySelector('.us-bubble').hidden = true; el.querySelector('.us-page').hidden = true; el.querySelector('.us-cap').textContent = ''; el.querySelector('.us-title').textContent = ''; el.querySelector('.us-choice').textContent = ''; _usTalk(null); cancelAnimationFrame(_usp.follow || 0); _usp.follow = 0; }
function _usCaption(R, t) { _usClearWords(); const c = _usp.el && _usp.el.querySelector('.us-cap'); if (c) { c.textContent = t; if (t && !usCalm()) c.animate([{ opacity: 0, transform: 'translate(-50%, 6px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 420, easing: 'ease-out' }); } }
function _usTalk(who) { const R = _usp.R; if (!R) return; const T = R.world ? _us3() : null; if (T) T.talk(who); usStageTalk(R, who); }
function _usShow(R, st) {
  const el = _usp.el; if (!el) return;
  if (st.t === 'cap') { _usCaption(R, st.s); return; }
  _usClearWords();
  if (st.t === 'page') { const p = el.querySelector('.us-page'); p.textContent = ''; for (const l of st.lines) p.appendChild(_usE('p', '', l)); p.hidden = false; p.classList.toggle('is-short', st.lines.length === 1 && st.lines[0].length < 40); if (!usCalm()) p.animate([{ opacity: 0, transform: 'translate(-50%, -46%) rotate(-1.6deg)' }, { opacity: 1, transform: 'translate(-50%, -50%) rotate(-.4deg)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)' }); return; }
  const b = el.querySelector('.us-bubble'); b.querySelector('b').textContent = _usNames(st.who); b.querySelector('i').textContent = st.how; b.querySelector('i').hidden = !st.how; b.querySelector('p').textContent = st.s; b.hidden = false; b.classList.toggle('is-loud', st.s.length > 8 && st.s === st.s.toUpperCase());
  const main = st.who[0] === 'all' ? '' : st.who.find(w => R.cast.has(w)) || ''; _usTalk(st.who[0] === 'all' ? 'all' : main || null); _usPlaceBubble(R, main); if (main) { const f = () => { if (_usp.R !== R || b.hidden) return; _usPlaceBubble(R, main); _usp.follow = requestAnimationFrame(f); }; _usp.follow = requestAnimationFrame(f); }
  if (!usCalm()) b.animate([{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  const h = el.querySelector('.us-hint'); if (h) { h.classList.add('is-on'); _usp.lines = (_usp.lines || 0) + 1; if (_usp.lines > 4) { h.remove(); usMineSet('hinted', 1); } }
}
/** The bubble over whoever speaks, kept on the screen; at the foot of it when they cannot be seen. */
function _usPlaceBubble(R, who) {
  const el = _usp.el, b = el && el.querySelector('.us-bubble'); if (!b) return; const W = el.clientWidth, H = el.clientHeight, bw = b.offsetWidth, bh = b.offsetHeight, T = R.world ? _us3() : null; let at = null;
  if (who) at = T ? T.head(who) : usStageHead(el, who); const tail = b.querySelector('.us-tail'), seen = at && at.x > -40 && at.x < W + 40 && at.y > 0 && at.y < H; b.classList.toggle('is-off', !seen);
  if (!seen) { b.style.transform = `translate(${Math.round((W - bw) / 2)}px, ${Math.round(H * .8 - bh)}px)`; return; }
  const x = Math.max(16, Math.min(W - bw - 16, at.x - bw * .4)), y = Math.max(H * .09, Math.min(H * .84 - bh, at.y - bh - 22)); b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; tail.style.left = Math.max(18, Math.min(bw - 34, at.x - x - 8)) + 'px'; tail.hidden = at.y < y + bh;
}
function _usTitle(R, t) { _usClearWords(); const e = _usp.el.querySelector('.us-title'); e.textContent = t; _usp.el.classList.add('is-titled'); if (!usCalm()) e.animate([{ opacity: 0, letterSpacing: '.34em' }, { opacity: 1, letterSpacing: '.2em' }], { duration: 2600, easing: 'ease-out' }); _usAfter(R, usCalm() ? 2.9 : 4.9, () => { if (_usp.el) { _usp.el.classList.remove('is-titled'); e.textContent = ''; } }); }

/* ---------- things to say and do ---------- */
function _usChoice(R, st) {
  const el = _usp.el, box = el.querySelector('.us-choice'), keep = !el.querySelector('.us-page').hidden || !el.querySelector('.us-bubble').hidden; if (!keep) _usCaption(R, ''); box.textContent = ''; R.wait = null; let n = 0;
  const all = R.S[R.at] && R.S[R.at].opts || st.opts, big = R.sync && _usBig(R, st); st.opts.forEach((o) => { if (o.more && R.did.has(o.to)) return; const y = all.findIndex(q => q.to === o.to) + 1, b = _usBtn(o.s, () => { if (_usp.R !== R || R.paused) return; if (o.more) R.did.add(o.to); _usOn(o.to, y, big); }, n++ ? '' : 'is-main'); b.dataset.y = y; box.appendChild(b); });
  if (st.opts.every(o => o.more)) box.appendChild(_usBtn('Go on', () => _usOn(st.out), box.children.length ? 'is-quiet' : 'is-main'));
  if (!usCalm()) [...box.children].forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 70, fill: 'backwards', easing: 'ease-out' }));
  box.children[0].focus({ preventScroll: true });
}
/** The large warm button. The first night: five seconds, and it matters to nobody. At the end it goes down under your finger and comes up again. */
function _usLaugh(R, st) {
  _usCaption(R, ''); const el = _usp.el, box = el.querySelector('.us-choice'); box.textContent = ''; let over = false; const wait = usCalm() ? 6 : st.secs || 9;
  const b = _usE('button', 'us-laugh', 'LAUGH'); b.type = 'button'; box.appendChild(b);
  const go = (x) => { if (over || _usp.R !== R) return; over = true; box.textContent = ''; if (R.sync) _usOn(x); else { R.i = x; _usGo(); } };
  b.addEventListener('click', (ev) => { ev.stopPropagation(); if (st.dead) { b.classList.remove('is-down'); void b.offsetWidth; b.classList.add('is-down'); return; } go((st.opts.find(o => o.s === 'yes') || {}).to || st.out); });
  if (!st.dead) b.style.setProperty('--secs', wait + 's'); b.classList.add(st.dead ? 'is-dead' : 'is-timed'); b.focus({ preventScroll: true });
  _usAfter(R, wait, () => go(st.dead ? R.at + 1 : (st.opts.find(o => o.s === 'no') || {}).to || st.out));
}
/** Two of everything: find the pairs, alone or all together. */
function _usPairs(R) {
  _usCaption(R, ''); const el = _usp.el, things = ['Buttons', 'String', 'Stamps', 'Pencils', 'Wax', 'Keys'], order = gardenRand('us|pairs|' + _usToday()); const jars = [...things, ...things].map((t, i) => ({ t, i, r: order() })).sort((a, b) => a.r - b.r);
  const wrap = _usE('div', 'us-pairs'); let open = [], left = things.length; const done = () => { wrap.classList.add('is-done'); _usAfter(R, usCalm() ? .2 : 1, () => { wrap.remove(); _usOn(R.i); }); };
  for (const j of jars) { const b = _usE('button', 'us-jar'); b.type = 'button'; b.setAttribute('aria-label', 'A jam jar, waxed shut'); b.innerHTML = '<svg viewBox="0 0 60 78" aria-hidden="true"><path d="M12 16h36c4 6 6 10 6 16v36c0 5-3 8-8 8H14c-5 0-8-3-8-8V32c0-6 2-10 6-16z" fill="#c9d6c4" fill-opacity=".32" stroke="#e6efdf" stroke-opacity=".7" stroke-width="2"/><path d="M10 6h40l2 10H8z" fill="#8a4a34" stroke="#5a2c1e" stroke-width="1.500"/><path d="M14 30v34" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></svg>'; const s = _usE('span', '', j.t); b.appendChild(s);
    b.addEventListener('click', (ev) => { ev.stopPropagation(); if (b.classList.contains('is-open') || open.length > 1) return; usAct2(R, 10 + j.i); }); b.dataset.i = j.i; b._open = () => { if (b.classList.contains('is-open')) return true; if (open.length > 1) return false; b.classList.add('is-open'); b.setAttribute('aria-label', j.t); _usCue(R, 'step'); open.push([j, b]); if (open.length < 2) return true; const [[a, ab], [c, cb]] = open; if (a.t === c.t) { open = []; ab.disabled = cb.disabled = true; ab.classList.add('is-pair'); cb.classList.add('is-pair'); if (!--left) done(); } else _usAfter(R, .75, () => { for (const [, q] of open) { q.classList.remove('is-open'); q.setAttribute('aria-label', 'A jam jar, waxed shut'); } open = []; }); return true; }; wrap.appendChild(b); }
  R.act = (y) => { const b = wrap.querySelector('[data-i="' + (y - 10) + '"]'); if (b) return b._open(); if (y === 5 && left > 0) { left = 0; done(); } return true; };
  const row = _usE('div', 'us-pairs-go'); row.appendChild(_usBtn('That is enough jars', () => usAct2(R, 5), 'is-quiet')); wrap.appendChild(row); el.appendChild(wrap); wrap.querySelector('button').focus({ preventScroll: true });
}
/** Thirty seconds of nobody helping him. Sitting is the only thing there is to do. */
function _usSit(R, secs) { _usCaption(R, ''); const box = _usp.el.querySelector('.us-choice'); box.textContent = ''; const b = _usBtn('Just sit', () => { b.classList.add('is-sat'); b.textContent = 'Sitting'; }, 'is-main'); box.appendChild(b); b.focus({ preventScroll: true }); _usAfter(R, secs, () => { box.textContent = ''; R.i = R.at + 1; _usGo(); }); }
/* The four minutes. Everyone is somewhere; nobody can do it wrong. The water does its own counting. */
const US_FOUR = Object.freeze({
  t: [[2, 'lane', 'cap', 'The dip fills first. You hold the lantern high.'], [6, 'hatch', 'tuck', 'There\u2019s a lamp.'], [8.5, 'hatch', 'nib', 'He said it was clear.'], [11, 'hatch', 'tuck', 'There\u2019s a LAMP, Nib!'], [15, 'hatch', 'cap', 'They throw themselves on the wheel; it has no handle; they hang on it with their hands and it gives, an inch.'], [30, 'all', 'cap', 'You see an old man running. Up the bank path, coat flying, no hat. He has something iron in his fist.'], [52, 'all', 'cap', 'He had a second handle made, the year after. He has oiled it every October.'], [80, 'lane', 'perpetua', 'I would be obliged if you did not hurry me. It does not work.']],
  at: { lane: ['Stay on the lane', 'Take her arm', 'perpetua', 'I would be obliged if you did not hurry me. It does not work.'], hatch: ['Run to the Hatch', '\u201cGive me the handle.\u201d', 'cushat', 'I only want the bag wet.'], mill: ['Run to the mill', 'Ring the bell', 'cap', 'It has not been rung for a lane in forty years. It is horribly loud. All the doors open.'] }, secs: 110 });
function _usFour(R) {
  _usCaption(R, ''); const el = _usp.el, box = el.querySelector('.us-choice'); let at = 'lane', did = false; _usCue(R, 'hatch'); _usCommand(R, { t: 'do', c: 'water', a: ['1', String(US_FOUR.secs)] });
  const say = (who, t) => { if (who === 'cap') _usCaption(R, t); else _usShow(R, { t: 'say', who: [who], how: '', s: t }); row(); };
  const scene = () => { R.cast.clear(); R.place = at === 'lane' ? 'lamp-19' : at === 'hatch' ? 'hatch' : 'mill'; R.back = at === 'lane' ? 'lane' : at === 'hatch' ? 'hatch' : 'mill'; const T = _us3(); if (T && R.world) for (const k of ['perpetua', 'nib', 'tuck', 'cushat', 'noll']) T.off(k); _usScenery(R); for (const c of at === 'lane' ? [['perpetua', -.6, .3, 'idle']] : at === 'hatch' ? [['nib', -.5, .1, 'pull'], ['tuck', .5, 0, 'pull'], ['cushat', 1.8, .4, 'idle']] : []) _usCommand(R, { t: 'do', c: 'cast', a: c.map(String) }); _usCommand(R, { t: 'do', c: 'cam', a: ['wide', 'here', '1.5'] }); };
  const row = () => { box.textContent = ''; const A = US_FOUR.at[at]; if (!did) box.appendChild(_usBtn(A[1], () => usAct2(R, 4), 'is-main')); for (const k of ['lane', 'hatch', 'mill']) if (k !== at) box.appendChild(_usBtn(US_FOUR.at[k][0], () => usAct2(R, 1 + ['lane', 'hatch', 'mill'].indexOf(k)), 'is-quiet')); };
  R.act = (y) => { const k = ['lane', 'hatch', 'mill'][y - 1]; if (k) { at = k; did = false; _usCaption(R, ''); scene(); row(); } else if (y === 4 && !did) { did = true; const A = US_FOUR.at[at]; if (at === 'mill') _usCue(R, 'bell'); say(A[2], A[3]); } };
  scene(); row(); for (const [t, where, who, words] of US_FOUR.t) _usAfter(R, t, () => { if (where === 'all' || where === at) say(who, words); });
  _usAfter(R, US_FOUR.secs, () => { box.textContent = ''; R.cast.clear(); R.i = R.at + 1; _usGo(); });
}
/** The credits, over an ordinary day; then the support card; then the garden, which needs watering. */
function _usCredits(R) {
  const T = _us3(); if (T && R.begun) T.hide(); R.world = false; _usp.el.classList.add('is-stage', 'is-credits'); const shots = [['orchard', [['quince', 0, 0, 'run']], 'Quince at the apple race, losing, furious'], ['race', [['pip', 0, 0, 'row']], 'Pip going round a bend with his hat on'], ['wall', [], 'Two pegs'], ['window', [], 'For Isbel Marrow, who had the round before me.']];
  const step = (i) => { if (i >= shots.length) { _usClearWords(); usCard({ cls: 'us-pause', leaf: true, body: (el) => _usSupportInto(el), actions: [{ label: 'Back to the garden', primary: true }], onClose: () => { if (_usp.R === R) { R.i = R.at + 1; _usGo(); } } }); return; } const [back, cast, words] = shots[i]; R.back = back; R.hour = 11; R.cast.clear(); usStageShow(_usp.el.querySelector('.us-stage'), R); for (const c of cast) { R.cast.set(c[0], { x: c[1], y: c[2], pose: c[3] }); usStageCast(R, c[0]); } _usCaption(R, words); _usAfter(R, 6, () => step(i + 1)); }; step(0);
}

/* ---------- somewhere to talk to someone ---------- */
function _usCountry() { try { const l = (navigator.language || '').toUpperCase(), z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (/-GB$/.test(l) || /London|Belfast|Jersey|Guernsey|Isle_of_Man/.test(z)) return 'UK'; if (/-US$/.test(l) || /^America\//.test(z)) return 'US'; } catch (e) { /* everywhere */ } return ''; }
function _usSupportInto(el) {
  const box = _usE('div', 'us-support'); box.appendChild(_usE('p', 'us-support-w', US_SUPPORT.words)); const c = _usCountry(), rows = US_SUPPORT.rows.slice().sort((a, b) => (b.c === c) - (a.c === c)), dl = _usE('dl');
  for (const r of rows) { dl.appendChild(_usE('dt', '', r.name + (r.c ? ' (' + r.c + ')' : ''))); const dd = _usE('dd'); if (r.web) { const a = _usE('a', '', r.no); a.href = r.web; a.target = '_blank'; a.rel = 'noopener noreferrer'; dd.appendChild(a); } else { const a = _usE('a', '', r.no); a.href = 'tel:' + r.no.replace(/\s+/g, ''); dd.appendChild(a); } if (r.h) dd.appendChild(document.createTextNode(' · ' + r.h)); dl.appendChild(dd); }
  box.append(dl, _usE('p', 'us-support-now', US_SUPPORT.now)); el.appendChild(box);
}
function usSupportCard() { usCard({ cls: 'us-pause', leaf: true, title: 'Somewhere to talk to someone', body: (el) => _usSupportInto(el), actions: [{ label: 'Close', primary: true }] }); }

/* ---------- the card everyone reads first ---------- */
function usAskCard(then) {
  const pick = (v) => { usMineSet('on', v); if (then) then(v); };
  usCard({ cls: 'us-ask', title: US_CARD.title, lines: US_CARD.p, keep: true, small: US_CARD.small, body: null,
    actions: [{ label: US_CARD.yes, run: () => pick(1) }, { label: US_CARD.no, run: () => pick(0) }] });
  const el = _usp.card.el, m = _usBtn(US_CARD.more, () => { m.remove(); const ul = _usE('ul', 'us-more'); for (const t of US_CARD.list) ul.appendChild(_usE('li', '', t)); el.appendChild(ul); ul.tabIndex = -1; ul.focus({ preventScroll: false }); }, 'is-link'); el.appendChild(m); el.focus({ preventScroll: true });
}

/* ---------- something turned up ---------- */
function _usFindCard(id) {
  const f = _usData().finds[id]; if (!f || !usDark()) return; if (usSceneBusy() || _usp.card || typeof gardenFishBusy === 'function' && gardenFishBusy()) { _us.find = id; return; } _us.find = null; _usCue({ sc: { id: 'find' } }, 'click');
  const acts = [{ label: 'Keep it', primary: true }]; if (f.sell) acts.push({ label: `Sell it at the Curiosity Table (${f.sell} coins)`, run: () => { usDo({ o: 'sell', k: id }); if (_usRole() === 'own') { try { _gdLed('s', { c: f.sell, i: {}, n: 1 }); _gdSave(); } catch (e) { /* no coins */ } } gardenToast(`Sold for ${f.sell} coins. He is writing a label for it already.`, { icon: 'coins' }); } });
  if (f.card) acts.push({ label: 'See them all', run: () => usTinOpen() });
  if (f.low) acts.push({ label: 'Hold the lamp low', run: () => usLampOpen(f.low) });
  usCard({ cls: f.card ? 'us-found is-wywo' : 'us-found' + (f.job === 'letter' ? ' is-green' : ''), name: f.at || '', lines: f.words.concat(f.sold && usGet('so.boot') ? [f.sold] : []), note: f.pk && f.pk.length ? 'There is a new packet on the Seed Wall.' : '', actions: acts });
}
