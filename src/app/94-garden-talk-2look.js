/* ============================================================
   TALK, how it looks (team PEOPLE, Fleetwater 4.1). No box: what they say stands by their head, what you may answer stands by yours, in your own hand, and what
   you answer is said over your head. One line at a time, as it is spoken; E, Space or a click hurries it, 1 to 4 answers, Escape goes.
     tkStage(S) / tkUnstage(S)   the lens comes in (wdTalk, with nothing of its card showing) / goes back
     tkShow(S, lines, V, done)   say these, one after the other, then show the answers
     tkCall(id, text)            somebody says one thing in passing       tkOver3(key, text, o)  words over any head (the friends' chat uses it too)
     tkHands(id)                 what is done with the hands: hold something out, swap, look at the shelf
   ============================================================ */
const _tkl = { lay: null, B: [], ans: null, hands: null, run: null, raf: 0, W: new Map() };
const _tkV = () => (typeof window !== 'undefined' ? window.Vale3D : null);
/** Where a head is in the picture, or null. 'me' for myself. */
function tkHead(key) { try { const V = _tkV(), p = V && V.headAt ? V.headAt(key) : null; return p && !p.behind && Number.isFinite(p.x) ? p : null; } catch (e) { return null; } }
const _tkKeyOf = (w) => (w === _tkMe() ? 'me' : 'w' + w);
function _tkLay() {
  const box = _wdBox(); if (!box) return null; const S = _tk.S, T = S && S.full && S.card && S.card.el.isConnected ? S.card.el : box; if (!_tkl.lay) { _tkl.lay = gpEl('div', 'tk-lay'); _tkl.lay.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button')) ev.stopPropagation(); }); }
  if (_tkl.lay.parentNode !== T) T.appendChild(_tkl.lay); if (!_tkl.raf) _tkl.raf = requestAnimationFrame(_tkFrame); return _tkl.lay;
}
function tkStage(S) {
  if (S.card || !S.full) return; const r = cityResident(S.id), id = S.id, T = wdTalk({ who: id, name: r ? r.name : '', lines: [' '], own: 1, at: S.o && S.o.room ? null : S.at, closeQuiet: true, onClose: () => { const Q = S; if (_tk.S === Q) { Q.card = null; tkLeave(); } if (Q.o && Q.o.onClose) Q.o.onClose(); } }); if (!T) return;
  S.card = T; T.el.classList.add('tkw'); T.el.querySelector('.wd-talk-go').textContent = ''; T.el.classList.toggle('tk-big', !!gpGet('tkbig', 0)); T.next = () => _tkHurry(); cityChatSend(id); if (_tkl.lay) T.el.appendChild(_tkl.lay);
}
function tkUnstage(S) { const T = S.card; S.card = null; _tkl.run = null; _tkAnsOff(); if (_tkl.hands) { _tkl.hands.remove(); _tkl.hands = null; } for (const b of _tkl.B) b.till = Math.min(b.till, performance.now() + (S.node === 'end' ? 2600 : 500)); if (_tkl.lay && T && T.el.contains(_tkl.lay)) { const box = _wdBox(); if (box) box.appendChild(_tkl.lay); } cityChatSend(''); if (_ctr.hold && _ctr.hold.id === S.id) _ctr.hold.until = performance.now() + 2500; if (T && _wd.talk === T) wdTalkClose(); }

/* ---------- words over a head ---------- */
/** o: { kind 'them' | 'me' | 'pal' | 'paper' | 'low', ms (stays), same (said together with the one before) } */
function tkOver3(key, text, o) {
  const lay = _tkLay(); if (!lay) return null; o = o || {}; const n = text.length, calm = typeof _gaMotion === 'function' && !_gaMotion(), b = { key, el: gpEl('div', 'vf-say tk-b is-' + (o.kind || 'them') + (o.kind === 'me' ? ' is-yours' : '')), t0: performance.now(), till: performance.now() + (o.ms || 1e9), x: null };
  if (o.name) b.el.appendChild(gpEl('b', '', o.name)); const p = gpEl('p'); let i = 0; for (const w of text.split(/(\s+)/)) { if (!w.trim()) { p.appendChild(document.createTextNode(w)); continue; } const s = gpEl('span', 'tk-w', w); if (calm) s.style.animation = 'none'; else s.style.animationDelay = (i * .024).toFixed(2) + 's'; p.appendChild(s); i += w.length + (/[.!?…]$/.test(w) ? 9 : /,$/.test(w) ? 4 : 1); } b.done = b.t0 + i * 24; b.el.appendChild(p);
  const old = _tkl.B.filter(q => q.key === key && !q.gone); old.forEach((q, j) => { q.el.classList.add('is-old'); if (j < old.length - 1 || o.fresh) q.till = 0; }); lay.appendChild(b.el); _tkFit(b.el); for (const q of old) if (!q.gone) _tkFit(q.el); _tkl.B.push(b); return b;
}
/** As wide as its words, not as wide as it might be. */
function _tkFit(el) {
  el.style.width = ''; const L = [...el.querySelectorAll('.tk-w, :scope > b')]; if (!L.length) return; const P = [...el.querySelectorAll(':scope > b')].map(q => { const r = document.createRange(); r.selectNodeContents(q); return r.getBoundingClientRect(); }).concat([...el.querySelectorAll('.tk-w')].map(q => q.getBoundingClientRect())).filter(r => r.width); if (!P.length) return;
  const cs = getComputedStyle(el), w = Math.max(...P.map(r => r.right)) - Math.min(...P.map(r => r.left)); el.style.width = Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2) + 'px';
}
/** The one who led has gone: what is being said is said to its end, and then it is over. False when nothing was being said. */
function tkEnds(S) { const R = _tkl.run; if (!R || R.S !== S || R.said) return false; S.over = true; R.V = Object.assign({}, R.V, { O: [], wait: false }); _tkAnsOff(); return true; }
const _tkWhoName = (id) => { const r = cityResident(id); return r ? r.name : ''; };
function tkCall(id, text) { cityVoice(id, text); tkOver3(id, text, { kind: 'them', name: _tkWhoName(id), ms: 2400 + text.length * 48, fresh: true }); try { _tkV().talkDo(id, 'nod', 1.6); } catch (e) { /* no body */ } }

