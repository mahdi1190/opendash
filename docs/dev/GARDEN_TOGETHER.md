# Playing together, live, in each other's gardens

The owner's words: "If I allow it, we should see what each other does: 100% of all actions in each other's gardens, plant stuff, buy our own stuff; it says planted by me or [my friend] or whoever; we need to think about how we share the gift or reward; we want it live and fully interactive, players interact with each other."

Code: `lib/relay/space-room.mjs` (the relay's pass-through room), `lib/friends/live-room.mjs` (a client's socket to it), `lib/friends/live.mjs` (the service: sessions, permissions, checks), `server/routes/garden-live.mjs`, `src/app/94-garden-live-*.js` (0rules: pure, also evaluated by Node; 1core; 2visit: a visitor's world; 3host: the host's authority, diary and Undo; 7contest: contests, section 15; 7goal: shared goals, section 17; 7pals: playdates, section 18; 7snap: the group photo, section 19; 7trade: trading, section 16), `src/styles/94-garden-live.css`, `src/styles/94-garden-live-trade.css`.

## Canonical island agreement (v3)

Discovered places that the owner deliberately sets out are shared in the
optional snapshot `rp`: bounded known sight IDs and integer cells. The browser
and Node cleaners retain the same values. Visitors derive the host's physical
sights and doors without copying those placements into their own garden.
Putting a place away retains its discovery, room history and gifts.

The shared-goal HUD starts as a compact progress chip. Expanding or hiding its
details is local presentation; host Skip remains a separate action. Progress,
contributions, completion and reward authority retain their existing protocol.

One isolated encrypted visit used both pointer and normal Enter, Tab and Space
inputs to expand and hide the same retained goal details. Focus returned to the
toggle; neither account's goal, contributions or ledger changed, and Skip was
not activated. The same pair completed a natural fishing wait, nibble and bite;
that observation does not claim a landed catch.

A room-follow invitation belongs to the exact current peer and room. It retires
when that peer leaves or changes rooms, departs the visit, or loses the placed
doorway. Go in too rechecks the same conditions before using normal room entry.
Local entry and leaving the Garden also remove the transient invitation. Its
existing maximum lifetime remains unchanged; no extra polling or messages run.

An ordinary encrypted-pair route covered both cellar and den invitations. The
visitor stayed outside while the host used Leave: the prompt disappeared with
more than thirteen seconds of its original lifetime remaining and the peer's
current room cleared. On reentry, a fresh Go in too still brought the visitor
into the host's current room. Put away and Undo continued to preserve the
original placement, discovery dates and each account's own progress.

Saved and live spatial data must name the same actual island identity.
Current `GARDEN_WORLD.v=3` uses fingerprint `c34545b986e497d5d9df5d51`;
known predecessor `94f5b2dbe4dce765cafb2b40` remains playable on the updated app.
The c345 asset adds mechanics metadata while preserving coast, 128 section IDs
and reserved locations. Node and browser consume the same frozen asset.
App capability is `GL_V=5`; actual c345 sessions use 5 and known 94f sessions
use 4. Entry, snapshots and spatial acts still require exact actual `wv`/`lh`
equality. Supporting both identities does not admit a mixed-tag live session.
Earlier social records remain preserved instead of replaying them at unrelated
locations.

The host remains authoritative for ownership, unlocked land, placement,
rewards and shared simulation. Canonical coast/reservations do not create new
visitor permissions. The existing plant/decor snapshots omit records marked
`_packed:3`; the owner's **Bag → Stored garden** recovery uses normal move
authority, then the restored row can be published. Full records remain in the
owner's state and same-user device sync; visitors receive only the existing
display/simulation rows.

Earned structures publish deliberate typed `fp` placements. A visitor follows
the host's positions, not a locally chosen nearby fallback. Ownership alone
does not make a packed structure appear. Host **Put away** removes its placement
while preserving its entitlement/progress. The optional workshop selection
still uses `wd.aw`, independently of structure positions. Optional side piers
come only from the displayed host's owned `wk` works and actual world tag;
visitors derive the same built deck footprints. Unbuilt reservations add no
boards or walking floor, and a visitor's own purchases do not alter the host's
piers.

Outdoor position persistence is also keyed by world version/fingerprint, so a
home foot from an earlier layout cannot silently become a v3 pier or room foot.
Visiting does not overwrite the player's own saved home position. Earlier
Designer archives stay complete on the owner; shared designs use the canonical
compatible projection instead of replaying raw earlier coordinate overrides.

Ordinary isolated v3 play completed an encrypted visit with matching world and
layout, accepted visitor watering, stored aged plant/rotated decor recovery and
normal leave/Home cleanup. Separate structure/Designer recovery retained earned
state and full archives through ordinary Set out / Put away / Undo / Keep / Cancel.

Same-user device sync is a separate path from live friend visits. In
`lib/sync/model.mjs`, one internal `@xy:[x,y]` register prevents mixed-axis moves;
care/harvest/storage fields remain independent. `lib/garden-world-fence.mjs`
holds incompatible original registers, and `lib/sync/e2e.mjs` carries their `gw`
provenance inside encrypted incremental payloads. An ordinary genuinely paired
two-device move concurrent with watering converged on complete coordinates and
care, with age/variant intact after normal reload. No virtual key entered the
dashboard rows.

A genuine physical local Update produced the canonical layout after full/exact
backups. An actual older document's incompatible full Garden was preserved with
its provenance; repeated identical input reused the immutable archive. That run
completed its component download with the exact archived bytes. The current-client
ACK refresh branch did not arise naturally and remains unplayed. A stale
second-device Garden is not independently restamped or silently chosen as
canonical; preserved component downloads are not automatic imports. The older tables below retain historical protocol-2/3 fields, which
do not override current exact-tag session agreement. Support for known 4/5
world sessions does not establish every client version, historical migration
or reflection/visual result.

### Choosing one island across the owner's computers

The live visitor host and the owner’s other computers use different authority
paths. For a first same-user island, only the unique current authenticated
encrypted-group creator can run the deliberate relayout after a complete fresh
sync pass. Every current member server must first advertise matching
`island:{v:1,wv,lh}` inside its encrypted device document. A name, a plain app
version or an online dot does not prove support; earlier servers and unknown
or incomplete histories remain blocked before the canonical commit.
The known 94f Garden stays usable until the owner chooses **Garden > Menu >
Update my garden**. Migration 101 is deliberate (`auto:false`); updating the app
does not perform it.

The creator publishes one immutable full snapshot per generation. Current
generation 2 uses encrypted-only `garden/island-handover-mechanics1.json` and
records the previous Garden identity/hash; the generation 1
`garden/island-handover.json` is retained intact. Bounded parts, actual
authenticated creator-written registers and complete SHA/content validation
remain required. Retry republishes that generation's first saved snapshot.

Other computers choose **Use updated island** deliberately. They first retain
full-folder/exact state backups and an immutable complete earlier-Garden copy;
the transaction replaces only Garden. When the predecessor has diverged from
the shared copy, **Review shared Garden** requires the explicit **Use shared
Garden and keep earlier copy** choice or lets the owner **Keep earlier Garden**.
The reviewed hashes are rechecked and the complete earlier Garden is retained
under **Settings > Data > Preserved Garden copies** before replacement. This
does not merge the two Gardens. Currently held matching canonical changes
are projected onto the complete snapshot with their original HLCs, so a later
watering or move on the creator is not overwritten by restamping an earlier
snapshot. The private pre-commit baseline journal and atomically applied ticket
resume after a matching committed import before ordinary local capture. An
already current computer does not import that generation's first snapshot
again.

Legacy world2 local writes remain ordinary untagged split-axis changes until
the explicit update; world3 moves use exact layout provenance and atomic
`@xy` pairs. Earlier-layout registers stay preserved, with qualified attention
copy explaining that matching island and other dashboard changes can still
sync. Preserved component downloads are recovery records, not silent imports.
An earlier paired flow for the initial v3 handover completed creator Update and
deliberate import, kept
the exact earlier Garden archive and retained newer watering performed before
import. Later movement/care converged with original age/variant after reload
and Leave, with no app errors. This does not cover every race, restart path or
historical save variant.

## 1. The shape of it

**The garden's owner's computer is the truth.** A visitor sends intents ("plant carrot at 4,5"). The host checks them with the same rules the owner's own clicks go through, applies them to the host's own garden, and tells everyone there what happened. Everyone animates that. No visitor ever writes the host's data. If the host is not in their garden, a visit is the saved copy, in the same world (section 10).

**A star, not a mesh.** Every message goes visitor to host or host to visitor, sealed for that pair of friends (the same envelopes as every friend message, `sealPair`). So two visitors need not be friends with each other, and neither learns the other's friend id: the host gives each person a small slot number (0 is the host), a first name and a look.

**Connected only while both are in a garden.** Nothing runs unless a host's page is on their own garden and a visitor's page is on that garden's visit. A page that stops saying so is dropped after 2.5 minutes; one going away says so and has 20 seconds to come back (a reload); one whose tab is hidden has 15 minutes, because a browser slows or freezes a hidden tab while its person is still there.

**One tab hosts.** Every open tab hears the same events, and two tabs each applying what a visitor asks would double crops and gifts. So the page says which tab it is (`tab` in `/here`), the server names one (`lead`), and only that one may speak for the garden (`/host`). Another tab of your garden says so and waits; if the host tab closes it takes over at its next beat (a closed tab says so at once; a silent one loses the place after 95 s), and nobody is sent away. Posts and parcels have ids that say what they are, so even two tabs at once could not double anything.

## 2. Permissions (host's choice, per friend, visible to both)

| Level | May do |
|---|---|
| none (the default for everyone) | the saved copy only; a knock shows up at the host's gate, and the host can let them in with one tap |
| Look | walk, emote, say preset phrases, wave and high five |
| Help | Look, plus water, weed, and pick what they planted themselves |
| Play | Help, plus plant, place decorations, fertilise with their own fertiliser, move, turn or take back what is theirs, gifts |

Also: **the gate** (open or closed, whatever the levels say; a new garden's gate is open but nobody has a level), **May touch my things** per friend (off: a visitor can never move, dig up, take or pick what is the host's), and **Harvest share** per friend (below). Group members never get more than Look unless the host chooses that friend's level by hand. Levels are data (`GL_LEVELS`, `GL_ACTS`).

Stored in `friends/garden-live.json` (synced, end-to-end only; not in the state file, not readable by the assistant). The computer hosting reads the file again for every intent and every knock, and every 3 seconds while anyone is here, so a level lowered or a gate closed on your phone takes effect at once on whichever computer is hosting, and the page is told. A friend with no level learns nothing from a knock: the same "ask them" whether you are in your garden or not, gate open or shut; and if you do not share your presence with them, no answer at all (they still show up at your gate if you are there). A friend you gave a level to may hear that you are away.

## 3. What each message is

All are friends kinds with a strict schema (`lib/friends/live.mjs`): ids, cells and numbers, plus names the host passes on (one line, capped, shown with `textContent`). `s` is the session (a random id per visit), `q` a counter per direction: anything not newer than the last is dropped, so a replayed message does nothing even after a restart. Live kinds are never stored, queued or retried.

| Kind | Way | Body |
|---|---|---|
| `gl:knock` | V to H | `{v, k?}`: the protocol version, and the key made for this visit that the room's ticket will name (needed for the relay road). The only live kind but `gl:hi`, `gl:no` and `gl:bye` that may use the friend's mailbox (a post; 200 a day at most per friend, `LIVE_KNOCK_DAY`, and the kind's own rate). These are awaited: `sendLive` returns `failed` and `why` (`rate`, `cap`, `route`, `seal`, `post`, `limit` when their relay answered 429), counted as `live-post-failed` (the log line names the relay's error and retry time), and a knock that did not leave shows the visitor "could not be sent" (`unsent`) instead of "no answer". Read from the mailbox instead of pushed, one still inside its `ttl` (+30 s) counts, and `liveLink.wake()` (a host at home, a visitor waiting) reopens a dropped live connection and reads the mailbox at once. A visitor knocks 3 times, 7 s apart, then once per later round, the rounds 90 s, 3, 6 and 12 min apart (10 min after a `limit`, which shows the visitor the `limit` note); Knock starts again |
| `gl:hi` / `gl:no` | H to V | `{v, s, lv, w, r?: {n, t, e}}`: you are in (level, slot, the room's nonce and ticket, good for 15 minutes) / `{v, why: closed\|ask\|away\|full\|old\|road\|budget}` |
| `gl:me` | V to H | `{s, q, a?, g?, pet?}`: how I look (allow-listed ids; drawn through the avatar kit on each side). `g`: what I carry, `{r, n, b, c}` rod, net, float and can ids (2.39) |
| `gl:who` | H to V | `{s, q, w, n, a?, pet?, lv, on, x?, y?}`: someone here or gone |
| `gl:go` | both | `{s, q, w?, x, y, r?}`: walking to a destination, never a stream of positions. The host's page answers every walk with the way round the beds (`r`: up to 12 turns), so nobody walks through a bed or a bench |
| `gl:em` | both | `{s, q, w?, e, c?, to?}`: an emote, a preset phrase or an interaction, ids from tables on each side |
| `gl:fx` | both | `{s, q, w?, c, e, i?, x?, y?, n?, ql?, nw?}`: what people SEE each other do (2.27.9; `GL_FX_KINDS`): `pet` a clip id or pat / eat, `wow` a spectacle, `nap` on / off, `roam` a species of the host's pack, `fish` cast (with the cell) / bite / reel / land / lost / in, `bug` sneak / swing / miss / gone (`i` the bug's key), `got` what was caught or found (`e` kind, `i` id, `n` cm, `ql`, `nw` bit 1 new, bit 2 record), `make` a recipe, `ct` a contest round (2.30, host to guests only: start / board / end / stop, with `tt` its length and `l` the board; section 15), `snap` ask for a group photo (2.32: `i` its id, `x` and `y` the cell its frame is centred on; section 19). A kind of its own, so an older app drops it and `GL_V` stays 2 |
| `gl:ph` | both | `{s, q, w?, l: [row], j?}` (4.0; `GL_PH`, `glPhOk`): loose things (balls, crates, barrels): up to 12 rows of whole numbers as text, `id,n,own,st,x,y,h,qx,qy,qz,qw[,vx,vh,vz,wx,wy,wz]`. Whoever touched a thing last speaks for it (`own`, a slot); a touch makes `n` one higher; the higher `n` wins, then the lower slot. The host passes a guest's rows on, stamps `w`, keeps the record, and sends the list to whoever comes in (`j` 1). A guest may only send rows it owns. How it moves: GARDEN_PHYSICS.md. A kind of its own, so an older app drops it |
| `gl:pp` | both | `{s, q, w?, l: [{u, e?, x, y, gx?, gy?, r?, f?}]}` (2.32; `GL_PP`, `glPpOk`): where pets really are, section 18. `u` 0 is the sender's own companion, 1 to 3 the host's pack (`e` its species, the host alone); tenths of a cell; `gx`, `gy` where it is walking to. A guest's goes to the host and on to the others. A kind of its own, so an older app drops it and `GL_V` stays 2 |
| `gl:cr` | H to V | `{s, q, l: [{u, e, x, y, h, f, k?, m?}]}` (2.28.1): the creatures about in the host's garden, the whole list (at most 8) every 2 s while one moves and every 7 s when they rest, a kind of its own (an older app drops it). A guest takes each leg at the pace they come in. Tenths of a cell; `k` the clip; optional `m` the host's ground/air/water medium (2.63.7) |
| `gl:fs` | H to V | `{s, q, l: [{u, e, c, x, y, tx, ty, st, to?, n?}]}` (2.34): the fish in the host's water (section 20), the whole list (at most 20) when a fish changes state, at most every 0.4 s, and every 6 s anyway (20 s when there are none). A kind of its own: an older app drops it |
| `gl:sum` | H to V | `{s, q, h, n}` (2.34.1): a fingerprint of the plants and decorations the host has told everyone about, every 30 s (section 21) |
| `gl:tr` | both | `{s, q, w?, t, e, to?, v?, n?, an?, o?, p?, c?, d?, r?, why?}` (2.30; `GL_TRADE`, `glTradeOk`): a trade between two people there, section 16. `t` its id, `e` the step (guest to host: ask, hi, offer, ok, no, end, chk; host to guest: st, go, x). A kind of its own, so an older app drops it and `GL_V` stays 2 |
| `gl:goal` | H to V | `{s, q, g, c, n, of, st, p: [[slot, part]]}` (2.30): a shared goal (section 17), the whole state each time: `g` its id, `c` which goal (`GL_GOALS`), `n` how far, `of` how many, `st` 0 going / 1 done / 2 let go, `p` the part each person here has done. A kind of its own (an older app drops it) |
| `gl:do` | V to H | `{s, q, i, t, p?, x?, y?, r?, k?, item?, to?}`: an intent; `i` is the sender's id for it (exactly once; `[0-9a-z]{6,24}`, so it can never look like a credential when it syncs) |
| `gl:res` | H to V | `{s, q, i?, w, t, ok, why?, ...}`: what happened, to everyone (a refusal only to the sender) |
| `gl:d` | H to V | `{s, q, ops}`: the garden changed: rows added, changed, removed |
| `gl:snap` | H to V | `{s, q, n, of, d}`: the garden as it is now, in pieces of 3,600 characters. With `p` in it: only the parts named there (section 37) |
| `gl:lv` `gl:bye` `gl:ping` | | the level changed; I left, you were sent home, that is your share of the relay today, or (`why: again`) I do not know that session, knock again; still here? |
| `gl:q` | V to H | `{i, t, p, x, y, r?, at}`: **not live**: done on the saved copy, to wait for the host (section 10). The same fields and id as `gl:do` |
| `gl:perm` `gl:ask` | H to V, V to H | **not live**: `{lv, q}` what you may do in my garden, told when it changes and at a knock, so you know when I am out; `{v}` may I do more? It shows at the gate |
| `gl:post` | H to V | `{id, why: crop\|back\|did\|trade, i?, d?: go\|x, items}`: **not live**: posted things (a crop, something handed back), queued like any friend message until it arrives, taken once by id. The id says what it is (`c<plant>-<pick>`, `b<intent>0`), so the same post made twice is one. Each friend has their own place for them: 120 waiting, 120 a day; nobody can push another friend's out |

