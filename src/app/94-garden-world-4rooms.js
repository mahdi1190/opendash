/* ============================================================
   HIDDEN ROOMS (the owner: "more easter eggs like rooms we can enter"). Small places you walk into, drawn over the garden like the room behind the garden (94-garden-world-3back.js), whose people and walking they share.
   This file is the engine and the things you can do in a room (GRM_PLAY, with its small games in 94-garden-world-4rooms4games.js). The rooms are one row each in GRM_ROOMS (94-garden-world-5rooms.js), their doors and symbols in 94-garden-world-6doors.js. Fishing and netting in a room are the real game (94-garden-world-4rooms3water.js).

     gardenRoomItems(id, items)   a bubble on the land is opening: rows for a door on this sight or feature (94-garden-lands-3page.js)
     gardenRoomHear(A, ev)        somebody else went in, walked or left (gl:fx 'hall' with `i`, the room's id: the same event as the stage, which has no `i`)
     gardenRoomTell(fid)          the host: tell a person who has just arrived where you are

   A friend is not pulled in. They see you go, with a button to follow, and from then on you see each other walk.
   SAVES: nothing new. Marks are gpSet ('rm.<room>.<what>'), gifts are ledger lines: _grGive once a day per room (inside GP_ECON and GR_ECON.matDay), gpGrant once ever. Never coins. As a guest nothing is saved and nothing is paid: it is your friend's.
   ============================================================ */
const GRM = Object.freeze({ W: 960, H: 600, U: 16, speed: 200, floor: Object.freeze({ x0: 44, x1: 916, y0: 400, y1: 556 }), door: Object.freeze({ x: 66, y: 540, x0: 14, x1: 112, y0: 396, y1: 560 }), spawn: Object.freeze({ x: 160, y: 500 }), firstFind: Object.freeze({ 'mat:stone': 1 }) });
const GRM_WORDS = Object.freeze({ 'mat:timber': 'timber', 'mat:stone': 'stone' });
const _grm = { on: false, closing: false, R: null, S: null, root: null, svg: null, actors: null, props: null, game: null, school: null, bugL: null, raf: 0, last: 0, t: 0, m: new Map(), me: null, keys: new Set(), sentAt: 0, sayT: 0, chipT: 0, chip: null };

/* ---------- marks and gifts ---------- */
// (with a friend a room is one room: _grmG and _grmP read and write the garden you both stand in, 94-garden-world-4rooms5both.js)
function _grmG(R, k, d) { return _grmBothGet(R, k, d); }
function _grmP(R, k, v) { _grmBothSet(R, k, v); }
function _grmDone(R) { return _grmG(R, 'p') === gardenDay(); }
function _grmHash(R, salt) { return gardenHash('room|' + R.id + '|' + (salt || '') + '|' + gardenDay()); }
function _grmInSession(R, S) { return _grm.on && _grm.R === R && _grm.S === S; }
/** Delayed words belong to this visit, including when the same room reopens. */
function _grmLater(R, S, run, ms) { return setTimeout(() => { if (_grmInSession(R, S)) run(); }, ms); }
function _grmSay(text, ms) {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) {
    const el = _grm.root && _grm.root.querySelector('.grm-say'); if (!el) return;
    el.textContent = text; el.classList.remove('is-gone');
    clearTimeout(_grm.sayT); _grm.sayT = setTimeout(() => el.classList.add('is-gone'), ms || Math.max(5000, String(text).length * 75));
    return;
  }
  // what somebody says or a page reads, in quotation marks, stays on the room's strip at the bottom. Any other message is the same line as everywhere
  if (!/[“”]/.test(String(text)) && gardenMessage(text, { ms })) return;
  const el = _grm.root && _grm.root.querySelector('.grm-say'); if (!el) return;
  el.textContent = text; el.classList.remove('is-gone');
  clearTimeout(_grm.sayT); _grm.sayT = setTimeout(() => el.classList.add('is-gone'), ms || Math.max(5000, String(text).length * 75));
}
function _grmGiftWords(gift) { return Object.entries(gift).filter(([k]) => GRM_WORDS[k]).map(([k, n]) => `${n} ${n === 1 ? GRM_WORDS[k].replace(/^(ticket|survey peg)s$/, '$1') : GRM_WORDS[k]}`).join(', '); }
/** The day's gift for this room. say: what happened. A guest gets the words and leaves the thing where it is. */
function _grmPay(R, say, gift) {
  const S = _grm.S; if (S) S.won = true;
  if (!_grmOurs()) { _grmSay(say + ' It is your friend’s, so you leave it where it is.'); return false; }
  _grmP(R, 'p', gardenDay());
  const G = Object.assign({}, gift || R.gift); let listed = false;
  try { const A = _gdAct(), t = _gdToday(); if (A.days.has(t) && A.days.get(t).n > 0) { G['mat:stone'] = (G['mat:stone'] || 0) + 1; listed = true; } } catch (e) { /* no list here */ }   // you got something done on your list today: one more ticket
  const got = _grGive('room.' + R.id, G);
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.burst();
  if (got) { try { _glSound('twinkle'); gardenTickSoon(); } catch (e) { /* no sound, no matter */ } }
  const w = _grmGiftWords(G);
  _grmSay(say + (got && w ? ` You take away ${w}${listed ? ', one of them for what you got done on your list today' : ''}.` : ' Your pockets are full for today, but it will all be here tomorrow.'));
  return got;
}
function _grmOnce(R, k, items) { return _grmOurs() && gpGrant('rm-' + R.id + '-' + k, items); }
/** The crop you have most of, or ''. */
function _grmCrop() { let best = '', n = 0; for (const [k, v] of Object.entries(gardenWallet().items)) if (k.startsWith('crop:') && v > n) { best = k; n = v; } return best; }
function _grmCropName(k) { const p = gardenPlant(String(k).slice(5)); return p ? p.name.toLowerCase() : 'something you picked'; }
function _grmDoneLine(R) { return R.doneLine || 'Nothing more here today. Come back tomorrow.'; }
function _grmAsk(q, opts, pick) {
  const R = _grm.R, S = _grm.S, el = _grm.root && _grm.root.querySelector('.grm-ask'); if (!el) return;
  el.innerHTML = ''; el.appendChild(gpEl('p', 'grm-q', q));
  opts.forEach((o, i) => { const b = gpEl('button', 'btn btn-secondary btn-sm', o); b.type = 'button'; b.onclick = () => { if (!_grmInSession(R, S)) return; el.innerHTML = ''; pick(i); if (window.GardenNativeRooms && GardenNativeRooms.current() && !el.childElementCount) GardenNativeRooms.controlsClose(el); }; el.appendChild(b); });
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.controlsOpen(el);
}