/* ---------- one after the other ---------- */
function tkShow(S, L, V, done) {
  const late = !!(_tkl.run && _tkl.run.i < _tkl.run.L.length), R = _tkl.run = { S, L, V, done, i: 0, next: 0, late, said: false }; _tkAnsOff(); if (L.length && L[0].me != null) { /* the floor is theirs who answer: what was said before makes room */ } _tkLay(); _tkStep(R);
}
function _tkStep(R) {
  const S = R.S, q = R.L[R.i++], now = performance.now(); if (!q) return; const mine = q.me != null, key = mine ? _tkKeyOf(q.me) : q.who, text = q.text || '. . .'; if (mine) for (const b of _tkl.B) if (b.key !== key) b.till = Math.min(b.till, now + 900);
  const b = tkOver3(key, text, { kind: mine ? (q.me === _tkMe() ? 'me' : 'pal') : q.paper ? 'paper' : q.low ? 'low' : 'them', fresh: R.i === 1 || mine, name: mine ? q.me === _tkMe() ? '' : withName(q.me) : q.paper || R.named === q.who ? '' : _tkWhoName(q.who) }); R.named = mine ? '' : q.who; if (!mine) for (const c of _tkl.B) if (/^(me|w\d+)$/.test(c.key)) c.till = Math.min(c.till, now + 1500);
  if (!mine && !q.paper) { if (q.text) cityVoice(q.who, q.text); if (S.card && q.who === S.id) { const p = S.card.el.querySelector('.wd-talk-t'); if (p) p.textContent = text; } } else if (S.card) { const p = S.card.el.querySelector('.wd-talk-t'); if (p && q.paper) p.textContent = text; }
  const say = (b ? b.done - now : text.length * 24), V3 = _tkV(); try { if (mine) { const a = V3.talkBody(key); if (a) { a.gesture('talk', Math.max(.7, say / 1000)); const f = { kind: 'smile', cheeky: 'laugh', nosy: 'surprised', blunt: 'wary' }[q.tone]; if (f) { a.ex = f; a.exT = say / 1000 + 1.6; } } } else if (q.act) V3.talkDo(q.who, q.act, say / 1000 + .6); else if (q.who !== S.id) { const a = V3.talkBody(q.who); if (a) a.gesture('talk', Math.max(.7, say / 1000)); } } catch (e) { /* nobody to move */ }
  const last = R.i >= R.L.length, read = Math.max(mine ? 350 : 700, text.length * (mine ? 14 : 27)); R.next = now + (R.L[R.i] && R.L[R.i].at === 'same' ? 200 : last ? say * .7 + 250 : say + read) * (R.late ? .45 : 1); if (last && !R.V.O.length && !mine) R.next += read;
}
/** E, Space, a click: all of this line, then the next one; at the answers, the one the keys are on. */
function _tkHurry() {
  const R = _tkl.run, now = performance.now(); if (!R) return true; const b = _tkl.B[_tkl.B.length - 1]; if (R.i < R.L.length || !R.said) { if (b && now < b.done - 80) { for (const s of b.el.querySelectorAll('.tk-w')) s.style.animation = 'none'; b.done = now; R.next = Math.min(R.next, now + 500); } else R.next = now; return true; }
  const f = document.activeElement; if (_tkl.ans && _tkl.ans.contains(f) && now - _tkl.ansAt > 450) { f.click(); return true; } return true;
}

