/* ============================================================
   GROW SOMETHING NEW in the Field Journal (FUN-ROADMAP Phase 5): the Plants section gains a row of labels, Plants / Colours / Honey
   (H24: _gjPlants asks gardenGrowJournal first; on the Plants label it draws its labels and lets the page go on as before).
     Colours   every kind of flower you know that the bees can mix: the colours found, in colour, with the day; the rest as grey blobs
               with a hint ("warm and pale together", "only with pollen from a friend's vale"). Read from disc 'hx.<plant>.<hue>'.
     Honey     every honey bottled (wd 'gw.hk.<id>': the first day and the jars), its jar, its taste; the eleven sources still to find,
               with where they come from.
   Nothing is saved here but which label is open (in memory).
   ============================================================ */
const _gwj = { page: 'plants' };
const GWJ_PAGES = Object.freeze([['plants', 'Plants'], ['colours', 'Colours'], ['honey', 'Honey']]);
function gardenGrowJournal(left, right, m) {
  const row = left.appendChild(_gjEl('div', 'gj-labels gw-jlabels')); row.setAttribute('role', 'tablist');
  for (const [id, name] of GWJ_PAGES) {
    const b = row.appendChild(_gjEl('button', 'gj-label' + (_gwj.page === id ? ' is-on' : ''), name)); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(_gwj.page === id));
    b.onclick = () => { _gwj.page = id; _gjRepaint(); };
  }
  if (_gwj.page === 'colours') { _gwjColours(left, right, m); return true; }
  if (_gwj.page === 'honey') { _gwjHoney(left, right, m); return true; }
  return false;
}
function _gwjDay(iso) { return typeof _gjDay === 'function' ? _gjDay(iso) : String(iso || ''); }
function _gwjPlantArt(id, hex, px) { try { return gardenIconSvg(id, { kind: 'plant', stage: 4, px, hue: hex || undefined }); } catch (e) { return ''; } }

/* ---------- Colours ---------- */
function _gwjFound(g, plantId) { const out = new Map(), pre = 'hx.' + plantId + '.'; for (const k of Object.keys(g.disc)) if (k.startsWith(pre)) { const h = k.slice(pre.length); if (gardenGrowHueDef(h)) out.set(h, g.disc[k]); } return out; }
function _gwjColours(left, right, m) {
  const g = _gdG();
  const kinds = GARDEN_PLANTS.filter(p => gardenGrowCrossable(p) && (g.disc[p.id] || _gwjFound(g, p.id).size)).map(p => ({ def: p, found: _gwjFound(g, p.id), chart: gardenGrowChart(p.id) }));
  kinds.sort((a, b) => b.found.size - a.found.size || String(a.def.name).localeCompare(b.def.name));
  const all = kinds.reduce((s, k) => s + k.found.size, 0);
  const h = left.appendChild(_gjEl('div', 'gj-ptitle')); h.innerHTML = `<h3>Colours</h3><i class="gj-hand">what the bees have mixed for you</i>`;
  left.appendChild(_gjEl('div', 'gj-tally')).innerHTML = all ? `<span>New colours found: <b>${all}</b></span>` : '<span class="gj-hand">None yet. Plant two of a kind side by side, in two colours.</span>';
  const box = left.appendChild(_gjEl('div', 'gj-pagerbox'));
  gardenPager(box, { key: 'jn:colours', items: kinds, grid: 'gw-jkinds', row: 96, rowSm: 120, none: 'Grow a flower to bloom and it will have a line here.', draw: (k) => _gwjKindRow(k) });
  // the right leaf: how it works, and the latest finds
  const h2 = right.appendChild(_gjEl('div', 'gj-etitle')); h2.innerHTML = '<h3>From the hive</h3><small>how a new colour comes</small>';
  const notes = right.appendChild(_gjEl('div', 'gw-jnotes'));
  const lines = ['Two of a kind side by side, both in bloom and watered: overnight the bees may mix them, and a new bud comes up between.', 'A hive close by makes it likelier. So does a friend watering them.', 'Trim a new colour and you get a cutting: it grows true, anywhere its kind grows.'];
  if (gardenHas('tool:pollen-brush') > 0) lines.push('With the pollen brush: dab one flower, brush another of its kind. Those two cross tonight, near or not, even in winter.');
  lines.push('Some colours come only when your bees bring pollen home from a friend’s vale.');
  for (const t of lines) notes.appendChild(_gjEl('p', 'gj-hand', t));
  const recent = Object.keys(g.disc).filter(k => /^hx\./.test(k)).sort((a, b) => String(g.disc[b]).localeCompare(String(g.disc[a]))).slice(0, 6);
  if (recent.length) {
    right.appendChild(_gjEl('h4', 'gw-jsub', 'Lately'));
    const grid = right.appendChild(_gjEl('div', 'gj-grid gj-grid-sm'));
    for (const k of recent) {
      const [, pid, hid] = /^hx\.([a-z0-9-]+)\.([a-z]+)$/.exec(k) || [], def = gardenPlant(pid), hd = gardenGrowHueDef(hid); if (!def || !hd) continue;
      const c = grid.appendChild(_gjEl('div', 'gj-card is-caught'));
      c.innerHTML = `<span class="gj-cart">${_gwjPlantArt(def.id, hd.c, 56)}</span><b>${esc(gardenGrowName(def, hid))}</b><small>${esc(_gwjDay(g.disc[k]))}</small>`;
    }
  }
}
function _gwjKindRow(k) {
  const r = _gjEl('div', 'gw-jkind');
  const art = r.appendChild(_gjEl('span', 'gw-jkind-art')); art.innerHTML = _gwjPlantArt(k.def.id, '', 44);
  const body = r.appendChild(_gjEl('div', 'gw-jkind-b'));
  const n = body.appendChild(_gjEl('b', null, k.def.name)); void n;
  const extra = [...k.found.keys()].filter(h => !k.chart.some(c => c.id === h));   // (a colour bred from bred ones: it goes on the chart too)
  body.appendChild(_gjEl('small', 'gj-hand', `${k.found.size} of ${k.chart.length + extra.length}`));
  const blobs = body.appendChild(_gjEl('div', 'gw-jblobs'));
  for (const c of k.chart.concat(extra.map(id => ({ id, from: 'mix', hint: '' })))) {
    const hd = gardenGrowHueDef(c.id), day = k.found.get(c.id), b = blobs.appendChild(_gjEl('span', 'gw-blob' + (day ? ' is-found' : '') + (c.from === 'two' ? ' is-two' : c.from === 'surprise' ? ' is-surprise' : '')));
    if (day) { b.style.setProperty('--gw-c', hd.c); b.title = `${gardenGrowName(k.def, c.id)}, ${_gwjDay(day)}`; b.setAttribute('aria-label', b.title); }
    else { b.title = `? (${c.hint || 'a mix of others'})`; b.setAttribute('aria-label', 'Not found yet: ' + (c.hint || 'a mix of others')); }
  }
  return r;
}

