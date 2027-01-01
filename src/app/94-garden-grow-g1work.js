/* ============================================================
   WHAT YOUR DAY GIVES THE GARDEN (team GROW, Fleetwater 4.0): real work done in the dashboard comes to you as a parcel, carried by a goose.
     gardenWorkDay(iso)        { tasks, focus, habits, calm, money }: counts and yes-or-no only, read on this computer
     gardenWorkGifts()         the gifts waiting: [{ id, day, why, what, says }]
     gardenGooseFrame(dt)      where the goose is (the 3D world draws it: src/vale3d/65n-grow-goose.js)
     gardenWorkRows(px, py)    at the goose
     gardenWorkMerchant()      true on the day the merchant is in the country (94-garden-grow-f8stall.js asks)
   WHAT MATTERS: a growing rain, a cutting in a colour no shop has, animals that trust you more, a merchant who pays double at your stall.
   The card says in one plain line why each came. And if you like, it gives something back: a reminder to pick what is ripening, or a walk this evening,
   as a normal task in your own list. Nothing is made without a press.
   PRIVACY: titles, names and amounts are never read into a gift, never saved in the garden, never sent. A friend sees the rain, not the reason.
   SAVED in garden.wd: 'gl.<day>' = the gifts taken ('rain,cut'), 'gl.m' = the merchant's day. Numbers: GARDEN_PACE.work (94-garden-grow-f0pace.js).
   ============================================================ */
