/* ============================================================
   THE NIGHT SKY, what you do with it (the stars and sums: 94-garden-zz-sky-0data.js; the picture: src/vale3d/88-sky.js, 88b-horizon.js, 88c-gaze.js).
     gardenSkyOpen(mode, o)  tip the picture up: 'lie' (on open ground, a bench, a blanket), 'stand' (anywhere: "Look up"), 'scope' (a telescope; o.at [x, y] cells)      gardenSkyClose()
     gardenSkyAll(m)         every constellation in the sky now: yours, your friends', the patterns you have learned: [{ key, uid, by, mine, name, c, e: [[star, star]...], day }]
     DRAW YOUR OWN           press one star after another; name it, choose its colour. Saved entry by entry in state.garden.wd: 'cs.<uid>' = [name, colour, day number, stars (gardenSkyPack)]; 0 = taken down.
                             Friends have the newest SKY_SHARE of them in the garden snapshot (nt.c) and see each line the moment it is drawn (live 'nt': csl, csn). Names are cleaned like every other
                             player's text (gsocText) on both sides, and only ever drawn with textContent.
     THE TWELVE PATTERNS     as they were (94-garden-wonder-6sky.js, afterdark-8friends.js): in 3D you join them in the sky itself, and their panel is a strip at the foot
     THE STAR ATLAS          what a telescope has shown you: 'sa.<id>' = the day. Planets, five places on the moon, fourteen far things. Each pays once; a full page pays a keepsake.
     TOGETHER                'gz': where a friend beside you is looking, a ring in the sky
   ============================================================ */
const _sk = { ui: null, mode: '', view: '', draw: null, live: new Map(), told: new Map(), said: new Set(), rings: new Map(), show: true, raf: 0, sig: '', at: 0, list: [], labels: [], cur: null, hover: -1, dwell: null, night: false, fast: false, sent: '' };
const SKY_ALL_FINDS = Object.freeze([...SKY_WANDER.map(r => ({ id: r[0], name: r[1], page: 'The wanderers', c: r[6] })), ...[['sea-rain', 'The Sea of Kettles', 'A round dark plain'], ['sea-calm', 'The Sea of Naps', 'A small smooth plain'], ['sea-storms', 'The Ocean of Lost Gloves', 'The widest dark plain'], ['ray', 'The Bright Splash', 'Bright streaks, thrown a long way'], ['well', 'The Wishing Well', 'A deep crater']].map(r => ({ id: 'moon:' + r[0], name: r[1], hint: r[2], page: 'The moon', c: '#e8e4d4' })), ...SKY_DEEP.map(r => ({ id: r[0], name: r[1], page: 'Far, far away', c: r[6] }))]);
const SKY_WORDS = Object.freeze({ mercury: 'The smallest planet, and the quickest: its year is eighty-eight days long. It never strays far from the sun.', venus: 'Under that bright white cloud it is hot enough to melt lead. Look closely: it has phases, like the moon.', mars: 'Red because it is rusty. There is a mountain on it nearly three times as high as any of ours.', jupiter: 'The largest planet. The dots beside it are four of its moons, and they will have moved by tomorrow.', saturn: 'The rings are ice, most of it no bigger than a house, and in places hardly thicker than one.', 'moon:sea-rain': 'Not a sea: a plain of old lava, wider than most countries. It has been dry for three thousand million years.', 'moon:sea-calm': 'The smoothest place on the moon, and the easiest to nap on, if anyone could get the kettle to boil.', 'moon:sea-storms': 'The largest dark plain of all. Everything you ever lost has to be somewhere.', 'moon:ray': 'Something hit the moon here, not so long ago, and threw bright dust half way round it.', 'moon:well': 'A crater ninety kilometres across, with mountains in the middle. It throws its light a long way for a well.' });
for (const k of [{ id: 'sk-thread', name: 'A thread of starlight', c: '#ffd98a', kind: 'spine', hint: 'From the first constellation you drew yourself.' }, { id: 'sk-atlas', name: 'A star atlas, filled in', c: '#8fb4ff', kind: 'note', hint: 'For finding everything there is to find by telescope.' }]) if (!GL_KEEPSAKE.has(k.id)) GL_KEEPSAKE.set(k.id, Object.freeze(k));

/* ---------- the sky in the 3D garden, if that is what is showing ---------- */
function _skV() { try { return window.GardenVale3D && GardenVale3D.on() && window.Vale3D && Vale3D.sky ? Vale3D.sky : null; } catch (e) { return null; } }
function _skNight() { try { return adNow(gardenHere()).tod === 'night'; } catch (e) { return false; } }
const _skName = (s) => Array.from(gsocText(String(s == null ? '' : s))).slice(0, SKY_NAME).join('').trim();

