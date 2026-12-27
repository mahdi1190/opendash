/* ============================================================
   THE CITY AFTER DARK, 4: THE STREET. Who stands where now, who walks by, what you can say to them and do for them, what is going on tonight,
   and the next thing in a case, where it happens. Everybody's day is worked out from the hour alone, so two players see the same people in the
   same places without a word being sent.
     crStreetList()   [{id, who, x, y, yaw, speed, pose}] near you: the 3D bodies (src/vale3d/57c-crime-1street.js) and the painted ones
     crTalk(id)       the card     crActRows(px, py)   the prompts     crHint(case)   what to do next, in plain words
     CR_STEPS         [scene, {need, at: [use, n, dx, dy], who, label, h: [from, to], follow}]   what can happen now; pushed by the case files
     CR_NIGHT         the same, for the everyday street: comes round again after some days
   ============================================================ */
const _crs = { L: [], at: 0, spr: new Map(), key: '', walk: new Map(), rows: null, rowsAt: 0 };
const CR_STEPS = [], CR_NIGHT = [], CR_HINTS = {};

/* ---------- people going by, with no name and an opinion ---------- */
const CR_CROWD = Object.freeze([
  { id: 'by-collar', name: 'A man with his collar up', q: 'lamps', h: [20, 3], look: { skin: 's7', hair: 'short', hairCol: 'h1', eyes: 'glance', brows: 'soft', mouth: 'small', marks: 'none', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'khaki', bottom: 'trousers', bottomCol: 'black', shoes: 'loafers', shoesCol: 'black', scarf: 'plain', scarfCol: 'charcoal', build: 'average' }, say: ['I\u2019m looking for the tram.', 'I\u2019m only walking. Is there a law?', 'You haven\u2019t seen me. I mean it kindly.', 'She said no. Quite right. I\u2019d had too much. Goodnight.'] },
  { id: 'by-sailor', name: 'A sailor with one night ashore', q: 'lamps', h: [19, 2], look: { skin: 's10', hair: 'buzz', hairCol: 'h0', eyes: 'happy', brows: 'thick', mouth: 'grin', facial: 'stubble', marks: 'none', top: 'sailor', topCol: 'navy', bottom: 'wide', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'beanie', hatCol: 'navy', build: 'broad' }, say: ['Four months of men and herring. I just want somebody to tell me I\u2019m wrong about something.', 'She named a price. I named a lower one. She named a sailor. It was very educational.', 'I paid for an hour and we did the crossword.', 'Which one\u2019s the Heron? They\u2019re all red.'] },
  { id: 'by-student', name: 'Two hours late, by the look of her', q: 'lamps', h: [18, 24], look: { skin: 's3', hair: 'puffs', hairCol: 'h0', eyes: 'wide', brows: 'raised', mouth: 'open', marks: 'none', top: 'jumper', topCol: 'mustard', bottom: 'pleated', bottomCol: 'navy', outer: 'denim', outerCol: 'denim', shoes: 'hightops', shoesCol: 'white', bag: 'backpack', bagCol: 'rust', build: 'average' }, say: ['It\u2019s a short cut. My mother thinks I go by the bridge.', 'They\u2019re nicer here than on the bridge.', 'The big one on the door asked what I was reading. We\u2019ve been arguing for a week.'] },
  { id: 'by-drunk', name: 'A happy man', q: 'lamps', h: [21, 3], look: { skin: 's0', hair: 'mullet', hairCol: 'h3', eyes: 'closed', brows: 'soft', mouth: 'laugh', facial: 'moustache', marks: 'rosy', top: 'shirt', topCol: 'coral', outer: 'blazer', outerCol: 'grey', bottom: 'trousers', bottomCol: 'tan', shoes: 'shoe', shoesCol: 'chocolate', build: 'stout' }, say: ['I have been asked to leave by a philosopher!', 'Do you know, I love this street. It\u2019s the only place in town they\u2019ll tell you straight you\u2019re boring.', 'Which way\u2019s down?'] },
  { id: 'by-washer', name: 'A woman with two buckets', q: 'poor', marrish: 1, h: [6, 20], look: { skin: 's9', hair: 'bun', hairCol: 'h1', eyes: 'dot', brows: 'thick', mouth: 'small', marks: 'none', top: 'tee', topCol: 'sage', outer: 'apron', outerCol: 'grey', bottom: 'midi', bottomCol: 'tweed', shoes: 'wellies', shoesCol: 'forest', hat: 'headscarf', hatCol: 'mustard', build: 'average' }, say: ['One pump. Four hundred of us. You do the sum, I\u2019m carrying.', 'Don\u2019t help. It slops. Well, all right, that side.', 'If it freezes we send the tallest.', 'Dry feet to you.'] },
  { id: 'by-smoker', name: 'A man on an upturned crate', q: 'poor', marrish: 1, h: [8, 22], pose: 'sit', look: { skin: 's4', hair: 'hightop', hairCol: 'h5', eyes: 'sleepy', brows: 'bushy', mouth: 'neutral', facial: 'full', marks: 'none', top: 'tank', topCol: 'grey', outer: 'gilet', outerCol: 'chocolate', bottom: 'trousers', bottomCol: 'olive', shoes: 'boot', shoesCol: 'black', hat: 'flatcap', hatCol: 'grey', build: 'slim' }, say: ['Dockside took on forty this morning. They asked us all to spell our names.', 'I had a garden on the marsh that floated. If you didn\u2019t like your neighbours you untied it.', 'That\u2019s the third time you\u2019ve been past. Either you\u2019re lost or you\u2019re from the council.'] },
  { id: 'by-parcel', name: 'A woman with a parcel', q: 'poor', h: [9, 19], look: { skin: 's2', hair: 'bob', hairCol: 'copper', eyes: 'round', brows: 'soft', mouth: 'small', marks: 'freckles', dress: 'tea', dressCol: 'rust', outer: 'raincoat', outerCol: 'teal', shoes: 'chelsea', shoesCol: 'black', build: 'slim' }, say: ['Fetching my good coat. It lives at the pawnshop, it comes home for Sundays.', 'I\u2019m not Marrish, I just married it. My sister sends her letters to the post office now. So the postman won\u2019t know.', 'Rent\u2019s Friday. What\u2019s today? Oh, don\u2019t say.'] },
  { id: 'by-lad', name: 'A young man with wet hair', q: 'poor', marrish: 1, h: [12, 23], look: { skin: 's8', hair: 'fringe', hairCol: 'h0', eyes: 'almond', brows: 'straight', mouth: 'smirk', marks: 'none', top: 'jersey', topCol: 'red', bottom: 'joggers', bottomCol: 'navy', shoes: 'trainer', shoesCol: 'grey', build: 'slim' }, say: ['Three rounds with Dav. I won the bit where we shook hands.', 'They asked my trade. I said astronomer. They wrote down "labourer". They\u2019d already written it down.', 'You\u2019re all right. You looked me in the face before you looked at my pockets.'] },
]);
const _crBy = (id) => CR_CROWD.find(c => c.id === id);

