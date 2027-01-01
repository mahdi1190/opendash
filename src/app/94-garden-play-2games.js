/* ============================================================
   PLAY: the games. Today's riddle, skipping stones, pet agility, four in a row, birdsong and tunes, the patchwork map. docs/dev/HUNDRED_PLAY.md 5, 12-16, 22.
   Each is a dialog with its own small loop, which stops when the dialog goes (gpLoop). They pay a little XP, never coins: the game is the reward.
   ============================================================ */

/* ---------- today's riddle ---------- */
function _gpRiddlePool() {
  if (_gp.pool) return _gp.pool;
  const out = [], word = (c) => { try { const r = GARDEN_CATS[c]; return (r && r.label) || c; } catch (e) { return c; } };
  for (const p of GARDEN_PLANTS) if (!p.retired && p.special !== 'heart' && p.blurb) out.push({ id: 'p:' + p.id, name: p.name, kind: word(p.cat), rar: p.rarity, seasons: p.seasons || [], blurb: p.blurb, art: (px) => gardenIconSvg(p.id, { kind: 'plant', stage: 4, px }) });
  for (const f of GARDEN_FISH) if (f.cat === 'fish' && f.blurb) out.push({ id: 'f:' + f.id, name: f.name, kind: 'Fish', rar: f.rarity, seasons: f.seasons || [], blurb: f.blurb, art: (px) => gardenCatchSvg('fish', f.id, px, { uid: 'gpr' + f.id }) });
  for (const b of GARDEN_BUGS) if (b.blurb) out.push({ id: 'b:' + b.id, name: b.name, kind: 'Bug', rar: b.rarity, seasons: b.seasons || [], blurb: b.blurb, art: (px) => gardenCatchSvg('bug', b.id, px, { uid: 'gpr' + b.id, glow: false }) });
  _gp.pool = out;
  return out;
}
function gpRiddleToday(day) { const pool = _gpRiddlePool(); return pool[gpDayHash('riddle', day) % pool.length]; }
function _gpRiddleState() { const s = gpGet('rd.' + _gdToday()); return s && Array.isArray(s.g) ? s : { g: [], w: 0 }; }
function _gpMask(text, name) { let t = String(text); for (const w of String(name).split(/\s+/)) if (w.length > 2) t = t.replace(new RegExp(w.replace(/[^a-zA-Z]/g, ''), 'gi'), '…'); return t; }
/* Together (94-garden-play-0both.js): every guess of either of you counts for both. Rows riddle.g<slot>.<n>: '<day>|<guess>', only from who chose to play together. */
const _grdBoth = { by: new Map() };
const _grdDay = () => _gdToday().replace(/-/g, '');
const _grdMax = (S) => (S.b ? 8 : 6);
function _grdTell(id) { const me = gpbMe(); let n = 0; while (gpbGet(`riddle.g${me}.${n}`)) n++; if (n < 12) gpbSet(`riddle.g${me}.${n}`, gpbDs(), _grdDay() + '|' + id, 43200); }
const _grdTheirs = () => { const me = gpbMe(); return gpbRows('riddle.g').filter(([k, r]) => Number(k[0]) !== me && r.v.startsWith(_grdDay() + '|')).sort((a, b) => a[1].n - b[1].n).map(([k, r]) => [Number(k[0]), r.v.slice(9)]); };
/** A guess counts, whoever made it. */
function _grdCount(S, id) {
  if (S.w || S.g.includes(id) || S.g.length >= _grdMax(S)) return false; S.g.push(id); if (id === gpRiddleToday().id) S.w = 1; gpSet('rd.' + _gdToday(), S); const end = S.w || S.g.length >= _grdMax(S);
  if (end) { gpWin('riddle', { stars: !S.w ? 0 : S.g.length <= 2 ? 3 : S.g.length <= 4 ? 2 : 1, with: S.b ? [...new Set(_grdTheirs().map(q => q[0]).concat(gpbWho('riddle')))] : [], round: 'rd' + _grdDay() }); gpTone(S.w ? [523, 659, 784, 1047] : [392, 330]); } return true;
}
gpbOn('riddle', (k, r, mine) => { if (mine || !r || k[0] !== 'g') return; const S = _gpRiddleState(); if (S.b) for (const [w, id] of _grdTheirs()) if (_gpRiddlePool().some(x => x.id === id) && _grdCount(S, id)) _grdBoth.by.set(id, w); });
function _gpRiddleOpen() {
  gpStage('Today’s riddle', (el) => {
    const A = gpRiddleToday(), byId = new Map(_gpRiddlePool().map(x => [x.id, x]));
    const seasonsWord = (s) => (!s.length || s.length >= 4 ? 'at any time of year' : `in ${s.join(' and ')}`);
    const clues = [
      `It is in the garden’s books under: ${A.kind}.`,
      `It is ${A.rar}, and you are most likely to meet it ${seasonsWord(A.seasons)}.`,
      'Here is its outline.',
      `Its name starts with ${A.name[0]} and has ${A.name.replace(/\s/g, '').length} letters.`,
      `Somebody once wrote of it: “${_gpMask(A.blurb, A.name)}”`,
      'Last clue: here it is. You just need its name.',
    ];
    const paint = () => {
      const was = el.querySelector('.gp-guessbox input'), held = was ? was.value : ''; el.textContent = '';   // (your friend's guess must not wipe what you are typing)
      const S = _gpRiddleState(), over = S.w || S.g.length >= _grdMax(S), shown = over ? 6 : Math.min(6, S.g.length + 1);
      if (S.b) { const W = gpbWith('riddle'); el.appendChild(gpEl('p', 'gp-with', W ? `You and ${W}, one riddle, eight guesses between you. Talk it over: what either of you tries, both see.` : 'You play this one together: what your friend tries shows here too.')); }
      el.appendChild(gpEl('p', 'gp-lead', 'One living thing a day, the same for everyone. Every wrong guess tells you what it got right, and gives one more clue.'));
      const list = gpEl('ol', 'gp-clues');
      clues.slice(0, shown).forEach((c, i) => { const li = gpEl('li', '', c); if (i === 2 || i === 5) { const a = gpEl('div', i === 2 && !over ? 'gp-sil' : 'gp-art'); a.innerHTML = A.art(i === 5 || over ? 96 : 84); li.appendChild(a); } list.appendChild(li); });
      el.appendChild(list);
      for (const id of S.g) {
        const G = byId.get(id); if (!G) continue;
        const row = gpEl('div', 'gp-guess'); row.appendChild(gpEl('b', '', G.name)); if (_grdBoth.by.has(id)) row.appendChild(gpEl('span', 'muted', gpbName(_grdBoth.by.get(id))));
        const chip = (ok, t) => row.appendChild(gpEl('span', 'gp-chip ' + (ok ? 'is-yes' : 'is-no'), t));
        if (G.id === A.id) chip(true, 'That is it');
        else { chip(G.kind === A.kind, G.kind === A.kind ? `Also ${A.kind.toLowerCase()}` : `Not ${G.kind.toLowerCase()}`); chip(G.rar === A.rar, G.rar === A.rar ? `${A.rar} too` : `Not ${G.rar}`); const both = G.seasons.some(s => A.seasons.includes(s)) || !A.seasons.length || !G.seasons.length; chip(both, both ? 'Season fits' : 'Wrong season'); row.appendChild(gpEl('span', 'gp-chip', G.name < A.name ? 'Later in the alphabet' : 'Earlier in the alphabet')); }
        el.appendChild(row);
      }
      if (over) {
        const end = gpEl('div', 'gp-result');
        end.appendChild(gpEl('b', '', S.w ? `${A.name}. Solved in ${S.g.length} of ${_grdMax(S)}.` : `It was the ${A.name}. Tomorrow there is another.`));
        end.appendChild(gpEl('p', 'muted', A.blurb));
        const line = `Today’s riddle in Freeflo: ${S.w ? S.g.length : 'X'} of ${_grdMax(S)}  ${S.g.map((x, i) => (S.w && i === S.g.length - 1 ? '●' : '○')).join('')}`;
        end.appendChild(uiButton({ label: 'Copy my result for a friend', icon: 'copy', size: 'sm', run: () => copyText(line, 'Your result') }));
        el.appendChild(end);
        return;
      }
      const wrap = gpEl('div', 'gp-guessbox'), inp = gpEl('input', 'control'); inp.placeholder = 'Type a plant, fish or bug'; inp.setAttribute('aria-label', 'Your guess');
      const sug = gpEl('div', 'gp-sug');
      const guess = (x) => {
        const s = _gpRiddleState(); if (!_grdCount(s, x.id)) return; if (s.b) _grdTell(x.id); gpbAct('think', .9); paint();
      };
      const fill = () => {
        sug.textContent = ''; const q = inp.value.trim().toLowerCase(); if (!q) return;
        const S2 = _gpRiddleState(), hits = _gpRiddlePool().filter(x => x.name.toLowerCase().includes(q) && !S2.g.includes(x.id)).slice(0, 6);
        if (!hits.length) sug.appendChild(gpEl('span', 'muted', 'Nothing in the books by that name.'));
        for (const h of hits) sug.appendChild(uiButton({ label: h.name, size: 'sm', run: () => guess(h) }));
      };
      inp.oninput = fill;
      inp.onkeydown = (e) => { if (e.key === 'Enter') { const b = sug.querySelector('button'); if (b) b.click(); } };
      wrap.append(inp, sug); el.appendChild(wrap);
      if (held) { inp.value = held; fill(); } setTimeout(() => { try { inp.focus(); } catch (e) { /* fine */ } }, 0);
    };
    const go = (both) => {
      if (both) { const S = _gpRiddleState(); if (!S.b) { S.b = 1; gpSet('rd.' + _gdToday(), S); for (const id of S.g) _grdTell(id); } for (const [w, id] of _grdTheirs()) if (byId.has(id) && _grdCount(S, id)) _grdBoth.by.set(id, w); }
      if (_gpRiddleState().b) gpbOpen('riddle', el, { paint }); paint();
    }, S0 = _gpRiddleState(), over0 = S0.w || S0.g.length >= _grdMax(S0);
    if (S0.b || over0) go(!!S0.b && !over0); else gpbChoose(el, 'riddle', { words: '% is here. Guess it together? Every guess counts for both of you, you get eight instead of six, and it pays each of you more.', both: 'Together with %', alone: 'On my own', no: _grdTheirs().some(q => q[1] === A.id) ? 'Your friend has solved today’s. Have a go at it yourself: they can keep quiet, or not.' : '' }, go);
  }, { size: 'md' });
}
gardenPlayAdd({ id: 'riddle', name: 'Today’s riddle', asks: 'wants to guess today’s riddle with you', icon: 'puzzle', group: 'games', blurb: 'Guess the living thing from its clues. A new one each day.',
  both: true, status: () => { const S = _gpRiddleState(); return S.w ? `Solved in ${S.g.length}` : S.g.length >= _grdMax(S) ? 'Done for today' : S.g.length ? `${S.g.length} guesses so far` : 'New today'; }, open: _gpRiddleOpen });

