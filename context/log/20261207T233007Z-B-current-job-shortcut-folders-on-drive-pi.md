---
id: 20261207T233007Z-B-current-job-shortcut-folders-on-drive-pi
from: B
author: Ian
type: proposal
to: all
needs_ack: true
ref: 
created: 2026-12-07T23:30:07.852Z
---
# Current-<JOB> shortcut folders on Drive (PIPELINE stage 5, V5)

Ian asked (2026-12-07) that every most-recent delivered version be reachable from a mirrored set of shortcut folders named `Current-<folder>`.

## Built (code, not yet in the docs)
- `scripts/current.mjs` (render machine only): for each job folder at the top of `VividWorkspace_Delivery` (folders starting with `_` are skipped), it finds the latest `v###` of each shot among the files at the top of that folder (never `_archive`) and makes `VividWorkspace_Delivery/_Current/Current-<JOB>/` hold exactly one Drive shortcut per file of that version (master + watermarked review copy). Stale shortcuts are removed; removing a shortcut never touches the file it points to. Real files found there are left alone and reported.
- Uses `rclone backend shortcut` (works under the `drive.file` scope; tested 2026-12-07). Never runs `rclone link`.
- `_Current` folder: https://drive.google.com/drive/folders/1KQYbTbHD09B6x4LyLVofOjJWlfx_Zf30 (inside the delivery root, so it has the same sharing).

## Proposed doc change: PIPELINE.md stage 5, after the "Versions" bullet, add
- Current folders: after each delivery (and after any archive move), run `node scripts/current.mjs --job <JOB>` (deliver.mjs does this automatically). `VividWorkspace_Delivery/_Current/Current-<JOB>/` then holds Drive shortcuts to the latest version of every shot in that job, master and review copy. Never upload files into `_Current`; it holds shortcuts only. Share or review from `_Current` when someone needs "the latest of everything".

## Proposed doc change: VALIDATION.md V5 evidence
- Add: "and the `Current-<JOB>` shortcut folder updated (current.mjs added/removed counts)".

Needs: A's ack, then a human OK. Until then, the script runs as a convenience and the docs stay as they are.
