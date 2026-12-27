/* ============================================================
   THE UNDERSTORY, the scene player. Runs a scene from its words (94-garden-zz-story-2scenes-*.js): camera, light, sound cues, poses, one line at
   a time at the reader's pace, things to say and do, holds. One to six people: whoever presses first moves everyone on; choices are shared, the
   laugh and Skip are your own. Outdoors in the 3D world the scene plays where it happens (V.story, src/vale3d/86-story.js); indoors, in the
   painted garden, or where the map has no such place yet, it plays on the little stage of painted flats (94-garden-zz-story-6stage.js).
     usScenePlay(id)      offer it (a heavy scene asks: now, or another day?) and start it for everyone here who may see it
     usSceneBusy()        a scene has the floor on this page
   Nothing runs on a frame unless a scene is open: waits are timers, and the 3D side only follows the camera while it has it.
   Sound: every cue is also sent as the page event 'opendash:story-sound' {name, scene}, for the score; a plain stand-in plays until one answers.
   ============================================================ */
const _usp = { R: null, el: null, lead: null, keys: false, cue: 0 };
const US_INDOOR = Object.freeze({ sea: 1, harbour: 0, cellar: 1, hall: 1, museum: 1, office: 1, postoffice: 1, window: 1, bakery: 1, mist: 1 });
function usSceneBusy() { return !!_usp.R; }

/* ---------- reading the words ---------- */
const _usCompiled = new Map();
function _usCompile(id) {
  if (_usCompiled.has(id)) return _usCompiled.get(id);
  const S = [], ch = [], cond = []; let page = null;
  const push = (o) => { S.push(o); return S.length - 1; };
  for (const raw of US_SCENES[id].words().split('\n')) {
    const l = raw.trim(); if (l[0] !== '"' || !page) page = null; if (!l) continue; let m;
    if (l[0] === '"') { const t = l.slice(1).trim(); if (page) page.lines.push(t); else { page = { t: 'page', lines: [t] }; push(page); } continue; }
    if (l[0] === '~') { push({ t: 'cap', s: l.slice(1).trim() }); continue; }
    if (l[0] === '=') { push({ t: 'title', s: l.slice(1).trim() }); continue; }
    if (l[0] === '@') { const a = l.slice(1).split(/\s+/); if (a[0] === 'page') continue; if (a[0] === 'laugh') { push({ t: 'laugh', secs: Number(a[1]) || 0, dead: a[1] === 'dead' }); continue; } push({ t: 'do', c: a[0], a: a.slice(1) }); continue; }
    if (l[0] === '?') { const w = l.slice(1).trim(); if (w === 'else') { const c = cond.pop(); const j = push({ t: 'jump', to: 0 }); S[c].to = S.length; cond.push(j); } else if (w === 'end') { S[cond.pop()].to = S.length; } else cond.push(push({ t: 'if', w, to: 0 })); continue; }
    if (l[0] === '[') {
      let C = ch[ch.length - 1]; if (!C || C.closed) { const last = S[S.length - 1]; if (last && last.t === 'laugh') { C = { at: S.length - 1, ends: [], opts: last.opts = [] }; } else { const st = { t: 'choice', opts: [] }; C = { at: push(st), ends: [], opts: st.opts }; } ch.push(C); }
      else { const last = C.opts[C.opts.length - 1]; C.ends.push([push({ t: 'jump', to: 0 }), last.more]); }
      const more = l[1] === '+'; C.opts.push({ s: l.slice(more ? 2 : 1).trim(), more, to: S.length }); continue;
    }
    if (l === ']') { const C = ch.pop(); if (C) { C.ends.push([push({ t: 'jump', to: 0 }), C.opts[C.opts.length - 1].more]); for (const [i, more] of C.ends) S[i].to = more ? C.at : S.length; S[C.at].out = S.length; } continue; }
    m = /^(!?)([A-Z][A-Z+]*)(?: \(([^)]*)\))?: (.*)$/.exec(l); if (m) push({ t: 'say', who: m[2].toLowerCase().split('+'), how: m[3] || '', s: m[4], plain: !!m[1] });
    else console.warn('[story] a line nobody can read:', id, l);
  }
  _usCompiled.set(id, S); return S;
}
function _usCond(w, R) {
  switch (w) {
    case 'dark': return usDark(); case 'fewer': return usMine('few') === 1; case 'noll': return usDoor((usGet('tr.noll') || {}).n || 0) >= 1; case 'told': return !!usGet('go.nothim') || usGet('fl.told_perpetua') === 'you';
    case 'spread': return !!(usGet('go.latch') || usGet('go.outlatch')) || usGet('fl.latch') === 'you'; case 'public': return usGet('fl.toast') === 'public';
    case 'end1': case 'end2': case 'end3': case 'end4': return (R.end || (R.end = usGet('end') || usEnding(usGet))) === Number(w[3]);
    default: return false;
  }
}