Historical protocol note (the current app advertises `GL_V=5` and uses exact-world session 4/5 agreement above): the earlier protocol was `GL_V`, 2 since a visit became the world. A `v` that is not the host's gets `gl:no {why: 'old'}`, older or newer, and that visitor keeps the saved copy: an older app gets its old look-only page, a newer one the world, with a plain note in the tag. An app older than all this does not know these kinds and drops them: the knock is never answered.

## 4. How messages travel

1. **A direct link** when one is open (same network or global IPv6): free of any relay.
2. **Page to page** (`lib/friends/live-rtc.mjs`, `src/app/94-garden-live-8rtc.js`): a WebRTC data channel between the two browsers, which finds its way through both routers with no port opened. The section below.
3. **The relay's pass-through room** otherwise, and underneath the channel as the road back. All are sealed end to end. The relay sees sizes and times, the host's key, and a key made for each visit. It can see that a host has visitors and how many, and their addresses as any server does, but not who they are: a visitor never shows it their identity key.

### Page to page

A visit always starts by the relay (or a direct link), at once; the channel comes up a second or two later and everything moves over to it. It is a road like the others, **under** the `gl:` kinds: this server seals each message for the friend, hands the envelope to its page (`/api/events`, `{k: 'rtc', e: 'env'}`), the channel carries it, their page posts it unopened to their server (`POST /api/garden-live/rtc`), and there it passes the same checks as one from the room (`receive(env, 'room', id)`). So a new kind, or a new `gl:fx` family, needs nothing for it, something sent to one friend is readable by that friend alone, and a page never sees what the server refused.

- **Making it**: `gl:rtc`. Each side says `hi`; an app without this drops the kind and stays on the relay, so there is no new `GL_V`. The visitor's page offers, the page that hosts answers. `hi` with `d: '2'` means "I take `more`": then the offer and the answer go at once and the addresses follow as they are found (trickle), IPv4 and IPv6. An app from before 4.1.1 gets one message with all of them, as before. They travel sealed, so the DTLS fingerprints in them are the friend's. A `start` or an offer is said to the page again every 3 s until it answers (its event stream may still be opening). The host cannot offer, but it can say `hi` again, which means "try now": when a page that can carry the channel is here again, a network changed, or somebody pressed Try again.
- **Strict routers**: some give every road a port of its own. Their outside port is then not the inside one, and the next few ports are tried too (`_glptpGuess`, 8). It works when they hand ports out in a row; one that deals them out at random, on one side, with an ordinary router on the other, does not open, and neither does a network that lets no UDP out. Those stay on the relay (only a TURN server would change that).
- **Two channels**: `r`, in order and nothing lost, for everything; `u`, unordered and never resent, only for `gl:go` with `kw` (a step of a walk that goes on). `gl:go` therefore has a counter of its own on the receiving side (`qGo`, `inGo`): a lost or late step can never make another message look like a replay. Where a walk **stops** has no `kw` and goes by `r`.
- **Small sure words by both**: on `r` one lost packet holds up everything behind it for about a second. So a numbered word (section 27), a walk's stop and a `gl:re` that fit one packet (`_GLPTP.twice`, 1,150 bytes) go by `u` as well as by `r` (`d: 1` on the envelope handed to the page). Whichever comes first is used, the numbers put them in order, and the second copy is dropped by its envelope id before anything is counted. Only for a friend whose app has sent numbered words itself (4.3.0 or later).
- **Moving over**: the last message by the old road is `over`; what comes by the channel before it is held (4 s at most), so nothing overtakes.
- **A new way there** (ICE restart): the channel is quiet for 3 s, ICE says `disconnected`, or the browser says the network changed: the visitor's page offers a new way in `more` (the host's asks for it), by the relay, and the channel stays open meanwhile: nothing is lost, only late. `more`, `ping` and `pong` always go by the other road and have a counter of their own (`GL_BESIDE`, `qMore`, `inMore`), as they may overtake what is stuck in the channel.
- **Going down** (kept through a silence: section 36): a page hears nothing for 45 s, a channel closes, a page reloads, a server hears nothing from its page for 75 s. It is a dropped connection like any other (`startResume`), except that the room is still open, so the visitor is back on it in about a third of a second, asks for everything again and repeats what was never answered. The channel is tried again after 1, 3, 8, 20 and 60 s, then every 3 and 5 minutes (`RTC.gaps`); a page that comes back, a changed network and Try again start from the beginning.
- **Why it failed** is kept in a few words (`stats.rtcWhy`, the last six; `p2p[].why`): `did not open, 16 s, me net4+kept+net6+name, they net4+moved+name, came to checking`. net4 / net6: an outside address of that kind; kept / moved: the router kept the port, or not; name: only a local name (mDNS); lan4 / lan6: a bare local address; none; `they no answer`: their page never answered. Never an address (`WHY_RE`).
- **The sign** (`gardenRoad`, `_glyPaint`): "Direct, 34 ms" or "Through the relay, 180 ms" (there and back) with Try again, and the reason in plain words on hover and when it is pressed. Over the relay the two servers measure it (`ping`, `pong`, every 15 s).
- **The relay going down** while the channel is up is not noticed; the room is dialled again quietly (`redial`).
- **Walking**: with a friend reached straight (`gardenRtcFast`) a walk by the keys is sent every 100 ms (`GL_KEY_WALK`), else every 250 ms (it was 800). The server spaces the steps for whoever is on the relay (`tooSoon`, `slowGo`): less often with three or more visitors, and on a day that has already used 300,000 messages. Two people walking without a stop are 29,000 messages an hour of the relay's 1,200,000 a day. The figure follows about an eighth of a second behind (`_gllGoPace`), which evens out late steps. A step also says when it was made and how fast you go (`t`, `v`): the other page shows you as far behind as four words in five of that line come, walks you on between two words, and takes a wrong guess back softly (`94-garden-live-1track.js`). A turn is told at once, a stop in its second picture.
- **Addresses**: each of the two sees the other's internet address, so it needs "Connect directly" (scope `direct`) on both sides; off closes it at once. To learn its own outside address a page asks a STUN server (`stun.cloudflare.com`), which sees the address and nothing else, only while a visit is on. `DASHBOARD_FRIENDS_STUN` (others, or `off`), `DASHBOARD_FRIENDS_P2P=off`. No TURN: two people whose networks allow no straight way (some mobile and office ones) stay on the relay, as before.
- **Seeing it**: `GET /api/garden-live` has `p2p` (each friend: `st`, `on`, `rtt`) and `stats.rtcOpen`, `rtcDown`, `rtcFailed`, `rtcOut`, `rtcIn`; in the page, `gardenRtcInfo()`.

**Tested** (27 Dec 2026) with two throwaway installs, a local relay and two real pages on one computer, the same 21-cell walk by the keys: the friend's figure was 140 ms behind instead of 760 to 790, at most 0.9 cells from the real place instead of 4.3, its path 0.05 cells off instead of 0.65. The relay stopped and started, both pages reloaded, the setting switched off, a guest sent home, and an app without this on either side: all as above. **Not tested:** two homes on two networks, a lossy line, three or more people.

**Tested again** (28 Dec 2026), as two homes. With bare browser tabs, real servers and two simulated routers (their own STUN server, delay, loss; local names useless to the other side) and a slow relay: ordinary routers, routers that hand ports out in a row (the code before did not open there), an app from before on either side, reloads, a second host tab, the relay away for 20 s. With two whole game pages on the same routers, about 100 to 130 ms there and back: words, gestures, sitting, doors and finds 85 to 140 ms late directly (once 305), 100 to 215 by the relay; a friend's walk 320 ms late directly, 360 to 560 by the relay. Try again: direct after 1.2 to 1.4 s. Both routers forgot everything: mended in about 5 s with the channel open; the direct way gone for good: on the relay after 8 s. **Does not open:** a router that deals ports out at random, no UDP at all. **Not tested:** two real homes, IPv6 between them, three or more people.

**A host's page reloaded** says which tab it was (`was`), so it hosts again at once. The goodbye a page sends as it unloads was seen to get lost, and the server then kept the garden for the tab that had gone, for a minute and a half.

### The room

The room is a new space, `rt:<id>`, at `/v1/rt/<id>/ws` (WebSocket only). It **writes nothing to storage, ever**: its store refuses writes, alarms are switched off, and even the socket's own record says which space it is in (`sp` in the attachment), because a space normally recovers its name from a row. It forwards and forgets.