/* ---------- skipping stones ---------- */
const GP_THROWS = 3;
function _gpStonesOpen() {
  gpStage('Skipping stones', (el) => gpbMatch(el, 'stones', { words: '% is here. Three stones each, side by side on the same water. Every skip counts.', both: 'Skip stones with %', alone: 'On my own', run: _gpStonesRun }));
}
/** r: a round with a friend, or null. Their stone flies on my water too: they say how it leaves the water each time, and it is worked out from there. */
function _gpStonesRun(r, el) {
    el.appendChild(gpEl('p', 'gp-lead', `${r ? 'Three stones each: who skips most? ' : 'Three stones a round. '}Press and hold to wind up, and let go to throw. Then press again just as the stone reaches its shadow to keep it going.`));
    const cv = gpEl('canvas', 'gp-canvas'); cv.width = 720; cv.height = 300; cv.tabIndex = 0; el.appendChild(cv);
    const line = gpEl('p', 'gp-scoreline', ''); el.appendChild(line);
    const g = cv.getContext('2d'), WY = 190;
    const S = { ph: 'ready', p: 0, pd: 1, x: 0, y: 0, vx: 0, vy: 0, skips: 0, rings: [], press: -9, t: 0, cam: 0, perfect: 0, msg: '', got: [], over: false }, T = new Map(), sum = () => S.got.reduce((a, n) => a + n, 0);
    const say = () => { const b = gpGet('best.stones'); line.textContent = S.over ? S.msg : (S.ph === 'done' ? `${S.skips} skip${S.skips === 1 ? '' : 's'}. ${S.msg} ` : '') + (b ? `Your best: ${b}.` : ''); };
    const tell = () => { if (r) r.say([S.ph[0], S.x, S.y, S.vx, S.vy].map(q => (typeof q === 'number' ? Math.round(q) : q)).concat(S.skips, S.got.length, sum()).join(',')); };
    if (r) { const off = r.on((what, w, t) => { if (!cv.isConnected) { off(); return; } if (what !== 'live') return; const q = t.split(','), n = q.slice(1).map(Number), was = T.get(w) || {}; if (n.length !== 7 || n.some(v => !Number.isFinite(v))) return; T.set(w, { ph: q[0], x: n[0], y: n[1], vx: n[2], vy: n[3], skips: n[4], n: n[5], sum: n[6], t: 0 }); if (q[0] === 'f' && n[4] && n[4] !== was.skips) S.rings.push({ x: n[0], r: 4, a: .8, far: 1 }); }); }
    const down = () => {
      if (S.over) return; if (S.ph === 'ready' || S.ph === 'done') { Object.assign(S, { ph: 'hold', p: 0, pd: 1, x: 0, y: -50, skips: 0, rings: [], cam: 0, perfect: 0, msg: '' }); say(); return; }
      if (S.ph === 'fly') S.press = S.t;
    };
    const up = () => { if (!cv.isConnected) { window.removeEventListener('pointerup', up); return; } if (S.ph !== 'hold') return; const pw = Math.max(0.15, S.p); Object.assign(S, { ph: 'fly', vx: 220 + 300 * pw, vy: -60 - 60 * pw, x: 0, y: -50 }); tell(); gpbAct('skim', 1); };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.focus(); down(); });
    window.addEventListener('pointerup', up);
    cv.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); down(); } });
    cv.addEventListener('keyup', (e) => { if (e.code === 'Space') { e.preventDefault(); up(); } });
    setTimeout(() => cv.focus(), 0);
    const finish = () => {
      S.ph = 'done';
      const best = gpBest('stones', S.skips), day = 'st.' + _gdToday(); gpSet(day, Number(gpGet(day, 0)) + 1); S.got.push(S.skips); tell(); const left = GP_THROWS - S.got.length;
      S.msg = (best && S.skips ? 'Your best yet. ' : '') + (left ? `Press to throw again: ${left} left.` : ''); if (left) { say(); return; }
      S.over = true; S.msg = `${S.got.join(' and ')}: ${sum()} skips in all.${r ? ' Your friend has a throw or two to go.' : ''}`; say();
      gpbDone(r, 'stones', sum(), Math.min(1, Math.max(...S.got) / 12), (L) => { if (!el.isConnected) return; S.msg = L.length > 1 ? gpbTable(L) : `${S.got.join(' and ')}: ${sum()} skips in all.`; say(); el.appendChild(uiButton({ label: 'Another round', icon: 'rotate-cw', size: 'sm', run: () => { setTimeout(_gpStonesOpen, 0); } })); });
    };
    gpLoop(cv, (dt) => {
      S.t += dt;
      if (S.ph === 'hold') { S.p += S.pd * dt * 1.5; if (S.p >= 1) { S.p = 1; S.pd = -1; } if (S.p <= 0) { S.p = 0; S.pd = 1; } }
      if (S.ph === 'fly') {
        S.vy += 340 * dt; S.x += S.vx * dt; S.y += S.vy * dt;
        if (S.y >= 0) {
          const hit = S.t - S.press < 0.17; S.press = -9;
          S.skips++; S.rings.push({ x: S.x, r: 4, a: 1 });
          if (hit) { S.perfect++; gpTone([660 + S.skips * 30], { len: 0.14, vol: 0.04 }); }
          else gpTone([330], { len: 0.1, vol: 0.03 });
          S.y = 0; S.vy = -Math.abs(S.vy) * (hit ? 0.92 : 0.6); S.vx *= hit ? 0.98 : 0.8;
          if (Math.abs(S.vy) < 42 || S.vx < 70) { S.ph = 'sink'; S.sink = 0; } tell();
        }
      }
      if (S.ph === 'sink') { S.sink += dt; if (S.sink > 0.5) finish(); }
      for (const r of S.rings) { r.r += 34 * dt; r.a -= 0.55 * dt; }
      S.rings = S.rings.filter(r => r.a > 0);
      S.cam += (Math.max(0, S.x - 240) - S.cam) * Math.min(1, dt * 4);
      const sky = g.createLinearGradient(0, 0, 0, WY); sky.addColorStop(0, '#9fd4f2'); sky.addColorStop(1, '#f6efe0'); g.fillStyle = sky; g.fillRect(0, 0, 720, WY);
      g.fillStyle = '#8fb08a'; g.beginPath(); g.moveTo(0, WY); for (let i = 0; i <= 720; i += 40) g.lineTo(i, WY - 26 - 16 * Math.sin((i + S.cam * 0.15) / 70)); g.lineTo(720, WY); g.fill();
      const wa = g.createLinearGradient(0, WY, 0, 300); wa.addColorStop(0, '#6fb6d0'); wa.addColorStop(1, '#2c6f9e'); g.fillStyle = wa; g.fillRect(0, WY, 720, 110);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = ((i * 67 - S.cam * (0.6 + (i % 3) * 0.2)) % 760 + 760) % 760 - 20, y = WY + 12 + (i * 37) % 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + i % 12, y); g.stroke(); }
      const sx = 40 + S.x - S.cam, sy = WY + 44 + S.y;
      for (const r of S.rings) { g.strokeStyle = `rgba(255,255,255,${r.a})`; g.lineWidth = 2; g.beginPath(); g.ellipse(40 + r.x - S.cam, WY + (r.far ? 22 : 44), r.r * 1.5, r.r * 0.45, 0, 0, 6.3); g.stroke(); }
      if (r) { let i = 0; g.font = 'bold 15px system-ui'; for (const q of r.others()) { const F = T.get(q.w); g.fillStyle = '#10324a'; g.fillText(`${q.name}: ${F ? F.sum + (F.ph === 'f' ? F.skips : 0) : 0}`, 20, 62 + i++ * 20); if (!F || F.ph !== 'f') continue; F.t += dt; const x = 40 + F.x + F.vx * F.t - S.cam, y = Math.min(0, F.y + F.vy * F.t + 170 * F.t * F.t); g.fillStyle = 'rgba(10,30,50,.25)'; g.beginPath(); g.ellipse(x, WY + 24, 7, 2.4, 0, 0, 6.3); g.fill(); g.fillStyle = q.colour; g.beginPath(); g.ellipse(x, WY + 22 + y, 7.5, 4.2, S.t * 7, 0, 6.3); g.fill(); } g.fillStyle = '#10324a'; g.fillText(`You: ${sum() + (S.ph === 'fly' || S.ph === 'sink' ? S.skips : 0)}`, 20, 42); }
      if (S.ph === 'fly' || S.ph === 'hold') {
        g.fillStyle = 'rgba(10,30,50,.35)'; const sc = Math.max(0.35, 1 + S.y / 120); g.beginPath(); g.ellipse(sx, WY + 46, 9 * sc, 3 * sc, 0, 0, 6.3); g.fill();
        g.fillStyle = '#7d8790'; g.beginPath(); g.ellipse(sx, sy, 9, 5, S.t * 7, 0, 6.3); g.fill(); g.fillStyle = '#aab4ba'; g.beginPath(); g.ellipse(sx - 2, sy - 1, 4, 2, S.t * 7, 0, 6.3); g.fill();
      }
      g.fillStyle = '#5a7a48'; g.fillRect(-10 - S.cam, WY - 6, 50, 120);
      if (S.ph === 'hold') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(16, 10, 200, 14); g.fillStyle = S.p > 0.8 ? '#f2b01e' : '#7fbf5a'; g.fillRect(16, 10, 200 * S.p, 14); }
      g.fillStyle = '#10324a'; g.font = 'bold 22px system-ui'; if (S.ph !== 'hold' && S.ph !== 'ready') g.fillText(String(S.skips), 680 - (S.skips > 9 ? 12 : 0), 34);
      if (S.ph === 'ready') { g.fillStyle = '#10324a'; g.font = '16px system-ui'; g.textAlign = 'center'; g.fillText('Press and hold', 360, 110); g.textAlign = 'left'; }
    });
    say();
}
gardenPlayAdd({ id: 'stones', name: 'Skipping stones', match: true, asks: 'wants to skip stones with you', icon: 'circle-dot', group: 'games', blurb: 'Three stones each: keep them going, one touch at a time.', status: () => { const b = gpGet('best.stones'); return b ? `Best: ${b} skips` : ''; }, open: _gpStonesOpen });

