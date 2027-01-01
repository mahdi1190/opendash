/* ============================================================
   PLAY: the dig, and fossil skeletons. docs/dev/HUNDRED_PLAY.md 10-11. A patch of old ground: the brush is gentle, the pick is quick, and every tap cracks the wall.
   One free dig a day; days you missed wait for you, up to 3. Pieces are items (fos:<skeleton>-<part>), and a full set gives you the skeleton, a decoration anyone can see. Pure rules at the top.
   ============================================================ */
const GP_DIG = Object.freeze({ W: 11, H: 8, crack: 34, wait: 3, both: Object.freeze({ W: 14, H: 9, crack: 60 }), late: 16 });   // one free dig a day; days you missed wait for you, up to 3 (like the fossils in a certain island game)
/** Digs you can have now: today's, and one for each of the last GP_DIG.wait days you did not dig on (used: that day is marked -1). */
function _gpDigBank(day) { const out = []; for (let k = 1; k <= GP_DIG.wait; k++) { const d = _gdAddDays(day, -k); if (!Number(gpGet('dg.' + d, 0))) out.push(d); } return out; }
function _gpDigsLeft(day) { return (Number(gpGet('dg.' + day, 0)) > 0 ? 0 : 1) + _gpDigBank(day).length; }
const GP_FOSSILS = Object.freeze([
  { id: 'raptor', name: 'Raptor', parts: [['skull', 'Raptor skull', [[0, 0], [1, 0], [0, 1]]], ['ribs', 'Raptor ribs', [[0, 0], [1, 0], [2, 0], [1, 1]]], ['claw', 'Raptor claw', [[0, 0], [0, 1]]], ['tail', 'Raptor tail', [[0, 0], [1, 0], [2, 0]]]] },
  { id: 'turtle', name: 'Giant turtle', parts: [['shell', 'Turtle shell', [[0, 0], [1, 0], [0, 1], [1, 1]]], ['head', 'Turtle head', [[0, 0], [1, 0]]], ['flip', 'Turtle flipper', [[0, 0], [1, 1], [1, 0]]], ['tail', 'Turtle tail', [[0, 0]]]] },
  { id: 'mammoth', name: 'Mammoth', parts: [['skull', 'Mammoth skull', [[0, 0], [1, 0], [0, 1], [1, 1]]], ['tusk', 'Mammoth tusk', [[0, 0], [1, 0], [2, 0], [3, 0]]], ['leg', 'Mammoth leg', [[0, 0], [0, 1], [0, 2]]], ['spine', 'Mammoth spine', [[0, 0], [1, 0], [2, 0], [3, 0]]]] },
]);
const GP_GEMS = Object.freeze([['amber', 'A piece of amber', '#e8a43c', [[0, 0], [1, 0]], 2], ['jade', 'A green stone', '#4fae7a', [[0, 0], [0, 1]], 3], ['opal', 'A milky opal', '#b8d4ee', [[0, 0], [1, 0], [0, 1]], 4], ['ruby', 'A small ruby', '#d8405a', [[0, 0]], 5]]);
function _gpPiecesLeft() { const out = []; for (const F of GP_FOSSILS) for (const P of F.parts) if (gardenHas(`fos:${F.id}-${P[0]}`) < 1) out.push({ F, P }); return out; }
/** A new patch. PURE on its seed: items placed so they do not overlap, then some rock, then soil 1 to 3 deep. */
function gpDigMake(seed, wanted, both) {
  const r = gardenRand(seed), Z = both ? GP_DIG.both : GP_DIG, W = Z.W, H = Z.H, cell = [], items = [];
  for (let y = 0; y < H; y++) { cell.push([]); for (let x = 0; x < W; x++) cell[y].push({ d: 1 + Math.floor(r() * 3), item: -1, rock: false }); }
  const put = (shape, base) => { for (let t = 0; t < 40; t++) { const ox = Math.floor(r() * W), oy = Math.floor(r() * H), cells = shape.map(([a, b]) => [ox + a, oy + b]); if (cells.some(([x, y]) => x >= W || y >= H || cell[y][x].item >= 0)) continue; const id = items.length; items.push(Object.assign({ cells, got: false }, base)); for (const [x, y] of cells) cell[y][x].item = id; return true; } return false; };
  const n = (both ? 4 : 2) + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    if (wanted.length && r() < 0.75) { const w = wanted[Math.floor(r() * wanted.length)]; put(w.P[2], { kind: 'fos', key: `fos:${w.F.id}-${w.P[0]}`, name: w.P[1], c: '#ece3cf' }); }
    else { const G = GP_GEMS[Math.floor(r() * GP_GEMS.length)]; put(G[3], { kind: 'gem', tickets: G[4], name: G[1], c: G[2] }); }
  }
  const rocks = (both ? 6 : 4) + Math.floor(r() * 4);
  for (let i = 0; i < rocks; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * H); if (cell[y][x].item < 0) cell[y][x].rock = true; }
  return { cell, items, crack: 0, max: Z.crack, W, H, over: false };
}
/* ---------- one patch for everybody in the garden (94-garden-play-0both.js) ----------
   Rows: dig.s            the patch: n the round, v '<seed>.<which fossils were wanted>.<1: cut for two>'
         dig.h<slot>.<y>  what one digger has taken off each square of a row (a digit a square); what is left is the soil less everybody's: two at one
                          square at once never undo each other
         dig.c<slot>      how much of the wall one digger has used up
   Each finds every piece: whoever clears it, it goes on both shelves. */
