
/* ============================================================
   THE ROOF RUN. Here and there in the towns a pennant stands on a ridge. Climb up to it, click it, and after three counts it is over seven roofs to the last one. Your best time on
   each run is kept. A friend up there with you starts on the same count; wherever they are they hear how it went, and see the pennants you run for.
   The runs themselves are found by the roofs (src/vale3d/84c-roof-run.js), so both screens have the same ones. On the wire only `gl:fx roof go|end` with the run's id and the time.
   ============================================================ */
const _rrn = { t: 0, near: [], run: null, el: null, ask: null, theirs: new Map() };
const ROOF_RUN = Object.freeze({ reach: 1.15, count: 3, most: 120, join: 7, coins: 14 });
function _rrnBest(id) { const b = gpGet('roofrun', ''); const m = new RegExp('(?:^|;)' + id.replace(/[^\w-]/g, '') + '=(\\d+)').exec(String(b)); return m ? Number(m[1]) : 0; }
function _rrnKeep(id, n) { const L = String(gpGet('roofrun', '') || '').split(';').filter(s => s && !s.startsWith(id + '=')); L.push(id + '=' + n); gpSet('roofrun', L.slice(-60).join(';')); }
const _rrnSay = (n) => (n / 10).toFixed(1) + ' s';
/** The offer up on the ridge. */
function gardenRoofRunRows() { if (_rrn.run || !_tops.on) return []; const R = _rrn.near.find(r => Math.hypot(r.P[0].x - _gw.px, (r.P[0].y - _gw.py) * .8) < 1.6); if (!R) return []; const b = _rrnBest(R.id); return [{ key: 'top:run', act: 'move', words: b ? `Run the roofs again (best ${_rrnSay(b)})` : 'Run the roofs', icon: 'flag', x: R.P[0].x, y: R.P[0].y, src: 'top', run: () => { gardenRoofRunGo(R, true); return true; } }]; }
function gardenRoofRunGo(R, tell) {
  if (_rrn.run) return; const now = performance.now(); _rrn.run = { R, i: 1, at: now + ROOF_RUN.count * 1000, said: ROOF_RUN.count + 1, down: 0 }; const el = _rrn.el = document.createElement('div'); el.className = 'gd-roofrun'; el.setAttribute('role', 'status'); if (_gw.box) _gw.box.appendChild(el); if (tell) try { gardenLiveFx('roof', 'go', { i: R.id }); } catch (e) { /* alone */ } if (typeof _gwEnsureLoop === 'function') _gwEnsureLoop();
}
function _rrnStop(words) { const U = _rrn.run; _rrn.run = null; const el = _rrn.el; _rrn.el = null; if (el) { if (words) el.textContent = words; setTimeout(() => el.remove(), words ? 3600 : 0); } return U; }
function _rrnDone() {
  const U = _rrn.run, n = Math.max(1, Math.min(999, Math.round((performance.now() - U.at) / 100))), id = U.R.id, was = _rrnBest(id), best = !was || n < was, T = _rrn.theirs.get(id), beat = T && performance.now() - T.t < 90000 ? T : null; if (best) _rrnKeep(id, n); _rrnStop(`${_rrnSay(n)}${best ? was ? ', your best yet!' : ', a first time to beat' : `, best ${_rrnSay(was)}`}`); try { gardenLiveFx('roof', 'end', { i: id, n }); } catch (e) { /* alone */ }
  const paid = _gdfPayDay('roofrun.' + id, ROOF_RUN.coins, 3); try { gardenSfx(best ? 'level' : 'cheer'); } catch (e) { /* quiet */ } if (typeof gartEmoteRun === 'function') setTimeout(() => { if (!_rrn.run && !_lp.r) gartEmoteRun('cheer'); }, 250); gardenMessage(`Over the roofs in ${_rrnSay(n)}.${beat ? n <= beat.n ? ` ${beat.by} took ${_rrnSay(beat.n)}: you win.` : ` ${beat.by} was quicker: ${_rrnSay(beat.n)}.` : ''}${paid ? ` +${ROOF_RUN.coins} coins.` : ''}`, { icon: 'flag', ms: 8000 }); try { _gdSave(); } catch (e) { /* later */ }
}
function gardenRoofRunFrame() {
  const V = window.Vale3D, now = performance.now(); if (!V || !V.roofRuns || !V.roofFlags || typeof _gw === 'undefined') return; if (now - _rrn.t > 600) { _rrn.t = now; let L = []; try { L = gardenLayer() || !window.GardenVale3D || !GardenVale3D.on() ? [] : V.roofRuns(_gw.px, _gw.py * .8, 46); } catch (e) { L = []; } _rrn.near = L; if (!_rrn.run) { const S = _rrn.see && now - _rrn.see.t < 90000 && L.find(r => r.id === _rrn.see.id); V.roofFlags([...L.map(r => ({ ...r.P[0], k: 2 })), ...(S ? S.P.slice(1).map(p => ({ ...p, k: 1 })) : [])]); } }
  const U = _rrn.run; if (!U) return; const left = (U.at - now) / 1000, el = _rrn.el;
  if (left > 0) { const c = Math.ceil(left); if (c !== U.said) { U.said = c; if (el) el.textContent = c > 0 ? `Ready… ${c}` : ''; V.roofFlags(U.R.P.map((p, i) => ({ ...p, k: i === 1 ? 0 : 1 })).slice(1)); try { gardenSfx('tick'); } catch (e) { /* quiet */ } } return; }
  if (U.said) { U.said = 0; try { gardenSfx('strike'); } catch (e) { /* quiet */ } } const p = U.R.P[U.i], d = Math.hypot(p.x - _gw.px, (p.y - _gw.py) * .8); if (!_tops.on && !_lp.r) U.down = U.down || now; else U.down = 0;
  if (d < ROOF_RUN.reach && (_tops.on || _lp.r)) { U.i++; if (U.i >= U.R.P.length) { _rrnDone(); return; } try { gardenSfx('catch'); } catch (e) { /* quiet */ } V.roofFlags(U.R.P.map((q, i) => ({ ...q, k: i === U.i ? 0 : 1 })).slice(U.i)); }
  if (-left > ROOF_RUN.most || d > 40 || U.down && now - U.down > 20000) { _rrnStop('The run is over. The pennant is still up there.'); return; } if (el) { const w = `${(-left).toFixed(1)} s · ${U.i} of ${U.R.P.length - 1}${U.down ? ' · back up you go' : ''}`; if (el.textContent !== w) el.textContent = w; }
}
/** A friend set off, or came in. */
function gardenRoofRunHeard(A, ev) {
  const by = String(A && A.n || 'Your friend').split(/\s+/)[0], id = String(ev.i || ''); if (ev.e === 'go') { _rrn.see = { id, t: performance.now() }; const R = _rrn.near.find(r => r.id === id); if (R && !_rrn.run && _tops.on && Math.hypot(R.P[0].x - _gw.px, (R.P[0].y - _gw.py) * .8) < ROOF_RUN.join) { gardenRoofRunGo(R, false); gardenMessage(`${by} is racing you over the roofs!`, { icon: 'flag', ms: 4000 }); } else gardenMessage(`${by} is off over the roofs.`, { icon: 'flag', ms: 4000 }); return; }
  if (ev.e === 'end' && Number.isInteger(ev.n)) { _rrn.theirs.set(id, { n: ev.n, by, t: performance.now() }); if (_rrn.theirs.size > 40) _rrn.theirs.clear(); _rrn.see = null; gardenMessage(`${by} came over the roofs in ${_rrnSay(ev.n)}.`, { icon: 'flag', ms: 6000 }); }
}