- `id = SHA-256("opendash-relay-room-v1\n" + hostKey + "\n" + nonce)`: a room belongs to one key. The host must be the relay's owner or a member with `message` scope who was let in by the owner, not only through a group, so a stranger or someone who just followed a group's link cannot use the relay as free transport (they can still visit, with a ticket, and host over a direct link).
- A visitor need not be a member of that relay (friends on different relays are normal). They show a **ticket**: the host's Ed25519 signature over `"opendash-relay-room-ticket-v1\n" + id + "\n" + visitorKey + "\n" + exp`, at most 6 hours (the app gives 15 minutes; it is used at once), where `visitorKey` is the key made for this visit. The relay checks it with nothing stored.
- **Strangers never reach a room.** The socket's upgrade is itself signed and carries the host, the nonce and the ticket, and the relay's front door checks them before any Durable Object is touched. So anyone without a ticket costs one Worker request, and a throwaway key cannot wake the registry.
- `{t: 'kick', g}` from the host closes that socket and bans the key for the room (in the host socket's attachment). The host's socket closing closes the room. A visit's end ends its ticket: whoever left, was sent home or was removed has their socket closed, whether they had a session or not, and only a new ticket from the host lets them back.
- Guests can only reach the host, and the host only guests. Whoever holds a socket is who the ticket was for, and the host opens only what they sealed. A room carries only the live garden kinds (`room: true`): anything else is dropped unopened, so it is no way round the mailbox's 100 a day. Floods are dropped on a per-socket count before anything is parsed; a socket that keeps flooding is closed. A message over 8 KiB from a guest (32 KiB from the host), in bytes, closes that sender and nobody else.
- The origin a visitor dials is the one already stored for that friend, never one from a message, and the socket's DNS lookup goes through the same public-address guard as every relay request (`guardedLookup`): a friend's relay can never point this computer at the local network.

**A dropped connection is not seen** (2.38.3; `startResume`, `roomAgain` in `lib/friends/live.mjs`). Nobody leaves and nobody's page changes.

- The sockets check themselves: nothing heard for 12 s, a ping; no answer in 7 s, the socket is dead (`lib/friends/live-room.mjs`). When something else says the road is gone, it is asked at once and has 3 s (section 38). A tick 15 s late means this computer slept: nobody counts as gone for that, and the sockets are asked at once.
- A visitor whose socket goes stays `live` with `why: resume`. It dials the same room with the same ticket at 0.3, 1, 2, 4, 8 s and so on. The line in the garden says Reconnecting only after 1.5 s. Back, it sends the same `gl:me`, which means "tell me everything": who is here, the whole garden, the lines out, the seats, and it repeats what it asked for and never heard about, with the same ids.
- A host whose socket goes opens the same room again (same nonce, so every ticket still works; `REOPEN_GAPS`) and puts everyone sent home on the new socket's ban list before anything else. A room that was never left gets no new one: an hour's 12 openings are safe from a bad connection unless it drops more than that.
- A ticket that ran out, a banned key or a room that has gone gets a knock from the fourth try on. The host's level check runs as for any knock; the same visit (the same key) keeps its session and counters and gets new tickets. So a slow relay's repeated knock no longer restarts a visit, and a ticket is still good for 15 minutes.
- A direct link that goes down does the same, through the room. Someone talking in a session the host no longer has (it restarted) is told `gl:bye {why: again}`, at most every 15 s, only if they have a level.
- After 75 s it says the connection was lost, still with everyone on screen, and knocks once. Only an answer that it is over, or no answer, clears them.

**In order.** A page's messages go to its server one at a time (`_gllPipe`; a newer whole list replaces one still waiting), each person's are sealed one at a time (`inTurn`), and what comes through a room has its own lane in the engine (`roomLane`: only live kinds pass there, and nothing it does writes), so a mailbox read or a post to a slow relay does not make the garden stand still. Before this, a newer counter could overtake an older one, which then counted as a replay and was lost.

**When nobody is looking.** A guest whose tab has been hidden for 15 s says `fx sync away` to the host alone. While everyone is away with no line out, fish, creatures, pets, `gl:sum` and `fx sync at` are not sent; `fx sync back` sends them all at once.

`GET /v1/health` answers `rt: 1` on a relay that has rooms. **A relay needs a redeploy for this.** On an older one the host's app says so plainly ("Update your relay in Settings"), direct links still work, and everyone else gets the saved copy with a note.

### The Cloudflare budget

Workers Free, per day: 100,000 requests, 100,000 rows written, 13,000 GB-s of Durable Object time. Going over any of them makes that kind of operation fail until midnight UTC, including sync, so the garden must never get near. What a session costs:

- Rows written: **none in a room**. The knock is an ordinary mailbox post, and the registry writes one row for each 1,024 room messages, each 10 minutes a room is in memory, and each room opened or closed: a few hundred on the busiest day the budget below allows.
- Requests: one Worker and one Durable Object request per socket opened, one Durable Object request per report to the registry. **Incoming WebSocket messages count 20 to 1** and outgoing ones not at all, so a host's batch to eight people costs one twentieth of a request.
- Duration: the Hibernation API; an idle room is not billed, and pings are answered without waking it (the Worker's auto-response). Nothing here uses a timer or an alarm. 13,000 GB-s is about 28 hours of one room in memory (128 MB).

The budget is enforced by the relay, not only by honest apps. It counts what arrives, whatever becomes of it, and the numbers are data (`ROOM`):

| | messages a day | request-equivalents | time in memory | over |
|---|---|---|---|---|
| one guest in a room | 6,000 | 300 (0.3%) | | that socket closes, its key is banned in that room; the room goes on |
| one room | 60,000 | 3,000 (3%) | | the room closes |
| one host key, all its rooms | 120,000 | 6,000 (6%) | 6 hours | its rooms close, none opens until the day turns |
| the whole relay | 300,000 | 15,000 (15%) | 12 hours | every room closes, none opens until the day turns |

The room keeps its count in the host's socket attachment, so hibernating forgets nothing. A key has at most 3 rooms open (a fourth closes its oldest) and may open 12 an hour, so a room's unreported messages (under 1,024) stay small next to these. Revoking a member closes their rooms at once. A friend you removed cannot spend your relay's day either.

On top of that, an honest app (`GL_BUDGET`): what a host's rooms carry in a day, sent and arrived, stops at 80,000 (4,000 request-equivalents; `thin` at 60,000 makes walking send less), and a visitor past their share (6,000 a day, counted as they arrive, or when the relay says so) has their visit ended with their level untouched, and gets "That is all the live play for today" until the day turns, so a new room cannot be a new share. Over any budget the app rests the room road until the day turns; if the relay answers `relay_busy` or a `rate_limit` it rests 15 minutes, a room that was full or refused one person says nothing about the relay and rests nothing. The saved copy is still there. Direct links do not count. Sync does not share this path or these limits: a room never touches the per-key request limits sync uses, and the whole of the garden stops at 15% of the requests and under half the duration, so sync always wins. Measured message counts per hour are in section 9.

## 5. The rules for what a visitor does

Checked twice, with one table (`94-garden-live-0rules.js`):

1. **In `lib/friends/live.mjs`, before the page hears of it**: confirmed friend (the engine), in a session, session id and counter right, within the rate, schema, ids known to the catalogue, cell in bounds, and `glMayDo(level, act)`. A refusal here is answered directly, and the page never sees it.
2. **On the host's page**, against the garden as it is: the same `_gdPlaceOk` the owner's own planting uses; "is it theirs" (`by`); `May touch`; ripe, thirsty; per-visitor daily caps (`GL_CAPS`).

An applied intent is written to the host's garden (`g.gl`) in the same save as the change. If the same id comes again, the same answer goes back and nothing is applied twice.

## 6. Who did what

Every plant and decoration a visitor places records `by: <friend id>` (`g.plants[uid].by`, `g.decor[uid].by`). An id, never a name: friend text never enters the state file (FRIENDS.md rule 4), so the assistant cannot read it. Old saves have no field and are the owner's. Hovering says "Planted by Sam". The name comes from the Friends list when it is shown ("A friend" if they have gone).

**The diary** (`g.gl`, ids and numbers only, the newest 300) is what visitors did, shown newest first with an Undo on each line, and a count of what is new since you last looked: "while you were away" means the tab was in the background, or an earlier visit.

**Undo** restores the marked paths (`_gdMark`, the same records as the owner's Undo) and hands back what the visitor spent, if it is still theirs. Only the newest line about a record can be undone: anything later that touched it, yours or a visitor's, puts the earlier lines `over`, and undoing the newest makes the one before it the newest again. A line that ended in a post or a gift (a harvest or a dig of their own, taking back, giving) has no Undo at all; the diary says so by having no button. And your own Undo steps on a record go when a visitor acts on it.

**Your own pick or put-away of a visitor's thing** waits 6 seconds before it is posted, and Undo takes it out of the queue. When it goes, that Undo step goes with it.

**Put my garden back**: a copy of the plants and decorations (`g.glc`, in the state, so every device has it) is kept when the first visitor arrives. Someone arriving again never makes a new one: only pressing the button does, or the copy being over a day old with nothing newer than it. The button undoes what visitors did since, newest first, then restores any record they touched from that copy (`g.glt` remembers which, even after a line has left the diary's newest 300). What you did yourself in the meantime stays, and so does anything handed back, given or posted: that cannot come back. With no copy at all it undoes only today's lines and says so.

**Send home**: one tap ends their visit and turns their level to none.

## 7. Economy

- **Each person spends their own.** The visitor's page takes the seed or the decoration out of their own bag (ledger `gl.o.<i>`, negative) *before* the intent goes. A refusal deletes that entry. The host's wallet is never touched by a visitor: `gardenWallet` skips decorations that are `own`, and a visitor's seed never goes through the host's bag.
- **What you plant is yours to pick.** The crop goes to the planter's basket, whoever picks it (the host can pick for you, and it is posted). **Harvest share** per friend: whoever planted keeps it (default), split half and half, or all to the garden's owner.
- **Posts** go through the durable `gl:post`, queued in the host's garden (`g.gq`, synced entry by entry) in the same save as the harvest, whoever picks: you, a visitor, or the assistant (posted next time a page opens). A crash cannot lose one, and because its id says which pick of which plant, nothing can double one. What cannot travel (a four-leaf clover, which is never given) stays with the host; the crop still goes. The receiver takes each post once by id (`gl.p.<id>`), only for a plant it really planted there, no more than that plant could have made by now, and within a daily cap.
- **Helping**: a visitor's watering costs neither can. It waters the plant, and grows it faster by the existing friend rules (`GSOC_BOOST`: once a plant a day, six a day), and gives the visitor the existing `GSOC_XP.water`, once a friend a day.
- **Bought decor stays the buyer's** while `own` names them. It can be taken back (its debit is deleted, by the answer and by a post in case the answer is lost, so it is in their bag again, once), or given to the host: `own`, `by` and `gi` all go, the host's ledger gets it, the debit stays. From then on it is the host's and nothing points back at the visitor's bag.
- **May touch** reaches what is the host's, never another visitor's: a visitor's plant or decoration is theirs alone, whatever the level.
- **A lost answer.** A visitor who never heard back asks again with the same id. If the host's server refuses that for a level, it says nothing about whether it happened the first time, so it stays spent. After a week with no answer it is refunded: if it had happened after all, the decoration is shown in both for a while, and if they later take it or give it, the books come right (a take finds no debit; a give leaves the bag again). A debit stays in the ledger while its decoration is out, however long.
- **Gifts**: drop something at someone's feet; only they can pick it up. The sender loses it first; the host arbitrates one pick by id. Not picked by the end of the visit: it goes back to the sender. **Gifts carry no coins**, are limited to what can be given already (`gsocGiftOk`), and the daily caps apply (`GSOC_CAPS.recv.gift`, and the receiver's page checks it too, and takes only a parcel it saw).
- **Coins are earned the same way as ever.** Nothing here creates coins, apart from the small thank-you for a shared goal (section 17: 6 coins, at most 3 a day); selling is the market's usual price.
- An honest limit: a person's wallet is on their own computer, so a modified app can mint for itself, as it always could. What the rules guarantee is that **nobody else's** garden, bag or coins can be touched, that a post is bounded by what could really have been grown, and that two honest apps cannot duplicate anything: every flow we know of is proved in the throwaway scripts, not by the shape of the code alone.

## 8. Security

Strangers will read this code. The checks are in section 5. Also:

- A removed or blocked friend is cut at once: their messages stop at the engine (`not-friend`), `onRemoved` ends any session and kicks the socket, session or no session (the host keeps who holds which ticket), their key is banned on that room, and a new room is made next time anyway. A knock from them goes nowhere.
- Levels are read fresh from the synced file for every intent, so lowering one on any device takes effect on the next message, and within 3 seconds with no message at all.
- Friend text (names) is one capped line, set with `textContent`. Phrases and emotes are ids, drawn from each side's own tables. Looks go through `profileAvatarNormalize` and `petSanitize`.
- A visitor's snapshot is exactly what `gardenSnapshot` gives a friend anyway, plus first names of who planted what.
- The assistant has no tool here. It cannot join, cannot act in a friend's garden, cannot change a level. Its existing friend actions all go through the approval the user sees (`server/actions/ops-sensitive.mjs`). Its garden tool works on your own garden and can reach a visitor's things there: "harvest everything" posts their crop to them and "put away" sends their decoration back, as your own clicks do, the next time a page is open.

Proofs: throwaway scripts, not shipped, run on 31 October 2026 against real instances and a real relay, after an independent review: a Look-only friend's forged Plant is refused by the host's server and the page never hears it; a forged "harvest my host's plant" is refused; a gift moves one thing once, the same intent id three times applies once, a crop posted for a plant you never planted is refused, coins do not move; a removed friend is cut at once, their knock gets nothing and a kicked key cannot come back with its ticket. The room itself: strangers, wrong nonces and no, expired, someone else's or forged tickets are refused before a socket; guests reach only the host; a flood is cut and closed; one oversize message closes only its sender; one key's rooms and the whole relay stop at their day through hibernation; nothing is written to disk but the registry's one row. Every way the review found to duplicate a decoration or a crop (place, give, take; put away and Undo; move, take, Undo; pick, Put back, pick; pick, Undo, pick) now leaves one thing in the world. What still has not run: real Cloudflare.

Walkers follow the host's own routes round beds and benches (a walk that arrives within 200 ms of that walker's last one goes straight). A guest's own figure sets off straight and takes the way round when the host answers, a moment later. Typed chat is for later.

## 10. A visit is the garden

The owner, 31 October 2026: "a live visit should be identical to being in my own garden." There is one world and one engine (`94-garden-visit-0world.js`).

**One model, two gardens.** `gardenHere()` is the garden you stand in; on a visit it is `gardenVisitModel()`, the shape of `gardenModel()`, drawn from the saved snapshot or the live host's, with what you have asked for on top. The page, the walking, the collisions, the camera, the HUD, the hotbar, the bubbles and the ghost read `gardenHere()`. `gardenModel()` stays your own garden whatever is on screen: your wallet, the shop, crafting, rewards, the tick and what you publish go by it, so a friend's garden can never be published as yours. `m.level` on a visit is theirs (what is open there); `m.wallet` is yours. Bought land follows the garden on screen (`gardenLandSet`).

**Every action asks first.** Each garden action in `94-garden-1core.js` starts by asking `gardenVisitAct`. On a visit it never touches your own garden. It becomes an intent (live), something that waits (below), the saved copy's one watering a day, or the red flash and padlock with one tap to ask for more (`gl:ask`). Your position at home is not moved by a visit. The tag says whose garden it is, and the house takes you home.

**A live act** is the flow in sections 5 to 7, unchanged. It shows at once with a pending look (`_glv.pending` on top of the snapshot), stays when the host says yes (`_glvEcho`, until their next change says the same) and goes if they say no, with the debit deleted.

**The saved copy** is free walking and everything you can see, on your own computer. Nothing leaves it but hearts, the guestbook, a parcel and the one watering a day, as ever (section 11 of GARDEN.md; the Guestbook panel, `gardenVisitNotes`). Fishing and bugs work in both, on your own casts and in your own bag, as at home.

**Help while they are out.** With Help or Play, what you plant, place or water on the saved copy can wait for them (`GL_QUEUE`: 20 waiting per friend, 30 a day, 14 days; on top of the mailbox's 100 a day, which is the relay's). A host can turn it off ("Friends with Help or Play can leave things for when I am back"; on by default); a shut gate counts as off.

1. **Visitor.** The same ledger record as a live intent, `gl.o.<id>` with `q: 1`, comes out of your bag first. It shows with a clock, and goes by the friend mailbox as `gl:q` (what never left is sent again next time; the host takes an id once). What the host last told you (`theirs`, from `gl:perm`) only lets you try.
2. **Host's server.** On arrival: `permOf`, `glMayDo`, `glIntentOk`, the same as `gl:do` (`onQueue`). It waits in `queue` in `friends/garden-live.json`. A lowered level, a shut gate or the switch sends what is no longer allowed back at once (`dropQueue`). A removed friend's goes, and their page gives it back when it sees you are no longer friends.
3. **Host's page.** When you open your garden, `_glhQueueRun` runs each through `_glhIntent` in order: the same code as a live intent, the same exactly-once key, with the level your server read just now. The garden, the diary line (`away`), and the answer are all in one save: `gq['d<id>0']` (`did`, it happened) or `gq['b<id>0']` (`back`, the post that has always handed things back) with a `q-no` entry, so the same id can never be tried twice. Only then does the server forget it. The diary says "While you were away, Sam planted 3 carrots", with one Undo; Put my garden back covers it too.
4. **Visitor again.** `back`: the record goes, so it is back in your bag, once, and you are told. `did`: `_glvSettled`, the same as a live yes. After `GL_QUEUE.days` the host refuses it, and two days later your page gives it back (`_gllRefundOld`), so the two can only overlap if your clocks differ by more than that.

**No relay redeploy.** `gl:q`, `gl:perm` and `gl:ask` are ordinary mailbox kinds; rooms carry only `gl:` live kinds, as before.

**The assistant** has no tool for any of it: its garden tool works on your own garden through `lib/agent-engine.mjs` (no visit there, so `gardenVisitAct` is absent), and the new routes are not in the MCP or the actions layer.

## 9. Measured

30 October 2026, three real instances (fake data) through `tools/relay-local.mjs`, each page driven through its own functions, for 4.1 minutes of busy play: everyone gets a new destination every 2 to 5 seconds, a move and a phrase every 25 seconds, and an act in the garden every 20 seconds. That is busier than people are.

| | Room messages sent an hour |
|---|---|
| Host | 2,855 (walks to two people go out as one message: batched. Since this measurement each visitor's walk goes through the host's page for its route: the same count with two visitors; a lone visitor's walk costs one host message only if it needs turns) |
| Each visitor | about 1,400 (`gl:go` 1,000, `gl:em` 240, `gl:do` 150) |
| The whole room | 5,666 = **283 Cloudflare request-equivalents an hour**, 0 rows written |

Eight people (scaled, not measured): about 19,000 messages an hour, 950 request-equivalents, 1% of the free day. So the host's 80,000 a day is 14 hours of three people or about 4 of eight, and a visitor's 6,000 is about 4 hours of this very busy play. On a direct link: 0 room messages (measured).

Not measured: Durable Object duration on real Cloudflare (the time-in-memory budget above assumes the worst the Hibernation API allows: 10 seconds after each message). Nothing here has run on Cloudflare yet.

## 11. What people see each other do (2.27.9)

`94-garden-live-4fx.js` (events and the figure's rod, line and net), `94-garden-live-5pets.js` (pets), `94-garden-fish-5moment.js` (the catch held up: `GART_MOMENTS`, one row per kind; the pose is `GPL_HOLD` in the gardener's art). Pets were missing because `gardenLiveLook()` read a species off `petGet()`, which has none: it now sends `petPayload()`. A follower walks by the home rule, clips arrive by id (`P.clip`, `petWowRun`, `petPat`, `petFeed` send them), a spectacle on another's pet skips tints and freezes. Bugs are the same on every screen (the 20-minute seed), so a net's catch sends `bug gone` and it leaves every screen; a swing at one already gone misses. Not built: host-spawned animals and birds with pets reacting to them, the host deciding who netted first (a race is possible), shared fish and pick-ups on the ground.

## 12. Their sky, clothes and calm; collisions (2.28)

The owner, 31 October 2026: "when you visit someone's garden it should make it the time of day it is for that person"; "message bubble disappearing for host"; "optimize it to not consume CPU when it's not open ... graphics"; "collisions are weird ... rethink what has collisions and how big they are".

- **Their light.** The garden snapshot (`gardenSnapshot`, cleaned by `gardenSnapshotClean`, schema `GARDEN_SCHEMA`) carries `tz` (the offset of the owner's time zone, minutes), `sr` and `ss` (their sunrise and sunset, minutes after midnight, only when they have the weather) and `wx` (1 raining, 2 snowing). A visit's model (`94-garden-visit-0world.js`) works out `tod` with `_gdTod(now, season, snap)`, which uses their offset for the hour and their sunrise and sunset, else the season's usual ones, and takes its rain and snow from `wx`; the creatures of a visit (`_glVisitWorld`) use the same. An older snapshot without `tz` shows the visitor's own sky, as before. It also tells a visitor roughly where in the world the owner is, which is stated in PRIVACY.md.
- **A bubble belongs to the person.** `_gllSay` keeps `A.say = {id, until}` and `_gllSayDraw` draws it into whatever node the person has now; `_gllDress` calls it, so a repaint of the garden (a new node) or a new look brings it back. Your own figure is `_gllMe` (its `root` is `_gw.node`; `gardenWorldPainted` calls `gardenLiveMineRedraw` after it makes the node again). The host can say phrases: `gardenLiveCanSay(m)` shows the Say button for a visitor on a live visit or for the host while someone is here, and `gardenLiveSay(id)` sends `gl:em {c: 'say'}` to everyone (`_glhSend('all', ...)`).
- **Clothes and pets change at once.** A visitor's page sends `gl:me` again, and the host's page asks the server (`/here`) to tell everyone (`gl:who` for slot 0, in `here()`), 1.5 seconds after `opendash:profile` or `opendash:pet`.
- **Calm.** `_gwCalm` (`94-garden-world-0walk.js`): off the focus for 8 seconds, or no pointer, key or touch for 90 seconds with nobody in the garden (friends here count as company), adds `gd-calm` to the stage (`.gd-calm * {animation-play-state: paused}`), slows the world loop to twice a second and the pets' roaming loop (`97-pets-7roam.js`) to four times; any input, or the focus, wakes it. Measured on 31 October with a software-rendered headless browser: awake and idle about 40% of a core (70-odd CSS animations repainting the stage, scripts about 2%), calm about 2.5%. On the server, `tick()` reads `garden-live.json` every 15 seconds while the host is alone (every 3 while someone is here).
- **Collisions (props, 2.29.0).** Each row of `GARDEN_PROPS` can say `col: 'none' | 'soft' | 'full'` (`gardenPropCol`): `full` is the default (a shop, a stall, the bench: the whole footprint), `soft` a small box at the base (the journal, camera, post box and sundial: `_gwBuildSolids`), `none` nothing (the mooring post, the reeds and the boat; a `walk` prop is `none`). The cell route goes through the middle of each cell, so a leg a small box stops is planned again on a lattice of an eighth of a cell round it (`_gwMend`, `_gwLocalPath`: bounded to 15 ms), then string-pulled.
- **Collisions.** `gardenDecorCol(def)`: `none` (walk through or under: flat or hanging things), `soft` (a box about half a cell wide and a third deep at the base: `_gwBuildSolids`, tested by `_gwFree` and `gardenWorldFree` through `_gwSolidHit`, never in the cell grid the routes use) or `full` (the whole footprint, as before). Trees block a trunk only. Seats stay full (you walk up to sit).

## 13. One living garden (2.28.1)

`94-garden-live-6life.js` (the header there is the full design). In a live visit the host's engine owns the creatures (`gl:cr`); guests draw ghosts from the same art and clips and run no spawning (`_glDirect` returns early). New `gl:fx` families: `cr` (poke by a guest to the host alone; react, look, greet by the host), `egg` fire (each screen runs the surprise from its own tables, no reward for a guest), `pick` (spawn, claim, take, gone: a creature's gift or a fish on the shore, the first claim the host hears wins, once), and for bugs `claim` (guest to host), `gone` (`to` is the winner) and `lost`. A guest takes a bug only after the host says so, and a pick-up only if it saw it spawn and its caps allow. `GL_FX_HOST_ONLY` and `GL_FX_TO_HOST` in the rules say who may say what; both ends refuse a guest's host-only fx. The field `kd` (not `k`: the page's event names it) says the pick-up's kind.

Creature rows may carry optional `m: 'ground' | 'air' | 'water'` (2.63.7), set by
the host's current physical medium. Visitors apply it to their retained
`data-med` presentation along with the existing clip. When it is absent, an
existing ghost keeps its medium and a new ghost falls back to the species'
habitat. Older schema cleaners strip the unknown field and keep the known row
fields. This addition keeps `GL_V`, message cadence and creature authority
unchanged.

Visitor creatures use the current world's canonical numeric picking and the
host's vertical hit reach. Detached, culled and hidden sprites are excluded.
A temporary remote reaction remembers the authoritative host clip; host updates
received during the reaction replace that remembered clip. When the reaction
ends, it restores the latest host clip instead of forcing rest.

**A dishonest guest** can poke, claim and say what it is doing, like any guest; it cannot spawn, move, give, name a winner, or award the host anything, and claims cost the host a lookup by number. It can award ITSELF what its own computer holds (as ever). **A dishonest host** can show creatures, offer a gift and name a winner; a guest acts only on what it saw, for kinds it knows, within the daily caps a gift has. No garden data beyond a snapshot is sent: creature kinds, tenths of cells, clip names and medium.

Not a relay change, `GL_V` stays 2. Left out: the host decides a bug only when a host and a guest swing within a moment of each other as they see it (both are told by the host: one wins); and sync of weather, wardrobe, achievement cheers, photos and new sounds is tracked separately.

## 14. Moments, the fire and listening along (2.29)

The owner, 31 October 2026: "sync like every action, so like nature, pet emotes, moments, interactions. Anything that should be." Nature and pets are section 13 (the host owns the creatures); weather, sky and clothes are section 12. This section is the rest that is a moment or an interaction.

- **`gl:fx` `cheer`** (`GL_FX_KINDS`; steps `level`, `ach`, `photo`): `{c: 'cheer', e: 'level', n}` (a garden level, 1 to 99), `{e: 'ach', i}` (the achievement's id: the receiving app draws its own name for it from `achDef`, and ignores an id it does not know) and `{e: 'photo'}`. `gardenLiveCheer` sends an achievement only if `_pfAutoBadgeOk` allows its group (the profile showcase's rule: never money, places, health or memories). Sent by `gardenLiveCheer(e, v)` from `_gdMoment` (`kind: 'level'`), `achUnlockMoment` and the photo dialog's Save; any person may say it (a guest's goes to the host and the others, like fish). Drawn by `_gllCheerFx` in `94-garden-live-4fx.js`: the cheer emote, a float, `sparkle` or the new `shutter` sound, and one corner line. Nothing else changes in a garden.
- **Gathered by the fire** is not a message. `_gllFireStep` (once a 0.7 s, from `_gllFxStep`) finds the fire pits in `gardenHere()` and the people near each (you, and every actor in `_gll.actors`); with two or more there for 3 seconds a marshmallow floats up every 9 seconds and the corner says who. The same on every screen because the positions are.
- **Listen along** (`gardenVisitTagPaint`, `musicNowEl(fid, {along: true})`): in a live garden whose owner shares what they are listening to (`music.l`), with your Spotify linked, a chip in the tag shows their song and a click plays it on your own Spotify (`musicPlay`). The same asking rules as a friend's card (`music:ask`, one every 2.5 minutes, 24 a day), so it adds no new message.

## 15. Contests (2.30)

The user, 31 October 2026: a fishing or bug contest for live play. `94-garden-live-7contest.js` (the header there is the full design), the table `GL_CT` and `glCtFishPoints` / `glCtBugPoints` in `94-garden-live-0rules.js`, a few lines in the fishing engine (`94-garden-fish-*.js`) and the board's styles in `94-garden-live.css`.

**What people see.** The host, with someone in the garden, taps the trophy beside the gate and chooses Fishing or Bug-netting and 2, 3 or 5 minutes. A board appears over everyone's stage: the countdown, a bar, and everyone in the garden in order with their points. At the end the winner is named, cheers and gets a sparkle and a 🏆 over their head, and everyone gets the small reward below. A host who joins in is on the board like anyone else.

**The host is the referee.** Four new `gl:fx` steps in the family `ct`, all host to guests and all in `GL_FX_HOST_ONLY` (`ct|*`): both the host's server and every guest's server refuse a guest's, like `bug|gone`.

| Step | Body | When |
|---|---|---|
| `ct|start` | `{i, kd: fish\|bug, n: seconds left, tt: the round's length}` | the round begins; again to someone who comes in during it (with what is left) |
| `ct|board` | `{i, n: seconds left, l: [[slot, points, catches]...]}` (at most 8 rows) | when a score changes, at most every 1.8 s, and every 10 s so clocks stay together (a guest takes its end time from the host's) |
| `ct|end` | `{i, l: the final board, to?: the winner's slot}` | 3 s after time is up, so lines already landing are counted |
| `ct|stop` | `{i}` | the host pressed End, left their garden or closed the page: no winner, no reward |

`GL_V` stays 2, no relay change, and an older app ignores them (its schema has no `ct` family). The schema in `lib/friends/live.mjs` gained `tt`, `l` and `kd: 'bug'`, and the fx body cap went from 240 to 512 bytes (a full board is about 160). Names are never in them: a slot is a number, and the page shows the first name it already has from `gl:who`.

**Fishing.** A guest sends what it always sends (`fish` cast, bite, reel, land, then `got fish`). The host counts a catch only when it can match it to a line it saw, in order: a cast after the round began, a bite at least 0.9 s later (a bite is never sooner than 1.4 s), then reel, land and the `got`, which must name a fish (not junk), of a kind that lives in the water cast into (`gardenWaterZone`), with its size clamped to the kind's range, and at least `GL_CT.gap` (2.5 s) after that guest's last catch. A line scores once. Points: one for every 5 cm times the quality (1, 1.25, 1.6, 2.2), at least 1 and at most 50. The host's own catches go straight in.

**Bugs.** The host already decides who got a bug (section 13: the first claim it hears), so it scores that, by the bug's rarity (2, 4, 8, 14, 25). A bug round also shows another bug every 5 seconds, for 30 seconds each, the same ones on every screen (worked out from the round's id and how far in it is: `gardenContestBugsNow`, keys `c<round>.<n>`), so there is something to race for.

**Nothing is kept.** In a fishing round casts are free and use no bait; what is caught is let go (`plan.contest` in `gardenFishPlan`, `gardenCatchFish`: no ledger entry, no log, no record), and a contest bug is not kept either (`gardenCatchBug`). So a round cannot make money or fill a book, and someone who has used their day's casts can still play. The HUD's cast count shows ∞ while it lasts.

**The reward** is the one thing contests give, and it is worked out on each person's own computer from the board the host sent: 5 coins and 2 XP for playing (a catch of their own and at least 3 points), 20 coins and 10 XP for winning when a second person scored. Once a round (the ledger entry `cw.<day>.<round id>`), and at most 40 coins a day from contests whoever hosts. A guest also needs the round to have really run for most of the time it was told about, so a host cannot pay out a round it flashed past. A host starts at most 4 rounds a day (`fd[day].cr` in their own garden's day record, counted when it starts, so ending early does not give one back) and not alone. The numbers are data in `GL_CT`.