const _gdg9 = { D: null, id: 0, paid: new Set(), won: 0, seen: new Map() };
const _gpWantAll = () => GP_FOSSILS.flatMap(F => F.parts.map(P => ({ F, P })));
/** The patch as it is now, worked out from the rows; null when there is none. */
function _gpDigNow() {
  const r = gpbGet('dig.s'), m = r && /^(\d+)\.(\d+)\.([01])$/.exec(r.v); if (!m) return null; const S = _gdg9;
  if (S.id !== r.n || !S.D) { const all = _gpWantAll(), want = all.filter((_, i) => Number(m[2]) >> i & 1); S.id = r.n; S.D = gpDigMake('gpdig|' + m[1], want, m[3] === '1'); S.D.base = S.D.cell.map(row => row.map(c => c.d)); S.D.big = m[3] === '1'; const q = String(gpGet('dgpd', '')).split(':'), same = Number(q[0]) === r.n; S.paid = new Set(same && q[1] ? q[1].split(',').map(Number) : []); S.won = same ? Number(q[2]) || 0 : 0; S.end = ''; S.seen = new Map(); }   // (after a reload: what was paid is paid)
  const D = S.D, off = D.base.map(row => row.map(() => 0)), who = new Set(); let crack = 0;
  for (const [k, q] of gpbRows('dig.h')) { const h = /^(\d)\.(\d+)$/.exec(k), y = h ? Number(h[2]) : -1; if (!off[y] || q.n !== S.id) continue; who.add(Number(h[1])); for (let x = 0; x < D.W; x++) off[y][x] += Number(q.v[x]) || 0; }
  for (const [k, q] of gpbRows('dig.c')) if (Number(q.v) === S.id) { crack += q.n; who.add(Number(k)); }
  D.cell.forEach((row, y) => row.forEach((c, x) => { c.d = Math.max(0, D.base[y][x] - off[y][x]); })); D.crack = crack; D.who = who; D.max = D.big ? GP_DIG.both.crack : GP_DIG.crack + (who.size > 1 ? GP_DIG.late : 0);
  for (const it of D.items) it.got = it.cells.every(([x, y]) => D.cell[y][x].d <= 0); D.all = D.items.every(i => i.got); D.over = D.all || D.crack >= D.max; return D;
}
/** What I have taken off, by row, in this patch. */
const _gpDigMine = (y) => { const q = gpbGet(`dig.h${gpbMe()}.${y}`); return q && q.n === _gdg9.id ? [...q.v].map(Number) : Array(_gdg9.D.W).fill(0); };
function _gpDigHit(x, y, tool) {
  const D = _gpDigNow(); if (!D || D.over) return ''; const c = D.cell[y][x], me = gpbMe(), mine = new Map(), hit = (a, b, n) => { const q = D.cell[b] && D.cell[b][a]; if (!q || q.rock || q.d <= 0) return; if (!mine.has(b)) mine.set(b, _gpDigMine(b)); mine.get(b)[a] = Math.min(9, mine.get(b)[a] + Math.min(n, q.d)); };
  let used = tool === 'pick' || c.rock ? 2 : 1; if (!c.rock) { hit(x, y, tool === 'pick' ? 2 : 1); if (tool === 'pick') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) hit(x + a, y + b, 1); }
  for (const [b, L] of mine) gpbSet(`dig.h${me}.${b}`, _gdg9.id, L.join(''), 1800); const was = gpbGet('dig.c' + me); gpbSet('dig.c' + me, (was && Number(was.v) === _gdg9.id ? was.n : 0) + used, String(_gdg9.id), 1800);
  gpbAct('dig', .8); return c.rock ? 'rock' : tool;
}
/** What has come out since the last look: on my shelf, whoever cleared it. And at the end, the coins. -> what to say */
function _gpDigPay(D) {
  const S = _gdg9, both = D.who.size > 1; let say = '';
  const n0 = S.paid.size + S.won; D.items.forEach((it, i) => {
    if (!it.got || S.paid.has(i)) return; S.paid.add(i); gpTone([784, 988, 1175], { gap: .08 });
    if (it.kind === 'fos') { const was = gardenHas(it.key); gpPay('dig', { items: { [it.key]: 1 }, xp: 2 }); say = `${it.name}!${was ? ' You have one of those, but it is still a nice thing to have.' : ' New for the shelf.'}`; _gpFossilCheck(); }
    else { _gdLed('pl', { c: it.tickets * 3, n: 1, w: 'dig' }); _gdSave(); say = `${it.name}. Worth ${it.tickets * 3} coins.`; }
    if (both) say += ' One for each of you.';
  });
  if (D.over && !S.won) { S.won = 1; const got = D.items.filter(i => i.got).length, w = gpWin('dig', { stars: Math.round(got / D.items.length * 3), both, xp: 2 }); S.end = `${D.all ? 'Everything is out.' : 'The wall gives way, and the rest is buried again.'} ${both ? 'Together you' : 'You'} got ${got} of ${D.items.length}. ${gpWinLine(w)}`; }
  if (S.paid.size + S.won !== n0) gpSet('dgpd', [S.id, [...S.paid].join(), S.won].join(':')); return say;
}
function _gpDigOpen() {
  gpStage('The dig', (el) => {
    const day = _gdToday(); let stage = '', tool = 'brush', P = null;
    const live = () => { const D = _gpDigNow(); return D && !D.over && (D.who.has(gpbMe()) || gpbWho('dig').length || D.fresh) ? D : null; };
    const start = () => {
      const nd = Number(gpGet('dg.' + day, 0)); if (nd > 0) { const bank = _gpDigBank(day); if (!bank.length) return; gpSet('dg.' + bank[bank.length - 1], -1); }   // a missed day's dig, the oldest first
      gpSet('dg.' + day, nd + 1); const left = _gpPiecesLeft(), mask = _gpWantAll().reduce((a, w, i) => a | (left.some(q => q.F === w.F && q.P === w.P) ? 1 << i : 0), 0);
      gpbSet('dig.s', 1 + Math.floor(Math.random() * 999998), [Math.floor(Math.random() * 1e9), mask, gpbWho('dig').length ? 1 : 0].join('.'), 1800); const D = _gpDigNow(); if (D) D.fresh = 1; paint();
    };
    const intro = () => {
      stage = 'intro'; el.textContent = ''; const pal = gpbWith('dig'), here = gpbHere(), done = Number(gpGet('dg.' + day, 0)), left = _gpDigsLeft(day);
      el.appendChild(gpEl('p', 'gp-lead', 'Old ground, with old things in it. Clear the soil to get them out. The brush takes one layer and hardly hurts the wall. The pick takes more, in a wider patch, but the wall cracks faster. When the wall gives way, you keep only what is fully clear.'));
      if (pal) el.appendChild(gpEl('p', 'gp-with', `${pal} is here too: start, and you get a bigger patch with more in it. One of you with the pick and one with the brush goes well. Everything that comes out is for both, and it costs only one of you a dig.`));
      else if (here.length) el.appendChild(gpEl('p', 'gp-with', `${gpbName(here[0])} can dig with you, now or when you have begun. What comes out is for both.`));
      el.appendChild(uiButton({ label: !left ? pal ? `${pal} can start one` : 'Back tomorrow' : pal ? `Dig with ${pal}` : done ? `Dig again (${left} waiting)` : 'Start today’s dig', icon: 'shovel', kind: 'primary', disabled: !left, run: start })); _gpFossilShelf(el);
    };
    const patch = (D) => {
      stage = 'p' + _gdg9.id; el.textContent = ''; const top = gpEl('div', 'gp-digtop'), crack = gpEl('div', 'gp-crack'), bar = gpEl('i'); crack.appendChild(bar); crack.setAttribute('aria-label', 'How much the wall can take'); const tools = gpEl('div', 'gp-row');
      const tb = (id, label, ic) => tools.appendChild(uiButton({ label, icon: ic, size: 'sm', pressed: tool === id, run: (e) => { tool = id; for (const x of tools.children) x.setAttribute('aria-pressed', String(x.dataset.tool === id)); void e; } })).dataset.tool = id;
      tb('brush', 'Brush', 'feather'); tb('pick', 'Pick', 'shovel'); top.append(tools, crack); el.appendChild(top); const pal = gpEl('p', 'gp-with', ''); el.appendChild(pal);
      const grid = gpEl('div', 'gp-diggrid'); grid.style.setProperty('--w', D.W); el.appendChild(grid); const line = gpEl('p', 'gp-scoreline', 'Tap the ground.'); line.setAttribute('role', 'status'); el.appendChild(line); const B = [];
      D.cell.forEach((row, y) => row.forEach((c, x) => { const b = gpEl('button', 'gp-dc'); b.type = 'button'; b.setAttribute('aria-label', `Row ${y + 1}, square ${x + 1}`); b.onclick = () => { const h = _gpDigHit(x, y, tool); if (!h) return; if (h === 'rock') { line.textContent = 'That is solid rock. The wall did not like that.'; gpTone([140], { len: .1, vol: .05 }); } else if (h === 'brush') gpTone([1200], { len: .03, vol: .012, type: 'square' }); else gpTone([220], { len: .06, vol: .04, type: 'square' }); paint(); }; B.push(b); grid.appendChild(b); }));
      P = { bar, pal, B, line, grid };
    };
    const show = (D) => {
      const me = gpbMe(), W = gpbWith('dig'), say = _gpDigPay(D), theirs = new Set();
      for (const [k, q] of gpbRows('dig.h')) { const w = Number(k[0]), y = Number(k.slice(2)); if (w === me || q.n !== _gdg9.id) continue; const was = _gdg9.seen.get(k) || ''; if (was !== q.v) { for (let x = 0; x < D.W; x++) if (q.v[x] !== (was[x] || '0')) theirs.add(y * D.W + x); _gdg9.seen.set(k, q.v); } }
      P.bar.style.width = Math.max(0, 100 - D.crack / D.max * 100) + '%'; const wt = W ? `${W} is digging with you.` : ''; if (P.pal.textContent !== wt) P.pal.textContent = wt; P.pal.hidden = !wt;
      P.B.forEach((b, i) => { const x = i % D.W, y = (i - x) / D.W, c = D.cell[y][x], it = c.d <= 0 && !c.rock && c.item >= 0 ? D.items[c.item] : null, cls = 'gp-dc' + (it ? ' is-item' + (it.got ? ' is-got' : '') : ''), d = c.rock ? 'r' : String(c.d); if (b.className !== cls) b.className = cls; if (it) b.style.setProperty('--c', it.c); if (b.dataset.d !== d) b.dataset.d = d; if (b.disabled !== D.over) b.disabled = D.over; if (theirs.has(i) && b.animate) b.animate([{ outline: '3px solid #4f8fb8', outlineOffset: '-2px' }, { outline: '3px solid transparent', outlineOffset: '-2px' }], { duration: 700 }); });
      if (say) P.line.textContent = say;
      if (D.over) { P.line.textContent = (say ? say + ' ' : '') + _gdg9.end; if (!el.querySelector('.gp-digagain')) el.appendChild(uiButton({ label: 'Back to the dig', size: 'sm', cls: 'gp-digagain', run: () => { intro(); } })); }
    };
    const paint = () => { const D = _gpDigNow(), id = D ? 'p' + _gdg9.id : ''; if (D && stage === id) { show(D); return; } if (live()) { patch(D); show(D); return; } intro(); };
    gpbOpen('dig', el, { paint }); paint();
  });
}
function _gpFossilCheck() {
  for (const F of GP_FOSSILS) {
    if (!F.parts.every(P => gardenHas(`fos:${F.id}-${P[0]}`) > 0)) continue;
    if (gpGrant('fos-' + F.id, { ['decor:play-fos-' + F.id]: 1 })) { gpSet('ev.skeleton', 1); gardenToast(`The ${F.name.toLowerCase()} is complete. It is in your bag, to stand in the garden.`, { icon: 'gem', dismiss: true }); }
  }
}
function _gpFossilShelf(el) {
  el.appendChild(gpEl('h3', 'gp-h', 'The shelf'));
  const wrap = gpEl('div', 'gp-shelf');
  for (const F of GP_FOSSILS) {
    const c = gpEl('div', 'gp-shelfrow'), have = F.parts.filter(P => gardenHas(`fos:${F.id}-${P[0]}`) > 0).length, whole = have === F.parts.length;
    c.innerHTML = `<div class="${whole ? '' : 'gp-sil'}">${gardenIconSvg('play-fos-' + F.id, { kind: 'decor', px: 72 })}</div><b>${esc(whole ? F.name : have ? `${F.name}: ${have} of ${F.parts.length} pieces` : 'Something big, and very old')}</b><span class="muted">${esc(F.parts.filter(P => gardenHas(`fos:${F.id}-${P[0]}`) > 0).map(P => P[1]).join(', '))}</span>`;
    wrap.appendChild(c);
  }
  el.appendChild(wrap);
}
gardenPlayAdd({ id: 'dig', name: 'The dig', icon: 'shovel', group: 'games', both: true, blurb: 'One patch of old ground for all of you. Clear it before the wall gives way. Fossils join up into skeletons.', status: () => { const whole = GP_FOSSILS.filter(F => F.parts.every(P => gardenHas(`fos:${F.id}-${P[0]}`) > 0)).length, has = GP_FOSSILS.reduce((a, F) => a + F.parts.filter(P => gardenHas(`fos:${F.id}-${P[0]}`) > 0).length, 0); return gpGet('dg.' + _gdToday()) ? `Dug today. ${has} pieces` : `${has ? has + ' pieces, ' + whole + ' skeletons. ' : ''}A dig is free today`; }, open: _gpDigOpen });

