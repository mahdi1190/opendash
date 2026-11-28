/* ============================================================
   PHASE 1: THE WORK BED (FUN-ROADMAP theme J, real work: "a little bed that looks after itself while you are busy elsewhere").

   Any thing of the kind `work-bed` (the decoration work-bed: twelve squares in an oak frame). It comes once, on the doorstep, from Mother
   Thistle. E "Choose its flowers": three of eight (cornflower, poppy, primrose, foxglove, lavender, daisy, marigold, heather); change them
   whenever you like.
   Growth: it reads ONLY your focus sessions' start and length (gameStats().focus.list: never which task, never anything else), each one
   once, from when the bed was set out: a session of 25 minutes or more puts a bud in the next free square (50 or more a bigger one, 90 or
   more the biggest), the colours taking turns. A bud opens over the next hour. Over a week the bed becomes a picture. On a Monday the
   oldest blooms go to seed: a packet of one of three flowers nobody can buy (quiet poppy, hush aster, lamplight daisy), into your pockets.
   Never asks, never counts: no numbers, no streak, nothing wilts, nothing says "missed". An empty bed is a pretty mulched bed with a robin
   on its edge. A bed in full bloom draws bees and butterflies.
   Friends: they see your bed in your three flowers with every square in bloom, always (p1.wb: the three choices only), so nothing about
   your real work shows. Friends cannot change it.
   SAVES: g.wd 'p1.bed.<uid>' { c [three flowers], sq [[size, which of the three, when it came]], last (the last session start taken),
   turn, mon (the last Monday it went to seed) }, ledger lines for the seeds. No ribbon (a ribbon would count real work).
   ============================================================ */
const P1WB = Object.freeze({ min: 25 * 60000, mid: 50 * 60000, big: 90 * 60000, open: 60 * 60000, reach: 1.9, seeds: Object.freeze(['quiet-poppy', 'hush-aster', 'lamplight-daisy']) });
// the eight flowers: colours for the head, its eye, the leaf; form: how it is drawn
const P1_BED = Object.freeze([
  Object.freeze({ id: 'cornflower', name: 'cornflowers', c: '#4a6fe3', c2: '#2e4aa8', eye: '#1e2a6a', form: 'star' }),
  Object.freeze({ id: 'poppy', name: 'poppies', c: '#e23d28', c2: '#b82a1a', eye: '#1d1d1d', form: 'cup' }),
  Object.freeze({ id: 'primrose', name: 'primroses', c: '#f8e58c', c2: '#e8c860', eye: '#f39c12', form: 'flat' }),
  Object.freeze({ id: 'foxglove', name: 'foxgloves', c: '#c45fa0', c2: '#9a3a7a', eye: '#f4e4ef', form: 'spike' }),
  Object.freeze({ id: 'lavender', name: 'lavender', c: '#9b7fd1', c2: '#7a5ab0', eye: '#c7b6ee', form: 'spike' }),
  Object.freeze({ id: 'daisy', name: 'daisies', c: '#fbfbf6', c2: '#e0e0d8', eye: '#f4c430', form: 'flat' }),
  Object.freeze({ id: 'marigold', name: 'marigolds', c: '#f39c12', c2: '#c0561a', eye: '#a8400a', form: 'pom' }),
  Object.freeze({ id: 'heather', name: 'heather', c: '#c870b8', c2: '#9a4a8a', eye: '#e8a8d8', form: 'sprig' }),
]);
const _p1wb = { dirty: true, at: 0, hooked: false };

