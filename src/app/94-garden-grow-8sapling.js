/* ============================================================
   GROW SOMETHING NEW, a sapling for the long job (FUN-ROADMAP Phase 5, G3: the real-work thank-you). Start a big task on the
   dashboard, one with three or more steps, and within a day a letter comes from Tam with a potted sapling in it. Plant it where
   trees grow: an apple, a pear, a plum or a cherry. Each step you tick and each focus session on that task grows it; if the work
   stalls, the tree waits (it never wilts and never asks). When the task is done it blossoms, and you name it: a little plate at its
   foot, and its fruit is a variety nobody else has ("Patient Pears").
     gardenGrowSapState(pl, def, ctx)   (H1b) a sapling's growth from the work it stands for, never below the stage it reached
     gardenGrowLetterDue(m)             (H25) Tam's letter for a long job that has no sapling yet (one a day at most)
     gardenGrowPlantSap(item, x, y, sp) plant it (Undo, as a seed); the choice of four trees comes first
     gardenGrowSapTick(m)               the highest stage it reached is kept; done, the blossom morning and the name card
     gardenGrowNameTree(uid)            the name card: eight names, or your own
   PRIVATE BY DESIGN: the garden keeps only a number made from the task's id (gardenHash), read on this device. No title, step, note,
   stream or date of a task ever goes into the garden, a letter, the snapshot or a friend's screen; friends see a tree and the name
   you chose. The Garden menu has "Saplings for long jobs: On / Off" (wd 'gw.set'.sap): off stops the letters; saplings stay.
   Saved: plant fields sap (the number), sk (the highest stage), sf (the day it flowered), sn (its name); wd 'gw.so' (the last
   offer's day), wd 'gw.vf.<plant>' { n, left } (the variety: jars from its fruit take its name), wd 'gw.set'.
   ============================================================ */
const _gwsap = { at: 0, map: null, naming: '' };
function _gwtOn() { const s = _gdG().wd['gw.set']; return !(s && typeof s === 'object' && s.sap === 0); }
function _gwtHash(id) { return gardenHash('sap|' + id).toString(36); }
/** The long jobs on this device by their number: Map(h -> task), built at most once a minute. */
function _gwtJobs() {
  const now = Date.now();   // clock-ok: only paces the work
  if (_gwsap.map && now - _gwsap.at < 60000) return _gwsap.map;
  const out = new Map();
  try {
    const list = typeof state !== 'undefined' && state && Array.isArray(state.custom) ? state.custom : [];   // (the task list, as the game reads it: 92-game-1core.js)
    for (const t of list) if (t && t.id && typeof _gmIsBoss === 'function' && _gmIsBoss(t)) out.set(_gwtHash(t.id), t);
  } catch (e) { /* no tasks here (a friend's copy, the assistant's engine) */ }
  _gwsap.map = out; _gwsap.at = now;
  return out;
}
function _gwtStatus(t) { try { return typeof statusOf === 'function' ? statusOf(t.id) : (state.statuses || {})[t.id] || 'todo'; } catch (e) { return 'todo'; } }
/** How far the job has come, 0..1, or null (the task is gone, or will not be done: the tree grows by time like any tree). */
function _gwtWork(h) {
  const t = _gwtJobs().get(h); if (!t || t.resolution === 'wontdo') return null;
  if (_gwtStatus(t) === 'done') return 1;
  const subs = Array.isArray(t.subtasks) ? t.subtasks : [], part = subs.length ? subs.filter(s => s && s.done).length / subs.length : 0;
  let min = 0; try { const st = typeof gameStats === 'function' ? gameStats() : null; for (const s of (st && st.focus && st.focus.list) || []) if (s && s.t === t.id) min += (Number(s.ms) || 0) / 60000; } catch (e) { min = 0; }
  return Math.min(0.999, Math.max(part, Math.min(1, min / GROW_SAPLING.focusMin)));
}
/** (H1b) a sapling's state: stage 2 while the job is young, 3 as it comes on, 4 (and its fruit, as any tree) when it is done. */
function gardenGrowSapState(pl, def, ctx) {
  if (!pl || !pl.sap || !def || !GROW_SAPLING.species.includes(def.id)) return null;
  const sk = Math.max(0, Math.min(4, Number(pl.sk) || 0));
  if (sk >= 4) return null;   // (flowered: the tick set its planting back so it stands grown; a tree like any other from here, fruit and all)
  const now = ctx.now, work = _gwtWork(String(pl.sap));
  if (work == null) return null;   // (the job is gone from the list, or will not be done: it grows by time like any tree)
  const stage = work >= 1 ? 4 : Math.max(sk, work < GROW_SAPLING.stage3 ? 2 : 3);
  return { stage, hours: gardenHoursFor(def, stage), thirsty: false, dry: 0, lastWater: now, ripe: stage >= 4 && !!def.yield, overgrown: false, inSeason: true, nextIn: null, variant: Math.max(0, Math.min(7, Number(pl.v) || 0)), sapling: true };
}
/** (from gardenGrowHue, H1) the model's tree: its name, and its blossom for the first days after its job was done. */
function gardenGrowSapItem(it, pl, today) {
  if (!pl || !pl.sap) return;
  it.sap = 1; if (pl.sn) it.sn = String(pl.sn);
  if (pl.sf && today && it.stage >= 4 && today <= _gdAddDays(String(pl.sf), GROW_SAPLING.blossomDays)) it.bs = 'spring';
}

