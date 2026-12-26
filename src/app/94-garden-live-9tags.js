/* ============================================================
   NAMES AND SPEECH OVER PEOPLE, IN 3D (3.1). The painted garden wrote both on the figure itself; in 3D they are small labels laid over the
   picture, one for each friend you can see (and one for you while you are saying something). A label is also what the friend's menu hangs
   from, so it opens beside them, and pressing it is the same as pressing them. Text goes in with textContent; phrases come from GL_PHRASES.
   ============================================================ */
const _glTags = { m: new Map(), host: null };
const _GLT_CSS = {
  box: 'position:absolute;left:0;top:0;z-index:2;display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none;will-change:transform',
  name: 'pointer-events:auto;cursor:pointer;border:0;margin:0;padding:2px 9px;border-radius:9px;background:rgba(38,28,20,.72);color:#fbf3e2;font:600 12.5px/1.35 Inter,system-ui,sans-serif;white-space:nowrap',
  say: 'position:relative;max-width:230px;padding:6px 12px;border-radius:13px;background:#fbf5e6;border:2px solid #3b2a1b;color:#33241a;font:600 14px/1.3 Inter,system-ui,sans-serif;text-align:center;box-shadow:0 3px 9px rgba(20,12,6,.3)',
  tail: 'position:absolute;left:50%;bottom:-7px;width:10px;height:10px;margin-left:-5px;background:#fbf5e6;border:solid #3b2a1b;border-width:0 2px 2px 0;transform:rotate(45deg)',
};
function _glTagsMake(key, A) {
  const box = document.createElement('div'), say = document.createElement('div'), words = document.createElement('span'), tail = document.createElement('i'), name = document.createElement('button');
  box.className = 'gd-v3-tag'; box.style.cssText = _GLT_CSS.box; say.style.cssText = _GLT_CSS.say; tail.style.cssText = _GLT_CSS.tail; name.style.cssText = _GLT_CSS.name; name.type = 'button'; name.tabIndex = -1;
  say.append(words, tail); say.hidden = true; say.style.display = 'none'; box.append(say, name); if (A === _gllMe) name.style.display = 'none';
  const T = { box, say, words, name, A, said: '', shown: '' };
  name.addEventListener('pointerdown', ev => ev.stopPropagation());
  name.addEventListener('click', ev => { ev.stopPropagation(); const S = gardenFriendSprite(T.A && T.A.w); if (S && S.onClick) S.onClick(); });
  _glTags.m.set(key, T); return T;
}
/** The pressable thing the game keeps for a friend, whoever's garden this is. */
function gardenFriendSprite(w) { return (typeof _gll !== 'undefined' && _gll.role === 'visit' ? _glv.sprites.get(w) : typeof _glh !== 'undefined' && _glh.sprites.get(w)) || null; }
/** What a friend's menu hangs from: their label in 3D, or the painted figure. */
function gardenFriendAnchor(A) { const T = _glTags.m.get(A.w); return T && T.box.isConnected && T.box.style.display !== 'none' ? T.name : A.root; }
/** Every frame: at(key) gives the point over that person's head on the picture ('me' for you), or nothing when they are not there to see. */
function gardenTagsFrame(host, at, w, h) {
  if (typeof _gll === 'undefined') return; if (_glTags.host !== host) { gardenTagsClear(); _glTags.host = host; }
  const seen = new Set(), now = Date.now();   // clock-ok: how long a bubble stays
  const one = (key, A) => {
    const say = A.say && now < A.say.until ? GL_PHRASES.find(p => p.id === A.say.id) : null; if (A === _gllMe && !say) return; const q = at(key); if (!q || q.behind || q.x < -20 || q.y < 0 || q.x > w + 20 || q.y > h + 30) return;
    seen.add(key); const T = _glTags.m.get(key) || _glTagsMake(key, A); T.A = A; if (!T.box.isConnected) host.appendChild(T.box); if (T.box.style.display === 'none') T.box.style.display = 'flex';
    if (T.shown !== A.n && A !== _gllMe) { T.shown = A.n; T.name.textContent = A.n; T.name.setAttribute('aria-label', A.n); } const words = say ? say.t : ''; if (T.said !== words) { T.said = words; T.words.textContent = words; T.say.style.display = words ? 'block' : 'none'; T.say.hidden = !words; }
    T.box.style.transform = `translate(${Math.round(q.x)}px, ${Math.round(Math.max(words ? 64 : 26, q.y))}px) translate(-50%, -100%)`;
  };
  for (const [k, A] of _gll.actors) if (!A.me) one(k, A); one('me', _gllMe);
  for (const [k, T] of _glTags.m) if (!seen.has(k)) { if (typeof _gll !== 'undefined' && !_gll.actors.has(k) && k !== 'me') { T.box.remove(); _glTags.m.delete(k); } else if (T.box.style.display !== 'none') T.box.style.display = 'none'; }
}
function gardenTagsClear() { for (const T of _glTags.m.values()) T.box.remove(); _glTags.m.clear(); }
