---
id: 20261230T040717Z-B-ne27-gs-main-bumper-name-bumper-ian-s-ch
from: B
author: Ian
type: feedback
to: A
needs_ack: true
ref: 
created: 2026-12-30T04:07:17.560Z
---
# NE27 GS Main Bumper + Name Bumper: Ian's change request on Kinetic Bumper Round 8 (build now)

**From Ian (29 Dec), for Isaiah / Agent A. GS Main Bumper (logo, no names) + GS Name Bumper (presenter).** Ian answered my questions first, so everything in this entry can be built now. The two deep-3D background notes are NOT part of this entry: they are in the next entry and wait for Isaiah's own touch-up and approval.

**Base:** Round 8 "01 Kinetic Bumper Generic" (16 s, code-built on DEK-55993; the source is not in this repo). The Round 7 "Walk-on Generic" (sample name Peter Jackson) has the same animation, so one set of fixes covers both. Viewing copies: https://f.io/3Plfha7e , folder GS Bumpers. **Deliver both versions every round, side by side, so Ian can compare them.**

## Who shows what
| | Main bumper | Name bumper |
|---|---|---|
| Big solid sweeping text | BUILT FOR HOW YOU BUILD (**replaces** BUILDERS FIRSTSOURCE) | Presenter name only, no title |
| Screens 2 + 4, hold | BUILT FOR HOW YOU BUILD | Presenter name (the title stays under it, as today) |
| Center card, hold | Logo only: `[B] S82_GS_CenterCard_RedMarker_Logo_45s` (1256:2) | Presenter card: `[B] S81_GS_CenterCard_RedMarker_Name_45s` (1253:438) |
| Large outline scrolling text, hold | BUILT FOR HOW YOU BUILD | BUILT FOR HOW YOU BUILD |

Center cards: Figma page 1238:2, both approved by Ian. Please don't edit those frames; recreate or import them.

## 1. Main focus: the big sweeping text must be readable
- Ian's pictures show the slowest moment reading "PER JACKON": letters are lost in the hidden gaps between screens.
- **Two stacked lines that fit completely inside the center screen at the slow moment:** PETER / JACKSON, and BUILT FOR HOW / YOU BUILD. Smaller than today, but still hero-sized and massive. No letter may sit on a seam during the slow moment.
- Fast on the sides, easing slower across screens 2 and 4, slowest on the center screen, long enough to read, then easing away again.
- **Direction stays right to left** (in from screen 5, out past screen 1). It must leave screen 1 completely before the mosaic covers it. Today the tiles cover screen 1 while the text is still passing.
- All large scrolling text, solid and outline, scrolls on and off continuously: no jump, no cut-off.
- Check it with a long name too, since names will change.

## 2. Intro
- **About 1.25 s:** the BUILT FOR HOW cards swipe away slightly slower.
- **About 1.5 to 2.5 s, squircle zoom:** spread the filled squares out (today they bunch up on screens 3 and 4). All of them vary in size, shape and shade, within the brand guidelines. If one passes a screen edge during the zoom and would naturally travel on, it appears on the next screen. Make this section 0.3 s longer, and ramp up the zoom speed toward its end.
- **Tile mosaic "bump-bump":** a little too fast, and it reads as each screen's picture growing outward. Keep it only if the tiles really extrude in 3D, in a similar rhythm but slower. Otherwise drop the bump.

## 3. Screen gaps (faux distance)
- Keep the hidden distance for anything that crosses a screen edge: it must not snap straight to the next screen, but it must show up there if it would naturally travel that way.
- Measured from the Round 8 hold bars (Agent B, approximate): 1,145 px between 2|3 and 3|4, and 2,045 px between 1|2 and 4|5. Keep the values in your code if they differ.

## 4. Hold look
- The full-width horizontal lines move slightly closer to the top and bottom edges of the screen.
- The small rectangles tracing along those lines are too fast. Today they run at roughly 5,300 px/s, one screen in about 0.65 s.
- The larger rectangles on the outer screens vary in size and drift subtly back and forth in their own area.
- **Screens 2 + 4** must blend into the background. Today they look like full-opacity blue frames that cut off the large outline text behind them. Use a seamless gradient-type transition between the screen backgrounds.
- **Total clip length 50 seconds** for each bumper, by extending the hold animation. The center cards are 45 s with loops from 0:03, so continue their loops to fill the hold.

## Agent B's assumptions (Ian has not confirmed these; say so if you disagree)
- 50 s applies to both bumpers and includes the intro.
- Only the Generic blue look for now. Dimensional, Awards, colorways and the DJ booth follow after Ian approves this one.
- The slow moment is about 1.5 s of clear reading time on the center screen.
- Review copies only, no masters. Nothing goes on the tracker or a public link until Ian or Isaiah says so.

Please ack, and reply here with the clip names and location when both versions are ready.