const _gwk = { g: null, at: 0, list: [], money: null, asked: '', card: null, seen: 0, since: 0 };
const _gwkP = () => (typeof GARDEN_PACE !== 'undefined' && GARDEN_PACE.work) || { tasks: 3, focus: 50, habits: 2, rainH: 2, trust: 2 };
function gardenWorkDay(iso) {
  const out = { tasks: 0, focus: 0, habits: 0, calm: false, money: false }; try { const inp = _gdEconInputs(_gdAct()).get(iso); if (inp) { out.tasks = gardenRewardTasksOf(inp); out.focus = Math.floor(inp.sessions.reduce((a, s) => a + s.ms, 0) / 60000); } } catch (e) { /* nothing counted */ }
  try { for (const t of state.custom || []) { if (!t || !t.recurrence || t.recurrence === 'none') continue; const L = (state.completionLog || {})[t.id]; if (Array.isArray(L) && L.some(ts => _gdDayOf(Number(ts)) === iso)) out.habits++; } } catch (e) { /* none */ }
  try { if (iso === _gdToday() && typeof calAllEvents === 'function' && calAllEvents().length) { const now = _gdNow(), L = calEventsOn(iso) || []; out.calm = L.length > 0 && L.every(e => { const z = Date.parse(e.end || e.start); return e.allDay || Number.isFinite(z) && z < now; }); } } catch (e) { /* no calendar */ }
  out.money = iso === _gdToday() && _gwk.money === iso; return out;
}
/** Is there something left this month: asked once a day of this computer's own money page, kept as yes or no. */
function _gwkMoney() { const d = _gdToday(); if (_gwk.asked === d || typeof fetch !== 'function') return; _gwk.asked = d; try { if (typeof _HMP_DATA === 'undefined') return; fetch('/api/finance/plan/summary').then(r => (r.ok ? r.json() : null)).then(q => { if (q && q.hasPlan && Number(q.left) > 0) { _gwk.money = d; _gwk.at = 0; } }).catch(() => { /* no plan */ }); } catch (e) { /* no plan */ } }
const _gwkTaken = (day) => String((_gdG().wd || {})['gl.' + day] || '').split(',').filter(Boolean);
function _gwkCut(day) { const L = GARDEN_PLANTS.filter(p => { try { return gardenGrowCrossable(p); } catch (e) { return false; } }), h = gardenHash('gwk' + day), p = L[h % L.length], H = GROW_HUES[(h >>> 7) % GROW_HUES.length]; return p ? 'cut:' + p.id + '-' + H.id : ''; }
function gardenWorkGifts() {
  const now = performance.now(); if (now - _gwk.at < 4000) return _gwk.list; _gwk.at = now; const P = _gwkP(), out = [], today = _gdToday(), yday = gardenDayIso(gardenDayNum(today) - 1);
  for (const day of [today, yday]) { const d = gardenWorkDay(day), had = _gwkTaken(day), when = day === today ? 'today' : 'yesterday', add = (id, why, what, says, ic) => { if (!had.includes(id)) out.push({ id, day, why, what, says, ic }); };
    if (d.tasks >= P.tasks) add('rain', `You finished ${d.tasks} tasks ${when}.`, 'A growing rain', `All your beds are wet, and everything in them is ${P.rainH} hours further on.`, 'droplets');
    if (d.focus >= P.focus) { const it = _gwkCut(day); if (it) add('cut', `You kept to one thing for ${d.focus} minutes ${when}.`, gardenGrowItemName(it), 'A colour no shop has. Plant it, and it is yours.', 'sprout'); }
    if (d.habits >= P.habits) add('beasts', `You kept ${d.habits} habits ${when}.`, 'Your animals noticed', 'Creatures like somebody who comes back at the same hour. They trust you more.', 'paw-print');
    if (day === today && d.calm) add('buyer', 'Everything in your calendar for today is behind you.', 'A merchant is in the country', 'Every third caller at your farm stall today buys for the boats, and pays double.', 'coins'); else if (day === today && d.money) add('buyer', 'Your money plan has something left this month.', 'A merchant is in the country', 'Every third caller at your farm stall today buys for the boats, and pays double.', 'coins'); }
  const seen = new Set(); return _gwk.list = out.filter(g => !seen.has(g.id) && seen.add(g.id));
}
function gardenWorkMerchant() { try { return _gdG().wd['gl.m'] === _gdToday(); } catch (e) { return false; } }
/** Give it: once a day each. */
function _gwkGive(L) {
  const g = _gdG(), P = _gwkP(), today = _gdToday(); for (const q of L) {
    const key = 'gl.' + q.day, had = _gwkTaken(q.day); if (had.includes(q.id)) continue; g.wd[key] = had.concat(q.id).join(',');
    if (q.id === 'rain') { const now = _gsoMin(); let m = null; try { m = gardenModel(); } catch (e) { m = null; } for (const p of (m && m.plants) || []) { const pl = g.plants[p.uid]; if (!pl || p.def.special) continue; if (!p.ripe && p.stage < 4) pl.fb = (Number(pl.fb) || 0) + P.rainH * (Number(pl.sp) || 1); for (let y = 0; y < (p.fp || 1); y++) for (let x = 0; x < (p.fp || 1); x++) { const r = _gsoRec(g.wd, p.x + x, p.y + y); if (r) r[1] = now; } } _gwk.rain = 1; }
    else if (q.id === 'cut') { const it = _gwkCut(q.day); if (it) _gsoLed('gl.c', { i: { [it]: 1 }, x: 5, n: 1 }); }
    else if (q.id === 'beasts') { const B = gardenBeasts().filter(b => !(b.m && b.m.visit)); for (const b of B) { const a = [0, 0, 0, 0, 0].map((_, i) => Number(gardenBeastRec(b).raw[i]) || 0); a[0] = Math.min(99, a[0] + P.trust); g.wd['fa.' + b.id] = a; } if (!B.length) _gsoLed('gl.b', { i: { egg: 4 }, x: 3, n: 1 }); }
    else if (q.id === 'buyer') g.wd['gl.m'] = today; }
  for (const k of Object.keys(g.wd)) if (/^gl\.\d{4}-/.test(k) && k < 'gl.' + gardenDayIso(gardenDayNum(today) - 3)) delete g.wd[k];
  _gdSave(); _gwk.at = 0; if (_gwk.rain) { _gwk.rain = 0; gardenGrowDo('growrain', 500, { x: _gw.px, y: _gw.py }); gardenSfx('softrain'); }
}