/* ---------- where everyone is ---------- */
function _crHoursOk(h, r) { return !r || (r[0] < r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]); }
/** A small errand now and then: out along the street, a word, and back. The same for everybody, from the clock alone. */
function _crErrand(id, home, q, busy, now) {
  const T = 210 + (gardenHash('crt|' + id) >>> 0) % 190, ph = (now / 1000 + (gardenHash('crp|' + id) >>> 0) % 997) % T, n = Math.floor((now / 1000 + (gardenHash('crp|' + id) >>> 0) % 997) / T), goes = busy ? n % 3 === 0 : true, uses = Object.keys(CR_USE).filter(u => CR_USE[u][0] === q); if (!goes || !uses.length) return null; const to = crBeside(uses[(gardenHash('cru|' + id + n) >>> 0) % uses.length], 0, ((gardenHash('crx|' + id + n) >>> 0) % 40) / 10 - 2, 1.2); if (!to.ok || Math.hypot(to.x - home.x, to.y - home.y) < 4 || Math.hypot(to.x - home.x, to.y - home.y) > 46) return null;
  const pts = gardenFolkPathKept(home, to); if (!pts) return null; let len = 0, p = home; for (const a of pts) { len += Math.hypot(a.x - p.x, (a.y - p.y) * .8); p = a; } const v = 1.25, w = len / v, stay = 14 + n % 5 * 5, t0 = busy ? T * .45 : 6; if (len > 80) return null; const t = ph - t0; if (t < 0 || t > w * 2 + stay) return null;
  if (t < w) { const q2 = gardenFolkAlong(home, pts, t / w); return { x: q2.x, y: q2.y, yaw: Math.atan2(q2.hx, q2.hy * .8), speed: v, pose: 'idle' }; } if (t < w + stay) return { x: to.x, y: to.y, yaw: .3, speed: 0, pose: ['look', 'idle', 'talk', 'cold'][n % 4] }; const q3 = gardenFolkAlong(home, pts, 1 - (t - w - stay) / w); return { x: q3.x, y: q3.y, yaw: Math.atan2(-q3.hx, -q3.hy * .8), speed: v, pose: 'idle' };
}
function _crStreetMake() {
  const out = []; if (typeof _gw === 'undefined' || !_gw.on || !crPlan()) return out; const h = crHour(), now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), near = (p) => Math.hypot(p.x - _gw.px, p.y - _gw.py) < 58;   // clock-ok: where somebody is on their round
  for (const id in CR_FOLK) { const r = crNow(id, h); if (!r) continue; const p = crBeside(r.use, r.n, r.dx, r.dy); if (!p.ok || !near(p)) continue; const e = { id, who: id, x: p.x, y: p.y, hx: p.x, hy: p.y, yaw: .2 + ((gardenHash('cry|' + id) >>> 0) % 100 - 50) / 110, speed: 0, pose: r.pose, q: CR_FOLK[id].q }; out.push(e); }
  for (const c of CR_CROWD) { if (!_crHoursOk(h, c.h)) continue; const k = (gardenHash('crc|' + c.id) >>> 0), uses = Object.keys(CR_USE).filter(u => CR_USE[u][0] === c.q), p = crBeside(uses[k % uses.length], 0, (k >> 4) % 5 - 2.4, 1 + (k >> 8) % 3 * .5); if (!p.ok || !near(p)) continue; out.push({ id: c.id, who: c.id, x: p.x, y: p.y, hx: p.x, hy: p.y, yaw: .1, speed: 0, pose: c.pose || 'idle', q: c.q, by: 1 }); }
  void now; return out;
}
/** Up to date with the clock: cheap, asked every frame by whoever draws them. */
function crStreetList() {
  if (typeof _gw === 'undefined' || !_gw.on) return []; const now = typeof _gdNow === 'function' ? _gdNow() : Date.now();   // clock-ok: where somebody is on their round
  if (performance.now() - _crs.at > 1500) { _crs.at = performance.now(); _crs.L = _crStreetMake(); for (const s of _crs.L) s.walk = s.pose === 'sit' && s.by ? null : 1; }
  for (const s of _crs.L) { if (!s.walk) continue; const e = _crTalkingTo === s.id ? null : _crErrand(s.id, { x: s.hx, y: s.hy }, s.q in CR_HEART ? s.q : 'town', !s.by, now); if (e) { s.x = e.x; s.y = e.y; s.speed = e.speed; s.now = e.pose; if (e.speed) s.dir = e.yaw; else s.dir = null; } else if (_crTalkingTo !== s.id) { s.x = s.hx; s.y = s.hy; s.speed = 0; s.now = s.pose; s.dir = null; } else s.speed = 0; }
  const T = _cr.task, L = _crs.L.filter(s => !T || s.id !== T.Q.who); if (T && T.pts) L.push({ id: T.Q.who, who: T.Q.who, x: T.x, y: T.y, yaw: T.yaw, dir: T.yaw, speed: T.look > 0 ? 0 : T.speed, now: T.look > 0 ? 'look' : 'idle', pose: 'idle', task: 1 }); return L;
}
let _crTalkingTo = '';
function crStreetTick() {
  if (typeof _gw === 'undefined' || !_gw.on) return; const flat = !(window.GardenVale3D && GardenVale3D.on && GardenVale3D.on()), L = crStreetList(), seen = new Set(); if (_crTalkingTo && !_wd.talk) _crTalkingTo = '';
  try { gardenFolkPathPump(1); } catch (e) { /* in its own time */ }
  if (flat) for (const s of L) { seen.add(s.id); let S = _crs.spr.get(s.id); if (!S) { try { S = wdSprite({ id: 'cr-' + s.id, x: s.x, y: s.y, still: false, hit: .7, hitUp: 18, label: _crNameOf(s.id), cursor: 'hand', ground: true, svg: gardenActorSized(crPortrait(s.who)), lift: 0, update() { const q = _crs.L.find(o => o.id === s.id); if (q) { this.x = q.x; this.y = q.y; } }, onClick: () => crTalk(s.id) }); _crs.spr.set(s.id, S); } catch (e) { /* no stage */ } } }
  for (const [id, S] of _crs.spr) if (!seen.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _crs.spr.delete(id); }
  _crDayWord();
}
function crStreetEnd() { for (const S of _crs.spr.values()) try { S.remove(); } catch (e) { /* gone */ } _crs.spr.clear(); _crs.L = []; _crs.at = 0; if (_cr.task) crFollowEnd('left'); }
function _crNameOf(id) { const b = _crBy(id); return b ? b.name : CR_FOLK[id] ? CR_FOLK[id].name : CR_EXTRA[id] ? CR_EXTRA[id].name : id; }


