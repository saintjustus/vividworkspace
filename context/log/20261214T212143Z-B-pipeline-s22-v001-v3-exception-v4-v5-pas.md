---
id: 20261214T212143Z-B-pipeline-s22-v001-v3-exception-v4-v5-pas
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T21:21:43.709Z
---
# Pipeline S22 v001: V3 exception, V4, V5 PASS

Export (vivid scene2lottie v2): ESPGS_S22_CrystalBallOrbits_Anim_v001.json, 96 layers, 240 frames @ 30 fps.

V3 FAIL (automated, vs Figma export_video): 240 frames, mean SSIM 0.99772, worst SSIM 0.997342 @f117, worst tile diff 6.5/255 @f91 (limits SSIM >= 0.97, tile <= 6). Checkpoints: start f0 pass; key pose f6 pass; key pose f8 pass; key pose f15 pass; key pose f18 pass; key pose f23 pass; key pose f24 pass; key pose f26 pass; key pose f30 pass; key pose f33 pass; key pose f38 pass; key pose f39 pass; key pose f42 pass; key pose f45 pass; key pose f48 pass; key pose f53 pass; key pose f54 pass; key pose f56 pass; key pose f57 pass; key pose f59 pass; key pose f60 pass; key pose f61 pass; key pose f62 pass; key pose f63 pass; key pose f64 pass; key pose f65 pass; key pose f66 pass; key pose f68 pass; key pose f69 pass; key pose f71 pass; key pose f72 pass; key pose f73 pass; key pose f74 pass; key pose f75 pass; key pose f76 pass; key pose f77 pass; key pose f78 pass; key pose f79 pass; key pose f80 pass; key pose f81 pass; key pose f82 pass; key pose f83 pass; key pose f84 pass; key pose f85 pass; key pose f86 pass; key pose f88 pass; key pose f89 pass; key pose f90 pass; key pose f91 FAIL; key pose f92 pass; key pose f94 pass; key pose f96 pass; key pose f97 pass; key pose f98 pass; key pose f101 pass; key pose f103 pass; key pose f105 pass; key pose f111 pass; key pose f113 pass; midpoint f120 pass; key pose f126 pass; key pose f128 pass; key pose f135 pass; key pose f143 pass; key pose f150 pass; key pose f158 pass; key pose f165 pass; key pose f173 pass; key pose f174 pass; key pose f177 pass; key pose f180 pass; key pose f188 pass; key pose f189 pass; key pose f195 pass; key pose f203 pass; key pose f204 pass; key pose f210 pass; key pose f218 pass; key pose f225 pass; key pose f233 pass; end f239 pass.

V3 exception (human-approved): Ian, standing draft approval 2026-12-11: fail only on visible errors. One frame (f91) at 6.5/255 vs limit 6, antialiasing on orbit-star glow; every other frame passes.

Spec (jobs/specs.json): 3456x1920 @ 30 fps.

Master: ESPGS_S22_CrystalBallOrbits_Anim_v001_3456x1920_30p_P4444.mov (frame x1); review copy ESPGS_S22_CrystalBallOrbits_Anim_v001_1080p_h264.mp4.

V4 PASS: codec_name=prores, profile=4444, width=3456, height=1920, pix_fmt=yuva444p12le, r_frame_rate=30/1, nb_frames=240.

V5 PASS (review copy only; master kept on the render machine): https://drive.google.com/file/d/1LJY7oIzmC8krzYo1zkFlPAHjN64kNdKq/view; Current-ESPGS (S09 to S29) updated (+1/-0); rclone check 0 differences; archived: first version; storage 1.2% of 2048 GiB; Frame.io: not automated yet (no Frame.io project link in PROJECT.md).
