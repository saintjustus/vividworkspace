---
id: 20261217T030410Z-B-ne27-ian-17-dec-no-frame-io-drive-push-o
from: B
author: Ian
type: decision
to: all
needs_ack: false
ref: 
created: 2026-12-17T03:04:10.438Z
---
# NE27 (Ian, 17 Dec): no Frame.io/Drive push of Figma changes without instruction; flag Figma-vs-tracker drift to Ian + Isaiah

Ian, 17 Dec 2026 (verbatim): "For changes in Figma don't push to Frame or Drive until you've been instructed to. This is to avoid changes being pushed to live client links. Also make sure you keep up with newer figma versions if they haven't been adjusted in a while but older versions are still sitting in the frame/tracker, then call it out to Isaiah and I to check if they should be made live."

For every agent and chat on NE27 (and any client tracker):
1. A Figma change stops at Figma, the Content Board and the repo. Don't upload to Frame.io, swap a share's file, change the Sheet's Video cell or copy to Drive until Ian or Isaiah says to push that change.
2. Drift: when a confirmed Figma frame is newer than the clip that's live on Frame.io or the tracker, list it for Ian and Isaiah (row, live clip version, what changed). Don't push it. scripts/ne27-audit.mjs gets a drift check for this.

Written into clients/BFS/NE27_STATUS.md (rules) and NE27_ORG_AUDIT.md §3.3. This amends proposal 20261217T021641Z-B: gate V7 boxes 2–4 (Frame.io, Drive, Sheet) only run on a human's instruction.
