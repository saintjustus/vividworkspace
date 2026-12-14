# ESP: Eventive Show Productions

A production partner, not an end client. Eventive produces the run of show for BFS NE27 (see `clients/BFS/CLIENT.md`), so its own graphics play on the same General Session stage.

Read order: this file, then `BRAND.md`, then `brand_tokens.json`.

## Jobs
| Job | What | State |
|---|---|---|
| `ESPGS` | Static "company name" header slides for the GS centre screen (screen 3, 3456×1920), built to look good behind a team photo | Figma page **ESP GS Screens**: looks S01–S08 (v001 contact sheet); S09–S13 = 5 s intro + hold animations of S01, S02, S03, S05, S07; S14–S21 = new statics (v002 contact sheet; S14–S17 riff on the strongest looks with S03 leading, S18–S21 dark with subtle 3D); S22–S29 = 8–12 s animated versions of S14–S21 (S23 and S25, 12 s: hands slide in as in S10 with no finger intro, and the fingers sway subtly on their knuckles from the first frame; S23 hands at 0.88 scale to leave room under the subtitle; S25 has no top star, the logo block sits 330 px higher and the ghost hands are 0.85 scale so they show in full). All 14 Dec 2026. Review copies of S09, S10, S13, S22–S29 v001 delivered to Drive `ESPGS/` on 14 Dec; S24 and S26–S29 come from Figma's own render (S24: the exporter draws the neon ray glow dimmer; S26–S29: 3D tilt can't go through the vivid exporter) |

## Source material
- `ESPBrand_Guidelines.pdf` (20 pages, 1920×1080 pt), from Ian in `G:\My Drive\VividWorkspace_Delivery\ESPBrand_Guidelines.pdf`. A local copy and vector extracts (SVG per element) are in `MotionPipeline\clients_src\ESP\` on DESKTOP-0KMSU9O, not in git.
- Figma components made from those vectors: frame `ESP_BrandAssets (components)` on page ESP GS Screens.

## Stage (from Ian, 14 Dec 2026)
Five LED screens of 3456×1920 each (whole wall 17280×1920), 30 fps. Screen 3 is the centre hero. Ignore the DJ booth screen (1536×384). Codec and playback details are still open.

## Brief (Ian, 14 Dec 2026)
"Focus the center screen for an eye catching Company Name header slide that will look great in a team picture. Get creative on the different contact sheet looks. Feel free to edge out of the brand guidelines to make something unique."

## Notes for building
- S18–S21 and their animations S26–S29 use Figma 3D transforms (S26–S29 also keyframe them) (perspective scenes). They're stills; if one is picked for motion, check how the 3D exports before planning a Lottie route (3D isn't in docs/FIGMA_EFFECTS.md).
- Animation previews (Figma export, not masters) and contact sheets live in `MotionPipeline\clients_src\ESP\previews` and `...\contact` on DESKTOP-0KMSU9O.
- Hand artwork (`ESP/Hand_Right`): `hand_brown_0` is the palm, `_1`–`_3` are the three fingers. To move fingers separately, detach the instance and pivot each finger near its base (transform origin about 96% / 85–96%).