**Ties** go to whoever reached the score first. **People who leave** take their row with them; **a host who leaves** ends the round with `ct|stop`; a guest whose host goes quiet clears the board by itself a little after the end time and pays nothing.

**A dishonest guest** can invent a plausible line (it is only messages): the most that buys is points in a game, at most a reward capped each day on its own computer. It cannot start, end or name anything. **A dishonest host** can name a winner and pay the small daily-capped reward to those who played; it cannot touch a guest's garden, bag or coins any other way. No garden data is sent: round ids, slots, points.

**Tested** by calling the host's and guest's functions in a page with the send function stubbed (the referee's checks, scoring, the end, rewards and caps, bug waves, release, joining and leaving, the board at desktop and phone width) and the new wire bodies against the real schema in Node. **Not tested:** two real computers and a relay; real latency (how well 0.9 s and 2.5 s hold up on a slow link); a real net swing at a contest bug; a round with eight people.

**Left out:** team rounds, other games (a harvest race, a hide and seek), a trophy that stays in the garden, a record of past winners, and telling the assistant about any of it (it has no tool here, as ever).

## 16. Trading (2.30)

Two people in the same live garden, the host and a guest or two guests, offer things from their bags face to face. Both see both offers. The swap happens only when BOTH have confirmed the same terms, once, whatever happens to a connection in between. Code: `94-garden-live-7trade.js` (everything here), the tables in `94-garden-live-0rules.js` (`GL_TRADE`, `glTradeOk`), `onTr` and the `gl:tr` kind in `lib/friends/live.mjs`, the person menus, the panel (`94-garden-live-trade.css`).

**What is offered.** Up to 4 different things, up to 20 of each, of the kinds `gsocGiftOk` allows: seeds, decorations, fish, bugs. Never coins. A person finishes at most 10 trades a day (`GL_TRADE.perDay`: counted on their own computer from their own ledger, and by the host from its record of decisions). Both need the Play level in that garden (the host always does). What you offer is checked against your own bag on your own computer when you add it and again when you confirm: the only place that knows what you hold.

**The referee.** The host's page keeps every open trade: who, both offers, who has confirmed, a version that goes up with every offer. It tells each of the two their own view (`st`: yours, theirs, whether you and they have confirmed, whether they can trade) and decides, exactly once, when both have confirmed the current version. A guest never learns another guest's friend id: they talk to the host in slot numbers (`ask to: 2`) and the host answers each by their own session. Between two guests the host's server only checks the tables and the level and hands the word to the page. The host's own seat at the table is the same code without the wire.

**Hold, then swap (the settle step).** The classic trap is that two computers each have to change their own bag, and a message can be lost between the two changes. Nothing here is "in flight": every change to a bag is one local ledger entry, and the only thing that crosses is a decision.

1. *Confirm = hold.* You press Confirm: what you offer leaves your bag into a hold, `gl.x.<trade>` in your ledger (the items, minus; and what you were shown the other offers: `get`; the version; a counter `sq`), and it is saved. Only then is `ok {v, n}` sent. A hold is a place in your own ledger: you cannot spend those things twice, and it is the only thing that can be lost track of.
2. *The referee decides.* Both confirmed the same version: the host writes its record (`gl.t.<trade>`: `go`, who, the version), a durable post for each guest (`gl:post why: trade d: go`), the diary line and its own side, all in ONE save. Only then does it say `go` to both, live. A confirmation of an older version, or from someone who changed their mind, is not counted.
3. *Go = swap.* On `go` (live, by post, or as the answer to a `chk`), your hold becomes the swap in the same entry: what you gave minus, what you get plus (`ok: 1`). One entry, once: a second `go` finds it done. Your book and discoveries are updated, and a line goes to the corner feed ("You traded 3 × sunflower seed for a garden bench with Sam.").
4. *Anything else = release.* The hold goes, and the items are back in the bag, ONLY when the referee says so: `x` (live or by post), or a state that says your confirmation is not in force *and has seen your last word* (`an >= sq`: a state made before the referee saw your confirmation cannot release it), or a version that has moved on (the other changed their offer). Taking your confirmation back is a request: the hold stays until the referee's answer shows it was in time.

**Offline between the two confirmations.** Everything a computer needs to finish is either in its own ledger or comes from the referee, in three ways: the live word, the durable post (taken once by id, like every post), and `chk`: a guest that comes back live asks about every hold it has with that host (every 20 s until answered), and the host answers from its record: open, `go`, or `x`. An id the host has no `go` for was never decided, because the record is written before anything is sent, so presumed abort is safe. What that gives, driven through the real code with a network that was cut, delayed and reordered (throwaway scripts, 31 October 2026, not shipped):

| Who drops, and when | What happens |
|---|---|
| A guest leaves after confirming, the other has not | The host calls it off: `x` live to the one still there, `x` by post to whoever may hold. Nothing moved. |
| The first confirmer is offline when the second confirms | The second swaps at once; the first still holds, and swaps when the post arrives or at its next `chk`. |
| The second confirmer drops just after confirming | The referee had decided; its `go` is posted. The hold turns into the swap when the page next opens. |
| The host's page goes away with a trade half confirmed | The first confirmation wrote an open record. The next time the host's page starts, every open record is called off and the holders are told by post. |
| The host's page goes away right after deciding | The record and the posts were saved before anything was sent; the posts go at the next start, and `chk` is answered `go`. |
| Messages delayed, repeated, reordered, a confirmation crossing an offer change or a take-back | A confirmation of an old version is ignored and its hold goes; a stale state does not release a hold; a `go` repeated, or an `x` after a `go`, changes nothing. |
| A request nobody answers (an app without trading, a closed tab) | The other app has 8 seconds to say it can trade; an open trade nobody touches for 5 minutes is called off (and its holds go). |

**What can still go wrong, honestly.**

- *A hold has no timer.* If the host's computer never comes back, or its data is lost, a confirmed person's things stay on hold: the referee may have decided `go` while they were away, and releasing on a timer would then duplicate them. After three days the app says so and offers "Take it back" (their choice; if the host DID decide `go`, the other person has their offer and they have it too). Nothing releases by age otherwise, and `_gdTidy` never folds an unresolved hold into the bank.
- *The host's record is the memory of a decision.* It is kept in the ledger (not folded for 120 days) and every guest is also sent the decision as a post. A host whose data is restored from a copy older than a decision could answer a very late `chk` with `x`. Both would have to be lost.
- *Nobody can check anyone else's bag.* The honest-app limit of section 7 applies: a modified app can offer what it does not hold. The other side still gets exactly the terms it confirmed, so an honest person never ends up with less than they agreed, but items can be made out of nothing for a modified app's friend: at most 4 rows of 20, 10 trades a day. A dishonest host can refuse to decide (an honest guest's things stay on hold) and can credit its side without paying, but it cannot make an honest guest take something other than the terms that guest saw and confirmed, or decide twice.
- *One computer can say `go` only for a trade it ran.* A post counts only if it comes from the friend the hold names (`hold.to`), and a hold is settled only by its own trade id.
- *A reload* of a guest's page during an open trade (before confirming) loses the panel; the referee still has the trade and calls it off after 5 quiet minutes, or the panel comes back as a request when the other person next changes something. A hold survives a reload and is asked about.
- *Level changes* are checked when the trade is asked and again when it is decided; a lowered level can end a trade, never complete one.
- *Not built:* trades with someone not in the garden, coins, offers of crops, a line for people who only watch, a record of past trades beyond the host's diary line.

**The panel.** "Trade" is in a person's menu (the host's figure menu and the visitor's equivalent). The panel shows your offer and theirs side by side, "Confirmed" on each side as it happens, a plain line of what is going on, Confirm / Take my confirmation back, Cancel. Editing is off while you are confirmed. A request that arrives while you are busy is a chip ("Sam wants to trade"), not a pop-up. One trade at a time for each person; two people who press Trade at the same moment end up in one trade.

**Not a relay change.** `gl:tr` is a live kind (`room: true`, like `gl:fx`); `gl:post` gained `why: trade` and `d`. `GL_V` stays 2. An older app drops both and the request simply times out with a plain note.

## 17. Shared goals (2.30)

The owner asked for live-play ideas; this is one joint quest everyone in the garden works on: "Catch 6 fish together", "Water 12 plants together", "Net 5 bugs together". `94-garden-live-7goal.js` has the design in its header; the table (`GL_GOALS`, one row each), the pacing and reward numbers (`GL_GOAL`), the size and share rules (`glGoalSize`, `glGoalCap`) and the wire check (`glGoalOk`) are in `94-garden-live-0rules.js`, which the server evaluates too.

**The host owns the goal.** While somebody is in the garden the host's page picks one (about 20 seconds after the first person arrives, then 2.5 minutes after the last ended, at most 6 a day, never the same kind twice running) from what the garden can really do now: no water goal in the rain, none unless a visitor with Help or Play is here and enough plants are thirsty, no bug goal in winter or with Fun Off or with fewer than 3 about, fishing needs the lake. Its size grows with the people here, inside the row's range. It tells everyone the WHOLE state each time in `gl:goal` (host to guests only: a lost message costs nothing, a late joiner is told at once, the host repeats the end twice and the state every 45 seconds). A guest's page cannot send one (`visitSend` has no such kind), a goal sent straight at a host is dropped (the host is nobody's visitor), and the host's own `hostSend` refuses a state that does not fit the table. Every state is checked against the table at both ends (`glGoalOk`: a known goal, a size the row allows, each part within the cap, the parts no more than the progress). The host can skip one (the card's ×) or switch them off ("Suggest shared goals while friends are here", `prefs.glGoals` in the garden state, so every device has it). A goal nobody has moved for 30 minutes, or an empty garden's after 15, is let go without a word.

**What counts is what the host applied or confirmed.** A visitor's watering counts when `_glhIntent` has applied it (so a refusal, a Look-level forgery, a plant that was not thirsty or the same intent id twice count nothing or once). A bug counts when the host named the winner (`_glcBugClaim`, or a `catch` it applied), so a guest's own "I netted one" is not counted a second time. The host's own water, fish and bugs count through its own events. **A fish is the one thing the host can only hear about** (the line is cast and the fish rolled on the guest's own computer): it counts from `gl:fx got fish` for a fish of the catalogue (never junk), at most one every 4 seconds from the same person. And nobody's part can be more than 60% of the goal (`glGoalCap`, never all of it), so it takes two of you and one dishonest guest cannot finish it alone: the most they can do is fill their own share early. Somebody who leaves takes their part off their slot (the next person to come in is given that slot): it still counts towards the goal, and neither they nor the next person are thanked for it.