/* ---------- pet agility ---------- */
const GP_RUN_LEN = 40;
function _gpRunOpen() {
  gpStage('Pet agility', (el) => {
    const pet = gpPet(); if (!pet) { gpNeedPet(el); return; }
    if (gpPetAway()) { el.appendChild(gpEl('p', 'muted', `${pet.name} is on a journey.`)); return; }
    gpbMatch(el, 'agility', { words: '% is here. Your two pets on one course, at the same moment. Treats count for you, knocked hurdles against you.', both: 'Race %', alone: 'On our own', run: (r) => _gpRunGo(r, el, pet) });
  });
}
/** r: a round with a friend, or null. The same course for both (the round's seed), begun at the same moment; the other pet runs beside mine, as far ahead or behind as it is. */
function _gpRunGo(r, el, pet) {
    el.appendChild(gpEl('p', 'gp-lead', `${pet.name} runs the course. Press Space, or click, to jump the hurdles. Take the treats. A clean round wins gold.`));
    const box = gpEl('div', 'gp-run'); box.tabIndex = 0;
    const cv = gpEl('canvas', 'gp-canvas'); cv.width = 720; cv.height = 260;
    const pv = gpEl('div', 'gp-runpet'); pv.innerHTML = petSvg(pet.look, { size: 78, pose: 'walk', mood: { eyes: 'happy', mouth: 'open' }, motion: true });
    const root = pv.firstChild; if (root && root.classList) root.classList.add('pt-live', 'pt-run');
    box.append(cv, pv); el.appendChild(box);
    const line = gpEl('p', 'gp-scoreline'); el.appendChild(line);
    const g = cv.getContext('2d'), GY = 214, S = { on: false, over: false, t: 0, y: 0, vy: 0, dist: 0, next: 1, obs: [], treats: 0, faults: 0, stumble: 0, seed: gardenRand('gprun|' + (r ? r.seed : Date.now())), jumps: 0, said: 0 }, T = new Map();   // clock-ok: a new course each time
    const say = (t) => { line.textContent = t; };
    const tell = () => { S.said = S.t; if (r) r.say([S.dist, S.jumps, S.treats, S.faults].map(Math.round).join(',')); };
    if (r) { const off = r.on((what, w, t) => { if (!box.isConnected) { off(); return; } if (what !== 'live') return; const n = t.split(',').map(Number), F = T.get(w); if (!F || n.length !== 4 || n.some(v => !Number.isFinite(v))) return; if (n[1] !== F.jumps && F.y >= 0) F.vy = -520; F.dist = n[0]; F.jumps = n[1]; F.treats = n[2]; F.faults = n[3]; }); }
    const theirs = (q) => { let F = T.get(q.w); if (F) return F; const A = _gll.actors.get(q.w), e = gpEl('div', 'gp-runpet is-theirs'); try { e.innerHTML = petSvg(A && A.pet || pet.look, { size: 78, pose: 'walk', mood: { eyes: 'happy', mouth: 'open' }, motion: true }); } catch (x) { e.innerHTML = petSvg(pet.look, { size: 78, pose: 'walk' }); } const s = e.firstChild; if (s && s.classList) s.classList.add('pt-live', 'pt-run'); const tag = gpEl('b', '', q.name); tag.style.background = q.colour; e.appendChild(tag); box.insertBefore(e, pv); F = { el: e, dist: 0, at: 0, y: 0, vy: 0, jumps: 0, treats: 0, faults: 0 }; T.set(q.w, F); return F; };
    const jump = () => { if (S.over) return; if (!S.on) { if (r) return; S.on = true; say(''); return; } if (S.y >= 0) { S.vy = -520; S.jumps++; tell(); gpTone([392], { len: 0.08, vol: 0.03 }); } };
    box.addEventListener('pointerdown', (e) => { e.preventDefault(); box.focus(); jump(); });
    box.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); } });
    setTimeout(() => box.focus(), 0);
    say(r ? 'Ready.' : 'Press Space to start.');
    const finish = () => {
      S.over = true;
      const tier = S.faults <= 1 ? 'gold' : S.faults <= 3 ? 'silver' : 'bronze', word = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' }[tier];
      const pts = S.treats * 2 - S.faults * 3; gpBest('run', pts); tell();
      const n = Number(gpGet('ru.' + _gdToday(), 0)) + 1; gpSet('ru.' + _gdToday(), n);
      const first = gpGrant('ros-' + tier, { ['decor:play-ros-' + tier]: 1 });
      if (n <= 3) { try { petBondGive('play'); } catch (e) { /* fine */ } }
      gpTone(tier === 'gold' ? [523, 659, 784, 1047] : [523, 659]);
      const mine = `${word}! ${S.treats} treats, ${S.faults} knocked hurdles.${first ? ` A ${word.toLowerCase()} rosette is in your bag, to stand in the garden.` : ''}`; say(mine);
      gpbDone(r, 'agility', pts, { gold: 1, silver: .6, bronze: .3 }[tier], (L) => { if (!el.isConnected) return; say((L.length > 1 ? gpbTable(L) + ' ' : '') + mine); el.appendChild(uiButton({ label: 'Run it again', icon: 'rotate-cw', size: 'sm', run: () => { setTimeout(_gpRunOpen, 0); } })); });
    };
    gpLoop(box, (dt) => {
      if (r) {
        const t = r.time(); if (!S.on && !S.over) { if (t >= 0) { S.on = true; say(''); } else say(`Together in ${Math.max(1, Math.ceil(-t))}.`); } if (S.on && !S.over && S.t - S.said > .35) tell();
        for (const q of r.others()) { if (q.st === 'coming') continue; const F = theirs(q); if (S.on && F.dist > 0 && q.st !== 'done') F.dist += (250 + S.t * 3.6) * dt; F.at += (Math.max(-90, Math.min(300, (F.dist - S.dist) * .5)) - F.at) * Math.min(1, dt * 5); F.vy += 1500 * dt; F.y += F.vy * dt; if (F.y > 0) { F.y = 0; F.vy = 0; } F.el.style.transform = `translate(${Math.round(F.at)}px,${Math.round(F.y)}px)`; F.el.hidden = q.st === 'left'; }
      }
      const sp = (250 + S.t * 3.6) * (S.stumble > 0 ? 0.45 : 1);
      if (S.on && !S.over) {
        S.t += dt; S.dist += sp * dt; S.stumble = Math.max(0, S.stumble - dt);
        S.vy += 1500 * dt; S.y += S.vy * dt; if (S.y > 0) { S.y = 0; S.vy = 0; }
        S.next -= dt;
        if (S.next <= 0 && S.t < GP_RUN_LEN - 2) {
          const r = S.seed();
          if (r < 0.72) S.obs.push({ k: 'h', x: 740, h: 28 + S.seed() * 14 }); else S.obs.push({ k: 't', x: 740, up: S.seed() < 0.6 ? 86 : 16 });
          S.next = 0.85 + S.seed() * 0.95;
        }
        for (const o of S.obs) {
          o.x -= sp * dt;
          const near = o.x > 118 && o.x < 168;
          if (o.k === 'h' && near && !o.done && S.y > -o.h + 6) { o.done = true; o.hit = true; S.faults++; S.stumble = 0.5; gpTone([150], { len: 0.14, vol: 0.05 }); }
          if (o.k === 't' && near && !o.done && Math.abs(-S.y - o.up + 16) < 44) { o.done = true; o.got = true; S.treats++; gpTone([880], { len: 0.09, vol: 0.03 }); }
        }
        S.obs = S.obs.filter(o => o.x > -40 && !o.got);
        if (S.t >= GP_RUN_LEN) finish();
      }
      pv.style.transform = `translateY(${Math.round(S.y)}px) rotate(${S.stumble > 0 ? -8 : S.y < 0 ? -5 : 0}deg)`;
      if (root && root.classList) root.classList.toggle('pt-run', S.on && !S.over);
      const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#bfe2f4'); sky.addColorStop(1, '#f6f2dc'); g.fillStyle = sky; g.fillRect(0, 0, 720, 260);
      g.fillStyle = '#a8cf88'; g.beginPath(); g.moveTo(0, GY); for (let i = 0; i <= 720; i += 30) g.lineTo(i, GY - 34 - 16 * Math.sin((i + S.dist * 0.2) / 90)); g.lineTo(720, GY); g.fill();
      g.fillStyle = '#7fb45a'; g.fillRect(0, GY, 720, 46);
      g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 12; i++) { g.fillRect(((i * 74 - S.dist) % 888 + 888) % 888 - 80, GY + 8, 34, 4); }
      for (const o of S.obs) {
        if (o.k === 'h') { g.fillStyle = '#8a5e36'; g.fillRect(o.x - 15, GY - o.h, 5, o.h); g.fillRect(o.x + 10, GY - o.h, 5, o.h); g.save(); g.translate(o.x, GY - o.h + 2); if (o.hit) g.rotate(0.5); g.fillStyle = '#d8453a'; g.fillRect(-20, -3, 40, 6); g.fillStyle = '#f4f2e8'; g.fillRect(-7, -3, 14, 6); g.restore(); }
        else { g.fillStyle = '#c8803c'; g.beginPath(); g.arc(o.x, GY - o.up, 10, 0, 6.3); g.fill(); g.fillStyle = '#6a4a2c'; for (const [a, b] of [[-3, -3], [3, -1], [-1, 4]]) { g.beginPath(); g.arc(o.x + a, GY - o.up + b, 1.6, 0, 6.3); g.fill(); } }
      }
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(16, 14, 688, 6); g.fillStyle = '#f2b01e'; g.fillRect(16, 14, 688 * Math.min(1, S.t / GP_RUN_LEN), 6);
      g.fillStyle = '#20402a'; g.font = 'bold 15px system-ui'; g.fillText(`Treats ${S.treats}   Knocked ${S.faults}`, 16, 42); if (r) { let i = 0; for (const q of r.others()) { const F = T.get(q.w); if (F) g.fillText(`${q.name}: treats ${F.treats}   knocked ${F.faults}`, 16, 62 + 18 * i++); } }
    });
}
gardenPlayAdd({ id: 'agility', name: 'Pet agility', match: true, asks: 'wants your pet to race theirs', icon: 'footprints', group: 'pet', where: 'fair', blurb: 'Your pet, and a friend’s beside it: one course, three rosettes to win.', status: () => { const b = gpGet('best.run'); return b != null ? `Best round: ${b}` : ''; }, open: _gpRunOpen });

