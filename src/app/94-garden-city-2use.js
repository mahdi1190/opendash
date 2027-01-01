/* ============================================================
   THE PEOPLE OF THE CITY, 2b: A ROOM IS FOR USING. In every home, shop and tavern you sit down, lie down, warm your hands, cook, play the piano, take down a book,
   wash, look out of the window, try your hand at the work. What can be done is worked out from what stands there (P.uses, 67b-city-3plans.js), so a new
   kind of furniture is one row in 67b's USES and one here.
     S.use         what you are doing ('' nothing): the id of a use of the plan. A click or a step ends it.
     Q.use         the same of a friend. It goes with where they stand: gl:fx hall/at { i: room, x, y, p: use }. Whoever comes in later is told by the same answer
                   that tells them where everybody is. Only an id of that very plan is believed.
   Nobody takes a chair that is taken: not from a friend, not from one of the house (S.busy). If two sit down at once the lower number keeps the chair.
   The piano is worked out from the room and the garden's clock: both of you hear the same bar, also when one of you comes in halfway.
   ============================================================ */
const _CTU = {
  sit: { does: 'Sit down', up: 'Get up', say: ['The chair knows somebody else better.', 'From here the room is a different room.', 'It is a good chair for hearing the stairs.', 'You sit. Something in the wall sits too.', 'The seat is warm. It might be the sun.'] },
  drink: { does: 'Sit down with a glass', up: 'Get up', say: ['It tastes of the barrel and a little of the last glass.', 'Nobody asks what you will have. It comes.', 'The table has been carved by someone patient. It says WAIT.', 'You drink slowly. Everybody here does, and watches the door.'] },
  lie: { does: 'Lie down', up: 'Get up', say: ['The ceiling has a map on it, in damp. An island, and a road off the edge.', 'You close your eyes for a minute. The house goes on without you.', 'Down here you can hear the neighbour’s clock. It is four minutes ahead.', 'The pillow has been turned to the cool side already.'] },
  warm: { does: 'Warm your hands', up: 'Step back', say: ['One side of you is warm.', 'A letter went on this fire, not long ago. The corner is left: “…and never on a”.', 'The coal shifts, as if it had been about to say something.'] },
  cook: { does: 'Stir the pot', up: 'Leave it', say: ['Barley, a bone, and something that was in a jar without a label. It wants salt.', 'Onions, slowly. The whole stair will know.', 'You stir. It was about to catch, and now it is not.', 'It has been on since morning, and it is better for it.'], notice: 'That one was mine to burn. Thank you.' },
  play: { does: 'Play', up: 'Stop playing', say: ['The middle C sticks, and forgives you.', 'You know more of it than you thought, and then you do not.', 'Somebody upstairs stops walking.'], notice: 'Again. The part you got wrong. I liked that.' },
  read: { does: 'Take down a book', up: 'Put it back', notice: 'You may borrow it. People do. I count them.' },
  wash: { does: 'Wash your hands', up: 'Dry them', say: ['The water is cold and very clean.', 'Ink, coal, and something you do not remember touching. It all comes off.', 'You look up. The mirror was a moment late, or you were.'] },
  look: { does: 'Look out', up: 'Turn back' },
  work: { does: 'Try your hand at it', up: 'Put it down', say: ['It is harder than they make it look, which is the whole of the trade.', 'Third try. It holds. You would not show anybody.', 'You find the rhythm of it, and lose it by noticing.'], notice: 'Not like that. No. Well. Like that, then.' },
};
const _CTU_BOOK = [
  'Page 9. “He was a careful man, and so it was three weeks before anyone found the second set of books.”', 'Page 112. “Tides wait. It is one of the lies about them that they do not.”', 'Page 41, on bees. “A hive that has lost its queen makes a different sound. You will not need to be told which.”',
  'Page 200. Somebody has corrected the author in pencil, all the way down, and been right.', 'Page 6. “Take eleven eggs. Do not ask me about the twelfth.”', 'Page 77. “Of the seven locks of the canal, six open towards the sea.”', 'Page 30. “She never lied. She let him finish his own sentences.”',
  'Page 154. A tram ticket keeps the place. It is from tomorrow’s series.', 'Page 18. “The lamp on the point was lit every night, in the years when there was nobody to light it.”', 'Page 63. “Grief is a room in a house you go on living in. In time you hang coats there.”', 'Page 88. “A knot that comes undone by itself was never a knot, it was an agreement.”', 'Page 240. The last page is gone. Someone has written a kinder one.',
  'Page 51. “The mushroom is quite safe. It is the soup that is dangerous, and the cook.”', 'Page 12. “There are nine ways down from the abbey, and the monks will tell you of eight.”', 'Page 99. “Winter came in by the back door that year, like a relative.”', 'Page 134. “He counted the money again, in case it had changed its mind.”',
];
const _CTU_OUT = { rain: ['Rain in long strings under the lamp. A man runs, then gives up and walks.', 'The gutter is talking. Two umbrellas meet, and neither gives way.', 'All the roofs shine. It looks like a town somebody has just finished painting.'], snow: ['Snow, and one line of footprints that stops in the middle of the street.', 'The sills are getting their caps. A cat considers the matter from a doorway.'], night: ['Across the way one window is lit. Somebody there is standing just as you are.', 'Lamps, wet stone, and a door that closes without a sound.', 'The last tram goes by, lit up and quite empty.', 'Down in the street somebody strikes a match, and looks up.'], dawn: ['The lamps are still on and are no longer needed. A cart, a cat, a milk bottle.', 'Smoke goes straight up from nine chimneys. The tenth has thought better of it.'], day: ['Washing, pigeons, and a quarrel about a barrow.', 'A woman across the way waters her flowers, and then the man below.', 'You can see over three roofs and into a fourth. They have the same chair.', 'Somebody is carrying a clock down the street as if it were asleep.'], dusk: ['The lamps come on one after the other, as if someone were walking under them.', 'Everything is the colour of tea. The shops are taking in their boards.'] };

