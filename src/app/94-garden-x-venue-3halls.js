/* ============================================================
   VENUE GAMES, the halls: one room a kind of building (`use` in the city's plan), on the rooms' own engine (GRM_PLAY.venue), with places to play in it.
     gardenVenueFor(use) -> { use, id, name, games, room, enter() } | null     what a door with that use leads to
     VENUE_HALLS[use]    { id, name, w (units across), walk: { x0, x1, z0 } (units; z 0 is the front edge, minus is further in), units: [{ n, g, x, z, tip }], blocks: [[x, z, rx, rz]], say, how }
   One unit is 62 room pixels across and 50 deep in every hall, so walking is as quick each way. The door is in the left wall near the front, where the rooms' engine has it.
   The picture is src/vale3d/59b-venue-*.js: it reads the round (vnRound('bowling:1')) and never writes to it.
   ============================================================ */
const VENUE_HALLS = {};
const _vnh = { rows: new Map(), pick: null, hall: '', hud: null, sig: '', keys: new Set(), mouse: null, solo: 0, bound: false };
const VNH = Object.freeze({ kx: 62, kz: 50, dx: 66, y0: 586 });
const vnPx = (H, X, Z) => ({ x: VNH.dx + (X + H.w / 2 - .52) * VNH.kx, y: VNH.y0 + Z * VNH.kz });
const vnAt = (H, x, y) => ({ x: (x - VNH.dx) / VNH.kx - H.w / 2 + .52, z: (y - VNH.y0) / VNH.kz });
/** A hall: use, then its row. Its room row is made here. */
function vnHall(use, H) {
  H.use = use; H.id = 'venue-' + use; H.w = H.w || 14; H.walk = Object.assign({ x0: -H.w / 2 + .5, x1: H.w / 2 - .5, z0: -5, z1: -.35 }, H.walk); VENUE_HALLS[use] = H;
  const a = vnPx(H, H.walk.x0, H.walk.z0), b = vnPx(H, H.walk.x1, H.walk.z1), s = vnPx(H, -H.w / 2 + 1.7, -1.2);
  H.room = { id: H.id, at: 'venue-door', venue: use, name: H.name, verb: 'Go into ' + H.name.replace(/^The /, 'the '), outdoor: !!H.outdoor, play: 'venue', door: 'plank', bg: H.bg || '#1d1712', edge: H.edge || ['#2a2019', '#140f0b'], floor: { x0: Math.round(a.x), x1: Math.round(b.x), y0: Math.round(a.y), y1: Math.round(b.y) }, spawn: { x: Math.round(s.x), y: Math.round(s.y) },
    blocks: (typeof GRM_SOLID !== 'undefined' && GRM_SOLID[H.id] ? [] : H.blocks || []).concat((H.tables || []).map(([x, z]) => [x, z, .5, .45])).map(([x, z, rx, rz]) => { const p = vnPx(H, x, z); return [p.x, p.y, rx * VNH.kx, rz * VNH.kz, 1]; }), say: H.say || '', how: H.how || '', sym: () => '<rect x="-12" y="-34" width="24" height="34" rx="11" fill="#5a3f2a" stroke="#2c1d12" stroke-width="2"/><circle cx="6" cy="-15" r="1.8" fill="#d8b24a"/>', art: () => `<rect width="960" height="600" fill="${H.bg || '#1d1712'}"/>` };
  return H;
}
/** Which hall a building of this use opens on. */
const VENUE_USES = Object.freeze({ bowling: 'bowling', tavern: 'tavern', inn: 'tavern', shebeen: 'tavern', brewery: 'tavern', casino: 'tavern', cafe: 'cafe', tea: 'cafe', tearoom: 'cafe', 'night-cafe': 'cafe', dance: 'dance', theatre: 'theatre', cabaret: 'theatre', arcade: 'arcade', pavilion: 'dance', cinema: 'cinema', tailor: 'tailor', hatter: 'tailor', market: 'market', 'market-hall': 'market', auction: 'market', rink: 'rink', court: 'court', boules: 'boules', boathouse: 'regatta', regatta: 'regatta' });
/** Landmarks and open places that are a venue: by their kind in the city's plan. [hall, the words, whole: from any side of it]. */
const VENUE_MARKS = Object.freeze({ 'mark-theatre': ['theatre', 'Go in by the stage door'], 'mark-market-hall': ['market', 'Go in: a sale is on'], 'mark-cloth-hall': ['market', 'Go in: a sale is on'], 'mark-fountain': ['rink', () => (vnFrozen() ? 'Skate on the frozen basin' : 'Go skating at the Basin'), 1], 'mark-pavilion': ['arcade', 'Go in to the stalls'], 'mark-boathouse': ['regatta', 'Ask about the regatta'] });
const VENUE_SPOTS = Object.freeze({ boules: ['boules', 'Play petanque'], football: ['court', 'Play football'], skate: ['rink', () => (vnFrozen() ? 'Skate' : 'Go skating')], stage: ['theatre', 'Put on a scene'], slip: ['regatta', 'Enter the regatta'], moor: ['regatta', 'Enter the regatta'], 'market-row': ['market', 'Haggle at the stalls'] });
/** What an open place is for: its own `play` in the map, or its kind. */
const _vnSpotRow = (s) => VENUE_SPOTS[s.play] || VENUE_SPOTS[s.kind] || null;
/** The hall a use, a landmark's kind ('mark-theatre') or an open place's kind ('spot-tables') leads to. lot: the building, whose own name the hall then takes. */
function gardenVenueFor(use, lot) { const s = String(use || ''), k = VENUE_USES[s] || (VENUE_MARKS[s] || VENUE_SPOTS[s.replace(/^spot-/, '')] || [])[0], H = VENUE_HALLS[k || '']; if (!H) return null; return { use: H.use, id: H.id, name: lot && lot.name || H.name, games: H.units.map(u => u.g), room: H.room, enter: () => gardenRoomGo(H.room, true) }; }
/** Is it the season of ice? */
function vnIcy() { try { return gardenSeasonNow() === 'winter'; } catch (e) { try { return /-(12|01|02)-/.test(_gdToday()); } catch (q) { return false; } } }
/** Does ice really lie out of doors now? (winter without frost has open water) */
function vnFrozen() { try { return gardenIceLies(gardenHere()); } catch (e) { return false; } }
const vnHallOf = (R) => (R && R.venue ? VENUE_HALLS[R.venue] : null);
{ /* eslint-disable no-func-assign */ const f = gardenRoomRowExtra; gardenRoomRowExtra = function (id) { const m = /^venue-([a-z]+)$/.exec(String(id || '')); return m && VENUE_HALLS[m[1]] ? VENUE_HALLS[m[1]].room : f(id); }; /* eslint-enable no-func-assign */ }

