/* ============================================================
   TABLE GAMES: THE PANEL. While you play it is a big game screen over the garden (the world peeks round the edges, dimmed); 'smaller' puts it at the
   side as a paper card, so you can watch the world. Before a game: which one, who is on each stool, whom to call over, what you play for. In a
   game: the board or your hand, whose go it is, what just happened. It is drawn again from the table each time something changes; what you do
   goes to gtDo (1core.js) and nowhere else.
     gtPaint()          the panel as it should be now, or none
     GT_DRAW[game]      (T, s, me, on) -> HTML. s: the game as you may see it; me: which player you are (-1: watching); on: is it your go.
                        A thing to press carries data-m (a move) or data-c (a square, for the games where you pick up and then put down). A piece
                        that moves about is a .gtt-pc with data-at (its square): it can be dragged too, and slides when somebody else moves it
     classes            .gtt.is-big / .is-dock (the size), .is-lobby / .is-play, .is-narrow (one column, a sheet at the bottom), .gtt-dim behind the big one
   ============================================================ */
const _gtu = { box: null, pill: null, dim: null, ro: null, narrow: false, size: '', sel: -1, pick: null, marks: [], mark: null, marksKey: '', broke: false, call: -1, raise: 0, q: 0, f: 6, key: '', html: '', shownN: -1, sure: '', sureKey: '', drag: null, late: false, drop: null, mute: 0, ghost: -1, touch: false };
const _gtCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || typeof gardenMotionOn === 'function' && !gardenMotionOn(); } catch (e) { return false; } };
const _gtSmall = () => !!Number(gpGet('tg.small', 0));
const _gtS = (w, h, body, label, cls) => `<svg class="gtt-svg${cls ? ' ' + cls : ''}" style="--ar:${(w / h).toFixed(4)}" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}">${body}</svg>`;
/* a thing to press in a drawing: keyboard and mouse both */
const _gtHit = (attr, label, body, cls) => `<g ${attr} role="button" tabindex="0" aria-label="${esc(label)}" class="gtt-hit${cls ? ' ' + cls : ''}">${body}</g>`;
const _GTU_MEN = Object.freeze({
  p: '<circle cx="20" cy="12" r="5"/><path d="M20 16c5 2 3 8 6 13H14c3-5 1-11 6-13z"/>', r: '<path d="M11 8h4v3h3V8h4v3h3V8h4v7l-3 3v11H14V18l-3-3z"/>',
  n: '<path d="M13 29c0-7 6-9 6-13-3 2-6 4-8 3-2-1-1-4 1-6 2-3 4-6 8-6l1-3 3 4c5 3 6 10 5 21z"/><circle class="gtt-eye" cx="19" cy="12.5" r="1.1"/>',
  b: '<circle cx="20" cy="6.5" r="2.2"/><path d="M20 8c6 5 7 9 4 13l2 8H14l2-8c-3-4-2-8 4-13z"/><path class="gtt-cut" d="M20 12v6M17.2 15h5.6"/>',
  q: '<path d="M9 12l5 8 2-11 4 10 4-10 2 11 5-8-3 17H12z"/><circle cx="9" cy="11" r="1.9"/><circle cx="16" cy="8" r="1.9"/><circle cx="24" cy="8" r="1.9"/><circle cx="31" cy="11" r="1.9"/>',
  k: '<path class="gtt-cut" d="M20 4.5v10M16.4 8.4h7.2"/><path d="M12.5 29c-6-8 1.500-15 7.500-9.500C26 14 33.500 21 27.500 29z"/>' });
const _gtManIn = (k, cls) => `<g class="gtt-man ${cls}">${_GTU_MEN[k]}<path d="M9 35h22v-2.500c0-2-2-3.500-4-3.500H13c-2 0-4 1.500-4 3.500z"/></g>`;
const _gtMan = (ch) => _gtManIn(ch.toLowerCase(), ch === ch.toUpperCase() ? 'is-w' : 'is-b');
const _gtDisc = (x, y, r, cls) => `<circle class="gtt-disc ${cls}" cx="${x}" cy="${y}" r="${r}"/><circle class="gtt-rim" cx="${x}" cy="${y}" r="${r * .62}"/>`;
const GT_SIDE_CLS = Object.freeze(['is-p0', 'is-p1', 'is-p2', 'is-p3']);
/** What colour each player's pieces are, for the dot by their name. */
const _GTU_DOTS = Object.freeze({ chess: ['is-bone', 'is-ink'], draughts: ['is-p0', 'is-bone'], reversi: ['is-ink', 'is-bone'], four: ['is-p0', 'is-p2'], five: ['is-ink', 'is-bone'], morris: ['is-ink', 'is-bone'], go9: ['is-ink', 'is-bone'], go13: ['is-ink', 'is-bone'], go19: ['is-ink', 'is-bone'], dots: GT_SIDE_CLS, chess4: GT_SIDE_CLS });
const _gtCoin = () => `<span class="gtt-coin" aria-hidden="true">${typeof _GH_GLYPH !== 'undefined' && _GH_GLYPH.coin || '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f6c94a" stroke="#a8740f" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#a8740f" stroke-width="1.500"/></svg>'}</span>`;
const _gtCoins2 = (n) => `${n} coin${Math.abs(n) === 1 ? '' : 's'}`;
const _gtLow = (id) => (/^go/.test(id) ? 'Go' : GT_GAME.get(id).name.toLowerCase());
/** How good a villager is, as a number and ten steps. */
function _gtSkillHtml(id, game) { const n = Math.max(1, Math.min(10, Math.round(gtSkill(id, game)) || 1)); return `<span class="gtt-skill" role="img" aria-label="Skill ${n} of 10"><b>Skill ${n}</b><span class="gtt-pips">${Array.from({ length: 10 }, (_, i) => `<i${i < n ? ' class="is-on"' : ''}></i>`).join('')}</span></span>`; }

/* ---------- boards ---------- */
/** A piece on a board, drawn round 20, 20. slide: how far away it came from, when somebody has just moved it. */
const _gtPc = (i, x, y, body, slide, fresh) => `<g class="gtt-pc" data-at="${i}" transform="translate(${x} ${y})"><g class="gtt-mv${slide ? ' gtt-slide' : fresh ? ' gtt-in' : ''}"${slide ? ` style="--dx:${slide[0]}px;--dy:${slide[1]}px"` : ''}>${body}</g></g>`;
/** The move just made was dropped there by your own hand: it has already travelled. */
const _gtDropped = (T, to) => !!_gtu.drop && _gtu.drop.id === T.id && T.n === _gtu.drop.n + 1 && _gtu.drop.to === to;
/** A board of squares: your side is always nearest you. o: {w: squares across, turn: quarter turns, step: pick up and put down (else press a square),
    piece(ch, i): the drawing in a 40 by 40 square, name(ch), at(i): the square's name, checks: [squares]}. */
