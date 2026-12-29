/* ============================================================
   THE CITY AS SOMETHING YOU CAN RUN, 5: WHERE IT MEETS THE GARDEN. Once a second the books are kept; what stands in reach gets its words;
   friends' pages hear each other; and three houses have an inside of their own: the guildhall (council, clerk, the mayor's end of the room),
   the watch-house (desk, cell, captain) and the Echo. A house is found by its use, a street scene by the quarter's kind.
   ============================================================ */
const _cvh = { cell: 0, wrapped: false, crowd: null, near: null };
/** Public faces: the app's own avatar for each, so that they are dressed like everybody. Never saved. */
const CV_CAST = Object.freeze({
  stane: { skin: 's0', hair: 'bun', hairCol: 'h5', eyes: 'almond', brows: 'arched', mouth: 'small', earrings: 'pearls', top: 'blouse', topCol: 'cream', outer: 'blazer', outerCol: 'plum', bottom: 'midi', bottomCol: 'charcoal', shoes: 'heels', shoesCol: 'black' },
  grieb: { skin: 's6', hair: 'bald', facial: 'moustache', hairCol: 'h2', eyes: 'round', brows: 'thick', mouth: 'grin', build: 'stout', top: 'shirt', topCol: 'white', tie: 'bow', tieCol: 'red', outer: 'gilet', outerCol: 'rust', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'shoe', shoesCol: 'black' },
  marrow: { skin: 's0', hair: 'wavy', hairCol: 'h7', eyes: 'round', brows: 'soft', mouth: 'smile', glasses: 'round', top: 'turtle', topCol: 'forest', outer: 'robe', outerCol: 'mustard', bottom: 'wide', bottomCol: 'plum', shoes: 'boot', shoesCol: 'chocolate' },
  finch: { skin: 's6', hair: 'norwood7', hairCol: 'h6', eyes: 'sleepy', brows: 'thin', mouth: 'small', build: 'slim', glasses: 'half', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'black', bottom: 'trousers', bottomCol: 'black', shoes: 'shoe', shoesCol: 'black' },
  tarrant: { skin: 's2', hair: 'crop', hairCol: 'h1', facial: 'beard', eyes: 'dot', brows: 'thick', mouth: 'neutral', build: 'broad', top: 'henley', topCol: 'grey', outer: 'fleece', outerCol: 'navy', bottom: 'trousers', bottomCol: 'chocolate', shoes: 'boot', shoesCol: 'chocolate', hat: 'none' },
  vell: { skin: 's7', hair: 'slick', hairCol: 'h5', facial: 'pencil', eyes: 'almond', brows: 'arched', mouth: 'smile', top: 'shirt', topCol: 'white', tie: 'tie', tieCol: 'burgundy', outer: 'blazer', outerCol: 'charcoal', bottom: 'trousers', bottomCol: 'charcoal', shoes: 'shoe', shoesCol: 'black' },
  thacke: { skin: 's1', hair: 'bun', hairCol: 'h2', eyes: 'almond', brows: 'straight', mouth: 'neutral', top: 'turtle', topCol: 'navy', outer: 'trench', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black' },
  dray: { skin: 's7', hair: 'crop', hairCol: 'h3', facial: 'chops', eyes: 'sleepy', brows: 'thick', mouth: 'smile', build: 'broad', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'flatcap', hatCol: 'navy' },
  quill: { skin: 's9', hair: 'braids', hairCol: 'h1', eyes: 'round', brows: 'soft', mouth: 'neutral', build: 'slim', top: 'turtle', topCol: 'navy', outer: 'trench', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black' },
  plumm: { skin: 's6', hair: 'short', hairCol: 'h4', eyes: 'dot', brows: 'soft', mouth: 'beam', build: 'stout', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'navy', bottom: 'trousers', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'flatcap', hatCol: 'navy' },
  editor: { skin: 's0', hair: 'side', hairCol: 'h6', eyes: 'sleepy', brows: 'thin', mouth: 'small', glasses: 'round', build: 'slim', top: 'shirt', topCol: 'cream', outer: 'gilet', outerCol: 'chocolate', bottom: 'trousers', bottomCol: 'chocolate', shoes: 'shoe', shoesCol: 'chocolate' },
});
/** Somebody of this kind for a street: 'watch' in navy; 'poor' in what lasts; 'fine' in what is seen. The same seed is the same person, always a grown-up. */
function civicWear(kind, seed) {
  if (kind === 'watch') return Object.assign({}, CV_CAST[['quill', 'plumm', 'thacke'][cvHash('w|' + seed) % 3]], { hair: ['crop', 'bun', 'short', 'side'][cvHash('h|' + seed) % 4], skin: 's' + cvHash('s|' + seed) % 12, facial: cvHash('f|' + seed) % 3 ? 'none' : 'moustache', hat: 'flatcap', hatCol: 'navy' });
  const n = (k, m) => cvHash(k + '|' + seed) % m, she = n('a', 2), of = (l, k) => l[n(k, l.length)], poor = kind === 'poor'; return { skin: 's' + n('s', 12), hair: she ? of(['bun', 'braids', 'wavy', 'topknot', 'bob', 'long', 'curly', 'pony', 'afro', 'halfup', 'pixie', 'boxbraids', 'curtains'], 'h') : of(['short', 'crop', 'curly', 'side', 'norwood7', 'slick', 'afro', 'undercut', 'buzz', 'curtains', 'locs', 'bald'], 'h'), hairCol: of(n('s', 12) > 2 && ![6, 7].includes(n('s', 12)) ? ['h0', 'h1', 'h0', 'h2', 'h5', 'h1', 'h6'] : ['h1', 'h2', 'h3', 'h5', 'h1', 'h4', 'h7', 'h6', 'h0'], 'c'), facial: she ? 'none' : of(['none', 'stubble', 'beard', 'moustache', 'none', 'full', 'goatee', 'chevron'], 'f'), glasses: n('g', 6) ? 'none' : of(['round', 'half'], 'g2'), eyes: of(['dot', 'almond', 'round', 'sleepy'], 'e'), brows: of(['soft', 'thick', 'thin', 'straight', 'arched'], 'b'), mouth: of(['neutral', 'small', 'smile', 'smirk'], 'm'), build: of(['average', 'slim', 'average', 'broad', 'stout'], 'w'), top: she ? of(['blouse', 'cardigan', 'jumper', 'turtle'], 't') : of(['henley', 'shirt', 'jumper', 'turtle'], 't'), topCol: of(poor ? ['grey', 'chocolate', 'cream', 'olive', 'rust'] : ['white', 'cream', 'forest', 'plum'], 'x'), bottom: she ? of(['midi', 'midi', 'wide'], 'l') : of(poor ? ['trousers', 'dungarees'] : ['trousers'], 'l'), bottomCol: of(poor ? ['chocolate', 'charcoal', 'olive'] : ['charcoal', 'navy', 'black'], 'y'), shoes: 'boot', shoesCol: of(['chocolate', 'black'], 'z'), outer: n('o', 3) ? 'none' : poor ? 'denim' : 'trench', outerCol: of(['charcoal', 'chocolate', 'navy'], 'q'), hat: n('i', 3) ? 'none' : she ? 'headscarf' : poor ? 'flatcap' : 'fedora', hatCol: of(['chocolate', 'charcoal', 'rust'], 'j') };
}

/* ---------- three houses with an inside ---------- */
const CV_HALLUSE = Object.freeze({ guildhall: 'guildhall', 'mark-guildhall': 'guildhall', court: 'guildhall', 'watch-house': 'watch', police: 'watch', printer: 'echo' });
/** The hall behind a door of this use. A paper has one house: where a town has other printers, only the lot that carries the hall's own name leads into it. */
function cvHallAt(use, lot) { const h = CV_HALLUSE[use]; if (h !== 'echo') return h; const id = lot && lot.id || lot, l = id && cityPlan().lots.find(q => q.id === id); return l && l.name === VENUE_HALLS.echo.name ? h : undefined; }
if (typeof vnHall === 'function') {
  const at = (id, x, z, tip) => ({ id, x, z, tip });
  vnHall('guildhall', { name: 'The Guildhall', w: 17, walk: { x0: -7.9, x1: 7.9, z0: -6.9, z1: -.35 }, units: [], blocks: [[-2.6, -3.95, 2.9, .75], [5.4, -4.7, 1.1, .5], [-7.3, -4.4, .5, .5]], bg: '#1c1510', say: 'Five chairs at one table, and a long bench for everybody else.', how: 'Walk up to the table to be heard. The clerk has the ledger. The mayor’s end is on the right.',
    extra: () => { const m = civicGet('mt'), my = civicOffice('mayor'), out = [at('cv-table', -2.6, -2.7, m && m.st === 1 ? 'Speak to the council' : 'Go up to the table'), at('cv-ledger', -6.6, -3.6, 'Read the ledger'), at('cv-map', .9, -6.6, 'Look at the map of the city'), at('cv-desk', 5.4, -3.8, my.player ? (civicGet('dk') ? 'Sit down at the mayor’s desk: there is a paper' : 'Sit down at the mayor’s desk') : 'Talk to Mayor Vell')]; if (my.player) out.push(at('cv-chest', 7.4, -5.6, 'Look into the city’s chest')); out.push(at('cv-vote', -7.4, -1.2, 'Read the election notice')); return out; },
    act: (S, id) => { if (id === 'cv-table') civicBook('council'); else if (id === 'cv-ledger' || id === 'cv-chest') civicBook('ledger'); else if (id === 'cv-map') civicBook('map'); else if (id === 'cv-vote') civicBook('vote'); else if (id === 'cv-desk') { if (civicOffice('mayor').player) civicDesk(); else civicClerk('vell', [{ label: 'I mean to stand against you', run: (c) => { c(); civicBook('vote'); } }]); } } });
  vnHall('watch', { name: 'The watch-house', w: 13, walk: { x0: -5.9, x1: 5.9, z0: -6.2, z1: -.35 }, units: [], blocks: [[-1.4, -3.5, 1.7, .55], [-5.3, -5.4, .7, .4]], bg: '#171614', say: 'A desk, a stove, and two cells that nobody has booked.', how: 'The desk takes fines and complaints. The captain is at the back.',
    enter: () => { if (_cvh.cell) { const p = vnPx(VENUE_HALLS.watch, 4.3, -4.7); setTimeout(() => { if (_grm.me) { _grm.me.x = p.x; _grm.me.y = p.y; } }, 60); } },
    extra: () => { const w = civicGet('wn.' + civicMe()), out = [at('cv-serg', -1.4, -2.6, w ? 'See about your fine' : 'Talk to the desk'), at('cv-book', -4.6, -4.7, 'Read the Watch’s book'), at('cv-thacke', 1.5, -5.6, 'Knock on the captain’s open door'), at('cv-comp', -4.4, -1.6, 'Make a complaint')]; out.push(at('cv-cell', 4.3, -3.4, w ? 'Give yourself up' : 'Look into the cells')); return out; },
    act: (S, id) => { const w = civicGet('wn.' + civicMe()); if (id === 'cv-serg') { if (w) civicArrest(w.k); else civicClerk('desk', [{ label: 'Open the Watch’s book', run: (c) => { c(); civicBook('watch'); } }]); } else if (id === 'cv-book') civicBook('watch'); else if (id === 'cv-thacke') civicClerk('thacke', [{ label: 'What have you got on paper?', run: (c) => { c(); civicBook('ledger'); } }]); else if (id === 'cv-comp') civicComplain(); else if (id === 'cv-cell') { if (w) civicCell(); else usCard({ lines: ['Two cots, two blankets, one bucket with a lid that somebody has painted a daisy on.', 'Somebody has scratched a tally into the wall. It goes to nineteen, stops, and then goes on in better handwriting.'], cls: 'cv-ask', actions: [{ label: 'Close the hatch', primary: 1, run: (c) => c() }] }); } } });
  vnHall('echo', { name: 'The Fleet Echo', w: 12, walk: { x0: -5.4, x1: 5.4, z0: -5.7, z1: -.35 }, units: [], blocks: [[2.2, -3.7, 1.7, .95], [-3.4, -4.4, 1.0, .5]], bg: '#191512', say: 'It smells of ink, oil and somebody’s lunch.', how: 'The paper is on the press. The editor is behind his own opinions.',
    extra: () => [at('cv-read', 2.2, -2.3, 'Read today’s Echo'), at('cv-editor', -3.4, -3.5, civicOffice('editor').mine ? 'Sit down in your chair' : 'Talk to the editor'), at('cv-poster', 5, -5, 'Ask what posters cost')], act: (S, id) => { if (id === 'cv-read') civicBook('echo'); else if (id === 'cv-editor') civicSlant(); else civicBook('vote'); } });
  /* eslint-disable no-func-assign */
  { const f = gardenVenueFor; gardenVenueFor = function (use, lot) { const h = cvHallAt(use, lot), own = f.apply(this, arguments); if (own || !h) return own; const H = VENUE_HALLS[h]; return { use: h, id: H.id, name: H.name, games: [], room: H.room, enter: () => gardenRoomGo(H.room, true) }; }; }
  /* eslint-enable no-func-assign */
}

/* ---------- what is in reach ---------- */
/** The tin beside a door where the city is kept alive: clinic and soup kitchen. {x, y, use} */
function civicTins() { if (_cvh.tins && _cvh.tinsOf === _cvs.spotOf && _cvs.doors) return _cvh.tins; const D = civicDoors(); _cvh.tinsOf = _cvs.spotOf; return _cvh.tins = D.filter(d => d.use === 'clinic' || d.use === 'soup-kitchen').map(d => ({ use: d.use, at: d.at, x: d.wx + d.nx * .45 - d.ny * 1.25, y: d.wy + d.ny * .45 + d.nx * 1.25, nx: d.nx, ny: d.ny })); }
/** The street doors of the city's own houses: {x, y, use, hall}. The guildhall is a landmark: its door is under the open hall, in the landmark's own measure (57 MARKS: door). */
function civicWays() {
  const P = typeof window !== 'undefined' && window.GardenCity7 || null; if (_cvh.ways && _cvh.waysOf === P) return _cvh.ways; const L = []; if (!P) return L; for (const d of civicDoors()) if (cvHallAt(d.use, d.lot)) L.push({ x: d.x, y: d.y, use: d.use, hall: CV_HALLUSE[d.use] });
  for (const m of P.marks || []) if (CV_HALLUSE[m.kind]) { const a = (m.turn || 0) * Math.PI / 180, [dx, dz] = CV_MARKDOOR[m.kind] || [0, m.foot[1] / 2 + .6]; L.push({ x: m.at[0] + dx * Math.cos(a) + dz * Math.sin(a), y: m.at[1] + (dz * Math.cos(a) - dx * Math.sin(a)) / .8, use: m.kind, hall: CV_HALLUSE[m.kind] }); }
  _cvh.waysOf = P; return _cvh.ways = L;
}
const CV_MARKDOOR = Object.freeze({ 'mark-guildhall': [5.85, -.75] });
const CV_INWORDS = Object.freeze({ guildhall: 'Go up to the council', watch: 'Go into the watch-house', echo: 'Go into the Fleet Echo' });
const CV_BOARDS = new Set(['notice-board', 'notice-frame', 'poster-column']);
let _cvBoardMemo = null;
function _cvBoards() { try { const D = gardenIslandData(); if (_cvBoardMemo && _cvBoardMemo.of === D) return _cvBoardMemo.L; const L = []; for (const s of D.static || []) if (CV_BOARDS.has(s.kind)) L.push({ x: s.x, y: s.y }); const T = D.things || {}, KN = T.kinds || []; for (const t of T.rows || T.list || (Array.isArray(T) ? T : [])) { const a = Array.isArray(t), k = a ? t[0] : t.kind, kind = typeof k === 'number' ? KN[k] : k; if (CV_BOARDS.has(kind)) L.push({ x: a ? t[1] : t.x, y: a ? t[2] : t.y }); } _cvBoardMemo = { of: D, L }; return L; } catch (e) { return []; } }
function civicActRows(px, py) {
  const out = []; if (_cvRole() === 'look' || !civicReady() || usSceneBusy()) return out; const row = (key, words, p, pri, run, r, into) => { if (Math.hypot(p.x - px, (p.y - py) * 1.15) <= (r || 2)) out.push({ into, key: 'cv:' + key, act: 'talk', words, name: '', x: p.x, y: p.y, pri, reach: 3, run: () => { run(); return true; } }); };
  if (_cvs.chase && !_cvs.chase.got) return out; for (const s of civicStreetNow()) { const X = _cv.extra && _cv.extra.get(s.k), S = X || CV_STREET[s.k]; if (S) row('street-' + s.id, S.words || 'Go over', s, 1.5, () => civicStreet(s.id), 3.4); }
  for (const w of civicWays()) row('in-' + w.hall, CV_INWORDS[w.hall] || 'Go in', w, 1.1, () => { const H = VENUE_HALLS[w.hall]; if (H) gardenRoomGo(H.room, true); }, 1.9, () => (VENUE_HALLS[w.hall] || {}).room);
  for (const t of civicTins()) row('tin-' + t.use, t.use === 'clinic' ? 'Put something in the clinic’s tin' : 'Put something in the kitchen’s tin', t, .5, () => civicBook('purse'), 1.3); for (const b of _cvBoards()) row('board', 'Read the city’s notices', b, .42, () => civicBook('map'), 1.8);
  const run = civicGet('ca.' + civicMe()); if (run) { const s = civicSquare(); if (s.ok) row('box', 'Get up on the box and speak', s, 1.2, civicHustings, 3); } if (run || civicMine('sign') && !civicGet('fl.sign-' + civicMine('sign'))) for (const d of civicDoors()) if ((d.use === 'home' || d.use === 'flats') && Math.abs(d.x - px) < 2 && Math.abs(d.y - py) < 2 && !_cvs.knocked.has(d.lot) && d.at) row('door-' + d.lot, run ? 'Knock, and ask for their vote' : 'Knock, with your petition', d, .62, () => civicKnock(d.at, d), 1.3);
  return out;
}

/* ---------- the wires ---------- */
function _cvWrap() {
  if (_cvh.wrapped) return; _cvh.wrapped = true;
  /* eslint-disable no-func-assign */
  if (typeof _glhEvent === 'function') { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'cv') { _cvHostIn(ev); return; } return f.apply(this, arguments); }; }
  if (typeof _glvEvent === 'function') { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'cv') { _cvGuestIn(ev); return; } return f.apply(this, arguments); }; }
  if (typeof gardenFolkActRows === 'function') { const f = gardenFolkActRows; gardenFolkActRows = function (px, py) { const rows = f.apply(this, arguments); try { const has = rows.some(r => /^(Go in|Step in|Enter|Open the door)/.test(r.words || '')); for (const r of civicActRows(px, py)) if (!has || r.key.slice(0, 6) !== 'cv:in-') rows.push(r); } catch (e) { if (!_cvh.told) { _cvh.told = 1; console.error('[civic]', e); } } return rows; }; }
  if (typeof gardenB2Key === 'function') { const f = gardenB2Key; gardenB2Key = function (ev, k) { if ((k === 'l' || k === 'L') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { if (!ev.repeat) civicBook(); return true; } return f.apply(this, arguments); }; }
  /* eslint-enable no-func-assign */
  civicOn('civic', (verb, v, tag) => {
    const host = _cvRole() === 'own'; if (verb === 'chase' && v) { if (host) { const r = civicGet('in.' + v.id); if (!r || r.st || _cvs.chase) return; civicTell('civic', 'chase', v); } _cvChaseOn(v); }
    else if (verb === 'caught' && v) { if (host) civicTell('civic', 'caught', v); if (_cvs.chase && _cvs.chase.id === v.id) _cvs.chase.got = 1; }
    else if (verb === 'crowd' && v) { if (host) civicTell('civic', 'crowd', v); _cvh.crowd = v.w ? { x: v.x / 10, y: v.y / 10, w: v.w, t: performance.now() } : null; }
    else if (verb === 'slant' && v && host && CV_SLANT[v.k] && civicOffice('editor').who === tag) { const d = 'd' + _cvToday().replace(/-/g, ''); if (civicGet('fl.slant') === d) return; const S = CV_SLANT[v.k]; _cvPut('fl.slant', d); _cvEffect(cvEffectClean(Object.assign({ at: civicByKind('poor'), why: 'paper' }, S.up)), tag); if (S.fv) { const f = civicGet('fv.' + S.fv[0]) || { n: 0 }; _cvPut('fv.' + S.fv[0], { n: _cvClamp(f.n + S.fv[1], -3, 3), d: _cvToday() }); } }
  });
}
queueMicrotask(() => { try { _cvWrap(); } catch (e) { console.error('[civic] could not begin', e); } });   // (listening from the start, like the story: what a friend said before the module's turn was lost)
document.addEventListener('opendash:civic', (ev) => {
  const d = ev.detail || {}; if (d.kind === 'solved' && _cvs.chase && _cvs.chase.id === d.id) _cvs.chase = null;
  if (d.kind === 'vote' && typeof gardenSfx === 'function') gardenSfx(d.pass ? 'cheer' : 'cant'); else if (d.kind === 'office' && d.office === 'mayor' && d.who === civicMe()) usCard({ name: 'The Guildhall', title: 'You are the mayor', lines: ['The clerk puts the chain round your neck. It is heavier than it looks, and it has somebody else’s hair in it.', '“The desk is on the right,” he says. “The drawer sticks. So does everything.”'], cls: 'cv-ask', actions: [{ label: 'See what is on the desk', primary: 1, run: (c) => { c(); civicDesk(); } }, { label: 'Not today', run: (c) => c() }] });
});
wdMod({
  id: 'civic', visit: true, fun: false, begin() { _cvWrap(); }, painted() { _cvs.doors = null; _cvh.tins = null; },
  tick() { _cvTick(); if (_cvh.crowd && performance.now() - _cvh.crowd.t > 240000) _cvh.crowd = null; }, frame(dt) { _cvChaseFrame(dt); }, end() { _cvs.chase = null; _cvh.crowd = null; if (_cvb.el) civicBookClose(); },
});