const _ctu = { heard: 0, ac: null };
const _ctuOf = (S, id) => { if (!id || !S || !S.P) return null; const C3 = window.Vale3D && Vale3D.rooms3; return C3 && C3.useAny ? C3.useAny(S.P, id) : (S.P.uses || []).find(u => u.id === id) || _twAll(S).find(u => u.id === id) || null; };   // (the second places too: 94-garden-city-2uses2.js)
/** The places in use: by you, by your friends (stands of the plan). */
function _ctuBusy(R, S, notMe) { const out = new Set(), add = (id) => { const u = _ctuOf(S, id); if (u) out.add(u.stand || u.id); }; if (!notMe) add(S.use); if (typeof _grm !== 'undefined' && _grm.R === R) for (const Q of _grm.m.values()) add(Q.use); return out; }
function _ctuFree(R, S, u) { return !_ctuBusy(R, S, true).has(u.stand || u.id) && !(S.folk || []).some(f => f.stand === (u.stand || u.id)); }
/** Within the door's reach (where E means Go out): the use that is nearer to you than the door is, or null. The prompt asks the same (94-garden-vale3d.js). */
function _ctuByDoor(R, S) {
  const M = _grm.me, D = GRM.door, dd = M ? Math.hypot(M.x - D.x, M.y - D.y) : 99; if (dd >= 70 || !S || !S.P) return null; let best = null, bd = Math.min(dd, 60);
  for (const u of S.P.uses || []) { const d = Math.hypot(M.x - u.x, Math.max(0, M.y - Math.max(u.y, 500))); if (d < bd && _ctuFree(R, S, u)) { bd = d; best = u; } } return best;
}
/** Your own number among those who play here (the host's is 0). */
function _ctuSlot() { return typeof _gll !== 'undefined' && _gll.role === 'visit' ? _glv.w || 0 : 0; }   // (a visitor is not among the figures of their own page: looked for there, everybody was number 0, and two stayed on one chair)
const _ctuPick = (L, salt) => L[gardenHash(salt + '|' + _gdToday()) % L.length];
function _ctuSay(R, u) {
  if (u.k === 'read') return _ctuPick(_CTU_BOOK, 'book|' + R.id + u.id); if (u.k === 'look') { const T = cityClock(), h = T.s / 3600; return _ctuPick(_CTU_OUT[T.wet ? 'rain' : T.snow ? 'snow' : h < 5 || h >= 21 ? 'night' : h < 7.5 ? 'dawn' : h >= 17.5 ? 'dusk' : 'day'], 'out|' + R.id + Math.floor(h / 3)); }
  const L = (_CTU[u.k] || {}).say; return L ? _ctuPick(L, u.k + '|' + R.id + u.id) : '';
}
function _ctuStart(R, S, id) {
  const u = _ctuOf(S, id), M = _grm.me; if (!u || !M || S.use === id) return; if (!_ctuFree(R, S, u)) { _grmSay('It is taken.'); return; }
  S.use = id; S.useAt = performance.now(); S.back0 = { x: M.x, y: M.y }; M.tx = M.ty = null; M.go = null; M.moving = M.keyed = false; _grm.keys.clear(); M.x = u.x; M.y = u.y; _grmSend(M.x, M.y); const t = _ctuSay(R, u); if (t) _grmSay(t, 7000); if (u.k === 'wash' && typeof _fxSound === 'function') _fxSound('splash');
  // whoever lives here sees you make yourself useful: once a day for each of them it counts
  const w = _CTU[u.k], f = w && w.notice && S.folk.find(q => q.act !== 'sleep'), r = f && cityResident(f.id); if (r) { clearTimeout(S.useT); S.useT = setTimeout(() => { if (!_grmInSession(R, S) || S.use !== id) return; const m = _ctyMem(f.id); if (m.u === _gdToday()) return; m.u = _gdToday(); m.h = Math.min(99, m.h + CITY_RULES.points.look); _ctyKeep(f.id, m); cityVoice(f.id, w.notice); _grmSay(cityFirst(r) + ': “' + w.notice + '”', 7000); }, 6000); }
  _grmPaint();
}
function _ctuEnd(R, S, quiet) { if (!S || !S.use) return; const M = _grm.me; S.use = ''; clearTimeout(S.useT); if (M && S.back0) { const p = _grmClamp(S.back0.x, S.back0.y); M.x = p.x; M.y = p.y; M.moving = false; } if (!quiet) { if (M) _grmSend(M.x, M.y); _grmPaint(); } }