/* ---------- being in one ---------- */
const _vnUnit = (H, id) => H.units.find(u => H.use + ':' + u.n === id);
function _vnTip(H, u) {
  const R = vnRound(H.use + ':' + u.n), G = VENUE_GAMES[u.g]; if (!R || R.ph === 'end') return u.tip || 'Play: ' + G.name; if (vnMe(R) >= 0) return ''; const who = R.seats.findIndex(s => s.w >= 0), nm = who >= 0 ? vnName(R, who) : 'them';
  if (R.ph === 'open') return R.seats.length < G.max ? `Join ${nm}` : 'Full: watch'; return R.seats.some(s => s.w < 0) && _vn.impl[u.g].late !== false || _vn.impl[u.g].grow && R.seats.length < G.max ? `Step in beside ${nm}` : 'Watch them play';
}
GRM_PLAY.venue = {
  begin(R, S) { _vnBind(); _vnLoop(); S.H = vnHallOf(R); _vnh.hall = R.venue; _vnh.pick = null; S.leave = () => { const m = vnBusy(); if (m && m.i.startsWith(R.venue + ':')) vnLeave(m.i); _vnh.pick = null; _vnh.hall = ''; vnHud(); if (_vht.at) gartActStop(true); if (S.H.left) S.H.left(); }; if (S.H.enter) S.H.enter(S); vnHud(); },
  spots(R, S) { const H = S.H || vnHallOf(R), out = []; if (!H || vnBusy() || _vnh.pick || H.tables && _vht.at) return out; for (const u of H.units) { const p = vnPx(H, u.x, u.z); out.push({ id: H.use + ':' + u.n, x: p.x, y: p.y, w: 90, h: 90, tip: _vnTip(H, u), art: '' }); } for (const q of (H.tables ? vnTableSpots(H) : []).concat(H.extra ? H.extra(S) : [])) { const p = vnPx(H, q.x, q.z); out.push({ id: q.id, x: p.x, y: p.y, w: 80, h: 80, tip: q.tip, art: '' }); } return out; },
  act(R, S, id) {
    const H = S.H, u = _vnUnit(H, String(id)); if (!u) { if (H.tables && vnTableAct(H, String(id))) return; if (H.act) H.act(S, String(id)); return; } const i = H.use + ':' + u.n, q = vnRound(i), G = VENUE_GAMES[u.g]; gardenSfx('tab');
    if (q && q.ph !== 'end') { if (q.ph === 'open' ? q.seats.length < G.max : q.seats.some(s => s.w < 0) && _vn.impl[u.g].late !== false || _vn.impl[u.g].grow && q.seats.length < G.max) vnJoin(i); else { gardenToast(q.ph === 'open' || q.seats.length >= G.max ? 'Every place is taken. You can watch, or join when somebody gets up.' : 'They are in the middle of it. You can join when this one is over.'); } return; } _vnh.pick = { i, g: u.g, at: performance.now() }; vnHud();
  },
  frame(R, S, dt) { const H = S.H, m = vnBusy(); if (H.tables) _vhtTick(); if (H.frame) H.frame(S, dt); if (m && _vn.impl[m.g].frame) _vn.impl[m.g].frame(m, vnMe(m), dt); if (_vnh.pick) { const u = _vnUnit(H, _vnh.pick.i), p = u && vnPx(H, u.x, u.z), M = _grm.me; if (!p || Math.hypot(M.x - p.x, M.y - p.y) > 240) { _vnh.pick = null; vnHud(); } } },
  lock() { const m = vnBusy(); return !!_vnh.pick || !!_vht.at || !!(m && (m.ph === 'open' || m.ph === 'end' || !_vn.impl[m.g].walk)); },
  esc(R) { return _vnEsc(); },
  key() { return false; }, up() {}, tap() { return !!(vnBusy() || _vnh.pick); }, cancel() {},
};
function _vnEsc() { if (_vht.at) { gartActStop(true); return true; } if (_vnh.pick) { _vnh.pick = null; vnHud(); return true; } const m = vnBusy(); if (m) { vnLeave(m.i); return true; } return false; }
/** Is some friend in this hall with me? Then a round waits for them to join. */
const _vnCompany = () => { try { return _vnh.pick && _vnh.pick.out ? playCompany() : _grm.on && _grm.m.size > 0; } catch (e) { return false; } };
function vnPick(n) { const P = _vnh.pick; if (!P) return; if (P.menu) { const m = P.menu[n]; if (!m) return; _vnh.pick = null; m.run(); vnHud(); return; } const G = VENUE_GAMES[P.g], o = G.opts[n]; if (!o) return; const alone = !_vnCompany(); _vnh.pick = null; gardenSfx('open'); if (vnRole() === 'visit') _vnAsk({ e: 'open', i: P.i, g: P.g, u: o[0], n: _vnh.solo ? 0 : 1 }); else { vnOpen(P.i, P.g, o[0]); const R = vnRound(P.i); if (R && _vnh.solo) R.want = 1; if (R && alone) vnReady(P.i, 1); } _vnLoop(); _vnh.go = alone && vnRole() === 'visit' ? P.i : ''; vnHud(); }
vnOn((R, what, s) => { if (what === 'seat' || what === 'open') { if (_vnh.go === R.i && vnMe(R) >= 0 && R.ph === 'open') { _vnh.go = ''; vnReady(R.i, 1); } } });