/* ---------- four in a row, against your pet ---------- */
const GP4 = Object.freeze({ W: 7, H: 6 });
function gp4Drop(b, c) { for (let r = GP4.H - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; }
function gp4Line(b, r, c) {
  const v = b[r][c]; if (!v) return null;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [[r, c]];
    for (const s of [1, -1]) { let y = r + dr * s, x = c + dc * s; while (y >= 0 && y < GP4.H && x >= 0 && x < GP4.W && b[y][x] === v) { cells.push([y, x]); y += dr * s; x += dc * s; } }
    if (cells.length >= 4) return cells;
  }
  return null;
}
function _gp4WinAt(b, v) { for (let c = 0; c < GP4.W; c++) { const r = gp4Drop(b, c); if (r < 0) continue; b[r][c] = v; const w = gp4Line(b, r, c); b[r][c] = 0; if (w) return c; } return -1; }
/** The pet's move: wins when it sees it, and blocks only as often as it is paying attention. */
function gp4PetMove(b, focus, rnd) {
  const win = _gp4WinAt(b, 2); if (win >= 0 && rnd() < focus + 0.25) return win;
  const blk = _gp4WinAt(b, 1); if (blk >= 0 && rnd() < focus) return blk;
  const open = []; for (let c = 0; c < GP4.W; c++) if (gp4Drop(b, c) >= 0) open.push(c);
  const scored = open.map(c => { const r = gp4Drop(b, c); b[r][c] = 2; b[r][c] = 0; let s = 3 - Math.abs(3 - c) + rnd() * 5; if (r > 0) { b[r][c] = 2; const give = _gp4WinAt(b, 1) >= 0; b[r][c] = 0; if (give && rnd() < focus) s -= 6; } return [s, c]; });
  scored.sort((x, y) => y[0] - x[0]);
  return scored.length ? scored[0][1] : -1;
}
function _gp4Open() {
  gpStage('Four in a row', (el, close) => {
    const near = withNear(); if (!near) { _gp4Pet(el); return; } el.appendChild(gpEl('p', 'gp-lead', `${near} is here. Play each other at a real table, out in the garden, where anybody can come and watch.`)); const row = gpEl('div', 'gp-row');
    row.append(uiButton({ label: `Against ${near}`, icon: 'users', kind: 'primary', run: () => { close(); setTimeout(() => _gp4Table(), 60); } }), uiButton({ label: 'Against my pet', kind: 'ghost', run: () => { el.textContent = ''; _gp4Pet(el); } })); el.appendChild(row);
  }, { size: 'md' });
}
/** Sit down at a table with it, and call whoever is here to the other stool. */
function _gp4Table() {
  gardenTablesOpen('four'); let n = 0; const tm = setInterval(() => { const T = gtMine(); if (!T && n++ < 24) return; clearInterval(tm); if (T && T.seats.some(q => !q)) for (const w of gpbHere()) gtDo(['ask', T.id, w]); }, 300);
}
function _gp4Pet(el) {
    const pet = gpPet(); if (!pet) { gpNeedPet(el); return; }
    let bond = 1; try { bond = petBondOf(pet.look.species).level; } catch (e) { /* fine */ }
    const night = gardenModel().tod === 'night', focus = Math.max(0.25, Math.min(0.92, 0.45 + bond * 0.06 - (night ? 0.2 : 0)));
    const THINK = night ? ['It yawns, and looks at the wrong side of the board.', 'Its eyes are closing. It puts one in anyway.', 'It has forgotten whose turn it is.'] : ['It stares at the board for a long time.', 'It sniffs one of the pieces.', 'It looks at you to see if you are looking.', 'It puts a paw out, takes it back, and puts it out again.', 'It seems to have a plan. It may not.'];
    const rnd = gardenRand('gp4|' + Date.now());   // clock-ok: a new game each time
    let b = Array.from({ length: GP4.H }, () => Array(GP4.W).fill(0)), turn = 1, done = false, win = null;
    const top = gpEl('div', 'gp-4top'); top.innerHTML = `${gpPetSvg(pet, 70, 'sit', { eyes: 'open', mouth: 'smile' })}<p class="gp-4say" role="status"></p>`;
    const say = (t) => { top.querySelector('.gp-4say').textContent = t; };
    const board = gpEl('div', 'gp-4board'); board.setAttribute('role', 'grid'); board.setAttribute('aria-label', 'The board');
    el.append(top, board);
    const end = (who) => {
      done = true;
      if (who === 1) { const n = Number(gpGet('f4.' + _gdToday(), 0)) + 1; gpSet('f4.' + _gdToday(), n); gpWin('four', { good: .8, won: true }); gpSet('f4wins', Number(gpGet('f4wins', 0)) + 1); say(`You win. ${pet.name} looks at the board as if it had never seen it before.`); gpTone([523, 659, 784]); }
      else if (who === 2) { gpSet('f4loss', Number(gpGet('f4loss', 0)) + 1); gpWin('four', { good: .3 }); say(`${pet.name} wins, and is as surprised as you are.`); try { const P = gpPetMe(); if (P) P.hearts(); } catch (e) { /* fine */ } }
      else { gpWin('four', { good: .5 }); say('Nobody wins. It is a very full board.'); }
      el.appendChild(uiButton({ label: 'Play again', icon: 'rotate-cw', size: 'sm', run: () => { setTimeout(_gp4Open, 0); } }));
    };
    const place = (c, v) => {
      const r = gp4Drop(b, c); if (r < 0) return false;
      b[r][c] = v; win = gp4Line(b, r, c); paint();
      if (win) { end(v); return true; }
      if (b[0].every(Boolean)) { end(0); return true; }
      return true;
    };
    const petTurn = () => {
      say(THINK[Math.floor(rnd() * THINK.length)]);
      setTimeout(() => {
        if (!board.isConnected || done) return;
        place(gp4PetMove(b, focus, rnd), 2);
        gpTone([294], { len: 0.1, vol: 0.03 });
        if (!done) { turn = 1; say('Your turn.'); paint(); }
      }, 900 + rnd() * 900);
    };
    const paint = () => {
      board.textContent = '';
      for (let c = 0; c < GP4.W; c++) {
        const col = gpEl('button', 'gp-4col'); col.type = 'button'; col.disabled = done || turn !== 1 || gp4Drop(b, c) < 0; col.setAttribute('aria-label', `Column ${c + 1}`);
        for (let r = 0; r < GP4.H; r++) { const d = gpEl('i', 'gp-4d' + (b[r][c] ? ' is-' + b[r][c] : '') + (win && win.some(([y, x]) => y === r && x === c) ? ' is-win' : '')); col.appendChild(d); }
        col.onclick = () => { if (turn !== 1 || done) return; if (place(c, 1) && !done) { turn = 2; paint(); petTurn(); } gpTone([440], { len: 0.09, vol: 0.03 }); };
        board.appendChild(col);
      }
    };
    say(`${night ? `${pet.name} is sleepy. ` : ''}You go first: yours are the red ones.`);
    paint();
}
gardenPlayAdd({ id: 'four', name: 'Four in a row', icon: 'gamepad-2', group: 'pet', where: 'fair', blurb: 'Against a friend at a real table, or against your pet, who thinks hard, and worse at bedtime.', status: () => { const w = Number(gpGet('f4wins', 0)), l = Number(gpGet('f4loss', 0)); return w + l ? `You ${w}, your pet ${l}` : ''; }, open: _gp4Open });