function _gtBoard(T, s, me, on, o) {
  const G = GT_GAME.get(T.game), W = o.w || 8, E = W - 1, k = o.turn || 0, L = on ? G.legal(s) : [], froms = new Set(), to = new Map(), at = o.at || _gtSq;
  if (o.step) { for (const m of L) { const [a, b] = m.split('-'); froms.add(Number(a)); if (Number(a) === _gtu.sel) to.set(parseInt(b, 10), m); } } else for (const m of L) to.set(Number(m), m);
  const xy = (i) => { const r = Math.floor(i / W), c = i % W; return (k === 1 ? [E - r, c] : k === 2 ? [E - c, E - r] : k === 3 ? [r, E - c] : [c, r]).map(v => v * 40); };
  const last = s.last || [], n = last.length, end = n ? last[n - 1] : -1, sq = (i, cls) => { const [x, y] = xy(i); return `<rect class="${cls}" x="${x}" y="${y}" width="40" height="40"/>`; };
  let light = '', dark = '', hits = '', men = '', top = '', marks = '';
  for (let i = 0; i < W * W; i++) {
    const ch = s.b[i]; if (ch === '#' || ch == null) continue; const [x, y] = xy(i), d = `M${x} ${y}h40v40h-40z`; if ((Math.floor(i / W) + i % W) % 2) dark += d; else light += d;
    if (froms.has(i) || to.has(i)) hits += _gtHit(o.step ? `data-c="${i}"` : `data-m="${i}"`, `${at(i)}${ch !== '.' ? ', ' + o.name(ch) : ''}${o.step && to.has(i) ? ', move here' : ''}`, sq(i, 'gtt-hot'), froms.has(i) ? 'can-move' : '');
    if (ch !== '.') {
      const step = i === end && n > 1 && o.step, was = step && xy(last[n - 2]), mine = i === end && _gtDropped(T, i), pc = _gtPc(i, x, y, o.piece(ch, i), step && !mine ? [was[0] - x, was[1] - y] : null, i === end && !step); if (i === end) top = pc; else men += pc;
    }
    if (to.has(i)) marks += ch === '.' ? `<circle class="gtt-dot" cx="${x + 20}" cy="${y + 20}" r="6"/>` : `<circle class="gtt-ring" cx="${x + 20}" cy="${y + 20}" r="17"/>`;
  }
  const sel = _gtu.sel >= 0 && froms.has(_gtu.sel) ? xy(_gtu.sel) : null;
  return _gtS(W * 40, W * 40, `<path class="gtt-sq is-light" d="${light}"/><path class="gtt-sq is-dark" d="${dark}"/>${last.map(i => sq(i, 'gtt-last')).join('')}${(o.checks || []).map(i => sq(i, 'gtt-check')).join('')}${sel ? `<rect class="gtt-sel" x="${sel[0] + 1.5}" y="${sel[1] + 1.5}" width="37" height="37" rx="3"/>` : ''}${hits}<g class="gtt-men">${men}${top}${marks}</g>`, G.name + ' board', `is-${T.game} is-sq is-t${k}${o.step ? ' is-drag' : ''}`);
}
/** The people at a table with cards: where they are, what is in front of them. */
const _gtBack = (n, cls) => `<span class="gtt-backs${cls ? ' ' + cls : ''}" aria-hidden="true">${'<i></i>'.repeat(Math.min(n, 10))}</span>`;
/** Everybody but you, along the far side of the table, going round from your left. f(p) -> {html, off, shown} */
function _gtOthers(T, me, f) {
  const n = T.order.length, L = Array.from({ length: n }, (_, i) => (Math.max(0, me) + i + (me >= 0 ? 1 : 0)) % n).filter(p => p !== me); if (!L.length) return '';
  return `<div class="gtt-others">${L.map(p => { const r = f(p); return `<div class="gtt-other${r.off ? ' is-out' : ''}${r.shown ? ' is-shown' : ''}"><span class="gtt-lab">${esc(gtName(T.seats[T.order[p]]))}${r.note ? ` ${r.note}` : ''}</span>${r.html}</div>`; }).join('')}</div>`;
}
function _gtCard(c, o) {
  o = o || {}; if (c < 0) return '<span class="gtt-card is-back"></span>'; const r = GT_RANKS[gtRank(c)], q = GT_SUITS[gtSuit(c)] + '\uFE0E', red = gtSuit(c) === 1 || gtSuit(c) === 2, tag = o.m != null ? 'button' : 'span';
  return `<${tag} class="gtt-card${red ? ' is-red' : ''}${o.off ? ' is-off' : ''}${o.fresh ? ' gtt-in' : ''}"${o.m != null ? ` type="button" data-m="${esc(o.m)}"` : ' role="img"'} aria-label="${r} of ${['spades', 'hearts', 'diamonds', 'clubs'][gtSuit(c)]}"><b>${r}</b><i>${q}</i><u aria-hidden="true">${q}</u></${tag}>`;
}
const _gtHand = (L, cls) => `<div class="gtt-hand${cls ? ' ' + cls : ''}">${L.join('')}</div>`;
const _gtAcorns = (n) => `<span class="gtt-acorns"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 7c0-3 10-3 10 0 0 4-3 6.500-5 7.500C6 13.500 3 11 3 7z" fill="#b9843f"/><path d="M2 7c0-5 12-5 12 0-2 1.200-10 1.200-12 0z" fill="#7a5534"/><path d="M8 3.500V1.500" stroke="#7a5534" stroke-width="1.600" stroke-linecap="round"/></svg>${n}</span>`;
const _gtBtn = (m, label, main) => `<button type="button" class="gtt-btn${main ? ' is-main' : ''}" data-m="${esc(m)}">${esc(label)}</button>`;
function _gtDie(f, sz) { const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[f] || []; return `<svg class="gtt-die${f === 1 ? ' is-one' : ''}" width="${sz || 34}" height="${sz || 34}" viewBox="0 0 34 34" role="img" aria-label="${f || 'hidden'}"><rect x="1.500" y="1.500" width="31" height="31" rx="7"/>${P.map(i => `<circle cx="${8.5 + i % 3 * 8.5}" cy="${8.5 + Math.floor(i / 3) * 8.5}" r="2.900"/>`).join('')}</svg>`; }
function _gtTile(t, o) {
  o = o || {}; const pip = (n, x) => ({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || []).map(i => `<circle cx="${x + 6 + i % 3 * 6}" cy="${6 + Math.floor(i / 3) * 6}" r="2"/>`).join('');
  return `<svg class="gtt-tile" width="${o.w || 58}" viewBox="0 0 50 24" role="img" aria-label="${t[0]} and ${t[1]}"><rect x=".7" y=".7" width="48.600" height="22.600" rx="4"/><path d="M25 4v16"/>${pip(Number(t[0]), 0)}${pip(Number(t[1]), 26)}</svg>`;
}
const GT_DRAW = {
  chess(T, s, me, on) {
    const G = GT_GAME.get('chess'), k = G.check(s) ? s.b.indexOf((s.end ? s.end.win[0] === 1 : s.t === 0) ? 'K' : 'k') : -1; let extra = '';
    // (a pawn on the far side: it stands there while you choose)
    if (_gtu.pick) { const [a, z] = _gtu.pick.split('-').map(Number), b = [...s.b]; b[z] = b[a]; b[a] = '.'; s = Object.assign({}, s, { b: b.join(''), last: [] }); extra = `<div class="gtt-ask is-over"><span>Make it a</span>${['q', 'r', 'b', 'n'].map(q => `<button type="button" class="gtt-btn is-piece" data-m="${_gtu.pick + q}" aria-label="${_GTC_NAMES[q]}"><svg viewBox="4 2 32 36">${_gtMan(me === 1 ? q : q.toUpperCase())}</svg></button>`).join('')}<button type="button" class="gtt-btn" data-a="nopick">Not yet</button></div>`; }
    return _gtBoard(T, s, me, on && !_gtu.pick, { step: 1, turn: me === 1 ? 2 : 0, piece: _gtMan, checks: k >= 0 ? [k] : [], name: (ch) => (ch === ch.toUpperCase() ? 'white ' : 'black ') + _GTC_NAMES[ch.toLowerCase()] }) + extra;
  },
  chess4(T, s, me, on) {
    if (typeof gt4Piece !== 'function') return ''; const out = s.out || [], checks = [], SIDE = GT_GAME.get('chess4').sides || ['Red', 'Blue', 'Gold', 'Green'], at = (i) => 'abcdefghijklmn'[i % 14] + (14 - Math.floor(i / 14));
    if (typeof gt4Check === 'function' && !s.end) { const hit = [0, 1, 2, 3].map(p => !out[p] && gt4Check(s, p)); if (hit.some(Boolean)) for (let i = 0; i < 196; i++) if (s.b[i] !== '.' && s.b[i] !== '#') { const q = gt4Piece(s.b[i]); if (q && q.k === 'k' && hit[q.p]) checks.push(i); } }
    return _gtBoard(T, s, me, on, { w: 14, turn: Math.max(0, me), step: 1, at, checks, name: (ch) => { const q = gt4Piece(ch); return q ? `${SIDE[q.p]} ${_GTC_NAMES[q.k]}` : ''; }, piece: (ch) => { const q = gt4Piece(ch); return q ? _gtManIn(q.k, out[q.p] ? 'is-gone' : GT_SIDE_CLS[q.p]) : ''; } });
  },
  draughts: (T, s, me, on) => _gtBoard(T, s, me, on, { step: 1, turn: me === 1 ? 2 : 0, name: (ch) => (/m/i.test(ch) ? 'red' : 'cream') + (/[MO]/.test(ch) ? ' king' : ' piece'), piece: (ch) => _gtDisc(20, /[MO]/.test(ch) ? 23 : 20, 14, /m/i.test(ch) ? 'is-p0' : 'is-bone') + (/[MO]/.test(ch) ? _gtDisc(20, 18, 14, /m/i.test(ch) ? 'is-p0' : 'is-bone') + '<path class="gtt-crown" d="M13.500 22l-1.500-8 4.500 3.500L20 12l3.500 5.500L28 14l-1.500 8z"/>' : '') }),
  reversi: (T, s, me, on) => _gtBoard(T, s, 0, on, { name: (ch) => (ch === '0' ? 'dark' : 'light'), piece: (ch) => `<circle class="gtt-disc ${ch === '0' ? 'is-ink' : 'is-bone'}" cx="20" cy="20" r="15"/>` }),
  four(T, s, me, on) {
    const L = on ? GT_GAME.get('four').legal(s) : []; let out = '<rect class="gtt-rack" x="0" y="0" width="294" height="254" rx="12"/>';
    for (let c = 0; c < 7; c++) { let col = ''; for (let r = 0; r < 6; r++) { const i = r * 7 + c, ch = s.b[i]; col += `<circle class="gtt-hole" cx="${c * 41 + 24}" cy="${r * 41 + 25}" r="16.500"/>${ch !== '.' ? `<g class="${s.last.length === 1 && s.last[0] === i ? 'gtt-drop' : ''}" style="--r:${r + 1}">${_gtDisc(c * 41 + 24, r * 41 + 25, 16.5, ch === '0' ? 'is-p0' : 'is-p2')}</g>` : ''}${ch !== '.' && s.last.includes(i) ? `<circle class="gtt-ring is-thin" cx="${c * 41 + 24}" cy="${r * 41 + 25}" r="16.500"/>` : ''}`; } out += L.includes(String(c)) ? _gtHit(`data-m="${c}"`, `Column ${c + 1}`, `<rect class="gtt-col" x="${c * 41 + 4}" y="4" width="40" height="246" rx="8"/>${col}`) : col; }
    return _gtS(294, 254, out, 'Four in a row');
  },
  five(T, s, me, on) {
    let out = '<rect class="gtt-wood" width="286" height="286" rx="8"/>'; for (let i = 0; i < 11; i++) out += `<path class="gtt-line" d="M13 ${13 + i * 26}h260M${13 + i * 26} 13v260"/>`;
    for (let i = 0; i < 121; i++) { const x = 13 + i % 11 * 26, y = 13 + Math.floor(i / 11) * 26, ch = s.b[i]; if (ch !== '.') out += `<g class="${s.last.length === 1 && s.last[0] === i ? 'gtt-in' : ''}"><circle class="gtt-disc ${ch === '0' ? 'is-ink' : 'is-bone'}" cx="${x}" cy="${y}" r="11"/>${s.last.includes(i) ? `<circle class="gtt-spot" cx="${x}" cy="${y}" r="3.500"/>` : ''}</g>`; else if (on) out += _gtHit(`data-m="${i}"`, `Row ${Math.floor(i / 11) + 1}, column ${i % 11 + 1}`, `<circle class="gtt-ghost" cx="${x}" cy="${y}" r="11"/>`); }
    return _gtS(286, 286, out, 'Five in a row');
  },
  morris(T, s, me, on) {
    const G = GT_GAME.get('morris'), L = on ? G.legal(s) : [], P = GT_MORRIS_AT.map(([x, y]) => [22 + x * 41, 22 + y * 41]); let out = '<rect class="gtt-wood" width="290" height="290" rx="8"/>'; for (const r of [0, 1, 2]) out += `<rect class="gtt-line" fill="none" x="${22 + r * 41}" y="${22 + r * 41}" width="${246 - r * 82}" height="${246 - r * 82}"/>`; out += '<path class="gtt-line" d="M145 22v82M145 186v82M22 145h82M186 145h82"/>';
    const press = new Map(), froms = new Set(); for (const m of L) { if (m[0] === 'x') press.set(Number(m.slice(1)), `data-m="${m}"`); else if (m.includes('-')) { const [a, b] = m.split('-').map(Number); froms.add(a); if (a === _gtu.sel) press.set(b, `data-c="${b}"`); } else press.set(Number(m), `data-m="${m}"`); } for (const a of froms) if (!press.has(a)) press.set(a, `data-c="${a}"`);
    let men = '', top = '', marks = ''; const last = s.last || [], end = last.length ? last[last.length - 1] : -1, taking = L.length && L[0][0] === 'x';
    P.forEach(([x, y], i) => {
      const ch = s.b[i], body = `<circle class="gtt-peg" cx="${x}" cy="${y}" r="4.500"/><circle class="gtt-ghost" cx="${x}" cy="${y}" r="17"/>`; out += press.has(i) ? _gtHit(press.get(i), `Point ${i + 1}${ch === '.' ? '' : ch === '0' ? ', oak' : ', bone'}${taking && press.has(i) ? ', take it' : ''}`, body, froms.has(i) ? 'can-move' : '') : body;
      if (ch !== '.') { const step = i === end && last.length > 1, was = step ? P[last[0]] : null, pc = _gtPc(i, x - 20, y - 20, _gtDisc(20, 20, 14, ch === '0' ? 'is-ink' : 'is-bone'), step && !_gtDropped(T, i) ? [was[0] - x, was[1] - y] : null, i === end && !step); if (i === end) top = pc; else men += pc; }
      if (i === _gtu.sel && froms.has(i)) marks += `<circle class="gtt-ring" cx="${x}" cy="${y}" r="17"/>`; if (press.has(i) && taking) marks += `<path class="gtt-x" d="M${x - 6} ${y - 6}l12 12m0-12l-12 12"/>`; if (press.has(i) && _gtu.sel >= 0 && ch === '.') marks += `<circle class="gtt-dot" cx="${x}" cy="${y}" r="6"/>`;
    });
    return _gtS(290, 290, `${out}<g class="gtt-men">${men}${top}${marks}</g>`, 'Nine men’s morris', 'is-drag') + (s.h[0] + s.h[1] ? `<p class="gtt-note">Still to put down: oak ${s.h[0]}, bone ${s.h[1]}</p>` : '');
  },
  mancala(T, s, me, on) {
    const you = me === 1 ? 1 : 0, L = on ? GT_GAME.get('mancala').legal(s) : [], far = 1 - you; let out = '<rect class="gtt-wood" width="330" height="150" rx="34"/>';
    const beans = (n, x, y, tall) => { let q = ''; for (let i = 0; i < Math.min(n, 16); i++) { const a = i * 2.4, r = Math.sqrt(i) * (tall ? 2.9 : 4.1); q += `<ellipse class="gtt-bean ${GT_SIDE_CLS[i % 4]}" cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r * (tall ? 2.5 : 1)).toFixed(1)}" rx="3.600" ry="2.700"/>`; } return q; };
    const cup = (i, x, y, up) => { const n = s.c[i], mv = String(i % 7), can = L.includes(mv) && Math.floor(i / 7) === you, body = `<circle class="gtt-cup${s.last && s.last.includes(i) ? ' is-last' : ''}" cx="${x}" cy="${y}" r="17"/>${beans(n, x, y)}<text class="gtt-num" x="${x}" y="${up ? y - 21 : y + 29}">${n}</text>`; out += can ? _gtHit(`data-m="${mv}"`, `Cup ${i % 7 + 1}, ${n} beans`, body, 'can-move') : body; };
    for (let i = 0; i < 6; i++) { cup(you * 7 + i, 66 + i * 39.6, 102); cup(far * 7 + i, 66 + (5 - i) * 39.6, 48, 1); }
    for (const [p, x] of [[you, 303], [far, 27]]) out += `<rect class="gtt-cup" x="${x - 15}" y="38" width="30" height="74" rx="15"/>${beans(s.c[p * 7 + 6], x, 72, 1)}<text class="gtt-num is-big" x="${x}" y="131">${s.c[p * 7 + 6]}</text>`;
    return _gtS(330, 150, out, 'Mancala board') + '<p class="gtt-note">Your cups are the near ones, and your store is on the right.</p>';
  },
  dots(T, s, me, on) {
    const n = _GTB, u = 62, o = 18; let out = `<rect class="gtt-paper" width="${n * u + 36}" height="${n * u + 36}" rx="8"/>`; s.x.split('').forEach((w, i) => { if (w !== '.') out += `<rect class="gtt-box ${GT_SIDE_CLS[w]}" x="${o + i % n * u + 5}" y="${o + Math.floor(i / n) * u + 5}" width="${u - 10}" height="${u - 10}" rx="6"/><text class="gtt-init" x="${o + (i % n + .5) * u}" y="${o + (Math.floor(i / n) + .5) * u + 7}">${esc((gtName(T.seats[T.order[w]]) || '?')[0])}</text>`; });
    s.e.split('').forEach((v, e) => { const h = e < _GTB_H, r = h ? Math.floor(e / n) : Math.floor((e - _GTB_H) / (n + 1)), c = h ? e % n : (e - _GTB_H) % (n + 1), x = o + c * u, y = o + r * u, d = h ? `M${x + 7} ${y}h${u - 14}` : `M${x} ${y + 7}v${u - 14}`; if (v === '1') out += `<path class="gtt-edge${s.last.includes(e) ? ' is-last' : ''}" d="${d}"/>`; else if (on) out += _gtHit(`data-m="${e}"`, `${h ? 'Across' : 'Down'}, row ${r + 1}, ${c + 1}`, `<path class="gtt-edge-hit" d="${d}"/><path class="gtt-edge is-ghost" d="${d}"/>`); });
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) out += `<circle class="gtt-peg" cx="${o + c * u}" cy="${o + r * u}" r="4.500"/>`; return _gtS(n * u + 36, n * u + 36, out, 'Dots and boxes');
  },
  blackjack(T, s, me, on) {
    const L = on ? GT_GAME.get('blackjack').legal(s) : [], h = me >= 0 ? s.h[me] || [] : [], v = h.length ? gtBjSum(h) : null, dv = s.d.length && !s.d.includes(-1) ? gtBjSum(s.d).v : 0;
    let out = `<div class="gtt-felt">${_gtOthers(T, me, p => { const q = s.h[p] || []; return { html: q.length ? _gtHand(q.map(c => _gtCard(c)), 'is-little') : _gtBack(0), note: `${q.length ? `<b>${gtBjSum(q).v}</b>` : ''}${s.bet[p] ? ' ' + _gtAcorns(s.bet[p]) : ''}`, off: s.out && s.out[p] }; })}`;
    out += `<div class="gtt-middle"><div class="gtt-lab">The dealer${dv ? ` <b>${dv}</b>` : ''}</div>${s.d.length ? _gtHand(s.d.map(c => _gtCard(c))) : '<div class="gtt-hand is-empty">waiting for the bets</div>'}</div>`; if (me >= 0) out += `<div class="gtt-own"><div class="gtt-lab">You${v ? ` <b>${v.v}${v.soft && v.v < 21 ? ' soft' : ''}</b>` : ''}${s.bet[me] ? ' bet ' + _gtAcorns(s.bet[me]) : ''}</div>${h.length ? _gtHand(h.map((c, i) => _gtCard(c, { fresh: i === h.length - 1 }))) : ''}</div>`; out += '</div>';
    if (L.length) out += `<div class="gtt-acts">${s.phase === 'bet' ? '<span>Bet</span>' : ''}${L.map(m => _gtBtn(m, m[0] === 'b' ? m.slice(1) : { hit: 'Another card', stand: 'Stand', double: 'Double' }[m] || m, m === 'hit')).join('')}</div>`; return out;
  },
  poker(T, s, me, on) {
    const G = GT_GAME.get('poker'), L = on ? G.legal(s) : [], h = me >= 0 ? s.h[me] || [] : [], open = !!(s.end && s.end.show); let best = ''; try { if (h.length === 2 && h[0] >= 0 && s.board.length >= 3) best = GT_HANDS[gtPokerRank(h.concat(s.board))[0]]; } catch (e) { best = ''; }
    const pot = s.put ? s.put.reduce((a, b) => a + b, 0) : 0, need = me >= 0 ? Math.max(...s.bet) - s.bet[me] : 0; let out = `<div class="gtt-felt">${_gtOthers(T, me, p => ({ html: _gtHand((s.h[p] || []).map(c => _gtCard(c)), 'is-little'), note: s.fold[p] ? 'folded' : s.bet[p] ? 'bet ' + _gtAcorns(s.bet[p]) : '', off: s.fold[p], shown: open && !s.fold[p] }))}`;
    out += `<div class="gtt-middle"><div class="gtt-lab">In the middle ${_gtAcorns(pot)}</div>${_gtHand([0, 1, 2, 3, 4].map(i => (s.board[i] == null ? '<span class="gtt-card is-gap"></span>' : _gtCard(s.board[i], { fresh: i === s.board.length - 1 }))))}</div>`; if (me >= 0) out += `<div class="gtt-own"><div class="gtt-lab">Your hand${best ? ` <b>${esc(best)}</b>` : ''}${s.bet[me] ? ' bet ' + _gtAcorns(s.bet[me]) : ''}</div>${_gtHand(h.map(c => _gtCard(c)))}</div>`; out += '</div>';
    if (L.length) { const R = L.filter(m => /^r\d/.test(m)).map(m => Number(m.slice(1))); _gtu.raise = Math.max(0, Math.min(R.length - 1, _gtu.raise)); out += `<div class="gtt-acts">${L.filter(m => !/^r\d/.test(m)).map(m => _gtBtn(m, { fold: 'Fold', check: 'Check', call: `Call ${Math.min(need, s.chips[me])}`, all: 'All of it' }[m] || m, m === 'check' || m === 'call')).join('')}</div>`; if (R.length) out += `<div class="gtt-acts"><button type="button" class="gtt-btn is-step" data-a="less" aria-label="Raise by less">−</button>${_gtBtn('r' + R[_gtu.raise], `Raise by ${R[_gtu.raise] - need}`)}<button type="button" class="gtt-btn is-step" data-a="more" aria-label="Raise by more">+</button></div>`; }
    return out;
  },
  eights(T, s, me, on) {
    const L = on ? GT_GAME.get('eights').legal(s) : [], can = new Map(); for (const m of L) if (/^\d/.test(m)) can.set(parseInt(m, 10), m); const top = s.pile[s.pile.length - 1], h = me >= 0 ? s.h[me].slice().sort((a, b) => gtSuit(a) - gtSuit(b) || gtRank(a) - gtRank(b)) : [], red = s.su === 1 || s.su === 2;
    let out = `<div class="gtt-felt">${_gtOthers(T, me, p => ({ html: _gtBack(s.h[p].length), note: `<b>${s.h[p].length}</b>` }))}<div class="gtt-middle"><div class="gtt-mid"><span class="gtt-card is-back"></span>${_gtCard(top, { fresh: 1 })}<span class="gtt-suit${red ? ' is-red' : ''}" role="img" aria-label="The suit now: ${['spades', 'hearts', 'diamonds', 'clubs'][s.su]}">${GT_SUITS[s.su]}\uFE0E</span></div></div>${me >= 0 ? `<div class="gtt-own"><div class="gtt-lab">Your cards</div><div class="gtt-hand is-many" style="--n:${Math.max(2, h.length)}">${h.map(c => (can.has(c) ? _gtCard(c, { m: gtRank(c) === 6 ? 'eight' + c : String(c) }) : _gtCard(c, { off: on }))).join('')}</div></div>` : ''}</div>`;
    if (_gtu.pick) out += `<div class="gtt-ask"><span>Which suit now?</span>${[0, 1, 2, 3].map(q => `<button type="button" class="gtt-btn is-suit${q === 1 || q === 2 ? ' is-red' : ''}" data-m="${_gtu.pick}s${q}" aria-label="${['Spades', 'Hearts', 'Diamonds', 'Clubs'][q]}">${GT_SUITS[q]}\uFE0E</button>`).join('')}</div>`; else { const A = L.filter(m => m === 'draw' || m === 'pass'); if (A.length) out += `<div class="gtt-acts">${A.map(m => _gtBtn(m, m === 'draw' ? 'Draw a card' : 'Pass', !can.size)).join('')}</div>`; } return out;
  },
  dominoes(T, s, me, on) {
    const L = on ? GT_GAME.get('dominoes').legal(s) : [], h = me >= 0 ? s.h[me] : [], ends = s.line.length ? [s.line[0][0], s.line[s.line.length - 1][1]] : null; let out = `<div class="gtt-felt">${_gtOthers(T, me, p => ({ html: _gtBack(s.h[p].length, 'is-tiles'), note: `<b>${s.h[p].length}</b>` }))}<div class="gtt-middle"><div class="gtt-line-up">${s.line.map((t, i) => _gtTile(t, { w: 44, i })).join('') || '<span class="gtt-hand is-empty">nothing down yet</span>'}</div>${s.left ? `<div class="gtt-lab">${s.left} left to draw</div>` : ''}</div><div class="gtt-own"><div class="gtt-lab">Your tiles</div><div class="gtt-hand is-tiles">`;
    for (const t of h) { const m = L.filter(q => q.slice(0, 2) === t); out += m.length ? `<button type="button" class="gtt-tilebtn${_gtu.pick === t ? ' is-on' : ''}" ${m.length > 1 && ends[0] !== ends[1] ? `data-t="${t}"` : `data-m="${m[0]}"`} aria-label="${t[0]} and ${t[1]}">${_gtTile(t)}</button>` : `<span class="gtt-tilebtn${on ? ' is-off' : ''}">${_gtTile(t)}</span>`; } out += '</div></div></div>';
    if (_gtu.pick && ends) out += `<div class="gtt-ask"><span>Which end?</span>${_gtBtn(_gtu.pick + 'l', `The ${ends[0]} on the left`)}${_gtBtn(_gtu.pick + 'r', `The ${ends[1]} on the right`)}</div>`; const A = L.filter(m => m === 'draw' || m === 'pass'); if (A.length) out += `<div class="gtt-acts">${A.map(m => _gtBtn(m, m === 'draw' ? 'Draw a tile' : 'Knock', 1)).join('')}</div>`; return out;
  },
  liar(T, s, me, on) {
    const L = on ? GT_GAME.get('liar').legal(s) : [], bids = L.filter(m => /x/.test(m)), all = s.k.reduce((a, b) => a + b, 0); let out = `<div class="gtt-felt">${_gtOthers(T, me, p => ({ html: `<span class="gtt-cupped">${Array.from({ length: s.k[p] }, () => _gtDie(0, 22)).join('')}</span>`, note: s.k[p] ? '' : 'out', off: !s.k[p] }))}<div class="gtt-middle">`;
    if (s.shown) out += `<div class="gtt-lab">The cups came up: ${s.shown.n} of them</div><div class="gtt-shows">${T.order.map((q, p) => (s.shown.h[p] && s.shown.h[p].length ? `<div class="gtt-shown"><span>${esc(gtName(T.seats[q]))}</span>${s.shown.h[p].map(f => _gtDie(f, 22)).join('')}</div>` : '')).join('')}</div>`;
    out += `<div class="gtt-lab">${s.bid ? `${esc(gtName(T.seats[T.order[s.by]]))} said` : `${all} dice on the table. Nobody has said anything yet.`}</div>${s.bid ? `<div class="gtt-bid"><b>${s.bid[0]}</b> × ${_gtDie(s.bid[1], 38)}</div>` : ''}</div>${me >= 0 && !s.end ? `<div class="gtt-own"><div class="gtt-lab">Under your cup</div><div class="gtt-hand">${s.h[me].map(f => _gtDie(f)).join('') || 'nothing'}</div></div>` : ''}</div>`;
    if (L.length) { const ok = (q, f) => bids.includes(q + 'x' + f), Q = [...new Set(bids.map(m => Number(m.split('x')[0])))].sort((a, b) => a - b); if (Q.length) { if (!Q.includes(_gtu.q)) _gtu.q = Q[0]; if (!ok(_gtu.q, _gtu.f)) { const f = [2, 3, 4, 5, 6].find(k => ok(_gtu.q, k)); if (f) _gtu.f = f; } out += `<div class="gtt-acts"><button type="button" class="gtt-btn is-step" data-a="qless" aria-label="Fewer">−</button><b class="gtt-q">${_gtu.q}</b><button type="button" class="gtt-btn is-step" data-a="qmore" aria-label="More">+</button><span class="gtt-faces">${[2, 3, 4, 5, 6].map(f => `<button type="button" class="gtt-face" data-f="${f}" aria-pressed="${f === _gtu.f}"${ok(_gtu.q, f) ? '' : ' disabled'} aria-label="${f}s">${_gtDie(f, 28)}</button>`).join('')}</span></div>`; out += `<div class="gtt-acts">${_gtBtn(_gtu.q + 'x' + _gtu.f, `Say ${_gtu.q} × ${_gtu.f}`, 1)}${L.includes('liar') ? _gtBtn('liar', 'Liar!') : ''}</div>`; } else if (L.includes('liar')) out += `<div class="gtt-acts">${_gtBtn('liar', 'Liar!', 1)}</div>`; }
    return out;
  },
};

