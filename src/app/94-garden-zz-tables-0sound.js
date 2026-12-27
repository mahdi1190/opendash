/* ============================================================
   TABLE GAMES: WHAT THEY SOUND LIKE. Every sound is made on the spot from the garden's own voices (_gsTone, _gsHiss, _gsPluck in 94-garden-0sound.js) and
   goes through its volume and its Effects switch. The table has a mute of its own (the speaker in the panel's header), for the games and nothing else.
     gtSound(name, o)      one sound; o.at: seconds from now. Quiet when muted
     gtMoveSound(T, hand)  the sound of what just happened at your table. hand: you put it there yourself, so it does not glide
     gtMuted()             is the table quiet
   ============================================================ */
const gtMuted = () => !!Number(gpGet('tg.mute', 0));
/** One hard thing on another: f how high it rings, k how loud, body how much of the table you hear. */
function _gtsHit(c, o, t, R, f, k, body) {
  f = _gsJ(R, f, 0.05); _gsTone(c, o, t, { type: 'triangle', f, f2: f * 0.72, a: 0.001, d: 0.035, peak: 0.1 * k }); _gsTone(c, o, t, { f: f * 1.83, f2: f * 1.5, a: 0.001, d: 0.018, peak: 0.05 * k });
  _gsHiss(c, o, t, { type: 'highpass', f: 2600, a: 0.001, d: 0.012, peak: 0.12 * k }); if (body) _gsTone(c, o, t, { type: 'triangle', f: 250, f2: 165, a: 0.002, d: 0.075, peak: 0.13 * k * body, lp: 1100 });
}
/** Felt over polished wood: it swells and dies away as the piece does. */
function _gtsGlide(c, o, t, R, d) { _gsHiss(c, o, t, { f: _gsJ(R, 780, 0.08), f2: 430, q: 0.9, a: d * 0.35, d: d + 0.06, peak: 0.24 }); _gsHiss(c, o, t, { f: 2300, f2: 1500, q: 0.7, a: d * 0.3, d, peak: 0.045 }); }
Object.assign(_gsSfx, {
  gtglide: (c, o, t, R) => _gtsGlide(c, o, t, R, 0.17),
  gttap: (c, o, t, R) => _gtsHit(c, o, t, R, 620, 0.62, 1),                                                    // a wooden piece set down
  gttake: (c, o, t, R) => { _gtsHit(c, o, t, R, 900, 0.8, 0.5); _gtsHit(c, o, t + 0.055, R, 600, 0.75, 1.1); },   // it knocks the other one off first
  gtclack: (c, o, t, R, x) => { const f = x && x.floor ? 980 : 1380, b = x && x.floor ? 1.2 : 0.55; _gtsHit(c, o, t, R, f, 1.15, b); _gtsHit(c, o, t + 0.075, R, f * 1.06, 0.42, b * 0.6); _gtsHit(c, o, t + 0.118, R, f * 1.1, 0.17, 0); },   // it lands, and hops twice
  gtstone: (c, o, t, R) => _gtsHit(c, o, t, R, 1850, 0.85, 0.7),
  gtbowl: (c, o, t, R, x) => { const n = Math.min(7, (x && x.n) || 1); for (let i = 0; i < n; i++) _gtsHit(c, o, t + 0.16 + i * 0.055 + R() * 0.02, R, 2300, 0.34, 0.15); },
  gtflip: (c, o, t, R, x) => { const n = Math.min(8, (x && x.n) || 1); for (let i = 0; i < n; i++) _gtsHit(c, o, t + 0.09 + i * 0.05, R, 1050 + i * 55, 0.34, 0.3); },
  gtbeans: (c, o, t, R, x) => { const n = Math.min(12, (x && x.n) || 3); for (let i = 0; i < n; i++) _gtsHit(c, o, t + i * 0.085 + R() * 0.015, R, 760 + R() * 260, 0.36, 0.5); },
  gtpencil: (c, o, t, R) => { _gsHiss(c, o, t, { f: 3300, f2: 2500, q: 1.2, a: 0.03, d: 0.17, peak: 0.075 }); _gsHiss(c, o, t + 0.16, { type: 'highpass', f: 3000, d: 0.01, peak: 0.03 }); },
  gtbox: (c, o, t) => { _gsPluck(c, o, t + 0.17, 784, 0.04, 0.3); _gsPluck(c, o, t + 0.24, 1046.5, 0.035, 0.35); },
  gtcard: (c, o, t, R) => { _gsHiss(c, o, t, { f: 2400, f2: 4200, q: 0.8, a: 0.02, d: 0.075, peak: 0.075 }); _gsHiss(c, o, t + 0.065, { type: 'lowpass', f: 900, a: 0.002, d: 0.035, peak: 0.12 }); },
  gtdeal: (c, o, t, R) => { for (let i = 0; i < 6; i++) _gsSfx.gtcard(c, o, t + i * 0.085, R); },
  gtchips: (c, o, t, R) => { for (let i = 0; i < 4; i++) _gtsHit(c, o, t + i * 0.042 + R() * 0.012, R, 2700, 0.3, 0.1); },
  gtknock: (c, o, t, R) => { _gtsHit(c, o, t, R, 330, 0.5, 1.2); _gtsHit(c, o, t + 0.13, R, 330, 0.45, 1.1); },   // (knuckles: a check)
  gttile: (c, o, t, R) => { _gtsHit(c, o, t, R, 1500, 1, 0.9); _gtsHit(c, o, t + 0.045, R, 1650, 0.3, 0.2); },
  gtdice: (c, o, t, R) => { for (let i = 0; i < 9; i++) _gtsHit(c, o, t + i * 0.052 + R() * 0.03, R, 1150 + R() * 700, 0.3 + R() * 0.2, 0.3); _gtsHit(c, o, t + 0.55, R, 420, 0.8, 1.4); },
  gtset: (c, o, t, R) => { for (const at of [0, 0.09, 0.19]) _gtsHit(c, o, t + at, R, 640, 0.42, 0.8); },
  gtcheck: (c, o, t) => { _gsPluck(c, o, t + 0.12, 659.3, 0.035, 0.4); },
  gtcoins: (c, o, t, R) => { for (let i = 0; i < 5; i++) { _gsTone(c, o, t + i * 0.06, { f: _gsJ(R, 3100, 0.12), d: 0.13, a: 0.001, peak: 0.035 }); _gsTone(c, o, t + i * 0.06, { f: _gsJ(R, 4700, 0.1), d: 0.08, a: 0.001, peak: 0.018 }); } },
  gtwin: (c, o, t) => { [523.3, 659.3, 784, 1046.5].forEach((f, i) => _gsPluck(c, o, t + 0.25 + i * 0.1, f, 0.045, 0.6)); },
  gtlose: (c, o, t) => { [440, 349.2].forEach((f, i) => _gsPluck(c, o, t + 0.25 + i * 0.17, f, 0.035, 0.5)); },
});
function gtSound(name, o) { if (gtMuted()) return false; try { return gardenSfx('gt' + name, o); } catch (e) { return false; } }
const _gtHeardS = { men: new Map() };
function gtMoveSound(T, hand) {
  const s = T.s, id = T.game; if (!s) return; const G = GT_GAME.get(id), men = typeof s.b === 'string' ? s.b.replace(/[.#]/g, '').length : 0, was = _gtHeardS.men.get(T.id), took = was && was.game === id && !was.deal ? was.men - men : 0, cap = s.cap ? s.cap[0] + s.cap[1] : 0, caps = was && was.game === id ? cap - was.cap : 0, say = String(s.say || ''), last = s.last || [], calm = _gtCalm();
  _gtHeardS.men.set(T.id, { game: id, men, cap, deal: 0 });
  if (T.mover == null) { gtSound(id === 'liar' ? 'dice' : id === 'dominoes' ? 'tile' : G.kind === 'cards' ? 'deal' : 'set'); return; }
  if (id === 'chess' || id === 'chess4' || id === 'draughts' || id === 'morris') {
    const step = last.length > 1 && !hand && !calm, at = step ? 0.17 : 0; if (step) gtSound('glide'); gtSound(took > 0 ? 'take' : 'tap', { at }); if (/check/i.test(say) || id === 'chess' && G.check && G.check(s)) gtSound('check', { at });
  } else if (id === 'four') { const i = last.length === 1 ? last[0] : -1, r = i >= 0 ? Math.floor(i / 7) : 5; gtSound('clack', { at: calm ? 0 : (110 + (r + 1) * 45) / 1000, floor: r === 5 }); }   // (as long as gtt-drop in the stylesheet takes)
  else if (_gtIsGo(T)) { if (last.length) { gtSound('stone'); if (caps > 0) gtSound('bowl', { n: caps }); } else gtSound('knock'); }
  else if (id === 'five') gtSound('stone');
  else if (id === 'reversi') { gtSound('stone'); gtSound('flip', { n: Math.max(1, last.length - 1) }); }
  else if (id === 'mancala') gtSound('beans', { n: Math.max(3, last.length) });
  else if (id === 'dots') { gtSound('pencil'); const n = (s.x || '').replace(/\./g, '').length; if (n > (_gtHeardS.boxes || 0)) gtSound('box'); _gtHeardS.boxes = n; }
  else if (id === 'dominoes') gtSound('tile'); else if (id === 'liar') gtSound(/liar|lying|lose|lost/i.test(say) ? 'dice' : 'knock');
  else if (/checks/.test(say)) gtSound('knock'); else if (/bet|call|rais|everything/i.test(say)) gtSound('chips'); else gtSound('card');
}
