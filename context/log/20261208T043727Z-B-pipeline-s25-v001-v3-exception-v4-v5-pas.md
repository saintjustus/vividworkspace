---
id: 20261208T043727Z-B-pipeline-s25-v001-v3-exception-v4-v5-pas
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-08T04:37:27.231Z
---
# Pipeline S25 v001: V3 exception, V4, V5 PASS

Export (vivid scene2lottie v2): BFSNE27HALL_S25_Trans_ZoomPlates_v001.json, 97 layers, 150 frames @ 30 fps.

V3 FAIL (automated, vs Figma export_video): 150 frames, mean SSIM 0.99864, worst SSIM 0.997172 @f27, worst tile diff 7.38/255 @f97 (limits SSIM >= 0.97, tile <= 6). Checkpoints: start f0 pass; key pose f5 pass; key pose f6 pass; key pose f7 pass; key pose f8 pass; key pose f9 pass; key pose f10 pass; key pose f11 pass; key pose f12 pass; key pose f13 pass; key pose f14 pass; key pose f15 pass; key pose f16 pass; key pose f17 pass; key pose f18 pass; key pose f19 pass; key pose f20 pass; key pose f21 pass; key pose f22 pass; key pose f23 pass; key pose f24 pass; key pose f25 pass; key pose f26 pass; key pose f27 pass; key pose f28 pass; key pose f29 pass; key pose f30 pass; key pose f31 pass; key pose f32 pass; key pose f33 pass; key pose f34 pass; key pose f35 pass; key pose f36 pass; key pose f37 pass; key pose f38 pass; key pose f39 pass; key pose f40 pass; key pose f41 pass; key pose f42 pass; key pose f43 pass; key pose f44 pass; key pose f45 pass; key pose f46 pass; key pose f47 pass; key pose f48 pass; key pose f49 pass; key pose f50 pass; key pose f51 pass; key pose f52 pass; key pose f53 pass; key pose f54 pass; key pose f55 pass; key pose f56 pass; key pose f57 pass; key pose f58 pass; key pose f59 pass; key pose f60 pass; key pose f61 pass; key pose f62 pass; key pose f63 pass; key pose f64 pass; key pose f65 pass; key pose f66 pass; key pose f67 pass; key pose f68 pass; key pose f69 pass; key pose f70 pass; key pose f71 pass; key pose f72 pass; key pose f73 pass; key pose f74 pass; midpoint f75 pass; key pose f76 pass; key pose f77 pass; key pose f78 pass; key pose f79 pass; key pose f80 pass; key pose f81 pass; key pose f82 pass; key pose f83 pass; key pose f84 pass; key pose f85 pass; key pose f86 pass; key pose f87 pass; key pose f88 pass; key pose f89 pass; key pose f90 FAIL; key pose f91 pass; key pose f92 pass; key pose f93 FAIL; key pose f94 FAIL; key pose f95 FAIL; key pose f96 FAIL; key pose f97 FAIL; key pose f98 pass; key pose f99 pass; key pose f100 pass; key pose f101 pass; key pose f102 pass; key pose f103 pass; key pose f104 pass; key pose f105 pass; key pose f106 pass; key pose f107 pass; key pose f108 pass; key pose f110 pass; key pose f111 pass; key pose f113 pass; key pose f114 pass; key pose f116 pass; key pose f117 pass; key pose f131 pass; key pose f132 pass; key pose f134 pass; key pose f135 pass; key pose f137 pass; key pose f138 pass; end f149 pass.

V3 exception (human-approved): Ian approved 2026-12-07 in chat ('Yes approved') rendering and delivering S21, S25, S27, S30, S31, S32, S36 despite the V3 near-miss (logo fade / Lakeside raster resampling; matches by eye).

Spec (jobs/specs.json): 12096x3072 @ 30 fps.

Master: BFSNE27HALL_S25_Trans_ZoomPlates_v001_12096x3072_30p_P4444.mov (frame x3); review copy BFSNE27HALL_S25_Trans_ZoomPlates_v001_1080p_h264.mp4.

V4 PASS: codec_name=prores, profile=4444, width=12096, height=3072, pix_fmt=yuva444p12le, r_frame_rate=30/1, nb_frames=150.

V5 PASS (review copy only; master kept on the render machine): https://drive.google.com/file/d/1KUzh-jqHqY_dBlO1Op9_jyMVuEltF7AC/view; Current-BFSNE27HALL (S01 to S35) updated (+1/-0); rclone check 0 differences; archived: first version; storage 1.2% of 2048 GiB; Frame.io: not automated yet (no Frame.io project link in PROJECT.md).
