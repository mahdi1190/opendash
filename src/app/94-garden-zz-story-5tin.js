/* ============================================================
   THE UNDERSTORY, the tin. Every "While You Were Out" card found so far (24 of them), to read again, with a hint for each one still out
   there; and the other odd things your work has turned up. Opened from the Seed Wall ("Her cards").
     usTinOpen()    usTinCount() -> {n, of}    usTinCheck(): the host's page, after a find: 8, 16 and all 24 are worth something
   ============================================================ */
const US_TINHINT = Object.freeze({
  dig: 'Somewhere under a spade.', plant: 'Where something is about to be planted.', harvest: 'Under something ripe.', fish: 'On the end of a line.', mend: 'Behind something that wants mending.', build: 'Where you put something new.',
  cook: 'In a kitchen.', post: 'In somebody’s post.', letter: 'With a letter.', photo: 'In the corner of a photograph.', read: 'Between some pages.', walk: 'On foot, on an ordinary day.', lamp: 'By lamplight.',
});
const US_TINPAY = Object.freeze([[8, 80, 'Postage due, at last'], [16, 160, 'Postage due, and a tip'], [24, 240, 'All twenty-four. She never lost one']]);
function _usTinCards() { return Object.values(_usData().finds).filter(f => f.card); }
function usTinCount() { const L = _usTinCards(); return { n: L.filter(f => usGet('cd.' + f.id)).length, of: L.length }; }
function usTinCheck() {
  if (_usRole() !== 'own') return; const { n } = usTinCount();
  for (const [at, c, words] of US_TINPAY) {
    if (n < at || usGet('sy.tin-' + at)) continue; _usPut('sy.tin-' + at, _usToday());
    try { _gdLed('s', { c, i: {}, n: 1 }); _gdSave(); } catch (e) { continue; }
    if (at === 24) { try { const W = _wdG(); W['kp.wywo-stamp'] = W['kp.wywo-stamp'] || _usToday(); } catch (e) { /* the coins, then */ } }
    gardenToast(`${words}: ${c} coins${at === 24 ? ', and her rubber stamp' : ''}.`, { icon: 'coins', timeout: 9000 });
  }
}
if (typeof wdTaleKeep === 'function') wdTaleKeep({ id: 'wywo-stamp', name: 'Isbel’s rubber stamp', text: 'WHILE YOU WERE OUT, backwards, worn down on the left side. It still inks.' });
function usTinOpen() {
  if (!usDark()) return; let tab = 'cards', stop = null;
  usCard({ cls: 'us-tin', title: 'Her cards', body(el, close) {
    const tabs = _usE('div', 'us-tabs'), note = _usE('p', 'us-card-note'), grid = _usE('ul', 'us-tingrid'); el.append(tabs, note, grid, (() => { const r = _usE('div', 'us-card-go'); r.appendChild(_usBtn('Close', close, 'is-main')); return r; })());
    const paint = () => {
      const all = Object.values(_usData().finds), cards = all.filter(f => f.card), odd = all.filter(f => !f.card && usGet('cd.' + f.id)), got = cards.filter(f => usGet('cd.' + f.id)); tabs.textContent = ''; grid.textContent = ''; grid.classList.toggle('is-odd', tab === 'odd');
      for (const [id, label] of [['cards', `While you were out (${got.length} of ${cards.length})`], ['odd', `Other things (${odd.length})`]]) { const b = _usBtn(label, () => { tab = id; paint(); }, tab === id ? 'is-on' : 'is-quiet'); b.setAttribute('aria-pressed', tab === id); tabs.appendChild(b); }
      const next = US_TINPAY.find(([at]) => got.length < at); note.textContent = tab === 'odd' ? odd.length ? 'What the work turned up. You can sell things. You cannot unsee them.' : 'Nothing yet. Dig, mend, fish and deliver, and things turn up.' : next ? `They turn up while you do something else. ${next[0] - got.length} more for ${next[1]} coins.` : 'All of them. She would say you had been in, for once.';
      const L = tab === 'odd' ? odd : got.sort((a, b) => (usGet('cd.' + a.id).d < usGet('cd.' + b.id).d ? 1 : -1)).concat(cards.filter(f => !usGet('cd.' + f.id)).sort((a, b) => a.act - b.act));
      for (const f of L) {
        const have = !!usGet('cd.' + f.id), li = _usE('li', 'us-tincard' + (have ? '' : ' is-out')); li.style.setProperty('--turn', (((gardenHash('tin|' + f.id) >>> 0) % 30) / 10 - 1.5).toFixed(1) + 'deg');
        if (have) { for (const w of f.words) li.appendChild(_usE('p', '', w)); if (f.at) li.appendChild(_usE('small', '', f.at)); } else li.appendChild(_usE('p', '', f.act > usAct() ? 'Not yet.' : US_TINHINT[f.job] || 'Out there.'));
        grid.appendChild(li);
      }
    };
    paint(); stop = usOnChange(paint);
  }, onClose: () => { if (stop) stop(); } });
}
