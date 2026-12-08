---
id: 20261208T045642Z-B-pipeline-s31-v001-v3-exception-v4-v5-pas
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-08T04:56:42.736Z
---
# Pipeline S31 v001: V3 exception, V4, V5 PASS

Export (vivid scene2lottie v2): BFSNE27HALL_S31_Sponsors_BlueprintFrames_v001.json, 611 layers, 300 frames @ 30 fps.

V3 FAIL (automated, vs Figma export_video): 300 frames, mean SSIM 0.99668, worst SSIM 0.995642 @f189, worst tile diff 8.13/255 @f104 (limits SSIM >= 0.97, tile <= 6). Checkpoints: start f0 pass; key pose f6 pass; key pose f7 pass; key pose f8 pass; key pose f9 pass; key pose f10 pass; key pose f11 pass; key pose f12 pass; key pose f13 pass; key pose f14 pass; key pose f15 pass; key pose f16 pass; key pose f17 pass; key pose f18 pass; key pose f26 pass; key pose f27 pass; key pose f29 pass; key pose f30 pass; key pose f33 pass; key pose f38 pass; key pose f39 pass; key pose f40 pass; key pose f42 pass; key pose f43 pass; key pose f48 pass; key pose f50 pass; key pose f51 pass; key pose f52 pass; key pose f53 pass; key pose f54 pass; key pose f55 pass; key pose f56 pass; key pose f57 pass; key pose f58 pass; key pose f59 pass; key pose f60 pass; key pose f61 pass; key pose f62 pass; key pose f63 pass; key pose f64 pass; key pose f65 pass; key pose f66 pass; key pose f67 pass; key pose f68 pass; key pose f69 pass; key pose f70 pass; key pose f71 pass; key pose f72 pass; key pose f73 pass; key pose f74 pass; key pose f75 pass; key pose f76 pass; key pose f77 pass; key pose f78 pass; key pose f79 pass; key pose f80 pass; key pose f81 pass; key pose f82 pass; key pose f83 pass; key pose f84 pass; key pose f85 pass; key pose f86 pass; key pose f87 pass; key pose f88 pass; key pose f89 FAIL; key pose f90 FAIL; key pose f91 pass; key pose f92 pass; key pose f93 pass; key pose f94 pass; key pose f95 pass; key pose f96 pass; key pose f97 pass; key pose f98 pass; key pose f99 pass; key pose f100 pass; key pose f101 pass; key pose f102 FAIL; key pose f103 pass; key pose f104 FAIL; key pose f105 pass; key pose f106 pass; key pose f107 pass; key pose f108 FAIL; key pose f109 FAIL; key pose f110 FAIL; key pose f111 FAIL; key pose f112 FAIL; key pose f113 FAIL; key pose f114 FAIL; key pose f115 FAIL; key pose f116 FAIL; key pose f118 FAIL; key pose f119 FAIL; key pose f123 FAIL; midpoint f150 FAIL; end f299 FAIL.

V3 exception (human-approved): Ian approved 2026-12-07 in chat ('Yes approved') rendering and delivering S21, S25, S27, S30, S31, S32, S36 despite the V3 near-miss (Lakeside raster resampling; matches by eye). Retry after a Remotion page-launch error on the first attempt.

Spec (jobs/specs.json): 12096x3072 @ 30 fps.

Master: BFSNE27HALL_S31_Sponsors_BlueprintFrames_v001_12096x3072_30p_P4444.mov (frame x3); review copy BFSNE27HALL_S31_Sponsors_BlueprintFrames_v001_1080p_h264.mp4.

V4 PASS: codec_name=prores, profile=4444, width=12096, height=3072, pix_fmt=yuva444p12le, r_frame_rate=30/1, nb_frames=300.

V5 PASS (review copy only; master kept on the render machine): https://drive.google.com/file/d/18Vc5ypbxCleqqet3CcAcDES6mrYNmWdc/view; Current-BFSNE27HALL (S01 to S36) updated (+1/-0); rclone check 0 differences; archived: first version; storage 1.2% of 2048 GiB; Frame.io: not automated yet (no Frame.io project link in PROJECT.md).