/* ---------- go: one board for all three sizes ----------
   The crossing is found from where the pointer is, so the whole board is one thing to press (and one stop for the keyboard: the arrows move
   the ghost stone, Enter puts it down). On a touch screen the full board takes two taps: one to see where, one to play. */
const _GTU_GO = 30, _GTU_GOP = 18, _gtIsGo = (T) => /^go\d/.test(T.game);
const _gtGoAt = (i, z) => 'ABCDEFGHJKLMNOPQRST'[i % z] + ' ' + (z - Math.floor(i / z));
GT_DRAW.go9 = GT_DRAW.go13 = GT_DRAW.go19 = function (T, s, me, on) {
  const z = s.z, U = _GTU_GO, P = _GTU_GOP, W = (z - 1) * U + P * 2, last = s.last && s.last.length ? s.last[s.last.length - 1] : -1, e = z > 9 ? 3 : 2, mid = (z - 1) / 2, stars = z > 13 ? [e, mid, z - 1 - e] : [e, z - 1 - e]; let grid = '', out = '', own = '';
  for (let i = 0; i < z; i++) grid += `M${P} ${P + i * U}h${W - P * 2}M${P + i * U} ${P}v${W - P * 2}`; const pts = stars.flatMap(y => stars.map(x => [x, y])); if (z <= 13) pts.push([mid, mid]);
  for (let i = 0; i < z * z; i++) {
    const ch = s.b[i], x = P + i % z * U, y = P + Math.floor(i / z) * U, o = s.own ? s.own[i] : '.', dead = ch !== '.' && o !== '.' && o !== ch;
    if (ch !== '.') out += `<g class="gtt-stone${dead ? ' is-dead' : ''}${i === last ? ' gtt-in' : ''}"><circle class="${ch === 'x' ? 'is-slate' : 'is-shell'}" cx="${x}" cy="${y}" r="14.200"/>${i === last ? `<circle class="gtt-spot" cx="${x}" cy="${y}" r="4.200"/>` : ''}</g>`;
    if (o !== '.' && (ch === '.' || dead)) own += `<rect class="gtt-own-pt ${o === 'x' ? 'is-ink' : 'is-bone'}" x="${x - 5}" y="${y - 5}" width="10" height="10" rx="1.500"/>`;
  }
  return _gtS(W, W, `<defs><radialGradient id="gtt-slate" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#6d7078"/><stop offset=".45" stop-color="#33353b"/><stop offset="1" stop-color="#17181c"/></radialGradient><radialGradient id="gtt-shell" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f3eee2"/><stop offset="1" stop-color="#cfc6b2"/></radialGradient></defs><rect class="gtt-wood" width="${W}" height="${W}" rx="6"/><path class="gtt-line" fill="none" d="${grid}"/>${pts.map(([x, y]) => `<circle class="gtt-peg" cx="${P + x * U}" cy="${P + y * U}" r="3.400"/>`).join('')}<g class="gtt-men">${out}${own}<g class="gtt-goghost" hidden><circle class="${me === 1 ? 'is-shell' : 'is-slate'}" r="14.200"/><circle class="gtt-goring" r="15"/></g></g><rect class="gtt-go${on ? ' is-on' : ''}" data-go="1" width="${W}" height="${W}" tabindex="0" role="application" aria-label="Go board, ${z} by ${z}. The arrow keys move, Enter puts a stone down."/>`, GT_GAME.get(T.game).name);
};
/** Show the ghost stone at a crossing (-1: none). `keys`: the keyboard put it there, so it shows on any point, and says which. */
function _gtGoGhost(i, keys) {
  const T = gtMine(), b = _gtu.box, g = b && b.querySelector('.gtt-goghost'), R = b && b.querySelector('.gtt-go'); if (!T || !g || !R) { _gtu.ghost = -1; return; }
  const s = gtSeen(T), z = s.z, ok = i >= 0 && _gtGoLegal(T, s).has(String(i)); _gtu.ghost = ok || keys ? i : -1; R.classList.toggle('is-ok', ok); if (_gtu.ghost < 0) { g.setAttribute('hidden', ''); return; }
  g.removeAttribute('hidden'); g.classList.toggle('is-no', !ok); g.setAttribute('transform', `translate(${_GTU_GOP + i % z * _GTU_GO} ${_GTU_GOP + Math.floor(i / z) * _GTU_GO})`); if (keys) R.setAttribute('aria-label', `${_gtGoAt(i, z)}, ${{ x: 'black', o: 'white' }[s.b[i]] || 'empty'}${ok ? '' : ', you cannot play there now'}`);
}
/** Where a stone may go now (worked out once for each position: on the full board that is a lot of points). */
function _gtGoLegal(T, s) { const k = T.id + '|' + T.n + '|' + T.ph, G = GT_GAME.get(T.game), at = _gtu.goAt; if (at && at.k === k) return at.L; const L = new Set(T.ph === 'play' && G.turn(s) === gtMyPlayer(T) ? G.legal(s) : []); _gtu.goAt = { k, L }; return L; }
/** The crossing under the pointer. */
function _gtGoPoint(R, e) { const q = R.getBoundingClientRect(), z = gtSeen(gtMine()).z, k = q.width / ((z - 1) * _GTU_GO + _GTU_GOP * 2), f = (v) => Math.max(0, Math.min(z - 1, Math.round((v / k - _GTU_GOP) / _GTU_GO))); return f(e.clientY - q.top) * z + f(e.clientX - q.left); }
function _gtGoPlay(i) {
  const T = gtMine(), s = T && gtSeen(T); if (!s) return; if (_gtGoLegal(T, s).has(String(i))) { _gtu.ghost = -1; gtDo(['mv', T.id, T.n, String(i)]); } else if (i === s.ko && GT_GAME.get(T.game).turn(s) === gtMyPlayer(T)) gardenToast('You cannot take straight back there. Play somewhere else first.');
}
function _gtGoClick(R, e) { const T = gtMine(); if (!T || !T.s) return; const i = _gtGoPoint(R, e); if (_gtu.touch && gtSeen(T).z > 13 && _gtu.ghost !== i) { _gtGoGhost(i); return; } _gtGoPlay(i); }
function _gtGoKey(e) {
  const T = gtMine(), s = T && gtSeen(T), d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!s) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (_gtu.ghost >= 0) _gtGoPlay(_gtu.ghost); return; } if (!d) return; e.preventDefault();
  const z = s.z, at = _gtu.ghost >= 0 ? _gtu.ghost : s.last && s.last.length ? s.last[0] : (z * z - 1) / 2, x = Math.max(0, Math.min(z - 1, at % z + d[0])), y = Math.max(0, Math.min(z - 1, Math.floor(at / z) + d[1])); _gtGoGhost(y * z + x, true);
}
const _gtGoActs = (s, on) => (s.end ? '' : `<div class="gtt-acts gtt-goacts"><button type="button" class="gtt-btn is-pass" data-m="pass"${on ? '' : ' disabled'}>${on && s.ps ? 'Pass, and finish' : 'Pass'}</button><button type="button" class="gtt-btn is-quiet" data-a="resign"${on ? '' : ' disabled'}>Resign</button></div>`);