/* ---------- the piano ---------- */
/** The bar of a room's own tune at this moment: an old waltz step in the left hand, a line that wanders and comes home every eighth bar, with one wrong note that is always the same. */
function _ctuTune(R, i) {
  const h = (k) => gardenHash('tune|' + R.id + '|' + k), minor = h('m') % 3 > 0, S = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], root = 45 + h('r') % 7, beat = i % 3, bar = Math.floor(i / 3) % 8, ch = [0, 3, 4, 0, 5, 3, 4, 0][bar], deg = (d) => root + 12 * Math.floor(d / 7) + S[((d % 7) + 7) % 7], out = [];
  if (beat === 0) out.push([deg(ch), .9, .05]); else { out.push([deg(ch + 9), .45, .022], [deg(ch + 11), .45, .02]); }
  const q = h(bar * 3 + beat), rest = beat && q % 5 === 0; if (!rest) out.push([deg(14 + ch + [0, 2, 4, 2, 1, 4, 6][q % 7] - (bar === 7 && beat === 2 ? 0 : 0)) + (bar === 4 && beat === 1 ? 1 : 0), beat === 2 ? .8 : 1.3, .055]); return out;
}
function _ctuNotes(R, S) {
  const mine = _ctuOf(S, S.use), far = [..._grm.m.values()].some(Q => (_ctuOf(S, Q.use) || {}).k === 'play'); if (!(mine && /^play/.test(mine.k)) && !far) { _ctu.heard = 0; return; }
  const STEP = 430, i = Math.floor((typeof _gdNow === 'function' ? _gdNow() : Date.now()) / STEP); if (i === _ctu.heard) return; _ctu.heard = i; let b = null; try { b = gardenSoundBus(); } catch (e) { b = null; } if (!b || document.hidden) return; const ac = b.ac, t = ac.currentTime + .02;
  const duet = _tw.T && _tw.T.k === 'play' && _tw.T.live && !_tw.T.over, L = _ctuTune(R, i % 24);   /* (two at it: the tune itself is yours to play, only the step goes on) */ for (const [n, len, g] of duet ? L.slice(0, i % 3 ? 2 : 1) : L) { const f = 440 * Math.pow(2, (n - 69) / 12), v = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(3200, f * 5); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(g * .35, t + .16); v.gain.exponentialRampToValueAtTime(.0001, t + len + .5); lp.connect(v); v.connect(b.out); for (const [m, a, d] of [[1, 1, 0], [1, .5, 1.6], [2.003, .34, 0], [3.01, .12, 0]]) { const o = ac.createOscillator(), w = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m + d * .5; w.gain.value = a; o.connect(w); w.connect(lp); o.start(t); o.stop(t + len + .55); } }
}

