/* ============================================================
   WHAT NOW, 1: there is more to do in the vale than anybody can keep in their head, so the vale keeps the list.
     nowIdeas(n)       at most n things worth doing at this moment, near before far, one of a kind before a second:
                       { k, kind, icon, title, why, x, y (cells: where to stand; or none), far (units, as the crow flies), two (better with a friend), run (instead of a place) }
     nowIdeasSoon(f)   the same, one source between two pictures, then f(list): for the quiet line
     nowAdd(id, fn)    another source: fn(C) -> [idea, ...]. C: { x, y, tod, season, wet, icy, friends, seed, day, near(L), pick(L, salt) }
     nowShuffle()      other ideas, please
   Everything is read from what is there: the map, the clock, the weather, your land, your town. By kinds and terrain, never by a place's name. The page and the marker: -1ui.js.
   ============================================================ */
const _now = { src: new Map(), turn: 0, shore: null, shoreAt: 0, L: null, at: 0 };
function nowAdd(id, fn) { _now.src.set(id, fn); }
function nowShuffle() { _now.turn++; _now.L = null; }
const _nowFar = (x, y) => Math.hypot(x - _gw.px, (y - _gw.py) * .8);
/** The nearest place on dry land with water at its feet, looked for in rings: asked again when you have walked on. */
function _nowShore() {
  const s = _now.shore; if (s && Math.hypot(s.fx - _gw.px, s.fy - _gw.py) < 14 && performance.now() - _now.shoreAt < 60000) return s.at; let at = null;
  for (let r = 2; r < 64 && !at; r += 2) for (let a = 0, n = Math.max(8, Math.round(r * 1.6)); a < n && !at; a++) { const t = a / n * Math.PI * 2, x = _gw.px + Math.sin(t) * r, y = _gw.py + Math.cos(t) * r; if (x < 3 || y < 3 || x > GARDEN_WORLD.cols - 3 || y > GARDEN_WORLD.rows - 3 || !_gwFree(x, y)) continue; for (const [i, j] of [[1.6, 0], [-1.6, 0], [0, 1.8], [0, -1.8]]) { const w = foCellWhat(x + i, y + j); if (w === 'water' || w === 'sea') { at = { x, y, sea: w === 'sea' }; break; } } }
  _now.shoreAt = performance.now(); _now.shore = { fx: _gw.px, fy: _gw.py, at }; return at;
}
function _nowCtx() {
  const m = gardenHere(), K = gardenSkyClock(), day = _gdToday(), seed = day + '|' + Math.floor(K.hour / 3) + '|' + _now.turn; let tod = K.dark ? 'night' : 'day', wet = false; try { const N = adNow(m); tod = N.tod || tod; wet = !!(N.sky && (N.sky.rain || N.sky.wet)); } catch (e) { /* the hour alone */ }
  const near = (L) => L.map(q => Object.assign({ far: _nowFar(q.x, q.y) }, q)).sort((a, b) => a.far - b.far);
  return { m, x: _gw.px, y: _gw.py, K, tod, hour: K.hour, day, seed, wet, clear: K.cover < .45, season: gardenSeasonNow(), icy: vnFrozen(), friends: gardenMapFriends(), near, pick: (L, salt) => L.length ? L[gardenHash(seed + '|' + (salt || '')) % L.length] : null };
}
/* ---------- the games in the halls: [what you do, why today] ---------- */
const NOW_GAME = Object.freeze({
  bowl: ['Bowl a few frames', 'The shoes are warm from somebody else. Nobody mentions it.'], draughts: ['Lose at draughts', 'They say you cannot lose twice the same way. You can.'], dice: ['Roll dice at the tavern', 'The table leans. Everybody knows which way but you.'], cards: ['Play Fox and Lantern', 'Four hands, one lantern, no friends until it is over.'],
  dance: ['Go dancing', 'The band knows a waltz and will not be told otherwise.'], cafe: ['Work the lunch hour', 'They are one waiter short, and it is about to be noon in there.'], boules: ['Play petanque', 'The old men have saved you a place, so that somebody can come last.'], football: ['Play football', 'They are one short. They are always one short.'],
  shy: ['Throw things at coconuts', 'They have done nothing to you. That is not the point.'], hoopla: ['Throw hoops', 'The big prize has been there since before the building.'], striker: ['Hit the bell', 'Three blows. The bell has heard promises before.'], skate: ['Go skating', 'Falling over is included in the price.'],
  stage: ['Act in a play', 'You need not know the words. The words do not know you either.'], quiz: ['Go to quiz night', 'The question master is wrong about one answer in ten, and proud of it.'], auction: ['Bid at the auction', 'A box of something. The box is nice.'], haggle: ['Haggle at the stalls', 'The first price is an insult. So is yours.'], fitting: ['Dress somebody up', 'The tailor has an occasion and no idea.'], regatta: ['Row in the regatta', 'Three crews, two of them sober.'],
});
let _nowDoors = null;
/** Every door with a game behind it: { g, name, x, y }. */
function _nowHalls() {
  const P = window.GardenCity7; if (!P) return []; if (_nowDoors && _nowDoors.P === P) return _nowDoors.L; const L = [], put = (use, name, x, y, lot) => { let V = null; try { V = gardenVenueFor(use, lot); } catch (e) { V = null; } if (V) for (const g of V.games) if (NOW_GAME[g]) L.push({ g, name: name || V.name, x, y }); };
  for (const l of P.lots || []) if (l.use && l.door) { const d = _gtmDoor(l); put(l.use, l.name, d[0], d[1], l); }
  for (const m of P.marks || []) if (VENUE_MARKS[m.kind]) { const a = (m.turn || 0) * Math.PI / 180, q = _vndDoor(m), dz = q[1] + .8; put(m.kind, m.name, m.at[0] + q[0] * Math.cos(a) - dz * Math.sin(a), m.at[1] + (dz * Math.cos(a) + q[0] * Math.sin(a)) / .8); }
  for (const s of P.spots || []) if (VENUE_SPOTS[s.kind]) { const a = s.at || [s.x, s.y]; if (Number.isFinite(a[0])) put('spot-' + s.kind, s.name, a[0], a[1]); }
  _nowDoors = { P, L }; return L;
}
nowAdd('games', (C) => {
  const L = C.near(_nowHalls()), by = new Map(); for (const h of L) if (!by.has(h.g)) by.set(h.g, h); const W = _wdG(), few = [...by.values()].map(h => [h, (Number(W['vn.' + h.g]) || 0) * 30 + h.far * .5 + gardenHash(C.seed + h.g) % 60]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  return few.slice(0, 3).map(h => { const w = NOW_GAME[h.g], G = VENUE_GAMES[h.g]; return { k: 'g:' + h.g, kind: 'game', icon: G.icon, title: h.g === 'skate' && !C.icy ? 'Go roller-skating' : w[0], why: `${h.name}. ${w[1]}`, x: h.x, y: h.y, two: G.max > 1 }; });
});
/* ---------- your own garden and town: the same lines Home shows ---------- */
nowAdd('yours', (C) => { if (C.m.visit) return []; return dwNews(6).filter(q => q.at && q.k !== 'news').slice(0, 3).map(q => ({ k: 'y:' + q.k, kind: 'yours', icon: q.icon, title: { ripe: 'Bring in what is ripe', up: 'See to your house', parcel: 'Open your parcels', band: 'Hear the band' }[q.k] || 'Somebody asks for you', why: q.text, x: q.at[0], y: q.at[1], own: 1 })); });
/* ---------- the water ---------- */
nowAdd('water', (C) => {
  const s = _nowShore(); if (!s) return []; const ice = C.icy && !s.sea, w = ice ? ['Cut a hole and fish', 'Under the ice they are slow, and so are you.'] : C.tod === 'night' ? ['Fish by night', 'The big ones come up when nobody is counting.'] : C.tod === 'dawn' || C.tod === 'dusk' ? ['Fish while they are biting', 'This hour is the good one. It does not last.'] : C.wet ? ['Fish in the rain', 'They cannot get any wetter. You can.'] : ['Catch something', 'Look for the shadows first. The long one knows you are there.'];
  const L = [{ k: 'w:fish', kind: 'water', icon: 'fish', title: w[0], why: w[1], x: s.x, y: s.y, two: 1 }]; if (!ice && C.season === 'summer' && C.tod === 'day') L.push({ k: 'w:swim', kind: 'water', icon: 'waves', title: 'Go for a swim', why: 'Space dives. The first second is a mistake and the rest is lovely.', x: s.x, y: s.y, two: 1 }); return L;
});
/* ---------- looking about ---------- */
nowAdd('see', (C) => {
  const out = [], T = C.near(_ulTowns().filter(t => !ulSeen('tw', t.id)).map(t => ({ id: t.id, name: t.name, x: t.at[0], y: t.at[1] }))), M = C.near(ulMarks().filter(m => !ulSeen('mk', m.id))), rich = (L) => L.slice(0, 3);
  const t = C.pick(rich(T), 'town'); if (t) out.push({ k: 'tw:' + t.id, kind: 'town', icon: 'map', title: `See ${t.name}`, why: `You have not set foot in it. ${T.length === 1 ? 'It is the last one.' : `${T.length} towns are still waiting for you.`}`, x: t.x, y: t.y });
  const m = C.pick(rich(M), 'mark'); if (m) out.push({ k: 'mk:' + m.id, kind: 'see', icon: 'landmark', title: `Find ${/^the /i.test(m.name) ? m.name[0].toLowerCase() + m.name.slice(1) : m.name}`, why: 'You have only seen it from far away. It has a plank or a stone for you.', x: m.x, y: m.y + 1 });
  return out;
});
nowAdd('sky', (C) => {
  if (C.tod === 'night' && C.clear) return [{ k: 's:stars', kind: 'sky', icon: 'star', title: 'Lie down and look up', why: C.K.shower ? 'Stars are falling tonight.' : 'It is clear. What you have drawn up there is lit.', two: 1, run: () => { gardenToast('Find some grass, press Q and choose Lie down. Then look up.', { icon: 'star', timeout: 8000 }); } }];
  const L = C.near(gardenMapPlaces().filter(p => p.icon === 'mountain')); const p = L[0]; return p && (C.tod === 'dusk' || C.tod === 'dawn') && C.clear ? [{ k: 's:height', kind: 'sky', icon: 'mountain', title: C.tod === 'dusk' ? 'Watch the sun go' : 'Watch the sun come', why: `${p.name}: from up there you can see everything you have not done yet.`, x: p.x, y: p.y, two: 1 }] : [];
});
nowAdd('rides', (C) => {
  const L = C.near(gardenMapPlaces().filter(p => p.cat === 'travel' && p.ride && !ulSeen('rd', p.ride))); const p = L[0]; if (!p) return []; const v = /tram/i.test(p.kind) ? 'Take the tram' : /pier|boat/i.test(p.kind) ? 'Take the boat' : /cable/i.test(p.kind) ? 'Go up by cable car' : /carter/i.test(p.kind) ? 'Ride with the carter' : 'Take the train';
  return [{ k: 'r:' + p.ride, kind: 'ride', icon: p.icon, title: v, why: `From ${p.name}. You have never been on this one. Bring somebody to be delayed with.`, x: p.x, y: p.y, two: 1 }];
});
/* ---------- somebody who would open the door to you ---------- */
nowAdd('folk', (C) => {
  const G = _wdG(), know = []; for (const k in G) if (k.startsWith('cz.')) { const id = k.slice(3), m = _ctyMem(id), r = cityResident(id); if (r && m.a) know.push([r, m, 1]); else if (r && cityHeart(id) >= 1 && m.d !== C.day) know.push([r, m, 0]); } if (!know.length) return [];
  const asks = know.filter(q => q[2]), q = C.pick(asks.length ? asks : know, 'folk'), h = _ctyHomeOf(q[0].id); let at = null; try { const w = cityWhere(q[0].id); at = w && Number.isFinite(w.x) ? w : null; } catch (e) { at = null; } if (!at && h) { const l = (window.GardenCity7.lots || []).find(o => o.id === h.lot || h.lot && o.id === h.lot.id); if (l) { const d = _gtmDoor(l); at = { x: d[0], y: d[1] }; } }
  return at ? [{ k: 'f:' + q[0].id, kind: 'folk', icon: q[2] ? 'hand-helping' : 'door-open', title: q[2] ? `${q[0].name} asked you for something` : `Look in on ${q[0].name}`, why: q[2] ? 'They would never say it was urgent.' : q[1].h > 12 ? 'You have not spoken today, and they will have noticed.' : 'They were just getting used to you.', x: at.x, y: at.y }] : [];
});
/* ---------- the list ---------- */
function nowIdeas(n) {
  if (_now.L && performance.now() - _now.at < 5000) return _now.L.slice(0, n || 6); const C = _nowCtx(), by = new Map(); for (const S of _now.src) _nowAsk(S, C, by); return _nowRank(by).slice(0, n || 6);
}
/** One source asked for what it has, put with its kind. */
function _nowAsk([id, fn], C, by) { let L = null; try { L = fn(C); } catch (e) { if (!fn.bad) { fn.bad = 1; console.error('[what now]', id, e); } } for (const q of L || []) { if (q.x != null && !Number.isFinite(q.x)) continue; q.far = q.x == null ? 0 : _nowFar(q.x, q.y); q.w = (q.top || 0) * 200 - q.far * .35 + gardenHash(C.seed + q.k) % 50 + (q.kind === 'yours' ? 40 : 0) + (C.friends.length && q.two ? 35 : 0); if (!by.has(q.kind)) by.set(q.kind, []); by.get(q.kind).push(q); } }
function _nowRank(by) { for (const L of by.values()) L.sort((a, b) => b.w - a.w); const out = []; for (let r = 0; r < 3; r++) out.push(...[...by.values()].filter(L => L[r]).map(L => L[r]).sort((a, b) => b.w - a.w)); _now.L = out; _now.at = performance.now(); return out; }
/** The same, for the quiet line that nobody waits for: one source between two pictures, never all in one (47 ms), then done(list). One at a time; not when you have left. */
function nowIdeasSoon(done) {
  if (_now.soon) return; const later = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 500 }) : (f) => setTimeout(f, 60), T = _now.soon = {}, src = [..._now.src]; let C = null, i = 0; const by = new Map();
  const step = () => { if (_now.soon !== T) return; if (!_nowOk()) { _now.soon = null; return; } try { if (!C) C = _nowCtx(); else if (i < src.length) _nowAsk(src[i++], C, by); else { _now.soon = null; done(_nowRank(by)); return; } } catch (e) { _now.soon = null; return; } later(step); }; later(step);
}
/* ---------- and the world with the desk in it. How many, never which: a friend may be looking over your shoulder. It cannot be made the shared flag (it has no place). ---------- */
nowAdd('desk', (C) => {
  if (C.m.visit) return []; const n = getAllItems().filter(i => isOpenTask(i) && matchesView(i, 'today')).length; if (!n) return [];
  return [{ k: 'd:today', kind: 'job', icon: 'square-check', title: n === 1 ? 'One thing is due today' : `${n} things are due today`, why: 'On your own list, not the vale’s. Each one you finish pays coins here.', act: 'Open the list', run: () => setView('today') }];
});
