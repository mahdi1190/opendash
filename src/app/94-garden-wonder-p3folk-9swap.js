/* ============================================================
   FOLK TO PLAY WITH, step 9: swap-jobs day (1 April). Everyone does someone else's job, badly (the planner gives each one the other's
   round, found near their own home: valeP3Block, P3_SWAP): Pip reads the boards with Bramble's map roll; Bramble fishes off the end of
   the pier; Tam fusses round the bees with Quince's jar; Quince digs; the angler does the post round with a satchel, slowly; Perpetua sits
   by the water with a rod; Thistle and Wick swap their nights; Hollin "asked, and nobody wanted mine". Everyone has a line about it. A sign
   on the shop's door in Tam's writing: "PRICES ALL WRONG TODAY" (a joke: no price changes). Any notice board offers "Take a job": do the
   post (three letters to three of the folk, wherever they are: a mark over each when you are near) or light the lamps at dusk (three lamps
   near the village).
   Rewards: each job +1 friendship with whoever's job it was (the post is Perpetua's, the lamps Wick's) and 1 XP; the first swap day, an
   odd-job sign for your garden. Friends: the day is the date, so friends see it all; a friend can take a job too (their own rewards).
   Saved: p3sw.<year> ({ job, to: [the three], done: [given], lit: [lamp ids], ok }), p3swl.<id> (their line said today).
   The boards' line for the lane's days (a birthday, a chore, swap day) is here too.
   ============================================================ */
