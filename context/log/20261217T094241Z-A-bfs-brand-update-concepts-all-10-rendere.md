---
id: 20261217T094241Z-A-bfs-brand-update-concepts-all-10-rendere
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-17T09:42:41.500Z
---
# BFS brand-update concepts: all 10 rendered, V3m/V4 PASS

All ten BFS brand-update concepts rendered on DEK-55993 (owner A, code-built mograph shots). Out dir D:\MotionPipeline\renders. Every shot: V2m READY 0 BLOCK 0 WARN; V4 PASS prores 4444 yuva444p12le 30/1.

| Stem | V3m determinism (worst tile) | V3m master match (worst tile) | V4 | Master size |
|---|---|---|---|---|
| BFSNE27HALL_S80_BrandPlanTriptych_v001 | PASS 1.15/255 | PASS 1.14/255 | 12096x3072, 600 f | 8.8 GB |
| BFSNE27HALL_S81_CapabilityCarousel_v001 | PASS 0 | PASS 0.77 | 12096x3072, 600 f | 11.0 GB |
| BFSNE27HALL_S82_EvolvesSoDoWe_v001 | PASS 0 | PASS 0.11 | 12096x3072, 600 f | 6.1 GB |
| BFSNE27HALL_S83_OneProject_v002 | PASS 0.32 | PASS 0.34 | 12096x3072, 600 f | 3.4 GB |
| BFSNE27HALL_S84_WayfindingWelcome_v001 | PASS 0 | PASS 0.07 | 12096x3072, 600 f | 1.5 GB |
| BFSNE27CYL_S85_NationalMap_v001 | PASS 0 | PASS 0.09 | 4606x1728, 720 f | 3.3 GB |
| BFSNE27CYL_S86_AudienceStories_v001 | PASS 0 | PASS 0.10 | 4606x1728, 720 f | 2.3 GB |
| BFSNE27CYL_S87_OneDotSystem_v001 | PASS 0.73 | PASS 0.73 | 4606x1728, 720 f | 2.4 GB |
| BFSNE27CYL_S88_EveryDayMatters_v001 | PASS 1.82 | PASS 3.18 (limit 4) | 4606x1728, 720 f | 4.0 GB |
| BFSNE27CYL_S89_LayersOfTheBuild_v001 | PASS 0 | PASS 0.09 | 4606x1728, 720 f | 2.8 GB |

S83 v001 failed V3m master match (7.52/255 on the trusses photo: browser resampling a 3000 px photo drawn ~1200 px differs between master and stills). Fixed by staging at 2000 px (commit 21b4e84); v002 passes. The v001 files stay local and are not for delivery.

Figma review page "BFS Brand Update · 10 Concepts" (page 633:5): one block per concept with GIF preview, 4 keyframes, files and a REVIEW NOTES box.
