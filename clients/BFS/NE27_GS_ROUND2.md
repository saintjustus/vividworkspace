# BFSNE27GS round 2: all-new directions (Agent B, 18 Dec 2026)

## Ian's review of round 1 (18 Dec, logged as decision 20261218T221317Z-B)
- **Backplates:** only the squircle grid was okay, "still far from it". Backplates must be calm loops, different from the bumpers, and not white.
- **Bumpers:** high-paced, lots of movement, eye-catching, high energy, walk-up / stinger feel. The 2025 and 2023 bumpers are closer to what the client wants.
- **Colour:** no mostly-white looks; lean on the brand colours. The main template should use most or all of them, including Graphite.
- **Main template idea:** brand shapes and lines rush in, expand and take over the screens; a camera zoom-through adds depth; a Graphite swipe with lines and their rectangles rushing across; Safety Green squares expand and take over.
- Use Figma or Remotion, whichever suits. All of round 2 is Remotion (code); none of it needed Figma.

Round 2 is a single colour look per direction. Light and dark versions are dropped for now; variants come after Ian picks.

## Logo bumpers (16 s: 7 s intro, then an exact 9 s hold loop)
| # | Shot | Name | Built with | What it does |
|---|---|---|---|---|
| 1 (main) | S21 | Takeover | 2D + 2.5D zoom | Ian's idea, beat by beat. Lines and their rectangles streak in from the outer edges. Colour bands take over 1+5, then 2+4. The camera zooms through layers of frames, panels and nodes. A Graphite swipe carries lines and rushing bars, then Safety Green squares take over everything and break from the centre out onto the hold. Uses navy, Builder Blue, Accent, Digital Blue, Graphite, Safety Green, Limestone and a touch of Builder Red. |
| 2 | S22 | BlockBeat | 2D | A beat-cut block grid: every 0.25 s colour cuts sweep outside-in, each block wiping from a different side. Huge Brother 1816 type (outline and solid) races across both ways (a 2023 nod). The blocks slam shut to the centre and open on the hold. |
| 3 | S23 | Warp | Real 3D | A flight through brand bars, squares and offset frames that accelerates to warp, every shape streaking. A flash on the brake, then the hold in a clear middle band while the flight cruises slowly. |
| 4 | S24 | PanelFlip | Real 3D | A wall of 90 rounded 3D panels flips in waves outside-in, a beat apart, through the brand colours. Panels pop toward the room as they turn. The last wave lands the hold pattern. |
| 5 | S25 | KineticType | 2D type | BUILT / FOR / HOW / YOU / BUILD slam onto the screen pairs on colour cuts (1+5 → 2+4 → centre). BUILDERS FIRSTSOURCE races across over strobing cuts, then navy shutters whip to the centre and open on the hold. |

**Hold (all five):** a navy field with brand panels or tabs on 1+5, the name on 2+4 and the centre logo card. Bars, nodes, outline, node and sheen keep moving.

## Sessions backplates (24 s exact loops, calm, centre card freezable)
| # | Shot | Name | Built with | What it does |
|---|---|---|---|---|
| 1 | S26 | SquircleGrid | Real 3D | Round 1's grid on navy and Builder Blue. Slow colour tides roll inward and tilt the tiles, sparse green and blue glows, deep navy behind the card. |
| 2 | S27 | SoftShapes | 2.5D | Large translucent brand shapes on three depths (far ones soft) drift inward over a Builder Blue to navy field. |
| 3 | S28 | Colonnade | Real 3D | Two rows of rounded columns recede to the centre over a dark floor. A soft glow walks inward and a light travels across the hall. |
| 4 | S29 | GraphiteMatrix | Real 3D (flat) | A Graphite ground with a fine navy square matrix, slow Digital Blue swells rolling inward and green blooms. |
| 5 | S30 | FloatingFrames | Real 3D | Digital Blue offset frames with translucent panels float slowly inward in depth, turning a few degrees. |

## Technical note
- `mograph/lib/gs.jsx` now has PunchStage, a stage drawn as two 8640 px halves.
- Chrome clips any composited layer past 16384 px. A scaled or filtered element inside the 17280 px stage forces one, which cut off the right edge of screen 5 in round 2's first stills.
- Use PunchStage, not bfs Stage, for DOM shots at GS size.