/* ---------- the small pictures on the games' own tiles ---------- */
const GT_ART = (() => {
  const chk = (a, b) => { let q = ''; for (let i = 0; i < 16; i++) q += `<rect x="${i % 4 * 12}" y="${Math.floor(i / 4) * 12}" width="12" height="12" fill="${(i + Math.floor(i / 4)) % 2 ? b : a}"/>`; return q; }, d = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#3a2a20" stroke-opacity=".35"/>`, cd = (x, y, a, t, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-9" y="-13" width="18" height="26" rx="2.500" fill="#fffaf0" stroke="#c3a574"/><text x="0" y="5.500" text-anchor="middle" font-size="14" fill="${c}">${t}\uFE0E</text></g>`, W = '<rect width="48" height="48" fill="#c69a5e"/>', F = '<rect width="48" height="48" fill="#5d7f56"/>', R = '#b04a34', K = '#3a2a20', B = '#efe4cb', G = '#d8a838';
  const go = W + '<path d="M0 8h48M0 19h48M0 30h48M0 41h48M8 0v48M19 0v48M30 0v48M41 0v48" stroke="#3a2a20" stroke-opacity=".6"/>' + d(19, 19, 5.2, '#2b2c30') + d(30, 19, 5.2, '#f8f4ea') + d(30, 30, 5.2, '#2b2c30') + d(19, 30, 5.2, '#f8f4ea') + d(41, 30, 5.2, '#2b2c30') + d(19, 41, 5.2, '#f8f4ea') + d(8, 19, 5.2, '#2b2c30');
  return { go9: go, go13: go, go19: go, chess4: chk('#f1e8d2', '#c4ae88') + [[0, 14, 24], [1, 26, 13], [2, 14, 2], [3, 2, 13]].map(([p, x, y]) => `<g transform="translate(${x} ${y}) scale(.5)">${_gtManIn('k', GT_SIDE_CLS[p])}</g>`).join(''), chess: chk('#ead9b4', '#a97c55') + '<g transform="translate(4 3) scale(1)">' + _gtMan('N') + '</g>', draughts: chk('#ead9b4', '#8a5038') + d(18, 18, 7, B) + d(30, 30, 7, K) + d(30, 6, 5, K) + d(6, 42, 5, B), reversi: F + d(17, 17, 7.5, K) + d(31, 17, 7.5, B) + d(17, 31, 7.5, B) + d(31, 31, 7.5, K), four: '<rect width="48" height="48" fill="#4f7390"/>' + [[12, 36, R], [24, 36, G], [36, 36, R], [12, 24, G], [24, 24, R], [36, 24, '#dfe6e6'], [12, 12, '#dfe6e6'], [24, 12, '#dfe6e6'], [36, 12, '#dfe6e6']].map(q => d(q[0], q[1], 5, q[2])).join(''),
    five: W + '<path d="M0 12h48M0 24h48M0 36h48M12 0v48M24 0v48M36 0v48" stroke="#3a2a20" stroke-opacity=".5"/>' + d(12, 36, 5, K) + d(24, 24, 5, K) + d(36, 12, 5, K) + d(24, 36, 5, B) + d(12, 24, 5, B), morris: W + '<path d="M7 7h34v34H7zM15 15h18v18H15zM24 7v8M24 33v8M7 24h8M33 24h8" fill="none" stroke="#3a2a20" stroke-width="1.500"/>' + d(24, 7, 4.5, B) + d(7, 24, 4.5, K) + d(33, 33, 4.5, B) + d(24, 33, 4.5, K), mancala: '<rect width="48" height="48" fill="#f1e4c6"/><rect x="2" y="12" width="44" height="24" rx="10" fill="#8c5b36"/>' + [10, 19.5, 29, 38].map((x, i) => `<circle cx="${x}" cy="19" r="4" fill="#5c3a22"/><circle cx="${x}" cy="29" r="4" fill="#5c3a22"/>` + d(x, 29, 1.6, [R, G, B, R][i]) + d(x + 1, 19, 1.6, [G, B, R, G][i])).join(''), dots: '<rect width="48" height="48" fill="#fffaf0"/><rect x="10" y="10" width="14" height="14" fill="#b04a34" opacity=".55"/><path d="M10 10h14v14H10zM24 24h14M38 10v14" fill="none" stroke="#7a5534" stroke-width="2.500"/>' + [10, 24, 38].map(x => [10, 24, 38].map(y => d(x, y, 2, K)).join('')).join(''),
    blackjack: F + cd(18, 25, -10, 'A', K) + cd(30, 24, 10, 'K', R), poker: F + cd(13, 27, -18, '♠', K) + cd(24, 24, 0, '♥', R) + cd(35, 27, 18, '♣', K), eights: F + cd(19, 26, -8, '8', R) + cd(31, 23, 12, '8', K), dominoes: '<rect width="48" height="48" fill="#6b4630"/><g fill="#efe4cb"><rect x="5" y="13" width="18" height="22" rx="3" /><rect x="25" y="13" width="18" height="22" rx="3"/></g>' + [[10, 19], [18, 29], [14, 24], [30, 19], [38, 19], [30, 29], [38, 29]].map(q => d(q[0], q[1], 1.8, K)).join(''), liar: W + '<g transform="translate(6 20) rotate(-8)"><rect width="18" height="18" rx="4" fill="#efe4cb"/><circle cx="5" cy="5" r="1.900"/><circle cx="13" cy="13" r="1.900"/><circle cx="9" cy="9" r="1.900"/></g><path d="M27 14h14l3 24H24z" fill="#7d4a34"/><path d="M24 38h20" stroke="#5a3428" stroke-width="3" stroke-linecap="round"/>' };
})();
const _gtArt = (id) => `<svg class="gtt-art" viewBox="0 0 48 48" aria-hidden="true">${GT_ART[id] || ''}</svg>`;

