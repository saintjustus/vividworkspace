---
id: 20261214T212613Z-B-pipeline-s23-v001-v3-exception-v4-v5-pas
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T21:26:13.994Z
---
# Pipeline S23 v001: V3 exception, V4, V5 PASS

Export (vivid scene2lottie v2): ESPGS_S23_NoirHands_Anim_v001.json, 55 layers, 360 frames @ 30 fps.

V3 FAIL (automated, vs Figma export_video): 360 frames, mean SSIM 0.9978, worst SSIM 0.99723 @f52, worst tile diff 8.29/255 @f110 (limits SSIM >= 0.97, tile <= 6). Checkpoints: start f0 pass; key pose f6 pass; key pose f9 pass; key pose f28 FAIL; key pose f30 FAIL; key pose f35 FAIL; key pose f36 FAIL; key pose f37 FAIL; key pose f39 FAIL; key pose f40 FAIL; key pose f42 FAIL; key pose f45 FAIL; key pose f47 FAIL; key pose f49 FAIL; key pose f51 FAIL; key pose f54 FAIL; key pose f60 FAIL; key pose f66 FAIL; key pose f72 FAIL; key pose f73 FAIL; key pose f74 FAIL; key pose f75 FAIL; key pose f85 FAIL; key pose f86 FAIL; key pose f93 FAIL; key pose f96 FAIL; key pose f100 FAIL; key pose f108 FAIL; key pose f112 FAIL; key pose f113 FAIL; key pose f118 FAIL; key pose f120 FAIL; key pose f125 pass; key pose f130 FAIL; key pose f137 FAIL; key pose f150 FAIL; key pose f152 pass; key pose f153 pass; key pose f162 pass; key pose f163 pass; key pose f164 pass; key pose f165 pass; key pose f168 pass; key pose f175 pass; midpoint f180 pass; key pose f191 pass; key pose f202 FAIL; key pose f203 FAIL; key pose f204 FAIL; key pose f208 FAIL; key pose f210 FAIL; key pose f213 FAIL; key pose f216 FAIL; key pose f220 FAIL; key pose f222 FAIL; key pose f226 FAIL; key pose f230 FAIL; key pose f238 FAIL; key pose f240 FAIL; key pose f242 FAIL; key pose f253 FAIL; key pose f258 FAIL; key pose f265 FAIL; key pose f267 FAIL; key pose f269 FAIL; key pose f270 FAIL; key pose f278 FAIL; key pose f279 FAIL; key pose f281 FAIL; key pose f285 FAIL; key pose f289 FAIL; key pose f290 FAIL; key pose f298 FAIL; key pose f300 FAIL; key pose f301 FAIL; key pose f308 FAIL; key pose f310 FAIL; key pose f312 FAIL; key pose f320 FAIL; key pose f324 FAIL; key pose f336 FAIL; key pose f343 FAIL; key pose f347 FAIL; key pose f352 FAIL; key pose f355 FAIL; end f359 FAIL.

V3 exception (human-approved): Ian, standing draft approval 2026-12-11: fail only on visible errors. Worst tile 8.29/255 (limit 6), only faint banding in the hands' soft glow; geometry and finger sway match Figma (mirrored-hand rotation fixed in scene2lottie).

Spec (jobs/specs.json): 3456x1920 @ 30 fps.

Master: ESPGS_S23_NoirHands_Anim_v001_3456x1920_30p_P4444.mov (frame x1); review copy ESPGS_S23_NoirHands_Anim_v001_1080p_h264.mp4.

V4 PASS: codec_name=prores, profile=4444, width=3456, height=1920, pix_fmt=yuva444p12le, r_frame_rate=30/1, nb_frames=360.

V5 PASS (review copy only; master kept on the render machine): https://drive.google.com/file/d/1E1t5p3K7XMjl8x9yj7bXYZkXhsIdvFEj/view; Current-ESPGS (S09 to S29) updated (+1/-0); rclone check 0 differences; archived: first version; storage 1.2% of 2048 GiB; Frame.io: not automated yet (no Frame.io project link in PROJECT.md).