/* ---------- Honey ---------- */
function _gwjHoney(left, right, m) {
  const g = _gdG(), W = g.wd, found = [];
  for (const k of Object.keys(W)) { const mm = /^gw\.hk\.([a-z-]{3,25})$/.exec(k); const h = mm && gardenGrowHoney(mm[1]); if (h && W[k] && typeof W[k] === 'object') found.push({ h, d: W[k].d || '', n: Number(W[k].n) || 0 }); }
  found.sort((a, b) => String(b.d).localeCompare(String(a.d)) || a.h.name.localeCompare(b.h.name));
  const real = found.filter(f => f.h.id !== 'garden').length;
  const h = left.appendChild(_gjEl('div', 'gj-ptitle')); h.innerHTML = `<h3>Honey</h3><i class="gj-hand">every jar tastes of where the bees went</i>`;
  left.appendChild(_gjEl('div', 'gj-tally')).innerHTML = `<span>Kinds bottled: <b>${real}</b> of 66</span>`;
  const box = left.appendChild(_gjEl('div', 'gj-pagerbox'));
  gardenPager(box, { key: 'jn:honey', items: found, grid: 'gj-grid gw-jhgrid', row: 178, none: 'No honey yet. A hive near flowers makes a jar every two days.', draw: (f) => {
    const c = _gjEl('div', 'gj-card is-caught gw-jhoney');
    c.innerHTML = `<span class="gj-cart">${typeof gardenGrowJarSvg === 'function' ? gardenGrowJarSvg(f.h.id, 56) : ''}</span><b>${esc(f.h.name)}</b><small>${esc(f.h.taste)}</small><small class="gj-hand">${f.n} jar${f.n === 1 ? '' : 's'} · since ${esc(_gwjDay(f.d))}</small>`;
    c.title = f.h.line || '';
    return c;
  } });
  const h2 = right.appendChild(_gjEl('div', 'gj-etitle')); h2.innerHTML = '<h3>Where honey comes from</h3><small>move a hive, and the honey changes</small>';
  const grid = right.appendChild(_gjEl('div', 'gw-jsources'));
  const have = new Set(found.flatMap(f => f.h.parts.map(p => p.id)));
  for (const s of GROW_HONEY.sources) {
    const got = have.has(s.id), r = grid.appendChild(_gjEl('div', 'gw-jsrc' + (got ? ' is-found' : '')));
    r.innerHTML = `<span class="gw-jsrc-jar">${typeof gardenGrowJarSvg === 'function' ? gardenGrowJarSvg(s.id, 36, !got) : ''}</span><span><b>${esc(got ? s.name + ' honey' : '? ? ?')}</b><small class="gj-hand">${esc(s.hint)}</small></span>`;
  }
  right.appendChild(_gjEl('p', 'gj-hand gw-jnote', 'One thing in bloom close by makes a honey of its own; two make a blend. A hive takes a day to settle when it is moved.'));
}
