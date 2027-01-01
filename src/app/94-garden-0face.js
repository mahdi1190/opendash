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
     faceTip(text, key)                              a few words by a thing or the pointer, with the key that does it
     faceAnswers([{label, run}])                     what you can say, 1 to 9 on the keys; .key(ev) true when the key was one of them
     facePic(kind, svg)                              the real thing as a picture (FOUND.picture's kinds: shopPic(key) knows them); never an empty place: svg(px) is its drawn icon, shown until the picture has been taken and when there is no model
     faceFly(el, from, to, o)                        a picture or a coin flies from one place of the page to another (rects); o {n, ms, size, done}
     sounds: gardenSfx('vfpaper' a tag, 'vfbrass' a press, 'vfcoins' money {n}, 'vfcloth' clothes, 'vfno' not now)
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
function faceTip(text, key) { const el = faceEl('div', 'vf-tip'); if (key) el.appendChild(faceEl('kbd', '', key)); el.appendChild(faceEl('span', '', text)); return el; }
function faceAnswers(list) {
  const el = faceEl('div', 'vf-answers'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'What you can say'); const B = (list || []).map((a, i) => { const b = faceButton(a.label, { yours: true, key: String(i + 1), off: a.off, run: a.run }); el.appendChild(b); return b; });
  el.key = (ev) => { const b = /^[1-9]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey && B[+ev.key - 1]; if (!b || b.disabled) return false; b.click(); return true; }; return el;
}
/** The picture of a thing. Asked for when it comes into view, never before. */
const _facePics = typeof IntersectionObserver === 'function' ? new IntersectionObserver((L) => { for (const e of L) if (e.isIntersecting) { _facePics.unobserve(e.target); _facePicGo(e.target); } }, { rootMargin: '160px' }) : null;
const _faceDraw = []; let _faceDrawing = 0; const _faceDrawSome = () => { const t = performance.now(); while (_faceDraw.length && performance.now() - t < 2) { const f = _faceDraw.shift(); if (f.at > t) { _faceDraw.unshift(f); break; } f.run(); } _faceDrawing = _faceDraw.length ? requestAnimationFrame(_faceDrawSome) : 0; }, _faceLater = (run, ms) => { _faceDraw.push({ run, at: performance.now() + (ms || 0) }); if (!_faceDrawing) _faceDrawing = requestAnimationFrame(_faceDrawSome); };   // (the drawn ones a few at a time)
function _facePicGo(el) { const q = el._pic, V = window.Vale3D; if (!q) return; el._pic = null; let got = false; const flat = () => _faceLater(() => { if (q.svg && !got && !el.firstChild) { el.innerHTML = q.svg(128); el.classList.add('is-flat'); } }); if (!q.kind || !V || !V.found || !V.found.picture) { flat(); return; } V.found.picture(q.kind, (u) => { if (!u) { flat(); return; } got = true; const im = new Image(); im.alt = ''; im.draggable = false; im.onload = () => { el.textContent = ''; el.classList.remove('is-flat'); el.appendChild(im); }; im.src = u; }); if (!got) setTimeout(flat, 130); }   // (one that was taken before is there sooner than that)
function facePic(kind, svg) { const el = faceEl('span', 'vf-pic'); el.setAttribute('aria-hidden', 'true'); el._pic = { kind, svg }; if (_facePics) _facePics.observe(el); else _facePicGo(el); return el; }
/** The same picture once more, for the air. */
function _facePicCopy(el) { const c = faceEl('span', 'vf-pic'); for (const n of el.childNodes) c.appendChild(n.cloneNode(true)); return c; }
function faceFly(el, from, to, o) {
  o = o || {}; if (!from || !to || _faceCalm()) { if (o.done) o.done(); return; } const n = o.n || 1, z = o.size || Math.min(from.width, 90), x0 = from.left + from.width / 2 - z / 2, y0 = from.top + from.height / 2 - z / 2, dx = to.left + to.width / 2 - z / 2 - x0, dy = to.top + to.height / 2 - z / 2 - y0; let left = n;
  for (let i = 0; i < n; i++) { const e = i ? el.cloneNode(true) : el, k = i - (n - 1) / 2, bow = -Math.min(160, 50 + Math.abs(dx) * .16) + k * 12; e.classList.add('vf-fly'); Object.assign(e.style, { left: x0 + 'px', top: y0 + 'px', width: z + 'px', height: z + 'px' }); document.body.appendChild(e); const a = e.animate([{ transform: 'translate(0,0) scale(1)', offset: 0 }, { transform: `translate(${dx * .5 + k * 14}px, ${dy * .5 + bow}px) scale(${o.mid || 1.12})`, offset: .5, easing: 'cubic-bezier(.4,0,.8,.6)' }, { transform: `translate(${dx}px, ${dy}px) scale(${o.end || .6})`, offset: 1 }], { duration: o.ms || 430, delay: i * 46, fill: 'both', easing: 'cubic-bezier(.2,.4,.5,1)' }); a.onfinish = a.oncancel = () => { e.remove(); if (--left === 0 && o.done) o.done(); }; }
}
/** A pad for a window of the kit: asked once a picture by the window that is open. {step: [dx, dy] | null (stick or cross, again while it is held), down: [names], up: [names]}; names: a b x y lb rb. What is held as the window opens counts only once it has been let go. */
const _FACE_PAD = ['a', 'b', 'x', 'y', 'lb', 'rb'], _facePadNo = Object.freeze({ step: null, down: [], up: [] });
function facePad(st) {
  let p = null; try { for (const q of navigator.getGamepads()) if (q && q.connected) { p = q; break; } } catch (e) { return _facePadNo; } if (!p) return _facePadNo; const t = performance.now(), on = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = (i) => Math.abs(p.axes[i] || 0) > .5 ? Math.sign(p.axes[i]) : 0, was = st.was, now = _FACE_PAD.map((_, i) => on(i)); st.was = now; if (!was) return _facePadNo;
  let dx = on(14) ? -1 : on(15) ? 1 : ax(0), dy = on(12) ? -1 : on(13) ? 1 : ax(1), step = null; if (dx && dy) dy = 0; const k = dx + ',' + dy; if (k !== st.k) { st.k = k; st.t = t + 380; if (dx || dy) step = [dx, dy]; } else if ((dx || dy) && t > st.t) { st.t = t + 120; step = [dx, dy]; }
  return { step, down: _FACE_PAD.filter((_, i) => now[i] && !was[i]), up: _FACE_PAD.filter((_, i) => !now[i] && was[i]) };
}
/** The one measure of the kit (--fu) for a window of w by h. */
const faceUnit = (w, h) => Math.max(11.5, Math.min(w * .0102 + 3.2, h * .015 + 4, 46));
/** The browser makes itself a tool for each new kind of thing it paints, the first time it paints it: with all of this kit at once that stopped the garden for a whole second as the first shop opened.
    So one of everything is painted while the garden still opens behind its cover, too faint to be seen (the way of GardenNativeRooms.rehearse). Whoever adds a new look to the kit adds it here. */
function faceRehearse(box) {
  if (_faceEver || typeof document === 'undefined') return; _faceEver = 1; const fu = faceUnit(box && box.clientWidth || innerWidth, box && box.clientHeight || innerHeight);
  const covered = () => typeof GardenVale3D === 'object' && GardenVale3D.covered();   // (again and again while the cover is up: in a busy second the browser may show a sheet without having painted it; what is known already costs next to nothing)
  (async () => { for (let n = 0; n < 6 && (!n || covered()); n++) { await _faceRehearse(fu, false); await _faceRehearse(fu, true); await new Promise(f => setTimeout(f, 900)); } })();
}
/** So many pictures of the page, and so long at least: while the garden is built the page may stand for seconds, and what is taken away by the clock was then never painted. */
const _facePainted = (n, ms) => new Promise(done => { const t0 = performance.now(), f = () => { if (--n <= 0 && performance.now() - t0 >= ms) done(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
/** One painting of everything. The browser has two ways to paint a piece of the page: a plain one, and a smoothed one for each piece that holds a cut shape (a tag's point, a sewn corner). What was learnt the one way is learnt again the other: so once without any cut shape, once with one in every piece. */
async function _faceRehearse(fu, cut) {
  const pc = document.createElement('canvas'), px = pc.getContext('2d'); pc.width = pc.height = 128; px.fillStyle = '#a86'; px.beginPath(); px.arc(64, 64, 50, 0, 7); px.fill(); const pic = pc.toDataURL();   // (a picture of one dot would be painted as plain colour)
  const el = faceEl('div', 'vs has-keeper ' + (cut ? 'vf-cut' : 'vf-uncut')), sec = (c) => faceEl('section', c), tile = (c, tag) => { const b = faceEl('span', 'vs-it ' + c), p = faceEl('span', 'vf-pic'), h = faceEl('span', 'vs-hang'); p.innerHTML = '<img alt="" src="' + pic + '">'; h.appendChild(tag); b.append(p, h, faceEl('i', 'vs-n', '12'), faceEl('span', 'vs-name', 'Aa')); return b; }, board = () => { const q = faceEl('div', 'vs-board'); q.style.setProperty('--n', 3); return q; };
  el.inert = true; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;opacity:.004;will-change:opacity;animation:none;--fu:' + fu.toFixed(2) + 'px'; const shelf = sec('vs-shelf'), bag = sec('vs-bag'), mid = sec('vs-mid'), out = faceEl('div', 'vs-out'), rails = faceEl('div', 'vs-rails'), A = faceEl('div', 'vs-goods'), B = faceEl('div', 'vs-goods vs-mine'), a = board(), b = board(), f = board(), F = faceEl('div', 'vs-goods is-free'), C = faceEl('div', 'vs-card vf-enamel'), DO = faceEl('div', 'vs-do'), on = faceEl('span', 'vs-rail', 'Aa'), top = faceEl('header', 'vs-bag-top'), say = faceSay('Aa', { name: 'Aa' });
  on.setAttribute('aria-selected', 'true'); rails.append(on, faceEl('span', 'vs-rail', 'Bb')); a.append(tile('is-on', faceTag(12, { coin: true })), tile('', faceTag(12, { coin: true, deal: true })), tile('is-later', faceTag('Aa', { dear: true }))); b.append(tile('is-on', faceTag(12, { coin: true })), tile('is-dim', faceTag('Aa'))); A.append(faceEl('h3', 'vs-label', 'Aa'), a); B.append(b); F.append(faceEl('h3', 'vs-label', 'Aa'), f); f.append(tile('is-on', faceTag('Aa')), tile('', faceTag('Aa'))); F.style.cssText = 'width:100%;height:' + Math.round(fu * 11) + 'px'; bag.style.height = '100%'; for (const q of [A, B]) q.style.height = '400px', q.appendChild(faceEl('div')).style.height = '900px';
  shelf.append(facePlate('Aa'), rails, A, faceEl('label', 'vs-find', 'Aa')); top.append(faceEl('h3', '', 'Aa'), facePurse(12)); bag.append(top, B); DO.append(faceButton('Aa', { key: 'A' }), faceButton('Aa', { plain: true, key: 'Z' }), faceButton('Aa', { yours: true }), faceButton('Aa', { off: true }), faceEl('i', 'vf-coin')); const cols = faceEl('div', 'vs-cols'), mate = faceEl('div', 'vs-mate vf-enamel'), face = faceEl('i', 'vs-face'), dot = (c) => { const q = faceEl('span', 'vs-col'); q.style.setProperty('--c', c); q.setAttribute('aria-pressed', c === '#a33' ? 'true' : 'false'); return q; }, mp = faceEl('span', 'vf-pic'); face.innerHTML = '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="#a86"/></svg>'; mp.innerHTML = '<img alt="" src="' + pic + '">'; cols.append(dot('#a33'), dot('#36a')); mate.append(face, faceEl('span', '', 'Aa'), mp); a.firstChild.appendChild(face.cloneNode(true));
  { const q = faceEl('div', 'vf-uncut-hud'), t = faceTip('Aa', 'E'), s1 = faceEl('div', 'gd-msg', 'Aa'), s2 = faceEl('div', 'gd-msg is-bad', 'Aa'), s3 = faceEl('div', 'gd-msg is-now', 'Aa'), g = faceEl('span', 'gd-v3-find vf-enamel', 'Aa'), w = faceEl('i', 'vt-way'), fan = faceEl('div', 'gd-hotbar vr-bar'), T = faceEl('span', 'gd-slot vh-tool vf-enamel is-yours'), T2 = faceEl('span', 'gd-slot'); T2.setAttribute('aria-pressed', 'true'); T.append(faceEl('kbd', 'vf-key', 'T'), faceEl('i', 'gd-slotn', '2')); g.appendChild(w); fan.append(T, T2); { const sh = faceEl('div', 'vm-shelf'), bg = faceEl('span', 'vm-big'), vp = faceEl('span', 'vf-pic'); vp.innerHTML = '<img alt="" src="' + pic + '">'; bg.append(vp, faceEl('span', '', 'Aa'), faceEl('kbd', 'vf-key', 'M')); sh.appendChild(bg); q.append(sh, faceEl('span', 'vm-line', 'Aa'), faceEl('p', 'vm-new', 'Aa'), faceEl('i', 'vm-dot')); } q.style.cssText = 'position:absolute;left:0;top:0;display:grid'; q.append(t, s1, s2, s3, g, faceEl('span', 'gd-pill', 'Aa'), fan); el.appendChild(q); }   /* (the screen's own pieces: 99zz-garden-zzscreen.css) */
  C.append(faceEl('h3', '', 'Aa'), faceEl('p', '', 'Aa'), cols, DO); mid.append(faceSay('Aa', { yours: true, up: true }), F, mate, C); out.append(faceButton('Aa', { plain: true, key: 'Esc' })); say.classList.add('vs-say'); el.append(shelf, mid, bag, out, say); if (cut) for (const host of [el, shelf, mid, bag, A, B, F]) for (let n = 0; n < 5; n++) { const q = faceEl('i', 'vf-cutter'); q.style.left = n * 24 + '%'; host.appendChild(q); }   /* (each of these is painted on its own sheet) */
  document.body.appendChild(el); await _facePainted(8, 350); if (cut) for (let t = 0; t < 2; t++) { for (const q of el.querySelectorAll('.vs-board, .vs-card, .vs-rails, .vs-bag-top, .vs-out, .vf-say')) q.replaceWith(q.cloneNode(true)); await _facePainted(8, 300); }   // (and a third way: a piece put anew into a sheet that is painted already, as each picture is when it comes)
  el.remove();
}
let _faceEver = 0;
/* ---------- sounds of paper, brass and coins ---------- */
Promise.resolve().then(() => Object.assign(_gsSfx, {   // (once the whole of the script is read: the sounds come after this file)
  vfpaper: (c, o, t, R) => { _gsHiss(c, o, t, { f: _gsJ(R, 3400, .12), q: .7, a: .004, d: .05, peak: .03 }); _gsHiss(c, o, t + .035, { f: 2100, q: .8, a: .003, d: .04, peak: .018 }); },
  vfbrass: (c, o, t, R) => { const f = _gsJ(R, 1180, .02); _gsTone(c, o, t, { f, d: .09, peak: .03 }); _gsTone(c, o, t, { f: f * 2.41, d: .05, peak: .012 }); _gsHiss(c, o, t, { f: 1700, q: 1, a: .001, d: .02, peak: .03 }); },
  vfcoins: (c, o, t, R, x) => { const n = Math.min(5, 1 + (x && x.n || 1)); for (let i = 0; i < n; i++) { const f = _gsJ(R, 2500, .09), a = t + i * .055 + R() * .012; _gsTone(c, o, a, { f, d: .2, peak: .026 }); _gsTone(c, o, a, { f: f * 2.71, d: .09, peak: .009 }); } },
  vfcloth: (c, o, t) => { _gsHiss(c, o, t, { f: 2600, q: .5, a: .03, d: .13, peak: .06 }); _gsHiss(c, o, t + .07, { f: 1500, q: .6, a: .02, d: .1, peak: .045 }); },
  vfno: (c, o, t) => { _gsTone(c, o, t, { f: 210, d: .09, peak: .035 }); _gsTone(c, o, t + .1, { f: 168, d: .13, peak: .035 }); },
}));