/* ---------- saves ---------- */
/** One row, checked: [uid, name, colour, day, stars] or null. The same bounds as gardenNightWire, gardenSnapshotClean and lib/friends/garden.mjs. */
function gardenSkyRow(r) { if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^[a-z0-9]{1,14}$/.test(r[0]) || typeof r[1] !== 'string' || !Number.isInteger(r[2]) || r[2] < 0 || r[2] > 7 || !Number.isInteger(r[3]) || r[3] < 0 || r[3] > 99999 || typeof r[4] !== 'string' || !/^([0-9a-z]{4}){1,24}$/.test(r[4])) return null; const name = _skName(r[1]); return name ? [r[0], name, r[2], r[3], r[4]] : null; }
function gardenSkyMine() { const W = _wdG(), out = []; for (const k of Object.keys(W)) { if (!k.startsWith('cs.')) continue; const v = W[k]; if (!Array.isArray(v)) continue; const r = gardenSkyRow([k.slice(3), ...v]); if (r) out.push(r); } return out.sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? -1 : 1)); }
adWire(o => { const c = gardenSkyMine().slice(-SKY_SHARE); if (c.length) o.c = c; });
/** Everybody's. On a visit the host's come first; your own and your other friends' hang there too: it is one sky. */
function gardenSkyAll(m) {
  m = m || gardenHere(); const out = [], seen = new Set(), put = (r, by, fid) => { r = gardenSkyRow(r); if (!r || seen.has(r[0])) return; seen.add(r[0]); const e = gardenSkyUnpack(r[4]); if (e.length) out.push({ key: 'c|' + fid + '|' + r[0], uid: r[0], by, mine: !by, name: r[1], c: SKY_TINTS[r[2]][1], ci: r[2], e, day: r[3] }); };
  for (const r of gardenSkyMine()) put(r, '', 'me');
  if (_skShow()) {
    for (const [uid, T] of _sk.told) if (T.row) put(T.row, T.by, T.fid); else seen.add(uid);   // (what they told this page themselves is newer than any copy of their garden)
    try { const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (d && d.gardens) for (const f of _gscFriendList()) { const g = d.gardens[f.id], c = g && g.snap && g.snap.nt && g.snap.nt.c; if (Array.isArray(c)) for (const r of c.slice(0, SKY_SHARE)) put(r, _gscFirst(f.id), f.id); } } catch (e) { /* none yet */ }
    try { const c = m.visit && m.visit.snap && m.visit.snap.nt && m.visit.snap.nt.c; if (Array.isArray(c)) { const by = m.visit.name ? String(m.visit.name).split(/\s+/)[0] : m.visit.id ? _gscFirst(m.visit.id) : 'Your friend'; for (const r of c.slice(0, SKY_SHARE)) put(r, by, m.visit.id || 'host'); } } catch (e) { /* at home */ }
    for (const [k, q] of _sk.live) { if (seen.has(q.uid) || !q.e.length) continue; out.push({ key: 'l|' + k, uid: q.uid, by: q.by, mine: false, name: '', c: SKY_TINTS[q.c][1], ci: q.c, e: q.e, day: 0, drawing: true }); }
  }
  for (const r of WD_STARS) { const known = _wdSkyKnown(r.id); if (known) { const s = gardenSkyPattern(r.id); out.push({ key: 'p|' + r.id, uid: r.id, by: '', mine: false, pattern: true, name: r.name, c: '#b4c8f4', e: r.e.map(([a, b]) => [s[a], s[b]]), day: 0 }); } }
  return out;
}
function _skShow() { try { return _gdG().prefs.skf !== 0; } catch (e) { return true; } }
function _skShowSet(on) { try { _gdG().prefs.skf = on ? 1 : 0; _gdSave(); } catch (e) { /* this time only */ } _sk.sig = ''; _skSync(); _skBar(); }
/** Hand the whole set to the picture when it has changed. */
function _skSync() {
  const K = _skV(); if (!K || !K.setLines) return; let L; try { L = gardenSkyAll(gardenHere()); } catch (e) { return; } _sk.list = L;
  const rows = L.map(r => ({ key: r.key, e: r.e, c: r.c, k: r.pattern ? .62 : r.mine ? 1 : .8 })), D = _sk.draw, P = _sk.view === 'patterns' && typeof _wdk !== 'undefined' && _wdk.el && _wdk.cur;
  if (D) { const i = rows.findIndex(r => r.key === 'c|me|' + D.uid); if (i >= 0) rows.splice(i, 1); rows.push({ key: 'draw', e: D.e, c: SKY_TINTS[D.c][1], k: 1.25, born: D.born, newest: D.newest }); }
  if (P && !_wdk.told) { const s = gardenSkyPattern(P.id), i = rows.findIndex(r => r.key === 'p|' + P.id); if (i >= 0) rows.splice(i, 1); const e = P.e.filter(q => _wdk.done.has(q[0] + '-' + q[1])).map(q => [s[q[0]], s[q[1]]]); if (e.length) rows.push({ key: 'join', e, c: '#ffe9a8', k: 1.2 }); const h = P.e[_wdk.hint]; if (h) rows.push({ key: 'hint', e: [[s[h[0]], s[h[1]]]], c: '#8fa6e0', k: .6 }); }
  if (window.Vale3D && _sk.set !== Vale3D) { _sk.set = Vale3D; K.setLines([]); } K.setLines(rows);
}
wdMod({ id: 'sky-own', visit: true, begin() { _sk.sig = ''; _skSync(); }, tick() { _skSync(); _skButton(); if (_sk.ui && !_skV()) gardenSkyClose(true); }, end() { gardenSkyClose(true); if (_sk.btn) { _sk.btn.remove(); _sk.btn = null; } _sk.live.clear(); } });

/* ---------- theirs, whole ----------
   Every constellation of whoever is here goes into the world both share (coSet, 94-garden-live-8co.js), so who comes in, comes back or draws a new one is seen by the
   other, in either garden: 'cs.<uid>.<piece>' = how many pieces, and in each a mark that is the same for all of them, then a part of colour;day;name;stars. A saved copy of
   a garden is made at most every quarter of an hour, and a visitor's never reached the host at all: the players each saw only their own. */