/* ---------- Tam's letters ---------- */
function _gwtSaplings(g) { return Object.values(g.plants || {}).filter(p => p && p.sap && !p._packed); }
function gardenGrowSapLetter(h) {
  return { id: 'gw-sap.' + h, from: 'Tam', grow: 'sap', sap: h, text: ['For the long job.', 'Plant it where you’ll pass it. It grows when the job does, and not before, and it does not mind waiting. Neither do I.', 'There is no hurry. Trees know.'], sign: 'Tam' };
}
/** (H25) one letter a day at most, while the setting is on: a long job with no sapling yet, and fewer than three saplings growing. */
function gardenGrowLetterDue(m) {
  try {
    if (!m || m.visit || !_gwtOn()) return null;
    const g = _gdG(), W = g.wd, PW = typeof _wdG === 'function' ? _wdG() : {};
    if (W['gw.so'] === m.today) return null;
    const growing = _gwtSaplings(g).filter(p => !(Number(p.sk) >= 4)).length; if (growing >= GROW_SAPLING.max) return null;
    const have = new Set(_gwtSaplings(g).map(p => String(p.sap)));
    for (const [k, n] of Object.entries(gardenWallet().items || {})) if (n >= 1 && /^sap:/.test(k)) have.add(k.slice(4));
    for (const [h, t] of _gwtJobs()) {
      if (have.has(h) || PW['l.gw-sap.' + h] || _gwtStatus(t) === 'done' || t.resolution === 'wontdo') continue;
      W['gw.so'] = m.today;
      return gardenGrowSapLetter(h);
    }
  } catch (e) { /* no letter today */ }
  return null;
}
/** The sapling letters that came (so they can be read again in Keepsakes). */
function gardenGrowLettersHad() {
  try { const PW = typeof _wdG === 'function' ? _wdG() : {}; return Object.keys(PW).map(k => /^l\.gw-sap\.([a-z0-9]{1,12})$/.exec(k)).filter(Boolean).map(mm => gardenGrowSapLetter(mm[1])); } catch (e) { return []; }
}