const _p3s = { sign: null, glows: [] };
function _p3sOn(m) { return !!m && p3MonthDay(m.today) === P3_SWAP_DAY; }
function _p3sYear(m) { return String(m.today).slice(0, 4); }
function _p3sJob(m) { const W = _p3W(), j = W['p3sw.' + _p3sYear(m)]; return j && typeof j === 'object' ? j : null; }
p3On('acc', (day, map) => { if (p3MonthDay(day) !== P3_SWAP_DAY) return; for (const [id, prop] of Object.entries(P3_SWAP_PROP)) map.set(id, (map.get(id) ? map.get(id) + ',' : '') + prop); });
p3On('talk', (row, F, m, lines) => {
  if (!_p3sOn(m)) return;
  const W = _p3W(), k = 'p3swl.' + row.id; if (W[k] === m.today) return;
  const L = P3_SWAP_WORDS[row.id]; if (!L) return;
  lines.push(L[p3Seed('swap', row.id + m.today) % L.length]); W[k] = m.today; _p3Save();
});
/* ---------- the sign on the shop's door (the shop kind's own door, by its drawn footprint) ---------- */
function _p3sShop() {
  let P = null; try { P = p3Square(); } catch (e) { P = null; }
  let best = null, bd = 1e9;
  try { for (const t of gardenAffordThings()) { if (t.kind !== 'stall' || !t.static) continue; let row = null; try { row = (gardenIslandData().static || []).find(q => q.id === t.id) || null; } catch (e) { row = null; } if (!row || !row.door || !Number.isFinite(row.door.x)) continue; const d = P ? Math.hypot(t.x - P.cx, t.y - P.cy) : 0; if (d < bd) { bd = d; best = { t, door: { x: row.door.x + 0.5, y: row.door.y + 0.5 } }; } } } catch (e) { return null; }
  return best;
}
function _p3sSignSvg() {
  const A = GART, wood = _vkTone('#8a6a46');
  let s = _vkFoot(12, 'p3ss', true) + _vkPole(0, -40, '#7a5a3a');
  s += `<g transform="translate(0 -40) rotate(-7)">` + A.P(wood[1], A.rrect(-20, -11, 40, 20, 2)) + A.P('#f4ecd8', A.rrect(-18.6, -9.6, 37.2, 17.2, 1.6));
  s += `<text x="0" y="-2.4" text-anchor="middle" font-size="6.2" font-family="Georgia,serif" font-weight="700" fill="#a8442e" transform="rotate(2)">PRICES ALL</text><text x="-1" y="5" text-anchor="middle" font-size="6.2" font-family="Georgia,serif" font-weight="700" fill="#a8442e" transform="rotate(-3)">WRONG TODAY</text>`;
  s += A.S('#5a3a22', 0.6, 'M10 6.6q3 1 5 -1', 0.8) + '<text x="13" y="8.6" font-size="3.4" font-family="Georgia,serif" font-style="italic" fill="#5a3a22">Tam</text></g>';
  return s;
}
function _p3sSignUp(m) {
  const want = _p3sOn(m) && typeof gardenFolkLive === 'function' && (gardenFolkLive() || m.visit);
  if (!want) { if (_p3s.sign) { try { _p3s.sign.remove(); } catch (e) { /* gone */ } _p3s.sign = null; } return; }
  if (_p3s.sign) return;
  const sh = _p3sShop(); if (!sh) return;
  const at = p3NoFolk(() => { for (const [dx, dy] of [[1.15, 0.45], [-1.15, 0.45], [1.5, 0.9], [-1.5, 0.9]]) { const x = sh.door.x + dx, y = sh.door.y + dy; if (p3StandOk(x, y)) return { x, y }; } return null; });
  if (!at) return;
  try { _p3s.sign = wdSprite({ id: 'p3s-sign', x: at.x, y: at.y, still: true, ground: true, hit: 0.4, hitUp: 10, label: 'A sign in Tam’s writing', cursor: 'hand', svg: _p3sSignSvg(), onClick: () => wdWhisper('“PRICES ALL WRONG TODAY.” The prices are exactly the same. Tam is very pleased with it.', 5000), update() { } }); } catch (e) { /* no stage */ }
}
/* ---------- the jobs: at any notice board ---------- */
p3On('rows', (px, py) => {
  const m = _p3.m; if (!_p3sOn(m)) return [];
  const out = [], job = _p3sJob(m);
  try {
    if (!job) { for (const t of gardenAffordThings()) { if (t.kind !== 'notice-board' || Math.hypot(t.x - px, (t.y - py) * 1.3) > 2.4) continue; out.push({ key: 'p3s-job', act: 'p3', src: 'p3sj:' + t.id, run: () => _p3sTake(m), words: P3_SWAP_SAY.takeJob, x: t.x, y: t.y, promptY: t.y - 2.6, pri: 0.65 }); break; } }
    else if (job.job === 'post' && !job.ok) { for (const id of job.to) { if (job.done.includes(id)) continue; const V = m.visit ? (typeof _vfg !== 'undefined' ? _vfg.V.get(id) : null) : p3V(id); if (!V || !V.S || Math.hypot(V.x - px, (V.y - py) * 1.3) > 2.2) continue; out.push({ key: 'p3s-give:' + id, act: 'p3', src: 'p3sg:' + id, run: () => _p3sGive(id, m), words: P3_SWAP_SAY.give(p3Lower(id)), x: V.x, y: V.y, promptY: V.y - 2.4, pri: 1 }); } }
    else if (job.job === 'lamps' && !job.ok) { if (!(m.tod === 'dusk' || m.tod === 'evening' || m.tod === 'night')) return out; for (const t of _p3sLamps(m)) { if (job.lit.includes(t.id) || Math.hypot(t.x - px, (t.y - py) * 1.3) > 1.8) continue; out.push({ key: 'p3s-lamp:' + t.id, act: 'p3', src: 'p3sl:' + t.id, run: () => _p3sLight(t, m), words: P3_SWAP_SAY.light, x: t.x, y: t.y, promptY: t.y - 2.4, pri: 1 }); } }
  } catch (e) { /* no rows */ }
  return out;
});
/** A job is taken. With a friend here it is one job for the two of you: the same letters, the same lamps, and whatever either of you does is done
 *  (coBoth 'swap': post.<who>_<who>_<who> | lamps | gave.<who> | lit.<which>). Each is thanked and paid on their own page. */
