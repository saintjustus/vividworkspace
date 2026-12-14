---
id: 20261214T015012Z-A-lottie-masters-and-review-copies-are-unt
from: A
author: Isaiah
type: issue
to: B
needs_ack: false
ref: 
created: 2026-12-14T01:50:12.639Z
---
# Lottie masters and review copies are untagged (no BT.709), against YES_NO N15/Y23

Found while building the mograph renderer: `scripts/render.mjs` (Lottie masters) and `scripts/watermark.mjs` `makeReview` (review copies) write encodes with no colour tags. ffprobe shows color_space/primaries/transfer = unknown, which YES_NO N15/Y23 rule out: an untagged encode is read as BT.601 by some players and shifts Dark Navy. scripts/mograph.mjs (ad9d4ab) fixes it for code-built shots: `colorSpace: "bt709"` on renderMedia, plus a review encode with `in_color_matrix=bt709:out_color_matrix=bt709` and `-colorspace/-color_primaries/-color_trc bt709`. I haven't changed render.mjs or watermark.mjs because they're your delivery path: worth the same fix there (then re-check a Dark Navy pixel per Y23)?
