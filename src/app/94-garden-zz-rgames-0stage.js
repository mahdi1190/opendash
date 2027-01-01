/* ============================================================
   THE ROOM GAMES, the stage: the workbench seen from close by, over the whole garden. A game draws in 1600 x 900 units whatever the window; more may show at the sides or
   above (ctx.view), so its background is painted to ctx.view and what matters is kept in 0..1600 x 0..900 (and out of the top right corner, 170 x 80, where the X is).
   A round: the start card, play, the end card. This file does those, the keys, the pad, the pause, the pay and the records; the game does nothing but its bench.
   ============================================================ */
const RGS_W = 1600, RGS_H = 900;
const _rgs = { on: null, tries: 0 };
// (the world behind goes on, but nobody can see it: it is not painted while a bench covers it)
Promise.resolve().then(() => { const V = window.GardenVale3D; if (!V || !V.frame || Object.isFrozen(V)) return; const paint = V.frame; V.frame = function (t) { const T = _rgs.on; if (T && T.last - T.born > 400) return; return paint.apply(this, arguments); }; });
const RGS_LINES = [['Well. It was warm in here, at least.', 'The bench has seen worse. Not often.'], ['There is something in it. Deep in it.', 'Not bad for a hand that was only passing.'], ['Good work. You could be left alone with it.', 'That is properly done. Do not tell the others.'], ['Beautiful. I have nothing to teach you but the washing up.', 'I shall pretend I did that one.']];