function _p3sBegin(m, job, to) { _p3W()['p3sw.' + _p3sYear(m)] = { job, to, done: [], lit: [] }; _p3Save(); coBoth('swap', job + (to.length ? '.' + to.join('_') : '')); }
coBothOn('swap', (v, row) => {
  const m = _p3M(), [what, a] = String(v).split('.'); if (!m || !_p3sOn(m)) return; const job = _p3sJob(m), A = _gll.actors.get(row && row.w || 0), who = A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend';
  if (what === 'post' || what === 'lamps') { if (job) return; const to = String(a || '').split('_').filter(id => VALE_FOLK_ROW.has(id)).slice(0, 3); if (what === 'post' && !to.length) return; _p3W()['p3sw.' + _p3sYear(m)] = { job: what, to, done: [], lit: [] }; _p3Save(); p3Toast(what === 'post' ? `${who} has taken the post for today: letters for ${to.map(p3Lower).join(', ')}. Take one of them.` : `${who} has taken the lamps for tonight. Light one of the three.`, 'users'); return; }
  if (!job || job.ok) return; if (what === 'gave' && job.job === 'post' && job.to.includes(a) && !job.done.includes(a)) { job.done.push(a); _p3Save(); p3Toast(`${who} has given ${p3Lower(a)} their letter.`, 'users'); if (job.done.length >= job.to.length) _p3sDone(m, 'post'); }
  if (what === 'lit' && job.job === 'lamps') { const t = _p3sLamps(m)[Number(a)]; if (!t || job.lit.includes(t.id)) return; job.lit.push(t.id); _p3Save(); if (job.lit.length >= 3) _p3sDone(m, 'lamps'); }
});
function _p3sTake(m) {
  try { wdTalk({ name: 'Swap-jobs day', lines: [P3_SWAP_SAY.board, P3_SWAP_SAY.jobs], at: { x: _gw.px, y: _gw.py }, bye: 'Not today', actions: [
    { label: P3_SWAP_SAY.post, primary: true, run: (T) => { const here = (m.visit ? [...(typeof _vfg !== 'undefined' ? _vfg.V.keys() : [])] : (typeof _p3fRows === 'function' ? _p3fRows(m) : [])).filter(id => id !== 'perpetua' && id !== 'angler'); const to = here.sort((a, b) => p3Seed(a, m.today) - p3Seed(b, m.today)).slice(0, 3); if (!to.length) { T.say('There is nobody about to take letters to just now. Try again later.', []); return; } _p3sBegin(m, 'post', to); T.say(P3_SWAP_SAY.postGot, []); } },
    { label: P3_SWAP_SAY.lamps, run: (T) => { if (_p3sLamps(m).length < 3) { T.say('There are not enough lamps near the village for this job. Do the post instead?', []); return; } _p3sBegin(m, 'lamps', []); T.say(m.tod === 'dusk' || m.tod === 'evening' || m.tod === 'night' ? P3_SWAP_SAY.lampsGot : P3_SWAP_SAY.lampsGot + ' ' + P3_SWAP_SAY.notYet, []); } },
  ] }); } catch (e) { /* the board is still there */ }
}
function _p3sGive(id, m) {
  const job = _p3sJob(m); if (!job || job.done.includes(id)) return;
  job.done.push(id); _p3Save(); if (job.to.includes(id)) coBoth('swap', 'gave.' + id);
  const V = p3V(id); if (V) { V.mark = false; V.drawn = ''; }
  try { wdTalk({ name: p3Name(id), art: p3Art(id), lines: [P3_SWAP_SAY.gave(p3Name(id))], actions: [], at: V ? { x: V.x, y: V.y } : null, bye: 'You’re welcome' }); } catch (e) { /* fine */ }
  p3Friend(id, 1, 'swapletter.' + id);
  if (job.done.length >= job.to.length) _p3sDone(m, 'post');
}
function _p3sLamps(m) {
  let P = null; try { P = p3Square(); } catch (e) { P = null; }
  const c = P ? { x: P.cx, y: P.cy } : GARDEN_WORLD.start ? { x: GARDEN_WORLD.start.x, y: GARDEN_WORLD.start.y } : null; if (!c) return [];
  let T = []; try { T = gardenAffordThings(); } catch (e) { T = []; }
  return T.filter(t => t.kind === 'lamp' && Math.hypot(t.x - c.x, t.y - c.y) < 16).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 3);
}
function _p3sLight(t, m) {
  const job = _p3sJob(m); if (!job || job.lit.includes(t.id)) return;
  job.lit.push(t.id); _p3Save(); { const k = _p3sLamps(m).findIndex(q => q.id === t.id); if (k >= 0) coBoth('swap', 'lit.' + k); }
  try { _glFx(t.x, t.y - 1.6, 'sparkle', { lift: 60 }); wdSound([[660 + job.lit.length * 60, 0.3, 'sine', 0.016]]); } catch (e) { /* quiet */ }
  wdWhisper(P3_SWAP_SAY.lit, 2600);
  if (job.lit.length >= 3) _p3sDone(m, 'lamps');
}
function _p3sDone(m, what) {
  const job = _p3sJob(m); if (!job || job.ok) return; job.ok = 1; _p3Save();
  const owner = what === 'post' ? 'perpetua' : 'wick', up = p3Friend(owner, 1, 'swap.' + what); p3Xp('swap.' + what, coLinked() ? 2 : 1);
  const first = p3Grant('odd-job-sign', { 'decor:p3-odd-job-sign': 1 });
  setTimeout(() => p3Ambient((what === 'post' ? P3_SWAP_SAY.postDone : P3_SWAP_SAY.lampsDone) + (first ? ' Someone has left you an odd-job sign for your garden: it is in your bag.' : '') + (up && up.length ? ' ' + up[0] : ''), 9000), 1200);
}
/** The three letters' folk carry a mark when you are near (the runner's own mark over their heads), until each has theirs. */
function _p3sMarks(m) {
  const job = _p3sJob(m); if (!job || job.job !== 'post' || job.ok || m.visit || typeof _gw === 'undefined') return;
  for (const id of job.to) { const V = p3V(id); if (!V || V.visit) continue; const want = !job.done.includes(id) && Math.hypot(V.x - _gw.px, V.y - _gw.py) < 10; if (!!V.mark !== want) { V.mark = want; V.drawn = ''; } }
}
/** The lamps lit on this job glow after dusk (each glow made once, never every tick). */
function _p3sGlows(m) {
  const job = _p3sJob(m), want = job && job.job === 'lamps' && _p3sOn(m) && (m.tod === 'dusk' || m.tod === 'evening' || m.tod === 'night') ? job.lit : [];
  const T = want.length ? _p3sLamps(m) : [];
  for (const id of _p3s.glows) if (!want.includes(id)) { try { wdGlowOff('p3sg-' + id); } catch (e) { /* gone */ } }
  for (const id of want) { if (_p3s.glows.includes(id) && typeof _wd !== 'undefined' && _wd.glows.get('p3sg-' + id) && _wd.glows.get('p3sg-' + id).isConnected) continue; const t = T.find(q => q.id === id); if (t) { try { wdGlow('p3sg-' + id, '<circle cy="-60" r="34" fill="#ffc768" opacity=".22"/><circle cy="-60" r="12" fill="#ffe2a0" opacity=".45"/>', t.x, t.y); } catch (e) { /* no stage */ } } }
  _p3s.glows = want.slice();
}
p3On('tick', (m, n) => {
  if (n % 3 === 1) { try { _p3sSignUp(m); } catch (e) { /* next tick */ } }
  if (!_p3sOn(m)) return;
  _p3sMarks(m);
  if (n % 2 === 0) { try { _p3sGlows(m); } catch (e) { /* next tick */ } }
});
p3On('end', () => { if (_p3s.sign) { try { _p3s.sign.remove(); } catch (e) { /* gone */ } _p3s.sign = null; } for (const id of _p3s.glows) { try { wdGlowOff('p3sg-' + id); } catch (e) { /* gone */ } } _p3s.glows = []; });
p3On('events', () => [{ id: 'swap', name: 'Swap-jobs day', from: P3_SWAP_DAY, to: P3_SWAP_DAY, kind: 'small' }]);
p3On('year', (el, m) => {
  const n = p3DaysTo(m.today, P3_SWAP_DAY); if (n > 7) return;
  const d = _gdpEl('div', 'wd-yearrow' + (n === 0 ? ' is-now' : '')); d.innerHTML = '<span class="wd-date" aria-hidden="true"><b>1</b><small>Apr</small></span>';
  const t = _gdpEl('span', 'wd-letter-t'); t.appendChild(_gdpEl('b', null, 'Swap-jobs day' + (n === 0 ? ': today' : ''))); t.appendChild(_gdpEl('small', 'muted', 'Everyone does someone else’s job, badly. You can take one too, at any notice board.')); d.appendChild(t); el.appendChild(d);
});
/* ---------- the boards' line: the lane's days (a birthday, a chore, swap day) ---------- */
p3On('board', (m) => {
  const bits = [];
  if (_p3sOn(m)) bits.push(P3_SWAP_SAY.board);
  const b = p3BirthdayOn(m.today); if (b) bits.push(`It is ${p3Name(b)}’s birthday: a crown, bunting at the door, and cake at dusk.`);
  try { const T = typeof _p3cToday === 'function' ? _p3cToday(m) : null; if (T) bits.push(`${P3_CHORE_WORDS[T.C.id].name} today with ${p3Lower(T.who)}: lend a hand.`); } catch (e) { /* none */ }
  return bits.join(' ');
});
p3On('dev', () => { const m = _p3M(); return JSON.stringify({ swapDay: _p3sOn(m), job: _p3sJob(m), shop: (_p3sShop() || {}).door || null, lamps: _p3sLamps(m).map(t => t.id) }); }, 'swap');