/* ---------- the bed's own record ---------- */
function _p1wbRec(uid) { const v = p1Get('bed.' + uid, null); return v && typeof v === 'object' ? v : null; }
/** Your focus sessions' starts and lengths: nothing else is read. */
function _p1wbSessions() {
  let list = []; try { const st = typeof gameStats === 'function' ? gameStats() : null; list = (st && st.focus && st.focus.list) || []; } catch (e) { list = []; }
  const out = []; for (const s of list) { const start = Number(s && s.s) || 0, ms = Number(s && s.ms) || 0; if (start > 0 && ms > 0) out.push({ s: start, ms }); }
  return out.sort((a, b) => a.s - b.s);
}
function _p1wbNow() { return typeof _gdNow === 'function' ? _gdNow() : Date.now(); }   // clock-ok: the garden's own clock
/** Look at the sessions since the bed last looked (when a focus session ends, and now and then): buds; on a Monday, seeds. */
function _p1wbGrow() {
  if (p1Visiting()) return;
  const now = performance.now(); if (!_p1wb.dirty && now - _p1wb.at < 30000) return; _p1wb.dirty = false; _p1wb.at = now;
  const beds = p1KindThings('work-bed'); if (!beds.length) return;
  const S = _p1wbSessions(), today = _gdToday();
  // the week's Monday (today, or the last one): the oldest blooms go to seed once a week, whenever you next come (not only if you came on the Monday)
  const dow = new Date(today + 'T12:00:00Z').getUTCDay(), monday = typeof Clock !== 'undefined' && Clock.addDays ? Clock.addDays(today, -((dow + 6) % 7)) : today;   // clock-ok: the weekday of an ISO day
  for (const t of beds) {
    let R = _p1wbRec(t.id), changed = false;
    if (!R) { R = { c: null, sq: [], last: _p1wbNow(), turn: 0, mon: monday }; changed = true; }   // (only sessions after it was set out count; its first seeds come next week)
    if (!R.mon) { R.mon = monday; changed = true; }
    for (const s of S) {
      if (s.s <= R.last) continue;
      R.last = s.s; changed = true;
      if (s.ms < P1WB.min || R.sq.length >= 12) continue;
      R.sq.push([s.ms >= P1WB.big ? 3 : s.ms >= P1WB.mid ? 2 : 1, (R.turn || 0) % 3, s.s + s.ms]); R.turn = ((R.turn || 0) + 1) % 3;
    }
    if (R.mon < monday) {
      R.mon = monday; changed = true;
      const open = R.sq.filter(q => _p1wbNow() - q[2] >= P1WB.open);
      if (open.length >= 3) {
        const seed = P1WB.seeds[p1Hash('p1wbseed|' + t.id + '|' + today) % P1WB.seeds.length];
        if (typeof gardenPlant === 'function' && gardenPlant(seed)) { const g = _gdG(), lk = 'p1wb.' + t.id + '.' + monday; if (!g.led[lk]) g.led[lk] = { d: today, k: 'p1', n: 1, i: { ['seed:' + seed]: 2 } }; setTimeout(() => p1Say(`A new week: the oldest flowers in your work bed have gone to seed. Two seeds of ${gardenPlant(seed).name.toLowerCase()}, a flower nobody sells. In your pockets.`, { icon: 'sprout', ms: 8000 }), 1500); }
        R.sq = R.sq.slice(Math.min(4, open.length));
      }
    }
    if (changed) { _gdG().wd['p1.bed.' + t.id] = R; _wdSave(); p1Snap(); }
  }
}

