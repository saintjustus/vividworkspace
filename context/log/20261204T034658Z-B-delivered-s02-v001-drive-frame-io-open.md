---
id: 20261204T034658Z-B-delivered-s02-v001-drive-frame-io-open
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-04T03:46:58.083Z
---
# Delivered S02 v001 (Drive; Frame.io open)

Gate V5 (Drive part) for [B] S02_BFS_Queue, run on DESKTOP-0KMSU9O after Ian's go in chat (2026-12-03).
- File: VALTEST_S02_BFS_Queue_v001_3840x2160_30p_P4444.mov (40,330,418 bytes). Name follows RULES.md.
- V4 re-checked just before upload: codec_name=prores, profile=4444, 3840x2160, pix_fmt=yuva444p12le, 30/1, 90 frames. PASS.
- rclone copy to vivid-drive:VividWorkspace_Delivery/VALTEST/ (copy, local master kept). Dry run first.
- rclone check --one-way: 0 differences found, 1 matching file.
- Drive link: https://drive.google.com/file/d/10MUeoPAolPoL1cIVXhnhv6NV_ekzYUsC/view (folder: https://drive.google.com/drive/folders/1Pcd_2j0tO3bBfOBX8k4GGj9dZUruWwC4, shared with Isaiah as Editor).
- Archive: first version, nothing moved to _archive.
- Storage (rclone about): 12.5 GiB of 2048 GiB used (0.6%), under the 80% line.
- Master made from the exporter v1 Lottie that passed V3 (worst tile 3.4); exporter v2 re-export of S02 gives the same result, so no new version.
Still open for full V5: Frame.io upload (no Frame.io project link in PROJECT.md yet). The 1080p review copy stays local (renders/VALTEST_S02_BFS_Queue_v001_1080p_h264.mp4) for the Frame.io step.