/* ---------- planting ---------- */
function _gwtSapSvg(px) {
  return `<svg class="gd-ico gw-sap-ico" viewBox="-24 -54 48 58" width="${px || 34}" height="${px || 34}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="2" rx="16" ry="3.4" fill="#3a2a18" opacity=".2"/><path d="M-13 -14H13L10 1H-10Z" fill="#c8744a"/><path d="M-13 -14H-6L-7 1H-10Z" fill="#e0905e" opacity=".8"/><rect x="-14.6" y="-17" width="29.2" height="4.4" rx="1.4" fill="#b0603a"/><ellipse cx="0" cy="-15.6" rx="11" ry="2" fill="#5a3e26"/><path d="M0 -15V-40" stroke="#8a6a44" stroke-width="2.4"/><path d="M4 -15V-48" stroke="#d8c8a0" stroke-width="1.4"/><path d="M0 -30l4 0" stroke="#c8a870" stroke-width="1.2"/><path d="M0 -26q-9 -2 -12 -9q8 0 12 6zM0 -34q8 -3 11 -10q-8 1 -11 7zM0 -40q-5 -5 -4 -11q5 4 4 11z" fill="#6a9a44"/><path d="M0 -26q-7 -2 -10 -7q6 1 10 5z" fill="#8aba5a" opacity=".8"/></svg>`;
}
function gardenGrowSapItemName(item) { return /^sap:/.test(String(item || '')) ? 'A sapling for the long job' : ''; }
function gardenGrowSapItemSvg(item, px) { return /^sap:/.test(String(item || '')) ? _gwtSapSvg(px) : ''; }
/** (H21) a sapling in your bag: plant it on this spot, if a fruit tree grows here. */
function _gwtSpotItems(cell, m) {
  if (!cell || m.visit) return [];
  const k = Object.keys(m.wallet.items || {}).find(x => /^sap:[a-z0-9]{1,12}$/.test(x) && m.wallet.items[x] >= 1); if (!k) return [];
  const ok = GROW_SAPLING.species.filter(sp => { const d = gardenPlant(sp); return d && !_gdPlaceOk(m, d, cell.x, cell.y, 'plant'); });
  if (!ok.length) return [];
  return [{ svg: _gwtSapSvg(34), n: 1, label: 'Plant the sapling for the long job here', cls: 'is-go', run: () => gardenGrowSapChoose(k, cell.x, cell.y, ok) }];
}
/** (build2 hands) a sapling in your hands: E plants it on the square in front of you, if a fruit tree grows there. */
function gardenGrowSapHandRow(item) {
  try {
    if (typeof _gw === 'undefined' || !_gw.on) return null;
    const m = gardenHere(); if (!m || m.visit) return null;
    const at = typeof _gwmLanding === 'function' ? _gwmLanding(m) : { x: _gw.px, y: _gw.py + 0.7 }, x = Math.floor(at.x), y = Math.floor(at.y);
    const ok = GROW_SAPLING.species.filter(sp => { const d = gardenPlant(sp); return d && !_gdPlaceOk(m, d, x, y, 'plant'); });
    if (!ok.length) return null;
    return { key: 'gw:sap', src: 'gw:sap', act: 'gw', words: 'Plant the sapling here', name: '', x: x + 0.5, y: y + 0.5, run: () => { gardenGrowSapChoose(item, x, y, ok); return true; } };
  } catch (e) { return null; }
}
/** The choice: four trees, in big pictures. */
function gardenGrowSapChoose(item, x, y, ok) {
  if (typeof openDialog !== 'function') return false;
  try { gardenBubbleClose(); } catch (e) { /* none */ }
  openDialog({
    title: 'What will it be?', size: 'md', className: 'gd-popup gw-sapchoose', keepOnOutside: false,
    body(el, close) {
      el.classList.add('gd-body', 'gw-sapchoose-body');
      el.appendChild(gpEl('p', 'gj-hand gw-larder-lead', 'Tam’s sapling can grow into any of these. It will stand staked and wait for the job, then flower when it is done.'));
      const row = el.appendChild(gpEl('div', 'gw-sapgrid'));
      for (const sp of GROW_SAPLING.species) {
        const d = gardenPlant(sp); if (!d) continue;
        const b = row.appendChild(gpEl('button', 'gw-sapbtn')); b.type = 'button'; b.disabled = !ok.includes(sp);
        let art = ''; try { art = gardenIconSvg(sp, { kind: 'plant', stage: 4, px: 110, season: 'spring' }); } catch (e) { art = ''; }
        b.innerHTML = `<span class="gw-sapbtn-art">${art}</span><b>${esc(String(d.name).replace(/ tree$/i, ''))}</b>${ok.includes(sp) ? '' : '<small class="muted">not on this spot</small>'}`;
        b.onclick = () => { const r = gardenGrowPlantSap(item, x, y, sp); if (r && r.ok) { close(); gardenMessage(r.msg, { ambient: true, source: 'gw-sap', icon: 'sprout' }); } else if (r && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-sap', icon: 'sprout' }); };
      }
    },
  });
  return true;
}
function gardenGrowPlantSap(item, x, y, sp) {
  if (typeof gardenVisitOn === 'function' && gardenVisitOn()) return _gdNo('Plant it at home');
  const h = String(item || '').replace(/^sap:/, ''); if (!/^[a-z0-9]{1,12}$/.test(h) || gardenHas('sap:' + h) < 1) return _gdNo('No sapling to plant');
  const def = gardenPlant(sp); if (!def || !GROW_SAPLING.species.includes(sp)) return _gdNo('Pick a tree');
  const m = gardenModel(), why = _gdPlaceOk(m, def, x, y, 'plant'); if (why) return _gdNo(why);
  const g = _gdG(), uid = _gdUid('p'), day = m.today, lk = 'p.' + day + '.' + uid, mark = _gdMark([['plants', uid], ['led', lk], ['disc', def.id]]);
  g.plants[uid] = { p: sp, x, y, t: m.now, w: m.now, v: 0, sap: h, sk: 2 };
  g.led[lk] = { d: day, k: 'p', i: { ['sap:' + h]: -1 }, x: _gwcXp(g, day, GROW_SAPLING.xp.planted), n: 1 };
  if (!g.disc[def.id]) g.disc[def.id] = day;
  _gdEmit('plant', { id: sp, x, y });
  return _gdDone(`Planted. It stands staked: it grows as the job does.`, 'planting a sapling', mark, { icon: 'sprout' });
}

/* ---------- the tick: the highest stage, the blossom morning, the name card ---------- */
function gardenGrowSapTick(m) {
  const g = _gdG(), moments = []; let changed = false;
  for (const p of m.plants || []) {
    const rec = g.plants[p.uid]; if (!rec || !rec.sap) continue;
    if (p.stage > (Number(rec.sk) || 0)) { rec.sk = Math.min(4, p.stage); changed = true; }
    if (p.stage >= 4 && !rec.sf) {
      // flowered: from now on a tree like any other, so its planting is set back far enough that it stands grown whatever the season or
      // the ground (a slow tree's speed is about a third of a quick one's), with a fresh trim and a drink, and its stage is kept for good
      rec.sf = m.today; rec.sk = 4; rec.t = Math.min(Number(rec.t) || m.now, m.now - (gardenHoursFor(p.def, 4) + 2) * _GD_H / 0.3); rec.pr = m.now; rec.w = m.now; changed = true;
      moments.push({ kind: 'grow', icon: 'flower-2', text: 'Your tree has flowered: the long job is done. What shall we call it? Walk up to it and give it a name.' });
    }
  }
  return changed ? { moments } : null;
}
function gardenGrowSapFacts() { return { gwTrees: Object.values(_gdG().plants || {}).filter(p => p && p.sap && p.sn).length }; }

/* ---------- the name card ---------- */
function _gwtClean(s) { let t = typeof gsocText === 'function' ? gsocText(String(s || '')) : String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, ''); t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, GROW_SAPLING.nameMax); return t; }
function gardenGrowNameTree(uid) {
  if (typeof openDialog !== 'function') return false;
  const g = _gdG(), rec = g.plants[uid]; if (!rec || !rec.sap) return false;
  const def = gardenPlant(rec.p), names = gardenGrowTreeNames(rec.p);
  try { gardenBubbleClose(); } catch (e) { /* none */ }
  openDialog({
    title: rec.sn ? `Rename ${rec.sn}` : 'Your tree has flowered', size: 'md', className: 'gd-popup gw-namecard', keepOnOutside: false,
    body(el, close) {
      el.classList.add('gd-body', 'gw-namecard-body');
      const art = el.appendChild(gpEl('div', 'gw-namecard-art')); try { art.innerHTML = gardenIconSvg(rec.p, { kind: 'plant', stage: 4, px: 132, season: 'spring' }); } catch (e) { /* the words will do */ }
      el.appendChild(gpEl('p', 'gj-hand gw-larder-lead', `It waited for the job, and the job is done. What shall we call your ${def ? String(def.name).toLowerCase().replace(/ tree$/, '') : 'tree'}?`));
      const grid = el.appendChild(gpEl('div', 'gw-names'));
      for (const n of names) { const b = grid.appendChild(gpEl('button', 'gw-namechip gj-hand', n)); b.type = 'button'; b.onclick = () => { if (gardenGrowTreeNamed(uid, n)) close(); }; }
      const own = el.appendChild(gpEl('div', 'gw-nameown'));
      const lab = own.appendChild(gpEl('label', 'gw-nameown-l', 'Or write your own'));
      const inp = own.appendChild(document.createElement('input')); inp.type = 'text'; inp.maxLength = GROW_SAPLING.nameMax; inp.className = 'input gw-nameown-i'; inp.placeholder = 'The Long Light Pear'; inp.id = 'gw-nameown-' + uid; lab.htmlFor = inp.id;
      const go = own.appendChild(uiButton({ label: 'Name it', kind: 'primary', size: 'sm', run: () => { const t = _gwtClean(inp.value); if (!t) { inp.focus(); return; } if (gardenGrowTreeNamed(uid, t)) close(); } }));
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
    },
  });
  return true;
}
/** Name it: the name on the record, a plate at its foot (or in your bag), its fruit's variety, and a moment. */
function gardenGrowTreeNamed(uid, name) {
  const t = _gwtClean(name); if (!t) return false;
  const m = gardenModel(), g = _gdG(), rec = g.plants[uid], p = gardenPlantById(m, uid); if (!rec || !p) return false;
  const today = m.today, first = !rec.sn, vk = 'gw.vf.' + rec.p, lk = 'gw.' + today + '.tn.' + uid;
  const paths = [['plants', uid], ['wd', vk], ['led', lk]];
  let plate = null;
  if (first) {
    const pd = gardenDecor('name-plate'), fp = p.fp || 1, spots = [[p.x + fp, p.y + fp - 1], [p.x - 1, p.y + fp - 1], [p.x, p.y + fp], [p.x + fp - 1, p.y + fp], [p.x - 1, p.y + fp], [p.x + fp, p.y + fp]];
    if (pd) for (const [x, y] of spots) if (!_gdPlaceOk(m, pd, x, y, 'decor')) { plate = { x, y, u: _gdUid('d') }; break; }
    if (plate) paths.push(['decor', plate.u]);
  }
  const mark = _gdMark(paths);
  rec.sn = t;
  g.wd[vk] = { n: t, left: Math.max(0, Number(g.wd[vk] && g.wd[vk].left) || 0) };
  if (first) {
    g.led[lk] = { d: today, k: 'gw', i: { 'decor:name-plate': 1 }, x: _gwcXp(g, today, GROW_SAPLING.xp.named), n: 1 };
    if (plate) g.decor[plate.u] = { d: 'name-plate', x: plate.x, y: plate.y, r: 0, v: 0, at: m.now, tn: uid };
  }
  { const at = plate || Object.values(g.decor).find(q => q && q.tn === uid) || p; gardenGrowDo('plate', 900, { x: at.x, y: at.y }); }
  _gdDone(`${t}. ${first ? (plate ? 'A little plate stands at its foot.' : 'Its plate is in your bag: put it by the tree.') : 'Renamed.'}`, 'naming a tree', mark, { icon: 'flower-2', quiet: true });
  if (first) _gdMoment({ kind: 'grow', icon: 'flower-2', text: `${t}. Its fruit is a variety all your own: jam and cider made from it carry its name.` });
  else gardenMessage(`Renamed: ${t}.`, { ambient: true, source: 'gw-sap', icon: 'flower-2' });
  return true;
}
/** A named tree's or a sapling's bubble (from the plant bubble, H21): its name, how it stands, Name it. */
function gardenGrowSapBubble(p, m, items) {
  if (m.visit) { return p.sn ? { title: p.sn, hint: 'A tree they named, for a long job done.' } : null; }
  const rec = _gdG().plants[p.uid]; if (!rec || !rec.sap) return null;
  if (p.stage >= 4) {
    items.unshift({ ic: 'pencil', label: rec.sn ? 'Rename it' : 'Name this tree', cls: rec.sn ? '' : 'is-go', run: () => gardenGrowNameTree(p.uid) });
    return { title: rec.sn || undefined, hint: rec.sn ? `Planted for a long job, and flowered when it was done${rec.sf ? ', ' + _gwcDay(rec.sf) : ''}.` : 'It has flowered: the long job is done. Give it a name.' };
  }
  const w = _gwtWork(String(rec.sap));
  return { hint: w == null ? 'A sapling for a long job. That job has gone from your list, so it grows by itself now, like any tree.' : w < GROW_SAPLING.stage3 ? 'A sapling for a long job. It grows as the job does: each step ticked, each focus session on it.' : 'A sapling for a long job, coming on well. It will flower when the job is done.' };
}
/** On a friend's copy: the names they gave their trees (gw.tr), by cell. */
function gardenGrowSapVisitPlants(plants, s) { const rows = s && s.gw && Array.isArray(s.gw.tr) ? s.gw.tr : null; if (!rows || !rows.length) return; for (const p of plants) { const r = rows.find(q => q[0] === p.x && q[1] === p.y); if (r) p.sn = String(r[2]).slice(0, GROW_SAPLING.nameMax); } }
/** The snapshot's gw.tr: named trees [x, y, the name you chose]. */
function gardenGrowSapWire(m) { const out = []; try { for (const p of m.plants || []) { if (out.length >= 3) break; const rec = _gdG().plants[p.uid]; if (rec && rec.sap && rec.sn) out.push([p.x, p.y, _gwtClean(rec.sn)]); } } catch (e) { /* a nicety */ } return out.filter(r => r[2]); }
/** E at a name plate: read it (the named tree it stands by). */
function _gwtActRows(px, py) {
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  if (!m) return [];
  const out = [];
  for (const d of m.decor || []) {
    if (d.def.id !== 'name-plate') continue;
    const fx = d.x + 0.5, fy = d.y + 1; if (Math.hypot(fx - px, (fy - py) * 1.3) > 1.3) continue;
    let name = '';
    const tn = !m.visit && _gdG().decor[d.uid] && _gdG().decor[d.uid].tn, own = tn ? gardenPlantById(m, tn) : null;
    if (own && own.sn) name = own.sn;
    if (!name) { let bd = 2.6; for (const p of m.plants || []) { if (!p.sn) continue; const dd = Math.hypot(p.x + 0.5 - fx, p.y + 1 - fy); if (dd < bd) { bd = dd; name = p.sn; } } }
    out.push({ key: 'gw:plate:' + d.uid, src: 'gw:plate:' + d.uid, act: 'gw', words: name ? `Read the plate: ${name}` : 'Read the plate', x: fx, y: fy, pri: 0.6, run: () => { gardenMessage(name ? `The plate says: ${name}.` : 'A little name plate, waiting for a named tree to stand by.', { ambient: true, source: 'gw-plate', icon: 'flower-2' }); return true; } });
  }
  return out;
}