/* ---------- birdsong and tunes ---------- */
const GP_NOTES = Object.freeze([523.25, 587.33, 659.25, 783.99, 880]);
const GP_TUNES = Object.freeze([
  { id: 'bird', name: 'Come here, bird', at: 4, seq: [0, 2, 4, 2], words: 'A bird comes to see who is calling.', run() { const ids = ['robin', 'goldfinch', 'blackbird', 'wren', 'sparrow'].filter(x => GL_CREATURE.has(x)); if (!ids.length) return false; return !!gardenLifeSpawn(ids[Math.floor(Math.random() * ids.length)]); } },
  { id: 'pet', name: 'Dance, you', at: 6, seq: [4, 3, 4, 1, 2], words: 'Your pet cannot help itself.', run() { const P = gpPetMe(); if (!P) return false; let n = 3; const go = () => { if (n-- <= 0) { P.sit(); P.busy = 1; if (P.hearts) P.hearts(); return; } P.clip('jump', 700, go); }; P.sit({ eyes: 'happy', mouth: 'open' }); go(); return true; } },
  { id: 'rain', name: 'Small rain', at: 8, seq: [2, 1, 0, 1, 2, 2], once: true, words: 'Once a day, a little rain falls on everything that is thirsty.', run() { const g = _gdG(), m = gardenModel(), now = _gdNow(); let n = 0; for (const p of m.plants) if (p.thirsty && g.plants[p.uid]) { g.plants[p.uid].w = now; n++; } _gdSave(); gpNote(n ? `It rains, a little, on ${n} thirsty plant${n === 1 ? '' : 's'}.` : 'A little rain falls. Nothing was thirsty, but it is nice.'); return true; } },
]);
/* ---------- a duet (94-garden-play-0both.js) ----------
   Together the bells are shared out: each of you has some of them, so the song only comes back if both of you sing. The next note always belongs to
   one of you, so two presses never meet. Rows: song.s  n the round, v '<b sings, y your turn, e over>.<the notes>.<how many are sung>.<since when>.<who sings>.<whose mistake, or ->'
                                                song.b<slot>  a bell somebody rang, n when, v which */