/* ---------- drawing it: what grows in each square ---------- */
/** One square's planting: a low mound of leaves that fills it, and on it one bud, or, once open, a clump of three stems of the flower. */
function _p1wbClump(F, size, open, k, i) {
  const lean = (p1Hash('p1wbc|' + i) % 3) - 1, leaves = `<ellipse cx="0" cy="-.6" rx="${(6.4 * k).toFixed(1)}" ry="${(2.1 * k).toFixed(1)}" fill="#3e6a34"/><ellipse cx="-1.4" cy="-1.3" rx="${(4.2 * k).toFixed(1)}" ry="${(1.4 * k).toFixed(1)}" fill="#5e8a44"/><ellipse cx="-2.2" cy="-1.8" rx="${(1.8 * k).toFixed(1)}" ry=".7" fill="#8aba5e" opacity=".8"/>`;
  if (!open) return leaves + _p1wbPlant(F, size, false, k);
  return leaves + `<g transform="translate(${(-3.6 * k).toFixed(1)} .2) rotate(${-8 + lean * 3})">${_p1wbPlant(F, Math.max(1, size - 1), true, k * .78)}</g><g transform="translate(${(3.4 * k).toFixed(1)} .4) rotate(${7 + lean * 3})">${_p1wbPlant(F, Math.max(1, size - 1), true, k * .82)}</g>` + _p1wbPlant(F, size, true, k);
}
function _p1wbPlant(F, size, open, k) {
  const s = (size === 3 ? 1.35 : size === 2 ? 1.12 : .92) * (k || 1), stem = (open ? 8 : 5) * s;
  let g = `<path d="M0 0V${(-stem).toFixed(1)}" stroke="#4f7a3a" stroke-width="${(1.1 * s).toFixed(2)}"/><path d="M0 ${(-stem * .35).toFixed(1)}q-3 -1 -4 -3.4q2.6 -.2 4 1.6M0 ${(-stem * .55).toFixed(1)}q3 -1 3.8 -3q-2.4 0 -3.8 1.4" fill="#5e8a44"/>`;
  const y = -stem;
  if (!open) return g + `<ellipse cx="0" cy="${(y - 1.4 * s).toFixed(1)}" rx="${(1.5 * s).toFixed(2)}" ry="${(2.4 * s).toFixed(2)}" fill="#6a9a4a"/><ellipse cx="0" cy="${(y - 2.6 * s).toFixed(1)}" rx="${(.9 * s).toFixed(2)}" ry="${(1.1 * s).toFixed(2)}" fill="${F.c}"/>`;
  const r = 2.6 * s;
  if (F.form === 'spike') { for (let i = 0; i < 5; i++) { const yy = y - i * 1.9 * s, rr = r * (1 - i * .14) * .7; g += `<ellipse cx="${(i % 2 ? .5 : -.5) * s}" cy="${yy.toFixed(1)}" rx="${rr.toFixed(2)}" ry="${(rr * .8).toFixed(2)}" fill="${i % 2 ? F.c2 : F.c}"/>`; } return g + `<ellipse cx="${(-.6 * s).toFixed(1)}" cy="${(y - .6 * s).toFixed(1)}" rx="${(.7 * s).toFixed(2)}" ry="${(.5 * s).toFixed(2)}" fill="${F.eye}" opacity=".8"/>`; }
  if (F.form === 'sprig') { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .32; g += `<circle cx="${(Math.cos(a) * r * .9).toFixed(1)}" cy="${(y + Math.sin(a) * r * .9 + r * .4).toFixed(1)}" r="${(r * .36).toFixed(2)}" fill="${i % 2 ? F.c2 : F.c}"/>`; } return g; }
  if (F.form === 'pom') return g + `<circle cx="0" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${F.c2}"/><circle cx="${(-.4 * s).toFixed(1)}" cy="${(y - .5 * s).toFixed(1)}" r="${(r * .72).toFixed(2)}" fill="${F.c}"/><circle cx="${(-.9 * s).toFixed(1)}" cy="${(y - 1 * s).toFixed(1)}" r="${(r * .3).toFixed(2)}" fill="#ffd890" opacity=".7"/>`;
  if (F.form === 'cup') return g + `<path d="M${(-r).toFixed(1)} ${y.toFixed(1)}q${r.toFixed(1)} ${(-r * 1.9).toFixed(1)} ${(r * 2).toFixed(1)} 0q${(-r).toFixed(1)} ${(r * .9).toFixed(1)} ${(-r * 2).toFixed(1)} 0z" fill="${F.c}"/><path d="M${(-r * .9).toFixed(1)} ${y.toFixed(1)}q${(r * .4).toFixed(1)} ${(-r * 1.4).toFixed(1)} ${(r * .9).toFixed(1)} ${(-r * .9).toFixed(1)}" fill="${F.c2}" opacity=".6"/><circle cx="0" cy="${(y - .5 * s).toFixed(1)}" r="${(r * .28).toFixed(2)}" fill="${F.eye}"/>`;
  // star and flat: petals round an eye
  let p = ''; const n = F.form === 'star' ? 7 : 6;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, px = Math.cos(a) * r * .62, py = Math.sin(a) * r * .5; p += `<ellipse cx="${px.toFixed(1)}" cy="${(y + py).toFixed(1)}" rx="${(r * (F.form === 'star' ? .46 : .5)).toFixed(2)}" ry="${(r * .34).toFixed(2)}" fill="${i % 3 ? F.c : F.c2}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${px.toFixed(1)} ${(y + py).toFixed(1)})"/>`; }
  return g + p + `<circle cx="0" cy="${y.toFixed(1)}" r="${(r * .3).toFixed(2)}" fill="${F.eye}"/>`;
}
const _P1WB_ROBIN = '<g class="ad-peck"><ellipse cx="0" cy="-3.2" rx="3.6" ry="2.8" fill="#7a5a3a"/><path d="M-2.6 -2.6q2.6 2.4 5.4 0q-.6 -2.6 -2.8 -2.8q-2 .2 -2.6 2.8z" fill="#e06a30"/><circle cx="2.4" cy="-5.6" r="2" fill="#7a5a3a"/><path d="M4.2 -5.8l1.6 .4l-1.6 .4z" fill="#2a2018"/><circle cx="2.8" cy="-6" r=".45" fill="#111"/><path d="M-3.4 -4.2l-2.4 -1.6l.4 2.2z" fill="#5a4028"/><path d="M-.4 -.6v1.2M1 -.6v1.2" stroke="#4a3a2a" stroke-width=".5"/></g>';
const _P1WB_BEE = '<g class="ad-swoop"><ellipse cx="0" cy="0" rx="1.8" ry="1.3" fill="#f0c030"/><path d="M-.6 -1.2v2.4M.5 -1.2v2.4" stroke="#2a2018" stroke-width=".6"/><ellipse cx="-.4" cy="-1.6" rx="1.1" ry=".7" fill="#ffffff" opacity=".75"/></g>';
const _P1WB_FLY = '<g class="ad-swoop" style="animation-delay:-1.7s"><path d="M0 0q-2.4 -2.6 -3.2 .2q1.8 1.4 3.2 -.2q2.4 -2.6 3.2 .2q-1.8 1.4 -3.2 -.2z" fill="#f08a3a"/><circle r=".5" fill="#3a2a1a"/></g>';
/** The bed's live picture: its squares (yours as they grow; a friend's always in bloom), a robin when it is empty, visitors when full. */
function _p1wbSvg(C, sq, f, full) {
  const flowers = (C || [0, 1, 5]).map(i => P1_BED[i] || P1_BED[0]); let g = '';
  const cells = full ? P1_BED_SQ.map((q, i) => [1 + (p1Hash('p1wbf|' + i) % 3), i % 3, 0]) : sq;
  for (let i = 0; i < Math.min(12, cells.length); i++) {
    const q = P1_BED_SQ[i], c = cells[i], open = full || _p1wbNow() - c[2] >= P1WB.open;
    g += `<g transform="translate(${q.x} ${q.y})">${_p1wbClump(flowers[c[1] % 3], c[0], open, (i < 6 ? .92 : 1) * 1.25, i)}</g>`;
  }
  if (!cells.length) g += `<g transform="translate(48 -26)">${_P1WB_ROBIN}</g>`;
  if (full || cells.length >= 12 && cells.every(c => _p1wbNow() - c[2] >= P1WB.open)) g += `<g transform="translate(-20 -34)">${_P1WB_BEE}</g><g transform="translate(26 -38)">${_P1WB_FLY}</g>`;
  return `<g transform="scale(${.8 * f} .8)">${g}</g>`;
}
function _p1wbShow() {
  const keep = new Set(), visit = p1Visiting(), P1 = visit ? p1Theirs() : null;
  for (const t of p1KindThings('work-bed')) {
    const f = t.src === 'decor' && typeof _p1tbFlip === 'function' ? _p1tbFlip(t) : 1, key = 'wb:' + t.id;
    let svg = null, sig = '';
    if (visit) { const row = P1 && Array.isArray(P1.wb) ? P1.wb.find(r => r[0] === t.cx && r[1] === t.cy) : null; if (!row) continue; const C = [row[2], row[3], row[4]]; svg = () => _p1wbSvg(C, [], f, true); sig = 'v' + C.join(','); }
    else {
      const R = _p1wbRec(t.id), C = R && Array.isArray(R.c) ? R.c : null, sq = R && Array.isArray(R.sq) ? R.sq : [];
      let opened = 0; for (const q of sq) if (_p1wbNow() - q[2] >= P1WB.open) opened++;
      svg = () => _p1wbSvg(C, C ? sq : [], f, false); sig = (C ? C.join(',') : '-') + '|' + sq.length + '|' + opened + '|' + (sq.length ? sq[0][2] : 0);
    }
    keep.add(key);
    p1Spr(key, { x: t.x, y: t.y, z: t.y + .012, lift: 4, svg }, sig + '|' + f);
  }
  p1SprKeep('wb:', keep);
}