/* ---------- what there is to do: spots(R, S) is what you can click, act(R, S, id) is a click, begin(R, S) sets up the day, frame(R, S, dt) only if it moves ---------- */
function _grmTuneRest(S) {
  const m = S.tuneMotion; if (!m) return;
  if (m.node.isConnected) _grmAttr(m.node, 'transform', m.rest);
  S.tuneMotion = null;
}
function _grmTuneStrike(R, S, i) {
  const swing = R.things[i].swing, node = swing && _grmQ('.grm-tune-part' + i);
  if (node) S.tuneMotion = { node, swing, rest: node.getAttribute('transform') || '' };
}
/* What moves by itself in a room's game goes by the common clock from a moment that is told (tenths of a second, round and round in 1000 s), so it stands the same for everybody in the room. */
const _grmTenths = () => Math.floor(gardenSeconds() * 10) % 10000, _grmCent = (x) => Math.round(x * 100) / 100;
function _grmSince(t0) { const e = (gardenSeconds() - (t0 || 0) / 10) % 1000, s = e < 0 ? e + 1000 : e; return s > 990 ? 0 : s; }
const _grmTurned = (S) => ((S.a0 || 0) + _grmSince(S.t0) * (1.5 + S.hits * 0.7)) % (Math.PI * 2);
const GRM_PLAY = {
  /* A book that gets one page further each day you come. */
  serial: {
    begin(R, S) { S.n = _grmG(R, 'n', 0); S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.book.x, y: R.book.y, w: 120, h: 110, tip: R.tip, art: R.book.art(S.n) }]; },
    act(R, S) {
      const P = R.pages, last = P.length - 1;
      if (S.won) { _grmSay(P[Math.min(Math.max(0, S.n - 1), last)] + ' The next page is stuck until tomorrow.'); return; }
      const i = S.n; S.n++; _grmP(R, 'n', S.n);
      const first = i <= last, page = first ? P[i] : P[_grmHash(R) % P.length];
      _grmPay(R, page, first ? R.gift : R.after);
      if (i === last && R.end && _grmOnce(R, 'end', R.end.items)) _grmLater(R, S, () => _grmSay(R.end.say, 9000), 7000);
      _grmPaint();
    },
  },
  /* Play the marks on the wall, in order: a different tune each day. */
  tune: {
    begin(R, S) { const h = _grmHash(R); S.seq = []; for (let k = 0; k < 4; k++) { let v = (h >>> (k * 5)) % R.things.length; if (k && v === S.seq[k - 1]) v = (v + 1 + (h >>> (k + 20)) % (R.things.length - 1)) % R.things.length; S.seq.push(v); } S.i = 0; S.hot = null; S.hotFor = 0; S.tuneMotion = null; S.leave = () => _grmTuneRest(S); S.won = _grmDone(R); },   // (never the same note twice running: that was no tune)
    spots(R, S) { return R.things.map((t, i) => ({ id: i, x: t.x, y: t.y, w: t.w || 90, h: t.h || 130, now: true, tip: R.tip, art: `<g class="grm-tune-part${i}" transform="translate(0 0)">${t.art(S.hot === i)}</g>` })).concat([{ id: 'chart', x: R.chart.x, y: R.chart.y, w: 0, h: 0, art: R.chart.art(S.seq, S.i), still: true }]); },
    act(R, S, i) {
      S.hk = ((Math.floor((S.hk || 0) / 10) + 1) % 90) * 10 + i;   // (which one, and that it was struck again: a friend in the room sees and hears it)
      gpTone([R.things[i].f], { force: true, type: R.wave || 'triangle', len: R.len || 0.7, vol: 0.12 });
      // The latest note owns its feedback window. Independent clear timers
      // let an earlier knock cut off the next hull/rope's visible response.
      _grmTuneRest(S); S.hot = i; S.hotFor = 0.26;
      if (S.won) { _grmPaint(); _grmTuneStrike(R, S, i); return; }
      if (i === S.seq[S.i]) { S.i++; if (S.i >= S.seq.length) { _grmPay(R, R.gotLine); gpTone(S.seq.map(q => R.things[q].f), { force: true, type: R.wave || 'triangle', gap: 0.24, len: 0.7, vol: 0.1 }); } }
      else { S.i = i === S.seq[0] ? 1 : 0; _grmSay(R.missLine); }
      _grmPaint(); _grmTuneStrike(R, S, i);
    },
    frame(R, S, dt) {
      if (S.hot == null) return;
      const light = window.GardenNative && GardenNative.active() && GardenNative.lighting(), env = light && light.environment();
      if (env && env.paused) return;   // hold the visible feedback pose while frozen
      S.hotFor = Math.max(0, S.hotFor - dt);
      if (!S.hotFor) { _grmTuneRest(S); S.hot = null; _grmPaint(); return; }
      const m = S.tuneMotion; if (!m) return;
      if (!m.node.isConnected) { S.tuneMotion = null; return; }
      if (!gardenMotionOn()) { _grmAttr(m.node, 'transform', m.rest); return; }
      const p = 1 - S.hotFor / 0.26, decay = (1 - p) ** 2, angle = Math.sin(p * Math.PI * 2) * m.swing.angle * decay, drop = Math.sin(p * Math.PI) * (1 - p) * m.swing.drop;
      _grmAttr(m.node, 'transform', `${m.rest} translate(0 ${drop.toFixed(3)}) rotate(${angle.toFixed(3)} 0 ${m.swing.pivot})`);
    },
    cancel(R, S) { _grmTuneRest(S); },
  },
  /* Five wicks on one wire: touch one and it and its neighbours change. Light them all. */
  wicks: {
    begin(R, S) {
      const h = _grmHash(R); S.l = [true, true, true, true, true]; S.won = _grmDone(R);
      if (S.won) return;
      const flip = (i) => { for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < 5) S.l[j] = !S.l[j]; };
      flip(h % 5); flip((h % 5 + 1 + (h >>> 4) % 4) % 5);
    },
    spots(R, S) { return [{ id: 'dim', still: true, x: 0, y: 0, w: 0, h: 0, art: R.dim ? R.dim(S.l.filter(Boolean).length) : '' }].concat(S.l.map((on, i) => ({ id: i, x: 280 + i * 100, y: 330, w: 80, h: 110, now: true, tip: R.tip, art: R.wick(on) }))); },
    act(R, S, i) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < 5) S.l[j] = !S.l[j];
      gpTone([520 + i * 60], { force: true, len: 0.16, vol: 0.05 });
      if (S.l.every(Boolean)) _grmPay(R, R.gotLine);
      _grmPaint();
    },
  },
  /* Something that grows by one each day you come. It stays. */
  grow: {
    begin(R, S) { S.n = _grmG(R, 'n', 0); S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.tend.x, y: R.tend.y, w: 120, h: 110, tip: R.tip, art: R.tend.art(S.won) }, { id: 'grown', x: 0, y: 0, w: 0, h: 0, art: R.grown(_grmOurs() ? S.n : Math.max(3, S.n)), still: true }]; },
    act(R, S) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      S.n = Math.min(R.max, S.n + 1); _grmP(R, 'n', S.n);
      _grmPay(R, R.lines[Math.min(S.n, R.lines.length) - 1]);
      if (S.n >= R.goal && R.end && _grmOnce(R, 'end', R.end.items)) _grmLater(R, S, () => _grmSay(R.end.say, 9000), 7000);
      _grmPaint();
    },
  },
  /* A question about what you have seen out on the land. One try a day. */
  quiz: {
    begin(R, S) { S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.who.x, y: R.who.y, w: 130, h: 170, tip: R.tip, art: R.who.art(S.won) }]; },
    act(R, S) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      const h = _grmHash(R), Q = R.qs[h % R.qs.length], turn = (h >>> 8) % 3, opts = [0, 1, 2].map(i => Q.a[(i + turn) % 3]);
      _grmAsk(Q.q, opts, (i) => {
        if (opts[i] === Q.a[0]) { _grmPay(R, R.gotLine); S.won = true; _grmPaint(); return; }
        _grmP(R, 'p', gardenDay()); S.won = true; _grmPaint();
        _grmSay(R.missLine, 8000);
      });
    },
  },
  /* Three mirrors: turn each until the light goes on. */
  mirrors: {
    begin(R, S) { const h = _grmHash(R); S.want = [h % 3, (h >>> 3) % 3, (h >>> 6) % 3]; S.won = _grmDone(R); S.a = S.won ? S.want.slice() : S.want.map(w => (w + 1) % 3); },
    spots(R, S) {
      let upto = 0; while (upto < 3 && S.a[upto] === S.want[upto]) upto++;
      return R.at3.map((m, i) => ({ id: i, x: m.x, y: m.y, w: 90, h: 120, now: true, tip: R.tip, art: R.mirror(S.a[i]) })).concat([{ id: 'ray', x: 0, y: 0, w: 0, h: 0, art: R.ray(upto), still: true }]);
    },
    act(R, S, i) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      S.a[i] = (S.a[i] + 1) % 3; gpTone([700 + i * 90], { force: true, len: 0.1, vol: 0.05 });
      if (S.a.every((v, k) => v === S.want[k])) _grmPay(R, R.gotLine);
      _grmPaint();
    },
  },
  /* They would like something you picked. */
  give: {
    begin(R, S) { S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.who.x, y: R.who.y, w: 150, h: 130, tip: R.tip, art: R.who.art(S.won) }]; },
    act(R, S) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      if (!_grmOurs()) { _grmSay(R.guestLine); return; }
      const k = _grmCrop(); if (!k) { _grmSay(R.emptyLine); return; }
      _gdLed('pl', { i: { [k]: -1 }, n: 1, w: 'room' }); _gdSave();
      _grmPay(R, R.gotLine.replace('{crop}', _grmCropName(k))); _grmPaint();
    },
  },
  /* Leave something today. It is here tomorrow, and a little more. */
  keep: {
    begin(R, S) { S.k = _grmG(R, 'k', ''); S.d = _grmG(R, 'kd', ''); S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.box.x, y: R.box.y, w: 170, h: 130, tip: R.tip, art: R.box.art(!!S.k) }]; },
    act(R, S) {
      if (!_grmOurs()) { _grmSay(R.guestLine); return; }
      if (S.k) {
        if (S.d === gardenDay()) { _grmSay(R.waitLine); return; }
        const k = S.k; _gdLed('pl', { i: { [k]: 1 }, n: 1, w: 'room' }); _gdSave();
        S.k = ''; _grmP(R, 'k', ''); _grmPay(R, R.gotLine.replace('{crop}', _grmCropName(k))); _grmPaint(); return;
      }
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      const k = _grmCrop(); if (!k) { _grmSay(R.emptyLine); return; }
      _gdLed('pl', { i: { [k]: -1 }, n: 1, w: 'room' }); _gdSave();
      S.k = k; S.d = gardenDay(); _grmP(R, 'k', k); _grmP(R, 'kd', S.d);
      _grmSay(R.leftLine.replace('{crop}', _grmCropName(k))); _grmPaint();
    },
  },
  /* The kinds that live in this room, as real bugs: the same ones all day. Creep up and swing. */
  net: {
    begin(R, S) { S.bugs = _grbMake(R, S); S.won = _grmDone(R); },
    spots() { return []; },
    frame() { _grbFrame(_grm.dtNow); },
    act() {},
  },
  /* Stop it when the mark comes round, three times. */
  catchIt: {
    begin(R, S) { S.a0 = S.t0 = 0; S.hits = 0; S.a = _grmTurned(S); S.goal = _grmCent((_grmHash(R) % 6) * Math.PI / 3); S.won = _grmDone(R); },
    spots(R, S) { return [{ id: 0, x: R.lever.x, y: R.lever.y, w: 130, h: 150, now: true, tip: R.tip, art: R.lever.art(S.hits) }, { id: 'wheel', x: R.wheel.x, y: R.wheel.y, w: 0, h: 0, art: R.wheel.art(S.goal), still: true }]; },
    frame(R, S, dt) {
      if (S.won) return;
      S.a = _grmTurned(S);
      _grmAttr(_grmQ('.grm-turn'), 'transform', `rotate(${(S.a * 180 / Math.PI).toFixed(1)})`);
    },
    act(R, S) {
      if (S.won) { _grmSay(_grmDoneLine(R)); return; }
      const d = Math.abs(Math.atan2(Math.sin(S.a - S.goal), Math.cos(S.a - S.goal)));
      S.a0 = _grmCent(S.a); S.t0 = _grmTenths();   // (from here on at another pace)
      if (d > 0.42) { S.hits = 0; _grmSay(R.missLine); gpTone([180], { force: true, len: 0.2, vol: 0.07 }); _grmPaint(); return; }
      S.hits++; gpTone([360 + S.hits * 110], { force: true, len: 0.2, vol: 0.08 }); S.goal = _grmCent((S.goal + Math.PI * (0.6 + S.hits * 0.3)) % (Math.PI * 2));
      if (S.hits >= 3) _grmPay(R, R.gotLine);
      _grmPaint();
    },
  },
};

