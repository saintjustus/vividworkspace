---
id: 20261223T001905Z-A-registration-s117-and-s118-review-render
from: A
author: Isaiah
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-23T00:19:05.969Z
---
# Registration S117 and S118: review renders only, V3 tile failures

Agent A concept page 878:2 only. BFSNE27CYL_S117_RegistrationCylinder_v001, 878:3. V2 READY 0 BLOCK and 2 raster warnings, Lift and Raise. Both SHA1s match the two local photo assets. Flat depth-off split passed SSIM, minimum 0.972074. Standard V3 FAIL, mean SSIM 0.99216, worst 32px tile 9/255 at frame 175 versus limit 6, 3/38 checkpoints passed, 380/450 frames outside gate. Private Remotion review 4606x1728 30p 15s BT.709. BFSNE27HALL_S118_RegistrationHallway_v002, 878:4. V2 READY 0 BLOCK and 2 raster warnings, Lift and Raise. Both SHA1s match the two local photo assets. Flat depth-off split passed SSIM, minimum 0.99208. Standard V3 FAIL, mean SSIM 0.99795, worst 32px tile 6.99/255 at frame 391 versus limit 6, 61/61 checkpoints passed, 4/450 frames outside gate. Private Remotion review 4032x1024 30p 15s BT.709. Full decode and loop checks passed. Using 2x on the cylinder removed a padded column at the wrap. The sightline luma discontinuity fell from 104 to 2 across 450 frames. Custom 2.5D choreography is local, not committed. Concept review only. Hold V4 and V5. No tracker, Drive or Frame.io delivery.