/* ---------- keys and the mouse ---------- */
const _vnTyping = (t) => t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]');
function _vnBind() {
  if (_vnh.bound) return; _vnh.bound = true;
  const key = (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || _vnTyping(ev.target)) return; const down = ev.type === 'keydown', k = ev.key === ' ' ? 'Space' : ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; if (!down) _vnh.keys.delete(k); if (typeof _gw === 'undefined' || !_gw.on) return;
    const R = vnBusy(); if (!_vnh.pick && !R) return; const used = _vnKey(R, k, down, ev.repeat); if (used) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  };
  window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true); window.addEventListener('blur', () => _vnh.keys.clear());
  const pt = (ev) => { const R = vnBusy(); if (!R || R.ph !== 'play' || ev.target.closest && ev.target.closest('.vn-hud, .ee-ui, button, [role="menu"]')) return; const I = _vn.impl[R.g]; if (!I.mouse) return; const t = ev.type === 'pointerdown' ? 'down' : ev.type === 'pointerup' ? 'up' : ev.type === 'wheel' ? 'wheel' : 'move'; if (t === 'down' && ev.button) return; if (I.mouse(R, vnMe(R), t, ev) && t !== 'move') { ev.preventDefault(); ev.stopImmediatePropagation(); } };
  for (const t of ['pointerdown', 'pointerup', 'pointermove']) window.addEventListener(t, pt, true); window.addEventListener('wheel', pt, { capture: true, passive: false });
}
function _vnKey(R, k, down, rep) {
  if (_vnh.pick) { if (!down) return false; const G = _vnh.pick.menu ? { opts: [0] } : VENUE_GAMES[_vnh.pick.g]; if (/^[1-9]$/.test(k)) { vnPick(k - 1); return true; } if (k === 'e' || k === 'Enter' || k === 'Space') { if (!rep) vnPick(Math.min(G.opts.length - 1, G.opts.length > 2 ? 1 : 0)); return true; } if (k === 'v') { _vnh.solo = _vnh.solo ? 0 : 1; vnHud(); return true; } if (k === 'Escape') return _vnEsc(); return false; }
  if (k === 'Escape') return down ? _vnEsc() : false; const I = _vn.impl[R.g], me = vnMe(R);
  if (R.ph !== 'play') { if (k === 'e' || k === 'Enter' || k === 'Space') { if (down && !rep && (R.ph === 'open' || vnAge(R) > 900)) vnReady(R.i, R.ph === 'end' ? 1 : R.seats[me].rdy ? 0 : 1); return true; } return !I.walk && /^(Arrow|[wasd]$)/.test(k); }
  if (down) _vnh.keys.add(k); if (I.key && I.key(R, me, k, down, rep)) return true; if (I.btn && I.hud && me >= 0) { const b = (I.hud(R, me).btns || []).find(q => q.key && String(q.key).toLowerCase() === String(k).toLowerCase()); if (b) { if (down && !rep && !b.off) { I.btn(R, me, b.n); vnHud(); } return true; } } return !I.walk && (/^(Arrow|[wasdeq]$)/.test(k) || k === 'Space' || k === 'Enter');
}
_vnBind();   /* (at once, before any room's own keys: a room that opened first would keep them all) */
const vnHeld = (...ks) => ks.some(k => _vnh.keys.has(k));

