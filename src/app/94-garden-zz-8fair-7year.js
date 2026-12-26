/* ============================================================
   THE YEAR WHEEL, invitations and keepsakes (FUN-ROADMAP Phase 7, step 2). The Journal's "The year" gets a painted wheel above its list:
   four season quarters (winter at the top in the north, six months on in the south), the months round the rim, the full moons on an
   inner ring, and a bead for every public event of the year (FAIR_YEAR_EVENTS: the fair's four visits, the Vale Show at two of them,
   the small days of 94-garden-wonder-9days.js, the vale's Frost Fair). A brass hand points at today.
   - Within seven days an event's bead glows. One you have never been to shows only "Something is coming… in 3 days".
   - Events you went to this year get a stamp (the fair: you came to it; the Show: you entered; a small day: you were in your garden for
     it; the Frost Fair: you took part). Four stamps in a year give the painted year wheel, once, for your garden. "With Sam" notes (who
     was at a fair with you) are kept on this computer only, never sent.
   - Click a bead: what it is, when, and "Invite a friend": a card arrives in their post (the social act `invite`, its p the event and
     its year: lib/friends/garden.mjs keeps it). When you both go to a fair one of you invited the other to, each of you gets the
     matching keepsake on your own computer (a pair of carousel tokens: yours, and theirs).
   - Visiting a friend, their stamps this year (their snapshot's fa.yw) show as a faint ring outside yours.
   "Put it on my calendar" waits for the owner's answer (roadmap question 7): not built.
   SAVED (garden.wd): fa.yw.<year> the stamps of being there (a bit a FAIR_YEAR_EVENTS row), fa.with.<vn> friend ids at that fair with
   you (local only), fa.inv.<p> the friends you sent a card for p. Friends see this year's stamps (the snapshot's fa.yw).
   ============================================================ */