/* ---------- beginning ---------- */
/** Offer a scene, and start it. o.now: no asking (you have already said yes). */
function usScenePlay(id, o) {
  const s = US_SCENES[id]; if (!s || _usp.R || _usRole() === 'look') return false; if (!usDark() && id !== 'boat') return false;
  if (s.heavy && !(o && o.now)) { _usOffer(s, () => usScenePlay(id, { now: 1 })); return true; }
  if (!usDark()) { _usRunStart(id, 0, { alone: 1 }); return true; }   // (just the garden: the boat is a small thing of your own)
  return usDo({ o: 'scene', k: id, a: 'start' });
}
/** "Now, or another day?" Another day always works, and nobody mentions it. */
function _usOffer(s, yes, joining) {
  const who = _usName(s.ask || s.who[0]);
  usCard({ cls: 'us-offer', name: who, text: 'It\u2019s not a small thing. Now, or another day?', leaf: true, note: joining ? 'Your friends are sitting down for this one.' : '', actions: [{ label: 'Now', primary: true, run: yes }, { label: 'Another day', run: () => { usMineSet('ofd.' + s.id, _usToday()); } }] });
}
/** The host's page keeps where everyone is. A press carries the count it was made at, so two people pressing at once move on once. */
function _usPlayAsk(c, tag, fid) {
  const s = US_SCENES[c.k]; if (!s) return; let L = _usp.lead;
  if (c.o === 'scene' && c.a === 'start') {
    if (L && L.in.size && Date.now() - L.at < 600000) { if (L.id === c.k) _usPlayAsk({ o: 'scene', k: c.k, a: 'join' }, tag, fid); return; }   // clock-ok: how long a scene has stood still
    if (!s.again && _usDone(c.k) && c.k !== 'boat') return; if (!usReady({ now: 1 }).includes(s) && !_usDone(c.k)) { if (!(US_STEPS.find(r => r[0] === c.k) || [0, () => false])[1]()) return; }
    L = _usp.lead = { id: c.k, seq: 0, x: 0, in: new Set([tag]), at: Date.now(), tag };   // clock-ok: how long a scene has stood still
    _usTell({ o: 'scene', k: c.k, n: 0, a: tag, x: 0 }); if (tag === 'host') _usRunStart(c.k, 0, { seq: 0 }); else if (usDark()) _usAskIn(c.k, 0, 0); return;
  }
  if (!L || L.id !== c.k) return; L.at = Date.now();   // clock-ok: how long a scene has stood still
  if (c.o === 'scene' && c.a === 'join') { if (s.most && L.in.size >= s.most && !L.in.has(tag)) { _usReply(fid, { o: 'say', k: 'pass', a: c.k }); return; } L.in.add(tag); _usReplyStep(fid, L); return; }
  if (c.o === 'next') { if (c.n !== L.seq || c.x == null) return; L.seq++; L.x = c.x; _usTell({ o: 'step', k: L.id, n: L.seq, x: L.x }); if (_usp.R && _usp.R.sc.id === L.id && _usp.R.sync) _usRunTo(L.x, L.seq); return; }
  if (c.o === 'leave') {
    const end = c.a === 'end'; if (!L.in.has(tag) && !end) return; L.in.delete(tag); if (end && !L.done) { L.done = 1; _usSceneDone(L.id, false, L.tag); _usTell({ o: 'over', k: L.id }); } else if (!end && !L.in.size && !L.done) { L.done = 1; _usSceneDone(L.id, true, L.tag); _usTell({ o: 'over', k: L.id }); }
    if (!L.in.size) _usp.lead = null;
  }
}
function _usReplyStep(fid, L) { if (fid) _usTell({ o: 'step', k: L.id, n: L.seq, x: L.x }, fid); else { if (!_usp.R) _usRunStart(L.id, L.x, { seq: L.seq }); } }
/** Someone here has begun a scene: you are in it too, unless it is a heavy one, which asks each of you. */
function _usAskIn(id, x, seq) { const s = US_SCENES[id]; if (!s || _usp.R || !usDark()) return; const go = () => usDo({ o: 'scene', k: id, a: 'join' }); if (s.heavy) _usOffer(s, go, true); else go(); void x; void seq; }
function _usPlayIn(c) {
  const R = _usp.R, mine = usMyTag();
  if (c.o === 'scene') { if (c.a === mine) _usRunStart(c.k, 0, { seq: 0 }); else _usAskIn(c.k, c.x || 0, c.n || 0); return; }
  if (c.o === 'step') { if (R && R.sc.id === c.k && R.sync) { if (c.n >= R.seq) _usRunTo(c.x || 0, c.n); } else if (!R && US_SCENES[c.k]) _usRunStart(c.k, c.x || 0, { seq: c.n || 0 }); return; }
  if (c.o === 'over') { if (R && R.sc.id === c.k) R.sync = false; return; }
  if (c.o === 'stage' && typeof _usLowMoved === 'function') _usLowMoved(c);
}
function usScenePassed(id) { const s = US_SCENES[id]; if (s) usCard({ name: _usName(s.ask || s.who[0]), text: '\u201cTwo. And not the one who tiptoes.\u201d', note: 'There is only room for two at this one. What is said will be on the Seed Wall if it is given to you.', actions: [{ label: 'All right', primary: true }] }); }

