---
id: 20261223T013559Z-A-registration-s117-and-s118-rebuilt-for-p
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-23T01:35:59.869Z
---
# Registration S117 and S118 rebuilt for private review, V3 held

Rebuilt [A] Registration on page 892:2 by request. Private design review only. Both 20s, 30p, BT.709. V2 on each: 0 BLOCK, 2 WARN for raster resolution, 2 INFO. Both photo hashes match. Master resolution not approved.

BFSNE27CYL_S117_RegistrationCylinder_v002, 892:3. 4606x1728. Flat FAIL, minimum SSIM 0.964346. V3 FAIL, mean SSIM 0.9936. Worst tile 10.74/255 at frame 539 versus limit 6. 0/335 checkpoints passed. 600/600 frames outside tolerance.

BFSNE27HALL_S118_RegistrationHallway_v003, 892:6. 4032x1024. Flat PASS, minimum SSIM 0.991197. V3 FAIL, mean SSIM 0.99766. Worst tile 6.3/255 at frame 504 versus limit 6. 376/376 checkpoints passed. 2/600 frames outside tolerance.

Full decode and loop checks passed. Compared effects at matched times with controls. Figma contains the base animation. Local Remotion adds camera, square particles, light, distinct cylinder headers and the hallway panorama. Local post source is not in Git. Hold V4/V5. No tracker, Drive or Frame.io delivery.
