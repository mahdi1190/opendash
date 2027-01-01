/* ============================================================
   CROSSING FLOWERS BY HAND (team GROW, Fleetwater 4.0). The rules are the bees' (94-garden-grow-1cross.js); this is the way to them on foot:
     with empty hands and a pollen brush, before a flower in bloom that has another of its kind near enough: take pollen, then brush it on that other one.
     A cutting of a colour you bred lies in the seed pouch with the seeds, first of all, and goes into the ground as they do.
     gardenCrossRows(px, py)   the prompt        _gfmCut(id)   { id, p, h, def, name } for 'cut:<plant>-<hue>', else null
     gardenCuttings()          the cuttings you have, as the pouch shows them
     A flower you could also pick: E picks it, R takes the pollen. With pollen on the brush E brushes, so that nobody cuts what they meant to cross.
     gardenCrossR()            R was pressed with empty hands: true when there was pollen to take
   ============================================================ */
function gardenCrossR() { let r = null; try { r = typeof _gw !== 'undefined' && _gw.on && gardenCrossRows(_gw.px, _gw.py)[0]; } catch (e) { return false; } if (!r) return false; r.run(); return true; }
function _gfmCut(id) { const s = String(id || ''); if (!s.startsWith('cut:') || typeof gardenGrowCutParse !== 'function') return null; const c = gardenGrowCutParse(s.slice(4)); return c ? { id: s, p: c.p, h: c.h, def: c.def, name: gardenGrowName(c.def, c.h) } : null; }
function gardenCuttings() { let I = {}; try { I = gardenModel().wallet.items || {}; } catch (e) { return []; } return Object.keys(I).filter(k => k.startsWith('cut:') && I[k] >= 1).map(_gfmCut).filter(Boolean); }
function gardenCrossRows(px, py) {
  if (typeof _gwcHasBrush !== 'function' || !_gwcHasBrush() || gardenFarmTool() !== 'hands') return []; let m = null; try { m = gardenHere(); } catch (e) { return []; } if (!m || m.visit && !coLinked() || m.worldPending) return [];
  const [c, s] = _gfmFacing(), fx = px + c * .8, fy = py + s * .9, D = _gwc.dab && Date.now() - _gwc.dab.at < GROW_CROSS.dabMs ? _gwc.dab : null;   // clock-ok: how long pollen stays on the brush
  let b = null, bd = 1.25; for (const p of m.plants) { const d = Math.hypot(p.x + .5 - fx, (p.y + .5 - fy) * .8); if (d < bd && !p.pend && _gwcDabOk(p, m)) { bd = d; b = p; } } if (!b) return [];
  const done = _gdG().wd[_gwcBrushKey(_gdToday())], L = Array.isArray(done) ? done : []; if (L.length >= GROW_CROSS.brushDay) return []; const been = (p, q) => { const r = [p, q].sort(); return L.some(o => Array.isArray(o) && o[0] === r[0] && o[1] === r[1]); };
  const what = b.def.name.toLowerCase().replace(/^the /, ''), row = (words, run, brush) => [{ brush: !!brush, stand: { x: px, y: py }, key: 'gw:cross:' + b.uid + words[0], src: 'gw:cross', act: 'gw', words, name: '', x: b.x + .5, y: b.y + .9, promptY: b.y - .9, pri: brush ? 1.4 : .55, run: () => { const r = run(); if (r && r.ok === false && r.msg) gardenToast(r.msg, { icon: 'paintbrush' }); return true; } }];
  if (D && D.id === b.def.id) return D.uid === b.uid || been(D.uid, b.uid) || Math.hypot(D.x - b.x, D.y - b.y) > GROW_CROSS.brushR ? [] : row(`Brush the pollen on this ${what}`, () => gardenGrowBrush(b), true);
  return m.plants.some(q => q !== b && q.def.id === b.def.id && !q.pend && _gwcDabOk(q, m) && !been(q.uid, b.uid) && Math.hypot(q.x - b.x, q.y - b.y) <= GROW_CROSS.brushR) ? row(`Take pollen from this ${what}`, () => gardenGrowDab(b)) : [];
}
