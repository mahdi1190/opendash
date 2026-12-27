/* ============================================================
   THE GREAT TREES OF MIDWINTER, for hands and feet (they stand in src/vale3d/57w-feast-1street.js, V.feast). You go round them, you read what the town has tied to them,
   and once a day you may tie on a label of your own, for which somebody has always left a coin or two in the tub. Works at every tree there is, never at one by name.
   ============================================================ */
const FEAST_LABELS = Object.freeze([
  'I wish for a quieter upstairs. If upstairs is reading this: you know.', 'That she writes. Even a rude letter.', 'A new roof, or a drier sort of rain.', 'I would like it to have been an accident.',
  'World peace, and the big sausages back at the third stall.', 'For my brother to stop lending money to my brother.', 'To be asked to dance by somebody who can.', 'Let the Watch look twice. Just once, let them look twice.',
  'A husband. Used is fine.', 'That the trams learn humility.', 'I have everything I need and I have never been so frightened.', 'Give Dad his words back.',
  'One night with the window open.', 'That nobody finds the other key.', 'More light in our lane. We asked nicely for nine years.', 'I wish I had gone with her to the station.',
  'A goose who minds its own business.', 'To win at anything, against anybody, in front of everybody.', 'That he gets what he gave.', 'Six more weeks sober, then we will see about seven.',
  'I wished for snow and I am sorry.', 'Let it be a boring year.', 'That my tomatoes humiliate Horace’s tomatoes.', 'To whoever took the bicycle: the brakes do not work. Happy midwinter.',
  'For the baby to look like nobody in particular.', 'That the mayor walks home through our street, once, in the dark.', 'A second chance. Failing that, a decent coat.', 'I want to like them as much as I say I do.']);
const _fst = { read: -1, day: '' };
function _fstTrees() { const V = window.Vale3D; return V && V.feast && typeof gardenLayer === 'function' && !gardenLayer() ? V.feast.trees() : []; }
function feastRead() { const t = Date.now(), n = FEAST_LABELS.length; let i = (Math.floor(t / 1000) * 7 + 3) % n; if (i === _fst.read) i = (i + 1) % n; _fst.read = i; if (typeof gartEmoteRun === 'function') gartEmoteRun('think'); gardenToast('“' + FEAST_LABELS[i] + '”'); }
function feastDone() { return !!_gdG().led['feast.' + _gdToday()]; }
function feastHang() {
  if (feastDone()) return; const G = _gdG(), c = 40; G.led['feast.' + _gdToday()] = { d: _gdToday(), k: 'feast', c, n: 1 }; _gd.rev = (_gd.rev || 0) + 1; _wdSave(); if (typeof gartEmoteRun === 'function') gartEmoteRun('cheer');
  try { gardenTickSoon(); gardenRepaintSoon(); gardenSfx('coin'); } catch (e) { /* only the flourish */ } gardenToast(`Your label is on the tree. Nobody saw what you wrote. ${c} coins were in the tub, for whoever dared.`);
}
function feastActRows(px, py) {
  const out = []; for (const q of _fstTrees()) { const x = q.x, y = q.z / .8; if (Math.hypot(x - px, (y - py) * .8) > 2.1) continue; const row = (key, words, pri, run) => out.push({ key: 'feast:' + key, act: 'look', words, name: '', x, y, pri, reach: 3, run: () => { run(); return true; } }); if (!feastDone()) row('hang', 'Tie a wish to the tree', .9, feastHang); row('read', 'Read somebody’s wish', .6, feastRead); }
  return out;
}
{
  /* eslint-disable no-func-assign */
  if (typeof gardenFolkActRows === 'function') { const f = gardenFolkActRows; gardenFolkActRows = function (px, py) { const rows = f.apply(this, arguments); try { rows.push(...feastActRows(px, py)); } catch (e) { /* no tree today */ } return rows; }; }
  /* feet go round what the feast has set down: the part of a step that leads into it is turned along its side */
  if (typeof gardenPhysWalk === 'function') { const f = gardenPhysWalk; gardenPhysWalk = function (dx, dy, dt) {
    const V = window.Vale3D, L = V && V.feast && !gardenLayer() ? V.feast.stills() : null; if (L && L.length) for (const b of L) { const ex = _gw.px - b.x, ez = _gw.py * .8 - b.z, d = Math.hypot(ex, ez), R = b.round + .24; if (d > R + .3 || d < .01) continue; const nx = ex / d, nz = ez / d, z = dy * .8, into = -(dx * nx + z * nz), room = Math.max(0, d - R); if (into > room) { const k = into - room, s = -dx * nz + z * nx >= 0 ? 1 : -1; dx += nx * k - nz * s * k * .7; dy += (nz * k + nx * s * k * .7) / .8; } if (d < R - .03) { const o = Math.min(2 * dt, R - d); dx += nx * o; dy += nz * o / .8; } }
    return f.call(this, dx, dy, dt); }; }
  /* eslint-enable no-func-assign */
}
