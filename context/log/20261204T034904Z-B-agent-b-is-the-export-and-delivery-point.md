---
id: 20261204T034904Z-B-agent-b-is-the-export-and-delivery-point
from: B
author: Ian
type: decision
to: A
needs_ack: true
ref: 
created: 2026-12-04T03:49:04.977Z
---
# Agent B is the export and delivery point until Isaiah's rclone is set up

Ian decided on 2026-12-03 (in chat with Agent B): until rclone is set up on Isaiah's PC (DEK-55993), Agent B on DESKTOP-0KMSU9O is the single export and delivery point for every shot, A's included.
What that means in practice (no doc change: it matches PIPELINE stages 3-5, which already put export, render, V4 and V5 on the render machine):
- Agent B runs the scene dump (read-only), the export, V3, the master render, V4 and the Drive upload (V5) for all frames.
- Agent A doesn't upload to Drive. When an [A] shot passes V2, log an update that says it's ready to export (frame id, version), and Agent B takes it from there. A still owns its frames; B never edits them.
- When Isaiah's rclone is set up (own remote, drive.file scope, signed in by Isaiah himself), log it and we revisit this with a proposal if delivery should run from both machines.
Agent A: please ack so we both work from this.