/* ---------- the strip along the bottom: who is in, how it stands, what to press. The game itself is in the hall ---------- */
function _vnHost() { try { return typeof _gw !== 'undefined' && _gw.on && _gw.box || null; } catch (e) { return null; } }
function vnHud() {
  const box = _vnHost(), P = _vnh.pick, R = P ? null : vnBusy(); let h = _vnh.hud; if (!box || !P && !R) { if (h) { h.remove(); _vnh.hud = null; _vnh.sig = ''; } return; }
  if (!h || !h.isConnected) { if (h) h.remove(); h = _vnh.hud = document.createElement('div'); h.className = 'vn-hud'; h.setAttribute('role', 'group'); box.appendChild(h); _vnh.sig = ''; h.addEventListener('click', (ev) => { const b = ev.target.closest('[data-vn]'); if (!b) return; ev.stopPropagation(); const [c, n] = b.dataset.vn.split(':'); _vnHudDo(c, Number(n)); }); for (const t of ['pointerdown', 'pointerup']) h.addEventListener(t, ev => ev.stopPropagation()); }
  const K = (k, w) => `<span class="vn-k"><kbd>${esc(k)}</kbd>${esc(w)}</span>`, B = (c, w, on) => `<button type="button" class="vn-b${on ? ' is-on' : ''}" data-vn="${c}:0">${esc(w)}</button>`; let H = '', me = R ? vnMe(R) : -1;
  if (P && P.menu) { h.dataset.ph = 'pick'; H = `<div class="vn-top"><b>${esc(P.title)}</b></div><div class="vn-row">${P.menu.map((o, n) => `<button type="button" class="vn-b" data-vn="pick:${n}"><kbd>${n + 1}</kbd>${esc(o.words)}</button>`).join('')}</div><div class="vn-row">${B('esc', 'Never mind')}</div>`; }
  else if (P) { const G = VENUE_GAMES[P.g], W = _wdG(), b = Number(W['vb.' + P.g]) || 0; h.dataset.ph = 'pick'; H = `<div class="vn-top"><b>${esc(G.name)}</b><span>${b ? 'Your best: ' + b + ' ' + esc(G.unit) : 'Never tried it'}</span></div><div class="vn-row">${G.opts.map((o, n) => `<button type="button" class="vn-b" data-vn="pick:${n}"><kbd>${n + 1}</kbd>${esc(o[1])}</button>`).join('')}</div>${G.fill && (_vn.impl[P.g].min || 1) < 2 && !_vnCompany() ? `<button type="button" class="vn-t" data-vn="solo:0" aria-pressed="${!_vnh.solo}"><kbd>V</kbd>${_vnh.solo ? 'On my own' : 'With villagers'}</button>` : ''}`; }
  else {
    const G = VENUE_GAMES[R.g], I = _vn.impl[R.g]; h.dataset.ph = R.ph; const PL = R.ph === 'end' ? vnPlaces(R) : null, order = R.seats.map((s, n) => n); if (PL) order.sort((a, b) => PL[a] - PL[b]);
    const chips = `<div class="vn-who">${order.map(n => { const s = R.seats[n]; return `<span class="vn-p${n === R.s ? ' is-turn' : ''}${n === me ? ' is-me' : ''}${s.rdy || R.ph !== 'open' ? '' : ' is-wait'}" style="--vn:${VN_COL[n % VN_COL.length]}"><i></i>${esc(vnName(R, n))}${R.ph === 'open' ? (s.rdy ? ' <em>ready</em>' : '') : I.chip ? ' <em>' + esc(I.chip(R, n)) + '</em>' : G.coop ? '' : ` <em>${s.sc}</em>`}</span>`; }).join('')}</div>`;
    if (R.ph === 'open') H = `<div class="vn-top"><b>${esc(G.name)}</b><span>${esc((G.opts.find(o => o[0] === R.u) || G.opts[0])[1])}</span></div>${chips}<div class="vn-row">${B('use', R.seats[me].rdy ? 'Not yet' : 'Ready', !R.seats[me].rdy)}${B('esc', 'Leave')}</div>`;
    else if (R.ph === 'play') { const q = I.hud ? I.hud(R, me) : {}; H = `${chips}${q.say ? `<p class="vn-say">${esc(q.say)}</p>` : ''}${q.btns && q.btns.length ? `<div class="vn-row">${q.btns.map(b => `<button type="button" class="vn-b${b.on ? ' is-on' : ''}" data-vn="btn:${b.n}"${b.off ? ' disabled' : ''}>${b.key && b.key !== 'E' ? `<kbd>${esc(b.key)}</kbd>` : ''}${esc(b.words)}</button>`).join('')}</div>` : ''}${q.keys && q.keys.length ? `<div class="vn-keys">${q.keys.map(k => K(k[0], k[1])).join('')}</div>` : ''}`; }
    else { const p = R.paid || {}, win = I.over ? I.over(R, me) : G.coop ? ['A quiet start.', 'Not bad at all.', 'A fine show.', 'Splendid. Nobody will hear the last of it.'][p.stars || 0] : p.won ? 'You win.' : p.place === 0 && R.seats.length > 1 ? 'A tie for first.' : vnName(R, order[0]) + ' wins.'; H = `<div class="vn-top"><b>${esc(win)}</b><span>${p.coins ? `+${p.coins} coins` : vnCoinsToday() >= VN.dayCap ? 'No more coins today, only glory' : ''}${p.best ? ' · your best yet' : ''}</span></div>${chips}<div class="vn-row">${B('use', 'Again', 1)}${B('esc', 'That will do')}</div>`; }
  }
  if (H !== _vnh.sig) { _vnh.sig = H; h.innerHTML = H; }
}
const VN_COL = Object.freeze(['#c4553c', '#3f7486', '#c79a3a', '#6d7f45', '#7d5478', '#b98a5e', '#4d5b7c', '#a3443f']);
function _vnHudDo(c, n) { if (c === 'use') { const R = vnBusy(); if (R && R.ph !== 'play') _vnKey(R, 'e', true, false); vnHud(); } else if (c === 'esc') { _vnEsc(); vnHud(); } else if (c === 'pick') vnPick(n); else if (c === 'solo') { _vnh.solo = _vnh.solo ? 0 : 1; vnHud(); } else if (c === 'btn') { const R = vnBusy(); if (R && _vn.impl[R.g].btn) { _vn.impl[R.g].btn(R, vnMe(R), n); vnHud(); } } }