/* ---------- who is here ---------- */
const _gtHeads = new Map(), _gtPics = new Map();   // (a villager's picture is drawn once)
function _gtPic(id) { let a = _gtPics.get(id); if (a == null) { a = p3Art(id); if (!a && typeof usPortrait === 'function') { try { a = usPortrait(id) || ''; } catch (e) { a = ''; } } _gtPics.set(id, a); } return a; }
/** The pictures are whole people of every shape, feet at 0: found once, on the page, where the head is, and the round frame goes there. */
function _gtFrame(box) { for (const v of box.querySelectorAll('svg[data-pic]')) { const id = v.dataset.pic; if (!_gtHeads.has(id)) { let b = null; try { b = v.getBBox(); } catch (e) { b = null; } if (!b || !b.height) continue; const s = b.height * .56; _gtHeads.set(id, `${((({ pip: 9, perpetua: 17 })[id] || 4) - s / 2).toFixed(1)} ${(b.y - s * .04).toFixed(1)} ${s.toFixed(1)} ${s.toFixed(1)}`); } v.setAttribute('viewBox', _gtHeads.get(id)); } }
function _gtFace(q) { if (q && q.n) { const a = _gtPic(q.n); if (a) return `<span class="gtt-face-pic"><svg data-pic="${esc(q.n)}" viewBox="${_gtHeads.get(q.n) || '-20 -60 40 40'}" aria-hidden="true">${a}</svg></span>`; } return `<span class="gtt-face-pic is-let is-w${q ? q.w % 5 : 0}">${esc((gtName(q) || '?')[0])}</span>`; }
/** Friends in the garden who are not at this table: [{w, name}]. */
function _gtFriends(T) { if (typeof _gll === 'undefined' || !_gll.actors || !(gtHosting() || gtGuest())) return []; const out = [], me = gtMySlot(); for (const [w, A] of _gll.actors) if (w !== me && A && !A.me && !T.seats.some(q => q && q.w === w)) out.push({ w, name: gtName({ w }) }); return out; }
function _gtCallList(T) {
  const F = _gtFriends(T), V = gtGuest() ? [...VALE_FOLK_ROW.values()].filter(r => !T.seats.some(q => q && q.n === r.id)).map(r => ({ id: r.id, name: r.name, out: 1, d: -1 })) : gardenTableFolk(T), st = _gtStake(T), purse = (id) => (!gtGuest() && typeof _gtPurse === 'function' ? _gtPurse(id) : typeof gtPurse === 'function' ? gtPurse(id) : null);
  return `<div class="gtt-call"><div class="gtt-lab">${F.length ? 'Ask a friend' : 'Call somebody over'}</div>${F.length ? `<div class="gtt-people">${F.map(f => `<button type="button" class="gtt-person" data-ask="${f.w}">${_gtFace({ w: f.w })}<span class="gtt-person-t"><b>${esc(f.name)}</b><small>here in the garden</small></span></button>`).join('')}</div><div class="gtt-lab">Or call one of the village over</div>` : ''}<div class="gtt-people">${V.map(v => { const w = typeof gtSkillWord === 'function' ? String(gtSkillWord(v.id, T.game) || '') : '', c = st && st.can ? purse(v.id) : null; return `<button type="button" class="gtt-person" data-npc="${esc(v.id)}">${_gtFace({ n: v.id })}<span class="gtt-person-t"><b>${esc(v.name)}</b><small data-tip="${esc(w)}">${GT_GAME.has(gtBest(v.id)) ? 'Best at ' + esc(_gtLow(gtBest(v.id))) : ''}</small></span><span class="gtt-person-n">${_gtSkillHtml(v.id, T.game)}${c != null ? `<small>${_gtCoin()}${_gtCoins2(c)}</small>` : ''}</span></button>`; }).join('') || '<p class="gtt-note">Nobody is free just now.</p>'}</div><button type="button" class="gtt-btn" data-a="nocall">Never mind</button></div>`;
}
/* ---------- what you play for ---------- */
const _gtStake = (T) => { if (typeof gtStakes !== 'function') return null; try { return gtStakes(T); } catch (e) { return null; } };
/** The coins you have put into the game being played (0: none). */
const _gtMine = (T) => { const p = gtMyPlayer(T); return T.ph === 'play' && p >= 0 && Array.isArray(T.hold) ? Number(T.hold[p]) || 0 : 0; };
const _gtAgree = (T, st) => (st && st.bet && !st.mine && !st.ready ?   /* (nobody else to wait for: the start button says the coins, and pressing it is the yes) */ `<button type="button" class="gtt-btn is-main" data-ok="${st.bet}">Agree to ${_gtCoins2(st.bet)} each</button>` : '');
const _gtWorth = (T, st) => (T.game === 'poker' && st && st.bet ? `<p class="gtt-note">100 acorns are worth ${_gtCoins2(st.bet)} here.</p>` : '');
function _gtStakeRow(T, st) {
  if (!st || !st.can) return '';
  return `<div class="gtt-stake"><span class="gtt-stake-l" id="gtt-stake-l">Play for</span><div class="gtt-seg" role="group" aria-labelledby="gtt-stake-l">${(st.options || []).map(o => `<button type="button" data-bet="${o.n}" aria-pressed="${o.n === st.bet}"${o.ok ? '' : ` aria-disabled="true" data-why="${esc(o.why || '')}" data-tip="${esc(o.why || '')}"`} aria-label="${o.n ? _gtCoins2(o.n) + ' each' : 'Fun, no coins'}${o.ok ? '' : ': ' + esc(o.why || '')}">${o.n ? _gtCoin() + o.n : 'Fun'}</button>`).join('')}</div>${st.bet ? `<span class="gtt-pot">The pot: ${_gtCoin()}<b>${st.pot}</b></span>` : `<small>You have ${_gtCoins2(st.coins)}</small>`}${_gtAgree(T, st)}${st.bet && st.mine && !st.ready ? `<small>${esc(st.why)}</small>` : ''}${_gtWorth(T, st)}</div>`;
}
function _gtSeatRow(T, s, turn, st) {
  const G = GT_GAME.get(T.game), n = T.seats.length, me = gtMySeat(T), order = T.ph === 'lobby' ? T.seats.map((_, i) => i).filter(i => T.seats[i] || i < n) : T.order.slice(), dots = _GTU_DOTS[T.game];
  return `<div class="gtt-seats is-n${order.length}">${order.map((i, p) => {
    const q = T.seats[i], pl = T.ph === 'lobby' ? -1 : p; if (!q) { return T.ph === 'lobby' ? `<button type="button" class="gtt-seat is-free${_gtu.call === i ? ' is-on' : ''}" data-call="${i}" aria-expanded="${_gtu.call === i}" aria-label="Invite somebody to this stool"><span class="gtt-face-pic is-plus">+</span><span class="gtt-who">Invite</span></button>` : ''; }
    let sub = ''; const out = s && T.game === 'chess4' && s.out && s.out[pl], side = G.sides ? esc(G.sides[pl] || '') : '';
    if (T.ph === 'lobby') sub = q.n && !q.here ? 'on the way' : ''; else if (T.away[i]) sub = 'back in a bit'; else if (s) sub = G.chips ? _gtAcorns(s.chips[pl]) : T.game === 'mancala' ? `${s.c[pl * 7 + 6]} beans home` : T.game === 'liar' ? `${s.k[pl]} dice` : T.game === 'chess4' ? out ? 'out' : side : _gtIsGo(T) ? `${side || ['Black', 'White'][pl]}, took ${(s.cap || [0, 0])[pl]}` : s.h && Array.isArray(s.h[pl]) ? `${s.h[pl].length} ${T.game === 'dominoes' ? 'tiles' : 'cards'}` : T.game === 'dots' ? `${s.x.split(String(pl)).length - 1} boxes` : T.game === 'reversi' ? `${side} ${s.b.split(String(pl)).length - 1}` : side; if (s && T.game === 'poker' && s.fold[pl]) sub = 'folded';
    const w = T.wins[q.n || 'w' + q.w], yes = T.ph !== 'play' && st && st.bet && st.agreed && st.agreed[i];
    return `<div class="gtt-seat${turn === pl && pl >= 0 ? ' is-turn' : ''}${i === me ? ' is-me' : ''}${out ? ' is-out' : ''}${q.n && !q.here ? ' is-coming' : ''}"${turn === pl && pl >= 0 ? ' aria-current="true"' : ''}>${_gtFace(q)}<span class="gtt-who">${s && dots && dots[pl] ? `<svg class="gtt-side-dot" viewBox="0 0 14 14" aria-hidden="true"><circle class="gtt-disc ${out ? 'is-gone' : dots[pl]}" cx="7" cy="7" r="6"/></svg>` : ''}<span class="gtt-nm">${esc(gtName(q))}</span>${w ? ` <small class="gtt-wins" role="img" aria-label="${w} won here" data-tip="Games won here">${w}</small>` : ''}${yes ? ' <svg class="gtt-tick" viewBox="0 0 16 16" role="img" aria-label="Agreed"><circle cx="8" cy="8" r="7.500"/><path d="M4.500 8.300l2.400 2.400 4.600-5"/></svg>' : ''}</span><small class="gtt-sub">${sub}</small>${q.n ? _gtSkillHtml(q.n, T.game) : ''}${T.ph !== 'play' && q.n ? `<button type="button" class="gtt-x-btn" data-send="${i}" aria-label="Say goodbye to ${esc(gtName(q))}">×</button>` : ''}</div>`;
  }).join('')}</div>`;
}
function _gtLobby(T, st) {
  const G = GT_GAME.get(T.game), w = Number(gpGet('tg.' + G.id + '.w', 0)) || 0;
  return `<div class="gtt-games" role="group" aria-label="Games">${GT_GAMES.filter(g => g.min <= T.seats.length).map(g => `<button type="button" class="gtt-game" data-g="${g.id}"${g.id === T.game ? ' aria-current="true"' : ''}>${_gtArt(g.id)}<span>${esc(g.name)}</span></button>`).join('')}</div>
    <div class="gtt-about"><b>${esc(G.name)}</b> <small>${G.min === G.max ? `${G.min} players` : `${G.min} to ${Math.min(G.max, T.seats.length)} players`}${w ? `, you have won ${w}` : ''}</small><p>${esc(G.how)}</p>${G.id === 'chess' ? '<small>The village plays chess with Stockfish.</small>' : ''}</div>
    ${_gtSeatRow(T, null, -1, st)}${_gtu.call >= 0 && !T.seats[_gtu.call] ? _gtCallList(T) : _gtStakeRow(T, st)}`;
}
function _gtStart(T, st) {
  const G = GT_GAME.get(T.game), need = G.min - T.seats.filter(q => q && !(q.n && !q.here)).length, why = need > 0 ? T.seats.some(q => q && q.n && !q.here) ? 'Somebody is on the way over.' : need === 1 ? 'You need one more person' : `You need ${need} more people` : st && st.bet ? st.ready ? '' : !st.mine ? `Agree to the ${_gtCoins2(st.bet)} first` : !st.ready ? st.why || 'Waiting for everybody to agree' : '' : '';
  return `<div class="gtt-foot is-start"><button type="button" class="gtt-btn is-main is-wide" data-a="go"${why ? ' disabled' : ''}>${esc(why) || (st && st.bet ? `Start, for ${_gtCoins2(st.bet)} each` : 'Start')}</button></div>`;
}
/** A game being played, or just over, in its parts: the board, and what goes beside it. */
function _gtGameParts(T, st) {
  const G = GT_GAME.get(T.game), s = gtSeen(T), me = gtMyPlayer(T), turn = T.ph === 'play' ? G.turn(s) : -1, away = Object.keys(T.away).length > 0, on = turn === me && me >= 0, r = T.ph === 'over' ? G.result(s) : null; let head;
  if (r) {
    const W = r.win.map(p => gtName(T.seats[T.order[p]])).sort((a, b) => (b === 'You') - (a === 'You')), c = T.hold && Number.isFinite(T.won) ? T.won : null;
    head = `<div class="gtt-over"><b>${!W.length ? 'Nobody wins' : W.length === 1 ? W[0] === 'You' ? 'You win' : esc(W[0]) + ' wins' : esc(W.slice(0, -1).join(', ') + ' and ' + W[W.length - 1]) + ' win'}</b> <span>${esc(gtWords(T, r.why))}</span>${c != null ? `<strong class="gtt-won${c < 0 ? ' is-less' : ''}">${_gtCoin()}${c ? `${c > 0 ? '+' : '−'}${_gtCoins2(Math.abs(c))}` : 'Your coins came back'}</strong>` : ''}${T.xp && r.win.includes(me) ? ` <small>+${T.xp} XP</small>` : ''}</div>`;
  } else head = `<div class="gtt-turn${on ? ' is-you' : ''}" role="status">${on ? 'Your go' : away ? 'Waiting for somebody to come back' : turn >= 0 ? `${esc(gtName(T.seats[T.order[turn]]))} is thinking` : ''}</div>`;
  const pot = T.hold && st && st.pot ? `<div class="gtt-stake is-in"><span class="gtt-pot">The pot: ${_gtCoin()}<b>${st.pot}</b></span>${_gtWorth(T, st)}</div>` : '', wait = r && st && st.bet && !st.ready && st.mine ? st.why : '';
  return { seats: _gtSeatRow(T, s, turn, st), head, pot, acts: _gtIsGo(T) ? _gtGoActs(s, on) : '', board: `<div class="gtt-board is-${T.game}${G.kind === 'board' ? '' : ' is-felt'}">${GT_DRAW[T.game] ? GT_DRAW[T.game](T, s, me, on) : ''}</div>`,
    foot: r ? `<div class="gtt-foot">${_gtAgree(T, st) || `<button type="button" class="gtt-btn is-main" data-a="go"${wait ? ' disabled' : ''}>${esc(wait) || (st && st.bet ? `Again, for ${_gtCoins2(st.bet)}` : 'Play again')}</button>`}<button type="button" class="gtt-btn" data-a="other">Another game</button></div>` : '' };
}
/** The way out, and the second press when coins are on the table. */
function _gtWayOut(T) {
  const n = _gtMine(T), re = _gtu.sure === 'resign'; if (_gtu.sure && (n || re)) return `<div class="gtt-sure" role="alert"><p>${re ? `Give this game up?${n ? ` You lose your ${_gtCoins2(n)}.` : ''}` : _gtu.sure === 'off' ? `If you stop now you lose your ${_gtCoins2(n)}.` : `You can come back for a while. If you do not, you lose your ${_gtCoins2(n)}.`}</p><div class="gtt-foot"><button type="button" class="gtt-btn is-lose" data-a="${_gtu.sure}">${re ? 'Resign' : _gtu.sure === 'off' ? 'Stop and lose them' : 'Get up'}</button><button type="button" class="gtt-btn" data-a="stay">Keep playing</button></div></div>`;
  return `<footer class="gtt-ft">${T.ph === 'play' && (gtMyPlayer(T) >= 0 || T.order.every(i => T.seats[i] && T.seats[i].n)) ? '<button type="button" data-a="off">Stop this game</button>' : T.k === 'port' && !T.seats.some(q => q && q.w != null && q.w !== gtMySlot()) ? '<button type="button" data-a="pack">Pack the table up</button>' : ''}<button type="button" data-a="up">Get up</button></footer>`;
}
/* ---------- the panel itself ---------- */
function _gtuDrop(k) { if (_gtu[k]) { _gtu[k].remove(); _gtu[k] = null; } if (k !== 'box') return; _gtu.html = ''; _gtu.drag = null; _gtu.late = false; _gtu.sure = ''; if (_gtu.ro) { _gtu.ro.disconnect(); _gtu.ro = null; } _gtuDrop('dim'); }
function _gtPill(text, run) { if (!_gtu.pill || !_gtu.pill.isConnected) { _gtu.pill = gpEl('button', 'gtt-pill'); _gtu.pill.type = 'button'; _gtu.pill.addEventListener('pointerdown', e => e.stopPropagation()); (_gw.box || document.body).appendChild(_gtu.pill); } if (_gtu.pill.textContent !== text) _gtu.pill.textContent = text; _gtu.pill.onclick = (e) => { e.stopPropagation(); run(); }; }
/** How big the garden is on this screen: whether there is room for two columns, and the height for the sizes in the stylesheet. */
function _gtSize() { const at = _gw.box || document.body, w = at.clientWidth, h = at.clientHeight, was = _gtu.size; if (!w || !_gtu.box) return false; _gtu.narrow = w < 760 && !(w >= 620 && w > h * 1.25); _gtu.size = (_gtu.narrow ? ' is-narrow' : '') + (h < 660 ? ' is-short' : ''); _gtu.box.style.setProperty('--gtt-h', h + 'px'); return was !== _gtu.size; }   // (a low, wide window keeps its two columns: the board would be tiny otherwise)
function _gtBuild() {
  const b = _gtu.box = gpEl('section', 'gtt'); _gtu.html = ''; b.tabIndex = -1; b.setAttribute('aria-label', 'Games table');
  for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel', 'dblclick', 'touchstart', 'contextmenu']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  b.addEventListener('keydown', (e) => { const h = e.target.closest('.gtt-hit'); if (e.target.closest('.gtt-go') && e.key !== 'Escape') _gtGoKey(e); else if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); _gtPress(h); } else if (e.key === 'Escape') { if (_gtu.drag) _gtDragEnd(); else if (_gtu.sure || _gtu.pick) { _gtu.sure = ''; _gtu.pick = null; gtPaint(); } } e.stopPropagation(); });
  b.addEventListener('click', (e) => { e.stopPropagation(); if (e.detail && performance.now() < _gtu.mute) return; const R = e.target.closest('.gtt-go'); if (R) { if (e.detail) _gtGoClick(R, e); return; } const h = e.target.closest('button, .gtt-hit'); if (h && !h.disabled && !(e.detail && h.matches('.is-drag .can-move'))) _gtPress(h); });   // (a piece is picked up when it is pressed, below)
  _gtMarksOn(b); b.addEventListener('mousedown', (e) => { if (_gtu.drag) e.preventDefault(); }); b.addEventListener('dragstart', (e) => e.preventDefault());
  b.addEventListener('pointerdown', (e) => { _gtu.touch = e.pointerType === 'touch'; if (e.button === 0 && _gtu.marks.length && e.target.closest('.gtt-svg.is-sq')) { _gtu.marks = []; _gtMarksDraw(); } }, true); b.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || !_gtu.box.querySelector('.gtt-go')) return; const R = e.target.closest('.gtt-go'), i = R ? _gtGoPoint(R, e) : -1; if (i !== _gtu.ghost) _gtGoGhost(i); }); b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && _gtu.ghost >= 0) _gtGoGhost(-1); });
  b.addEventListener('pointerdown', _gtDragDown); b.addEventListener('pointermove', _gtDragMove); b.addEventListener('pointerup', _gtDragUp); for (const ev of ['pointercancel', 'lostpointercapture']) b.addEventListener(ev, (e) => { if (_gtu.drag && _gtu.drag.id === e.pointerId) _gtDragEnd(); });
  const at = _gw.box || document.body; at.appendChild(b); _gtSize(); if (typeof ResizeObserver === 'function') { _gtu.ro = new ResizeObserver(() => { if (_gtSize()) gtPaint(); }); _gtu.ro.observe(at); }
}
function gtPaint() {
  const T = _gw.on ? gtMine() : null, D = _gtu.drag;
  if (D) { if (T && T.id === D.table && T.n === D.n && T.ph === 'play' && !_gt.minimised && _gtu.box && _gtu.box.isConnected) { _gtu.late = true; return; } _gtu.drag = null; _gtu.html = ''; }   // (a piece in your hand: the panel waits for it, unless the game has moved on without you)
  _gtu.late = false;
  if (!T || gtMySeat(T) < 0) {
    _gtuDrop('box'); _gtu.sel = -1; _gtu.pick = null; _gtu.call = -1; const L = _gw.on ? [..._gt.T.values()].find(q => { const i = gtMySeat(q); return i >= 0 && q.away[i]; }) : null; if (L) _gtPill(`Your ${GT_GAME.get(L.game).name.toLowerCase()} is waiting. Sit back down`, () => gtSit(L.id)); else _gtuDrop('pill'); return;
  }
  if (_gt.minimised) { _gtuDrop('box'); const G = GT_GAME.get(T.game); _gtPill(T.ph === 'play' ? `${G.name}${G.turn(gtSeen(T)) === gtMyPlayer(T) ? ': your go' : ''}` : 'Games table', () => { _gt.minimised = false; gtPaint(); }); return; }
  _gtuDrop('pill'); const key = T.id + '|' + T.game + '|' + T.n + '|' + T.ph, G = GT_GAME.get(T.game); if (key !== _gtu.key) { _gtu.key = key; _gtu.ghost = -1; _gtu.sel = T.game === 'draughts' && T.ph === 'play' && T.s && T.s.mid >= 0 && G.turn(T.s) === gtMyPlayer(T) ? T.s.mid : -1; _gtu.pick = null; if (T.ph === 'play') _gtu.call = -1; }
  const sk = T.id + '|' + T.ph + '|' + _gtMine(T); if (sk !== _gtu.sureKey) { _gtu.sureKey = sk; _gtu.sure = ''; }
  if (!_gtu.box || !_gtu.box.isConnected) { _gtuDrop('box'); _gtBuild(); }
  const b = _gtu.box, big = !_gtSmall(), lobby = T.ph === 'lobby', st = _gtStake(T), say = gtWords(T, T.say), talk = T.talk && VALE_FOLK_ROW.get(T.talk[0]);
  if (big && !(_gtu.dim && _gtu.dim.isConnected)) { const d = _gtu.dim = gpEl('div', 'gtt-dim'); for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart']) d.addEventListener(ev, e => e.stopPropagation(), { passive: true }); d.addEventListener('mousedown', e => e.preventDefault()); b.before(d); } else if (!big) _gtuDrop('dim');   // (a click beside the table does nothing: walking off would cost you the game)
  const words = `${talk ? `<p class="gtt-talk"><b>${esc(talk.name)}</b> “${esc(T.talk[1])}”</p>` : ''}${say ? `<p class="gtt-say" aria-live="polite">${esc(say)}</p>` : ''}`, out = _gtWayOut(T), two = big && !_gtu.narrow;
  const head = `<header class="gtt-hd">${_gtArt(T.game)}<h3>${lobby ? 'Games table' : esc(G.name)}</h3><button type="button" data-a="mute" aria-pressed="${gtMuted()}" aria-label="Mute the games" data-tip="${gtMuted() ? 'Turn the game sounds on' : 'Mute the games'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3.5v-11L6 8z${gtMuted() ? 'M13 8l4 4m0-4l-4 4' : 'M13 7.500c1.300 1.400 1.300 3.600 0 5M15.300 5c2.700 2.800 2.700 7.200 0 10'}"/></svg></button><button type="button" data-a="size" aria-label="${big ? 'Make it smaller, to watch the garden' : 'Make it big'}" data-tip="${big ? 'Smaller, to watch the garden' : 'Bigger'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${big ? 'M3 8h5V3M17 12h-5v5M8 8L3 3M12 12l5 5' : 'M12 3h5v5M8 17H3v-5M17 3l-5 5M3 17l5-5'}"/></svg></button><button type="button" data-a="min" aria-label="Fold the panel away" data-tip="Fold away"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14h12"/></svg></button></header>`; let html;
  if (lobby) html = `${head}<div class="gtt-body">${_gtLobby(T, st)}</div>${words}<div class="gtt-end">${_gtStart(T, st)}${out}</div>`;
  else { const P = _gtGameParts(T, st); html = two ? `${head}<div class="gtt-body"><div class="gtt-main">${P.board}</div><aside class="gtt-side">${P.seats}${P.head}${P.pot}${P.acts}${words}<div class="gtt-gap"></div>${P.foot}${out}</aside></div>` : `${head}<div class="gtt-body">${P.seats}${P.head}${P.board}${P.acts}${P.pot}${P.foot}${big ? words : ''}</div>${big ? '' : words}${out}`; }
  const cls = `gtt ${big ? 'is-big' : 'is-dock'} ${lobby ? 'is-lobby' : 'is-play'}${_gtu.size} is-g-${T.game}${G.kind === 'board' ? '' : ' is-cards'}`; if (html === _gtu.html && _gtu.cls === cls) return;
  const f = document.activeElement, inn = b.contains(f), mark = inn ? ['data-go', 'data-c', 'data-m', 'data-g', 'data-a', 'data-call', 'data-bet', 'data-f'].map(a => [a, f.getAttribute(a)]).find(q => q[1] != null) : null, KEEP = ['.gtt-body', '.gtt-side', '.gtt-felt'], tops = KEEP.map(q => { const e = b.querySelector(q); return e ? e.scrollTop : 0; }), fresh = _gtu.shownN !== T.id + T.n; _gtu.shownN = T.id + T.n; _gtu.html = html; _gtu.cls = cls;
  b.className = cls + (fresh ? '' : ' is-still'); b.innerHTML = html; _gtFrame(b); KEEP.forEach((q, i) => { const e = tops[i] && b.querySelector(q); if (e) e.scrollTop = tops[i]; }); const lu = b.querySelector('.gtt-line-up'); if (lu) lu.scrollTop = lu.scrollHeight; if (_gtu.ghost >= 0) _gtGoGhost(_gtu.ghost); _gtMarksDraw();
  if (inn) { const q = mark && b.querySelector(`[${mark[0]}="${CSS.escape(mark[1])}"]:not([disabled])`) || b.querySelector('.gtt-board .gtt-hit, .gtt-board button:not([disabled])') || (lobby ? b.querySelector('.gtt-body button:not([disabled])') : null) || b; q.focus({ preventScroll: true }); }   // (never dropped to the page: the arrow keys would walk you off your stool)
}
/* ---------- arrows and rings: thinking on the board ----------
   Right-press a square and let go for a ring, drag to another for an arrow (a knight's goes round the corner). Shift, Ctrl and Alt are other colours. The same one
   again takes it off, and a left press clears them all. They are yours: nobody else sees them, and they stay while the game goes on. */
const _GTU_INK = Object.freeze({ o: '#e8912d', g: '#4f9a3c', r: '#cf4335', b: '#3f7fc4' });
const _gtInk = (e) => (e.shiftKey ? 'g' : e.ctrlKey || e.metaKey ? 'r' : e.altKey ? 'b' : 'o');
const _gtSvgSq = () => _gtu.box && _gtu.box.querySelector('.gtt-svg.is-sq');
/** Which way round the board lies, and the square under a point: its number, or -1. */
function _gtSqAt(svg, e) {
  const W = svg.viewBox.baseVal.width / 40, m = svg.getScreenCTM(); if (!m) return -1; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), x = Math.floor(p.x / 40), y = Math.floor(p.y / 40), E = W - 1; if (x < 0 || y < 0 || x > E || y > E) return -1;
  const k = Number((/is-t(\d)/.exec(svg.getAttribute('class')) || [0, 0])[1]), [c, r] = k === 1 ? [y, E - x] : k === 2 ? [E - x, E - y] : k === 3 ? [E - y, x] : [x, y], i = r * W + c, T = gtMine(), ch = T && T.s && T.s.b[i]; return ch === '#' ? -1 : i;
}
function _gtSqMid(svg, i) { const W = svg.viewBox.baseVal.width / 40, E = W - 1, r = Math.floor(i / W), c = i % W, k = Number((/is-t(\d)/.exec(svg.getAttribute('class')) || [0, 0])[1]); return (k === 1 ? [E - r, c] : k === 2 ? [E - c, E - r] : k === 3 ? [r, E - c] : [c, r]).map(v => v * 40 + 20); }
function _gtMarkSvg(svg, q) {
  const ink = _GTU_INK[q.c] || _GTU_INK.o, [x, y] = _gtSqMid(svg, q.a); if (q.a === q.b) return `<circle cx="${x}" cy="${y}" r="17.500" fill="none" stroke="${ink}" stroke-width="3.600" opacity=".85"/>`;
  const [X, Y] = _gtSqMid(svg, q.b), dx = X - x, dy = Y - y, ax = Math.abs(dx), ay = Math.abs(dy), man = /is-chess/.test(svg.getAttribute('class')), bend = man && (ax === 40 && ay === 80 || ax === 80 && ay === 40), P = [[x, y]]; if (bend) P.push(ax > ay ? [X, y] : [x, Y]);
  const [fx, fy] = P[P.length - 1], d = Math.hypot(X - fx, Y - fy), ux = (X - fx) / d, uy = (Y - fy) / d, hx = X - ux * 13, hy = Y - uy * 13; P.push([hx, hy]); const [sx, sy] = P[1], s = Math.hypot(sx - x, sy - y) || 1; P[0] = [x + (sx - x) / s * 13, y + (sy - y) / s * 13];   // (it starts at the edge of the piece, and the point ends in the middle of the square)
  const n = (v) => v.toFixed(1); return `<g opacity=".8"><path d="M${P.map(p => p.map(n).join(' ')).join('L')}" fill="none" stroke="${ink}" stroke-width="7.500" stroke-linejoin="miter"/><path d="M${n(X)} ${n(Y)}L${n(hx - uy * 10.5)} ${n(hy + ux * 10.5)}L${n(hx + uy * 10.5)} ${n(hy - ux * 10.5)}z" fill="${ink}"/></g>`;
}
function _gtMarksDraw() {
  const svg = _gtSvgSq(), T = gtMine(); if (!svg || !T) return; const key = T.id + '|' + T.game + '|' + (T.order || []).join(); if (key !== _gtu.marksKey) { _gtu.marksKey = key; _gtu.marks = []; } let g = svg.querySelector('.gtt-marks'); const L = _gtu.mark ? _gtu.marks.concat(_gtu.mark) : _gtu.marks;
  if (!L.length) { if (g) g.remove(); return; } if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'gtt-marks'); g.setAttribute('aria-hidden', 'true'); svg.appendChild(g); } g.innerHTML = L.map(q => _gtMarkSvg(svg, q)).join('');
}
function _gtMarksOn(b) {
  b.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('.gtt-main, .gtt-board')) e.preventDefault(); });
  b.addEventListener('mousedown', (e) => {
    const svg = _gtSvgSq(), on = svg && e.target.closest && e.target.closest('.gtt-svg') === svg; if (e.button !== 2) return; if (_gtu.drag) { _gtDragEnd(); _gtu.broke = true; return; }   // (a right press with a piece in your hand puts it back)
    const i = on ? _gtSqAt(svg, e) : -1; if (i < 0) return; e.preventDefault(); _gtu.mark = { a: i, b: i, c: _gtInk(e) }; _gtMarksDraw();
    const move = (v) => { const q = _gtu.mark, at = _gtSvgSq(); if (!q || !at) return; const j = _gtSqAt(at, v), c = _gtInk(v); if (j >= 0 && j !== q.b || c !== q.c) { if (j >= 0) q.b = j; q.c = c; _gtMarksDraw(); } };
    const up = (v) => { if (v.button !== 2) return; window.removeEventListener('mousemove', move, true); window.removeEventListener('mouseup', up, true); const q = _gtu.mark; _gtu.mark = null; if (!q) return; const at = _gtu.marks.findIndex(m => m.a === q.a && m.b === q.b), was = at >= 0 ? _gtu.marks.splice(at, 1)[0] : null; if (!was || was.c !== q.c) _gtu.marks.push(q); _gtMarksDraw(); };
    window.addEventListener('mousemove', move, true); window.addEventListener('mouseup', up, true);
  });
}
/* ---------- a piece in your hand ----------
   Press one of yours that can move and it is picked up; move and it follows, let go over a square it may go to and that is the move. Let go anywhere
   else and it glides back, still picked up, for the click that says where. */
