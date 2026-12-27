/* The picture's quality in the 3D vale: one simple choice, and separate switches for whoever wants them. Every change shows at once in the garden behind, and is kept on this computer
   (V.gfx in src/vale3d/05-gfx.js). */
const _GFX_ROWS = [
  ['res', 'Sharpness', 'How finely the picture is drawn.', [[.7, 'Soft'], [.85, 'Good'], [1, 'Sharp'], [1.25, 'Finest']]],
  ['shadow', 'Shadows', 'How crisp the edges of shadows are.', [[1024, 'Simple'], [2048, 'Good'], [3072, 'Fine'], [4096, 'Finest']]],
  ['grass', 'Grass', 'How thickly the meadows grow.', [[.3, 'Thin'], [.6, 'Some'], [1, 'Full'], [1.7, 'Lush']]],
  ['ground', 'Ground', 'How fine the streets, earth and snow are, and whether they shine when wet.', [[0, 'Simple'], [1, 'Good'], [2, 'Fine'], [3, 'Finest']]],
  ['msaa', 'Smooth edges', 'Takes the steps out of slanting lines.', [[0, 'Off'], [2, 'Some'], [4, 'Full']]],
  ['ao', 'Soft corners', 'Gentle shade where things meet the ground.', [[0, 'Off'], [1, 'On']]],
  ['bloom', 'Glow', 'Light spills a little from lamps, fire and sun on water.', [[0, 'Off'], [1, 'On']]],
];
function gardenGfxPanel(body) {
  const live = () => window.GardenVale3D && GardenVale3D.gfx && GardenVale3D.gfx(), G = live(), box = document.createElement('div'); box.className = 'gd-gfx'; body.appendChild(box);
  if (!G) { box.innerHTML = '<p class="muted">Open the garden to set how good the picture is.</p>'; return; }
  const names = { auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' }, says = { auto: 'Picks what this computer can draw smoothly.', low: 'For older computers.', medium: 'A light picture that still looks good.', high: 'The full picture.', ultra: 'Everything turned up. For a strong graphics card.' };
  const seg = (list, now, pick, label) => { const q = document.createElement('div'); q.className = 'seg seg-block'; q.setAttribute('role', 'group'); q.setAttribute('aria-label', label); for (const [v, t] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(v === now)); b.onclick = () => pick(v); q.appendChild(b); } return q; };
  const more = document.createElement('details'), head = document.createElement('div'), foot = document.createElement('p'); more.className = 'gd-gfx-more'; foot.className = 'muted gd-gfx-now'; foot.setAttribute('role', 'status');
  const paint = () => {
    head.textContent = ''; const own = Object.keys(G.own).length > 0, h = document.createElement('h4'), p = document.createElement('p'); h.textContent = 'Picture'; p.className = 'muted'; p.textContent = says[G.want] + (own ? ' Some parts are set by you.' : ''); head.append(h, seg(Object.entries(names), G.want, v => { G.set({ want: v, own: {} }); paint(); }, 'Picture quality'), p);
    more.textContent = ''; const s = document.createElement('summary'); s.textContent = 'Set each part yourself'; more.appendChild(s);
    for (const [k, t, d, list] of _GFX_ROWS) { const r = document.createElement('div'); r.className = 'gd-gfx-row'; const w = document.createElement('div'), b = document.createElement('strong'), m = document.createElement('small'); b.textContent = t; m.textContent = d; w.append(b, m); r.append(w, seg(list, G.now[k], v => { G.set({ own: Object.assign({}, G.own, { [k]: v }) }); paint(); }, t)); more.appendChild(r); }
    if (own) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Put these back'; b.onclick = () => { G.set({ own: {} }); paint(); }; more.appendChild(b); }
  };
  box.append(head, more, foot); paint();
  if (G.slow) { const q = document.createElement('div'); q.className = 'gd-gfx-chip'; q.innerHTML = '<strong>The garden is using your computer\'s small graphics chip.</strong><p>If this computer also has a bigger one (NVIDIA or AMD), the garden can be sharper and smoother on it. In Windows: open <b>Settings</b>, <b>System</b>, <b>Display</b>, <b>Graphics</b>. Add your web browser, choose <b>Options</b>, pick <b>High performance</b>, then close the browser fully and open it again.</p>'; box.insertBefore(q, foot); }
  const tick = () => { if (!body.isConnected && started) { clearInterval(t); return; } started = started || body.isConnected; const g = live(); if (!g) return; const f = g.fps(); foot.textContent = (g.want === 'auto' ? 'Auto is using ' + names[g.at] + '. ' : '') + (f ? 'Drawing ' + f + ' pictures a second.' : ''); }; let started = false; const t = setInterval(tick, 700); tick();
}
/* Graphics choices: the 3D vale (the usual one), the older painted scene, the classic drawing. */
function gardenGraphicsMode(e) { return e === 'standard' ? 'standard' : e === 'painted' ? 'painted' : '3d'; }
function gardenGraphicsOpen() {
  let close = null, applying = false;
  const body = document.createElement('div');
  body.className = 'gd-graphics';
  const prefs = _gdpPrefs();
  const three = prefs.renderEngine !== 'standard' && prefs.renderEngine !== 'painted'; if (three) gardenGfxPanel(body);
  const older = document.createElement(three ? 'details' : 'div'); older.className = 'gd-graphics-older'; if (three) { const q = document.createElement('summary'); q.textContent = 'Older drawings of the garden'; older.appendChild(q); } body.appendChild(older);
  const group = document.createElement('fieldset');
  const legend = document.createElement('legend'); legend.textContent = 'How the garden is drawn'; group.appendChild(legend);
  const choices = [['3d', '3D', 'The vale as a real place, with light, weather and depth. The usual choice, and the smoothest.'], ['painted', 'Painted', 'The older flat painting of the vale.'], ['standard', 'Classic', 'The first garden artwork, for computers without graphics.']];
  const inputs = [];
  for (const [value, label, detail] of choices) {
    const row = document.createElement('label'); row.className = 'gd-graphics-choice';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'garden-rendering'; input.value = value;
    input.checked = value === gardenGraphicsMode(prefs.renderEngine);
    const text = document.createElement('span'), name = document.createElement('strong'), hint = document.createElement('small');
    name.textContent = label; hint.textContent = detail; text.append(name, hint); row.append(input, text); group.appendChild(row); inputs.push(input);
  }
  older.appendChild(group);
  // Fleetwater Vale has one art style, the Painted village, drawn by Phaser (no style choice: the vale is not drawn in the classic island art).
  const note = document.createElement('p'); note.className = 'muted';
  note.textContent = 'Your plants, belongings and progress are kept when you switch.'; older.appendChild(note);
  const status = document.createElement('p'); status.className = 'muted'; status.setAttribute('role', 'status');
  const refreshStatus = () => {
    if (applying) return;
    const graphics = window.GardenNative && GardenNative.status ? GardenNative.status() : window.GardenPhaser && GardenPhaser.status ? GardenPhaser.status() : null;
    const mode = gardenGraphicsMode(_gdpPrefs().renderEngine), three = window.GardenVale3D ? GardenVale3D.status() : {};
    if (mode === 'standard') status.textContent = 'Classic graphics are selected.';
    else if (mode === '3d' && three.failed) status.textContent = '3D could not start on this computer, so the painted garden is showing.';
    else if (mode === '3d' && three.on) status.textContent = 'The garden is showing in 3D.';
    else if (graphics && graphics.ready) status.textContent = graphics.room ? 'You are indoors.' : 'The garden is open.';
    else if (graphics && graphics.lastError) status.textContent = 'The garden could not open like this. You can switch to Classic.';
    else if (window.GardenNative && GardenNative.active() || graphics && graphics.initialized) status.textContent = 'Opening the garden…';
    else status.textContent = 'It will show when you next open the garden.';
  };
  refreshStatus();
  older.appendChild(status);
  close = openDialog({ title: 'Garden graphics', icon: 'monitor', size: 'md', className: 'gd-popup gd-gfx-dialog', body: el => el.appendChild(body),
    actions: [{ label: three ? 'Done' : 'Use these graphics', primary: true, run: async () => {
      if (applying) return false;
      const selected = inputs.find(i => i.checked), mode = selected ? selected.value : 'standard';
      const currentMode = gardenGraphicsMode(_gdpPrefs().renderEngine);
      const styleChanged = false;
      if (mode === currentMode && !styleChanged && (mode === 'standard' || window.GardenNative && GardenNative.status().ready)) { if (close) close(); return; }
      applying = true;
      if (mode !== 'standard') {
        status.textContent = 'Getting it ready…';
        try { await FreefloGameEngine.load(); }
        catch (e) { applying = false; status.textContent = e.message || 'It could not load. You can keep Classic graphics.'; return false; }
      }
      _gdpSetPref('renderEngine', mode);
      if (close) close();
      if (window.GardenNative && GardenNative.active()) GardenNative.destroy();
      if (window.GardenPhaser && typeof GardenPhaser.destroy === 'function') GardenPhaser.destroy();
      if (typeof _gdpWorldView === 'function' && _gdpWorldView()) {
        const view = state.view;
        _gdpWorldUnmount(true); renderMain();
        const box = _gdp.root && _gdp.root.querySelector('.gd-stagebox');
        const blocked = [...document.querySelectorAll('[role="dialog"], .modal, .scrim, .gd-guide, .cmdk.is-open, .palette.is-open, #od-splash')]
          .some(el => el.getClientRects().length && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
        if (state.view === view && _gdpWorldView() && box && box.isConnected
          && !blocked
          && !_gdpPopOpen()) box.focus({ preventScroll: true });
      }
      else setView('garden');
    } }],
  });
  const refresh = setInterval(() => { if (!body.isConnected) { clearInterval(refresh); return; } refreshStatus(); }, 1000);
}
registerCommand({ id: 'garden-graphics', label: 'Garden graphics', icon: 'monitor', keywords: 'garden graphics classic smooth performance renderer 3d painted lighting weather', run: gardenGraphicsOpen });