const _skB64 = (s) => btoa(Array.from(new TextEncoder().encode(s), c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const _skUn64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
function _skPieces(r) { const s = [r[2], r[3], _skB64(r[1]), r[4]].join(';'), h = (gardenHash(s) >>> 0).toString(36).slice(-6).padStart(6, '0'), out = []; for (let i = 0; i < s.length; i += 72) out.push(h + ':' + s.slice(i, i + 72)); return out; }
function _skJoin(uid, L) { const h = L[0].slice(0, 7); if (L.some(p => p.slice(0, 7) !== h)) return null; const m = /^([0-7]);(\d{1,5});([A-Za-z0-9_-]{1,120});([0-9a-z]{4,96})$/.exec(L.map(p => p.slice(7)).join('')); if (!m) return null; try { return gardenSkyRow([uid, _skUn64(m[3]), +m[1], +m[2], m[4]]); } catch (e) { return null; } }
/** Yours, told to whoever is here: all that differs from what they know. */
function _skTell() {
  if (!coLinked() || _owAway() && !_ow.ready) return; const M = gardenSkyMine(), has = new Set(M.map(r => r[0]));
  for (const r of M) { const L = _skPieces(r); _sk.said.add(r[0]); L.forEach((v, i) => coSet('cs.' + r[0] + '.' + i, L.length, { v })); for (let i = L.length; i < 4; i++) if (coGet('cs.' + r[0] + '.' + i)) coDel('cs.' + r[0] + '.' + i); }
  for (const u of [..._sk.said]) if (!has.has(u)) { _sk.said.delete(u); for (let i = 0; i < 4; i++) if (coGet('cs.' + u + '.' + i)) coDel('cs.' + u + '.' + i); }
}
/** What they told, put together: a piece on its way leaves the one before it standing. Kept for as long as this page is open, also when they have gone. */
function _skHear() {
  const P = new Map(), mine = _wdG(), from = _owAway() ? _glv.fid : ''; for (const [k, r] of coAll('cs')) { const m = /^([a-z0-9]{1,14})\.([0-3])$/.exec(k); if (!m || Array.isArray(mine['cs.' + m[1]])) continue; let q = P.get(m[1]); if (!q) P.set(m[1], q = { n: 9, w: 0, p: [] }); q.p[+m[2]] = r.v; if (m[2] === '0') { q.n = r.n; q.w = r.w; } }
  for (const [uid, q] of P) { const L = q.p.slice(0, q.n), T = _sk.told.get(uid); if (L.length < q.n || L.includes(undefined)) continue; const row = _skJoin(uid, L); if (!row) continue; const A = _gll.actors.get(q.w), me = _owAway() ? _glv.w : 0; if (q.w === me) continue; _sk.told.set(uid, { row, by: A ? _skBy(A) : T && T.by || 'Your friend', fid: A && A.f || (q.w ? 'w' + q.w : _glv.fid) || 'friend', from }); for (const k of [..._sk.live.keys()]) if (k.endsWith('|' + uid)) _sk.live.delete(k); }
  for (const [uid, T] of _sk.told) if (T.from === from && T.row && !P.has(uid)) T.row = null;   // (taken down: an older copy of their garden does not put it back)
  _skSync();
}
coOn('cs', {
  ok: (k, q) => { const m = /^([a-z0-9]{1,14})\.[0-3]$/.exec(k); return !!m && !Array.isArray(_wdG()['cs.' + m[1]]) && (q.o === 'del' || q.n > 0 && q.n < 5 && /^[a-z0-9]{6}:[A-Za-z0-9_;-]{1,72}$/.test(q.v || '')); },
  on(k, r, mine) { if (mine) return; clearTimeout(_sk.hearT); _sk.hearT = setTimeout(_skHear, 30); }, link(role) { if (role === 'host') setTimeout(_skTell, 0); }, ready() { _skTell(); _skHear(); },
});

/* ---------- friends, live ---------- */
const _skWho = (A, ev) => (Number.isInteger(ev.w) ? ev.w : A && A.w), _skBy = (A) => String(A && A.n || 'A friend').split(/\s+/)[0];
adHear('csl', (A, ev) => {
  const w = _skWho(A, ev), v = /^(\d{1,4})-(\d{1,4})$/.exec(String(ev.v || '')), uid = String(ev.i || ''), a = v && +v[1], b = v && +v[2]; if (!v || a >= SKY_N || b >= SKY_N || a === b || !/^[a-z0-9]{1,14}$/.test(uid)) return;
  const k = w + '|' + uid; let q = _sk.live.get(k); if (!q) { if (_sk.live.size > 12) _sk.live.delete(_sk.live.keys().next().value); q = { uid, e: [], by: _skBy(A), fid: 'w' + w, c: 0 }; _sk.live.set(k, q); }
  q.c = Math.max(0, Math.min(7, Number(ev.n) || 0)); q.e = q.e.filter(e => !(e[0] === a && e[1] === b || e[0] === b && e[1] === a)); if (Number(ev.tt) === 1 && q.e.length < SKY_EDGES) q.e.push([a, b]); if (!q.e.length) _sk.live.delete(k); if (_sk.ui) wdSound([[988, 0.25, 'sine', 0.007]]); _skSync();
});
adHear('csn', (A, ev) => { const k = _skWho(A, ev) + '|' + String(ev.i || ''), q = _sk.live.get(k); if (Number(ev.tt) === 0) { _sk.live.delete(k); _skSync(); return; } if (q) { q.c = Math.max(0, Math.min(7, Number(ev.n) || 0)); if (_sk.ui) _skSay(`${_skBy(A)} has put a new constellation up there. Its name is on its way.`); else gpNote(`${_skBy(A)} drew a constellation. Look up tonight: it is there to stay.`); _skSync(); } });
adHear('gz', (A, ev) => { const w = _skWho(A, ev); if (ev.i === 'x') _sk.rings.delete(w); else _sk.rings.set(w, { az: Number(ev.n) || 0, alt: Math.min(90, Number(ev.tt) || 0), at: performance.now(), by: _skBy(A) }); });

/* ---------- looking up ---------- */
const _skEl = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
function _skBtn(ic, words, run, o) { const b = _skEl('button', 'sky-b' + (o && o.main ? ' is-main' : '') + (o && o.on ? ' is-on' : '')); b.type = 'button'; if (ic) b.appendChild(iconEl(ic)); b.appendChild(_skEl('span', '', words)); if (o && o.on != null) b.setAttribute('aria-pressed', o.on ? 'true' : 'false'); if (o && o.off) b.disabled = true; b.onclick = (ev) => { ev.stopPropagation(); run(); }; return b; }
function _skSay(t, ms) { if (!_sk.ui) return; const p = _sk.ui.querySelector('.sky-say'); p.textContent = t || ''; p.classList.toggle('is-on', !!t); clearTimeout(_sk.sayT); if (t && ms !== 0) _sk.sayT = setTimeout(() => p.classList.remove('is-on'), ms || 6500); }
/** Tip the picture up. True when it did. */
function gardenSkyOpen(mode, o) {
  o = o || {}; const K = _skV(), box = _wdBox(); if (!K || !K.gaze || !box) return false; if (_sk.ui) { if (_sk.mode !== mode) { _sk.mode = mode; K.gaze({ mode, at: o.at, az: o.az, alt: o.alt }); _skBar(); } return true; }
  let az = o.az, alt = o.alt; const night = _skNight(); _sk.night = night; if (az == null) { az = 0; if (mode === 'scope') { const F = _skNext(K); if (F) { const p = K.dirOf && F; az = Math.atan2(p.x, -p.z) * 180 / Math.PI + 4; alt = Math.max(12, Math.asin(p.y) * 180 / Math.PI - 3); } } else if (!night) { az = K.sun.dir.x > 0 ? 215 : 145; alt = mode === 'lie' ? 58 : 24; } }
  const g = K.gaze({ mode, az, alt, fov: o.fov, at: o.at || null, then: () => { if (_sk.ui) gardenSkyClose(true); } }); if (!g) return false; try { gardenBubbleClose(); wdTalkClose(true); } catch (e) { /* none open */ }
  _skSeen.clear(); const el = _sk.ui = _skEl('div', 'sky-ui is-' + mode + (night ? ' is-night' : '')); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', night ? 'The night sky' : 'The sky'); _sk.mode = mode; _sk.view = ''; _sk.cur = o.cur || null; _sk.dwell = null;
  const pad = _skEl('div', 'sky-pad'); el.append(pad, _skEl('div', 'sky-glass'), _skEl('div', 'sky-names'), _skEl('p', 'sky-say'), _skEl('div', 'sky-card'), _skEl('div', 'sky-bar')); el.querySelector('.sky-say').setAttribute('aria-live', 'polite'); el.querySelector('.sky-card').hidden = true; box.appendChild(el); box.classList.add('has-sky'); _skHands(pad); _skBar(); _skSync(); _sk.raf = requestAnimationFrame(_skFrame);
  if (night) { if (!_gdG().seen['sky.hint'] && mode !== 'scope') { _gdG().seen['sky.hint'] = _gdToday(); _gdSave(); _skSay('Drag to look around. Press “Draw”, then one star after another, and it will stay up there.', 11000); } else if (mode === 'scope') _skSay('Drag to turn it, scroll to look closer. The list says what is up tonight.', 8000); } else _skSay(mode === 'lie' ? 'The clouds go over. Come back at night for the stars.' : mode === 'scope' ? 'Too light for stars. The far hills are very clear, though.' : '', 5000);
  try { if (typeof gartActLooking === 'function') gartActLooking(mode); } catch (e) { /* only a tale */ } return true;
}
function gardenSkyClose(now) {
  const el = _sk.ui; if (!el) return; _skDrop(); if (typeof _wdk !== 'undefined' && _wdk.el && _wdk.el.classList.contains('is-3d')) _skClose0(); _sk.ui = null; cancelAnimationFrame(_sk.raf); window.removeEventListener('keydown', _sk.keys, true); window.removeEventListener('keyup', _sk.keysUp, true); if (el.parentNode) el.parentNode.classList.remove('has-sky'); el.remove(); _sk.fast = false; const K = window.Vale3D && Vale3D.sky; if (K) { K.fast = 0; K.turn = false; if (K.gazing) K.endGaze(!!now); } if (_sk.sent) { _sk.sent = ''; adLive('gz', { i: 'x' }); }
  const c = _sk.cur; _sk.cur = null; if (c && typeof _ga !== 'undefined' && _ga.cur === c && !_sk.stopping) { try { gartActStop(); } catch (e) { /* up already */ } }
}
function gardenSkyOn() { return !!_sk.ui; }
if (typeof gardenHudOwnsKey === 'function') { const own0 = gardenHudOwnsKey; gardenHudOwnsKey = function () { return _sk.ui ? true : own0.apply(this, arguments); }; }   // eslint-disable-line no-func-assign   (the walking keys turn your head while you look up)

/* ---------- hands: drag to turn, wheel or two fingers to come closer, press a star ---------- */
function _skHands(pad) {
  const P = new Map(); let moved = 0, two = 0, down = null; const at = (ev) => { const b = pad.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); try { pad.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ } P.set(ev.pointerId, at(ev)); if (P.size === 1) { moved = 0; down = at(ev); } two = 0; });
  pad.addEventListener('pointermove', (ev) => { const K = _skV(); if (!K) return; const q = at(ev), was = P.get(ev.pointerId); if (!was) { _sk.ptr = q; return; } _sk.ptr = q; P.set(ev.pointerId, q); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (two) K.zoom(Math.max(.8, Math.min(1.25, two / Math.max(20, d)))); two = d; moved = 99; return; } moved += Math.hypot(q[0] - was[0], q[1] - was[1]); if (moved > 7) { if (!_sk.dragging) K.drag(q[0] - down[0], q[1] - down[1]); else K.drag(q[0] - was[0], q[1] - was[1]); _sk.dragging = true; pad.classList.add('is-drag'); } });
  const up = (ev) => { ev.stopPropagation(); if (!P.has(ev.pointerId)) return; P.delete(ev.pointerId); if (P.size) return; pad.classList.remove('is-drag'); const drag = _sk.dragging; _sk.dragging = false; if (!drag && moved <= 7 && ev.type === 'pointerup') _skPress(at(ev), ev.pointerType === 'touch' ? 34 : 24); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('pointerleave', () => { _sk.ptr = null; });
  pad.addEventListener('wheel', (ev) => { ev.preventDefault(); ev.stopPropagation(); const K = _skV(); if (K) K.zoom(Math.exp(Math.max(-60, Math.min(60, ev.deltaY)) * .0022)); }, { passive: false }); for (const t of ['click', 'dblclick', 'contextmenu']) pad.addEventListener(t, (ev) => { ev.preventDefault(); ev.stopPropagation(); });
  const held = _sk.held = new Set(), stopKey = (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); }, K = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
  _sk.keys = (ev) => { if (!_sk.ui || ev.ctrlKey || ev.metaKey || ev.altKey) return; const t = ev.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); if (typing) { if (ev.key === 'Escape') { stopKey(ev); _skCard(null); if (_sk.draw && _sk.draw.naming) { _sk.draw.naming = false; _skBar(); } } else ev.stopPropagation(); return; }
    if (typeof _wdk !== 'undefined' && _wdk.el && ev.key === 'Escape') return; if (K[ev.key]) { held.add(ev.key); stopKey(ev); return; }
    if (ev.key === 'Escape') { stopKey(ev); if (!_sk.ui.querySelector('.sky-card').hidden) _skCard(null); else if (_sk.draw) { _skDrop(); _skBar(); } else gardenSkyClose(); return; }
    if (ev.key === '+' || ev.key === '=' || ev.key === '-') { stopKey(ev); const S = _skV(); if (S) S.zoom(ev.key === '-' ? 1.18 : 1 / 1.18); return; }
    if (_sk.draw && (ev.key === 'z' || ev.key === 'Z' || ev.key === 'Backspace')) { stopKey(ev); _skUndo(); return; }
    if (_GW_KEYMAP[ev.key]) { stopKey(ev); if (!_sk.draw && !(typeof _wdk !== 'undefined' && _wdk.el)) gardenSkyClose(); return; }
    if (t && t.tagName === 'BUTTON' && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Tab')) return; if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { stopKey(ev); if (!ev.repeat && !_sk.draw) gardenSkyClose(); } };
  _sk.keysUp = (ev) => { held.delete(ev.key); }; window.addEventListener('keydown', _sk.keys, true); window.addEventListener('keyup', _sk.keysUp, true);   // (on the window: before the walking keys hear them)
}
function _skPress(p, r) {
  const K = _skV(); if (!K) return; const P = _sk.view === 'patterns' && _wdk.el && _wdk.cur;
  if (P && !_wdk.told) { const s = gardenSkyPattern(P.id), px = {}; let best = -1, bd = r * 1.7; s.forEach((id, i) => { K.screen(K.starDir(id), px); const d = Math.hypot(px.x - p[0], px.y - p[1]); if (px.on && d < bd) { bd = d; best = i; } }); if (best >= 0) _wdSkyStar(best); return; }
  if (_sk.draw && !_sk.draw.naming) { const i = K.star(p[0], p[1], r); if (i < 0) { if (_sk.draw.from >= 0) { _sk.draw.from = -1; K.pen(null); } return; } _skStar(i); return; }
  if (_sk.mode === 'scope') return; const q = _skNearest(p, 34); if (q) _skAbout(q);
}
/* ---------- drawing ---------- */
function _skDraw(row) { const K = _skV(); if (!K || !_sk.ui) return; if (_wdk.el) _skClose0(); if (!row && gardenSkyMine().length >= SKY_MINE) { _skSay(`That is ${SKY_MINE} of your own up there. Take one down to make room.`); return; } _sk.draw = { uid: row ? row.uid : (Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0')).slice(-10), e: row ? row.e.slice() : [], c: row ? row.ci : gardenSkyMine().length % SKY_TINTS.length, from: -1, name: row ? row.name : '', day: row ? row.day : null, undo: [], born: 0 }; _sk.view = 'draw'; _skCard(null); if (_sk.mode === 'scope') { _sk.mode = 'stand'; } K.penCol = SKY_TINTS[_sk.draw.c][1]; _skSay('Press a star, then the next one. Press the same star again to lift your hand.', 9000); _skBar(); _skSync(); }
function _skDrop() { const D = _sk.draw; if (!D) return; _sk.draw = null; _sk.view = ''; const K = _skV(); if (K) K.pen(null); if (D.told) adLive('csn', { i: D.uid, tt: 0 }); _skCard(null); _skSync(); }
function _skStar(i) {
  const D = _sk.draw, K = _skV(); if (!D || !K) return; if (D.from < 0) { D.from = i; wdSound([[660, 0.3, 'sine', 0.012]]); return; } if (D.from === i) { D.from = -1; K.pen(null); return; }
  const a = D.from, j = D.e.findIndex(e => e[0] === a && e[1] === i || e[0] === i && e[1] === a); if (j >= 0) { D.from = i; return; }
  if (D.e.length >= SKY_EDGES) { _skSay(`${SKY_EDGES} lines is as many as one constellation can hold. Give it its name.`); return; }
  D.e.push([a, i]); D.undo.push(a); D.from = i; D.born = Vale3D.U.uTime.value; D.newest = a + '-' + i; D.told = true; wdSound([[[523, 587, 659, 784, 880, 988, 1047, 1175][(D.e.length - 1) % 8], 0.55, 'sine', 0.018], [[523, 587, 659, 784, 880, 988, 1047, 1175][(D.e.length - 1) % 8] * 2, 0.5, 'sine', 0.006, 0.05]]); adLive('csl', { i: D.uid, v: a + '-' + i, n: D.c, tt: 1 }); _skSync(); _skBar();
}
function _skUndo() { const D = _sk.draw; if (!D) return; if (!D.e.length) { D.from = -1; const K = _skV(); if (K) K.pen(null); return; } const e = D.e.pop(); D.from = D.undo.length ? D.undo.pop() : e[0]; D.born = 0; adLive('csl', { i: D.uid, v: e[0] + '-' + e[1], n: D.c, tt: 2 }); wdSound([[392, 0.25, 'sine', 0.012]]); _skSync(); _skBar(); }
function _skNameIt() {
  const D = _sk.draw, K = _skV(); if (!D || !D.e.length) return; _skSay(''); D.naming = true; D.from = -1; if (K) K.pen(null);
  _skCard((c) => {
    c.appendChild(_skEl('h3', '', D.name ? 'Change it' : 'What is it called?')); const f = _skEl('form', 'sky-form'), i = _skEl('input', 'sky-in'); i.type = 'text'; i.maxLength = SKY_NAME; i.value = D.name; i.placeholder = 'The ...'; i.setAttribute('aria-label', 'Its name'); i.autocomplete = 'off'; f.appendChild(i);
    const t = _skEl('div', 'sky-tints'); SKY_TINTS.forEach(([n, h], k) => { const b = _skEl('button', 'sky-tint' + (k === D.c ? ' is-on' : '')); b.type = 'button'; b.style.setProperty('--c', h); b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', k === D.c ? 'true' : 'false'); b.onclick = () => { D.c = k; if (K) K.penCol = h; for (const q of t.children) { const on = q === b; q.classList.toggle('is-on', on); q.setAttribute('aria-pressed', on ? 'true' : 'false'); } _skSync(); }; t.appendChild(b); }); f.appendChild(t);
    const g = _skEl('div', 'sky-go'); g.append(_skBtn('pencil', 'Draw more', () => { D.naming = false; _skCard(null); _skBar(); })); const ok = _skBtn('check', 'Leave it up there', () => f.requestSubmit(), { main: true }); g.appendChild(ok); f.appendChild(g); f.onsubmit = (ev) => { ev.preventDefault(); const nm = _skName(i.value); if (!nm) { i.focus(); i.placeholder = 'It needs a name'; return; } _skKeep(nm); }; c.appendChild(f); setTimeout(() => i.focus({ preventScroll: true }), 30);
  }); _skBar();
}
function _skKeep(name) {
  const D = _sk.draw; if (!D) return; const fresh = D.day == null, day = fresh ? gtgDayNum(_gdToday()) : D.day; _wdSet('cs.' + D.uid, [name, D.c, day, gardenSkyPack(D.e)]); adLive('csn', { i: D.uid, n: D.c, tt: 1 }); D.told = false; _sk.draw = null; _sk.view = ''; _skCard(null); _skSync(); _skBar(); _skTell(); gtgPublishSoon(); wdSound([[523, 1.1, 'sine', 0.016], [659, 1.1, 'sine', 0.014, 0.12], [784, 1.2, 'sine', 0.012, 0.24], [1047, 1.6, 'sine', 0.012, 0.38]]);
  const first = fresh && !adHas('sk-thread'); const paid = fresh && gardenShoreGive('sk.draw.' + day, { c: first ? 40 : 12, x: first ? 10 : 4 }); if (first) adKeep('sk-thread'); if (fresh && typeof _gdEmit === 'function') _gdEmit('wonder', { what: 'star' });
  _skSay(`${name} is up there now, every night, for good.${paid ? ` ${first ? 40 : 12} coins${first ? ', and a thread of starlight for your Field Journal' : ''}.` : ''}${_skFriendsN() ? ' Your friends will see it too.' : ''}`, 8000);
}
function _skFriendsN() { try { return _gscFriendList().length; } catch (e) { return 0; } }
/* ---------- the strip at the foot ---------- */
function _skBar() {
  const el = _sk.ui; if (!el) return; const bar = el.querySelector('.sky-bar'), D = _sk.draw, night = _sk.night, K = _skV(); bar.textContent = ''; bar.hidden = !!(typeof _wdk !== 'undefined' && _wdk.el) || !!(D && D.naming); el.className = 'sky-ui is-' + _sk.mode + (night ? ' is-night' : '') + (D ? ' is-draw' : '');
  if (D) { bar.append(_skBtn('undo-2', 'Undo', _skUndo, { off: !D.e.length && D.from < 0 }), _skBtn('x', 'Stop', () => { _skDrop(); _skBar(); }), _skBtn('check', 'Finish and name it', _skNameIt, { main: true, off: !D.e.length })); return; }
  if (night && _sk.mode !== 'scope') { bar.append(_skBtn('pencil', 'Draw', () => _skDraw(), { main: true }), _skBtn('star', 'Patterns', gardenSkyPatterns), _skBtn('book-open', 'All of them', _skListCard)); if (_skFriendsN()) bar.append(_skBtn('users', 'Friends’', () => _skShowSet(!_skShow()), { on: _skShow() })); }
  if (night && _sk.mode === 'scope') bar.append(_skBtn('book-open', 'What to look for', _skAtlas, { main: true }), _skBtn('plus', 'Closer', () => K && K.zoom(.62)), _skBtn('minus', 'Wider', () => K && K.zoom(1.6)));
  if (night) bar.append(_skBtn('rotate-cw', 'Let the night turn', () => { _sk.fast = !_sk.fast; _skBar(); }, { on: _sk.fast })); if (night && _sk.mode !== 'scope' && K && K.moon.up > .5) bar.append(_skBtn('moon', 'The moon', () => K.swing(K.moon.dir, 34)));
  bar.append(_skBtn('arrow-left', _sk.mode === 'lie' ? 'Get up' : _sk.mode === 'scope' ? 'Step back' : 'Look down', () => gardenSkyClose()));
}
function _skCard(fill) { const c = _sk.ui && _sk.ui.querySelector('.sky-card'); if (!c) return; c.textContent = ''; c.hidden = !fill; if (fill) { if (_sk.mode === 'scope') _skSay(''); fill(c); } }
const _skX = (c) => { const b = _skEl('button', 'sky-x'); b.type = 'button'; b.setAttribute('aria-label', 'Close'); b.appendChild(iconEl('x')); b.onclick = () => _skCard(null); c.appendChild(b); };
function _skMid(r) { const K = _skV(), o = K.starDir(r.e[0][0]).multiplyScalar(0); for (const e of r.e) for (const i of e) o.add(K.starDir(i)); return o.normalize(); }
function _skAbout(r) {
  _skCard((c) => { _skX(c); const h = _skEl('h3', '', r.name || 'A new one'); h.style.color = r.c; c.appendChild(h); if (r.pattern) { const w = WD_STARS.find(q => q.id === r.uid); c.appendChild(_skEl('p', '', w ? w.tale : '')); return; } c.appendChild(_skEl('p', '', r.mine ? 'You drew this one.' : r.drawing ? `${r.by} is drawing it now.` : `${r.by} drew this one.`));
    if (r.mine) { const g = _skEl('div', 'sky-go'); g.append(_skBtn('trash-2', 'Take it down', () => { const was = _wdG()['cs.' + r.uid]; _wdSet('cs.' + r.uid, 0); _skTell(); gtgPublishSoon(); _skCard(null); _skSync(); try { gardenToast(`${r.name} is taken down.`, { icon: 'star', timeout: 9000, action: { label: 'Put it back', run: () => { _wdSet('cs.' + r.uid, was); _skTell(); gtgPublishSoon(); _skSync(); } } }); } catch (e) { /* gone */ } }), _skBtn('pencil', 'Change it', () => { _skDraw(r); }, { main: true })); c.appendChild(g); } });
}
function _skListCard() {
  _skCard((c) => { _skX(c); c.appendChild(_skEl('h3', '', 'Up there now')); const L = _sk.list.filter(r => r.name), ul = _skEl('div', 'sky-list'), K = _skV(); if (!L.length) c.appendChild(_skEl('p', '', 'No constellations yet. Press “Draw” and make the first.')); for (const r of L.slice().sort((a, b) => (b.mine - a.mine) || (a.pattern ? 1 : 0) - (b.pattern ? 1 : 0))) { const m = _skMid(r), up = m.y > .05, b = _skEl('button', 'sky-row'); b.type = 'button'; const d = _skEl('i'); d.style.background = r.c; b.append(d, _skEl('b', '', r.name), _skEl('span', '', (r.mine ? 'yours' : r.pattern ? 'a pattern you know' : r.by) + (up ? '' : ', below the hills just now'))); b.disabled = !up; b.onclick = () => { if (K) K.swing(m); _skAbout(r); }; ul.appendChild(b); } c.appendChild(ul); });
}
/* ---------- the star atlas ---------- */
const _skFound = (id) => !!_wdGet('sa.' + id.replace(':', '.'));
function _skWhere(id) { const K = _skV(); if (!K) return null; if (id.startsWith('moon:')) return K.moon.up > .6 && K.moon.k > .06 ? K.moonSpot(id.slice(5)) : null; const r = K.finds().find(q => q.id === id); return r && r.dir.y > .07 ? r.dir : null; }
function _skNext() { for (const f of SKY_ALL_FINDS) if (!_skFound(f.id)) { const d = _skWhere(f.id); if (d) return d; } const K = _skV(); return K && K.moon.up > .6 ? K.moon.dir : null; }
function _skAtlas() {
  _skCard((c) => { _skX(c); const n = SKY_ALL_FINDS.filter(f => _skFound(f.id)).length; c.appendChild(_skEl('h3', '', `The star atlas, ${n} of ${SKY_ALL_FINDS.length}`)); const ul = _skEl('div', 'sky-list'); let page = ''; for (const f of SKY_ALL_FINDS) { if (f.page !== page) { page = f.page; ul.appendChild(_skEl('h4', '', page)); } const got = _skFound(f.id), d = _skWhere(f.id), b = _skEl('button', 'sky-row' + (got ? ' is-got' : '')); b.type = 'button'; const i = _skEl('i'); i.style.background = got ? f.c : 'transparent'; b.append(i, _skEl('b', '', got ? f.name : f.page === 'The wanderers' ? f.name : f.hint || 'Something ' + _skHint(f.id)), _skEl('span', '', d ? (got ? 'found, up now' : 'up now: show me') : f.id.startsWith('moon:') ? 'when the moon is up' : _skWhen(f.id))); b.disabled = !d; b.onclick = () => { const K = _skV(), e = _skWhere(f.id); if (!K || !e) return; _skCard(null); K.swing(e, Math.max(7, 0)); _skSay(got ? `${f.name}. ${_skText(f.id)}` : 'It is near the middle. Look closer, and hold it still.', 9000); }; ul.appendChild(b); } c.appendChild(ul); });
}
const _skText = (id) => SKY_WORDS[id] || (SKY_DEEP.find(r => r[0] === id) || [])[8] || '', _skHint = (id) => { if (id.startsWith('moon:')) return 'on the moon'; const r = SKY_DEEP.find(q => q[0] === id); return r ? ['sparkling', 'round and crowded', 'glowing', 'like a small ring', 'turning, very far off', 'that is really two', 'very dark'][r[2]] : ''; };
function _skWhen(id) { const K = _skV(), r = SKY_DEEP.find(q => q[0] === id); if (!K) return ''; if (!r) return 'not up at this hour'; const lst = ((r[3] / 15 - 10 + 24) % 24), n = ((lst - 12 - (K.clock.south ? 12 : 0) + 48) % 24) / 24 * 365.24, mo = Math.round(((n + 80) % 365.24) / 30.44) % 12; return 'best in ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo]; }
function _skFind(id) {
  const f = SKY_ALL_FINDS.find(q => q.id === id); if (!f || _skFound(id)) return; _wdSet('sa.' + id.replace(':', '.'), _wdToday()); gardenShoreGive('sk.at.' + id.replace(':', '-'), { c: 15, x: 5 }); wdSound([[784, 0.8, 'sine', 0.016], [1175, 1, 'sine', 0.012, 0.12], [1568, 1.2, 'sine', 0.008, 0.26]]); const n = SKY_ALL_FINDS.filter(q => _skFound(q.id)).length, page = SKY_ALL_FINDS.filter(q => q.page === f.page), whole = page.every(q => _skFound(q.id)); if (typeof _gdEmit === 'function') _gdEmit('wonder', { what: 'star' });
  if (whole) gardenShoreGive('sk.page.' + SKY_ALL_FINDS.findIndex(q => q.page === f.page), { c: 60, x: 15 }); if (n === SKY_ALL_FINDS.length) adKeep('sk-atlas');
  _skSay(''); _skCard((c) => { _skX(c); const h = _skEl('h3', '', f.name); h.style.color = f.c; c.append(h, _skEl('p', '', _skText(id)), _skEl('small', '', `In your star atlas: ${n} of ${SKY_ALL_FINDS.length}. 15 coins.${whole ? ` That is all of “${f.page}”: 60 more.` : ''}`)); });
}
/* ---------- each frame while you look ---------- */
function _skNearest(p, r) { const K = _skV(), a = {}, b = {}; let best = null, bd = r; for (const q of _sk.list) for (const e of q.e) { K.screen(K.starDir(e[0]), a); K.screen(K.starDir(e[1]), b); if (a.mid < .1 || b.mid < .1) continue; const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p[0] - a.x) * dx + (p[1] - a.y) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a.x + dx * t - p[0], a.y + dy * t - p[1]); if (d < bd) { bd = d; best = q; } } return best; }
function _skFrame(now) {
  if (!_sk.ui) return; _sk.raf = requestAnimationFrame(_skFrame); const K = _skV(); if (!K || !K.gazing) { if (!K) gardenSkyClose(true); return; } const dt = Math.min(.1, (now - (_sk.last || now)) / 1000); _sk.last = now; const g = K.gazing, open = g.k > .75 && !g.out; _sk.ui.classList.toggle('is-open', open);
  for (const k of _sk.held) K.drag(k === 'ArrowLeft' ? 620 * dt : k === 'ArrowRight' ? -620 * dt : 0, k === 'ArrowUp' ? 620 * dt : k === 'ArrowDown' ? -620 * dt : 0);
  K.turn = _sk.fast; if (_sk.fast) K.fast = Math.min(11.9, K.fast + dt * .5); else if (K.fast) K.fast = K.fast < .004 ? 0 : K.fast * Math.exp(-dt * 2.6);
  // the line in your hand, and the ring round the star it would go to
  const D = _sk.draw, M = [], P = _sk.view === 'patterns' && _wdk.el && _wdk.cur; let hot = -1; if (D && !D.naming && _sk.ptr && !_sk.dragging) hot = K.star(_sk.ptr[0], _sk.ptr[1], 26);
  if (D && !D.naming) { if (D.from >= 0) { M.push({ s: D.from, c: SKY_TINTS[D.c][1], r: 13, k: 1, pulse: 1 }); K.pen(D.from, hot >= 0 && hot !== D.from ? hot : _sk.ptr && !_sk.dragging ? K.dirAt(_sk.ptr[0], _sk.ptr[1]).applyMatrix3(Vale3D.U.uSkyT.value) : null); } if (hot >= 0) M.push({ s: hot, c: '#ffffff', r: 11, k: .8 }); if (hot !== _sk.hover) { _sk.hover = hot; _sk.ui.querySelector('.sky-pad').classList.toggle('is-hot', hot >= 0); } }
  if (P && !_wdk.told) gardenSkyPattern(P.id).forEach((s, i) => M.push({ s, c: _wdk.from === i ? '#ffe9a8' : '#cfdcff', r: _wdk.from === i ? 14 : 11, k: _wdk.from === i ? 1.1 : .55, pulse: 1 })); for (const [w, r] of _sk.rings) { if (now - r.at > 15000) { _sk.rings.delete(w); continue; } if (Vale3D.THREE) M.push({ d: K.dirOf(r.az * Math.PI / 180, r.alt * Math.PI / 180, new Vale3D.THREE.Vector3()), c: '#9fe8ff', r: 26, k: .55, pulse: 1 }); } K.setMarks(M);
  _skLabels(K, open); if (now - _sk.at > 600) { _sk.at = now; _skGaze(g); }
  // a telescope held still on something: that is how it is found
  if (_sk.mode === 'scope' && open) { const id = K.centred(); if (id && id === (_sk.dwell && _sk.dwell.id) && !_sk.dragging) { if (now - _sk.dwell.t > 1100 && !_sk.dwell.done) { _sk.dwell.done = true; if (!_skFound(id)) _skFind(id); else { _skCard(null); _skSay((SKY_ALL_FINDS.find(f => f.id === id) || {}).name + '. ' + _skText(id), 6000); } } } else if (!id || !_sk.dwell || id !== _sk.dwell.id) _sk.dwell = id ? { id, t: now } : null; }
}
/** The names, at most ten, hung under what they belong to. */
/* Which stars of a drawing are really to be seen is asked one star at a time, a few in every picture; a name goes when most of its stars are behind a house, a tree or a hill, or when it would itself be written on one. */
const _skSeen = new Map();
function _skAsk(K, r) { let o = _skSeen.get(r.uid); const st = [...new Set(r.e.flat())], sig = st.join(); if (!o || o.sig !== sig) _skSeen.set(r.uid, o = { sig, st, hid: new Array(st.length).fill(null), i: 0, k: 0, at: -1, own: false }); return o; }
function _skLabels(K, open) {
  const box = _sk.ui.querySelector('.sky-names'), L = [], a = {}, now = performance.now(), dt = Math.min(.1, (now - (_sk.lbT || now)) / 1000); _sk.lbT = now;
  if (open && _sk.mode !== 'scope' && _sk.night && Vale3D.U.uSkStar.value > .15) for (const r of _sk.list) {
    if (_sk.draw && r.uid === _sk.draw.uid || !r.name && !r.by) continue; const o = _skAsk(K, r); let mid = 0, seen = 0, ask = 0, low = -1, ly = -1e9, back = false;
    for (let j = 0; j < o.st.length; j++) { K.screen(K.starDir(o.st[j]), a); if (a.mid < .15) { back = true; break; } mid = Math.max(mid, a.on ? a.mid : 0); if (o.hid[j] == null) ask++; else if (!o.hid[j]) { seen++; if (a.on && a.y > ly) { ly = a.y; low = j; } } }
    if (back || !(mid > 0)) { o.k = 0; o.at = -1; continue; } L.push({ r, o, mid, ask, good: !ask && seen * 2 >= o.st.length, low });
  }
  L.sort((p, q) => q.mid - p.mid); L.length = Math.min(10, L.length);
  if (K.hidden && L.length) for (let n = 0; n < 3; n++) { const q = L[_sk.lbN = ((_sk.lbN || 0) + 1) % L.length], o = q.o; if (o.i >= o.st.length) { o.i = 0; if (o.at >= 0) { K.screen(K.starDir(o.st[o.at]), a); o.own = K.hidden(K.dirAt(a.x, a.y + 34)); continue; } } o.hid[o.i] = K.hidden(K.starDir(o.st[o.i])); o.i++; } else if (!K.hidden) for (const q of L) q.o.hid.fill(false);
  while (box.children.length < L.length) { const s = _skEl('span', 'sky-name'); s.append(_skEl('b'), _skEl('small')); box.appendChild(s); }
  [...box.children].forEach((s, i) => { const q = L[i]; if (!q) { s.style.opacity = 0; return; } const o = q.o; if (o.k <= 0 && o.at !== q.low) { o.at = q.low; o.own = false; } const show = q.good && !o.own && o.at === q.low && o.at >= 0; o.k = Math.max(0, Math.min(1, o.k + (show ? dt : -dt) * 3)); if (o.at < 0) { s.style.opacity = 0; return; } K.screen(K.starDir(o.st[o.at]), a);
    const by = q.r.mine || q.r.pattern ? '' : 'by ' + q.r.by; if (s.firstChild.textContent !== (q.r.name || '...')) s.firstChild.textContent = q.r.name || '...'; if (s.lastChild.textContent !== by) s.lastChild.textContent = by; s.style.color = q.r.c; s.style.opacity = (Math.max(.25, Math.min(1, (q.mid - .72) / .22)) * o.k).toFixed(2); s.style.transform = `translate(${a.x.toFixed(1)}px, ${(a.y + 16).toFixed(1)}px) translateX(-50%)`; });
}
function _skGaze(g) { if (!_sk.night || g.k < .9) return; const n = Math.round(((g.az * 180 / Math.PI) % 360 + 360) % 360) % 360, tt = Math.max(0, Math.round(g.alt * 180 / Math.PI)), s = n + '|' + tt; if (s === _sk.sent && performance.now() - (_sk.sentAt || 0) < 9000) return; _sk.sent = s; _sk.sentAt = performance.now(); adLive('gz', { i: 'g', n, tt }); }

/* ---------- the twelve patterns, joined in the sky itself ---------- */
const _skLook0 = gardenWonderLookUp, _skClose0 = () => { _skWdClose0(); if (_sk.view === 'patterns') _sk.view = ''; if (_sk.ui) { _skBar(); _skSync(); } }, _skWdClose0 = _wdSkyClose, _skWdDraw0 = _wdSkyDraw, _skWdPick0 = _wdSkyPick;
function gardenSkyPatterns() { if (!_sk.ui || _wdk.el) return; _skCard(null); _skDrop(); _sk.view = 'patterns'; _skLook0(); if (!_wdk.el) { _sk.view = ''; return; } _wdk.el.classList.add('is-3d'); _skBar(); _skSync(); if (_wdk.cur) _skTo(_wdk.cur); }
function _skTo(r) { const K = _skV(); if (!K) return; const s = gardenSkyPattern(r.id), o = K.starDir(s[0]).multiplyScalar(0); for (const i of s) o.add(K.starDir(i)); K.swing(o.normalize(), 38); }
_wdSkyDraw = function () { const out = _skWdDraw0.apply(this, arguments); if (_wdk.el && _wdk.el.classList.contains('is-3d')) { const b = _wdk.el.querySelector('.wd-sky-go .btn:last-child'); if (b) b.textContent = 'Back to the whole sky'; _skSync(); } return out; };   // eslint-disable-line no-func-assign
_wdSkyPick = function (r) { const out = _skWdPick0.apply(this, arguments); if (_wdk.el && _wdk.el.classList.contains('is-3d')) _skTo(r); return out; };   // eslint-disable-line no-func-assign
_wdSkyClose = function () { if (_wdk.el && _wdk.el.classList.contains('is-3d')) { _skClose0(); return; } return _skWdClose0.apply(this, arguments); };   // eslint-disable-line no-func-assign
/** The rug, the toast: in 3D the sky itself opens (the painted garden keeps its drawing). */
gardenWonderLookUp = function () { if (_sk.ui) { gardenSkyPatterns(); return; } if (_skV()) { if (_ga.cur && _ga.cur.doing && _ga.cur.row.lying) { gardenSkyOpen('lie', { cur: _ga.cur }); return; } if (gardenSkyOpen('lie')) return; } return _skLook0.apply(this, arguments); };   // eslint-disable-line no-func-assign
/** The telescope (by kind) at a spot, or null. */
function _skGlass(s) { const x = s && Number.isFinite(s.x) ? s.x : _gw.px, y = s && Number.isFinite(s.y) ? s.y : _gw.py; try { return gardenAffordThings().find(t => t.kind === 'telescope' && Math.hypot(t.x - x, t.y - y) < 1.6) || null; } catch (e) { return null; } }
/** A telescope at night. t: { x, y } its place. */
function gardenSkyScope(t) { if (!_skV() || !_skNight()) return false; const V = window.Vale3D, x = t && Number.isFinite(t.x) ? t.x : _gw.px, y = t && Number.isFinite(t.y) ? t.y : _gw.py; return gardenSkyOpen('scope', { at: [x, y - .3, (V.top ? V.top(x, y) : 0) + .15], cur: _ga.cur && _ga.cur.doing ? _ga.cur : null }); }

/* ---------- the ways in ---------- */
GARDEN_ACTS.lookup = Object.assign({}, GARDEN_ACTS.look, { verb: 'Look up at the sky', dir: 'n', ms: 500, first: 'Stood still and looked up for a while.', gaze: 'stand', enter: _gaHoldPose({ head: { r: -14, y: -1 } }, 0.6), loop: Object.assign({ ms: 5000 }, _gaHoldPose({ head: { r: -14, y: -1 } }, 0, 'l')) });
{ const sky0 = _gaSky, start0 = _gaStart, stop0 = gartActStop;
  _gaSky = function (cur, on) {   // eslint-disable-line no-func-assign
    if (!_skV()) return sky0.apply(this, arguments); if (!on) { sky0.apply(this, arguments); return; } if (cur.row.nap) return sky0.apply(this, arguments);   // (a nap: eyes shut)
    setTimeout(() => { if (_ga.cur === cur && cur.doing && !_sk.ui) gardenSkyOpen('lie', { cur }); }, _gaMotion() ? 1000 : 60); };
  _gaStart = function (cur) {   // eslint-disable-line no-func-assign
    const out = start0.apply(this, arguments); try { if (cur && _ga.cur === cur && _skV()) { const go = cur.row.gaze ? 'stand' : (cur.id === 'look' || cur.row.play === 'telescope') && _skNight() && _skGlass(cur.spot) ? 'scope' : ''; if (go) setTimeout(() => { if (_ga.cur !== cur || !cur.doing || _sk.ui) return; if (go === 'scope') gardenSkyScope(_skGlass(cur.spot)); else gardenSkyOpen('stand', { cur }); }, _gaMotion() ? 420 : 40); } } catch (e) { console.error('[sky]', e); } return out; };
  gartActStop = function () {   // eslint-disable-line no-func-assign
    const c = _ga.cur, out = stop0.apply(this, arguments); if (_sk.ui && _sk.cur && c === _sk.cur) { _sk.stopping = true; try { gardenSkyClose(); } finally { _sk.stopping = false; } } return out; };
}
/** "Look up" on the moves wheel while you sit, or lie, somewhere already: you stay where you are and the picture tips up. */
{ const run0 = gartActRun; gartActRun = function (id) { if (id === 'lookup' && _skV()) { const c = _ga.cur && _ga.cur.doing && _ga.cur.row.hold ? _ga.cur : null; if (c && gardenSkyOpen(c.row.lying ? 'lie' : 'stand', { cur: c })) return true; } return run0.apply(this, arguments); }; }   // eslint-disable-line no-func-assign
/** Beside a friend who lies looking up: the place next to them. */
function gardenSkyBeside(px, py) {
  const out = []; try { for (const [w, A] of _gll.actors) { if (!A || A.me || !(A.actId === 'lie' || A.actId === 'nap') || !Number.isFinite(A.x)) continue; if (Math.hypot(A.x - px, (A.y - py) * 1.3) > 3) continue; const s = px < A.x ? -1 : 1, x = A.x + s * .8, y = A.y; if (typeof _gwFree === 'function' && !_gwFree(x, y)) continue; out.push({ key: 'beside:' + w, act: 'lie', name: _skBy(A), x: A.x, y: A.y, stand: { x, y }, deg: 90, lift: 0, src: 'beside:' + w, pri: 1.2, words: 'Lie down beside ' + _skBy(A), run: () => gartActRun('lie', { key: 'beside:' + w, act: 'lie', x, y, stand: { x, y }, deg: 90, lift: 0, src: 'beside:' + w, noProp: true }) }); } } catch (e) { /* alone */ } return out;
}
{ const near0 = gartActNearby; gartActNearby = function () { const rows = near0.apply(this, arguments); if (_sk.ui) return rows; try { if (!gartActBusy() && _skV()) { const b = gardenSkyBeside(_gw.px, _gw.py); if (b.length) rows.unshift(...b); } } catch (e) { /* as it was */ } return rows; }; }   // eslint-disable-line no-func-assign
/** When the free camera is already pointing at the stars: a small button to stay there and draw. */
function _skButton() {
  const K = _skV(), box = _wdBox(), want = !!(K && box && !_sk.ui && !K.gazing && _skNight() && !Vale3D.cine && !(typeof _evUp === 'function' && _evUp()) && K.seen && K.top && K.top() > .5 && K.wet < .5); if (!want) { if (_sk.btn) _sk.btn.hidden = true; return; }
  if (!_sk.btn || _sk.btn.parentNode !== box) { if (_sk.btn) _sk.btn.remove(); _sk.btn = _skBtn('star', 'Look at the stars', () => { const V = Vale3D, d = new V.THREE.Vector3(); V.stage.camera.getWorldDirection(d); gardenSkyOpen('stand', { az: Math.atan2(d.x, -d.z) * 180 / Math.PI, alt: Math.max(18, Math.asin(d.y) * 180 / Math.PI) }); }); _sk.btn.classList.add('sky-float'); box.appendChild(_sk.btn); } _sk.btn.hidden = false;
}