const _gfw = { tickT: 0, sel: '', told: new Set(), paired: new Set() };
const _GFW_MO = Object.freeze(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
const _GFW_DAY_KEY = Object.freeze({ wassail: 'dw', midfire: 'df', lanterns: 'dl', supper: 'ds' });
function _gfwYear(m) { return Number(String((m && m.today) || _gdToday()).slice(0, 4)); }
function _gfwSouth(m) { return !!(m && m.south); }
/** An event's days in year y: { from, to } ISO, or null. */
function _gfwDates(ev, y, south) {
  try {
    if (ev.src === 'fair' || ev.src === 'show') { const v = FAIR_VISIT.get(ev.ref), D = v && gardenFairDates(v, y, south); if (!D) return null; return ev.src === 'show' ? { from: D.to, to: D.to } : D; }
    if (ev.src === 'day') { const r = (typeof WD_DAYS !== 'undefined' ? WD_DAYS : []).find(q => q.id === ev.ref); if (!r) return null; const sh = south && !r.sky, f = _wdMd(r.from, sh), t = _wdMd(r.to, sh); return { from: y + '-' + f, to: (t < f ? y + 1 : y) + '-' + t }; }
    if (ev.src === 'fest') { const r = typeof VALE_YEAR_ROW !== 'undefined' ? VALE_YEAR_ROW.get(ev.ref) : null; return r && typeof valeFestDates === 'function' ? valeFestDates(r, y, south) : null; }
  } catch (e) { /* not on this calendar */ }
  return null;
}
function _gfwName(ev) {
  try {
    if (ev.src === 'fair') { const v = FAIR_VISIT.get(ev.ref); return v.with ? 'The fair’s wagons, for ' + v.short : v.name; }
    if (ev.src === 'show') return 'The Vale Show, at ' + FAIR_VISIT.get(ev.ref).short;
    if (ev.src === 'day') { const r = WD_DAYS.find(q => q.id === ev.ref); return r ? r.name : ev.id; }
    if (ev.src === 'fest') { const r = VALE_YEAR_ROW.get(ev.ref); return r ? r.name : ev.id; }
  } catch (e) { /* plain */ }
  return ev.id;
}
function _gfwBlurb(ev) {
  try {
    if (ev.src === 'fair') return 'The travelling fair comes by road: rides, games and prizes, Friday to Sunday, ten till ten.';
    if (ev.src === 'show') return 'In the Show marquee: the heaviest vegetable, the longest fish, the brightest posy, the best bake, the oddest find and the oddest carrot.';
    if (ev.src === 'day') { const r = WD_DAYS.find(q => q.id === ev.ref); return r ? r.blurb : ''; }
    if (ev.src === 'fest') { const r = VALE_YEAR_ROW.get(ev.ref); return r ? r.blurb : ''; }
  } catch (e) { /* plain */ }
  return '';
}
function _gfwVn(ev, y) { const v = FAIR_VISIT.get(ev.ref); return v ? _faVn(v, y + '-06-01') : -1; }
/** This year's stamps (and any year's): a bit a row, from what the garden already keeps and the fair's own record of being there. */
function gardenFairYearStamps(y) {
  const W = _wdG(); let bits = Number(W['fa.yw.' + y]) || 0;
  FAIR_YEAR_EVENTS.forEach((ev, i) => {
    let on = false;
    if (ev.src === 'fair') on = !!W['fa.at.' + _gfwVn(ev, y)];
    else if (ev.src === 'show') { const sh = W['fa.sh.' + _gfwVn(ev, y)]; on = !!(sh && typeof sh === 'object' && Object.keys(sh).length); }
    else if (ev.src === 'day') { const k = _GFW_DAY_KEY[ev.ref]; on = !!(k && W[k + '.' + y]); }
    else if (ev.src === 'fest') on = !!W['vf.' + ev.ref + '.' + y];
    if (on) bits |= (1 << i);
  });
  return bits & 16777215;
}
function _gfwCount(bits) { let n = 0; for (let b = bits; b; b >>>= 1) n += b & 1; return n; }
/** Seen in any year (a stamp, ever): an event you have never been to keeps its secret. */
function _gfwSeenBits(y) {
  const W = _wdG(); let bits = 0;
  for (const k of Object.keys(W)) if (/^fa\.yw\.\d{4}$/.test(k)) bits |= Number(W[k]) || 0;
  for (let yy = y; yy >= Math.max(2026, y - 3); yy--) bits |= gardenFairYearStamps(yy);
  return bits;
}
function gardenFairYearWire() { try { const m = _gfaM(); if (!m || m.visit) return 0; return gardenFairYearStamps(_gfwYear(m)); } catch (e) { return 0; } }
/* ---------- being there (the tick): a stamp, the friends who were with you, the keepsakes ---------- */
function _gfwTick(m, P) {
  if (performance.now() - _gfw.tickT < 15000) return; _gfw.tickT = performance.now();
  const W = _wdG(), y = _gfwYear(m), today = String(m.today);
  // at the fair (yours or a friend's): you came to it, and who was there with you
  if (P && (P.phase === 'open' || P.phase === 'night')) {
    const near = _gfa.rows.some(r => !r.aboard && Math.hypot(r.x - _gw.px, r.y - _gw.py) < 12);
    if (near) {
      if (!W['fa.at.' + P.vn]) { W['fa.at.' + P.vn] = today; _wdSave(); }
      const ids = new Set(Array.isArray(W['fa.with.' + P.vn]) ? W['fa.with.' + P.vn] : []), n0 = ids.size;
      try {
        if (m.visit && m.visit.fid) ids.add(String(m.visit.fid));
        if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A && !A.me && A.f && Math.hypot(A.x - _gw.px, A.y - _gw.py) < 16) ids.add(String(A.f));
      } catch (e) { /* alone */ }
      if (ids.size !== n0) { W['fa.with.' + P.vn] = [...ids].slice(0, 8); _wdSave(); }
    }
  }
  // a small day in your own garden, at its hour: you were there for it
  if (!m.visit && typeof WD_DAYS !== 'undefined') FAIR_YEAR_EVENTS.forEach((ev, i) => {
    if (ev.src !== 'day') return; const r = WD_DAYS.find(q => q.id === ev.ref); if (!r || !_wdDayOn(r, m)) return;
    const k = 'fa.yw.' + y, b = Number(W[k]) || 0; if (!(b & (1 << i))) { W[k] = b | (1 << i); _wdSave(); }
  });
  // four stamps in a year: the painted year wheel, once
  if (!m.visit && _gfwCount(gardenFairYearStamps(y)) >= FAIR_YEAR_KEEP && typeof gpGrant === 'function' && gpGrant('fair.year-wheel', { 'decor:fair-year-wheel': 1 })) {
    setTimeout(() => { try { gardenToast('Four stamps on your year: a painted year wheel, for your garden. It is in your bag.', { icon: 'gift', timeout: 8000 }); } catch (e) { /* quiet */ } }, 1200);
  }
  _gfwPairs(m);
}
/* ---------- invitations ---------- */
/** The words for an invitation's event ('the May fair', 'lantern night', 'minding your garden'). */
function gardenFairInviteWords(p) {
  const I = fairInviteParse(p); if (!I) return 'something on the year';
  if (I.ev === 'mind-garden') return 'minding their garden';
  const n = _gfwName(I.row); return n.charAt(0).toLowerCase() + n.slice(1);
}
function _gfwDateWords(iso) { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z'); return d.getUTCDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]; }   // clock-ok: a calendar day in words
function _gfwCardText(p, who) {
  const I = fairInviteParse(p); if (!I) return [`${who} sent you a card. It has a little drawing of a striped tent on it.`];
  if (I.ev === 'mind-garden') return ['I am going away for a few days. Would you look in on my garden now and then? Water anything that looks thirsty, and say hello to the birds.', 'Thank you. I will bring you something back.'];
  const D = _gfwDates(I.row, I.year, false), when = D ? _gfwDateWords(D.from) : '';
  if (I.row.src === 'fair') return [`Come to ${FAIR_VISIT.get(I.row.ref).short} with me!${when ? ' It comes by road on ' + when + ', Friday to Sunday, ten till ten.' : ''}`, 'Meet me by the carousel. I will be the one on the horse, waving.'];
  if (I.row.src === 'show') return [`Come to the Vale Show with me${when ? ', on ' + when : ''}! Bring your best vegetable.`, 'Mine is enormous. Probably. Bramble says it is “firm”.'];
  return [`It is ${_gfwName(I.row).toLowerCase()}${when ? ' on ' + when : ''}. Come and see it with me?`, _gfwBlurb(I.row)];
}
/** Friends' cards from the post's point of view: the social inbox's `invite` acts, made into letters (all: read ones too). */
function gardenFairInviteLetters(m, all) {
  const out = [];
  try {
    const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (!d || !Array.isArray(d.inbox)) return out;
    const today = (m && m.today) || _gdToday();
    for (const a of d.inbox) {
      if (!a || a.t !== 'invite' || a.dir !== 'in' || typeof a.p !== 'string' || !fairInviteParse(a.p)) continue;
      if (!all && _wdDaysBetween(a.d, today) > 40) continue;
      const who = typeof _gscFirst === 'function' ? _gscFirst(a.f) : 'A friend';
      out.push({ id: 'inv-' + String(a.id).slice(0, 40), from: who, card: 'fair', text: _gfwCardText(a.p, who), sign: who, due: '' });
    }
  } catch (e) { /* none */ }
  return out;
}
/** A card arriving (94-garden-social-1core.js _gscArrived): its toast, and a way to read it at once. */
function gardenFairInviteArrived(d, from, who) {
  if (!d || typeof d.p !== 'string' || !fairInviteParse(d.p)) return null;
  const row = { id: 'inv-' + String(d.id).slice(0, 40), from: who, card: 'fair', text: _gfwCardText(d.p, who), sign: who, due: '' };
  return { text: `${who} sent you a card for ${gardenFairInviteWords(d.p)}`, action: { label: 'Read it', run: () => { try { wdLetterPage(row); } catch (e) { console.error('[year] card', e); } } } };
}
/** Send a card for an event (a friend picker first). */
function gardenFairInviteSend(evId, year) {
  const p = fairInviteId(evId, year), friends = typeof _gscFriendList === 'function' ? _gscFriendList() : [];
  if (!friends.length) { wdWhisper('Make a friend in Friends first, and you can send them a card.', 5000); return; }
  wdPage({ title: 'Send a card', width: 460, text: [`A card for ${gardenFairInviteWords(p)}, to arrive in a friend’s post. If you both go, you each get a keepsake.`],
    after(el) {
      const list = _gdpEl('div', 'gfa-prog'), sent = new Set(Array.isArray(_wdG()['fa.inv.' + p]) ? _wdG()['fa.inv.' + p] : []);
      for (const f of friends.slice(0, 20)) {
        const row = _gdpEl('div', 'gfa-prog-row'), t = _gdpEl('span', 'gfa-prog-t'); t.appendChild(_gdpEl('b', null, typeof gardenSocialName === 'function' ? gardenSocialName(f.id) : 'A friend')); if (sent.has(f.id)) t.appendChild(_gdpEl('small', 'muted', 'A card is on its way.')); row.appendChild(t);
        const b = uiButton({ label: sent.has(f.id) ? 'Sent' : 'Send', icon: 'mail', size: 'sm', run: async () => {
          if (sent.has(f.id)) return; b.disabled = true;
          const r = typeof gardenSocialAct === 'function' ? await gardenSocialAct(f.id, 'invite', { p }, { quiet: true }) : null;
          if (r) { sent.add(f.id); const W = _wdG(); W['fa.inv.' + p] = [...sent].slice(0, 20); _wdSave(); gardenToast(`A card is on its way to ${typeof _gscFirst === 'function' ? _gscFirst(f.id) : 'your friend'}.`, { icon: 'mail', kind: 'ok', timeout: 4000 }); b.textContent = 'Sent'; }
          else b.disabled = false;
        } });
        row.appendChild(b); list.appendChild(row);
      }
      el.appendChild(list);
    } });
}
/** You both went to a fair one of you invited the other to: the matching keepsake, on each computer, once. */
function _gfwPairs(m) {
  if (m.visit || typeof gpGrant !== 'function' || typeof gtgPair !== 'function') return;
  const W = _wdG(), pairs = [];
  try {
    for (const k of Object.keys(W)) { const mm = /^fa\.inv\.(.+)$/.exec(k); if (!mm || !Array.isArray(W[k])) continue; for (const fid of W[k]) pairs.push([mm[1], String(fid)]); }
    const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null;
    if (d && Array.isArray(d.inbox)) for (const a of d.inbox) if (a && a.t === 'invite' && typeof a.p === 'string') pairs.push([a.p, String(a.f)]);
  } catch (e) { /* none */ }
  if (!pairs.length) return;
  const theirs = new Map((typeof gardenFairFriends === 'function' ? gardenFairFriends() : []).map(f => [f.id, f]));
  for (const [p, fid] of pairs) {
    const I = fairInviteParse(p); if (!I || !I.row || I.row.src !== 'fair') continue;
    const vn = _gfwVn(I.row, I.year), key = vn + '|' + fid; if (vn < 0 || _gfw.paired.has(key)) continue;
    if (!W['fa.at.' + vn]) continue;   // (you have not been yet)
    const withMe = Array.isArray(W['fa.with.' + vn]) && W['fa.with.' + vn].includes(fid), f = theirs.get(fid), they = withMe || !!(f && f.fa && Number(f.fa.v) === vn);
    if (!they) continue;
    _gfw.paired.add(key);
    const keep = FAIR_PAIR_KEEPS[I.row.ref]; if (!keep) continue;
    if (gpGrant('fairpair.' + vn + '.' + gtgPair(fid), { ['decor:' + keep]: 1 })) {
      const who = typeof _gscFirst === 'function' ? _gscFirst(fid) : 'your friend';
      setTimeout(() => { try { gardenToast(`You and ${who} both went to ${FAIR_VISIT.get(I.row.ref).short}: a pair of carousel tokens, one each. Yours is in your bag.`, { icon: 'gift', timeout: 9000 }); } catch (e) { /* quiet */ } }, 1500);
    }
  }
}
/* ---------- the wheel, in the Journal ---------- */
function _gfwDoy(iso) { const y = Number(String(iso).slice(0, 4)), t = Date.parse(String(iso).slice(0, 10) + 'T12:00:00Z'), t0 = Date.UTC(y, 0, 1, 12); return Math.round((t - t0) / 86400000); }   // clock-ok: a day's place in its year
function _gfwAng(iso, y) { const len = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365; return -Math.PI / 2 + (_gfwDoy(iso) + 0.5) / len * Math.PI * 2; }
function _gfwArc(r0, r1, a0, a1) {
  const p = (r, a) => (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1), big = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${big} 0 ${p(r0, a0)}z`;
}
/** A bead's little picture (in the wheel's own units, at 0,0). */
function _gfwBeadArt(ev) {
  if (ev.src === 'fair') return '<path d="M-5 3L0 -5L5 3z" fill="#c8453a"/><path d="M-1.6 3L0 -5L1.6 3z" fill="#f6ecd6"/><path d="M0 -5v-2.4l2.6 1z" fill="#e2b03a"/>';
  if (ev.src === 'show') return '<circle r="4.2" fill="#c8453a"/><circle r="2" fill="#e2b03a"/><path d="M-2 3.4l-1.4 4l1.6 -.8l1 1.4l.6 -4.2zM2 3.4l1.4 4l-1.6 -.8l-1 1.4l-.6 -4.2z" fill="#a8302a"/>';
  if (ev.ref === 'midfire') return '<path d="M-3.4 3q-2 -6 1.4 -9q0 3 2 4q2 -5 0 -6q5 3 3.4 11z" fill="#e8742a"/><path d="M-1.4 3q-.6 -3 1.4 -4.4q1.6 2 1 4.4z" fill="#ffd45a"/>';
  if (ev.ref === 'lanterns') return '<path d="M-3 -4h6l1 7h-8z" fill="#f2a65a"/><path d="M-3 -4l3 -2.4l3 2.4" fill="#e8806a"/><circle r="1.4" cy="0" fill="#fff4c8"/>';
  if (ev.ref === 'wassail') return '<path d="M0 5v-5" stroke="#6a4a2a" stroke-width="1.6"/><circle cy="-3" r="4.4" fill="#5a8a3a"/><circle cx="-1.6" cy="-4.4" r="1.2" fill="#e8c24a"/>';
  if (ev.ref === 'supper') return '<path d="M-5 2h10l-1 3h-8z" fill="#b08a5a"/><path d="M-3.4 2q3.4 -6 6.8 0z" fill="#e8b84a"/>';
  if (ev.ref === 'august-stars' || ev.ref === 'december-stars') return '<path d="M0 -5l1.4 3.4l3.6 .3l-2.8 2.3l.9 3.5l-3.1 -1.9l-3.1 1.9l.9 -3.5l-2.8 -2.3l3.6 -.3z" fill="#ffe28a"/><path d="M3 -3l4 -3" stroke="#fff4c8" stroke-width=".8"/>';
  if (ev.src === 'fest') return '<path d="M0 -5.4l1.2 3.8l4 .2l-3.2 2.4l1.2 3.8l-3.2 -2.3l-3.2 2.3l1.2 -3.8l-3.2 -2.4l4 -.2z" fill="#9ac0d8"/><circle r="1.4" fill="#ffffff"/>';
  return '<circle r="3.6" fill="#e2b03a"/>';
}
function gardenFairWheel(el, m) {
  if (!el || !m) return;
  const y = _gfwYear(m), south = _gfwSouth(m), today = String(m.today), stamps = gardenFairYearStamps(y), seenBits = _gfwSeenBits(y), A = Math.PI * 2;
  const R0 = 64, R1 = 106, wrap = _gdpEl('div', 'gfw');
  // the four seasons as quarters (north: winter Dec to Feb at the top); each a painted band with a few of its own marks
  const quarters = south ? [['summer', 11], ['autumn', 2], ['winter', 5], ['spring', 8]] : [['winter', 11], ['spring', 2], ['summer', 5], ['autumn', 8]];
  const col = { winter: ['#d8e6ee', '#b8ccd8'], spring: ['#cfe6a8', '#a8cf78'], summer: ['#f6dc8a', '#e8c25a'], autumn: ['#ecb888', '#d8925a'] };
  let svg = `<svg viewBox="-140 -140 280 280" class="gfw-svg" role="group" aria-label="The year, as a wheel">`;
  svg += `<circle r="${R1 + 9}" fill="#3e3022" opacity=".14"/><circle r="${R1 + 6}" fill="#8a6a46"/><circle r="${R1 + 3.4}" fill="#b08c5e"/>`;
  for (const [name, mo] of quarters) {
    const a0 = _gfwAng(y + '-' + String(mo + 1).padStart(2, '0') + '-01', y), a1 = a0 + A / 4, c = col[name];
    svg += `<path d="${_gfwArc(R0, R1, a0, a1)}" fill="${c[0]}"/><path d="${_gfwArc(R1 - 7, R1, a0, a1)}" fill="${c[1]}" opacity=".8"/>`;
    const am = a0 + A / 8, tx = Math.cos(am) * (R0 + 11), ty = Math.sin(am) * (R0 + 11);
    svg += `<text x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}" text-anchor="middle" class="gfw-season">${name}</text>`;
  }
  // the months round the rim
  for (let i = 0; i < 12; i++) { const a = _gfwAng(y + '-' + String(i + 1).padStart(2, '0') + '-01', y), x0 = Math.cos(a) * R1, y0 = Math.sin(a) * R1, x1 = Math.cos(a) * (R1 + 6), y1 = Math.sin(a) * (R1 + 6), am = a + A / 24; svg += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="#5a4630" stroke-width="1"/><text x="${(Math.cos(am) * (R1 + 17)).toFixed(1)}" y="${(Math.sin(am) * (R1 + 17) + 3).toFixed(1)}" text-anchor="middle" class="gfw-mo">${_GFW_MO[i]}</text>`; }
  // the full moons, on the inner ring
  svg += `<circle r="${R0}" fill="#fbf3e0"/><circle r="${R0 - 2}" fill="none" stroke="#d8c8a8" stroke-width=".8"/>`;
  try { for (let d = y + '-01-01', i = 0; d.slice(0, 4) === String(y) && i < 370; d = _gdAddDays(d, 1), i++) { const M = wdMoon(d); if (M.full && !wdMoon(_gdAddDays(d, -1)).full) { const a = _gfwAng(d, y); svg += `<circle cx="${(Math.cos(a) * (R0 - 7)).toFixed(1)}" cy="${(Math.sin(a) * (R0 - 7)).toFixed(1)}" r="2.6" fill="#f4ecd0" stroke="#c8b88a" stroke-width=".6"/>`; } } } catch (e) { /* no moons */ }
  // a friend's stamps this year, when you are in their garden: a faint ring outside
  let theirs = 0; try { if (m.visit && m.visit.snap && m.visit.snap.fa) theirs = Number(m.visit.snap.fa.yw) || 0; } catch (e) { theirs = 0; }
  if (theirs) svg += `<circle r="${R1 + 25}" fill="none" stroke="#8a6a46" stroke-width=".7" stroke-dasharray="2 4" opacity=".5"/>`;
  // the beads: an event's place on the year, glowing within a week, stamped when you went. Two rings, so no bead lies on another (a fair
  // and its Show are a day apart): each takes the outer ring, else the inner, else moves on round until it is clear
  const beads = [], placed = [], RINGS = [95, 75], ffi = FAIR_YEAR_EVENTS.findIndex(q => q.id === 'fair-frost');
  const order = FAIR_YEAR_EVENTS.map((ev, i) => ({ ev, i, D: ev.id === 'fair-frost' ? null : _gfwDates(ev, y, south) })).filter(q => q.D).sort((p, q) => p.D.from.localeCompare(q.D.from));
  for (const { ev, i, D } of order) {
    let a = _gfwAng(D.from, y), R = RINGS[0];
    const clear = (rr, aa) => placed.every(q => Math.hypot(Math.cos(aa) * rr - q.x, Math.sin(aa) * rr - q.y) >= 23);
    if (!clear(R, a)) { if (clear(RINGS[1], a)) R = RINGS[1]; else { let k = 0; while (k < 40 && !clear(R, a)) { a += 0.02; k++; } } }
    const x = Math.cos(a) * R, yy = Math.sin(a) * R, days = _wdDaysBetween(today, D.from), now = today >= D.from && today <= D.to;
    placed.push({ x, y: yy });
    const bits = ev.id === 'frost-fair' && ffi >= 0 ? (1 << i) | (1 << ffi) : (1 << i);   // (the fair boat comes for the Frost Fair: one bead for both)
    const stamped = !!(stamps & bits), seen = stamped || !!(seenBits & bits), near = now || (days >= 0 && days <= 7);
    beads.push({ ev, i, D, days, now, bits, seen, stamped, a });
    svg += `<g class="gfw-bead${near ? ' is-near' : ''}${seen ? '' : ' is-unseen'}" data-ev="${ev.id}" tabindex="0" role="button" aria-label="${esc(seen ? _gfwName(ev) : 'Something on the year')}" transform="translate(${x.toFixed(1)} ${yy.toFixed(1)})">`
      + (near ? '<circle r="15" fill="#ffd27a" opacity=".45" class="gfw-glow"/>' : '') + `<circle r="10.5" fill="#fffaf0" stroke="#8a6a46" stroke-width="1.2"/>`
      + (seen ? _gfwBeadArt(ev) : '<text y="4" text-anchor="middle" class="gfw-q">?</text>')
      + (stamped ? '<circle r="12.6" fill="none" stroke="#c8453a" stroke-width="1.6" stroke-dasharray="3 1.4" transform="rotate(-20)"/><path d="M5 -11l2.4 2.6l4.4 -5" fill="none" stroke="#c8453a" stroke-width="1.6"/>' : '') + '</g>';
    if (theirs & bits) svg += `<circle cx="${(Math.cos(a) * (R1 + 25)).toFixed(1)}" cy="${(Math.sin(a) * (R1 + 25)).toFixed(1)}" r="3.2" fill="#c8453a" opacity=".55"/>`;
  }
  // today: a brass hand
  const at = _gfwAng(today, y);
  svg += `<path d="M0 0L${(Math.cos(at) * (R1 - 2)).toFixed(1)} ${(Math.sin(at) * (R1 - 2)).toFixed(1)}" stroke="#7a5a1a" stroke-width="3" stroke-linecap="round"/><path d="M0 0L${(Math.cos(at) * (R1 - 4)).toFixed(1)} ${(Math.sin(at) * (R1 - 4)).toFixed(1)}" stroke="#e2b84a" stroke-width="1.4" stroke-linecap="round"/><circle r="6" fill="#a8802a"/><circle r="3.4" fill="#f2d27a"/>`;
  svg += `<text y="${R0 * 0.38}" text-anchor="middle" class="gfw-year">${y}</text></svg>`;
  wrap.innerHTML = svg;
  const n = _gfwCount(stamps), info = _gdpEl('div', 'gfw-info');
  const foot = _gdpEl('p', 'gfw-foot muted', m.visit ? (theirs ? `The faint ring: what your friend has been to this year.` : 'Your friend’s year has no stamps on it yet.') : n >= FAIR_YEAR_KEEP ? `${n} stamps this year: a good year. The painted wheel is yours.` : `${n} ${n === 1 ? 'stamp' : 'stamps'} this year. Four make a good year, and a painted wheel for your garden.`);
  wrap.appendChild(info); wrap.appendChild(foot);
  const show = (id) => {
    const B = beads.find(b => b.ev.id === id); if (!B) return; _gfw.sel = id;
    info.textContent = '';
    if (!B.seen) { info.appendChild(_gdpEl('b', null, 'Something is coming…')); info.appendChild(_gdpEl('span', 'muted', B.now ? ' It is on now. Go and look.' : B.days >= 0 && B.days <= 7 ? ` in ${B.days === 1 ? 'one day' : B.days + ' days'}.` : ' later in the year. You will know it when you see it.')); return; }
    const stamped = B.stamped;
    info.appendChild(_gdpEl('b', null, _gfwName(B.ev)));
    info.appendChild(_gdpEl('span', 'muted', ' · ' + (B.now ? 'on now' : B.days > 0 ? `in ${B.days === 1 ? 'one day' : B.days + ' days'}, ${_gfwDateWords(B.D.from)}` : `was on ${_gfwDateWords(B.D.from)}`)));
    info.appendChild(_gdpEl('small', 'gfw-blurb', _gfwBlurb(B.ev)));
    if (stamped) { const vn = B.ev.src === 'fair' ? _gfwVn(B.ev, y) : -1, w = vn >= 0 && Array.isArray(_wdG()['fa.with.' + vn]) ? _wdG()['fa.with.' + vn] : [], names = w.map(f => typeof _gscFirst === 'function' ? _gscFirst(f) : '').filter(Boolean); info.appendChild(_gdpEl('small', 'gfw-went', 'You went' + (names.length ? ', with ' + names.slice(0, 3).join(' and ') : '') + '.')); }
    if (!m.visit && (B.now || B.days > 0) && typeof _gscFriendList === 'function' && _gscFriendList().length) info.appendChild(uiButton({ label: 'Invite a friend', icon: 'mail', size: 'sm', run: () => gardenFairInviteSend(B.ev.id, y) }));
  };
  wrap.addEventListener('click', (ev) => { const g = ev.target && ev.target.closest ? ev.target.closest('.gfw-bead') : null; if (g) show(g.dataset.ev); });
  wrap.addEventListener('keydown', (ev) => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const g = ev.target && ev.target.closest ? ev.target.closest('.gfw-bead') : null; if (g) { ev.preventDefault(); show(g.dataset.ev); } });
  // (the next thing on the year, to start with)
  const next = beads.filter(b => b.now || b.days >= 0).sort((a, b) => (a.now ? -1 : a.days) - (b.now ? -1 : b.days))[0] || beads[0];
  el.appendChild(wrap);
  if (next) show(_gfw.sel && beads.some(b => b.ev.id === _gfw.sel) ? _gfw.sel : next.ev.id);
}
gardenFairTickAdd((m, P) => _gfwTick(m, P));