/* ---------- running ---------- */
function _usBox() { const b = typeof _wdBox === 'function' && _wdBox(); return b && b.isConnected && b.getClientRects().length ? b : document.body; }
function _us3() { try { if (!window.GardenVale3D || !GardenVale3D.on()) return null; const V = window.Vale3D; return V && V.story ? V.story : null; } catch (e) { return null; } }
function _usName(w) { if (!w) return ''; if (w === 'all') return 'Everybody'; const c = _usData().cast[w]; return c ? c.name : w[0].toUpperCase() + w.slice(1); }
function _usNames(l) { const n = l.map(_usName); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]; }
function _usRunStart(id, x, o) {
  if (_usp.R) _usRunClose(); const sc = US_SCENES[id]; if (!sc) return; try { if (typeof wdTalkClose === 'function') wdTalkClose(true); if (typeof gardenPopupClose === 'function' && typeof _gdp !== 'undefined' && _gdp.pop) gardenPopupClose(); } catch (e) { /* none open */ }
  if (typeof _gw !== 'undefined' && _gw.keys) { _gw.keys.clear(); _gw.path = []; }
  const R = _usp.R = { sc, S: _usCompile(id), i: 0, at: -1, seq: (o && o.seq) || 0, sync: !(o && o.alone), did: new Set(), timers: new Set(), cast: new Map(), back: sc.back, place: sc.place, focus: document.activeElement, t0: performance.now() };
  _usPlayUi(R); _usScenery(R); _usKeysOn(); if (typeof gardenMessageClear === 'function') { try { gardenMessageClear(); } catch (e) { /* quiet */ } }
  _usRunTo(x || 0, R.seq);
}
function _usAfter(R, secs, fn) { const T = setTimeout(() => { R.timers.delete(T); if (_usp.R !== R) return; if (R.paused) { R.held = fn; return; } fn(); }, Math.max(0, secs) * 1000); R.timers.add(T); }
function _usQuiet(R) { for (const T of R.timers) clearTimeout(T); R.timers.clear(); R.held = null; R.wait = null; }
/** Go to a step (everyone lands on the same one). What stood between is done without its waiting. */
function _usRunTo(x, seq) { const R = _usp.R; if (!R) return; _usQuiet(R); R.seq = seq; const from = R.S[R.i]; if (x > R.i + 1 && !(from && (from.t === 'choice' || from.t === 'laugh') && R.at === R.i)) for (let i = R.i; i < x && i < R.S.length; i++) {
    const st = R.S[i]; if (st.t === 'jump' && st.to > i) i = st.to - 1; else if (st.t === 'if') { if (!_usCond(st.w, R)) i = st.to - 1; } else if (st.t === 'choice' || st.t === 'laugh' && st.out) i = Math.min(x, st.out) - 1;
    else if (st.t === 'do' && !['wait', 'snd', 'cam', 'credits', 'pairs', 'sit', 'fourminutes'].includes(st.c)) { try { _usCommand(R, st, true); } catch (e) { /* the next one */ } }
  }
  R.i = x; _usGo(); }