/* ---------- choosing its flowers ---------- */
function _p1wbFlowerSvg(i) { const F = P1_BED[i]; return `<svg viewBox="-7 -14 14 15" width="28" height="30" aria-hidden="true">${_p1wbPlant(F, 2, true, .9)}</svg>`; }
function _p1wbChoose(t) {
  const R0 = _p1wbRec(t.id), pick = R0 && Array.isArray(R0.c) ? R0.c.slice() : [];
  const list = P1_BED.map((F, i) => ({ item: 'p1bed:' + i, n: 1, name: F.name.charAt(0).toUpperCase() + F.name.slice(1), svg: _p1wbFlowerSvg(i), i }));
  const words = () => pick.length ? `Chosen: ${pick.map(i => P1_BED[i].name).join(', ')}.${pick.length < 3 ? ' Choose ' + (3 - pick.length === 1 ? 'one more.' : 'two more.') : ''}` : 'Choose three flowers for it. They take turns, square by square.';
  const T = p1Choose({ name: 'The work bed', art: '<g transform="translate(0 -4) scale(.36)"><path d="M-54 -23H54L58 -7H-58Z" fill="#4a3428"/><path d="M-59 -7H59V3H-59Z" fill="#8a6a46"/><path d="M-55 -27H55V-22.6H-55Z" fill="#6a5034"/></g>', line: words(), verb: 'Choose', list, bye: 'Done',
    pick(c, T2, b) {
      const at = pick.indexOf(c.i); if (at >= 0) pick.splice(at, 1); else { if (pick.length >= 3) pick.shift(); pick.push(c.i); }
      for (const x of T2.p1row.querySelectorAll('.p1-give-b')) x.classList.toggle('is-on', pick.includes(Number(String(x.getAttribute('data-i')))));
      T2.el.querySelector('.wd-talk-t').textContent = words();
      if (pick.length === 3) { const R = Object.assign({ c: null, sq: [], last: _p1wbNow(), turn: 0, mon: '' }, _p1wbRec(t.id) || {}); R.c = pick.slice(); _gdG().wd['p1.bed.' + t.id] = R; _wdSave(); p1Snap(); T2.el.querySelector('.wd-talk-t').textContent = `${P1_BED[pick[0]].name.charAt(0).toUpperCase() + P1_BED[pick[0]].name.slice(1)}, ${P1_BED[pick[1]].name} and ${P1_BED[pick[2]].name}. The bed will grow them in its own time, while you are busy elsewhere.`; }
      void b;
    } });
  if (T && T.p1row) [...T.p1row.querySelectorAll('.p1-give-b')].forEach((x, i) => { x.setAttribute('data-i', String(i)); if (pick.includes(i)) x.classList.add('is-on'); });
}
function _p1wbLook(t) {
  if (p1Visiting()) { const who = typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : 'your friend'; p1Say(`${who}’s work bed, in full flower. It looks after itself while they are busy elsewhere.`, { icon: 'sprout' }); return; }
  const R = _p1wbRec(t.id); if (!R || !Array.isArray(R.c)) { _p1wbChoose(t); return; }
  const sq = R.sq || [], names = R.c.map(i => P1_BED[i].name), open = sq.filter(q => _p1wbNow() - q[2] >= P1WB.open).length;
  const line = !sq.length ? 'A pretty mulched bed, waiting. A robin is sitting on its edge.' : open < sq.length ? `${names[0].charAt(0).toUpperCase() + names[0].slice(1)}, ${names[1]} and ${names[2]}, some still in bud.` : sq.length >= 12 ? 'Every square in flower. The bees have found it.' : `${names[0].charAt(0).toUpperCase() + names[0].slice(1)}, ${names[1]} and ${names[2]}, coming up in their own time.`;
  try { wdTalk({ name: 'The work bed', art: '', lines: [line], actions: [{ label: 'Change its flowers', run: () => _p1wbChoose(t) }], at: { x: t.x, y: t.y }, bye: 'Lovely' }); } catch (e) { p1Say(line); }
}