/* ---------- drawing what you can click ---------- */
// Props are replaced only by _grmPaint. Keep frame-time lookups until that
// replacement, including absent optional art; never retain a previous room's nodes.
function _grmQ(sel, all) {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) return GardenNativeRooms.query(sel, all);
  const p = _grm.props; if (!p) return null;
  const c = p._grmQueries || (p._grmQueries = new Map()), key = (all ? '*' : '') + sel;
  if (!c.has(key)) c.set(key, all ? p.querySelectorAll(sel) : p.querySelector(sel));
  return c.get(key);
}
function _grmAttr(el, key, value) {
  if (!el) return;
  const c = el._grmAttrs || (el._grmAttrs = Object.create(null));
  if (c[key] !== value) { c[key] = value; el.setAttribute(key, value); }
}
function _grmPaint() {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) { GardenNativeRooms.paint(); return; }
  const R = _grm.R, S = _grm.S; if (!R || !_grm.props) return;
  let s = '';
  for (const q of _grmAllSpots(R, S)) {
    if (q.still) { s += `<g transform="translate(${q.x} ${q.y})">${q.art}</g>`; continue; }
    s += `<g class="grm-spot${q.cls ? ' ' + q.cls : ''}" data-s="${q.id}" transform="translate(${q.x} ${q.y})"><title>${esc(q.tip || '')}</title><rect x="${-q.w / 2}" y="${-q.h}" width="${q.w}" height="${q.h}" fill="transparent"/>${q.art}</g>`;
  }
  _grm.props.innerHTML = s;
  _grm.props._grmQueries = null;
}
function _grmSpot(id) { return _grmAllSpots(_grm.R, _grm.S).find(q => String(q.id) === String(id) && !q.still) || null; }
function _grmAct(id) {
  if (_grmExtraAct(id)) return;
  if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.kick(id);
  const n = /^\d+$/.test(String(id)) ? Number(id) : id;
  try { GRM_PLAY[_grm.R.play].act(_grm.R, _grm.S, n); } catch (e) { console.error('[garden rooms]', e); }
  _grmDid(); if (_grm.on) _grmReached(id);
}

/* ---------- people: the stage's figures and steps (_eeFigure, _eeMove, _eePaint) ---------- */
function _grmMake(M) {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) { GardenNativeRooms.addActor(M); return; }
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'ee-p' + (M.me ? ' is-me' : ''));
  g.innerHTML = '<ellipse class="ee-pshadow" cx="0" cy="1" rx="17" ry="4.6"/><g class="ee-pb"><g class="ee-pin"></g></g><text class="ee-pname" y="-112" text-anchor="middle"></text>';
  g.querySelector('.ee-pname').textContent = M.me ? 'You' : M.n;
  M.g = g; M.bob = g.querySelector('.ee-pb'); M.in = g.querySelector('.ee-pin'); M.key = '';
  _grm.actors.appendChild(g);
}
function _grmAdd(A, x, y) {
  const M = { w: A.w, n: String(A.n || 'A friend').slice(0, 40), a: A.a || null, x, y, tx: null, ty: null, face: 1, dir: 'e', moving: false, me: false, ph: (A.w || 0) * 1.3 };
  _grm.m.set(A.w, M); _grmMake(M);
  return M;
}
function _grmClamp(x, y) {
  let { x: cx, y: cy } = _grmHold(x, y), by = false;   // the wall, the water, what stands on the floor (94-garden-world-4rooms6way.js)
  for (const f of (_grm.R && _grm.R.city && _grm.S && _grm.S.folk) || []) {   // and round whoever is there: nobody walks through anybody (those lying down are in their bed)
    if (/lie|sleep/.test(f.pose)) continue; const k = f.up ? 1 : .8, rx = 38 * k, ry = 24 * k, a = (cx - f.x) / rx, b = (cy - f.y) / ry, n = Math.hypot(a, b);
    if (n < 1 && n > 0) { cx = f.x + a / n * rx; cy = f.y + b / n * ry; by = true; }
  }
  return by ? _grmHold(cx, cy) : { x: cx, y: cy };
}
/** Where you come in: a place of your own inside the door, the first for the garden's host, the next for each friend by their number in the garden
 *  (_grmPlaces, 94-garden-world-4rooms6way.js), so two who go in at once stand beside each other, not in one another. */