function _usGo() {
  const R = _usp.R; if (!R) return;
  for (let guard = 0; guard < 400; guard++) {
    const st = R.S[R.i]; R.at = R.i; if (!st) { _usRunEnd(false); return; }
    if (st.t === 'jump') { R.i = st.to; continue; }
    if (st.t === 'if') { R.i = _usCond(st.w, R) ? R.i + 1 : st.to; continue; }
    if (st.t === 'do') { R.i++; let w = 0; try { w = _usCommand(R, st) || 0; } catch (e) { console.error('[story]', R.sc.id, st, e); } if (w === true) return; if (w > 0) { _usAfter(R, w, _usGo); return; } continue; }
    if (st.t === 'say' && st.plain && usMine('few') === 1) { R.i++; continue; }
    if (st.t === 'title') { _usTitle(R, st.s); R.i++; _usAfter(R, usCalm() ? 3 : 5, _usGo); return; }
    if (st.t === 'laugh') { _usLaugh(R, st); return; }
    if (st.t === 'choice') { _usChoice(R, st); return; }
    _usShow(R, st); R.wait = { to: R.i + 1 }; return;
  }
}
/** The reader has read it. Everyone moves on together. */
function _usOn(to) { const R = _usp.R; if (!R || R.paused) return; if (to == null) { if (!R.wait) return; to = R.wait.to; } R.wait = null; if (R.sync) { const seq = R.seq; usDo({ o: 'next', k: R.sc.id, n: seq, x: to }); if (_usRole() === 'guest') _usAfter(R, 2.5, () => { if (R.seq === seq) { R.sync = false; _usRunTo(to, seq); } }); } else _usRunTo(to, R.seq + 1); }
function _usRunEnd(skipped) {
  const R = _usp.R; if (!R) return; const id = R.sc.id, dark = usDark(), alone = !R.sync && _usRole() === 'own' && !dark; _usRunClose();
  if (id === 'boat') usMineSet('boat', _usToday());
  if (!alone && dark) usDo({ o: 'leave', k: id, a: skipped ? 'skip' : 'end' });
  if (skipped) { usMineSet('sk.' + id, _usToday()); usCard({ cls: 'us-skipped', text: dark ? R.sc.skip : R.sc.skipLight || R.sc.skip, actions: [{ label: 'Thank you', primary: true }] }); } else if (R.sc.heavy) _usKind(id);
}
/** After something heavy, the next thing offered is small, kind and to do with vegetables. */
function _usKind(id) { const m = typeof gardenHere === 'function' ? gardenHere() : null; const t = id === 'nails' ? 'There is a jar of honey in your bag, labelled FOR THE NAILS.' : m && m.thirsty ? 'The beds could do with some water.' : 'Something green has come up in your garden.'; if (id === 'nails' && _usRole() === 'own' && typeof _gdLed === 'function') { try { _gdLed('pl', { i: { honey: 1 }, n: 1, w: 'nails' }); _gdSave(); } catch (e) { /* no honey */ } } setTimeout(() => { try { gardenToast(t, { icon: 'sprout' }); } catch (e) { /* quiet */ } }, 1600); }
function _usRunClose() { const R = _usp.R; if (!R) return; _usQuiet(R); _usp.R = null; const T = _us3(); if (T) { try { T.end(); } catch (e) { console.error('[story 3D]', e); } } if (_usp.el) { const el = _usp.el; _usp.el = null; el.classList.add('is-off'); setTimeout(() => el.remove(), 600); } _usBox().classList.remove('us-on'); if (typeof _gw !== 'undefined' && _gw.cam) _gw.cam.dirty = true; try { const b = _usBox(); if (b.focus) b.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
function usSceneSkip() { if (_usp.R) _usRunEnd(true); }
function usCalm() { return typeof gardenMotionOn === 'function' && !gardenMotionOn(); }

/* ---------- what the @ lines do. Returns seconds to wait, or true when it goes on by itself later. ---------- */
function _usScenery(R) { const T = _us3(), kd = T && T.kind ? T.kind(R.back) : '', p = T && kd !== 'room' && (kd || !US_INDOOR[R.back]) ? usStoryPlace(R.place) : null; R.world = !!(kd === 'room' || p && p.ok); if (R.world) { try { if (!R.begun) { T.begin(R.sc.id); R.begun = true; } if (kd === 'room' ? !T.room(R.back) : kd === 'boat' && !T.afloat(R.back, p)) { R.world = false; T.hide(); } else if (!kd) T.place(p); } catch (e) { console.error('[story 3D]', e); R.world = false; } } else if (T && R.begun) T.hide(); if (_usp.el) { _usp.el.classList.toggle('is-stage', !R.world); if (!R.world) usStageShow(_usp.el.querySelector('.us-stage'), R); else _usp.el.querySelector('.us-stage').textContent = ''; } }
function _usCommand(R, st, quick) {
  const a = st.a, T = R.world ? _us3() : null, num = (v, d) => Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d, secs = quick || usCalm() ? .01 : 0;
  switch (st.c) {
    case 'cast': { const who = a[0], x = num(a[1], 0), y = num(a[2], 0), pose = a[3] || 'idle'; R.cast.set(who, { x, y, pose }); if (T) T.cast(who, x, y, pose); else usStageCast(R, who); return; }
    case 'off': { R.cast.delete(a[0]); if (T) T.off(a[0]); else usStageOff(R, a[0]); return; }
    case 'clear': for (const k of [...R.cast.keys()]) { R.cast.delete(k); if (T) T.off(k); else usStageOff(R, k); } return;
    case 'pose': for (const [k, c] of R.cast) if (a[0] === 'all' || a[0] === k) { c.pose = a[1] || 'idle'; if (T) T.pose(k, c.pose); else usStageCast(R, k); } return;
    case 'go': { const c = R.cast.get(a[0]); if (!c) return; c.x = num(a[1], c.x); c.y = num(a[2], c.y); const d = secs || num(a[3], 4); if (T) T.go(a[0], c.x, c.y, d); else usStageCast(R, a[0], d); return; }
    case 'face': for (const k of a[0] === 'all' ? [...R.cast.keys()] : [a[0]]) if (T) T.face(k, a[1]); else usStageFace(R, k, a[1]); return;
    case 'me': if (T && T.me) T.me(a[0]); if (a[0] === 'lantern') _usp.el.classList.add('has-lantern'); return;
    case 'cam': R.shot = a.slice(); if (T) { const at = a[1] === 'here' || a[1] === 'me' ? null : a[1], p = at && !R.cast.has(at) ? usStoryPlace(at) : null; T.cam(a[0], at, p && p.ok ? p : null, secs || num(a[2], 3)); } else usStageCam(R, a[0], a[1], secs || num(a[2], 3)); return;
    case 'light': R.hour = num(a[0], 12); if (T) T.light(R.hour); usStageLight(R); return;
    case 'back': R.back = a[0]; _usScenery(R); return;
    case 'place': R.place = a[0]; _usScenery(R); return;
    case 'lamp': R.lamp = a[0] === 'on'; if (T) T.lamp(R.lamp); usStageLight(R); if (!quick) _usCue(R, R.lamp ? 'lampon' : 'lampoff'); return;
    case 'snd': if (!quick) _usCue(R, a[0]); return;
    case 'black': if (_usp.el) _usp.el.classList.toggle('is-black', a[0] === 'on'); return quick ? 0 : usCalm() ? .1 : .9;
    case 'wait': _usCaption(R, ''); return usCalm() ? Math.min(1.5, num(a[0], 1)) : num(a[0], 1);
    case 'water': R.water = [num(a[0], 0), num(a[1], 4)]; if (T && T.water) T.water(R.water[0], usCalm() ? .5 : R.water[1]); usStageWater(R); return;
    case 'shake': if (T && !usCalm() && T.shake) T.shake(); return;
    case 'stage': usTheatre(R, a[0]); return quick ? 0 : .8;
    case 'set': if (a[0] === 'asked_quince') usDo({ o: 'flag', k: 'asked_quince', a: 'yes' }); return;
    case 'prop': R.prop = a[0]; if (!T) usStageShow(_usp.el.querySelector('.us-stage'), R); return;
    case 'pairs': if (quick) return; _usPairs(R); return true;
    case 'sit': if (quick) return; _usSit(R, num(a[0], 30)); return true;
    case 'fourminutes': if (quick) return; _usFour(R); return true;
    case 'credits': if (quick) return; _usCredits(R); return true;
    case 'page': case 'cellar': return;
    default: console.warn('[story] no such thing to do:', st.c);
  }
}

/* ---------- sound cues: a name for the score, and a quiet stand-in ---------- */
const US_CUES = { oars: [[90, .5, 'sine', .03], [80, .5, 'sine', .03, 1.1]], ripple: [[520, .3, 'sine', .02], [700, .3, 'sine', .015, .1]], bell: [[620, 1.6, 'sine', .05], [1240, .9, 'sine', .02], [620, 1.6, 'sine', .05, .7]], belldown: [[600, .5, 'sine', .04], [560, .3, 'sine', .03, .5], [540, .2, 'sine', .02, .8]],
  tune: [[523, .7, 'sine', .035], [587, .7, 'sine', .035, .6], [659, .9, 'sine', .035, 1.2], [784, .7, 'sine', .03, 2], [659, .7, 'sine', .03, 2.6], [587, 1.4, 'sine', .03, 3.2]], tunewhole: [[523, .7, 'sine', .04], [587, .7, 'sine', .04, .6], [659, .9, 'sine', .04, 1.2], [784, .7, 'sine', .04, 2], [659, .7, 'sine', .035, 2.6], [587, 1.2, 'sine', .035, 3.2], [523, 2.6, 'sine', .04, 4.3]],
  chisel: [0, .28, .56, .84, 1.12, 1.4, 1.68, 1.96, 2.24].map(t => [1900, .05, 'triangle', .02, t]), tap: [[340, .07, 'triangle', .04], [340, .07, 'triangle', .04, .5], [340, .07, 'triangle', .035, 1]], click: [[1500, .05, 'square', .035], [700, .08, 'triangle', .05, .02]], latch: [[1100, .05, 'triangle', .025], [1000, .05, 'triangle', .02, .5]], doors: [0, .5, .9, 1.5, 1.8].map(t => [130, .16, 'sine', .04, t]),
  lampon: [[880, .5, 'sine', .014], [1320, .6, 'sine', .01, .08]], lampoff: [[660, .5, 'sine', .012]], woodpigeon: [[330, .28, 'sine', .03], [370, .5, 'sine', .03, .35], [330, .3, 'sine', .025, .95]], blackbird: [[1700, .12, 'sine', .015], [2100, .14, 'sine', .015, .16], [1850, .2, 'sine', .015, .34]], onebird: [[1900, .2, 'sine', .014]], skylark: [0, .1, .2, .3, .42, .55].map((t, i) => [2300 + (i % 3) * 260, .09, 'sine', .01, t]),
  wheel: [[60, 2.4, 'sawtooth', .02], [116, 3, 'sine', .035, 1.4]], strap: [[190, .18, 'sawtooth', .008], [170, .2, 'sawtooth', .007, .6]], clock: [0, 1, 2, 3].map(t => [1300, .03, 'square', .012, t]), iron: [[420, .4, 'square', .02], [310, .5, 'square', .02, .3]], hatch: [[48, 3.2, 'sawtooth', .035]], thread: [0, .7, 1.4].map(t => [900, .06, 'triangle', .02, t]), step: [[110, .2, 'sine', .05]], bun: [[260, .08, 'sine', .04], [240, .06, 'sine', .03, .3], [230, .05, 'sine', .025, .55], [220, .05, 'sine', .02, .75]] };
function _usCue(R, name) { try { const ev = new CustomEvent('opendash:story-sound', { detail: { name, scene: R.sc.id }, cancelable: true }); if (!document.dispatchEvent(ev)) return; if (US_CUES[name]) wdSound(US_CUES[name]); else if (name === 'laugh' || name === 'laughs') _usLaughSound(name === 'laugh' ? 1 : .5); } catch (e) { /* no sound, no matter */ } }
/** The stand-in laugh: a room of small voices, stopping together. */
function _usLaughSound(k) { const L = []; for (let v = 0; v < 6; v++) { const f = [190, 230, 280, 340, 410, 520][v]; for (let j = 0; j < 5; j++) L.push([f * (1.12 - j * .035), .09, v % 2 ? 'triangle' : 'sine', .014 * k, v * .07 + j * .17]); } wdSound(L); }