/* ---------- what is on ---------- */
/** Every open thing whose place is here: cases first, then the night's own. */
function _crOpenNow() {
  if (performance.now() - _crs.rowsAt < 700 && _crs.rows) return _crs.rows; _crs.rowsAt = performance.now(); const out = [], dark = usDark(), h = crHour();
  if (dark) for (const [id, s] of CR_STEPS) { if (crSeen(id) || s.follow && crGet('f.' + s.follow) === 'done' || !crNeed(s.need) || !_crHoursOk(h, s.h)) continue; if (!s.follow && !US_SCENES[id]) continue; if (US_SCENES[id] && usMine('ofd.' + id) === _wdToday()) continue; out.push([id, s, 0]); }
  for (const [id, s] of CR_NIGHT) { if (!US_SCENES[id] || !crNeed(s.need) || !_crHoursOk(h, s.h)) continue; const last = crMine('seen.' + id); if (last && _wdDaysBetween(last, _wdToday()) < (s.days || 3)) continue; if (s.odds && (gardenHash('crn|' + id + _wdToday()) >>> 0) % 100 >= s.odds) continue; out.push([id, s, 1]); }
  return _crs.rows = out;
}
function _crStepAt(s) { if (s.who) { const p = _crs.L.find(q => q.id === s.who); if (p) return { x: p.x, y: p.y, ok: true }; } return s.at ? crBeside(s.at[0], s.at[1] || 0, s.at[2] || 0, s.at[3] || 0) : { ok: false }; }
function _crStepGo(id, s) { wdTalkClose(true); if (s.follow) return crFollow(s.follow); return usScenePlay(id); }
function crActRows(px, py) {
  const out = []; if (usSceneBusy() || _usp.card || _usRole() === 'look' || _cr.task) return out; const at = (p, r) => p.ok && Math.hypot(p.x - px, (p.y - py) * 1.3) <= r;
  for (const [id, s, light] of _crOpenNow()) { const p = _crStepAt(s); if (!at(p, s.r || (light ? 3.4 : 4.2))) continue; out.push({ key: 'cr:go-' + id, act: 'talk', words: s.label, name: '', x: p.x, y: p.y, promptY: p.y - 1.7, pri: light ? .95 : at(p, 2.6) ? 3.2 : 1.5, reach: 6, run: () => { _crStepGo(id, s); return true; } }); if (out.length > 1) break; }
  for (const s of _crs.L) if (Math.hypot(s.x - px, (s.y - py) * 1.3) <= 2.1) out.push({ key: 'cr:who-' + s.id, act: 'talk', words: 'Talk to ' + _crShort(s.id), name: _crNameOf(s.id), x: s.x, y: s.y, promptY: s.y - 1.7, pri: .8, run: () => crTalk(s.id) }); return out;
}
function _crShort(id) { const b = _crBy(id); if (b) return b.name[0].toLowerCase() + b.name.slice(1); return _crNameOf(id).replace(/^(Constable|Sergeant|Captain) \w+ /, '$1 '); }
/** What to do next in a case: the first line whose need is met. */
function crHint(c) { for (const [need, words] of CR_HINTS[c] || []) if (crNeed(need)) return words; return ''; }
function crHints() { return Object.keys(CR_HINTS).filter(c => crCase(c) && !crEnded(c)).map(c => crHint(c)).filter(Boolean); }
function _crDayWord() { if (!usDark() || usSceneBusy() || _usp.card || _wd.talk || _cr.task) return; const L = crHints(); if (!L.length || crMine('hint') === _wdToday()) return; const a = crWhere('heart:lamps'), b = crWhere('heart:poor'); if (![a, b].some(p => p.ok && wdNear(p.x, p.y, 34))) return; crMineSet('hint', _wdToday()); gardenToast(L[0], { icon: 'notebook-pen' }); }