/* ---------- the feature ---------- */
p1Feature({
  id: 'workbed',
  boot() { if (!_p1wb.hooked) { _p1wb.hooked = true; try { document.addEventListener('opendash:game', (e) => { if (e && e.detail && e.detail.kind === 'focus') _p1wb.dirty = true; }); } catch (e) { /* the half-minute look still finds it */ } } },
  tick() { try { _p1wbGrow(); _p1wbShow(); } catch (e) { _p1Err('workbed', e); } },
  painted() { p1SprKeep('wb:', new Set()); _p1wb.dirty = true; },
  end() { p1SprKeep('wb:', new Set()); },
  rows(px, py, out) {
    const E = p1NearestEdge(p1KindThings('work-bed'), px, py, P1WB.reach); if (!E) return; const t = E.t;   // (measured as Pick up is: its own use comes first)
    const R = p1Visiting() ? null : _p1wbRec(t.id), words = p1Visiting() ? 'Look at their work bed' : !R || !Array.isArray(R.c) ? 'Choose its flowers' : 'Look at the work bed';
    out.push({ key: 'p1:wb:' + t.id, src: 'p1:wb:' + t.id, act: 'p1-workbed', words, x: E.x, y: E.y, promptY: t.y - 1.4, pri: .5, run: () => { _p1wbLook(t); return true; } });
  },
  wire(o) {   // only the three flowers chosen: a friend always sees it in full bloom (nothing about your real work goes anywhere)
    if (p1Visiting()) return;
    const rows = [];
    for (const t of p1KindThings('work-bed')) { const R = _p1wbRec(t.id); if (!R || !Array.isArray(R.c) || R.c.length !== 3) continue; rows.push([t.cx, t.cy, R.c[0] & 7, R.c[1] & 7, R.c[2] & 7]); if (rows.length >= 2) break; }
    if (rows.length) o.wb = rows;
  },
});
