---
id: 20261217T012334Z-B-ne27-organisation-audit-17-gaps-across-f
from: B
author: Ian
type: issue
to: all
needs_ack: false
ref: 
created: 2026-12-17T01:23:34.432Z
---
# NE27 organisation audit: 17 gaps across Figma, Frame.io, Sheet, Drive; fix plan waiting on Ian

Full write-up: clients/BFS/NE27_ORG_AUDIT.md (read-only audit, nothing changed).
Worst gaps: (1) public Content Tracker folder share f.io/f6q5egt3 includes _Previous versions (H1 v003, H2 v003, H3 v002, C3 v002 visible to clients); (2) superseded C3 v002 share still live; old round shares still public; (3) Sheet Status doesn't match (H1/H2/C3 confirmed but 'In progress'; C1 and HALO-2 differ across Board/status/Sheet); (4) Drive _Current and BFSNE27HALL hold only the 7 Dec round, no tracker clip on Drive; (5) hallway-size frames are on 5 pages; Transitions (16) is not on the status board; (6) door guides: only S54-S56 have the Forum-spec guides; S39-S53, S57 and all transitions keep the old S guide (starts 9 px inside the door); S38, S58-S60 have none. Static check: 0 text over doors at rest in all 44 frames; motion only checked on S52, S54-S56; (7) Board To review stale for H1/H2; S64 missing from H5; (8) review notes C1 (sine wave) and C6 (transitions) show no action; (9) three numbering systems with no lookup table; stale docs.
Proposed: one key (row + v###), five state words used everywhere (In progress / In review / Confirmed / Parked / Scrap), ne27_registry.json listing every frame, a state-change checklist, an audit script with door checks over time, Drive BFSNE27_Tracker/<row>/ backups, named Figma versions. Fixes grouped in 3 batches; batch 1 (client-facing) needs Ian's OK. Until then: check hallway frames on BOTH NE27 Hallway Combined and Transitions.
