/* ============================================================
   THE VALE SHOW (FUN-ROADMAP Phase 7, step 2), at the Lammas and Goose fairs, in the Show marquee (or on three trestle tables under a
   canopy where no marquee fits). The classes are the rules file's (FAIR_SHOW_CLASSES): the heaviest vegetable (your prize vegetable,
   94-garden-zz-6veg.js), the longest fish (one of your best specimens, 94-garden-fish-8spec.js), the brightest posy (a bouquet), the best
   bake (a dish), the oddest find (something your line brought up that was not a fish) and the oddest carrot (any root: its score is a
   seeded hash, so a newcomer can win). An entry is shown, never taken: it stays in your bag.
   - Entries are taken at the marquee (E "Enter the Vale Show", or the fair's programme) from the fair's opening until its Sunday at noon.
   - Sunday at three the judges walk the tables: Bramble, Thistle and the angler, when they are out (the folk3 drive, a festival's hold):
     "Firm. Very firm. Suspiciously firm." Twenty seconds; then they go back to their day.
   - Sunday at four, rosettes: each person's tables hold their own entries and their friends' (from the snapshots' fa.sh), judged the same
     on every screen of a circle (fairShowJudge). A first, second, third or highly commended gives its rosette and 50, 25, 10 or no coins
     (the festival weigh-in's tiers), once a Show; a first in two classes a rare seed of something you have never grown. Missed the
     afternoon? The results wait for you: nothing is ever late in the garden.
   - Friends who are not there still have their entries on your tables, with their name cards, and the judges walk past them.
   SAVED (garden.wd): fa.sh.<vn> { class: [item, score] } your entries; fa.shr.<vn> { class: place } your results, given. Friends see fa.sh
   (the snapshot: [['vn', 'show', vn], [class, item, score]...], for the Show that is on or the last one, until the next one's week).
   ============================================================ */
