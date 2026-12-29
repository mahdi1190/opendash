/* ============================================================
   WHAT STANDS IN THE GARDEN IS SEEN BY BOTH (docs/dev/GARDEN_TOGETHER.md section 34). Some modules only run in your own garden: what a gate asks for, a way that
   opens from one side, the flag on the post box, somebody who has come to call. Their things stand in the world all the same, so a friend beside you must see them,
   and one who comes later too. The garden's own page says once a second which of them stand where: 'ls.<id>' in the shared world, n what state it is in, v "x,y"
   (and for a traveller which story he is from). A visitor's page makes the same thing from its own tables: no words and no drawings travel. Only to look at: who finds it
   and keeps it is the garden's owner, as before. A new thing of this sort is one more row of _GLS.
   ============================================================ */
const _gls9 = { S: new Map() };
/** [its id, what it is made of here (match, row) -> a sprite's fields or null, what to say besides where it stands (sprite) -> [n, more]] */
const _GLS = [
  [/^wg-([a-z0-9-]+)$/, (m) => { const f = GARDEN_GATE_FINDS.find(r => r.id === m[1]); if (!f) return null; const who = f.who && _wgtWho(f.who), it = GARDEN_GATE_ITEMS[f.gives]; return { svg: _wgtArt(f), label: who ? who.name : 'Something glinting', _wgName: it ? it.name : '', hitUp: who ? 14 : 8 }; }],
  [/^sc-([a-z0-9-]+)$/, (m, r) => { const s = GARDEN_ORCHARD_SHORTCUTS.find(q => q.id === m[1]); return s ? { svg: _gscArt(s.id, r.n === 2), label: s.name } : null; }, (S) => [S._open ? 2 : 1]],
  [/^gld-(dig|cart|f\d+(winter|spring|summer|autumn))$/, (m) => m[1] === 'dig' ? { svg: _gldDigArt(), label: 'Something is buried here' } : m[1] === 'cart' ? { svg: _gldCartArt(), label: 'The weekend cart', hitUp: 18 } : { svg: _gldForageArt(m[2]), label: 'Something to pick' }],
  [/^wd-lamp-[0-5]$/, (m, r) => ({ svg: _wdLampSvg(), label: 'A lamp across the water', hit: .7, hitUp: 22, says: r.n === 2 ? 'A small lamp for a friend. It is lit: they have been about today.' : 'A small lamp for a friend. It is out for now.' }), (S) => [S.lit ? 2 : 1]],
  [/^wd-cairn$/, () => null, (S) => [S.stones || 0]],   // (a friend's page has its own, that a stone can be put on: 94-garden-wonder-7friends.js. Here only how many)
  [/^wd-flag$/, () => ({ svg: '<path d="M0.6 0h10l-2.4 3.2l2.4 3.2h-10z" fill="#d8402f"/>', label: 'Post' })],
  [/^wd-pot$/, () => ({ svg: GART.P('#2a2a30', 'M-8 -10C-10 -3 -6 0 0 0C6 0 10 -3 8 -10z'), label: 'Where the rainbow ends' })],
  [/^wd-tuft\d$/, () => ({ svg: GART.S('#6e9a48', 1.6, 'M-7 0Q-9 -9 -6 -16M-3 0Q-3 -10 0 -18M3 0Q5 -9 7 -15'), label: '' })],
  [/^wd-early-gift$/, () => ({ svg: _wdgArt(), label: 'A starter kit' })],
  [/^gfh-banner$/, () => ({ svg: _gfhBannerSvg(), label: 'Welcome home!', hitUp: 60 })],
  [/^wd-snail$/, () => ({ svg: _wdSnailSvg(), label: 'Perpetua, with the post', folk: true })],
  [/^wt-trav$/, (m, r) => { const k = r.v.split(',')[2] || '', i = k.indexOf('.'), s = WD_TALE_BY.get(k.slice(0, i)), b = s && s.steps.find(q => q.id === k.slice(i + 1)); if (!b) return null; const look = Object.assign({ id: 'traveller' }, WD_TALE_TRAVELLER_LOOK, b.look || {}); return { look, svg: gardenActorSized(_wdFolkArt(look)), label: b.name || 'A traveller', hitUp: 16, folk: true }; }, () => [1, _wt.trav ? _wt.trav.key : '']],
  [/^wt-([a-z0-9-]+)$/, (m) => { const r = WD_TALE_RESIDENTS.get(m[1]); return r ? { look: r.look || { id: r.id, kind: r.kind }, svg: gardenActorSized(r.art()), label: r.name, hitUp: 16, folk: true } : null; }],
  [/^wd-([a-z0-9-]+)$/, (m) => { const row = WD_FOLK_ROW.get(m[1]); return row ? { row, svg: _wdFolkMarkup(row, false), label: row.name, hitUp: 16, folk: true } : null; }, (S) => S.row ? [1] : null],
];
const _glsOf = (id) => { for (const q of _GLS) { const m = q[0].exec(id); if (m) return [q, m]; } return null; };
const _glsAt = (r) => { const a = /^(\d{1,3}\.\d),(\d{1,3}\.\d)(?:,[A-Za-z0-9_.-]{0,40})?$/.exec(r.v || ''); return a && +a[1] < GARDEN_WORLD.roomX && +a[2] < GARDEN_WORLD.rows ? [+a[1], +a[2]] : null; };
/** (the garden's own page) Which of them stand, and where. What has not changed is not said again. */
function _glsSay() {
  const on = new Set();
  for (const S of _gwSprites) {
    const id = String(S.id || ''), q = !S.simulationOnly && S.svg && S.x >= 0 && S.y >= 0 && S.x < GARDEN_WORLD.roomX && _glsOf(id); if (!q || on.has(id) || on.size >= 60) continue;
    const say = q[0][2] ? q[0][2](S) : [1]; if (!say) continue; on.add(id); coSet('ls.' + id, say[0], { v: S.x.toFixed(1) + ',' + S.y.toFixed(1) + (say[1] ? ',' + say[1] : '') });
  }
  for (const [id] of coAll('ls')) if (!on.has(id)) coDel('ls.' + id);
}
/** (a friend's page) The same things in the same places. */
function _glsMake() {
  const rows = coLinked() && _ow.ready ? coAll('ls') : [], want = new Set();
  for (const [id, r] of rows) {
    const at = _glsAt(r), q = at && _glsOf(id); if (!q) continue; want.add(id); let S = _gls9.S.get(id); const look = r.n + '|' + (r.v.split(',')[2] || '');
    if (S && (S.lookOf !== look || !_wd.sprites.has(S))) { S.remove(); S = null; }
    if (S) { S.tx = at[0]; S.ty = at[1]; continue; }
    let f = null; try { f = q[0][1](q[1], r); } catch (e) { f = null; } if (!f) { _gls9.S.delete(id); continue; }
    const folk = f.folk, mine = Object.assign({ hit: .8, hitUp: 8 }, f, { id, x: at[0], y: at[1], tx: at[0], ty: at[1], lookOf: look, cursor: 'hand', update: _glsStep, onClick: () => wdWhisper(f.says ? f.says : folk ? 'They have come to see ' + _gdvFirst() + '.' : 'That one is for ' + _gdvFirst() + '.', 3000) });
    if (!folk) mine.still = true; if (!mine.label) mine.hit = 0; _gls9.S.set(id, wdSprite(mine));
  }
  for (const [id, S] of _gls9.S) if (!want.has(id)) { S.remove(); _gls9.S.delete(id); }
}
/** It is said where they are once a second: they walk there in that time. */
function _glsStep(dt, S) {
  const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy); if (!(d > .004)) return; if (d > 8) { S.x = S.tx; S.y = S.ty; return; }
  const k = Math.min(1, dt * Math.max(.25, S.pace = Math.max(d, (S.pace || 0) * (1 - dt * .8))) / d); S.x += dx * k; S.y += dy * k; if (Math.abs(dx) > .02) S.face = dx > 0 ? 1 : -1;
}
coOn('ls', { ok: () => false });   // (what stands in a garden, its own page says)
wdMod({ id: 'both-see', visit: true, fun: false, home: true, begin() { _gls9.S.clear(); }, tick(m) { if (m.visit) _glsMake(); else if (coLinked()) _glsSay(); }, end() { _gls9.S.clear(); } });