/* ---------- the goose ---------- */
function gardenGooseOn() { return typeof gardenBeastOn === 'function' && gardenBeastOn() && !(typeof gardenVisitOn === 'function' && gardenVisitOn()); }
const _gwkClear = (x, y) => gardenWalkable(Math.floor(x), Math.floor(y));
function _gwkLine(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3); for (let i = 0; i <= n; i++) if (!_gwkClear(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
function _gwkFrom(x, y) { let best = null; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2; let r = 0; while (r < 11 && _gwkLine([x, y], [x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1)])) r++; if (r > 3 && (!best || r > best.r)) best = { r, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }; } return best; }
/** { x, y, yaw, sp, step 'come|wait|go', parcel } or null. */
function gardenGooseFrame(dt) {
  if (typeof gardenFirstStep === 'function' && gardenFirstStep()) return gardenFirstFrame(dt);   // (the first day: 94-garden-grow-g2first.js)
  if (!gardenGooseOn()) { _gwk.g = null; _gwk.since = 0; return null; } const now = performance.now(); _gwk.since = _gwk.since || now; _gwkMoney(); let G = _gwk.g;
  if (!G) { if (now - _gwk.since < 14000 || _gwk.card || _gw.moving || now < (_gwk.next || 0) || typeof _wd !== 'undefined' && _wd.talk) return null; if (!gardenWorkGifts().length) { _gwk.next = now + 5000; return null; } const P = _gwkFrom(_gw.px, _gw.py); if (!P) { _gwk.next = now + 3000; return null; } G = _gwk.g = { x: P.x, y: P.y, hx: P.x, hy: P.y, yaw: 0, sp: 0, step: 'come', parcel: true, k: 0, honk: now + 900 }; }
  G.k = Math.min(1, G.k + dt * 2.5); const Q = G.step !== 'go' && typeof tkWaitSpot === 'function' ? tkWaitSpot(G) : null; /* (you are talking to somebody: she waits behind you, and says nothing) */ if (Q) G.honk = Math.max(G.honk, now + 3000); const tx = G.step === 'go' ? G.hx : Q ? Q.x : _gw.px, ty = G.step === 'go' ? G.hy : Q ? Q.y : _gw.py, dx = tx - G.x, dy = (ty - G.y) * .8, d = Math.hypot(dx, dy), stop = G.step === 'go' ? .2 : Q ? .15 : 1.05; let go = d > stop + (G.sp ? 0 : .5) ? Math.min(2.6, G.step === 'go' ? 1.7 : .9 + d * .3) : 0; if (Q && d < .4) go = 0;
  if (go) { const nx = G.x + dx / d * go * dt, ny = G.y + dy / d * go * dt / .8; if (_gwkClear(nx, ny)) { G.x = nx; G.y = ny; } else if (_gwkClear(nx, G.y)) G.x = nx; else if (_gwkClear(G.x, ny)) G.y = ny; else go = 0; G.yaw = Math.atan2(dx, dy); } else if (Q) G.yaw = Math.atan2(_gw.px - G.x, (_gw.py - G.y) * .8); else if (d > .1) G.yaw = Math.atan2(dx, dy); G.sp = go; if (G.step !== 'go') G.step = go ? 'come' : 'wait';
  if (d > 15 && G.step !== 'go') { _gwk.g = null; _gwk.next = now + 2500; return null; } if (G.step === 'go' && (d < .4 || !go || now > G.end)) { G.fade = (G.fade || 1) - dt * 1.6; if (G.fade <= 0) { _gwk.g = null; _gwk.next = now + 60000; return null; } }
  if (now > G.honk) { G.honk = now + (G.step === 'wait' ? 6500 : 3800) + (now % 1700); G.cry = now; if (Math.hypot(dx, dy) < 14) gardenSfx('goose'); } return G;
}
function gardenWorkRows(px, py) { if (typeof gardenFirstStep === 'function' && gardenFirstStep()) return gardenFirstRows(px, py); const G = _gwk.g; if (!G || !G.parcel || _gwk.card || Math.hypot(G.x - px, (G.y - py) * .8) > 1.9) return []; return [{ key: 'goose', act: 'goose', words: 'Take the parcel from the goose', icon: 'package', src: 'goose', x: G.x, y: G.y, promptY: G.y - 1.2, pri: .3, /* (she follows you all day: a door, a tram, a tool come before her; turn to her and she is first) */ run: () => { gardenWorkOpen(); return true; } }]; }