const FAIR_SHOW_ROOTS = Object.freeze(['carrot', 'parsnip', 'beetroot', 'radish', 'potato', 'onion', 'garlic', 'turnip', 'swede', 'celeriac']);
const FAIR_SHOW_JUDGES = Object.freeze([
  Object.freeze({ id: 'bramble', at: -0.3, lines: ['Firm. Very firm. Suspiciously firm.', 'I must taste this one again. For fairness.'] }),
  Object.freeze({ id: 'thistle', at: 0, lines: ['Oh, the colours, dear. I shall have to sit down.', 'A boot! Whose boot? A wonderful boot.'] }),
  Object.freeze({ id: 'angler', at: 0.3, lines: ['Long. Not as long as the one I nearly had. But long.', 'That carrot has a face. I cannot unsee it.'] }),
]);
const _gfsh = { walk: null, given: new Set(), memo: { key: '', rows: null }, lastSig: '' };
function _gfsMe() { try { return (typeof gtgMeId === 'function' && gtgMeId()) || 'me'; } catch (e) { return 'me'; } }
/** The Show now, or the last one (its results wait for you for three weeks): { vn, v, stage, P } or null. */
function gardenFairShowNow(m) {
  m = m || _gfaM(); if (!m) return null;
  const P = _gfa.P || gardenFairPhaseNow(m), st = fairShowStage(P);
  if (st) return { vn: P.vn, v: P.v, stage: st, P };
  // after the packing: the last Show with entries of yours whose results you have not had (looked for twice a minute, not every tick)
  try {
    const W = _wdG(); let best = null;
    if (performance.now() - (_gfsh.lateT || 0) < 30000 && !_gfsh.lateDirty) best = _gfsh.late; else {
      for (const k of Object.keys(W)) { const mm = /^fa\.sh\.(\d+)$/.exec(k); if (!mm) continue; const vn = Number(mm[1]); if (W['fa.shr.' + vn]) continue; if (best == null || vn > best) best = vn; }
      _gfsh.late = best; _gfsh.lateT = performance.now(); _gfsh.lateDirty = false;
    }
    if (best != null) { const v = FAIR_VISITS[best % FAIR_VISITS.length], y = 2026 + Math.floor(best / FAIR_VISITS.length), D = v && gardenFairDates(v, y, _gfaNow(m).south); if (D && D.to < _gfaNow(m).iso && _gdAddDays(D.to, 21) >= _gfaNow(m).iso) return { vn: best, v, stage: 'late', P: null }; }
  } catch (e) { /* none */ }
  return null;
}
/* ---------- what you could enter ---------- */
function _gfsName(item) {
  const s = String(item || '');
  try {
    if (s.startsWith('veg:')) { const K = GTG_VEG.kinds.find(k => k.id === s.slice(4)); return K ? K.name : 'A vegetable'; }
    if (s.startsWith('fish:')) { const d = gardenFishDef(s.slice(5)); return d ? d.name : 'A fish'; }
    if (s.startsWith('odd:')) { const d = gardenFishDef(s.slice(4)); return d ? d.name : 'Something odd'; }
    if (s.startsWith('bq:')) { const b = (typeof GARDEN_BOUQUETS !== 'undefined' ? GARDEN_BOUQUETS : []).find(q => q.id === s.slice(3)); return b ? b.name : 'A posy'; }
    if (s.startsWith('dish:')) { const d = typeof gpDish === 'function' ? gpDish(s.slice(5)) : null; return d ? d.name : 'A bake'; }
    if (s.startsWith('crop:')) { const p = gardenPlant(s.slice(5)); return p ? p.name : 'A root'; }
  } catch (e) { /* plain */ }
  return 'An entry';
}
/** The words for an entry's score, by class (a vegetable's weight, a fish's length; the rest as the judges see them). */
function _gfsScoreWords(cls, n) { if (cls === 'veg') return (n / 10).toFixed(1) + ' kg'; if (cls === 'fish') return n + ' cm'; return ''; }
/** What you have for a class now: [{ item, n, name, more }], best first. */
function gardenFairShowOptions(cls, vn) {
  const out = [], me = _gfsMe();
  try {
    if (cls === 'veg') { const P = typeof _gtgvGet === 'function' ? _gtgvGet() : null, u = P && typeof _gtgvUnits === 'function' ? _gtgvUnits() : 0; if (P && u > 0) out.push({ item: 'veg:' + P.k, n: u, name: 'Your prize ' + _gfsName('veg:' + P.k).toLowerCase(), more: (u / 10).toFixed(1) + ' kg on the scales' }); }
    else if (cls === 'fish') { const rows = typeof gardenSpecRows === 'function' ? gardenSpecRows().filter(r => r.k === 'f' && gardenFishDef(r.i)) : []; rows.sort((a, b) => (Number(b.c) || 0) - (Number(a.c) || 0)); const seen = new Set(); for (const r of rows) { if (seen.has(r.i) || out.length >= 6) continue; seen.add(r.i); const c = Math.max(1, Math.min(999, Math.round(Number(r.c) || 1))); out.push({ item: 'fish:' + r.i, n: c, name: typeof gardenSpecName === 'function' ? gardenSpecName('fish', r.i, r.v) || _gfsName('fish:' + r.i) : _gfsName('fish:' + r.i), more: c + ' cm' }); } }
    else {
      const items = gardenWallet().items;
      for (const [k, v] of Object.entries(items)) {
        if (!(v >= 1)) continue;
        if (cls === 'posy' && k.startsWith('bq:')) { const b = (typeof GARDEN_BOUQUETS !== 'undefined' ? GARDEN_BOUQUETS : []).find(q => q.id === k.slice(3)); out.push({ item: k, n: (b ? (b.bonus || 10) * 20 : 200) + fairShowLuck(vn, k, me) % 120, name: _gfsName(k), more: '' }); }
        else if (cls === 'bake' && k.startsWith('dish:')) { const d = typeof gpDish === 'function' ? gpDish(k.slice(5)) : null; if (!d) continue; const used = Object.values(d.need || {}).reduce((s, x) => s + x, 0); out.push({ item: k, n: d.id === 'mash' ? 12 : used * 160 + (d.fx === 'feet' ? 40 : 20) + fairShowLuck(vn, k, me) % 90, name: _gfsName(k), more: '' }); }
        else if (cls === 'odd') { const mm = /^fish:(.+)-[0-3]$/.exec(k), d = mm ? gardenFishDef(mm[1]) : null; if (!d || d.cat === 'fish' || d.cat === 'bug') continue; out.push({ item: 'odd:' + d.id, n: (d.cat === 'treasure' ? 420 : 160) + fairShowLuck(vn, d.id, me) % 360, name: d.name, more: '' }); }
        else if (cls === 'luck') { const mm = /^crop:(.+)$/.exec(k); if (!mm || !FAIR_SHOW_ROOTS.includes(mm[1]) || !gardenPlant(mm[1])) continue; out.push({ item: k, n: fairShowLuck(vn, k, me), name: 'A ' + _gfsName(k).toLowerCase(), more: '' }); }
      }
      const seen = new Set(); for (let i = out.length - 1; i >= 0; i--) { if (seen.has(out[i].item)) out.splice(i, 1); else seen.add(out[i].item); }
      out.sort((a, b) => b.n - a.n);
    }
  } catch (e) { console.error('[fair show] options', e); }
  return out;
}
const FAIR_SHOW_HOW = Object.freeze({ veg: 'Start a prize vegetable at the veg patch, and tend it a few days.', fish: 'Catch a fish worth keeping: your best ones go in the Journal.', posy: 'Pick flowers and make a bouquet at the potting bench.', bake: 'Cook something at the kitchen table.', odd: 'Fish long enough and your line brings up odd things.', luck: 'Grow a root: a carrot, a parsnip, a beetroot.' });
/* ---------- your entries, and your friends' ---------- */
function _gfshMine(vn) { const e = _wdG()['fa.sh.' + vn]; return e && typeof e === 'object' ? e : {}; }
function gardenFairShowEnter(vn, cls, opt) {
  const W = _wdG(), k = 'fa.sh.' + vn, cur = Object.assign({}, _gfshMine(vn));
  if (opt) cur[cls] = [opt.item, Math.max(1, Math.min(99999, Math.floor(opt.n)))]; else delete cur[cls];
  W[k] = cur; _wdSave(); _gfsh.lateDirty = true;
  _gfsh.lastSig = '';   // (the tables drawn again)
  try { if (typeof _glh !== 'undefined' && _glh.on && typeof _glhSnapAll === 'function') _glhSnapAll(); } catch (e) { /* friends see it next time */ }
}
/** Every entry on your tables for a Show: yours and your friends' (their snapshots' fa.sh for the same Show). */
function gardenFairShowEntries(vn, m) {
  m = m || _gfaM();
  // (read again when your entries, the garden you are in, or the friends' gardens this page holds change: each copy of those gets a number)
  const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (d && !d._gfsN) d._gfsN = (_gfsh.n = (_gfsh.n || 0) + 1);
  const snap = m && m.visit ? m.visit.snap : null; if (snap && !snap._gfsN) snap._gfsN = (_gfsh.n = (_gfsh.n || 0) + 1);
  const key = vn + '|' + JSON.stringify(_gfshMine(vn)) + '|' + (snap ? 'v' + snap._gfsN : '') + '|' + (d ? d._gfsN : 0);
  if (_gfsh.memo.key === key && _gfsh.memo.rows) return _gfsh.memo.rows;
  const out = [];
  if (m && m.visit) {
    // a friend's garden: their tables, with their entries (and yours: you are their friend)
    const fa = m.visit.snap && m.visit.snap.fa; for (const e of _gfsRowsOf(fa, vn)) out.push(Object.assign({ who: String(m.visit.fid || 'host'), name: (typeof _gscFirst === 'function' && m.visit.fid ? _gscFirst(m.visit.fid) : 'Your host') }, e));
  }
  for (const [cls, v] of Object.entries(_gfshMine(vn))) if (FAIR_SHOW_CLASS.has(cls) && Array.isArray(v)) out.push({ who: _gfsMe(), name: 'You', mine: true, cls, item: v[0], n: v[1] });
  for (const f of typeof gardenFairFriends === 'function' ? gardenFairFriends() : []) { if (m && m.visit && String(m.visit.fid) === f.id) continue; for (const e of _gfsRowsOf(f.fa, vn)) out.push(Object.assign({ who: f.id, name: f.name }, e)); }
  _gfsh.memo = { key, rows: out }; return out;
}
/** An entry's item on the wire: the server's ids have no colon (a colon refused the whole snapshot), so 'crop:carrot' travels as
 *  'crop-carrot' and comes back by its prefix. */