**The thank-you is each person's own.** When the goal is done the host says who took part (`p`), and each page, the host's too, writes ONE ledger entry on its own computer, `gl.q.<goal id>` (`{d, k: 'gl', ok: 1, c: 6, x: 4, i: {...}}`, so the wallet adds it like a daily task's), if it watched the goal go on, is one of those who took part, has not been thanked for that goal, and has had fewer than 3 such thanks today in any garden. Six coins, four XP and a small item (bread dough, fertiliser or maggots) a goal, 18 coins a day at the very most. The ids are the garden's own and the entry folds into the bank after 40 days like any other. A modified app can write itself anything, as it always could; what holds is that nobody else's garden, bag or coins are touched, and that two honest apps cannot be thanked twice for one goal.

**What everyone sees.** One small card under the menu, the same on every screen (a fixed icon and the table's own text, never text from the wire; the bar slides, nothing replays; reduced motion is still), with each person's part (the name from the garden's people, "You" for you, a tick when a share is full), and corner-feed lines for the start, halfway and the end ("Goal reached: Caught 6 fish together!"), then "Your thanks: 6 coins, 4 XP, 3 bread dough". The host's own card has the skip button.

**A dishonest guest** can say it landed fish, at a real line's pace and up to its share, and can send the usual claims; it cannot start, change, finish or name anybody in a goal. **A dishonest host** can show a goal and say it is done with you in it, so it can pay your computer its small thank-you: only for a goal your page watched, once a goal, at most 3 a day. Not a relay change: `GL_V` stays 2 and an older app simply sees no goals (and gets no thanks).

Not built: choosing a goal by hand, goals that count planting, harvesting or tidying (a row in `GL_GOALS` and a `_glgCount` call where the host applies it), a goal that outlives the host's page, and anything on the saved copy (a goal is for the live garden only).

## 18. Pets in place, and playdates (2.32)

The user, 31 October 2026: "syncing pet location accurately as well"; "tiny pets when joining others' gardens is weird"; and the playdates left over from the first list ("pets that have met remember each other, friendship bonus").

**Where a pet is.** Until 2.31 a friend's pet was a follower: each screen put it about a cell behind the person and walked it by the home rule, so a pet that wandered, sniffed a flower or went to say hello was somewhere else on every other screen, and the host's roaming pack wandered by itself on each visitor's screen. Now the owner's computer is the truth about its own pets and says where they are (`gl:pp`, `GL_PP` and `glPpOk` in `94-garden-live-0rules.js`, `gardenLivePets` and `_gllPlacesIn` in `94-garden-live-5pets.js`).

- **What is sent.** One message carries up to four pets: the sender's companion (`u` 0) and, from the host, the pack that is out (`u` 1 to 3, each with its species). Tenths of a cell, and where it is going if it is walking. The pet loop (`_ptwFrame` in `97-pets-7roam.js`, which also runs while calm) hands its pets to `gardenLivePets` every frame; that sends the start of a walk or a new end point at once, again every 3 s while it goes on (`GL_PP.gap`, 6 s when walking is thin), the place it came to rest 0.45 s after it stopped, "still here" every 30 s while it sits, and everything again 2.5 and 8 seconds after the garden goes live and whenever somebody arrives (`_gllRoamTell`). A walking pet is about 20 messages a minute, a sitting one two.
- **What a screen does with it.** The copy walks to the end point at the pet's own pace, a little faster or slower to close the gap (`_gllPetFix`), and is put in its place if it is more than `GL_PP.snap` cells off. A copy with no place, or none for 40 seconds (`GL_PP.stale`), follows the person as before, so an older app or a quiet one is never wrong, only less exact. Clips, naps and spectacles are still `fx` events (section 11), and are not touched by a place.
- **Who says what.** A guest may only say where its own companion is; the pack is the host's (`glPpOk`'s second argument, and the same at the server's `onPp`). A pack pet appears on a visitor's screen only if the host shares that pack with them, as before (`_ptFriendPack`).
- **Not mirrored.** What a pack pet does between walks (a sniff, a nap) is not sent; a visitor's copy sits where it came to rest.

**Tiny pets on a visit.** The pet engine (`97-pets-7roam.js`) only ran on your own garden page. On a visit, your own pet was the world's old small follower (`_gwPetFrame`, `GW_PET_SCALE`) and nothing could say where it was. `_ptwCheck` now runs on a visit too (`_ptwVisiting()`): your companion at the usual size in the garden you stand in (`_ptwWorld` reads `gardenHere()`), your pack stays home, no rare visitor comes to somebody else's garden and no surprise happens there.

**Playdates** (`94-garden-live-7pals.js`, `GL_PLAY`). Not a message: every screen sees where both pets really are, so each computer works it out for itself and makes its OWN pet do it, which the others see as any other clip. Your companion and a person's pet that stay within `GL_PLAY.near` cells for `GL_PLAY.hold` ms, both at rest, greet (a wiggle, hearts; a jump for best pals), then not again for four minutes. A host knows every friend it let in; a visitor only knows the host (a guest never learns another guest's friend id), so those pets play but a visitor does not remember a guest.
- **What is kept**: `state.pet.pals[friend id] = {n, d, l, f, sp}`: playdates, days with one, the last and first day, the species of their pet. Ids and numbers only; the name comes from Friends when shown. At most `GL_PLAY.keep` friends.
- **The bonus**: the first playdate with a friend each day gives the pet `GL_PLAY.bond` points of friendship (`petBondGive('play')`, inside its daily cap). Days of playdates make friends: 1 met, `pals` (3) pals, `best` (8) best pals (`glPlayLevel`), a journal line and a toast at each. Pals and best pals trot over when the other pet is a few cells away (not while busy, once a minute). Nothing here gives coins.
- **Shown**: "Pet friends" in the pet's page (`gardenPalRows`), and the journal.

## 19. The group photo (2.32)

4.1: in the 3D garden the asker's view goes along as `gl:fx snap cam` (12 whole numbers: place, direction, lens, shape, hour, look, frame, softness; `glSnapCamOk`), sent just before the ask, so both albums hold the same picture. A roof run is told with `gl:fx roof go|end` (its first house and the time in tenths of a second); a friend standing at the same pennant starts on the same count.

The user, 31 October 2026: the leftover "guestbook moments: photo saved to both Memories on visit".

**Not one picture sent to both: the same picture drawn twice.** Sending a picture to a friend would be a new kind of thing to carry and to trust, and the user's own garden already draws itself, so it goes the other way. Anyone in a live garden taps the camera in the quick buttons (`gardenSnapAsk`, `94-garden-live-7snap.js`): `gl:fx {c: 'snap', e: 'ask', i, x, y}` (an id and the cell the frame is centred on) goes to everyone. Every screen that is showing the garden counts three seconds (a bar over the stage with Skip; Cancel for the person who asked), then draws the part of the live stage in the frame (`GL_SNAP`: 720 by 450 of the garden's own units, the same for everyone because it comes from the cell) with the people and pets in it, and keeps it in its own Memories. Left out of the drawing: the grid, pointer guides, thirst bubbles, lock signs, name tags and speech. A friend whose app is older does not hear the ask. Asks are limited (one at a time, 30 s between one person's, `_gls.seen` for ids).

**Memories** (`93-memories-photos.js`, `lib/memory-photos.mjs`, `server/routes/memory-photos.mjs`, `styles/93-memories-photos.css`). Photos live in `<data>/memories/photos` with an `index.json` (newest first, 200 kept, the oldest go with their files): a row is `{id, name, iso, ts, kind: garden|group, at, who, w, h, bytes}` and holds ids only (`at` whose garden it was, `who` the friends who were there; the names are read from Friends when shown). They stay on this computer and are not part of the encrypted sync: a picture of a friend's garden is not for other devices to fetch. The page shrinks to 1600 px wide JPEG before sending it to its own server; the server checks the bytes, size (900 KB) and pixels again. Routes: `GET /api/memories/photos`, `POST /api/memories/photo`, `POST /api/memories/photo/delete`, `GET /api/memories/photo/<name>`. Photo mode has "Keep in Memories" beside "Save picture"; the Photos tab (`memories:photos`) has the album, a bigger view, Save a copy and Remove.

## 20. The fish in the water (2.34)

`94-garden-fish-6school.js` (the header there is the design). The owner, 1 November 2026: "you only get bites from the actual fish in the water that we see ... 2 friends can see the same fish, only one of us can catch it, and we can see the fish approaching someone's bait."

**The host decides.** The host's page runs the water on a 4 Hz clock of its own (`setInterval`, so a hidden tab keeps it going, slowly) and sends the whole list in `gl:fs` at once when a fish changes state and every 6 seconds otherwise, so a lost message costs nothing and a guest who misses one is right again within 6 seconds. Guests carry each fish on towards `tx, ty` between messages at the speed `_gfsSpeed` gives for its state and size, and draw it. With people here a fish that has arrived waits for the next list before it sets off (`f.rest`), on the host's screen as on theirs, so both have it in the same place. Alone, or as a guest of a host on an older version (nothing heard for 12 seconds), your own computer runs a water of its own. A guest who has heard the host never makes up fish again in that visit, even while reconnecting, so there are never two waters flipping.

**A line and its fish.** The host knows every line from the `fish cast` it already hears, which now carries the bait in `i` (`A.fish.bait`). A fish that notices takes the line's slot in `to`; a line has at most one fish, a fish one line. `fx fs hook | land | free` go to the host alone (`GL_FX_TO_HOST`) and are acted on only for the slot the server names (`se.w`), only if the fish's `to` is that slot. Exactly one person can catch a fish. A landing counts unless the host's list shows that fish is no longer on your line. The reel game was taken out in 2.35.1 and came back in 2.38 at the owner's word: `plan.diff` is the kind's difficulty plus up to 2 for size, and a weak rod's line slips faster. Fish are few on purpose and grow with level and `GARDEN_WORKS` (`_gfsWant`); a friend's works come in the snapshot's `wk`, so everyone walks the same pier.

**Limits.** No casts a day. Fish landed count in `fd[day].c`; past `GARDEN_CATCH_ECON.xpFish` they earn no XP, and the market's limits are unchanged, so it stays no farm. Bait is spent at the bite.

**A dishonest guest** can say it struck, landed or let go of its own fish, and can name any bait (a keener fish, no more); it can still award itself what its own computer holds, as ever. **A dishonest host** can show any fish; the guest still has to cast and land it, and its size is kept to what that kind can be. Not a relay change, `GL_V` stays 2.

Not built: a guest's own rod does not change how a fish behaves (it decides how far they can cast); a fish does not leave a band for the whole lake, and swims straight to a float even under the pier.

## 21. Staying in step (2.34.1)

`94-garden-live-8sync.js` (the header there is the design). `gl:d` is a stream of changes and `q` lets gaps through, so a lost change used to stay lost until the visit ended. Every 30 s the host flushes (`_glhDiff`), hashes what `_glh.sent` holds, not the model, and sends `gl:sum`. A guest hashes its snapshot the same way, leaving out the flags and variants; two differences running send `fx sync ask` to the host alone (`GL_FX_TO_HOST`), which answers with `gl:snap`, at most once per person in 8 s. A guest asks by itself at most 6 times a visit, so something this copy can never match (a catalogue id it does not know) cannot loop. A garden over `GARDEN_SNAPSHOT_MAX` sends no sum.

`_glhSendSnap` used to mark the whole model as told while sending to one person, so everyone else lost what changed at that moment: it flushes first now. A `gl:d` that fails at the local server (`_glhSend` answers null) sends the whole garden to everyone 3 s later. A send the engine drops for its rate is not seen by the page; the sum catches that.

`fx sync at {x, y, nw, n?, tt?, i?}` is a cell every 30 s, not `gl:go`, and what the person is doing that lasts: `nw` bit 1 says it reports this (an older app's does not, and is not taken to mean "no line"), bit 2 sitting, `n` and `tt` the float's cell plus one, `i` the bait. A line or a seat a screen never heard of comes right, and one that ended unheard goes. Only someone more than 1.5 cells out moves, and someone fishing or sitting slides there and stays as they are: a line now ends only when its owner says so (`in`, `lost`, the catch, or this check), never because the figure moved. A person who has just come in, or is back, is also told at once about every line out and every seat (`_glhCatchUp`). Everything runs off the fish's clock, a worker from `/garden-clock.js` (the policy `script-src 'self'` refuses a blob) with `setInterval` as the fallback, because a hidden tab's own timers are throttled. `/api/relay` says `stale` when this computer's deploy record is behind `RELAY_CODE` (raise it when people must press Update my relay).

The owner's own online status is left as they set it: `presence` is off by default for every friend, and that is why a friend shows offline until a message arrives.

**Everything else about the garden** (2.54; `_glhWorldCheck`). Plants and decorations go as `gl:d`. Whatever else a snapshot says (land, works, the saved design, painted buildings, rooms, the lake, wonders, shared projects, weather, the season) has no message of its own: every 3 seconds the host's page compares it with what everyone last got, and on a difference everyone gets the whole garden. Nothing has to remember to say it changed. A new snapshot field needs four things: `gardenSnapshot`, `GARDEN_SCHEMA`, `gardenSnapshotClean`, and the list in `_gscSnapBody` for the saved copy. The server's `gardenSnapshotClean` only has what `lib/friends/garden.mjs` loads: a cleaner in another file means that file goes in the list too.

**The message line** (`gardenMessage`, `gardenMessageHold`, `gardenToast`, `94-garden-0feel.js`). Every short message in the garden, a room or a friend's garden is one line at the top middle, plain words. A newer one replaces it; a prompt that applies now ("Now!", the reel) wins over passing messages and stays while it applies. Away from the garden, and for a running wait with Cancel, it is the app's ordinary toast. Friends' phrases over their heads and dialogue strips are not messages.

`fx use {e: bell | wish | collect | machine, x, y}`: someone set something going in the world. Each screen plays it; what it gives stays theirs.

## 22. What you own shows (2.39)

`94-garden-fish-7gear.js`. **The rule for anything that can be bought or unlocked, now and from now on: it appears in the world or on the figure, and friends see it, live and on a saved copy.** A bonus that is only a number on a card is not finished. The owner, 1 November 2026: "I want to see if my friend has a cool new rod."

What a person carries goes in their look as `g` (ids; a receiver draws from its own tables and leaves out what it does not know), through `cleanLook`, `gl:me` and `gl:who`, and again 1.5 s after a purchase or a change of gear. What is built goes in the snapshot's `wk`; a host in a live garden sends the snapshot again when they build, so it appears at once. A purchase is told as `fx got gear`, and held up on your own screen when the shop is closed (`gardenCatchMomentSoon`). A new thing to draw: a row in the table, a drawing, and this section's check.

**Looks (`94-garden-style-*.js`).** The look of your rod and net, and what you carry, go in `g` as `rk`, `nk`, `hd`. How you have painted your buildings goes in the snapshot as `bk`: `[[building id, wall, roof, door, awning colour, awning style, roof style, sign]]`, by id and not by position. docs/dev/REWARDS.md has the rest.

## 23. Variants, specimens and showing off

`94-garden-fish-0variants.js` (the table: pure, the server reads it too), `94-garden-fish-1vart.js` (the drawing), `94-garden-fish-8spec.js` (the records), `94-garden-fish-9best.js` (the page). The owner, 1 November 2026: "variants, so like shiny, glowing, evil, angel ... make every fish caught unique with its own size etc, and it gets added to some sort of user base".

**Decided at spawn, by whoever decides.** The host rolls a fish's variant in `_gfsSpawn` and sends it as `v` in `gl:fs`; an older app drops it, `GL_V` stays 2. A bug's comes from its key and the conditions, so every screen gets the same one, like the bug. Each side takes only ids from the table (`gardenVariantFor`): anything else is an ordinary fish. What raises the odds is the table's `more`, and `gardenVariantHow` makes the player's words from it, so they cannot disagree. Never more than `GARDEN_VARIANT_MAX_SHARE` of what spawns is a variant. It shows on the shadow (`gardenVariantShadow`), on the reel's words, held up (`fx got` carries `v`), on the card, in the tank and on a saved copy.

**A specimen is a record beside the bag.** Bag items stay `fish:<id>-<q>` and `bug:<id>`. `state.garden.sp` holds each catch as one value, merged entry by entry; `vl` holds the variants found and is never trimmed, so progress does not go back. Past `GARDEN_SPEC.max` the lowest-scoring go, never a pinned one or the newest few. Selling marks the record `s`, and its Undo takes that back. A contest fish makes no record. `p` and `w` are friend ids, never names, and stay in your own state.

**What friends get.** The snapshot's `sp` (`gardenSpecWire`): your best few as [id, variant or '-', size, quality, serial], how many variants, catches to the nearest ten. No day, no place, no company. `sh` gains `fv` and `bv`, lists of their own, because an older app's rows must stay as they were. It travels with the garden, so the per-friend Garden permission decides who gets it. `_gscSnapBody` copies `sp` to the saved copy, and `cv`, which it went without, so a friend's parcel of a fish or bug could be refused as too old.

**There is no central server, and this adds none.** The friends board (`gardenSpecBoard`) is what this computer has heard from your friends, and the page says so.

**Economy.** A variant pays `tier.sell` times at the market, added to the sale's total before the daily limit applies, so `marketFish` and `marketBugs` still rule it. XP is untouched.

## 24. Together, more (next release)

Code: `src/app/94-garden-zz-*.js`, `src/styles/94-garden-together.css`. The owner, 1 Nov 2026: friends' gardens as places to catch things, a project built together, photo mode, seasons on the map, a day's end, and "surprise me".

**The channel is the sealed snapshot.** One new strict field, `tg` (`GARDEN_SCHEMA` in `lib/friends/garden.mjs`, `gardenTogetherClean` in the catalogue): ids and numbers only, an older app drops it. No new message, server part or relay change. Each person writes only their own numbers; everything shared is worked out by adding the two. Friend words never enter the state; a bottle's line is an index into a table (append only). `gtgPair` is a mark for the two of you: it names neither, so a third friend reading a garden learns nothing. Snapshot publishing keeps its 15-minute gap unless a thing starts (a project, a gnome, a bottle), so shared numbers can lag by that much.

| `tg` field | What |
|---|---|
| `k` | the garden's own id, a random mark made once (`g.seen['tg.k']`) |
| `pj` | `[[pair, kind, pegs, timber, stone, tenths of a percent]]`, up to 3: your part of each project |
| `gn`, `gs`, `gb` | the pair your gnome is staying with; colour numbers of gnomes staying with you; your pennants |
| `pv` | `[kind, this one's weight, best]` in hundred grams |
| `bt`, `bw` | your last 3 bottles `[[pair, line, day sent]]`; how many wait unread in your lake |
| `ev` | you put the lamp out today |

**A garden's own kinds** (`-0kit`). 12 fish and 12 bugs (ids `gh-*`, `needs: {home: true}`). `gardenPlaceKinds(key)` picks 2 of each from the garden's id, the same on every screen; `ctx.home` asks. They are on no region page, because no page should need a friend. The owner catches theirs at home; a friend has to visit or trade (gifts and trades already take any catalogue fish). First catch of each: 3 tickets.

**A shared project** (`-1project`, `GTG_PROJECTS`). Bridge, lighthouse, statue: weeks of pegs, timber and stone between two. Your adds are `wd['tg.pa.<friend>.<uid>']`, an entry each, so your own devices add up and an Undo is a negative entry. The partner's part comes from their snapshot, capped at the cost and kept in `tg.py` while they are away. Both adding the last of something: the one whose id sorts last takes the extra back, once. Both staking out something different: the same one builds the other's. Tickets at each of 5 stages, only if your own part is at least a tenth; finished, it gives more and becomes a way across to their garden. Stands in both gardens, and visitors see its stage from the snapshot.

**Photo mode in the world** (`-3pose`). Hold up anything you have caught, frame (close, middle, wide, nudge), six filters, three frames. Draws the live stage through the group photo's `_glsBlob`; the filter and frame are drawn on the picture. One a day pays 2 tickets. Friends here see the flash; the picture stays with you.

**Seasons that change the map** (`-2season`, `GTG_SEASON_AT`). Winter: `_GD_ICE` in the catalogue makes the lake walkable, not water and not buildable; holes stay water and fish swim under the ice between them (`gardenIceSpot`), so you fish through them, and the flat spot drawings hide. Spring cherry trees, summer flower clumps, autumn leaf drifts, each with falling petals or leaves and its own kinds (ids `sn-*`, `needs: {season, map: true}`, on the main garden's and lake's pages). All of it reads `gardenHere().season`: in a friend's garden, their season. A thaw while you stand out there brings the little boat.

**The day's end** (`-4evening`). A lamp by the shore bench after dusk: what you caught, what your work earned, what's next. Putting it out pays 2 tickets once a day; friends see it lit or out. No toast, no count, no reminder.

**Surprises.** The ghost in the photograph (`-3pose`): at dusk by the sundial, in any photo including a group one: 15 tickets and stone once. The travelling gnome (`-5gnome`): leave it at a friend's for 3 days, a photo in your Memories, home with a pennant; 6 tickets, the host 3, more at 3 and 6 gardens. Bottle post (`-5gnome`): a line from the book, three days on the water, bobbing in their lake. The prize vegetable (`-6veg`): tend it once a day and your real tasks and focus feed it; it stands at its real size with its weight on a label; on the scales after 7 days of tending.

**World cells** are in tables marked `// world cells`: `GTG_PROJECTS`, `GTG_SEASON_AT`, `GTG_GHOST_AT`, `GTG_EVE_AT`, `GTG_GN_AT`, `GTG_BOTTLE_AT`, `GTG_VEG_AT`.

**A dishonest friend** can claim any part of a project up to its cost, or send a gnome or a bottle: they can show you a finished thing, but your thanks need your own tenth. A project has one partner. Photo hold-up sharing is described in section 28.

## 24. A garden's design

`94-garden-design-*.js` (the headers there are the design). A snapshot's `dz` is `{p, g, m, c}`: drawn paths, painted ground, fixed things moved, and things made. Ids from the tables and numbers, plus the one line of words on a sign, cleaned, at most 24 letters and only ever set with `textContent`. `GARDEN_SCHEMA` is strict and an older app drops the field. A friend's `dz` stays in memory on the visit: it never goes in your state file.

**The host's design decides.** `gardenVisitModel` puts `dz` on screen with `gardenDesignShow`, which moves the rows of `GARDEN_PROPS` and the land's tables themselves, so walls, doors and clicks all follow. Keeping changes emits `landshow`, so friends in a live garden get the snapshot again at once. A draft is never sent. A guest on an older app sees shops where the tables say.

**It may not fit.** `gardenDesignWire` caps `dz` at 6000 bytes and the saved copy gives way before any decoration (`gardenDesignSnapTrim`): ground goes first, then the newest paths. Moved things and things made always go. The designer says what is left out and dashes it in red.

**One rule for standing in the way** (`_gdzReachWhy`): it builds the same grid the walking uses, before and after, and refuses if any land you could reach, or any door you could reach, would be cut off, in plain words. It runs on a move, on Put it back and on swapping to an older layout. Decorations put out by hand away from the designer are not checked for this, as before.

**Strict rules are for your own hands.** `94-garden-design-1strict.js` (every number in `GDZ_STRICT`) runs only when you draw or put something down in the designer. It never refuses a snapshot: `gardenDesignClean` still draws a design from an older or newer app whatever it breaks, and what is already placed stays until it is moved.

## 25. Together indoors: a hidden room's water

A room's water is real water with cells of its own past the edge of the map, from `GARDEN_ROOM_X` (53) on: `gl:fs` carries x to 64 and y to 32, a cast x and y to 63. Nothing new is sent and no snapshot field was added.

- `hall` with `i` says who is in which room (`A.rm`). A fish is one row in the one list, in a band `R:<room>` that exists only while someone is in that room. The host runs it; when everyone has left, its fish go.
- A line, the bite, the reel and the catch are the usual `fish`, `fs` and `got` events with those cells. `gardenRoomFxAt` draws a friend's rod from their figure in the room. If you are not in that room, nothing is drawn, and a catch is one line in the corner.
- A bug in a room is claimed the usual way (`gardenLiveBugClaim`), with a key that starts `rm`.
- The room's small games are each person's own: nothing about them is sent.

While you are in a room, `_gwActors`, `_gwFeet`, `_gwPx` and `_gdgBox` answer for the room, so the fishing and netting code does not know the difference. The layer is scaled by `GRW.k`, which makes the rod, float and moment fit the bigger figure.

## 26. Zones, fewer fish, pets in the world

**Zones** (docs/dev/GARDEN_PLAN.md, "Zones") add nothing to a snapshot or the wire: a garden's zones come from `lv` and what it owns.

**Fish.** `GF_SCHOOL.max` is 8 across the whole map in ordinary play; contests and feeding frenzies may go up to `GF_SCHOOL.wire` (20, what `gl:fs` carries). Each water wants 1, plus 1 for what you built for it. (A room's water keeps its own two.) The one who decides fills the water nearest anyone in the garden first, and the last places are kept for nearer waters; someone standing at an empty water makes the furthest swimming fish leave. In the lake only fish within 14 cells of someone count. A fish within 9 cells of a float in its own water drifts over, and a line nothing has come to for 12 seconds brings one up nearby: every bite is still a fish you can see. Still host-decided, still the whole list.

**Pets in the world.** Nothing new is sent. Where a pet is goes out as before (`gl:pp`, tenths of a cell); what it is doing there is worked out from where it is and what stands in the garden (`_ptwStand`, `97-pets-7roam.js`): a water pet on an open water cell is swimming, a flying pet at a perch's point is on that perch. Perch points are kept to tenths of a cell, so the place sent lands on them exactly. Only open land and open water count; perches come from the live rows, so moved objects keep theirs. With reduced motion or Fun off none of it runs.

**A pet away on a little journey.** Who is here hears it once (`fx pet away` and `back`: an older app ignores the id). A later arrival gets no pet in your look, because `petPayload()` says `walks: false` while away. No places are sent. A saved copy says when it is due back: snapshot field `pa`, a time, so an old copy stops saying so by itself. It is in `gardenSnapshot`, `gardenSnapshotClean`, `_gscSnapBody` and `GARDEN_SCHEMA`; a saved copy can lag by up to the 15 minutes between publishes.

## 27. Ordered state and a fuller drift check

The drawing engine and the network are separate. The game still sends destinations and host-approved actions, rather than a rendered frame or a 60 Hz stream of positions. The direct link, pair encryption, relay room, permission checks and exactly-once intent ids are unchanged.

- The browser combines superseded fish, creature, checksum, snapshot and movement state while it is waiting for the local server. Pet lists are partial updates, so combining them retains each pet's newest row. Superseding state moves to the back of the queue, and never crosses an action or result. A timed-out request is aborted before the next request starts; an already accepted host update remains in the server's ordered lane.
- The server sends a whole snapshot before the next host update. Snapshot chunks have an optional generation id and must form one ordered set beginning at chunk zero; incomplete or mixed sets ask for a fresh copy. Older peers can still use snapshots without an id.
- Queued visitor requests name their original friend, visit generation and server boot on the local HTTP hop. Generations increase across separate visits, including a return to the same friend. A request left over after changing gardens or restarting the server is discarded or refused, rather than applying to the new visit. These guards add nothing to the encrypted friend protocol.
- The original `gl:sum.h` stays for older peers. The optional `h2` also covers plant variants, thirsty/overgrown/ripe flags, decoration variants and attribution. A host changing a plant's variant now sends a replacement row. Heart-tree level and time-zone changes also take the existing full-snapshot path.
- A path and a decoration can occupy one cell. Attribution has separate `g` and `d` rows in version 2 of the snapshot's `by` table; older peers continue to use their original attribution table.
- Repeated identical fish and pet rows are suppressed until the existing heartbeat is due. Joining or returning explicitly forces the current state, and failed sends mark it due again. The bounded heartbeat intervals remain compatible with older peers: fish 6 s (20 s for an empty list), pets 30 s at rest, creatures 7 s at rest. Moving fish and creatures still receive their normal changed-state updates.

Diagnostics are counts only: `_gllQ` has `coalesced`, `highWater` and `failed`; `_gfs.sameSkipped` and `_gllPp.sameSkipped` count suppressed identical state. `/api/garden-live` includes `stats.bodyBytesSent`, the UTF-8 JSON-body bytes attempted, before encryption and transport overhead. These are instrumentation, not a measured bandwidth or latency claim.

The local send response also reports whether the friend transport accepted the message. A route or rate refusal no longer looks like a successful send to the page; a failed snapshot takes the existing retry/resynchronization path. Acceptance is not an acknowledgement that another computer rendered it.

Limits remain: at most eight people; snapshots cap plants and decorations; world changes outside those rows still send a snapshot; a room's small games are local; and the real public relay and two separate computers need their own play session before claiming end-to-end smoothness. A renderer change does not remove those limits.

## 28. Photo-mode poses together

`94-garden-live-7photo.js` shares the existing outdoor photo mode's current
look. `fx pose on` is full state: `p` is a short random photo token, optional
`kd` / `i` name the held fish, bug or gear, `v` its catalogue variant, `n` its
size and `ql` its quality. Empty hands omit those item fields. `pose off` names
the same token, so an old end cannot clear a newer photo. Worn gear continues
through the existing live look. No name, specimen provenance, photo pixels,
inventory transaction or reward is sent by a pose.

A visitor's pose goes only to the host. The server supplies that visitor's
authenticated slot; the host's page checks catalogue ids and variant fit,
then forwards normalized state. This validates a visual, not proof that a
visitor owns a specimen. Nothing is awarded or removed. Older clients ignore
the new FX family; the protocol version, pair encryption and relay are unchanged.

Changes send no faster than every 400 ms, using photo mode's existing slow
heartbeat. An unchanged pose refreshes every 6 s and expires after 18 s without
a refresh. Pending full pose state can supersede pending pose state from the
same actor, without crossing an action/result barrier. Joining receives current
unexpired poses. Closing, leaving, starting another action, walking, a room
transition, or a changed/reconnected visit clears old held art. Photo mode then
may announce fresh state in the current session. A lost end is bounded by expiry.

The photo selector uses the chosen showcase specimen or the best recorded
specimen, so its variant matches the held picture locally and remotely. Capture
still applies the selected colour filter once on the saved image. Capture remains
an outdoor feature: entering an indoor room closes photo mode, rather than
photographing the hidden outdoor stage.

A focused synthetic encrypted pair observation exercised pose begin/change/end,
variants, empty hands, the gear schema, unknown catalogue ids, token-matched ends,
late-arrival state, expiry, room clearing and reconnect clearing. This was source
VM/protocol observation with made-up data, not a rendered two-computer play session.

**Focused runtime observation (3 Nov 2026).** Two made-up friends, independent data folders and two local relays exercised the real encrypted friend engines and garden-live services. The actual client functions ran in isolated JavaScript contexts, with a small synthetic garden. The session covered variant/flag propagation and drift recovery, separate path/object attribution, heart/time-zone snapshots, snapshot-before-delta ordering, join/rejoin generations, old-visit/old-boot refusal, queued-intent targeting, repeated fish/pet suppression and the photo poses described above. This was a local protocol/source-function session, not two browser windows, a real public relay, multiplayer rendering or a bandwidth benchmark.

**Native ambient phase (2.63.12).** Live native hosts attach optional `ac: [phaseMs, runningBit]` to full garden snapshots and the existing periodic `gl:sum` message. The host phase advances monotonically while that native scene exists, independently of a screen's local freeze, hush, reduced-motion or hidden state. A visitor records the phase with its own monotonic receipt time for the current friend and visit session. A first running sample anchors the presentation; subsequent drift and time held locally converge gradually after resuming. Leaving or changing the visit clears its received clock. Older peers omit or drop the optional field and keep their existing local clock. The summary cadence, protocol version and message-size cap are unchanged; no ambient stream was added.

A rendered synthetic encrypted pair observation exercised late arrival, different provider weather, normal movement and wheel zoom, visitor-local freeze/thaw, hush and reduced-motion holds, and an ordinary periodic host clock sample. Held presentation time stayed fixed and the resumed clock converged; both actual SSE sessions stayed live with no reported application errors. This is local two-page play evidence, not a public-relay latency or universal frame-rate claim. Host-local pauses are not broadcast as global weather freezes, and different cameras need not show identical precipitation glyph coordinates.

**Listening Walk.** The optional `wd.el` snapshot field carries three discovery
bits and the restored-harp bit, bounded to 0..15. The owner saves discoveries
through existing garden wonder state; a visitor reads the host mask and can play
the restored instrument without altering either garden's progress. A rendered
encrypted pair covered physical post interactions, the visible phrase, wrong-note
reset, completion, remount persistence and read-only visitor play. No economy or
separate action authority was added.

**Wind kite.** The physical west-shore reel works with the live gate closed and
with visitors. A `kite` kind on the existing `gl:fx` lane carries explicit take,
let-go and complete membership state. The host checks Play permission, the
actor's actual proximity, the current round, request identity and slot ownership.
Up to eight lines use existing numeric actors; walking apart raises the sail.
Accepted membership is echoed to the requester and peers, sent on arrival, and
repaired periodically while active. Room entry, hidden views, departed actors
and changed slot ownership release lines. Existing message caps and cadence
limits still apply; no frame-by-frame kite stream or economic outcome is added.
Brief grab/release animation owns only an idle free-hand joint, yields to other
activities and remains quiet on repeated state repair.

A rendered encrypted pair covered closed-gate solo use, physical reel clicks,
accepted membership, walking together, a local freeze, explicit release, room
transitions and leaving/rejoining without an inherited line. A natural periodic
state repair preserved the accepted-action gesture count. Read-only frame and
LongTask observations during shared flight reported no application errors or
LongTasks in that narrow idle interval; this is not a universal frame-rate claim
or evidence of an eight-client public-relay session.

**Puddle play.** Companion routes and the host's owned pack keep using their
ordinary `gl:pp` positions and goals. The `petplay` puddle branch carries
one of four species endpoint clips and a required `pc: [xTenths, yTenths,
facingBit]` presentation target. Omitted `u` addresses the sender's companion;
`u` 1..3 plus species `i` addresses only the host's actual pack. The sender asks
for its ordinary position update before the cue. A receiving copy waits near
that already-received endpoint, cancels on changed activity, and expires the
pending cue after six seconds. The tuple neither moves a pet nor selects its
route. Older peers discard the unknown family before their legacy pet handler
can interrupt a companion's walk.

Host-pack announcements can arrive before the visitor's selected renderer.
At most three pending rows retain the latest same-session position intent until
that scene is ready. The existing simulation updater then creates pets with the
current renderer's factory. A remount rebuilds the graph nodes in the new scene;
visit, boot and generation changes clear pending state. Classic retains its DOM
factory. This prevents an early SVG placeholder from being inserted into a
native container later.

Rendered encrypted play covered a host dog, a visitor duck and an owned host
pack cat through physical invitations and ordinary travel. The cat's focused
observation waited for a naturally valid open route, held both cameras in Fit,
and recorded the actual targeted packet, matching active native clip handles,
the same endpoint and completed route on both pages. Earlier observations found
the early renderer race and ambient greetings interrupting pet travel; those
paths now defer to the current scene and owned movement. The duck also yielded
to ordinary player movement. The rabbit clip and every seasonal or motion
preference branch have not all been exercised in rendered play.

**Requested pet discoveries.** **Show me around** keeps the same ownership:
the local player directs their companion, and only the host directs the host's
actual pack. The guide's short lead legs, waiting and physical rejoin use
ordinary `gl:pp`. A copy never chooses the guide's route or discovery. The
`petplay` IDs `guide-owl`, `guide-otter`, `guide-fox` and `guide-rabbit` require
the existing typed request ID `p` as well as the exact endpoint tuple `pc`.
Pack cues additionally require matching `u` 1..3 and species `i`, from host
slot 0. The endpoint tuple is presentation only; positions still come from the
actual place messages, and same-goal repairs preserve an owned clip.

An emitted guide endpoint can be retired with `guide-stop-<species>`, carrying
that exact request and endpoint. One critical explicit stop bypasses the
ambient clip cadence. It is dispatched before clip suitability checks and has
no fake clip definition. The receiver clears only a matching pending cue or
the matching root, clip handle and callback; another user/newer animation is
preserved. A bounded per-pet marker also rejects a late start for the retired
request. Old peers reject these unfamiliar IDs or the family before entering
the legacy generic pet handler. There is no schema/cap/version increase,
reward message or new persistent discovery state.

Separate rendered encrypted observations proved the otter, visiting owl,
rabbit and host-pack fox invitations, lead/wait/follow, actual paired endpoint
clips and normal completion. The plant-based observations followed the fix
that resolves occupancy UIDs through the current model's plant rows. A focused
fox-pack run additionally pressed real Escape during the paired endpoint and
received the exact `guide-stop-fox` request, slot/species and endpoint before
the copy retired its clip and pending cue. That proves active retirement in a
local pair; it does not prove arbitrary packet reorderings or every late-join,
renderer, season or public-relay condition. See
[Companion guided discoveries](GARDEN_COMPANION_GUIDES.md) for the source
contract and separate artifact scopes.

**Giant soap films.** The `soap` family uses the same FX lane for take, let-go,
consent and authoritative state. The host accepts at most two nearby players
with Play access, measures their actual steady stretch, and requires every
holder's consent before launching one bubble. Solo play uses the tray anchor.
Optional `sb` describes that flight's identity, quantized starting point, radius
and age; visitors render the bounded flight from its authoritative start. State
changes and a slow active repair replace frame messages. Room, tool, hidden-view,
departure and slot-ownership changes release holds. Toy state with a request
acknowledgement stays in the queue; only unacknowledged whole-state repairs may
coalesce with a later state for the same toy and recipient.

A rendered encrypted pair exercised closed-gate solo play before joining,
physical tray and hand-loop clicks, natural film charge, and each player's
separate consent. The first consent left the film waiting; the second launched
one matching flight on both pages. The guest's retained bubble moved and rose
from its received origin. Normal local freeze, reduced motion, natural expiry
and room release were observed, with no application errors. This is a local
two-page session; public relay conditions and every device remain unmeasured.

A focused extension also used ordinary walking to overstretch and tear the
shared film once, kept both holders, and recovered by walking back together.
After the normal bubble flight, the visitor physically launched a leaf boat
while holding a soap wand; accepted launch released that holder on both pages.
Retrieval and later room release completed without application errors.

**Leaf-boat Yard.** Each live slot owns at most one transient boat. The host
simulates sail trim, rudder, current and continuous water-footprint probes; guests
interpolate accepted positions and send coalesced steering intent. A `leaf`
state contains optional `lc` course points and `lb` boat tuples for at most
eight slots, preserving the existing FX size cap. Active fleet snapshots use
a 1.2-second cadence; steering requests are coalesced over 850 milliseconds and
do not trigger a broadcast for every control click. Launch, retrieve, round,
generation, permission and slot ownership are checked on the host. Departures
and ordinary activity handoffs retrieve the relevant boat. Closing the yard can
leave a boat drifting; only actively viewing its controls takes pet-play priority.
The native world supplies those same hulls to its existing water reflection,
wake and shadow paths rather than creating a separate water renderer.

Rendered local encrypted play covered the read-only Look panel, an ordinary Play
grant, physical launch and steering controls, shoreline deflection and retrieval.
The paper and oak hulls completed the visible course through normal control
inputs; the visitor received their completed state. Hull reflection snapshots
and clipped drawing bands were present on both screens. Normal pause, reduced
motion, room release and an empty yard after remount were also observed without
application errors. Initial helper clicks were blocked by a player standing in
front of the sign; opposite dry approaches exposed the intended yard face.
This does not establish eight-player or public-relay behavior on every device.

**The marble workshop.** The `marble` FX family carries desired fork/bridge
settings, lift and recovery requests to the host, and complete authoritative
`state` back. Optional `mr` is an exact ten-integer tuple for attempt, phase,
rail, quantized progress/speed, both gates, bell mask, laps and running bit.
The host checks Play access and the actor's actual handle proximity, deduplicates
round-scoped requests and alone advances the marble or accepts a bell contact.
An accepted handle action releases that actor's soap/kite hold; guide reading
does not. State repairs coalesce only without request acknowledgements, under
the unchanged 512-byte cap. No visitor supplies an outcome or per-frame position.

A local encrypted pair on the repaired layout physically operated different
sides and completed both bell lanes, return, star cup, incomplete early finish,
recovery, host freeze, room hold and fresh remount without application errors.
Physical help opening/closing also kept the board above the measured panel.
An intermediate missed reset was a helper camera-easing coordinate issue;
settled projection and per-handle accepted outcomes resolved it without a
production reset change. This is local two-page evidence, not every device or
public-relay condition. See
[The marble workshop](GARDEN_MARBLE_WORKSHOP.md) for exact tuple, lifecycle,
placement and evidence limits.

**Chosen world activity (2.63.16).** Optional `wd.aw` is an integer from zero to
six for the owner's chosen kite, leaf boats, soap film, listening walk, shadow
courtyard or marble workshop; zero means packed away. Only one setup runs at a
time. Visitors follow the host's selection and cannot replace it. Selection uses
the existing snapshot and world fingerprint, with no new per-frame stream.
Own-garden publication reads the owner's saved choice even while visiting a
friend. Shelved toy families ignore late FX, and changed-module retirement
clears held/transient state through the existing activity lifecycle. Saved
discoveries remain intact. Older peers can drop the optional selection field
and retain their earlier presentation. See [Garden pacing](GARDEN_PACING.md)
for progression, UI behavior and the actual isolated play evidence.

**Courtyard of borrowed shadows.** The owner saves the bounded nine-integer
arrangement as `garden.wd['shadow.court']`: lantern rail and height, each of
three cutouts' slide and turn, then the restored bit. The snapshot carries it
as optional `wd.sc`; optional `wd.sa` carries the physical centre in centicells.
The owner validates dry reachable approaches and saves that anchor even before
the first cutout moves, so a visitor can locate the unfinished mechanism before
`sc` exists. A remount can choose a safe nearby owner anchor if scenery blocks
the previous approaches. Visitors follow the host anchor, rebuild on its change,
and hide the mechanism when it is absent; they never choose a private fallback.
Both fields pass the existing snapshot schema and cleaner. Older peers omit or
drop them without changing their garden protocol.

The existing three-second world fingerprint notices arrangement and anchor
changes and sends the ordinary garden snapshot. The saved garden copy includes
the same `wd` fields. There is no courtyard FX family, per-frame stream,
visitor mutation command, reward or separate economy. Visitors can read the
unfinished projection feedback. Once restored, their “Set the shadows dancing”
button changes only local presentation; it cannot alter either garden's saved
arrangement. `_wdSave()` now marks pending gameplay changes and schedules the
normal short persistence delay, retaining the existing no-app-Undo save path.

A rendered local encrypted pair used physical world faces and visible controls
to calibrate the lantern and fit all three silhouettes from the displayed
contour feedback. It covered partial save/remount, a read-only unfinished visit,
an ordinary live arrangement update, final save/remount and the visitor's
finished tableau. The host anchor matched on both pages; visitor-local theatre
play left both saved arrangements unchanged. Retained animation, local pause
and browser reduced motion were observed without application errors. This is
local two-page evidence, not every renderer, device or public-relay condition.

## 29. Playing together, full co-op; trading, clearer (2.75)

The owner, 20 Nov 2026, after playing 2.74.0 with a friend: "Buy land in other people's gardens", "Trading needs an overhaul", and then: "security and friends changing gardens doesn't need much, as you join friends through personal Cloudflares; friends are trusted, so we can almost play the entire game together, do exactly as each other, contribute to the same economy". This section replaces sections 2 and 7 where they disagree. (A first try, plots a friend asked the owner to sell, was taken out before it shipped: it was an approval prompt and a fence inside the garden.)

**Who plays.** A friend you made yourself (a code or an invite, through your own relay) plays in your garden exactly as you do, from their first knock: no levels to set, no "let them in", no "May touch". `permOf` in `lib/friends/live.mjs` gives them `play` with `touch` on. An older saved Look or Help counts as Play. Only **Send home** (`none`) holds, until you choose Play together again in the gate panel. Someone who is your friend only because a group made you friends keeps the old group rule (Look if "People in my groups may look", else nothing), because a group's link can travel further than you meant. The gate panel now offers, per friend, Play together or Sent home, and the harvest share.

**What they can do.** Everything the intents carry, to anything in the garden: yours, theirs or another friend's (`_glhApply` asks only for `touch`; putting away someone else's decoration sends it back to its owner's bag by the usual post). The daily caps (`GL_CAPS`, `GL_TRADE.perDay`) are now only runaway guards, far above any real play. Fishing, gates and puzzles together are the SYNC chain's (the plank, puzzles shared); seats, height, swimming and music are their own chains.

**Buying land and building, together.** Two new acts, `land` (a section of the land office) and `build` (one of its things), `GL_ACTS`. On a live visit the land office shows "Build for Robin" and "Buy land for Robin" with what the friend's garden can take now (their level, their open gates, their key), and clicking their unbought land offers "Buy it for Robin: 40 coins". The visitor pays from **their own coins** first (their ledger, `gl.o.<id>` with `c` the price) and the intent goes; a refusal gives the coins back. The host's page checks it against the garden as it is (`gardenLandInfo` / `gardenLandFeatureInfo`), writes the same rows its owner's purchase writes (`land:<id>` / `feat:<id>` in the ledger as `gl.l.<id>`, `c: 0`, `by` the friend), and sets a built thing out next to the friend (else next to the owner, else by the arrival point; only with no room anywhere does it wait in the land office, and the owner's toast says so). Everyone there gets the new land at once (`_glhSnapAll`). Both screens say it: "Kit bought Buttercup bank for your garden!", "Buttercup bank is part of Robin's garden now. Thank you for chipping in!", and the diary keeps the line. No Undo on these: the friend's coins are spent.

**Gates, together.** A third act, `gate` (p: the gate's id; r 1: I bring the find myself). On a live visit the gate's prompt says "Robin has a stout plank: open it for them" (the owner's finds come in the snapshot, `gk`, from the SYNC chain) or "You have a stout plank: open it for them", with the same button the owner gets. The host's page writes the same row the owner's own opening writes (`gt.<gate>`, its little prize the garden's), and everyone there sees the way open; the diary says "Kit opened the way into Millwater valley of your garden".

**What friends have built gives to you too.** In a friend's garden, a built thing that gives now and then (the lucky stone, the rain barrel, the worm bin, the seasons arch) gives to you as well, once a period like theirs, into your own bag (`gardenLandCollectVisit`; your own record, `seen['ld.v.<friend>.<thing>']`). Their garden and their own share are untouched; what only waters their garden is not for you.

**One economy.** Each person's coins live on their own computer, as ever, but everything bought or built in a garden stays in that garden for everybody who plays there; crops go to whoever planted them (or as the harvest share says), whoever picks; and coins can now change hands in a trade. Nothing in the garden ever carries the owner's tasks, calendar, mail or money: the snapshot is the garden only, the land office on a visit reads only that snapshot, and the panel says so in plain words.

**Basic checks only.** Every message still passes its schema and the tables on both servers and both pages (`glIntentOk` checks a land id's shape on the server and that it is a real section or thing on the page), so bad data is dropped, never crashes anything; but nothing stops a friend from doing what the owner could do.

**Trading, clearer** (`94-garden-live-7trade.js`, section 16 still holds). The panel reads as a swap: three plain steps (Choose, Both agree, Swap), "You give" and "You get" side by side, under each thing what you have now and what you will have after (or "New for you!"), and one sentence of the whole deal. Under each side: "Worth about N coins" (the shop's price for seeds and decorations, the market's for fish and bugs), and the deal line ends with "A fair swap.", "A good deal for you!" or "You give more than you get: kind of you!". **Coins** can go in a trade ("Add coins", ten at a time, at most `GL_TRADE.coins`; the row is `coin:c`): they are held off your coins when you agree and swapped like anything else, so a friend can buy a fish or a seed from another. You cannot agree to swap the very same thing both ways. **Undo before it is final**: when both have agreed, the referee waits `GL_TRADE.sealMs` (5 s); both panels count down ("Swapping in 3… You can still undo") and either can press "Wait, undo". When it goes, both cheer and the panel shows the two sides crossing. Nobody ever sees what is in the other's bag, only what they offer. An older app does not know a coin row and refuses that trade with "One of those things is not known to both Freeflos".

Checked with two sandboxed instances and a local relay (C:/tmp/r3/bugs/economy): a friend with no level set by hand arrives live with Play; buys a section and builds two things with real clicks, paid from their coins and not the owner's; the owner's ledger, diary, toast and map follow; a built thing stands next to the builder on both screens; a visitor moves the owner's sign and picks the owner's ripe daisy (the crop goes to the owner, who planted it); a visitor lays their own plank on the owner's mill bridge and the way opens on both screens; a visitor knocks on the owner's lucky stone and gets 10 coins; two trades of seeds and one of seeds for coins finish with the right bags on both sides.

## 30. One world for two (4.1)

The owner, Dec 2026: "make sure 100% of the game is synced online... what I experience should be what my friend experiences". While two friends are linked **the host's garden is the world for both**. Three tools do nearly all of it (`94-garden-live-8co.js`; types in `94-garden-live-0co.js`, checked by `coOpClean` on every page and in `lib/friends/live.mjs`):

**1. One clock.** The guest measures the host's clock there and back (`ck`, the best of nine tries) and `_gdNow()` is then the host's; `gardenParts()`, `gardenHour()`, `gardenDay()` and `gardenSeconds()` are the time in the garden you stand in, in the host's zone. Use them for anything both can see. `_gdToday()` stays your own day, for your own ledger.

**2. One chance.** `coRand(key, slot)` is the same number on every screen; `coSlot(key, seconds)` says which turn of the clock a thing is in and how far along. Whatever nobody decides (a crow landing, a butterfly's next flower, a blink, snow off a branch, a falling star) is worked out from these and needs no message. **Never `Math.random` or `Date.now` for something two people can see or hear.** A startled bird or bug is one row that lasts a few seconds.

**3. The state of a thing.** `coOn('door', { ok, on })` once, then `coSet('door.12', 1, { v, ttl })` and `coGet('door.12')`. Whoever does it sees it at once; the host's page checks it with `ok` and tells everybody; whoever arrives later is given all of it (`hi` ... `ready`). `coWorld` is the same for what a save keeps: `list` reads the host's save for a guest who comes in, `give` writes it into the other one's save.

**Found is found for both.** `coFindOn(prefix, ...)`, `coFound(key, mine)`, `coFind(key, own, { c, x, i })`: a dig, a shell, a bug, a lost thing, a pebble is there or gone for both, and what was in it goes into BOTH saves, under a key, so never twice. `coBothOn(kind, fn)` and `coBoth(kind, what)` do the same for a mark (an isle found, a view seen, a keepsake). `coHere()` asks "may I change things and be paid here?": at home yes, and with a friend beside you.

**Rooms.** A hidden room is one room (`94-garden-world-4rooms5both.js`): its marks (`rm.`), the game in it as it stands after each move (`ra.`), its bugs and furniture. A new game adds a line to `GRM_BOTH`: how to write its state in at most 80 letters and digits, and how to read it, bounded.

**Which save wins.** (1) Linked, the host's garden is the world: what is dug, opened, lit or taken there is so for both. (2) A visit never takes anything from the guest's own garden. (3) What is found, earned or finished while linked goes into both saves, each on its own computer, once. (4) What is spent is spent by the one who pays; what a guest sets out in a friend's room goes back to whoever owned it.

**Private on purpose**: the camera, open menus, and each player's own choice about the heavy scenes. **Never in a message**: tasks, calendar, mail, money or names from the dashboard; `co` rows are a key, a whole number and at most 80 plain characters.

## 31. Told and heard together (4.1)

Two friends in one garden have one story. Code: `94-garden-zz-together-0rules.js` (messages `gl:tg`, the list of shared rows, the merge; also run by
`lib/friends/live.mjs`), `-1core.js` (sounds and talk), `-2keep.js` (what is remembered), `94-garden-zz-story-3player.js` (scenes). The clock is
section 30's: `_gdNow()` is the host's on a visit. Only three things stay your own: the camera while you walk, the menus you have open, and whether you
want the heavy scenes.

**Scenes.** The host's page keeps where everybody is (`_usp.lead`): the scene, a count, the step, who is in it. A press carries the count it was made at,
so two presses at once move on once. Near friends come in at once; a far one gets "Watch with" (a click) and the scene waits 8 seconds (14 for a heavy one).
Somebody who comes late lands on the line being read. A small choice is the first press's; a big one (it sets a flag or ends the scene) wants both, or
ten seconds, then the first one's stands. Skipping ends it for both when everybody in it agrees. A flag set in a running scene counts at once for
everybody in it (`usOv`), whatever the wire does. Without the Understory a friend is told only that a scene is on, and may turn it on.

A friend in a room of their own (a hall, a house) steps out for the scene and is back in the room when it is over (`_usRoomOut`). In the games of
hands, searching, the camera and comparing are one thing done together: what one looks at, takes or picks happens on every page (`_crShared`, `act`).
Filming, listening, breathing and steadying are in everybody's own hands; whoever is done first takes everyone on, with what they found.

**The first day** (`-3first.js`). The host's goose is told four times a second (`bird`): the friend sees her, the same line at the top and the same dots,
a click on her counts for both, and whom the friend greets counts too. The friend's own first day is not touched.

**Talk.** Whoever opens `wdTalk` (or a street card, `usCard` with `cv-ask`) leads. The friend sees the words over the speaker's head, comes in with a click on them or
by speaking to the same person, and has the same card and answers; `took` says whose answer it was. New talk needs nothing. `own: 1` keeps one to
yourself, `dark: 1` marks grown-up words, `who` gives the voice, `all: 1` opens it for the friend at once.

**Sounds.** Make them with `gardenSfx`, `wdSound`, `gpTone`, `_fxSound`, `gardenCitySound` and the friend hears them from where they happen. Something both
pages play out of one event is heard once. A sound that nobody makes (a wave, a bird) takes its moment from the garden's clock: `_gsBeats`, `_gcsDue`.

**What is remembered.** `TAH_KEEP` lists the rows of `garden.wd` (and `@` rows of the play shelf) that two linked players share, each with a rule: late,
once, step, sum, max, row. The host's rows are the truth while linked; `_wdG()` and `gpGet()` read them on a visit. What changes while you are together is
laid on the visitor's own save at the same moment by that rule, and never undoes anything there. A new shared row is one word in that list.

**Small days** (`-4days.js`, op `days`). Where the harvest supper, the midsummer fire, the wassail and the lanterns are, and who sits there, is worked out by the
garden's own page and told; the friend's page draws it from that. A town's square has no room for a table where one would like it, so level open ground near a town's middle is taken.

**Moments of the village** (op `shot`). Whoever leads works the camera's picture out and tells it, so both see the same. A friend more than 60 cells away is asked
first ("Watch it too").

**Is it really live?** An app's server can be in a visit while its page is loading. Each page says whom it has in its garden (`gl:ping {p}`), and the friend reads
"Reconnecting…" until the other page has them again. A page that was loaded again says the goodbye of the one before it. When the host's page is a new one the
visitor's page greets every part again: `_glvGreetAgain` in `94-garden-live-2visit.js`. A part that begins with a greeting of its own (`hi`) must be added there,
or it is silent after the host has reloaded.

**Never** in a message: tasks, people, money or mail of the dashboard, a friend's id, a friend's typed text. `_tahPrivate` holds back a line of talk that
names one of them, and `tahVal` has no room for a sentence.

## 32. A floor that moves

What carries somebody is ground that goes somewhere (`94-garden-ride-4floor.js`; tram, balloon, ferry and steamer). You walk on, walk about, jump, sit and step off whenever you
like. Your place is kept in the floor's own measures and told that way: `gl:go {fl: 'ride_car_part_x_z'}`, hundredths of a unit. The friend's page works out the
floor's place from the same clock and puts you on it, so nobody slides or trembles on the other's screen. A page that does not know `fl` uses `x, y`.
Sitting is still the seat in `gl:dg` (`rd_…`); when it ends the friend stands beside that seat at once, before the first step is heard.

**One time for a whole picture**: `gardenPicture()`. When each part took the clock for itself, a passenger slid along the car by as much as the script took.
A correction of the clock is made up at no more than a third more than the usual pace, never in a leap.

**Decks, stairs, a gangway**: a piece of the floor may slope (`up`), taper (`to`), lie over another one (`slabs`: nobody falls or jumps through it) or be there only
now and then (`extra`: the gangway, while she lies at the pier). `sure`: over that edge only with a jump taken while you press against it, so nobody leaves the balloon by chance.

**Steering** is told, never the place it leads to: who holds the burner or the vent is a row of the shared store, and both pages work out the balloon from it.

**Townspeople on board** (`folk` of a ride: its calls, who waits at which stop, on which seat) follow from the town's clock on both pages. They walk to the door, wait beside the way out, get on, sit and get off; on foot inside they give way to you.

## 33. Told whole again (4.2.2)

- **A break is not the end of a visit.** While the connection is being mended (`_glv.why` 'resume' or 'lost', and the knock that follows by itself) `_glvHere()` stays true: what is taken, built and said in the garden stays the host's. Ask `_glvLive()` only before you send something, `_glvHere()` for whose world it is. `_glvOff()`: nothing said now gets there.
- **When it is back** (`_glvBack`, and `_glhCatchUp` on the host's page) every system says its greeting again and each person says where they stand and what they do. A list told again (co, the towns) replaces the old one only when it is whole, so nothing blinks. What you set during the break waits and goes first.
- **A message lost with nobody noticing**: with the clock's answer (every 20 s) goes one number for the whole shared store (`sm.0`). Another number twice running: the visitor asks for all of it again, rarer and rarer if that does not help.
- **Constellations** are rows of the shared store, `cs.<uid>.<piece>`, set by whoever drew them. The saved copy of a garden (every 15 minutes at most) is only for when you are apart, and always carries them.
- **The way somebody is turned** is sent as it is drawn on their own screen (`gl:dg` d, `_gadFace`; on a moving floor from the way the floor points) and drawn as sent (`F.faceDeg`, 75-live.js). Never work out a friend's seat or direction again on this side.

## 34. What both must see (4.2.5)

- **Hands at work** (`94-garden-live-4fx.js`). A pose you walk about in (pick, water, dig, scoop ...) is not an act, so no act tells it: `gardenHandsTell(pose, ms)` does, as `coBoth('hand', slot.pose.ms)`. Asked again and again for one stroke it sends once. `gartPlayerAct` and `V.act` call it; a new way of moving the hands must too.
- **What stands in the garden** (`94-garden-wonder-9stands.js`). A module that runs only in your own garden makes things the friend's page knows nothing of. The host's page says once a second which of them stand where and in what state, `ls.<id>`; the visitor's page makes them from its own tables, to look at only. A new one is one more row of `_GLS`. A visitor's 3D draws the garden's own sprites and those of the visit (`_glVisitSprites`).
- **Gnomes**: the house's own is drawn from the host's facts; one that goes about with somebody is `gn.<slot>`. How it looks follows from its number, never from its sprite's name.
- **Somebody leaves a house** by the town's clock alone (`outLag`, 67c-city-streets.js): how long the door takes may not hang on whether your page has that door in the picture.
- **The sky**: what stands over the lens melts away while you look up (`uOver`, `UP_CUT` in 20-kit.js; the ground and rocks stay). `V.sky.hidden(direction)` says whether a house, a tree or a hill is still before a star.

The friends' lamps on the far shore and the cairn stand for everybody in the garden. What is told is their number along the shore (`wd-lamp-0` to `5`), where they stand and whether they are lit, and how many stones lie there. Whose lamp it is stays on the page of the garden's owner: no name, no id.

## 35. What is done together is told whole, again and again

A message can be lost. So whatever lasts longer than a moment is said again while it lasts, and a page that hears nothing more lets it go by itself.

| What | Said again | Let go after | Who decides |
|---|---|---|---|
| A talk with one of the folk (`folk talk`) | 4 s | 13 s | the garden's page; a second friend waits for the first |
| The words of a talk both hear (`tg talk`) | 3.5 s, same number | 14 s | whoever leads it; an answer not heard is given again |
| A moment (`mo play`, with its picture) | 4 s | 13 s | the garden's page; who left it, or was asked, is not taken into the same one again |
| A round with the folk (`gm start`, `state`, `end`) | 4 to 5 s | 16 s | the garden's page; `join`, `leave` and a race's last flag are said again by the friend |
| What is remembered (`tg keep`) | 3 s until `kept` | | the garden's page takes each number once; every 5 s it tells the `sum` of all rows, and who has another sum twice running asks for all of them |
| Company in the house (`hc.<room>`, 94-garden-house-8company.js) | shared world | with the row | the garden's page says who and since when; both play the same visit by its own time, and a latecomer is taken to where it has got to |
| What a friend carries in the house | with every word of where they are | | whoever carries it |
| A story scene (`us`, 94-garden-zz-story-3together.js) | the whole state (who is asked in, the step, the picks, who wants to skip, the hands) 0.7 s after a change and every 2 s; its end for 12 s | 10 min without a press | the garden's page; `start`, `join`, `next`, `skip`, `act` and `leave` are said again by the friend until they show |
| The story's books (`us row`) | every 10 s a sum of each of 16 parts | | the garden's page; a part that is wrong twice running is asked for, alone |
| Venue games and shifts: open, join, ready, leave | the state every 4 s; the friend's word every 1.6 s until it shows | 18 s | the garden's page; a throw or a card is not said twice |
| A row of the shared store (`co`) | the garden's page 1.1 s and 3.4 s after it changed, as it stands then; a friend's own change after 1.4 s, twice, then every 4 s | the sum of all rows finds the rest | the garden's page |
| Tables, carousel, four in a row, crab race | the state, every 0.3 to 10 s | | the garden's page; a friend who finds themself wrongly in it (or out of it) says so again |
| A lever, a hatch, a bank of levers (`hd.<thing>`, src/vale3d/79-use.js) | shared world | stays as it is put | last hand wins |
| The job of a hidden room (`ra.<room>`, `GRM_BOTH[kind]` packs and reads it) | shared world; said once more when a friend comes in | with the room | both; what is taken adds up, a lamp somebody holds is let go 3 s after they are gone |
| The puffin count on the bird stack (`GRM_BOTH.isle`) | when it began, and which birds are had | 22 s after it began | both; the birds come by the common clock, so both see the same ones |

A new thing done together needs three answers before it is written: who decides, how often is it said, and what happens on a page that hears no more.

The pieces of a room are kept in one order on every screen (by their id), so whoever looks for "the first seat" or "the first thing they like" finds the same one on both. Callers (tea, a housewarming) walk by the rules in room pixels; `callers()` in 94-garden-vale3d.js hands them to the 3D room, which gives them their body (`V.folkNew`).

**Your garden goes on for a friend while you are indoors or have another window up.** The garden's page decides about the villagers and the toys, and it stops drawing the garden in a room. While a friend is out there (`gardenGoesOn()`), `goOn()` in 94-garden-game-2loop.js steps the parts marked `home: true` ten times a second, unseen and without a sound. A new part that the garden's page decides for both needs that mark.

**What turns goes by `gardenSeconds()`**, never by its own sum of picture times: two pages with different picture rates are otherwise apart for ever. For a trial in Node, `tools/world-stand.mjs` holds the date still: give `_gdNow` a running clock first, or everything looks alike because nothing moves.

## 36. The line between two pages, and after a gap
- The direct channel is kept through a silence of up to 45 s (a stop of either page, a gap in the line). After 1.2 s without a sign the page tells its server ("quiet") and what is said goes by the relay until the friend is heard again ("back"); from 3.2 s a new way is looked for (ICE restart). A page's own stop is not counted as the friend's silence. A request to the page's own server that gets no answer is asked again, up to five times.
- A page that stands still cannot say so: after 6.5 s without a sign of it, or when the friend misses a word that went into the channel a while ago, its server uses the relay.
- Once a channel has stood in a visit, the next try is never more than 15 s away; coming back to the garden's tab tries at once.
- When it does go while the relay's room stands, nothing is asked for from the start: every word has a number and what is missing is asked for (`createHeal`).
- After any gap both pages look each other over by themselves (`gardenLookOver`, 94-garden-live-8sync.js; what is compared and what is not stands at its top). Rows for the play log: `whole` {why, ms} and `differ` {what}.
- `tools/bad-line.mjs` puts delay, jitter, loss and gaps between two test pages, on both roads.

## 37. Only the parts that changed

The host looks at its garden every 3 s, row by row (`_glhWorldRows`), plants and decorations left out (those go as `gl:d`). A change used to send the whole garden to everyone: one piece on a sandcastle, one hoed cell, one fish caught. Now it sends the rows that changed.

- **Who may have parts.** A guest's page says `pt: 1` in its look, and `gl:me` carries it. A guest that does not say so (an older version) gets the whole garden as before; an older host drops the word and sends the whole.
- **What goes.** `gl:snap` with `p`: the names of the rows, and the garden with just those rows and the few every garden must have (`SNAP_BASE`). A row named in `p` and absent from the garden is gone. Rows that are one thing go together (`_GLH_WITH`): the land with where its features stand, and the sun with its time zone. `gardenSnapshotClean` drops a row whose companion is missing, so a new row that leans on another belongs in that list.
- **What the guest does.** `_glvPartIn` puts the named rows into the copy it holds. With no copy yet it waits for the whole one.
- **Whole all the same:** on arrival, when a guest asks after a sum that does not agree, and after a send that failed.
- **In the page's queue** a waiting snapshot is replaced by the newer one, whose list is then both lists together; a whole one stays whole.

Any other new row in `gardenSnapshot` needs nothing more: it is compared and sent by its name. Code that changes such a row calls `_glhSnapAll()` if it cannot wait 3 s, never `_glhSendSnap` in a loop.

## 38. Between two real homes

What opens a direct channel, what does not, and what happens when a home's address changes. There is one STUN server and no TURN: whatever cannot be direct goes by the relay, which carries everything (only slower).

| The two homes | The road |
| --- | --- |
| two usual routers (they keep the port, or give one port to all) | direct |
| a router that hands out ports in a row | direct, mostly: the next eight are tried too (`_glptpGuess`) |
| both have IPv6 | direct over IPv6, whatever the routers do with IPv4 |
| IPv6 on one side only | IPv4 decides, as if it were not there |
| both in one home | direct inside it |
| a phone's line (its ports are given at random) against a usual router | mostly the relay |
| a VPN, a work network or a firewall that lets no UDP out; "Connect directly" off on either side | the relay |

**An address that changes** (the provider gives a new one, wifi to cable, a VPN on or off, a phone that changes cells, a laptop that wakes). Both roads die and nobody says so: the channel hears nothing, and the socket to the relay still looks open, because a silent TCP socket does. The channel's new way is arranged by the relay, so the dead socket has to be found first. It took up to 45 s, with the friend standing still.

- The channel quiet (1.2 s without a word) or `net` from the page: `checkRoads` asks both sockets, `check(true)`, 3 s for an answer. The computer's own networks changed (`netChanged`, each tick) and a wake from sleep do the same.
- With no channel, silence is the only sign: after 5 s of it the socket is asked at the next tick, 3 s for an answer (8 to 12 s in all).
- A socket found dead is dialled again at once (the relay itself is well), then every few seconds while nothing else carries. When it stands, the page is told (`mend`) and asks for a new way there without waiting for its turn.
- The sign: "Reconnecting…" after 2.5 s without a word by any road, "Through the relay" when the relay carries, "Direct" when they are heard in the channel again. It used to go on saying "Direct, 34 ms" all the while.

To see it: `node tools/bad-line.mjs say move` (both homes get another address: every way that stands is dead for good, and new ones work).

## 39. What moves by itself is in one place on both pages (4.11.5)

Three ways, in this order of choice:

1. **By clock and seed.** Trams, the train, boats, carts, the balloon, the villagers, the people of the streets, the parcel goose, fish, the harbour seal: each page works the place out from `gardenSeconds()` (one clock for both) and from the map. Nothing is sent. A timer of the page's own, `Math.random` or `Date.now` in such code parts the pages at once.
2. **By the host's path.** The wandering animals (`_glc`, `94-garden-live-6life.js`) have a mind and live round the host, so the host tells where each one goes and by which mover, with the garden's time (`a` in `gl:cr`, `_glcAim`), and the friend's page runs the same mover from there. The host runs the told path beside the real one and says a word only when they would part by a quarter of a cell. An animal on its way out is told until it has faded.
3. **By words only** (a place, eased after): only for older apps, which leave `a` out. It is seconds late.

**What is kept must not depend on when it was first asked.** The people of the streets went other ways on the two pages, by up to 28 cells, with one clock and one seed: their stopping places and corners were worked out once and kept, one page had asked before the trees were set out and the other after; and what somebody had built stood in the way on one page only. So the town reckons its ways with `_ctyMap(x, y, m)`, the map alone (`L.base`: no built thing, no felled tree missing), and `_ctyNews()` throws the kept answers away when the ground changes. `_ctyFoot` is what stands there now; it is for stepping aside, never for a way that both pages must agree on. A search between two points always starts from the same end.

## 40. A friend at a door (4.11.7)

A friend goes in and comes out, on your page, when they do on theirs. Every door goes through the same words (`gl:fx` `hall`, `94-garden-world-4rooms.js`) and the same two walks (`src/vale3d/79-life.js`: `goHome`, `comeOutBy`).

- **On their way in.** The first word is said as their hand goes to the door (`gardenRoomTellAhead`), with `ql: 1`: only on their way. In the street they are seen walking in from then on, as briskly as on their own page (`V.goIn`), so both pages have them through the door together. Whoever is already in that room does not see them yet (`A.ahd`), but when the second word comes, said when they are really in. Before, they stood in the room 1.1 to 1.7 s too early. A row of the shared world with the place `0,0` means the same.
- **Out into the open.** `out` with `n: 1` is said by whoever does not go on into another room: they are in the street at once. Without it (an older app, or on into the next room) this page waits 150 ms to see whether an `in` follows.
- **Seen leaving the room.** Whoever stays sees them go to the door within half a second, however far it is (`GRM_OFF`): on their own page they are out already. It used to take up to two seconds.

An older app leaves out `ql` and `n` and is shown as before; it does not know them and shows us as before.