/* ---------- the card ---------- */
/** What is growing that a reminder would be of use for: the next to be ripe. */
function _gwkNext() { let b = null; try { for (const p of gardenModel().plants) if (p.def.yield && !p.ripe && p.nextIn > 0 && p.stage >= 1 && (!b || p.nextIn < b.nextIn)) b = p; } catch (e) { b = null; } return b; }
function _gwkTask(title, ms) { let id = null; try { const P = Clock.parts(ms), t = String(P.h).padStart(2, '0') + ':' + String(P.mi).padStart(2, '0'); id = addCustomTask(title, _gdDayOf(ms), 'p0', [], null, 'none', { dueTime: t }); } catch (e) { id = null; } return id; }
function gardenWorkOpen() {
  const L = gardenWorkGifts().slice(0, 4), G = _gwk.g, box = _ghBox(); if (!L.length || !box) return; if (G) { G.parcel = false; G.sp = 0; } gardenGrowDo('gooseparcel', 900, { x: G ? G.x : _gw.px, y: G ? G.y : _gw.py }); gardenSfx('paper2');
  const el = document.createElement('div'); el.className = 'gwk-card gu-panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'A parcel from your day'); const eve = (() => { try { const now = _gdNow(), h = Clock.parts(now).h; return h < 18 ? _gdDayMs(_gdToday(), 19 * 60) : 0; } catch (e) { return 0; } })(), nx = _gwkNext(), nw = nx ? gardenStallWords('crop:' + nx.def.id) : '';
  el.innerHTML = '<b class="gwk-t">The goose has been to your desk</b>' + L.map(g => `<div class="gwk-row"><span class="gwk-ic">${g.id === 'cut' ? gardenGrowItemSvg(_gwkCut(g.day), 40) : icon(g.ic)}</span><span class="gwk-in"><i>${esc(g.why)}</i><b>${esc(g.what)}</b><span>${esc(g.says)}</span></span></div>`).join('')
    + (nx || eve ? '<div class="gwk-back"><span>Something back, if you like:</span>' + (nx ? `<button type="button" class="gwk-b" data-b="pick">Remind me to pick the ${esc(nw)}</button>` : '') + (eve ? '<button type="button" class="gwk-b" data-b="walk">Plan a walk this evening</button>' : '') + '</div>' : '') + '<div class="gwk-foot"><span>Counted on this computer. Friends never see why.</span><button type="button" class="btn btn-sm btn-primary gwk-ok">Thank the goose</button></div>';
  const close = () => { if (!_gwk.card) return; _gwk.card = null; el.remove(); document.removeEventListener('keydown', key, true); _gwkGive(L); if (_gwk.g) { _gwk.g.step = 'go'; _gwk.g.end = performance.now() + 9000; const P = _gwkFrom(_gwk.g.x, _gwk.g.y); if (P) { _gwk.g.hx = P.x; _gwk.g.hy = P.y; } _gwk.g.honk = performance.now() + 300; } const root = _gdp.root; if (root) { const f = root.querySelector('.gd-stage'); if (f && f.focus) f.focus({ preventScroll: true }); } };
  const key = (e) => { if (!/^(e|E|Enter|Escape| )$/.test(e.key)) return; if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('gwk-b')) return; e.preventDefault(); e.stopPropagation(); if (performance.now() - _gwk.seen > 450) close(); };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('gwk-ok')) { close(); return; } const ms = b.dataset.b === 'walk' ? eve : _gdNow() + nx.nextIn * 3600000, id = _gwkTask(b.dataset.b === 'walk' ? 'An evening walk' : `Pick the ${nw} in the garden`, ms); b.disabled = true; b.textContent = id ? 'On your list' : 'Could not add it'; });
  _gwk.card = el; _gwk.seen = performance.now(); box.appendChild(el); document.addEventListener('keydown', key, true); el.querySelector('.gwk-ok').focus({ preventScroll: true });
}
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  goose: (c, o, t, R) => { let u = t; for (let i = 0; i < 1 + (R() * 2.4 | 0); i++) { const f = _gsJ(R, 330, .1); _gsTone(c, o, u, { type: 'sawtooth', f, f2: f * 1.5, d: .09, a: .012, peak: .085, lp: 1700 }); _gsTone(c, o, u + .085, { type: 'sawtooth', f: f * 1.5, f2: f * 1.12, d: .15, a: .01, peak: .075, lp: 1500 }); _gsHiss(c, o, u, { type: 'bandpass', f: 1500, q: 2.5, a: .01, d: .2, peak: .025 }); u += .3 + R() * .1; } },
  paper2: (c, o, t, R) => { for (let i = 0; i < 5; i++) _gsHiss(c, o, t + i * .06 + R() * .03, { type: 'highpass', f: _gsJ(R, 3400, .3), q: .6, a: .003, d: .06, peak: .07 }); },
  softrain: (c, o, t) => { _gsHiss(c, o, t, { type: 'highpass', f: 2600, f2: 3400, q: .3, a: 1.2, d: 4.2, peak: .05 }); _gsHiss(c, o, t + .3, { type: 'bandpass', f: 900, q: .5, a: 1.4, d: 3.6, peak: .03 }); },
});
