/* ============================================================
   THE ROOM GAMES, the keys. While a room game is open (94-garden-zz-rgames-0stage.js) every key is its own, so this listener has to be the first on the window: before
   the room's walking, the menu, the map. RGKEYS.fn(ev, down) says whether it took the key; null: no game is open and nothing here does anything.
   ============================================================ */
const RGKEYS = { fn: null };
if (typeof window !== 'undefined') for (const t of ['keydown', 'keyup']) window.addEventListener(t, (ev) => { if (RGKEYS.fn && RGKEYS.fn(ev, t === 'keydown')) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
