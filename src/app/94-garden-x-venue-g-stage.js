/* ============================================================
   THE PAPER MOON, a small theatre: three short plays for four, in three scenes each. Villagers take the parts nobody else wants.
   When it is your line a chalk mark lights up on the boards: get to it, and play the line with the gesture the prompter asks for. The house laughs, gasps, or coughs.
     VPL.marks    where the chalk is, in the hall's units, on the stage        VPL_EMOTE  the six gestures: [words, pose, seconds]
     VPL_PLAYS[u] { name, parts: [who], scenes: [{ set: 0 street | 1 parlour | 2 deck, mood, lines: [[part, gesture, mark, the house (l laugh, g gasp, a aah, c clap), how, words]] }] }
     R.st         { c (which line), ph (0 the curtain, 1 a cue is open, 2 it is being said, 3 the house), at (since when), app (points so far), ls, lq, le (the last line: seat, 0..4, gesture), p: per seat { x, z, f (faces), v, em (gesture), ea (since) } }
   ============================================================ */
const VPL = Object.freeze({ x: 3.15, z0: -7.35, z1: -5.0, v: 2.7, near: .62, cue: 10500, quick: 4200, curtain: 4200, change: 3600, marks: [[-2.3, -5.5], [-1.15, -6.6], [0, -5.4], [1.15, -6.6], [2.3, -5.5], [0, -6.8]] });
const VPL_EMOTE = Object.freeze([['Point', 'point'], ['Weep', 'weep'], ['Laugh', 'laugh'], ['Start back', 'recoil'], ['Kneel', 'vnkneel'], ['Arms wide', 'vnarms']]);
const VPL_PLAYS = Object.freeze([
  { name: 'The Lost Hat', parts: ['The Colonel', 'Mrs Pomfret', 'Dulcie, the maid', 'The Constable'], scenes: [
    { set: 1, mood: 'day', lines: [
      [0, 0, 2, 'l', 'accusing the table', 'My hat. It was on this table, and now there is only table.'],
      [1, 2, 3, 'l', 'much amused', 'You have a hat on, Augustus.'],
      [0, 3, 0, 'l', 'shocked', 'This is my indoor hat.'],
      [2, 1, 4, 'a', 'in floods', 'It was me, sir. I dusted it, and it went out of the window like a bird.'],
      [1, 5, 5, 'l', 'to the heavens', 'It was never a bird. It was barely a hat.'],
      [0, 4, 2, 'a', 'on one knee', 'I was married in that hat.']] },
    { set: 0, mood: 'dusk', lines: [
      [3, 0, 0, 'g', 'pointing into the gutter', 'Nobody move. There is a hat in this street without a head in it.'],
      [2, 3, 3, 'g', 'shrinking away', 'Is it dead, Constable?'],
      [3, 4, 2, 'l', 'kneeling to look', 'It has been sat on. I cannot rule out a goose.'],
      [0, 1, 1, 'a', 'breaking down', 'Read me its last words.'],
      [3, 2, 2, 'l', 'chuckling', 'Seven and one eighth, sir.'],
      [1, 5, 4, 'g', 'flinging out both arms', 'That is not his size. That is not his hat!']] },
    { set: 1, mood: 'night', lines: [
      [2, 4, 4, 'l', 'on her knees', 'Then whose hat have we been grieving for?'],
      [3, 1, 2, 'a', 'overcome', 'Mine. I came in on Tuesday to ask about it, and you gave me soup.'],
      [0, 5, 5, 'c', 'grandly', 'Then mine is still out there. Free. Wearing nobody.'],
      [1, 2, 1, 'l', 'she cannot help it', 'You ate it, Augustus. I told you that pie was an experiment.'],
      [0, 3, 0, 'g', 'staggered', 'It was a very good pie.'],
      [1, 0, 3, 'c', 'pointing at his head', 'And there is still the indoor hat. For supper.']] }] },
  { name: 'A Storm at Sea', parts: ['Captain Brine', 'Halloran, the mate', 'Lady Voss', 'The Cook'], scenes: [
    { set: 2, mood: 'day', lines: [
      [0, 5, 2, 'l', 'embracing the horizon', 'Behold the sea! I have crossed it nine times, and been the right way up for most of them.'],
      [2, 0, 4, 'l', 'pointing below', 'Captain, there is water coming in at my cabin.'],
      [0, 2, 1, 'l', 'hugely amused', 'That is the view, madam.'],
      [1, 3, 0, 'g', 'alarmed', 'Sir, the barometer has fallen!'],
      [0, 0, 2, 'l', 'ordering him about', 'Then pick it up, Halloran.'],
      [1, 1, 3, 'a', 'wretched', 'It fell overboard, sir. It knew.']] },
    { set: 2, mood: 'storm', lines: [
      [3, 3, 4, 'g', 'backing out of the galley', 'The soup is rising! I never put in that much soup!'],
      [2, 4, 2, 'a', 'praying', 'If we live, I shall be kinder to my sister.'],
      [1, 0, 0, 'g', 'pointing out to sea', 'A light! Two points off the, the pointy end!'],
      [0, 1, 1, 'l', 'a broken man', 'Eleven years at sea, and he calls it the pointy end.'],
      [3, 2, 3, 'l', 'wild with joy', 'We are saved! The hold is full of onions, and onions float!'],
      [0, 4, 5, 'a', 'on one knee', 'Then tell my wife I went down with the onions.']] },
    { set: 1, mood: 'night', lines: [
      [2, 2, 4, 'l', 'helpless with laughter', 'We were forty yards from the harbour. A man walked out and asked us to keep it down.'],
      [1, 4, 2, 'a', 'hat in hand, on his knees', 'Sir, I wish to leave the sea.'],
      [0, 3, 1, 'l', 'thunderstruck', 'But Halloran, you have only just learned which end is which!'],
      [3, 1, 3, 'a', 'in tears', 'Nobody has asked about the onions.'],
      [2, 0, 0, 'l', 'accusing them all', 'I have been wearing them, Captain. The onions are my coat.'],
      [0, 5, 2, 'c', 'a toast, arms wide', 'To the onions! And to the sea, which has forgotten us already.']] }] },
  { name: 'The Balcony', parts: ['Valentin', 'Isolde', 'Her aunt Ottoline', 'Gregor, with a ladder'], scenes: [
    { set: 0, mood: 'night', lines: [
      [0, 4, 2, 'l', 'on one knee', 'Isolde! I have climbed a wall, a hedge and a man named Gregor to be here.'],
      [3, 0, 0, 'l', 'pointing at himself', 'I am Gregor. I am still a bit under the hedge.'],
      [2, 5, 3, 'l', 'opening her arms to the night', 'Who calls beneath my window? And is it too late to say it is me?'],
      [0, 3, 1, 'g', 'aghast', 'You are not Isolde.'],
      [2, 2, 5, 'l', 'delighted', 'I am sixty-one, and it is a warm night. I can be flexible.'],
      [1, 0, 4, 'g', 'pointing', 'Valentin! That is my aunt!']] },
    { set: 1, mood: 'day', lines: [
      [2, 1, 3, 'a', 'dabbing her eyes', 'Nobody has thrown gravel at my window since the old king died.'],
      [1, 4, 2, 'l', 'kneeling to her', 'Aunt, I love him. He has no money, no trade, and cannot tell two windows apart.'],
      [2, 0, 4, 'l', 'sternly, one finger', 'Then marry him quickly, before he finds out which of us is rich.'],
      [3, 5, 0, 'l', 'arms full of ladder', 'I have brought the ladder. And a bill for the hedge.'],
      [0, 2, 1, 'l', 'carelessly', 'Put it on the wedding!'],
      [3, 3, 5, 'l', 'taking a step back', 'I charge more for weddings. People cry on the ladder.']] },
    { set: 0, mood: 'dawn', lines: [
      [0, 5, 2, 'l', 'arms wide, to the balcony', 'Isolde! Come down! Bring nothing but yourself, and possibly the silver!'],
      [1, 2, 4, 'l', 'behind him, laughing', 'I am down. I used the stairs. We have had them for years.'],
      [2, 0, 3, 'l', 'singling him out', 'Gregor. You have kind hands and a ladder. What do you do of an evening?'],
      [3, 4, 0, 'a', 'on one knee', 'Madam, I had thought of holding something steady.'],
      [2, 1, 5, 'a', 'happy tears', 'At last. A man who knows where the window is.'],
      [1, 5, 2, 'c', 'arms wide, to the house', 'Then ring the bells, and let nobody ask who paid for the hedge!']] }] },
]);
/* every line of a play in one row, with its scene */
const _vplMemo = [];
function vnPlayLines(u) { if (_vplMemo[u]) return _vplMemo[u]; const L = []; (VPL_PLAYS[u] || VPL_PLAYS[0]).scenes.forEach((s, n) => s.lines.forEach((q, i) => L.push({ sc: n, first: i === 0, who: q[0], em: q[1], mk: q[2], re: q[3], how: q[4], say: q[5], ms: 1000 + q[5].length * 46 }))); return _vplMemo[u] = L; }
/** Whose line it is, by seat: four parts, four seats. */
const vnCue = (R) => { const S = R.st, L = S && vnPlayLines(R.u)[S.c]; return L || null; };
const _vplNew = (R) => ({ c: 0, ph: 0, at: _vnNow(), app: 0, ls: -1, lq: 0, le: 0, p: R.seats.map((s, n) => ({ x: [-2.6, -1.5, 1.5, 2.6][n % 4], z: -6.9, f: 0, v: 0, em: -1, ea: 0 })) });
function _vplGo(R, ph) { const S = R.st; S.ph = ph; S.at = _vnNow(); vnDirty(R); }
/** The host: the line is played. q: 0 dried up, 1..4 how well. */
function _vplSaid(R, s, em, q) { const S = R.st; S.ls = s; S.lq = q; S.le = em; S.app += q; R.seats[s].sc += q; S.p[s].em = em; S.p[s].ea = _vnNow(); _vplGo(R, 2); }
/** Points a play can bring. */
const _vplMost = (R) => vnPlayLines(R.u).length * 4;
const vnStageWell = (R) => (R.st ? R.st.app / _vplMost(R) : 0);
vnAdd('stage', {
  fill: () => 4, late: true, setup(R) { R.st = _vplNew(R); R.th = []; }, blank: (R) => _vplNew(R),
  state(R) { const S = R.st, now = _vnNow(), g = (t) => Math.min(30000, (now - t) / 4); return [S.c, S.ph, g(S.at), S.app, S.ls, S.lq, S.le, ...S.p.flatMap(p => [p.x * 1000, p.z * 1000, p.em, g(p.ea)])]; },
  read(R, b) {
    const S = R.st, now = _vnNow(), me = vnMe(R), was = S.ph, wc = S.c; S.c = b[0]; S.ph = b[1]; const at = now - b[2] * 4; if (S.ph !== was || S.c !== wc || Math.abs(at - S.at) > 250) S.at = at; S.app = b[3]; S.ls = b[4]; S.lq = b[5]; S.le = b[6];
    R.seats.forEach((q, n) => { const i = 7 + n * 4, p = S.p[n] || (S.p[n] = { x: 0, z: -6, f: 0, v: 0, em: -1, ea: 0 }); if (n !== me || R.born > now - 900) { p.tx = b[i] / 1000; p.tz = b[i + 1] / 1000; } if (n !== me || S.ph === 2 && S.ls === me) { p.em = b[i + 2]; p.ea = now - b[i + 3] * 4; } });
    if (S.ph !== was || S.c !== wc) _vplHeard(R);
  },
  act(R, s, k, a) {
    const S = R.st, p = S.p[s], L = vnCue(R); if (!p) return null; if (k === 'at') { p.tx = clamp0(a[0] / 1000, -VPL.x, VPL.x); p.tz = clamp0(a[1] / 1000, VPL.z0, VPL.z1); return { now: 1, quiet: 1 }; }
    if (k !== 'em' || !VPL_EMOTE[a[0]]) return null; if (a.length > 2) { p.x = p.tx = clamp0(a[1] / 1000, -VPL.x, VPL.x); p.z = p.tz = clamp0(a[2] / 1000, VPL.z0, VPL.z1); }
    if (S.ph === 1 && L && L.who === s) { const m = VPL.marks[L.mk], on = Math.hypot(p.x - m[0], p.z - m[1]) < VPL.near, right = a[0] === L.em, q = right ? 2 + (on ? 1 : 0) + (_vnNow() - S.at < VPL.quick ? 1 : 0) : on ? 1 : 0; _vplSaid(R, s, a[0], q); _vplHeard(R); return { now: 1 }; }
    p.em = a[0]; p.ea = _vnNow(); return { now: 1 };   // (nobody's cue: you may still carry on behind the others)
  },
  tick(R, dt) {
    const S = R.st, now = _vnNow(), t = now - S.at, L = vnCue(R), all = vnPlayLines(R.u), me = vnMe(R); S.p.forEach((p, n) => {
      if (n === me) return; if (R.seats[n].w >= 0) { if (p.tx != null) { const k = 1 - Math.exp(-dt * 9); p.x += (p.tx - p.x) * k; p.z += (p.tz - p.z) * k; } return; }
      /* a villager: to the mark when it is their line, a little out of the way when it is not */
      const mine = L && L.who === n && S.ph < 3 && !(S.ph === 0 && t < VPL.curtain - 900), m = mine ? VPL.marks[L.mk] : _vplAside(R, n), dx = m[0] - p.x, dz = m[1] - p.z, d = Math.hypot(dx, dz), v = mine ? 1.9 : 1.2; if (d > .05) { p.x += dx / d * Math.min(d, v * dt); p.z += dz / d * Math.min(d, v * dt); R.mv = 1; }
      if (mine && S.ph === 1 && d < .25) { const T = R.th[S.c] || (R.th[S.c] = now + 500 + Math.random() * 1500); if (now > T) { const z = Math.random(), sk = .8 + (gardenHash('st' + vnFolkId(R, n)) % 10) * .018, em = z < sk ? L.em : Math.floor(Math.random() * 6); _vplSaid(R, n, em, em === L.em ? 3 + (now - S.at < VPL.quick ? 1 : 0) : 1); _vplHeard(R); } }
    });
    if (S.ph === 0 && t > (S.c ? VPL.change : VPL.curtain)) { _vplGo(R, 1); _vplHeard(R); } else if (S.ph === 1 && L && t > VPL.cue) { _vplSaid(R, L.who, -1, 0); _vplHeard(R); } else if (S.ph === 2 && L && t > L.ms) { _vplGo(R, 3); _vplHeard(R); } else if (S.ph === 3 && t > (S.lq > 1 ? 1500 : 900)) { if (S.c + 1 >= all.length) { vnEnd(R); return; } S.c++; _vplGo(R, all[S.c].first ? 0 : 1); _vplHeard(R); }
    if (R.mv && now - (R.told || 0) > 160) { R.told = now; R.mv = 0; vnDirty(R); }
  },
  /* (for trying it out) knows its lines */
  robot(R, s, now) { const S = R.st, L = vnCue(R), p = S && S.p[s]; if (!p || !L || L.who !== s || S.ph !== 1) return; const m = VPL.marks[L.mk]; p.x = p.tx = m[0]; p.z = p.tz = m[1]; if (now - S.at > 1500) vnAct(R.i, 'em', [L.em, p.x * 1000, p.z * 1000]); },
  frame(R, me, dt) {
    const S = R.st, now = _vnNow(); if (!S || R.ph !== 'play') return; const p = S.p[me]; if (R.guest) S.p.forEach((q, n) => { if (n !== me && q.tx != null) { const k = 1 - Math.exp(-dt * 8); q.x += (q.tx - q.x) * k; q.z += (q.tz - q.z) * k; } }); if (!p) return;
    const L = vnCue(R), busy = S.ph === 2 && S.ls === me; let x = (vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), z = (vnHeld('ArrowDown', 's') ? 1 : 0) - (vnHeld('ArrowUp', 'w') ? 1 : 0); const l = Math.hypot(x, z); void L; if (busy) x = z = 0; if (l) { x /= l; z /= l; if (now - p.ea > 350 && !busy) p.em = -1; } p.v = x || z ? VPL.v : 0; p.x = clamp0(p.x + x * VPL.v * dt, -VPL.x, VPL.x); p.z = clamp0(p.z + z * VPL.v * dt, VPL.z0, VPL.z1); p.tx = p.x; p.tz = p.z;
    if (now - (R.toldAt || 0) > 130 && (p.v || p.sent !== Math.round(p.x * 50 + p.z * 5000))) { R.toldAt = now; p.sent = Math.round(p.x * 50 + p.z * 5000); if (R.guest) vnAct(R.i, 'at', [p.x * 1000, p.z * 1000]); else vnDirty(R); }
  },
  key(R, me, k, down, rep) { const n = '123456'.indexOf(k); if (n < 0 || k.length !== 1) return false; if (down && !rep) _vplPlay(R, me, n); return true; },
  btn(R, me, n) { _vplPlay(R, me, n); },
  chip: (R, n) => VPL_PLAYS[R.u].parts[n] || '',
  hud(R, me) {
    const S = R.st, L = vnCue(R), mine = L && L.who === me, P = VPL_PLAYS[R.u]; if (!S) return {}; if (S.ph === 0) return { say: S.c ? 'The curtain is down. Find your place.' : `${P.name}. You are ${P.parts[me]}.`, keys: [['WASD', 'walk'], ['1 to 6', 'play a line']] };
    const b = VPL_EMOTE.map((e, n) => ({ n, key: String(n + 1), words: e[0], on: S.p[me] && S.p[me].em === n && _vnNow() - S.p[me].ea < 1200 })); if (mine && S.ph === 1) { const m = VPL.marks[L.mk], p = S.p[me], on = p && Math.hypot(p.x - m[0], p.z - m[1]) < VPL.near; return { say: `${on ? 'Your line' : 'Your line. Get to the chalk mark'} (${L.how}): “${L.say}”`, btns: b }; }
    if (S.ph === 1) return { say: `${P.parts[L.who]} has the next line.`, btns: b }; if (S.ph === 2 && S.ls === me) return { say: S.lq > 2 ? 'Beautifully done.' : S.lq === 2 ? 'Good. A little late, or a little off the mark.' : S.lq === 1 ? 'Not what was written, but they seem to like it.' : 'The prompter says it for you, twice.', btns: b }; return { say: '', btns: b };
  },
  stars(R) { const w = vnStageWell(R); return w > .84 ? 3 : w > .66 ? 2 : w > .4 ? 1 : 0; }, note: (R) => Math.round(vnStageWell(R) * 100),
});
/** Where somebody waits who has no line: beside, not in front. */
function _vplAside(R, n) { const S = R.st, L = vnCue(R), m = L ? VPL.marks[L.mk] : [0, -6]; const x = [-2.75, -1.4, 1.5, 2.8][n]; return [Math.abs(x - m[0]) < .8 ? x + (x < 0 ? -.35 : .35) : x, n % 3 ? -6.5 : -6.05]; }
function _vplPlay(R, me, n) { const S = R.st, p = S && S.p[me]; if (!p || R.ph !== 'play') return; const now = _vnNow(); if (S.ph === 2 && S.ls === me || now - (p.did || 0) < 260) return; p.did = now; p.em = n; p.ea = now; vnAct(R.i, 'em', [n, p.x * 1000, p.z * 1000]); vnHud(); }
/** What the house and the band do, on every page. */
function _vplHeard(R) {
  const S = R.st, L = vnCue(R); if (!vnHere(R) || !L) return; if (S.ph === 0) { gardenSfx('vncurtain'); return; } if (S.ph === 1) { if (L.who === vnMe(R)) gardenSfx('vncue'); return; }
  if (S.ph === 2) { if (S.lq === 0) gardenSfx('vncough'); return; } if (S.ph === 3) { const q = S.lq; if (q >= 2) gardenSfx({ l: 'vnlaughs', g: 'vngasps', a: 'vnaahs', c: 'vnclaps' }[L.re], { k: q / 4 }); else if (q === 1) gardenSfx('vnlaughs', { k: .4 }); }
}
vnOn((R, what) => { if (R.g !== 'stage' || !vnHere(R)) return; if (what === 'play') gardenSfx('vncurtain'); if (what === 'end') { const s = _vn.impl.stage.stars(R); gardenSfx(s > 1 ? 'vnclaps' : s ? 'vnlaughs' : 'vncough', { k: 1, long: 1 }); } });
/* a house full of people, made of breath and hands */
const _vplCrowd = (c, o, t, R, x, f) => { for (let i = 0, n = Math.round(9 * (x.k || .6)) + 3; i < n; i++) f(t + R() * .35, i); };
_gsSfx.vnlaughs = (c, o, t, R, x) => _vplCrowd(c, o, t, R, x, (at, i) => { const f = 190 + R() * 210, n = 3 + Math.floor(R() * 4), pan = R() * 1.4 - .7; for (let j = 0; j < n; j++) _gsTone(c, o, at + j * (.12 + R() * .02), { type: 'sawtooth', f: f * (1.12 - j * .05), f2: f * (.92 - j * .04), a: .012, d: .085, peak: .02, lp: 1100 + R() * 700, q: 2, pan }); if (i < 4) _gsHiss(c, o, at, { type: 'bandpass', f: 1500, q: .8, a: .05, d: .5, peak: .016 }); });
_gsSfx.vngasps = (c, o, t, R, x) => _vplCrowd(c, o, t, R, x, (at) => _gsHiss(c, o, at * 1 - R() * .1, { type: 'bandpass', f: 900 + R() * 900, f2: 2200, q: 1.1, a: .16, d: .16, peak: .034 }));
_gsSfx.vnaahs = (c, o, t, R, x) => _vplCrowd(c, o, t, R, x, (at) => { const f = 170 + R() * 170; _gsTone(c, o, at, { type: 'sawtooth', f: f * 1.15, f2: f * .82, a: .16, d: .7, peak: .013, lp: 780, q: 2.2, pan: R() * 1.4 - .7 }); });
_gsSfx.vnclaps = (c, o, t, R, x) => { const n = x.long ? 150 : 46, d = x.long ? 4.2 : 1.3; for (let i = 0; i < n; i++) { const at = t + R() * d, k = 1 - (at - t) / d * .6; _gsHiss(c, o, at, { type: 'bandpass', f: 900 + R() * 1500, q: 1.4, a: .001, d: .028, peak: .05 * k * (x.k || .6) }); } };
_gsSfx.vncough = (c, o, t, R) => { for (const j of [0, .26]) { _gsHiss(c, o, t + .2 + j, { type: 'bandpass', f: 620, q: 1.2, a: .006, d: .12, peak: .09 }); _gsTone(c, o, t + .2 + j, { type: 'sawtooth', f: 150, f2: 95, a: .006, d: .1, peak: .04, lp: 700 }); } };
_gsSfx.vncurtain = (c, o, t) => { _gsHiss(c, o, t, { type: 'lowpass', f: 700, f2: 1500, q: .5, a: .4, d: 1.5, peak: .05 }); for (const i of [0, 1, 2]) _gsTone(c, o, t + .05 + i * .34, { type: 'triangle', f: 150, f2: 110, a: .003, d: .12, peak: .12, lp: 500 }); };
_gsSfx.vncue = (c, o, t) => { _gsBell(c, o, t, 988, .05, .5, 0); _gsBell(c, o, t + .1, 1319, .04, .6, .1); };
vnHall('theatre', { name: 'The Paper Moon', w: 14, bg: '#120b0c', walk: { x0: -6.3, x1: 6.3, z0: -3.6, z1: -.35 }, blocks: [[-2.2, -1.85, 1.5, .34], [2.2, -1.85, 1.5, .34], [-2.2, -2.75, 1.5, .34], [2.2, -2.75, 1.5, .34]], units: [{ n: 1, g: 'stage', x: 0, z: -3.35, tip: 'Put on a play' }],
  say: 'The Paper Moon. Tonight’s play is whichever one you remember.', how: 'Go down the middle to the stage and click it.' });
