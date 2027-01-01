/* ============================================================
   THE ROOM GAMES, the list: which there are, which room has which, the thing you walk up to, and the line in the Play menu.
     roomGame(row)               one game (docs/dev/GARDEN_ROOM_GAMES.md has the row and an example)
     roomGameAt(roomId)          the game a room has, or null. A trade's room has its trade's; a home has one of the home games or none, by its id; the rest by their own id.
     gardenRoomGame(id, room)    opens it from anywhere (the stage: 94-garden-zz-rgames-0stage.js)
   The thing itself stands in the room by C.station (src/vale3d/67b-city-8g-0kit.js). Where it stands is worked out there, after the room is laid, so no room changes for it.
   ============================================================ */
const ROOM_GAMES = new Map();
/** What a kind of the list is called on this map, when it is not that. */
const RG_ALIAS = Object.freeze({ police: 'watch-house', tearoom: 'tea' });
/** The rooms under and over the world: where in each its game stands (its pixels). A room that is not here has no place for one yet. */
const RG_HIDDEN = Object.freeze({ den: [684, 471], cellar: [440, 572], hothouse: [354, 471], treehouse: [544, 455], grotto: [314, 542], falls: [464, 511], lamproom: [614, 468], icehouse: [560, 455], hut: [394, 455], owl: [460, 460], nowhere: [484, 460], ringers: [514, 532], parlour: [484, 486], boatloft: [454, 519], lampcup: [480, 524], capfloor: [404, 463] });
const _rgk = { deal: new Map(), n: 0 };
function roomGame(row) {
  if (!row || !/^[a-z][a-z0-9-]{1,30}$/.test(row.id || '') || typeof row.make !== 'function') { console.error('[room games] a row needs an id and make()', row && row.id); return; }
  ROOM_GAMES.set(row.id, Object.assign({ name: row.id, at: [], tip: 'Have a go', how: '', icon: 'gamepad-2', max: 100, unit: 'points', stars: [50, 70, 88], keeper: { score: 85 }, lines: [], hint: '' }, row)); _rgk.deal.clear();
}
const _rgFor = (kind) => [...ROOM_GAMES.values()].filter(g => g.at.some(k => (RG_ALIAS[k] || k) === kind)).sort((a, b) => (a.id < b.id ? -1 : 1));
function roomGameAt(id) {
  id = String(id || ''); if (_rgk.deal.has(id)) return _rgk.deal.get(id); let L = _rgFor(id), g = null; const m = /^(home|stair|shop)-/.exec(id);
  try {
    if (L.length) g = L[0]; else if (m && m[1] === 'stair') { L = _rgFor('stair'); g = L.length ? L[gardenHash('rg|' + id) % L.length] : null; } else if (m) { const h = cityHome(id); if (h && h.kind === 'shop') { L = _rgFor(RG_ALIAS[h.use] || h.use); g = L.length ? L[gardenHash('rg|' + id) % L.length] : null; } else if (h && !h.lk) { L = _rgFor('home'); g = L[gardenHash('rg|' + id) % (L.length + 1)] || null; } }
  } catch (e) { return null; }
  if (_rgk.deal.size > 900) _rgk.deal.clear(); _rgk.deal.set(id, g); return g;
}
/** Whoever keeps the room: { name, id } (id: null when it is nobody of the city). */
function _rgKeeper(R, g) { try { const h = R && R.home, r = h && R.city !== 'stair' && cityResident(h.who[0] || h.keeper); if (r) return { name: cityFirst(r), id: r.id }; } catch (e) { /* nobody */ } const k = g && g.keeper && g.keeper.name; return { name: k || 'The keeper', id: null }; }
/** Where in the room (its pixels) you stand to play. */
function _rgSpot(R, S) {
  const g = R && roomGameAt(R.id); if (!g) return null; let x, y; const C3 = window.Vale3D && Vale3D.rooms3, q = S && S.P && S.P.station;
  if (R.city) { if (!q || !C3) return null; const p = C3.toPx(S.P, q.sx, q.sz); x = p.x; y = Math.max(425, p.y); } else { const h = RG_HIDDEN[R.id]; if (!h) return null; [x, y] = h; }
  return { id: 'rgame', x, y, w: 90, h: 120, lead: 36, tip: g.tip, art: '' };
}
const rgBest = (id) => Number(gpGet('rg.' + id, 0)) || 0, rgFound = (id) => !!gpGet('rg.f.' + id);
const rgStars = (g, n) => (n >= g.stars[2] ? 3 : n >= g.stars[1] ? 2 : n >= g.stars[0] ? 1 : 0);
/** The same as a part of one: a star is a third, and what lies between two stars counts. */
const rgGood = (g, n) => { const S = [0, ...g.stars]; for (let i = 3; i > 0; i--) if (n >= S[i]) return i === 3 ? 1 : (i + (n - S[i]) / Math.max(1, S[i + 1] - S[i])) / 3; return Math.max(0, n / Math.max(1, S[1])) / 3; };
/* eslint-disable no-func-assign */
Promise.resolve().then(() => Promise.resolve()).then(function roomGamesHook() {
  if (typeof _grmAllSpots !== 'function') return; const all = _grmAllSpots, act = _grmExtraAct, blocks = _grmBlocksOf;
  _grmAllSpots = function (R, S) { const L = all(R, S); if (S && S.use) return L; const q = _rgSpot(R, S); return q ? L.concat(q) : L; };
  _grmExtraAct = function (id) { if (String(id) !== 'rgame') return act(id); const g = _grm.R && roomGameAt(_grm.R.id); if (g) gardenRoomGame(g.id, _grm.R); return true; };
  // (a room of the world's own has no plan to put it in: what its game stands on is one more thing on its floor)
  const N = { L: null, out: null, id: '' }; _grmBlocksOf = function () { const L = blocks(), R = _grm.R, h = R && !R.city && RG_HIDDEN[R.id]; if (!h || !roomGameAt(R.id)) return L; if (N.L !== L || N.id !== R.id) { N.L = L; N.id = R.id; const w = h[2] || 60; N.out = L.concat([[h[0], h[1] - 34, w, 24, 1]]); } return N.out; };
  // (some rooms have a game of their own that takes Enter wherever you stand: at the thing, it is the thing's)
  for (const P of Object.values(GRM_PLAY)) if (P.key) { const key0 = P.key; P.key = function (R, S, k) { if (k === 'e' || k === 'Enter') { const q = !R.city && _rgSpot(R, S), M = _grm.me; if (q && M && Math.hypot(M.x - q.x, M.y - q.y) < 46) return false; } return key0.apply(this, arguments); }; }
});

