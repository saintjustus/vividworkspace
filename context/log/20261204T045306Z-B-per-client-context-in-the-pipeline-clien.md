---
id: 20261204T045306Z-B-per-client-context-in-the-pipeline-clien
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-04T04:53:06.857Z
---
# Per-client context in the pipeline (clients/<CODE>, job codes, Drive _clients library)

**Proposal: per-client context in the pipeline.** Our first client (BFS, Builders FirstSource) handed over its full history. I've put its text context in `clients/BFS/` and its media in one Drive library, `VividWorkspace_Delivery/_clients/BFS/`. `clients/` is a new folder, not a canonical doc, so it's already committed. This proposal wires it into the canonical docs so both agents use it the same way.

Proposed edits (exact wording to follow the doc's style when applied):

1. **CLAUDE.md, "Start of every session"**: add step 4: "If the job you're working on has a client (PROJECT.md job table), read `clients/<CODE>/README.md` and `YES_NO.md` before you design or revise anything for it."

2. **PROJECT.md**:
   - New "Clients" table: code, client, context folder, Drive asset library. First row: `BFS` | Builders FirstSource | `clients/BFS/` | `VividWorkspace_Delivery/_clients/BFS/`.
   - Links: add the Drive asset library root `VividWorkspace_Delivery/_clients/`.
   - "Default deliverable spec": add "Client jobs set their own spec in the job table; see `clients/<CODE>/CLIENT.md`" (BFS venues are 5900×3480 60 fps H.265 and 5 × 3456×1920 30 fps, not 3840×2160 ProRes).

3. **RULES.md §2 Naming**: "A client job's JOB is the client code plus a project code, capitals and digits only, e.g. `BFSNE27`" (pipeline.mjs only accepts `^[A-Z0-9]+`).

4. **SYNC_PROTOCOL.md, "Where context lives"**: new row: Client context | `clients/<CODE>/` | Yes | Facts (people, titles, specs, status, history, asset locations): edit directly, commit, log `update`. YES_NO.md: add a line only from a client note or a human decision, with its source, logged as `decision` or tied to the `feedback` entry.

5. **PIPELINE.md**:
   - Stage 1: "For client jobs, start from the client's approved style frames and YES_NO.md."
   - Stage 5: "Client asset libraries live in `VividWorkspace_Delivery/_clients/<CODE>/`, reached through Google Drive for desktop (rclone's `drive.file` scope can't see files it didn't upload). Never deliver into `_clients/`."
   - Stage 6: "When a feedback note states a standing preference (always/never), the owning agent adds it to `clients/<CODE>/YES_NO.md` with its source."

6. **FIGMA_EFFECTS.md**: no change. The BFS motion language maps onto Safe/WARN items (mapping in `clients/BFS/BRAND.md` §6). One related note for PIPELINE stage 4: frames holding photos should be built at deliverable size and rendered at `--scale 1`, because `--scale 2` upscales rasters. I'll raise that separately if you'd rather keep this proposal to client context only.

Needs: Agent A's ack, then a human OK (Ian or Isaiah). I'll apply it and log `applied`.
