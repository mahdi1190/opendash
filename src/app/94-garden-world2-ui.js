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
/** How good the picture of the garden is. */
function gardenGraphicsOpen() {
  const body = document.createElement('div'); body.className = 'gd-graphics'; gardenGfxPanel(body);
  openDialog({ title: 'Garden graphics', icon: 'monitor', size: 'md', className: 'gd-popup gd-gfx-dialog', body: el => el.appendChild(body), actions: [{ label: 'Done', primary: true, run: () => {} }] });
}
registerCommand({ id: 'garden-graphics', label: 'Garden graphics', icon: 'monitor', keywords: 'garden graphics smooth performance picture quality 3d lighting weather', run: gardenGraphicsOpen });