/* ---------- friends: today's best in this world ---------- */
coOn('rg', { ok: (k, q) => { const g = ROOM_GAMES.get(k); if (!g || q.o !== 'set' || !Number.isInteger(q.n) || q.n <= 0 || q.n > g.max) return false; const r = coGet('rg.' + k); return !r || q.n > r.n; } });
function _rgTell(g, n) { if (gpVisiting() || coLinked()) { const r = coGet('rg.' + g.id); if (!r || n > r.n) coSet('rg.' + g.id, n, { ttl: _owfNight() }); } }
/** { n, who } of the best anybody else here has done today, or null. */
function _rgFriend(g) { try { if (!coLinked()) return null; const r = coGet('rg.' + g.id), me = _owAway() ? _glv.w || 0 : 0; if (!r || (r.w || 0) === me) return null; const A = _gll.actors.get(r.w || 0); return { n: r.n, who: A && A.n ? String(A.n).split(/\s+/)[0] : 'A friend' }; } catch (e) { return null; } }

/* ---------- Play: those you have found, with your stars; a hint for the others ---------- */
const RG_WHERE = { home: 'Somebody’s home', stair: 'A stair in a tall house' };
/** The nearest door to one of its rooms: { h, x, y, far } */
function _rgNear(g) { let b = null; try { for (const h of cityHomes()) { const s = h.kind === 'shop'; if (s ? !g.at.some(k => (RG_ALIAS[k] || k) === (RG_ALIAS[h.use] || h.use)) : !g.at.includes('home')) continue; if (roomGameAt(h.id) !== g) continue; const p = _ctyDoorPt(h), d = Math.hypot(p[0] - _gw.px, p[1] - _gw.py); if (!b || d < b.far) b = { h, x: p[0], y: p[1], far: d }; } } catch (e) { /* no city here */ } return b; }
const _rgKind = (g) => { const k = g.at[0] || ''; if (RG_WHERE[k]) return RG_WHERE[k]; const u = GTM_USE[RG_ALIAS[k] || k]; if (u) return u[0]; return ''; };
function _rgStarsHtml(n) { return `<span class="rg-stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<i class="${i < n ? 'is-on' : ''}">★</i>`).join('')}</span>`; }
function _rgList() {
  gpStage('Games in the houses', (el, close) => {
    const L = [...ROOM_GAMES.values()].sort((a, b) => rgFound(b.id) - rgFound(a.id) || (a.name < b.name ? -1 : 1)), n = L.filter(g => rgFound(g.id)).length, box = gpEl('div', 'rg-list'); el.append(gpEl('p', 'rg-lead', `${n} of ${L.length} found. They stand about in shops and homes, looking like furniture. The person in charge has always done better than you, so far.`), box);
    for (const g of L) {
      const f = rgFound(g.id), b = rgBest(g.id), row = gpEl('div', 'rg-row' + (f ? '' : ' is-far')), beat = !!gpGet('rg.k.' + g.id); row.innerHTML = `<span class="rg-ic">${icon(f ? g.icon : 'circle-help')}</span><span class="rg-t"><b>${esc(f ? g.name : 'Not found yet')}</b><span>${esc(f ? g.how : g.hint || 'Somewhere indoors: ' + (_rgKind(g) || 'a room not everybody knows').toLowerCase() + '.')}</span>${f ? `<em>${b ? `Your best: ${b} ${esc(g.unit)}` : 'Not finished yet'}${beat ? ' · the keeper’s record is yours' : ` · keeper ${g.keeper.score}`}</em>` : ''}</span>${f ? _rgStarsHtml(b ? rgStars(g, b) : 0) : ''}`;
      const at = f ? _rgNear(g) : null; if (at && typeof gardenTownMapOpen === 'function') { const w = gpEl('button', 'btn btn-secondary btn-sm', 'Nearest one'); w.type = 'button'; w.onclick = () => { close(); const K = GTM_USE[at.h.use] || ['Home', 'house']; setTimeout(() => gardenTownMapOpen({ id: 'rg.' + g.id, kind: K[0], name: at.h.kind === 'shop' ? _ctyShopName(at.h) : cityPlate(at.h) || 'A home', x: at.x, y: at.y, cat: 'fun', icon: K[1], rank: 1, town: gardenMapNear(at.x, at.y) }), 60); }; row.append(w); } box.append(row);
    }
  });
}
gardenPlayAdd({ id: 'room-games', name: 'Games in the houses', icon: 'door-open', group: 'games', blurb: 'Walk into shops and homes. Some of the furniture wants to be played with.', status: () => { const L = [...ROOM_GAMES.values()], f = L.filter(g => rgFound(g.id)), s = f.reduce((a, g) => a + (rgBest(g.id) ? rgStars(g, rgBest(g.id)) : 0), 0); return f.length ? `${f.length} of ${L.length} found · ${s} stars` : `${L.length} to find`; }, open: _rgList });