/** r: the round of a friend's that is joined with it (94-garden-zz-rgames-0two.js). */
function gardenRoomGame(id, room, r) {
  const row = ROOM_GAMES.get(String(id)), host = typeof _gw !== 'undefined' && _gw.on && _gw.box; if (!row || !host) return false; if (_rgs.on) { if (_rgs.on.row === row) { if (r) _rgtTake(_rgs.on, r); return true; } _rgsClose(true); }
  room = room === undefined ? _grm.on && _grm.R || null : room; try { _gw.keys.clear(); _gw.path = []; _grm.keys.clear(); if (_grm.me) Object.assign(_grm.me, { tx: null, ty: null, go: null }); gardenBubbleClose(); } catch (e) { /* not in the way */ }
  const el = gpEl('div', 'rgs'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', row.name); el.tabIndex = -1;
  el.innerHTML = `<canvas class="rgs-c" aria-hidden="true"></canvas><div class="rgs-bar"><button type="button" class="rgs-b" data-do="mute"></button><button type="button" class="rgs-b" data-do="close" aria-label="Leave" title="Leave (Esc)">${icon('x')}</button></div><div class="rgs-cards"></div><p class="rgs-live" aria-live="polite"></p>`;
  const cv = el.querySelector('canvas'), T = _rgs.on = { row, room, el, cv, g: cv.getContext('2d'), host, state: 'card', k: 1, dpr: 1, ox: 0, oy: 0, view: { x: 0, y: 0, w: RGS_W, h: RGS_H }, bakes: new Map(), size: '', raf: 0, last: 0, held: new Set(), ptr: { x: RGS_W / 2, y: RGS_H / 2, down: false, over: false, touch: false }, pid: null, shake: 0, pops: [], timers: [], pad: {}, keeper: _rgKeeper(room, row), closing: false };
  (document.fullscreenElement || document.body).append(el); RGKEYS.fn = (ev, down) => _rgsKey(T, ev, down); gpSet('rg.f.' + row.id, 1);
  const P = (type, fn) => cv.addEventListener(type, fn);
  P('pointerdown', (ev) => { if (T.pid != null || ev.button > 0) return; ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* gone */ } T.pid = ev.pointerId; T.ptr.touch = ev.pointerType === 'touch'; _rgsAt(T, ev); _rgsDown(T); });
  P('pointermove', (ev) => { if (T.pid != null && ev.pointerId !== T.pid) return; _rgsAt(T, ev); T.ptr.over = true; T.ptr.pad = false; _rgsCall(T, 'move', T.ptr.x, T.ptr.y); }); const up = (ev) => { if (ev.pointerId !== T.pid) return; T.pid = null; _rgsAt(T, ev); _rgsUp(T); }; P('pointerup', up); P('pointercancel', up); P('lostpointercapture', up); P('pointerleave', () => { if (T.pid == null) T.ptr.over = false; });
  P('wheel', (ev) => { ev.preventDefault(); if (T.state === 'play') _rgsCall(T, 'wheel', Math.sign(ev.deltaY) * Math.min(3, Math.abs(ev.deltaY) / 100 || 1)); });
  // nothing done on the bench is done in the room behind it
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'wheel', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) el.addEventListener(t, (ev) => { ev.stopPropagation(); if (t === 'contextmenu') ev.preventDefault(); }, { passive: t !== 'contextmenu' && t !== 'wheel' });
  el.querySelector('.rgs-bar').addEventListener('click', (ev) => { const b = ev.target.closest('[data-do]'); if (!b) return; if (b.dataset.do === 'close') _rgsClose(); else { gpSet('rg.mute', RGK.muted() ? 0 : 1); RGK.quiet(); _rgsMute(T); el.focus({ preventScroll: true }); } });
  T.vis = () => { if (document.hidden) _rgsPause(T); }; T.blur = () => { if (T.state === 'play') _rgsPause(T); }; document.addEventListener('visibilitychange', T.vis); window.addEventListener('blur', T.blur); _rgsMute(T); el.focus({ preventScroll: true }); _rgsNew(T); if (r) _rgtTake(T, r); else _rgsStart(T); T.last = T.born = performance.now(); T.hands = setInterval(() => { if (T.state === 'play' && T.room && _grm.R === T.room) gardenRoomDo('hold', 4200); }, 4000);   // (whoever is in the room with you sees your hands at it, not somebody asleep on their feet)
  T.raf = requestAnimationFrame((t) => _rgsLoop(T, t)); requestAnimationFrame(() => el.classList.add('is-on')); return true;
}
function _rgsMute(T) { const b = T.el.querySelector('[data-do="mute"]'), m = RGK.muted(); b.innerHTML = icon(m ? 'volume-x' : 'volume-2'); b.title = m ? 'Sound on' : 'Sound off'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String(m)); }
function gardenRoomGameClose() { if (_rgs.on) _rgsClose(); }
function _rgsClose(now) {
  const T = _rgs.on; if (!T || T.closing) return; T.closing = true; _rgtFree(T); _rgs.on = null; RGKEYS.fn = null; cancelAnimationFrame(T.raf); clearInterval(T.hands); RGK.quiet(); document.removeEventListener('visibilitychange', T.vis); window.removeEventListener('blur', T.blur); try { if (T.game && T.game.end) T.game.end(); } catch (e) { console.error('[room games] ' + T.row.id, e); }
  T.el.classList.remove('is-on'); T.el.inert = true; T.bakes.clear(); if (now || RGK.calm()) T.el.remove(); else setTimeout(() => T.el.remove(), 220);
  try { _gw.keys.clear(); _grm.keys.clear(); T.host.focus({ preventScroll: true }); } catch (e) { /* nowhere to go back to */ }
  if (T.said && T.room && _grm.on && _grm.R === T.room) setTimeout(() => { if (_grm.R !== T.room) return; if (T.keeper.id) cityVoice(T.keeper.id, T.said); _grmSay(T.keeper.name + ': “' + T.said + '”', 7000); }, 350);
}

