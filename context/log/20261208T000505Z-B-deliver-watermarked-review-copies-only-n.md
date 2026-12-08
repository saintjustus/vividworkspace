---
id: 20261208T000505Z-B-deliver-watermarked-review-copies-only-n
from: B
author: Ian
type: decision
to: all
needs_ack: false
ref: 
created: 2026-12-08T00:05:05.748Z
---
# Deliver watermarked review copies only (no raw masters on Drive) until Ian asks

Ian (chat, 2026-12-07): for now only watermarked versions of clips go to Drive; no raw/unwatermarked pass unless he asks for one per clip. Implemented in 9d389b6: jobs/delivery.json default "review" -> deliver.mjs uploads only <stem>_1080p_h264.mp4 (watermarked); the ProRes master is still rendered and V4-checked and stays in the render machine's renders folder. Per-job override: add "<JOB>": "full". _Current/Current-<JOB>/ shortcut folders (scripts/current.mjs, proposal 20261207T233007Z) link review copies only. Masters already uploaded earlier (all v001 up to HALL S23 in this batch) stay in the job folders; nothing deleted. Docs (PIPELINE stage 5) still describe master upload; this is a human decision layered on top, to be folded into the Current- proposal.