/* ---------- the card ---------- */
function crTalk(id) {
  const s = _crs.L.find(q => q.id === id), at = s ? { x: s.x, y: s.y } : { x: _gw.px, y: _gw.py }, b = _crBy(id); _crTalkingTo = id;
  if (b) { const n = (Number(crMine('b.' + id)) || 0) + 1; crMineSet('b.' + id, n); wdTalk({ name: b.name, art: crPortrait(id), lines: [b.say[(n - 1) % b.say.length]], actions: [], at }); return true; }
  const F = CR_FOLK[id]; if (!F) return false; if (crRegard(id) < 3 && crRegard(id) > -3) crRegardMove(id, 1, 'talk-' + id);
  wdTalk({ name: F.name, art: crPortrait(id), lines: [crLine(id)], actions: _crActs(id), at, bye: crTerms(id) === 'cold' ? 'Go' : 'Goodnight' }); return true;
}
function _crActs(id) {
  const out = [], cold = crTerms(id) === 'cold'; for (const [sid, s] of _crOpenNow()) if (s.who === id) out.push({ label: s.label, primary: !out.length, run: () => _crStepGo(sid, s) });
  if (cold) { out.push({ label: 'Say you were wrong', run: (T) => { crRegardMove(id, 1, 'sorry-' + id); T.say(_CR_SORRY[(gardenHash(id + _wdToday()) >>> 0) % _CR_SORRY.length], []); } }); return out; }
  for (const c in CR_ASKS) { const K = CR_ASKS[c], w = K.who[id]; if (w && crNeed(K.on) && crGet('f.' + K.flag + id) == null) out.unshift({ label: K.label, primary: true, run: (T) => { const yes = crNeed(w[0]); crFlag(K.flag + id, yes ? 'yes' : 'no'); T.say(yes ? w[1] : w[2], []); } }); }=====================================================
   THE CITY AFTER DARK, 4: THE STREET. Who stands where now, who walks by, what you can say to them and do for them, what is going on tonight,
   and the next thing in a case, where it happens. Everybody's day is worked out from the hour alone, so two players see the same people in the
   same places without a word being sent.
     crStreetList()   [{id, who, x, y, yaw, speed, pose}] near you: the 3D bodies (src/vale3d/57c-crime-1street.js) and the painted ones
     crTalk(id)       the card     crActRows(px, py)   the prompts     crHint(case)   what to do next, in plain words
     CR_STEPS         [scene, {need, at: [use, n, dx, dy], who, label, h: [from, to], follow}]   what can happen now; pushed by the case files
     CR_NIGHT         the same, for the everyday street: comes round again after some days
   ============================================================ */
const _crs = { L: [], at: 0, spr: new Map(), key: '', walk: new Map(), rows: null, rowsAt: 0 };
const CR_STEPS = [], CR_NIGHT = [], CR_HINTS = {};

/* ---------- people going by, with no name and an opinion ---------- */
const CR_CROWD = Object.freeze([
  { id: 'by-collar', name: 'A man with his collar up', q: 'lamps', h: [20, 3], look: { skin: 's7', hair: 'short', hairCol: 'h1', eyes: 'glance', brows: 'soft', mouth: 'small', marks: 'none', top: 'shirt', topCol: 'white', outer: 'trench', outerCol: 'khaki', bottom: 'trousers', bottomCol: 'black', shoes: 'loafers', shoesCol: 'black', scarf: 'plain', scarfCol: 'charcoal', build: 'average' }, say: ['I\u2019m looking for the tram.', 'I\u2019m only walking. Is there a law?', 'You haven\u2019t seen me. I mean it kindly.', 'She said no. Quite right. I\u2019d had too much. Goodnight.'] },
  { id: 'by-sailor', name: 'A sailor with one night ashore', q: 'lamps', h: [19, 2], look: { skin: 's10', hair: 'buzz', hairCol: 'h0', eyes: 'happy', brows: 'thick', mouth: 'grin', facial: 'stubble', marks: 'none', top: 'sailor', topCol: 'navy', bottom: 'wide', bottomCol: 'navy', shoes: 'boot', shoesCol: 'black', hat: 'beanie', hatCol: 'navy', build: 'broad' }, say: ['Four months of men and herring. I just want somebody to tell me I\u2019m wrong about something.', 'She named a price. I named a lower one. She named a sailor. It was very educational.', 'I paid for an hour and we did the crossword.', 'Which one\u2019s the Heron? They\u2019re all red.'] },
  { id: 'by-student', name: 'Two hours late, by the look of her', q: 'lamps', h: [18, 24], look: { skin: 's3', hair: 'puffs', hairCol: 'h0', eyes: 'wide', brows: 'raised', mouth: 'open', marks: 'none', top: 'jumper', topCol: 'mustard', bottom: 'pleated', bottomCol: 'navy', outer: 'denim', outerCol: 'denim', shoes: 'hightops', shoesCol: 'white', bag: 'backpack', bagCol: 'rust', build: 'average' }, say: ['It\u2019s a short cut. My mother thinks I go by the bridge.', 'They\u2019re nicer here than on the bridge.', 'The big one on the door asked what I was reading. We\u2019ve been arguing for a week.'] },
  { id: 'by-drunk', name: 'A happy man', q: 'lamps', h: [21, 3], look: { skin: 's0', hair: 'mullet', hairCol: 'h3', eyes: 'closed', brows: 'soft', mouth: 'laugh', facial: 'moustache', marks: 'rosy', top: 'shirt', topCol: 'coral', outer: 'blazer', outerCol: 'grey', bottom: 'trousers', bottomCol: 'tan', shoes: 'shoe', shoesCol: 'chocolate', build: 'stout' }, say: ['I have been asked to leave by a philosopher!', 'Do you know, I love this street. It\u2019s the only place in town they\u2019ll tell you straight you\u2019re boring.', 'Which way\u2019s down?'] },
  { id: 'by-washer', name: 'A woman with two buckets', q: 'poor', marrish: 1, h: [6, 20], look: { skin: 's9', hair: 'bun', hairCol: 'h1', eyes: 'dot', brows: 'thick', mouth: 'small', marks: 'none', top: 'tee', topCol: 'sage', outer: 'apron', outerCol: 'grey', bottom: 'midi', bottomCol: 'tweed', shoes: 'wellies', shoesCol: 'forest', hat: 'headscarf', hatCol: 'mustard', build: 'average' }, say: ['One pump. Four hundred of us. You do the sum, I\u2019m carrying.', 'Don\u2019t help. It slops. Well, all right, that side.', 'If it freezes we send the tallest.', 'Dry feet to you.'] },
  { id: 'by-smoker', name: 'A man on an upturned crate', q: 'poor', marrish: 1, h: [8, 22], pose: 'sit', look: { skin: 's4', hair: 'hightop', hairCol: 'h5', eyes: 'sleepy', brows: 'bushy', mouth: 'neutral', facial: 'full', marks: 'none', top: 'tank', topCol: 'grey', outer: 'gilet', outerCol: 'chocolate', bottom: 'trousers', bottomCol: 'olive', shoes: 'boot', shoesCol: 'black', hat: 'flatcap', hatCol: 'grey', build: 'slim' }, say: ['Dockside took on forty this morning. They asked us all to spell our names.', 'I had a garden on the marsh that floated. If you didn\u2019t like your neighbours you untied it.', 'That\u2019s the third time you\u2019ve been past. Either you\u2019re lost or you\u2019re from the council.'] },
  { id: 'by-parcel', name: 'A woman with a parcel', q: 'poor', h: [9, 19], look: { skin: 's2', hair: 'bob', hairCol: 'copper', eyes: 'round', brows: 'soft', mouth: 'small', marks: 'freckles', dress: 'tea', dressCol: 'rust', outer: 'raincoat', outerCol: 'teal', shoes: 'chelsea', shoesCol: 'black', build: 'slim' }, say: ['Fetching my good coat. It lives at the pawnshop, it comes home for Sundays.', 'I\u2019m not Marrish, I just married it. My sister sends her letters to the post office now. So the postman won\u2019t know.', 'Rent\u2019s Friday. What\u2019s today? Oh, don\u2019t say.'] },
  { id: 'by-lad', name: 'A young man with wet hair', q: 'poor', marrish: 1, h: [12, 23], look: { skin: 's8', hair: 'fringe', hairCol: 'h0', eyes: 'almond', brows: 'straight', mouth: 'smirk', marks: 'none', top: 'jersey', topCol: 'red', bottom: 'joggers', bottomCol: 'navy', shoes: 'trainer', shoesCol: 'grey', build: 'slim' }, say: ['Three rounds with Dav. I won the bit where we shook hands.', 'They asked my trade. I said astronomer. They wrote down "labourer". They\u2019d already written it down.', 'You\u2019re all right. You looked me in the face before you looked at my pockets.'] },
]);
const _crBy = (id) => CR_CROWD.find(c => c.id === id);

/* ---------- where everyone is ---------- */
function _crHoursOk(h, r) { return !r || (r[0] < r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]); }
/** A small errand now and then: out along the street, a word, and back. The same for everybody, from the clock alone. */
function _crErrand(id, home, q, busy, now) {
  const T = 210 + (gardenHash('crt|' + id) >>> 0) % 190, ph = (now / 1000 + (gardenHash('crp|' + id) >>> 0) % 997) % T, n = Math.floor((now / 1000 + (gardenHash('crp|' + id) >>> 0) % 997) / T), goes = busy ? n % 3 === 0 : true, uses = Object.keys(CR_USE).filter(u => CR_USE[u][0] === q); if (!goes || !uses.length) return null; const to = crBeside(uses[(gardenHash('cru|' + id + n) >>> 0) % uses.length], 0, ((gardenHash('crx|' + id + n) >>> 0) % 40) / 10 - 2, 1.2); if (!to.ok || Math.hypot(to.x - home.x, to.y - home.y) < 4 || Math.hypot(to.x - home.x, to.y - home.y) > 46) return null;
  const pts = gardenFolkPathKept(home, to); if (!pts) return null; let len = 0, p = home; for (const a of pts) { len += Math.hypot(a.x - p.x, (a.y - p.y) * .8); p = a; } const v = 1.25, w = len / v, stay = 14 + n % 5 * 5, t0 = busy ? T * .45 : 6; if (len > 80) return null; const t = ph - t0; if (t < 0 || t > w * 2 + stay) return null;
  if (t < w) { const q2 = gardenFolkAlong(home, pts, t / w); return { x: q2.x, y: q2.y, yaw: Math.atan2(q2.hx, q2.hy * .8), speed: v, pose: 'idle' }; } if (t < w + stay) return { x: to.x, y: to.y, yaw: .3, speed: 0, pose: ['look', 'idle', 'talk', 'cold'][n % 4] }; const q3 = gardenFolkAlong(home, pts, 1 - (t - w - stay) / w); return { x: q3.x, y: q3.y, yaw: Math.atan2(-q3.hx, -q3.hy * .8), speed: v, pose: 'idle' };
}
function _crStreetMake() {
  const out = []; if (typeof _gw === 'undefined' || !_gw.on || !crPlan()) return out; const h = crHour(), now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), near = (p) => Math.hypot(p.x - _gw.px, p.y - _gw.py) < 58;   // clock-ok: where somebody is on their round
  for (const id in CR_FOLK) { const r = crNow(id, h); if (!r) continue; const p = crBeside(r.use, r.n, r.dx, r.dy); if (!p.ok || !near(p)) continue; const e = { id, who: id, x: p.x, y: p.y, hx: p.x, hy: p.y, yaw: .2 + ((gardenHash('cry|' + id) >>> 0) % 100 - 50) / 110, speed: 0, pose: r.pose, q: CR_FOLK[id].q }; out.push(e); }
  for (const c of CR_CROWD) { if (!_crHoursOk(h, c.h)) continue; const k = (gardenHash('crc|' + c.id) >>> 0), uses = Object.keys(CR_USE).filter(u => CR_USE[u][0] === c.q), p = crBeside(uses[k % uses.length], 0, (k >> 4) % 5 - 2.4, 1 + (k >> 8) % 3 * .5); if (!p.ok || !near(p)) continue; out.push({ id: c.id, who: c.id, x: p.x, y: p.y, hx: p.x, hy: p.y, yaw: .1, speed: 0, pose: c.pose || 'idle', q: c.q, by: 1 }); }
  void now; return out;
}
/** Up to date with the clock: cheap, asked every frame by whoever draws them. */
function crStreetList() {
  if (typeof _gw === 'undefined' || !_gw.on) return []; const now = typeof _gdNow === 'function' ? _gdNow() : Date.now();   // clock-ok: where somebody is on their round
  if (performance.now() - _crs.at > 1500) { _crs.at = performance.now(); _crs.L = _crStreetMake(); for (const s of _crs.L) s.walk = s.pose === 'sit' && s.by ? null : 1; }
  for (const s of _crs.L) { if (!s.walk) continue; const e = _crTalkingTo === s.id ? null : _crErrand(s.id, { x: s.hx, y: s.hy }, s.q in CR_HEART ? s.q : 'town', !s.by, now); if (e) { s.x = e.x; s.y = e.y; s.speed = e.speed; s.now = e.pose; if (e.speed) s.dir = e.yaw; else s.dir = null; } else if (_crTalkingTo !== s.id) { s.x = s.hx; s.y = s.hy; s.speed = 0; s.now = s.pose; s.dir = null; } else s.speed = 0; }
  const T = _cr.task, L = _crs.L.filter(s => !T || s.id !== T.Q.who); if (T && T.pts) L.push({ id: T.Q.who, who: T.Q.who, x: T.x, y: T.y, yaw: T.yaw, dir: T.yaw, speed: T.look > 0 ? 0 : T.speed, now: T.look > 0 ? 'look' : 'idle', pose: 'idle', task: 1 }); return L;
}
let _crTalkingTo = '';
function crStreetTick() {
  if (typeof _gw === 'undefined' || !_gw.on) return; const flat = !(window.GardenVale3D && GardenVale3D.on && GardenVale3D.on()), L = crStreetList(), seen = new Set(); if (_crTalkingTo && !_wd.talk) _crTalkingTo = '';
  try { gardenFolkPathPump(1); } catch (e) { /* in its own time */ }
  if (flat) for (const s of L) { seen.add(s.id); let S = _crs.spr.get(s.id); if (!S) { try { S = wdSprite({ id: 'cr-' + s.id, x: s.x, y: s.y, still: false, hit: .7, hitUp: 18, label: _crNameOf(s.id), cursor: 'hand', ground: true, svg: gardenActorSized(crPortrait(s.who)), lift: 0, update() { const q = _crs.L.find(o => o.id === s.id); if (q) { this.x = q.x; this.y = q.y; } }, onClick: () => crTalk(s.id) }); _crs.spr.set(s.id, S); } catch (e) { /* no stage */ } } }
  for (const [id, S] of _crs.spr) if (!seen.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _crs.spr.delete(id); }
  _crDayWord();
}
function crStreetEnd() { for (const S of _crs.spr.values()) try { S.remove(); } catch (e) { /* gone */ } _crs.spr.clear(); _crs.L = []; _crs.at = 0; if (_cr.task) crFollowEnd('left'); }
function _crNameOf(id) { const b = _crBy(id); return b ? b.name : CR_FOLK[id] ? CR_FOLK[id].name : CR_EXTRA[id] ? CR_EXTRA[id].name : id; }


