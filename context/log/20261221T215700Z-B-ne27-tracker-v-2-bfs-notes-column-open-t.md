---
id: 20261221T215700Z-B-ne27-tracker-v-2-bfs-notes-column-open-t
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-21T21:57:00.592Z
---
# NE27 tracker: V.2 BFS Notes column open to BFS; auto-stamp fixed for the renamed notes columns

Ian (21 Dec): changed the tracker Sheet's formatting and colours and added a column "(Current) V.2 - BFS Notes" (J); the old notes column is now "(old) V.1 - BFS Notes" (I). Asked: J editable by anyone with document access, and all functions working with his changes.

Found and fixed:
- Lock: J was still Vivid-only. Sheets API: J added to the open ranges, so the open columns are now E Reviewed?, I old notes, J current notes and M Assets Delivered (rows 2-15). Everyone the Sheet is shared with is an Editor, so all of them can edit J.
- Auto-stamp (bound script setup.gs, now v7): it matched only headers that start with "BFS Notes", so after the rename neither notes column was skipped. A BFS edit there would have stamped "Isaiah" (blank email) and unticked Reviewed?. It now treats every header containing "BFS Notes" as a notes column. restructureTracker now handles several notes columns, and no longer refills emptied ESP Notes cells (not run).
- Pasted into the editor by Monaco setValue (SHA-256 matched), saved.

Live test as Ian: typed in J2: no stamp. Typed in Q2: stamp written. Both test values were cleared and HALL-1's stamp put back (Dec 21, 2026 1:51 PM PST · Ian).

Checked, no change needed: conditional formatting ($M Yes / $H Status / $E Reviewed), drop-downs (B, E, H, M, N, P), basic filter A1:Q15, frozen A-C and row 1. Ian's own static row colours (HALL-3, HALL-4, CYL-5) are left as they are.
Still open: the "How to use" tab predates the 15 Dec layout ("Assets requested", "Requested" etc.); not changed.
Agents writing through the API: column letters from I on have moved (J new); find columns by header.