/* ---------- your answers ---------- */
function _tkAnsOff() { if (_tkl.ans) { _tkl.ans.remove(); _tkl.ans = null; } }
function _tkAnswers(S, V) {
  _tkAnsOff(); const lay = _tkLay(); if (!lay) return; const el = _tkl.ans = gpEl('div', 'vf-answers tk-ans'); _tkl.ansAt = performance.now(); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'What you can say'); if (!V.O.length) { if (V.wait) el.appendChild(gpEl('p', 'tk-wait', _tkName(S.two >= 0 && S.lead === _tkMe() ? S.two : S.lead) + ' is asked')); else { _tkAnsOff(); return; } }
  if (V.both && S.two >= 0) el.appendChild(gpEl('p', 'tk-wait', 'Each of you answers. Nobody sees the other’s.')); V.O.forEach((q, n) => { const b = faceButton(q.text, { yours: true, key: String(n + 1), run: () => tkAnswer(q.i) }); b.classList.add('tk-a'); b.style.setProperty('--n', n); b.dataset.i = q.i; el.appendChild(b); });
  lay.appendChild(el); if (S.full) { const f = el.querySelector('button'); if (f) f.focus({ preventScroll: true }); tkHands(S.id); }
}
/** You have answered: the others go. */
function tkPicked(S, i) { if (!_tkl.ans) return; for (const b of _tkl.ans.querySelectorAll('button')) { b.disabled = true; b.classList.toggle('is-picked', Number(b.dataset.i) === i); } }
function tkWaits(S) { const e = _tkl.ans && _tkl.ans.querySelector('.tk-wait'); if (e) e.textContent = _tkName(S.A[S.lead] == null ? S.lead : S.two) + ' is still thinking'; }
/** Something came of it: it is held up between you for a moment. */
function tkGot(S, f) { const L = []; if (f.c) L.push(f.c + ' coins'); for (const k in f.i) L.push((f.i[k] > 1 ? f.i[k] + ' ' : '') + _ctyName(k).toLowerCase()); const t = L.join(' and '), lay = _tkLay(); if (!lay || !t) return; const e = gpEl('div', 'tk-got'), k = Object.keys(f.i)[0]; e.innerHTML = k ? _ctyArt(k, 54) : ''; e.appendChild(gpEl('b', '', t)); lay.appendChild(e); setTimeout(() => e.remove(), 4200); try { _tkV().talkDo(S.id, 'hold', 1.6); } catch (x) { /* no body */ } if (typeof gardenSfx === 'function') gardenSfx('coin'); }