/* ---------- what is on ---------- */
/** Every open thing whose place is here: cases first, then the night's own. */
function _crOpenNow() {
  if (performance.now() - _crs.rowsAt < 700 && _crs.rows) return _crs.rows; _crs.rowsAt = performance.now(); const out = [], dark = usDark(), h = crHour();
  if (dark) for (const [id, s] of CR_STEPS) { if (crSeen(id) || s.follow && crGet('f.' + s.follow) === 'done' || !crNeed(s.need) || !_crHoursOk(h, s.h)) continue; if (!s.follow && !US_SCENES[id]) continue; if (US_SCENES[id] && usMine('ofd.' + id) === _wdToday()) continue; out.push([id, s, 0]); }
  for (const [id, s] of CR_NIGHT) { if (!US_SCENES[id] || !crNeed(s.need) || !_crHoursOk(h, s.h)) continue; const last = crMine('seen.' + id); if (last && _wdDaysBetween(last, _wdToday()) < (s.days || 3)) continue; if (s.odds && (gardenHash('crn|' + id + _wdToday()) >>> 0) % 100 >= s.odds) continue; out.push([id, s, 1]); }
  return _crs.rows = out;
}
function _crStepAt(s) { if (s.who) { const p = _crs.L.find(q => q.id === s.who); if (p) return { x: p.x, y: p.y, ok: true }; } return s.at ? crBeside(s.at[0], s.at[1] || 0, s.at[2] || 0, s.at[3] || 0) : { ok: false }; }
function _crStepGo(id, s) { wdTalkClose(true); if (s.follow) return crFollow(s.follow); return usScenePlay(id); }
function crActRows(px, py) {
  const out = []; if (usSceneBusy() || _usp.card || _usRole() === 'look' || _cr.task) return out; const at = (p, r) => p.ok && Math.hypot(p.x - px, (p.y - py) * 1.3) <= r;
  for (const [id, s, light] of _crOpenNow()) { const p = _crStepAt(s); if (!at(p, s.r || (light ? 3.4 : 4.2))) continue; out.push({ key: 'cr:go-' + id, act: 'talk', words: s.label, name: '', x: p.x, y: p.y, promptY: p.y - 1.7, pri: light ? .95 : at(p, 2.6) ? 3.2 : 1.5, reach: 6, run: () => { _crStepGo(id, s); return true; } }); if (out.length > 1) break; }
  for (const s of _crs.L) if (Math.hypot(s.x - px, (s.y - py) * 1.3) <= 2.1) out.push({ key: 'cr:who-' + s.id, act: 'talk', words: 'Talk to ' + _crShort(s.id), name: _crNameOf(s.id), x: s.x, y: s.y, promptY: s.y - 1.7, pri: .8, run: () => crTalk(s.id) }); return out;
}
function _crShort(id) { const b = _crBy(id); if (b) return b.name[0].toLowerCase() + b.name.slice(1); return _crNameOf(id).replace(/^(Constable|Sergeant|Captain) \w+ /, '$1 '); }
/** What to do next in a case: the first line whose need is met. */
function crHint(c) { for (const [need, words] of CR_HINTS[c] || []) if (crNeed(need)) return words; return ''; }
function crHints() { return Object.keys(CR_HINTS).filter(c => crCase(c) && !crEnded(c)).map(c => crHint(c)).filter(Boolean); }
function _crDayWord() { if (!usDark() || usSceneBusy() || _usp.card || _wd.talk || _cr.task) return; const L = crHints(); if (!L.length || crMine('hint') === _wdToday()) return; const a = crWhere('heart:lamps'), b = crWhere('heart:poor'); if (![a, b].some(p => p.ok && wdNear(p.x, p.y, 34))) return; crMineSet('hint', _wdToday()); gardenToast(L[0], { icon: 'notebook-pen' }); }