function gardenRoomSpawnAt(sp) {
  let w = 0; try { w = _gll.role === 'visit' && Number.isInteger(_glv.w) ? _glv.w : 0; } catch (e) { w = 0; }
  const L = _grmPlaces(sp), p = L[Math.abs(w) % L.length]; return _grmClamp(p.x, p.y);
}
/* Where you are in a room is told step by step, and a step can be lost: so every two seconds it is said again while somebody is here, and going out is said twice. */
if (typeof document !== 'undefined') setInterval(() => { const M = _grm.me; if (_grm.on && M && !_grm.closing && !M.keyed) _grmSend(M.tx == null ? M.x : M.tx, M.ty == null ? M.y : M.ty); }, 2000);
function _grmOutAgain(id) { setTimeout(() => { if (_grm.on || _grwh.id || typeof gardenLiveFx !== 'function') return; try { gardenLiveFx('hall', 'out', { i: id, tt: _grwh.n, n: 1 }); } catch (err) { /* only a message */ } }, 1500); }
function _grmSend(x, y, e) {
  if (e === 'out' && _grm.R) _grmOutAgain(_grm.R.id); else if (_grm.R) { const q = _grmClamp(x, y); x = q.x; y = q.y; }   // (while you walk, what is told lies a step ahead: never through the wall)
  try { if (typeof gardenLiveFx === 'function' && _grm.R) gardenLiveFx('hall', e || 'at', { i: _grm.R.id, tt: gardenRoomCount(e === 'out' ? '' : _grm.R.id), x: Math.max(0, Math.min(59, Math.round(x / GRM.U))), y: Math.max(0, Math.min(37, Math.round(y / GRM.U))), n: e !== 'out' ? gardenRoomHow() : _grm.goOn ? 0 : 1, p: e !== 'out' && _grm.R.house && _grm.S && _grm.S.carry ? _grm.S.carry.d : undefined }); } catch (err) { /* only a message */ }
  if (e === 'in' && typeof gardenRoomFill === 'function') gardenRoomFill();
}

/* ---------- the loop ---------- */
function _grmFrame(ts) {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) return;
  _grm.raf = 0;
  if (!_grm.on) return;
  if (!_gw.on) { gardenRoomLeave(); return; }
  const dt = Math.min(0.05, _grm.last ? (ts - _grm.last) / 1000 : 0.016); _grm.last = ts; _grm.t += dt; _grm.dtNow = dt;
  const M = _grm.me, K = _grm.keys, t = _grm.t, P0 = GRM_PLAY[_grm.R.play], locked = _gwFishBusy() || (P0.lock && P0.lock(_grm.R, _grm.S));
  let vx = (K.has('ArrowRight') || K.has('d') ? 1 : 0) - (K.has('ArrowLeft') || K.has('a') ? 1 : 0), vy = (K.has('ArrowDown') || K.has('s') ? 1 : 0) - (K.has('ArrowUp') || K.has('w') ? 1 : 0);
  if (locked) { M.moving = false; if (M.tx != null && !_gwFishBusy()) M.tx = M.ty = null; }   // a line out, or a game in your hands: you stand still
  else if (vx || vy) {
    const n = Math.hypot(vx, vy); vx /= n; vy /= n; M.tx = M.ty = null; M.go = null;
    const speed = K.has('shift') || gardenCrouched() ? GRB.sneak : GRM.speed;
    const p = _grmStep(M.x, M.y, M.x + vx * speed * dt, M.y + vy * speed * dt * 0.8); M.x = p.x; M.y = p.y; M.moving = true; M.keyed = true;
    if (vx) M.face = vx > 0 ? 1 : -1; M.dir = Math.abs(vx) >= Math.abs(vy) ? 'e' : vy > 0 ? 's' : 'n';
    if (ts - _grm.sentAt > 420) { _grm.sentAt = ts; _grmSend(M.x + vx * 70, M.y + vy * 50); }
  } else {
    if (M.keyed) { M.keyed = false; M.moving = false; _grmSend(M.x, M.y); }
    const x0 = M.x, y0 = M.y;
    _eeMove(M, dt, M.net || K.has('shift') || gardenCrouched() ? GRB.sneak : GRM.speed);
    if (M.tx != null) { const c = _grmStep(x0, y0, M.x, M.y); M.x = c.x; M.y = c.y; if (Math.hypot(M.x - x0, M.y - y0) < 0.1) { M.stuck = (M.stuck || 0) + dt; if (M.stuck > 0.5) { M.tx = M.ty = null; M.stuck = 0; } } else M.stuck = 0; }   // (round the water; stopped dead, you stop)
    if (M.tx == null && M.way) gardenRoomWayOn(M);
    if (M.tx == null && M.go) { const go = M.go; M.go = null; go(); if (!_grm.on) return; }
  }
  _grmPaintFig(M, t);
  for (const [w, Q] of _grm.m) {
    if (!_gll.actors.has(w)) { Q.g.remove(); if (Q.fxr) Q.fxr.remove(); _grm.m.delete(w); continue; }
    _eeMove(Q, dt, GRM.speed * 1.2); _grmPaintFig(Q, t);
  }
  const P = P0; if (P.frame) P.frame(_grm.R, _grm.S, dt);
  _grmExtraFrame(ts);
  if (_grwa.w) _grwFishFrame(dt);
  const all = [..._grm.m.values(), M].sort((a, b) => a.y - b.y), kids = _grm.actors.children;
  if (all.some((r, i) => kids[i] !== r.g)) for (const r of all) _grm.actors.appendChild(r.g);
  _grm.raf = requestAnimationFrame(_grmFrame);
}
function _grmStartLoop() { if (window.GardenNativeRooms && GardenNativeRooms.current()) return; if (_grm.on && !_grm.raf && !document.hidden) { _grm.last = 0; _grm.raf = requestAnimationFrame(_grmFrame); } }

