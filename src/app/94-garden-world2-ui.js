/* Graphics choices: the 3D vale (the usual one), the older painted scene, the classic drawing. */
function gardenGraphicsMode(e) { return e === 'standard' ? 'standard' : e === 'painted' ? 'painted' : '3d'; }
function gardenGraphicsOpen() {
  let close = null, applying = false;
  const body = document.createElement('div');
  body.className = 'gd-graphics';
  const prefs = _gdpPrefs();
  const lead = document.createElement('p');
  lead.textContent = 'Choose how the garden is drawn.';
  body.appendChild(lead);
  const group = document.createElement('fieldset');
  const legend = document.createElement('legend'); legend.textContent = 'Garden graphics'; group.appendChild(legend);
  const choices = [['3d', '3D', 'The vale as a real place, with light, weather and depth. The usual choice, and the smoothest.'], ['painted', 'Painted', 'The older flat painting of the vale.'], ['standard', 'Classic', 'The first garden artwork, for computers without graphics.']];
  const inputs = [];
  for (const [value, label, detail] of choices) {
    const row = document.createElement('label'); row.className = 'gd-graphics-choice';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'garden-rendering'; input.value = value;
    input.checked = value === gardenGraphicsMode(prefs.renderEngine);
    const text = document.createElement('span'), name = document.createElement('strong'), hint = document.createElement('small');
    name.textContent = label; hint.textContent = detail; text.append(name, hint); row.append(input, text); group.appendChild(row); inputs.push(input);
  }
  body.appendChild(group);
  // Fleetwater Vale has one art style, the Painted village, drawn by Phaser (no style choice: the vale is not drawn in the classic island art).
  const note = document.createElement('p'); note.className = 'muted';
  note.textContent = 'Your plants, belongings and progress are kept when you switch.'; body.appendChild(note);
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
  body.appendChild(status);
  close = openDialog({ title: 'Garden graphics', icon: 'monitor', size: 'md', className: 'gd-popup', body: el => el.appendChild(body),
    actions: [{ label: 'Cancel', run: () => close && close() }, { label: 'Use these graphics', primary: true, run: async () => {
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