function _gfshWireItem(item) { return String(item || '').replace(/^(veg|fish|odd|bq|dish|crop):/, '$1-'); }
function _gfshItemOf(w) { return String(w || '').replace(/^(veg|fish|odd|bq|dish|crop)-/, '$1:'); }
function _gfsRowsOf(fa, vn) {
  const out = []; if (!fa || !Array.isArray(fa.sh)) return out;
  const head = fa.sh.find(r => r[0] === 'vn'); if (!head || Number(head[2]) !== vn) return out;
  for (const r of fa.sh) if (r[0] !== 'vn' && FAIR_SHOW_CLASS.has(r[0])) out.push({ cls: r[0], item: _gfshItemOf(r[1]), n: Number(r[2]) || 0 });
  return out;
}
/** What friends see (the snapshot's fa.sh): your entries for the Show that is on, or the last one until the next one's week. */
function gardenFairShowWire() {
  try {
    const m = _gfaM(); if (!m || m.visit) return null;
    const W = _wdG(); let vn = -1;
    for (const k of Object.keys(W)) { const mm = /^fa\.sh\.(\d+)$/.exec(k); if (mm) vn = Math.max(vn, Number(mm[1])); }
    if (vn < 0) return null;
    const P = _gfa.P; if (P && P.v && P.v.show && P.vn > vn && P.phase !== 'poster') return null;   // (a new Show is on: last time's are put away)
    const rows = [['vn', 'show', vn]]; for (const [cls, v] of Object.entries(_gfshMine(vn))) if (FAIR_SHOW_CLASS.has(cls) && Array.isArray(v) && /^[A-Za-z0-9_-]{1,64}$/.test(_gfshWireItem(v[0]))) rows.push([cls, _gfshWireItem(v[0]), Math.max(0, Math.min(99999, Math.floor(Number(v[1]) || 0)))]);
    return rows.length > 1 ? rows.slice(0, 8) : null;
  } catch (e) { return null; }
}
/* ---------- the dialogs: enter, and look along the tables ---------- */
function _gfsStageWords(S) {
  return { early: 'The marquee goes up in the morning. Entries open at ten.', entries: 'Entries until Sunday at noon. The judges come round at three, and the rosettes go out at four.', closed: 'Entries are in. The judges come round at three.', walk: 'The judges are walking the tables!', judged: 'The judges are writing their cards. Rosettes at four.', results: 'The rosettes are out.', late: 'The Show is over, but the judges kept your cards.' }[S.stage] || '';
}
function gardenFairShowOpen(what) {
  const m = _gfaM(), S = gardenFairShowNow(m);
  if (!S) { wdWhisper('The Vale Show comes with the Lammas and Goose fairs. The poster on the notice board says when.', 5000); return; }
  if (what === 'look' || S.stage === 'results' || S.stage === 'late' || S.stage === 'judged' || S.stage === 'walk') { _gfsLook(S, m); return; }
  if (S.stage !== 'entries' || m.visit) { if (m.visit && S.stage === 'entries') { _gfsLook(S, m, 'Your host’s Show. Enter your own at the Show in your garden: your entries go on your friends’ tables too.'); return; } _gfsLook(S, m); return; }
  const vn = S.vn;
  wdPage({ title: S.v.name + ': the Vale Show', width: 560, text: [_gfsStageWords(S), 'An entry is only shown, never taken: it stays yours. One a class. Your friends’ entries go on your tables, and yours on theirs.'],
    after(el) {
      const list = _gdpEl('div', 'gfa-prog');
      const paint = () => {
        list.textContent = '';
        const mine = _gfshMine(vn);
        for (const C of FAIR_SHOW_CLASSES) {
          const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'), cur = mine[C.id];
          t.appendChild(_gdpEl('b', null, C.name)); t.appendChild(_gdpEl('small', 'muted', cur ? `Entered: ${_gfsName(cur[0])}${_gfsScoreWords(C.id, cur[1]) ? ', ' + _gfsScoreWords(C.id, cur[1]) : ''}.` : C.blurb));
          row.appendChild(t);
          const opts = gardenFairShowOptions(C.id, vn);
          if (opts.length) row.appendChild(uiButton({ label: cur ? 'Change' : 'Enter', icon: 'award', size: 'sm', run: () => _gfsPick(C, opts, vn, paint) }));
          else row.appendChild(_gdpEl('small', 'muted gfa-show-how', FAIR_SHOW_HOW[C.id] || ''));
          list.appendChild(row);
        }
      };
      paint(); el.appendChild(list);
    } });
}
function _gfsPick(C, opts, vn, done) {
  wdPage({ title: C.name, width: 480, text: ['Which one goes on the table?'],
    after(el) {
      const list = _gdpEl('div', 'gfa-prog');
      for (const o of opts.slice(0, 8)) {
        const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, o.name)); if (o.more) t.appendChild(_gdpEl('small', 'muted', o.more)); row.appendChild(t);
        row.appendChild(uiButton({ label: 'Enter this', icon: 'check', size: 'sm', run: () => { gardenFairShowEnter(vn, C.id, o); try { document.querySelectorAll('.wd-pagedlg .dialog-close, .wd-pagedlg [aria-label="Close"]')[1]?.click(); } catch (e) { /* closed */ } setTimeout(() => { try { done(); } catch (e2) { /* closed */ } }, 60); try { gardenSfx('tick'); } catch (e3) { /* quiet */ } } }));
        list.appendChild(row);
      }
      if (_gfshMine(vn)[C.id]) { const off = _gdpEl('div', 'gfa-prog-row'); off.appendChild(_gdpEl('span', 'gfa-prog-t', 'Take your entry off the table')); off.appendChild(uiButton({ label: 'Take it back', icon: 'undo-2', size: 'sm', kind: 'btn-ghost', run: () => { gardenFairShowEnter(vn, C.id, null); setTimeout(() => { try { done(); } catch (e) { /* closed */ } }, 60); } })); list.appendChild(off); }
      el.appendChild(list);
    } });
}
function _gfsLook(S, m, note) {
  const entries = gardenFairShowEntries(S.vn, m), judged = S.stage === 'results' || S.stage === 'late', J = judged ? fairShowJudge(entries, S.vn) : null;
  wdPage({ title: 'The Vale Show tables', width: 560, text: [note || _gfsStageWords(S), entries.length ? '' : 'Nothing on the tables yet. The cloths are very clean.'].filter(Boolean),
    after(el) {
      const list = _gdpEl('div', 'gfa-prog');
      for (const C of FAIR_SHOW_CLASSES) {
        const rows = judged ? J[C.id] : entries.filter(e => e.cls === C.id); if (!rows.length) continue;
        const row = _gdpEl('div', 'gfa-prog-row gfa-show-class'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, C.name));
        for (const e of rows.slice(0, 6)) t.appendChild(_gdpEl('small', e.mine ? 'gfa-show-mine' : 'muted', `${judged && e.place ? FAIR_SHOW_PRIZES.words[e.place - 1] + ': ' : ''}${e.name === 'You' ? 'Yours' : e.name + '’s'}: ${_gfsName(e.item).toLowerCase()}${_gfsScoreWords(C.id, e.n) ? ', ' + _gfsScoreWords(C.id, e.n) : ''}`));
        row.appendChild(t); list.appendChild(row);
      }
      el.appendChild(list);
    } });
}
gardenFairUseAdd('showenter', () => setTimeout(() => { try { gardenFairShowOpen('enter'); } catch (e) { console.error('[fair show]', e); } }, 300));
gardenFairUseAdd('showlook', () => setTimeout(() => { try { gardenFairShowOpen('look'); } catch (e) { console.error('[fair show]', e); } }, 300));
/* ---------- the judges' walk, Sunday at three (folk3's drive: a festival's hold; the host drives, every screen says the lines) ---------- */
function _gfsWalkTick(m, S) {
  const r = _gfa.rows.find(q => q.piece === 'marquee' || q.piece === 'tables');
  if (!S || S.stage !== 'walk' || !r) { if (_gfsh.walk && performance.now() - _gfsh.walk.t0 > 26000) _gfsWalkEnd(); return; }
  if (_gfsh.walk && _gfsh.walk.vn === S.vn) { _gfsWalkStep(r); return; }
  if (Math.hypot(_gw.px - r.x, _gw.py - r.y) > 18) return;   // (you are not there: it happens anyway, quietly)
  _gfsh.walk = { vn: S.vn, t0: performance.now(), said: 0, folk: [] };
  if (!m.visit && typeof gardenFolkFree === 'function') {
    for (const J of FAIR_SHOW_JUDGES) {
      if (!gardenFolkFree(J.id, 'fest')) continue;
      const to = { x: r.x + J.at * r.w, y: r.y + 0.75 }, ok = typeof _gwNearestFreePt === 'function' ? _gwNearestFreePt(to.x, to.y, 1.4) || to : to;
      if (gardenFolkDrive(J.id, { to: ok, gait: 'w', by: 'fest', noTalk: true, face: { x: r.x + J.at * r.w, y: r.y - 1 }, then: () => { try { gardenFolkPose(J.id, 'listen', { x: r.x + J.at * r.w, y: r.y - 1 }); } catch (e) { /* fine */ } } })) _gfsh.walk.folk.push(J.id);
    }
  }
  try { wdAmbient('The judges come round the Show tables with their clipboards.', 4200, 'folk'); } catch (e) { /* quiet */ }
}
function _gfsWalkStep(r) {
  const W = _gfsh.walk, t = (performance.now() - W.t0) / 1000;
  const beats = [[5, 0, 0], [9, 1, 0], [13, 2, 0], [16.5, 0, 1], [19.5, 1, 1], [22.5, 2, 1]];
  while (W.said < beats.length && t >= beats[W.said][0]) {
    const [, j, k] = beats[W.said++], J = FAIR_SHOW_JUDGES[j], who = VALE_FOLK_ROW.get(J.id);
    try { if (W.folk.includes(J.id)) gardenFolkPose(J.id, k ? 'point' : 'listen', { x: r.x + J.at * r.w, y: r.y - 1 }); } catch (e) { /* fine */ }
    try { wdAmbient(`${who ? who.name.replace(/^The /, 'The ') : 'A judge'}: “${J.lines[k]}”`, 3600, 'folk'); } catch (e) { /* quiet */ }
  }
  if (t > 25) _gfsWalkEnd();
}
function _gfsWalkEnd() { const W = _gfsh.walk; if (!W) return; for (const id of W.folk) { try { gardenFolkRelease(id, 'fest'); } catch (e) { /* fine */ } } W.folk = []; if ((performance.now() - W.t0) / 1000 > 25) W.done = true; }
/* ---------- the results: each pays only themselves, once a Show ---------- */
function _gfsResults(m, S) {
  if (!S || (S.stage !== 'results' && S.stage !== 'late') || m.visit) return;
  const vn = S.vn, W = _wdG(), mine = _gfshMine(vn); if (W['fa.shr.' + vn] || !Object.keys(mine).length || _gfsh.given.has(vn)) return;
  if (typeof wdWalkingLately === 'function' && wdWalkingLately()) return;   // (a quiet moment: a toast, never mid-walk)
  _gfsh.given.add(vn);
  const J = fairShowJudge(gardenFairShowEntries(vn, m), vn), me = _gfsMe(), places = {}, items = {}; let coins = 0, firsts = 0;
  for (const C of FAIR_SHOW_CLASSES) { const e = (J[C.id] || []).find(q => q.who === me && q.mine); if (!e) continue; places[C.id] = e.place || 0; if (e.place >= 1) { const ros = FAIR_SHOW_PRIZES.rosettes[e.place - 1]; items['decor:' + ros] = (items['decor:' + ros] || 0) + 1; coins += FAIR_SHOW_PRIZES.coins[e.place - 1]; if (e.place === 1) firsts++; } }
  let seed = '';
  if (firsts >= 2) { try { const g = _gdG(), have = gardenWallet().items, pool = (typeof GARDEN_PLANTS !== 'undefined' ? GARDEN_PLANTS : []).filter(p => p && p.rarity === 'rare' && !(p.unlock && p.unlock.find) && !g.disc[p.id] && !have['seed:' + p.id]); if (pool.length) { const p = pool[gardenHash('show-seed|' + vn + '|' + me) % pool.length]; seed = p.id; items['seed:' + p.id] = 1; } } catch (e) { seed = ''; } }
  W['fa.shr.' + vn] = places; _wdSave(); _gfsh.lateDirty = true;
  if (Object.keys(items).length || coins) {
    const g = _gdG(), key = 'plg.fair.' + vn + '.show';
    if (!g.led[key] && !g.seen['pl.gr.fair.' + vn + '.show']) { g.led[key] = { d: m.today, k: 'pl', c: coins, x: 2 * Object.keys(places).length, i: items, n: 1 }; g.seen['pl.gr.fair.' + vn + '.show'] = m.today; _gdSave(); }
  }
  // (grouped by colour: 'Red rosettes for the best bake and the oddest carrot; the blue one for the brightest posy')
  const won = []; for (let pl = 1; pl <= 4; pl++) { const cls = FAIR_SHOW_CLASSES.filter(C => places[C.id] === pl).map(C => 'the ' + C.short.toLowerCase()); if (!cls.length) continue; const list = cls.length > 1 ? cls.slice(0, -1).join(', ') + ' and ' + cls[cls.length - 1] : cls[0], col = ['red', 'blue', 'yellow'][pl - 1]; won.push(pl === 4 ? 'highly commended for ' + list : (cls.length > 1 ? col.charAt(0).toUpperCase() + col.slice(1) + ' rosettes for ' : 'The ' + col + ' rosette for ') + list); }
  setTimeout(() => {
    try { gardenToast(won.length ? `The Vale Show: ${won.join('; ')}. ${(() => { const one = Object.values(places).filter(n => n >= 1).length === 1; return coins ? coins + ' coins and the ' + (one ? 'rosette are' : 'rosettes are') : one ? 'The rosette is' : 'The rosettes are'; })()} in your bag, to put out.${seed ? ' And a rare seed: ' + gardenPlant(seed).name + '.' : ''}` : 'The Vale Show: no rosettes this time. The judges wrote “promising” on every one of your cards.', { icon: 'award', timeout: 9000, action: { label: 'See the tables', run: () => gardenFairShowOpen('look') } }); } catch (e) { /* quiet */ }
  }, 600);
}
/* ---------- the drawings: the marquee and the trestle tables, with everyone's entries on them ---------- */
const _GFS_COL = Object.freeze({ rosette: ['#c8453a', '#3f6ab0', '#e2b03a', '#3a7656'] });
/** A small painted entry on a table (world px, its foot at x, y): the vegetable by its weight, a fish on a platter, a posy in a jar, a
 *  bake on a doily, an odd find, a root with character; a name card in front; its rosette when judged. */
