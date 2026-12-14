---
id: 20261214T101856Z-B-espgs-s09-s13-intro-hold-animations-s14-
from: B
author: Ian
type: update
to: all
needs_ack: false
ref: 
created: 2026-12-14T10:18:56.632Z
---
# ESPGS: S09-S13 intro+hold animations, S14-S21 statics v002 (4 dark 3D)

Figma page 'ESP GS Screens' (Ian's brief: 3-6 s intro + hold animations of S01, S02, S03, S05, S07; 8 new statics using those as reference, S03 the best; 4 of the 8 dark with subtle 3D).

Animations (duplicates of the originals, which are untouched; timeline 5 s each, intro ~2.5-3 s then hold), row at y=8000:
- [B] S09_DecoSunburst_Intro: rays rotate/scale open, mark rises, wordmark detached into 8 letters stacking up, tagline fades. Hold: rays drift.
- [B] S10_HandsReveal_Intro: hands glide in and meet, name de-blurs, star spins in, sub rises. Hold: hands breathe.
- [B] S11_CrystalBallGlow_Intro: glow blooms, stars twinkle, ESP ball de-blurs, name + sub follow. Hold: glow pulse, twinkle, ball float.
- [B] S12_NeonMarquee_Intro: neon frame/name/star flicker on (HOLD steps), 81 bulbs light in order around the frame. Hold: 3-step bulb chase.
- [B] S13_FullBleedType_Intro: rules scale across, letters punch in one by one, star spins in, tagline + ghost hands rise.
Uses manual keyframes only (translate, scale, rotation, opacity, layer blur radius). Preflight not run yet (no renders asked). Drop-shadow WARNs inherited from S05.
Previews (Figma export_video, 1728x960 30 fps, not masters): MotionPipeline/clients_src/ESP/previews/ESPGS_S09..S13_*_preview.mp4.

Statics v002, row at y=10900 / 13460:
- S14_CrystalBallOrbits (S03 riff), S15_NoirHands (S02xS03), S16_NeonSunburst (S01xS05), S17_FullBleedNight (S07xS03)
- Dark + subtle 3D (Figma 3D transforms, perspective scenes): S18_DecoPortal3D, S19_StageDeck3D, S20_ExtrudedName3D, S21_TarotFan3D
Contact sheet: MotionPipeline/clients_src/ESP/contact/ESPGS_ContactSheet_v002.png (sent to Ian).
Open: Ian's pick; 3D export path untested if a 3D look goes to motion. No local renders run.