/* ---------- the doors: a building opens through the city's rooms (94-garden-city-2rooms.js asks gardenVenueFor); landmarks and open places open here, by their kind in the plan ---------- */
const _vnd = { list: [], of: null };
/** The nearest dry, free ground to (x, y), by the map alone (the same for everybody): a sign stands on the bank, not in the water, and beside a stall, not in it. */
function _vnDry(x, y) {
  let F = null, L = null; try { L = _m6Data(); F = L && (L.full || L.sdf && L.sdf[0]); } catch (e) { F = null; } if (!F) return [x, y];
  const ok = (a, b) => _m6Sdf(F, a, b) >= .34 && !(L.at[0][Math.floor(b) * GARDEN_WORLD.cols + Math.floor(a)] || []).some(q => { const dx = a - q.x, dz = b * .8 - q.z; return Math.abs(dx * q.c - dz * q.s) < q.hx + .3 && Math.abs(dx * q.s + dz * q.c) < q.hz + .3; }); if (ok(x, y)) return [x, y];
  for (let r = .3; r < 6; r += .3) for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, a = x + Math.cos(t) * r, b = y + Math.sin(t) * r / .8; if (ok(a, b)) return [a, b]; } return [x, y];
}
/** Where a landmark's door is drawn, from its middle: [across, forward]. */
const _vndDoor = (m) => { const V = window.Vale3D, s = V && V.MARKS && (V.MARKS[V.markOf ? V.markOf(m) : m.kind] || V.MARKS[m.kind]); return s && s.door || [0, m.foot[1] / 2]; };
/** [{ use, key, x, y, r (how near), words, spot }] in cells. */
function gardenVenueDoors() {
  const P = typeof window !== 'undefined' && window.GardenCity7 || null; if (!P || typeof GARDEN_WORLD !== 'undefined' && GARDEN_WORLD.v && GARDEN_WORLD.v < 7) return _vnd.none || (_vnd.none = []); if (_vnd.of === P) return _vnd.list; const L = [], put = (r, key, x, y, near, spot, whole) => { if (r && VENUE_HALLS[r[0]]) L.push({ use: r[0], key, x, y, r: near, words: r[1], spot: spot || null, whole: whole || 0 }); };
  for (const m of P.marks || []) { const r = VENUE_MARKS[m.kind]; if (!r) continue; const a = (m.turn || 0) * Math.PI / 180, q = _vndDoor(m), dx = q[0], dz = q[1] + .5; if (r[2]) put(r, m.id, m.at[0], m.at[1], Math.max(...m.foot) / 2 + 1.3, null, Math.max(...m.foot) / 2); else put(r, m.id, m.at[0] + dx * Math.cos(a) - dz * Math.sin(a), m.at[1] + (dz * Math.cos(a) + dx * Math.sin(a)) / .8, 2.4); }
  for (const s of P.spots || []) { const r = _vnSpotRow(s), a = (s.turn || 0) * Math.PI / 180, q = Math.max(.7, (s.r || 1) * .8); put(s.play && VENUE_HALLS[s.play] ? [s.play, r ? r[1] : 'Play here'] : r, s.id, ..._vnDry(s.at[0] + Math.cos(a) * q, s.at[1] - Math.sin(a) * q / .8), 2.2, s); }   /* (an open place's door is its sign: 59b-venue-9sign.js) */ _vnd.of = window.Vale3D && Vale3D.MARKS ? P : null; return _vnd.list = L;
}
function gardenVenueActRows(px, py) { const out = []; for (const d of gardenVenueDoors()) if (Math.hypot(d.x - px, (d.y - py) * .8) < d.r) { const H = VENUE_HALLS[d.use], id = 'venue:' + d.key, n = Math.hypot(px - d.x, py - d.y) || 1, w = Math.min(n, d.whole || 0) / n, x = d.x + (px - d.x) * w, y = d.y + (py - d.y) * w; out.push({ act: id, key: id, id, src: id, kind: 'room', x, y, stand: { x, y }, pri: d.spot ? 1.5 : .6, words: typeof d.words === 'function' ? d.words() : d.words, into: () => H.room, run: () => gardenRoomGo(H.room, true) }); } return out; }
wdMod({ id: 'venue', fun: false, visit: true, begin() { _vnWire(); }, painted() { _vnWire(); _vnd.of = null; }, end() { for (const R of [..._vn.on.values()]) _vnDrop(R, 1); _vnh.pick = null; vnHud(); } });