/* ---------- walking and clicking ---------- */
function _grmPt(ev) {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) return GardenNativeRooms.point(ev.clientX, ev.clientY);
  const r = _grm.svg.getBoundingClientRect(), k = Math.min(r.width / GRM.W, r.height / GRM.H);
  return { x: (ev.clientX - (r.left + (r.width - GRM.W * k) / 2)) / k, y: (ev.clientY - (r.top + (r.height - GRM.H * k) / 2)) / k };
}
function _grmWalk(x, y, go) {
  { const P = gardenRise(_grm.R, _grm.S); if (P && gardenRiseWalk(P, x, y, go)) return; }   // (up the steps: 94-garden-zz-7walkin.js)
  const M = _grm.me, W = _grmWayTo(M, x, y), p = W.shift(); W.at = p; M.way = W.length ? W : null;   // (round the table, not through it)
  M.tx = p.x; M.ty = p.y; M.go = go || null; M.keyed = false;
  _grmSend(p.x, p.y);
}
function _grmClick(ev) {
  if (!_grm.on || _grm.closing || (ev.target.closest && ev.target.closest('.ee-ui, .grm-ask, .grm-bag, .gd-fishhud-b, .gd-catchcard'))) return;
  if (_gwFishBusy()) { _gwFishPress(true); return; }   // a line out: the click is the strike, as outside
  const a = _grm.root.querySelector('.grm-ask'); if (a) a.innerHTML = '';
  if (_grmCarryClick(ev)) return;
  const sp = ev.target.closest && ev.target.closest('[data-s]'), p = _grmPt(ev), D = GRM.door, R = _grm.R, F = R.floor || GRM.floor, P = GRM_PLAY[R.play];
  if (sp) {
    const id = sp.getAttribute('data-s'), q = _grmSpot(id);
    if (q && q.now) { _grmAct(id); return; }   // part of a game in front of you
    if (q) { _grmWalk(q.x, Math.max(q.y + 26, F.y0 + 8), () => _grmAct(id)); return; }
  }
  if (P.tap && P.tap(R, _grm.S, p)) return;
  if (p.x >= D.x0 - 6 && p.x <= D.x1 + 6 && p.y >= D.y0 - 20 && p.y <= D.y1 + 6) { _grmWalk(D.x, D.y, gardenRoomLeave); return; }
  if (_grwa.w && _grwIn(_grwa.w, p.x, p.y)) { _grwCastAt(p.x, p.y); return; }
  if (R.play === 'net' && _grm.S.bugs) {   // a bug is small: near enough counts
    let best = null, bd = 56; for (const b of _grm.S.bugs) { const d = Math.hypot(b.x - p.x, b.y - (b.lift || 0) - p.y); if (d < bd) { bd = d; best = b; } }
    if (best) { _grbChase(best); return; }
  }
  if (ev.pointerType === 'touch') _grmWalk(p.x, p.y);   // (the mouse walks nobody: you walk with the keys)
}
function _grmUp() { if (!_grm.on) return; const P = GRM_PLAY[_grm.R.play]; if (P.up) { P.up(_grm.R, _grm.S); _grmDid(); } }
function _grmKey(ev) {
  if (!_grm.on || (ev.ctrlKey || ev.metaKey || ev.altKey) && !gardenCtrlPass(ev) || /^F\d+$/.test(ev.key)) return;
  const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, down = ev.type === 'keydown';
  if (!down) { _grm.keys.delete(k === 'Shift' ? 'shift' : k); if (k === ' ' || k === 'e' || k === 'Enter') { _gwFishRelease(); _grmUp(); } else if (k === 'ArrowUp') _gwFishRelease(); return; }
  if (ev.target && ev.target.closest && k !== 'Escape' && (ev.target.closest('input,textarea,select,[contenteditable="true"]') || ev.target.closest('.ee-ui, .grm-ask, .grm-bag') && (k === 'Enter' || k === ' ' || k === 'Tab'))) return;   // controls keep their own activation and editing keys
  ev.stopImmediatePropagation();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', ' ', 'Enter', 'Escape', 'e'].includes(k)) ev.preventDefault();
  if (k === 'Shift') { if (down) _grm.keys.add('shift'); else _grm.keys.delete('shift'); return; }
  const busy = _gwFishBusy();
  if (k === 'Escape') { if (busy) { _gwFishCancel(); return; } { const P = GRM_PLAY[_grm.R.play]; if (P.esc && P.esc(_grm.R, _grm.S)) return; } gardenRoomLeave(); return; }   // (P.esc: Escape stops what you are doing first, a thing you carry in your house)
  if (ev.repeat && (k === ' ' || k === 'e' || k === 'Enter')) return;
  if (busy) { if (k === ' ' || k === 'e' || k === 'Enter') _gwFishPress(); else if (k === 'ArrowUp' && _gw.reel) _gw.reel.hold = true; return; }   // as outside: strike, then hold to lift the bar
  { const P = GRM_PLAY[_grm.R.play]; if (P.key && P.key(_grm.R, _grm.S, k)) { _grmDid(); return; } }
  if (k === 'q') { ev.preventDefault(); gartEmoteWheel(); return; }
  if (k === 'e' || k === 'Enter' || k === ' ') {
    const M = _grm.me;
    if (Math.hypot(M.x - GRM.door.x, M.y - GRM.door.y) < 70) { gardenRoomLeave(); return; }
    let best = null, bd = 130;
    for (const q of _grmAllSpots(_grm.R, _grm.S)) { if (q.still || q.at && !gardenSameFloor(q.at)) continue; const d = Math.hypot(M.x - q.x, Math.max(0, M.y - q.y)) - (q.lead || 0); if (d < bd) { bd = d; best = q; } }
    if (best) { _grmAct(best.id); return; }
    if (_grm.R.play === 'net') { _grbSwingNear(); return; }
    if (_grwa.w) _grwFront();
    return;
  }
  _grm.keys.add(k);
}

/* ---------- coming in and going out ---------- */
/**
 * A room's picture in layers. One picture with one thing moving in it (the person breathing is enough) is laid out, painted and put on the screen again, all of it, every frame: on a 165 Hz screen a fifth of a core with nothing happening.
 * So what never moves goes in a picture of its own, on its own layer, and is drawn once. What moves goes in pictures between them, in the order the room drew them, with the people on top as before.
 * One viewBox for all of them, so they line up at any window size; only the top one takes the pointer. A little still detail between two moving things stays with them, or a room would be a dozen layers.
 */