function _gfsItemSvg(e, x, y, place) {
  const A = GART, s = String(e.item), h = _faHash(s + '|' + e.who), r = A.rng('gfs' + h);
  let g = '';
  if (s.startsWith('veg:')) {
    const K = (GTG_VEG.kinds.find(k => k.id === s.slice(4)) || GTG_VEG.kinds[0]), t = _gfT(K.c), kg = Math.max(0.1, e.n / 10), rr = Math.max(4.5, Math.min(11.5, 3.5 + Math.sqrt(kg) * 1.6));
    g += A.P('#26303a', A.ell(x, y + 0.3, rr * 1.05, 1.6), 0.25) + A.P(t[1], A.ell(x, y - rr * 0.82, rr, rr * 0.8)) + A.P(t[0], A.ell(x - rr * 0.12, y - rr * 0.88, rr * 0.84, rr * 0.68)) + A.S(t[1], 0.8, `M${A.f1(x - rr * 0.4)} ${A.f1(y - rr * 1.5)}q${A.f1(-rr * 0.3)} ${A.f1(rr * 0.7)} 0 ${A.f1(rr * 1.4)}M${A.f1(x + rr * 0.4)} ${A.f1(y - rr * 1.5)}q${A.f1(rr * 0.3)} ${A.f1(rr * 0.7)} 0 ${A.f1(rr * 1.4)}`, 0.5) + A.P(t[2], A.ell(x - rr * 0.4, y - rr * 1.2, rr * 0.26, rr * 0.16), 0.7) + A.P(K.stem, A.rect(x - 1, y - rr * 1.72, 2, 3.2));
  } else if (s.startsWith('fish:')) {
    const L = Math.max(12, Math.min(30, 8 + Math.log2(Math.max(2, e.n)) * 3.4)), sil = A.mix('#8a9aa6', '#6a5a3a', (h % 100) / 140);
    g += A.P('#26303a', A.ell(x, y + 0.3, L * 0.62, 1.8), 0.22) + A.P('#f4f4f0', A.ell(x, y - 1.8, L * 0.62, 3)) + A.P('#dcdcd6', A.ell(x, y - 1.2, L * 0.58, 2.2), 0.8);
    g += A.P(sil, `M${A.f1(x - L * 0.5)} ${A.f1(y - 3)}q${A.f1(L * 0.45)} ${-5} ${A.f1(L * 0.82)} ${-1}l${A.f1(L * 0.18)} ${-2.6}v6.4l${A.f1(-L * 0.18)} -2.4q${A.f1(-L * 0.38)} 4.4 ${A.f1(-L * 0.82)} -0.4z`) + A.P('#ffffff', A.ell(x - L * 0.1, y - 4.4, L * 0.26, 0.7), 0.5) + A.P('#1a1612', A.circ(x - L * 0.38, y - 3.8, 0.6));
  } else if (s.startsWith('bq:')) {
    const cols = ['#e86a8a', '#f2c43a', '#9a6ad8', '#f6f0e8', '#e8742a', '#5a8fe0'];
    g += A.P('#26303a', A.ell(x, y + 0.3, 4.4, 1.4), 0.22) + A.P('#cfe6ee', A.rrect(x - 3.4, y - 8, 6.8, 8, 1.6), 0.75) + A.P('#ffffff', A.rect(x - 2.6, y - 7.4, 1.2, 6), 0.4) + A.S('#4a7a3a', 0.9, `M${x - 1} ${y - 7}l-2.6 -5M${x} ${y - 7}v-6M${x + 1} ${y - 7}l2.6 -5`);
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 6), d = 4.6 + r() * 2; g += A.P(cols[(h + i) % cols.length], A.circ(x + Math.cos(a) * d, y - 13 + Math.sin(a) * d * 0.7, 1.9 + r() * 0.8)) + A.P('#ffffff', A.circ(x + Math.cos(a) * d - 0.5, y - 13.5 + Math.sin(a) * d * 0.7, 0.5), 0.5); }
  } else if (s.startsWith('dish:')) {
    const pie = /pie|cake|loaf|bread|pancake/.test(s), t = _gfT(pie ? '#c88a4a' : '#e8c87a');
    g += A.P('#26303a', A.ell(x, y + 0.3, 8, 1.6), 0.22) + A.P('#fbf6ee', A.ell(x, y - 1, 8.6, 2.6));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g += A.P('#fbf6ee', A.circ(x + Math.cos(a) * 8.6, y - 1 + Math.sin(a) * 2.6, 0.9)); }
    g += A.P(t[1], `M${x - 6.4} ${y - 1.6}q0 -6 6.4 -6q6.4 0 6.4 6z`) + A.P(t[0], `M${x - 5.6} ${y - 2}q0 -5 5.6 -5q5 0 5.6 5z`) + (pie ? A.S(t[3], 0.6, `M${x - 4} ${y - 4}l8 -1M${x - 4.4} ${y - 2.4}l8.8 -1.2M${x - 2} ${y - 6.2}l1 4.6M${x + 1.6} ${y - 6.4}l0.4 4.8`, 0.6) : A.P('#ffffff', A.ell(x, y - 6.4, 4, 1), 0.6));
  } else if (s.startsWith('odd:')) {
    const id = s.slice(4);
    if (/boot/.test(id)) g += A.P('#4a3a2a', `M${x - 4} ${y}v-9h4v5l5 1q1 3 0 3z`) + A.P('#7a5a3a', `M${x - 3.6} ${y - 1}v-7.6h2.6v4.6l5 1.2`, 0.8);
    else if (/can/.test(id)) g += A.P('#8a9094', A.rrect(x - 3, y - 8, 6, 8, 0.8)) + A.P('#b8bcc0', A.rect(x - 3, y - 8, 3.2, 8), 0.9) + A.P('#c8453a', A.rect(x - 3, y - 5.6, 6, 2.4), 0.7);
    else if (/bottle/.test(id)) g += A.P('#5a9a6a', `M${x - 2.6} ${y}v-7q0 -2 1.6 -2.6v-2.4h2v2.4q1.6 .6 1.6 2.6v7z`, 0.85) + A.P('#f4ecd0', A.rect(x - 1.2, y - 6, 2.4, 3.2), 0.9);
    else if (/key/.test(id)) g += A.S('#c8a23a', 1.6, `M${x - 5} ${y - 3}h7m-1.6 0v2.4m-2 -2.4v1.8`) + A.S('#c8a23a', 1.4, A.circ(x + 3.6, y - 3, 2.2));
    else g += A.P('#5ab4c8', A.circ(x, y - 4, 3.6), 0.85) + A.P('#ffffff', A.circ(x - 1.2, y - 5.2, 1.1), 0.7) + A.S('#8a6a46', 0.6, `M${x - 3.4} ${y - 4}q3.4 -2 6.8 0`, 0.8);
    g = A.P('#26303a', A.ell(x, y + 0.3, 5, 1.3), 0.2) + g;
  } else {
    const id = s.replace(/^crop:/, ''), c = { carrot: '#e8742a', parsnip: '#efe2b8', beetroot: '#8a2a4a', radish: '#d8455a', potato: '#b8945a', onion: '#d8a85a', garlic: '#f2ece0', turnip: '#e8d8c8', swede: '#c8a86a', celeriac: '#d8ccaa' }[id] || '#e8742a', t = _gfT(c), lean = (h % 7 - 3) * 0.7;
    g += A.P('#26303a', A.ell(x, y + 0.3, 5, 1.3), 0.22);
    if (id === 'carrot' || id === 'parsnip') g += A.P(t[1], `M${x - 3} ${y - 2}q3 -3 7 -1q-2 2 -7 1z`) + A.P(t[0], `M${x - 3.4} ${y - 2.6}l${8 + lean} 2.6l-2.4 -1.8l-1 2.2z`) + A.P(t[0], `M${x - 3} ${y - 3}q4 -2 ${8 + lean} 1q-4 1.4 -8 -1z`) + A.S('#5a8a3a', 1, `M${x - 3} ${y - 3}l-2 -4M${x - 3} ${y - 3}l0 -4.6M${x - 3} ${y - 3}l2 -3.6`);
    else g += A.P(t[1], A.ell(x, y - 3.2, 4, 3.2)) + A.P(t[0], A.ell(x - 0.6, y - 3.6, 3.2, 2.6)) + A.P(t[2], A.ell(x - 1.4, y - 4.6, 1.2, 0.8), 0.7) + A.S('#5a8a3a', 0.9, `M${x} ${y - 6.2}l-1.6 -3.4M${x} ${y - 6.2}l1.4 -3.6`) + A.S(t[3], 0.5, `M${x + 1} ${y - 1}q1 1.6 0 3`, 0.6);
    g += A.P('#1a1612', A.circ(x + 0.8 + lean * 0.2, y - 4, 0.45) + A.circ(x + 2.2 + lean * 0.2, y - 4.2, 0.45), 0.8);   // (it has a face. Of course it does)
  }
  g = `<g transform="translate(${A.f1(x)} ${A.f1(y)}) scale(1.35) translate(${A.f1(-x)} ${A.f1(-y)})">${g}</g>`;   // (a little larger than life: they have to read from across the tent)
  // the name card in front (folded, a dot of your colour or your friend's), and the rosette pinned on it once judged
  g += A.P('#2a2018', A.rect(x - 3.6, y + 1.1, 7.6, 3.6), 0.18) + A.P(e.mine ? '#fbf3e0' : '#f2f2ec', `M${x - 3.8} ${y + 4.2}l0.8 -3.4h6.2l0.8 3.4z`) + A.P(e.mine ? GFA_PAL.red : GFA_PAL.navy, A.circ(x - 1.6, y + 2.6, 0.7), 0.8) + A.S('#8a7a5a', 0.4, `M${x - 0.4} ${y + 2.6}h3`, 0.6);
  if (place >= 1) { const c = _GFS_COL.rosette[place - 1]; g += A.P(c, `M${x + 2.6} ${y + 3}l-1 4l1.2 -0.8l0.6 1.4l0.8 -4.4z`) + A.P(c, A.circ(x + 3, y + 1.6, 2.4)) + A.P('#ffffff', A.circ(x + 3, y + 1.6, 1), 0.75); }
  return g;
}
/** A trestle table with a white cloth (world px: from x0 to x1, its top at y): legs, the cloth's drape and its hem. */
function _gfsTable(x0, x1, y, front) {
  const A = GART, wood = _gfT(GFA_PAL.wood), cloth = _gfT('#f4f0e6');
  let s = A.P(wood[3], `M${x0 + 4} ${y}l-3 ${front ? 14 : 11}h2.4l3 ${front ? -14 : -11}zM${x1 - 4} ${y}l3 ${front ? 14 : 11}h-2.4l-3 ${front ? -14 : -11}z`, 0.9);
  s += A.P(cloth[1], `M${x0} ${y}h${x1 - x0}v${front ? 8 : 6}q${-(x1 - x0) / 4} 2 ${-(x1 - x0) / 2} 0.6q${-(x1 - x0) / 4} 1.4 ${-(x1 - x0) / 2} 0z`) + A.P(cloth[0], `M${x0} ${y - 1.6}h${x1 - x0}v${front ? 6 : 4.6}q${-(x1 - x0) / 2} 1.6 ${-(x1 - x0)} 0z`) + A.P(cloth[2], A.rect(x0, y - 1.8, (x1 - x0) * 0.55, 1.2), 0.7);
  return s;
}
/** The entries laid out along the tables: classes left to right (`per` to a table), up to three each, the best first once judged. */
function _gfsLaid(rows, judged, tables, per) {
  const J = judged ? fairShowJudge(rows, judged) : null, out = [];
  FAIR_SHOW_CLASSES.forEach((C, i) => {
    const list = judged ? (J[C.id] || []).slice(0, 3) : rows.filter(e => e.cls === C.id).slice(0, 3), t = Math.min(tables.length - 1, Math.floor(i / per)), T = tables[t], w = (T.x1 - T.x0) / per, slot = i % per;
    list.forEach((e, k) => out.push({ e, t, x: T.x0 + w * slot + w * (0.2 + k * 0.3), y: T.y - 1.4, place: judged ? e.place : 0 }));
  });
  return out;
}
/** The Show marquee (4.2 x 2.2 cells: 202 x 66 px), open-sided, green and cream: its back (the back wall, the tables and what is on them)
 *  and its front (the poles, the scalloped valance, the bunting, the guy ropes pegged into the turf, the Show's board). */
