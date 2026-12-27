/* ============================================================
   WHAT YOUR DAY DOES TO THE VALE, the rules. Finished work turns up in the garden as things you can walk up to: a parcel at the door, a pennant, a tree that grows.
     DEEDS                 one row for each kind of event: how much of it stands, and the words
     dwFacts()             today's numbers: {tasks, big, clear, streak, focus, plan, inbox, level}. Counts only: no title, note, date, person or sum of money is ever read into them
     dwStands(F)           what those numbers put in the garden: {parcels, pennants, band, tree, lamps, board, doves}
   PRIVACY: all of it is worked out on this page, each time, from the same data as your coins. Nothing here is a garden row, nothing is sent, and a friend in your garden does not see it.
   The one thing kept is how many parcels you opened today (a gift like any other in your own ledger).
   ============================================================ */
const DW_TREE = Object.freeze([1, 3, 7, 14, 30, 60, 120]);   // days in a row at which the tree is the next size
const DW_LAMP_MIN = 25;   // minutes of focus for each lantern
const DEEDS = Object.freeze([
  { id: 'parcels', of: 'tasks', icon: 'package', name: 'Parcels', max: 5, why: 'Each thing you finish today sends a carter to your door. Five parcels at most: he has a back.' },
  { id: 'pennants', of: 'big', icon: 'flag', name: 'Pennants', max: 7, why: 'Each big thing finished this week puts a pennant on the line.' },
  { id: 'band', of: 'clear', icon: 'music', name: 'The band', max: 1, why: 'Nothing left on today’s list. Three musicians have heard, and nobody asked them to stop.' },
  { id: 'tree', of: 'streak', icon: 'tree-deciduous', name: 'The long tree', max: 7, why: 'It grows with the days in a row on which you finished something. At a fortnight it gets a seat, at a month a lamp.' },
  { id: 'lamps', of: 'focus', icon: 'lamp', name: 'Lanterns', max: 8, why: 'Every 25 minutes of focus lights one more lantern, until tomorrow.' },
  { id: 'board', of: 'plan', icon: 'clipboard-list', name: 'The week’s board', max: 1, why: 'A week you looked over in advance gets a painted board and a string of flags. It stays up all week.' },
  { id: 'doves', of: 'inbox', icon: 'bird', name: 'Doves', max: 1, why: 'An empty inbox. The doves carry nothing and look pleased about it.' },
]);
/** Today's numbers, from the page's own sums. null when there is nothing to read yet. */
function dwFacts() {
  let s = null; try { s = typeof gameStats === 'function' ? gameStats() : null; } catch (e) { s = null; } if (!s || !s.done) return null;
  const today = s.today, F = { tasks: s.done.byDay[today] || 0, big: 0, clear: 0, streak: s.streaks.done.current || 0, focus: Math.floor((s.focus.todayMs || 0) / 60000), plan: 0, inbox: 0, level: s.level.level };
  const E = s.xp.entries; for (let i = E.length - 1, n = 0; i >= 0 && n < 600; i--, n++) { const e = E[i]; if (e.day >= s.week && e.day <= s.weekTo && !e.light && e.xp >= 30) F.big++; }
  if (F.tasks) { let open = 0; for (const t of (state.custom || [])) if (t && statusOf(t.id) !== 'done' && inViewScope(t, 'today')) { open = 1; break; } F.clear = open ? 0 : 1; }
  try { const w = _gmReviewWeeks(_gmWs()); F.plan = w.has(s.week) ? 1 : 0; } catch (e) { F.plan = 0; }
  try { const g = state.game || {}, z = typeof seenAll === 'function' ? seenAll('inboxZero') || {} : {}; F.inbox = z[today] || g.ticks && g.ticks.inbox && g.ticks.inbox[today] ? 1 : 0; } catch (e) { F.inbox = 0; }
  return F;
}
function dwStands(F) {
  if (!F) return { parcels: 0, pennants: 0, band: 0, tree: 0, lamps: 0, board: 0, doves: 0 };
  let tree = 0; for (const n of DW_TREE) if (F.streak >= n) tree++;
  return { parcels: Math.min(5, F.tasks), pennants: Math.min(7, F.big), band: F.clear ? 1 : 0, tree, lamps: Math.min(8, Math.floor(F.focus / DW_LAMP_MIN)), board: F.plan ? 1 : 0, doves: F.inbox ? 1 : 0 };
}
/** What is in parcel n of a day: the same on each of your devices. */
const DW_BOX = Object.freeze([[{ 'mat:timber': 2 }, 'two lengths of good timber'], [{ 'mat:stone': 2 }, 'two dressed stones, wrapped like cheeses'], [{ fertiliser: 1 }, 'a sack of compost, still warm, with a ribbon on'], [{ 'mat:timber': 1, 'mat:stone': 1 }, 'a plank and a stone. Somebody has labelled them'], [{ seed: 1 }, 'a packet of seed']]);
function dwBox(day, n) { return DW_BOX[gpDayHash('parcel' + n, day) % DW_BOX.length]; }