const _gtPcAt = (i) => _gtu.box && _gtu.box.querySelector(`.gtt-pc[data-at="${i}"]`);
function _gtDragDown(e) {
  if (_gtu.drag || e.button || e.isPrimary === false) return; const h = e.target.closest && e.target.closest('.is-drag [data-c]'), T = h && gtMine(); if (!T || T.ph !== 'play') return;
  const i = Number(h.dataset.c), G = GT_GAME.get(T.game), s = gtSeen(T), L = G.legal(s).filter(m => m.startsWith(i + '-')); if (!L.length) return;   // (a square to go to: the click does it)
  const was = _gtu.sel === i; if (!was) { _gtu.sel = i; _gtu.pick = null; gtPaint(); } const b = _gtu.box, svg = b.querySelector('.gtt-svg'), g = _gtPcAt(i), hit = b.querySelector(`[data-c="${i}"]`); if (!svg || !g) return; if (hit) hit.focus({ preventScroll: true });
  _gtu.drag = { id: e.pointerId, table: T.id, n: T.n, i, L, was, x: e.clientX, y: e.clientY, k: svg.getBoundingClientRect().width / svg.viewBox.baseVal.width || 1, g, mv: g.firstElementChild, on: false, over: null, to: null }; try { b.setPointerCapture(e.pointerId); } catch (err) { /* without it, the panel still hears most of it */ }
}
function _gtDragMove(e) {
  const D = _gtu.drag; if (!D || D.id !== e.pointerId) return; e.stopPropagation(); const dx = e.clientX - D.x, dy = e.clientY - D.y;
  if (!D.on) {
    if (Math.hypot(dx, dy) <= 5) return; D.on = true; _gtu.box.classList.add('is-dragging'); D.g.classList.add('is-held'); D.g.parentNode.appendChild(D.g); D.mv.classList.remove('gtt-slide', 'gtt-in');
    D.to = D.L.map(m => parseInt(m.split('-')[1], 10)).filter((j, at, all) => all.indexOf(j) === at).map(j => { const el = _gtu.box.querySelector(`[data-c="${j}"]`), r = el && el.getBoundingClientRect(); return r && { j, el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2 + 2, h: r.height / 2 + 2 }; }).filter(Boolean);
  }
  D.mv.style.transform = `translate(${(dx / D.k).toFixed(1)}px, ${(dy / D.k).toFixed(1)}px) scale(${e.pointerType === 'touch' ? 1.4 : 1.14})`; let best = null, far = Infinity; for (const q of D.to) { const ax = Math.abs(e.clientX - q.x), ay = Math.abs(e.clientY - q.y); if (ax <= q.w && ay <= q.h && ax + ay < far) { far = ax + ay; best = q; } }
  if (best !== D.over) { if (D.over) D.over.el.classList.remove('is-over'); if (best) best.el.classList.add('is-over'); D.over = best; }
}
function _gtDragUp(e) {
  if (_gtu.broke) { _gtu.broke = false; _gtu.mute = performance.now() + 60; } const D = _gtu.drag; if (!D || D.id !== e.pointerId) return; _gtu.mute = performance.now() + 60; if (D.on && D.over) { _gtDragDrop(D); return; } const T = gtMine();
  if (!D.on && D.was && !(T && T.s && T.s.mid === D.i)) { _gtu.drag = null; _gtu.sel = -1; gtPaint(); return; } _gtDragEnd();   // (pressed again where it was: put down. In the middle of a run of hops it stays in hand)
}
/** Let go over a square it may go to. */
function _gtDragDrop(D) {
  const T = gtMine(), j = D.over.j, L = D.L.filter(m => parseInt(m.split('-')[1], 10) === j); D.over.el.classList.remove('is-over'); _gtu.box.classList.remove('is-dragging'); _gtu.drag = null; if (!T) { gtPaint(); return; }
  if (L.length > 1) { _gtu.pick = D.i + '-' + j; _gtu.html = ''; gtPaint(); return; }
  // it lies where you put it, on this screen, until the table says so too (on a visit that is a moment later)
  const a = D.g.transform.baseVal.consolidate(), r = _gtu.box.querySelector('.gtt-svg').getBoundingClientRect(); if (a) D.mv.style.transform = `translate(${((D.over.x - r.left) / D.k - 20 - a.matrix.e).toFixed(1)}px, ${((D.over.y - r.top) / D.k - 20 - a.matrix.f).toFixed(1)}px)`; D.g.classList.remove('is-held'); const took = _gtPcAt(j); if (took && took !== D.g) took.style.display = 'none'; for (const m of _gtu.box.querySelectorAll('.gtt-dot, .gtt-ring')) m.remove();
  _gtu.drop = { id: T.id, n: T.n, to: j }; const n = T.n, id = T.id; _gtu.sel = -1; gtDo(['mv', id, n, L[0]]); setTimeout(() => { const Q = gtMine(); if (Q && Q.id === id && Q.n === n && !_gtu.drag) { _gtu.html = ''; gtPaint(); } }, 2500);
}
/** Not a move, or the drag was broken off: it glides home and stays picked up. */
function _gtDragEnd() {
  const D = _gtu.drag; if (!D) return; _gtu.drag = null; if (_gtu.box) { _gtu.box.classList.remove('is-dragging'); try { if (_gtu.box.hasPointerCapture(D.id)) _gtu.box.releasePointerCapture(D.id); } catch (e) { /* gone already */ } } if (D.over) D.over.el.classList.remove('is-over');
  const done = () => { D.g.classList.remove('is-held'); D.mv.style.transition = ''; if (_gtu.late && !_gtu.drag) gtPaint(); }; if (!D.on || _gtCalm()) { D.mv.style.transform = ''; done(); return; } D.mv.style.transition = 'transform 180ms cubic-bezier(.2, .8, .25, 1)'; D.mv.style.transform = 'none'; setTimeout(done, 190);
}
/** Something in the panel was pressed. */
function _gtPress(h) {
  const T = gtMine(); if (!T) return; const d = h.dataset, s = gtSeen(T), go = (m) => { _gtu.sel = -1; _gtu.pick = null; gtDo(['mv', T.id, T.n, m]); };
  if (d.m != null) { if (d.m.startsWith('eight')) { _gtu.pick = d.m.slice(5); gtPaint(); return; } go(d.m); return; }
  if (d.t != null) { _gtu.pick = _gtu.pick === d.t ? null : d.t; gtPaint(); return; }
  if (d.c != null) {
    const i = Number(d.c), L = GT_GAME.get(T.game).legal(s), mv = L.filter(m => m.startsWith(_gtu.sel + '-') && parseInt(m.split('-')[1], 10) === i); if (mv.length > 1) { _gtu.pick = _gtu.sel + '-' + i; gtPaint(); return; } if (mv.length) { go(mv[0]); return; }
    _gtu.pick = null; _gtu.sel = i === _gtu.sel && s.mid !== i ? -1 : L.some(m => m.startsWith(i + '-')) ? i : -1; gtPaint(); return;
  }
  if (d.g) { if (d.g !== T.game) { _gtu.call = -1; gtDo(['game', T.id, d.g]); } return; }
  if (d.call != null) { _gtu.call = _gtu.call === Number(d.call) ? -1 : Number(d.call); gtPaint(); const L = _gtu.box && _gtu.box.querySelector('.gtt-call'); if (L) L.scrollIntoView({ block: 'nearest' }); return; }
  if (d.npc) { const i = _gtu.call; _gtu.call = -1; gtDo(['call', T.id, i, d.npc]); gtPaint(); return; }
  if (d.ask != null) { _gtu.call = -1; gtDo(['ask', T.id, Number(d.ask)]); gardenToast(`${gtName({ w: Number(d.ask) })} has been asked.`); gtPaint(); return; }
  if (d.bet != null) { if (h.getAttribute('aria-disabled')) { if (d.why) gardenToast(d.why.replace(/([^.!?])$/, '$1.')); return; } const st = _gtStake(T); if (!st || Number(d.bet) !== st.bet) gtDo(['bet', T.id, Number(d.bet)]); return; } if (d.ok != null) { gtDo(['ok', T.id, Number(d.ok)]); return; }
  if (d.send != null) { gtDo(['send', T.id, Number(d.send)]); return; } if (d.f) { _gtu.f = Number(d.f); gtPaint(); return; }
  const a = d.a; if ((a === 'off' || a === 'up') && _gtu.sure !== a && _gtMine(T)) { _gtu.sure = a; gtPaint(); const q = _gtu.box && _gtu.box.querySelector('[data-a="stay"]'); if (q) q.focus({ preventScroll: true }); return; }   // (coins on the table: asked once more)
  if (a === 'resign') { if (_gtu.sure !== a) { _gtu.sure = a; gtPaint(); const q = _gtu.box && _gtu.box.querySelector('[data-a="stay"]'); if (q) q.focus({ preventScroll: true }); } else { _gtu.sure = ''; go('resign'); } return; }
  if (a === 'size') { gpSet('tg.small', _gtSmall() ? 0 : 1); gtPaint(); } else if (a === 'mute') { gpSet('tg.mute', gtMuted() ? 0 : 1); gtSound('tap'); gtPaint(); } else if (a === 'stay') { _gtu.sure = ''; gtPaint(); } else if (a === 'nopick') { _gtu.pick = null; gtPaint(); }
  else if (a === 'go') gtDo(['go', T.id]); else if (a === 'other') gtDo(['game', T.id, T.game]); else if (a === 'off') { _gtu.sure = ''; gtDo(['off', T.id]); } else if (a === 'min') { _gt.minimised = true; gtPaint(); } else if (a === 'nocall') { _gtu.call = -1; gtPaint(); }
  else if (a === 'up') { _gtu.sure = ''; gartActStop(true); } else if (a === 'pack') { const id = T.id; gartActStop(true); gtDo(['pack', id]); } else if (a === 'less' || a === 'more') { _gtu.raise += a === 'more' ? 1 : -1; gtPaint(); } else if (a === 'qless' || a === 'qmore') { const Q = [...new Set(GT_GAME.get('liar').legal(s).filter(m => /x/.test(m)).map(m => Number(m.split('x')[0])))].sort((x, y) => x - y), k = Q.indexOf(_gtu.q); _gtu.q = Q[Math.max(0, Math.min(Q.length - 1, k + (a === 'qmore' ? 1 : -1)))] || _gtu.q; gtPaint(); }
}
