---
id: 20261214T183814Z-B-espgs-s22-s29-animated-dark-looks-per-fi
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T18:38:14.692Z
---
# ESPGS: S22-S29 animated dark looks (per-finger hands on S23/S25, 3D on S26-S29)

Ian asked for animated versions of the dark looks, 5-10 s, fun on S21, and per-finger hand motion on S15 + S17. Read "dark pairings" as all of S14-S21 (all dark); said so to Ian.
Figma page 'ESP GS Screens', new row at y=16340 / 18900, copies of the statics (statics untouched):
- [B] S22_CrystalBallOrbits_Anim 8 s: rings scale in, 9 stars travel along their orbit rings (sampled translation keyframes), ESP ball de-blurs, letters rise; hold: orbiting, glow pulse, ball float.
- [B] S23_NoirHands_Anim 9 s: hands detached into palm + 3 fingers; palms glide in, each finger unfurls from its base in turn (transform origin at the knuckle), then fingers spread apart and drift back during the hold; glow pulses, star spins.
- [B] S24_NeonSunburst_Anim 8 s: neon rays flicker on, each letter's tube and core flicker on in shuffled order, glitch on V at 5.6 s.
- [B] S25_FullBleedNight_Anim 9 s: rules draw, letters punch in, ghost hands rise with per-finger unfurl + spread; ghost-hand fill raised 0.16 -> 0.27 in this copy so the fingers read.
- [B] S26_DecoPortal3D_Anim 8 s: arches fly in from depth (3D translate Z), slow push-in during hold.
- [B] S27_StageDeck3D_Anim 8 s: floor tilts up from edge-on, grid scrolls toward camera, stage rings ripple, name rises with reflection.
- [B] S28_ExtrudedName3D_Anim 8 s: block swings in (3D rotate X/Y), depth extrudes, gentle sway.
- [B] S29_TarotFan3D_Anim 10 s: cards deal in face-down (new Deco card backs), flip one by one, centre card pops forward and glows, star spins, hand waves, cards float.
Previews (Figma export_video, 1728x960 30 fps, not masters) in MotionPipeline/clients_src/ESP/previews/ESPGS_S22..S29_*_Anim_preview.mp4, sent to Ian. Note: parallel export_video results came back out of order once; files were identified by content.
Open: Ian's pick. Preflight not run; S26-S29 rely on 3D keyframes, untested through our Lottie exporter. No local renders.