/* ---------- the drawings: skeletons, the mill, the marble jar (a variant says how far along) ---------- */
{
  const bone = (d, w) => `<path d="${d}" fill="none" stroke="#ece3cf" stroke-width="${w || 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const base = (w) => `<path d="M${-w} 0h${2 * w}l-4-7h${-(2 * w - 8)}z" fill="#8a7a66"/>`;
  gartDefine('decor:play-fos-raptor', { box: [104, 84], fit: 'none', draw() {
    return base(44) + bone('M-4 -7V-22M12 -7V-22', 5) + bone('M-30 -30c10-10 30-12 44-6 8 2 14 6 18 12', 5) + bone('M-30 -30c-8 1-14 6-20 2', 4) + bone('M-14 -35v14M-7 -36v15M0 -36v15M7 -35v13', 3) + `<path d="M30 -28c8-14 22-14 26-5 2 6-8 10-20 8z" fill="#ece3cf"/><circle cx="44" cy="-30" r="2.500" fill="#4a3a2a"/>` + bone('M40 -24l8 1', 2);
  } });
  gartDefine('decor:play-fos-turtle', { box: [104, 56], fit: 'none', draw() {
    return base(44) + `<path d="M-30 -12c0-28 60-28 60 0z" fill="#ece3cf"/>` + bone('M-16 -14c2-10 8-14 16-14s14 4 16 14M0 -28v16M-9 -24l-6 12M9 -24l6 12', 2.500).replace(/#ece3cf/g, '#b8a888') + `<path d="M30 -18c10-6 20-4 20 3 0 5-12 5-20 2z" fill="#ece3cf"/><circle cx="42" cy="-15" r="1.800" fill="#4a3a2a"/>` + bone('M-22 -10l-12 3M22 -10l10 3', 5);
  } });
  gartDefine('decor:play-fos-mammoth', { box: [110, 112], fit: 'none', draw() {
    return base(48) + bone('M-26 -7V-46M-14 -7V-46M16 -7V-46M28 -7V-46', 6) + bone('M-32 -50c10-14 44-16 60-4', 6) + bone('M-20 -56v16M-10 -60v20M0 -60v20M10 -59v19M20 -56v14', 3) + `<path d="M26 -60c8-16 26-14 28 0 1 10-12 16-24 10z" fill="#ece3cf"/><circle cx="42" cy="-56" r="2.800" fill="#4a3a2a"/>` + bone('M44 -46c14 14 6 28-8 30', 5);
  } });
  gartDefine('decor:play-mill', { box: [110, 136], fit: 'none', draw(o) {
    const v = Math.max(0, Math.min(5, Number(o.variant) || 0)), c = '#a89a84', d = '#847664', roofd = '#7a3a2a';
    let s = `<path d="M-40 0V-58h52V0z" fill="${c}"/><path d="M12 0V-58h6V0z" fill="${d}"/><path d="M-40 -14h52M-40 -30h52M-40 -46h52M-26 -14v-16M-6 -30v-16M-18 -46v-12M0 0v-14" stroke="${d}" stroke-width="1.500"/>`;
    if (v < 2) s += `<path d="M-40 -58l10-6 8 8 10-10 12 6 8-6 10 8H-40z" fill="${c}"/><path d="M-30 -62l6 12-14 6z" fill="${d}"/>`;
    if (v >= 2) s += `<path d="M-48 -56l34-34 40 34z" fill="${roofd}"/><path d="M-48 -56l34-34 3 3-30 31z" fill="#94503a"/>`;
    if (v >= 3) s += `<path d="M-20 0v-22c0-10 16-10 16 0v22z" fill="#5a4028"/><circle cx="-7" cy="-11" r="1.500" fill="#e8c33a"/>`;
    else s += `<path d="M-20 0v-22c0-10 16-10 16 0v22z" fill="#2a2622"/><path d="M-20 -8h16M-18 -18l12 8" stroke="#6a4a2c" stroke-width="2"/>`;
    if (v >= 4) s += `<path d="M-34 -40h12v12h-12z" fill="#ffe08a" class="gda-glow"/><path d="M-28 -40v12M-34 -34h12" stroke="#5a4028" stroke-width="1.500"/>`;
    else s += `<path d="M-34 -40h12v12h-12z" fill="#2a2622"/>`;
    const wheel = (spin) => `<g${spin ? ' class="gda-spin" style="transform-origin: 28px -24px"' : ''}><circle cx="28" cy="-24" r="22" fill="none" stroke="#6a4a2c" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3, x = 28 + Math.cos(a) * 24, y = -24 + Math.sin(a) * 24; return `<path d="M28 -24L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#7a5a3a" stroke-width="3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.500" fill="#7a5a3a"/>`; }).join('')}</g>`;
    if (v >= 1) s += wheel(v >= 5); else s += `<path d="M12 -2l26-16 3 3-22 18z" fill="#6a4a2c"/>`;
    if (v >= 5) s += `<path d="M6 0c12 3 34 3 46 0v5H6z" fill="#7fc4d8"/>`;
    return s;
  } });
  gartDefine('decor:play-jar', { box: [40, 56], fit: 'none', draw(o) {
    const v = Math.max(0, Math.min(6, Number(o.variant) || 0)), cols = ['#e8843c', '#3aa8c8', '#d8405a', '#7fbf5a', '#f2c21e', '#8a5ac8'];
    let s = '<path d="M-14 0c-3-14-3-26 0-34h28c3 8 3 20 0 34z" fill="#cfe6ee" opacity=".55"/><path d="M-11 -36h22v-5h-22z" fill="#8a5e36"/>';
    for (let i = 0; i < v * 3; i++) { const row = Math.floor(i / 3), x = -7 + (i % 3) * 7 + (row % 2 ? 2 : 0), y = -6 - row * 6; s += `<circle cx="${x}" cy="${y}" r="3.400" fill="${cols[i % cols.length]}"/>`; }
    return s + '<path d="M-10 -30c-2 8-2 16 0 24" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>';
  } });
}
