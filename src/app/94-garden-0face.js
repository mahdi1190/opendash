/* ============================================================
   THE GARDEN'S FACE: the one kit every window, sign, button and word over the world is made of (1 Jan 2027).
   The look is src/styles/99zz-garden-zzface.css, the lettering vendor/fonts/ValeSign.woff2 (drawn by tools/face-font.py). Navy is theirs, verdigris is yours, brass is what you can press, and money.
   Everything here makes an element and keeps nothing: put it where you like, take it away with what it stands in.

     faceEl(tag, cls, text)
     facePlate(text, {small, yours, tag})            an enamel name plate with two brass screws
     faceButton(text, {run, plain, yours, key, aria, off, icon})   the one button. key: a small key cap in front ('1', 'Esc')
     faceTag(text, {coin, deal, dear})               a paper tag on a string: a price with coin: true
     facePurse(n)                                    coins and the sum; .set(n) counts up or down to it
     faceSay(text, {name, yours, up})                words by a head; move its point with el.style.setProperty('--x', '30%')
     faceAnswers([{label, run}])                     what you can say, 1 to 9 on the keys; .key(ev) true when the key was one of them
   ============================================================ */
function faceEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function facePlate(text, o) { o = o || {}; return faceEl(o.tag || 'h2', 'vf-enamel vf-plate' + (o.small ? ' is-small' : '') + (o.yours ? ' is-yours' : ''), text); }
function faceButton(text, o) {
  o = o || {}; const b = faceEl('button', 'vf-btn' + (o.plain ? ' is-plain' : '') + (o.yours ? ' is-yours' : '') + (o.cls ? ' ' + o.cls : '')); b.type = 'button';
  if (o.key) { const k = faceEl('kbd', 'vf-key', o.key); k.setAttribute('aria-hidden', 'true'); b.appendChild(k); }
  if (o.icon) b.insertAdjacentHTML('beforeend', icon(o.icon)); if (text) b.appendChild(faceEl('span', '', text)); if (o.aria) b.setAttribute('aria-label', o.aria); if (o.off) b.disabled = true;
  if (o.run) b.onclick = (ev) => { ev.stopPropagation(); o.run(ev, b); }; return b;
}
function faceTag(text, o) { o = o || {}; const t = faceEl('span', 'vf-tag' + (o.deal ? ' is-deal' : '') + (o.dear ? ' is-dear' : '')); if (o.coin) t.appendChild(faceEl('i', 'vf-coin')); t.appendChild(faceEl('span', '', typeof text === 'number' ? _gdpNum(text) : text)); return t; }
const _faceCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function facePurse(n) {
  const el = faceEl('span', 'vf-purse'), num = faceEl('span', '', _gdpNum(n)); el.append(faceEl('i', 'vf-coin'), num); let now = n, go = 0; const say = (v) => { num.textContent = _gdpNum(v); el.setAttribute('aria-label', _gdpNum(v) + ' coins'); }; say(n);
  el.set = (v) => { const from = now, t0 = performance.now(), my = ++go; now = v; if (from === v) return; if (_faceCalm() || !el.isConnected) { say(v); return; } const step = (t) => { if (my !== go) return; const u = Math.min(1, Math.max(0, (t - t0) / 420)), q = 1 - (1 - u) ** 3; say(Math.round(from + (v - from) * q)); if (u < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  return el;
}
function faceSay(text, o) { o = o || {}; const el = faceEl('div', 'vf-say' + (o.yours ? ' is-yours' : '') + (o.up ? ' is-up' : '')); if (o.name) el.appendChild(faceEl('b', '', o.name)); const p = faceEl('span', 'vf-say-t', text); p.setAttribute('aria-live', 'polite'); el.appendChild(p); el.text = (t) => { p.textContent = t; }; return el; }
function faceAnswers(list) {
  const el = faceEl('div', 'vf-answers'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'What you can say'); const B = (list || []).map((a, i) => { const b = faceButton(a.label, { yours: true, key: String(i + 1), off: a.off, run: a.run }); el.appendChild(b); return b; });
  el.key = (ev) => { const b = /^[1-9]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey && B[+ev.key - 1]; if (!b || b.disabled) return false; b.click(); return true; }; return el;
}