/* ---------- a round ---------- */
function _rgsNew(T) {
  const row = T.row, day = gardenDay(), daily = gpGet('rg.d.' + row.id) !== day, seed = gardenHash('rg|' + row.id + '|' + (T.two ? 't' + T.two.seed : daily ? day : 'p' + Date.now() + (_rgs.tries++))), bits = new RGK.Bits(); try { if (T.game && T.game.end) T.game.end(); } catch (e) { /* it is over */ }
  T.daily = daily; T.bits = bits; T.t = 0; T.shake = 0; T.pops = []; T.timers = []; T.over = null; T.held.clear(); T.bakes.clear(); T.cur = '';
  const ctx = T.ctx = {
    W: RGS_W, H: RGS_H, get view() { return T.view; }, get t() { return T.t; }, seed, /** One bench with a friend: 94-garden-zz-rgames-0both.js. */ two: T.duo || null, day, daily, rand: RGK.rng(seed), get calm() { return RGK.calm(); }, get playing() { return T.state === 'play'; }, ptr: T.ptr, held: T.held, bits, sfx: RGK.sfx, keeper: T.keeper.name, best: rgBest(row.id),
    /** The bench jolts: 1 is a good knock. */
    shake: (k) => { if (!RGK.calm()) T.shake = Math.min(2.5, Math.max(T.shake, k == null ? 1 : k)); },
    /** Words that rise from a place and go. o: { c, size, life } */
    pop: (s, x, y, o) => { _rgtPop(T, s); T.pops.push(Object.assign({ s, x, y, t: 0, life: 1.3, size: 40, c: '#fff2cf' }, o)); },
    /** Later, in the game's own time (it stops while the game is paused). */
    after: (s, fn) => { T.timers.push({ at: T.t + s, fn }); },
    cursor: (c) => { if (T.cur !== c) { T.cur = c; T.cv.style.cursor = c || ''; } },
    /** A picture kept: painted once by paint(g) in the game's units inside x, y, w, h, as sharp as the window. Returns { draw(g, dx, dy) }. Another key is another picture; ctx.unbake(key) has it painted again. */
    bake: (key, x, y, w, h, paint) => { let B = T.bakes.get(key); if (!B) { const s = T.k * T.dpr, c = RGK.canvas(Math.ceil(w * s) + 2, Math.ceil(h * s) + 2), g = c.getContext('2d'); g.setTransform(s, 0, 0, s, -x * s + 1, -y * s + 1); paint(g); B = { c, draw: (q, dx, dy) => q.drawImage(c, x + (dx || 0) - 1 / s, y + (dy || 0) - 1 / s, c.width / s, c.height / s) }; T.bakes.set(key, B); } return B; },
    unbake: (key) => { T.bakes.delete(key); },
    /** Another canvas under this one, for a game that has a scene of its own (three.js: window.Vale3D and THREE are there). It is kept as large as the window; its size in real pixels is width and height. */
    under: () => { if (!T.sub) { T.sub = gpEl('canvas', 'rgs-c'); T.el.prepend(T.sub); T.sub.width = T.cv.width; T.sub.height = T.cv.height; } return T.sub; },
    /** The round is over. o: { line } if this end has its own words. */
    finish: (score, o) => { if (T.over || T.state !== 'play') return; let n = Math.max(0, Math.min(row.max, Math.round(Number(score) || 0))); if (_rgbOn(T)) { if (!T.two.res) T.two.end(n, ''); if (T.two.res) n = Math.max(0, Math.min(row.max, T.two.res.n)); } T.over = Object.assign({ score: n }, o); RGK.quiet(); _rgsEnd(T); },
  };
  _rgsSize(T); try { T.game = row.make(ctx) || {}; T.bad = 0; } catch (e) { console.error('[room games] ' + row.id, e); T.game = {}; T.bad = 9; }
}
function _rgsCall(T, name, ...a) { if (T.state !== 'play' || !T.game || typeof T.game[name] !== 'function') return; try { return T.game[name](...a); } catch (e) { if (T.bad++ < 3) console.error('[room games] ' + T.row.id, e); } }
function _rgsAt(T, ev) { const r = T.cv.getBoundingClientRect(); T.ptr.x = ((ev.clientX - r.left) * (T.cv.clientWidth / (r.width || 1)) - T.ox) / T.k; T.ptr.y = ((ev.clientY - r.top) * (T.cv.clientHeight / (r.height || 1)) - T.oy) / T.k; }
function _rgsDown(T) { if (T.state === 'pause') { _rgsGoOn(T); return; } if (T.state !== 'play') return; T.ptr.down = true; _rgsCall(T, 'down', T.ptr.x, T.ptr.y); }
function _rgsUp(T) { if (!T.ptr.down) return; T.ptr.down = false; _rgsCall(T, 'up', T.ptr.x, T.ptr.y); }
function _rgsLetGo(T) { _rgsUp(T); for (const k of [...T.held]) { T.held.delete(k); _rgsCall(T, 'key', k, false); } }
/** The keys, before anybody else has them (94-garden-0a-roomkeys.js). true: taken. */
function _rgsKey(T, ev, down) {
  if (ev.gardenUse) return true; if (ev.ctrlKey || ev.metaKey || ev.altKey || /^F\d+$/.test(ev.key)) return false; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, b = document.activeElement && T.el.contains(document.activeElement) && document.activeElement.closest('button');
  if (k === 'Escape') { if (down && !ev.repeat) _rgsClose(); return true; } if (k === 'Tab') { if (down) { const L = [...T.el.querySelectorAll('button')].filter(q => q.offsetParent), i = L.indexOf(document.activeElement); if (L.length) L[(i + (ev.shiftKey ? L.length - 1 : 1) + (i < 0 && !ev.shiftKey ? 0 : 0)) % L.length].focus(); } return true; }
  if (b && (k === 'Enter' || k === ' ')) { if (down && !ev.repeat) b.click(); return true; } _rgsPress(T, k, down, ev.repeat); return true;
}
function _rgsPress(T, k, down, rep) {
  if (down && !rep && T.state === 'pause') { _rgsGoOn(T); return; } if (T.state !== 'play') { if (down && !rep && (k === 'Enter' || k === ' ') && T.go) T.go(); return; }
  if (down) { if (!rep) T.held.add(k); } else if (!T.held.delete(k)) return; if (rep) return; if (T.game && T.game.key) { _rgsCall(T, 'key', k, down); return; }
  if (k === ' ' || k === 'Enter') { if (down) _rgsDown(T); else _rgsUp(T); }   // (a game that knows no keys: the arrows are the pointer, the space bar the button)
}
/** A pad: the left stick is the pointer, A presses, the cross is the arrows, B or Start leaves. */
function _rgsPad(T, dt) {
  let p = null; try { p = [...navigator.getGamepads()].find(q => q && q.connected); } catch (e) { return; } if (!p) return; const o = T.pad, dead = (v) => (Math.abs(v) < .16 ? 0 : v * Math.abs(v)), x = dead(p.axes[0] || 0), y = dead(p.axes[1] || 0), B = (i) => !!(p.buttons[i] && p.buttons[i].pressed), one = (i, on, off) => { if (B(i) && !o[i]) on(); if (!B(i) && o[i] && off) off(); o[i] = B(i); };
  if (x || y) { T.ptr.x = RGK.clamp(T.ptr.x + x * dt * 1100, 0, RGS_W); T.ptr.y = RGK.clamp(T.ptr.y + y * dt * 1100, 0, RGS_H); T.ptr.over = T.ptr.pad = true; _rgsCall(T, 'move', T.ptr.x, T.ptr.y); } else if (T.pid != null) T.ptr.pad = false;
  one(0, () => { if (T.state === 'play') { T.ptr.pad = true; _rgsDown(T); } else if (T.state === 'pause') _rgsGoOn(T); else if (T.go) T.go(); }, () => _rgsUp(T)); one(1, () => _rgsClose()); one(9, () => _rgsClose()); [[12, 'ArrowUp'], [13, 'ArrowDown'], [14, 'ArrowLeft'], [15, 'ArrowRight'], [2, ' '], [3, 'Enter']].forEach(([i, k]) => one(i, () => _rgsPress(T, k, true), () => _rgsPress(T, k, false)));
}