/* ---------- the setting (H38): Saplings for long jobs, on or off ---------- */
function gardenGrowMenuRows() { try { return gardenModel().visit ? [] : [['gw-sap', `Saplings for long jobs: ${_gwtOn() ? 'On' : 'Off'}`, 'sprout']]; } catch (e) { return []; } }
function gardenGrowMenuRun(id) {
  if (id !== 'gw-sap') return false;
  const W = _gdG().wd, on = !_gwtOn();
  W['gw.set'] = Object.assign({}, W['gw.set'] && typeof W['gw.set'] === 'object' ? W['gw.set'] : {}, { sap: on ? 1 : 0 });
  _gdSave();
  gardenMessage(on ? 'Saplings for long jobs: on. A task with three or more steps brings a letter from Tam, with a sapling in it.' : 'Saplings for long jobs: off. No more will come; the ones you have stay and grow.', { ambient: true, source: 'gw-sap', icon: 'sprout' });
  return true;
}

/* ---------- a named tree's fruit: its variety (on this screen only) ---------- */
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('opendash:garden', (ev) => {
  try {
    const D = ev && ev.detail; if (!D || D.kind !== 'harvest') return;
    const g = _gdG(), cells = Array.isArray(D.cells) ? D.cells : Number.isInteger(D.x) ? [[D.x, D.y]] : [];
    const each = Math.max(1, Math.round((Number.isFinite(Number(D.n)) ? Number(D.n) : 1) / Math.max(1, cells.length)));   // (a harvest of everything ripe says how many in all)
    for (const c of cells) {
      const x = Array.isArray(c) ? c[0] : c && c.x, y = Array.isArray(c) ? c[1] : c && c.y;
      const rec = Object.values(g.plants || {}).find(p => p && p.sap && p.sn && p.x === x && p.y === y); if (!rec) continue;
      const vk = 'gw.vf.' + rec.p, v = g.wd[vk] && typeof g.wd[vk] === 'object' ? g.wd[vk] : { n: rec.sn, left: 0 };
      g.wd[vk] = { n: v.n || rec.sn, left: Math.min(99, (Number(v.left) || 0) + each) };
    }
  } catch (e) { /* a variety is a nicety */ }
});
// pockets (build2): a sapling with the seeds, one at a time
if (typeof gardenB2PocketAdd === 'function') gardenB2PocketAdd({ c: 'gw-sap', re: /^sap:[a-z0-9]{1,12}$/, tab: 'seeds', stack: 1 });
