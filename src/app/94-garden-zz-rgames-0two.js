/* ============================================================
   THE ROOM GAMES, against each other: with a friend in the garden every game of the list can be played by both at once, without the game knowing of it.
   The same round (the luck comes from the round's seed), the same moment (three, two, one), each at a bench of their own; over mine I see the other's hand where it is on
   theirs, what the game calls out to them, and how they stand; and both have the same end card. Asking, joining, the clock: 94-garden-live-9with.js.
   A row needs nothing for it. It may say how a round stands before it is over: so(G) -> the score as it would be now (G: what make() gives as `dbg`). Without it a G.score or G.sum is taken.
   ============================================================ */
/** How the older games stand, by what they keep: the same sum they make at their end, without what only the end gives. */
const RG_SO = (() => {
  const of3 = (G) => G.got.reduce((a, q) => a + q.f, 0) / 3 * 100, by = (a, b) => (G) => (G[b] > 0 ? G[a] / G[b] * 100 : 0);
  return Object.freeze({ breath: of3, 'strike-while': of3, throwing: of3, 'hot-spots': by('sum', 'n'), 'fair-cut': by('sum', 'n'), pull: by('sum', 'w'), 'the-nose': by('sum', 'w'), 'going-up': by('sum', 'all'), 'warp-weft': by('sum', 'all'), tubes: by('right', 'all'),
    'firefly-letters': (G) => G.sum / 11 * 100, 'the-forger': (G) => (G.all > 0 ? G.pts / G.all * 88 : 0) + (G.fixed ? 12 : 0) - G.bad * 2.5, slippery: (G) => G.pts / 30 * 100, 'all-the-pieces': (G) => G.sum + (G.fin ? 0 : G.S.reduce((m, s) => m + (s.base || !s.in ? 0 : s.q * 4.3), 0)) - G.wrong * 1.5,
    'mouse-piano': (G) => G.cheese * 13 + Math.min(10, G.crumbs), 'pipe-dream': (G) => G.fixed * 7, shh: (G) => G.home * 7 + (G.bold ? 6 : 0) - G.wakes * 7, 'one-more': (G) => (G.st === 'play' || G.st === 'hold' ? G.tall() : G.score), tumblers: (G) => G.sum - G.slips * 2.6, 'wash-day': (G) => G.pairs * 4 + G.odd.filter(o => o.own).length * 4 - G.wrong * 1.5, 'paper-wings': (G) => G.n * 14 + (G.hit.bun ? 18 : 0) });
})();
function _rgtSo(T) { if (T.over) return T.over.score; const G = T.game && T.game.dbg, f = T.row.so || RG_SO[T.row.id]; let n = null; try { n = f ? f(G) : !G ? null : typeof G.score === 'number' ? G.score : typeof G.sum === 'number' ? G.sum : null; } catch (e) { n = null; } return Number.isFinite(n) ? Math.max(0, Math.min(T.row.max, Math.round(n))) : -1; }
const _rgtName = (id) => { const g = ROOM_GAMES.get(id); return g ? g.name : 'a game'; };
withOn('rg', {
  name: _rgtName, ok: (id) => ROOM_GAMES.has(id), ask: (r, who) => `${who} wants to play ${_rgtName(r.what)} against you.`, late: (r, who) => `${who} is playing ${_rgtName(r.what)}. The same round is there for you.`,
  quiet: (r) => !!_rgs.on && _rgs.on.row.id === r.what && (_rgs.on.state === 'card' || _rgs.on.state === 'end'), open: (r) => gardenRoomGame(r.what, undefined, r),
});
/** The others in it, or who have been in it. */
const _rgtOthers = (T) => (T.two ? T.two.others() : []), _rgtBusy = (q) => q.here && (q.st === 'in' || q.st === 'coming');
function _rgtFree(T) { const r = T.two; T.two = null; T.duo = null; T.next = null; if (T.twoOff) T.twoOff(); T.twoOff = null; if (r) r.leave(); if (T.strip) { T.strip.remove(); T.strip = null; } }
/** This bench is in that round now. */
function _rgtTake(T, r) {
  if (T.two !== r) { _rgtFree(T); T.two = r; T.kind = r.kind; T.ghosts = new Map(); T.grip = T.word = ''; T.duo = r.kind === 'rb' ? _rgbDuo(T, r) : null; T.twoOff = r.on((what, a, b, c) => _rgtHear(T, r, what, a, b, c)); } if (!r.in) withJoin(r, true);
  if (r.ph === 'p') _rgtCount(T); else _rgtAskCard(T);
}
function _rgtAsk(T, kind) { const r = withStart(kind || T.kind || 'rg', T.row.id, { place: withPlace() }); if (r) _rgtTake(T, r); }
function _rgtHear(T, r, what, a, b, c) {
  if (_rgs.on !== T || T.two !== r) return;
  if (what === 'go') { if (T.state === 'card' || T.state === 'end' || T.state === 'count') _rgtCount(T); }
  else if (what === 'live') { _rgtLive(T, a, b); const q = _rgtRead(b); if (q.word) _rgbHear(T, 'say', q.word, a); }
  else if (what === 'set') { if (!c) _rgbHear(T, 'set', a, b); }
  else if (what === 'tell' && b === 'pop') { const q = T.ghosts.get(a), s = String(c).slice(0, 26).replace(/_/g, ' ').trim(); if (q && s && T.state !== 'end') T.pops.push({ s, x: q.x, y: q.y - 34, t: 0, life: 1.2, size: 26, c: withColour(a) }); }
  else if (what === 'tell') _rgbHear(T, 'tell', a, b, c);
  else if (what === 'next') { if (b) _rgtTake(T, a); else { T.next = a; _rgtEnd(T); } }
  else if (what === 'parted') { const n = _rgtOthers(T)[0]; T.pops.push({ s: n ? `${n.name} is away. Your round goes on.` : 'Your round goes on.', x: 800, y: 300, t: 0, life: 2.4, size: 34, c: '#fff2cf' }); }
  if (what === 'over') _rgbOver(T, a);
  if (what === 'who' || what === 'over' || what === 'parted' || what === 'back') { if (T.state === 'card') { const p = T.el.querySelector('.rgs-wait'); if (p) p.textContent = r.words(); } _rgtStrip(T); _rgtEnd(T); }
}
/* ---------- the cards ---------- */
/** The start card's buttons: the one for both first when a friend is here. key: when it changes the card is made again. */
function _rgtStart(T) {
  const f = withNear(), on = f && _rgtFind(T.row.id), by = on && on.others().find(_rgtBusy), key = f + '|' + (on ? on.tag + on.ph : ''), row = (L) => `<div class="rgs-row">${L.map(([a, t], i) => `<button type="button" class="${i ? 'rgs-no' : 'rgs-go'}" data-a="${a}">${esc(t)}</button>`).join('')}</div>`; T.cardKey = key; if (!f) return { html: '<button type="button" class="rgs-go">Begin</button>', note: '', go: null };
  return { note: on && by ? `<p class="rgs-wait">${esc(by.name)} ${on.ph === 'p' ? 'is at it now: the same round is there for you' : 'is waiting for you'}.</p>` : '', html: row(on && by ? [['go', 'Join ' + by.name], ['alone', 'Alone']] : T.row.both ? [['go', 'With ' + f], ['rg', 'Against ' + f], ['alone', 'Alone']] : [['go', 'Against ' + f], ['alone', 'Alone']]), go: () => (on && by ? _rgtTake(T, on) : _rgtAsk(T, T.row.both ? 'rb' : 'rg')) };
}
function _rgtAskCard(T) {
  const r = T.two; T.state = 'card'; T.cardKey = ''; RGK.quiet(); const c = _rgsCard(T, 'is-start', `<small>${_rgbOn(T) ? 'One bench, and both pairs of hands on it' : 'The same round for both, at the same moment'}</small><h2>${esc(T.row.name)}</h2><p>${esc(T.row.how)}</p><p class="rgs-wait" role="status">${esc(r.words())}</p><div class="rgs-row"><button type="button" class="rgs-go">Begin now</button><button type="button" class="rgs-no" data-a="alone">Alone</button></div>`);
  T.go = () => r.go(); c.querySelector('.rgs-go').onclick = () => r.go(); c.querySelector('[data-a="alone"]').onclick = () => _rgsAlone(T);
}
/** It has begun, or begins in a moment: three, two, one, over the bench as it will be. Whoever comes late has two seconds of their own. */
function _rgtCount(T) { const t = T.two.time(); T.go = null; _rgsCard(T); T.state = 'count'; _rgsNew(T); T.cdEnd = t == null || t < -.2 ? 0 : performance.now() + 2000; if (T.cdEnd) T.freshAt = T.cdEnd; T.cd = 9; T.el.focus({ preventScroll: true }); _rgtStrip(T); }
function _rgtCounting(T, g) {
  const s = T.cdEnd ? (T.cdEnd - performance.now()) / 1000 : -(T.two ? T.two.time() : 0); if (s <= 0 || !T.two) { T.state = 'play'; T.last = performance.now(); RGK.sfx.bell(1046, .7); _rgsCall(T, 'begin'); return; } const n = Math.ceil(Math.min(3, s)); if (n !== T.cd) { T.cd = n; RGK.sfx.knock(.6, 520); }
  const u = s - Math.floor(s); RGK.text(g, String(n), 800, 430, { size: 210 * (RGK.calm() ? 1 : .8 + .3 * u), c: '#fff2cf', edge: 'rgba(40,18,6,.85)', edgeW: 30 });
}
/** What the end card says of both, kept up to date while the other is still at it. */
function _rgtPanel(T) {
  if (_rgbOn(T)) return _rgbPanel(T);
  const r = T.two, L = r.who().filter(q => q.me || q.st === 'done' || q.st === 'left' || q.st === 'in' || q.st === 'coming'), sc = (q) => (q.st === 'done' ? q.n : q.st === 'in' ? _rgtRead(q.live).n : -1), row = (q) => { const n = q.me ? T.over.score : sc(q), d = q.me || q.st === 'done'; return `<span class="${d ? '' : 'is-at'}" style="--c:${q.colour}"><i>${esc(q.name)}</i><b>${n < 0 ? '–' : n}</b>${d ? _rgStarsHtml(rgStars(T.row, n)) : `<small>${q.st === 'left' ? 'went off' : !q.here ? 'away' : q.st === 'coming' ? 'on the way' : 'still at it'}</small>`}</span>`; };
  const done = L.filter(q => q.me || q.st === 'done').map(q => ({ q, n: q.me ? T.over.score : q.n })).sort((a, b) => b.n - a.n), busy = L.filter(q => !q.me && _rgtBusy(q)), top = done.filter(d => d.n === done[0].n); let say = '';
  if (busy.length) say = `${busy[0].name} is still at it.`; else if (done.length > 1) say = top.length > 1 ? 'Level. Nobody will believe either of you.' : top[0].q.me ? `You win by ${top[0].n - done[1].n}.` : `${top[0].q.name} wins by ${top[0].n - done[1].n}.`;
  return `<div class="rgs-both">${L.map(row).join('')}</div>${say ? `<p class="rgs-verdict" role="status">${esc(say)}</p>` : ''}`;
}
function _rgtEnd(T) {
  if (T.state !== 'end' || !T.two || !T.over) return; const box = T.el.querySelector('.rgs-two-end'); if (!box) return; const h = _rgtPanel(T); if (T.endHtml !== h) { T.endHtml = h; box.innerHTML = h; } const b = T.el.querySelector('[data-a="again"]'), q = _rgtAgain(T); if (b && b.textContent !== q.label) b.textContent = q.label; const al = T.el.querySelector('[data-a="alone"]'); if (al) al.hidden = !q.two;
}
/** What "Again" is just now: with both, or for me alone while the other has not finished. */
function _rgtAgain(T) {
  const n = T.next && !T.next.dead && T.next.others().find(_rgtBusy); if (n) return { two: true, label: 'Again with ' + n.name, run: () => _rgtTake(T, T.next) }; const f = withNear(); if (!f || _rgtOthers(T).some(_rgtBusy)) return { two: false, label: 'Again', run: () => _rgsAlone(T) }; return { two: true, label: (T.two ? 'Again with ' : 'Against ') + f, run: () => _rgtAsk(T) };
}
/* ---------- how it stands, to and fro ---------- */
/** x, y, what (1 pressed, 2 over the bench, 4 paused), the score so far (-1: not known) */
function _rgtSay(T, now) { const r = T.two; if (!r || !r.in || !(T.state === 'play' || T.state === 'pause' || T.state === 'count') || now - (T.saidAt || 0) < 140) return; T.saidAt = now; const p = T.ptr, c = (v, a, b) => Math.round(Math.max(a, Math.min(b, v))); r.say([c(p.x, -900, 2500), c(p.y, -500, 1400), (p.down ? 1 : 0) + (p.over || p.pad ? 2 : 0) + (T.state === 'pause' ? 4 : 0) + (_rgbFresh(T) ? 8 : 0), _rgtSo(T)].join(',') + (T.duo ? ';' + T.grip + ';' + (T.duo.lead ? T.word : '') : '')); }
function _rgtRead(v) { const P = String(v || '').split(';'), a = P[0].split(',').map(Number); return a.length >= 4 && a.every(Number.isFinite) ? { x: Math.max(-900, Math.min(2500, a[0])), y: Math.max(-500, Math.min(1400, a[1])), down: !!(a[2] & 1), over: !!(a[2] & 2), rest: !!(a[2] & 4), fresh: !!(a[2] & 8), n: Math.max(-1, Math.min(999, Math.round(a[3]))), grip: P[1] || '', word: P[2] || '' } : { x: 0, y: 0, down: false, over: false, rest: false, n: -1 }; }
function _rgtLive(T, w, v) { const q = _rgtRead(v); let G = T.ghosts.get(w); if (!G) T.ghosts.set(w, G = { x: q.x, y: q.y }); Object.assign(G, { tx: q.x, ty: q.y, down: q.down, over: q.over, rest: q.rest, n: q.n, grip: q.grip, at: performance.now() }); }
/** What was called out to me here, called out small over there. */
function _rgtPop(T, s) { const r = T.two, now = performance.now(); if (!r || !r.in || T.duo || T.state !== 'play' || now - (T.popAt || 0) < 450) return; const q = String(s).trim().replace(/\s+/g, '_').replace(/[^A-Za-z0-9_.:;-]/g, '').slice(0, 26); if (/[A-Za-z0-9]/.test(q)) { T.popAt = now; r.tell('pop', q); } }
/** The others' hands over my bench. */
function _rgtDraw(T, g, dt) {
  if (!T.two || T.state !== 'play' && T.state !== 'count') return; const now = performance.now(), L = _rgtOthers(T);
  for (const [w, q] of T.ghosts) { const o = L.find(p => p.w === w); if (!o || o.st !== 'in' || !o.here || now - q.at > 3500 || q.rest || !q.over) continue; const k = 1 - Math.exp(-dt * 11); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; const a = T.duo ? .95 : .62; g.save(); g.globalAlpha = a; if (!(T.duo && T.game && T.game.tool && T.game.tool(q))) { g.fillStyle = o.colour; g.beginPath(); g.arc(q.x, q.y, q.down ? 17 : 11, 0, RGK.TAU); g.fill(); RGK.hand(g, q.x, q.y, q.down, .8); } g.globalAlpha = .9; RGK.text(g, o.name, q.x + 20, q.y + 134, { size: 23, c: o.colour, edge: 'rgba(30,16,8,.85)', edgeW: 6 }); g.restore(); }
}
/** The strip in the corner: who is how far. */
function _rgtStrip(T) {
  if (!T.two || T.state !== 'play' && T.state !== 'pause' && T.state !== 'count') { if (T.strip) T.strip.hidden = true; return; } if (!T.strip) { T.strip = gpEl('div', 'rgs-strip'); T.strip.setAttribute('aria-hidden', 'true'); T.el.append(T.strip); } T.strip.hidden = false; const max = T.row.max || 100;
  const L = T.two.who().filter(q => (T.duo ? !q.me : q.me) || !q.me && q.st !== 'no' && q.st !== 'left'), h = (T.duo ? `<div style="--c:#ffe28a;--p:${Math.max(0, Math.min(1, _rgtSo(T) / max)).toFixed(3)}"><b>Together</b><i></i><em>${Math.max(0, _rgtSo(T))}</em></div>` : '') + L.map(q => { const G = T.ghosts.get(q.w), n = q.me ? _rgtSo(T) : q.st === 'done' ? q.n : G ? G.n : -1, s = q.me ? '' : q.st === 'done' ? 'done' : !q.here ? 'away' : q.st === 'coming' ? 'on the way' : G && G.rest ? 'paused' : ''; if (T.duo) return `<div class="is-name" style="--c:${q.colour}"><b>${esc(q.name)}</b><small>${s || 'at the bench'}</small></div>`; return `<div style="--c:${q.colour};--p:${Math.max(0, Math.min(1, n / max)).toFixed(3)}"><b>${esc(q.name)}</b><i></i><em>${n < 0 ? '' : n}</em>${s ? `<small>${s}</small>` : ''}</div>`; }).join(''); if (T.stripHtml !== h) { T.stripHtml = h; T.strip.innerHTML = h; }
}
/** Once a picture. */
function _rgtFrame(T, g, now, dt) {
  if (T.state === 'count') _rgtCounting(T, g); if (T.two) { _rgtSay(T, now); _rgtDraw(T, g, dt); } if (now - (T.twoAt || 0) < 220) return; T.twoAt = now; if (T.two) { _rgtStrip(T); _rgtEnd(T); }
  if (T.state === 'card' && !T.two && T.cardKey != null) { const f = withNear(), on = f && _rgtFind(T.row.id); if (T.cardKey !== f + '|' + (on ? on.tag + on.ph : '')) _rgsStart(T); } else if (T.state === 'end' && !T.two) { const b = T.el.querySelector('[data-a="again"]'), q = b && _rgtAgain(T); if (b && b.textContent !== q.label) { b.textContent = q.label; const al = T.el.querySelector('[data-a="alone"]'); if (al) al.hidden = !q.two; } const on = !T.next && _rgtFind(T.row.id); if (on && on.others().some(_rgtBusy)) T.next = on; }
}
/** The slots of the others who really played this round: through with it, or at it with something done. */
function _rgtWith(T) { return T.two ? _rgtOthers(T).filter(q => q.st === 'done' || q.st === 'in' && q.here && (T.duo || _rgtRead(q.live).n > -1)).map(q => q.w) : []; }