const GRM_MOVES = /(^|\s)(grm-(tw|mote|rip|ray|bub|cloud|spray|sail|fall|steam|sway|drip|dripr|glowp|pop|fire)|ee-flame)(\s|$)/;
const GRM_LAYERS_MAX = 7;
function _grmMoves(el) {
  if (GRM_MOVES.test(el.getAttribute('class') || '')) return true;
  for (const k of el.querySelectorAll('[class]')) if (GRM_MOVES.test(k.getAttribute('class'))) return true;
  return false;
}
function _grmArtLayers(R, root) {
  const NS = 'http://www.w3.org/2000/svg', top = root.querySelector('.ee-svg'), art = document.createElementNS(NS, 'svg');
  art.innerHTML = R.art();
  _grmMergeMotion(art);
  const runs = [];
  for (const el of [...art.children]) {
    const moves = el.tagName.toLowerCase() !== 'defs' && _grmMoves(el), last = runs[runs.length - 1];
    if (last && last.moves === moves) last.els.push(el); else runs.push({ moves, els: [el] });
  }
  // never more than a few layers: each one costs the graphics card a window's worth of memory, so the smallest still parts join what moves next to them until it fits (the lamp room would be 41)
  let out = [];
  for (let small = 6; ; small *= 2) {
    out = [];
    for (const r of runs) {
      const prev = out[out.length - 1];
      if (prev && (prev.moves === r.moves || (!r.moves && r.els.length < small))) prev.els = prev.els.concat(r.els);
      else out.push({ moves: r.moves, els: r.els });
    }
    if (out.length <= GRM_LAYERS_MAX || small > 1000) break;
  }
  for (const r of out) {
    const svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g');
    svg.setAttribute('class', 'ee-svg grm-layer' + (r.moves ? '' : ' is-still')); svg.setAttribute('viewBox', `0 0 ${GRM.W} ${GRM.H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.setAttribute('aria-hidden', 'true');
    g.setAttribute('clip-path', 'url(#grmc)'); for (const el of r.els) g.appendChild(el);
    svg.appendChild(g); root.insertBefore(svg, top);
  }
}
/**
 * The little things that come and go (motes, twinkles, ripples, bubbles, spray, steam, clouds) were one animation each: 159 in the grotto, and the browser styled every one of them every frame.
 * A run of them side by side now moves in a few groups, each one animation on its own beat: the same specks in the same places.
 * Only for a thing with no transform of its own (a moving one overrode it, and in a group it would apply). The things on the list move by nothing that depends on their own box.
 */
const GRM_MERGE = Object.freeze({ 'grm-tw': 3.6, 'grm-mote': 9, 'grm-rip': 4.2, 'grm-bub': 5, 'grm-spray': 1.5, 'grm-steam': 2.4, 'grm-cloud': 26 });
const GRM_MERGE_OWN_LOOK = new Set(['grm-mote', 'grm-cloud']);   // these move and do not fade: their own opacity stays theirs
function _grmMergeMotion(svg) {
  const NS = 'http://www.w3.org/2000/svg', beats = 5;
  for (const [cls, cycle] of Object.entries(GRM_MERGE)) {
    const seen = new Set();
    for (const first of svg.querySelectorAll('.' + cls)) {
      if (seen.has(first)) continue;
      const run = []; for (let n = first; n && n.classList.contains(cls) && !n.hasAttribute('transform'); n = n.nextElementSibling) { run.push(n); seen.add(n); }
      if (run.length < 3) continue;
      const groups = new Map(), parent = run[0].parentNode, at = run[run.length - 1].nextSibling;
      for (const el of run) {
        const del = Math.abs(parseFloat(el.style.animationDelay) || 0), dur = parseFloat(el.style.animationDuration) || 0, b = Math.floor(((del % cycle) / cycle) * beats) % beats;
        let G = groups.get(b);
        if (!G) { G = document.createElementNS(NS, 'g'); G.setAttribute('class', cls); G.style.animationDelay = '-' + (b * cycle / beats).toFixed(2) + 's'; if (dur) G.style.animationDuration = dur + 's'; if (!GRM_MERGE_OWN_LOOK.has(cls) && el.hasAttribute('opacity')) G.setAttribute('opacity', el.getAttribute('opacity')); groups.set(b, G); }
        el.removeAttribute('class'); el.style.animationDelay = ''; el.style.animationDuration = ''; if (!el.style.length) el.removeAttribute('style');
        if (!GRM_MERGE_OWN_LOOK.has(cls)) el.removeAttribute('opacity');
        G.appendChild(el);
      }
      for (const G of groups.values()) parent.insertBefore(G, at);
    }
  }
}
function _grmMayEnter() { return !_grm.on && !_grm.closing && !(typeof _ee !== 'undefined' && _ee.on) && !!(typeof _gw !== 'undefined' && _gw.on && _gw.box); }
function _grmMarkFound(R) {
  if (!_grmOurs()) return false;
  const today = gardenDay(), first = !_grmG(R, 'f');
  if (first) _grmP(R, 'f', today);
  if (_grmG(R, 'v') !== today) { _grmP(R, 'v', today); _grmP(R, 'c', (Number(_grmG(R, 'c', 0)) || 0) + 1); }
  return first && _grmOnce(R, 'found', GRM.firstFind);
}
function gardenRoomEnter(R) {
  if (window.GardenNative && GardenNative.active()) { const entered = GardenNative.enterRoom(R); if (entered) _grmChipClear(); return entered; }
  if (!_grmMayEnter() || !R) return false;
  try { _gw.keys.clear(); _gw.path = []; gardenBubbleClose(); if (typeof _gwFishBusy === 'function' && _gwFishBusy()) _gwFishCancel(''); } catch (e) { /* not in the way */ }
  const root = document.createElement('div'); root.className = `ee-room grm-room grm-r-${R.id}`; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', R.name);
  const w = _grwOf(R), clipW = w ? `<clipPath id="grmwc">${w.e.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`).join('')}</clipPath>` : '';
  root.innerHTML = `<svg class="ee-svg" viewBox="0 0 ${GRM.W} ${GRM.H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><clipPath id="grmc"><rect width="${GRM.W}" height="${GRM.H}"/></clipPath>${clipW}<g clip-path="url(#grmc)">${_grmDoorArt(R)}${w ? `<g class="grm-school" clip-path="url(#grmwc)"><g class="grm-school-in" transform="scale(${GRW.k})"></g></g>${R.waterTop ? R.waterTop() : ''}` : ''}<g class="grm-props"></g><g class="grm-bugs"></g></g><g class="ee-actors"></g>${R.front ? `<g clip-path="url(#grmc)">${R.front()}</g>` : ''}<g class="grm-game" transform="scale(${GRW.k})"></g></svg>`
    + `<div class="ee-ui"><button type="button" class="btn btn-secondary btn-sm ee-leave">${icon('log-out')}<span>Leave</span></button>${R.furnish && _grmOurs() ? `<button type="button" class="btn btn-secondary btn-sm grm-furn">${icon('armchair')}<span>Furnish</span></button>` : ''}</div><div class="grm-bag"></div><div class="grm-ask"></div><p class="grm-say" role="status"></p>`;
  _grmArtLayers(R, root);
  root.style.background = R.edge ? `linear-gradient(${R.edge[0]}, ${R.edge[1]})` : (R.bg || '');
  document.body.appendChild(root);
  _grm.root = root; _grm.svg = root.querySelector('.ee-svg:not(.grm-layer)'); _grm.actors = root.querySelector('.ee-actors'); _grm.props = root.querySelector('.grm-props'); _grm.game = root.querySelector('.grm-game'); _grm.school = root.querySelector('.grm-school-in'); _grm.bugL = root.querySelector('.grm-bugs');
  _grwa.w = w;
  _grm.R = R; _grm.S = {}; _grm.fu = false; _grm.carry = ''; _grm.icons = null; _grm.fuKey = ''; _grm.fuAt = 0; _grm.m.clear(); _grm.keys.clear(); _grm.t = 0; _grm.last = 0; _grm.peerDt = 0; _grm.closing = false;
  GRM_PLAY[R.play].begin(R, _grm.S); _grmBothIn();
  _grmPaint();
  const sp0 = R.spawn || GRM.spawn, p0 = _grmClamp(sp0.x + Math.random() * 40 - 20, sp0.y + Math.random() * 24 - 12);
  const me = { w: -1, n: 'You', a: (function () { try { return typeof profileGet === 'function' ? profileGet().avatar : null; } catch (e) { return null; } })(), x: p0.x, y: p0.y, tx: null, ty: null, face: 1, dir: 'e', moving: false, me: true, ph: 0 };
  _grm.me = me; _grmMake(me); _grm.on = true; _grmPaintFig(me, 0);
  _grwStock(R); _grmChipClear();
  root.addEventListener('pointerdown', _grmClick); window.addEventListener('pointerup', _grmUp); window.addEventListener('pointercancel', _grmUp);
  root.querySelector('.ee-leave').onclick = () => gardenRoomLeave();
  { const fb = root.querySelector('.grm-furn'); if (fb) fb.onclick = () => gardenRoomFurnish(); }
  window.addEventListener('keydown', _grmKey, true); window.addEventListener('keyup', _grmKey, true);
  document.addEventListener('visibilitychange', _grmStartLoop);
  requestAnimationFrame(() => root.classList.add('is-on'));
  const first = _grmMarkFound(R);
  _grmSay(R.say, 9000);
  if (R.how) { clearTimeout(_grm.howT); _grm.howT = setTimeout(() => { if (_grm.R === R && !_gwFishBusy()) _grmSay(R.how, 9000); }, 9200); }
  _grmStartLoop();
  clearTimeout(_grm.hideT); _grm.hideT = setTimeout(() => { if (_grm.on) _gwIndoors(true); }, 760);   // (once the room has faded in: .7s, .ee-room)
  _grmSend(me.x, me.y, 'in');
  return true;
}
function gardenRoomLeave() {
  if (window.GardenNativeRooms && GardenNativeRooms.current()) { GardenNativeRooms.leave(); return; }
  if (!_grm.on || _grm.closing) return;
  try { if (_gwFishBusy()) _gwFishCancel(); gardenMomentEnd(); _gwReelClose(); } catch (e) { /* nothing was out */ }   // (while the helpers still answer for the room)
  _grwFishForget();
  _grmSend(0, 0, 'out');
  _grm.closing = true; _grm.on = false;
  window.removeEventListener('keydown', _grmKey, true); window.removeEventListener('keyup', _grmKey, true);
  window.removeEventListener('pointerup', _grmUp); window.removeEventListener('pointercancel', _grmUp);
  document.removeEventListener('visibilitychange', _grmStartLoop);
  cancelAnimationFrame(_grm.raf); _grm.raf = 0; clearTimeout(_grm.sayT); clearTimeout(_grm.howT); clearTimeout(_grm.hideT);
  _gwIndoors(false);
  const root = _grm.root;
  if (root) { root.classList.remove('is-on'); root.classList.add('is-out'); setTimeout(() => root.remove(), 420); }
  { const S = _grm.S; if (S && S.leave) S.leave(); }
  for (const Q of _grm.m.values()) if (Q.fxr) Q.fxr.remove();
  _grm.root = _grm.svg = _grm.actors = _grm.props = _grm.game = _grm.school = _grm.bugL = _grm.me = _grm.R = _grm.S = null; _grwa.w = null; _grm.m.clear(); _grm.keys.clear(); _grm.carry = ''; _grm.fu = false;
  setTimeout(() => { _grm.closing = false; }, 450);
  try { if (typeof _gwEnsureLoop === 'function') _gwEnsureLoop(); } catch (e) { /* the garden's own loop */ }
}

/* ---------- doors: rows in a bubble ---------- */
function gardenRoomItems(id, items) {
  for (const R of GRM_ROOMS) if (R.at === id) items.push({ svg: gardenRoomSym(R, 26), label: R.verb, cls: 'is-go grm-way', run: () => gardenRoomGo(R) });
  if (typeof gardenHouseItems === 'function') gardenHouseItems(id, items);   // your own house's door (94-garden-house-2room.js)
}

/* ---------- other people ---------- */
function _grmShow(A, inside) { try { if (A.root) A.root.style.visibility = inside ? 'hidden' : ''; } catch (e) { /* only a look */ } }
/** They are not in a room any more, whichever it was. */
function _grmGone(A) { clearTimeout(A.rmT); A.rmT = 0; A.rm = ''; _grmChipCheck(); _grmShow(A, false); const Q = _grm.m.get(A.w); if (Q) _grmPeerOff(A.w, Q); }
function _grmPeerOff(w, Q) { Q.g.remove(); if (Q.fxr) Q.fxr.remove(); _grm.m.delete(w); }
/** The door somebody in the room leaves by, or came in by: the nearest of its doors. */
function _grmDoorBy(x, y) {
  const R = _grm.R, S = _grm.S, sh = R && R.house && S && S.shell, L = sh ? [sh.stand, sh.way && sh.way.stand].filter(Boolean) : [R && R.isle && R.spawn || GRM.door]; let b = L[0]; for (const q of L) if (Math.hypot(q.x - x, q.y - y) < Math.hypot(b.x - x, b.y - y)) b = q; return _grmClamp(b.x, b.y);
}
/** A friend goes out: whoever stays in the room sees them walk to the door (Q.off: since when), and outside they are only looked for once it is
 *  sure they did not go on into the next room, for that is told as out and in, one straight after the other. Whoever goes out into the open says so (n: 1), and is
 *  there at once. They are at the door within half a second, however far it is: on their own page they are through it already. */
const GRM_OFF = Object.freeze({ secs: .5, pace: 240, most: 900 });
function _grmOff(A) {
  const Q = _grm.m.get(A.w), rm = A.rm; if (Q && !Q.off) { if (!gardenMotionOn()) _grmPeerOff(A.w, Q); else { const d = _grmDoorBy(Q.x, Q.y); Q.off = performance.now(); Q.em = null; Q.use = ''; Q.tx = d.x; Q.ty = d.y; Q.offV = Math.max(GRM_OFF.pace, Math.hypot(d.x - Q.x, d.y - Q.y) / GRM_OFF.secs); } }
  clearTimeout(A.rmT); if (rm) A.rmT = setTimeout(() => { A.rmT = 0; if (A.rm !== rm) return; A.rm = ''; _grmChipCheck(); _grmShow(A, false); }, 150);   // (out and in are said in one breath and both go by either channel. At 450 a friend was half a second late out of every door)
}
/** They are out in the open, and said so: no waiting whether they go on into another room. */
function _grmOpen(A) { clearTimeout(A.rmT); A.rmT = 0; if (!A.rm) return; A.rm = ''; _grmChipCheck(); _grmShow(A, false); }
/** (each step of the room) They have reached the door, or have had time enough to. */
function gardenRoomPeerOut(w, Q) { if (!Q.off || Q.tx != null && performance.now() - Q.off < GRM_OFF.most) return false; _grmPeerOff(w, Q); return true; }
/** You are on your way in: told as your hand is on the door, so a friend in the street sees you go in when you do, not when your own page has the room ready. ql: 1 says you are only on
 *  your way: whoever is in that room already sees you come in when you do (A.ahd: there is a word still to come). */
function gardenRoomTellAhead(R) { if (!R || !R.id || R.isle) return; const was = _grm.R, wet = _grwa.w; let p; try { _grm.R = R; _grwa.w = _grwOf(R); p = gardenRoomSpawnAt(R.spawn || GRM.spawn); } catch (e) { p = R.spawn || GRM.spawn; } finally { _grm.R = was; _grwa.w = wet; } try { gardenLiveFx('hall', 'in', { i: R.id, tt: gardenRoomCount(R.id, true), ql: 1, x: Math.max(0, Math.min(59, Math.round(p.x / GRM.U))), y: Math.max(0, Math.min(37, Math.round(p.y / GRM.U))) }); } catch (e) { /* only a message */ } }
/** And nothing came of it. */
function gardenRoomTellBack(R) { if (R && R.id && !R.isle && !_grm.on) try { gardenLiveFx('hall', 'out', { i: R.id, tt: gardenRoomCount(''), n: 1 }); } catch (e) { /* only a message */ } }
/** They walk about outside, and nothing has come from their room for a while (indoors it is said every two seconds): their going out was lost. Else they would stay unseen out here. (an older app: who tells a number is where they said, 94-garden-world-4rooms8who.js) */
function gardenRoomWalksOutside(A) { if (A && A.rm && A.inN == null && performance.now() - (A.rmAt || 0) > 5000) _grmGone(A); }
/** Any room by its id. */
function gardenRoomRowOf(id) { return (_grm.on && _grm.R && _grm.R.id === id ? _grm.R : null) || GRM_ROOMS.find(r => r.id === id) || (typeof gardenHouseRoomRow === 'function' ? gardenHouseRoomRow(id) : null) || (typeof gardenP1RoomRow === 'function' ? gardenP1RoomRow(id) : null) || (typeof gardenRoomRowExtra === 'function' ? gardenRoomRowExtra(id) : null); }
function gardenRoomHear(A, ev) {
  if (!A || A.me || !ev) return;
  A.rmAt = performance.now(); const was = A.rm, ahd = A.ahd, told = Number.isInteger(ev.tt), going = ev.e === 'in' || ev.e === 'at' || ev.e === 'out';
  if (going && (told || A.inN != null)) { if (!told || !gardenRoomSaid(A, ev.e === 'out' ? '' : String(ev.i), ev.tt)) return; if (ev.e === 'out') { if (ev.n === 1) _grmOpen(A); return; } }   // (from before what they said last: nothing)
  else if (ev.e === 'out' && (!ev.i || !A.rm || A.rm === ev.i)) { _grmOff(A); return; }   // (whether this page knows the room or not; a late word about the room before does not count)
  const e = String(ev.e || ''), R = gardenRoomRowOf(ev.i); if (!R) return;   // (Phase 4: or an isle's scene, 94-garden-zz-9sea-5isles.js)   // (or a room of a house: 94-garden-house-2room.js)
  if (e === 'out') return;
  if (e === 'do') { gardenRoomDoIn(A, ev); return; }
  if (e === 'hold') { if (_grm.on && _grm.R === R && typeof gardenHouseHold === 'function') gardenHouseHold(A, R, ev); return; }   // (what someone carries in a house: 94-garden-house-6share.js)
  if ((e !== 'in' && e !== 'at') || !Number.isInteger(ev.x) || !Number.isInteger(ev.y)) return;
  clearTimeout(A.rmT); A.rmT = 0; _grmShow(A, true); A.rm = R.id; const ahead = told && e === 'in' && ev.ql === 1 && !(A.inAt && A.inAt.tt === ev.tt); A.ahd = ahead ? ev.tt : 0; if (!ahead) A.inAt = ev; _grmChipCheck();
  if (typeof _gll !== 'undefined' && _gll.role === 'host') _grwStock(R);   // (a fish for them, from whoever runs the water)
  if (!_grm.on || _grm.R !== R) { if (e === 'in' && was !== R.id) _grmChip(A, R); return; }
  if (ahead) return;   // (they are still out at its door)
  const { x, y } = _grmClamp(ev.x * GRM.U, ev.y * GRM.U);   // (told in steps of sixteen: that alone can lie in the wall)
  let Q = _grm.m.get(A.w); if (Q && Q.off) { if (e !== 'in' && !told) return; Q.off = 0; }   // (a step from before they went)
  const fresh = !Q && e === 'in' && (was !== R.id || ahd) && gardenMotionOn(); if (!Q) { const d = fresh ? _grmDoorBy(x, y) : { x, y }; Q = _grmAdd(A, d.x, d.y); }
  gardenRoomHowIn(Q, ev.n | 0); Q.a = A.a || Q.a; Q.n = String(A.n || Q.n).slice(0, 40);
  if (R.house && typeof gardenHouseHold === 'function' && (Q.hold || '') !== (ev.p || '')) gardenHouseHold(A, R, ev);   // (what they carry is told with every word of where they are)
  if (e === 'in') _grmBothHere();
  if (e === 'in') { if (fresh || Math.hypot(Q.x - x, Q.y - y) < 400 && gardenMotionOn()) { Q.tx = x; Q.ty = y; } else { Q.x = x; Q.y = y; Q.tx = Q.ty = null; } if (_grm.me) _grmSend(_grm.me.x, _grm.me.y); }   // (somebody new: they see where you are)
  else { Q.tx = x; Q.ty = y; }
}
/** A follow button belongs to one current peer and room, never just its expiry time. */
function _grmChipClear(A) {
  const C = _grm.chip; if (!C || A && C.A !== A) return;
  clearTimeout(_grm.chipT); _grm.chipT = 0; _grm.chip = null; C.el.remove();
}
function _grmChipCheck() {
  const C = _grm.chip; if (!C) return false;
  const P = _grmDoorPt(C.R);
  const current = C.el.isConnected && _gw.on && _gw.box && C.el.parentNode === _gw.box
    && typeof _gll !== 'undefined' && _gll.actors.get(C.A.w) === C.A && C.A.rm === C.R.id
    && !(_grm.on && _grm.R === C.R) && P && !gardenZoneLockAt(Math.floor(P.x), Math.floor(P.y));
  if (!current) _grmChipClear();
  return !!current;
}
/** Someone went in somewhere: a quiet line in the corner, and a way to follow them. Never a pull. */
function _grmChip(A, R) {
  const box = typeof _gw !== 'undefined' ? _gw.box : null; if (!box || !_gw.on) return;
  _grmChipClear();
  const c = gpEl('div', 'grm-chip');
  c.innerHTML = gardenRoomSym(R, 26);   // (the same picture as the door)
  c.appendChild(gpEl('span', null, `${String(A.n || 'A friend').slice(0, 40)} went into ${R.name.replace(/^The /, 'the ')}`));
  const C = { A, R, el: c }, b = gpEl('button', 'btn btn-secondary btn-sm', 'Go in too');
  b.type = 'button'; b.onclick = () => { if (_grm.chip !== C || !_grmChipCheck()) return; _grmChipClear(); gardenRoomGo(R, true); }; c.appendChild(b);
  box.appendChild(c); _grm.chip = C;
  if (!_grmChipCheck()) return;
  _grm.chipT = setTimeout(() => { if (_grm.chip === C) _grmChipClear(); }, 14000);
}
function gardenRoomTell(fid) {
  if (!_grm.on || !_grm.me || typeof _glhSend !== 'function' || !/^[A-Za-z0-9_-]{1,64}$/.test(String(fid || ''))) return;
  const say = () => { if (_grm.on && _grm.me && !_grm.closing) _glhSend(fid, 'fx', { c: 'hall', e: 'in', i: _grm.R.id, tt: gardenRoomCount(_grm.R.id), x: Math.max(0, Math.min(59, Math.round(_grm.me.x / GRM.U))), y: Math.max(0, Math.min(37, Math.round(_grm.me.y / GRM.U))) }); };
  setTimeout(say, 1500); setTimeout(say, 6000);
}

/* ---------- the shared kit for drawing a room ---------- */
const _grmA = Object.freeze({
  r: (x, y, w, h, f, o, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o != null ? ` opacity="${o}"` : ''}${rx ? ` rx="${rx}"` : ''}/>`,
  c: (x, y, r, f, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o != null ? ` opacity="${o}"` : ''}/>`,
  e: (x, y, a, b, f, o) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o != null ? ` opacity="${o}"` : ''}/>`,
  p: (d, f, o) => `<path d="${d}" fill="${f}"${o != null ? ` opacity="${o}"` : ''}/>`,
  s: (d, c, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o != null ? ` opacity="${o}"` : ''}/>`,
  /* the room's shell: wall and floor from two pairs of colours */
  shell: (w0, w1, f0, f1) => `<defs><linearGradient id="grmw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w0}"/><stop offset="1" stop-color="${w1}"/></linearGradient><linearGradient id="grmf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f0}"/><stop offset="1" stop-color="${f1}"/></linearGradient><radialGradient id="grmg"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="960" height="392" fill="url(#grmw)"/><rect y="392" width="960" height="208" fill="url(#grmf)"/><rect y="388" width="960" height="8" fill="#000" opacity=".28"/>`,
  /* a pool of light */
  glow: (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#grmg)" opacity="${o}"/>`,
  flame: (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})"><path class="ee-flame" d="M0 0Q-8 -10 0 -24Q8 -10 0 0z" fill="#ffa02e"/><path class="ee-flame" d="M0 -2Q-3.6 -8 0 -15Q3.6 -8 0 -2z" fill="#ffe59a"/></g>`,
  /* rows of stone blocks across a wall */
  stones(y0, y1, c, o) { let s = ''; for (let y = y0, r = 0; y < y1; y += 42, r++) for (let x = (r % 2) * -48; x < 960; x += 96) s += `<rect x="${x + 2}" y="${y + 2}" width="92" height="38" rx="5" fill="${c}" opacity="${o}"/>`; return s; },
  planks(y0, y1, c, o, gap) { let s = ''; for (let x = 0; x < 960; x += gap || 62) s += `<rect x="${x}" y="${y0}" width="3" height="${y1 - y0}" fill="${c}" opacity="${o}"/>`; return s; },
  /* one pseudo-random stream per room: the same picture every time */
  rng: (seed) => gardenRand('grm-art|' + seed),
  lin: (id, stops, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`,
  rad: (id, stops, cx, cy, r) => `<radialGradient id="${id}" cx="${cx == null ? 0.5 : cx}" cy="${cy == null ? 0.5 : cy}" r="${r == null ? 0.5 : r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`,
  /* a soft shape: an uneven rounded outline */
  blob(cx, cy, rx, ry, seed, wob, f, o) { const r = gardenRand('grm-b|' + seed), n = 12, P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = 1 + (r() - 0.5) * (wob == null ? 0.3 : wob); P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } const m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; let d = 'M' + m(P[n - 1], P[0]); for (let i = 0; i < n; i++) d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${m(P[i], P[(i + 1) % n])}`; return `<path d="${d}z" fill="${f}"${o != null ? ` opacity="${o}"` : ''}/>`; },
  /* little lights that come and go */
  twinkles(n, seed, x0, x1, y0, y1, c, k) { const r = gardenRand('grm-t|' + seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle class="grm-tw" cx="${(x0 + r() * (x1 - x0)).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" r="${((k || 1.6) * (0.6 + r() * 0.8)).toFixed(1)}" fill="${c}" style="animation-delay:-${(r() * 5).toFixed(1)}s"/>`; return s; },
  /* specks hanging in the light, drifting */
  motes(n, seed, x0, x1, y0, y1, c, o) { const r = gardenRand('grm-m|' + seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle class="grm-mote" cx="${(x0 + r() * (x1 - x0)).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" r="${(0.9 + r() * 1.6).toFixed(1)}" fill="${c}" opacity="${o || 0.6}" style="animation-delay:-${(r() * 9).toFixed(1)}s;animation-duration:${(7 + r() * 7).toFixed(1)}s"/>`; return s; },
  fern(x, y, k, c, flip) { let s = ''; for (const [a, l] of [[-70, 44], [-40, 58], [-10, 66], [18, 60], [46, 48], [74, 34]]) { const r = a * Math.PI / 180, ex = Math.sin(r) * l, ey = -Math.cos(r) * l; s += `<path d="M0 0Q${(ex * 0.3).toFixed(1)} ${(ey * 0.9).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(ex * 0.6).toFixed(1)} ${(ey * 0.6).toFixed(1)} 0 0z" fill="${c}"/>`; } return `<g class="grm-sway" transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${s}</g>`; },
  jar: (c, h) => `<rect x="-14" y="${-h}" width="28" height="${h}" rx="6" fill="${c}" opacity=".9"/><rect x="-11" y="${-h - 8}" width="22" height="9" rx="2" fill="#6a5a44"/><rect x="-9" y="${-h + 6}" width="5" height="${h - 14}" rx="2" fill="#fff" opacity=".28"/>`,
});