function _gfsMarqueeBack(r, look, rows, judged) {
  const A = GART, W = 101, lit = look === 'lit', shut = look === 'shut', can = _gfT('#f4f0e2'), grn = _gfT('#3a7656');
  let s = '';
  // the back wall, striped, the roof's underside in shade
  for (let i = 0; i < 12; i++) { const x = -W + 6 + i * ((W * 2 - 12) / 12), t = i % 2 ? can : grn; s += A.P(t[1], A.rect(x, -112, (W * 2 - 12) / 12 + 0.6, 64)) + A.P(t[0], A.rect(x, -112, ((W * 2 - 12) / 12) * 0.7, 64), 0.85); }
  s += A.P('#1e2a1e', `M${-W + 6} -112h${W * 2 - 12}l-10 -12h${-(W * 2 - 32)}z`, 0.35);
  // the trestle tables, the back one higher up the picture, the front one nearer
  const tables = [{ x0: -W + 14, x1: W - 14, y: -52 }, { x0: -W + 22, x1: W - 22, y: -26 }], laid = _gfsLaid(rows, judged, tables, 3);
  s += _gfsTable(tables[0].x0, tables[0].x1, tables[0].y, false);
  for (const L of laid) if (L.t === 0) s += _gfsItemSvg(L.e, L.x, L.y, L.place);
  s += _gfsTable(tables[1].x0, tables[1].x1, tables[1].y, true);
  for (const L of laid) if (L.t === 1) s += _gfsItemSvg(L.e, L.x, L.y, L.place);
  // class cards hung along the back wall (a coloured flash each), and the lanterns inside
  FAIR_SHOW_CLASSES.forEach((C, i) => { const x = -W + 26 + (i % 3) * ((W * 2 - 52) / 3) + (i < 3 ? 0 : 18); s += A.P(['#c8453a', '#3f6ab0', '#e86a8a', '#c88a4a', '#5a9a6a', '#e8742a'][i], A.rect(x, i < 3 ? -96 : -84, 14, 5), 0.85) + A.P('#fbf3e0', A.rect(x, i < 3 ? -91 : -79, 14, 4)); });
  for (const lx of [-W * 0.5, W * 0.5]) s += A.S('#3a2a1c', 0.7, `M${lx} -118v8`) + A.P('#3a3a40', A.rrect(lx - 3.4, -110.6, 6.8, 9, 2)) + A.P(lit ? '#ffe9a8' : '#d8c8a0', A.rrect(lx - 2.4, -109.4, 4.8, 6.6, 1.6), lit ? 1 : 0.6);
  if (shut) s += _gfCover(-W + 6, W - 6, -112, -20, '#c8c0a4');
  return `<g transform="translate(0 ${A.f1(r.h * GARDEN_WORLD.cellH * 0.62)})">${s}</g>`;
}
function _gfsMarqueeFront(r, look) {
  const A = GART, W = 101, can = _gfT('#f4f0e2'), grn = _gfT('#3a7656');
  let s = _gfFoot(W * 2.25, 'marquee', true, 12);
  // guy ropes to pegs in the turf at both ends
  for (const sx of [-1, 1]) { s += A.S(GFA_PAL.rope, 0.9, `M${sx * (W - 4)} -132L${sx * (W + 18)} 2M${sx * (W - 4)} -96L${sx * (W + 12)} 4`, 0.85) + A.P('#6a5236', A.rect(sx * (W + 18) - 1.2, -1, 2.4, 4.4)) + A.P('#6a5236', A.rect(sx * (W + 12) - 1.2, 1, 2.4, 4.4)); }
  // the poles: the two tall ends and three along the front
  for (const x of [-W + 4, -W * 0.34, W * 0.34, W - 4]) s += _gfPole(x, -128, 0, '#e8e2d2', 3.6) + A.P('#26303a', A.ell(x + 1, 0.6, 3.6, 1.2), 0.2);
  // the roof: two peaks, striped, a lit edge from the upper left; flags on top
  const roof = (cx, w) => { let q = ''; for (let i = 0; i < 6; i++) { const a = cx - w / 2 + i * w / 6, b = a + w / 6, t = i % 2 ? can : grn; q += A.P(t[1], `M${A.f1(a)} -128L${A.f1(cx)} -170L${A.f1(b)} -128z`) + A.P(t[0], `M${A.f1(a + 1)} -128L${A.f1(cx)} -168L${A.f1(b - 2)} -128z`, 0.9); } return q + A.P('#fff8e8', `M${A.f1(cx - w / 2 + 3)} -129L${A.f1(cx)} -169L${A.f1(cx - w * 0.2)} -129z`, 0.16) + _gfPole(cx, -184, -168, '#8a6a46', 2) + `<g class="gfa-flag">${A.P(GFA_PAL.red, `M${A.f1(cx + 0.8)} -184l11 3.2l-11 3.4z`)}</g>`; };
  s += roof(-W * 0.48, W * 1.04) + roof(W * 0.48, W * 1.04);
  // the valance: scallops along the front, gold braid
  s += _gfAwning(-W + 2, W - 2, -130, -120, ['#3a7656', '#f4f0e2'], 14, 'mq');
  s += _gfBunting(-W + 4, -118, -W * 0.34, -116, 3, 'mq1') + _gfBunting(-W * 0.34, -116, W * 0.34, -116, 4, 'mq2') + _gfBunting(W * 0.34, -116, W - 4, -118, 3, 'mq3');
  // the Show's board on its easel by the front left pole
  s += _gfPole(-W + 18, -30, 0, '#8a6a46', 2) + _gfPole(-W + 30, -30, 0, '#8a6a46', 2) + _gfSign('Vale Show', -W + 24, -46, 34, 14, '#fbf3e0');
  void look; return s;
}
/** Three trestle tables under one long striped canopy on poles (3 x 1.1 cells), where no marquee fits. */
function _gfsTablesSvg(r, look, rows, judged) {
  const A = GART, W = 72, grn = _gfT('#3a7656'), can = _gfT('#f4f0e2');
  let s = _gfFoot(W * 2.2, 'showtables', true, 9);
  s += A.S(GFA_PAL.rope, 0.9, `M${-W + 2} -86L${-W - 12} 2M${W - 2} -86L${W + 12} 2`, 0.85);
  for (const x of [-W + 2, 0, W - 2]) s += _gfPole(x, -86, 0, '#e8e2d2', 3);
  s += _gfsTable(-W + 8, -W * 0.36, -24, true) + _gfsTable(-W * 0.3, W * 0.3, -24, true) + _gfsTable(W * 0.36, W - 8, -24, true);
  for (const L of _gfsLaid(rows, judged, [{ x0: -W + 8, x1: W - 8, y: -24 }], 6)) s += _gfsItemSvg(L.e, L.x, L.y, L.place);
  for (let i = 0; i < 10; i++) { const a = -W + i * (W * 2 / 10), t = i % 2 ? can : grn; s += A.P(t[1], `M${A.f1(a)} -86h${A.f1(W / 5 + 0.4)}l2 -10h${A.f1(-W / 5 - 4)}z`) + A.P(t[0], `M${A.f1(a + 1)} -86h${A.f1(W / 5 - 2)}l2 -9h${A.f1(-W / 5 + 1)}z`, 0.9); }
  s += _gfAwning(-W, W, -86, -78, ['#3a7656', '#f4f0e2'], 10, 'st') + _gfSign('Vale Show', 0, -104, 40, 13, '#fbf3e0');
  if (look === 'shut') s += _gfCover(-W + 4, W - 4, -76, -12, '#c8c0a4');
  return s;
}
/** The Show's parts (94-garden-zz-8fair-6yard.js gardenFairParts2 asks). */
function gardenFairShowParts(r, look) {
  const m = _gfa.m || _gfaM(), S = gardenFairShowNow(m), vn = S ? S.vn : -1, rows = S ? gardenFairShowEntries(vn, m) : [], judged = S && (S.stage === 'results' || S.stage === 'late') ? vn : 0;
  const sig = look + '|' + vn + '|' + (judged ? 'j' : '') + '|' + rows.map(e => e.cls + e.item + e.who + e.n).join(',');
  if (r.kind === 'show-tables') return [{ part: 'tables', sig, svg: () => _gfsTablesSvg(r, look, rows, judged), hit: 1.3, hitUp: 40, label: 'The Vale Show tables' }];
  return [
    { part: 'back', sig, dy: -r.h * 0.62, svg: () => _gfsMarqueeBack(r, look, rows, judged), hit: 0 },
    { part: 'front', sig: look, svg: () => _gfsMarqueeFront(r, look), hit: 1.9, hitUp: 70, label: 'The Vale Show marquee' }];
}
/* ---------- the tick: the judges' walk, the results; and the programme's button ---------- */
gardenFairTickAdd((m) => {
  const S = gardenFairShowNow(m);
  _gfsWalkTick(m, S);
  _gfsResults(m, S);
  // (your prize vegetable is weighed on the day: an entry of it follows its weight while entries are open)
  if (S && S.stage === 'entries' && !m.visit && performance.now() - (_gfsh.vegT || 0) > 30000) {
    _gfsh.vegT = performance.now();
    try { const e = _gfshMine(S.vn).veg, P = typeof _gtgvGet === 'function' ? _gtgvGet() : null; if (e && P && e[0] === 'veg:' + P.k) { const u = _gtgvUnits(); if (u > e[1]) gardenFairShowEnter(S.vn, 'veg', { item: e[0], n: u }); } } catch (e2) { /* as entered */ }
  }
}, () => { _gfsWalkEnd(); _gfsh.walk = null; });