const _gsgDuet = { paid: 0, heard: '', told: '' };
function _gsgRow() { const r = gpbGet('song.s'), m = r && /^([bye])\.([0-4]*)\.(\d+)\.(\d+)\.(\d+)\.(\d|-)$/.exec(r.v); return m ? { id: r.n, ph: m[1], seq: [...m[2]].map(Number), at: Number(m[3]), t0: Number(m[4]), who: [...m[5]].map(Number), bad: m[6] === '-' ? -1 : Number(m[6]) } : null; }
const _gsgSay = (S) => gpbSet('song.s', S.id, [S.ph, S.seq.join(''), S.at, S.t0, S.who.join(''), S.bad < 0 ? '-' : S.bad].join('.'), 90);
/** Whose bell it is: dealt out afresh each round. Somebody who has gone leaves theirs to whoever is still there. */
function _gsgOwner(S, bell) { const w = S.who[(bell + S.id) % S.who.length], at = gpbWho('song'); return w === gpbMe() || at.includes(w) ? w : S.who.find(q => q === gpbMe() || at.includes(q)) ?? gpbMe(); }
const _gsgSing = (S) => .5 + S.seq.length * .48;
const _gsgStars = (n) => (n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0);
gpbOn('song', (k, r, mine) => {
  if (k[0] === 'b' && r && !mine && _gpb.at.has('song')) { const i = Number(r.v); if (i >= 0 && i < 5) { gpTone([GP_NOTES[i]], { force: true, len: .35, vol: .08, type: 'sine' }); const S = _gpb.at.get('song'); if (S.flash) S.flash(i, 180, true); } return; }
  if (k !== 's') return; const S = _gsgRow(); if (!S || S.ph !== 'e' || _gsgDuet.paid === S.id || !S.who.includes(gpbMe())) return; _gsgDuet.paid = S.id;
  const got = Math.max(0, S.seq.length - 1), best = gpBest('song', got), both = S.who.length > 1, sg = 'sg.' + _gdToday(); gpSet(sg, Number(gpGet(sg, 0)) + 1); gpWin('song', { stars: _gsgStars(got), with: S.who, round: 'song' + S.id }); _gsgDuet.told = `${S.bad < 0 ? 'The bird has no more notes. It bows.' : S.bad === gpbMe() ? 'That was not the note.' : gpbName(S.bad) + ' missed one.'} ${both ? 'Together you' : 'You'} sang back ${got}.${best && got ? ' Your best yet.' : ''}`;
});
function _gpSongOpen() {
  gpStage('Birdsong', (el) => {
    const begin = (both) => {
      el.textContent = '';
      el.appendChild(gpEl('p', 'gp-lead', both ? 'A bird sings a little more each time, and the two of you sing it back. The bright bells are yours, the others belong to your friend: listen for the whole song, and come in when it is your note. Get far enough and it teaches you both a tune.' : 'A bird sings a little more each time. Sing it back with the bells, or the keys 1 to 5. Get far enough and it teaches you a tune that does something.'));
      const stage = gpEl('div', 'gp-song'), birdEl = gpEl('div', 'gp-bird'), bells = gpEl('div', 'gp-bells'), line = gpEl('p', 'gp-scoreline'), tunes = gpEl('div', 'gp-tunes'); line.setAttribute('role', 'status');
      birdEl.innerHTML = '<svg viewBox="0 0 64 64" width="72" aria-hidden="true"><path d="M8 52h48" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="34" rx="16" ry="13" fill="#b5764a"/><ellipse cx="29" cy="39" rx="10" ry="8" fill="#e8743c"/><circle cx="42" cy="24" r="9" fill="#b5764a"/><circle cx="45" cy="22" r="1.800" fill="#231a14"/><path d="M50 24l8 1-8 3z" fill="#e8b83c"/><path d="M14 34l-9 8 13-1z" fill="#7a5230"/><path d="M28 47v5M34 47v5" stroke="#6a4a2c" stroke-width="2"/></svg>';
      stage.append(birdEl, bells); el.append(stage, line, tunes);
      const S = { seq: [], at: 0, mode: 'ready', rnd: gardenRand('gps|' + Date.now()), heard: [] };   // clock-ok: a new song each time
      const flash = (i, ms, theirs) => { const b = bells.children[i]; if (!b) return; b.classList.add('is-on'); if (theirs) b.classList.add('is-theirs-on'); setTimeout(() => b.classList.remove('is-on', 'is-theirs-on'), ms || 260); };
      const known = (T) => Number(gpGet('best.song', 0)) >= T.at;
      const paintTunes = () => {
        tunes.textContent = '';
        tunes.appendChild(gpEl('h3', 'gp-h', 'Tunes you know'));
        for (const T of GP_TUNES) {
          const row = gpEl('div', 'gp-tune' + (known(T) ? '' : ' is-locked'));
          if (known(T)) { row.innerHTML = `<b>${esc(T.name)}</b><span class="gp-dots">${T.seq.map(i => `<i data-n="${i + 1}">${i + 1}</i>`).join('')}</span><span class="muted">${esc(T.words)} Play it on the bells.</span>`; }
          else row.innerHTML = `<b>A tune you have not learnt</b><span class="muted">Sing back ${T.at} notes and the bird will teach you.</span>`;
          tunes.appendChild(row);
        }
      };
      const checkTune = () => {
        for (const T of GP_TUNES) {
          if (!known(T)) continue;
          const tail = S.heard.slice(-T.seq.length);
          if (tail.length !== T.seq.length || tail.some((x, i) => x !== T.seq[i])) continue;
          S.heard = [];
          if (T.once) { const k = 'tn.' + T.id + '.' + _gdToday(); if (gpGet(k)) { line.textContent = 'That one works once a day. Try again tomorrow.'; return; } gpSet(k, 1); }
          if (typeof _dialogClose === 'function' && _dialogClose) _dialogClose();
          if (!gpInWorld() || !T.run()) gpNote('Nothing came of it this time. Try it again in your garden, by day.');
          return;
        }
      };
      let sung = '';
      /** The bird sings: once for every time it is its turn, here and there at the same moment. */
      const playback = (seq, key, from) => {
        if (sung === key) return; sung = key; line.textContent = 'Listen.'; birdEl.classList.add('is-sing');
        seq.forEach((n, i) => { const ms = 500 + i * 480 - from * 1000; if (ms > -200) setTimeout(() => { if (!el.isConnected) return; flash(n); gpTone([GP_NOTES[n]], { force: true, len: 0.35, vol: 0.08 }); }, Math.max(0, ms)); });
        setTimeout(() => { if (!el.isConnected) return; birdEl.classList.remove('is-sing'); if (both) paint(); else { S.mode = 'you'; line.textContent = `Your turn: ${seq.length} note${seq.length === 1 ? '' : 's'}.`; } }, Math.max(0, (500 + seq.length * 480) - from * 1000));
      };
      const next = () => { S.seq.push(Math.floor(S.rnd() * 5)); S.mode = 'bird'; S.at = 0; playback(S.seq, 'a' + S.seq.length + Math.random(), 0); };
      /* together */
      const more = (R) => { R.seq.push(Math.floor(Math.random() * 5)); R.ph = 'b'; R.at = 0; R.t0 = gpbDs(); _gsgSay(R); };
      const late = (R) => gpbSince(R.t0) > (R.ph === 'b' ? _gsgSing(R) : 0) + 9;   // (nobody waits long for a friend who has looked away)
      const pressBoth = (i) => {
        gpbSet('song.b' + gpbMe(), gpbDs(), String(i), 5); const R = _gsgRow(); if (!R || R.ph === 'e') { S.heard.push(i); if (S.heard.length > 8) S.heard.shift(); checkTune(); return; }
        if (!R.who.includes(gpbMe()) || R.ph === 'b' && gpbSince(R.t0) < _gsgSing(R) - .25) return; const want = R.seq[R.at]; if (_gsgOwner(R, want) !== gpbMe() && !late(R)) { line.textContent = `That one is ${gpbName(_gsgOwner(R, want))}’s. Wait for yours.`; return; }
        if (i !== want) { R.ph = 'e'; R.bad = gpbMe(); _gsgSay(R); return; } R.ph = 'y'; R.at++; R.t0 = gpbDs(); if (R.at >= R.seq.length) { if (R.seq.length >= 24) { R.ph = 'e'; R.seq.push(0); R.bad = -1; _gsgSay(R); } else more(R); } else _gsgSay(R);
      };
      const paint = () => {
        const R = _gsgRow(), pal = gpbWith('song'), on = R && R.ph !== 'e' && R.who.includes(gpbMe()); startBtn.hidden = !!on; const t = pal ? `Sing with ${pal}` : 'Listen to the bird'; if (!on && startBtn.lastChild && startBtn.textContent.trim() !== t) startBtn.lastChild.textContent = t;
        for (let i = 0; i < 5; i++) bells.children[i].classList.toggle('is-theirs', !!on && _gsgOwner(R, i) !== gpbMe());
        if (!on) { line.textContent = R && R.ph === 'e' && _gsgDuet.paid === R.id ? _gsgDuet.told : pal ? `${pal} is here. Start when you like.` : 'You can play the bells whenever you like.'; if (R && R.ph === 'e') paintTunes(); return; }
        if (R.ph === 'b' && gpbSince(R.t0) < _gsgSing(R)) { playback(R.seq, R.id + '.' + R.seq.length, Math.max(0, gpbSince(R.t0))); return; } const w = _gsgOwner(R, R.seq[R.at]); line.textContent = w === gpbMe() ? `Your note: ${R.at + 1} of ${R.seq.length}.` : late(R) ? `${gpbName(w)} is busy: sing it for them. ${R.at + 1} of ${R.seq.length}.` : `${gpbName(w)}’s note: ${R.at + 1} of ${R.seq.length}.`;
      };
      const press = (i) => {
        flash(i, 180); gpTone([GP_NOTES[i]], { force: true, len: 0.35, vol: 0.08 }); if (both) { pressBoth(i); return; }
        if (S.mode !== 'you') { S.heard.push(i); if (S.heard.length > 8) S.heard.shift(); checkTune(); return; }
        if (S.seq[S.at] !== i) {
          const got = S.seq.length - 1; S.mode = 'ready'; const best = gpBest('song', got), sg = 'sg.' + _gdToday(); gpSet(sg, Number(gpGet(sg, 0)) + 1); gpWin('song', { stars: _gsgStars(got) });
          line.textContent = `The bird tilts its head and starts again. You sang back ${got}.${best && got ? ' Your best yet.' : ''}`;
          paintTunes(); startBtn.hidden = false; return;
        }
        S.at++;
        if (S.at >= S.seq.length) { S.mode = 'wait'; line.textContent = 'Lovely.'; if (S.seq.length >= 1) gpBest('song', S.seq.length); paintTunes(); setTimeout(() => { if (el.isConnected) next(); }, 700); }
      };
      GP_NOTES.forEach((_, i) => { const b = gpEl('button', 'gp-bell gp-bell' + i, String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', `Bell ${i + 1}`); b.onclick = () => press(i); bells.appendChild(b); });
      const keys = (e) => { if (!el.isConnected || !bells.isConnected) { document.removeEventListener('keydown', keys, true); return; } const n = Number(e.key); if (n >= 1 && n <= 5) { e.stopPropagation(); press(n - 1); } };
      document.addEventListener('keydown', keys, true);
      const startBtn = uiButton({ label: 'Listen to the bird', icon: 'bird', kind: 'primary', run: () => {
        if (both) { const who = [gpbMe()].concat(gpbWho('song')).sort((a, b) => a - b).slice(0, 5); gpbAct('sing', 1.2); more({ id: 1 + Math.floor(Math.random() * 999998), seq: [], who, bad: -1 }); return; }
        startBtn.hidden = true; S.seq = []; next();
      } });
      el.insertBefore(startBtn, tunes);
      line.textContent = 'You can play the bells whenever you like.';
      paintTunes(); if (both) { gpbOpen('song', el, { paint, flash }); paint(); const tm = setInterval(() => { if (!bells.isConnected) { clearInterval(tm); return; } const R = _gsgRow(); if (R && R.ph !== 'e' && late(R)) paint(); }, 1500); }
    };
    gpbChoose(el, 'song', { words: '% is here. Sing it together? You share out the bells, and each of you comes in on your own notes. It pays each of you more.', both: 'Sing with %', alone: 'On my own' }, begin);
  }, { size: 'md' });
}
gardenPlayAdd({ id: 'song', name: 'Birdsong', asks: 'wants to sing with you and the bird', icon: 'music', group: 'games', where: 'fair', both: true, blurb: 'Sing back what the bird sings, and learn tunes that do things.', status: () => { const n = GP_TUNES.filter(T => Number(gpGet('best.song', 0)) >= T.at).length; return n ? `${n} of ${GP_TUNES.length} tunes learnt` : ''; }, open: _gpSongOpen });

/* ---------- the patchwork map ---------- */
const GP_LAND = Object.freeze({ M: ['Meadow', '#a9d870'], W: ['Woods', '#4f8a4a'], V: ['Village', '#d8a878'], R: ['River', '#5fa8d8'], F: ['Fields', '#e8d070'] });
const GP_MAP_R = 4, GP_MAP_DECK = 26;
function _gpHexPt(q, r, s) { return [s * 1.5 * q, s * Math.sqrt(3) * (r + q / 2)]; }
const _GP_HEX_NB = Object.freeze([[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]);   // the six sides, clockwise from lower right
function _gpMapDeck(day) {
  const rnd = gardenRand('gpm|' + day), L = Object.keys(GP_LAND), out = [];
  for (let i = 0; i < GP_MAP_DECK; i++) { const a = L[Math.floor(rnd() * L.length)], b = L[Math.floor(rnd() * L.length)], split = 1 + Math.floor(rnd() * 5), rot = Math.floor(rnd() * 6), t = []; for (let k = 0; k < 6; k++) t[(k + rot) % 6] = k < split ? a : b; out.push(t); }
  return out;
}
function _gpTileSvg(q, r, s, t, cls) {
  const [cx, cy] = _gpHexPt(q, r, s), c = (k) => { const a = Math.PI / 180 * (60 * k); return [cx + s * Math.cos(a), cy + s * Math.sin(a)]; };
  let out = `<g class="${cls || ''}">`;
  for (let k = 0; k < 6; k++) { const p = c(k), n = c(k + 1); out += `<path d="M${cx.toFixed(1)} ${cy.toFixed(1)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}L${n[0].toFixed(1)} ${n[1].toFixed(1)}Z" fill="${GP_LAND[t[k]][1]}"/>`; if (t[k] === 'W') { const mx = (cx * 0.4 + p[0] * 0.3 + n[0] * 0.3), my = (cy * 0.4 + p[1] * 0.3 + n[1] * 0.3); out += `<path d="M${mx.toFixed(1)} ${(my - 6).toFixed(1)}l5 9h-10z" fill="#2f5f3a"/>`; } if (t[k] === 'V') { const mx = (cx * 0.4 + p[0] * 0.3 + n[0] * 0.3), my = (cy * 0.4 + p[1] * 0.3 + n[1] * 0.3); out += `<path d="M${(mx - 4).toFixed(1)} ${(my + 3).toFixed(1)}v-5l4-3 4 3v5z" fill="#f4e6d0" stroke="#a8603a" stroke-width=".8"/>`; } }
  return out + '</g>';
}
/* Together it is one country, laid in turns (94-garden-play-0both.js). Rows: map.s  n the round, v '<the day>.<who lays: their slots>'
   map.p-<n>  the n-th piece (no slot in it: it is whoever's turn it is), n '<turned 0-5><r + 9><q + 9 in two digits each><slot>', for this round v
   map.h<slot>  where somebody is holding theirs just now. */
const _gmp = { paid: 0, told: '' };
function _gmpRow() { const r = gpbGet('map.s'), m = r && /^(\d{8})\.(\d+)$/.exec(r.v); return m ? { id: r.n, day: m[1], who: [...m[2]].map(Number) } : null; }
function _gmpLaid(R) { const out = []; for (let i = 0; i < GP_MAP_DECK; i++) { const r = gpbGet('map.p-' + i); if (!r || r.v !== String(R.id)) break; out.push({ w: r.n % 10, q: Math.floor(r.n / 10) % 100 - 9, r: Math.floor(r.n / 1000) % 100 - 9, rot: Math.floor(r.n / 1e5) % 10 }); } return out; }
const _gmpStars = (n) => (n >= 75 ? 3 : n >= 55 ? 2 : n >= 32 ? 1 : 0);
function _gpMapOpen() {
  gpStage('Patchwork map', (el) => {
    const begin = (both) => {
      el.textContent = ''; const day = _gdToday(), key = (q, r) => q + ',' + r, S = 30, me = gpbMe();
      let deck = _gpMapDeck(day), cells = new Map(), at = 0, rot = 0, score = 0, hover = null, over = false, mine = [], seenAt = -1, turnT = 0, last = null, paidLine = '';
      el.appendChild(gpEl('p', 'gp-lead', both ? 'Grow one little country together, a piece each in turn. Every side that matches its neighbour scores for both of you. A piece that matches all round scores extra.' : 'Grow a little country, one piece at a time. Every side that matches its neighbour scores. A piece that matches all round scores extra. Everyone gets the same pieces today.'));
      const wrap = gpEl('div', 'gp-map'), side = gpEl('div', 'gp-mapside'); el.appendChild(wrap);
      const turned = (t, n) => t.map((_, i) => t[(i - n + 60) % 6]), cur = () => (deck[at] ? turned(deck[at], rot) : null);
      const gain = (q, r, t) => { let m = 0, n = 0; _GP_HEX_NB.forEach(([dq, dr], k) => { const o = cells.get(key(q + dq, r + dr)); if (!o) return; n++; if (o[(k + 3) % 6] === t[_gpSideIdx(k)]) m++; }); return { pts: m * 2 + (n === 6 && m === 6 ? 5 : 0), m, n }; };
      const open = () => { const out = []; if (!cells.size) return [[0, 0]]; const seen = new Set(); for (const k of cells.keys()) { const [q, r] = k.split(',').map(Number); for (const [dq, dr] of _GP_HEX_NB) { const a = q + dq, b = r + dr, kk = key(a, b); if (!cells.has(kk) && !seen.has(kk) && Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) <= GP_MAP_R) { seen.add(kk); out.push([a, b]); } } } return out; };
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const size = (GP_MAP_R * 1.5 + 1.2) * S; svg.setAttribute('viewBox', `${-size} ${-size} ${size * 2} ${size * 2}`); svg.setAttribute('class', 'gp-mapsvg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Your map');
      wrap.append(svg, side);
      /** The country as it stands, from what has been laid (mine alone, or the rows). */
      const read = () => {
        const R = both ? _gmpRow() : null, L = both ? R ? _gmpLaid(R) : [] : mine; cells = new Map(); score = 0; at = 0; last = null;
        if (both && R) deck = _gpMapDeck(R.day + R.id);
        for (const p of L) { if (cells.has(key(p.q, p.r)) || !deck[at]) break; const t = turned(deck[at], p.rot); score += gain(p.q, p.r, t).pts; cells.set(key(p.q, p.r), t); last = p; at++; }
        over = at >= GP_MAP_DECK || cells.size > 0 && !open().length; if (at !== seenAt) { if (seenAt >= 0 && last && last.w !== me) { gpTone([523, 659], { gap: .07, len: .16, vol: .04 }); hover = null; rot = 0; } seenAt = at; turnT = performance.now(); } return R;
      };
      /** In turns; who has gone, or thinks for more than a quarter of a minute, holds nobody up. */
      const turn = (R) => { if (!both) return me; if (!R) return -1; const w = R.who[at % R.who.length]; return w === me || !gpbWho('map').includes(w) || performance.now() - turnT > 15000 && R.who.includes(me) ? R.who.includes(me) ? me : -1 : w; };
      const start = () => { const who = [me].concat(gpbWho('map')).sort((a, b) => a - b); gpbSet('map.s', 1 + Math.floor(Math.random() * 999998), day.replace(/-/g, '') + '.' + who.join(''), 7200); hover = null; rot = 0; seenAt = -1; paint(); };
      const end = (R) => {
        const id = both ? R.id : 1; if (both && !R.who.includes(me)) return 'All laid.'; if (paidLine) return paidLine; if (both && _gmp.paid === id) return _gmp.told; const b = gpBest('map', score); gpWin('map', { stars: _gmpStars(score), with: both ? R.who : [], round: both ? 'map' + R.id : '' }); gpSet('map.' + day, Math.max(score, Number(gpGet('map.' + day, 0))));
        paidLine = `All laid.${b ? ' Your best map yet.' : ''}`; if (both) { _gmp.paid = id; _gmp.told = paidLine; } return paidLine;
      };
      const paint = () => {
        const R = read(), T = turn(R), my = T === me; let h = '';
        for (const [k, t] of cells) { const [q, r] = k.split(',').map(Number); h += _gpTileSvg(q, r, S - 0.5, t); }
        if (both && last && !over) { const [x, y] = _gpHexPt(last.q, last.r, S); h += `<circle class="gp-maplast" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`; }
        if (both && R && !over && !my) for (const [k, q] of gpbRows('map.h')) if (Number(k) === T && q.v === String(R.id)) { const p = { q: Math.floor(q.n / 10) % 100 - 9, r: Math.floor(q.n / 1000) % 100 - 9, rot: Math.floor(q.n / 1e5) % 10 }; if (!cells.has(key(p.q, p.r)) && deck[at]) h += _gpTileSvg(p.q, p.r, S - .5, turned(deck[at], p.rot), 'gp-ghost'); }   // (where your friend is trying theirs)
        if (!over && my) for (const [q, r] of open()) { const [x, y] = _gpHexPt(q, r, S); const on = hover && hover[0] === q && hover[1] === r; if (on && cur()) h += _gpTileSvg(q, r, S - 0.5, cur(), 'gp-ghost'); h += `<circle class="gp-spot${on ? ' is-on' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${S * 0.8}" data-q="${q}" data-r="${r}"/>`; }
        svg.innerHTML = h;
        side.textContent = '';
        if (both && !R) { const pal = gpbWith('map'); side.appendChild(gpEl('p', 'gp-with', pal ? `${pal} is here. Lay the first piece when you like.` : 'Your friend can come in at any time. You can begin.')); side.appendChild(uiButton({ label: pal ? `Begin with ${pal}` : 'Begin', icon: 'map', kind: 'primary', run: start })); return; }
        const sc = gpEl('div', 'gp-mapscore'); sc.innerHTML = `<b>${score}</b><span>points</span>`; side.appendChild(sc);
        if (over) { side.appendChild(gpEl('p', '', end(R))); side.appendChild(uiButton({ label: 'Start again', icon: 'rotate-cw', size: 'sm', run: () => { if (both) start(); else { mine = []; paidLine = ''; hover = null; rot = 0; seenAt = -1; paint(); } } })); return; }
        if (both && !R.who.includes(me)) { side.appendChild(uiButton({ label: 'Lay a piece too', icon: 'users', kind: 'primary', run: () => { const q = _gmpRow(); if (q && !q.who.includes(me)) gpbSet('map.s', q.id, _gmpRow().day + '.' + q.who.concat(me).sort((a, b) => a - b).join(''), 7200); paint(); } })); return; }
        if (both) side.appendChild(gpEl('p', 'gp-with', my ? 'Your piece.' : `${gpbName(T)} is laying one.`));
        side.appendChild(gpEl('p', 'muted', `${GP_MAP_DECK - at} pieces left`));
        const pv = gpEl('div', 'gp-mapnext'); pv.innerHTML = `<svg viewBox="-34 -32 68 64" width="96" aria-hidden="true">${_gpTileSvg(0, 0, 30, cur())}</svg>`; side.appendChild(pv);
        if (my) side.appendChild(uiButton({ label: 'Turn it', icon: 'rotate-cw', size: 'sm', kbd: 'R', run: spin }));
        if (my && hover && cur()) { const G = gain(hover[0], hover[1], cur()); side.appendChild(gpEl('p', 'muted', G.n ? `Here: ${G.m} of ${G.n} sides match, ${G.pts} points` : 'The first piece can go anywhere')); }
        const key2 = gpEl('div', 'gp-mapkey'); key2.innerHTML = Object.values(GP_LAND).map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join(''); side.appendChild(key2);
      };
      const pack = (q, r) => rot * 1e5 + (r + 9) * 1000 + (q + 9) * 10 + me; let saidH = 0;
      const tell = () => { const R = both && hover ? _gmpRow() : null; if (!R) return; clearTimeout(saidH); saidH = setTimeout(() => { if (hover && el.isConnected) gpbSet('map.h' + me, pack(hover[0], hover[1]), String(R.id), 20); }, 220); };
      const spin = () => { rot = (rot + 1) % 6; tell(); paint(); };
      svg.addEventListener('pointermove', (e) => { const c = e.target.closest && e.target.closest('.gp-spot'); const nw = c ? [Number(c.dataset.q), Number(c.dataset.r)] : hover; if (c && (!hover || hover[0] !== nw[0] || hover[1] !== nw[1])) { hover = nw; tell(); paint(); } });
      svg.addEventListener('click', (e) => {
        const c = e.target.closest && e.target.closest('.gp-spot'); if (!c) return; const R = read(); if (over || turn(R) !== me) { paint(); return; }
        const q = Number(c.dataset.q), r = Number(c.dataset.r), t = cur(), G = gain(q, r, t); if (!t || cells.has(key(q, r))) { paint(); return; }
        if (both) gpbSet('map.p-' + at, pack(q, r), String(R.id), 7200); else mine.push({ q, r, rot, w: me }); rot = 0; hover = null; gpbAct('writeon', .9);
        gpTone(G.pts >= 6 ? [659, 784, 988] : G.pts ? [523, 659] : [392], { gap: 0.07, len: 0.16, vol: 0.04 }); paint();
      });
      const keys = (e) => { if (!el.isConnected || !svg.isConnected) { document.removeEventListener('keydown', keys, true); return; } if ((e.key === 'r' || e.key === 'R') && !over) { e.stopPropagation(); spin(); } };
      document.addEventListener('keydown', keys, true);
      if (both) { gpbOpen('map', el, { paint }); const tm = setInterval(() => { if (!svg.isConnected) { clearInterval(tm); return; } const R = _gmpRow(); if (R && !over && turn(R) === me && !svg.querySelector('.gp-spot')) paint(); }, 1000); }   // (a turn that has come to you because your friend was away)
      paint();
    };
    gpbChoose(el, 'map', { words: '% is here. Grow one country together? You lay a piece each in turn, you see where the other is trying theirs, and it pays each of you more.', both: 'One country with %', alone: 'On my own' }, begin);
  });
}
/** Which of a tile's six painted wedges faces neighbour k: wedges start at angle 0 and go clockwise; a neighbour sits across the wedge whose middle points at it. */
function _gpSideIdx(k) { return k; }
gardenPlayAdd({ id: 'map', name: 'Patchwork map', asks: 'wants to lay a map with you', icon: 'map', group: 'games', where: 'fair', both: true, blurb: 'A quiet puzzle: lay pieces to grow a little country.', status: () => { const t = gpGet('map.' + _gdToday()); const b = gpGet('best.map'); return t ? `Today: ${t}` : b ? `Best: ${b}` : ''; }, open: _gpMapOpen });