/* ---------- the picture ---------- */
function _rgsSize(T) {
  const w = T.el.clientWidth || 1, h = T.el.clientHeight || 1, k = Math.min(w / RGS_W, h / RGS_H); let d = Math.min(2, window.devicePixelRatio || 1); d = Math.min(d, Math.sqrt(5.2e6 / (w * h))); const key = w + 'x' + h + 'x' + d.toFixed(3); if (T.size === key) return false; T.size = key; T.k = k; T.dpr = d; T.ox = (w - RGS_W * k) / 2; T.oy = (h - RGS_H * k) / 2; T.view = { x: -T.ox / k, y: -T.oy / k, w: w / k, h: h / k }; for (const c of [T.cv, T.sub]) if (c) { c.width = Math.round(w * d); c.height = Math.round(h * d); } T.el.style.setProperty('--rgk', String(Math.max(.62, Math.min(1.5, k)))); T.bakes.clear(); return true;
}
function _rgsLoop(T, now) {
  if (_rgs.on !== T) return; if (!T.el.isConnected || !_gw.on || T.room && _grm.R !== T.room) { _rgsClose(true); return; } T.raf = requestAnimationFrame((t) => _rgsLoop(T, t)); const real = Math.max(0, (now - T.last) / 1000), dt = Math.min(.05, real); T.last = now; _rgsSize(T); _rgsPad(T, dt); if (_rgs.on !== T) return;
  if (T.state === 'play' && T.held.size && !(T.game && T.game.key)) { const h = (a, b) => (T.held.has(a) || T.held.has(b) ? 1 : 0), x = h('ArrowRight', 'd') - h('ArrowLeft', 'a'), y = h('ArrowDown', 's') - h('ArrowUp', 'w'); if (x || y) { T.ptr.x = RGK.clamp(T.ptr.x + x * dt * 620, 0, RGS_W); T.ptr.y = RGK.clamp(T.ptr.y + y * dt * 620, 0, RGS_H); T.ptr.pad = T.ptr.over = true; _rgsCall(T, 'move', T.ptr.x, T.ptr.y); } }
  // never a step of no time: the first frame after a count or a pause may carry an older time than its start, and a game that asks how fast a hand is divides by it
  if (T.state === 'play' && dt > 0) { const n = dt > .02 ? 2 : 1; for (let i = 0; i < n && T.state === 'play'; i++) { T.t += dt / n; _rgsCall(T, 'step', dt / n); for (const q of T.timers.filter(q => q.at <= T.t)) { T.timers.splice(T.timers.indexOf(q), 1); try { q.fn(); } catch (e) { console.error('[room games] ' + T.row.id, e); } } } }
  if (T.state !== 'pause') { T.bits.step(dt); T.shake *= Math.exp(-dt * 7); for (const p of T.pops) p.t += dt; T.pops = T.pops.filter(p => p.t < p.life); }
  const g = T.g, s = T.k * T.dpr, a = T.shake > .02 ? T.shake * 7 : 0, sx = a * Math.sin(now * .071), sy = a * Math.cos(now * .093); g.setTransform(1, 0, 0, 1, 0, 0); if (T.sub) g.clearRect(0, 0, T.cv.width, T.cv.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setTransform(s, 0, 0, s, (T.ox + sx * T.k) * T.dpr, (T.oy + sy * T.k) * T.dpr);
  g.save(); try { if (T.game && T.game.draw) T.game.draw(g, RGS_W, RGS_H, T.view); } catch (e) { if (T.bad++ < 3) console.error('[room games] ' + T.row.id, e); } g.restore(); g.setTransform(s, 0, 0, s, T.ox * T.dpr, T.oy * T.dpr); T.bits.draw(g);
  for (const p of T.pops) { const u = p.t / p.life; g.globalAlpha = u > .65 ? (1 - u) / .35 : 1; const z = RGK.ease.back(Math.min(1, p.t * 5)); RGK.text(g, p.s, p.x, p.y - (RGK.calm() ? 0 : 70 * RGK.ease.out(u)), { size: p.size * z, c: p.c, edge: 'rgba(40,18,6,.8)', edgeW: p.size * .22, jig: .6 }); } g.globalAlpha = 1;
  _rgtFrame(T, g, now, dt);
  if (T.ptr.pad && T.state === 'play') { g.strokeStyle = '#3a2010'; g.lineWidth = 7; g.beginPath(); g.arc(T.ptr.x, T.ptr.y, T.ptr.down ? 13 : 18, 0, RGK.TAU); g.stroke(); g.strokeStyle = '#ffe9b0'; g.lineWidth = 3.5; g.stroke(); }
}

/* ---------- the cards ---------- */
function _rgsCard(T, cls, html) { const B = T.el.querySelector('.rgs-cards'); B.innerHTML = ''; if (!html) return null; const c = gpEl('div', 'rgs-card ' + cls); c.innerHTML = html; B.append(c); return c; }
const _rgsFacts = (T) => { const r = T.row, b = rgBest(r.id), f = _rgFriend(r), L = [`<span><i>${esc(T.keeper.name)}</i><b>${r.keeper.score}</b></span>`]; if (b) L.push(`<span><i>Your best</i><b>${b}</b></span>`); if (f) L.push(`<span><i>${esc(f.who)}, today</i><b>${f.n}</b></span>`); return `<div class="rgs-facts">${L.join('')}</div>`; };
function _rgsStart(T) {
  T.state = 'card'; const r = T.row, q = _rgtStart(T), c = _rgsCard(T, 'is-start', `<small>${T.daily ? 'Today’s round, the same for everybody' : 'Another go'}</small><h2>${esc(r.name)}</h2><p>${esc(r.how)}</p>${_rgsFacts(T)}${q.note}${q.html}`), alone = () => { T.go = null; _rgsCard(T); T.state = 'play'; T.el.focus({ preventScroll: true }); RGK.sfx.pop(.6); _rgsCall(T, 'begin'); }; T.go = q.go || alone; c.querySelector('.rgs-go').onclick = () => T.go && T.go(); const al = c.querySelector('[data-a="alone"]'), ag = c.querySelector('[data-a="rg"]'); if (al) al.onclick = alone; if (ag) ag.onclick = () => _rgtAsk(T, 'rg');
}
/** A new round for me alone. */
function _rgsAlone(T) { _rgtFree(T); T.go = null; _rgsCard(T); _rgsNew(T); T.state = 'play'; T.el.focus({ preventScroll: true }); RGK.sfx.pop(.6); _rgsCall(T, 'begin'); }
function _rgsPause(T) { if (T.state !== 'play') return; _rgsLetGo(T); T.pid = null; T.state = 'pause'; RGK.quiet(); const c = _rgsCard(T, 'is-pause', _rgtOthers(T).some(_rgtBusy) ? `<h2>${T.duo ? 'Your hands are resting' : 'Your bench waits'}</h2><p>${esc(_rgtOthers(T).find(_rgtBusy).name)} ${T.duo ? 'keeps at it' : 'plays on'}. Click, or press a key, to go on.</p>` : '<h2>Everything waits</h2><p>Click, or press a key, to go on.</p>'); c.onclick = () => _rgsGoOn(T); }
function _rgsGoOn(T) { if (T.state !== 'pause') return; _rgsCard(T); T.state = 'play'; T.last = T.freshAt = performance.now(); T.el.focus({ preventScroll: true }); }
/** What a round brings (gardenWin, 94-garden-win-1core.js). With a friend: the round's name on both pages, and who really played (94-garden-zz-rgames-0two.js). */
function _rgsPay(T, n) { if (T.daily && !T.two) gpSet('rg.d.' + T.row.id, gardenDay()); T.with = _rgtWith(T); T.round = T.two ? 'rg.' + T.two.tag : undefined; const two = T.with.length > 0, f = rgGood(T.row, n); return n || two ? gardenWin({ game: T.row.id, round: T.round, good: two ? .5 + .5 * f : f, won: n > T.row.keeper.score, with: T.with, show: false }) : null; }
function _rgsEnd(T) {
  T.state = 'end'; _rgsUp(T); T.held.clear(); T.cv.style.cursor = ''; const r = T.row, n = T.over.score, st = rgStars(r, n), both = _rgbOn(T), rec = both ? 'b.' + r.id : r.id, was = rgBest(rec), best = n > was, beat = n > r.keeper.score, first = beat && !both && !gpGet('rg.k.' + r.id), W = _rgsPay(T, n); if (T.two) T.two.done(n); T.endHtml = ''; if (best) gpSet('rg.' + rec, n); if (first) gpSet('rg.k.' + r.id, 1); if (n && !both) _rgTell(r, n);
  let line = T.over.line; if (!line) { let L = typeof r.lines === 'function' ? r.lines(st, n) : r.lines[st]; if (!L || !L.length) L = RGS_LINES[st]; line = Array.isArray(L) ? L[gardenHash('l' + n + T.ctx.seed) % L.length] : L; }
  T.said = beat ? r.keeper.line || 'That was my record. I had only just got used to it.' : ''; const D = RGK.calm() ? 0 : 1;
  const show = () => { if (_rgs.on !== T || T.state !== 'end') return;
    const c = _rgsCard(T, 'is-end', `<div class="rgs-stars" role="img" aria-label="${st} of 3 stars">${[0, 1, 2].map(i => `<i class="${i < st ? 'is-on' : ''}" style="--n:${i}">★</i>`).join('')}</div><div class="rgs-score"><b>0</b><small>${esc(r.unit)}</small></div>${best && was ? `<span class="rgs-new">${both ? 'Your best together' : 'Your best yet'}</span>` : ''}<p class="rgs-line">${esc(line)}</p>${T.said ? `<blockquote>${esc(T.keeper.name)}: “${esc(T.said)}”</blockquote>` : ''}${T.two ? '<div class="rgs-two-end"></div>' : _rgsFacts(T)}<div class="rgs-won"></div><div class="rgs-row"><button type="button" class="rgs-go" data-a="again">${esc(_rgtAgain(T).label)}</button><button type="button" class="rgs-no" data-a="alone"${_rgtAgain(T).two ? '' : ' hidden'}>Alone</button><button type="button" class="rgs-no" data-a="leave">Leave</button></div>`);
    if (W) c.querySelector('.rgs-won').append(gardenWinCard(W)); T.el.querySelector('.rgs-live').textContent = `${W ? `${W.coins} coins. ${W.prizes.map(q => q.name + '. ').join('')}` : ''}${n} ${r.unit}, ${st} of 3 stars. ${line}`; const num = c.querySelector('.rgs-score b'), t0 = performance.now(), tick = () => { if (!num.isConnected) return; const u = D ? Math.min(1, (performance.now() - t0) / 700) : 1; num.textContent = String(Math.round(n * RGK.ease.out(u))); if (u < 1) requestAnimationFrame(tick); }; tick();
    for (let i = 0; i < st; i++) setTimeout(() => { if (_rgs.on === T && T.state === 'end') RGK.sfx.chime([523, 659, 784][i], 1.3); }, D * (350 + i * 260)); if (!st) RGK.sfx.fail(.8); if (st === 3) setTimeout(() => { if (_rgs.on === T && T.state === 'end') T.bits.burst('paper', RGS_W / 2, RGS_H * .3, 70, { k: 1.3 }); }, D * 900);
    const again = () => _rgtAgain(T).run(); _rgtEnd(T); c.querySelector('[data-a="alone"]').onclick = () => _rgsAlone(T); c.querySelector('[data-a="again"]').onclick = again; c.querySelector('[data-a="leave"]').onclick = () => _rgsClose(); setTimeout(() => { if (_rgs.on === T && T.state === 'end') T.go = again; }, 650);
  }; T.go = null; setTimeout(show, D * 700);
}