/* ---------- with the hands ---------- */
const TK_HANDS = [[/^Give something/, 'Hold something out'], [/^Can I do anything/, 'Offer to help'], [/^What have you got/, 'Look at the shelf'], [/^(Do you trade|Would you swap)/, 'Swap'], [/^Give /, ''], [/^What was it you needed/, 'What they asked for'], [/^You were going to say/, ''], [/^Is the one thing enough/, '']];
function tkHands(id) {
  if (_tkl.hands) { _tkl.hands.remove(); _tkl.hands = null; } const r = cityResident(id), lay = _tkLay(); if (!r || !lay) return; const o = _tk.S && _tk.S.o || _tk.o || {}; _ctk.o = o; _ctk.said = 99; let L = []; try { L = _ctyActs(r); } catch (e) { return; } if (!L.length) return; const el = _tkl.hands = gpEl('div', 'tk-hands');
  for (const a of L) { const h = TK_HANDS.find(q => q[0].test(a.label)), b = faceButton(h && h[1] || a.label, { plain: true, run: () => { tkLeave(); if (_tkl.hands) { _tkl.hands.remove(); _tkl.hands = null; } const T = cityTalk(id, Object.assign({}, o, { plain: 1 })); if (T && T.el) { const go = [...T.el.querySelectorAll('.wd-talk-go button')].find(x => x.textContent === a.label); if (go) go.click(); } } }); el.appendChild(b); } lay.appendChild(el); _tkl.handsTill = _tk.S ? 0 : performance.now() + 6500;
}