/* ---------- into the rooms ---------- */
/* eslint-disable no-func-assign */
Promise.resolve().then(function cityUses() {
  if (typeof CITY_PLAY === 'undefined') return; const P0 = CITY_PLAY, begin0 = P0.begin, spots0 = P0.spots, act0 = P0.act, frame0 = P0.frame, esc0 = P0.esc;
  P0.begin = function (R, S) {
    S.use = ''; begin0.call(this, R, S); const live = S.city3 && S.city3(), leave0 = S.leave; if (live) { const look = Object.getOwnPropertyDescriptor(live, 'look'); Object.defineProperty(live, 'look', { enumerable: true, get() { const k = look.get.call(live); return k || (S.use ? 'use:' + S.use : ''); } }); Object.defineProperty(live, 'uses', { enumerable: true, get() { const o = { me: S.use }; for (const Q of _grm.m.values()) if (Q.use) o['f' + Q.w] = Q.use; return o; } }); }
    S.busy = () => _ctuBusy(R, S); S.leave = () => { _ctuEnd(R, S, true); if (leave0) leave0(); };
  };
  P0.spots = function (R, S) {
    const M = _grm.me; if (S.use && M) { const u = _ctuOf(S, S.use), w = u && _CTU[u.k]; return [{ id: 'use:up', x: M.x, y: M.y, w: 90, h: 120, tip: w ? w.up : 'Get up', art: '' }]; }
    const out = spots0.call(this, R, S); for (const u of S.P && S.P.uses || []) if (_ctuFree(R, S, u)) out.push({ id: 'use:' + u.id, x: u.x, y: Math.max(u.y, 500), w: 56, h: 100, tip: u.tip || _CTU[u.k].does, art: '' }); return out;
  };
  P0.act = function (R, S, id) { const k = String(id); if (k === 'use:up') return _ctuEnd(R, S); if (k.startsWith('use:')) return _ctuStart(R, S, k.slice(4)); if (S.use) _ctuEnd(R, S); return act0.call(this, R, S, id); };
  P0.lock = function (R, S) { if (!S.use) return false; const K = _grm.keys; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].some(k => K.has(k)) && performance.now() - S.useAt > 250) { _ctuEnd(R, S); return false; } return true; };
  // a click beside the door is the door's, unless what you are doing (or what you stand at) is nearer: a bed by the door is for lying in, and getting up from it is not going out
  const key0 = P0.key; P0.key = function (R, S, k) {
    if (key0 && key0.call(this, R, S, k)) return true; const M = _grm.me; if (!M || k !== 'e' && k !== 'Enter' && k !== ' ') return false; if (S.use) { _ctuEnd(R, S); return true; } const u = _ctuByDoor(R, S); if (u) { _ctuStart(R, S, u.id); return true; } return false;
  };
  P0.esc = function (R, S) { if (esc0 && esc0.call(this, R, S)) return true; if (S.use) { _ctuEnd(R, S); return true; } return false; };
  P0.frame = function (R, S, dt) {
    frame0.call(this, R, S, dt); _ctuNotes(R, S); let key = ''; for (const Q of _grm.m.values()) if (Q.use) key += Q.w + Q.use + ','; if (key !== S.useKey) { S.useKey = key; _grmPaint(); }
    // two on one chair: the lower number keeps it
    if (S.use) { const u = _ctuOf(S, S.use), me = _ctuSlot(); for (const Q of _grm.m.values()) { const q = _ctuOf(S, Q.use); if (q && (q.stand || q.id) === (u.stand || u.id) && Q.w < me) { _ctuEnd(R, S); _grmSay('You were both going to sit there. They were quicker.'); break; } } }
  };
  { const send0 = _grmSend; _grmSend = function (x, y, e) { const S = _grm.S, R = _grm.R; if (!R || !(R.city || R.house || R.museum || R.two) || !S || !S.use || e === 'out') return send0(x, y, e); try { gardenLiveFx('hall', e || 'at', { i: R.id, tt: gardenRoomCount(R.id), x: Math.max(0, Math.min(59, Math.round(x / GRM.U))), y: Math.max(0, Math.min(37, Math.round(y / GRM.U))), p: S.use }); } catch (err) { /* only a message */ } }; }
  { const hear0 = gardenRoomHear; gardenRoomHear = function (A, ev) { hear0(A, ev); if (!A || A.me || !ev || !_grm.on || !_grm.R || !(_grm.R.city || _grm.R.house || _grm.R.museum || _grm.R.two) || ev.i !== _grm.R.id || A.inN != null && ev.tt !== A.inN) return; const Q = _grm.m.get(A.w); if (Q && (ev.e === 'in' || ev.e === 'at')) { const u = typeof ev.p === 'string' && _ctuOf(_grm.S, ev.p); Q.use = u ? u.id : ''; if (u) { Q.x = Q.tx = u.x; Q.y = Q.ty = u.y; } } }; }
});
