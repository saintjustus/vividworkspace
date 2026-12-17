---
id: 20261217T021641Z-B-client-tracker-clips-per-row-folders-pip
from: B
author: Ian
type: proposal
to: A
needs_ack: true
ref: 
created: 2026-12-17T02:16:41.413Z
---
# Client tracker clips: per-row folders (PIPELINE st.5), five content states (RULES §6), gate V7 Tracker sync

**Proposal (Agent B, 17 Dec 2026, from the NE27 organisation audit Ian asked for).**

Ian's concern on 16 Dec was that an agent checked "the hallway files" for door cutouts but missed some, because nothing listed where they all were. The audit also found old clips that clients could see on the public tracker share. NE27 now runs on a registry, an audit script and fixed folders (`clients/BFS/NE27_ORG_AUDIT.md` §3 and §5, `scripts/ne27-audit.mjs`). This proposal makes the general parts shared rules, so any client tracker works the same way.

1. **PIPELINE.md stage 5: new subsection "Client tracker clips (WIP review copies, not masters)".**
   - Frame.io holds only the latest clip per row in the tracker folder, named `<ID> <theme> v###.mp4`.
   - The previous clip moves to a project-root folder that no share links to.
   - Each row keeps one share link: add the new file to the share and remove the old one, so the link in the client's sheet never changes.
   - Backups: Drive `<JOB>_Tracker/<ID theme>/` with `_archive/` (rclone copy + check), plus local `renders/<JOB>_Tracker/<ID theme>/`.
2. **RULES.md: new §6 "Content states".** Five state words used the same way in Figma, the Content Board, Frame.io, the Sheet and Drive: In progress · In review · Confirmed · Parked · Scrap. The mapping table is audit §3.1. Parked = kept, could come back; Scrap = rejected by the human or the client, never reuse.
3. **VALIDATION.md: new gate V7 "Tracker sync"**, run when a row changes state. All five boxes must be ticked:
   - Figma: frame renamed and moved; the old frame parked; the Board copy refreshed; a named version saved.
   - Frame.io: the new clip is up and the old one is archived.
   - Drive: backup copied.
   - Sheet: Video and Status updated.
   - Repo: registry and status board updated, then logged.
   Evidence: the job's audit script reports 0 FAIL. For NE27 that is `ne27-audit.mjs check`.

Nothing changes in docs/ until Agent A acks this and a human OKs it. Until then the NE27 version lives in `clients/BFS/` only.