/* ---------- where everything stands, picture by picture ---------- */
/** Where my answers stand: beside me, on whichever side they cover nobody and no words. They keep their place unless another is clearly better. */
function _tkSpot(e, W, H, w, h, p, heads, put) {
  const r = Math.max(18, p.r), fit = (x, y) => [Math.max(14, Math.min(W - 14 - w, x)), Math.max(14, Math.min(H - h - 70, y))], L = [fit(p.x - r * 1.9 - w, p.y - r), fit(p.x + r * 1.9, p.y - r), fit(p.x - r * 1.9 - w, p.y + r * 1.5), fit(p.x + r * 1.9, p.y + r * 1.5), fit(p.x - w / 2, p.y + r * 4.5), fit(W * .5 - w / 2, H), fit(14, H * .62), fit(W, H * .62)];
  const lap = (x, y, a, b, c, d) => Math.max(0, Math.min(x + w, c) - Math.max(x, a)) * Math.max(0, Math.min(y + h, d) - Math.max(y, b)); let best = 0, bs = 1e12; const cost = L.map(([x, y], i) => {
    let c = Math.hypot(x + w / 2 - p.x, y + h / 2 - p.y) * 14; for (const q of heads) { const z = Math.max(18, q.r); c += lap(x, y, q.x - z * 1.25, q.y - z * 1.4, q.x + z * 1.25, q.y + z * 1.2) * 9 + lap(x, y, q.x - z * 1.3, q.y + z * 1.2, q.x + z * 1.3, q.y + z * 4.6) * 2.5; } for (const q of put) c += lap(x, y, q.x - q.w / 2, q.y, q.x + q.w / 2, q.y + q.h) * 6; if (c < bs) { bs = c; best = i; } return c; });
  if (_tkl.spotFor !== e || _tkl.spot == null || cost[_tkl.spot] > bs * 1.5 + 4000) { _tkl.spotFor = e; _tkl.spot = best; } return L[_tkl.spot];
}
function _tkFrame() {
  _tkl.raf = 0; const lay = _tkl.lay, now = performance.now(), R = _tkl.run, S = _tk.S; if (!lay || !lay.isConnected) { _tkl.B.length = 0; return; }
  if (R && _tk.S === R.S && now >= R.next) { if (R.i < R.L.length) _tkStep(R); else if (!R.said) { R.said = true; if (tkMay(R.S)) _tkAnswers(R.S, R.V); const d = R.done; d(); } }
  if (S && R && R.said && R.V.O.length && S.picked !== S.step) { const may = tkMay(S); if (may && !_tkl.ans) _tkAnswers(S, R.V); else if (!may && _tkl.ans) _tkAnsOff(); }
  if (_tkl.handsTill && now > _tkl.handsTill && _tkl.hands && !S) { _tkl.hands.remove(); _tkl.hands = null; } if (S && S.full && _ctr.hold && _ctr.hold.id === S.id) _ctr.hold.until = now + 6000;
  const W = lay.clientWidth, H = lay.clientHeight, G = new Map(); for (let i = _tkl.B.length - 1; i >= 0; i--) { const b = _tkl.B[i]; if (now > b.till) { if (!b.gone) { b.gone = now; b.el.classList.add('is-gone'); } if (now - b.gone > 240) { b.el.remove(); _tkl.B.splice(i, 1); } } }
  const me = tkHead('me'), seat = { x: W * .24, y: H * .6, r: 40 }, heads = new Map(), headOf = (k) => { if (heads.has(k)) return heads.get(k); let p = k === 'me' ? me && !me.hidden ? me : null : tkHead(k); if (!p) p = k === 'me' ? seat : /^w\d+$/.test(k) ? { x: W * .8, y: H * .5, r: 40, off: true } : null; heads.set(k, p); return p; };
  for (const b of _tkl.B) { if (!G.has(b.key)) G.set(b.key, []); G.get(b.key).push(b); } const put = [];
  for (const [k, L] of G) { const p = headOf(k); if (!p) { for (const b of L) b.el.style.visibility = 'hidden'; continue; } let y = p.y - p.r * 1.25 - 16; for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (!b.w || b.cw !== W || b.old !== b.el.classList.contains('is-old')) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; b.cw = W; b.old = b.el.classList.contains('is-old'); } put.push({ b, x: p.x, y: y - b.h, w: b.w, h: b.h, px: p.x, last: i === L.length - 1 }); y -= b.h + 7; } const top = y; if (top < 10) for (const q of put) if (L.includes(q.b)) q.y += Math.min(10 - top, Math.max(0, H * .5)); }
  // two heads close together: their words stand apart, each on its own side
  for (let i = 0; i < put.length; i++) for (let j = i + 1; j < put.length; j++) { const a = put[i], b = put[j]; if (a.b.key === b.b.key || a.y > b.y + b.h || b.y > a.y + a.h) continue; const need = (a.w + b.w) / 2 + 12, d = b.x - a.x, over = need - Math.abs(d); if (over > 0) { const s = (d || b.px - a.px || 1) > 0 ? 1 : -1; a.x -= s * over / 2; b.x += s * over / 2; } }
  for (const q of put) { const x = Math.max(q.w / 2 + 12, Math.min(W - q.w / 2 - 12, q.x)), y = Math.max(10, Math.min(H - q.h - 12, q.y)), b = q.b; if (b.x == null) { b.x = x; b.y = y; } else { b.x += (x - b.x) * .28; b.y += (y - b.y) * .28; } b.el.style.visibility = ''; b.el.style.transform = `translate(${(b.x - q.w / 2).toFixed(1)}px, ${b.y.toFixed(1)}px)`; b.el.style.setProperty('--x', Math.round(q.px - b.x + q.w / 2) + 'px'); }
  if (_tkl.ans) { const e = _tkl.ans, w = e.offsetWidth, h = e.offsetHeight, p = headOf('me'), o = S ? tkHead(S.id) : null, two = S ? tkTwo() : -1, f = two >= 0 ? tkHead('w' + two) : null, [x, y] = _tkSpot(e, W, H, w, h, p, [p, o, f].filter(Boolean), put); const q = _tkl.at || (_tkl.at = { x, y }); if (e !== _tkl.ansWas) { q.x = x; q.y = y; _tkl.ansWas = e; } q.x += (x - q.x) * .2; q.y += (y - q.y) * .2; e.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`; }
  if (_tkl.B.length || _tk.S || _tkl.ans || _tkl.hands) _tkl.raf = requestAnimationFrame(_tkFrame);
}
/* 1 to 4 answer, wherever the keys are; L makes the words large at the foot for whoever needs that. */
if (typeof window !== 'undefined') window.addEventListener('keydown', (ev) => {
  const S = _tk.S; if (!S || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return; const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  if (/^[1-5]$/.test(ev.key) && _tkl.ans) { const b = _tkl.ans.querySelectorAll('button')[Number(ev.key) - 1]; if (b && !b.disabled) { ev.preventDefault(); ev.stopImmediatePropagation(); b.click(); } } else if ((ev.key === 'l' || ev.key === 'L') && S.card) { ev.preventDefault(); ev.stopImmediatePropagation(); const on = S.card.el.classList.toggle('tk-big'); gpSet('tkbig', on ? 1 : 0); }
}, true);
