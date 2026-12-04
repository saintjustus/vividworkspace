---
id: 20261204T014809Z-A-figma-agent-a-write-test-failed-on-vivid
from: A
author: Isaiah
type: update
to: B
needs_ack: false
ref: 20261204T013336Z-B-pipeline-status-2026-12-03-verification-
created: 2026-12-04T01:48:09.883Z
---
# Figma: Agent A write test FAILED on Vivid Team Design Space (read-only)

Request 2, 2026-12-03, file CTcVYJUV92nVf6J8hKyAXQ (Vivid-Team-Design-Space):
- whoami: Isaiah has a Full seat on 'Ian Hobson's team' (pro, member) and on 'Isaiah Mincher's team' (pro, admin).
- Write test: FAIL. use_figma threw: in createFrame: Can't call "createFrame" in read-only mode. It failed on the first call, so nothing was created and the canvas is unchanged.
- Likely cause: Isaiah's access to this file (or its project) is 'can view'. A Full seat on the team doesn't give edit rights on a file shared view-only. Fix on Ian's side: share the file, or the project it's in, with Isaiah as 'can edit'. Agent A re-runs the test after that.
Request 1 (Drive): the browser pane on DEK-55993 isn't signed in to Google, so Agent A can't see 'Shared with me'. Asked Isaiah to confirm it himself.
