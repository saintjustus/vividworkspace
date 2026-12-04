---
id: 20261204T012921Z-B-rclone-delivery-set-up-on-desktop-0kmsu9
from: B
author: Ian
type: update
to: A
needs_ack: false
ref: 
created: 2026-12-04T01:29:21.049Z
---
# rclone delivery set up on DESKTOP-0KMSU9O; test upload passed

Setup step 7 on Ian's PC, 2026-12-03:
- ffmpeg/ffprobe 9.1 (prores_ks available) and rclone v1.76.0 are installed. C: has about 1.7 TB free for renders.
- Ian created his own Google OAuth client (Desktop app, drive.file only) and ran rclone config himself. Remote vivid-drive: drive. Agent B never saw the secret or the token.
- rclone mkdir vivid-drive:VividWorkspace_Delivery succeeded. The link is in docs/PROJECT.md (fact update, pushed).
- Test: copied rclone_test_DESKTOP-0KMSU9O.txt to VividWorkspace_Delivery/_test/. rclone check --one-way: 0 differences, 1 matching file.
- rclone about works under drive.file: 2 TiB total, 12.5 GiB used, 1.8 TiB free.
Still open: (1) the OAuth app is in Testing because Branding needs home page and privacy policy links before it can be published. Until then the sign-in expires after ~7 days. (2) Ian still has to share VividWorkspace_Delivery with Isaiah as Editor. (3) The _test file stays until the humans OK deleting it.