/* ---------- the card ---------- */
function crTalk(id) {
  const s = _crs.L.find(q => q.id === id), at = s ? { x: s.x, y: s.y } : { x: _gw.px, y: _gw.py }, b = _crBy(id); _crTalkingTo = id;
  if (b) { const n = (Number(crMine('b.' + id)) || 0) + 1; crMineSet('b.' + id, n); wdTalk({ name: b.name, art: crPortrait(id), lines: [b.say[(n - 1) % b.say.length]], actions: [], at }); return true; }
  const F = CR_FOLK[id]; if (!F) return false; if (crRegard(id) < 3 && crRegard(id) > -3) crRegardMove(id, 1, 'talk-' + id);
  wdTalk({ name: F.name, art: crPortrait(id), lines: [crLine(id)], actions: _crActs(id), at, bye: crTerms(id) === 'cold' ? 'Go' : 'Goodnight' }); return true;
}
function _crActs(id) {
  const out = [], cold = crTerms(id) === 'cold'; for (const [sid, s] of _crOpenNow()) if (s.who === id) out.push({ label: s.label, primary: !out.length, run: () => _crStepGo(sid, s) });
  if (cold) { out.push({ label: 'Say you were wrong', run: (T) => { crRegardMove(id, 1, 'sorry-' + id); T.say(_CR_SORRY[(gardenHash(id + _wdToday()) >>> 0) % _CR_SORRY.length], []); } }); return out; }
  for (const c in CR_ASKS) { const K = CR_ASKS[c], w = K.who[id]; if (w && crNeed(K.on) && crGet('f.' + K.flag + id) == null) out.unshift({ label: K.label, primary: true, run: (T) => { const yes = crNeed(w[0]); crFlag(K.flag + id, yes ? 'yes' : 'no'); T.say(yes ? w[1] : w[2], [{ label: yes ? 'Thank them' : 'Say \u201call right\u201d', run: (T2) => T2.close ? T2.close() : T2.say(yes ? 'Ten o\u2019clock, then.' : 'Mind how you go.', []) }]); } }); }
  const W = crWords(id), asks = W.ask.filter(a => crNeed(a.need)); if (id === 'pearl' && usDark() && crHints().length) asks.unshift({ label: 'what people are saying', lines: crHints(), n: 'p' });
  const list = () => asks.map(a => ({ label: 'Ask ' + a.label, run: (T) => { const k = 'q.' + id + '.' + a.n, n = Number(crMine(k)) || 0; crMineSet(k, n + 1); T.say(a.lines[n % a.lines.length], [{ label: 'Ask something else', run: (T2) => T2.say('What about?', list().slice(0, 6)) }]); } }));
  if (asks.length) out.push(asks.length <= 2 && out.length < 2 ? list()[0] : { label: 'Ask something', run: (T) => T.say('What about?', list().slice(0, 6)) }); if (asks.length === 2 && out.length < 3) out.push(list()[1]);
  for (const a of W.act) if (crNeed(a.need) && CR_KIND[a.id] && crMine('k.' + a.id) !== _wdToday()) out.push({ label: a.label, run: (T) => _crKindGo(id, a.id, T) }); return out;
}
const _CR_SORRY = ['They think about it. You can see them deciding what it costs.', 'That\u2019s a word. I\u2019ve got a drawer of those.', 'Come back tomorrow and say it again. We\u2019ll see if it keeps.'];

