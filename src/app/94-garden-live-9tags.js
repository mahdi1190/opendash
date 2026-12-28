/* ============================================================
   NAMES AND SPEECH OVER PEOPLE, IN 3D (3.1). The painted garden wrote both on the figure itself; in 3D they are small labels laid over the
   picture, one for each friend you can see (and one for you while you are saying something). A label is also what the friend's menu hangs
   from, so it opens beside them, and pressing it is the same as pressing them. Text goes in with textContent; phrases come from GL_PHRASES.
   ============================================================ */
const _glTags = { m: new Map(), host: null };
const _GLT_CSS = {
  box: 'position:absolute;left:0;top:0;z-index:2;display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none;will-change:transform;transition:opacity .2s',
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
    seen.add(key); const T = _glTags.m.get(key) || _glTagsMake(key, A); T.A = A; if (!T.box.isConnected) host.appendChild(T.box); if (T.box.style.display === 'none') T.box.style.display = 'flex'; { const o = q.fade == null ? '1' : String(q.fade); if (T.op !== o) { T.op = o; T.box.style.opacity = o; T.name.style.pointerEvents = q.fade < .3 ? 'none' : 'auto'; } }
    if (T.shown !== A.n && A !== _gllMe) { T.shown = A.n; T.name.textContent = A.n; T.name.setAttribute('aria-label', A.n); } const words = say ? say.t : ''; if (T.said !== words) { T.said = words; T.words.textContent = words; T.say.style.display = words ? 'block' : 'none'; T.say.hidden = !words; }
    T.box.style.transform = `translate(${Math.round(q.x)}px, ${Math.round(Math.max(words ? 64 : 26, q.y))}px) translate(-50%, -100%)`;
  };
  for (const [k, A] of _gll.actors) if (!A.me && !playHidden(k)) one(k, A); one('me', _gllMe); _glFindFrame(host, seen, w, h);
  for (const [k, T] of _glTags.m) if (!seen.has(k)) { if (typeof _gll !== 'undefined' && !_gll.actors.has(k) && k !== 'me') { T.box.remove(); _glTags.m.delete(k); } else if (T.box.style.display !== 'none') T.box.style.display = 'none'; }
}
/* ---------- a friend out of the picture: a small marker at its edge says which way they are; press it and you walk to them ---------- */
const _glFind = new Map(), _GLT_FIND = 'position:absolute;left:0;top:0;z-index:2;display:flex;align-items:center;gap:7px;padding:4px 11px 4px 5px;border-radius:999px;border:2px solid #d9c39a;background:#faf3e3;color:#3b2a1b;font:600 13px/1.2 Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 10px rgba(20,12,6,.35);pointer-events:auto;cursor:pointer';
function _glFindMake(k) {
  const el = document.createElement('button'), ar = document.createElement('span'), nm = document.createElement('span'), far = document.createElement('span'); el.type = 'button'; el.tabIndex = -1; el.className = 'gd-v3-find'; el.style.cssText = _GLT_FIND;
  ar.style.cssText = 'display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#3b2a1b;color:#faf3e3'; ar.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M6 1.2 10.2 9.6 6 7.6 1.8 9.6Z" fill="currentColor"/></svg>'; far.style.cssText = 'font-weight:500;color:#7a6147';
  el.append(ar, nm, far); const T = { el, ar, nm, far, k, words: '', x: null, y: null }; el.addEventListener('pointerdown', ev => ev.stopPropagation()); el.addEventListener('click', ev => { ev.stopPropagation(); _glFindGo(k); }); _glFind.set(k, T); return T;
}
/** Walk to a friend, whatever floor they are on, and stop beside them. */
function _glFindGo(k) {
  const A = _gll.actors.get(k), w = window.GardenNative && GardenNative.world && GardenNative.world(); if (!A || !Number.isFinite(A.x)) return; const p = { x: A.x + (A.x > _gw.px ? -.9 : .9), y: A.y + .1 }, o = { layer: A.pl || 0, radius: 2 };
  if (w && w.walkTo) w.walkTo(p, null, o); else gardenWalkToPoint(p, null, o);
}
function _glFindFrame(host, seen, w, h) {
  const V = window.Vale3D, out = typeof GardenNative !== 'undefined' && GardenNative.inRoom && GardenNative.inRoom(), now = performance.now(); const show = new Set();
  if (V && V.project && !out && !(V.story && V.story.on && V.story.on())) for (const [k, A] of _gll.actors) {
    if (A.me || A.away || playHidden(k) || seen.has(k) || !Number.isFinite(A.x) || A.x >= GARDEN_ROOM_X) continue; const dx = A.x - _gw.px, dy = (A.y - _gw.py) * .8, d = Math.hypot(dx, dy), pl = A.pl || 0, mine = typeof gardenLayer === 'function' ? gardenLayer() : 0; if (d < .8 && pl === mine) continue; const b = V.bearing ? V.bearing(A.x, A.y) : 0;
    let ux = d < .5 ? 0 : Math.sin(b), uy = d < .5 ? pl === 1 ? 1 : -1 : -Math.cos(b); const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    show.add(k); const T = _glFind.get(k) || _glFindMake(k); if (!T.el.isConnected) host.appendChild(T.el); if (T.el.style.display === 'none') { T.el.style.display = 'flex'; T.x = null; }
    const steps = Math.round(d), note = pl !== mine ? pl === 1 ? 'underground' : pl === 2 ? 'up above' : mine === 1 ? 'up top' : 'on the ground' : steps + (steps === 1 ? ' step' : ' steps'), words = (A.n || 'Your friend') + '|' + note; if (T.words !== words && (!T.words || now - (T.at || 0) > 250)) { T.words = words; T.at = now; T.nm.textContent = A.n || 'Your friend'; T.far.textContent = note; T.el.setAttribute('aria-label', 'Walk to ' + (A.n || 'your friend') + ', ' + note); { const n = words.length; if (T.wn !== n) { T.wn = n; T.w = T.el.offsetWidth; } } }   // (measured again only when there are more or fewer letters: a look at its width makes the page lay itself out)
    // from the middle of the picture out to a frame that keeps clear of the buttons round it
    const half = (T.w || 130) / 2 + 14, x0 = half, x1 = w - half, y0 = 84, y1 = h - 132, cx = w / 2, cy = (y0 + y1) / 2, t = Math.min(ux > 0 ? (x1 - cx) / ux : ux < 0 ? (x0 - cx) / ux : 1e9, uy > 0 ? (y1 - cy) / uy : uy < 0 ? (y0 - cy) / uy : 1e9), X = cx + ux * t, Y = cy + uy * t;
    T.x = T.x == null ? X : T.x + (X - T.x) * .25; T.y = T.y == null ? Y : T.y + (Y - T.y) * .25; T.el.style.transform = `translate(${Math.round(T.x)}px, ${Math.round(T.y)}px) translate(-50%, -50%)`; T.ar.style.transform = `rotate(${Math.round(Math.atan2(ux, -uy) * 180 / Math.PI)}deg)`;
  }
  for (const [k, T] of _glFind) if (!show.has(k)) { if (!_gll.actors.has(k)) { T.el.remove(); _glFind.delete(k); } else if (T.el.style.display !== 'none') T.el.style.display = 'none'; }
}
function gardenTagsClear() { for (const T of _glFind.values()) T.el.remove(); _glFind.clear(); for (const T of _glTags.m.values()) T.box.remove(); _glTags.m.clear(); }