/* ---------- small jobs: something for your hands, and a line at the end that nobody says to a stranger ---------- */
const CR_KIND = Object.freeze({
  pans: { t: 'Forty bowls and one brush', ask: 'Press when the brush is over the burnt bit.', good: ['That\u2019s off.', 'Clean. She holds it to the light.', 'Again.', 'You can see your face in it. It looks tired.'], bad: ['Soap in your sleeve.', 'She takes it back and does that bit herself.'], end: ['She doesn\u2019t say thank you. She puts a bowl in front of you, with a spoon already in it.', 'Amma counts the bowls twice. \u201cForty,\u201d she says, as if you\u2019d told her something nice.'], eff: { kind: 'poor', health: 2, trust: 1 } },
  tin: { end: ['The coins make a noise. She waits until you have stopped looking at the tin. \u201cBarley,\u201d she says. \u201cThat\u2019ll be barley.\u201d'], pay: 5, eff: { kind: 'poor', health: 1, trust: 1 } },
  bag: { t: 'Hold the bag', ask: 'Lean in as the punch lands.', good: ['The chain rings.', 'He grins at you round the side.', 'You felt that in your teeth.', 'Good. You didn\u2019t step back.'], bad: ['You step back. Everyone does.', 'The bag wins that one.'], end: ['He stops, and steadies the bag with one hand. \u201cMost people shut their eyes,\u201d he says. \u201cYou only shut one.\u201d'], eff: { kind: 'poor', trust: 1 } },
  solder: { t: 'Hold the lamp still', ask: 'Press when the light is on the joint.', good: ['The metal runs.', '\u201cLovely.\u201d', 'A small smoke, straight up.', 'It holds.'], bad: ['Dark. \u201cI\u2019ll guess, then.\u201d', 'Your arm wanders off.'], end: ['He taps the kettle. It rings like a kettle. \u201cHalf of that\u2019s yours,\u201d he says. \u201cThe half that doesn\u2019t leak.\u201d'], eff: { kind: 'poor', homes: 1, trust: 1 } },
  song: { t: 'Write it down as she sings it', ask: 'Press on the beat.', good: ['A line about reeds.', 'A line about a priest. You spell it carefully.', 'She waits for your pencil.', 'The chorus.'], bad: ['You\u2019ve missed a word. She says it was the rude one.', 'She sings it again, slower, as if to a dog.'], end: ['You read it back to her. She listens with her eyes shut. \u201cWho wrote that?\u201d she says. \u201cIt\u2019s good.\u201d'], eff: { kind: 'poor', trust: 2 } },
  bandage: { t: 'Roll them tight', ask: 'Press as the edge comes round.', good: ['Tight.', 'She takes it without looking. That\u2019s praise.', 'Six.', 'A small white drum.'], bad: ['It telescopes.', 'It unrolls right across the floor and under the bed.'], end: ['She lines them up in the cabinet, and stands looking at a full shelf for longer than a shelf needs.'], eff: { kind: 'poor', health: 2 } },
  mangle: { t: 'Turn the mangle', ask: 'Press as the sheet goes in.', good: ['Water down your boots. It\u2019s hot, at least.', 'Flat as a page.', 'Mind your thumb!', 'She\u2019s singing. She\u2019s dreadful.'], bad: ['A button goes off like a shot.', 'The sheet comes out with an ear on it.'], end: ['\u201cLook at that,\u201d says Orsolya, holding your hands up to the lamp. \u201cTen minutes. Ruined. Welcome.\u201d'], eff: { kind: 'poor', health: 1, trust: 1 } },
  hot: { pay: 3, end: ['He holds the cup with both hands and doesn\u2019t drink it for a while. \u201cIt\u2019s to keep,\u201d he says. \u201cFor a minute.\u201d'], eff: { kind: 'poor', health: 1 } },
  step: { t: 'Hold the plank', ask: 'Press as the hammer falls.', good: ['In.', 'In. He\u2019s quick when nobody\u2019s watching.', 'Level.', 'He stands on it. It holds.'], bad: ['Bent. He straightens it. He straightens all of them.', 'That was nearly your thumb.'], end: ['He goes up and down it three times. \u201cGood evening,\u201d he says to the street, from the top.'], eff: { kind: 'poor', homes: 2 } },
  pins: { t: 'Pins, in order', ask: 'Press as she holds out her hand.', good: ['Pin.', 'Pin. She doesn\u2019t look round.', 'Pin.', 'She bites the thread.'], bad: ['Wrong end.', '\u201cOw. Whose side are you on?\u201d'], end: ['She turns the hem out for you to see. \u201cNobody\u2019ll ever look there,\u201d she says. \u201cThat\u2019s where you find out about a person.\u201d'], eff: { kind: 'poor', trust: 1 } },
  sweep: { t: 'Sweep the ring', ask: 'Press at the end of each stroke.', good: ['Sawdust, a button, a tooth.', 'Corner done.', 'He nods from the ropes.', 'You could eat off it. You wouldn\u2019t.'], bad: ['You\u2019ve swept it back.', 'It\u2019s in your eyes.'], end: ['Gannet leans on the ropes. \u201cBest corner work I\u2019ve seen this year,\u201d he says. \u201cAnd I\u2019ve had a finalist.\u201d'], eff: { kind: 'poor', trust: 1 } },
  barrel: { t: 'Down four steps, with a barrel', ask: 'Press at each step.', good: ['One.', 'Two. It gurgles.', 'Three. \u201cDon\u2019t shake it, it\u2019ll think it\u2019s gin.\u201d', 'Down.'], bad: ['It goes without you, a little.', 'Your back says something.'], end: ['He pours you one on the house. It\u2019s cold tea. He watches your face with great attention.'], eff: { kind: 'poor', trust: 1 } },
  rentbook: { t: 'Read her the figures', ask: 'Press as her pen comes down.', good: ['Eleven doors.', 'March: up four.', 'April: up four again, \u201cfor paint\u201d.', 'There is no paint.'], bad: ['Wrong column.', '\u201cThat\u2019s the coal.\u201d'], end: ['She rules a line under it. \u201cHe takes a third more than the hill pays,\u201d she says. \u201cFor less wall. I like it to be written down. It stops me thinking I\u2019m imagining it.\u201d'], eff: { kind: 'lamps', homes: 1, trust: 1 } },
  hat: { end: ['It\u2019s green, with one stitch showing. She steps back, tilts it a finger\u2019s width, steps back again. \u201cThere you are,\u201d she says. \u201cI knew you were in there.\u201d'], eff: { kind: 'lamps', trust: 1 } },
  pages: { t: 'Turn when he breathes', ask: 'Press at the end of the line.', good: ['Turn.', 'Turn. He\u2019s smiling at the wrong bit.', 'Turn.', 'The last one. He holds it a long time.'], bad: ['Too early. He sings the page number.', 'Late. He makes something up. It\u2019s better.'], end: ['He shuts the piano lid. \u201cNobody\u2019s ever turned for me before,\u201d he says. \u201cI usually just learn it.\u201d'], eff: { kind: 'lamps', trust: 1 } },
  book: { end: ['He weighs your book in his hand before he opens it. \u201cI\u2019ll have it back by Thursday,\u201d he says. \u201cWith questions.\u201d'], eff: { kind: 'lamps', safety: 1 } },
  exam: { end: ['\u201cSection nine, two or more persons, for the purposes of.\u201d She has it by heart, with the commas. At the end she says, quite quietly, \u201cFor the purposes of what? They never do say.\u201d'], eff: { kind: 'lamps', trust: 1 } },
  chess: { end: ['He wins in eleven. He turns the board round, and has you win it from his side, and explains why you did.'], eff: { kind: 'lamps', trust: 1 } },
  cups: { t: 'Cups', ask: 'Press as she hands you one.', good: ['Dry.', 'Dry. This one\u2019s got a mayor\u2019s teeth marks.', 'Dry.', 'All twelve, in a row.'], bad: ['Eleven cups.', 'That one had tea in it.'], end: ['She hangs the cloth up. \u201cYou\u2019ve done that before,\u201d she says. \u201cYou don\u2019t talk while you\u2019re doing it.\u201d'], eff: { kind: 'lamps', health: 1 } },
  ladle: { t: 'Ladle', ask: 'Press when the bowl is under it.', good: ['A full one.', '\u201cGod bless.\u201d He means the soup.', 'Down to the bottom, where the carrots are.', 'Next.'], bad: ['His cuff. He says it needed a wash.', 'Half. He looks at the half. You fill it.'], end: ['Clemence turns the lamp down. \u201cForty-three,\u201d she says. \u201cAnd nobody converted. A good night.\u201d'], eff: { kind: 'lamps', health: 2 } },
  clocks: { t: 'Wind them, not too tight', ask: 'Press as the spring takes.', good: ['Tick.', 'Tick. That was somebody\u2019s wedding.', 'Tick.', 'All together. She lifts one finger, and listens.'], bad: ['It strikes nine at you.', 'That one hasn\u2019t gone since the war.'], end: ['\u201cThey don\u2019t get redeemed if they\u2019ve stopped,\u201d says Delphine. \u201cPeople see it and think, oh, well, then.\u201d'], eff: { kind: 'lamps', trust: 1 } },
  beat: { end: ['You go down as far as the pump and back. Two people cross over. One says good evening, to you, and then, after a moment, to her. She writes it in her book. \u201cIncident,\u201d she says.'], eff: { kind: 'poor', safety: 1, trust: 1 } },
  chips: { end: ['He gives you the good ones, off the top. You both look at the canal. \u201cIf I say nothing,\u201d says Plumm, \u201cis that a kind of saying something?\u201d He seems to want to know.'], eff: { kind: 'lamps', trust: 1 } },
});
function _crCoins() { try { return Number(gardenWallet().coins) || 0; } catch (e) { return 0; } }
function _crKindGo(who, id, T) {
  const K = CR_KIND[id], fin = (n) => { if (n < 0) return; crMineSet('k.' + id, _wdToday()); crRegardMove(who, n >= 3 || K.t == null ? 2 : 1, 'job-' + id); crAsk('effect', { k: 'job-' + id }); const e = K.end[(gardenHash(id + _wdToday()) >>> 0) % K.end.length]; if (K.t) wdTalk({ name: _crNameOf(who), art: crPortrait(who), lines: [e], actions: [], at: { x: _gw.px, y: _gw.py }, bye: 'Goodnight' }); else T.say(e, []); };
  if (K.pay) { if (_crCoins() < K.pay) { T.say('You turn out your pockets. It is the thought, and they both know it.', []); return; } _gdLed('pl', { c: -K.pay, n: 1, w: 'cr-' + id }); _gdSave(); }
  if (K.t) { wdTalkClose(true); crSteadyCard({ title: K.t, ask: K.ask, good: K.good, bad: K.bad }, fin); } else fin(4);
}
